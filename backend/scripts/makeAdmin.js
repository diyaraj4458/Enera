import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import { findUserByEmail } from '../utils/emailUtils.js';

dotenv.config();

const targetEmail = process.argv[2]?.trim().toLowerCase();

if (!targetEmail) {
  console.error('Usage: npm run make-admin -- <email>');
  process.exit(1);
}

const promoteUser = async () => {
  try {
    await connectDB();
    const user = await findUserByEmail(targetEmail);
    if (!user) {
      console.error(`No user found with email: ${targetEmail}. Please sign up first, then run this script.`);
      process.exit(1);
    }
    user.role = 'admin';
    await user.save();
    console.log(`Success! ${user.email} is now an admin.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Failed to promote user:', err.message);
    process.exit(1);
  }
};

promoteUser();
