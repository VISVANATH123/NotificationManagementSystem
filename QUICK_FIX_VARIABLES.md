# ⚡ QUICK FIX - Add Variables Now

## 🎯 Right Now, Do This:

### **Step 1: Open Postman**
Click on your collection: **"Aura Backend - Notifications API"**

### **Step 2: Click the THREE DOTS (...)**
See the three dots menu on the collection?
```
Click: ... → "Edit"
```

### **Step 3: Click VARIABLES Tab**
You'll see these tabs at the top:
```
Overview | Authorization | Scripts | Variables
                                       ↑ CLICK HERE
```

### **Step 4: You Should See 3 Empty Rows**
If you see rows with:
- `base_url` ← Already filled ✅
- `token` ← Empty
- `admin_token` ← Empty

Fill them in!

---

## 📝 What to Enter

### **Row 1: base_url** (Already filled)
```
CURRENT VALUE: http://localhost:8080/api
```

### **Row 2: token** (You fill this)
**Where to get it:**
1. Ask your backend team for a user JWT token
2. OR make a login request to get one:
   ```
   POST http://localhost:8080/api/auth/login
   Body: {"email": "admin@example.com", "password": "xxx"}
   ```
3. Copy the `token` from response
4. Paste here in CURRENT VALUE

### **Row 3: admin_token** (You fill this)
**Where to get it:**
1. Ask your backend team for an admin JWT token
2. OR login as admin and get the token

---

## ✅ Save

**Click UPDATE button at bottom right**

---

## 🧪 Test It

1. Open any GET request
2. Click SEND
3. Check if you get a response (not an error)

---

## ❓ Still Don't See Variables?

If you don't see the variables rows at all:

**Delete the collection and re-import:**
1. Right-click collection → Delete
2. Click Import
3. Select: `Aura_Backend_API_Collection.json`
4. Follow steps above again

---

## 🆘 Need JWT Token Format?

JWT tokens look like this:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
```

It's a long string starting with `eyJ...`

Just copy-paste it into the CURRENT VALUE field for `token` or `admin_token`.

---

## ✨ Done!

Now you can test all API endpoints! 🚀

