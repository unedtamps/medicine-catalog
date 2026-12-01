import { useEffect, useRef, useState } from 'react';
import { Search, X, ArrowRight, Pill, Loader2 } from 'lucide-react';
import { useObatList } from '../../hooks/useObat';
import { formatAngka } from '../../lib/format';
import { StockStatusBadge } from '../ui/StatusBadge';

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectObat: (id: number) => void;
  onSearchInCatalog: (query: string) => void;
}

export function QuickSearchModal({
  isOpen,
  onClose,
  onSelectObat,
  onSearchInCatalog,
}: QuickSearchModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setDebouncedQuery('');
      setActiveIndex(0);
      return;
    }
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(focusTimer);
  }, [isOpen]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
      setActiveIndex(0);
    }, 200);
    return () => window.clearTimeout(t);
  }, [query]);

  const { data, isFetching } = useObatList({
    search: debouncedQuery || undefined,
    page: 1,
    limit: 6,
    sort_by: 'nama_obat',
    sort_dir: 'ASC',
  });

  const results = data?.data ?? [];
  const total = data?.total ?? 0;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev + 1) % results.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter') {
        if (results[activeIndex]) {
          e.preventDefault();
          onSelectObat(results[activeIndex].id);
          onClose();
        } else if (query.trim()) {
          e.preventDefault();
          onSearchInCatalog(query.trim());
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, activeIndex, query, onClose, onSelectObat, onSearchInCatalog]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pencarian cepat obat"
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3.5 dark:border-slate-800">
          {isFetching ? (
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-teal-600 dark:text-teal-400" />
          ) : (
            <Search className="h-5 w-5 shrink-0 text-slate-400" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama obat, generik, kategori, atau no. batch..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Hapus pencarian"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd className="hidden rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-[52vh] overflow-y-auto overscroll-contain p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Obat tidak ditemukan
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Coba kata kunci lain seperti nama generik atau bentuk sediaan.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                {debouncedQuery
                  ? `Menampilkan ${results.length} dari ${formatAngka(total)} hasil`
                  : 'Akses Cepat Katalog Obat'}
              </p>
              {results.map((obat, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={obat.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onSelectObat(obat.id);
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      isActive
                        ? 'bg-teal-50/90 dark:bg-teal-950/50'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          isActive
                            ? 'bg-teal-700 text-white dark:bg-teal-600'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        <Pill className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {obat.nama_obat}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {obat.nama_generik} · {obat.bentuk_sediaan} {obat.kekuatan}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                        {formatAngka(obat.stok)} unit
                      </span>
                      <StockStatusBadge stok={obat.stok} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200/80 bg-slate-50/70 px-4 py-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400">
          <div className="hidden items-center gap-3 sm:flex">
            <span>
              <kbd className="rounded border border-slate-200 bg-white px-1 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
                ↑↓
              </kbd>{' '}
              navigasi
            </span>
            <span>
              <kbd className="rounded border border-slate-200 bg-white px-1 py-0.5 font-mono text-[10px] dark:border-slate-700 dark:bg-slate-800">
                Enter
              </kbd>{' '}
              buka detail
            </span>
          </div>
          {debouncedQuery ? (
            <button
              type="button"
              onClick={() => {
                onSearchInCatalog(debouncedQuery);
                onClose();
              }}
              className="ml-auto inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400"
            >
              Lihat semua di Katalog ({formatAngka(total)})
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span className="ml-auto">Ketik nama obat atau generik</span>
          )}
        </div>
      </div>
    </div>
  );
}
