# 🚀 EMAIL FEATURE - STARTUP GUIDE

## ⏱️ Total Setup Time: ~10 minutes

---

## STEP 1: Configure Email (2 minutes)

### For Gmail Users:

1. **Enable 2FA** (if not already done)
   - Go to: https://myaccount.google.com/security
   - Search "2-Step Verification" → Enable it

2. **Get App Password**
   - Go to: https://myaccount.google.com/apppasswords
   - Select: Mail → Windows Computer
   - Copy the 16-character password

3. **Update Configuration**
   - Open: `AuraBackend/src/main/resources/application.properties`
   - Find:
     ```properties
     spring.mail.username=your-email@gmail.com
     spring.mail.password=your-app-password
     ```
   - Replace with your Gmail and app password (no spaces)

### For Other Email Providers:

**Office 365/Outlook:**
```properties
spring.mail.host=smtp.office365.com
spring.mail.port=587
spring.mail.username=your-email@outlook.com
spring.mail.password=your-password
```

**Custom SMTP:**
```properties
spring.mail.host=mail.yourdomain.com
spring.mail.port=587
spring.mail.username=username
spring.mail.password=password
```

---

## STEP 2: Build Backend (3 minutes)

```bash
cd C:\Users\viswa\Downloads\PCDP\AuraBackend

# Clean and build
mvn clean install

# Expected output should show:
# [INFO] BUILD SUCCESS
```

---

## STEP 3: Start Backend (1 minute)

### Option A: Using Maven
```bash
cd AuraBackend
mvn spring-boot:run
```

### Option B: Using IDE
- Open `AuraBackend/src/main/java/com/example/AuraBackend/NotificationTestServer.java`
- Click "Run" button in your IDE

### Option C: Using JAR
```bash
cd AuraBackend/target
java -jar AuraBackend-0.0.1-SNAPSHOT.jar
```

**Check startup logs:**
```
Started AuraBackendApplication in X seconds
Server is running on port 3454
✅ All systems ready
```

---

## STEP 4: Start Frontend (2 minutes)

```bash
cd C:\Users\viswa\Downloads\PCDP\auranotify-ai\ (1)\

# Install dependencies (if needed)
npm install

# Start development server
npm run dev
```

**Expected output:**
```
VITE v... ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Press h to show help
```

---

## STEP 5: Test Email Feature (2 minutes)

### 5a. Login to App
- Open: http://localhost:5173
- Login with credentials:
  - Email: `admin@example.com` (or any admin user)
  - Password: `password123` (or your password)

### 5b. Create Notification
- Click "Create Notification" in sidebar
- Fill in form:
  - **Title**: "Test Email Notification"
  - **Message**: "This is a test email to verify the feature works."
  - **Category**: "SYSTEM" (or any)
  - **Priority**: "HIGH" (or any)
  - **Recipients**: "All Users"

### 5c. Enable Email
- Scroll down to "Extra Channels" section
- Click "Email Notification" button
  - Should turn **BLUE** with a **✓ checkmark**
  - Gray = Email OFF
  - Blue = Email ON

### 5d. Send Notification
- Click "Send Notification Now" button
- Wait for success message: "✅ Notification created and sent successfully!"

### 5e: Verify Email Sent

**Check Backend Logs:**
```
📧 === SENDING EMAIL NOTIFICATIONS ===
📌 From: noreply@auranotify.com
📌 To: [user@example.com]
✅ Email sent successfully to: user@example.com
```

**Check Email Inbox:**
- Open recipient's email
- Look for email from: `noreply@auranotify.com`
- Subject should be: `📢 Test Email Notification`
- Email should have:
  - Purple header with title
  - Category badge (SYSTEM)
  - Priority badge (HIGH)
  - Full message content
  - Professional footer

---

## ✅ VERIFICATION CHECKLIST

- [ ] Backend starts successfully on port 3454
- [ ] Frontend starts successfully on port 5173
- [ ] Can login to application
- [ ] Create Notification page loads
- [ ] Email toggle button visible and functional
- [ ] Email toggle turns blue when clicked
- [ ] Notification submits successfully
- [ ] Backend logs show "Email sent successfully"
- [ ] Email arrives in recipient's inbox
- [ ] Email template displays correctly

---

## 🐛 QUICK TROUBLESHOOTING

### Backend Won't Start
```bash
# 1. Check syntax in application.properties
mvn validate

# 2. Check dependencies
mvn dependency:resolve

# 3. Clean and rebuild
mvn clean install

# 4. Check for port 3454 already in use
# Windows:
netstat -ano | findstr :3454
# Kill the process if needed
taskkill /PID <process_id> /F
```

### Email Not Sending
```bash
# 1. Check SMTP credentials in application.properties
# 2. Verify Gmail App Password (16 chars, no spaces)
# 3. Check backend logs for error messages
# 4. Restart backend after config changes
```

### Frontend Not Showing Email Button
```bash
# 1. Check browser console (F12)
# 2. Clear browser cache
# 3. Restart frontend dev server
# 4. Check CreateNotification.tsx exists
```

---

## 📊 WHAT HAPPENS WHEN YOU SEND

```
Frontend (React)
    ↓
Form submitted with sendEmail = true
    ↓
API Request to: POST /api/notifications/create
    ↓
Backend (Spring Boot)
    ↓
NotificationService receives request
    ↓
Creates notification entity
    ↓
Determines recipients
    ↓
Calls EmailService
    ↓
EmailService.sendNotificationEmail()
    ↓
For each recipient:
  ├─ Build HTML template
  ├─ Send via SMTP (Gmail)
  └─ Log result
    ↓
Return success response
    ↓
Frontend shows: "✅ Notification created!"
    ↓
Recipient receives email
```

---

## 🎯 KEY FILES LOCATIONS

```
Backend:
├─ EmailService.java
│  └─ AuraBackend/src/main/java/com/example/AuraBackend/service/EmailService.java
├─ NotificationService.java (updated)
│  └─ AuraBackend/src/main/java/com/example/AuraBackend/service/NotificationService.java
├─ application.properties (updated)
│  └─ AuraBackend/src/main/resources/application.properties
└─ pom.xml (updated)
   └─ AuraBackend/pom.xml

Frontend:
├─ CreateNotification.tsx (email button ready)
│  └─ auranotify-ai/src/pages/CreateNotification.tsx
└─ notificationService.ts (sendEmail integrated)
   └─ auranotify-ai/src/services/notificationService.ts
```

---

## 📖 DOCUMENTATION

**Start here**: `EMAIL_QUICK_REFERENCE.md` (2-minute read)

**Then read**: 
1. `EMAIL_IMPLEMENTATION_COMPLETE.md` - What's been done
2. `EMAIL_FEATURE_GUIDE.md` - Detailed backend guide
3. `FRONTEND_EMAIL_GUIDE.md` - Frontend details
4. `EMAIL_TESTING_EXAMPLES.md` - Test examples

---

## 💡 TIPS

1. **Use Test Account**: Create a test Gmail account for development
2. **Check Spam**: If email not in inbox, check spam folder
3. **View Logs**: Keep backend console visible to see email logs
4. **Test Modes**: Try all recipient types (All, Admins, Custom)
5. **Different Clients**: Test emails in Gmail, Outlook, etc.

---

## 🔐 SECURITY REMINDERS

✅ Use App Passwords, not regular Gmail passwords
✅ Never commit real credentials to git
✅ Use environment variables in production
✅ Keep SMTP credentials private
✅ Enable 2FA on email account

---

## 📞 GETTING HELP

If stuck:
1. Check backend logs for errors
2. Check browser console (F12)
3. Verify email configuration
4. Test SMTP connection manually
5. Review documentation files

---

## 🎉 SUCCESS!

Once you see this in backend logs:
```
✅ Email sent successfully to: user@example.com
```

And this in your browser:
```
✅ Notification created and sent successfully!
```

**Congratulations!** 🚀 Your email feature is working!

---

## NEXT STEPS

1. **Test all features**
   - Send to different recipient types
   - Try different categories and priorities
   - Test with/without email enabled

2. **Monitor emails**
   - Check different email clients
   - Verify template rendering
   - Test on mobile too

3. **Scale up**
   - Test with more users
   - Monitor performance
   - Consider async if sending to 100+ users

4. **Customize** (Optional)
   - Change sender name/email
   - Modify email colors
   - Add custom branding

---

**Good luck! 🚀**

**Questions?** → Check documentation files
**Stuck?** → Review troubleshooting section
**Ready?** → Start the application!

---

Setup completed: ✅
Status: Ready for use
Date: March 23, 2026

