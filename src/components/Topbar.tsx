import { Plus, Search, X } from 'lucide-react';
import type { PeriodFilter, TabId } from '../types';

interface TopbarProps {
  activeTab: TabId;
  storeName: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  periodFilter: PeriodFilter;
  onPeriodChange: (period: PeriodFilter) => void;
  onNewTransaction: () => void;
}

const TAB_LABELS: Record<TabId, string> = {
  dashboard: 'Dashboard Utama',
  products: 'Daftar Harga',
  transactions: 'Manajemen Transaksi',
  reports: 'Laporan Keuangan',
  settings: 'Pengaturan',
};

const PERIOD_OPTIONS: { id: PeriodFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'daily', label: 'Hari' },
  { id: 'monthly', label: 'Bulan' },
  { id: 'yearly', label: 'Tahun' },
];

export function Topbar({
  activeTab,
  storeName,
  searchQuery,
  onSearchChange,
  periodFilter,
  onPeriodChange,
  onNewTransaction,
}: TopbarProps) {
  return (
    <header className="hidden md:flex shrink-0 w-full max-w-full h-16 z-20 bg-cream border-b border-soft-beige/90 px-6 lg:px-8 items-center justify-between gap-4 box-border overflow-hidden no-print">
      {/* Left: Brand & Contextual Breadcrumb */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="font-serif font-bold text-lg text-dark-brown whitespace-nowrap shrink-0">
          {storeName || 'amoura.bloomé'}
        </span>
        <span aria-hidden="true" className="text-muted-brown/70 text-sm shrink-0">
          /
        </span>
        <span className="text-sm font-medium text-muted-brown truncate">
          {TAB_LABELS[activeTab]}
        </span>
      </div>

      {/* Right: Period Filter, Search, CTA */}
      <div className="flex items-center gap-2.5 lg:gap-3 shrink-0">
        {/* Period Filter (desktop) */}
        <div
          role="group"
          aria-label="Filter periode"
          className="hidden xl:flex items-center gap-0.5 p-1 rounded-xl bg-white border border-soft-beige"
        >
          {PERIOD_OPTIONS.map((opt) => {
            const isActive = periodFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onPeriodChange(opt.id)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-dark-brown text-cream'
                    : 'text-muted-brown hover:text-dark-brown hover:bg-cream/60'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Quick Search */}
        <div className="relative w-44 lg:w-56">
          <Search className="w-3.5 h-3.5 text-muted-brown absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari pelanggan / produk..."
            aria-label="Pencarian cepat"
            className="w-full pl-8 pr-7 py-2 rounded-xl bg-white border border-soft-beige text-xs text-dark-brown placeholder-muted-brown focus:outline-none focus:border-dark-brown"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => onSearchChange('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-brown hover:text-dark-brown cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={onNewTransaction}
          className="inline-flex items-center gap-1.5 bg-dark-brown text-cream px-4 py-2 rounded-xl text-xs font-medium hover:opacity-90 transition whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-brown/40"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" />
          Transaksi Baru
        </button>
      </div>
    </header>
  );
}
