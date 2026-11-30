import dotenv from 'dotenv';
import { waitForDatabase } from '../config/database';
import { sequelize } from '../models';
import { seedDatabaseIfEmpty } from './seed';

dotenv.config();

async function run(): Promise<void> {
  try {
    await waitForDatabase();
    await sequelize.sync();
    await seedDatabaseIfEmpty();
    await sequelize.close();
    process.exit(0);
  } catch (err) {
    console.error('[SEED ERROR]', err);
    process.exit(1);
  }
}

void run();
