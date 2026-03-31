# 🚀 SMS Not Sending - Quick Fix Checklist

## ⚡ **5-Minute Fix Checklist**

### 1. **Verify Backend Configuration** (30 seconds)
Open: `AuraBackend/src/main/resources/application.properties`

Ensure these lines exist and are uncommented:
```ini
sms.enabled=true
sms.provider=textbelt
sms.textbelt.api-url=https://textbelt.com/text
sms.textbelt.api-key=textbelt
```

✅ If changed, restart the backend server

### 2. **Check Frontend Phone Input Format** (1 minute)

When entering phone numbers in the SMS field, use one of these formats:

**For Indian Numbers:**
```
+919876543210
```
OR
```
+91 (987) 654-3210
```
OR
```
919876543210
```

All will be auto-normalized to: `+919876543210`

### 3. **Enable SMS in Notification Form** (30 seconds)

In Create Notification page:
- [ ] Toggle "SMS Notification" switch to ON
- [ ] Enter phone numbers in the textarea
- [ ] Make sure "Send Email" or "Send SMS" is enabled
- [ ] Click "Send" or "Schedule"

### 4. **Check Backend Logs** (1 minute)

After sending, look in console for:

**✅ Success indicates:**
```
📱 === SMS NOTIFICATION SERVICE ===
SMS Enabled: true
Phone numbers provided: 1
Phone numbers: [+919876543210]
➤ Processing phone: +919876543210
=== SENDING SMS VIA TEXTBELT ===
✓ SMS API response for +919876543210: {"success":true,...}
=== SMS SENT SUCCESSFULLY ===
```

**❌ Failure indicators and fixes:**

| Log Message | Cause | Fix |
|---|---|---|
| `SMS disabled by configuration` | `sms.enabled=false` | Set to `true` in application.properties |
| `No phone numbers provided` | No phones extracted | Enter phone with country code: `+919876...` |
| `Unsupported SMS provider` | Wrong provider name | Change to `sms.provider=textbelt` |
| `Failed to send SMS` | API issue or invalid phone | Check API key and phone format |

### 5. **Verify Phone Number Format** (30 seconds)

Phone number validation pattern: `^[+0-9]{7,16}$`

Valid examples:
- ✅ `+919876543210` 
- ✅ `+1 (987) 654-3210` (auto-normalized)
- ✅ `919876543210` (auto-converted to +919876543210)
- ✅ `+44 1234 567890`

Invalid examples:
- ❌ `9876543210` (missing country code)
- ❌ `abc123` (non-numeric)
- ❌ `+919876543210 x123` (contains extension)

---

## 🔧 **Configuration Template**

If SMS is not configured at all, add this to `application.properties`:

```ini
# SMS Configuration (Textbelt)
sms.enabled=true
sms.provider=textbelt
sms.textbelt.api-url=https://textbelt.com/text
sms.textbelt.api-key=textbelt
```

Then **restart backend**.

---

## 🧪 **One-Minute Manual Test**

### Windows PowerShell:
```powershell
# Test Textbelt API directly
$params = @{
    phone = "+919876543210"
    message = "Test SMS"
    key = "textbelt"
}

$body = ($params.GetEnumerator() | ForEach-Object {"$($_.Name)=$($_.Value)"}) -join "&"

Invoke-WebRequest -Uri "https://textbelt.com/text" `
    -Method POST `
    -ContentType "application/x-www-form-urlencoded" `
    -Body $body -Verbose
```

### Expected Response:
```json
{
  "success": true,
  "quotaRemaining": 1,
  "textId": "12345"
}
```

If you see `"success": false`, check the error message.

---

## 📱 **UI Flow**

1. **Create Notification** page
2. Fill Title & Message
3. Choose Category & Priority
4. Select "Custom" recipients (or "All"/"Admins")
5. **Toggle "SMS Notification" ON** ⬅️ **KEY STEP**
6. Enter phone numbers:
   ```
   +919876543210
   +918765432109
   ```
7. Optionally toggle "Email Notification" 
8. Click "Send" (or schedule for later)
9. **Check backend console for logs** ⬅️ **Verify Success**

---

## ❌ **Most Common Mistakes**

| Mistake | Impact | Fix |
|---------|--------|-----|
| Forgot to toggle "Send SMS" | SMS not sent | Enable toggle in form |
| Phone without country code: `9876543210` | Rejected | Use `+919876543210` |
| `sms.enabled=false` | SMS disabled globally | Change to `true` |
| API key is blank | API call fails | Set valid Textbelt key |
| No phone numbers entered | No recipients | Enter valid phone numbers |
| Backend not restarted | Old config used | Restart the backend service |

---

## 🎯 **Decision Tree**

```
Does SMS appear in logs?
│
├─ NO → Check sms.enabled=true in application.properties
│       → Restart backend
│       → Try again
│
└─ YES → Check for "✓ SMS API response"
         │
         ├─ SUCCESS → SMS sent! Check inbox
         │
         └─ FAILED → Check:
                     - Phone number format (needs +91 for India)
                     - Textbelt API key validity
                     - Network connectivity to textbelt.com
```

---

## 📞 **Support Info**

**Backend Service URL:** `http://localhost:3454`

**Frontend URLs:** 
- `http://localhost:3000` (if React)
- `http://localhost:5173` (if Vite)

**SMS Provider:** Textbelt (https://textbelt.com)

**Free Tier Limits:**
- 1 SMS per day
- US numbers initially
- Limited support

---

## ✅ **Final Checklist Before Calling It Fixed**

- [ ] `sms.enabled=true` confirmed in application.properties
- [ ] Backend restarted after configuration changes
- [ ] "Send SMS" toggle enabled in notification form
- [ ] Phone numbers entered in format: `+919876543210`
- [ ] Logs show "SMS SENT SUCCESSFULLY"
- [ ] SMS API response shows `"success": true`


