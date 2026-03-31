# SMS Notifications Feature - Complete Guide

## Overview
Users' phone numbers are now stored in the system. When creating notifications with SMS enabled:
- **Option 1 (Auto):** Select specific users → SMS auto-sends to their registered phone numbers
- **Option 2 (Manual):** Enter phone numbers directly → SMS sends to those numbers

## Backend Implementation

### 1. User Entity - Added Phone Number Storage
**File:** `AuraBackend/src/main/java/com/example/AuraBackend/entity/User.java`

```java
@Column(name = "phone_number")
private String phoneNumber;

public String getPhoneNumber() { return phoneNumber; }
public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
```

**Database Migration Required:**
```sql
ALTER TABLE users ADD COLUMN phone_number VARCHAR(20);
```

### 2. SMS Service - Free API Integration
**File:** `AuraBackend/src/main/java/com/example/AuraBackend/service/SmsService.java`

- Uses **Textbelt** (free test key: `textbelt`)
- Normalizes phone numbers: `+919999999999` format
- Formats message with AuraNotify header
- Max 300 characters per SMS

### 3. Notification Service - Auto Phone Extraction
**File:** `AuraBackend/src/main/java/com/example/AuraBackend/service/NotificationService.java`

**Logic:**
1. Extract direct SMS recipients from request
2. If none provided, extract phone numbers from selected users
3. Normalize and validate all phone numbers
4. Throw error if SMS enabled but no valid numbers

**Key Methods:**
```java
extractSmsRecipients()              // Gets direct + auto-extracted numbers
extractPhoneNumbersFromSelectedUsers() // Pulls from User.phoneNumber
normalizePhone()                    // Formats +country code format
```

### 4. Configuration
**File:** `AuraBackend/src/main/resources/application.properties`

```properties
# SMS Configuration
sms.enabled=true
sms.provider=textbelt
sms.textbelt.api-url=https://textbelt.com/text
sms.textbelt.api-key=textbelt  # Replace with paid key for production
```

### 5. Request DTO - Added SMS Recipients
**File:** `AuraBackend/src/main/java/com/example/AuraBackend/dto/CreateNotificationRequest.java`

```java
private List<String> smsRecipients;  // Direct phone numbers or auto-populated from users
```

### 6. Database Schema - SMS Recipients Tracking
**Notification Entity:** Added `smsRecipients` collection table

```sql
CREATE TABLE notification_sms_recipients (
    notification_id BIGINT NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    FOREIGN KEY (notification_id) REFERENCES notifications(id),
    PRIMARY KEY (notification_id, phone_number)
);
```

---

## Frontend Implementation

### 1. Types - Updated User Interface
**File:** `auranotify-ai (1)/src/types.ts`

```typescript
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  phoneNumber?: string;  // ← NEW
  // ... other fields
}
```

### 2. Create Notification Page
**File:** `auranotify-ai (1)/src/pages/CreateNotification.tsx`

**Features:**
- Display phone numbers next to user names (green indicator 📱)
- Show "SMS will be sent to selected users' phone numbers" when users selected
- Hide manual phone input if users are selected
- Parse phone numbers: comma or newline separated
- Validation: SMS needs either manual numbers OR selected users

**Key Changes:**
```typescript
// Parse phone numbers from textarea
const parseSmsRecipients = (value: string): string[] => {
  return value
    .split(/[\n,]+/)
    .map((entry) => entry.trim().replace(/\s+/g, ''))
    .filter((entry) => entry.length > 0);
};

// Form data now includes smsRecipients
const [formData, setFormData] = useState({
  // ...
  smsRecipients: '',  // ← NEW
});
```

### 3. Notification Service
**File:** `auranotify-ai (1)/src/services/notificationService.ts`

```typescript
convertCreateRequest(formData: any): CreateNotificationRequest {
  // ...
  smsRecipients: Array.isArray(formData.smsRecipients) 
    ? formData.smsRecipients 
    : [],  // ← NEW
  // ...
}
```

---

## API Flow

### Request Example (Option 1: Auto from Users)
```json
{
  "title": "Campus Announcement",
  "message": "Event tomorrow at 5 PM",
  "category": "GENERAL",
  "priority": "HIGH",
  "recipients": "custom",
  "selectedUsers": [1, 2, 3],
  "sendSms": true,
  "smsRecipients": [],
  "sendEmail": true
}
```
→ Backend extracts phone numbers from users 1, 2, 3

### Request Example (Option 2: Manual Entry)
```json
{
  "title": "Urgent Alert",
  "message": "System maintenance 2-4 PM",
  "category": "SYSTEM",
  "priority": "URGENT",
  "recipients": "all",
  "sendSms": true,
  "smsRecipients": ["+919999999999", "+918888888888"],
  "sendEmail": false
}
```
→ Backend sends to provided phone numbers

---

## Testing Checklist

### 1. Add Phone Numbers to Users
```sql
UPDATE users SET phone_number = '+919999999999' WHERE id = 1;
UPDATE users SET phone_number = '+918888888888' WHERE id = 2;
UPDATE users SET phone_number = '+917777777777' WHERE id = 3;
```

### 2. Test Auto SMS (User Selection)
1. Open Create Notification
2. Toggle SMS ON
3. Select users with phone numbers → should show 📱 indicator
4. Submit → SMS auto-sends to their numbers
5. Check backend logs: `✓ Extracted N phone numbers from selected users`

### 3. Test Manual SMS
1. Toggle SMS ON
2. Leave users unselected
3. Enter phone numbers: `+919999999999, +918888888888`
4. Submit → SMS sends to entered numbers

### 4. Test Mixed Scenario
1. Select users + enter numbers
2. Backend prioritizes manual numbers first
3. Only falls back to user extraction if no manual numbers

### 5. Backend Logs
- `✓ Extracted X phone numbers from selected users` = auto success
- `SMS API response for +91XXX: {...}` = send attempt
- Error if SMS enabled but no numbers = validation working

---

## Configuration for Production

### For Paid SMS Service (Textbelt)
```properties
sms.textbelt.api-key=YOUR_PAID_KEY_HERE
```
→ Removes quota limits

### For Twilio Alternative
Modify `SmsService.java` to add Twilio provider:
```java
if ("twilio".equalsIgnoreCase(provider)) {
    // Use Twilio client
}
```

### Environment Variables (Recommended)
```bash
export SMS_ENABLED=true
export SMS_API_KEY=${SMS_API_KEY}
```

Then in `application.properties`:
```properties
sms.textbelt.api-key=${SMS_API_KEY}
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "No valid phone numbers found" | Add phone numbers to users or enter manually |
| SMS not sent in logs | Check `sms.enabled=true` in properties |
| "Address already in use" | Kill process on port or configure different port |
| Phone number not normalized | Ensure format: `+[country][number]` or `00[country][number]` |
| Textbelt quota exceeded | Switch to paid key or use Twilio |

---

## File Changes Summary

✅ **Backend:**
- `User.java` - Added phoneNumber field
- `UserDto.java` - Exposed phoneNumber in API
- `SmsService.java` - NEW SMS delivery service
- `NotificationService.java` - Added phone extraction & auto-population
- `CreateNotificationRequest.java` - Added smsRecipients
- `Notification.java` - Added smsRecipients collection
- `application.properties` - SMS configuration

✅ **Frontend:**
- `types.ts` - Added phoneNumber to User interface
- `CreateNotification.tsx` - UI for SMS with auto-population
- `notificationService.ts` - Updated request mapping

---

## Next Steps

1. **Run migrations** to add `phone_number` column
2. **Populate test phone numbers** in database
3. **Test all three scenarios** (auto, manual, mixed)
4. **Update API endpoints** to allow users to edit their phone number
5. **Add user profile page** for phone number management
6. **Switch to paid SMS key** for production usage

---

Generated: March 26, 2026

