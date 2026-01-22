import { Request } from 'express';
import { Types } from 'mongoose';
import { UserRole, UserStatus, ProjectStatus } from '../constants';

// User interfaces
export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  status: UserStatus;
  invitedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// What we return to clients (no password)
export interface IUserResponse {
  _id: Types.ObjectId;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  invitedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Invite interfaces
export interface IInvite {
  _id: Types.ObjectId;
  email: string;
  role: UserRole;
  token: string;
  expiresAt: Date;
  acceptedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Project interfaces
export interface IProject {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  status: ProjectStatus;
  isDeleted: boolean;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

// JWT Payload
export interface IJwtPayload {
  userId: string;
  email: string;
  role: UserRole;
}

// Extended Request with user info from auth middleware
export interface IAuthRequest extends Request {
  user?: IJwtPayload;
}

// Pagination query params
export interface IPaginationOptions {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Generic paginated response
export interface IPaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// API Response format
export interface IApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}
