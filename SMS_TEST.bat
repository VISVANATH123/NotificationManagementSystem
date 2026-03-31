@echo off
REM SMS Testing Script for Windows PowerShell
REM This script tests Textbelt SMS API directly

echo.
echo ============================================
echo  AuraNotify - SMS Textbelt Direct Test
echo ============================================
echo.

setlocal enabledelayedexpansion

REM Get user input
set /p phone="Enter phone number (e.g., +919876543210): "
set /p message="Enter test message: "

if "!phone!"=="" (
    set phone=+919876543210
    echo Using default phone: !phone!
)

if "!message!"=="" (
    set message=Test SMS from AuraNotify
    echo Using default message: !message!
)

echo.
echo Testing SMS via Textbelt...
echo Phone: !phone!
echo Message: !message!
echo.

REM Call PowerShell to make the HTTP request
powershell -NoProfile -Command ^
    "$params = @{ phone = '!phone!'; message = '!message!'; key = 'textbelt' }; " ^
    "$body = ($params.GetEnumerator() ^| ForEach-Object { ""$($_.Name)=$($_.Value)"" }) -join ""&""; " ^
    "$response = Invoke-WebRequest -Uri 'https://textbelt.com/text' -Method POST -ContentType 'application/x-www-form-urlencoded' -Body $body; " ^
    "$response.Content ^| ConvertFrom-Json ^| ConvertTo-Json"

echo.
echo ============================================
echo  Test Complete
echo ============================================
echo.

REM Explanation
echo.
echo Expected Success Response:
echo {
echo   "success": true,
echo   "quotaRemaining": [number],
echo   "textId": "[message_id]"
echo }
echo.
echo If success is false, check:
echo 1. Phone number format (must include country code)
echo 2. Textbelt free tier quota (1 SMS per day)
echo 3. Network connectivity
echo 4. API key validity
echo.

pause

