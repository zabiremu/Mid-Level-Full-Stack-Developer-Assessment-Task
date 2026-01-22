import User from '../user/user.model';
import Invite from './invite.model';
import AppError, { badRequest, notFound, unauthorized } from '../../errors/AppError';
import { generateToken } from '../../middlewares/auth';
import { USER_STATUS } from '../../constants';
import { LoginInput, CreateInviteInput, RegisterViaInviteInput } from './auth.validation';
import config from '../../config';

/**
 * Login user with email and password
 * Returns JWT token on success
 */
export const login = async (payload: LoginInput) => {
  const { email, password } = payload;

  // Find user and explicitly include password field
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    // Generic message to prevent email enumeration
    throw unauthorized('Invalid email or password');
  }

  // Check if account is active
  if (user.status === USER_STATUS.INACTIVE) {
    throw new AppError(403, 'Your account has been deactivated. Please contact an administrator.');
  }

  // Verify password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw unauthorized('Invalid email or password');
  }

  // Generate JWT token
  const token = generateToken({
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  });

  // Return user data without password
  const userResponse = user.toJSON();

  if (config.env === 'development') {
    console.log(`User logged in: ${user.email}`);
  }

  return {
    user: userResponse,
    token,
  };
};

/**
 * Create an invite for a new user (admin only)
 * Generates a unique token that can be used to register
 */
export const createInvite = async (payload: CreateInviteInput) => {
  const { email, role } = payload;

  // Check if user already exists with this email
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    throw badRequest('A user with this email already exists');
  }

  // Check if there's already a pending invite for this email
  const existingInvite = await Invite.findOne({
    email,
    acceptedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (existingInvite) {
    // Could return existing invite or throw error - we'll throw to be explicit
    throw badRequest('An active invite already exists for this email');
  }

  // Create new invite
  const invite = await Invite.create({
    email,
    role,
    // token and expiresAt are auto-generated via schema defaults
  });

  if (config.env === 'development') {
    console.log(`Invite created for ${email} with token: ${invite.token}`);
  }

  // TODO: Send invite email with registration link
  // For now, we'll just return the token (useful for testing)
  return {
    invite: {
      _id: invite._id,
      email: invite.email,
      role: invite.role,
      token: invite.token, // In production, might not want to return this
      expiresAt: invite.expiresAt,
    },
    // Include registration URL for convenience
    registrationUrl: `${config.clientUrl}/register?token=${invite.token}`,
  };
};

/**
 * Register a new user via invite token
 * Validates the invite and creates the user account
 */
export const registerViaInvite = async (payload: RegisterViaInviteInput) => {
  const { token, name, password } = payload;

  // Find valid invite
  const invite = await Invite.findValidInvite(token);

  if (!invite) {
    // Check if invite exists but is expired or used
    const expiredOrUsedInvite = await Invite.findByToken(token);
    if (expiredOrUsedInvite) {
      if (expiredOrUsedInvite.isAccepted()) {
        throw badRequest('This invite has already been used');
      }
      if (expiredOrUsedInvite.isExpired()) {
        throw badRequest('This invite has expired');
      }
    }
    throw notFound('Invite');
  }

  // Double check email isn't taken (edge case: user created between invite and registration)
  const emailTaken = await User.isEmailTaken(invite.email);
  if (emailTaken) {
    throw badRequest('A user with this email already exists');
  }

  // Create the user
  const user = await User.create({
    name,
    email: invite.email,
    password,
    role: invite.role,
    status: USER_STATUS.ACTIVE,
    invitedAt: invite.createdAt,
  });

  // Mark invite as accepted
  invite.acceptedAt = new Date();
  await invite.save();

  // Generate token for immediate login
  const authToken = generateToken({
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  });

  if (config.env === 'development') {
    console.log(`User registered via invite: ${user.email}`);
  }

  return {
    user: user.toJSON(),
    token: authToken,
  };
};

/**
 * Validate an invite token without consuming it
 * Used by frontend to show registration form
 */
export const validateInvite = async (token: string) => {
  const invite = await Invite.findValidInvite(token);

  if (!invite) {
    const expiredOrUsedInvite = await Invite.findByToken(token);
    if (expiredOrUsedInvite) {
      if (expiredOrUsedInvite.isAccepted()) {
        throw badRequest('This invite has already been used');
      }
      if (expiredOrUsedInvite.isExpired()) {
        throw badRequest('This invite has expired');
      }
    }
    throw notFound('Invite');
  }

  return {
    email: invite.email,
    role: invite.role,
    expiresAt: invite.expiresAt,
  };
};
