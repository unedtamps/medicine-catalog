import { getExpiryStatus, getStockLevel } from '../../lib/format';

export function StockStatusBadge({ stok }: { stok: number }) {
  const level = getStockLevel(stok);

  if (level === 'habis') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-600 dark:bg-rose-400" />
        Habis
      </span>
    );
  }

  if (level === 'menipis') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
        Menipis
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
      Aman
    </span>
  );
}

export function ExpiryBadge({ dateStr }: { dateStr: string | null | undefined }) {
  const info = getExpiryStatus(dateStr);

  if (info.status === 'expired') {
    return (
      <span className="inline-flex items-center rounded-md bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-700 tabular-nums dark:bg-rose-950/70 dark:text-rose-300">
        {info.label}
      </span>
    );
  }

  if (info.status === 'soon') {
    return (
      <span className="inline-flex items-center rounded-md bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 tabular-nums dark:bg-amber-950/70 dark:text-amber-300">
        {info.label}
      </span>
    );
  }

  return (
    <span className="text-xs text-slate-600 tabular-nums dark:text-slate-400">
      {info.label}
    </span>
  );
}
