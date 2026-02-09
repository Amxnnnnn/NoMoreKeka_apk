import '../../core/models/user.dart';

/// Login request model
class LoginRequest {
  final String email;
  final String password;

  LoginRequest({
    required this.email,
    required this.password,
  });

  Map<String, dynamic> toJson() {
    return {
      'email': email,
      'password': password,
    };
  }
}

/// Login response model
class LoginResponse {
  final String token;
  final User user;

  LoginResponse({
    required this.token,
    required this.user,
  });

  factory LoginResponse.fromJson(Map<String, dynamic> json) {
    return LoginResponse(
      token: json['token'] as String,
      user: User.fromJson(json['user'] as Map<String, dynamic>),
    );
  }
}

/// Register request model
class RegisterRequest {
  final String email;
  final String password;

  RegisterRequest({
    required this.email,
    required this.password,
  });

  Map<String, dynamic> toJson() {
    return {
      'email': email,
      'password': password,
    };
  }
}

/// Register response model
class RegisterResponse {
  final String userId;
  final String message;

  RegisterResponse({
    required this.userId,
    required this.message,
  });

  factory RegisterResponse.fromJson(Map<String, dynamic> json) {
    // Backend returns user object with id field
    final user = json['user'] as Map<String, dynamic>?;
    return RegisterResponse(
      userId: user?['id'] as String? ?? '',
      message: json['message'] as String,
    );
  }
}

/// Verify OTP request model
class VerifyOTPRequest {
  final String otp;

  VerifyOTPRequest({
    required this.otp,
  });

  Map<String, dynamic> toJson() {
    return {
      'otp': otp,
    };
  }
}

/// Verify OTP response model
class VerifyResponse {
  final String message;
  final User? user;

  VerifyResponse({
    required this.message,
    this.user,
  });

  factory VerifyResponse.fromJson(Map<String, dynamic> json) {
    return VerifyResponse(
      message: json['message'] as String,
      user: json['user'] != null
          ? User.fromJson(json['user'] as Map<String, dynamic>)
          : null,
    );
  }
}
