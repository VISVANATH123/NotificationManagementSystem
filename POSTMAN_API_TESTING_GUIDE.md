# Postman API Testing Guide - Aura Backend

## Base URL
```
http://localhost:8080/api
```

## Authentication
All endpoints (except health check) require a valid JWT token in the Authorization header:
```
Authorization: Bearer <YOUR_JWT_TOKEN>
```

---

## 1. CREATE NOTIFICATION
**POST** `/notifications/create`

**Authorization:** ADMIN, USER roles required

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body Example 1 - Email Notification:**
```json
{
  "type": "email",
  "subject": "Important Update",
  "message": "Please review the latest project updates",
  "recipientType": "user",
  "recipients": ["user@example.com", "another.user@example.com"],
  "scheduledFor": "2026-04-01T10:00:00Z",
  "priority": "high",
  "tags": ["urgent", "project"]
}
```

**Request Body Example 2 - SMS Notification:**
```json
{
  "type": "sms",
  "message": "Hello! Your appointment is confirmed.",
  "recipientType": "phone",
  "recipients": ["+1234567890", "+0987654321"],
  "scheduledFor": "2026-04-01T15:30:00Z",
  "priority": "medium"
}
```

**Request Body Example 3 - In-App Notification (Immediate):**
```json
{
  "type": "in-app",
  "subject": "New Message",
  "message": "You have a new message from admin",
  "recipientType": "user",
  "recipients": ["user@example.com"],
  "priority": "low",
  "tags": ["message"]
}
```

**Success Response (200):**
```json
{
  "id": 1,
  "type": "email",
  "subject": "Important Update",
  "message": "Please review the latest project updates",
  "senderEmail": "admin@example.com",
  "recipients": ["user@example.com", "another.user@example.com"],
  "recipientType": "user",
  "isSent": false,
  "isRead": false,
  "isBookmarked": false,
  "priority": "high",
  "tags": ["urgent", "project"],
  "scheduledFor": "2026-04-01T10:00:00Z",
  "createdAt": "2026-03-29T10:25:30Z",
  "updatedAt": "2026-03-29T10:25:30Z"
}
```

**Error Response (400):**
```json
{
  "message": "Unable to create notification: Invalid recipients"
}
```

---

## 2. GET USER NOTIFICATIONS
**GET** `/notifications/user`

**Authorization:** ADMIN, USER roles required

**Query Parameters:**
- `status` (optional): `all` | `unread` | `read` | `bookmarked` (default: `all`)

**Examples:**
```
http://localhost:8080/api/notifications/user
http://localhost:8080/api/notifications/user?status=unread
http://localhost:8080/api/notifications/user?status=read
http://localhost:8080/api/notifications/user?status=bookmarked
```

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Success Response (200):**
```json
[
  {
    "id": 1,
    "type": "email",
    "subject": "Important Update",
    "message": "Please review the latest project updates",
    "senderEmail": "admin@example.com",
    "recipients": ["user@example.com"],
    "recipientType": "user",
    "isSent": true,
    "isRead": false,
    "isBookmarked": false,
    "priority": "high",
    "tags": ["urgent"],
    "scheduledFor": "2026-04-01T10:00:00Z",
    "sentAt": "2026-04-01T10:00:00Z",
    "createdAt": "2026-03-29T10:25:30Z",
    "updatedAt": "2026-03-29T10:25:30Z"
  },
  {
    "id": 2,
    "type": "sms",
    "message": "Reminder: Meeting at 3 PM",
    "senderEmail": "admin@example.com",
    "recipients": ["+1234567890"],
    "recipientType": "phone",
    "isSent": true,
    "isRead": true,
    "isBookmarked": false,
    "priority": "medium",
    "tags": [],
    "scheduledFor": "2026-03-29T15:00:00Z",
    "sentAt": "2026-03-29T15:00:00Z",
    "createdAt": "2026-03-29T14:55:00Z",
    "updatedAt": "2026-03-29T15:05:00Z"
  }
]
```

---

## 3. GET NOTIFICATION STATS (User)
**GET** `/notifications/stats`

**Authorization:** ADMIN, USER roles required

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Success Response (200):**
```json
{
  "totalNotifications": 15,
  "unreadCount": 3,
  "readCount": 12,
  "bookmarkedCount": 2,
  "priorityBreakdown": {
    "high": 2,
    "medium": 5,
    "low": 8
  },
  "typeBreakdown": {
    "email": 7,
    "sms": 5,
    "in-app": 3
  },
  "lastNotificationDate": "2026-03-29T15:00:00Z"
}
```

---

## 4. MARK NOTIFICATION AS READ
**POST** `/notifications/{id}/read`

**Authorization:** ADMIN, USER roles required

**Parameters:**
- `id` (path): Notification ID (example: `1`)

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Example URL:**
```
http://localhost:8080/api/notifications/1/read
```

**Success Response (200):**
```json
{
  "id": 1,
  "type": "email",
  "subject": "Important Update",
  "message": "Please review the latest project updates",
  "senderEmail": "admin@example.com",
  "recipients": ["user@example.com"],
  "recipientType": "user",
  "isSent": true,
  "isRead": true,
  "isBookmarked": false,
  "priority": "high",
  "tags": ["urgent"],
  "scheduledFor": "2026-04-01T10:00:00Z",
  "sentAt": "2026-04-01T10:00:00Z",
  "createdAt": "2026-03-29T10:25:30Z",
  "updatedAt": "2026-03-29T15:10:00Z"
}
```

---

## 5. MARK NOTIFICATION AS UNREAD
**POST** `/notifications/{id}/unread`

**Authorization:** ADMIN, USER roles required

**Parameters:**
- `id` (path): Notification ID (example: `1`)

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Example URL:**
```
http://localhost:8080/api/notifications/1/unread
```

**Success Response (200):**
```json
{
  "id": 1,
  "type": "email",
  "subject": "Important Update",
  "message": "Please review the latest project updates",
  "senderEmail": "admin@example.com",
  "recipients": ["user@example.com"],
  "recipientType": "user",
  "isSent": true,
  "isRead": false,
  "isBookmarked": false,
  "priority": "high",
  "tags": ["urgent"],
  "scheduledFor": "2026-04-01T10:00:00Z",
  "sentAt": "2026-04-01T10:00:00Z",
  "createdAt": "2026-03-29T10:25:30Z",
  "updatedAt": "2026-03-29T15:15:00Z"
}
```

---

## 6. TOGGLE BOOKMARK
**POST** `/notifications/{id}/bookmark`

**Authorization:** ADMIN, USER roles required

**Parameters:**
- `id` (path): Notification ID (example: `1`)

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Example URL:**
```
http://localhost:8080/api/notifications/1/bookmark
```

**Success Response (200):**
```json
{
  "id": 1,
  "type": "email",
  "subject": "Important Update",
  "message": "Please review the latest project updates",
  "senderEmail": "admin@example.com",
  "recipients": ["user@example.com"],
  "recipientType": "user",
  "isSent": true,
  "isRead": true,
  "isBookmarked": true,
  "priority": "high",
  "tags": ["urgent"],
  "scheduledFor": "2026-04-01T10:00:00Z",
  "sentAt": "2026-04-01T10:00:00Z",
  "createdAt": "2026-03-29T10:25:30Z",
  "updatedAt": "2026-03-29T15:20:00Z"
}
```

---

## 7. DELETE NOTIFICATION
**DELETE** `/notifications/{id}`

**Authorization:** ADMIN, USER roles required

**Parameters:**
- `id` (path): Notification ID (example: `1`)

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Example URL:**
```
http://localhost:8080/api/notifications/1
```

**Success Response (200):**
```
(No content)
```

---

## 8. GET SPECIFIC NOTIFICATION BY ID
**GET** `/notifications/{id}`

**Authorization:** ADMIN, USER roles required

**Parameters:**
- `id` (path): Notification ID (example: `1`)

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Example URL:**
```
http://localhost:8080/api/notifications/1
```

**Success Response (200):**
```json
{
  "id": 1,
  "type": "email",
  "subject": "Important Update",
  "message": "Please review the latest project updates",
  "senderEmail": "admin@example.com",
  "recipients": ["user@example.com"],
  "recipientType": "user",
  "isSent": true,
  "isRead": true,
  "isBookmarked": false,
  "priority": "high",
  "tags": ["urgent"],
  "scheduledFor": "2026-04-01T10:00:00Z",
  "sentAt": "2026-04-01T10:00:00Z",
  "createdAt": "2026-03-29T10:25:30Z",
  "updatedAt": "2026-03-29T15:10:00Z"
}
```

**Error Response (404):**
```json
(Not found)
```

---

## 9. SEND NOW (Admin - Send Immediately)
**POST** `/notifications/{id}/send-now`

**Authorization:** ADMIN role required

**Parameters:**
- `id` (path): Notification ID (example: `1`)

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Example URL:**
```
http://localhost:8080/api/notifications/1/send-now
```

**Success Response (200):**
```json
{
  "id": 1,
  "type": "email",
  "subject": "Important Update",
  "message": "Please review the latest project updates",
  "senderEmail": "admin@example.com",
  "recipients": ["user@example.com"],
  "recipientType": "user",
  "isSent": true,
  "isRead": false,
  "isBookmarked": false,
  "priority": "high",
  "tags": ["urgent"],
  "scheduledFor": "2026-03-29T15:25:00Z",
  "sentAt": "2026-03-29T15:25:00Z",
  "createdAt": "2026-03-29T10:25:30Z",
  "updatedAt": "2026-03-29T15:25:00Z"
}
```

---

## 10. GET ALL NOTIFICATIONS (Admin Only)
**GET** `/notifications/all`

**Authorization:** ADMIN role required

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Example URL:**
```
http://localhost:8080/api/notifications/all
```

**Success Response (200):**
```json
[
  {
    "id": 1,
    "type": "email",
    "subject": "Important Update",
    "message": "Please review the latest project updates",
    "senderEmail": "admin@example.com",
    "recipients": ["user@example.com", "another.user@example.com"],
    "recipientType": "user",
    "isSent": true,
    "isRead": false,
    "isBookmarked": false,
    "priority": "high",
    "tags": ["urgent"],
    "scheduledFor": "2026-04-01T10:00:00Z",
    "sentAt": "2026-04-01T10:00:00Z",
    "createdAt": "2026-03-29T10:25:30Z",
    "updatedAt": "2026-03-29T10:25:30Z"
  }
]
```

---

## 11. GET SENT NOTIFICATIONS (Admin)
**GET** `/notifications/admin/sent`

**Authorization:** ADMIN role required

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Example URL:**
```
http://localhost:8080/api/notifications/admin/sent
```

**Success Response (200):**
```json
[
  {
    "id": 1,
    "type": "email",
    "subject": "Important Update",
    "message": "Please review the latest project updates",
    "senderEmail": "admin@example.com",
    "recipients": ["user@example.com"],
    "recipientType": "user",
    "isSent": true,
    "isRead": false,
    "isBookmarked": false,
    "priority": "high",
    "tags": ["urgent"],
    "scheduledFor": "2026-04-01T10:00:00Z",
    "sentAt": "2026-04-01T10:00:00Z",
    "createdAt": "2026-03-29T10:25:30Z",
    "updatedAt": "2026-03-29T10:25:30Z"
  }
]
```

---

## 12. GET ADMIN STATISTICS (Global)
**GET** `/notifications/admin/stats`

**Authorization:** ADMIN role required

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Example URL:**
```
http://localhost:8080/api/notifications/admin/stats
```

**Success Response (200):**
```json
{
  "totalSentNotifications": 45,
  "totalScheduledNotifications": 12,
  "totalFailedNotifications": 2,
  "totalUsersNotified": 28,
  "notificationsByType": {
    "email": 30,
    "sms": 12,
    "in-app": 3
  },
  "notificationsByPriority": {
    "high": 15,
    "medium": 20,
    "low": 10
  },
  "deliveryRate": "95.6%",
  "averageSendTime": "2026-04-01T10:00:00Z"
}
```

---

## 13. GET UPCOMING SCHEDULED NOTIFICATIONS (Admin)
**GET** `/notifications/admin/scheduled/upcoming`

**Authorization:** ADMIN role required

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Example URL:**
```
http://localhost:8080/api/notifications/admin/scheduled/upcoming
```

**Success Response (200):**
```json
[
  {
    "id": 2,
    "type": "email",
    "subject": "Weekly Digest",
    "message": "Here's your weekly summary",
    "senderEmail": "admin@example.com",
    "recipients": ["user@example.com"],
    "recipientType": "user",
    "isSent": false,
    "isRead": false,
    "isBookmarked": false,
    "priority": "medium",
    "tags": ["digest"],
    "scheduledFor": "2026-03-30T09:00:00Z",
    "createdAt": "2026-03-29T10:30:00Z",
    "updatedAt": "2026-03-29T10:30:00Z"
  }
]
```

---

## 14. GET AI RECOMMENDATION FOR BEST SEND TIME (Admin)
**POST** `/notifications/admin/ai/send-time`

**Authorization:** ADMIN role required

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body:**
```json
{
  "recipientType": "user",
  "recipients": ["user@example.com", "another.user@example.com"],
  "type": "email",
  "subject": "Weekly Update"
}
```

**Success Response (200):**
```json
{
  "recommendedSendTime": "2026-04-01T10:00:00Z",
  "confidence": "87%",
  "reasoning": "Best engagement based on historical user activity patterns",
  "alternativeTimes": [
    "2026-04-01T14:00:00Z",
    "2026-04-02T10:00:00Z"
  ]
}
```

---

## Postman Collection Setup

### Step 1: Create a new Collection
- Click **Collections** → **Create New Collection**
- Name: `Aura Backend - Notifications`

### Step 2: Set Variables
Go to Collection → Variables tab:
- `base_url`: `http://localhost:8080/api`
- `token`: `<your_jwt_token>`

### Step 3: Add Authorization to Collection
- Click **Authorization** tab
- Type: `Bearer Token`
- Token: `{{token}}`

### Step 4: Add Each Request
Use the format below for each endpoint in Postman:

```
Method: GET/POST/DELETE
URL: {{base_url}}/notifications/user
Auth: Inherited from parent
Headers: Content-Type: application/json
```

---

## Testing Flow

### 1. **User Workflow**
```
1. POST /notifications/create → Create notification
2. GET /notifications/user → Get all notifications
3. GET /notifications/user?status=unread → Get unread
4. POST /notifications/{id}/read → Mark as read
5. POST /notifications/{id}/bookmark → Bookmark
6. GET /notifications/stats → Get stats
7. DELETE /notifications/{id} → Delete notification
```

### 2. **Admin Workflow**
```
1. POST /notifications/create → Create notification
2. GET /notifications/all → View all system notifications
3. GET /notifications/admin/stats → View global stats
4. GET /notifications/admin/scheduled/upcoming → View scheduled
5. POST /notifications/admin/ai/send-time → Get AI recommendation
6. POST /notifications/{id}/send-now → Send immediately
7. GET /notifications/admin/sent → View sent notifications
```

---

## Common Status Codes
- `200` - Success
- `400` - Bad Request
- `401` - Unauthorized (Invalid/Missing Token)
- `403` - Forbidden (Insufficient Permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Notes
- Replace `<JWT_TOKEN>` with your actual authentication token
- All datetime values use ISO 8601 format with UTC timezone (Z suffix)
- Keep sensitive data (tokens, emails) secure when sharing requests
- For scheduled notifications, use future timestamps
- Empty recipients list will result in an error

