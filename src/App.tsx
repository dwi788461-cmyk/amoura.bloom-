import { useCallback, useEffect, useState } from 'react';
import { DashboardTab } from './components/DashboardTab';
import { InvoiceModal } from './components/InvoiceModal';
import { LoginScreen } from './components/LoginScreen';
import { ProductsTab } from './components/ProductsTab';
import { ReportsTab } from './components/ReportsTab';
import { SettingsTab } from './components/SettingsTab';
import { MobileBottomNav, Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { Topbar } from './components/Topbar';
import { TransactionsTab } from './components/TransactionsTab';
import { DEFAULT_FONTS, DEFAULT_LOGO_DATA_URL } from './constants';
import { useViewportZoomLock } from './hooks/useViewportZoomLock';
import {
  clearFonts,
  clearLogo,
  loadAppData,
  loadAuth,
  loadFonts,
  loadLogo,
  loadStoreInfo,
  saveAppData,
  saveAuth,
  saveFonts,
  saveLogo,
  saveStoreInfo,
} from './storage';
import type {
  AppData,
  Expense,
  FontSettings,
  PeriodFilter,
  Product,
  StoreInfo,
  TabId,
  ToastItem,
  Transaction,
} from './types';

export default function App() {
  // Catatan: penguncian zoom diminta khusus untuk mode aplikasi internal/dashboard
  useViewportZoomLock();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => loadAuth());
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth >= 768 && window.innerWidth < 1024;
  });
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');
  const [globalSearch, setGlobalSearch] = useState('');

  const [appData, setAppData] = useState<AppData>(() => loadAppData());
  const [logo, setLogo] = useState<string>(() => loadLogo());
  const [fonts, setFonts] = useState<FontSettings>(() => loadFonts());
  const [storeInfo, setStoreInfo] = useState<StoreInfo>(() => loadStoreInfo());

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [invoiceTx, setInvoiceTx] = useState<Transaction | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' = 'success') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2800);
    },
    []
  );

  // Persist appData whenever it changes
  useEffect(() => {
    saveAppData(appData);
  }, [appData]);

  // Apply dynamic font CSS variables whenever fonts change
  useEffect(() => {
    document.documentElement.style.setProperty(
      '--font-heading',
      `'${fonts.heading}'`
    );
    document.documentElement.style.setProperty('--font-body', `'${fonts.body}'`);
  }, [fonts]);

  // Auth handlers
  const handleLoginSuccess = (username: string) => {
    saveAuth(true);
    setIsAuthenticated(true);
    showToast(`Selamat datang kembali, ${username}!`);
  };

  const handleLogout = () => {
    saveAuth(false);
    setIsAuthenticated(false);
    setMobileMenuOpen(false);
    setActiveTab('dashboard');
    showToast('Anda telah keluar');
  };

  // Product handlers
  const handleSaveProduct = (product: Product, isEdit: boolean) => {
    setAppData((prev) => ({
      ...prev,
      products: isEdit
        ? prev.products.map((p) => (p.id === product.id ? product : p))
        : [...prev.products, product],
    }));
    showToast(
      isEdit ? 'Produk berhasil diperbarui' : 'Produk baru berhasil ditambahkan'
    );
  };

  const handleDeleteProduct = (id: string) => {
    setAppData((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
    showToast('Produk telah dihapus');
  };

  // Transaction handlers
  const handleSaveTransaction = (tx: Transaction, isEdit: boolean) => {
    setAppData((prev) => ({
      ...prev,
      transactions: isEdit
        ? prev.transactions.map((t) => (t.id === tx.id ? tx : t))
        : [...prev.transactions, tx],
    }));
    showToast(
      isEdit ? 'Transaksi berhasil diperbarui' : 'Transaksi berhasil disimpan'
    );
  };

  const handleToggleTxStatus = (id: string) => {
    const target = appData.transactions.find((t) => t.id === id);
    if (!target) return;
    const nextStatus: Transaction['status'] =
      target.status === 'Lunas' ? 'Belum Lunas' : 'Lunas';
    setAppData((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === id ? { ...t, status: nextStatus } : t
      ),
    }));
    showToast(`Status diubah menjadi ${nextStatus}`);
  };

  const handleDeleteTransaction = (id: string) => {
    setAppData((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
    showToast('Transaksi telah dihapus');
  };

  // Expense handlers
  const handleSaveExpense = (expense: Expense) => {
    setAppData((prev) => ({
      ...prev,
      expenses: [...prev.expenses, expense],
    }));
    showToast('Pengeluaran berhasil dicatat');
  };

  const handleDeleteExpense = (id: string) => {
    setAppData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
    showToast('Pengeluaran telah dihapus');
  };

  // Settings handlers
  const handleUpdateLogo = (dataUrl: string): boolean => {
    const ok = saveLogo(dataUrl);
    if (ok) {
      setLogo(dataUrl);
    }
    return ok;
  };

  const handleResetLogo = () => {
    clearLogo();
    setLogo(DEFAULT_LOGO_DATA_URL);
    showToast('Logo dikembalikan ke default');
  };

  const handleChangeFonts = (next: FontSettings) => {
    saveFonts(next);
    setFonts(next);
    showToast(`Font diubah: ${next.heading} & ${next.body}`);
  };

  const handleResetFonts = () => {
    clearFonts();
    setFonts({ ...DEFAULT_FONTS });
    showToast('Font dikembalikan ke default');
  };

  const handleSaveStoreInfo = (info: StoreInfo) => {
    saveStoreInfo(info);
    setStoreInfo(info);
    showToast('Informasi toko berhasil disimpan');
  };

  const handleImportData = (data: AppData) => {
    setAppData(data);
    showToast('Data berhasil dipulihkan dari backup');
  };

  const handleOpenNewTransactionFromDashboard = () => {
    const hasActive = appData.products.some((p) => p.status === 'Aktif');
    if (!hasActive) {
      showToast('Tambahkan produk aktif terlebih dahulu!', 'error');
      setActiveTab('products');
      return;
    }
    setActiveTab('transactions');
    setTxModalOpen(true);
  };

  if (!isAuthenticated) {
    return (
      <>
        <ToastContainer toasts={toasts} />
        <LoginScreen
          logo={logo}
          onSuccess={handleLoginSuccess}
          onError={(msg) => showToast(msg, 'error')}
        />
      </>
    );
  }

  return (
    <div
      className={`app-shell-root ${
        invoiceTx ? 'has-invoice-modal' : ''
      } h-dvh w-full max-w-full overflow-hidden flex flex-col md:flex-row box-border bg-cream text-dark-brown print:block print:h-auto print:min-h-0 print:overflow-visible print:bg-white`}
    >
      <ToastContainer toasts={toasts} />

      <div className="app-shell-chrome flex-1 min-h-0 min-w-0 w-full max-w-full overflow-hidden flex flex-col md:flex-row">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          logo={logo}
          storeName={storeInfo.name}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onToggleMobile={() => setMobileMenuOpen((prev) => !prev)}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onLogout={handleLogout}
        />

        <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
          <Topbar
            activeTab={activeTab}
            storeName={storeInfo.name}
            searchQuery={globalSearch}
            onSearchChange={(val) => {
              setGlobalSearch(val);
              if (activeTab === 'reports' || activeTab === 'settings') {
                setActiveTab('transactions');
              }
            }}
            periodFilter={periodFilter}
            onPeriodChange={setPeriodFilter}
            onNewTransaction={handleOpenNewTransactionFromDashboard}
          />

          <main className="flex-1 min-h-0 min-w-0 w-full overflow-y-auto overflow-x-hidden overscroll-contain box-border">
            <div className="px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8 max-w-7xl mx-auto w-full min-w-0 box-border">
            {activeTab === 'dashboard' && (
              <DashboardTab
                transactions={appData.transactions}
                expenses={appData.expenses}
                bodyFont={fonts.body}
                periodFilter={periodFilter}
                onPeriodChange={setPeriodFilter}
                searchQuery={globalSearch}
                onNewTransaction={handleOpenNewTransactionFromDashboard}
                onViewAllTransactions={() => setActiveTab('transactions')}
                onOpenInvoice={(tx) => setInvoiceTx(tx)}
              />
            )}

            {activeTab === 'products' && (
              <ProductsTab
                products={appData.products}
                onSaveProduct={handleSaveProduct}
                onDeleteProduct={handleDeleteProduct}
                externalSearch={globalSearch}
              />
            )}

            {activeTab === 'transactions' && (
              <TransactionsTab
                products={appData.products}
                transactions={appData.transactions}
                modalOpen={txModalOpen}
                onOpenModal={() => setTxModalOpen(true)}
                onCloseModal={() => setTxModalOpen(false)}
                onSaveTransaction={handleSaveTransaction}
                onToggleStatus={handleToggleTxStatus}
                onDeleteTransaction={handleDeleteTransaction}
                onOpenInvoice={(tx) => setInvoiceTx(tx)}
                onWarn={(msg) => showToast(msg, 'error')}
                externalSearch={globalSearch}
              />
            )}

            {activeTab === 'reports' && (
              <ReportsTab
                transactions={appData.transactions}
                expenses={appData.expenses}
                onSaveExpense={handleSaveExpense}
                onDeleteExpense={handleDeleteExpense}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsTab
                logo={logo}
                fonts={fonts}
                storeInfo={storeInfo}
                appData={appData}
                onUpdateLogo={handleUpdateLogo}
                onResetLogo={handleResetLogo}
                onChangeFonts={handleChangeFonts}
                onResetFonts={handleResetFonts}
                onSaveStoreInfo={handleSaveStoreInfo}
                onImportData={handleImportData}
                onNotify={showToast}
              />
            )}
            </div>
          </main>

          <MobileBottomNav
            activeTab={activeTab}
            onSelectTab={(tab) => {
              setActiveTab(tab);
              setMobileMenuOpen(false);
            }}
          />
        </div>
      </div>

      {invoiceTx && (
        <InvoiceModal
          transaction={invoiceTx}
          storeInfo={storeInfo}
          logo={logo}
          onClose={() => setInvoiceTx(null)}
          onNotify={showToast}
        />
      )}
    </div>
  );
}
