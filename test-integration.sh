#!/bin/bash

# Integration Test Script for Auth Module
# This script tests the complete authentication flow

set -e

echo "🧪 Auth Module Integration Test"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
API_URL="http://localhost:3000"
TEST_EMAIL="integration-test-$(date +%s)@example.com"
TEST_PASSWORD="Test@1234"

# Function to print success
success() {
    echo -e "${GREEN}✓ $1${NC}"
}

# Function to print error
error() {
    echo -e "${RED}✗ $1${NC}"
    exit 1
}

# Function to print info
info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

# Test 1: Health Check
echo "Test 1: Health Check"
HEALTH_RESPONSE=$(curl -s -w "\n%{http_code}" "$API_URL/health")
HTTP_CODE=$(echo "$HEALTH_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$HEALTH_RESPONSE" | head -n-1)

if [ "$HTTP_CODE" -eq 200 ]; then
    success "Backend is healthy"
else
    error "Backend health check failed (HTTP $HTTP_CODE)"
fi
echo ""

# Test 2: User Registration
echo "Test 2: User Registration"
info "Registering user: $TEST_EMAIL"

REGISTER_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/auth/register" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}")

HTTP_CODE=$(echo "$REGISTER_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$REGISTER_RESPONSE" | head -n-1)

if [ "$HTTP_CODE" -eq 201 ] || [ "$HTTP_CODE" -eq 200 ]; then
    USER_ID=$(echo "$RESPONSE_BODY" | grep -o '"userId":"[^"]*"' | cut -d'"' -f4)
    success "User registered successfully (ID: $USER_ID)"
else
    error "Registration failed (HTTP $HTTP_CODE): $RESPONSE_BODY"
fi
echo ""

# Test 3: Login with Unverified Account (Should Fail)
echo "Test 3: Login with Unverified Account"
info "Attempting login before OTP verification..."

LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}")

HTTP_CODE=$(echo "$LOGIN_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$LOGIN_RESPONSE" | head -n-1)

if [ "$HTTP_CODE" -eq 403 ] || echo "$RESPONSE_BODY" | grep -q "not verified"; then
    success "Login correctly blocked for unverified account"
else
    error "Login should have been blocked (HTTP $HTTP_CODE): $RESPONSE_BODY"
fi
echo ""

# Test 4: OTP Verification
echo "Test 4: OTP Verification"
info "Note: In production, OTP would be sent via email"
info "For testing, check backend logs for OTP code"
echo ""
read -p "Enter OTP code from backend logs: " OTP_CODE

if [ -z "$OTP_CODE" ]; then
    error "OTP code is required"
fi

# First, we need to login to get a token (even though account is unverified, we need token for OTP endpoint)
# Actually, let's check if we can verify without token first
VERIFY_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/auth/verify-otp" \
    -H "Content-Type: application/json" \
    -d "{\"otp\":\"$OTP_CODE\",\"userId\":\"$USER_ID\"}")

HTTP_CODE=$(echo "$VERIFY_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$VERIFY_RESPONSE" | head -n-1)

if [ "$HTTP_CODE" -eq 200 ]; then
    success "OTP verified successfully"
else
    error "OTP verification failed (HTTP $HTTP_CODE): $RESPONSE_BODY"
fi
echo ""

# Test 5: Login with Verified Account
echo "Test 5: Login with Verified Account"
info "Attempting login after verification..."

LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}")

HTTP_CODE=$(echo "$LOGIN_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$LOGIN_RESPONSE" | head -n-1)

if [ "$HTTP_CODE" -eq 200 ]; then
    JWT_TOKEN=$(echo "$RESPONSE_BODY" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
    success "Login successful"
    info "JWT Token: ${JWT_TOKEN:0:50}..."
else
    error "Login failed (HTTP $HTTP_CODE): $RESPONSE_BODY"
fi
echo ""

# Test 6: Get Current User
echo "Test 6: Get Current User"
info "Fetching current user information..."

USER_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/auth/me" \
    -H "Authorization: Bearer $JWT_TOKEN")

HTTP_CODE=$(echo "$USER_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$USER_RESPONSE" | head -n-1)

if [ "$HTTP_CODE" -eq 200 ]; then
    success "Current user retrieved successfully"
    info "User data: $RESPONSE_BODY"
else
    error "Get current user failed (HTTP $HTTP_CODE): $RESPONSE_BODY"
fi
echo ""

# Test 7: Invalid Token
echo "Test 7: Invalid Token Handling"
info "Testing with invalid token..."

INVALID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/api/auth/me" \
    -H "Authorization: Bearer invalid-token-12345")

HTTP_CODE=$(echo "$INVALID_RESPONSE" | tail -n1)

if [ "$HTTP_CODE" -eq 401 ]; then
    success "Invalid token correctly rejected"
else
    error "Invalid token should return 401 (got HTTP $HTTP_CODE)"
fi
echo ""

# Test 8: Logout
echo "Test 8: Logout"
info "Logging out..."

LOGOUT_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/auth/logout" \
    -H "Authorization: Bearer $JWT_TOKEN")

HTTP_CODE=$(echo "$LOGOUT_RESPONSE" | tail -n1)

if [ "$HTTP_CODE" -eq 200 ]; then
    success "Logout successful"
else
    error "Logout failed (HTTP $HTTP_CODE)"
fi
echo ""

# Summary
echo "================================"
echo -e "${GREEN}✓ All integration tests passed!${NC}"
echo ""
echo "Test Summary:"
echo "  - Health check: ✓"
echo "  - User registration: ✓"
echo "  - Unverified login block: ✓"
echo "  - OTP verification: ✓"
echo "  - Verified login: ✓"
echo "  - Get current user: ✓"
echo "  - Invalid token handling: ✓"
echo "  - Logout: ✓"
echo ""
echo "Test user created: $TEST_EMAIL"
