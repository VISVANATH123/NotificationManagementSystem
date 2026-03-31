# SMS Debugging Steps - Detailed Analysis

## 🔬 **Step-by-Step Debugging Process**

### Phase 1: Backend Configuration Check

#### Step 1.1: Verify Properties File
```bash
# Open file:
AuraBackend/src/main/resources/application.properties

# Search for SMS configuration block (should be at bottom):
```

Expected content:
```ini
# SMS Configuration (Textbelt free key supports limited testing usage)
sms.enabled=true
sms.provider=textbelt
sms.textbelt.api-url=https://textbelt.com/text
sms.textbelt.api-key=textbelt
```

**Issues to check:**
- [ ] Is `sms.enabled` set to `true`? (not `false`)
- [ ] Is `sms.provider` set to `textbelt`? (not `aws`, `twilio`, etc.)
- [ ] Is URL correct: `https://textbelt.com/text`?
- [ ] Is there an API key set? (at minimum `textbelt` for free)

#### Step 1.2: Verify Java Service Configuration
```bash
# Check SmsService.java has:
File: AuraBackend/src/main/java/com/example/AuraBackend/service/SmsService.java
```

Should contain:
```java
@Value("${sms.enabled:false}")
private boolean smsEnabled;

@Value("${sms.provider:textbelt}")
private String provider;

@Value("${sms.textbelt.api-url:https://textbelt.com/text}")
private String textbeltApiUrl;

@Value("${sms.textbelt.api-key:textbelt}")
private String textbeltApiKey;
```

✅ **Action**: If changes made, save and restart backend

---

### Phase 2: Frontend Validation Check

#### Step 2.1: Check Form Submission in Browser
1. Open Create Notification page
2. Open **Browser DevTools** (F12)
3. Go to **Console** tab
4. Fill form and submit
5. Look for logs like:

```javascript
=== DEBUG FORM SUBMISSION ===
formData: {...}
selectedUsers: [...]
=== REQUEST DATA ===
recipients type: custom
selectedUsers: [...]
requestData: {...}
=== END REQUEST ===
=== CONVERT CREATE REQUEST DEBUG ===
Input formData: {...}
backendRequest to send: {...}
=== END CONVERT DEBUG ===
```

**What to verify:**
- [ ] `sendSms: true` is present?
- [ ] `smsRecipients` has phone numbers? (or `selectedUsers` has IDs)
- [ ] Phone numbers in format like `+919876543210`?

#### Step 2.2: Check Network Request
1. Still in DevTools, go to **Network** tab
2. Filter by `XHR` (XMLHttpRequest)
3. Submit form again
4. Find request to `/api/notifications/create`
5. Click it and check **Request/Response tabs**

**Request Payload should contain:**
```json
{
  "title": "...",
  "message": "...",
  "sendSms": true,
  "smsRecipients": ["+919876543210", ...],
  ...
}
```

**Response should be:**
```json
{
  "id": 123,
  "title": "...",
  "isSent": true,
  ...
}
```

---

### Phase 3: Backend Processing Check

#### Step 3.1: Capture Backend Logs
1. Start backend (Maven or IDE)
2. Watch console output
3. Submit notification with SMS via frontend
4. Look for these log sections:

**Section A: Request Received**
```
=====================================
=== BACKEND: CREATE NOTIFICATION ===
=====================================
Title: [Your Title]
Recipient Type: [all/admins/custom]
Selected Users: [...]
Current User (Sender): [email@example.com]
=====================================
```

**Section B: Recipients Processing**
```
--- DETERMINE RECIPIENTS ---
Recipient Type: [type]
Current User (Sender): [email]
--- FINAL RECIPIENTS (excluding sender): [count] recipients ---
```

**Section C: SMS Extraction** ⭐ **MOST IMPORTANT**
```
DEBUG: extractSmsRecipients - raw value: [value] (type: [type])
DEBUG: Processing Collection/String, size: [count]
✓ Added phone from collection/string: +919876543210
DEBUG: After direct SMS recipients extraction - count: [count]
DEBUG: Final SMS recipients count: [count], phones: [+919876543210]
```

**What to check:**
- [ ] Is `raw value` showing the phone numbers?
- [ ] Is the `type` correct? (should be `ArrayList` or `String`)
- [ ] Is count > 0?
- [ ] Are phone numbers normalized correctly?

**Section D: Notification Processing**
```
=== NOTIFICATION PROCESSING ===
ID: 123
Title: ...
Send SMS: true
SMS Recipients: [+919876543210]
```

**Section E: SMS Sending** ⭐ **CRITICAL**
```
📱 === SMS NOTIFICATION SERVICE ===
SMS Enabled: true
Provider: textbelt
Phone numbers provided: 1
Phone numbers: [+919876543210]
Message to send: [AuraNotify] Title: Message...
Starting to send SMS to 1 recipients...

➤ Processing phone: +919876543210

=== SENDING SMS VIA TEXTBELT ===
Phone: +919876543210
Message: [AuraNotify] Title: Message...
API URL: https://textbelt.com/text
API Key: ***
SMS Enabled: true
Making POST request...
✓ SMS API response for +919876543210: {"success":true,"quotaRemaining":1,"textId":"12345"}
=== SMS SENT SUCCESSFULLY ===

📱 === SMS NOTIFICATION COMPLETE ===
```

---

### Phase 4: Textbelt API Response Analysis

#### If SMS response shows `"success": false`

**Common error responses:**

1. **Invalid phone format:**
```json
{
  "success": false,
  "error": "Invalid phone number"
}
```
**Fix:** Add country code: `+919876543210` (not `9876543210`)

2. **Quota exceeded:**
```json
{
  "success": false,
  "error": "Out of quota",
  "quotaRemaining": 0
}
```
**Fix:** Free tier = 1 SMS/day. Wait until tomorrow or buy paid key.

3. **Invalid API key:**
```json
{
  "success": false,
  "error": "Invalid API key"
}
```
**Fix:** Check `sms.textbelt.api-key` in application.properties

4. **Network error:**
```
Failed to send SMS to +919876543210: I/O error on POST
```
**Fix:** 
- Check internet connection
- Check if firewall blocks textbelt.com
- Check DNS resolution

---

### Phase 5: Database Validation

If using selected users' phone numbers:

```sql
-- Connect to PostgreSQL
-- Database: AuraNotify
-- User: postgres

-- Check users table
SELECT id, email, phone_number, enabled 
FROM users 
WHERE phone_number IS NOT NULL;

-- Example output:
-- id | email | phone_number | enabled
-- 1 | user1@example.com | +919876543210 | true
-- 2 | user2@example.com | 918765432109 | true

-- Check notification record
SELECT id, title, send_sms, sms_recipients, created_at 
FROM notifications 
ORDER BY id DESC LIMIT 1;

-- Example output:
-- id | title | send_sms | sms_recipients | created_at
-- 100 | Test | true | {"+919876543210"} | 2024-03-26 10:30:00

-- Check if SMS recipients were saved
SELECT * FROM notification_sms_recipients 
WHERE notification_id = 100;

-- Example output:
-- notification_id | phone_number
-- 100 | +919876543210
```

---

## 📊 **Diagnostic Decision Tree**

```
START: SMS Not Received

├─ Does backend log show "SMS Enabled: true"?
│  ├─ NO → Check sms.enabled in application.properties
│  │        Restart backend
│  └─ YES → Continue
│
├─ Does backend show "Phone numbers provided: [count > 0]"?
│  ├─ NO → Check:
│  │       - Did you toggle "Send SMS" in frontend?
│  │       - Did you enter phone numbers or select users?
│  │       - Are phone numbers in format +919876543210?
│  ├─ YES → Continue
│
├─ Does backend show "SMS API response: {"success": true}"?
│  ├─ NO → Check:
│  │       - Phone format (must start with +)
│  │       - Textbelt API key in application.properties
│  │       - Textbelt quota (1 per day for free)
│  │       - Network connectivity to textbelt.com
│  └─ YES → SMS SENT! 
│           Check your phone for the message
│           (may take 10-30 seconds to arrive)
│
└─ Logs not showing at all?
   └─ Check:
      - Backend actually running?
      - Console log output visible?
      - Submitted form with SMS enabled?
      - Check for exceptions or errors above
```

---

## 🧪 **Manual Test Commands**

### PowerShell Test #1: Direct HTTP Request
```powershell
$phone = "+919876543210"
$message = "Test from PowerShell"
$key = "textbelt"

$body = "phone=$phone&message=$message&key=$key"

Invoke-WebRequest -Uri "https://textbelt.com/text" `
    -Method POST `
    -ContentType "application/x-www-form-urlencoded" `
    -Body $body | Select-Object -ExpandProperty Content
```

Expected output:
```json
{"success":true,"quotaRemaining":1,"textId":"c1234567"}
```

### PowerShell Test #2: Check Network Connectivity
```powershell
# Can you reach textbelt.com?
Test-Connection -ComputerName textbelt.com -Count 1 -Verbose

# Can you resolve DNS?
Resolve-DnsName textbelt.com
```

### PowerShell Test #3: Check Backend Endpoint
```powershell
# Test backend is running
Invoke-WebRequest -Uri "http://localhost:3454/api/notifications/all" `
    -Method GET `
    -Headers @{"Authorization"="Bearer YOUR_JWT_TOKEN"}
```

---

## 📝 **Log Collection Template**

When reporting issues, collect:

1. **Configuration:**
   ```
   sms.enabled = [true/false]
   sms.provider = [textbelt/other]
   sms.textbelt.api-key = [first 5 chars]***
   ```

2. **Backend Logs (search for "📱"):**
   ```
   [Paste relevant log section here]
   ```

3. **Phone Number Entered:**
   ```
   Format: [e.g., +919876543210]
   ```

4. **Browser Console Error (if any):**
   ```
   [Paste error here]
   ```

5. **Textbelt API Response:**
   ```
   [Paste JSON response here]
   ```


