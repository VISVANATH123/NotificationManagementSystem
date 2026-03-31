# 🔐 Getting JWT Tokens for Postman Testing

## ✅ Your Backend Details
```
Server URL: http://localhost:3454
API Path: /api
Login Endpoint: POST /api/auth/login
Database: PostgreSQL (localhost:5432)
```

---

## 📋 Option 1: Register & Login (Create New Test Users)

### **Step 1: Register a USER Account**

**URL:**
```
POST http://localhost:3454/api/auth/register
```

**Headers:**
```
Content-Type: application/json
```

**Body (User):**
```json
{
  "name": "Test User",
  "email": "testuser@example.com",
  "password": "Test@1234"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "id": 1,
  "email": "testuser@example.com",
  "name": "Test User",
  "role": "USER",
  "emailNotifications": true,
  "pushNotifications": true,
  "securityAlerts": true,
  "twoFactorEnabled": false,
  "language": "en"
}
```

**Copy the `token` value and save it as your USER TOKEN** ✅

---

### **Step 2: Register an ADMIN Account**

**URL:**
```
POST http://localhost:3454/api/auth/register
```

**Headers:**
```
Content-Type: application/json
```

**Body (Admin):**
```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "Admin@1234"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "id": 2,
  "email": "admin@example.com",
  "name": "Admin User",
  "role": "USER",  // ⚠️ Default role is USER, see Step 3
  "emailNotifications": true,
  "pushNotifications": true,
  "securityAlerts": true,
  "twoFactorEnabled": false,
  "language": "en"
}
```

**Copy the `token` value - we'll upgrade this to ADMIN next** ✅

---

### **Step 3: Upgrade to ADMIN Role (Database)**

Since we need to promote the admin user to ADMIN role, execute this SQL in your PostgreSQL database:

**Connect to PostgreSQL:**
```bash
psql -U postgres -d AuraNotify
```

**Run this SQL:**
```sql
-- First, check what users exist
SELECT id, email, role FROM users;

-- Update admin user to ADMIN role (replace id=2 with actual user id)
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com';

-- Verify
SELECT id, email, role FROM users;
```

---

### **Step 4: Login Again to Get New ADMIN Token**

After promoting the user to ADMIN role, login again to get the updated token:

**URL:**
```
POST http://localhost:3454/api/auth/login
```

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "email": "admin@example.com",
  "password": "Admin@1234"
}
```

**Response will now show:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "id": 2,
  "email": "admin@example.com",
  "name": "Admin User",
  "role": "ADMIN",  // ✅ Now it's ADMIN!
  "emailNotifications": true,
  "pushNotifications": true,
  "securityAlerts": true,
  "twoFactorEnabled": false,
  "language": "en"
}
```

**Copy this new ADMIN TOKEN** ✅

---

## 📝 Summary: Your Test Tokens

After completing Steps 1-4, you'll have:

### **USER TOKEN:**
```
Credentials:
  Email: testuser@example.com
  Password: Test@1234
  Role: USER

Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (from /auth/register response)
```

### **ADMIN TOKEN:**
```
Credentials:
  Email: admin@example.com
  Password: Admin@1234
  Role: ADMIN

Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (from /auth/login AFTER database promotion)
```

---

## 🔄 Option 2: Just Login with Credentials (If Users Already Exist)

If you already have test users in the database:

**URL:**
```
POST http://localhost:3454/api/auth/login
```

**Body:**
```json
{
  "email": "testuser@example.com",
  "password": "Test@1234"
}
```

**Get token from response and use it** ✅

---

## ✅ Setup Postman with Your Tokens

Once you have both tokens:

1. **Open Postman Collection**
2. **Click collection → Edit → Variables tab**
3. **Fill in:**
   - `base_url`: `http://localhost:3454/api`
   - `token`: (your USER token)
   - `admin_token`: (your ADMIN token)
4. **Click UPDATE**

---

## 🧪 Test Your Tokens

### **Test User Token:**
```
GET http://localhost:3454/api/notifications/user
Authorization: Bearer <YOUR_USER_TOKEN>
```

**Should return:** Your notifications (or empty list if none)

### **Test Admin Token:**
```
GET http://localhost:3454/api/notifications/all
Authorization: Bearer <YOUR_ADMIN_TOKEN>
```

**Should return:** All system notifications

---

## 🆘 Troubleshooting

### **Error: 401 Unauthorized**
- Token is invalid or expired
- Token is for the wrong role (USER trying to access ADMIN endpoints)
- Token not included in Authorization header

### **Error: User already exists**
- Use different email addresses for each test user
- Or use existing credentials to login

### **Error: Invalid credentials**
- Double-check email and password
- Make sure you registered first before trying to login

---

## 💡 Pro Tips

### **Token Expiration:**
Your tokens expire after **24 hours** (86400000 ms from application.properties)

### **Generate New Tokens:**
Just login again at `/api/auth/login` with your credentials

### **Multiple Test Users:**
Create as many as you need for testing different scenarios

---

## 📌 Keep These Handy

Save your tokens somewhere safe (not in version control):

```
USER_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
ADMIN_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Then paste them into Postman variables!

---

**Ready to test? Start with Option 1, Step 1! 🚀**

