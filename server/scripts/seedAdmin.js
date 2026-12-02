/**
 * Secure CLI Seeder Script for Creating the Initial Administrator Account
 *
 * Why this is secure:
 * 1. This script executes directly on the server host via terminal CLI.
 * 2. It is NEVER exposed as an HTTP web endpoint or public API route.
 * 3. Ordinary users cannot trigger it over the internet.
 * 4. Credentials are read securely from environment variables.
 *
 * Usage:
 *   node scripts/seedAdmin.js
 *   or: npm run seed:admin
 */

const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const seedAdmin = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('✅ Database connected.');

    const adminName = process.env.ADMIN_NAME || 'Super Administrator';
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@blogcms.com').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

    // Check if admin user already exists
    let adminUser = await User.findOne({ email: adminEmail });

    if (adminUser) {
      console.log(`ℹ️ User with email "${adminEmail}" already exists.`);
      if (adminUser.role !== 'admin') {
        adminUser.role = 'admin';
        await adminUser.save();
        console.log(`⭐ Elevated existing user "${adminEmail}" to admin role.`);
      } else {
        console.log(`✅ User is already configured as an administrator.`);
      }
    } else {
      // Create new administrator account
      adminUser = await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword, // Password will be hashed by User model pre-save hook
        role: 'admin',
        profile: {
          bio: 'System Administrator and Platform Moderator',
        },
      });
      console.log('🎉 Initial administrator account created successfully:');
      console.log(`   Email: ${adminEmail}`);
      console.log(`   Role:  ${adminUser.role}`);
    }

    process.exit(0);
  } catch (error) {
    console.error(`❌ Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedAdmin();
