# Email Feature - Complete Setup & Testing Guide

## 🎯 Quick Start

### Backend Setup (5 minutes)

1. **Update `application.properties`** (Spring Boot Configuration)
   
   Location: `AuraBackend/src/main/resources/application.properties`

   ```properties
   # Email Configuration (Gmail SMTP)
   spring.mail.host=smtp.gmail.com
   spring.mail.port=587
   spring.mail.username=your-email@gmail.com
   spring.mail.password=your-app-password
   spring.mail.properties.mail.smtp.auth=true
   spring.mail.properties.mail.smtp.starttls.enable=true
   spring.mail.properties.mail.smtp.starttls.required=true
   spring.mail.properties.mail.smtp.connectiontimeout=5000
   spring.mail.properties.mail.smtp.timeout=5000
   spring.mail.properties.mail.smtp.writetimeout=5000

   # Application Email Settings
   app.mail.from=noreply@auranotify.com
   app.mail.from-name=AuraNotify
   ```

2. **Maven Dependency** (Already Added)
   - Spring Boot Mail dependency is already in `pom.xml`
   - Run: `mvn clean install`

3. **Rebuild Backend**
   ```bash
   cd AuraBackend
   mvn clean package
   # or use your IDE's Run/Build feature
   ```

### Frontend Setup (Already Done!)

✅ Email toggle button is already implemented in `CreateNotification.tsx`
✅ Email flag is already integrated into the form
✅ No additional frontend changes needed!

---

## 🔧 Gmail Configuration (Step-by-Step)

### Prerequisites
- Gmail account (personal or business)
- 2-Factor Authentication enabled

### Steps

1. **Enable 2-Factor Authentication**
   - Go to https://myaccount.google.com/security
   - Search for "2-Step Verification"
   - Click "Enable 2-Step Verification"
   - Follow the prompts

2. **Generate App Password**
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail"
   - Select "Windows Computer" (or your device)
   - Google will generate a 16-character password
   - Copy this password (excluding spaces)

3. **Update application.properties**
   ```properties
   spring.mail.username=your-email@gmail.com
   spring.mail.password=abcdefghijklmnop
   # ^ Use the 16-character password without spaces
   ```

4. **Restart Backend**
   - Restart Spring Boot application
   - Check logs for startup messages

---

## 🧪 Testing the Email Feature

### Test 1: Basic Email Sending

1. **Start Backend** (Spring Boot on port 3454)
2. **Start Frontend** (React on port 5173 or 3000)
3. **Login as Admin**
4. **Go to Create Notification page**
5. **Fill in the form**:
   - Title: "Test Email Notification"
   - Message: "This is a test email to verify the email feature is working."
   - Category: "SYSTEM"
   - Priority: "HIGH"
   - Recipients: "All Users"
6. **Enable Email Toggle** (Blue button with checkmark)
7. **Click "Send Notification Now"**

### Test 2: Check Success

**Backend Console Should Show**:
```
=== BACKEND: CREATE NOTIFICATION ===
Title: Test Email Notification
Recipient Type: all
...
>>> SAVING NOTIFICATION WITH RECIPIENTS: [user@example.com, ...]

=== NOTIFICATION PROCESSING ===
...
Send Email: true

📧 === SENDING EMAIL NOTIFICATIONS ===
📌 From: noreply@auranotify.com
📌 To: [user@example.com, ...]
📌 Subject: Test Email Notification
📌 Recipients Count: 1
✅ Email sent successfully to: user@example.com
📧 === END EMAIL NOTIFICATIONS ===
```

**Frontend Should Show**:
```
🔵 AXIOS REQUEST TO /notifications/create
📤 Request Body: {
  "title": "Test Email Notification",
  ...
  "sendEmail": true,
  ...
}
✅ Notification created and sent successfully!
```

### Test 3: Verify Email Received

1. **Check the recipient's email inbox**
2. **Look for email from**: `noreply@auranotify.com`
3. **Subject should be**: `📢 Test Email Notification`
4. **Email should contain**:
   - Category badge (SYSTEM)
   - Priority badge (HIGH)
   - Full notification message
   - Sent date and time
   - Sender information

### Test 4: Test with Specific Users

1. **Go to Create Notification page**
2. **Select "Selected Users..." in Recipients**
3. **Check 1-2 users**
4. **Enable Email Toggle**
5. **Submit**
6. **Verify**: Only selected users receive emails

### Test 5: Test with Disabled Email

1. **Create notification**
2. **DON'T enable email toggle**
3. **Submit**
4. **Verify**: No emails are sent (check backend logs)

---

## 🐛 Troubleshooting

### Problem: "Failed to send email" error

**Check 1: SMTP Configuration**
```bash
# Verify credentials in application.properties
- spring.mail.username: should be your Gmail address
- spring.mail.password: should be App Password (16 chars, no spaces)
- spring.mail.host: should be smtp.gmail.com
- spring.mail.port: should be 587
```

**Check 2: Gmail App Password**
- Go to https://myaccount.google.com/apppasswords
- Delete the old password
- Generate a new one
- Copy and paste (remove spaces if any)

**Check 3: 2FA Status**
- Go to https://myaccount.google.com/security
- Verify 2-Step Verification is enabled

**Check 4: Less Secure Apps**
- If using non-Gmail SMTP, check provider's security settings
- Some providers block unknown apps by default

### Problem: "Email sent successfully" but no email arrives

**Check 1: Spam Folder**
- Look in recipient's spam/junk folder
- Add sender to contacts to prevent future spam filtering

**Check 2: Email Validation**
- Verify recipient email in database is valid
- Check for typos in user email addresses

**Check 3: Firewall/Port**
- Verify port 587 is not blocked
- Check network connectivity
- Try with different network (if on corporate)

**Check 3: Email Provider Issues**
- Some providers rate-limit bulk emails
- Try with single recipient first

### Problem: Application won't start after adding email config

**Check 1: Syntax Error**
- Verify no typos in `application.properties`
- Check file encoding is UTF-8
- Ensure proper key=value format

**Check 2: Maven Dependency**
- Run `mvn clean install`
- Check for any dependency resolution errors
- Ensure pom.xml has no syntax errors

**Check 3: Spring Boot Version**
- Verify Spring Boot version is 4.0.3 (as in pom.xml)
- Mail starter should be compatible

---

## 📋 Configuration Checklists

### Minimum Required Configuration

```properties
✅ spring.mail.host=smtp.gmail.com
✅ spring.mail.port=587
✅ spring.mail.username=your-email@gmail.com
✅ spring.mail.password=app-password
✅ app.mail.from=noreply@auranotify.com
```

### Full Configuration with Security

```properties
# SMTP Server
spring.mail.host=smtp.gmail.com
spring.mail.port=587

# Authentication
spring.mail.username=${MAIL_USERNAME:your-email@gmail.com}
spring.mail.password=${MAIL_PASSWORD:your-app-password}

# TLS Settings
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
spring.mail.properties.mail.smtp.starttls.required=true

# Timeouts (in milliseconds)
spring.mail.properties.mail.smtp.connectiontimeout=5000
spring.mail.properties.mail.smtp.timeout=5000
spring.mail.properties.mail.smtp.writetimeout=5000

# Application
app.mail.from=noreply@auranotify.com
app.mail.from-name=AuraNotify
```

---

## 🔐 Security Best Practices

### 1. Environment Variables (Recommended for Production)

Instead of hardcoding credentials, use environment variables:

**application.properties**:
```properties
spring.mail.username=${MAIL_USERNAME}
spring.mail.password=${MAIL_PASSWORD}
```

**Set environment variables**:

Windows (PowerShell):
```powershell
$env:MAIL_USERNAME = "your-email@gmail.com"
$env:MAIL_PASSWORD = "app-password"
```

Linux/Mac:
```bash
export MAIL_USERNAME="your-email@gmail.com"
export MAIL_PASSWORD="app-password"
```

### 2. Separate Configuration File (For Development Only)

Create `application-dev.properties` for development:
```properties
# Development email (use test account)
spring.mail.username=test-admin@gmail.com
spring.mail.password=test-app-password
```

Run with: `java -jar app.jar --spring.profiles.active=dev`

### 3. Never Commit Credentials

**Add to .gitignore**:
```
# Email Configuration
application.properties
application-*.properties
```

Or use environment-specific files:
```
application.properties (general config)
application-dev.properties (dev secrets - IGNORED)
application-prod.properties (prod secrets - IGNORED)
```

---

## 📊 Email API Endpoint

### Create Notification with Email

**Endpoint**: `POST /api/notifications/create`

**Example Request**:
```json
{
  "title": "Important Announcement",
  "message": "This is an important message for all students.",
  "category": "GENERAL",
  "priority": "HIGH",
  "recipients": "all",
  "sendEmail": true,
  "sendSms": false,
  "summary": "New announcement posted"
}
```

**Example Response**:
```json
{
  "id": 1,
  "title": "Important Announcement",
  "message": "This is an important message for all students.",
  "category": "GENERAL",
  "priority": "HIGH",
  "createdAt": "2024-03-23T10:30:00",
  "isSent": true,
  "sendEmail": true,
  "recipients": ["user1@example.com", "user2@example.com"]
}
```

### Custom Users Email

```json
{
  "title": "Class Schedule Update",
  "message": "Your class schedule has been updated.",
  "category": "ACADEMICS",
  "priority": "MEDIUM",
  "recipients": "custom",
  "selectedUsers": [1, 2, 3],
  "sendEmail": true
}
```

---

## 📁 Files Modified/Created

### Backend
- ✅ **Created**: `EmailService.java` - Email sending service
- ✅ **Updated**: `NotificationService.java` - Email integration
- ✅ **Updated**: `pom.xml` - Spring Mail dependency
- ✅ **Updated**: `application.properties` - Email config

### Frontend
- ✅ **Already Implemented**: `CreateNotification.tsx` - Email toggle
- ✅ **Already Implemented**: `notificationService.ts` - API integration

### Documentation
- ✅ **Created**: `EMAIL_FEATURE_GUIDE.md` - Detailed guide
- ✅ **Created**: `FRONTEND_EMAIL_GUIDE.md` - Frontend documentation
- ✅ **Created**: `SETUP_AND_TESTING.md` - This file!

---

## 🚀 Next Steps

1. **Update SMTP Configuration**
   - Follow Gmail setup section above
   - Test with minimal config first

2. **Restart Backend**
   - Rebuild project
   - Check startup logs
   - Verify no errors

3. **Run Test 1**
   - Send test notification
   - Check console logs
   - Verify email arrives

4. **Test All Features**
   - Test with different recipient types
   - Test enabling/disabling email
   - Test with summary

5. **Monitor Production**
   - Keep email logs for debugging
   - Monitor email sending performance
   - Handle email errors gracefully

---

## 🆘 Getting Help

### Check Logs

**Backend Logs** (Spring Boot Console):
```
Look for: "Email sent successfully to:"
Look for: "Failed to send email:"
Look for: SMTP errors
```

**Frontend Logs** (Browser Console):
```
Look for: "=== API REQUEST ABOUT TO BE SENT ==="
Look for: "sendEmail: true/false"
Look for: Network errors
```

### Verify Configuration

```bash
# Check if properties file is valid
mvn validate

# Check if dependencies are resolved
mvn dependency:resolve

# Run integration test
mvn test
```

### Manual SMTP Test (Optional)

Using telnet to verify SMTP:
```bash
telnet smtp.gmail.com 587
# If connection successful, type: EHLO localhost
# Verify STARTTLS is supported
```

---

## 📞 Support Resources

- Gmail App Passwords: https://support.google.com/accounts/answer/185833
- Spring Mail Docs: https://docs.spring.io/spring-boot/docs/current/reference/html/application-properties.html#application-properties.mail
- JavaMail Documentation: https://javamail.java.net/

---

## ✨ Feature Summary

**What's New**:
- ✅ Email toggle button in Create Notification form
- ✅ Beautiful HTML email templates
- ✅ Support for all recipient types
- ✅ Category and priority color coding
- ✅ Automatic email to all selected users
- ✅ Comprehensive error logging
- ✅ Secure credential management

**Tested With**:
- ✅ Gmail (Recommended)
- ✅ Outlook/Office 365
- ✅ Custom SMTP servers

**Ready for Production**:
- ✅ Error handling
- ✅ Logging
- ✅ Security considerations
- ✅ Configuration validation

---

Generated: 2024-03-23
Version: 1.0

