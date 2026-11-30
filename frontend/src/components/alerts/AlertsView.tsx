import { useState } from 'react';
import { AlertTriangle, Clock, PackagePlus, Eye } from 'lucide-react';
import { useObatSummary } from '../../hooks/useObat';
import { formatAngka, formatTanggal } from '../../lib/format';
import { EmptyState, ErrorState, TableSkeleton } from '../ui/States';
import { ExpiryBadge, StockStatusBadge } from '../ui/StatusBadge';

import type { TipeMutasi } from '../../types/obat';

interface AlertsViewProps {
  onSelectObat: (id: number, initialMode?: TipeMutasi) => void;
}

export function AlertsView({ onSelectObat }: AlertsViewProps) {
  const { data: summary, isLoading, isError, error, refetch } = useObatSummary();
  const [tab, setTab] = useState<'stok' | 'kedaluwarsa'>('stok');

  if (isLoading) return <TableSkeleton rows={6} />;

  if (isError || !summary) {
    return (
      <ErrorState
        title="Gagal memuat daftar peringatan"
        message={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
      />
    );
  }

  const stokItems = summary.daftar_stok_kritis;
  const expiryItems = summary.daftar_kedaluwarsa;

  return (
    <div className="space-y-5">
      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTab('stok')}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
            tab === 'stok'
              ? 'border-teal-600 bg-teal-700 text-white dark:bg-teal-600'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <AlertTriangle className="h-4 w-4" />
          Stok di Bawah Minimum
          <span
            className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
              tab === 'stok'
                ? 'bg-white/20 text-white'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
            }`}
          >
            {stokItems.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTab('kedaluwarsa')}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
            tab === 'kedaluwarsa'
              ? 'border-teal-600 bg-teal-700 text-white dark:bg-teal-600'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <Clock className="h-4 w-4" />
          Kedaluwarsa &amp; Mendekati ED (&le; 90 Hari)
          <span
            className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
              tab === 'kedaluwarsa'
                ? 'bg-white/20 text-white'
                : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
            }`}
          >
            {expiryItems.length}
          </span>
        </button>
      </div>

      {/* Tab Content */}
      {tab === 'stok' ? (
        stokItems.length === 0 ? (
          <EmptyState
            title="Semua stok berada pada level aman"
            description="Tidak ada obat dengan jumlah stok di bawah ambang batas minimum saat ini."
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                    <th className="px-5 py-3.5">Obat</th>
                    <th className="px-4 py-3.5">Sediaan &amp; Rute</th>
                    <th className="px-4 py-3.5">Supplier</th>
                    <th className="px-4 py-3.5">Stok / Minimum</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {stokItems.map((obat) => (
                    <tr
                      key={obat.id}
                      className="transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {obat.nama_obat}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {obat.nama_generik} · {obat.kekuatan}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                        {obat.bentuk_sediaan} ({obat.rute})
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                        {obat.supplier || '—'}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900 tabular-nums dark:text-white">
                        {formatAngka(obat.stok)}{' '}
                        <span className="font-normal text-slate-400">
                          / {formatAngka(obat.stok_minimum)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <StockStatusBadge stok={obat.stok} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectObat(obat.id, 'MASUK')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600"
                        >
                          <PackagePlus className="h-3.5 w-3.5" />
                          Restock
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : expiryItems.length === 0 ? (
        <EmptyState
          title="Tidak ada batch mendekati kedaluwarsa"
          description="Seluruh batch obat memiliki masa simpan lebih dari 90 hari ke depan."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                  <th className="px-5 py-3.5">Obat</th>
                  <th className="px-4 py-3.5">No. Batch</th>
                  <th className="px-4 py-3.5">Lokasi Rak</th>
                  <th className="px-4 py-3.5">Tanggal ED</th>
                  <th className="px-4 py-3.5">Sisa Stok</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {expiryItems.map((obat) => (
                  <tr
                    key={`${obat.id}-${obat.batch_id ?? obat.no_batch ?? 'b'}`}
                    className="transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {obat.nama_obat}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {obat.nama_generik} · {obat.bentuk_sediaan}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {obat.no_batch || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      {obat.lokasi_rak || '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col items-start gap-1">
                        <span className="text-xs font-medium text-slate-800 tabular-nums dark:text-slate-200">
                          {formatTanggal(obat.tanggal_kedaluwarsa)}
                        </span>
                        <ExpiryBadge dateStr={obat.tanggal_kedaluwarsa} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900 tabular-nums dark:text-white">
                      {formatAngka(obat.stok)} unit
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectObat(obat.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Periksa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
