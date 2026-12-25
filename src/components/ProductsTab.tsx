import { useEffect, useMemo, useState } from 'react';
import { Flower2, Plus, Search, Trash2, X } from 'lucide-react';
import { formatRp, PRODUCT_CATEGORIES } from '../constants';
import type { Product, ProductCategory, ProductStatus } from '../types';
import { ConfirmDialog } from './ConfirmDialog';

interface ProductsTabProps {
  products: Product[];
  onSaveProduct: (product: Product, isEdit: boolean) => void;
  onDeleteProduct: (id: string) => void;
  externalSearch?: string;
}

type SortOption = 'name' | 'price-asc' | 'price-desc' | 'margin-desc';

interface ProductFormState {
  id: string;
  name: string;
  category: ProductCategory;
  status: ProductStatus;
  desc: string;
  cost: string;
  price: string;
  image: string;
}

const EMPTY_FORM: ProductFormState = {
  id: '',
  name: '',
  category: 'Buket Bunga',
  status: 'Aktif',
  desc: '',
  cost: '',
  price: '',
  image: '',
};

function ProductImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-40 rounded-xl bg-cream border border-soft-beige/60 mb-4 flex flex-col items-center justify-center text-rose-bloom">
        <Flower2 className="w-10 h-10 mb-1" strokeWidth={1.6} />
        <span className="text-xs text-muted-brown font-serif italic">
          amoura.bloomé
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-40 object-cover rounded-xl mb-4 bg-cream"
    />
  );
}

export function ProductsTab({
  products,
  onSaveProduct,
  onDeleteProduct,
  externalSearch = '',
}: ProductsTabProps) {
  const [search, setSearch] = useState(externalSearch);
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ProductCategory>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  useEffect(() => {
    setSearch(externalSearch);
  }, [externalSearch]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.desc || '').toLowerCase().includes(q);
      const matchCat = categoryFilter === 'ALL' || p.category === categoryFilter;
      return matchSearch && matchCat;
    });

    const sorted = [...list];
    if (sortBy === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    if (sortBy === 'margin-desc') {
      sorted.sort((a, b) => b.price - b.cost - (a.price - a.cost));
    }
    return sorted;
  }, [products, search, categoryFilter, sortBy]);

  const openAddModal = () => {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setForm({
      id: product.id,
      name: product.name,
      category: product.category,
      status: product.status,
      desc: product.desc || '',
      cost: String(product.cost),
      price: String(product.price),
      image: product.image || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = Boolean(form.id);
    const payload: Product = {
      id: form.id || 'p_' + Date.now(),
      name: form.name.trim(),
      category: form.category,
      status: form.status,
      desc: form.desc.trim(),
      cost: Math.max(0, Number(form.cost) || 0),
      price: Math.max(0, Number(form.price) || 0),
      image: form.image.trim(),
    };
    onSaveProduct(payload, isEdit);
    setModalOpen(false);
  };

  const previewCost = Number(form.cost) || 0;
  const previewPrice = Number(form.price) || 0;
  const previewMargin = previewPrice - previewCost;
  const previewMarginPct =
    previewPrice > 0 ? Math.round((previewMargin / previewPrice) * 100) : 0;

  return (
    <section className="animate-fade space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-muted-brown mb-1">
            Katalog Produk &amp; Jasa
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-dark-brown">
            Daftar Harga
          </h2>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 bg-dark-brown text-cream px-5 py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah Produk / Jasa
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-soft-beige card-shadow flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted-brown absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama produk atau jasa..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/60 border border-soft-beige text-sm text-dark-brown placeholder-muted-brown focus:outline-none focus:border-dark-brown"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | ProductCategory)}
          className="px-4 py-2.5 rounded-xl bg-cream/60 border border-soft-beige text-sm text-dark-brown focus:outline-none focus:border-dark-brown"
        >
          <option value="ALL">Semua Kategori</option>
          {PRODUCT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="px-4 py-2.5 rounded-xl bg-cream/60 border border-soft-beige text-sm text-dark-brown focus:outline-none focus:border-dark-brown"
        >
          <option value="name">Urutkan: Nama</option>
          <option value="price-asc">Harga: Terendah</option>
          <option value="price-desc">Harga: Tertinggi</option>
          <option value="margin-desc">Margin Tertinggi</option>
        </select>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-soft-beige space-y-3">
          <p className="text-sm text-muted-brown">
            {products.length === 0
              ? 'Belum ada produk atau jasa di katalog Anda.'
              : 'Tidak ada produk yang cocok dengan pencarian atau filter.'}
          </p>
          {products.length === 0 && (
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 bg-dark-brown text-cream px-5 py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tambah Produk Pertama
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((p) => {
            const margin = p.price - p.cost;
            const marginPct = p.price > 0 ? Math.round((margin / p.price) * 100) : 0;
            return (
              <article
                key={p.id}
                className="bg-white rounded-2xl p-5 border border-soft-beige card-shadow flex flex-col justify-between"
              >
                <div>
                  <ProductImage src={p.image} alt={p.name} />
                  <div className="flex items-center gap-2 text-xs text-muted-brown">
                    <span>{p.category}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        p.status === 'Aktif'
                          ? 'font-medium text-emerald-800'
                          : 'font-medium text-stone-500'
                      }
                    >
                      {p.status}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-dark-brown mt-1.5">
                    {p.name}
                  </h3>
                  <p className="text-xs text-muted-brown mt-1 line-clamp-2 leading-relaxed">
                    {p.desc || '-'}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-soft-beige/70">
                  <div className="flex justify-between text-xs text-muted-brown mb-1">
                    <span>Modal (HPP)</span>
                    <span className="tabular-nums">{formatRp(p.cost)}</span>
                  </div>
                  <div className="flex justify-between items-baseline mb-2">
                    <span className="text-xs text-muted-brown">Harga Jual</span>
                    <span className="font-serif text-lg font-bold text-dark-brown tabular-nums">
                      {formatRp(p.price)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs py-2 border-t border-soft-beige/50 mb-3">
                    <span className="text-muted-brown">Margin Keuntungan</span>
                    <span className="font-semibold text-dark-brown tabular-nums">
                      {formatRp(margin)} ({marginPct}%)
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      className="flex-1 py-2 rounded-xl border border-soft-beige text-xs font-medium text-dark-brown hover:bg-cream transition cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus ${p.name}`}
                      onClick={() => setDeleteTarget(p)}
                      className="px-3 py-2 rounded-xl border border-rose-200 text-xs font-medium text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 bg-dark-brown/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90dvh] overflow-y-auto shadow-2xl border border-soft-beige animate-fade">
            <div className="p-6 border-b border-soft-beige flex items-center justify-between sticky top-0 bg-white z-10">
              <h3 className="font-serif text-2xl font-semibold text-dark-brown">
                {form.id ? 'Edit Produk / Jasa' : 'Tambah Produk / Jasa'}
              </h3>
              <button
                type="button"
                aria-label="Tutup modal produk"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full hover:bg-cream text-muted-brown cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                  Nama Produk / Jasa *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm focus:outline-none focus:border-dark-brown"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                    Kategori *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as ProductCategory })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm focus:outline-none focus:border-dark-brown"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as ProductStatus })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm focus:outline-none focus:border-dark-brown"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Tidak Aktif">Tidak Aktif</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                  Deskripsi
                </label>
                <textarea
                  rows={2}
                  value={form.desc}
                  onChange={(e) => setForm({ ...form, desc: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm focus:outline-none focus:border-dark-brown"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                    Harga Modal (HPP) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.cost}
                    onChange={(e) => setForm({ ...form, cost: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm tabular-nums focus:outline-none focus:border-dark-brown"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                    Harga Jual *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm tabular-nums focus:outline-none focus:border-dark-brown"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-cream flex items-center justify-between text-sm">
                <span className="text-muted-brown">Estimasi Margin Keuntungan:</span>
                <span className="font-semibold text-dark-brown tabular-nums">
                  {formatRp(previewMargin)} ({previewMarginPct}%)
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-brown mb-1.5">
                  URL Foto Produk (Opsional)
                </label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://..."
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
                  Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Hapus Produk?"
          description={`Produk "${deleteTarget.name}" akan dihapus dari daftar harga. Transaksi yang sudah tercatat tidak akan berubah.`}
          onConfirm={() => {
            onDeleteProduct(deleteTarget.id);
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </section>
  );
}
