import User from './user.model';
import AppError, { notFound, badRequest } from '../../errors/AppError';
import { UserRole, UserStatus } from '../../constants';
import { GetUsersQuery } from './user.validation';
import config from '../../config';

/**
 * Get all users with pagination and filtering
 * Admin only endpoint
 */
export const getUsers = async (query: GetUsersQuery) => {
  const {
    page = '1',
    limit = '10',
    sortBy = 'createdAt',
    sortOrder = 'desc',
    status,
    role,
    search,
  } = query;

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  // Build filter object
  const filter: Record<string, any> = {};

  if (status) {
    filter.status = status;
  }

  if (role) {
    filter.role = role;
  }

  // Search by name or email (case-insensitive)
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  // Build sort object
  const sort: Record<string, 1 | -1> = {
    [sortBy]: sortOrder === 'asc' ? 1 : -1,
  };

  // Execute query with pagination
  // Using lean() for better performance since we don't need Mongoose documents
  const [users, total] = await Promise.all([
    User.find(filter).sort(sort).skip(skip).limit(limitNum).lean(),
    User.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limitNum);

  if (config.env === 'development') {
    console.log(`Fetched ${users.length} users (page ${pageNum}/${totalPages})`);
  }

  return {
    data: users,
    meta: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
    },
  };
};

/**
 * Get single user by ID
 */
export const getUserById = async (userId: string) => {
  const user = await User.findById(userId).lean();

  if (!user) {
    throw notFound('User');
  }

  return user;
};

/**
 * Update user role
 * Admin only - cannot demote yourself
 */
export const updateUserRole = async (
  userId: string,
  newRole: UserRole,
  requestingUserId: string
) => {
  // Prevent admin from changing their own role
  if (userId === requestingUserId) {
    throw badRequest('You cannot change your own role');
  }

  const user = await User.findById(userId);

  if (!user) {
    throw notFound('User');
  }

  // Update role
  user.role = newRole;
  await user.save();

  if (config.env === 'development') {
    console.log(`User ${user.email} role changed to ${newRole}`);
  }

  return user.toJSON();
};

/**
 * Update user status (activate/deactivate)
 * Admin only - cannot deactivate yourself
 */
export const updateUserStatus = async (
  userId: string,
  newStatus: UserStatus,
  requestingUserId: string
) => {
  // Prevent admin from deactivating themselves
  if (userId === requestingUserId) {
    throw badRequest('You cannot change your own status');
  }

  const user = await User.findById(userId);

  if (!user) {
    throw notFound('User');
  }

  // Update status
  user.status = newStatus;
  await user.save();

  if (config.env === 'development') {
    console.log(`User ${user.email} status changed to ${newStatus}`);
  }

  return user.toJSON();
};

/**
 * Get current user profile
 * Any authenticated user
 */
export const getMyProfile = async (userId: string) => {
  const user = await User.findById(userId).lean();

  if (!user) {
    throw notFound('User');
  }

  return user;
};
