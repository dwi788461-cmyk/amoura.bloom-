import { useMemo } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { formatRp, getTodayISO } from '../constants';
import type { Expense, PeriodFilter, Transaction } from '../types';
import { FinanceChart } from './FinanceChart';

interface DashboardTabProps {
  transactions: Transaction[];
  expenses: Expense[];
  bodyFont: string;
  periodFilter: PeriodFilter;
  onPeriodChange: (period: PeriodFilter) => void;
  searchQuery: string;
  onNewTransaction: () => void;
  onViewAllTransactions: () => void;
  onOpenInvoice: (tx: Transaction) => void;
}

const PERIOD_LABELS: Record<PeriodFilter, string> = {
  all: 'Semua periode',
  daily: 'Hari ini',
  weekly: 'Minggu ini',
  monthly: 'Bulan ini',
  yearly: 'Tahun ini',
};

const COMPACT_PERIOD_OPTIONS: { id: PeriodFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'daily', label: 'Hari Ini' },
  { id: 'monthly', label: 'Bulan' },
  { id: 'yearly', label: 'Tahun' },
];

function parseLocalDate(dateStr: string): Date {
  const [yy, mm, dd] = dateStr.split('-').map(Number);
  return new Date(yy, (mm || 1) - 1, dd || 1);
}

function matchesPeriod(dateStr: string, period: PeriodFilter): boolean {
  if (period === 'all') return true;
  const todayStr = getTodayISO();
  if (period === 'daily') return dateStr === todayStr;

  const now = new Date();
  const d = parseLocalDate(dateStr);

  if (period === 'weekly') {
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    return d >= startOfWeek;
  }
  if (period === 'monthly') {
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }
  return d.getFullYear() === now.getFullYear();
}

export function DashboardTab({
  transactions,
  expenses,
  bodyFont,
  periodFilter,
  onPeriodChange,
  searchQuery,
  onNewTransaction,
  onViewAllTransactions,
  onOpenInvoice,
}: DashboardTabProps) {
  const {
    filteredCount,
    paidCount,
    unpaidCount,
    totalIncome,
    totalExpense,
    netProfit,
    daily,
    weekly,
    monthly,
    yearly,
    recentTx,
  } = useMemo(() => {
    const periodTx = transactions.filter((t) => matchesPeriod(t.date, periodFilter));
    const periodExp = expenses.filter((e) => matchesPeriod(e.date, periodFilter));
    const paidPeriodTx = periodTx.filter((t) => t.status === 'Lunas');

    const inc = paidPeriodTx.reduce((s, t) => s + t.total, 0);
    const hpp = paidPeriodTx.reduce((s, t) => s + t.unitCost * t.qty, 0);
    const exp = periodExp.reduce((s, e) => s + e.amount, 0);

    // All-time paid buckets for Ringkasan Penjualan strip
    const allPaid = transactions.filter((t) => t.status === 'Lunas');
    let dSum = 0;
    let wSum = 0;
    let mSum = 0;
    let ySum = 0;
    allPaid.forEach((t) => {
      if (matchesPeriod(t.date, 'daily')) dSum += t.total;
      if (matchesPeriod(t.date, 'weekly')) wSum += t.total;
      if (matchesPeriod(t.date, 'monthly')) mSum += t.total;
      if (matchesPeriod(t.date, 'yearly')) ySum += t.total;
    });

    const q = searchQuery.trim().toLowerCase();
    const recent = [...periodTx]
      .filter((t) => {
        if (!q) return true;
        return (
          t.productName.toLowerCase().includes(q) ||
          (t.customer || '').toLowerCase().includes(q) ||
          t.method.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6);

    return {
      filteredCount: periodTx.length,
      paidCount: paidPeriodTx.length,
      unpaidCount: periodTx.length - paidPeriodTx.length,
      totalIncome: inc,
      totalExpense: exp,
      netProfit: inc - hpp - exp,
      daily: dSum,
      weekly: wSum,
      monthly: mSum,
      yearly: ySum,
      recentTx: recent,
    };
  }, [transactions, expenses, periodFilter, searchQuery]);

  const periodLabel = PERIOD_LABELS[periodFilter];

  return (
    <section className="animate-fade space-y-5 lg:space-y-6">
      {/* Page Header (compact on mobile, streamlined on desktop since Topbar carries CTA) */}
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-brown mb-0.5">
            Ringkasan Bisnis · {periodLabel}
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-[2.1rem] font-semibold text-dark-brown leading-tight truncate">
            Dashboard Utama
          </h2>
        </div>

        {/* Mobile-only compact CTA (desktop/tablet has CTA in Topbar) */}
        <button
          type="button"
          onClick={onNewTransaction}
          className="md:hidden inline-flex items-center gap-1.5 bg-dark-brown text-cream px-3.5 py-2 rounded-xl text-xs font-medium hover:opacity-90 transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" />
          Transaksi
        </button>
      </div>

      {/* Period Filter Strip for Mobile & Tablet (< xl; desktop xl+ shows in Topbar) */}
      <div
        role="group"
        aria-label="Filter periode"
        className="xl:hidden grid grid-cols-4 gap-1 p-1 rounded-xl bg-white border border-soft-beige w-full max-w-full sm:max-w-md box-border no-scrollbar"
      >
        {COMPACT_PERIOD_OPTIONS.map((opt) => {
          const isActive = periodFilter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onPeriodChange(opt.id)}
              className={`min-w-0 px-1.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 truncate cursor-pointer ${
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

      {/* KPI Row: 2 compact cols on mobile, 2x2 on tablet, 4 equal-height cols on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-stretch">
        <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-soft-beige card-shadow h-full flex flex-col justify-between min-w-0">
          <p className="text-[11px] sm:text-xs font-medium text-muted-brown">
            Total Pemasukan
          </p>
          <p className="font-serif text-[17px] sm:text-xl lg:text-2xl font-bold text-dark-brown tabular-nums mt-2 sm:mt-3 break-words">
            {formatRp(totalIncome)}
          </p>
          <p className="text-[11px] sm:text-xs text-muted-brown mt-1.5">
            Transaksi lunas
          </p>
        </div>

        <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-soft-beige card-shadow h-full flex flex-col justify-between min-w-0">
          <p className="text-[11px] sm:text-xs font-medium text-muted-brown">
            Total Pengeluaran
          </p>
          <p className="font-serif text-[17px] sm:text-xl lg:text-2xl font-bold text-dark-brown tabular-nums mt-2 sm:mt-3 break-words">
            {formatRp(totalExpense)}
          </p>
          <p className="text-[11px] sm:text-xs text-muted-brown mt-1.5">
            Operasional &amp; bahan
          </p>
        </div>

        <div className="bg-dark-brown text-cream rounded-2xl p-3.5 sm:p-5 border border-dark-brown card-shadow h-full flex flex-col justify-between min-w-0">
          <p className="text-[11px] sm:text-xs font-medium text-soft-beige">
            Keuntungan Bersih
          </p>
          <p className="font-serif text-[17px] sm:text-xl lg:text-2xl font-bold tabular-nums mt-2 sm:mt-3 break-words">
            {formatRp(netProfit)}
          </p>
          <p className="text-[11px] sm:text-xs text-soft-beige/85 mt-1.5">
            Omzet − HPP − Biaya
          </p>
        </div>

        <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-soft-beige card-shadow h-full flex flex-col justify-between min-w-0">
          <p className="text-[11px] sm:text-xs font-medium text-muted-brown">
            Jumlah Transaksi
          </p>
          <p className="font-serif text-[17px] sm:text-xl lg:text-2xl font-bold text-dark-brown tabular-nums mt-2 sm:mt-3">
            {filteredCount}
          </p>
          <p className="text-[11px] sm:text-xs text-muted-brown mt-1.5 tabular-nums">
            {paidCount} lunas · {unpaidCount} belum
          </p>
        </div>
      </div>

      {/* Interactive Period Summary Strip */}
      <div className="bg-white rounded-2xl border border-soft-beige card-shadow overflow-hidden">
        <div className="px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between gap-2">
          <h3 className="font-serif text-base sm:text-lg font-semibold text-dark-brown">
            Ringkasan Penjualan
          </h3>
          {periodFilter !== 'all' && (
            <button
              type="button"
              onClick={() => onPeriodChange('all')}
              className="text-xs font-medium text-muted-brown hover:text-dark-brown underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Reset filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-soft-beige/70">
          {(
            [
              { id: 'daily', label: 'Hari Ini', value: daily },
              { id: 'weekly', label: 'Minggu Ini', value: weekly },
              { id: 'monthly', label: 'Bulan Ini', value: monthly },
              { id: 'yearly', label: 'Tahun Ini', value: yearly },
            ] as { id: PeriodFilter; label: string; value: number }[]
          ).map((item, idx) => {
            const isActive = periodFilter === item.id;
            const borderClass =
              idx === 0
                ? 'border-b border-r lg:border-b-0'
                : idx === 1
                ? 'border-b lg:border-b-0 lg:border-r'
                : idx === 2
                ? 'border-r'
                : '';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onPeriodChange(isActive ? 'all' : item.id)}
                className={`text-left px-4 sm:px-6 py-3.5 sm:py-4 border-soft-beige/70 transition-colors cursor-pointer min-w-0 ${borderClass} ${
                  isActive ? 'bg-cream/80' : 'hover:bg-cream/40'
                }`}
              >
                <p className="text-[11px] sm:text-xs text-muted-brown">
                  {item.label}
                </p>
                <p className="font-serif text-base sm:text-xl font-semibold text-dark-brown mt-0.5 tabular-nums truncate">
                  {formatRp(item.value)}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Multi-column Analytics Row: 8/4 on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-6 items-stretch w-full min-w-0">
        <div className="lg:col-span-8 bg-white rounded-2xl p-4 sm:p-6 border border-soft-beige card-shadow flex flex-col min-w-0 max-w-full overflow-hidden box-border">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-3 mb-4 min-w-0">
            <h3 className="font-serif text-base sm:text-lg font-semibold text-dark-brown leading-snug">
              Grafik Pemasukan &amp; Pengeluaran
            </h3>
            <span className="text-xs text-muted-brown whitespace-nowrap shrink-0">
              6 Bulan Terakhir
            </span>
          </div>
          <div className="flex-1 flex items-center min-w-0 max-w-full overflow-hidden">
            <FinanceChart
              transactions={transactions}
              expenses={expenses}
              bodyFont={bodyFont}
            />
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl p-4 sm:p-6 border border-soft-beige card-shadow flex flex-col min-w-0">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h3 className="font-serif text-base sm:text-lg font-semibold text-dark-brown truncate">
              Transaksi Terbaru
            </h3>
            <button
              type="button"
              onClick={onViewAllTransactions}
              className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-brown hover:text-dark-brown cursor-pointer whitespace-nowrap shrink-0"
            >
              Semua
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentTx.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
              <p className="text-sm text-muted-brown mb-3">
                {searchQuery
                  ? 'Tidak ada transaksi yang cocok.'
                  : 'Belum ada transaksi tercatat.'}
              </p>
              {!searchQuery && (
                <button
                  type="button"
                  onClick={onNewTransaction}
                  className="text-xs font-semibold text-dark-brown underline underline-offset-4 cursor-pointer"
                >
                  Catat transaksi pertama
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-soft-beige/70 flex-1 overflow-y-auto max-h-80 pr-0.5">
              {recentTx.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onOpenInvoice(t)}
                  title="Klik untuk membuka invoice"
                  className="w-full text-left flex items-center justify-between py-3 first:pt-1 last:pb-1 gap-3 hover:bg-cream/40 -mx-1 px-1 rounded-lg transition-colors cursor-pointer min-w-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-dark-brown truncate">
                      {t.productName}
                    </p>
                    <p className="text-xs text-muted-brown mt-0.5 truncate tabular-nums">
                      {t.customer || 'Pelanggan'} · {t.date}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-dark-brown tabular-nums">
                      {formatRp(t.total)}
                    </p>
                    <p
                      className={`text-xs font-medium mt-0.5 ${
                        t.status === 'Lunas'
                          ? 'text-emerald-800'
                          : 'text-amber-800'
                      }`}
                    >
                      {t.status}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
