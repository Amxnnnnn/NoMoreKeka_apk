import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'auth/providers/auth_provider.dart';
import 'leave/providers/leave_provider.dart';
import 'core/services/api_service.dart';
import 'core/services/secure_storage_service.dart';
import 'core/config/app_config.dart';
import 'core/theme/app_theme.dart';
import 'ui/screens/screens.dart';

// 🔧 CONFIGURATION FOR PHYSICAL DEVICES
// Uncomment and update the line below when testing on a physical device
// Replace '192.168.1.100' with your computer's actual IP address
//
// void main() {
//   AppConfig.configureForPhysicalDevice('192.168.1.100');
//   runApp(const MyApp());
// }

void main() {
  // Print current API configuration for debugging
  AppConfig.printConfiguration();

  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    // Initialize services
    final apiService = ApiService();
    final storageService = SecureStorageService();

    return MultiProvider(
      providers: [
        ChangeNotifierProvider(
          create: (_) => AuthProvider(
            apiService: apiService,
            storageService: storageService,
          )..checkAuthStatus(), // Check auth status on startup
        ),
        ChangeNotifierProvider(create: (_) => LeaveProvider()),
      ],
      child: MaterialApp(
        title: 'NoMoreKeka',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.lightTheme,
        home: const AuthNavigator(),
      ),
    );
  }
}

/// Navigation widget that handles routing based on authentication state
///
/// Displays splash screen while checking authentication
/// Routes to home screen if authenticated, login screen if not
class AuthNavigator extends StatelessWidget {
  const AuthNavigator({super.key});

  @override
  Widget build(BuildContext context) {
    return Consumer<AuthProvider>(
      builder: (context, authProvider, child) {
        debugPrint(
          '🧭 [AuthNavigator] Building - state: ${authProvider.state}, isAuthenticated: ${authProvider.isAuthenticated}',
        );

        // Show splash screen while checking authentication
        if (authProvider.isCheckingAuth) {
          debugPrint('🧭 [AuthNavigator] Showing SplashScreen');
          return const SplashScreen();
        }

        // Navigate based on authentication state
        if (authProvider.isAuthenticated) {
          debugPrint('🧭 [AuthNavigator] Showing HomeScreen');
          return const HomeScreen();
        } else {
          debugPrint('🧭 [AuthNavigator] Showing LoginScreen');
          return const LoginScreen();
        }
      },
    );
  }
}
