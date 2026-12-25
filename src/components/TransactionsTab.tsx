import { useEffect, useMemo, useState } from 'react';
import { FileText, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { formatRp, getTodayISO, PAYMENT_METHODS } from '../constants';
import type {
  PaymentMethod,
  PaymentStatus,
  Product,
  Transaction,
} from '../types';
import { ConfirmDialog } from './ConfirmDialog';

interface TransactionsTabProps {
  products: Product[];
  transactions: Transaction[];
  modalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onSaveTransaction: (tx: Transaction, isEdit: boolean) => void;
  onToggleStatus: (id: string) => void;
  onDeleteTransaction: (id: string) => void;
  onOpenInvoice: (tx: Transaction) => void;
  onWarn: (message: string) => void;
  externalSearch?: string;
}

interface TxFormState {
  id: string;
  productId: string;
  qty: string;
  discount: string;
  date: string;
  method: PaymentMethod;
  customer: string;
  status: PaymentStatus;
}

export function TransactionsTab({
  products,
  transactions,
  modalOpen,
  onOpenModal,
  onCloseModal,
  onSaveTransaction,
  onToggleStatus,
  onDeleteTransaction,
  onOpenInvoice,
  onWarn,
  externalSearch = '',
}: TransactionsTabProps) {
  const [search, setSearch] = useState(externalSearch);
  const [statusFilter, setStatusFilter] = useState<'ALL' | PaymentStatus>('ALL');
  const [methodFilter, setMethodFilter] = useState<'ALL' | PaymentMethod>('ALL');
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);

  useEffect(() => {
    setSearch(externalSearch);
  }, [externalSearch]);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status === 'Aktif'),
    [products]
  );

  const [form, setForm] = useState<TxFormState>({
    id: '',
    productId: '',
    qty: '1',
    discount: '0',
    date: getTodayISO(),
    method: 'Cash',
    customer: '',
    status: 'Lunas',
  });

  const openNewTx = () => {
    if (activeProducts.length === 0) {
      onWarn('Tambahkan produk aktif terlebih dahulu!');
      return;
    }
    setForm({
      id: '',
      productId: activeProducts[0].id,
      qty: '1',
      discount: '0',
      date: getTodayISO(),
      method: 'Cash',
      customer: '',
      status: 'Lunas',
    });
    onOpenModal();
  };

  const openEditTx = (tx: Transaction) => {
    setForm({
      id: tx.id,
      productId: tx.productId,
      qty: String(tx.qty),
      discount: String(tx.discount || 0),
      date: tx.date,
      method: tx.method,
      customer: tx.customer || '',
      status: tx.status,
    });
    onOpenModal();
  };

  const filteredTx = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((t) => {
        const matchSearch =
          !q ||
          t.productName.toLowerCase().includes(q) ||
          (t.customer || '').toLowerCase().includes(q);
        const matchStatus = statusFilter === 'ALL' || t.status === statusFilter;
        const matchMethod = methodFilter === 'ALL' || t.method === methodFilter;
        return matchSearch && matchStatus && matchMethod;
      });
  }, [transactions, search, statusFilter, methodFilter]);

  const selectedProduct =
    products.find((p) => p.id === form.productId) || activeProducts[0];
  const existingTx = form.id
    ? transactions.find((t) => t.id === form.id)
    : undefined;

  const effectiveUnitPrice = selectedProduct
    ? selectedProduct.price
    : existingTx?.unitPrice || 0;
  const effectiveUnitCost = selectedProduct
    ? selectedProduct.cost
    : existingTx?.unitCost || 0;
  const qtyNum = Math.max(0, Number(form.qty) || 0);
  const discNum = Math.max(0, Number(form.discount) || 0);
  const totalPreview = Math.max(0, effectiveUnitPrice * qtyNum - discNum);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct && !existingTx) return;
    const isEdit = Boolean(form.id);
    const finalQty = Math.max(1, Number(form.qty) || 1);
    const finalDisc = Math.max(0, Number(form.discount) || 0);
    const finalTotal = Math.max(0, effectiveUnitPrice * finalQty - finalDisc);

    const payload: Transaction = {
      id: form.id || 't_' + Date.now(),
      date: form.date,
      customer: form.customer.trim(),
      productId: selectedProduct ? selectedProduct.id : existingTx!.productId,
      productName: selectedProduct ? selectedProduct.name : existingTx!.productName,
      qty: finalQty,
      unitPrice: effectiveUnitPrice,
      unitCost: effectiveUnitCost,
      discount: finalDisc,
      total: finalTotal,
      method: form.method,
      status: form.status,
    };

    onSaveTransaction(payload, isEdit);
    onCloseModal();
  };

  return (
    <section className="animate-fade space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-muted-brown mb-1">
            Pencatatan Penjualan
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-dark-brown">
            Manajemen Transaksi
          </h2>
        </div>
        <button
          type="button"
          onClick={openNewTx}
          className="inline-flex items-center justify-center gap-2 bg-dark-brown text-cream px-5 py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah Transaksi
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-soft-beige card-shadow flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted-brown absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama pelanggan atau produk..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/60 border border-soft-beige text-sm text-dark-brown placeholder-muted-brown focus:outline-none focus:border-dark-brown"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | PaymentStatus)}
          className="px-4 py-2.5 rounded-xl bg-cream/60 border border-soft-beige text-sm text-dark-brown focus:outline-none focus:border-dark-brown"
        >
          <option value="ALL">Semua Status</option>
          <option value="Lunas">Lunas</option>
          <option value="Belum Lunas">Belum Lunas</option>
        </select>
        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value as 'ALL' | PaymentMethod)}
          className="px-4 py-2.5 rounded-xl bg-cream/60 border border-soft-beige text-sm text-dark-brown focus:outline-none focus:border-dark-brown"
        >
          <option value="ALL">Semua Metode</option>
          {PAYMENT_METHODS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {/* Mobile Transaction Cards (< 768px) */}
      <div className="md:hidden space-y-3">
        {filteredTx.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-soft-beige text-sm text-muted-brown">
            Belum ada transaksi yang sesuai.
          </div>
        ) : (
          filteredTx.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl p-4 border border-soft-beige card-shadow space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-dark-brown truncate">
                    {t.productName}
                  </p>
                  <p className="text-xs text-muted-brown mt-0.5 tabular-nums">
                    {t.customer || 'Pelanggan'} · {t.date}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleStatus(t.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    t.status === 'Lunas'
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {t.status}
                </button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-soft-beige/70 text-xs">
                <span className="text-muted-brown tabular-nums">
                  {t.qty}× · {t.method}
                </span>
                <span className="font-serif text-base font-bold text-dark-brown tabular-nums">
                  {formatRp(t.total)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenInvoice(t)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-cream text-dark-brown text-xs font-medium hover:bg-soft-beige transition cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Invoice
                </button>
                <button
                  type="button"
                  onClick={() => openEditTx(t)}
                  aria-label={`Edit transaksi ${t.productName}`}
                  className="px-3 py-2 rounded-xl border border-soft-beige text-dark-brown hover:bg-cream transition cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(t)}
                  aria-label={`Hapus transaksi ${t.productName}`}
                  className="px-3 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Tablet & Desktop Transactions Table (>= 768px) */}
      <div className="hidden md:block bg-white rounded-2xl border border-soft-beige card-shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-cream/60 border-b border-soft-beige text-xs font-semibold text-muted-brown">
                <th className="py-3.5 px-3 lg:px-5 whitespace-nowrap">Tanggal</th>
                <th className="py-3.5 px-3 lg:px-5 whitespace-nowrap">Pelanggan</th>
                <th className="py-3.5 px-3 lg:px-5 whitespace-nowrap">Produk / Jasa</th>
                <th className="py-3.5 px-2.5 lg:px-4 text-center whitespace-nowrap">Qty</th>
                <th className="py-3.5 px-3 lg:px-5 text-right whitespace-nowrap">Total Bayar</th>
                <th className="py-3.5 px-3 lg:px-4 whitespace-nowrap hidden lg:table-cell">Metode</th>
                <th className="py-3.5 px-3 lg:px-4 whitespace-nowrap">Status</th>
                <th className="py-3.5 px-3 lg:px-5 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-soft-beige/60 text-sm">
              {filteredTx.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-muted-brown"
                  >
                    Belum ada transaksi yang sesuai.
                  </td>
                </tr>
              ) : (
                filteredTx.map((t) => (
                  <tr key={t.id} className="hover:bg-cream/30 transition">
                    <td className="py-3.5 px-3 lg:px-5 whitespace-nowrap text-muted-brown tabular-nums text-xs lg:text-sm">
                      {t.date}
                    </td>
                    <td className="py-3.5 px-3 lg:px-5 font-medium text-dark-brown whitespace-nowrap">
                      {t.customer || '-'}
                    </td>
                    <td className="py-3.5 px-3 lg:px-5 text-dark-brown max-w-[200px] lg:max-w-[240px] truncate">
                      {t.productName}
                    </td>
                    <td className="py-3.5 px-2.5 lg:px-4 text-center tabular-nums">
                      {t.qty}
                    </td>
                    <td className="py-3.5 px-3 lg:px-5 font-semibold text-dark-brown text-right whitespace-nowrap tabular-nums">
                      {formatRp(t.total)}
                    </td>
                    <td className="py-3.5 px-3 lg:px-4 text-muted-brown whitespace-nowrap hidden lg:table-cell">
                      {t.method}
                    </td>
                    <td className="py-3.5 px-3 lg:px-4 whitespace-nowrap">
                      <button
                        type="button"
                        title="Klik untuk ubah status pembayaran"
                        onClick={() => onToggleStatus(t.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                          t.status === 'Lunas'
                            ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                        }`}
                      >
                        {t.status}
                      </button>
                    </td>
                    <td className="py-3.5 px-3 lg:px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenInvoice(t)}
                          title="Lihat Invoice"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cream text-dark-brown text-xs font-medium hover:bg-soft-beige transition cursor-pointer whitespace-nowrap"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Invoice
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditTx(t)}
                          title="Edit Transaksi"
                          aria-label={`Edit transaksi ${t.productName}`}
                          className="p-1.5 rounded-lg text-dark-brown hover:bg-cream transition cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(t)}
                          title="Hapus Transaksi"
                          aria-label={`Hapus transaksi ${t.productName}`}
                          className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Transaction Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 bg-dark-brown/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90dvh] overflow-y-auto shadow-2xl border border-soft-beige animate-fade">
            <div className="p-6 border-b border-soft-beige flex items-center justify-between sticky top-0 bg-white z-10">
              <h3 className="font-serif text-2xl font-semibold text-dark-brown">
                {form.id ? 'Edit Transaksi' : 'Catat Transaksi Baru'}
              </h3>
              <button
                type="button"
                aria-label="Tutup modal transaksi"
                onClick={onCloseModal}
                className="p-2 rounded-full hover:bg-cream text-muted-brown cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                  Pilih Produk / Jasa *
                </label>
                <select
                  required
                  value={form.productId || activeProducts[0]?.id || ''}
                  onChange={(e) => setForm({ ...form, productId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm focus:outline-none focus:border-dark-brown"
                >
                  {activeProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatRp(p.price)}
                    </option>
                  ))}
                  {form.id &&
                    !activeProducts.some((p) => p.id === form.productId) &&
                    existingTx && (
                      <option value={existingTx.productId}>
                        {existingTx.productName} — {formatRp(existingTx.unitPrice)}
                      </option>
                    )}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                    Jumlah (Qty) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.qty}
                    onChange={(e) => setForm({ ...form, qty: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm tabular-nums focus:outline-none focus:border-dark-brown"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                    Diskon (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.discount}
                    onChange={(e) => setForm({ ...form, discount: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm tabular-nums focus:outline-none focus:border-dark-brown"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-cream flex items-center justify-between">
                <span className="text-sm font-medium text-muted-brown">
                  Total Pembayaran:
                </span>
                <span className="font-serif text-2xl font-bold text-dark-brown tabular-nums">
                  {formatRp(totalPreview)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                    Tanggal Transaksi *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm focus:outline-none focus:border-dark-brown"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                    Metode Pembayaran
                  </label>
                  <select
                    value={form.method}
                    onChange={(e) =>
                      setForm({ ...form, method: e.target.value as PaymentMethod })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm focus:outline-none focus:border-dark-brown"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                    Nama Pelanggan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={form.customer}
                    onChange={(e) => setForm({ ...form, customer: e.target.value })}
                    placeholder="Contoh: Nadia"
                    className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm focus:outline-none focus:border-dark-brown"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                    Status Pembayaran
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as PaymentStatus })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm focus:outline-none focus:border-dark-brown"
                  >
                    <option value="Lunas">Lunas</option>
                    <option value="Belum Lunas">Belum Lunas</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={onCloseModal}
                  className="px-5 py-2.5 rounded-xl border border-soft-beige text-sm font-medium text-dark-brown hover:bg-cream transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-dark-brown text-cream text-sm font-medium hover:opacity-90 transition cursor-pointer"
                >
                  Simpan Transaksi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Hapus Transaksi?"
          description={`Transaksi "${deleteTarget.productName}" untuk ${
            deleteTarget.customer || 'Pelanggan'
          } (${formatRp(deleteTarget.total)}) akan dihapus permanen.`}
          onConfirm={() => {
            onDeleteTransaction(deleteTarget.id);
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </section>
  );
}
