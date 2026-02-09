/// User model representing authenticated user data
class User {
  final String id;
  final String email;
  final bool isVerified;
  final String role;
  final String companyId;

  User({
    required this.id,
    required this.email,
    required this.isVerified,
    required this.role,
    required this.companyId,
  });

  /// Create User from JSON
  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] as String,
      email: json['email'] as String,
      isVerified: json['isVerified'] as bool,
      role: json['role'] as String,
      companyId: json['companyId'] as String,
    );
  }

  /// Convert User to JSON
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'email': email,
      'isVerified': isVerified,
      'role': role,
      'companyId': companyId,
    };
  }
}
