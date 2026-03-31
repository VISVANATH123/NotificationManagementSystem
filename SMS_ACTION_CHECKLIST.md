# 📋 SMS ISSUE - COMPLETE ACTION CHECKLIST

## ⚠️ **BEFORE YOU START**

The most common cause is: **`sms.enabled=false`** in application.properties

---

## 🔴 **PHASE 1: CONFIGURATION (5 MINUTES)**

### Task 1.1: Check Configuration File
- [ ] Open file: `AuraBackend/src/main/resources/application.properties`
- [ ] Scroll to bottom
- [ ] Look for `sms.enabled`
- [ ] Current value: __________ (true or false)
- [ ] Record: Is it `true` or `false`? 

### Task 1.2: Fix Configuration If Needed
- [ ] If value is `false`:
  - [ ] Change `sms.enabled=false` to `sms.enabled=true`
  - [ ] Verify other SMS settings:
    - [ ] `sms.provider=textbelt`
    - [ ] `sms.textbelt.api-url=https://textbelt.com/text`
    - [ ] `sms.textbelt.api-key=textbelt`
  - [ ] Save file
  - [ ] **Go to Task 1.3**
- [ ] If value is already `true`:
  - [ ] Go to Phase 2

### Task 1.3: Restart Backend
- [ ] Stop backend server completely
- [ ] Wait 5 seconds
- [ ] Start backend server
- [ ] Wait for startup messages (look for "Started")
- [ ] Backend is running: **YES / NO**

---

## 🟡 **PHASE 2: FRONTEND FORM (2 MINUTES)**

### Task 2.1: Open Create Notification Page
- [ ] Frontend running at: `http://localhost:5173` or `http://localhost:3000`
- [ ] Navigate to: "Create Notification"
- [ ] Page loaded successfully: **YES / NO**

### Task 2.2: Fill Basic Fields
- [ ] Title: `Test Notification`
- [ ] Message: `This is a test SMS`
- [ ] Category: `Academics` (or any)
- [ ] Priority: `Medium` (or any)

### Task 2.3: Enable SMS
- [ ] Look for: "SMS Notification" toggle/section
- [ ] Current state: **ON / OFF**
- [ ] If OFF:
  - [ ] Click toggle to turn ON (should be blue)
  - [ ] SMS section should expand
- [ ] If ON:
  - [ ] Continue to 2.4

### Task 2.4: Enter Phone Number
- [ ] Find: SMS phone number input field
- [ ] Enter: `+919876543210` (with +91 prefix)
- [ ] Or enter: Your own phone number (with +91)
- [ ] Verify format: **+91XXXXXXXXXX** (X = digit)
- [ ] Number entered: `__________________`

### Task 2.5: Submit Form
- [ ] Scroll to bottom
- [ ] Click: "Send" button (or "Schedule")
- [ ] Form submitted: **YES / NO**
- [ ] Any errors shown: **YES / NO**
- [ ] If YES, error message: `___________________`

---

## 🟠 **PHASE 3: BACKEND VERIFICATION (3 MINUTES)**

### Task 3.1: Watch Backend Console
- [ ] Backend console visible: **YES / NO**
- [ ] Look for any new log messages
- [ ] Search for: `📱 SMS` or `SMS NOTIFICATION`
- [ ] Found SMS logs: **YES / NO**

### Task 3.2: Check SMS Service Logs
- [ ] Look for line: `📱 === SMS NOTIFICATION SERVICE ===`
- [ ] Found: **YES / NO**
- [ ] If found, check next line should show:
  - [ ] `SMS Enabled: true` (must be TRUE)
  - [ ] `SMS Enabled:` actual value: `__________`

### Task 3.3: Check Phone Numbers
- [ ] Look for line: `Phone numbers provided: X`
- [ ] Value of X: `__________` (should be 1 or more)
- [ ] If X = 0:
  - [ ] Problem: Phone numbers not extracted
  - [ ] Go to TROUBLESHOOTING SECTION
- [ ] If X > 0:
  - [ ] Continue to 3.4

### Task 3.4: Check Phone List
- [ ] Look for line: `Phone numbers: [...]`
- [ ] Phone number shown: `__________________`
- [ ] Correct format (has +91): **YES / NO**

### Task 3.5: Check API Response
- [ ] Look for line: `=== SENDING SMS VIA TEXTBELT ===`
- [ ] Found: **YES / NO**
- [ ] Next, look for: `✓ SMS API response:`
- [ ] Response shows: `__________________`
- [ ] Contains `"success": true`: **YES / NO**
  - [ ] If YES → Go to PHASE 4
  - [ ] If NO → Go to TROUBLESHOOTING

---

## 🟢 **PHASE 4: PHONE VERIFICATION (2 MINUTES)**

### Task 4.1: Check Phone SMS
- [ ] Phone in hand: **YES / NO**
- [ ] Check SMS inbox
- [ ] SMS from Textbelt received: **YES / NO**
- [ ] SMS text: `___________________`
- [ ] Contains your notification: **YES / NO**

### Task 4.2: Verify Message
- [ ] SMS contains title: **YES / NO**
- [ ] SMS contains message: **YES / NO**
- [ ] SMS format: `[AuraNotify] Title: Message`

### Task 4.3: Final Success Check
- [ ] ✅ Backend configured correctly
- [ ] ✅ Frontend form submitted
- [ ] ✅ Backend logs show success
- [ ] ✅ Phone received SMS
- [ ] ✅ SMS content correct

---

## 🔴 **TROUBLESHOOTING SECTION**

### Issue: Backend Shows "SMS Disabled: false"
```
[ ] sms.enabled=false in application.properties
[ ] Action 1: Change to sms.enabled=true
[ ] Action 2: Restart backend
[ ] Action 3: Try SMS again
[ ] Resolved: YES / NO
```

### Issue: Backend Shows "Phone numbers provided: 0"
```
[ ] Phone numbers not extracted
[ ] Reason: Wrong format or not entered

[ ] Action 1: Check form field has phone entered
[ ] Action 2: Check format: +919876543210
[ ] Action 3: Verify +91 prefix present
[ ] Action 4: No spaces or special characters
[ ] Action 5: Try again

[ ] Resolved: YES / NO
```

### Issue: API Response Shows "Invalid phone number"
```
[ ] Textbelt rejected the phone format

[ ] Action 1: Add +91 prefix
[ ] Action 2: Use only digits after +91
[ ] Action 3: No dashes or parentheses
[ ] Action 4: Format: +91XXXXXXXXXX (10 digits)
[ ] Action 5: Try again

[ ] Resolved: YES / NO
```

### Issue: API Response Shows "Out of quota"
```
[ ] Free Textbelt tier: 1 SMS per 24 hours
[ ] Quota exhausted for today

[ ] Option 1: Wait 24 hours and retry
[ ] Option 2: Upgrade to paid plan ($5+)
[ ] Option 3: Sign up at https://textbelt.com
[ ] Option 4: Get API key and update application.properties
[ ] Option 5: Restart backend

[ ] Resolved: YES / NO
```

### Issue: Backend Not Restarted
```
[ ] Changed application.properties but backend still running old config

[ ] Action 1: Find backend console window
[ ] Action 2: Stop backend (Ctrl+C)
[ ] Action 3: Wait for full shutdown
[ ] Action 4: Start backend again
[ ] Action 5: Wait for "Started" message
[ ] Action 6: Try SMS again

[ ] Resolved: YES / NO
```

### Issue: No SMS Logs Appearing
```
[ ] SMS endpoint never called

[ ] Action 1: Check SMS toggle was enabled in form
[ ] Action 2: Check form was actually submitted
[ ] Action 3: Check for form validation errors
[ ] Action 4: Check browser console (F12) for errors
[ ] Action 5: Make sure phone was entered
[ ] Action 6: Try SMS again

[ ] Resolved: YES / NO
```

---

## 📊 **DECISION TREE**

```
START
  │
  ├─ Does backend show "SMS NOTIFICATION SERVICE"?
  │  ├─ NO → Go to Troubleshooting: "No SMS Logs"
  │  └─ YES
  │
  ├─ Does it show "SMS Enabled: true"?
  │  ├─ NO → Go to Troubleshooting: "Backend Not Restarted"
  │  └─ YES
  │
  ├─ Does it show "Phone numbers provided: > 0"?
  │  ├─ NO → Go to Troubleshooting: "Phone not extracted"
  │  └─ YES
  │
  ├─ Does it show "success": true?
  │  ├─ NO → Check error message, go to relevant Troubleshooting
  │  └─ YES
  │
  └─ ✅ SMS SENT! Check phone in 10-30 seconds
```

---

## ✅ **FINAL COMPLETION CHECKLIST**

Mark each item as you complete:

### Configuration & Backend
- [ ] application.properties checked
- [ ] sms.enabled=true confirmed
- [ ] Backend restarted
- [ ] Backend running successfully

### Frontend & Form
- [ ] Created notification form filled
- [ ] SMS toggle enabled
- [ ] Phone number entered (+91 format)
- [ ] Form submitted without errors

### Backend Processing
- [ ] Backend console shows SMS logs
- [ ] SMS Enabled: true
- [ ] Phone numbers > 0
- [ ] API response success: true

### Phone Verification
- [ ] SMS received on phone
- [ ] From Textbelt gateway
- [ ] Contains notification content
- [ ] Arrived within 30 seconds

### Overall Status
- [ ] All items checked
- [ ] SMS working correctly
- [ ] **ISSUE RESOLVED: ✅ YES / ❌ NO**

---

## 🎯 **QUICK REFERENCE**

| What | Where | What to Look For |
|-----|-------|------------------|
| Configuration | application.properties | sms.enabled=true |
| Frontend | Create Notification | SMS toggle ON, +91 phone |
| Backend | Console logs | 📱 SMS NOTIFICATION SERVICE |
| Success | Backend logs | "success": true |
| Final | Your phone | SMS message received |

---

## 📞 **RESOURCES**

| Item | Location | Purpose |
|------|----------|---------|
| Complete Guide | SMS_MASTER_GUIDE.md | Full solution |
| Quick Fixes | SMS_QUICK_FIX.md | Fast solutions |
| Visuals | SMS_VISUAL_GUIDE.md | Diagrams |
| Deep Dive | SMS_DEBUGGING_GUIDE.md | Technical |
| API Test | SMS_TEST.bat | Direct test |

All in: `C:\Users\viswa\Downloads\PCDP\`

---

## 🚀 **NEXT STEP**

**Current Status:** [ ] Not started / [ ] In progress / [ ] Completed

**Next Action:** 
- [ ] Start with Phase 1
- [ ] Or jump to specific troubleshooting section
- [ ] Or run SMS_TEST.bat for direct API test

---

**Print this page or save it for reference!**


