import { useCallback, useEffect, useState } from 'react';
import { useDeleteObat, useObatSummary } from './hooks/useObat';
import { useTheme } from './hooks/useTheme';
import type { ActiveView, Obat, ObatListParams, TipeMutasi } from './types/obat';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { QuickSearchModal } from './components/layout/QuickSearchModal';
import { DashboardView } from './components/dashboard/DashboardView';
import { CatalogView } from './components/catalog/CatalogView';
import { AlertsView } from './components/alerts/AlertsView';
import { HistoryView } from './components/history/HistoryView';
import { ObatDetailDrawer } from './components/obat/ObatDetailDrawer';
import { ObatFormModal } from './components/obat/ObatFormModal';
import { DeleteConfirmModal } from './components/obat/DeleteConfirmModal';
import { ToastContainer, type ToastItem } from './components/ui/Toast';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [catalogFilters, setCatalogFilters] = useState<ObatListParams>({
    page: 1,
    limit: 10,
    sort_by: 'updated_at',
    sort_dir: 'DESC',
  });

  const [selectedObatId, setSelectedObatId] = useState<number | null>(null);
  const [drawerStockMode, setDrawerStockMode] = useState<TipeMutasi>('KELUAR');
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [formModalOpen, setFormModalOpen] = useState(false);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const handleOpenObatDetail = useCallback(
    (id: number, initialMode: TipeMutasi = 'KELUAR') => {
      setDrawerStockMode(initialMode);
      setSelectedObatId(id);
    },
    []
  );
  const [editingObat, setEditingObat] = useState<Obat | null>(null);
  const [deletingObat, setDeletingObat] = useState<Obat | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const { data: summary } = useObatSummary();
  const deleteMutation = useDeleteObat();

  const pushToast = useCallback(
    (type: ToastItem['type'], title: string, description?: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleFilterFromDashboard = useCallback(
    (patch: Partial<ObatListParams>) => {
      setCatalogFilters({
        page: 1,
        limit: 10,
        sort_by: 'updated_at',
        sort_dir: 'DESC',
        ...patch,
      });
      setActiveView('catalog');
    },
    []
  );

  const handleOpenAddModal = () => {
    setEditingObat(null);
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (obat: Obat) => {
    setEditingObat(obat);
    setFormModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingObat) return;
    try {
      const targetName = deletingObat.nama_obat;
      const targetId = deletingObat.id;
      await deleteMutation.mutateAsync(targetId);
      if (selectedObatId === targetId) {
        setSelectedObatId(null);
      }
      setDeletingObat(null);
      pushToast('success', 'Obat dihapus', `"${targetName}" telah dihapus dari katalog.`);
    } catch (err) {
      pushToast(
        'error',
        'Gagal menghapus obat',
        err instanceof Error ? err.message : undefined
      );
    }
  };

  const alertCount =
    (summary?.stok_menipis ?? 0) +
    (summary?.sudah_kedaluwarsa ?? 0) +
    (summary?.hampir_kedaluwarsa ?? 0);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        alertCount={alertCount}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          activeView={activeView}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenQuickSearch={() => setQuickSearchOpen(true)}
          onOpenAddModal={handleOpenAddModal}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeView === 'dashboard' && (
            <DashboardView
              isDark={theme === 'dark'}
              onFilterCatalog={handleFilterFromDashboard}
              onSelectObat={handleOpenObatDetail}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'catalog' && (
            <CatalogView
              filters={catalogFilters}
              onChangeFilters={setCatalogFilters}
              onSelectObat={(id) => handleOpenObatDetail(id, 'KELUAR')}
              onEditObat={handleOpenEditModal}
              onDeleteObat={setDeletingObat}
              onExportSuccess={(count) =>
                pushToast(
                  'info',
                  'Ekspor CSV berhasil',
                  `${count} data obat berhasil diunduh.`
                )
              }
            />
          )}

          {activeView === 'alerts' && (
            <AlertsView onSelectObat={handleOpenObatDetail} />
          )}

          {activeView === 'history' && (
            <HistoryView onSelectObat={(id) => handleOpenObatDetail(id, 'KELUAR')} />
          )}
        </main>
      </div>

      {/* Quick Search Palette (Ctrl+K / Cmd+K) */}
      <QuickSearchModal
        isOpen={quickSearchOpen}
        onClose={() => setQuickSearchOpen(false)}
        onSelectObat={(id) => handleOpenObatDetail(id, 'KELUAR')}
        onSearchInCatalog={(q) => handleFilterFromDashboard({ search: q })}
      />

      {/* Slide-over Detail Drawer */}
      <ObatDetailDrawer
        obatId={selectedObatId}
        initialStockMode={drawerStockMode}
        onClose={() => setSelectedObatId(null)}
        onEdit={handleOpenEditModal}
        onDelete={setDeletingObat}
        onStockAdjusted={(msg) => pushToast('success', 'Stok diperbarui', msg)}
      />

      {/* Add / Edit Modal */}
      <ObatFormModal
        isOpen={formModalOpen}
        editingObat={editingObat}
        onClose={() => setFormModalOpen(false)}
        onSuccess={(msg) => pushToast('success', 'Berhasil disimpan', msg)}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        obat={deletingObat}
        isPending={deleteMutation.isPending}
        onCancel={() => setDeletingObat(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
