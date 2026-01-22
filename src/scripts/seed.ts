/**
 * Seed Script
 * Creates initial admin user for the system
 *
 * Run with: npm run seed
 */

import mongoose from 'mongoose';
import config from '../app/config';
import User from '../app/modules/user/user.model';
import { USER_ROLE, USER_STATUS } from '../app/constants';

const seedAdmin = async () => {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(config.mongodbUri);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findByEmail(config.adminEmail);

    if (existingAdmin) {
      console.log(`Admin user already exists: ${config.adminEmail}`);
      console.log('Skipping seed...');
      return;
    }

    // Create admin user
    const adminUser = await User.create({
      name: config.adminName,
      email: config.adminEmail,
      password: config.adminPassword,
      role: USER_ROLE.ADMIN,
      status: USER_STATUS.ACTIVE,
    });

    console.log('Admin user created successfully!');
    console.log('Email:', adminUser.email);
    console.log('Role:', adminUser.role);
    console.log('\nYou can now login with these credentials.');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
    process.exit(0);
  }
};

// Run the seed
seedAdmin();
