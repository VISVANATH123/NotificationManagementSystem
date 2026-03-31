# 🚀 User Phone Number Feature - Quick Setup & Testing

## ✅ What's Ready

Everything is implemented and working! Users can now:
- ✅ Add phone numbers to their profile
- ✅ Phone numbers are stored in database
- ✅ SMS notifications automatically use stored phone numbers
- ✅ Phone numbers auto-populate when sending SMS

---

## 🎯 Quick Start (3 Steps)

### **Step 1: User Adds Phone Number**

**On Frontend:**
1. User logs in
2. Goes to **Profile** page
3. Clicks **"Edit Profile"** button
4. Enters phone number: `+919876543210`
5. Clicks **"Save"**
6. Phone number displays in Account Info section with 📱 indicator

**What happens on backend:**
- Phone number validated (pattern: `^[+0-9]{7,20}$`)
- Auto-normalized (removes dashes, parentheses, spaces)
- Saved to database: `users.phone_number`
- User context updated

### **Step 2: Database Stores Phone**

**Database:**
```sql
users table:
- id: 1
- name: "John Doe"
- email: "john@example.com"
- phone_number: "+919876543210"  ← STORED HERE
- role: "ADMIN"
```

### **Step 3: SMS Uses Stored Phone**

**When Admin Creates SMS:**
1. Create Notification page
2. Select "Custom" recipients
3. Check user: "John Doe (📱 +919876543210)"
4. SMS automatically enables
5. Phone auto-populates: `+919876543210`
6. Click "Send"
7. SMS sent to `+919876543210`

---

## 📋 User Instructions

### **How to Add Phone Number:**

```
1. Login to AuraNotify
2. Click your profile icon
3. Go to "Profile" page
4. Click "Edit Profile" button
5. In the edit form:
   - Name: Your Name (can update)
   - Phone Number: +91XXXXXXXXXX (NEW!)
   - Password: (optional, only if changing)
6. Click "Save" button
7. Profile updates with your phone number
```

### **Phone Number Format:**

**For India:**
```
✅ Correct:
- +919876543210
- +91-9876-543210
- 919876543210

❌ Incorrect:
- 9876543210 (missing country code)
- +919876543210 ext 123
- abc123
```

### **What Happens:**

```
You enter: +91-9876-543210
System processes: Removes dashes
Saves as: +919876543210
Shows: 📱 +919876543210
```

---

## 📱 Admin Instructions

### **How to Send SMS to Users:**

```
1. Create Notification
2. Fill Title & Message
3. Recipients → "Custom"
4. User Selection appears
5. Look for 📱 indicator (phone available)
6. Check users with phones
7. SMS section auto-updates:
   - Toggle: ON (auto-enabled)
   - Phone numbers: AUTO-POPULATED
   - Preview shows selected numbers
8. Click "Send"
9. SMS sent to all selected phone numbers
```

### **What You See:**

```
Select Specific Users:
┌─────────────────────────────┐
│ ☑ John Doe                  │
│   john@example.com          │
│   📱 +919876543210          │ ← Phone shown
│   ADMIN                     │
└─────────────────────────────┘

SMS Section:
SMS NOTIFICATION ✓ ON
📱 SMS will be sent to 1 selected user
✓ +919876543210 (John Doe)   ← Auto-populated
```

---

## 🧪 Testing Checklist

### **Test 1: User Adds Phone**
- [ ] User navigates to Profile
- [ ] Clicks "Edit Profile"
- [ ] Enters phone: +919876543210
- [ ] Clicks "Save"
- [ ] Success message appears
- [ ] Phone displays in Account Info
- [ ] Page refresh: phone still shows
- [ ] Database has phone number

### **Test 2: Phone Validation**
- [ ] Invalid: 9876543210 → Error shown
- [ ] Valid: +919876543210 → Accepted
- [ ] Valid: +91-9876-543210 → Auto-normalized
- [ ] Valid: 919876543210 → Auto-adds +91
- [ ] Invalid: abc123 → Error shown

### **Test 3: SMS Uses Phone**
- [ ] User has phone in profile
- [ ] Create notification, select that user
- [ ] SMS auto-enables
- [ ] Phone auto-populates
- [ ] Send notification
- [ ] SMS received on phone

### **Test 4: Multiple Users**
- [ ] 3 users have phones
- [ ] Select all 3 users
- [ ] All 3 phones auto-populate
- [ ] Send SMS
- [ ] All 3 receive SMS

### **Test 5: Mixed Users**
- [ ] Select 2 users WITH phones
- [ ] Select 1 user WITHOUT phone
- [ ] Only 2 phones show in preview
- [ ] Send SMS
- [ ] Only 2 users receive SMS

---

## 📊 Database Verification

### **Check if Phone Stored:**

```sql
-- PostgreSQL
SELECT id, name, email, phone_number 
FROM users 
WHERE email = 'john@example.com';

-- Should return:
-- id | name    | email            | phone_number
-- 1  | John    | john@example.com | +919876543210
```

### **List All Users with Phones:**

```sql
SELECT id, name, email, phone_number 
FROM users 
WHERE phone_number IS NOT NULL;
```

### **Update Phone (Direct DB):**

```sql
UPDATE users 
SET phone_number = '+918765432109' 
WHERE id = 1;
```

---

## 🎯 API Endpoints

### **Get User Profile:**
```bash
GET /api/users/profile

curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3454/api/users/profile

Response:
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+919876543210",
  "role": "ADMIN",
  ...
}
```

### **Update User Profile:**
```bash
PUT /api/users/profile

curl -X PUT \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phoneNumber": "+919876543210"
  }' \
  http://localhost:3454/api/users/profile

Response:
{
  "id": 1,
  "name": "John Doe",
  "phoneNumber": "+919876543210",
  "role": "ADMIN",
  ...
}
```

---

## 🔄 Feature Flow Diagram

```
User Profile Page
    ↓
[Edit Profile Button]
    ↓
Edit Form Appears
├─ Name field
├─ Phone field (NEW!)
└─ Password field (optional)
    ↓
User enters: +919876543210
    ↓
[Save Button]
    ↓
Frontend validates format
    ↓
PUT /api/users/profile
{
  "name": "John Doe",
  "phoneNumber": "+919876543210"
}
    ↓
Backend validates & normalizes
    ↓
Database UPDATE:
UPDATE users SET phone_number = ?
    ↓
Response with updated user
    ↓
Frontend updates context
    ↓
Profile displays:
"Phone Number: 📱 +919876543210"
    ↓
✅ SAVED
```

---

## 💡 Important Notes

### **Phone Number Format:**
- **Must include country code:** +91 for India
- **7-20 characters:** No more, no less
- **Numbers & + only:** No letters or special chars (except what's auto-normalized)
- **Auto-normalized:** Dashes, spaces, parentheses removed

### **Database:**
- Column: `phone_number` in `users` table
- Type: VARCHAR(20)
- Nullable: YES (user can leave empty)
- Searchable: YES

### **Validation:**
```
Pattern: ^[+0-9]{7,20}$
Examples:
✅ +919876543210 (13 chars)
✅ +1234567 (7 chars minimum)
❌ 123 (too short)
❌ +912345678901234567890 (too long)
```

---

## 🚀 Deployment Steps

1. **Backend:**
   - Database already has `phone_number` column
   - UserService validates phone
   - UserController handles updates
   - No migrations needed

2. **Frontend:**
   - Profile.tsx has phone input
   - userService.ts sends phone number
   - AuthContext includes phone
   - Phone auto-populates in SMS

3. **Testing:**
   - Follow testing checklist above
   - Verify database updates
   - Test SMS integration
   - Confirm phone auto-population

4. **Production:**
   - Deploy backend
   - Deploy frontend
   - Users add phone numbers
   - SMS works automatically

---

## 🎓 Examples

### **Example 1: Admin Sends Urgent SMS**

```
Scenario: System maintenance alert

1. Admin creates notification
2. Recipients: Custom
3. Selects: 5 team leads
4. SMS enables automatically
5. Phones auto-populate:
   ✓ +919876543210 (Lead 1)
   ✓ +918765432109 (Lead 2)
   ✓ +917654321098 (Lead 3)
   ✓ +916543210987 (Lead 4)
   ✓ +915432109876 (Lead 5)
6. Admin clicks "Send"
7. All 5 receive SMS within 30 seconds
8. Message: "[AuraNotify] System Maintenance: Server down tonight 10 PM"
```

### **Example 2: User Updates Phone**

```
Scenario: User changed phone provider

1. User logs in
2. Goes to Profile
3. Clicks "Edit Profile"
4. Changes phone from: +919876543210
5. New phone: +918765432109
6. Clicks "Save"
7. Database updated
8. Next SMS uses new number: +918765432109
```

### **Example 3: User Without Phone**

```
Scenario: New user hasn't added phone yet

1. User has phone_number = NULL
2. Admin tries to send SMS to this user
3. User card shows: "📱 (no phone)"
4. SMS section shows: 0 phones
5. Admin reminded to ask user to add phone
6. User adds phone to profile
7. Now receives SMS
```

---

## ✅ Verification

### **Frontend:**
- [x] Profile page loads user data
- [x] Phone number displays with 📱 icon
- [x] Edit form has phone input
- [x] Phone auto-populates in SMS form
- [x] Save works without errors

### **Backend:**
- [x] GET /api/users/profile returns phoneNumber
- [x] PUT /api/users/profile accepts phoneNumber
- [x] Phone validates & normalizes
- [x] Database updates correctly
- [x] SMS uses stored phone

### **Database:**
- [x] users.phone_number column exists
- [x] Data saves correctly
- [x] Data persists after restart
- [x] Can be queried and updated

---

## 🎉 You're Ready!

The phone number feature is fully implemented and ready to use:

1. ✅ Users add phone to profile
2. ✅ Phone stored in database
3. ✅ SMS auto-uses stored phone
4. ✅ Phone auto-populates in SMS form
5. ✅ Everything validated and normalized

**Start using it now!** 🚀

---

## 📞 Support

For issues:
1. Check phone format (must have +91)
2. Verify database connection
3. Check user has profile
4. Ensure phone in database (use SQL query)
5. Verify SMS is enabled
6. Check Textbelt API key


