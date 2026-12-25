import { Plus } from 'lucide-react';
import { formatRp, getTodayISO } from '../constants';
import type { Expense, Transaction } from '../types';
import { FinanceChart } from './FinanceChart';

interface DashboardTabProps {
  transactions: Transaction[];
  expenses: Expense[];
  bodyFont: string;
  onNewTransaction: () => void;
  onViewAllTransactions: () => void;
}

export function DashboardTab({
  transactions,
  expenses,
  bodyFont,
  onNewTransaction,
  onViewAllTransactions,
}: DashboardTabProps) {
  const paidTx = transactions.filter((t) => t.status === 'Lunas');
  const unpaidCount = transactions.length - paidTx.length;

  const totalIncome = paidTx.reduce((s, t) => s + t.total, 0);
  const totalHpp = paidTx.reduce((s, t) => s + t.unitCost * t.qty, 0);
  const totalExpense = expenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalIncome - totalHpp - totalExpense;

  const todayStr = getTodayISO();
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  let daily = 0;
  let weekly = 0;
  let monthly = 0;
  let yearly = 0;

  paidTx.forEach((t) => {
    const [yy, mm, dd] = t.date.split('-').map(Number);
    const d = new Date(yy, (mm || 1) - 1, dd || 1);
    if (t.date === todayStr) daily += t.total;
    if (d >= startOfWeek) weekly += t.total;
    if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
      monthly += t.total;
    }
    if (d.getFullYear() === now.getFullYear()) yearly += t.total;
  });

  const recentTx = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <section className="animate-fade space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-muted-brown mb-1">
            Ringkasan Bisnis
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-dark-brown">
            Dashboard Utama
          </h2>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onNewTransaction}
            className="inline-flex items-center gap-2 bg-dark-brown text-cream px-5 py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Transaksi Baru
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-soft-beige card-shadow">
          <p className="text-xs font-medium text-muted-brown mb-3">
            Total Pemasukan
          </p>
          <p className="font-serif text-2xl font-bold text-dark-brown tabular-nums">
            {formatRp(totalIncome)}
          </p>
          <p className="text-xs text-muted-brown mt-1.5">Dari transaksi lunas</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-soft-beige card-shadow">
          <p className="text-xs font-medium text-muted-brown mb-3">
            Total Pengeluaran
          </p>
          <p className="font-serif text-2xl font-bold text-dark-brown tabular-nums">
            {formatRp(totalExpense)}
          </p>
          <p className="text-xs text-muted-brown mt-1.5">Operasional &amp; bahan</p>
        </div>

        <div className="bg-dark-brown text-cream rounded-2xl p-5 card-shadow">
          <p className="text-xs font-medium text-soft-beige mb-3">
            Keuntungan Bersih
          </p>
          <p className="font-serif text-2xl font-bold tabular-nums">
            {formatRp(netProfit)}
          </p>
          <p className="text-xs text-soft-beige/85 mt-1.5">
            Omzet − HPP − Pengeluaran
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-soft-beige card-shadow">
          <p className="text-xs font-medium text-muted-brown mb-3">
            Jumlah Transaksi
          </p>
          <p className="font-serif text-2xl font-bold text-dark-brown tabular-nums">
            {transactions.length}
          </p>
          <p className="text-xs text-muted-brown mt-1.5 tabular-nums">
            {paidTx.length} lunas · {unpaidCount} belum lunas
          </p>
        </div>
      </div>

      {/* Period Summary */}
      <div className="bg-white rounded-2xl p-6 border border-soft-beige card-shadow">
        <h3 className="font-serif text-lg font-semibold text-dark-brown mb-4">
          Ringkasan Penjualan
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-soft-beige/70">
          <div className="py-3 lg:py-1 lg:pr-5">
            <p className="text-xs text-muted-brown">Hari Ini</p>
            <p className="font-serif text-xl font-semibold text-dark-brown mt-1 tabular-nums">
              {formatRp(daily)}
            </p>
          </div>
          <div className="py-3 lg:py-1 lg:px-5">
            <p className="text-xs text-muted-brown">Minggu Ini</p>
            <p className="font-serif text-xl font-semibold text-dark-brown mt-1 tabular-nums">
              {formatRp(weekly)}
            </p>
          </div>
          <div className="py-3 lg:py-1 lg:px-5">
            <p className="text-xs text-muted-brown">Bulan Ini</p>
            <p className="font-serif text-xl font-semibold text-dark-brown mt-1 tabular-nums">
              {formatRp(monthly)}
            </p>
          </div>
          <div className="py-3 lg:py-1 lg:pl-5">
            <p className="text-xs text-muted-brown">Tahun Ini</p>
            <p className="font-serif text-xl font-semibold text-dark-brown mt-1 tabular-nums">
              {formatRp(yearly)}
            </p>
          </div>
        </div>
      </div>

      {/* Chart & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-soft-beige card-shadow">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-serif text-lg font-semibold text-dark-brown">
              Grafik Pemasukan &amp; Pengeluaran
            </h3>
            <span className="text-xs text-muted-brown whitespace-nowrap shrink-0">
              6 Bulan Terakhir
            </span>
          </div>
          <FinanceChart
            transactions={transactions}
            expenses={expenses}
            bodyFont={bodyFont}
          />
        </div>

        <div className="bg-white rounded-2xl p-6 border border-soft-beige card-shadow flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="font-serif text-lg font-semibold text-dark-brown">
              Transaksi Terbaru
            </h3>
            <button
              type="button"
              onClick={onViewAllTransactions}
              className="text-xs font-medium text-muted-brown hover:text-dark-brown underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              Lihat Semua
            </button>
          </div>

          {recentTx.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
              <p className="text-sm text-muted-brown mb-3">
                Belum ada transaksi tercatat.
              </p>
              <button
                type="button"
                onClick={onNewTransaction}
                className="text-xs font-semibold text-dark-brown underline underline-offset-4 cursor-pointer"
              >
                Catat transaksi pertama
              </button>
            </div>
          ) : (
            <div className="divide-y divide-soft-beige/70 flex-1 overflow-y-auto max-h-72 pr-1">
              {recentTx.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0 gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-dark-brown truncate">
                      {t.productName}
                    </p>
                    <p className="text-xs text-muted-brown mt-0.5 truncate">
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
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
