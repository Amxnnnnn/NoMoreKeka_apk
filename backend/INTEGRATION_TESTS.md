# Integration Tests Documentation

## Overview

The authentication module includes comprehensive integration tests that validate complete authentication flows from registration through login and token persistence.

## Test Coverage

### 1. Complete Registration → OTP Verification → Login Flow

**Test File:** `src/test/integration/auth-flow.integration.test.ts`

**Scenarios Covered:**

#### Full Authentication Flow
- User registration with valid email and password
- OTP generation and storage in database
- Login attempt before verification (should fail with AUTH_002)
- OTP verification
- User verification status update in database
- Successful login after verification
- JWT token generation
- Protected endpoint access with valid token
- Logout functionality

#### Error Scenarios
- Login with incorrect password after registration
- OTP verification with invalid code
- User retry after failed OTP verification

### 2. Token Persistence and Validation

**Scenarios Covered:**

#### Token Persistence
- Token remains valid across multiple requests
- Token validation simulating app restart (reading from secure storage)
- Multiple sequential requests with same token

#### Token Security
- Rejection of invalid tokens
- Rejection of expired tokens
- Graceful handling of missing tokens
- Proper error codes (AUTH_003) for authentication failures

### 3. Multiple User Registration Flow

**Scenarios Covered:**
- Multiple users registering independently
- Each user receiving unique OTP
- Independent verification for each user
- Independent login sessions with unique tokens
- Token isolation (each token only accesses its own user data)

### 4. Error Recovery Flow

**Scenarios Covered:**
- Failed OTP verification followed by successful retry
- System allows multiple verification attempts
- Successful login after eventual verification

## Requirements Validation

The integration tests validate the following requirements:

- **Requirement 1.1:** User registration with valid email and password
- **Requirement 1.5:** OTP generation after successful registration
- **Requirement 2.1:** OTP verification within expiry time
- **Requirement 3.1:** User authentication with correct credentials
- **Requirement 4.1:** JWT token storage and retrieval
- **Requirement 4.2:** Token validation on app startup

## Running the Tests

### Prerequisites

1. **PostgreSQL Database:** A test database must be running and accessible
2. **Environment Variables:** Configure test database connection in `.env` or test setup

### Database Setup for Tests

Option 1: Use a dedicated test database
```bash
# Create test database
createdb auth_test

# Update DATABASE_URL in src/test/setup.ts or use environment variable
export DATABASE_URL="postgresql://user:password@localhost:5432/auth_test"
```

Option 2: Use Docker for test database
```bash
# Start PostgreSQL in Docker
docker run --name postgres-test -e POSTGRES_PASSWORD=test -e POSTGRES_DB=auth_test -p 5432:5432 -d postgres

# Run migrations
npx prisma migrate deploy
```

### Running Tests

```bash
# Run all integration tests
npm test -- auth-flow.integration.test.ts

# Run with coverage
npm test -- --coverage auth-flow.integration.test.ts

# Run in watch mode (for development)
npm test -- --watch auth-flow.integration.test.ts
```

## Test Structure

### Setup and Teardown

- **beforeAll:** Creates a test company for user associations
- **afterAll:** Cleans up all test data and disconnects from database
- **beforeEach:** Cleans up users and OTPs before each test for isolation

### Test Data Management

- Each test creates its own users with unique emails
- OTP codes are retrieved from database for verification
- All test data is cleaned up after test completion

## Current Status

✅ **Backend Integration Tests:** Fully implemented and comprehensive
- Complete authentication flow testing
- Token persistence validation
- Error scenario coverage
- Multi-user scenarios

⚠️ **Database Requirement:** Tests require a running PostgreSQL database
- Tests will fail if database is not accessible
- Configure test database connection before running

📝 **Flutter Integration Tests:** Not yet implemented
- Would require Flutter integration test framework
- Would test token persistence across app restarts in Flutter
- Would validate UI state management during authentication flows

## Next Steps

1. **Configure Test Database:** Set up dedicated test database or use Docker
2. **Run Tests:** Execute integration tests to verify all flows
3. **CI/CD Integration:** Add integration tests to CI/CD pipeline
4. **Flutter Integration Tests:** Implement Flutter-side integration tests for complete end-to-end validation

## Notes

- Integration tests use real database connections (not mocked)
- Tests validate actual API endpoints and database operations
- Each test is isolated and can run independently
- Tests follow the actual user journey through the authentication system
