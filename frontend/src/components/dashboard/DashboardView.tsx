import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  Pill,
  Layers,
  Syringe,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Wallet,
  PackagePlus,
} from 'lucide-react';
import { useObatSummary } from '../../hooks/useObat';
import {
  formatAngka,
  formatHariSingkat,
  formatRupiah,
} from '../../lib/format';
import type { ActiveView, ObatListParams, TipeMutasi } from '../../types/obat';
import { DashboardSkeleton, ErrorState } from '../ui/States';
import { ExpiryBadge, StockStatusBadge } from '../ui/StatusBadge';

interface DashboardViewProps {
  isDark: boolean;
  onFilterCatalog: (filters: Partial<ObatListParams>) => void;
  onSelectObat: (id: number, initialMode?: TipeMutasi) => void;
  onNavigate: (view: ActiveView) => void;
}

const CHART_COLORS = [
  '#0F766E', // deep clinical teal
  '#0284C7', // sky blue
  '#059669', // emerald
  '#D97706', // amber
  '#7C3AED', // violet
  '#E11D48', // rose
  '#475569', // slate
  '#0891B2', // cyan
];

export function DashboardView({
  isDark,
  onFilterCatalog,
  onSelectObat,
  onNavigate,
}: DashboardViewProps) {
  const { data: summary, isLoading, isError, error, refetch } = useObatSummary();
  const [topMode, setTopMode] = useState<'tersedikit' | 'terbanyak'>('tersedikit');

  if (isLoading) return <DashboardSkeleton />;

  if (isError || !summary) {
    return (
      <ErrorState
        title="Gagal memuat ringkasan dashboard"
        message={error instanceof Error ? error.message : undefined}
        onRetry={() => void refetch()}
      />
    );
  }

  const gridStroke = isDark ? '#1E293B' : '#E2E8F0';
  const axisTick = { fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 };
  const tooltipStyle = {
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#E2E8F0',
    borderRadius: '12px',
    boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.14)',
    color: isDark ? '#F1F5F9' : '#0F172A',
    fontSize: '12px',
  };

  const topDrugsData = (
    topMode === 'tersedikit'
      ? summary.top_stok_tersedikit
      : summary.top_stok_terbanyak
  ).map((d) => ({
    id: d.id,
    nama: d.nama_obat.length > 18 ? `${d.nama_obat.slice(0, 17)}…` : d.nama_obat,
    namaLengkap: d.nama_obat,
    generik: d.nama_generik,
    stok: d.stok,
  }));

  const trendData = summary.tren_mutasi_7_hari.map((t) => ({
    ...t,
    label: formatHariSingkat(t.tanggal),
  }));

  const totalExpiryAlerts = summary.sudah_kedaluwarsa + summary.hampir_kedaluwarsa;

  return (
    <div className="space-y-6">
      {/* Primary KPI Grid */}
      <section aria-label="Ringkasan utama persediaan obat">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <button
            type="button"
            onClick={() => onFilterCatalog({})}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 text-left transition-all hover:border-teal-300 hover:shadow-md hover:shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Total Obat Terdaftar
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400">
                <Pill className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                {formatAngka(summary.total_obat)}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                item
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="tabular-nums">
                {formatAngka(summary.total_unit_stok)} total unit stok
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-600" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onFilterCatalog({})}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 text-left transition-all hover:border-sky-300 hover:shadow-md hover:shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Jenis Bentuk Sediaan
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400">
                <Layers className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                {formatAngka(summary.jumlah_bentuk_sediaan)}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                variasi
              </span>
            </div>
            <div className="mt-2 truncate text-xs text-slate-500 dark:text-slate-400">
              Terbanyak:{' '}
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {summary.per_bentuk_sediaan[0]?.bentuk_sediaan ?? '—'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onFilterCatalog({})}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 text-left transition-all hover:border-emerald-300 hover:shadow-md hover:shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Jenis Rute Penggunaan
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                <Syringe className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                {formatAngka(summary.jumlah_rute)}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                rute
              </span>
            </div>
            <div className="mt-2 truncate text-xs text-slate-500 dark:text-slate-400">
              Dominan:{' '}
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {summary.per_rute[0]?.rute ?? '—'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onFilterCatalog({ status_stok: 'kritis' })}
            className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition-all hover:shadow-md hover:shadow-slate-900/5 ${
              summary.stok_menipis > 0
                ? 'border-amber-200 bg-amber-50/40 hover:border-amber-300 dark:border-amber-900/60 dark:bg-amber-950/20 dark:hover:border-amber-700'
                : 'border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Obat Stok Menipis (&lt; 10)
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
                <AlertTriangle className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-amber-800 tabular-nums dark:text-amber-300">
                {formatAngka(summary.stok_menipis)}
              </span>
              <span className="text-xs font-medium text-amber-700/80 dark:text-amber-400/80">
                perlu perhatian
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-amber-800/90 dark:text-amber-300/90">
              <span className="tabular-nums">
                {summary.stok_habis} stok habis (0 unit)
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </button>
        </div>
      </section>

      {/* Secondary Operational Health Bar */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Estimasi Nilai Persediaan Gudang
              </p>
              <p className="mt-0.5 text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                {formatRupiah(summary.nilai_inventaris)}
              </p>
            </div>
          </div>
          <span className="hidden rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 sm:inline-flex dark:bg-slate-800 dark:text-slate-300">
            {summary.per_kategori.length} kategori terapi
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('alerts')}
          className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 text-left transition-colors hover:border-rose-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-rose-800"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Radar Kedaluwarsa (&le; 90 Hari)
              </p>
              <p className="mt-0.5 text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                {totalExpiryAlerts} batch{' '}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  ({summary.sudah_kedaluwarsa} kedaluwarsa, {summary.hampir_kedaluwarsa} mendekati ED)
                </span>
              </p>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-rose-600" />
        </button>
      </section>

      {/* Interactive Charts Row 1 */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Bentuk Sediaan Bar Chart */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Distribusi Bentuk Sediaan
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Klik batang grafik untuk menyaring katalog berdasarkan bentuk sediaan
              </p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={summary.per_bentuk_sediaan}
                margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="bentuk_sediaan"
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,118,110,0.06)' }}
                  formatter={(value: number, name: string) => [
                    name === 'jumlah_obat' ? `${value} jenis obat` : `${formatAngka(value)} unit`,
                    name === 'jumlah_obat' ? 'Jumlah Jenis' : 'Total Stok',
                  ]}
                />
                <Bar
                  dataKey="jumlah_obat"
                  name="jumlah_obat"
                  fill="#0F766E"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={44}
                  className="cursor-pointer"
                  onClick={(entry) => {
                    if (entry?.bentuk_sediaan) {
                      onFilterCatalog({ bentuk_sediaan: String(entry.bentuk_sediaan) });
                    }
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rute Penggunaan Donut Chart */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Distribusi Rute Penggunaan
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Klik segmen untuk membuka katalog berdasarkan rute
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.per_rute}
                  dataKey="jumlah_obat"
                  nameKey="rute"
                  cx="50%"
                  cy="45%"
                  innerRadius={56}
                  outerRadius={90}
                  paddingAngle={3}
                  className="cursor-pointer"
                  onClick={(entry) => {
                    if (entry?.rute) {
                      onFilterCatalog({ rute: String(entry.rute) });
                    }
                  }}
                >
                  {summary.per_rute.map((entry, idx) => (
                    <Cell
                      key={entry.rute}
                      fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      stroke="transparent"
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: number) => [`${value} jenis obat`, 'Jumlah']}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Interactive Charts Row 2 */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Top 5 Stock Comparison */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Top 5 Perbandingan Stok
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Klik obat untuk membuka detail dan penyesuaian stok
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-medium dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setTopMode('tersedikit')}
                className={`rounded-lg px-2.5 py-1 transition-colors ${
                  topMode === 'tersedikit'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                Tersedikit
              </button>
              <button
                type="button"
                onClick={() => setTopMode('terbanyak')}
                className={`rounded-lg px-2.5 py-1 transition-colors ${
                  topMode === 'terbanyak'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                Terbanyak
              </button>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topDrugsData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="nama"
                  width={126}
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: number) => [`${formatAngka(value)} unit`, 'Stok Tersedia']}
                />
                <Bar
                  dataKey="stok"
                  fill={topMode === 'tersedikit' ? '#D97706' : '#0284C7'}
                  radius={[0, 8, 8, 0]}
                  maxBarSize={24}
                  className="cursor-pointer"
                  onClick={(entry) => {
                    if (entry?.id) onSelectObat(Number(entry.id));
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 7-Day Stock Movement Trend */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Tren Mutasi Stok 7 Hari Terakhir
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Perbandingan volume penerimaan (masuk) dan distribusi (keluar)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400"
            >
              Lihat semua
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={trendData}
                margin={{ top: 4, right: 12, left: -16, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: number, name: string) => [
                    `${formatAngka(value)} unit`,
                    name === 'masuk' ? 'Restock (Masuk)' : 'Distribusi (Keluar)',
                  ]}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '12px' }}
                  formatter={(val) => (val === 'masuk' ? 'Restock (Masuk)' : 'Distribusi (Keluar)')}
                />
                <Bar dataKey="masuk" fill="#059669" radius={[6, 6, 0, 0]} maxBarSize={22} />
                <Bar dataKey="keluar" fill="#0284C7" radius={[6, 6, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Actionable Pharmacy Decision Widgets */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Critical Stock Priority List */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Prioritas Restock Gudang
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Obat dengan stok di bawah ambang batas minimum
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400"
            >
              Kelola peringatan
            </button>
          </div>

          {summary.daftar_stok_kritis.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Seluruh stok obat berada di atas batas minimum.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {summary.daftar_stok_kritis.slice(0, 5).map((obat) => (
                <div
                  key={obat.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {obat.nama_obat}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {obat.nama_generik} · {obat.bentuk_sediaan} {obat.kekuatan}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                        {obat.stok}{' '}
                        <span className="text-xs font-normal text-slate-400">
                          / min {obat.stok_minimum}
                        </span>
                      </p>
                      <StockStatusBadge stok={obat.stok} />
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectObat(obat.id, 'MASUK')}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 dark:border-slate-700 dark:text-slate-300 dark:hover:border-teal-700 dark:hover:bg-teal-950/50 dark:hover:text-teal-300"
                    >
                      <PackagePlus className="h-3.5 w-3.5" />
                      Restock
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expiry Radar */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Radar Kedaluwarsa Terdekat
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Batch kedaluwarsa atau akan berakhir dalam 90 hari ke depan
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400"
            >
              Lihat semua
            </button>
          </div>

          {summary.daftar_kedaluwarsa.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Tidak ada obat yang mendekati tanggal kedaluwarsa dalam 90 hari.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {summary.daftar_kedaluwarsa.slice(0, 5).map((obat) => (
                <button
                  key={`${obat.id}-${obat.batch_id ?? obat.no_batch ?? 'b'}`}
                  type="button"
                  onClick={() => onSelectObat(obat.id)}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors first:pt-0 last:pb-0 hover:opacity-85"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {obat.nama_obat}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono">{obat.no_batch ?? 'Tanpa Batch'}</span>
                      {' · '}
                      {obat.lokasi_rak ?? 'Gudang Utama'}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <ExpiryBadge dateStr={obat.tanggal_kedaluwarsa} />
                    <p className="mt-1 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                      Sisa {obat.stok} unit
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
