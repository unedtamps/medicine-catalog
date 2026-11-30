import dotenv from 'dotenv';
import app from './app';
import { waitForDatabase } from './config/database';
import { sequelize } from './models';
import { seedDatabaseIfEmpty } from './database/seed';

dotenv.config();

const PORT = Number(process.env.PORT || 4000);

async function startServer(): Promise<void> {
  try {
    await waitForDatabase();
    await sequelize.sync({ alter: true });
    console.log('[DB] Skema tabel obat, batch_obat & riwayat_stok berhasil disinkronkan.');

    if (process.env.AUTO_SEED !== 'false') {
      await seedDatabaseIfEmpty();
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`[API] Server berjalan di http://localhost:${PORT}`);
      console.log(`[API] Swagger UI tersedia di http://localhost:${PORT}/api-docs`);
    });
  } catch (err) {
    console.error('[FATAL] Gagal memulai server:', err);
    process.exit(1);
  }
}

void startServer();
