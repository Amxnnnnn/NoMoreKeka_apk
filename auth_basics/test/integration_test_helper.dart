import 'package:flutter_test/flutter_test.dart';
import 'package:auth_basics/auth/providers/auth_provider.dart';
import 'package:auth_basics/core/services/api_service.dart';
import 'package:auth_basics/core/services/secure_storage_service.dart';

/// Helper class for integration testing the complete authentication flow
class IntegrationTestHelper {
  final AuthProvider authProvider;
  final ApiService apiService;
  final SecureStorageService storageService;

  IntegrationTestHelper({
    required this.authProvider,
    required this.apiService,
    required this.storageService,
  });

  /// Test complete registration flow
  ///
  /// Steps:
  /// 1. Register new user
  /// 2. Verify OTP
  /// 3. Check user is verified
  Future<void> testRegistrationFlow({
    required String email,
    required String password,
    required String otp,
  }) async {
    // Step 1: Register
    final registerResult = await authProvider.register(email, password);
    expect(registerResult.success, true, reason: 'Registration should succeed');
    expect(registerResult.message, isNotNull);

    // Get userId from the registration result
    final userId = registerResult.user?.id;
    expect(
      userId,
      isNotNull,
      reason: 'User ID should be returned from registration',
    );

    // Step 2: Verify OTP
    final verifyResult = await authProvider.verifyOTP(otp, userId!);
    expect(
      verifyResult.success,
      true,
      reason: 'OTP verification should succeed',
    );

    // Step 3: Check state
    expect(
      authProvider.state,
      AuthState.unauthenticated,
      reason: 'User should be unauthenticated after registration',
    );
  }

  /// Test complete login flow
  ///
  /// Steps:
  /// 1. Login with credentials
  /// 2. Check token is stored
  /// 3. Check user data is available
  /// 4. Check state is authenticated
  Future<void> testLoginFlow({
    required String email,
    required String password,
  }) async {
    // Step 1: Login
    final loginResult = await authProvider.login(email, password);
    expect(loginResult.success, true, reason: 'Login should succeed');
    expect(loginResult.user, isNotNull, reason: 'User data should be returned');

    // Step 2: Check token storage
    final storedToken = await storageService.getToken();
    expect(storedToken, isNotNull, reason: 'Token should be stored');

    // Step 3: Check user data
    expect(
      authProvider.user,
      isNotNull,
      reason: 'User should be set in provider',
    );
    expect(authProvider.user?.email, email, reason: 'Email should match');

    // Step 4: Check state
    expect(
      authProvider.state,
      AuthState.authenticated,
      reason: 'State should be authenticated',
    );
  }

  /// Test session persistence
  ///
  /// Steps:
  /// 1. Check auth status (simulates app restart)
  /// 2. Verify token is read from storage
  /// 3. Verify user data is fetched
  /// 4. Verify state is authenticated
  Future<void> testSessionPersistence() async {
    // Step 1: Check auth status
    await authProvider.checkAuthStatus();

    // Step 2: Verify token exists
    final token = await storageService.getToken();
    expect(token, isNotNull, reason: 'Token should persist');

    // Step 3: Verify user data
    expect(authProvider.user, isNotNull, reason: 'User data should be loaded');

    // Step 4: Verify state
    expect(
      authProvider.state,
      AuthState.authenticated,
      reason: 'State should be authenticated after restart',
    );
  }

  /// Test logout flow
  ///
  /// Steps:
  /// 1. Logout
  /// 2. Check token is cleared
  /// 3. Check user data is cleared
  /// 4. Check state is unauthenticated
  Future<void> testLogoutFlow() async {
    // Step 1: Logout
    await authProvider.logout();

    // Step 2: Check token cleared
    final token = await storageService.getToken();
    expect(token, isNull, reason: 'Token should be cleared');

    // Step 3: Check user cleared
    expect(authProvider.user, isNull, reason: 'User should be cleared');

    // Step 4: Check state
    expect(
      authProvider.state,
      AuthState.unauthenticated,
      reason: 'State should be unauthenticated',
    );
  }

  /// Test error handling for invalid credentials
  Future<void> testInvalidCredentials({
    required String email,
    required String password,
  }) async {
    final result = await authProvider.login(email, password);
    expect(result.success, false, reason: 'Login should fail');
    expect(
      result.errorCode,
      isNotNull,
      reason: 'Error code should be provided',
    );
    expect(
      authProvider.state,
      AuthState.unauthenticated,
      reason: 'State should remain unauthenticated',
    );
  }

  /// Test error handling for unverified account
  Future<void> testUnverifiedAccount({
    required String email,
    required String password,
  }) async {
    final result = await authProvider.login(email, password);
    expect(
      result.success,
      false,
      reason: 'Login should fail for unverified account',
    );
    expect(
      result.errorCode,
      'AUTH_002',
      reason: 'Should return unverified account error',
    );
  }

  /// Test error handling for expired OTP
  Future<void> testExpiredOTP({
    required String otp,
    required String userId,
  }) async {
    final result = await authProvider.verifyOTP(otp, userId);
    expect(result.success, false, reason: 'Verification should fail');
    expect(
      result.errorCode,
      'OTP_002',
      reason: 'Should return OTP expired error',
    );
  }

  /// Test network error handling
  Future<void> testNetworkError() async {
    // This test requires the backend to be stopped
    // or the API URL to be invalid
    final result = await authProvider.login('test@example.com', 'password');
    expect(result.success, false, reason: 'Should fail with network error');
    expect(
      result.errorCode,
      anyOf(['NO_INTERNET', 'NETWORK_TIMEOUT']),
      reason: 'Should return network error code',
    );
  }

  /// Clean up test data
  Future<void> cleanup() async {
    await authProvider.logout();
    await storageService.deleteToken();
  }
}

/// Integration test scenarios
void runIntegrationTests() {
  group('Complete Authentication Flow Integration Tests', () {
    late IntegrationTestHelper helper;
    late AuthProvider authProvider;
    late ApiService apiService;
    late SecureStorageService storageService;

    setUp(() {
      apiService = ApiService();
      storageService = SecureStorageService();
      authProvider = AuthProvider(
        apiService: apiService,
        storageService: storageService,
      );
      helper = IntegrationTestHelper(
        authProvider: authProvider,
        apiService: apiService,
        storageService: storageService,
      );
    });

    tearDown(() async {
      await helper.cleanup();
    });

    test(
      'Complete user journey: Register -> Verify -> Login -> Logout',
      () async {
        final testEmail =
            'integration-test-${DateTime.now().millisecondsSinceEpoch}@example.com';
        const testPassword = 'Test@1234';

        // Note: In real integration test, you would need to:
        // 1. Get OTP from backend logs or test email service
        // 2. Use that OTP for verification
        const testOTP = '123456'; // This would come from backend in real test

        // Test registration
        await helper.testRegistrationFlow(
          email: testEmail,
          password: testPassword,
          otp: testOTP,
        );

        // Test login
        await helper.testLoginFlow(email: testEmail, password: testPassword);

        // Test session persistence
        await helper.testSessionPersistence();

        // Test logout
        await helper.testLogoutFlow();
      },
    );

    test('Error handling: Invalid credentials', () async {
      await helper.testInvalidCredentials(
        email: 'nonexistent@example.com',
        password: 'WrongPassword123',
      );
    });

    test('Error handling: Unverified account', () async {
      // This test requires a user that exists but is not verified
      // You would need to create such a user in the test setup
      final testEmail =
          'unverified-${DateTime.now().millisecondsSinceEpoch}@example.com';
      const testPassword = 'Test@1234';

      // Register but don't verify
      await authProvider.register(testEmail, testPassword);

      // Try to login
      await helper.testUnverifiedAccount(
        email: testEmail,
        password: testPassword,
      );
    });
  });
}
