import type { Obat } from '../types/obat';

export function getLocalTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLocalTomorrowISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatAngka(num: number): string {
  return new Intl.NumberFormat('id-ID').format(num || 0);
}

export function formatTanggal(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatWaktu(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatHariSingkat(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export type StockLevel = 'habis' | 'menipis' | 'aman';

export function getStockLevel(stok: number): StockLevel {
  if (stok <= 0) return 'habis';
  if (stok < 10) return 'menipis';
  return 'aman';
}

export interface ExpiryStatusInfo {
  status: 'expired' | 'soon' | 'safe' | 'none';
  daysLeft: number | null;
  label: string;
}

export function getExpiryStatus(dateStr: string | null | undefined): ExpiryStatusInfo {
  if (!dateStr) {
    return { status: 'none', daysLeft: null, label: 'Belum diatur' };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(`${dateStr.slice(0, 10)}T00:00:00`);
  const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      status: 'expired',
      daysLeft: diffDays,
      label: `Kedaluwarsa ${Math.abs(diffDays)} hari lalu`,
    };
  }
  if (diffDays <= 90) {
    return {
      status: 'soon',
      daysLeft: diffDays,
      label: `${diffDays} hari lagi`,
    };
  }
  return {
    status: 'safe',
    daysLeft: diffDays,
    label: formatTanggal(dateStr),
  };
}

export function exportObatToCsv(items: Obat[], filename = 'katalog-obat-rsud-syamrabu.csv'): void {
  const headers = [
    'ID',
    'Nama Obat',
    'Nama Generik',
    'Bentuk Sediaan',
    'Rute',
    'Kekuatan',
    'Kemasan',
    'Stok',
    'Stok Minimum',
    'Kategori Terapi',
    'Harga (IDR)',
    'Supplier',
    'No Batch',
    'Tanggal Kedaluwarsa',
    'Lokasi Rak',
  ];

  const escapeCell = (val: unknown): string => {
    const str = val === null || val === undefined ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = items.map((o) =>
    [
      o.id,
      o.nama_obat,
      o.nama_generik,
      o.bentuk_sediaan,
      o.rute,
      o.kekuatan,
      o.kemasan,
      o.stok,
      o.stok_minimum,
      o.kategori_terapi,
      o.harga,
      o.supplier ?? '',
      o.no_batch ?? '',
      o.tanggal_kedaluwarsa ?? '',
      o.lokasi_rak ?? '',
    ]
      .map(escapeCell)
      .join(',')
  );

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
