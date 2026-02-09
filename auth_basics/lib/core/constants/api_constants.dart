import 'dart:io' show Platform;
import 'package:flutter/foundation.dart' show kIsWeb;

/// API configuration constants
class ApiConstants {
  // Base URL - automatically configured based on platform
  static String get baseUrl {
    if (kIsWeb) {
      // Web: use localhost
      return 'http://localhost:3000/api';
    } else if (Platform.isAndroid) {
      // Android Emulator: use 10.0.2.2 (host machine's localhost)
      // For physical Android device, you'll need to use your computer's IP
      // Example: 'http://192.168.1.100:3000/api'
      return 'http://10.0.2.2:3000/api';
    } else if (Platform.isIOS) {
      // iOS Simulator: use localhost
      // For physical iOS device, you'll need to use your computer's IP
      // Example: 'http://192.168.1.100:3000/api'
      return 'http://localhost:3000/api';
    } else {
      // Desktop (Windows, macOS, Linux): use localhost
      return 'http://localhost:3000/api';
    }
  }
  
  // Override base URL for physical devices
  // Set this to your computer's IP address when testing on physical devices
  // Example: ApiConstants.overrideBaseUrl = 'http://192.168.1.100:3000/api';
  static String? overrideBaseUrl;
  
  // Get the actual base URL (with override support)
  static String get effectiveBaseUrl => overrideBaseUrl ?? baseUrl;
  
  // Auth endpoints
  static const String loginEndpoint = '/auth/login';
  static const String registerEndpoint = '/auth/register';
  static const String verifyOTPEndpoint = '/auth/verify-otp';
  static const String currentUserEndpoint = '/auth/me';
  static const String logoutEndpoint = '/auth/logout';
  
  // Timeouts
  static const Duration connectTimeout = Duration(seconds: 30);
  static const Duration receiveTimeout = Duration(seconds: 30);
  
  // Headers
  static const String contentTypeJson = 'application/json';
  static const String authorizationHeader = 'Authorization';
  static const String bearerPrefix = 'Bearer';
}
