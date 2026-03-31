# ⚡ QUICK STEPS: Get Your USER & ADMIN Tokens

## 🚀 Do This NOW (5 minutes):

### **Step 1: Import Token Collection to Postman**
```
1. Open Postman
2. Click "Import" (top left)
3. Select: Aura_Auth_Get_Tokens.json
4. Click "Import"
```

---

### **Step 2: Register USER Account**
```
1. Click request: "1. Register USER Account"
2. Click SEND
3. Look at response - copy the "token" value
4. Save it somewhere (you'll need it soon!)
```

**Response looks like:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "id": 1,
  "email": "testuser@example.com",
  "role": "USER"
}
```

✅ **USER TOKEN = the "token" value from response**

---

### **Step 3: Register ADMIN Account**
```
1. Click request: "2. Register ADMIN Account"
2. Click SEND
3. Copy the "token" value (you'll update it after step 5)
```

---

### **Step 4: Promote to ADMIN Role (Database)**

Open your PostgreSQL and run:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

---

### **Step 5: Login ADMIN to Get Updated Token**
```
1. Click request: "4. Login ADMIN (Get Token)"
2. Click SEND
3. Copy the NEW "token" value from response
```

**Now it shows:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "role": "ADMIN"  // ✅ Now it's ADMIN!
}
```

✅ **ADMIN TOKEN = the NEW "token" value from response**

---

## 📌 Your Final Tokens

By now you have:
- **USER TOKEN** = `eyJ...` (from step 2)
- **ADMIN TOKEN** = `eyJ...` (from step 5)

---

### **Step 6: Setup Postman Variables**

1. Open your **Notification API Collection**
2. Right-click → Edit
3. Go to **Variables** tab
4. Fill in:
   - `base_url`: `http://localhost:3454/api`
   - `token`: (paste USER TOKEN from step 2)
   - `admin_token`: (paste ADMIN TOKEN from step 5)
5. Click **UPDATE**

---

### **Step 7: Verify Tokens Work**

1. Click request: "5. Test USER Token"
2. Click SEND → Should get response ✅
3. Click request: "6. Test ADMIN Token"  
4. Click SEND → Should get response ✅

---

## ✨ Done! You Now Have:

- ✅ USER account with token
- ✅ ADMIN account with token
- ✅ Tokens saved in Postman
- ✅ Ready to test all APIs!

---

## 🔑 Quick Reference

### User Credentials:
```
Email: testuser@example.com
Password: Test@1234
Role: USER
```

### Admin Credentials:
```
Email: admin@example.com
Password: Admin@1234
Role: ADMIN
```

### Backend:
```
Base URL: http://localhost:3454
API Path: /api
```

---

**Next: Start testing notifications API! 🎯**

