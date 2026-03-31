# SMS Feature - Visual Flow & Architecture

## User Workflow

```
┌─────────────────────────────────────────────────────────────┐
│           CREATE NOTIFICATION PAGE                           │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
        ┌──────────────────────────────────┐
        │  User toggles SMS ON             │
        └──────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                │                       │
                ▼                       ▼
        ┌─────────────────┐      ┌──────────────────┐
        │ SELECT USERS    │      │ MANUAL ENTRY     │
        │ from list       │      │ Phone numbers    │
        └─────────────────┘      └──────────────────┘
                │                       │
                │ Users have 📱         │ +919999999999
                │ phone_number          │ +918888888888
                │                       │
                └───────────┬───────────┘
                            │
                            ▼
        ┌──────────────────────────────────┐
        │  SEND NOTIFICATION               │
        │  ✓ Validate SMS recipients       │
        └──────────────────────────────────┘
                            │
                            ▼
        ┌──────────────────────────────────┐
        │  Extract phone numbers:          │
        │  1. Manual entry (priority)      │
        │  2. User.phoneNumber (fallback)  │
        └──────────────────────────────────┘
                            │
                            ▼
        ┌──────────────────────────────────┐
        │  Normalize & Validate:           │
        │  - Convert to +country format    │
        │  - Ensure 7-16 digits            │
        │  - Check regex: ^[+0-9]{7,16}$   │
        └──────────────────────────────────┘
                            │
                            ▼
        ┌──────────────────────────────────┐
        │  Send via SMS Provider:          │
        │  Textbelt API (free)             │
        │  POST /text                      │
        └──────────────────────────────────┘
                            │
                            ▼
        ┌──────────────────────────────────┐
        │  LOG: "SMS API response..."      │
        │  Store in DB: sms_recipients     │
        └──────────────────────────────────┘
```

---

## Database Schema

```
┌─────────────────────────────────────────┐
│              USERS                      │
├─────────────────────────────────────────┤
│ id (PK)                                 │
│ name                                    │
│ email                                   │
│ password                                │
│ role (ADMIN/USER)                       │
│ phone_number ← NEW FIELD                │
│ enabled                                 │
│ created_at                              │
│ updated_at                              │
└─────────────────────────────────────────┘
            │
            │ One-to-Many
            │
            ▼
┌─────────────────────────────────────────┐
│          NOTIFICATIONS                  │
├─────────────────────────────────────────┤
│ id (PK)                                 │
│ title                                   │
│ message                                 │
│ category                                │
│ priority                                │
│ recipients (email addresses)            │
│ send_sms                                │
│ send_email                              │
│ created_by                              │
│ created_at                              │
│ is_sent                                 │
│ scheduled_for                           │
└─────────────────────────────────────────┘
            │
            │ One-to-Many
            │
            ▼
┌─────────────────────────────────────────┐
│   NOTIFICATION_SMS_RECIPIENTS           │
├─────────────────────────────────────────┤
│ notification_id (FK → NOTIFICATIONS)    │
│ phone_number (VARCHAR 20)               │
│ PRIMARY KEY (notification_id,           │
│              phone_number)              │
└─────────────────────────────────────────┘
```

---

## Backend Component Interaction

```
                    HTTP Request
                    (Create Notification)
                            │
                            ▼
        ┌─────────────────────────────────┐
        │  NotificationController         │
        │  /api/notifications/create      │
        └─────────────────────────────────┘
                            │
                            ▼
        ┌─────────────────────────────────┐
        │  NotificationService            │
        │  .createNotification()           │
        └─────────────────────────────────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
        ▼           ▼           ▼
    ┌────────┐ ┌────────┐ ┌──────────────────┐
    │Extract │ │Extract │ │extractSmsRcp()   │
    │Users   │ │Email   │ │  ├─ Manual       │
    │        │ │Rcpts   │ │  └─ From Users   │
    └────────┘ └────────┘ └──────────────────┘
                    │
                    ▼
        ┌─────────────────────────────────┐
        │  ProcessNotification()           │
        └─────────────────────────────────┘
            │               │
            ▼               ▼
        ┌────────┐     ┌──────────────┐
        │Email   │     │SMS Service   │
        │Service │     │.sendSms()    │
        └────────┘     └──────────────┘
            │               │
            ▼               ▼
        ┌────────┐     ┌────────────────────┐
        │SMTP    │     │Textbelt API        │
        │        │     │https://textbelt... │
        └────────┘     └────────────────────┘
```

---

## Phone Number Extraction Logic

```
┌─────────────────────────────────────────┐
│ extractSmsRecipients(request)           │
└─────────────────────────────────────────┘
            │
            ▼
    ┌───────────────────────┐
    │ Has direct SMS numbers│
    │ (smsRecipients param)?│
    └───────────────────────┘
            │
        ┌───┴───┐
        │       │
       YES      NO
        │       │
        ▼       ▼
    Return  ┌──────────────────────┐
    them    │ Extract from users   │
            │ (selectedUsers param)│
            └──────────────────────┘
                    │
                    ▼
            ┌──────────────────────┐
            │ For each user:       │
            │ - Get phone_number   │
            │ - Normalize it       │
            │ - Validate format    │
            │ - Add to set         │
            └──────────────────────┘
                    │
                    ▼
            Return extracted phones
```

---

## Frontend UI Flow

```
CREATE NOTIFICATION FORM
│
├─ Title Input
├─ Message Textarea
├─ Category Selector
├─ Priority Selector
│
├─ RECIPIENT SELECTION
│  ├─ All Users
│  ├─ Admins Only
│  └─ Custom Users ← SHOWS USER LIST
│     │
│     ├─ [ ] User 1 | user1@email.com 📱 +919999999999
│     ├─ [ ] User 2 | user2@email.com              ← No phone
│     ├─ [✓] User 3 | user3@email.com 📱 +918888888888
│     │
│     └─ Users selected: 1 (with phone: 1)
│
├─ EMAIL TOGGLE [ON]
│
├─ SMS TOGGLE [ON] ◄─ USER TOGGLES
│  │
│  └─ IF users_selected > 0:
│     │  "📱 SMS will be sent to selected users' phone numbers"
│     │  (hide manual input)
│     │
│     └─ ELSE:
│        "SMS Phone Numbers (comma or new line separated)"
│        ┌────────────────────────────────┐
│        │ +919999999999                  │
│        │ +918888888888                  │
│        └────────────────────────────────┘
│
├─ SCHEDULE [Toggle] [ON/OFF]
│  └─ Date/Time picker
│
└─ SEND BUTTON
```

---

## Request Payload Examples

### Request: Auto SMS (User Selection)
```json
{
  "title": "Campus Event",
  "message": "Annual fest tomorrow at 5 PM",
  "category": "GENERAL",
  "priority": "HIGH",
  "recipients": "custom",
  "selectedUsers": [1, 3, 5],
  "sendSms": true,
  "smsRecipients": [],
  "sendEmail": true,
  "isScheduled": false
}
```

**Backend Processing:**
```
→ selectedUsers: [1, 3, 5]
→ Extract from DB:
   - User 1: phone_number = "+919999999999"
   - User 3: phone_number = "+918888888888"
   - User 5: phone_number = null (skipped)
→ SMS Recipients: {"+919999999999", "+918888888888"}
→ Send SMS to both
```

### Request: Manual SMS (Phone Entry)
```json
{
  "title": "System Alert",
  "message": "Maintenance 2-4 PM today",
  "category": "SYSTEM",
  "priority": "URGENT",
  "recipients": "all",
  "selectedUsers": [],
  "sendSms": true,
  "smsRecipients": ["+919999999999", "+918888888888"],
  "sendEmail": false,
  "isScheduled": false
}
```

**Backend Processing:**
```
→ smsRecipients provided: ["+919999999999", "+918888888888"]
→ Use directly (don't extract from users)
→ Send SMS to both
```

---

## Error Handling

```
┌─────────────────────────────────────┐
│  Validation Check: SMS = true       │
└─────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────┐
│  SMS Recipients empty?              │
└─────────────────────────────────────┘
        │           │
       YES          NO
        │           │
        ▼           ▼
    ┌──────┐    ✅ OK
    │ERROR │    Proceed
    └──────┘    to send
        │
        ▼
  "SMS enabled but no
   valid phone numbers
   found. Either provide
   phone numbers or
   select users with
   registered numbers"
        │
        ▼
   HTTP 400 Bad Request
   (No SMS sent)
```

---

## Phone Number Normalization

```
Input: "9999-999-999"              Input: "00919999999999"
       ↓ Remove formatting                   ↓ Check prefix
"9999999999"                       "+919999999999"
       ↓ Check length (10)                   ↓ Validate regex
< 20 chars? Add +91              ^[+0-9]{7,16}$?
       ↓                                     ↓
"+919999999999" ✅                "+919999999999" ✅
       │                                     │
       └─────────────┬───────────────────────┘
                     │
                     ▼
            Store & Send to API
```

---

## Performance & Limits

| Metric | Limit | Status |
|--------|-------|--------|
| SMS Length | 300 chars | Trimmed if longer |
| Phone Number Format | 7-16 digits | Validated |
| SMS Recipients per Notification | Unlimited | Limited by API |
| Textbelt Free Key | ~1 SMS/day | Quota limited |
| Textbelt Paid Key | Unlimited | Production ready |
| Phone Numbers per User | 1 | Can extend to array |
| Concurrent Notifications | Depends on server | No limit imposed |

---

## Security Notes

⚠️ **Current:**
- Free Textbelt key (test/demo only)
- Phone numbers stored in plain text
- No phone number validation (format only)

🔒 **Production Recommendations:**
- Use paid SMS provider with authentication
- Encrypt phone numbers in database
- Add phone number verification (OTP)
- Implement rate limiting
- Use environment variables for API keys
- Add audit logging for SMS sends
- Implement SMS delivery tracking

---

Generated: March 26, 2026

