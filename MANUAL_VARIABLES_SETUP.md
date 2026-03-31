# Manual Variables Setup - Step by Step

## ❌ Problem: "No variables found"

If you don't see variables in your collection, follow these steps to **add them manually**.

---

## 🔧 How to Manually Add Variables

### **Step 1: Right-click Collection**
```
Right-click on "Aura Backend - Notifications API" collection
Select "Edit"
```

### **Step 2: Click Variables Tab**
```
You'll see tabs: Overview | Authorization | Scripts | Variables
Click on "Variables" tab
```

### **Step 3: Add First Variable - base_url**

**In the empty table, add:**

| VARIABLE | TYPE | INITIAL VALUE | CURRENT VALUE |
|----------|------|---------------|---------------|
| base_url | string | http://localhost:8080/api | http://localhost:8080/api |

**Steps:**
1. Click in first "VARIABLE" column
2. Type: `base_url`
3. Click TYPE column → select `string`
4. Click INITIAL VALUE → type: `http://localhost:8080/api`
5. Click CURRENT VALUE → type: `http://localhost:8080/api`

### **Step 4: Add Second Variable - token**

| VARIABLE | TYPE | INITIAL VALUE | CURRENT VALUE |
|----------|------|---------------|---------------|
| token | string | (leave empty) | YOUR_JWT_TOKEN_HERE |

**Steps:**
1. Click "+ Add Variable" or press Tab to next row
2. Type: `token`
3. TYPE → `string`
4. INITIAL VALUE → (leave blank)
5. CURRENT VALUE → paste your JWT token here

### **Step 5: Add Third Variable - admin_token**

| VARIABLE | TYPE | INITIAL VALUE | CURRENT VALUE |
|----------|------|---------------|---------------|
| admin_token | string | (leave empty) | YOUR_ADMIN_JWT_TOKEN_HERE |

**Steps:**
1. Click "+ Add Variable" button
2. Type: `admin_token`
3. TYPE → `string`
4. INITIAL VALUE → (leave blank)
5. CURRENT VALUE → paste your admin JWT token here

### **Step 6: Save**
```
Click "Update" or "Save" button at the bottom right
```

---

## 📸 Visual Reference - What It Should Look Like

After adding all three variables, your Variables tab should look like:

```
┌─────────────┬────────┬──────────────────────────┬──────────────────────────┐
│ VARIABLE    │ TYPE   │ INITIAL VALUE            │ CURRENT VALUE            │
├─────────────┼────────┼──────────────────────────┼──────────────────────────┤
│ base_url    │ string │ http://localhost:8080... │ http://localhost:8080... │
├─────────────┼────────┼──────────────────────────┼──────────────────────────┤
│ token       │ string │                          │ eyJhbGciOiJIUzI1NiIs... │
├─────────────┼────────┼──────────────────────────┼──────────────────────────┤
│ admin_token │ string │                          │ eyJhbGciOiJIUzI1NiIs... │
└─────────────┴────────┴──────────────────────────┴──────────────────────────┘
```

---

## 🔐 Where to Get JWT Tokens

### **Option 1: If You Have Login Endpoint**

Make a POST request to your login endpoint:

**URL:**
```
POST http://localhost:8080/api/auth/login
```

**Body:**
```json
{
  "email": "admin@example.com",
  "password": "your_password"
}
```

**Response will contain:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "role": "ADMIN"
  }
}
```

**Copy the `token` value and paste it into your Postman variable**

### **Option 2: Ask Your Backend Team**
```
Get a valid JWT token from your backend team
They can provide you with:
- User token
- Admin token
```

---

## ✅ Verify Variables Are Working

### **Test 1: Check URL Resolution**

1. Open any request (e.g., "Get User Notifications")
2. Click **Send**
3. Look at request URL in the response tab - it should show:
   ```
   http://localhost:8080/api/notifications/user
   ```
   
   ✅ **Good** - Variables resolved  
   ❌ **Bad** - Shows `{{base_url}}/notifications/user` - variables not set

### **Test 2: Check Headers**

1. Click **Headers** tab in request
2. Look for Authorization header
3. Should show your actual JWT token:
   ```
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

---

## 🆘 Still Not Working?

### **Problem 1: Variables added but not showing in requests**

**Solution:**
1. Close Postman completely
2. Reopen Postman
3. Try again

### **Problem 2: Getting 401 Unauthorized**

**Cause:** Token is invalid or expired

**Solution:**
1. Get a fresh token from your login endpoint
2. Update the `token` or `admin_token` variable
3. Make sure Bearer prefix is included in Authorization header

### **Problem 3: "Could not resolve variable" error**

**Cause:** Variable name mismatch

**Solution:**
- Check spelling of variable name exactly matches: `base_url`, `token`, `admin_token`
- Variables are case-sensitive!

---

## 📋 Quick Checklist

- [ ] Right-clicked collection → Edit
- [ ] Clicked Variables tab
- [ ] Added `base_url` variable = `http://localhost:8080/api`
- [ ] Added `token` variable = your JWT token
- [ ] Added `admin_token` variable = your admin JWT token
- [ ] Clicked Save/Update
- [ ] Tested a request to verify variables resolve
- [ ] No more `{{variable_name}}` showing in URLs

---

## 💡 Pro Tip: Copy-Paste Ready

If manual entry is tedious, here are the exact values to copy-paste:

**Variable 1:**
```
Name: base_url
Value: http://localhost:8080/api
```

**Variable 2:**
```
Name: token
Value: (paste your JWT token here)
```

**Variable 3:**
```
Name: admin_token
Value: (paste your admin JWT token here)
```

---

**Once all three variables are added and saved, you're ready to test! 🚀**

