import { useEffect, useState } from 'react';
import {
  Search,
  RotateCcw,
  Download,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  X,
} from 'lucide-react';
import { useObatList, useObatOptions } from '../../hooks/useObat';
import { exportObatToCsv, formatAngka } from '../../lib/format';
import type { Obat, ObatListParams } from '../../types/obat';
import { EmptyState, ErrorState, TableSkeleton } from '../ui/States';
import { ExpiryBadge, StockStatusBadge } from '../ui/StatusBadge';

interface CatalogViewProps {
  filters: ObatListParams;
  onChangeFilters: (next: ObatListParams) => void;
  onSelectObat: (id: number) => void;
  onEditObat: (obat: Obat) => void;
  onDeleteObat: (obat: Obat) => void;
  onExportSuccess: (count: number) => void;
}

export function CatalogView({
  filters,
  onChangeFilters,
  onSelectObat,
  onEditObat,
  onDeleteObat,
  onExportSuccess,
}: CatalogViewProps) {
  const [searchInput, setSearchInput] = useState(filters.search || '');
  const { data: options } = useObatOptions();
  const { data, isLoading, isFetching, isError, error, refetch } = useObatList(filters);

  useEffect(() => {
    setSearchInput(filters.search || '');
  }, [filters.search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchInput !== (filters.search || '')) {
        onChangeFilters({ ...filters, search: searchInput, page: 1 });
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, filters, onChangeFilters]);

  const updateFilter = (patch: Partial<ObatListParams>) => {
    onChangeFilters({ ...filters, ...patch, page: 1 });
  };

  const resetAllFilters = () => {
    setSearchInput('');
    onChangeFilters({
      page: 1,
      limit: filters.limit || 10,
      sort_by: 'updated_at',
      sort_dir: 'DESC',
    });
  };

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.bentuk_sediaan ||
      filters.rute ||
      filters.kategori_terapi ||
      filters.status_stok
  );

  const toggleSort = (field: string) => {
    const isSame = filters.sort_by === field;
    const nextDir = isSame && filters.sort_dir === 'ASC' ? 'DESC' : 'ASC';
    onChangeFilters({ ...filters, sort_by: field, sort_dir: nextDir, page: 1 });
  };

  const items = data?.data ?? [];
  const pagination = data?.pagination;

  const handleExport = () => {
    if (items.length === 0) return;
    exportObatToCsv(items);
    onExportSuccess(items.length);
  };

  const startItem = pagination ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const endItem = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.total)
    : 0;

  return (
    <div className="space-y-5">
      {/* Search & Multi-Filter Controls */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search Input */}
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama obat, generik, atau batch..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-teal-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-500 dark:focus:bg-slate-800"
              aria-label="Cari obat"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                aria-label="Hapus kata kunci pencarian"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Bentuk Sediaan Filter */}
          <div className="md:col-span-2">
            <select
              value={filters.bentuk_sediaan || ''}
              onChange={(e) => updateFilter({ bentuk_sediaan: e.target.value || undefined })}
              aria-label="Filter bentuk sediaan"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="">Semua Sediaan</option>
              {(options?.bentuk_sediaan ?? []).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Rute Filter */}
          <div className="md:col-span-2">
            <select
              value={filters.rute || ''}
              onChange={(e) => updateFilter({ rute: e.target.value || undefined })}
              aria-label="Filter rute penggunaan"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="">Semua Rute</option>
              {(options?.rute ?? []).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Status Stok Filter */}
          <div className="md:col-span-2">
            <select
              value={filters.status_stok || ''}
              onChange={(e) => updateFilter({ status_stok: e.target.value || undefined })}
              aria-label="Filter status stok"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="">Semua Status Stok</option>
              <option value="aman">Stok Aman (&ge; 10)</option>
              <option value="kritis">Stok Kritis (&lt; 10)</option>
              <option value="menipis">Menipis (1–9)</option>
              <option value="habis">Stok Habis (0)</option>
            </select>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 md:col-span-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                title="Reset semua filter"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={handleExport}
              disabled={items.length === 0}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              title="Ekspor halaman katalog ke CSV"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
          </div>
        </div>

        {/* Active filter chips */}
        {hasActiveFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Filter aktif:</span>
            {filters.bentuk_sediaan && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 font-medium text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
                Sediaan: {filters.bentuk_sediaan}
                <button
                  type="button"
                  onClick={() => updateFilter({ bentuk_sediaan: undefined })}
                  aria-label="Hapus filter sediaan"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.rute && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 font-medium text-sky-800 dark:bg-sky-950/70 dark:text-sky-300">
                Rute: {filters.rute}
                <button
                  type="button"
                  onClick={() => updateFilter({ rute: undefined })}
                  aria-label="Hapus filter rute"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.status_stok && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                Status: {filters.status_stok}
                <button
                  type="button"
                  onClick={() => updateFilter({ status_stok: undefined })}
                  aria-label="Hapus filter status stok"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.search && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                Kata kunci: &ldquo;{filters.search}&rdquo;
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    updateFilter({ search: undefined });
                  }}
                  aria-label="Hapus filter pencarian"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Table / States */}
      {isLoading ? (
        <TableSkeleton rows={8} />
      ) : isError ? (
        <ErrorState
          title="Gagal memuat daftar obat"
          message={error instanceof Error ? error.message : undefined}
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Data obat tidak ditemukan"
          description={
            hasActiveFilters
              ? 'Tidak ada obat yang cocok dengan kriteria pencarian atau filter saat ini.'
              : 'Belum ada data obat yang terdaftar di katalog.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-600"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Filter
              </button>
            ) : undefined
          }
        />
      ) : (
        <div
          className={`overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-opacity dark:border-slate-800 dark:bg-slate-900 ${
            isFetching ? 'opacity-75' : 'opacity-100'
          }`}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                  <th className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('nama_obat')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      Nama Obat
                      <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5">Nama Generik</th>
                  <th className="px-4 py-3.5">Bentuk Sediaan</th>
                  <th className="px-4 py-3.5">Rute</th>
                  <th className="px-4 py-3.5">Kekuatan</th>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('stok')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      Stok
                      <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5">ED Terdekat (FEFO)</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {items.map((obat) => (
                  <tr
                    key={obat.id}
                    className="group transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onSelectObat(obat.id)}
                        className="text-left"
                      >
                        <p className="font-semibold text-slate-900 group-hover:text-teal-700 dark:text-slate-100 dark:group-hover:text-teal-400">
                          {obat.nama_obat}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {obat.kategori_terapi}
                        </p>
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      {obat.nama_generik}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {obat.bentuk_sediaan}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      {obat.rute}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {obat.kekuatan}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900 tabular-nums dark:text-white">
                          {formatAngka(obat.stok)}
                        </span>
                        <StockStatusBadge stok={obat.stok} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {obat.stok <= 0 ? (
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          — (Stok habis)
                        </span>
                      ) : (
                        <ExpiryBadge dateStr={obat.tanggal_kedaluwarsa} />
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectObat(obat.id)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-950/60"
                          title="Lihat detail obat"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditObat(obat)}
                          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                          title="Edit obat"
                          aria-label={`Edit ${obat.nama_obat}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteObat(obat)}
                          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                          title="Hapus obat"
                          aria-label={`Hapus ${obat.nama_obat}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Bar */}
          {pagination && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3.5 text-xs sm:flex-row dark:border-slate-800">
              <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                <span className="tabular-nums">
                  Menampilkan <strong className="text-slate-900 dark:text-white">{startItem}–{endItem}</strong> dari{' '}
                  <strong className="text-slate-900 dark:text-white">{formatAngka(pagination.total)}</strong> obat
                </span>
                <select
                  value={filters.limit || 10}
                  onChange={(e) =>
                    onChangeFilters({
                      ...filters,
                      limit: Number(e.target.value),
                      page: 1,
                    })
                  }
                  aria-label="Jumlah baris per halaman"
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {[8, 10, 15, 25, 50].map((n) => (
                    <option key={n} value={n}>
                      {n} / hal
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!pagination.hasPrev}
                  onClick={() =>
                    onChangeFilters({ ...filters, page: pagination.page - 1 })
                  }
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </button>
                <span className="px-2.5 font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                  Hal {pagination.page} / {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={!pagination.hasNext}
                  onClick={() =>
                    onChangeFilters({ ...filters, page: pagination.page + 1 })
                  }
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
