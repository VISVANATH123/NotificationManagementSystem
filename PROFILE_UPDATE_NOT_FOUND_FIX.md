# 🐛 Profile Update "Not Found" Error - Troubleshooting Guide

## ❌ The Problem
You're seeing "Not Found" error when trying to save the profile with phone number.

## ✅ Fixes Applied

I've made the following fixes to resolve this issue:

### **1. Backend Controller Enhancement** ✅
- Added explicit error logging
- Added GET endpoint for profile retrieval
- Improved error handling in PUT endpoint

### **2. Frontend Error Handling** ✅
- Added console logging for debugging
- Better error message display
- Proper error catching from API response

### **3. Profile State Sync** ✅
- Added useEffect to sync user data
- Ensures profile loads with correct data
- Auto-updates when user changes

---

## 🔧 Troubleshooting Steps

### **Step 1: Check API Endpoint**
The correct endpoint should be:
```
PUT /api/users/profile

Full URL: http://localhost:3454/api/users/profile
```

### **Step 2: Check Backend is Running**
```bash
# In backend directory
mvn spring-boot:run

# Or if already running, check port 3454
```

### **Step 3: Test the API with Curl**
```bash
# Get user profile
curl -X GET http://localhost:3454/api/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"

# Update user profile
curl -X PUT http://localhost:3454/api/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phoneNumber": "+919876543210"
  }'
```

### **Step 4: Check Browser Console**
After clicking Save, check browser console (F12) for:
- Request logs
- Response status
- Error details

### **Step 5: Check Backend Logs**
Look for:
- `400 Bad Request` - Validation error
- `401 Unauthorized` - JWT token issue
- `404 Not Found` - Endpoint not found
- `500 Internal Server Error` - Server error

---

## 🎯 Common Causes & Solutions

### **Cause 1: Wrong Endpoint Path**
```
❌ Wrong: /auth/users/profile
❌ Wrong: /api/profile
✅ Correct: /api/users/profile
```

**Solution:** Frontend already using correct path

### **Cause 2: Missing JWT Token**
```
❌ Error: No authorization header
✅ Solution: Token should be added automatically
```

**Check:** Open browser DevTools → Network → click save → check headers

### **Cause 3: Backend Not Running**
```
❌ Error: Connection refused
✅ Solution: Start backend service
```

**Command:** `mvn spring-boot:run`

### **Cause 4: Phone Number Format Invalid**
```
❌ Invalid: "919876543210" or "9876543210"
✅ Valid: "+919876543210"
```

**Format Rules:**
- Must start with `+`
- Include country code (91 for India)
- Total 7-20 characters
- Only numbers and + symbol

### **Cause 5: Database Connection Error**
```
❌ Error: Cannot connect to database
✅ Solution: Check database is running
```

**Check:**
- PostgreSQL running
- Database `auranotify` exists
- Connection string correct

---

## 🧪 Debug Mode

### **Frontend Debug**
Add this to browser console:
```javascript
// Check if JWT token exists
localStorage.getItem('auth_token');

// Check if user context has data
console.log('User:', JSON.parse(sessionStorage.getItem('user')));
```

### **Backend Debug**
Check logs:
```bash
# Watch backend logs
tail -f target/spring-boot.log

# Or use Maven
mvn spring-boot:run 2>&1 | tee debug.log
```

---

## 📋 Checklist to Fix

- [ ] Backend is running on port 3454
- [ ] Database is running and connected
- [ ] JWT token is present in localStorage
- [ ] Phone number format is correct: +919876543210
- [ ] Frontend is making PUT request to /api/users/profile
- [ ] Backend receives the request (check logs)
- [ ] Database updates (check database)
- [ ] Response returns successfully

---

## 🚀 Quick Fix Steps

1. **Restart Backend**
   ```bash
   # Stop current backend (Ctrl+C)
   # Restart it
   mvn spring-boot:run
   ```

2. **Clear Browser Cache**
   - Press Ctrl+Shift+Delete
   - Clear cache and cookies
   - Refresh page

3. **Re-login**
   - Logout and login again
   - Ensures fresh JWT token
   - Updates user context

4. **Try Again**
   - Go to Profile
   - Edit phone number
   - Click Save
   - Should work now!

---

## 📞 Additional Checks

### **Check Database Directly**
```sql
-- Connect to PostgreSQL
psql -U postgres -d auranotify

-- Check if user exists
SELECT id, name, email, phone_number FROM users;

-- Check if phone was saved
SELECT phone_number FROM users WHERE email = 'your-email@example.com';
```

### **Check API Response Headers**
Browser DevTools → Network → Click request → Response tab
Should show:
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+919876543210",
  "role": "ADMIN"
}
```

---

## ✅ After Fix

Once working, you should see:
1. ✅ Success message displayed
2. ✅ Profile updated with phone number
3. ✅ Phone shows with 📱 indicator
4. ✅ Can create SMS with auto-populated phone
5. ✅ SMS sent to stored phone number

---

## 🆘 Still Not Working?

1. **Check backend logs** - Look for error messages
2. **Test with Postman** - Use Postman to test API directly
3. **Check network tab** - Verify request/response
4. **Check browser console** - Look for JavaScript errors
5. **Restart everything** - Backend, frontend, and browser

---

**The fixes are in place. Now try the following:**
1. Restart backend
2. Logout and login again
3. Go to Profile
4. Click Edit
5. Enter phone: +919876543210
6. Click Save

**It should work now!** ✅


