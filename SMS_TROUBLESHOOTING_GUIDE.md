# SMS Not Sending - Troubleshooting Guide

## Overview
Based on the code analysis, SMS delivery has multiple checkpoints. This guide will help identify which stage is failing.

---

## 🔍 **Diagnostic Steps**

### Step 1: Check Backend Logs
Run your backend and look for these log patterns when sending an SMS notification:

```
📱 === SMS NOTIFICATION SERVICE ===
SMS Enabled: [true/false]
Provider: textbelt
Phone numbers provided: [count]
Phone numbers: [+919999999999, ...]
```

**If you see:**
- ❌ SMS disabled → Go to **Issue #1**
- ❌ No phone numbers provided → Go to **Issue #2**
- ❌ Unsupported SMS provider → Go to **Issue #3**

### Step 2: Check SMS Sending Logs
Look for these logs:

```
➤ Processing phone: +919999999999

=== SENDING SMS VIA TEXTBELT ===
Phone: +919999999999
Message: [AuraNotify] ...
API URL: https://textbelt.com/text
API Key: ***
SMS Enabled: true
Making POST request...
✓ SMS API response for +919999999999: [RESPONSE JSON]
=== SMS SENT SUCCESSFULLY ===
```

**If the logs don't appear, check the earlier logs first.**

---

## 🐛 **Common Issues & Solutions**

### Issue #1: SMS Disabled by Configuration
**Symptom:** `❌ SMS disabled by configuration. Skipping SMS delivery.`

**Cause:** `sms.enabled=false` in `application.properties`

**Solution:**
```ini
# In: AuraBackend/src/main/resources/application.properties
sms.enabled=true
sms.provider=textbelt
sms.textbelt.api-url=https://textbelt.com/text
sms.textbelt.api-key=textbelt
```

Then restart the backend server.

---

### Issue #2: No Phone Numbers Extracted
**Symptom:** `❌ No phone numbers provided for SMS delivery.`

**Cause:** Phone numbers not being extracted from frontend or database

**Debug Steps:**

#### A. Check the backend debug logs for:
```
DEBUG: extractSmsRecipients - raw value: [value] (type: [type])
DEBUG: Processing Collection/String, size: [count]
DEBUG: After direct SMS recipients extraction - count: 0
✓ Extracted [count] phone numbers from selected users
DEBUG: Final SMS recipients count: [count], phones: [...]
```

#### B. Check Phone Number Format
Phone numbers must match this pattern: `^[+0-9]{7,16}$`

Valid examples:
- ✅ `+919876543210` (with country code)
- ✅ `919876543210` (will be auto-converted to +919876543210)
- ✅ `+1 (987) 654-3210` (will be normalized to +19876543210)

Invalid examples:
- ❌ `9876543210` (too short, needs +91 or country code)
- ❌ `+919876543210 x123` (contains extension)
- ❌ `abc123` (contains non-numeric)

#### C. Frontend: Directly Input Phone Numbers
In the Create Notification form:
1. **Check "Send SMS"** toggle
2. Enter phone numbers in the textarea field:
   ```
   +919999999999
   +918888888888
   ```
   or
   ```
   +919999999999, +918888888888
   ```

#### D. Frontend: Use Selected Users with Phone Numbers
Alternatively:
1. Make sure users have phone numbers registered in their profiles
2. Select "Custom recipients" 
3. Select users
4. Check "Send SMS" - it will use selected users' phone numbers

**To check users' phone numbers:**
```sql
-- Run in PostgreSQL
SELECT id, email, phone_number FROM users;
```

**To add phone numbers to users:**
Update user profile → Add phone number → Save

---

### Issue #3: Wrong SMS Provider
**Symptom:** `❌ Unsupported SMS provider configured: [provider]`

**Solution:**
Ensure application.properties has:
```ini
sms.provider=textbelt
```

---

### Issue #4: Textbelt API Issues
**Symptom:** SMS silently fails, no API response logs

**Causes:**
1. **Invalid API Key** - Using "textbelt" (free tier) has limitations
2. **Phone Number Format** - Textbelt requires `+` prefix and country code
3. **Rate Limiting** - Free tier has limited requests
4. **Network/Firewall** - Can't reach textbelt.com

**Solutions:**

#### Option A: Use Free Tier (Limited)
```ini
sms.textbelt.api-key=textbelt
```
Limitations:
- Maximum 1 SMS per day (testing only)
- US phone numbers only initially
- Limited support

#### Option B: Get Paid API Key
1. Visit: https://textbelt.com
2. Sign up for account
3. Get API key from dashboard
4. Update configuration:
   ```ini
   sms.textbelt.api-key=YOUR_PAID_KEY_HERE
   ```

#### Option C: Test Textbelt Directly
```bash
# Test with curl (Windows PowerShell)
$params = @{
    "phone" = "+919876543210"
    "message" = "Test message from Textbelt"
    "key" = "textbelt"
}

$body = [System.Web.HttpUtility]::UrlEncode($params | ConvertTo-Json)

Invoke-WebRequest -Uri "https://textbelt.com/text" `
    -Method POST `
    -ContentType "application/x-www-form-urlencoded" `
    -Body "phone=+919876543210&message=Test+message&key=textbelt"
```

Expected successful response:
```json
{
  "success": true,
  "quotaRemaining": 1,
  "textId": "12345"
}
```

---

## 📋 **Verification Checklist**

- [ ] `sms.enabled=true` in application.properties
- [ ] `sms.provider=textbelt` is set
- [ ] Textbelt API URL: `https://textbelt.com/text` (correct)
- [ ] Textbelt API Key is valid (check quota at textbelt.com)
- [ ] Phone number includes country code (e.g., +91 for India)
- [ ] Phone number format: `+[country_code][number]` (7-16 digits total)
- [ ] Backend restarted after changing configuration
- [ ] Notification form has "Send SMS" checked
- [ ] Phone numbers provided directly OR users with phone numbers selected
- [ ] Backend logs show SMS being processed (search for "📱 SMS")

---

## 🧪 **Testing the Complete Flow**

### Backend Test (Java)
```java
// In NotificationTestServer.java or create a test endpoint
Set<String> testPhones = new HashSet<>();
testPhones.add("+919876543210");  // Replace with your number

Notification testNotif = new Notification(
    "Test Title",
    "Test Message",
    Notification.Category.TECHNICAL,
    Notification.Priority.HIGH,
    "system"
);

smsService.sendNotificationSms(testNotif, testPhones);
```

### Frontend Test
1. Go to "Create Notification" page
2. Fill in title and message
3. Set category and priority
4. **Enable "Send SMS"** toggle
5. Enter test phone number: `+919876543210`
6. Click "Send"
7. Check backend logs for "SMS SENT SUCCESSFULLY"

---

## 📞 **India-Specific Setup**

For Indian phone numbers:
- Country code: `+91`
- Number format: `+91XXXXXXXXXX` (10 digits after country code)
- Example: `+919876543210`
- Alternative format (auto-converts): `919876543210` → `+919876543210`

---

## 🔐 **Security Note**

The Textbelt free API key (`textbelt`) is publicly shared and has rate limiting. For production:
1. Get your own paid API key from https://textbelt.com
2. Store it securely in environment variables:
   ```ini
   sms.textbelt.api-key=${SMS_API_KEY}
   ```

---

## 📝 **Quick Debug Command**

To see all SMS-related logs:
```bash
# In application logs, filter for:
"SMS" OR "📱" OR "Textbelt" OR "phone"
```

---

## 🆘 **Still Not Working?**

1. **Check database**: Phone numbers stored correctly?
   ```sql
   SELECT id, email, phone_number FROM users WHERE phone_number IS NOT NULL;
   ```

2. **Check notification record**:
   ```sql
   SELECT id, title, send_sms, sms_recipients FROM notifications ORDER BY id DESC LIMIT 1;
   ```

3. **Enable more verbose logging** - Add to application.properties:
   ```ini
   logging.level.com.example.AuraBackend=DEBUG
   logging.level.org.springframework.web.client=DEBUG
   ```

4. **Check firewall/network** - Can your backend reach textbelt.com?
   ```bash
   Test-Connection textbelt.com -Count 1
   ```


