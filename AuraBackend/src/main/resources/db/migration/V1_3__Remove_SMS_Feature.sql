-- Remove SMS-related schema artifacts now that SMS delivery is deprecated.
DROP TABLE IF EXISTS notification_sms_recipients;

DROP INDEX IF EXISTS idx_users_phone_number;

ALTER TABLE notifications DROP COLUMN IF EXISTS send_sms;
ALTER TABLE users DROP COLUMN IF EXISTS phone_number;

