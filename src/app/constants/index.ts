// User roles in the system
// ADMIN: Full access - can manage users, invites, and all project operations
// MANAGER: Can view users, manage own projects, edit/delete any project
// STAFF: Basic access - can create and view projects only
export const USER_ROLE = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  STAFF: 'STAFF',
} as const;

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

// User account status
export const USER_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;

export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];

// Project status
export const PROJECT_STATUS = {
  ACTIVE: 'ACTIVE',
  ARCHIVED: 'ARCHIVED',
  DELETED: 'DELETED',
} as const;

export type ProjectStatus = (typeof PROJECT_STATUS)[keyof typeof PROJECT_STATUS];

// Invite token expiry in hours
export const INVITE_EXPIRY_HOURS = 48;
