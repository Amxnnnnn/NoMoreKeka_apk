import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../auth/providers/auth_provider.dart';
import '../../core/theme/app_theme.dart';
import 'login_screen.dart';
import 'home_screen.dart';

/// Splash screen with authentication checking
/// 
/// Displays loading indicator while checking authentication status
/// Navigates to appropriate screen based on authentication state
class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> with SingleTickerProviderStateMixin {
  bool _hasNavigated = false;
  late AnimationController _animationController;
  late Animation<double> _fadeAnimation;

  @override
  void initState() {
    super.initState();
    
    // Setup fade animation
    _animationController = AnimationController(
      vsync: this,
      duration: AppTheme.slowDuration,
    );
    
    _fadeAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(
        parent: _animationController,
        curve: AppTheme.defaultCurve,
      ),
    );
    
    _animationController.forward();
    
    // Check auth status after frame is built
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _checkAuthAndNavigate();
    });
  }

  void _checkAuthAndNavigate() async {
    if (!mounted || _hasNavigated) return;

    final authProvider = context.read<AuthProvider>();
    
    // Wait a bit for the auth check to complete
    await Future.delayed(const Duration(milliseconds: 500));
    
    if (!mounted || _hasNavigated) return;

    final state = authProvider.state;
    
    if (state == AuthState.authenticated) {
      _hasNavigated = true;
      // Navigate to home screen
      if (mounted) {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(
            builder: (context) => const HomeScreen(),
          ),
        );
      }
    } else if (state == AuthState.unauthenticated) {
      _hasNavigated = true;
      // Navigate to login screen
      if (mounted) {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(
            builder: (context) => const LoginScreen(),
          ),
        );
      }
    } else {
      // Still checking, wait and try again
      await Future.delayed(const Duration(milliseconds: 500));
      if (mounted && !_hasNavigated) {
        _checkAuthAndNavigate();
      }
    }
  }

  @override
  void dispose() {
    _hasNavigated = true;
    _animationController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      body: FadeTransition(
        opacity: _fadeAnimation,
        child: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              // App logo
              Container(
                width: 80,
                height: 80,
                decoration: BoxDecoration(
                  color: AppTheme.primarySoft,
                  borderRadius: BorderRadius.circular(20),
                ),
                child: const Icon(
                  Icons.lock_outline,
                  size: 40,
                  color: AppTheme.primary,
                ),
              ),
              const SizedBox(height: 24),
              
              // App title
              Text(
                'NoMoreKeka',
                style: Theme.of(context).textTheme.headlineMedium,
              ),
              const SizedBox(height: 8),
              
              // Subtitle
              Text(
                'A calmer way to stay productive',
                style: Theme.of(context).textTheme.titleMedium,
              ),
              const SizedBox(height: 48),
              
              // Loading indicator
              const SizedBox(
                width: 24,
                height: 24,
                child: CircularProgressIndicator(
                  strokeWidth: 2,
                  valueColor: AlwaysStoppedAnimation<Color>(AppTheme.primary),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
