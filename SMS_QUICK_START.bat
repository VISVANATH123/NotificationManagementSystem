@echo off
REM Quick Start Guide for SMS Feature (Windows)

color 0A
cls
echo ===== SMS Notifications Feature - Quick Start (Windows) =====
echo.

echo [1] Add phone numbers to database
echo     - Open pgAdmin or use psql
echo     - Run the SQL commands from: SMS_FEATURE_SETUP.sql
echo     - OR paste this:
echo       UPDATE users SET phone_number = '+919999999999' WHERE id = 1;
echo.

echo [2] Start Backend
cd /d "%~dp0AuraBackend"
echo     Opening in current terminal...
echo     Command: mvnw.cmd spring-boot:run
echo.

echo [3] Start Frontend (OPEN NEW TERMINAL)
echo     cd auranotify-ai (1)
echo     npm run dev
echo.

echo ===== READY TO TEST =====
echo.
echo Test Steps:
echo   1. Login to http://localhost:5173
echo   2. Go to Create Notification
echo   3. Toggle "SMS Notification" ON
echo   4. OPTION A: Select users with phone numbers -> SMS auto-sends
echo   5. OPTION B: Leave users unselected -> Enter phone numbers manually
echo   6. Submit
echo   7. Check backend logs for "SMS API response"
echo.

echo ===== Phone Number Formats =====
echo   Valid:   +919999999999
echo   Valid:   00919999999999 (converts to +91...)
echo   Invalid: 999 (too short)
echo.

echo Press any key to start backend...
pause

cd /d "%~dp0AuraBackend"
call mvnw.cmd spring-boot:run

