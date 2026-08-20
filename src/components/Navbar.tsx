import React, { useState } from 'react';
import {
  ShieldCheck,
  Search,
  Mic,
  Bell,
  Sparkles,
  ChevronDown,
  Building2,
  Scale,
  Factory,
  Lock,
  Moon,
  Sun,
  Palette,
  Check,
  LogOut,
  RefreshCw,
  Menu,
  X
} from 'lucide-react';
import { ThemeMode, UserProfile } from '../types';

interface NavbarProps {
  currentTheme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  onOpenCommandPalette: () => void;
  onOpenVoiceModal: () => void;
  activeOrg: string;
  onOrgChange: (org: string) => void;
  currentUser: UserProfile;
  onLogout: () => void;
  onSwitchPortal: () => void;
  onToggleMobileMenu?: () => void;
  isMobileMenuOpen?: boolean;
}

const ORGS = [
  'Tesla Global Operations (APAC)',
  'Unilever Consumer Goods Ltd',
  'Tata Consumer Products & Packaging',
  'EcoCycle Industrial Recyclers',
];

export const Navbar: React.FC<NavbarProps> = ({
  currentTheme,
  onThemeChange,
  onOpenCommandPalette,
  onOpenVoiceModal,
  activeOrg,
  onOrgChange,
  currentUser,
  onLogout,
  onSwitchPortal,
  onToggleMobileMenu,
  isMobileMenuOpen,
}) => {
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showOrgMenu, setShowOrgMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const themeOptions: { key: ThemeMode; label: string; iconBg: string }[] = [
    { key: 'dark', label: 'Dark Mode', iconBg: 'bg-zinc-800' },
    { key: 'light', label: 'Light Mode', iconBg: 'bg-zinc-100' },
    { key: 'midnight', label: 'Midnight Blue', iconBg: 'bg-slate-900' },
    { key: 'graphite', label: 'Graphite Theme', iconBg: 'bg-neutral-800' },
    { key: 'amoled', label: 'AMOLED Pure Black', iconBg: 'bg-black' },
    { key: 'corporate', label: 'Corporate Clean', iconBg: 'bg-blue-950' },
  ];

  const isRecycler = currentUser.portalType === 'RECYCLER_OPERATOR';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md px-3 sm:px-4 py-2.5 text-zinc-100 transition-colors">
      <div className="flex items-center justify-between gap-2 sm:gap-4">
        {/* Left Section: Mobile Menu Toggle + Brand & Active Portal Badge */}
        <div className="flex items-center gap-2 sm:gap-3.5">
          {onToggleMobileMenu && (
            <button
              onClick={onToggleMobileMenu}
              className="md:hidden p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5 text-emerald-400" /> : <Menu className="h-5 w-5" />}
            </button>
          )}

          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className={`relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl p-0.5 shadow-lg shrink-0 ${
              isRecycler
                ? 'bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-emerald-500/20'
                : 'bg-gradient-to-br from-teal-500 to-blue-700 shadow-teal-500/20'
            }`}>
              {isRecycler ? (
                <Scale className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              ) : (
                <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              )}
              <div className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-400">
                <span className="h-1.5 w-1.5 animate-ping rounded-full bg-white" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-bold tracking-tight text-sm sm:text-base bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
                  RECY<span className="text-emerald-400 font-extrabold">EPR</span>
                </span>
                <span className={`text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border truncate max-w-[130px] sm:max-w-none ${
                  isRecycler
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                    : 'bg-teal-950/80 text-teal-300 border-teal-500/40'
                }`}>
                  {isRecycler ? 'Recycler Hub' : 'PIBO Portal'}
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-zinc-400 flex items-center gap-1 sm:gap-1.5 truncate max-w-[180px] sm:max-w-none">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0"></span>
                <span className="truncate">{currentUser.company}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Center Section: Universal Command Search Bar (Ctrl + K) */}
        <div className="flex-1 max-w-lg hidden md:block">
          <button
            onClick={onOpenCommandPalette}
            className="flex w-full items-center justify-between rounded-xl bg-zinc-900/80 border border-zinc-800 px-4 py-2 text-xs text-zinc-400 hover:border-emerald-500/50 hover:bg-zinc-900 transition shadow-inner group"
          >
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-zinc-500 group-hover:text-emerald-400 transition" />
              <span>
                {isRecycler
                  ? 'Search weighbridge slips, batches, scale tickets or issue credits...'
                  : 'Search EPR targets, CPCB returns, credit marketplace or regulations...'}
              </span>
            </div>
            <kbd className="hidden lg:inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 text-[10px] font-mono text-zinc-300">
              Ctrl + K
            </kbd>
          </button>
        </div>

        {/* Right Section: Actions, Switch Portal & Profile */}
        <div className="flex items-center gap-2">
          {/* Switch Portal Button */}
          <button
            onClick={onSwitchPortal}
            className="flex items-center gap-1.5 rounded-xl bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:border-zinc-700 hover:text-white transition"
            title="Switch between Recycler and PIBO Portals"
          >
            <RefreshCw className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden sm:inline">
              Switch to {isRecycler ? 'PIBO Generator' : 'Recycler'}
            </span>
          </button>

          {/* Voice AI Assistant Button */}
          <button
            onClick={onOpenVoiceModal}
            title="Launch Voice AI Assistant"
            className="relative hidden sm:flex items-center gap-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20 transition group"
          >
            <Mic className="h-3.5 w-3.5 text-emerald-400 group-hover:scale-110 transition-transform" />
            <span className="hidden lg:inline">Voice AI</span>
          </button>

          {/* Theme Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              title="Theme Customizer"
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700 transition"
            >
              <Palette className="h-3.5 w-3.5 text-zinc-400" />
            </button>

            {showThemeMenu && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl p-1.5 z-50">
                <div className="px-3 py-1.5 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                  Color Theme
                </div>
                {themeOptions.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => {
                      onThemeChange(t.key);
                      setShowThemeMenu(false);
                    }}
                    className={`flex w-full items-center gap-2.5 px-3 py-2 text-xs rounded-lg text-left transition ${
                      currentTheme === t.key
                        ? 'bg-emerald-500/10 text-emerald-400 font-semibold'
                        : 'text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    <span className={`h-3.5 w-3.5 rounded-full border border-zinc-700 ${t.iconBg}`} />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notifications Center */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700 transition"
            >
              <Bell className="h-3.5 w-3.5 text-zinc-400" />
              <span className="absolute top-1 right-1 flex h-2 w-2 rounded-full bg-emerald-500" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-800">
                  <span className="text-xs font-bold text-zinc-200">
                    {isRecycler ? 'Recycler Notifications' : 'PIBO Notifications'}
                  </span>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-medium">Live</span>
                </div>
                <div className="space-y-2 text-xs">
                  {isRecycler ? (
                    <>
                      <div className="p-2.5 rounded-lg bg-zinc-800/60 border border-zinc-700/50">
                        <p className="font-semibold text-emerald-400">Scale Slip Auto-Reconciled</p>
                        <p className="text-zinc-400 text-[11px] mt-0.5">Gross 24.50 MT / Tare 6.20 MT / Net 18.30 MT stamped.</p>
                      </div>
                      <div className="p-2.5 rounded-lg bg-zinc-800/60 border border-zinc-700/50">
                        <p className="font-semibold text-teal-400">EPR Credit Request Received</p>
                        <p className="text-zinc-400 text-[11px] mt-0.5">Tata Consumer requested 30 MT CAT-1 Rigid credit transfer.</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="p-2.5 rounded-lg bg-zinc-800/60 border border-zinc-700/50">
                        <p className="font-semibold text-emerald-400">CPCB Form-IV Annual Return Ready</p>
                        <p className="text-zinc-400 text-[11px] mt-0.5">Automated return compilation completed for FY 2026-27.</p>
                      </div>
                      <div className="p-2.5 rounded-lg bg-zinc-800/60 border border-zinc-700/50">
                        <p className="font-semibold text-amber-400">Category II Flexible Target Notice</p>
                        <p className="text-zinc-400 text-[11px] mt-0.5">Deficit requires credit tender before Q4 cutoff.</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile & Logout */}
          <div className="flex items-center gap-2 pl-2 border-l border-zinc-800">
            <div className="h-8 w-8 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-xs text-emerald-400">
              {currentUser.avatar || currentUser.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="text-left hidden xl:block">
              <div className="text-xs font-semibold text-zinc-200 leading-tight">{currentUser.name}</div>
              <div className="text-[10px] text-zinc-400 flex items-center gap-1">
                <Lock className="h-2.5 w-2.5 text-emerald-400" />
                <span>{currentUser.role}</span>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-red-400 hover:border-red-500/30 transition"
              title="Log Out & Switch User"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

