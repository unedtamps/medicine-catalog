import { AlertTriangle, X } from 'lucide-react';
import type { Obat } from '../../types/obat';

interface DeleteConfirmModalProps {
  obat: Obat | null;
  isPending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  obat,
  isPending,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!obat) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
        onClick={onCancel}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3
          id="delete-modal-title"
          className="mt-4 text-base font-bold text-slate-900 dark:text-white"
        >
          Hapus Obat dari Katalog?
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Anda akan menghapus <strong className="text-slate-900 dark:text-white">{obat.nama_obat}</strong> ({obat.nama_generik}) beserta seluruh riwayat mutasi stoknya. Tindakan ini tidak dapat dibatalkan.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {isPending ? 'Menghapus...' : 'Ya, Hapus Obat'}
          </button>
        </div>
      </div>
    </div>
  );
}
