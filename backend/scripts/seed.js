import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import { runSeed } from '../services/seedService.js';

dotenv.config();

const executeSeed = async () => {
  try {
    await connectDB();
    const shouldReset = process.argv.includes('--reset');
    const resetAccounts = process.argv.includes('--fresh');
    await runSeed({ reset: shouldReset, resetAccounts });
    await mongoose.connection.close();
    console.log('Database connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Seed script failed:', error);
    process.exit(1);
  }
};

executeSeed();
