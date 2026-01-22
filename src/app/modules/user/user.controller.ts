import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import * as userService from './user.service';
import { IAuthRequest } from '../../interfaces';
import { GetUsersQuery } from './user.validation';

/**
 * GET /users
 * Get all users with pagination (admin only)
 */
export const getUsers = catchAsync(async (req: Request, res: Response) => {
  const query = req.query as unknown as GetUsersQuery;
  const result = await userService.getUsers(query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Users retrieved successfully',
    data: result.data,
    meta: result.meta,
  });
});

/**
 * GET /users/me
 * Get current user profile
 */
export const getMyProfile = catchAsync(async (req: IAuthRequest, res: Response) => {
  const userId = req.user!.userId;
  const user = await userService.getMyProfile(userId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Profile retrieved successfully',
    data: user,
  });
});

/**
 * GET /users/:id
 * Get user by ID (admin only)
 */
export const getUserById = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = await userService.getUserById(id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'User retrieved successfully',
    data: user,
  });
});

/**
 * PATCH /users/:id/role
 * Update user role (admin only)
 */
export const updateUserRole = catchAsync(async (req: IAuthRequest, res: Response) => {
  const { id } = req.params;
  const { role } = req.body;
  const requestingUserId = req.user!.userId;

  const user = await userService.updateUserRole(id, role, requestingUserId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'User role updated successfully',
    data: user,
  });
});

/**
 * PATCH /users/:id/status
 * Update user status (admin only)
 */
export const updateUserStatus = catchAsync(async (req: IAuthRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  const requestingUserId = req.user!.userId;

  const user = await userService.updateUserStatus(id, status, requestingUserId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'User status updated successfully',
    data: user,
  });
});
