# Postman Variables Setup Guide

## 🎯 Quick Steps to Set Variables

### **Step 1: Open Collection Variables**
1. In Postman, locate your collection: **"Aura Backend - Notifications API"**
2. Click the **three dots (...)** next to the collection name
3. Select **"Edit"**
4. Go to the **"Variables"** tab

---

### **Step 2: Set Your Variables**

You'll see a table with these variables. Fill in the **CURRENT VALUE** column:

| Variable | Type | Description | Example Value |
|----------|------|-------------|----------------|
| `base_url` | string | Backend API base URL | `http://localhost:8080/api` |
| `token` | string | Your user JWT token | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |
| `admin_token` | string | Admin JWT token | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |

---

## 📝 How to Get Your JWT Token

### **For User Token:**
```
1. Make a login request (or ask your backend team)
2. Copy the JWT token from the response
3. Paste it in the `token` variable CURRENT VALUE
```

### **For Admin Token:**
```
1. Login with admin credentials
2. Copy the JWT token from the response
3. Paste it in the `admin_token` variable CURRENT VALUE
```

---

## 🔑 Method 1: Set Variables in Collection (Recommended)

### **Step-by-Step:**

**1. Open Collection Settings**
```
Aura Backend - Notifications API → ... → Edit
```

**2. Go to Variables Tab**
```
Click on "Variables" tab at the top
```

**3. Fill in CURRENT VALUE for each variable:**
```
base_url          → http://localhost:8080/api
token             → YOUR_JWT_TOKEN_HERE
admin_token       → YOUR_ADMIN_JWT_TOKEN_HERE
```

**4. Save**
```
Click "Update" or "Save" button at bottom
```

---

## 🔄 Method 2: Set Variables via Environment (Alternative)

### **Create a New Environment:**

**1. Create Environment**
```
Click "Environments" in sidebar (left menu)
Click "+ Create New Environment"
Name: "Aura Development"
```

**2. Add Environment Variables**
```
base_url: http://localhost:8080/api
token: YOUR_JWT_TOKEN_HERE
admin_token: YOUR_ADMIN_JWT_TOKEN_HERE
```

**3. Select Environment**
```
In top-right corner, select "Aura Development" from dropdown
```

---

## ✅ Verify Variables Are Set

### **Quick Test:**
1. Open any GET request (e.g., "Get User Notifications")
2. Look at the URL bar - you should see:
   ```
   http://localhost:8080/api/notifications/user
   ```
   (NOT with `{{base_url}}` showing)

3. If variables are working:
   - ✅ URL shows actual values
   - ✅ Authorization header shows your actual token
   - ❌ If you see `{{variable_name}}`, variables aren't set properly

---

## 🚀 How to Use Variables in Requests

### **Example: Using Variables**

**In URL:**
```
{{base_url}}/notifications/user
```
Becomes:
```
http://localhost:8080/api/notifications/user
```

**In Headers:**
```
Authorization: Bearer {{token}}
```
Becomes:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 🔐 Get Your JWT Token from Backend

### **If You Have a Login Endpoint:**

**Request:**
```
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "your_password"
}
```

**Response:**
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

**Copy the token value and paste it into the `token` or `admin_token` variable.**

---

## 📌 Important Notes

### **Scope Hierarchy (Priority):**
1. **Environment variables** (highest priority)
2. **Collection variables** (medium priority)
3. **Global variables** (lowest priority)

### **Variable Syntax:**
- Use double curly braces: `{{variable_name}}`
- Case-sensitive
- Spaces are significant

### **Where Variables Can Be Used:**
- ✅ URLs
- ✅ Headers (key and value)
- ✅ Body (in JSON, form data, etc.)
- ✅ Pre-request scripts
- ✅ Tests

---

## 🛠️ Troubleshooting

### **Problem: Variables Not Working**
```
❌ You see {{base_url}} in the URL bar instead of actual value
```

**Solution:**
1. Check if you've selected the environment (top-right dropdown)
2. Verify variables are set in Collection → Variables tab
3. Try refreshing Postman (Ctrl + R)

### **Problem: 401 Unauthorized Error**
```
❌ "Unauthorized: Invalid token"
```

**Solution:**
1. Your JWT token is expired or invalid
2. Get a fresh token from your backend
3. Update the `token` or `admin_token` variable
4. Make sure Authorization header uses: `Bearer {{token}}`

### **Problem: Base URL Not Found**
```
❌ "Could not connect to http://localhost:8080/api"
```

**Solution:**
1. Make sure your backend server is running
2. Check if port 8080 is correct
3. Update `base_url` variable if needed

---

## 📋 Complete Checklist

- [ ] Backend server running on `http://localhost:8080`
- [ ] Postman collection imported
- [ ] `base_url` set to `http://localhost:8080/api`
- [ ] Got valid JWT token from login
- [ ] Set `token` variable with user JWT
- [ ] Set `admin_token` variable with admin JWT
- [ ] Selected environment (if using Method 2)
- [ ] Tested a request to verify variables work

---

## 💡 Pro Tips

### **Tip 1: Generate JWT in Pre-request Script**
If you have login endpoint, you can auto-generate tokens:
```javascript
// Pre-request Script
const loginRequest = {
  url: pm.environment.get("base_url") + "/auth/login",
  method: "POST",
  header: {
    "Content-Type": "application/json"
  },
  body: {
    mode: "raw",
    raw: JSON.stringify({
      email: "admin@example.com",
      password: "password"
    })
  }
};

pm.sendRequest(loginRequest, (err, response) => {
  if (!err) {
    const token = response.json().token;
    pm.environment.set("admin_token", token);
  }
});
```

### **Tip 2: Store Multiple Tokens**
Create separate environments for:
- Development (local)
- Staging
- Production

### **Tip 3: Keep Sensitive Data Safe**
- Don't commit tokens to git
- Use `.gitignore` for environment files
- Share collection without actual token values

---

## ✨ You're All Set!

Once variables are configured, you can:
1. ✅ Run any endpoint
2. ✅ Switch between user and admin operations
3. ✅ Test all notification features
4. ✅ Generate API reports
5. ✅ Share collection with your team (without sensitive data)

