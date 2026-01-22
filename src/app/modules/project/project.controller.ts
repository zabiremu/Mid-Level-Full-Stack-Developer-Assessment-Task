import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import * as projectService from './project.service';
import { IAuthRequest } from '../../interfaces';
import { GetProjectsQuery } from './project.validation';

/**
 * POST /projects
 * Create a new project (any authenticated user)
 */
export const createProject = catchAsync(async (req: IAuthRequest, res: Response) => {
  const createdBy = req.user!.userId;
  const project = await projectService.createProject(req.body, createdBy);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Project created successfully',
    data: project,
  });
});

/**
 * GET /projects
 * Get all projects with pagination
 */
export const getProjects = catchAsync(async (req: Request, res: Response) => {
  const query = req.query as unknown as GetProjectsQuery;
  const result = await projectService.getProjects(query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Projects retrieved successfully',
    data: result.data,
    meta: result.meta,
  });
});

/**
 * GET /projects/my
 * Get projects created by current user
 */
export const getMyProjects = catchAsync(async (req: IAuthRequest, res: Response) => {
  const userId = req.user!.userId;
  const query = req.query as unknown as GetProjectsQuery;
  const result = await projectService.getMyProjects(userId, query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Your projects retrieved successfully',
    data: result.data,
    meta: result.meta,
  });
});

/**
 * GET /projects/:id
 * Get single project by ID
 */
export const getProjectById = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const project = await projectService.getProjectById(id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Project retrieved successfully',
    data: project,
  });
});

/**
 * PATCH /projects/:id
 * Update project (admin only)
 */
export const updateProject = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const project = await projectService.updateProject(id, req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Project updated successfully',
    data: project,
  });
});

/**
 * DELETE /projects/:id
 * Soft delete project (admin only)
 */
export const deleteProject = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  await projectService.deleteProject(id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Project deleted successfully',
  });
});
