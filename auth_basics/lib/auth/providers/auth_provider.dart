import 'package:flutter/foundation.dart';
import '../../core/models/user.dart';
import '../../core/services/api_service.dart';
import '../../core/services/secure_storage_service.dart';
import '../models/auth_models.dart';

/// Authentication states
enum AuthState { checkingAuth, authenticated, unauthenticated }

/// Result of authentication operations
class AuthResult {
  final bool success;
  final String? message;
  final String? errorCode;
  final User? user;

  AuthResult({required this.success, this.message, this.errorCode, this.user});

  factory AuthResult.success({String? message, User? user}) {
    return AuthResult(success: true, message: message, user: user);
  }

  factory AuthResult.error({required String message, String? errorCode}) {
    return AuthResult(success: false, message: message, errorCode: errorCode);
  }
}

/// Authentication provider for managing authentication state
///
/// Handles login, register, logout, and authentication state management
/// Uses Provider pattern for state management
class AuthProvider extends ChangeNotifier {
  final ApiService _apiService;
  final SecureStorageService _storageService;

  AuthState _state = AuthState.checkingAuth;
  User? _user;
  String? _errorMessage;
  String?
  _pendingUserId; // Store userId after registration for OTP verification

  AuthProvider({
    required ApiService apiService,
    required SecureStorageService storageService,
  }) : _apiService = apiService,
       _storageService = storageService;

  // Getters
  AuthState get state => _state;
  User? get user => _user;
  String? get errorMessage => _errorMessage;
  String? get pendingUserId => _pendingUserId; // Expose pending userId
  bool get isAuthenticated => _state == AuthState.authenticated;
  bool get isUnauthenticated => _state == AuthState.unauthenticated;
  bool get isCheckingAuth => _state == AuthState.checkingAuth;

  /// Check authentication status on app startup
  ///
  /// Reads token from secure storage and validates with backend
  /// Sets appropriate authentication state based on token validity
  Future<void> checkAuthStatus() async {
    try {
      _setState(AuthState.checkingAuth);

      // Try to get stored token
      final token = await _storageService.getToken();

      if (token == null) {
        _setState(AuthState.unauthenticated);
        return;
      }

      // Set token in API service
      _apiService.setAuthToken(token);

      // Validate token by fetching current user
      final response = await _apiService.getCurrentUser();

      if (response.success && response.data != null) {
        _user = response.data;
        _setState(AuthState.authenticated);
      } else {
        // Token is invalid, clear it
        await _storageService.deleteToken();
        _apiService.setAuthToken(null);
        _setState(AuthState.unauthenticated);
      }
    } catch (e) {
      // On error, assume unauthenticated
      await _storageService.deleteToken();
      _apiService.setAuthToken(null);
      _setState(AuthState.unauthenticated);
    }
  }

  /// Login with email and password
  ///
  /// Returns AuthResult with success status and user data
  Future<AuthResult> login(String email, String password) async {
    try {
      _clearError();

      debugPrint('🔐 [AuthProvider] Starting login for: $email');
      final request = LoginRequest(email: email, password: password);
      final response = await _apiService.login(request);

      debugPrint(
        '🔐 [AuthProvider] Login response - success: ${response.success}, hasData: ${response.data != null}',
      );

      if (response.success && response.data != null) {
        final loginData = response.data!;

        debugPrint(
          '🔐 [AuthProvider] Token received: ${loginData.token.substring(0, 20)}...',
        );
        debugPrint(
          '🔐 [AuthProvider] User data: ${loginData.user.email}, verified: ${loginData.user.isVerified}',
        );

        // Store token
        await _storageService.saveToken(loginData.token);
        debugPrint('🔐 [AuthProvider] Token saved to storage');

        // Set token in API service
        _apiService.setAuthToken(loginData.token);
        debugPrint('🔐 [AuthProvider] Token set in API service');

        // Update user and state
        _user = loginData.user;
        debugPrint('🔐 [AuthProvider] User set: ${_user?.email}');

        _setState(AuthState.authenticated);
        debugPrint('🔐 [AuthProvider] State changed to: $_state');
        debugPrint('🔐 [AuthProvider] isAuthenticated: $isAuthenticated');

        return AuthResult.success(
          message: response.message,
          user: loginData.user,
        );
      } else {
        debugPrint('❌ [AuthProvider] Login failed: ${response.message}');
        _setError(response.message);
        return AuthResult.error(
          message: response.message,
          errorCode: response.errorCode,
        );
      }
    } catch (e) {
      final errorMessage = 'Login failed: ${e.toString()}';
      debugPrint('❌ [AuthProvider] Login exception: $e');
      _setError(errorMessage);
      return AuthResult.error(message: errorMessage);
    }
  }

  /// Register new user with email and password
  ///
  /// Returns AuthResult with success status, message, and userId
  Future<AuthResult> register(String email, String password) async {
    try {
      _clearError();

      final request = RegisterRequest(email: email, password: password);
      final response = await _apiService.register(request);

      if (response.success && response.data != null) {
        // Store userId for OTP verification
        _pendingUserId = response.data!.userId;
        notifyListeners();

        return AuthResult.success(
          message: response.message,
          user: User(
            id: response.data!.userId,
            email: email,
            isVerified: false,
            role: 'USER',
            companyId: '',
          ),
        );
      } else {
        _setError(response.message);
        return AuthResult.error(
          message: response.message,
          errorCode: response.errorCode,
        );
      }
    } catch (e) {
      final errorMessage = 'Registration failed: ${e.toString()}';
      _setError(errorMessage);
      return AuthResult.error(message: errorMessage);
    }
  }

  /// Verify OTP code
  ///
  /// Requires userId to be set (from registration)
  /// Returns AuthResult with success status and user data if verification succeeds
  Future<AuthResult> verifyOTP(String otp, String userId) async {
    try {
      _clearError();

      final request = VerifyOTPRequest(otp: otp);
      final response = await _apiService.verifyOTP(request, userId);

      if (response.success) {
        // Clear pending userId after successful verification
        _pendingUserId = null;
        notifyListeners();

        return AuthResult.success(
          message: response.message,
          user: response.data?.user,
        );
      } else {
        _setError(response.message);
        return AuthResult.error(
          message: response.message,
          errorCode: response.errorCode,
        );
      }
    } catch (e) {
      final errorMessage = 'OTP verification failed: ${e.toString()}';
      _setError(errorMessage);
      return AuthResult.error(message: errorMessage);
    }
  }

  /// Logout current user
  ///
  /// Clears token from storage and resets authentication state
  Future<void> logout() async {
    try {
      // Call logout endpoint (optional, for server-side cleanup)
      await _apiService.logout();
    } catch (e) {
      // Continue with logout even if API call fails
      debugPrint('Logout API call failed: $e');
    } finally {
      // Always clear local state
      await _storageService.deleteToken();
      _apiService.setAuthToken(null);
      _user = null;
      _clearError();
      _setState(AuthState.unauthenticated);
    }
  }

  /// Set authentication state and notify listeners
  void _setState(AuthState newState) {
    _state = newState;
    notifyListeners();
  }

  /// Set error message and notify listeners
  void _setError(String message) {
    _errorMessage = message;
    notifyListeners();
  }

  /// Clear error message
  void _clearError() {
    _errorMessage = null;
  }
}
