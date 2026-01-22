import { Router } from 'express';
import * as authController from './auth.controller';
import { authenticate, authorize } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { loginSchema, createInviteSchema, registerViaInviteSchema } from './auth.validation';
import { USER_ROLE } from '../../constants';

const router = Router();

// Public routes
router.post('/login', validateRequest(loginSchema), authController.login);

router.post(
  '/register-via-invite',
  validateRequest(registerViaInviteSchema),
  authController.registerViaInvite
);

// Validate invite token - public so frontend can check before showing form
router.get('/validate-invite/:token', authController.validateInvite);

// Protected routes - admin only
router.post(
  '/invite',
  authenticate,
  authorize(USER_ROLE.ADMIN),
  validateRequest(createInviteSchema),
  authController.createInvite
);

export default router;
