import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'drug_catalog_db',
  process.env.DB_USER || 'farmasi_user',
  process.env.DB_PASSWORD || 'farmasi_secret_password',
  {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    dialect: 'postgres',
    logging:
      process.env.NODE_ENV === 'development' && process.env.SQL_LOG === 'true'
        ? console.log
        : false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

export async function waitForDatabase(
  maxRetries = 15,
  delayMs = 2000
): Promise<void> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await sequelize.authenticate();
      console.log('[DB] Koneksi PostgreSQL berhasil.');
      return;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.warn(
        `[DB] Percobaan koneksi ${attempt}/${maxRetries} gagal: ${message}`
      );
      if (attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

export default sequelize;
