import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import { runSeed } from '../services/seedService.js';

dotenv.config();

const executeSeed = async () => {
  try {
    await connectDB();
    const shouldReset = process.argv.includes('--reset');
    await runSeed({ reset: shouldReset });
    await mongoose.connection.close();
    console.log('Database connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Seed script failed:', error);
    process.exit(1);
  }
};

executeSeed();
