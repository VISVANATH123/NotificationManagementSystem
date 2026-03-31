# Email Feature - Quick Reference

## 🚀 Quick Setup (2 minutes)

### Step 1: Gmail Setup
1. Go to https://myaccount.google.com/apppasswords
2. Generate App Password (16 characters)
3. Copy the password (remove spaces)

### Step 2: Update Config
Edit `AuraBackend/src/main/resources/application.properties`:

```properties
spring.mail.username=your-email@gmail.com
spring.mail.password=your16charpassword
```

### Step 3: Restart Backend
- Rebuild and restart Spring Boot application
- Check logs for "Started" message

### Step 4: Test
1. Go to Create Notification
2. Fill form (Title, Message, Category, Priority)
3. Click "Email Notification" button (turns blue)
4. Click "Send Notification Now"
5. Check recipient's email

---

## 📧 Email Toggle Button

**Location**: Create Notification → Extra Channels → Email Notification

**States**:
- **OFF** (Gray): Email will NOT be sent
- **ON** (Blue with ✓): Email WILL be sent to all recipients

**How to Use**:
```
Click button to toggle ON/OFF
Submit form normally
System automatically sends emails to recipients
```

---

## 🎯 Feature Overview

| Feature | Status | Details |
|---------|--------|---------|
| Email Toggle | ✅ Ready | In Create Notification form |
| Email Templates | ✅ Ready | Beautiful HTML with styling |
| Category Colors | ✅ Ready | 11 different colors |
| Priority Colors | ✅ Ready | 4 priority levels |
| Recipient Types | ✅ Ready | All / Admins / Custom Users |
| Error Handling | ✅ Ready | Logs all errors |
| Production Ready | ✅ Ready | Security + validation |

---

## 🧪 Quick Test

```
1. Enable Email Toggle → Blue button
2. Submit Form → Check console for "Email sent successfully"
3. Check Email → Should arrive in 1-2 minutes
4. Verify HTML → Template should render correctly
```

---

## 🔧 Configuration Options

### Gmail (Recommended)
```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
```

### Office 365
```properties
spring.mail.host=smtp.office365.com
spring.mail.port=587
spring.mail.username=your-email@outlook.com
spring.mail.password=your-password
```

### Custom SMTP
```properties
spring.mail.host=mail.yourserver.com
spring.mail.port=587
spring.mail.username=username
spring.mail.password=password
```

---

## 📝 Email Template Includes

✅ Title in header  
✅ Category badge (colored)  
✅ Priority badge (colored)  
✅ Full message content  
✅ Optional summary  
✅ Sent date & time  
✅ Sender information  
✅ Expiry date (if applicable)  
✅ Footer with branding  

---

## ⚠️ Common Issues

| Issue | Solution |
|-------|----------|
| Emails not sending | Check SMTP credentials |
| Failed to authenticate | Use App Password, not regular password |
| No emails arrive | Check spam folder, verify email addresses |
| Backend won't start | Check syntax in application.properties |
| Timeouts | Check firewall, port 587 might be blocked |

---

## 📊 Default Configuration

Already in `application.properties`:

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

# Application Email Configuration
app.mail.from=noreply@auranotify.com
app.mail.from-name=AuraNotify
```

---

## 🔐 Security Tips

✅ Use App Passwords (Gmail), not regular passwords  
✅ Never commit real credentials to git  
✅ Use environment variables for production  
✅ Keep email logs for audit trail  
✅ Validate email addresses before sending  
✅ Rate limit email sending if needed  

---

## 📞 Support

**Check these first**:
1. ✅ Backend console logs
2. ✅ Browser console (F12)
3. ✅ Network tab (API request)
4. ✅ Spam folder (email)
5. ✅ application.properties (config)

**Files to Read**:
- `EMAIL_FEATURE_GUIDE.md` - Detailed guide
- `FRONTEND_EMAIL_GUIDE.md` - Frontend details
- `SETUP_AND_TESTING.md` - Full setup guide

---

## 🎉 You're All Set!

The email feature is ready to use. Just:
1. Update SMTP credentials
2. Restart backend
3. Toggle email button when creating notifications
4. Done! 🚀

---

**Version**: 1.0  
**Updated**: 2024-03-23  
**Status**: Production Ready ✅

