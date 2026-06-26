import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from './models/User';
import connectDB from './config/db';

const seedUsers = [
  { email: 'admin@lms.com', password: 'admin123', name: 'Admin User', role: 'admin' as const },
  { email: 'sales@lms.com', password: 'sales123', name: 'Sales Executive', role: 'sales' as const },
  { email: 'sanction@lms.com', password: 'sanction123', name: 'Sanction Executive', role: 'sanction' as const },
  { email: 'disbursement@lms.com', password: 'disbursement123', name: 'Disbursement Executive', role: 'disbursement' as const },
  { email: 'collection@lms.com', password: 'collection123', name: 'Collection Executive', role: 'collection' as const },
  { email: 'borrower@lms.com', password: 'borrower123', name: 'Test Borrower', role: 'borrower' as const },
];

const seed = async (): Promise<void> => {
  try {
    await connectDB();

    // Clear existing users (optional - comment out to keep existing data)
    await User.deleteMany({});
    console.log('Cleared existing users');

    // Create seed users
    for (const userData of seedUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        await User.create(userData);
        console.log(`Created user: ${userData.email} (${userData.role})`);
      } else {
        console.log(`User already exists: ${userData.email}`);
      }
    }

    console.log('\n--- Seed Complete ---');
    console.log('Login Credentials Created');
    seedUsers.forEach((u) => {
      console.log(`  ${u.role.padEnd(15)} → ${u.email}`);
    });

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seed();
