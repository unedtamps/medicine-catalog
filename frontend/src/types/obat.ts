export type TipeMutasi = 'MASUK' | 'KELUAR';

export interface BatchObat {
  id: number;
  obat_id: number;
  no_batch: string;
  tanggal_kedaluwarsa: string | null;
  stok: number;
  created_at?: string;
  updated_at?: string;
}

export interface RiwayatStok {
  id: number;
  obat_id: number;
  tipe: TipeMutasi;
  jumlah: number;
  stok_sebelum: number;
  stok_sesudah: number;
  no_batch?: string | null;
  tanggal_kedaluwarsa?: string | null;
  catatan: string | null;
  petugas: string;
  created_at: string;
  obat?: {
    id: number;
    nama_obat: string;
    nama_generik: string;
    bentuk_sediaan: string;
    kekuatan: string;
    kemasan: string;
  };
}

export interface Obat {
  id: number;
  batch_id?: number;
  nama_obat: string;
  nama_generik: string;
  bentuk_sediaan: string;
  rute: string;
  kekuatan: string;
  kemasan: string;
  stok: number;
  stok_minimum: number;
  kategori_terapi: string;
  harga: number;
  supplier: string | null;
  no_batch: string | null;
  tanggal_kedaluwarsa: string | null;
  lokasi_rak: string | null;
  keterangan: string | null;
  created_at: string;
  updated_at: string;
  batches?: BatchObat[];
  riwayat_stok?: RiwayatStok[];
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  status: 'success';
  data: T[];
  total: number;
  pagination: PaginationMeta;
}

export interface BentukSediaanStat {
  bentuk_sediaan: string;
  jumlah_obat: number;
  total_stok: number;
}

export interface RuteStat {
  rute: string;
  jumlah_obat: number;
  total_stok: number;
}

export interface KategoriStat {
  kategori_terapi: string;
  jumlah_obat: number;
  total_stok: number;
  nilai_inventaris: number;
}

export interface MutasiTrendItem {
  tanggal: string;
  masuk: number;
  keluar: number;
}

export interface ObatSummary {
  total_obat: number;
  total_unit_stok: number;
  nilai_inventaris: number;
  jumlah_bentuk_sediaan: number;
  jumlah_rute: number;
  stok_menipis: number;
  stok_habis: number;
  stok_di_bawah_minimum: number;
  hampir_kedaluwarsa: number;
  sudah_kedaluwarsa: number;
  per_bentuk_sediaan: BentukSediaanStat[];
  per_rute: RuteStat[];
  per_kategori: KategoriStat[];
  top_stok_terbanyak: Obat[];
  top_stok_tersedikit: Obat[];
  daftar_stok_kritis: Obat[];
  daftar_kedaluwarsa: Obat[];
  tren_mutasi_7_hari: MutasiTrendItem[];
}

export interface FilterOptions {
  bentuk_sediaan: string[];
  rute: string[];
  kategori_terapi: string[];
  supplier: string[];
}

export interface ObatListParams {
  search?: string;
  page?: number;
  limit?: number;
  bentuk_sediaan?: string;
  rute?: string;
  kategori_terapi?: string;
  status_stok?: string;
  sort_by?: string;
  sort_dir?: 'ASC' | 'DESC';
}

export interface ObatFormPayload {
  nama_obat: string;
  nama_generik: string;
  bentuk_sediaan: string;
  rute: string;
  kekuatan: string;
  kemasan: string;
  stok: number;
  stok_minimum?: number;
  kategori_terapi?: string;
  harga?: number;
  supplier?: string | null;
  no_batch?: string | null;
  tanggal_kedaluwarsa?: string | null;
  lokasi_rak?: string | null;
  keterangan?: string | null;
}

export interface AdjustStokPayload {
  tipe: TipeMutasi;
  jumlah: number;
  no_batch?: string;
  tanggal_kedaluwarsa?: string;
  catatan?: string;
  petugas?: string;
}

export type ActiveView = 'dashboard' | 'catalog' | 'alerts' | 'history';
