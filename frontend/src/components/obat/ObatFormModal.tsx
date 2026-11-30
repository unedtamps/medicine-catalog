import { useEffect, useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { useCreateObat, useObatOptions, useUpdateObat } from '../../hooks/useObat';
import { ApiClientError } from '../../lib/api';
import { getLocalTodayISO, getLocalTomorrowISO } from '../../lib/format';
import type { Obat, ObatFormPayload } from '../../types/obat';

interface ObatFormModalProps {
  isOpen: boolean;
  editingObat: Obat | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

interface FormState {
  nama_obat: string;
  nama_generik: string;
  bentuk_sediaan: string;
  rute: string;
  kekuatan: string;
  kemasan: string;
  stok: string;
  stok_minimum: string;
  kategori_terapi: string;
  harga: string;
  supplier: string;
  no_batch: string;
  tanggal_kedaluwarsa: string;
  lokasi_rak: string;
  keterangan: string;
}

const INITIAL_STATE: FormState = {
  nama_obat: '',
  nama_generik: '',
  bentuk_sediaan: '',
  rute: '',
  kekuatan: '',
  kemasan: '',
  stok: '',
  stok_minimum: '15',
  kategori_terapi: 'Umum',
  harga: '',
  supplier: '',
  no_batch: '',
  tanggal_kedaluwarsa: '',
  lokasi_rak: '',
  keterangan: '',
};

const DEFAULT_BENTUK = ['Tablet', 'Sirup', 'Kapsul', 'Injeksi', 'Salep', 'Infus', 'Tetes Mata', 'Inhaler', 'Larutan'];
const DEFAULT_RUTE = ['Oral', 'Intravena', 'Topikal', 'Intramuskular', 'Subkutan', 'Oftalmik', 'Inhalasi'];
const DEFAULT_KATEGORI = [
  'Analgesik & Antipiretik',
  'Antibiotik',
  'Kardiovaskular',
  'Antidiabetik',
  'Saluran Cerna',
  'Pernapasan',
  'Cairan & Elektrolit',
  'Dermatologi',
  'Antiinflamasi',
  'Oftalmologi',
  'Umum',
];

export function ObatFormModal({
  isOpen,
  editingObat,
  onClose,
  onSuccess,
}: ObatFormModalProps) {
  const { data: options } = useObatOptions();
  const createMutation = useCreateObat();
  const updateMutation = useUpdateObat();

  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFieldErrors({});
    setGeneralError(null);
    if (editingObat) {
      setForm({
        nama_obat: editingObat.nama_obat,
        nama_generik: editingObat.nama_generik,
        bentuk_sediaan: editingObat.bentuk_sediaan,
        rute: editingObat.rute,
        kekuatan: editingObat.kekuatan,
        kemasan: editingObat.kemasan,
        stok: String(editingObat.stok),
        stok_minimum: String(editingObat.stok_minimum ?? 15),
        kategori_terapi: editingObat.kategori_terapi || 'Umum',
        harga: String(editingObat.harga ?? 0),
        supplier: editingObat.supplier || '',
        no_batch: editingObat.no_batch || '',
        tanggal_kedaluwarsa: editingObat.tanggal_kedaluwarsa || '',
        lokasi_rak: editingObat.lokasi_rak || '',
        keterangan: editingObat.keterangan || '',
      });
    } else {
      setForm(INITIAL_STATE);
    }
  }, [isOpen, editingObat]);

  if (!isOpen) return null;

  const isPending = createMutation.isPending || updateMutation.isPending;

  const setField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setGeneralError(null);

    if (!editingObat) {
      const parsedStok = Number(form.stok);
      if (form.stok.trim() === '' || Number.isNaN(parsedStok)) {
        setFieldErrors({ stok: 'Jumlah stok awal wajib diisi' });
        setGeneralError('Periksa kembali data obat yang dimasukkan.');
        return;
      }
      if (parsedStok > 0) {
        const todayStr = getLocalTodayISO();
        if (!form.tanggal_kedaluwarsa.trim()) {
          setFieldErrors({
            tanggal_kedaluwarsa: 'Tanggal kedaluwarsa wajib diisi jika stok awal > 0',
          });
          setGeneralError('Periksa kembali data obat yang dimasukkan.');
          return;
        }
        if (form.tanggal_kedaluwarsa.trim() <= todayStr) {
          setFieldErrors({
            tanggal_kedaluwarsa: 'Tanggal kedaluwarsa harus lebih dari hari ini',
          });
          setGeneralError('Periksa kembali data obat yang dimasukkan.');
          return;
        }
      }
    }

    const basePayload: Partial<ObatFormPayload> = {
      nama_obat: form.nama_obat.trim(),
      nama_generik: form.nama_generik.trim(),
      bentuk_sediaan: form.bentuk_sediaan.trim(),
      rute: form.rute.trim(),
      kekuatan: form.kekuatan.trim(),
      kemasan: form.kemasan.trim(),
      stok_minimum: form.stok_minimum === '' ? 15 : Number(form.stok_minimum),
      kategori_terapi: form.kategori_terapi.trim() || 'Umum',
      harga: form.harga === '' ? 0 : Number(form.harga),
      supplier: form.supplier.trim() || null,
      lokasi_rak: form.lokasi_rak.trim() || null,
      keterangan: form.keterangan.trim() || null,
    };

    try {
      if (editingObat) {
        await updateMutation.mutateAsync({ id: editingObat.id, payload: basePayload });
        onSuccess(`Data obat "${basePayload.nama_obat}" berhasil diperbarui.`);
      } else {
        const stokVal = Number(form.stok);
        const createPayload: ObatFormPayload = {
          ...(basePayload as ObatFormPayload),
          stok: stokVal,
          tanggal_kedaluwarsa:
            stokVal > 0 ? form.tanggal_kedaluwarsa.trim() || null : null,
        };
        await createMutation.mutateAsync(createPayload);
        onSuccess(`Obat baru "${createPayload.nama_obat}" berhasil ditambahkan ke katalog.`);
      }
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setGeneralError(err.message);
        if (err.errors) {
          setFieldErrors(err.errors);
        }
      } else {
        setGeneralError('Terjadi kesalahan saat menyimpan data obat.');
      }
    }
  };

  const bentukSuggestions = Array.from(
    new Set([...DEFAULT_BENTUK, ...(options?.bentuk_sediaan ?? [])])
  );
  const ruteSuggestions = Array.from(
    new Set([...DEFAULT_RUTE, ...(options?.rute ?? [])])
  );
  const kategoriSuggestions = Array.from(
    new Set([...DEFAULT_KATEGORI, ...(options?.kategori_terapi ?? [])])
  );

  const inputClass = (field: string) =>
    `mt-1 h-10 w-full rounded-xl border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 ${
      fieldErrors[field]
        ? 'border-rose-400 focus:border-rose-500 dark:border-rose-500'
        : 'border-slate-200 focus:border-teal-500 dark:border-slate-700'
    }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="obat-form-title"
        className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
          <div>
            <h2
              id="obat-form-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              {editingObat ? 'Edit Data Obat' : 'Tambah Obat Baru'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Field bertanda (*) wajib diisi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-6 py-5">
            {generalError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">{generalError}</p>
                  {Object.keys(fieldErrors).length > 0 && (
                    <p className="mt-0.5 opacity-90">
                      Periksa field yang ditandai merah di bawah ini.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Core Drug Identity */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Nama Obat / Dagang *
                </label>
                <input
                  type="text"
                  value={form.nama_obat}
                  onChange={(e) => setField('nama_obat', e.target.value)}
                  placeholder="Contoh: Panadol"
                  className={inputClass('nama_obat')}
                />
                {fieldErrors.nama_obat && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {fieldErrors.nama_obat}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Nama Generik *
                </label>
                <input
                  type="text"
                  value={form.nama_generik}
                  onChange={(e) => setField('nama_generik', e.target.value)}
                  placeholder="Contoh: Paracetamol"
                  className={inputClass('nama_generik')}
                />
                {fieldErrors.nama_generik && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {fieldErrors.nama_generik}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Bentuk Sediaan *
                </label>
                <input
                  type="text"
                  list="list-bentuk-sediaan"
                  value={form.bentuk_sediaan}
                  onChange={(e) => setField('bentuk_sediaan', e.target.value)}
                  placeholder="Tablet, Sirup, Kapsul, Injeksi..."
                  className={inputClass('bentuk_sediaan')}
                />
                <datalist id="list-bentuk-sediaan">
                  {bentukSuggestions.map((b) => (
                    <option key={b} value={b} />
                  ))}
                </datalist>
                {fieldErrors.bentuk_sediaan && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {fieldErrors.bentuk_sediaan}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Rute Penggunaan *
                </label>
                <input
                  type="text"
                  list="list-rute"
                  value={form.rute}
                  onChange={(e) => setField('rute', e.target.value)}
                  placeholder="Oral, Intravena, Topikal..."
                  className={inputClass('rute')}
                />
                <datalist id="list-rute">
                  {ruteSuggestions.map((r) => (
                    <option key={r} value={r} />
                  ))}
                </datalist>
                {fieldErrors.rute && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {fieldErrors.rute}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Kekuatan / Dosis *
                </label>
                <input
                  type="text"
                  value={form.kekuatan}
                  onChange={(e) => setField('kekuatan', e.target.value)}
                  placeholder="Contoh: 500 mg"
                  className={inputClass('kekuatan')}
                />
                {fieldErrors.kekuatan && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {fieldErrors.kekuatan}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Kemasan *
                </label>
                <input
                  type="text"
                  value={form.kemasan}
                  onChange={(e) => setField('kemasan', e.target.value)}
                  placeholder="Contoh: Strip isi 10 tablet"
                  className={inputClass('kemasan')}
                />
                {fieldErrors.kemasan && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {fieldErrors.kemasan}
                  </p>
                )}
              </div>
            </div>

            {/* Inventory & Pricing */}
            <div
              className={`grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 dark:border-slate-800 ${
                editingObat ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
              }`}
            >
              {!editingObat && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Jumlah Stok Awal *
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.stok}
                    onChange={(e) => setField('stok', e.target.value)}
                    placeholder="Contoh: 50"
                    className={`${inputClass('stok')} tabular-nums`}
                  />
                  {fieldErrors.stok && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {fieldErrors.stok}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Stok Minimum
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.stok_minimum}
                  onChange={(e) => setField('stok_minimum', e.target.value)}
                  placeholder="15"
                  className={`${inputClass('stok_minimum')} tabular-nums`}
                />
                {fieldErrors.stok_minimum && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {fieldErrors.stok_minimum}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Harga Satuan (IDR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.harga}
                  onChange={(e) => setField('harga', e.target.value)}
                  placeholder="Contoh: 15000"
                  className={`${inputClass('harga')} tabular-nums`}
                />
                {fieldErrors.harga && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {fieldErrors.harga}
                  </p>
                )}
              </div>
            </div>

            {/* Extended Pharmacy Metadata */}
            <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 dark:border-slate-800">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Kategori Terapi
                </label>
                <input
                  type="text"
                  list="list-kategori"
                  value={form.kategori_terapi}
                  onChange={(e) => setField('kategori_terapi', e.target.value)}
                  className={inputClass('kategori_terapi')}
                />
                <datalist id="list-kategori">
                  {kategoriSuggestions.map((k) => (
                    <option key={k} value={k} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Supplier / PBF
                </label>
                <input
                  type="text"
                  value={form.supplier}
                  onChange={(e) => setField('supplier', e.target.value)}
                  placeholder="Contoh: PT Kimia Farma Trading"
                  className={inputClass('supplier')}
                />
              </div>

              {!editingObat && Number(form.stok) > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Tanggal Kedaluwarsa Awal *
                  </label>
                  <input
                    type="date"
                    min={getLocalTomorrowISO()}
                    value={form.tanggal_kedaluwarsa}
                    onChange={(e) => setField('tanggal_kedaluwarsa', e.target.value)}
                    className={inputClass('tanggal_kedaluwarsa')}
                  />
                  {fieldErrors.tanggal_kedaluwarsa && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {fieldErrors.tanggal_kedaluwarsa}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Lokasi Rak
                </label>
                <input
                  type="text"
                  value={form.lokasi_rak}
                  onChange={(e) => setField('lokasi_rak', e.target.value)}
                  placeholder="Contoh: Rak A-03"
                  className={inputClass('lokasi_rak')}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Keterangan / Catatan Penyimpanan
                </label>
                <textarea
                  rows={2}
                  value={form.keterangan}
                  onChange={(e) => setField('keterangan', e.target.value)}
                  placeholder="Informasi klinis atau instruksi penyimpanan khusus..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200/80 px-6 py-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              {isPending
                ? 'Menyimpan...'
                : editingObat
                  ? 'Simpan Perubahan'
                  : 'Tambahkan Obat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
