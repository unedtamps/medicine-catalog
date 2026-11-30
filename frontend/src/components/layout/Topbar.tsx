import { Menu, Moon, Plus, Sun } from 'lucide-react';
import type { ActiveView } from '../../types/obat';
import type { Theme } from '../../hooks/useTheme';

interface TopbarProps {
  activeView: ActiveView;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onOpenAddModal: () => void;
}

const VIEW_META: Record<ActiveView, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard Analitik Farmasi',
    subtitle: 'Ringkasan ketersediaan obat, distribusi sediaan, dan radar kedaluwarsa',
  },
  catalog: {
    title: 'Katalog Obat',
    subtitle: 'Kelola daftar obat, pencarian generik, filter sediaan, dan pembaruan stok',
  },
  alerts: {
    title: 'Peringatan Stok & Kedaluwarsa',
    subtitle: 'Prioritas pengadaan ulang dan pemantauan batch mendekati tanggal kedaluwarsa',
  },
  history: {
    title: 'Riwayat Mutasi Stok',
    subtitle: 'Catatan audit keluar masuk persediaan gudang Instalasi Farmasi',
  },
};

export function Topbar({
  activeView,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
  onOpenAddModal,
}: TopbarProps) {
  const meta = VIEW_META[activeView];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex min-h-16 items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Buka menu navigasi"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
            title={theme === 'light' ? 'Mode Gelap' : 'Mode Terang'}
          >
            {theme === 'light' ? <Moon className="h-4.5 w-4.5" /> : <Sun className="h-4.5 w-4.5" />}
          </button>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-teal-700 px-3.5 text-sm font-semibold text-white shadow-sm shadow-teal-900/15 transition-colors hover:bg-teal-800 sm:px-4 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span className="hidden sm:inline">Tambah Obat</span>
            <span className="sm:hidden">Tambah</span>
          </button>
        </div>
      </div>
    </header>
  );
}
