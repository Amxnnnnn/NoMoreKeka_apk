import 'dart:convert';
import 'package:http/http.dart' as http;
import '../../core/constants/api_constants.dart';
import '../../core/services/secure_storage_service.dart';
import '../models/leave_models.dart';

class LeaveService {
  final SecureStorageService _storageService = SecureStorageService();

  Future<Map<String, String>> _getHeaders() async {
    final token = await _storageService.getToken();
    return {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer $token',
    };
  }

  /// Get leave balance for current year
  Future<LeaveBalanceResponse> getLeaveBalance({int? year}) async {
    try {
      final headers = await _getHeaders();
      final yearParam = year ?? DateTime.now().year;
      final url = Uri.parse(
        '${ApiConstants.baseUrl}/leaves/balance?year=$yearParam',
      );

      final response = await http.get(url, headers: headers);

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        return LeaveBalanceResponse.fromJson(data);
      } else {
        final error = json.decode(response.body);
        throw Exception(error['message'] ?? 'Failed to fetch leave balance');
      }
    } catch (e) {
      throw Exception('Error fetching leave balance: $e');
    }
  }

  /// Apply for leave
  Future<ApplyLeaveResponse> applyLeave(ApplyLeaveRequest request) async {
    try {
      final headers = await _getHeaders();
      final url = Uri.parse('${ApiConstants.baseUrl}/leaves/apply');

      final response = await http.post(
        url,
        headers: headers,
        body: json.encode(request.toJson()),
      );

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        return ApplyLeaveResponse.fromJson(data);
      } else {
        final error = json.decode(response.body);
        throw Exception(error['message'] ?? 'Failed to apply for leave');
      }
    } catch (e) {
      throw Exception('Error applying for leave: $e');
    }
  }

  /// Get leave history
  Future<LeaveHistoryResponse> getLeaveHistory({
    int page = 1,
    int limit = 10,
    String? status,
  }) async {
    try {
      final headers = await _getHeaders();
      var url =
          '${ApiConstants.baseUrl}/leaves/history?page=$page&limit=$limit';
      if (status != null && status.isNotEmpty) {
        url += '&status=$status';
      }

      final response = await http.get(Uri.parse(url), headers: headers);

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        return LeaveHistoryResponse.fromJson(data);
      } else {
        final error = json.decode(response.body);
        throw Exception(error['message'] ?? 'Failed to fetch leave history');
      }
    } catch (e) {
      throw Exception('Error fetching leave history: $e');
    }
  }

  /// Get leave status summary
  Future<LeaveStatusResponse> getLeaveStatus() async {
    try {
      final headers = await _getHeaders();
      final url = Uri.parse('${ApiConstants.baseUrl}/leaves/status');

      final response = await http.get(url, headers: headers);

      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        return LeaveStatusResponse.fromJson(data);
      } else {
        final error = json.decode(response.body);
        throw Exception(error['message'] ?? 'Failed to fetch leave status');
      }
    } catch (e) {
      throw Exception('Error fetching leave status: $e');
    }
  }
}
