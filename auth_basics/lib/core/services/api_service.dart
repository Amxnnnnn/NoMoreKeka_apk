import 'package:dio/dio.dart';
import '../constants/api_constants.dart';
import '../models/api_response.dart';
import '../models/user.dart';
import '../../auth/models/auth_models.dart';

/// API service for handling HTTP requests to the backend
class ApiService {
  final Dio _dio;
  String? _authToken;

  ApiService({Dio? dio})
      : _dio = dio ??
            Dio(
              BaseOptions(
                baseUrl: ApiConstants.effectiveBaseUrl,
                connectTimeout: ApiConstants.connectTimeout,
                receiveTimeout: ApiConstants.receiveTimeout,
                headers: {
                  'Content-Type': ApiConstants.contentTypeJson,
                },
              ),
            ) {
    _setupInterceptors();
  }

  /// Setup interceptors for request/response handling
  void _setupInterceptors() {
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          // Add auth token to requests if available
          if (_authToken != null) {
            options.headers[ApiConstants.authorizationHeader] =
                '${ApiConstants.bearerPrefix} $_authToken';
          }
          return handler.next(options);
        },
        onError: (error, handler) {
          // Handle common errors
          return handler.next(error);
        },
      ),
    );
  }

  /// Set authentication token for subsequent requests
  void setAuthToken(String? token) {
    _authToken = token;
  }

  /// Login with email and password
  /// 
  /// Returns ApiResponse with LoginResponse containing token and user data
  Future<ApiResponse<LoginResponse>> login(LoginRequest request) async {
    try {
      final response = await _dio.post(
        ApiConstants.loginEndpoint,
        data: request.toJson(),
      );

      if (response.data['success'] == true) {
        return ApiResponse.success(
          message: response.data['message'] as String,
          data: LoginResponse.fromJson(response.data),
        );
      } else {
        return ApiResponse.error(
          message: response.data['message'] as String,
          errorCode: response.data['errorCode'] as String?,
        );
      }
    } on DioException catch (e) {
      return _handleDioError(e);
    } catch (e) {
      return ApiResponse.error(
        message: 'An unexpected error occurred',
        errorCode: 'UNKNOWN_ERROR',
      );
    }
  }

  /// Register new user with email and password
  /// 
  /// Returns ApiResponse with RegisterResponse containing userId and message
  Future<ApiResponse<RegisterResponse>> register(
      RegisterRequest request) async {
    try {
      final response = await _dio.post(
        ApiConstants.registerEndpoint,
        data: request.toJson(),
      );

      if (response.data['success'] == true) {
        return ApiResponse.success(
          message: response.data['message'] as String,
          data: RegisterResponse.fromJson(response.data),
        );
      } else {
        return ApiResponse.error(
          message: response.data['message'] as String,
          errorCode: response.data['errorCode'] as String?,
        );
      }
    } on DioException catch (e) {
      return _handleDioError(e);
    } catch (e) {
      return ApiResponse.error(
        message: 'An unexpected error occurred',
        errorCode: 'UNKNOWN_ERROR',
      );
    }
  }

  /// Verify OTP code
  /// 
  /// Returns ApiResponse with VerifyResponse containing verification result
  Future<ApiResponse<VerifyResponse>> verifyOTP(
      VerifyOTPRequest request, String userId) async {
    try {
      final response = await _dio.post(
        '${ApiConstants.verifyOTPEndpoint}?userId=$userId',
        data: request.toJson(),
      );

      if (response.data['success'] == true) {
        return ApiResponse.success(
          message: response.data['message'] as String,
          data: VerifyResponse.fromJson(response.data),
        );
      } else {
        return ApiResponse.error(
          message: response.data['message'] as String,
          errorCode: response.data['errorCode'] as String?,
        );
      }
    } on DioException catch (e) {
      return _handleDioError(e);
    } catch (e) {
      return ApiResponse.error(
        message: 'An unexpected error occurred',
        errorCode: 'UNKNOWN_ERROR',
      );
    }
  }

  /// Get current user information
  /// 
  /// Requires valid JWT token to be set
  /// Returns ApiResponse with User containing current user data
  Future<ApiResponse<User>> getCurrentUser() async {
    try {
      final response = await _dio.get(ApiConstants.currentUserEndpoint);

      if (response.data['success'] == true) {
        return ApiResponse.success(
          message: response.data['message'] as String,
          data: User.fromJson(response.data['user'] as Map<String, dynamic>),
        );
      } else {
        return ApiResponse.error(
          message: response.data['message'] as String,
          errorCode: response.data['errorCode'] as String?,
        );
      }
    } on DioException catch (e) {
      return _handleDioError(e);
    } catch (e) {
      return ApiResponse.error(
        message: 'An unexpected error occurred',
        errorCode: 'UNKNOWN_ERROR',
      );
    }
  }

  /// Logout current user
  /// 
  /// Returns ApiResponse with logout result
  Future<ApiResponse<void>> logout() async {
    try {
      final response = await _dio.post(ApiConstants.logoutEndpoint);

      if (response.data['success'] == true) {
        _authToken = null;
        return ApiResponse.success(
          message: response.data['message'] as String,
        );
      } else {
        return ApiResponse.error(
          message: response.data['message'] as String,
          errorCode: response.data['errorCode'] as String?,
        );
      }
    } on DioException catch (e) {
      return _handleDioError(e);
    } catch (e) {
      return ApiResponse.error(
        message: 'An unexpected error occurred',
        errorCode: 'UNKNOWN_ERROR',
      );
    }
  }

  /// Handle Dio errors and convert to ApiResponse
  ApiResponse<T> _handleDioError<T>(DioException error) {
    String message;
    String errorCode;

    switch (error.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        message = 'Connection timeout. Please check your internet connection.';
        errorCode = 'NETWORK_TIMEOUT';
        break;
      case DioExceptionType.badResponse:
        final statusCode = error.response?.statusCode;
        final responseData = error.response?.data;
        
        if (responseData is Map<String, dynamic>) {
          message = responseData['message'] as String? ?? 'Server error occurred';
          errorCode = responseData['errorCode'] as String? ?? 'SERVER_ERROR';
        } else {
          message = 'Server error occurred (Status: $statusCode)';
          errorCode = 'SERVER_ERROR';
        }
        break;
      case DioExceptionType.cancel:
        message = 'Request was cancelled';
        errorCode = 'REQUEST_CANCELLED';
        break;
      case DioExceptionType.connectionError:
        message = 'No internet connection. Please check your network.';
        errorCode = 'NO_INTERNET';
        break;
      default:
        message = 'An unexpected error occurred';
        errorCode = 'UNKNOWN_ERROR';
    }

    return ApiResponse.error(
      message: message,
      errorCode: errorCode,
    );
  }
}
