import {
  LayoutDashboard,
  LogOut,
  Menu,
  PieChart,
  Receipt,
  Settings,
  Tag,
  X,
} from 'lucide-react';
import { DEFAULT_LOGO_DATA_URL } from '../constants';
import type { TabId } from '../types';

interface SidebarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  logo: string;
  storeName: string;
  mobileOpen: boolean;
  onToggleMobile: () => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard Utama', icon: LayoutDashboard },
  { id: 'products', label: 'Daftar Harga', icon: Tag },
  { id: 'transactions', label: 'Manajemen Transaksi', icon: Receipt },
  { id: 'reports', label: 'Laporan Keuangan', icon: PieChart },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  logo,
  storeName,
  mobileOpen,
  onToggleMobile,
  onCloseMobile,
  onLogout,
}: SidebarProps) {
  const formattedDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleNavClick = (tab: TabId) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Header */}
      <header className="md:hidden bg-white/95 backdrop-blur-md border-b border-soft-beige px-4 py-2.5 flex items-center justify-between sticky top-0 z-30 no-print">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-cream flex items-center justify-center border border-soft-beige overflow-hidden shrink-0">
            <img
              src={logo || DEFAULT_LOGO_DATA_URL}
              alt="Logo Amoura Bloome"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = DEFAULT_LOGO_DATA_URL;
              }}
            />
          </div>
          <span className="font-serif font-bold text-lg text-dark-brown truncate whitespace-nowrap">
            {storeName || 'amoura.bloome'}
          </span>
        </div>
        <button
          type="button"
          aria-label="Buka menu navigasi"
          onClick={onToggleMobile}
          className="p-2.5 rounded-xl bg-cream text-dark-brown hover:bg-soft-beige transition shrink-0"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseMobile}
          className="fixed inset-0 bg-dark-brown/20 backdrop-blur-[2px] z-30 md:hidden no-print"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen w-64 bg-white border-r border-soft-beige flex flex-col justify-between transition-transform duration-200 ease-out no-print shrink-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-6 overflow-y-auto">
          {/* Brand Identity */}
          <div className="flex flex-col items-center text-center mb-8 pb-6 border-b border-soft-beige/70">
            <div className="w-24 h-24 rounded-full bg-cream flex items-center justify-center border border-soft-beige mb-3 overflow-hidden">
              <img
                src={logo || DEFAULT_LOGO_DATA_URL}
                alt="Logo Amoura Bloome"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_LOGO_DATA_URL;
                }}
              />
            </div>
            <h1 className="font-serif font-bold text-2xl text-dark-brown tracking-tight truncate max-w-full">
              {storeName || 'amoura.bloome'}
            </h1>
            <p className="text-xs tracking-wide text-muted-brown mt-1">
              Floral &amp; Business
            </p>
          </div>

          {/* Menu Links */}
          <nav aria-label="Menu utama" className="space-y-1.5">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavClick(id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-brown/30 ${
                    isActive
                      ? 'bg-dark-brown text-cream'
                      : 'text-dark-brown hover:bg-cream'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-cream' : 'text-dark-brown'
                    }`}
                  />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Info */}
        <div className="p-6 border-t border-soft-beige/70 space-y-3">
          <div className="bg-cream rounded-xl p-3.5 text-center">
            <p className="text-xs font-medium text-dark-brown">{formattedDate}</p>
            <p className="text-[11px] text-muted-brown mt-0.5">
              Data tersimpan otomatis
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-soft-beige text-xs font-medium text-dark-brown hover:bg-cream transition cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            Keluar (Logout)
          </button>
        </div>
      </aside>
    </>
  );
}
