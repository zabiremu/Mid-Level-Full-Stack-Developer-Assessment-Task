import { z } from 'zod';
import { USER_ROLE, USER_STATUS } from '../../constants';

// Update user role validation
export const updateRoleSchema = z.object({
  params: z.object({
    id: z.string({ required_error: 'User ID is required' }),
  }),
  body: z.object({
    role: z.enum([USER_ROLE.ADMIN, USER_ROLE.MANAGER, USER_ROLE.STAFF], {
      required_error: 'Role is required',
      invalid_type_error: 'Role must be ADMIN, MANAGER, or STAFF',
    }),
  }),
});

// Update user status validation
export const updateStatusSchema = z.object({
  params: z.object({
    id: z.string({ required_error: 'User ID is required' }),
  }),
  body: z.object({
    status: z.enum([USER_STATUS.ACTIVE, USER_STATUS.INACTIVE], {
      required_error: 'Status is required',
      invalid_type_error: 'Status must be ACTIVE or INACTIVE',
    }),
  }),
});

// Query params for listing users
export const getUsersQuerySchema = z.object({
  query: z.object({
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('10'),
    sortBy: z.string().optional().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    status: z.enum([USER_STATUS.ACTIVE, USER_STATUS.INACTIVE]).optional(),
    role: z.enum([USER_ROLE.ADMIN, USER_ROLE.MANAGER, USER_ROLE.STAFF]).optional(),
    search: z.string().optional(), // Search by name or email
  }),
});

// Type exports
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
export type GetUsersQuery = z.infer<typeof getUsersQuerySchema>['query'];
