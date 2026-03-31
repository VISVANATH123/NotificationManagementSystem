-- Flyway Migration: V1_2__Add_SMS_Support.sql
-- Timestamp: 2026-03-26
-- Description: Add SMS notification support with phone numbers

-- 1. Add phone_number column to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_number VARCHAR(20);

-- 2. Create index for phone_number lookups
CREATE INDEX IF NOT EXISTS idx_users_phone_number ON users(phone_number);

-- 3. Create SMS recipients tracking table
CREATE TABLE IF NOT EXISTS notification_sms_recipients (
    notification_id BIGINT NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    PRIMARY KEY (notification_id, phone_number),
    CONSTRAINT fk_notification_sms_recipients_notification_id
        FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE
);

-- 4. Create index for SMS recipient lookups
CREATE INDEX IF NOT EXISTS idx_notification_sms_recipients_phone ON notification_sms_recipients(phone_number);

-- 5. Add send_sms flag to notifications (if not exists)
-- Note: This column should already exist from CreateNotificationRequest.java
-- But adding here for completeness
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS send_sms BOOLEAN DEFAULT false;

-- 6. Verify schema was created successfully
SELECT table_name, column_name FROM information_schema.columns
WHERE table_name IN ('users', 'notifications', 'notification_sms_recipients')
ORDER BY table_name, ordinal_position;

