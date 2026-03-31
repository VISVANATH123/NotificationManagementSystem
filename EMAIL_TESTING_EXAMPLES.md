# Email Feature - Testing Examples & cURL Commands

## 📌 Prerequisites

Before testing, ensure:
- ✅ Backend is running on `http://localhost:3454`
- ✅ You have a valid JWT token (login first)
- ✅ SMTP credentials are configured in `application.properties`
- ✅ At least 2 users exist in the database

---

## 🔑 Getting JWT Token

### Step 1: Login to get Token

```bash
curl -X POST "http://localhost:3454/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

**Response**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 86400
}
```

### Step 2: Save Token for Testing

```bash
# Linux/Mac
export TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Windows PowerShell
$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## 📧 Test 1: Send Email to All Users

### Using cURL

```bash
curl -X POST "http://localhost:3454/api/notifications/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "System Update - Email Test",
    "message": "This is a test email notification sent to all users. Please verify you received this email.",
    "category": "SYSTEM",
    "priority": "HIGH",
    "recipients": "all",
    "sendEmail": true,
    "sendSms": false,
    "summary": "Test email to all users"
  }'
```

### Using Postman

1. **Method**: POST
2. **URL**: `http://localhost:3454/api/notifications/create`
3. **Headers**:
   ```
   Authorization: Bearer <YOUR_TOKEN>
   Content-Type: application/json
   ```
4. **Body** (raw JSON):
   ```json
   {
     "title": "System Update - Email Test",
     "message": "This is a test email notification sent to all users. Please verify you received this email.",
     "category": "SYSTEM",
     "priority": "HIGH",
     "recipients": "all",
     "sendEmail": true,
     "sendSms": false,
     "summary": "Test email to all users"
   }
   ```

### Expected Response

```json
{
  "id": 1,
  "title": "System Update - Email Test",
  "message": "This is a test email notification sent to all users. Please verify you received this email.",
  "category": "SYSTEM",
  "priority": "HIGH",
  "createdAt": "2024-03-23T10:30:00",
  "isSent": true,
  "sendEmail": true,
  "sendSms": false,
  "recipients": ["user1@example.com", "user2@example.com"]
}
```

### Backend Console Output

```
=====================================
=== BACKEND: CREATE NOTIFICATION ===
=====================================
Title: System Update - Email Test
Recipient Type: all
Selected Users: null

>>> SAVING NOTIFICATION WITH RECIPIENTS: [user1@example.com, user2@example.com]

=== NOTIFICATION PROCESSING ===
ID: 1
Title: System Update - Email Test
Send Email: true
Total Recipients: 2

📧 === SENDING EMAIL NOTIFICATIONS ===
📌 From: noreply@auranotify.com
📌 To: [user1@example.com, user2@example.com]
📌 Subject: System Update - Email Test
📌 Recipients Count: 2
✅ Email sent successfully to: user1@example.com
✅ Email sent successfully to: user2@example.com
📧 === END EMAIL NOTIFICATIONS ===
```

---

## 📧 Test 2: Send Email to Specific Users

### Using cURL

```bash
curl -X POST "http://localhost:3454/api/notifications/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Course Registration Deadline",
    "message": "Dear Student, the course registration deadline is approaching. Please complete your registration by March 31, 2024.",
    "category": "ACADEMICS",
    "priority": "HIGH",
    "recipients": "custom",
    "selectedUsers": [1, 2],
    "sendEmail": true,
    "sendSms": false,
    "summary": "Course registration deadline reminder"
  }'
```

### Using JavaScript/Fetch

```javascript
const token = localStorage.getItem('access_token');

fetch('http://localhost:3454/api/notifications/create', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    title: 'Course Registration Deadline',
    message: 'Dear Student, the course registration deadline is approaching. Please complete your registration by March 31, 2024.',
    category: 'ACADEMICS',
    priority: 'HIGH',
    recipients: 'custom',
    selectedUsers: [1, 2],
    sendEmail: true,
    sendSms: false,
    summary: 'Course registration deadline reminder'
  })
})
.then(res => res.json())
.then(data => console.log('Success:', data))
.catch(err => console.error('Error:', err));
```

### Expected Backend Logs

```
=== BACKEND: CREATE NOTIFICATION ===
Recipient Type: custom
Selected Users: [1, 2]

--- DETERMINE RECIPIENTS ---
Recipient Type: custom
✓ CASE: CUSTOM USERS
  selectedUsersObj = [1, 2]
  ✓ selectedUsersObj is a Collection
  Collection size: 2
  Found 2 users in DB
    - user1@example.com (ID: 1)
    - user2@example.com (ID: 2)
  ✓ Final recipients: [user1@example.com, user2@example.com]

📧 === SENDING EMAIL NOTIFICATIONS ===
📌 Recipients Count: 2
✅ Email sent successfully to: user1@example.com
✅ Email sent successfully to: user2@example.com
```

---

## 📧 Test 3: Send Email to Admins Only

### Using cURL

```bash
curl -X POST "http://localhost:3454/api/notifications/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Admin Alert - Unusual Activity",
    "message": "System detected unusual login activity from IP 192.168.1.100. Please review security logs.",
    "category": "SECURITY",
    "priority": "URGENT",
    "recipients": "admins",
    "sendEmail": true,
    "sendSms": false,
    "summary": "Unusual activity detected"
  }'
```

---

## 📧 Test 4: Send WITHOUT Email

### Using cURL

```bash
curl -X POST "http://localhost:3454/api/notifications/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "General Announcement",
    "message": "This notification will be shown in-app only, no email will be sent.",
    "category": "GENERAL",
    "priority": "MEDIUM",
    "recipients": "all",
    "sendEmail": false,
    "sendSms": false
  }'
```

### Expected Result

No emails are sent. Backend logs:
```
Send Email: false
📱 SMS skipped (disabled) for all recipients
(No email processing)
```

---

## 🧪 Test 5: Verify Email Contents

### What You Should See in Email

1. **Subject Line**:
   ```
   📢 System Update - Email Test
   ```

2. **Header**:
   - Purple gradient background
   - Title in white text

3. **Content**:
   - Category badge (e.g., "SYSTEM" in slate color)
   - Priority badge (e.g., "HIGH" in red)
   - Full message text
   - Summary (if provided)

4. **Metadata**:
   ```
   📅 Sent on: 2024-03-23T10:30:00
   ✉️ From: admin@example.com
   ⏰ Expires on: [date if applicable]
   ```

5. **Footer**:
   ```
   © 2024 AuraNotify. All rights reserved.
   This is an automated email. Please do not reply to this message.
   ```

---

## ⚠️ Test 6: Test Error Handling

### Invalid Email Configuration

Update `application.properties` with wrong credentials:
```properties
spring.mail.username=invalid@gmail.com
spring.mail.password=wrongpassword
```

### Expected Error

**Backend Console**:
```
❌ Failed to send email to user@example.com: 
javax.mail.AuthenticationFailedException: 535 5.7.8 Username and password not accepted
```

**Response** (Still returns 200 OK, notification is saved):
```json
{
  "id": 1,
  "isSent": true,
  "message": "Notification created but email sending failed"
}
```

### Recovery Steps

1. Fix SMTP credentials
2. Restart backend
3. Manually trigger resend (if implemented)

---

## 📊 Test 7: Test Different Categories & Priorities

### Test All Categories

```bash
# Academic Notification
curl -X POST "http://localhost:3454/api/notifications/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Exam Schedule Released",
    "message": "Final exam schedule for Spring 2024 is now available.",
    "category": "ACADEMICS",
    "priority": "HIGH",
    "recipients": "all",
    "sendEmail": true
  }'

# Sports Event
curl -X POST "http://localhost:3454/api/notifications/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Football Championship",
    "message": "Our college team advanced to the finals!",
    "category": "SPORTS",
    "priority": "MEDIUM",
    "recipients": "all",
    "sendEmail": true
  }'

# Placement Update
curl -X POST "http://localhost:3454/api/notifications/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Placement Drive - Google",
    "message": "Google is conducting campus recruitment. Register now!",
    "category": "PLACEMENT",
    "priority": "HIGH",
    "recipients": "all",
    "sendEmail": true
  }'
```

---

## 🔍 Test 8: Debug Email Sending Issues

### Enable Debug Logging

Add to `application.properties`:
```properties
logging.level.org.springframework.mail=DEBUG
logging.level.com.example.AuraBackend.service.EmailService=DEBUG
```

### Check SMTP Connection

Using PowerShell:
```powershell
# Test SMTP connection
$SMTPServer = "smtp.gmail.com"
$SMTPPort = 587

$Socket = New-Object Net.Sockets.TcpClient
try {
    $Socket.Connect($SMTPServer, $SMTPPort)
    Write-Host "✅ Connected to $SMTPServer:$SMTPPort"
} catch {
    Write-Host "❌ Connection failed: $_"
}
```

### Test Email Sending with Mail Function

Add this test endpoint temporarily (for development only):

```java
@PostMapping("/test-email")
public ResponseEntity<String> testEmail() {
    emailService.sendSimpleEmail(
        "test@example.com",
        "Test Email",
        "This is a test email to verify SMTP configuration"
    );
    return ResponseEntity.ok("Email sent");
}
```

Test it:
```bash
curl -X POST "http://localhost:3454/api/notifications/test-email" \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📈 Performance Testing

### Test with Multiple Recipients

```bash
# Send to all users (performance test)
time curl -X POST "http://localhost:3454/api/notifications/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Performance Test",
    "message": "Sending to all users at once",
    "category": "SYSTEM",
    "priority": "MEDIUM",
    "recipients": "all",
    "sendEmail": true
  }'
```

**Expected Times**:
- 5 users: ~3-5 seconds
- 10 users: ~7-10 seconds
- 50+ users: Consider async implementation

---

## ✅ Complete Test Checklist

- [ ] Test 1: Send email to all users
  - [ ] Backend logs show "Email sent successfully"
  - [ ] Email arrives in recipient inbox
  - [ ] Email template renders correctly

- [ ] Test 2: Send email to specific users
  - [ ] Only selected users receive emails
  - [ ] Other users don't receive emails
  - [ ] User count matches selectedUsers array

- [ ] Test 3: Send email to admins only
  - [ ] Only admin users receive emails
  - [ ] Regular users don't receive emails

- [ ] Test 4: Send without email enabled
  - [ ] No emails are sent
  - [ ] Notification still created
  - [ ] Backend logs show "Send Email: false"

- [ ] Test 5: Verify email contents
  - [ ] Subject line has title
  - [ ] Category badge displays correctly
  - [ ] Priority badge displays correctly
  - [ ] Message content is readable
  - [ ] Email from address is correct
  - [ ] Footer has branding

- [ ] Test 6: Test error handling
  - [ ] Wrong SMTP credentials show error
  - [ ] Invalid email addresses are handled
  - [ ] One failed email doesn't stop others
  - [ ] Errors are logged properly

- [ ] Test 7: Test all categories
  - [ ] Each category shows correct color
  - [ ] Badges display correctly

- [ ] Test 8: Test different priorities
  - [ ] Each priority shows correct color
  - [ ] Badges display correctly

---

## 🐛 Troubleshooting Tests

### Email Not Arriving?

1. Check spam/junk folder
2. Verify recipient email in database: `SELECT email FROM users;`
3. Check backend logs for errors
4. Verify SMTP credentials are correct
5. Check firewall isn't blocking port 587

### Wrong Email Template?

1. Verify `EmailService.buildEmailContent()` is being called
2. Check HTML rendering in email client
3. Test with different email clients (Gmail, Outlook, etc.)

### No Logs Appearing?

1. Verify logging level is DEBUG
2. Check backend console for output
3. Add more console.log statements
4. Restart backend to pick up log changes

---

## 📋 Sample Email Content for Testing

### Test Email 1 - Academic

**Title**: Exam Schedule Released  
**Message**: The final examination schedule for the Spring 2024 semester has been released. Please check the academic portal for your specific exam dates and times.  
**Category**: ACADEMICS  
**Priority**: HIGH  

### Test Email 2 - System

**Title**: Scheduled Maintenance  
**Message**: System maintenance is scheduled for Sunday, March 24, 2024 from 02:00 AM to 04:00 AM. During this time, the platform will be unavailable.  
**Category**: SYSTEM  
**Priority**: HIGH  

### Test Email 3 - Placement

**Title**: Amazon Recruitment Drive  
**Message**: Amazon will be conducting campus recruitment interviews. Interested students can register through the placement portal. Last date to register: March 25, 2024.  
**Category**: PLACEMENT  
**Priority**: MEDIUM  

---

## 📞 Support

If tests fail:
1. Check application.properties for SMTP settings
2. Review backend logs for error messages
3. Test SMTP connection manually
4. Verify user emails exist in database
5. Check JWT token is valid
6. Ensure "sendEmail" is true in request

For more help, see: `EMAIL_FEATURE_GUIDE.md` and `SETUP_AND_TESTING.md`

