import { Router } from 'express';
import * as projectController from './project.controller';
import { authenticate, authorize } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import {
  createProjectSchema,
  updateProjectSchema,
  getProjectsQuerySchema,
} from './project.validation';
import { USER_ROLE } from '../../constants';

const router = Router();

// All project routes require authentication
router.use(authenticate);

// Routes accessible to all authenticated users
router.post('/', validateRequest(createProjectSchema), projectController.createProject);

router.get('/', validateRequest(getProjectsQuerySchema), projectController.getProjects);

// Get current user's projects
router.get('/my', validateRequest(getProjectsQuerySchema), projectController.getMyProjects);

router.get('/:id', projectController.getProjectById);

// Admin only routes
router.patch(
  '/:id',
  authorize(USER_ROLE.ADMIN),
  validateRequest(updateProjectSchema),
  projectController.updateProject
);

router.delete('/:id', authorize(USER_ROLE.ADMIN), projectController.deleteProject);

export default router;
