import { z } from 'zod';
import { PROJECT_STATUS } from '../../constants';

// Create project validation
export const createProjectSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: 'Project name is required' })
      .min(2, 'Project name must be at least 2 characters')
      .max(100, 'Project name cannot exceed 100 characters')
      .trim(),
    description: z
      .string()
      .max(500, 'Description cannot exceed 500 characters')
      .trim()
      .optional(),
  }),
});

// Update project validation - admin only
export const updateProjectSchema = z.object({
  params: z.object({
    id: z.string({ required_error: 'Project ID is required' }),
  }),
  body: z.object({
    name: z
      .string()
      .min(2, 'Project name must be at least 2 characters')
      .max(100, 'Project name cannot exceed 100 characters')
      .trim()
      .optional(),
    description: z
      .string()
      .max(500, 'Description cannot exceed 500 characters')
      .trim()
      .optional(),
    status: z
      .enum([PROJECT_STATUS.ACTIVE, PROJECT_STATUS.ARCHIVED], {
        invalid_type_error: 'Status must be ACTIVE or ARCHIVED',
      })
      .optional(),
  }).refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  }),
});

// Query params for listing projects
export const getProjectsQuerySchema = z.object({
  query: z.object({
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('10'),
    sortBy: z.string().optional().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    status: z.enum([PROJECT_STATUS.ACTIVE, PROJECT_STATUS.ARCHIVED]).optional(),
    search: z.string().optional(),
    createdBy: z.string().optional(), // Filter by creator
  }),
});

// Type exports
export type CreateProjectInput = z.infer<typeof createProjectSchema>['body'];
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type GetProjectsQuery = z.infer<typeof getProjectsQuerySchema>['query'];
