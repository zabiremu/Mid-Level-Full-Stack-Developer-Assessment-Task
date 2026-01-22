import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config';
import { IAuthRequest, IJwtPayload } from '../interfaces';
import { UserRole } from '../constants';
import AppError from '../errors/AppError';

// Middleware to verify JWT token and attach user to request
export const authenticate = (req: IAuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError(401, 'No token provided'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, config.jwtSecret) as IJwtPayload;
    req.user = decoded;
    next();
  } catch (error) {
    // Let global error handler deal with JWT errors
    next(error);
  }
};

// Factory function to create role-based authorization middleware
// Usage: authorize('ADMIN') or authorize('ADMIN', 'MANAGER')
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: IAuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError(403, 'You do not have permission to perform this action'));
    }

    next();
  };
};

// Generate JWT token for a user
export const generateToken = (payload: IJwtPayload): string => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as string,
  } as jwt.SignOptions);
};
