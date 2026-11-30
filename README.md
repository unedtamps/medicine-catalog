# Drug Catalog Dashboard — Instalasi Farmasi RSUD Syamrabu Bangkalan

Aplikasi full-stack **Drug Catalog Dashboard** untuk **UOBK RSUD Syarifah Ambami Rato Ebu Bangkalan**. Dibangun menggunakan **Full-Stack TypeScript** (`Express.js + Sequelize + PostgreSQL` di backend dan `React + Vite + Tailwind CSS + TanStack Query + Recharts` di frontend), siap dijalankan dengan satu perintah `docker compose up`.

---

## Fitur Utama

### Dashboard Analitik & Pengambilan Keputusan Farmasi
- **Kartu Ringkasan KPI (Real-time dari API):** Total jenis obat & total unit stok, variasi bentuk sediaan, variasi rute penggunaan, jumlah obat dengan stok menipis (`< 10`) & stok habis, estimasi nilai persediaan (IDR), serta radar kedaluwarsa (`<= 90 hari`).
- **Grafik Interaktif (Cross-Filtering):**
  - *Distribusi Bentuk Sediaan* (Bar Chart — klik batang grafik untuk langsung menyaring Katalog Obat).
  - *Distribusi Rute Penggunaan* (Donut Chart — klik segmen untuk menyaring Katalog Obat).
  - *Top 5 Perbandingan Stok* (toggle *Tersedikit* vs *Terbanyak* — klik obat untuk membuka panel detail).
  - *Tren Mutasi Stok 7 Hari Terakhir* (perbandingan stok masuk dan keluar).
- **Widget Keputusan Cepat:** Daftar *Prioritas Restock Gudang* dan *Radar Kedaluwarsa Terdekat* dengan akses satu klik ke panel mutasi stok.

### Manajemen Katalog & Inventaris
- **Pencarian & Filter via API:** Pencarian berdasarkan nama obat, nama generik, kategori terapi, atau nomor batch (`search`), serta filter `bentuk_sediaan`, `rute`, dan `status_stok` + sorting kolom.
- **Pagination via API:** Navigasi halaman dengan pengaturan jumlah baris per halaman (`page`, `limit`, `total`).
- **Detail Obat & Mutasi Stok Cepat (Slide-Over Drawer):** Menampilkan seluruh informasi sediaan, nomor batch, lokasi rak, nilai stok, form mutasi `Stok Masuk / Keluar` secara atomik (transaksional), serta riwayat mutasi obat tersebut.
- **CRUD Lengkap (Tambah, Edit, Hapus):** Validasi input oleh backend menggunakan **Zod** dengan pemetaan pesan error langsung ke tiap field form.
- **Halaman Peringatan & Kedaluwarsa** serta **Riwayat Mutasi Stok** sebagai audit trail keluar masuk gudang.
- **Ekspor CSV**, **Light/Dark Mode**, **Responsive Desktop & Mobile**, dan **State UI Lengkap** (skeleton loading, error state dengan tombol *Coba Lagi*, dan empty state).

---

## Struktur Proyek

```text
.
├── docker-compose.yml          # Orkestrasi PostgreSQL, Backend API, dan Frontend Nginx
├── .env.example                # Template variabel lingkungan
├── backend/                    # Express.js + TypeScript + Sequelize + Zod + Swagger UI
│   ├── Dockerfile              # Multi-stage TypeScript build
│   ├── tsconfig.json
│   └── src/
│       ├── config/             # Konfigurasi PostgreSQL & spesifikasi OpenAPI/Swagger
│       ├── controllers/        # Logika endpoint obat, summary, mutasi stok, riwayat
│       ├── database/           # Seeder idempoten (24 obat RSUD + riwayat mutasi)
│       ├── middleware/         # Penanganan error terpusat (400, 404, 500)
│       ├── models/             # Model Sequelize (Obat & RiwayatStok)
│       ├── routes/             # Routing /api/obat
│       └── validators/         # Skema validasi Zod
└── frontend/                   # React + TypeScript + Vite + Tailwind CSS
    ├── Dockerfile              # Multi-stage Vite build -> Nginx reverse proxy
    ├── nginx.conf              # SPA routing + proxy /api & /api-docs ke backend
    └── src/
        ├── components/         # Layout, Dashboard, Catalog, Detail Drawer, Forms, Alerts, History
        ├── hooks/              # TanStack Query hooks & Theme hook
        ├── lib/                # Typed API client, formatter IDR/tanggal, CSV export
        └── types/              # Definisi tipe TypeScript
```

---

## Cara Menjalankan Aplikasi

### 1. Menjalankan Seluruh Stack (PostgreSQL + Backend + Frontend) dengan Docker Compose

Salin file contoh environment (opsional — `docker-compose.yml` juga memiliki nilai default yang aman untuk lokal):

```bash
cp .env.example .env
```

Jalankan semua layanan:

```bash
docker compose up --build
```

Setelah container siap:
- **Frontend Dashboard:** [http://localhost:3000](http://localhost:3000)
- **Backend REST API:** [http://localhost:4000/api/obat](http://localhost:4000/api/obat)
- **Swagger API Documentation:** [http://localhost:4000/api-docs](http://localhost:4000/api-docs) (atau [http://localhost:3000/api-docs](http://localhost:3000/api-docs))

> **Migrasi & Seed Otomatis:** Saat container `backend` dijalankan, tabel `obat` dan `riwayat_stok` disinkronkan secara otomatis dan 24 data obat awal + riwayat mutasi stok akan diisi secara idempoten (hanya jika tabel masih kosong). Untuk menjalankan seed secara manual: `docker compose exec backend npm run seed`.

---

### 2. Menjalankan Frontend Secara Lokal (Mode Pengembangan)

Jika ingin menjalankan backend + database lewat Docker dan menjalankan frontend dengan hot-reload Vite:

```bash
# Jalankan database & backend
docker compose up -d db backend

# Jalankan frontend di mode dev
cd frontend
npm install
npm run dev
```

Frontend akan berjalan di [http://localhost:3000](http://localhost:3000) dan otomatis mem-proxy `/api` serta `/api-docs` ke `http://localhost:4000`.

---

## Daftar Endpoint API

Dokumentasi interaktif lengkap tersedia di **`GET /api-docs`**.

| Method | Endpoint | Fungsi |
|---|---|---|
| `GET` | `/api/health` | Healthcheck layanan API |
| `GET` | `/api/obat?search=&page=&limit=&bentuk_sediaan=&rute=&status_stok=` | Daftar obat dengan pencarian, filter, sorting, dan pagination |
| `GET` | `/api/obat/summary` | Ringkasan dashboard (KPI, distribusi sediaan/rute/kategori, top 5, alert, tren 7 hari) |
| `GET` | `/api/obat/options` | Nilai unik untuk dropdown filter (`bentuk_sediaan`, `rute`, `kategori_terapi`, `supplier`) |
| `GET` | `/api/obat/:id` | Detail satu obat beserta 20 riwayat mutasi stok terakhir |
| `POST` | `/api/obat` | Menambah data obat baru (dengan validasi input) |
| `PUT` | `/api/obat/:id` | Memperbarui data obat |
| `DELETE` | `/api/obat/:id` | Menghapus data obat beserta riwayat mutasinya |
| `POST` | `/api/obat/:id/stok` | Mencatat mutasi stok `MASUK` atau `KELUAR` secara transaksional |
| `GET` | `/api/obat/riwayat?page=&limit=&tipe=&obat_id=` | Daftar riwayat mutasi stok gudang |

### Contoh Request & Response

#### `GET /api/obat?search=paracetamol&page=1&limit=5`
```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "nama_obat": "Panadol",
      "nama_generik": "Paracetamol",
      "bentuk_sediaan": "Tablet",
      "rute": "Oral",
      "kekuatan": "500 mg",
      "kemasan": "Strip isi 10 tablet",
      "stok": 145,
      "stok_minimum": 30,
      "kategori_terapi": "Analgesik & Antipiretik",
      "harga": 13500,
      "supplier": "PT Kimia Farma Trading",
      "no_batch": "BCH-2601-A01",
      "tanggal_kedaluwarsa": "2028-01-24",
      "lokasi_rak": "Rak A-01"
    }
  ],
  "total": 2,
  "pagination": {
    "total": 2,
    "page": 1,
    "limit": 5,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

#### `POST /api/obat` — Request
```json
{
  "nama_obat": "Paratusin",
  "nama_generik": "Paracetamol + Noscapine",
  "bentuk_sediaan": "Tablet",
  "rute": "Oral",
  "kekuatan": "500 mg",
  "kemasan": "Strip isi 10 tablet",
  "stok": 50,
  "stok_minimum": 15,
  "kategori_terapi": "Pernapasan",
  "harga": 19000,
  "supplier": "PT Darya-Varia Laboratoria",
  "no_batch": "BCH-2607-Z01",
  "tanggal_kedaluwarsa": "2028-06-30",
  "lokasi_rak": "Rak B-02"
}
```

#### `POST /api/obat` — Response `400 Bad Request` (Contoh Validasi Gagal)
```json
{
  "status": "error",
  "message": "Validasi gagal. Periksa kembali data obat yang dimasukkan.",
  "errors": {
    "nama_obat": "Nama obat minimal 2 karakter",
    "stok": "Stok tidak boleh negatif"
  }
}
```

#### `POST /api/obat/1/stok` — Request Mutasi Stok
```json
{
  "tipe": "KELUAR",
  "jumlah": 10,
  "catatan": "Distribusi ke Depo Rawat Jalan",
  "petugas": "apt. Siti Rahmawati"
}
```

---

## Library & Package Utama

### Backend
- **Express.js (`express`)**: Framework HTTP REST API.
- **TypeScript (`typescript`, `tsx`)**: Keamanan tipe end-to-end dari model hingga controller.
- **Sequelize (`sequelize`, `pg`)**: ORM PostgreSQL dengan dukungan relasi dan transaksi atomik.
- **Zod (`zod`)**: Validasi skema request body dengan pesan error per field yang terstruktur.
- **Swagger UI (`swagger-ui-express`)**: Dokumentasi OpenAPI 3.0 interaktif di `/api-docs`.
- **Helmet, CORS, Morgan**: Keamanan header HTTP, akses lintas origin, dan logging request.

### Frontend
- **React 19 + TypeScript + Vite**: UI library modern dengan proses build yang sangat cepat.
- **Tailwind CSS v4**: Utility-first styling dengan dukungan tema terang dan gelap (*Dark Mode*).
- **TanStack Query (`@tanstack/react-query`)**: Manajemen server-state, caching otomatis, invalidasi cache pasca mutasi, dan *keepPreviousData* saat pagination.
- **Recharts**: Visualisasi grafik responsif dan interaktif (Bar Chart, Donut Chart, Horizontal Comparison Chart).
- **Lucide React**: Ikon vektor konsisten untuk antarmuka klinis.

---

## Keputusan Teknis

1. **Full-Stack TypeScript (Backend & Frontend):** Meminimalkan bug kontrak data antara REST API dan antarmuka React, serta memudahkan pemeliharaan kode.
2. **Skema 3 Tabel (`obat` + `batch_obat` + `riwayat_stok`) dengan FEFO:** Selain kolom inti obat, sistem memisahkan stok per nomor batch dan tanggal kedaluwarsa (`batch_obat`). Saat **Stok Masuk (Restock)**, petugas dapat mencatat nomor batch & tanggal ED baru secara terpisah; saat **Stok Keluar**, sistem otomatis memotong stok dari batch dengan tanggal kedaluwarsa paling dekat (**FEFO — *First Expired, First Out***). Obat dengan stok `0` tidak memicu alarm kedaluwarsa palsu.
3. **Transaksi & Row-Level Locking pada Mutasi Stok:** Endpoint `POST /api/obat/:id/stok` menggunakan transaksi Sequelize dengan `LOCK.UPDATE` agar stok tidak mungkin menjadi negatif akibat permintaan bersamaan (*race condition*).
4. **TanStack Query untuk State Server:** Memisahkan server state dari UI state lokal sehingga setiap operasi tambah/edit/hapus/mutasi stok secara otomatis menyegarkan angka KPI dashboard, grafik, tabel katalog, dan daftar peringatan tanpa reload halaman.
5. **Multi-Stage Docker Build + Nginx Reverse Proxy:** Baik backend (kompilasi `tsc` -> `node dist/server.js`) maupun frontend (kompilasi `vite build` -> `nginx`) dibangun secara multi-stage untuk ukuran image minimal, dan Nginx mem-proxy `/api` ke container backend sehingga tidak ada masalah CORS saat dijalankan via `docker compose up`.
