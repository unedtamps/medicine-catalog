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
} from 'lucide-react';
import { useAdjustStok, useObatDetail } from '../../hooks/useObat';
import { ApiClientError } from '../../lib/api';
import {
  formatAngka,
  formatRupiah,
  formatTanggal,
  formatWaktu,
} from '../../lib/format';
import type { Obat } from '../../types/obat';
import { ErrorState } from '../ui/States';
import { ExpiryBadge, StockStatusBadge } from '../ui/StatusBadge';

interface ObatDetailDrawerProps {
  obatId: number | null;
  onClose: () => void;
  onEdit: (obat: Obat) => void;
  onDelete: (obat: Obat) => void;
  onStockAdjusted: (message: string) => void;
}

export function ObatDetailDrawer({
  obatId,
  onClose,
  onEdit,
  onDelete,
  onStockAdjusted,
}: ObatDetailDrawerProps) {
  const { data: obat, isLoading, isError, error, refetch } = useObatDetail(obatId);
  const adjustOutMutation = useAdjustStok();
  const adjustInMutation = useAdjustStok();

  // Form 1: Kurangi Stok (simple)
  const [outJumlah, setOutJumlah] = useState('1');
  const [outPetugas, setOutPetugas] = useState('apt. Siti Rahmawati');
  const [outCatatan, setOutCatatan] = useState('');
  const [outErrors, setOutErrors] = useState<Record<string, string>>({});

  // Form 2: Tambah Batch Stok (validated)
  const [inJumlah, setInJumlah] = useState('');
  const [inPetugas, setInPetugas] = useState('');
  const [inTanggalED, setInTanggalED] = useState('');
  const [inCatatan, setInCatatan] = useState('');
  const [inErrors, setInErrors] = useState<Record<string, string>>({});

  // Collapsible sections
  const [showBatches, setShowBatches] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (obatId === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [obatId]);

  if (obatId === null) return null;

  const handleStockOut = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const qty = Number(outJumlah);
    if (!outJumlah.trim() || !Number.isInteger(qty) || qty < 1) {
      errs.jumlah = 'Jumlah unit minimal 1.';
    }
    if (outPetugas.trim().length < 2) {
      errs.petugas = 'Nama petugas minimal 2 karakter.';
    }
    if (Object.keys(errs).length > 0) {
      setOutErrors(errs);
      return;
    }

    setOutErrors({});
    try {
      await adjustOutMutation.mutateAsync({
        id: obatId,
        payload: {
          tipe: 'KELUAR',
          jumlah: qty,
          petugas: outPetugas.trim(),
          catatan: outCatatan.trim() || undefined,
        },
      });
      setOutJumlah('1');
      setOutCatatan('');
      onStockAdjusted(
        `Pengurangan -${qty} unit berhasil dicatat dari batch kedaluwarsa terdekat.`
      );
    } catch (err) {
      if (err instanceof ApiClientError) {
        setOutErrors(err.errors || { _general: err.message });
      } else {
        setOutErrors({ _general: 'Gagal mengurangi stok.' });
      }
    }
  };

  const handleStockIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const qty = Number(inJumlah);
    if (!inJumlah.trim() || !Number.isInteger(qty) || qty < 1) {
      errs.jumlah = 'Jumlah unit wajib diisi (minimal 1).';
    }
    if (inPetugas.trim().length < 2) {
      errs.petugas = 'Nama petugas wajib diisi (minimal 2 karakter).';
    }
    if (!inTanggalED.trim()) {
      errs.tanggal_kedaluwarsa = 'Tanggal kedaluwarsa wajib diisi.';
    }
    if (Object.keys(errs).length > 0) {
      setInErrors(errs);
      return;
    }

    setInErrors({});
    try {
      await adjustInMutation.mutateAsync({
        id: obatId,
        payload: {
          tipe: 'MASUK',
          jumlah: qty,
          petugas: inPetugas.trim(),
          tanggal_kedaluwarsa: inTanggalED.trim(),
          catatan: inCatatan.trim() || undefined,
        },
      });
      setInJumlah('');
      setInTanggalED('');
      setInCatatan('');
      onStockAdjusted(`Batch baru (+${qty} unit) berhasil ditambahkan ke stok aktif.`);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setInErrors(err.errors || { _general: err.message });
      } else {
        setInErrors({ _general: 'Gagal menambahkan batch stok baru.' });
      }
    }
  };

  const inputCls = (hasError: boolean) =>
    `mt-1 h-9 w-full rounded-xl border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 ${
      hasError
        ? 'border-rose-400 focus:border-rose-500 dark:border-rose-500'
        : 'border-slate-200 focus:border-teal-500 dark:border-slate-700'
    }`;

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

              {/* Component 1 (Top): Simple Stock Reduction Form */}
              <div className="rounded-2xl border border-slate-200/90 p-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Kurangi Stok
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Otomatis diambil dari batch dengan kedaluwarsa terdekat
                    </p>
                  </div>
                </div>

                <form onSubmit={handleStockOut} noValidate className="mt-3.5 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Jumlah Unit *
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={obat.stok > 0 ? obat.stok : undefined}
                        value={outJumlah}
                        onChange={(e) => {
                          setOutJumlah(e.target.value);
                          if (outErrors.jumlah) setOutErrors((p) => ({ ...p, jumlah: '' }));
                        }}
                        disabled={obat.stok <= 0}
                        className={`${inputCls(Boolean(outErrors.jumlah))} tabular-nums disabled:opacity-50`}
                      />
                      {outErrors.jumlah && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                          {outErrors.jumlah}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Nama Petugas *
                      </label>
                      <input
                        type="text"
                        value={outPetugas}
                        onChange={(e) => {
                          setOutPetugas(e.target.value);
                          if (outErrors.petugas) setOutErrors((p) => ({ ...p, petugas: '' }));
                        }}
                        disabled={obat.stok <= 0}
                        placeholder="Nama petugas"
                        className={`${inputCls(Boolean(outErrors.petugas))} disabled:opacity-50`}
                      />
                      {outErrors.petugas && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                          {outErrors.petugas}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <input
                      type="text"
                      value={outCatatan}
                      onChange={(e) => setOutCatatan(e.target.value)}
                      disabled={obat.stok <= 0}
                      placeholder="Catatan singkat (opsional, misal: Distribusi ke IGD)"
                      className={`${inputCls(false)} text-xs disabled:opacity-50`}
                    />
                  </div>

                  {outErrors._general && (
                    <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                      {outErrors._general}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={adjustOutMutation.isPending || obat.stok <= 0}
                    className="w-full rounded-xl bg-rose-600 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {obat.stok <= 0
                      ? 'Stok Habis'
                      : adjustOutMutation.isPending
                        ? 'Memproses...'
                        : 'Kurangi Stok'}
                  </button>
                </form>
              </div>

              {/* Component 2 (Bottom): Add New Stock Batch Form */}
              <div className="rounded-2xl border border-slate-200/90 p-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                    <ArrowDownLeft className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Tambah Batch Stok
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Catat penerimaan stok baru; nomor batch dibuat otomatis
                    </p>
                  </div>
                </div>

                <form onSubmit={handleStockIn} noValidate className="mt-3.5 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Jumlah Unit *
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={inJumlah}
                        onChange={(e) => {
                          setInJumlah(e.target.value);
                          if (inErrors.jumlah) setInErrors((p) => ({ ...p, jumlah: '' }));
                        }}
                        placeholder="Contoh: 25"
                        className={`${inputCls(Boolean(inErrors.jumlah))} tabular-nums`}
                      />
                      {inErrors.jumlah && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                          {inErrors.jumlah}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                        Nama Petugas *
                      </label>
                      <input
                        type="text"
                        value={inPetugas}
                        onChange={(e) => {
                          setInPetugas(e.target.value);
                          if (inErrors.petugas) setInErrors((p) => ({ ...p, petugas: '' }));
                        }}
                        placeholder="Contoh: apt. Siti Rahmawati"
                        className={inputCls(Boolean(inErrors.petugas))}
                      />
                      {inErrors.petugas && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                          {inErrors.petugas}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Tanggal Kedaluwarsa *
                    </label>
                    <input
                      type="date"
                      value={inTanggalED}
                      onChange={(e) => {
                        setInTanggalED(e.target.value);
                        if (inErrors.tanggal_kedaluwarsa) {
                          setInErrors((p) => ({ ...p, tanggal_kedaluwarsa: '' }));
                        }
                      }}
                      className={`${inputCls(Boolean(inErrors.tanggal_kedaluwarsa))} text-xs`}
                    />
                    {inErrors.tanggal_kedaluwarsa && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {inErrors.tanggal_kedaluwarsa}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Catatan Penerimaan (opsional)
                    </label>
                    <input
                      type="text"
                      value={inCatatan}
                      onChange={(e) => setInCatatan(e.target.value)}
                      placeholder="Contoh: Penerimaan PBF Kimia Farma"
                      className={inputCls(false)}
                    />
                  </div>

                  {inErrors._general && (
                    <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                      {inErrors._general}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={adjustInMutation.isPending}
                    className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {adjustInMutation.isPending ? 'Menyimpan batch...' : 'Tambah Batch Stok'}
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
                        Tidak ada batch aktif di rak (stok habis). Gunakan form <strong>Tambah Batch Stok</strong> di atas untuk menambahkan batch baru.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {obat.batches.map((b, idx) => (
                          <div
                            key={b.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                          >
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
                            <div className="shrink-0 text-right">
                              <p className="text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                                {formatAngka(b.stok)}
                              </p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                unit
                              </p>
                            </div>
                          </div>
                        ))}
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
                                      : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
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
    </div>
  );
}
