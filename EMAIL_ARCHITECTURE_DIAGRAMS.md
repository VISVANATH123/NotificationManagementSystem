# Email Feature - Architecture & Flow Diagrams

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        AURA NOTIFY SYSTEM                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────────────────┐         ┌──────────────────────────┐  │
│  │    FRONTEND (React)      │         │    BACKEND (Spring)      │  │
│  ├──────────────────────────┤         ├──────────────────────────┤  │
│  │                          │         │                          │  │
│  │  CreateNotification.tsx  │         │  NotificationController  │  │
│  │  ├─ Form State           │  ────→  │  ├─ Receive Request      │  │
│  │  ├─ Email Toggle         │         │  └─ Validate            │  │
│  │  ├─ Recipients Selection │         │                          │  │
│  │  └─ Submit Handler       │         │  NotificationService    │  │
│  │                          │  ←────  │  ├─ Create Notification  │  │
│  │                          │         │  ├─ Determine Recipients │  │
│  │                          │         │  ├─ Call EmailService    │  │
│  │                          │         │  └─ Return Response      │  │
│  └──────────────────────────┘         │                          │  │
│                                        │  EmailService            │  │
│                                        │  ├─ Build HTML Template  │  │
│  ┌──────────────────────────┐         │  ├─ Send via SMTP        │  │
│  │   HTTP Client (Axios)    │  ←────→ │  └─ Log Results          │  │
│  │   (Interceptor)          │         │                          │  │
│  └──────────────────────────┘         └──────────────────────────┘  │
│                                                │                     │
│                                                │                     │
│                                                ↓                     │
│                                        ┌──────────────────────────┐  │
│                                        │   SMTP Server (Gmail)    │  │
│                                        ├──────────────────────────┤  │
│                                        │ smtp.gmail.com:587       │  │
│                                        │ TLS/SSL Enabled          │  │
│                                        │ Authentication: OAuth    │  │
│                                        └──────────────────────────┘  │
│                                                │                     │
│                                                ↓                     │
│                                        ┌──────────────────────────┐  │
│                                        │   Email Recipients       │  │
│                                        │ (User Mailboxes)         │  │
│                                        └──────────────────────────┘  │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📊 Email Sending Flow

```
┌────────────────────────────────────────────────────────────────┐
│                   NOTIFICATION CREATION                         │
└────────────────────────────────────────────────────────────────┘
                              │
                              ↓
                    ┌─────────────────┐
                    │  USER SUBMITS   │
                    │   FORM DATA     │
                    └─────────────────┘
                              │
                              ├─ title
                              ├─ message
                              ├─ category
                              ├─ priority
                              ├─ recipients (all/admins/custom)
                              ├─ selectedUsers (if custom)
                              ├─ sendEmail ← TOGGLE STATUS
                              └─ sendSms
                              │
                              ↓
                    ┌─────────────────┐
                    │ FRONTEND SENDS  │
                    │  API REQUEST    │
                    └─────────────────┘
                              │
                              ↓ POST /api/notifications/create
┌────────────────────────────────────────────────────────────────┐
│                    BACKEND PROCESSING                           │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ NotificationController.createNotification()              │ │
│  └────────────────────────────────────────────────────────┬─┘ │
│                                                             │   │
│                                    ┌────────────────────────┘   │
│                                    ↓                            │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ NotificationService.createNotification()                 │ │
│  │  ├─ Extract: title, message, category, priority         │ │
│  │  ├─ Create Notification entity                          │ │
│  │  ├─ Set recipientType                                   │ │
│  │  ├─ Set sendEmail flag                                  │ │
│  │  └─ Save to database                                    │ │
│  └────────────────────────────────────────────────────────┬─┘ │
│                                                             │   │
│                                    ┌────────────────────────┘   │
│                                    ↓                            │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ NotificationService.determineRecipients()                │ │
│  │  Based on recipientType:                                │ │
│  │  ├─ "all" → All enabled users                           │ │
│  │  ├─ "admins" → Only admin users                         │ │
│  │  └─ "custom" → From selectedUsers list                  │ │
│  │                                                           │ │
│  │  Result: Set<String> recipients (user emails)           │ │
│  └────────────────────────────────────────────────────────┬─┘ │
│                                                             │   │
│                                    ┌────────────────────────┘   │
│                                    ↓                            │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ NotificationService.processNotification()                │ │
│  │  ├─ Log notification details                             │ │
│  │  ├─ Check if sendEmail == true                           │ │
│  │  │                                                        │ │
│  │  └─→ IF TRUE:                                            │ │
│  │       └─ Call EmailService.sendNotificationEmail()       │ │
│  │                                                           │ │
│  │  └─→ IF FALSE:                                           │ │
│  │       └─ Skip email sending                              │ │
│  └────────────────────────────────────────────────────────┬─┘ │
│                                                             │   │
└─────────────────────────────────────────────────────────┬───┘   │
                                                          │       │
                                          ┌───────────────┘       │
                                          ↓                       │
                        ┌────────────────────────────────────┐   │
                        │  sendEmail == true?                │   │
                        └───────────┬────────────┬───────────┘   │
                                    │            │               │
                          YES        │            │        NO    │
                                    │            │               │
                            ┌───────┘            └───────┐       │
                            ↓                            ↓       │
                      ┌─────────────┐      ┌─────────────────┐  │
                      │ EmailService│      │ Skip Email      │  │
                      │ PROCESSES   │      │ Continue        │  │
                      └────┬────────┘      └─────────────────┘  │
                           │
                           ↓
└────────────────────────────────────────────────────────────────┘
                           │
                           ↓
┌────────────────────────────────────────────────────────────────┐
│                    EMAIL PROCESSING                            │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ EmailService.sendNotificationEmail()                     │ │
│  │  ├─ For each recipient in recipients set:                │ │
│  │  │                                                        │ │
│  │  └─→ EmailService.sendEmailToRecipient()                 │ │
│  └────────────────────────────────────────────────────────┬─┘ │
│                                                             │   │
│                                    ┌────────────────────────┘   │
│                                    ↓                            │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ EmailService.buildEmailContent()                         │ │
│  │  ├─ Create HTML structure                                │ │
│  │  ├─ Get category color                                   │ │
│  │  ├─ Get priority color                                   │ │
│  │  ├─ Build HTML template with:                            │ │
│  │  │  ├─ Header (gradient, title)                          │ │
│  │  │  ├─ Badges (category, priority)                       │ │
│  │  │  ├─ Message content                                   │ │
│  │  │  ├─ Summary (if provided)                             │ │
│  │  │  ├─ Metadata (date, sender)                           │ │
│  │  │  └─ Footer (branding)                                 │ │
│  │  └─ Escape HTML entities for security                    │ │
│  └────────────────────────────────────────────────────────┬─┘ │
│                                                             │   │
│                                    ┌────────────────────────┘   │
│                                    ↓                            │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ Send MimeMessage via JavaMailSender                      │ │
│  │  ├─ Set From: noreply@auranotify.com                    │ │
│  │  ├─ Set To: recipient@example.com                       │ │
│  │  ├─ Set Subject: 📢 [title]                             │ │
│  │  ├─ Set Content: HTML template                          │ │
│  │  └─ Send via SMTP                                       │ │
│  └────────────────────────────────────────────────────────┬─┘ │
│                                                             │   │
│                                    ┌────────────────────────┘   │
│                                    ↓                            │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ Log Result                                               │ │
│  │  ├─ Success: ✅ Email sent to: user@example.com         │ │
│  │  └─ Error: ❌ Failed to send: [error message]           │ │
│  └────────────────────────────────────────────────────────┬─┘ │
│                                                             │   │
└─────────────────────────────────────────────────────────┬───┘   │
                                                          │       │
                                          ┌───────────────┘       │
                                          ↓                       │
                            ┌────────────────────────────────┐   │
                            │ Send via SMTP to Gmail Server  │   │
                            └─────────────────┬──────────────┘   │
                                              │
                                              ↓
                            ┌────────────────────────────────┐   │
                            │ Gmail SMTP Server              │   │
                            │ (smtp.gmail.com:587)           │   │
                            │ ├─ Authenticate                │   │
                            │ ├─ Relay to recipient          │   │
                            │ └─ Deliver to mailbox          │   │
                            └─────────────────┬──────────────┘   │
                                              │
                                              ↓
                            ┌────────────────────────────────┐   │
                            │ Recipient Email Inbox          │   │
                            │ (HTML email rendered)          │   │
                            └────────────────────────────────┘   │
```

---

## 🔄 State Management Flow

```
┌─────────────────────────────────────────────────────────┐
│              FRONTEND STATE MANAGEMENT                   │
└─────────────────────────────────────────────────────────┘

React Component: CreateNotification
│
├─ State: formData
│  ├─ title: string
│  ├─ message: string
│  ├─ category: string
│  ├─ priority: string
│  ├─ recipients: 'all' | 'admins' | 'custom'
│  ├─ selectedUsers: string[]
│  ├─ scheduledFor: string
│  ├─ expiryDate: string
│  ├─ summary: string
│  ├─ sendSms: boolean
│  └─ sendEmail: boolean ← EMAIL TOGGLE
│
└─ Handlers:
   │
   ├─ handleSubmit() → Creates notification
   │  └─ Calls: notificationService.createNotification()
   │
   └─ toggleUser() → Manages selectedUsers array
      └─ Called from user selection buttons


FORM SUBMISSION FLOW:

1. User clicks Email Button
   └─ setFormData(prev => ({ ...prev, sendEmail: !prev.sendEmail }))
   
2. Button toggles between states:
   ├─ OFF: sendEmail = false, gray button
   └─ ON: sendEmail = true, blue button with checkmark

3. User fills rest of form and submits

4. handleSubmit() is called
   ├─ Creates requestData object with all fields
   ├─ Calls: notificationService.convertCreateRequest(requestData)
   │  └─ Includes sendEmail in converted request
   ├─ Calls: notificationService.createNotification(backendRequest)
   │  └─ Sends POST request with sendEmail = true/false
   └─ Handles response and shows success/error
```

---

## 📧 Email Template Structure

```
┌─────────────────────────────────────────────────────────┐
│                    EMAIL TEMPLATE                        │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────────────────────────────────────────┐  │
│  │   HEADER (Purple Gradient)                        │  │
│  ├──────────────────────────────────────────────────┤  │
│  │   📢 [NOTIFICATION TITLE]                         │  │
│  └──────────────────────────────────────────────────┘  │
│                                                           │
│  ┌──────────────────────────────────────────────────┐  │
│  │   CONTENT AREA                                    │  │
│  ├──────────────────────────────────────────────────┤  │
│  │                                                    │  │
│  │   [CATEGORY BADGE] [PRIORITY BADGE]              │  │
│  │                                                    │  │
│  │   ┌─────────────────────────────────────┐        │  │
│  │   │ Notification message content here.  │        │  │
│  │   │ Can be multiple paragraphs with    │        │  │
│  │   │ proper line breaks.                │        │  │
│  │   └─────────────────────────────────────┘        │  │
│  │                                                    │  │
│  │   ┌─────────────────────────────────────┐        │  │
│  │   │ SUMMARY (if provided):              │        │  │
│  │   │ Optional summary text for preview   │        │  │
│  │   └─────────────────────────────────────┘        │  │
│  │                                                    │  │
│  │   📅 Sent on: 2024-03-23 10:30:00                │  │
│  │   ✉️ From: admin@example.com                    │  │
│  │   ⏰ Expires on: 2024-03-30 10:30:00             │  │
│  │                                                    │  │
│  └──────────────────────────────────────────────────┘  │
│                                                           │
│  ┌──────────────────────────────────────────────────┐  │
│  │   FOOTER (Dark Background)                        │  │
│  ├──────────────────────────────────────────────────┤  │
│  │   © 2024 AuraNotify. All rights reserved.        │  │
│  │   This is an automated email.                    │  │
│  └──────────────────────────────────────────────────┘  │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

---

## 🎨 Color Coding System

```
CATEGORY COLORS:
├─ ACADEMICS: Blue (#3b82f6) ◼
├─ CULTURAL: Pink (#ec4899) ◼
├─ SPORTS: Green (#10b981) ◼
├─ PLACEMENT: Amber (#f59e0b) ◼
├─ TECHNICAL: Purple (#8b5cf6) ◼
├─ GENERAL: Indigo (#6366f1) ◼
├─ SYSTEM: Slate (#64748b) ◼
├─ MARKETING: Cyan (#06b6d4) ◼
├─ SECURITY: Red (#ef4444) ◼
├─ ALERT: Orange (#f97316) ◼
└─ OTHERS: Stone (#78716c) ◼

PRIORITY COLORS:
├─ LOW: Green (#10b981) ◼
├─ MEDIUM: Amber (#f59e0b) ◼
├─ HIGH: Red (#ef4444) ◼
└─ URGENT: Dark Red (#dc2626) ◼

BUTTON STATES (Email Toggle):
├─ OFF: Gray background (#f1f5f9) ◼
└─ ON: Indigo background (#e0e7ff) with checkmark ✓
```

---

## 🔐 Security Flow

```
┌─────────────────────────────────────────────────────────┐
│              SECURITY & VALIDATION                       │
└─────────────────────────────────────────────────────────┘

REQUEST VALIDATION:
├─ JWT Token validation
│  └─ Only authenticated users can create notifications
│
├─ Role authorization
│  └─ Only ADMIN and USER roles allowed
│
└─ Data validation
   ├─ Title not empty
   ├─ Message not empty
   ├─ Category valid enum
   ├─ Priority valid enum
   └─ Recipients valid

EMAIL SECURITY:
├─ HTML Entity Escaping
│  └─ Prevents XSS in email content
│
├─ SMTP Authentication
│  ├─ App Password (not regular password)
│  ├─ TLS/SSL encryption
│  └─ Secure connection on port 587
│
├─ Recipient Validation
│  └─ Only valid emails in database are used
│
└─ Error Handling
   ├─ Errors logged but don't expose sensitive data
   ├─ Continue processing even if one email fails
   └─ User-friendly error messages

CONFIGURATION SECURITY:
├─ Credentials NOT in version control
├─ Use environment variables in production
├─ TLS/SSL enforced for SMTP
└─ Connection timeouts configured
```

---

## ⚡ Performance Flow

```
SYNCHRONOUS EMAIL SENDING (Current):

Request Received
    │
    ├─ Process notification (fast: ~10ms)
    ├─ Determine recipients (fast: ~10ms)
    ├─ Build email template (fast: ~20ms)
    │
    ├─ FOR EACH RECIPIENT:
    │  ├─ Connect to SMTP (slow: ~500ms first time)
    │  ├─ Build MimeMessage (~5ms)
    │  ├─ Send via SMTP (medium: ~1-2 seconds)
    │  └─ Log result (~5ms)
    │
    └─ Total for 10 recipients: ~15 seconds
       └─ Frontend waits for response


FUTURE: ASYNC EMAIL SENDING:

Request Received
    │
    ├─ Process notification (fast: ~10ms)
    ├─ Determine recipients (fast: ~10ms)
    ├─ Queue email task (fast: ~5ms)
    │
    ├─ Return success immediately
    │
    └─ BACKGROUND THREAD:
       ├─ FOR EACH RECIPIENT:
       │  ├─ Connect to SMTP
       │  ├─ Build MimeMessage
       │  ├─ Send via SMTP
       │  └─ Log result
       │
       └─ Total time in background
          └─ Frontend gets response immediately (~30ms total)

Note: Current implementation sends emails before returning response
      This is acceptable for < 100 recipients
      For larger lists, implement async with @Async annotation
```

---

## 📱 Responsive Design

```
DESKTOP VIEW (>1024px):
┌──────────────────────────────────────────────┐
│  Create Notification                          │
├──────────────────────────────────────────────┤
│ ┌────────────────────┐  ┌──────────────────┐ │
│ │   Form Content     │  │   Settings Panel │ │
│ │  (title, message)  │  │  (category,      │ │
│ │                    │  │   priority,      │ │
│ │                    │  │   email toggle)  │ │
│ │                    │  │  ┌──────────────┐│ │
│ │                    │  │  │✉ Email      ││ │
│ │                    │  │  │Notification ││ │
│ │                    │  │  └──────────────┘│ │
│ └────────────────────┘  └──────────────────┘ │
│  [Send Notification]                          │
└──────────────────────────────────────────────┘

TABLET VIEW (768px-1024px):
┌──────────────────────────────────────────────┐
│  Create Notification                          │
├──────────────────────────────────────────────┤
│  Form Content (title, message)                │
│  Settings (category, priority)                │
│  ┌────────────────────────────────────────┐  │
│  │ ✉ Email Notification (Full Width)      │  │
│  └────────────────────────────────────────┘  │
│  [Send Notification]                         │
└──────────────────────────────────────────────┘

MOBILE VIEW (<768px):
┌────────────────────────┐
│  Create Notification   │
├────────────────────────┤
│  Form Content          │
│  Settings              │
│  ┌────────────────────┐│
│  │✉ Email            ││
│  │Notification       ││
│  │(Toggle ON/OFF)    ││
│  └────────────────────┘│
│  [Send Now]            │
└────────────────────────┘
```

---

**All diagrams created on**: 2024-03-23  
**Status**: ✅ Complete  
**For questions**: Check the main documentation files

