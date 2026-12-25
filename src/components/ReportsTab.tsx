import { useMemo, useState } from 'react';
import { MinusCircle, Trash2, X } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  formatRp,
  getTodayISO,
  PAYMENT_METHODS,
} from '../constants';
import type {
  Expense,
  ExpenseCategory,
  ReportSubTab,
  Transaction,
} from '../types';
import { ConfirmDialog } from './ConfirmDialog';

interface ReportsTabProps {
  transactions: Transaction[];
  expenses: Expense[];
  onSaveExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
}

export function ReportsTab({
  transactions,
  expenses,
  onSaveExpense,
  onDeleteExpense,
}: ReportsTabProps) {
  const [subTab, setSubTab] = useState<ReportSubTab>('profit');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);

  const [category, setCategory] = useState<ExpenseCategory>('Biaya Operasional');
  const [date, setDate] = useState(getTodayISO());
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');

  const {
    omzet,
    hpp,
    ops,
    grossProfit,
    netProfit,
    byMethod,
    byProduct,
    byDate,
    sortedExpenses,
  } = useMemo(() => {
    const paidTx = transactions.filter((t) => t.status === 'Lunas');
    const totalOmzet = paidTx.reduce((s, t) => s + t.total, 0);
    const totalHpp = paidTx.reduce((s, t) => s + t.unitCost * t.qty, 0);
    const totalOps = expenses.reduce((s, e) => s + e.amount, 0);

    const methodMap: Record<string, number> = {};
    PAYMENT_METHODS.forEach((m) => {
      methodMap[m] = 0;
    });
    paidTx.forEach((t) => {
      methodMap[t.method] = (methodMap[t.method] || 0) + t.total;
    });

    const productMap: Record<string, number> = {};
    paidTx.forEach((t) => {
      productMap[t.productName] = (productMap[t.productName] || 0) + t.total;
    });

    const dateMap: Record<string, number> = {};
    paidTx.forEach((t) => {
      dateMap[t.date] = (dateMap[t.date] || 0) + t.total;
    });

    return {
      omzet: totalOmzet,
      hpp: totalHpp,
      ops: totalOps,
      grossProfit: totalOmzet - totalHpp,
      netProfit: totalOmzet - totalHpp - totalOps,
      byMethod: Object.entries(methodMap),
      byProduct: Object.entries(productMap).sort((a, b) => b[1] - a[1]),
      byDate: Object.entries(dateMap).sort((a, b) => b[0].localeCompare(a[0])),
      sortedExpenses: [...expenses].sort((a, b) => b.date.localeCompare(a.date)),
    };
  }, [transactions, expenses]);

  const openExpenseModal = () => {
    setCategory('Biaya Operasional');
    setDate(getTodayISO());
    setAmount('');
    setDesc('');
    setModalOpen(true);
  };

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveExpense({
      id: 'e_' + Date.now(),
      category,
      date,
      amount: Math.max(1, Number(amount) || 0),
      desc: desc.trim(),
    });
    setModalOpen(false);
  };

  return (
    <section className="animate-fade space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-muted-brown mb-1">
            Analisis Otomatis
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-dark-brown">
            Laporan Keuangan
          </h2>
        </div>
        <button
          type="button"
          onClick={openExpenseModal}
          className="inline-flex items-center justify-center gap-2 bg-dark-brown text-cream px-5 py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <MinusCircle className="w-4 h-4" />
          Catat Pengeluaran
        </button>
      </div>

      {/* Sub-navigation Reports */}
      <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-soft-beige w-fit">
        {(
          [
            { id: 'profit', label: 'Laporan Keuntungan' },
            { id: 'income', label: 'Laporan Pemasukan' },
            { id: 'expense', label: 'Laporan Pengeluaran' },
          ] as { id: ReportSubTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition cursor-pointer whitespace-nowrap ${
              subTab === tab.id
                ? 'bg-dark-brown text-cream'
                : 'text-dark-brown hover:bg-cream'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Profit Report */}
      {subTab === 'profit' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-6 border border-soft-beige card-shadow">
              <p className="text-xs font-medium text-muted-brown">
                Total Omzet (Lunas)
              </p>
              <p className="font-serif text-2xl font-bold text-dark-brown mt-2 tabular-nums">
                {formatRp(omzet)}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-soft-beige card-shadow">
              <p className="text-xs font-medium text-muted-brown">
                Total Modal (HPP)
              </p>
              <p className="font-serif text-2xl font-bold text-dark-brown mt-2 tabular-nums">
                {formatRp(hpp)}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-soft-beige card-shadow">
              <p className="text-xs font-medium text-muted-brown">
                Pengeluaran Operasional
              </p>
              <p className="font-serif text-2xl font-bold text-dark-brown mt-2 tabular-nums">
                {formatRp(ops)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-cream rounded-2xl p-6 border border-soft-beige">
              <p className="text-xs font-medium text-muted-brown">
                Keuntungan Kotor (Omzet − HPP)
              </p>
              <p className="font-serif text-3xl font-bold text-dark-brown mt-2 tabular-nums">
                {formatRp(grossProfit)}
              </p>
            </div>
            <div className="bg-dark-brown text-cream rounded-2xl p-6 card-shadow">
              <p className="text-xs font-medium text-soft-beige">
                Keuntungan Bersih (Omzet − HPP − Pengeluaran)
              </p>
              <p className="font-serif text-3xl font-bold mt-2 tabular-nums">
                {formatRp(netProfit)}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-soft-beige card-shadow">
            <h3 className="font-serif text-lg font-semibold text-dark-brown mb-3">
              Rumus Perhitungan Otomatis
            </h3>
            <p className="text-sm text-muted-brown leading-relaxed">
              <span className="font-semibold text-dark-brown">
                Keuntungan Kotor
              </span>{' '}
              = Total Omzet Penjualan (Lunas) − Total Harga Pokok Penjualan (HPP /
              Modal Produk)
              <br />
              <span className="font-semibold text-dark-brown">
                Keuntungan Bersih
              </span>{' '}
              = Omzet − HPP − Total Pengeluaran Operasional
            </p>
          </div>
        </div>
      )}

      {/* Income Report */}
      {subTab === 'income' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-soft-beige card-shadow">
              <h3 className="font-serif text-lg font-semibold text-dark-brown mb-4">
                Pemasukan per Metode Pembayaran
              </h3>
              <div className="divide-y divide-soft-beige/70">
                {byMethod.map(([method, val]) => (
                  <div
                    key={method}
                    className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                  >
                    <span className="text-sm font-medium text-dark-brown">
                      {method}
                    </span>
                    <span className="font-semibold text-dark-brown tabular-nums">
                      {formatRp(val)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-soft-beige card-shadow">
              <h3 className="font-serif text-lg font-semibold text-dark-brown mb-4">
                Pemasukan per Produk
              </h3>
              {byProduct.length === 0 ? (
                <p className="text-sm text-muted-brown">
                  Belum ada pemasukan lunas.
                </p>
              ) : (
                <div className="divide-y divide-soft-beige/70 max-h-72 overflow-y-auto pr-1">
                  {byProduct.map(([name, val]) => (
                    <div
                      key={name}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0 gap-3"
                    >
                      <span className="text-sm text-dark-brown truncate">
                        {name}
                      </span>
                      <span className="font-semibold text-dark-brown shrink-0 tabular-nums">
                        {formatRp(val)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-soft-beige card-shadow">
            <h3 className="font-serif text-lg font-semibold text-dark-brown mb-4">
              Rincian Pemasukan per Tanggal
            </h3>
            {byDate.length === 0 ? (
              <p className="text-sm text-muted-brown">
                Belum ada data pemasukan.
              </p>
            ) : (
              <div className="divide-y divide-soft-beige/60 max-h-80 overflow-y-auto pr-1">
                {byDate.map(([dt, val]) => (
                  <div
                    key={dt}
                    className="flex items-center justify-between py-3 first:pt-0 last:pb-0 text-sm"
                  >
                    <span className="text-muted-brown tabular-nums">{dt}</span>
                    <span className="font-semibold text-dark-brown tabular-nums">
                      {formatRp(val)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Expense Report */}
      {subTab === 'expense' && (
        <div className="bg-white rounded-2xl border border-soft-beige card-shadow overflow-hidden">
          <div className="p-5 border-b border-soft-beige flex items-center justify-between gap-3">
            <h3 className="font-serif text-lg font-semibold text-dark-brown">
              Daftar Pengeluaran
            </h3>
            <span className="text-xs font-semibold text-dark-brown tabular-nums whitespace-nowrap">
              Total: {formatRp(ops)}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cream/60 border-b border-soft-beige text-xs font-semibold text-muted-brown">
                  <th className="py-3.5 px-5 whitespace-nowrap">Tanggal</th>
                  <th className="py-3.5 px-5 whitespace-nowrap">Kategori</th>
                  <th className="py-3.5 px-5 whitespace-nowrap">Keterangan</th>
                  <th className="py-3.5 px-5 text-right whitespace-nowrap">Nominal</th>
                  <th className="py-3.5 px-5 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-soft-beige/60 text-sm">
                {sortedExpenses.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-8 text-center text-muted-brown"
                    >
                      Belum ada catatan pengeluaran.
                    </td>
                  </tr>
                ) : (
                  sortedExpenses.map((e) => (
                    <tr key={e.id} className="hover:bg-cream/30 transition">
                      <td className="py-3.5 px-5 text-muted-brown whitespace-nowrap tabular-nums">
                        {e.date}
                      </td>
                      <td className="py-3.5 px-5 text-dark-brown whitespace-nowrap">
                        {e.category}
                      </td>
                      <td className="py-3.5 px-5 text-dark-brown min-w-[200px]">
                        {e.desc}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-dark-brown text-right whitespace-nowrap tabular-nums">
                        {formatRp(e.amount)}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          aria-label={`Hapus pengeluaran ${e.desc}`}
                          onClick={() => setDeleteTarget(e)}
                          className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 bg-dark-brown/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl w-full max-w-md max-h-[90dvh] overflow-y-auto shadow-2xl border border-soft-beige animate-fade">
            <div className="p-6 border-b border-soft-beige flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-dark-brown">
                Catat Pengeluaran
              </h3>
              <button
                type="button"
                aria-label="Tutup modal pengeluaran"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full hover:bg-cream text-muted-brown cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveExpense} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                  Kategori Pengeluaran *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                  className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm focus:outline-none focus:border-dark-brown"
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                  Tanggal *
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm focus:outline-none focus:border-dark-brown"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                  Nominal (Rp) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm tabular-nums focus:outline-none focus:border-dark-brown"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                  Keterangan *
                </label>
                <textarea
                  rows={2}
                  required
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Contoh: Pembelian pita satin & kertas wrap"
                  className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm focus:outline-none focus:border-dark-brown"
                />
              </div>
              <div className="pt-3 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-soft-beige text-sm font-medium text-dark-brown hover:bg-cream transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-dark-brown text-cream text-sm font-medium hover:opacity-90 transition cursor-pointer"
                >
                  Simpan Pengeluaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Hapus Pengeluaran?"
          description={`Catatan pengeluaran "${deleteTarget.desc}" (${formatRp(
            deleteTarget.amount
          )}) akan dihapus permanen.`}
          onConfirm={() => {
            onDeleteExpense(deleteTarget.id);
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </section>
  );
}
