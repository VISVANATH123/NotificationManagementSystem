# 📱 SMS Not Sending - Visual Troubleshooting Guide

## 🎬 **Visual Flow & What to Check**

### The SMS Journey

```
┌─────────────────────────────────────────────────────┐
│  USER SENDS NOTIFICATION WITH SMS                  │
│  (From Frontend UI)                                 │
└────────────────┬──────────────────────────────────┘
                 │
                 ▼
        ┌────────────────┐
        │ Check Frontend │
        │   Form Inputs  │
        └────────┬───────┘
                 │
      ┌──────────┴──────────┐
      │                     │
      ▼                     ▼
✅ SMS Toggle ON?    ❌ SMS Toggle OFF?
✅ Phone entered?         └─→ STOP: Enable SMS
✅ Format: +919...              in form
      │
      ▼
  Backend receives
  notification request
      │
      ▼
   ┌────────────────────────┐
   │ Check Configuration    │
   └────────┬───────────────┘
            │
   ┌────────┴─────────┐
   │                  │
   ▼                  ▼
sms.enabled=true?   sms.enabled=false?
   │                  │
   ✅ YES             ❌ NO
   │                  │
   │              Restart backend
   │              with true setting
   │
   ▼
Extract Phone Numbers
   │
   ├─ From direct input? (+919...)
   │
   └─ From selected users?
   │  (must have phone_number in DB)
   │
   ▼
Validate Phone Format
   │
   ├─ +919876543210     ✅ Valid
   ├─ 919876543210      ✅ Auto-converts
   ├─ +91 987654...     ✅ Auto-normalizes
   │
   └─ 9876543210        ❌ Invalid (missing +)
   └─ abc123            ❌ Invalid (non-numeric)
   │
   ▼
Send to Textbelt API
   │
   ├─ Success (200 OK)           ✅ SMS queued
   ├─ Invalid phone (400)         ❌ Check format
   ├─ Quota exceeded             ❌ Wait 24hrs
   └─ API key invalid            ❌ Check key
   │
   ▼
SMS Delivered to Device
   │
   ▼
✅ Message in inbox!
```

---

## 📝 **Configuration Checklist**

### File: `application.properties`

```
┌─────────────────────────────────────────┐
│ Locate:                                 │
│ AuraBackend/src/main/resources/         │
│ application.properties                  │
└─────────────────────────────────────────┘

SEARCH FOR (at end of file):

┌───────────────────────────────────────────┐
│ # SMS Configuration (Textbelt)            │
│                                           │
│ sms.enabled=true          ← Change if false
│ sms.provider=textbelt     ← Must be textbelt
│ sms.textbelt.api-url=...  ← Verify URL correct
│ sms.textbelt.api-key=...  ← Verify key set
└───────────────────────────────────────────┘

If ANY line is wrong:
1. Fix it
2. Restart Backend (CRITICAL!)
3. Try SMS again
```

---

## 📱 **Frontend Form Walkthrough**

### Create Notification Page

```
┌──────────────────────────────────────────────────┐
│ CREATE NOTIFICATION                              │
├──────────────────────────────────────────────────┤
│                                                  │
│ Title: [____________]                           │
│ Message: [_____________]                        │
│ Category: [Academics ▼]                         │
│ Priority: [Medium ▼]                            │
│                                                  │
│ Recipients:                                      │
│ ◉ All Users                                      │
│ ○ Admins Only                                    │
│ ○ Custom (Select specific users)                │
│                                                  │
│ ┌─────────────────────────────────────────┐     │
│ │ EMAIL NOTIFICATION          [Toggle] ✅ │     │
│ └─────────────────────────────────────────┘     │
│                                                  │
│ ┌─────────────────────────────────────────┐     │
│ │ SMS NOTIFICATION            [Toggle] ❌  │     │ ← MUST ENABLE!
│ │                                          │     │
│ │ ❌ Currently SMS is DISABLED             │     │
│ │ Click toggle to ENABLE SMS →             │     │
│ └─────────────────────────────────────────┘     │
│                                                  │
│ After enabling SMS, you'll see:                 │
│                                                  │
│ ┌─────────────────────────────────────────┐     │
│ │ SMS NOTIFICATION            [Toggle] ✅  │     │
│ │                                          │     │
│ │ SMS Phone Numbers                        │     │
│ │ (comma or new line separated)            │     │
│ │                                          │     │
│ │ [+919876543210               ________]   │     │ ← ENTER HERE!
│ │ [+918765432109               ________]   │     │
│ │                                          │     │
│ │ or: +919876543210, +918765432109         │     │
│ └─────────────────────────────────────────┘     │
│                                                  │
│ [Send] [Schedule for Later]                     │
│                                                  │
└──────────────────────────────────────────────────┘

CRITICAL POINTS:

1. ✅ Toggle SMS ON (blue toggle)
2. ✅ Enter phone numbers with +91
3. ✅ Format: +919876543210
   or: +91 9876 543210
   or: 919876543210 (auto-converts)
4. ✅ Click "Send" or "Schedule for Later"
```

---

## 🖥️ **Backend Console Log Reading Guide**

### What to Look For

```
When you send SMS, look in backend console for:

┌─────────────────────────────────────────────────────┐
│ SECTION 1: Notification Creation                   │
├─────────────────────────────────────────────────────┤
│                                                     │
│ ===== BACKEND: CREATE NOTIFICATION =====            │
│ Title: Test Notification                            │
│ Recipient Type: all                                 │
│ Selected Users: [...]                               │
│ Current User (Sender): user@example.com             │
│                                                     │
│ ✅ If you see this, frontend sent data              │
│                                                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ SECTION 2: SMS Processing                          │
├─────────────────────────────────────────────────────┤
│                                                     │
│ 📱 === SMS NOTIFICATION SERVICE ===                │
│ SMS Enabled: true              ← ✅ Must be true   │
│ Provider: textbelt             ← ✅ Must be        │
│ Phone numbers provided: 1      ← ✅ Should be > 0  │
│ Phone numbers: [+919876543210] ← ✅ Shows numbers  │
│ Message to send: [AuraNotify]... ← ✅ OK           │
│                                                     │
│ ✅ If SMS Enabled=false:                           │
│    → Change sms.enabled=true in application.props  │
│    → Restart backend                               │
│                                                     │
│ ✅ If Phone numbers provided: 0:                   │
│    → Check you entered phones in form              │
│    → Check phone format includes +                 │
│                                                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ SECTION 3: Textbelt API Call                       │
├─────────────────────────────────────────────────────┤
│                                                     │
│ === SENDING SMS VIA TEXTBELT ===                   │
│ Phone: +919876543210                               │
│ Message: [AuraNotify] Title: Message...            │
│ API URL: https://textbelt.com/text   ← Verify OK  │
│ API Key: ***                          ← Hidden    │
│ SMS Enabled: true                                  │
│ Making POST request...                             │
│                                                     │
│ ✅ SMS API response: {"success":true,...}         │
│    → SMS sent! Check your phone                    │
│                                                     │
│ ❌ SMS API response: {"success":false,"error"...}  │
│    → Check error message below:                    │
│       • Invalid phone? → Add +91 prefix            │
│       • Out of quota? → Wait 24 hours              │
│       • Invalid key? → Check application.props     │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## 🔧 **Decision Tree for Diagnosis**

```
DOES BACKEND LOG SHOW "📱 SMS NOTIFICATION SERVICE"?
│
├─ NO ──→ Form wasn't submitted with SMS enabled
│         ACTION: Check frontend form, enable SMS toggle
│
└─ YES
   │
   DOES IT SHOW "SMS Enabled: true"?
   │
   ├─ NO ──→ sms.enabled=false in application.properties
   │         ACTION: Change to true, restart backend
   │
   └─ YES
      │
      DOES IT SHOW "Phone numbers provided: [1 or more]"?
      │
      ├─ NO (0) ──→ Phone numbers not extracted
      │            ACTION: 
      │            - Check phone format in form
      │            - Must include +91 for India
      │            - Try: +919876543210
      │
      └─ YES
         │
         DOES IT SHOW SUCCESS in API response?
         │  "✓ SMS API response: {"success":true"
         │
         ├─ NO ──→ Textbelt API rejected request
         │         ACTION: Check error message
         │         - Invalid phone? Add +91
         │         - Quota exceeded? Wait 24hrs
         │         - Invalid key? Check app.props
         │
         └─ YES ──→ ✅ SMS SENT!
                    Check your phone in 10-30 seconds
```

---

## 📞 **Phone Number Format Examples**

### Valid Formats (Will Work)

```
✅ +919876543210
   └─ Country code +91 + 10-digit number

✅ +91-9876-543210
   └─ Same with dashes (auto-normalized)

✅ +91 (987) 654-3210
   └─ With parentheses (auto-normalized)

✅ 919876543210
   └─ Without +, auto-converts to +919876543210

✅ 9876543210
   └─ Just 10 digits, auto-adds +91

✅ +1 (987) 654-3210
   └─ For USA numbers
```

### Invalid Formats (Will Fail)

```
❌ 9876543210
   └─ PROBLEM: No country code, only 10 digits
   └─ FIX: Add +91 → +919876543210

❌ +919876543210 ext. 123
   └─ PROBLEM: Contains text
   └─ FIX: Remove extension

❌ 819876543210
   └─ PROBLEM: Incomplete country code
   └─ FIX: Should be 919876543210 or +919876543210

❌ abc123def456
   └─ PROBLEM: Contains letters
   └─ FIX: Numbers only

❌ +919876543210 x999
   └─ PROBLEM: Extension not supported
   └─ FIX: Just the main number
```

---

## 🧪 **Quick Test Procedure**

### Test 1: Check Configuration (30 seconds)

```
1. Open: AuraBackend/src/main/resources/application.properties
2. Go to bottom, find SMS section
3. Verify:
   □ sms.enabled=true
   □ sms.provider=textbelt
   □ sms.textbelt.api-url=https://textbelt.com/text
4. All correct? → Continue
5. Any incorrect? → Fix and restart backend
```

### Test 2: Send Test SMS (1 minute)

```
1. Frontend: Go to Create Notification
2. Fill title and message
3. Toggle SMS ON
4. Enter: +919876543210
5. Click Send
6. Wait 5 seconds
7. Check backend console for logs
8. Look for: "✓ SMS API response: {"success":true"
```

### Test 3: Verify Phone (30 seconds)

```
1. Open your phone
2. Check SMS inbox
3. Look for message from "AuraNotify"
4. Message should arrive in 10-30 seconds
```

---

## 📊 **Common Issues At-A-Glance**

| Issue | Symptom | Solution |
|-------|---------|----------|
| SMS disabled | `SMS Enabled: false` | Set `sms.enabled=true`, restart |
| No phones provided | `Phone numbers: []` | Enter phones in form, use +91 |
| Invalid phone | `Invalid phone number` error | Add +91 prefix |
| Quota exceeded | `Out of quota` error | Wait 24 hours or buy paid plan |
| API key invalid | `Invalid API key` error | Check key in application.props |
| No toggle checked | SMS section missing | Click "Send SMS" toggle |
| Backend not restarted | Old config used | Stop and start backend |
| No internet | Network timeout | Check WiFi/internet connection |

---

## ✅ **Success Indicators**

```
✅ Backend shows "SMS Enabled: true"
✅ Backend shows "Phone numbers provided: 1" (or more)
✅ Backend shows "✓ SMS API response: {"success":true"
✅ Backend shows "=== SMS SENT SUCCESSFULLY ==="
✅ Phone receives SMS within 30 seconds
✅ SMS comes from Textbelt/carrier
✅ Message contains notification title and content
```

---

## 🆘 **If Still Not Working**

1. Check SMS_QUICK_FIX.md (5 min read)
2. Check SMS_TROUBLESHOOTING_GUIDE.md (10 min read)
3. Run SMS_TEST.bat (direct API test)
4. Check SMS_DEBUGGING_GUIDE.md (deep analysis)

All files in: `C:\Users\viswa\Downloads\PCDP\`


