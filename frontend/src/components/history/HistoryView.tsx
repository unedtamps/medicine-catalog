import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useRiwayatStok } from '../../hooks/useObat';
import { formatAngka, formatWaktu } from '../../lib/format';
import { EmptyState, ErrorState, TableSkeleton } from '../ui/States';

interface HistoryViewProps {
  onSelectObat: (id: number) => void;
}

export function HistoryView({ onSelectObat }: HistoryViewProps) {
  const [page, setPage] = useState(1);
  const [tipe, setTipe] = useState<string>('');
  const { data, isLoading, isError, error, refetch } = useRiwayatStok({
    page,
    limit: 12,
    tipe: tipe || undefined,
  });

  const items = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-5">
      {/* Filter pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { value: '', label: 'Semua Mutasi' },
          { value: 'MASUK', label: 'Restock (Masuk)' },
          { value: 'KELUAR', label: 'Distribusi (Keluar)' },
        ].map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => {
              setTipe(opt.value);
              setPage(1);
            }}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              tipe === opt.value
                ? 'border-teal-600 bg-teal-700 text-white dark:bg-teal-600'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <TableSkeleton rows={7} />
      ) : isError ? (
        <ErrorState
          title="Gagal memuat riwayat mutasi stok"
          message={error instanceof Error ? error.message : undefined}
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Belum ada riwayat mutasi stok"
          description="Mutasi stok masuk dan keluar akan otomatis tercatat di halaman ini."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                  <th className="px-5 py-3.5">Waktu</th>
                  <th className="px-4 py-3.5">Obat</th>
                  <th className="px-4 py-3.5">Tipe</th>
                  <th className="px-4 py-3.5">Perubahan Stok</th>
                  <th className="px-4 py-3.5">Petugas</th>
                  <th className="px-5 py-3.5">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {formatWaktu(item.created_at)}
                    </td>
                    <td className="px-4 py-3.5">
                      {item.obat ? (
                        <button
                          type="button"
                          onClick={() => onSelectObat(item.obat_id)}
                          className="text-left hover:text-teal-700 dark:hover:text-teal-400"
                        >
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {item.obat.nama_obat}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {item.obat.nama_generik} · {item.obat.bentuk_sediaan}
                          </p>
                        </button>
                      ) : (
                        <span className="text-slate-400">Obat #{item.obat_id}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                          item.tipe === 'MASUK'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                            : 'bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300'
                        }`}
                      >
                        {item.tipe === 'MASUK' ? (
                          <ArrowDownLeft className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        )}
                        {item.tipe === 'MASUK' ? `+${item.jumlah}` : `-${item.jumlah}`}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                      {formatAngka(item.stok_sebelum)} &rarr; {formatAngka(item.stok_sesudah)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                      {item.petugas}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                      {item.catatan || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200/80 px-5 py-3 text-xs dark:border-slate-800">
              <span className="text-slate-500 tabular-nums dark:text-slate-400">
                Total {formatAngka(pagination.total)} catatan mutasi
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!pagination.hasPrev}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </button>
                <span className="px-2 font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                  {pagination.page} / {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={!pagination.hasNext}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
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
