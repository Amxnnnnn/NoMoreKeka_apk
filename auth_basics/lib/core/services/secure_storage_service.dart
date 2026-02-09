import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Service for securely storing sensitive data like JWT tokens
/// Wraps flutter_secure_storage with app-specific methods
class SecureStorageService {
  static const String _tokenKey = 'jwt_token';
  
  final FlutterSecureStorage _storage;

  SecureStorageService({FlutterSecureStorage? storage})
      : _storage = storage ?? const FlutterSecureStorage();

  /// Save JWT token to secure storage
  /// 
  /// [token] The JWT token string to store
  /// Returns Future that completes when token is saved
  Future<void> saveToken(String token) async {
    await _storage.write(key: _tokenKey, value: token);
  }

  /// Retrieve JWT token from secure storage
  /// 
  /// Returns Future containing the token or null if not found
  Future<String?> getToken() async {
    return await _storage.read(key: _tokenKey);
  }

  /// Delete JWT token from secure storage
  /// 
  /// Returns Future that completes when token is deleted
  Future<void> deleteToken() async {
    await _storage.delete(key: _tokenKey);
  }

  /// Clear all data from secure storage
  /// 
  /// Returns Future that completes when all data is cleared
  Future<void> clearAll() async {
    await _storage.deleteAll();
  }
}
