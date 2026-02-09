# Manual API Testing Guide

This guide provides curl commands to manually test the authentication endpoints.

## Prerequisites
- Ensure the database is running and migrations are applied
- Start the server: `npm run dev`
- Server should be running on http://localhost:3000

## Test Endpoints

### 1. Health Check
```bash
curl http://localhost:3000/health
```

Expected Response:
```json
{
  "success": true,
  "message": "Auth API is running",
  "timestamp": "2026-02-06T..."
}
```

### 2. Register a New User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"Test@1234\"}"
```

Expected Response:
```json
{
  "success": true,
  "message": "User registered successfully. Please verify your email with the OTP sent.",
  "user": {
    "id": "...",
    "email": "test@example.com",
    "isVerified": false,
    "role": "USER",
    "companyId": "..."
  }
}
```

Note: Check the server console for the OTP code.

### 3. Verify OTP
Replace `USER_ID` with the user ID from registration and `OTP_CODE` with the OTP from console:

```bash
curl -X POST "http://localhost:3000/api/auth/verify-otp?userId=USER_ID" \
  -H "Content-Type: application/json" \
  -d "{\"otp\":\"OTP_CODE\"}"
```

Expected Response:
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

### 4. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"Test@1234\"}"
```

Expected Response:
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "email": "test@example.com",
    "isVerified": true,
    "role": "USER",
    "companyId": "..."
  }
}
```

### 5. Get Current User (/me)
Replace `YOUR_JWT_TOKEN` with the token from login:

```bash
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

Expected Response:
```json
{
  "success": true,
  "message": "User information retrieved successfully",
  "user": {
    "id": "...",
    "role": "USER",
    "companyId": "..."
  }
}
```

### 6. Logout
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

Expected Response:
```json
{
  "success": true,
  "message": "Logout successful"
}
```

## Error Cases to Test

### Invalid Email Format
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"invalid-email\",\"password\":\"Test@1234\"}"
```

### Weak Password
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test2@example.com\",\"password\":\"weak\"}"
```

### Login with Unverified Account
```bash
# Register a new user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"unverified@example.com\",\"password\":\"Test@1234\"}"

# Try to login without verifying
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"unverified@example.com\",\"password\":\"Test@1234\"}"
```

### Invalid Credentials
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"WrongPassword@123\"}"
```

### Access Protected Endpoint Without Token
```bash
curl http://localhost:3000/api/auth/me
```

### Access Protected Endpoint With Invalid Token
```bash
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer invalid-token"
```
