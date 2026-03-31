-- SMS Feature Setup Script
-- Run this after running Flyway migrations or manually

-- 1. Add phone_number column to users table (if not exists)
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_number VARCHAR(20);

-- 2. Create SMS recipients tracking table
CREATE TABLE IF NOT EXISTS notification_sms_recipients (
    notification_id BIGINT NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    PRIMARY KEY (notification_id, phone_number),
    CONSTRAINT fk_notification_sms_recipients
        FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE
);

-- 3. Add sample phone numbers for testing (REPLACE WITH REAL NUMBERS)
-- WARNING: These are fake numbers, replace with valid test phone numbers
UPDATE users SET phone_number = '+919999999999' WHERE id = 1;
UPDATE users SET phone_number = '+918888888888' WHERE id = 2;
UPDATE users SET phone_number = '+917777777777' WHERE id = 3;

-- 4. Verify setup
SELECT id, name, email, phone_number FROM users WHERE phone_number IS NOT NULL;

-- Expected output: List of users with phone numbers

