import { useEffect, useState } from 'react';
import {
  Download,
  Image as ImageIcon,
  RotateCcw,
  Save,
  Store,
  Type,
  Upload,
  UploadCloud,
} from 'lucide-react';
import {
  BODY_FONTS,
  DEFAULT_LOGO_DATA_URL,
  HEADING_FONTS,
} from '../constants';
import type { AppData, FontSettings, StoreInfo } from '../types';

interface SettingsTabProps {
  logo: string;
  fonts: FontSettings;
  storeInfo: StoreInfo;
  appData: AppData;
  onUpdateLogo: (dataUrl: string) => boolean;
  onResetLogo: () => void;
  onChangeFonts: (fonts: FontSettings) => void;
  onResetFonts: () => void;
  onSaveStoreInfo: (info: StoreInfo) => void;
  onImportData: (data: AppData) => void;
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

export function SettingsTab({
  logo,
  fonts,
  storeInfo,
  appData,
  onUpdateLogo,
  onResetLogo,
  onChangeFonts,
  onResetFonts,
  onSaveStoreInfo,
  onImportData,
  onNotify,
}: SettingsTabProps) {
  const [dragging, setDragging] = useState(false);
  const [storeName, setStoreName] = useState(storeInfo.name);
  const [storeWa, setStoreWa] = useState(storeInfo.wa);
  const [storeAddress, setStoreAddress] = useState(storeInfo.address);
  const [storeFooter, setStoreFooter] = useState(storeInfo.footer);

  useEffect(() => {
    setStoreName(storeInfo.name);
    setStoreWa(storeInfo.wa);
    setStoreAddress(storeInfo.address);
    setStoreFooter(storeInfo.footer);
  }, [storeInfo]);

  const processLogoFile = (file?: File | null) => {
    if (!file || !file.type.startsWith('image/')) {
      onNotify('Harap pilih file gambar (PNG, JPG, WebP, atau SVG)', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (evt) => {
      const dataUrl = String(evt.target?.result || '');
      const saved = onUpdateLogo(dataUrl);
      if (saved) {
        onNotify('Logo berhasil diperbarui di seluruh aplikasi!');
      } else {
        onNotify(
          'Ukuran gambar terlalu besar untuk disimpan. Gunakan file < 1.5MB.',
          'error'
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleStoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveStoreInfo({
      name: storeName.trim() || 'amoura.bloome',
      wa: storeWa.trim(),
      address: storeAddress.trim(),
      footer: storeFooter.trim(),
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(appData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `amoura-bloome-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onNotify('Cadangan data berhasil diunduh');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(String(evt.target?.result || '')) as Partial<AppData>;
        if (
          !Array.isArray(parsed.products) ||
          !Array.isArray(parsed.transactions) ||
          !Array.isArray(parsed.expenses)
        ) {
          onNotify('Format file cadangan tidak valid.', 'error');
          return;
        }
        onImportData({
          products: parsed.products,
          transactions: parsed.transactions,
          expenses: parsed.expenses,
        });
      } catch {
        onNotify('Gagal membaca file cadangan JSON.', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <section className="animate-fade space-y-6">
      <div>
        <p className="text-xs font-medium text-muted-brown mb-1">
          Kustomisasi Brand &amp; Aplikasi
        </p>
        <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-dark-brown">
          Pengaturan
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Brand Logo */}
        <div className="bg-white rounded-2xl p-6 border border-soft-beige card-shadow flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-cream flex items-center justify-center text-dark-brown shrink-0">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-semibold text-dark-brown">
                  Logo Brand
                </h3>
                <p className="text-xs text-muted-brown">
                  Sinkronisasi otomatis ke Login, Sidebar, Header &amp; Invoice
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-cream/50">
              <div className="w-28 h-28 rounded-full bg-white border-2 border-soft-beige flex items-center justify-center overflow-hidden shrink-0">
                <img
                  src={logo || DEFAULT_LOGO_DATA_URL}
                  alt="Preview Logo"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_LOGO_DATA_URL;
                  }}
                />
              </div>
              <div className="text-center sm:text-left space-y-1.5 flex-1">
                <p className="text-sm font-medium text-dark-brown">
                  Unggah Gambar Logo Baru
                </p>
                <p className="text-xs text-muted-brown leading-relaxed">
                  Mendukung format PNG, JPG, WebP, atau SVG. Ukuran yang
                  disarankan 1:1 (persegi) agar tampil rapi.
                </p>
              </div>
            </div>

            <label
              htmlFor="logo-file-input"
              onDragEnter={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setDragging(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                processLogoFile(e.dataTransfer.files[0]);
              }}
              className={`mt-4 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-6 cursor-pointer transition text-center ${
                dragging
                  ? 'border-dark-brown bg-cream'
                  : 'border-soft-beige hover:border-dark-brown bg-cream/30 hover:bg-cream/60'
              }`}
            >
              <UploadCloud className="w-8 h-8 text-muted-brown mb-2" />
              <span className="text-sm font-semibold text-dark-brown">
                Klik untuk pilih logo baru atau seret file ke sini
              </span>
              <span className="text-xs text-muted-brown mt-1">
                Tersimpan otomatis di perangkat Anda
              </span>
              <input
                id="logo-file-input"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="hidden"
                onChange={(e) => {
                  processLogoFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-soft-beige/60">
            <label
              htmlFor="logo-file-input"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-dark-brown text-cream px-4 py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              Pilih Logo Baru
            </label>
            <button
              type="button"
              onClick={onResetLogo}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-soft-beige text-sm font-medium text-dark-brown hover:bg-cream transition cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Reset ke Default
            </button>
          </div>
        </div>

        {/* Typography */}
        <div className="bg-white rounded-2xl p-6 border border-soft-beige card-shadow flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-cream flex items-center justify-center text-dark-brown shrink-0">
                <Type className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-semibold text-dark-brown">
                  Tipografi &amp; Font
                </h3>
                <p className="text-xs text-muted-brown">
                  Ubah tampilan huruf dashboard secara langsung
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="font-heading-select"
                className="block text-xs font-semibold text-muted-brown mb-1.5"
              >
                Font Judul (Heading)
              </label>
              <select
                id="font-heading-select"
                value={fonts.heading}
                onChange={(e) =>
                  onChangeFonts({ ...fonts, heading: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm text-dark-brown focus:outline-none focus:border-dark-brown"
              >
                {HEADING_FONTS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="font-body-select"
                className="block text-xs font-semibold text-muted-brown mb-1.5"
              >
                Font Isi (Body)
              </label>
              <select
                id="font-body-select"
                value={fonts.body}
                onChange={(e) =>
                  onChangeFonts({ ...fonts, body: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm text-dark-brown focus:outline-none focus:border-dark-brown"
              >
                {BODY_FONTS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-5 rounded-2xl bg-cream/60 space-y-2">
              <p className="text-xs font-semibold text-muted-brown">
                Pratinjau Tipografi
              </p>
              <h4 className="font-serif text-2xl font-bold text-dark-brown">
                amoura.bloome — Floral Studio
              </h4>
              <p className="text-sm text-dark-brown/80 leading-relaxed">
                Setiap rangkaian bunga dibuat dengan penuh cinta untuk momen
                istimewa Anda. Perubahan font di atas langsung diterapkan ke
                seluruh dashboard, menu, dan invoice.
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-soft-beige/60">
            <button
              type="button"
              onClick={onResetFonts}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-soft-beige text-sm font-medium text-dark-brown hover:bg-cream transition cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Font Default
            </button>
          </div>
        </div>
      </div>

      {/* Store Info */}
      <div className="bg-white rounded-2xl p-6 border border-soft-beige card-shadow">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-cream flex items-center justify-center text-dark-brown shrink-0">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-semibold text-dark-brown">
              Informasi Toko (untuk Invoice)
            </h3>
            <p className="text-xs text-muted-brown">
              Ditampilkan otomatis saat Anda mencetak atau mengirim Invoice
            </p>
          </div>
        </div>
        <form
          onSubmit={handleStoreSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div>
            <label className="block text-xs font-semibold text-muted-brown mb-1.5">
              Nama Toko
            </label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm text-dark-brown focus:outline-none focus:border-dark-brown"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-brown mb-1.5">
              Nomor WhatsApp Toko
            </label>
            <input
              type="text"
              value={storeWa}
              onChange={(e) => setStoreWa(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm text-dark-brown focus:outline-none focus:border-dark-brown"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-muted-brown mb-1.5">
              Alamat Toko
            </label>
            <input
              type="text"
              value={storeAddress}
              onChange={(e) => setStoreAddress(e.target.value)}
              placeholder="Jl. Contoh No. 12, Kota"
              className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm text-dark-brown focus:outline-none focus:border-dark-brown"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-muted-brown mb-1.5">
              Catatan Kaki Invoice
            </label>
            <input
              type="text"
              value={storeFooter}
              onChange={(e) => setStoreFooter(e.target.value)}
              placeholder="Terima kasih telah berbelanja di amoura.bloome!"
              className="w-full px-4 py-2.5 rounded-xl bg-cream/50 border border-soft-beige text-sm text-dark-brown focus:outline-none focus:border-dark-brown"
            />
          </div>
          <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-soft-beige/60">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-soft-beige text-xs font-medium text-dark-brown hover:bg-cream transition cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Ekspor Backup JSON
              </button>
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-soft-beige text-xs font-medium text-dark-brown hover:bg-cream transition cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" />
                Impor Backup JSON
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={handleImportJson}
                />
              </label>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-dark-brown text-cream px-6 py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition cursor-pointer whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              Simpan Informasi Toko
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
