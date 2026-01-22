import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import * as authService from './auth.service';

/**
 * POST /auth/login
 * Authenticate user and return JWT token
 */
export const login = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.login(req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Login successful',
    data: result,
  });
});

/**
 * POST /auth/invite
 * Create invite for new user (admin only)
 */
export const createInvite = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.createInvite(req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Invite created successfully',
    data: result,
  });
});

/**
 * POST /auth/register-via-invite
 * Register new user using invite token
 */
export const registerViaInvite = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.registerViaInvite(req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Registration successful',
    data: result,
  });
});

/**
 * GET /auth/validate-invite/:token
 * Validate invite token (for frontend registration form)
 */
export const validateInvite = catchAsync(async (req: Request, res: Response) => {
  const { token } = req.params;
  const result = await authService.validateInvite(token);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Invite is valid',
    data: result,
  });
});
