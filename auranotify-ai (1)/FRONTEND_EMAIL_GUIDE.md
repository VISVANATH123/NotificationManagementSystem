# Frontend Email Feature Documentation

## Overview

The email feature toggle is fully implemented in the React frontend. Users can enable/disable email notifications when creating notifications.

## Components Involved

### 1. CreateNotification.tsx

**Location**: `src/pages/CreateNotification.tsx`

**Key Features**:
- Email toggle button in the "Extra Channels" section
- Integrated with form state management
- Beautiful UI with visual feedback when enabled
- Works with all recipient types (All, Admins, Custom Users)

**Form State**:
```typescript
const [formData, setFormData] = useState({
  title: '',
  message: '',
  category: 'academics' as Category,
  priority: 'medium' as Priority,
  recipients: 'all' as string | string[],
  scheduledFor: '',
  expiryDate: '',
  summary: '',
  sendSms: false,
  sendEmail: false  // ← Email toggle state
});
```

**Email Toggle Button**:
```tsx
<button
  type="button"
  onClick={() => setFormData(prev => ({ ...prev, sendEmail: !prev.sendEmail }))}
  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold border-2 transition-all ${
    formData.sendEmail 
      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400' 
      : 'border-transparent bg-slate-50 dark:bg-slate-800 text-slate-500'
  }`}
>
  <span className="flex items-center gap-2">
    <Send size={14} className={formData.sendEmail ? 'text-indigo-500' : 'text-slate-400'} />
    Email Notification
  </span>
  {formData.sendEmail && <CheckCircle2 size={14} />}
</button>
```

**UI Behavior**:
- Default state: Light gray background, inactive appearance
- Enabled state: 
  - Indigo border and background
  - Blue icon color
  - Green checkmark appears
  - Shows active status clearly

### 2. notificationService.ts

**Location**: `src/services/notificationService.ts`

**Key Method - convertCreateRequest()**:
```typescript
convertCreateRequest(formData: any): CreateNotificationRequest {
  const request: CreateNotificationRequest = {
    title: formData.title,
    message: formData.message,
    category: formData.category.toUpperCase(),
    priority: formData.priority.toUpperCase(),
    summary: formData.summary || undefined,
    sendSms: formData.sendSms || false,
    sendEmail: formData.sendEmail || false,  // ← Includes email flag
    recipients: formData.recipients
  };
  
  // ... rest of method
  
  return request;
}
```

**API Logging**:
The service logs the request before sending:
```typescript
console.log('\n=== API REQUEST ABOUT TO BE SENT ===');
console.log('Request object:', JSON.stringify(request, null, 2));
console.log('recipients:', request.recipients);
console.log('selectedUsers:', request.selectedUsers);
console.log('==================================\n');
```

### 3. http.ts (Axios Interceptor)

**Location**: `src/services/http.ts`

**Logging for Email Requests**:
```typescript
if (config.url?.includes('/notifications/create')) {
  console.log('\n🔵 AXIOS REQUEST TO /notifications/create');
  console.log('📤 Request Body:', JSON.stringify(config.data, null, 2));
  console.log('📌 sendEmail field:', config.data?.sendEmail);
  console.log('🔵 END REQUEST\n');
}
```

## How the Feature Works

### 1. User Creates Notification

```
User fills form → Enables email toggle → Submits form
```

### 2. Form Submission Process

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // Validation...
  
  const requestData = {
    ...formData,
    recipients: formData.recipients,
    selectedUsers: formData.recipients === 'custom' ? selectedUsers : undefined
  };
  
  const backendRequest = notificationService.convertCreateRequest(requestData);
  const notification = await notificationService.createNotification(backendRequest);
  
  // Handle success...
};
```

### 3. Request Sent to Backend

**POST** `/api/notifications/create`

```json
{
  "title": "System Update",
  "message": "A new update is available",
  "category": "SYSTEM",
  "priority": "HIGH",
  "recipients": "all",
  "selectedUsers": null,
  "sendEmail": true,
  "sendSms": false,
  "summary": "",
  "scheduledFor": null,
  "expiryDate": null
}
```

### 4. Backend Processing

- Backend receives the request
- Validates the notification
- Determines recipients based on `recipients` and `selectedUsers`
- If `sendEmail` is `true`, calls `EmailService.sendNotificationEmail()`
- Sends formatted HTML emails to all recipients
- Returns success response

## Type Definitions

**Interface in notificationService.ts**:
```typescript
export interface CreateNotificationRequest {
  title: string;
  message: string;
  category: 'ACADEMICS' | 'CULTURAL' | 'SPORTS' | 'PLACEMENT' | 'TECHNICAL' | 'GENERAL' | 'SYSTEM' | 'MARKETING' | 'SECURITY' | 'ALERT' | 'OTHERS';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  summary?: string;
  recipients?: string;
  selectedUsers?: number[];
  scheduledFor?: string;
  expiryDate?: string;
  sendSms?: boolean;
  sendEmail?: boolean;  // ← Email toggle
}
```

## User Experience

### Visual States

**1. Default (Disabled)**
- Gray background: `bg-slate-50 dark:bg-slate-800`
- Gray border: `border-transparent`
- Gray text: `text-slate-500`
- Gray icon: `text-slate-400`

**2. Enabled**
- Indigo background: `bg-indigo-50 dark:bg-indigo-900/20`
- Indigo border: `border-indigo-500`
- Indigo text: `text-indigo-600 dark:text-indigo-400`
- Blue icon: `text-indigo-500`
- Green checkmark: `<CheckCircle2 size={14} />`

### Interaction Flow

```
Click Email Button
    ↓
Toggle sendEmail state
    ↓
Button updates visual state
    ↓
Form includes sendEmail in submission
    ↓
Emails sent to recipients
```

## Debugging

### Check Browser Console

1. **Look for API request log**:
```
=== API REQUEST ABOUT TO BE SENT ===
Request object: { ... "sendEmail": true, ... }
recipients: "all"
selectedUsers: undefined
==================================
```

2. **Check HTTP interceptor log**:
```
🔵 AXIOS REQUEST TO /notifications/create
📤 Request Body: { ... "sendEmail": true, ... }
📌 sendEmail field: true
🔵 END REQUEST
```

### Backend Logs

Look for email-related logs in backend console:
```
📧 === SENDING EMAIL NOTIFICATIONS ===
📌 From: noreply@auranotify.com
📌 To: [user1@example.com, user2@example.com]
📌 Subject: System Update
📌 Recipients Count: 2
✅ Email sent successfully to: user1@example.com
✅ Email sent successfully to: user2@example.com
📧 === END EMAIL NOTIFICATIONS ===
```

## Styling

### Tailwind CSS Classes Used

**Button Container**:
- `w-full` - Full width
- `flex items-center justify-between` - Flexbox layout
- `px-4 py-2.5` - Padding
- `rounded-xl` - Rounded corners
- `text-xs font-bold` - Typography
- `border-2` - Border
- `transition-all` - Smooth transitions

**Icon**:
- `text-indigo-500` (when enabled) / `text-slate-400` (when disabled)

**Checkmark**:
- Only visible when enabled
- Size: 14px
- Appears on the right side

## Accessibility

**Features**:
- ✅ Semantic button element
- ✅ Clear visual feedback (color change, icon, checkmark)
- ✅ High contrast colors
- ✅ Icon + text combination
- ✅ Works with keyboard navigation

**Improvements** (Optional):
- Add `aria-label="Toggle email notifications"`
- Add `aria-pressed={formData.sendEmail}`
- Add `title="Send this notification via email"`

## Mobile Responsiveness

The button is responsive and works on all screen sizes:
- Mobile: Full width, easily tappable
- Tablet: Full width, clear visual feedback
- Desktop: Full width with hover effects

## Testing Checklist

- [ ] Click email button to enable
- [ ] Visual feedback appears (color change, checkmark)
- [ ] Click again to disable
- [ ] Visual feedback removes
- [ ] Submit form with email enabled
- [ ] Check browser console for request logs
- [ ] Check backend console for email logs
- [ ] Verify email received in inbox
- [ ] Check email HTML template renders correctly

## Common Issues

### Email button not showing?
- Check that `CreateNotification.tsx` is imported correctly
- Verify component is rendered in the routing
- Check browser developer tools for errors

### sendEmail not included in request?
- Verify `convertCreateRequest()` includes `sendEmail`
- Check form state includes `sendEmail`
- Look at browser console network tab for actual request

### Backend not sending emails?
- Check `EmailService` is injected in `NotificationService`
- Verify SMTP configuration in `application.properties`
- Check backend logs for email sending errors
- Test SMTP credentials separately

## Future Enhancements

1. **Email Templates**: Allow admins to customize email templates
2. **Email Preview**: Show email preview before sending
3. **Email Stats**: Track email open rates and clicks
4. **Scheduling**: Schedule emails for specific times
5. **Batch Processing**: Optimize for bulk email sending
6. **Unsubscribe Links**: Add GDPR-compliant unsubscribe links
7. **Email History**: Store sent emails for audit trail

