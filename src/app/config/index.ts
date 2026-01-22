import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.join(process.cwd(), '.env') });

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),

  // Database
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/rbac_project_management',

  // JWT
  jwtSecret: process.env.JWT_SECRET || 'fallback-secret-not-for-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  // Bcrypt
  bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10),

  // Initial admin (for seeding)
  adminEmail: process.env.ADMIN_EMAIL || 'admin@example.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@123',
  adminName: process.env.ADMIN_NAME || 'System Admin',

  // CORS
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
};

// Warn if using default JWT secret in production
if (config.env === 'production' && config.jwtSecret === 'fallback-secret-not-for-production') {
  console.error('WARNING: Using default JWT secret in production! Set JWT_SECRET env variable.');
}

export default config;
