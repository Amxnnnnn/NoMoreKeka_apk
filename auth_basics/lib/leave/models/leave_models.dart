// Leave Management Models

class LeaveType {
  final String id;
  final String name;
  final String? description;
  final int defaultDays;

  LeaveType({
    required this.id,
    required this.name,
    this.description,
    required this.defaultDays,
  });

  factory LeaveType.fromJson(Map<String, dynamic> json) {
    return LeaveType(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String?,
      defaultDays: json['defaultDays'] as int,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'defaultDays': defaultDays,
    };
  }
}

class LeaveBalance {
  final String id;
  final String userId;
  final String leaveTypeId;
  final int year;
  final int totalDays;
  final int usedDays;
  final int remainingDays;
  final int carryForward;
  final LeaveType leaveType;

  LeaveBalance({
    required this.id,
    required this.userId,
    required this.leaveTypeId,
    required this.year,
    required this.totalDays,
    required this.usedDays,
    required this.remainingDays,
    required this.carryForward,
    required this.leaveType,
  });

  factory LeaveBalance.fromJson(Map<String, dynamic> json) {
    return LeaveBalance(
      id: json['id'] as String,
      userId: json['userId'] as String,
      leaveTypeId: json['leaveTypeId'] as String,
      year: json['year'] as int,
      totalDays: json['totalDays'] as int,
      usedDays: json['usedDays'] as int,
      remainingDays: json['remainingDays'] as int,
      carryForward: json['carryForward'] as int,
      leaveType: LeaveType.fromJson(json['leaveType'] as Map<String, dynamic>),
    );
  }
}

enum LeaveStatus {
  pending,
  approved,
  rejected,
  cancelled;

  String get displayName {
    switch (this) {
      case LeaveStatus.pending:
        return 'Pending';
      case LeaveStatus.approved:
        return 'Approved';
      case LeaveStatus.rejected:
        return 'Rejected';
      case LeaveStatus.cancelled:
        return 'Cancelled';
    }
  }

  static LeaveStatus fromString(String status) {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return LeaveStatus.pending;
      case 'APPROVED':
        return LeaveStatus.approved;
      case 'REJECTED':
        return LeaveStatus.rejected;
      case 'CANCELLED':
        return LeaveStatus.cancelled;
      default:
        return LeaveStatus.pending;
    }
  }
}

class Leave {
  final String id;
  final String userId;
  final String leaveTypeId;
  final DateTime startDate;
  final DateTime endDate;
  final int days;
  final String reason;
  final LeaveStatus status;
  final String? approverId;
  final DateTime? respondedAt;
  final String? comments;
  final DateTime appliedAt;
  final LeaveType leaveType;
  final Map<String, dynamic>? approver;

  Leave({
    required this.id,
    required this.userId,
    required this.leaveTypeId,
    required this.startDate,
    required this.endDate,
    required this.days,
    required this.reason,
    required this.status,
    this.approverId,
    this.respondedAt,
    this.comments,
    required this.appliedAt,
    required this.leaveType,
    this.approver,
  });

  factory Leave.fromJson(Map<String, dynamic> json) {
    return Leave(
      id: json['id'] as String,
      userId: json['userId'] as String,
      leaveTypeId: json['leaveTypeId'] as String,
      startDate: DateTime.parse(json['startDate'] as String),
      endDate: DateTime.parse(json['endDate'] as String),
      days: json['days'] as int,
      reason: json['reason'] as String,
      status: LeaveStatus.fromString(json['status'] as String),
      approverId: json['approvedBy'] as String?,
      respondedAt: json['respondedAt'] != null
          ? DateTime.parse(json['respondedAt'] as String)
          : null,
      comments: json['comments'] as String?,
      appliedAt: DateTime.parse(json['appliedAt'] as String),
      leaveType: LeaveType.fromJson(json['leaveType'] as Map<String, dynamic>),
      approver: json['approver'] as Map<String, dynamic>?,
    );
  }
}

class LeaveBalanceResponse {
  final bool success;
  final String message;
  final int year;
  final List<LeaveBalance> balances;

  LeaveBalanceResponse({
    required this.success,
    required this.message,
    required this.year,
    required this.balances,
  });

  factory LeaveBalanceResponse.fromJson(Map<String, dynamic> json) {
    return LeaveBalanceResponse(
      success: json['success'] as bool,
      message: json['message'] as String,
      year: json['year'] as int,
      balances: (json['balances'] as List)
          .map((b) => LeaveBalance.fromJson(b as Map<String, dynamic>))
          .toList(),
    );
  }
}

class ApplyLeaveRequest {
  final String leaveTypeId;
  final DateTime startDate;
  final DateTime endDate;
  final String reason;

  ApplyLeaveRequest({
    required this.leaveTypeId,
    required this.startDate,
    required this.endDate,
    required this.reason,
  });

  Map<String, dynamic> toJson() {
    return {
      'leaveTypeId': leaveTypeId,
      'startDate': startDate.toIso8601String(),
      'endDate': endDate.toIso8601String(),
      'reason': reason,
    };
  }
}

class ApplyLeaveResponse {
  final bool success;
  final String message;
  final Leave? leave;

  ApplyLeaveResponse({
    required this.success,
    required this.message,
    this.leave,
  });

  factory ApplyLeaveResponse.fromJson(Map<String, dynamic> json) {
    return ApplyLeaveResponse(
      success: json['success'] as bool,
      message: json['message'] as String,
      leave: json['leave'] != null
          ? Leave.fromJson(json['leave'] as Map<String, dynamic>)
          : null,
    );
  }
}

class LeaveHistoryResponse {
  final bool success;
  final String message;
  final List<Leave> leaves;
  final Map<String, dynamic> pagination;

  LeaveHistoryResponse({
    required this.success,
    required this.message,
    required this.leaves,
    required this.pagination,
  });

  factory LeaveHistoryResponse.fromJson(Map<String, dynamic> json) {
    return LeaveHistoryResponse(
      success: json['success'] as bool,
      message: json['message'] as String,
      leaves: (json['leaves'] as List)
          .map((l) => Leave.fromJson(l as Map<String, dynamic>))
          .toList(),
      pagination: json['pagination'] as Map<String, dynamic>,
    );
  }
}

class LeaveStatusSummary {
  final int pending;
  final int approved;
  final int rejected;
  final int cancelled;

  LeaveStatusSummary({
    required this.pending,
    required this.approved,
    required this.rejected,
    required this.cancelled,
  });

  factory LeaveStatusSummary.fromJson(Map<String, dynamic> json) {
    return LeaveStatusSummary(
      pending: json['pending'] as int? ?? 0,
      approved: json['approved'] as int? ?? 0,
      rejected: json['rejected'] as int? ?? 0,
      cancelled: json['cancelled'] as int? ?? 0,
    );
  }

  int get total => pending + approved + rejected + cancelled;
}

class LeaveStatusResponse {
  final bool success;
  final String message;
  final LeaveStatusSummary summary;
  final List<Leave> recentLeaves;

  LeaveStatusResponse({
    required this.success,
    required this.message,
    required this.summary,
    required this.recentLeaves,
  });

  factory LeaveStatusResponse.fromJson(Map<String, dynamic> json) {
    return LeaveStatusResponse(
      success: json['success'] as bool,
      message: json['message'] as String,
      summary: LeaveStatusSummary.fromJson(
        json['summary'] as Map<String, dynamic>,
      ),
      recentLeaves: (json['recentLeaves'] as List)
          .map((l) => Leave.fromJson(l as Map<String, dynamic>))
          .toList(),
    );
  }
}
