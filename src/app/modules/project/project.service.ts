import Project from './project.model';
import { notFound } from '../../errors/AppError';
import { PROJECT_STATUS } from '../../constants';
import { CreateProjectInput, UpdateProjectInput, GetProjectsQuery } from './project.validation';
import config from '../../config';

/**
 * Create a new project
 * Any authenticated user can create projects
 */
export const createProject = async (data: CreateProjectInput, createdBy: string) => {
  const project = await Project.create({
    ...data,
    createdBy,
  });

  if (config.env === 'development') {
    console.log(`Project created: ${project.name} by user ${createdBy}`);
  }

  return project.toJSON();
};

/**
 * Get all projects with pagination
 * Soft-deleted projects are automatically excluded via pre-find middleware
 */
export const getProjects = async (query: GetProjectsQuery) => {
  const {
    page = '1',
    limit = '10',
    sortBy = 'createdAt',
    sortOrder = 'desc',
    status,
    search,
    createdBy,
  } = query;

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  // Build filter object
  const filter: Record<string, any> = {};

  if (status) {
    filter.status = status;
  }

  if (createdBy) {
    filter.createdBy = createdBy;
  }

  // Search by name or description (case-insensitive)
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  // Build sort object
  const sort: Record<string, 1 | -1> = {
    [sortBy]: sortOrder === 'asc' ? 1 : -1,
  };

  // Execute query with pagination
  // Populate creator info for display
  const [projects, total] = await Promise.all([
    Project.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limitNum)
      .populate('createdBy', 'name email')
      .lean(),
    Project.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limitNum);

  if (config.env === 'development') {
    console.log(`Fetched ${projects.length} projects (page ${pageNum}/${totalPages})`);
  }

  return {
    data: projects,
    meta: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
    },
  };
};

/**
 * Get single project by ID
 */
export const getProjectById = async (projectId: string) => {
  const project = await Project.findById(projectId)
    .populate('createdBy', 'name email')
    .lean();

  if (!project) {
    throw notFound('Project');
  }

  return project;
};

/**
 * Update project - admin only
 */
export const updateProject = async (projectId: string, data: UpdateProjectInput['body']) => {
  const project = await Project.findById(projectId);

  if (!project) {
    throw notFound('Project');
  }

  // Update fields
  if (data.name !== undefined) project.name = data.name;
  if (data.description !== undefined) project.description = data.description;
  if (data.status !== undefined) project.status = data.status;

  await project.save();

  if (config.env === 'development') {
    console.log(`Project updated: ${project.name}`);
  }

  // Return with populated creator
  return Project.findById(projectId).populate('createdBy', 'name email').lean();
};

/**
 * Soft delete project - admin only
 * Sets isDeleted to true and status to DELETED
 */
export const deleteProject = async (projectId: string) => {
  const project = await Project.findById(projectId);

  if (!project) {
    throw notFound('Project');
  }

  // Use the softDelete instance method
  await project.softDelete();

  if (config.env === 'development') {
    console.log(`Project soft deleted: ${project.name}`);
  }

  return { message: 'Project deleted successfully' };
};

/**
 * Get my projects - projects created by current user
 */
export const getMyProjects = async (userId: string, query: GetProjectsQuery) => {
  // Override createdBy with current user
  return getProjects({ ...query, createdBy: userId });
};
