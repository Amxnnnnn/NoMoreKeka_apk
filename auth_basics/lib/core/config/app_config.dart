import '../constants/api_constants.dart';

/// Application configuration helper
/// 
/// Use this to configure the app for different environments and devices
class AppConfig {
  /// Configure API base URL for physical device testing
  /// 
  /// Call this in main.dart before running the app when testing on physical devices
  /// 
  /// Example:
  /// ```dart
  /// void main() {
  ///   // For physical device, use your computer's IP address
  ///   AppConfig.configureForPhysicalDevice('192.168.1.100');
  ///   runApp(const MyApp());
  /// }
  /// ```
  static void configureForPhysicalDevice(String hostIpAddress) {
    ApiConstants.overrideBaseUrl = 'http://$hostIpAddress:3000/api';
    print('🔧 API configured for physical device: ${ApiConstants.effectiveBaseUrl}');
  }
  
  /// Configure API base URL for custom backend
  /// 
  /// Use this if your backend is running on a different port or domain
  /// 
  /// Example:
  /// ```dart
  /// void main() {
  ///   AppConfig.configureCustomBackend('https://api.myapp.com');
  ///   runApp(const MyApp());
  /// }
  /// ```
  static void configureCustomBackend(String backendUrl) {
    ApiConstants.overrideBaseUrl = backendUrl;
    print('🔧 API configured for custom backend: ${ApiConstants.effectiveBaseUrl}');
  }
  
  /// Reset to default platform-specific configuration
  static void resetToDefault() {
    ApiConstants.overrideBaseUrl = null;
    print('🔧 API reset to default: ${ApiConstants.effectiveBaseUrl}');
  }
  
  /// Get current API configuration
  static String getCurrentApiUrl() {
    return ApiConstants.effectiveBaseUrl;
  }
  
  /// Print current configuration (useful for debugging)
  static void printConfiguration() {
    print('═══════════════════════════════════════');
    print('📱 App Configuration');
    print('═══════════════════════════════════════');
    print('API Base URL: ${ApiConstants.effectiveBaseUrl}');
    print('Override Active: ${ApiConstants.overrideBaseUrl != null}');
    print('═══════════════════════════════════════');
  }
}
