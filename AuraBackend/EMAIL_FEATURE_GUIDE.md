# Email Feature Implementation Guide

## Overview
This document explains the email feature that allows admins to send notifications via email to registered users.

## Features
✅ Send emails to selected users or all users
✅ Beautiful HTML email templates
✅ Category and Priority badges in emails
✅ Support for notification summary
✅ Automatic email address extraction from registered users
✅ Toggle button to enable/disable email for each notification
✅ Secure email configuration with environment variables

## Backend Setup

### 1. Email Configuration (application.properties)

The email configuration has been added to `src/main/resources/application.properties`. Update the following values:

```properties
# Email Configuration (Gmail SMTP)
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
spring.mail.properties.mail.smtp.starttls.required=true

# Application Email Configuration
app.mail.from=noreply@auranotify.com
app.mail.from-name=AuraNotify
```

### 2. Gmail Configuration (Recommended)

#### For Gmail Users:
1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Windows Computer"
   - Copy the 16-character password
3. Use this password in `spring.mail.password` (without spaces)

**Example:**
```properties
spring.mail.username=admin@gmail.com
spring.mail.password=abcd efgh ijkl mnop  # Remove spaces: abcdefghijklmnop
```

### 3. Other Email Providers

For other email providers (Office 365, Outlook, SendGrid, etc.), update:

```properties
# Example for Office 365
spring.mail.host=smtp.office365.com
spring.mail.port=587
spring.mail.username=your-email@outlook.com
spring.mail.password=your-password

# Example for Custom SMTP
spring.mail.host=mail.example.com
spring.mail.port=587
spring.mail.username=username
spring.mail.password=password
```

### 4. Maven Dependency

The Spring Boot Mail dependency has been added to `pom.xml`:

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-mail</artifactId>
</dependency>
```

### 5. Backend Services

#### EmailService (`EmailService.java`)
- Handles all email sending operations
- Creates beautiful HTML email templates
- Supports plain text emails
- Graceful error handling with logging

#### NotificationService (Updated)
- Integrated with EmailService
- Automatically sends emails when `sendEmail` flag is true
- Supports batch email sending to multiple recipients

## Frontend Implementation

### 1. Email Toggle Button

The email toggle button is already implemented in `CreateNotification.tsx`:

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

### 2. Form Data Structure

The notification form includes email settings:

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
  sendEmail: false  // ← Email toggle
});
```

### 3. API Request

When submitting the form, the `sendEmail` flag is automatically included:

```typescript
const backendRequest = notificationService.convertCreateRequest({
  ...formData,
  sendEmail: formData.sendEmail  // Included in request
});
```

## Email Template

The email template includes:

1. **Header**: Gradient background with notification title
2. **Badges**: Category and Priority badges with color coding
3. **Content**: Notification message with HTML formatting
4. **Summary**: Optional summary section
5. **Metadata**: 
   - Sent date/time
   - Sender information
   - Expiry date (if applicable)
6. **Footer**: Branding and disclaimer

### Category Colors
- ACADEMICS: Blue (#3b82f6)
- CULTURAL: Pink (#ec4899)
- SPORTS: Green (#10b981)
- PLACEMENT: Amber (#f59e0b)
- TECHNICAL: Purple (#8b5cf6)
- GENERAL: Indigo (#6366f1)
- SYSTEM: Slate (#64748b)
- MARKETING: Cyan (#06b6d4)
- SECURITY: Red (#ef4444)
- ALERT: Orange (#f97316)
- OTHERS: Stone (#78716c)

### Priority Colors
- LOW: Green (#10b981)
- MEDIUM: Amber (#f59e0b)
- HIGH: Red (#ef4444)
- URGENT: Dark Red (#dc2626)

## How to Use

### Sending a Notification with Email:

1. **Navigate to Create Notification page**
2. **Fill in the notification details**:
   - Title
   - Message
   - Category
   - Priority
   - Select recipients (All Users, Admins, or Specific Users)
3. **Enable Email Toggle**:
   - Click the "Email Notification" button to enable email sending
   - Button will show highlighted when enabled
4. **(Optional) Add Summary**:
   - Use AI to generate a summary
   - Or write a custom summary
5. **Submit the notification**:
   - Click "Send Notification Now" or "Schedule Notification"
   - System will send the notification to all selected recipients via email

## API Endpoint

**POST** `/api/notifications/create`

**Request Body:**
```json
{
  "title": "System Update Required",
  "message": "A critical security update is available...",
  "category": "SYSTEM",
  "priority": "HIGH",
  "recipients": "all",
  "sendEmail": true,
  "sendSms": false,
  "summary": "Optional summary text",
  "scheduledFor": null,
  "expiryDate": null
}
```

**Custom Recipients:**
```json
{
  "title": "Exam Schedule",
  "message": "Final exams will be held...",
  "category": "ACADEMICS",
  "priority": "HIGH",
  "recipients": "custom",
  "selectedUsers": [1, 2, 3],
  "sendEmail": true,
  "sendSms": false
}
```

## Troubleshooting

### Emails not sending?

1. **Check configuration**: Verify `application.properties` has correct SMTP settings
2. **Check credentials**: For Gmail, ensure you're using App Password (not regular password)
3. **Check logs**: Look for error messages in the console
4. **Check firewall**: Ensure port 587 (or your SMTP port) is not blocked
5. **Check email addresses**: Verify all user emails in the database are valid

### Gmail authentication failed?

- Generate new App Password at https://myaccount.google.com/apppasswords
- Ensure 2FA is enabled on your Gmail account
- Remove spaces from the 16-character password

### Email template not displaying correctly?

- The template uses HTML5 standards
- Most email clients support the styling
- For older email clients, plain text fallback is available

## Security Considerations

1. **API Key Protection**: Never commit real credentials to version control
2. **Use Environment Variables**: Consider moving credentials to environment variables:
   ```bash
   export MAIL_USERNAME=your-email@gmail.com
   export MAIL_PASSWORD=your-app-password
   ```
3. **Rate Limiting**: Consider implementing rate limiting for email sending
4. **Validation**: All recipient emails are validated before sending
5. **Authentication**: Only ADMIN and USER roles can send notifications

## Performance Notes

- Emails are sent synchronously (consider async in production)
- For high volume sending, consider implementing a message queue (RabbitMQ, Kafka)
- Each email is logged for debugging purposes
- Failed emails log errors but don't stop the process

## Next Steps (Optional Enhancements)

1. **Async Email Sending**: Use `@Async` and `TaskExecutor` for non-blocking email
2. **Email Templates**: Store templates in database for dynamic content
3. **Email Tracking**: Track open rates and clicks
4. **Email Scheduling**: Implement proper scheduled email sending
5. **Bulk Email Optimization**: Use batch processing for large recipient lists
6. **Email Bounce Handling**: Handle bounced emails automatically
7. **Unsubscribe Links**: Add unsubscribe functionality for GDPR compliance

## Files Modified/Created

### Backend
- ✅ Created: `EmailService.java` - Email sending service
- ✅ Updated: `NotificationService.java` - Integrated email sending
- ✅ Updated: `pom.xml` - Added Spring Mail dependency
- ✅ Updated: `application.properties` - Added email configuration

### Frontend
- ✅ Already Implemented: `CreateNotification.tsx` - Email toggle button
- ✅ Already Implemented: `notificationService.ts` - API integration

## Testing

### Test Email Sending:

1. **Create a test notification**:
   - Title: "Test Email"
   - Message: "This is a test email"
   - Enable email toggle
   - Submit

2. **Check recipient email**:
   - Email should arrive within 1-2 minutes
   - Check spam folder if not found
   - Verify HTML template renders correctly

3. **Check backend logs**:
   - Look for "✅ Email sent successfully to:" messages
   - Verify recipient count matches

## Support

For issues or questions:
1. Check the logs for error messages
2. Verify SMTP configuration
3. Test credentials with third-party tool (e.g., `telnet`)
4. Check email provider's security settings

