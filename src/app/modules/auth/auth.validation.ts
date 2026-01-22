import { z } from 'zod';
import { USER_ROLE } from '../../constants';

// Login validation
export const loginSchema = z.object({
  body: z.object({
    email: z
      .string({ required_error: 'Email is required' })
      .email('Invalid email format')
      .toLowerCase()
      .trim(),
    password: z
      .string({ required_error: 'Password is required' })
      .min(1, 'Password is required'),
  }),
});

// Invite validation - admin creating an invite
export const createInviteSchema = z.object({
  body: z.object({
    email: z
      .string({ required_error: 'Email is required' })
      .email('Invalid email format')
      .toLowerCase()
      .trim(),
    role: z.enum([USER_ROLE.ADMIN, USER_ROLE.MANAGER, USER_ROLE.STAFF], {
      required_error: 'Role is required',
      invalid_type_error: 'Role must be ADMIN, MANAGER, or STAFF',
    }),
  }),
});

// Register via invite validation
export const registerViaInviteSchema = z.object({
  body: z.object({
    token: z
      .string({ required_error: 'Invite token is required' })
      .uuid('Invalid invite token format'),
    name: z
      .string({ required_error: 'Name is required' })
      .min(2, 'Name must be at least 2 characters')
      .max(50, 'Name cannot exceed 50 characters')
      .trim(),
    password: z
      .string({ required_error: 'Password is required' })
      .min(6, 'Password must be at least 6 characters')
      .max(100, 'Password cannot exceed 100 characters'),
    confirmPassword: z.string({ required_error: 'Please confirm your password' }),
  }).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  }),
});

// Type exports for use in controllers
export type LoginInput = z.infer<typeof loginSchema>['body'];
export type CreateInviteInput = z.infer<typeof createInviteSchema>['body'];
export type RegisterViaInviteInput = z.infer<typeof registerViaInviteSchema>['body'];
