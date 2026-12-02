# Database Schema — Drug Catalog Dashboard (RSUD Syamrabu Bangkalan)

Skema database PostgreSQL menggunakan **3 tabel utama** yang dikelola melalui Sequelize ORM:

- **`obat`**: Data master obat beserta ringkasan stok total & batch kedaluwarsa terdekat.
- **`batch_obat`**: Daftar stok aktif per nomor batch dan tanggal kedaluwarsa (*multi-batch tracking*).
- **`riwayat_stok`**: Catatan audit permanen seluruh mutasi stok (`MASUK` / `KELUAR`).

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    OBAT ||--o{ BATCH_OBAT : "memiliki banyak (ON DELETE CASCADE)"
    OBAT ||--o{ RIWAYAT_STOK : "memiliki banyak (ON DELETE CASCADE)"

    OBAT {
        int id PK "AUTO INCREMENT"
        varchar(150) nama_obat "NOT NULL, INDEX"
        varchar(150) nama_generik "NOT NULL, INDEX"
        varchar(80) bentuk_sediaan "NOT NULL, INDEX"
        varchar(80) rute "NOT NULL, INDEX"
        varchar(80) kekuatan "NOT NULL"
        varchar(150) kemasan "NOT NULL"
        int stok "NOT NULL, DEFAULT 0, MIN 0, INDEX"
        int stok_minimum "NOT NULL, DEFAULT 15, MIN 0"
        varchar(100) kategori_terapi "NOT NULL, DEFAULT 'Umum', INDEX"
        int harga "NOT NULL, DEFAULT 0, MIN 0"
        varchar(150) supplier "NULLABLE"
        varchar(60) no_batch "NULLABLE (batch kedaluwarsa terdekat)"
        date tanggal_kedaluwarsa "NULLABLE, INDEX (ED terdekat)"
        varchar(50) lokasi_rak "NULLABLE"
        text keterangan "NULLABLE"
        timestamp created_at "NOT NULL"
        timestamp updated_at "NOT NULL"
    }

    BATCH_OBAT {
        int id PK "AUTO INCREMENT"
        int obat_id FK "NOT NULL, INDEX -> obat.id"
        varchar(60) no_batch "NOT NULL"
        date tanggal_kedaluwarsa "NULLABLE, INDEX"
        int stok "NOT NULL, DEFAULT 0, MIN 0, INDEX"
        timestamp created_at "NOT NULL"
        timestamp updated_at "NOT NULL"
    }

    RIWAYAT_STOK {
        int id PK "AUTO INCREMENT"
        int obat_id FK "NOT NULL, INDEX -> obat.id"
        enum tipe "NOT NULL ('MASUK' | 'KELUAR'), INDEX"
        int jumlah "NOT NULL, MIN 1"
        int stok_sebelum "NOT NULL"
        int stok_sesudah "NOT NULL"
        varchar(120) no_batch "NULLABLE"
        date tanggal_kedaluwarsa "NULLABLE"
        varchar(255) catatan "NULLABLE"
        varchar(100) petugas "NOT NULL, DEFAULT 'Petugas Farmasi'"
        timestamp created_at "NOT NULL, INDEX"
    }
```

## Catatan Relasi & Konsistensi Data

1. **Sinkronisasi Otomatis (`syncObatFromBatches`)**:
   - Setiap kali terjadi **Restock (`MASUK`)**, **Distribusi (`KELUAR`)**, **Koreksi Batch**, atau **Hapus Batch**, nilai `obat.stok` dihitung ulang sebagai total `stok` seluruh baris `batch_obat` yang masih aktif (`stok > 0`).
   - Kolom `obat.no_batch` dan `obat.tanggal_kedaluwarsa` selalu menunjuk ke batch aktif dengan `tanggal_kedaluwarsa` paling dekat, atau `NULL` apabila seluruh stok habis (`stok = 0`).
2. **Keamanan Distribusi**:
   - Transaksi `KELUAR` menggunakan *row-level locking* (`LOCK.UPDATE`) di dalam transaksi PostgreSQL.
   - Jika obat masih memiliki batch aktif yang kedaluwarsa (`tanggal_kedaluwarsa <= hari ini WIB`), distribusi diblokir hingga batch kedaluwarsa tersebut dihapus/dikarantina terlebih dahulu.
3. **Audit Trail Permanen (`riwayat_stok`)**:
   - Tidak memiliki `updated_at` (bersifat *append-only* per transaksi) dan mencatat `stok_sebelum`, `stok_sesudah`, `no_batch`, `tanggal_kedaluwarsa`, `petugas`, serta `catatan`.
