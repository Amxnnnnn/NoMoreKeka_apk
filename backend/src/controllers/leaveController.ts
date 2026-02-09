import { NextFunction, Response } from 'express';
import prisma from '../config/database';
import { AppError, asyncHandler } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../types';

/**
 * Get leave balance for current user
 * GET /api/leaves/balance
 */
export const getLeaveBalance = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    const year = parseInt(req.query.year as string) || new Date().getFullYear();

    const leaveBalances = await prisma.leaveBalance.findMany({
      where: {
        userId: userId,
        year: year
      },
      include: {
        leaveType: {
          select: {
            id: true,
            name: true,
            description: true,
            defaultDays: true
          }
        }
      }
    });

    // If no balances exist, create them
    if (leaveBalances.length === 0) {
      const leaveTypes = await prisma.leaveType.findMany({
        where: {
          companyId: req.user?.companyId,
          isActive: true
        }
      });

      const newBalances = await Promise.all(
        leaveTypes.map((leaveType: any) =>
          prisma.leaveBalance.create({
            data: {
              userId: userId!,
              leaveTypeId: leaveType.id,
              year: year,
              totalDays: leaveType.defaultDays,
              usedDays: 0,
              remainingDays: leaveType.defaultDays,
              carryForward: 0
            },
            include: {
              leaveType: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                  defaultDays: true
                }
              }
            }
          })
        )
      );

      return res.json({
        success: true,
        message: 'Leave balance retrieved successfully',
        year: year,
        balances: newBalances
      });
    }

    res.json({
      success: true,
      message: 'Leave balance retrieved successfully',
      year: year,
      balances: leaveBalances
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Apply for leave
 * POST /api/leaves/apply
 */
export const applyLeave = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    const { leaveTypeId, startDate, endDate, reason } = req.body;

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start > end) {
      throw new AppError('Start date cannot be after end date', 400, 'VALIDATION_ERROR');
    }

    // Calculate days
    const timeDiff = end.getTime() - start.getTime();
    const days = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;

    // Check leave type
    const leaveType = await prisma.leaveType.findFirst({
      where: {
        id: leaveTypeId,
        companyId: req.user?.companyId,
        isActive: true
      }
    });

    if (!leaveType) {
      throw new AppError('Leave type not found', 404, 'NOT_FOUND');
    }

    // Check leave balance
    const year = start.getFullYear();
    let leaveBalance = await prisma.leaveBalance.findFirst({
      where: {
        userId: userId,
        leaveTypeId: leaveTypeId,
        year: year
      }
    });

    // Create balance if doesn't exist
    if (!leaveBalance) {
      leaveBalance = await prisma.leaveBalance.create({
        data: {
          userId: userId!,
          leaveTypeId: leaveTypeId,
          year: year,
          totalDays: leaveType.defaultDays,
          usedDays: 0,
          remainingDays: leaveType.defaultDays,
          carryForward: 0
        }
      });
    }

    // Check sufficient balance
    if (leaveBalance.remainingDays < days) {
      throw new AppError(
        `Insufficient leave balance. Available: ${leaveBalance.remainingDays} days, Requested: ${days} days`,
        400,
        'INSUFFICIENT_BALANCE'
      );
    }

    // Check for overlapping leaves
    const overlappingLeave = await prisma.leave.findFirst({
      where: {
        userId: userId,
        status: { in: ['PENDING', 'APPROVED'] },
        OR: [
          {
            startDate: { lte: end },
            endDate: { gte: start }
          }
        ]
      }
    });

    if (overlappingLeave) {
      throw new AppError(
        'You have overlapping leave requests for the selected dates',
        400,
        'OVERLAPPING_LEAVE'
      );
    }

    // Create leave application
    const leave = await prisma.leave.create({
      data: {
        userId: userId!,
        leaveTypeId: leaveTypeId,
        startDate: start,
        endDate: end,
        days: days,
        reason: reason,
        status: 'PENDING'
      },
      include: {
        leaveType: {
          select: {
            id: true,
            name: true,
            description: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.json({
      success: true,
      message: 'Leave application submitted successfully',
      leave: leave
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get leave history for current user
 * GET /api/leaves/history
 */
export const getLeaveHistory = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;

    const whereClause: any = {
      userId: userId,
      isActive: true
    };

    if (status) {
      whereClause.status = status.toUpperCase();
    }

    const [leaves, total] = await Promise.all([
      prisma.leave.findMany({
        where: whereClause,
        include: {
          leaveType: {
            select: {
              id: true,
              name: true,
              description: true
            }
          },
          approver: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true
            }
          }
        },
        orderBy: {
          appliedAt: 'desc'
        },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.leave.count({
        where: whereClause
      })
    ]);

    res.json({
      success: true,
      message: 'Leave history retrieved successfully',
      leaves: leaves,
      pagination: {
        page: page,
        limit: limit,
        total: total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get leave status summary
 * GET /api/leaves/status
 */
export const getLeaveStatus = asyncHandler(async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;

    const leaveStats = await prisma.leave.groupBy({
      by: ['status'],
      where: {
        userId: userId,
        isActive: true
      },
      _count: {
        status: true
      }
    });

    const statusSummary = leaveStats.reduce((acc: Record<string, number>, stat: any) => {
      acc[stat.status.toLowerCase()] = stat._count.status;
      return acc;
    }, {} as Record<string, number>);

    // Get recent leaves
    const recentLeaves = await prisma.leave.findMany({
      where: {
        userId: userId,
        isActive: true
      },
      include: {
        leaveType: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        appliedAt: 'desc'
      },
      take: 5
    });

    res.json({
      success: true,
      message: 'Leave status retrieved successfully',
      summary: {
        pending: statusSummary.pending || 0,
        approved: statusSummary.approved || 0,
        rejected: statusSummary.rejected || 0,
        cancelled: statusSummary.cancelled || 0
      },
      recentLeaves: recentLeaves
    });
  } catch (error) {
    next(error);
  }
});
