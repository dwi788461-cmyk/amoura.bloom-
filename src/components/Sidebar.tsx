import {
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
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
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onToggleMobile: () => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: {
  id: TabId;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Dashboard Utama', shortLabel: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Daftar Harga', shortLabel: 'Harga', icon: Tag },
  { id: 'transactions', label: 'Manajemen Transaksi', shortLabel: 'Transaksi', icon: Receipt },
  { id: 'reports', label: 'Laporan Keuangan', shortLabel: 'Laporan', icon: PieChart },
  { id: 'settings', label: 'Pengaturan', shortLabel: 'Atur', icon: Settings },
];

// 4 item utama sejajar presisi untuk bottom navigation HP (Pengaturan tersedia di menu hamburger)
const MOBILE_BOTTOM_NAV_ITEMS = NAV_ITEMS.slice(0, 4);

interface MobileBottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

export function MobileBottomNav({ activeTab, onSelectTab }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navigasi bawah"
      className="md:hidden shrink-0 w-full max-w-full bg-white border-t border-soft-beige px-2 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] box-border overflow-hidden no-print z-30"
    >
      <div className="grid grid-cols-4 gap-1 w-full min-w-0">
        {MOBILE_BOTTOM_NAV_ITEMS.map(({ id, shortLabel, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`min-h-[46px] min-w-0 flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors cursor-pointer whitespace-nowrap overflow-hidden ${
                isActive
                  ? 'text-dark-brown bg-cream'
                  : 'text-muted-brown hover:text-dark-brown'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={isActive ? 2.2 : 1.8} />
              <span
                className={`text-[10.5px] leading-tight truncate max-w-full ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function Sidebar({
  activeTab,
  onSelectTab,
  logo,
  storeName,
  collapsed,
  onToggleCollapse,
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
      {/* Mobile Header (< 768px) — shrink-0 locked inside h-dvh shell */}
      <header className="md:hidden shrink-0 w-full max-w-full min-h-[52px] bg-white border-b border-soft-beige px-3.5 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] flex items-center justify-between box-border overflow-hidden z-30 no-print">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-cream flex items-center justify-center border border-soft-beige overflow-hidden shrink-0">
            <img
              src={logo || DEFAULT_LOGO_DATA_URL}
              alt={`Logo ${storeName || 'amoura.bloomé'}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                if (!e.currentTarget.src.endsWith(DEFAULT_LOGO_DATA_URL)) {
                  e.currentTarget.src = DEFAULT_LOGO_DATA_URL;
                }
              }}
            />
          </div>
          <span className="font-serif font-bold text-base text-dark-brown truncate whitespace-nowrap">
            {storeName || 'amoura.bloomé'}
          </span>
        </div>
        <button
          type="button"
          aria-label="Buka menu navigasi"
          onClick={onToggleMobile}
          className="w-9 h-9 rounded-xl bg-cream text-dark-brown hover:bg-soft-beige transition flex items-center justify-center shrink-0 cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseMobile}
          className="fixed inset-0 bg-dark-brown/25 backdrop-blur-[2px] z-40 md:hidden no-print"
        />
      )}

      {/* Sidebar (Slide-over drawer on mobile, locked full-height rail on tablet/desktop) */}
      <aside
        aria-label="Navigasi samping"
        className={`fixed md:static top-0 left-0 z-50 md:z-20 h-dvh md:h-full bg-white border-r border-soft-beige flex flex-col justify-between transition-[transform,width] duration-200 ease-out no-print shrink-0 overflow-hidden box-border ${
          mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'
        } ${collapsed ? 'md:w-[76px]' : 'md:w-64'}`}
      >
        <div className={`${collapsed ? 'md:p-3' : 'p-5'} p-5 flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain`}>
          {/* Brand Identity */}
          <div
            className={`flex flex-col items-center text-center mb-6 pb-5 border-b border-soft-beige/70 ${
              collapsed ? 'md:mb-4 md:pb-4' : ''
            }`}
          >
            {/* Mobile Close Row */}
            <div className="w-full flex justify-end md:hidden mb-1">
              <button
                type="button"
                aria-label="Tutup menu"
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg text-muted-brown hover:bg-cream cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className={`rounded-full bg-cream flex items-center justify-center border border-soft-beige overflow-hidden transition-all shrink-0 ${
                collapsed ? 'md:w-11 md:h-11 w-20 h-20 mb-2 md:mb-0' : 'w-20 h-20 mb-2.5'
              }`}
            >
              <img
                src={logo || DEFAULT_LOGO_DATA_URL}
                alt={`Logo ${storeName || 'amoura.bloomé'}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith(DEFAULT_LOGO_DATA_URL)) {
                    e.currentTarget.src = DEFAULT_LOGO_DATA_URL;
                  }
                }}
              />
            </div>

            <div className={`${collapsed ? 'md:hidden' : ''} min-w-0 max-w-full`}>
              <h1 className="font-serif font-bold text-xl text-dark-brown tracking-tight truncate">
                {storeName || 'amoura.bloomé'}
              </h1>
              <p className="text-xs tracking-wide text-muted-brown mt-0.5">
                Floral &amp; Business
              </p>
            </div>
          </div>

          {/* Menu Links */}
          <nav aria-label="Menu utama" className="space-y-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  title={collapsed ? label : undefined}
                  aria-label={label}
                  onClick={() => handleNavClick(id)}
                  className={`w-full flex items-center rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-brown/30 ${
                    collapsed
                      ? 'md:justify-center md:px-0 md:py-3 gap-3 px-3.5 py-2.5'
                      : 'gap-3 px-3.5 py-2.5'
                  } ${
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
                  <span className={`truncate ${collapsed ? 'md:hidden' : ''}`}>
                    {label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Info & Collapse Toggle */}
        <div
          className={`shrink-0 border-t border-soft-beige/70 space-y-2.5 ${
            collapsed ? 'md:p-3 p-5' : 'p-5'
          }`}
        >
          <div
            className={`bg-cream rounded-xl p-3 text-center ${
              collapsed ? 'md:hidden' : ''
            }`}
          >
            <p className="text-xs font-medium text-dark-brown">{formattedDate}</p>
            <p className="text-[11px] text-muted-brown mt-0.5">
              Data tersimpan otomatis
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className={`hidden md:flex w-full items-center justify-center gap-2 rounded-xl border border-soft-beige text-xs font-medium text-muted-brown hover:text-dark-brown hover:bg-cream transition cursor-pointer whitespace-nowrap ${
              collapsed ? 'py-2.5 px-0' : 'py-2 px-3'
            }`}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4 shrink-0" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4 shrink-0" />
                <span>Ciutkan Sidebar</span>
              </>
            )}
          </button>

          <button
            type="button"
            title={collapsed ? 'Keluar (Logout)' : undefined}
            aria-label="Keluar (Logout)"
            onClick={onLogout}
            className={`w-full flex items-center justify-center gap-2 rounded-xl border border-soft-beige text-xs font-medium text-dark-brown hover:bg-cream transition cursor-pointer whitespace-nowrap ${
              collapsed ? 'md:px-0 py-2.5 px-4' : 'px-4 py-2.5'
            }`}
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className={collapsed ? 'md:hidden' : ''}>Keluar (Logout)</span>
          </button>
        </div>
      </aside>
    </>
  );
}
