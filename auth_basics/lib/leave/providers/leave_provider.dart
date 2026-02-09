import 'package:flutter/foundation.dart';
import '../models/leave_models.dart';
import '../services/leave_service.dart';

class LeaveProvider with ChangeNotifier {
  final LeaveService _leaveService = LeaveService();

  List<LeaveBalance> _leaveBalances = [];
  List<Leave> _leaveHistory = [];
  LeaveStatusSummary? _statusSummary;
  List<Leave> _recentLeaves = [];

  bool _isLoading = false;
  String? _error;

  // Getters
  List<LeaveBalance> get leaveBalances => _leaveBalances;
  List<Leave> get leaveHistory => _leaveHistory;
  LeaveStatusSummary? get statusSummary => _statusSummary;
  List<Leave> get recentLeaves => _recentLeaves;
  bool get isLoading => _isLoading;
  String? get error => _error;

  /// Fetch leave balance
  Future<void> fetchLeaveBalance({int? year}) async {
    debugPrint('🍃 [LeaveProvider] Fetching leave balance...');
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _leaveService.getLeaveBalance(year: year);
      _leaveBalances = response.balances;
      debugPrint(
        '🍃 [LeaveProvider] Fetched ${_leaveBalances.length} leave balances',
      );
      for (var balance in _leaveBalances) {
        debugPrint(
          '🍃 [LeaveProvider]   - ${balance.leaveType.name}: ${balance.remainingDays}/${balance.totalDays} days',
        );
      }
      _error = null;
    } catch (e) {
      debugPrint('❌ [LeaveProvider] Error fetching leave balance: $e');
      _error = e.toString();
      _leaveBalances = [];
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Apply for leave
  Future<bool> applyLeave(ApplyLeaveRequest request) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _leaveService.applyLeave(request);
      _error = null;
      _isLoading = false;
      notifyListeners();

      // Refresh data after successful application
      await fetchLeaveBalance();
      await fetchLeaveStatus();

      return response.success;
    } catch (e) {
      _error = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  /// Fetch leave history
  Future<void> fetchLeaveHistory({
    int page = 1,
    int limit = 10,
    String? status,
  }) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _leaveService.getLeaveHistory(
        page: page,
        limit: limit,
        status: status,
      );
      _leaveHistory = response.leaves;
      _error = null;
    } catch (e) {
      _error = e.toString();
      _leaveHistory = [];
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Fetch leave status summary
  Future<void> fetchLeaveStatus() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _leaveService.getLeaveStatus();
      _statusSummary = response.summary;
      _recentLeaves = response.recentLeaves;
      _error = null;
    } catch (e) {
      _error = e.toString();
      _statusSummary = null;
      _recentLeaves = [];
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Clear all data
  void clear() {
    _leaveBalances = [];
    _leaveHistory = [];
    _statusSummary = null;
    _recentLeaves = [];
    _error = null;
    _isLoading = false;
    notifyListeners();
  }
}
