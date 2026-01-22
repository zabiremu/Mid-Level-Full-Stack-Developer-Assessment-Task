import { Router } from 'express';
import * as userController from './user.controller';
import { authenticate, authorize } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { updateRoleSchema, updateStatusSchema, getUsersQuerySchema } from './user.validation';
import { USER_ROLE } from '../../constants';

const router = Router();

// All user routes require authentication
router.use(authenticate);

// Get current user profile - any authenticated user
router.get('/me', userController.getMyProfile);

// Admin only routes below
router.get(
  '/',
  authorize(USER_ROLE.ADMIN),
  validateRequest(getUsersQuerySchema),
  userController.getUsers
);

router.get('/:id', authorize(USER_ROLE.ADMIN), userController.getUserById);

router.patch(
  '/:id/role',
  authorize(USER_ROLE.ADMIN),
  validateRequest(updateRoleSchema),
  userController.updateUserRole
);

router.patch(
  '/:id/status',
  authorize(USER_ROLE.ADMIN),
  validateRequest(updateStatusSchema),
  userController.updateUserStatus
);

export default router;
