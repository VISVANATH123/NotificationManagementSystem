#!/bin/bash
# Quick Start Guide for SMS Feature

echo "===== SMS Notifications Feature - Quick Start ====="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}Step 1: Add phone numbers to database${NC}"
echo "Run SMS_FEATURE_SETUP.sql in your PostgreSQL database"
echo "Command: psql -U postgres -d yourdb -f SMS_FEATURE_SETUP.sql"
echo ""

echo -e "${BLUE}Step 2: Start Backend${NC}"
cd AuraBackend
./mvnw.cmd spring-boot:run
# Runs on http://localhost:8080
echo ""

echo -e "${BLUE}Step 3: Start Frontend (new terminal)${NC}"
cd auranotify-ai\ \(1\)
npm run dev
# Runs on http://localhost:5173
echo ""

echo -e "${GREEN}✓ System is ready!${NC}"
echo ""

echo -e "${YELLOW}Test the feature:${NC}"
echo "1. Login to frontend"
echo "2. Go to 'Create Notification'"
echo "3. Toggle SMS ON"
echo "4. OPTION A (Automatic): Select users → SMS auto-sends to their phone numbers"
echo "5. OPTION B (Manual): Leave users unselected → Enter phone numbers manually"
echo "6. Select 'Send Notification Now'"
echo "7. Check backend logs for: 'SMS API response for +91XXX'"
echo ""

echo -e "${YELLOW}Expected Phone Number Format:${NC}"
echo "  ✓ Valid: +919999999999 (with country code)"
echo "  ✓ Valid: 00919999999999 (double zero format, auto-converted)"
echo "  ✓ Valid: 9999999999 (auto-prefixed with +91 if 10 digits)"
echo "  ✗ Invalid: 999 (too short)"
echo ""

echo -e "${YELLOW}SMS Recipient Sources (in priority):${NC}"
echo "1. Manually entered phone numbers (if provided)"
echo "2. Selected users' registered phone numbers (fallback)"
echo ""

echo "For detailed documentation, see: SMS_FEATURE_COMPLETE_GUIDE.md"

