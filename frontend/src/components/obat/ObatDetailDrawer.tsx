import { useEffect, useState } from 'react';
import {
  X,
  Pencil,
  Trash2,
  ArrowDownLeft,
  ArrowUpRight,
  Package,
  MapPin,
  Building2,
  Calendar,
  Hash,
  FileText,
  ChevronDown,
  AlertTriangle,
} from 'lucide-react';
import {
  useAdjustStok,
  useDeleteBatch,
  useObatDetail,
  useUpdateBatch,
} from '../../hooks/useObat';
import { ApiClientError } from '../../lib/api';
import {
  formatAngka,
  formatRupiah,
  formatTanggal,
  formatWaktu,
  getLocalTodayISO,
  getLocalTomorrowISO,
} from '../../lib/format';
import type { BatchObat, Obat, TipeMutasi } from '../../types/obat';
import { ErrorState } from '../ui/States';
import { ExpiryBadge, StockStatusBadge } from '../ui/StatusBadge';

interface ObatDetailDrawerProps {
  obatId: number | null;
  initialStockMode?: TipeMutasi;
  onClose: () => void;
  onEdit: (obat: Obat) => void;
  onDelete: (obat: Obat) => void;
  onStockAdjusted: (message: string) => void;
}

export function ObatDetailDrawer({
  obatId,
  initialStockMode = 'KELUAR',
  onClose,
  onEdit,
  onDelete,
  onStockAdjusted,
}: ObatDetailDrawerProps) {
  const { data: obat, isLoading, isError, error, refetch } = useObatDetail(obatId);
  const adjustMutation = useAdjustStok();
  const updateBatchMutation = useUpdateBatch();
  const deleteBatchMutation = useDeleteBatch();

  const [mode, setMode] = useState<TipeMutasi>(initialStockMode);
  const [jumlah, setJumlah] = useState(initialStockMode === 'KELUAR' ? '1' : '');
  const [petugas, setPetugas] = useState('');
  const [tanggalED, setTanggalED] = useState('');
  const [catatan, setCatatan] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Collapsible sections
  const [showBatches, setShowBatches] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Inline batch edit & confirmation modals state
  const [editingBatchId, setEditingBatchId] = useState<number | null>(null);
  const [deletingBatch, setDeletingBatch] = useState<BatchObat | null>(null);
  const [confirmDistribusi, setConfirmDistribusi] = useState<{
    jumlah: number;
    petugas: string;
    catatan?: string;
  } | null>(null);
  const [editBatchStok, setEditBatchStok] = useState('');
  const [editBatchED, setEditBatchED] = useState('');
  const [editBatchError, setEditBatchError] = useState<string | null>(null);

  useEffect(() => {
    if (obatId === null) return;
    setMode(initialStockMode);
    setJumlah(initialStockMode === 'KELUAR' ? '1' : '');
    setFieldErrors({});
    setEditingBatchId(null);
    setDeletingBatch(null);
    setConfirmDistribusi(null);
  }, [obatId, initialStockMode]);

  useEffect(() => {
    if (obatId === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [obatId]);

  if (obatId === null) return null;

  const switchMode = (nextMode: TipeMutasi) => {
    setMode(nextMode);
    setFieldErrors({});
    setJumlah(nextMode === 'KELUAR' ? '1' : '');
  };

  const todayStr = getLocalTodayISO();
  const tomorrowStr = getLocalTomorrowISO();

  const expiredBatches = (obat?.batches ?? []).filter(
    (b) =>
      b.stok > 0 &&
      Boolean(b.tanggal_kedaluwarsa) &&
      (b.tanggal_kedaluwarsa as string) <= todayStr
  );
  const hasExpiredBatch = expiredBatches.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const qty = Number(jumlah);

    if (!jumlah.trim() || !Number.isInteger(qty) || qty < 1) {
      errs.jumlah = 'Jumlah unit wajib diisi (minimal 1).';
    }
    if (petugas.trim().length < 2) {
      errs.petugas = 'Nama petugas wajib diisi (minimal 2 karakter).';
    }
    if (mode === 'MASUK') {
      if (!tanggalED.trim()) {
        errs.tanggal_kedaluwarsa = 'Tanggal kedaluwarsa wajib diisi.';
      } else if (tanggalED.trim() <= todayStr) {
        errs.tanggal_kedaluwarsa = 'Tanggal kedaluwarsa harus lebih dari hari ini.';
      }
    } else if (mode === 'KELUAR' && hasExpiredBatch) {
      errs._general =
        'Terdapat batch kedaluwarsa. Hapus batch kedaluwarsa terlebih dahulu sebelum melakukan distribusi.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});

    if (mode === 'KELUAR') {
      if (qty > (obat?.stok ?? 0)) {
        setFieldErrors({
          jumlah: `Melebihi stok tersedia (${obat?.stok ?? 0})`,
        });
        return;
      }
      setConfirmDistribusi({
        jumlah: qty,
        petugas: petugas.trim(),
        catatan: catatan.trim() || undefined,
      });
      return;
    }

    try {
      await adjustMutation.mutateAsync({
        id: obatId,
        payload: {
          tipe: 'MASUK',
          jumlah: qty,
          petugas: petugas.trim(),
          tanggal_kedaluwarsa: tanggalED.trim(),
          catatan: catatan.trim() || undefined,
        },
      });
      setCatatan('');
      setTanggalED('');
      setJumlah('');
      onStockAdjusted(
        `Restock (+${qty} unit) berhasil ditambahkan ke stok aktif.`
      );
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFieldErrors(err.errors || { _general: err.message });
      } else {
        setFieldErrors({ _general: 'Gagal mencatat perubahan stok.' });
      }
    }
  };

  const handleConfirmDistribusi = async () => {
    if (!confirmDistribusi) return;
    const { jumlah: qty, petugas: staff, catatan: note } = confirmDistribusi;
    try {
      await adjustMutation.mutateAsync({
        id: obatId,
        payload: {
          tipe: 'KELUAR',
          jumlah: qty,
          petugas: staff,
          catatan: note,
        },
      });
      setConfirmDistribusi(null);
      setCatatan('');
      setJumlah('1');
      onStockAdjusted(
        `Distribusi (-${qty} unit) berhasil dicatat dari batch kedaluwarsa terdekat.`
      );
    } catch (err) {
      setConfirmDistribusi(null);
      if (err instanceof ApiClientError) {
        setFieldErrors(err.errors || { _general: err.message });
      } else {
        setFieldErrors({ _general: 'Gagal mencatat distribusi stok.' });
      }
    }
  };

  const startEditBatch = (batchId: number, currentStok: number, currentED: string | null) => {
    setDeletingBatch(null);
    setEditingBatchId(batchId);
    setEditBatchStok(String(currentStok));
    setEditBatchED(currentED || '');
    setEditBatchError(null);
  };

  const handleSaveBatchEdit = async (e: React.FormEvent, batchId: number, noBatch: string) => {
    e.preventDefault();
    setEditBatchError(null);
    const parsedStok = Number(editBatchStok);
    if (editBatchStok.trim() === '' || !Number.isInteger(parsedStok) || parsedStok < 0) {
      setEditBatchError('Jumlah stok harus berupa angka bulat minimal 0.');
      return;
    }

    try {
      await updateBatchMutation.mutateAsync({
        obatId,
        batchId,
        payload: {
          stok: parsedStok,
          tanggal_kedaluwarsa: editBatchED.trim() || null,
        },
      });
      setEditingBatchId(null);
      onStockAdjusted(`Data batch ${noBatch} berhasil dikoreksi.`);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setEditBatchError(err.message);
      } else {
        setEditBatchError('Gagal memperbarui data batch.');
      }
    }
  };

  const handleConfirmDeleteBatch = async () => {
    if (!deletingBatch) return;
    const { id: batchId, no_batch: noBatch } = deletingBatch;
    try {
      await deleteBatchMutation.mutateAsync({ obatId, batchId });
      if (editingBatchId === batchId) setEditingBatchId(null);
      setDeletingBatch(null);
      onStockAdjusted(`Batch ${noBatch} berhasil dihapus dari rak.`);
    } catch (err) {
      setDeletingBatch(null);
      setFieldErrors({
        _general:
          err instanceof Error ? err.message : 'Gagal menghapus batch.',
      });
    }
  };

  const inputCls = (hasError: boolean) =>
    `mt-1 h-9 w-full rounded-xl border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 ${
      hasError
        ? 'border-rose-400 focus:border-rose-500 dark:border-rose-500'
        : 'border-slate-200 focus:border-teal-500 dark:border-slate-700'
    }`;

  const isOutDisabled =
    mode === 'KELUAR' && ((obat?.stok ?? 0) <= 0 || hasExpiredBatch);

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <aside
        className="relative z-10 flex h-dvh max-h-dvh w-full max-w-xl flex-col overflow-hidden bg-white shadow-2xl dark:bg-slate-900"
        aria-label="Detail obat"
      >
        {/* Drawer Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-slate-900 dark:text-white">
              {obat ? obat.nama_obat : 'Detail Obat'}
            </h2>
            {obat && (
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {obat.nama_generik} · {obat.bentuk_sediaan} {obat.kekuatan}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {obat && (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(obat)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                  title="Edit data obat"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(obat)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                  title="Hapus obat"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              aria-label="Tutup panel detail"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-5 pb-10">
          {isLoading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-800" />
              <div className="h-40 rounded-2xl bg-slate-100 dark:bg-slate-800" />
              <div className="h-48 rounded-2xl bg-slate-100 dark:bg-slate-800" />
            </div>
          ) : isError || !obat ? (
            <ErrorState
              title="Gagal memuat detail obat"
              message={error instanceof Error ? error.message : undefined}
              onRetry={() => void refetch()}
            />
          ) : (
            <div className="space-y-5">
              {/* Stock & Valuation Summary */}
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Stok Tersedia
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                      {formatAngka(obat.stok)}
                    </span>
                    <StockStatusBadge stok={obat.stok} />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                    Batas minimum: {obat.stok_minimum} unit
                  </p>
                </div>
                <div className="border-l border-slate-200/80 pl-4 dark:border-slate-700/80">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Harga &amp; Nilai Stok
                  </p>
                  <p className="mt-1.5 text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                    {formatRupiah(obat.harga)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                    Total: {formatRupiah(obat.harga * obat.stok)}
                  </p>
                </div>
              </div>

              {/* Specification Grid */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                  Informasi Sediaan &amp; Penyimpanan
                </h3>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5 text-sm">
                  <div>
                    <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Package className="h-3.5 w-3.5" />
                      Bentuk &amp; Rute
                    </dt>
                    <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                      {obat.bentuk_sediaan} · {obat.rute}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Kekuatan / Kemasan
                    </dt>
                    <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                      <span className="font-mono text-xs">{obat.kekuatan}</span> · {obat.kemasan}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">
                      Kategori Terapi
                    </dt>
                    <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                      {obat.kategori_terapi}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Building2 className="h-3.5 w-3.5" />
                      Supplier / PBF
                    </dt>
                    <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                      {obat.supplier || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Hash className="h-3.5 w-3.5" />
                      Nomor Batch
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                      {obat.no_batch || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3.5 w-3.5" />
                      Lokasi Rak
                    </dt>
                    <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                      {obat.lokasi_rak || '—'}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      Kedaluwarsa Terdekat
                    </dt>
                    <dd className="mt-1 flex items-center gap-2">
                      {obat.stok <= 0 ? (
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          — (Stok habis, menunggu restock batch baru)
                        </span>
                      ) : (
                        <>
                          <span className="font-medium text-slate-900 tabular-nums dark:text-slate-100">
                            {formatTanggal(obat.tanggal_kedaluwarsa)}
                          </span>
                          <ExpiryBadge dateStr={obat.tanggal_kedaluwarsa} />
                        </>
                      )}
                    </dd>
                  </div>
                  {obat.keterangan && (
                    <div className="col-span-2">
                      <dt className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <FileText className="h-3.5 w-3.5" />
                        Catatan Klinis / Penyimpanan
                      </dt>
                      <dd className="mt-1 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                        {obat.keterangan}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Unified Stock Card with Top Mode Switcher */}
              <div className="rounded-2xl border border-slate-200/90 p-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Kelola Stok
                  </h3>
                  <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => switchMode('KELUAR')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
                        mode === 'KELUAR'
                          ? 'bg-white text-sky-700 shadow-xs dark:bg-slate-700 dark:text-sky-300'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      Distribusi
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('MASUK')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
                        mode === 'MASUK'
                          ? 'bg-white text-emerald-700 shadow-xs dark:bg-slate-700 dark:text-emerald-300'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      <ArrowDownLeft className="h-3.5 w-3.5" />
                      Restock
                    </button>
                  </div>
                </div>

                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {mode === 'KELUAR'
                    ? 'Stok otomatis diambil dari batch dengan kedaluwarsa terdekat.'
                    : 'Catat penerimaan batch baru; nomor batch dibuat otomatis.'}
                </p>

                <form onSubmit={handleSubmit} noValidate className="mt-3.5 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Jumlah Unit *
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={mode === 'KELUAR' && obat.stok > 0 ? obat.stok : undefined}
                        value={jumlah}
                        onChange={(e) => {
                          setJumlah(e.target.value);
                          if (fieldErrors.jumlah) {
                            setFieldErrors((p) => ({ ...p, jumlah: '' }));
                          }
                        }}
                        disabled={isOutDisabled}
                        placeholder={mode === 'MASUK' ? 'Contoh: 25' : '1'}
                        className={`${inputCls(Boolean(fieldErrors.jumlah))} tabular-nums disabled:opacity-50`}
                      />
                      {fieldErrors.jumlah && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                          {fieldErrors.jumlah}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Nama Petugas *
                      </label>
                      <input
                        type="text"
                        value={petugas}
                        onChange={(e) => {
                          setPetugas(e.target.value);
                          if (fieldErrors.petugas) {
                            setFieldErrors((p) => ({ ...p, petugas: '' }));
                          }
                        }}
                        disabled={isOutDisabled}
                        placeholder="Contoh: apt. Siti Rahmawati"
                        className={`${inputCls(Boolean(fieldErrors.petugas))} disabled:opacity-50`}
                      />
                      {fieldErrors.petugas && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                          {fieldErrors.petugas}
                        </p>
                      )}
                    </div>
                  </div>

                  {mode === 'MASUK' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Tanggal Kedaluwarsa *
                      </label>
                      <input
                        type="date"
                        min={tomorrowStr}
                        value={tanggalED}
                        onChange={(e) => {
                          setTanggalED(e.target.value);
                          if (fieldErrors.tanggal_kedaluwarsa) {
                            setFieldErrors((p) => ({ ...p, tanggal_kedaluwarsa: '' }));
                          }
                        }}
                        className={`${inputCls(Boolean(fieldErrors.tanggal_kedaluwarsa))} text-xs`}
                      />
                      {fieldErrors.tanggal_kedaluwarsa && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                          {fieldErrors.tanggal_kedaluwarsa}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Catatan (opsional)
                    </label>
                    <input
                      type="text"
                      value={catatan}
                      onChange={(e) => setCatatan(e.target.value)}
                      disabled={isOutDisabled}
                      placeholder={
                        mode === 'MASUK'
                          ? 'Contoh: Penerimaan PBF Kimia Farma'
                          : 'Contoh: Distribusi ke Depo IGD'
                      }
                      className={`${inputCls(false)} disabled:opacity-50`}
                    />
                  </div>

                  {mode === 'KELUAR' && hasExpiredBatch && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                      <p className="font-semibold">
                        Distribusi diblokir — ditemukan {expiredBatches.length} batch kedaluwarsa.
                      </p>
                      <p className="mt-0.5 opacity-90">
                        Hapus batch barang kedaluwarsa terlebih dahulu pada Daftar Batch Aktif sebelum melakukan distribusi.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowBatches(true)}
                        className="mt-2 inline-flex items-center font-semibold text-rose-700 underline underline-offset-2 hover:text-rose-900 dark:text-rose-200"
                      >
                        Buka Daftar Batch Aktif
                      </button>
                    </div>
                  )}

                  {fieldErrors._general && (
                    <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                      {fieldErrors._general}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={adjustMutation.isPending || isOutDisabled}
                    className={`w-full rounded-xl py-2.5 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                      mode === 'MASUK'
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : 'bg-sky-600 hover:bg-sky-700'
                    }`}
                  >
                    {mode === 'KELUAR' && (obat.stok <= 0 || hasExpiredBatch)
                      ? hasExpiredBatch
                        ? 'Hapus Batch Kedaluwarsa Terlebih Dahulu'
                        : 'Stok Habis'
                      : adjustMutation.isPending
                        ? 'Menyimpan...'
                        : mode === 'MASUK'
                          ? 'Catat Restock'
                          : 'Catat Distribusi'}
                  </button>
                </form>
              </div>

              {/* Collapsible Active Batches */}
              <div className="overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowBatches((prev) => !prev)}
                  aria-expanded={showBatches}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      Daftar Batch Aktif
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
                      {obat.batches?.length ?? 0}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
                      showBatches ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showBatches && (
                  <div className="border-t border-slate-100 px-4 py-3.5 dark:border-slate-800">
                    {!obat.batches || obat.batches.length === 0 ? (
                      <p className="py-3 text-center text-xs text-slate-500 dark:text-slate-400">
                        Tidak ada batch aktif di rak (stok habis). Pilih <strong>Tambah Stok</strong> di atas untuk menambahkan batch baru.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {obat.batches.map((b, idx) => {
                          const isEditingThis = editingBatchId === b.id;
                          return (
                            <div
                              key={b.id}
                              className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                                      {b.no_batch}
                                    </span>
                                    {idx === 0 && (
                                      <span className="rounded-md bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                                        Prioritas Pakai
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-1 flex items-center gap-2">
                                    <span className="text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                                      ED: {formatTanggal(b.tanggal_kedaluwarsa)}
                                    </span>
                                    <ExpiryBadge dateStr={b.tanggal_kedaluwarsa} />
                                  </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-2.5">
                                  <div className="text-right">
                                    <p className="text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                                      {formatAngka(b.stok)}
                                    </p>
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                      unit
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      isEditingThis
                                        ? setEditingBatchId(null)
                                        : startEditBatch(b.id, b.stok, b.tanggal_kedaluwarsa)
                                    }
                                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-800 dark:hover:bg-slate-700 dark:hover:text-white"
                                    title="Koreksi jumlah / tanggal kedaluwarsa batch"
                                    aria-label={`Koreksi batch ${b.no_batch}`}
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={deleteBatchMutation.isPending}
                                    onClick={() => {
                                      setEditingBatchId(null);
                                      setDeletingBatch(b);
                                    }}
                                    className={`rounded-lg p-1.5 transition-colors disabled:opacity-50 ${
                                      b.tanggal_kedaluwarsa && b.tanggal_kedaluwarsa <= todayStr
                                        ? 'bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:hover:bg-rose-900'
                                        : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400'
                                    }`}
                                    title="Hapus batch ini"
                                    aria-label={`Hapus batch ${b.no_batch}`}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>

                              {isEditingThis && (
                                <form
                                  onSubmit={(e) => void handleSaveBatchEdit(e, b.id, b.no_batch)}
                                  className="mt-3 space-y-2.5 border-t border-slate-200/80 pt-3 dark:border-slate-700"
                                >
                                  <div className="grid grid-cols-2 gap-2.5">
                                    <div>
                                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                                        Koreksi Jumlah
                                      </label>
                                      <input
                                        type="number"
                                        min={0}
                                        value={editBatchStok}
                                        onChange={(e) => setEditBatchStok(e.target.value)}
                                        className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs tabular-nums dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                                        Koreksi Tanggal ED
                                      </label>
                                      <input
                                        type="date"
                                        value={editBatchED}
                                        onChange={(e) => setEditBatchED(e.target.value)}
                                        className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                      />
                                    </div>
                                  </div>
                                  {editBatchError && (
                                    <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                      {editBatchError}
                                    </p>
                                  )}
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setEditingBatchId(null)}
                                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                    >
                                      Batal
                                    </button>
                                    <button
                                      type="submit"
                                      disabled={updateBatchMutation.isPending}
                                      className="rounded-lg bg-teal-700 px-3 py-1 text-[11px] font-semibold text-white hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-600"
                                    >
                                      {updateBatchMutation.isPending ? 'Menyimpan...' : 'Simpan'}
                                    </button>
                                  </div>
                                </form>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Collapsible Recent Movements */}
              <div className="overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowHistory((prev) => !prev)}
                  aria-expanded={showHistory}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      Riwayat Mutasi Terakhir
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
                      {obat.riwayat_stok?.length ?? 0}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
                      showHistory ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showHistory && (
                  <div className="border-t border-slate-100 px-4 py-3.5 dark:border-slate-800">
                    {!obat.riwayat_stok || obat.riwayat_stok.length === 0 ? (
                      <p className="py-3 text-center text-xs text-slate-500 dark:text-slate-400">
                        Belum ada catatan mutasi stok untuk obat ini.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {obat.riwayat_stok.map((m) => (
                          <div
                            key={m.id}
                            className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`inline-flex rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                                    m.tipe === 'MASUK'
                                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                      : 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                                  }`}
                                >
                                  {m.tipe === 'MASUK' ? `+${m.jumlah}` : `-${m.jumlah}`}
                                </span>
                                <span className="font-medium text-slate-700 dark:text-slate-200">
                                  {m.petugas}
                                </span>
                                {m.no_batch && (
                                  <span className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                                    {m.no_batch}
                                  </span>
                                )}
                              </div>
                              {m.catatan && (
                                <p className="mt-1 text-slate-600 dark:text-slate-400">
                                  {m.catatan}
                                </p>
                              )}
                            </div>
                            <div className="shrink-0 text-right tabular-nums">
                              <p className="font-semibold text-slate-800 dark:text-slate-200">
                                {m.stok_sebelum} &rarr; {m.stok_sesudah}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                {formatWaktu(m.created_at)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Distribusi Confirmation Modal */}
      {confirmDistribusi && obat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={() => !adjustMutation.isPending && setConfirmDistribusi(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-distribusi-title"
            className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
                <ArrowUpRight className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setConfirmDistribusi(null)}
                disabled={adjustMutation.isPending}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3
              id="confirm-distribusi-title"
              className="mt-4 text-base font-bold text-slate-900 dark:text-white"
            >
              Konfirmasi Distribusi Obat?
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Anda akan mendistribusikan{' '}
              <strong className="text-slate-900 tabular-nums dark:text-white">
                {formatAngka(confirmDistribusi.jumlah)} unit
              </strong>{' '}
              <strong className="text-slate-900 dark:text-white">{obat.nama_obat}</strong> (sisa
              stok menjadi{' '}
              <strong className="text-slate-900 tabular-nums dark:text-white">
                {formatAngka(Math.max(0, obat.stok - confirmDistribusi.jumlah))} unit
              </strong>
              ) oleh <strong className="text-slate-900 dark:text-white">{confirmDistribusi.petugas}</strong>.
            </p>
            {confirmDistribusi.catatan && (
              <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                Catatan: {confirmDistribusi.catatan}
              </p>
            )}
            <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
              Riwayat distribusi dicatat permanen dan tidak dapat dibatalkan.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDistribusi(null)}
                disabled={adjustMutation.isPending}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDistribusi()}
                disabled={adjustMutation.isPending}
                className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
              >
                {adjustMutation.isPending ? 'Mencatat...' : 'Ya, Catat Distribusi'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Batch Confirmation Modal */}
      {deletingBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={() => !deleteBatchMutation.isPending && setDeletingBatch(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-batch-modal-title"
            className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setDeletingBatch(null)}
                disabled={deleteBatchMutation.isPending}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3
              id="delete-batch-modal-title"
              className="mt-4 text-base font-bold text-slate-900 dark:text-white"
            >
              Hapus Batch dari Rak?
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Anda akan menghapus batch{' '}
              <strong className="font-mono text-slate-900 dark:text-white">
                {deletingBatch.no_batch}
              </strong>{' '}
              ({formatAngka(deletingBatch.stok)} unit, ED{' '}
              {formatTanggal(deletingBatch.tanggal_kedaluwarsa)}) dari stok aktif{' '}
              <strong className="text-slate-900 dark:text-white">{obat?.nama_obat}</strong>.
              Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingBatch(null)}
                disabled={deleteBatchMutation.isPending}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDeleteBatch()}
                disabled={deleteBatchMutation.isPending}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleteBatchMutation.isPending ? 'Menghapus...' : 'Ya, Hapus Batch'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
