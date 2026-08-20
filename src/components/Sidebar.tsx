import React from 'react';
import {
  LayoutDashboard,
  BarChart3,
  Recycle,
  ClipboardList,
  FileCheck2,
  Bot,
  Factory,
  FileText,
  Users,
  Settings,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  ArrowUpRight,
  Scale,
  Layers,
  Award,
  Truck,
  ShieldCheck
} from 'lucide-react';
import { PortalType } from '../types';

export type ActiveTab =
  | 'dashboard'
  | 'analytics'
  | 'epr'
  | 'registration'
  | 'documents'
  | 'copilot'
  | 'recyclers'
  | 'reports'
  | 'team'
  | 'settings'
  | 'recycler_terminal';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  pendingAuditCount: number;
  portalType: PortalType;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  collapsed,
  onToggleCollapse,
  pendingAuditCount,
  portalType,
}) => {
  const isRecycler = portalType === 'RECYCLER_OPERATOR';

  const recyclerNavItems: {
    id: ActiveTab;
    label: string;
    icon: React.ElementType;
    badge?: string | number;
    badgeColor?: string;
  }[] = [
    {
      id: 'recycler_terminal',
      label: 'Recycler Hub',
      icon: Factory,
      badge: 'Terminal',
      badgeColor: 'bg-emerald-500/20 text-emerald-400',
    },
    {
      id: 'documents',
      label: 'Weighbridge Slips',
      icon: Scale,
      badge: pendingAuditCount > 0 ? pendingAuditCount : undefined,
      badgeColor: 'bg-amber-500/20 text-amber-400',
    },
    {
      id: 'reports',
      label: 'Recycling Certificates',
      icon: FileText,
    },
    {
      id: 'copilot',
      label: 'AI Material Scanner',
      icon: Bot,
    },
    {
      id: 'team',
      label: 'Company Members',
      icon: Users,
    },
    {
      id: 'settings',
      label: 'Scale Settings',
      icon: Settings,
    },
  ];

  const piboNavItems: {
    id: ActiveTab;
    label: string;
    icon: React.ElementType;
    badge?: string | number;
    badgeColor?: string;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'registration', label: 'EPR Generator', icon: Sparkles, badge: 'Generator', badgeColor: 'bg-emerald-500/20 text-emerald-400 font-bold' },
    { id: 'reports', label: 'Reports and Returns', icon: FileText, badge: 'PDF/Excel', badgeColor: 'bg-blue-500/20 text-blue-400 font-bold' },
    { id: 'documents', label: 'Documents and Invoices', icon: Scale, badge: pendingAuditCount > 0 ? pendingAuditCount : undefined, badgeColor: 'bg-amber-500/20 text-amber-400' },
    { id: 'epr', label: 'Obligations and Filings', icon: Recycle },
    { id: 'recyclers', label: 'Recycler Network', icon: Factory },
    { id: 'analytics', label: 'Liability and ESG', icon: BarChart3 },
    { id: 'team', label: 'Company Members', icon: Users },
    { id: 'copilot', label: 'AI Assistant', icon: Bot },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const currentNavItems = isRecycler ? recyclerNavItems : piboNavItems;

  return (
    <aside
      className={`relative flex flex-col justify-between border-r border-zinc-800/80 bg-zinc-950/90 text-zinc-300 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      } shrink-0 min-h-[calc(100vh-61px)]`}
    >
      {/* Top Collapse Toggle */}
      <button
        onClick={onToggleCollapse}
        className="absolute -right-3 top-6 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white transition shadow-md"
        title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
      >
        {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
      </button>

      {/* Navigation List */}
      <div className="p-3 space-y-1">
        <div className={`px-3 py-2 text-[10px] font-bold uppercase tracking-widest ${
          isRecycler ? 'text-emerald-400' : 'text-teal-400'
        } ${collapsed ? 'sr-only' : 'block'}`}>
          {isRecycler ? 'Recycler Workspace' : 'PIBO Generator Workspace'}
        </div>
        {currentNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition-all ${
                isActive
                  ? isRecycler
                    ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-semibold shadow-sm'
                    : 'bg-teal-500/15 border border-teal-500/30 text-teal-300 font-semibold shadow-sm'
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 transition-transform ${
                isActive 
                  ? isRecycler ? 'text-emerald-400 scale-110' : 'text-teal-400 scale-110' 
                  : 'text-zinc-500 group-hover:text-zinc-300'
              }`} />
              {!collapsed && (
                <div className="flex flex-1 items-center justify-between overflow-hidden">
                  <span className="truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${item.badgeColor || 'bg-zinc-800 text-zinc-300'}`}>
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom AI Operating System Card */}
      {!collapsed && (
        <div className="p-3 m-3 rounded-2xl border border-zinc-800/80 bg-gradient-to-br from-zinc-900 to-zinc-950 p-3.5 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 opacity-10">
            <Sparkles className="h-16 w-16 text-emerald-400" />
          </div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{isRecycler ? 'Scale Calibration AI' : 'EPR Liability Monitor'}</span>
          </div>
          <p className="text-[11px] text-zinc-400 leading-tight">
            {isRecycler
              ? 'Scale tare discrepancy auto-calibrated with legal metrology stamping.'
              : 'Q4 compliance return compilation ready for CPCB submission.'}
          </p>
          <button
            onClick={() => onTabChange('copilot')}
            className="mt-2.5 flex items-center justify-between w-full rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1.5 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20 transition"
          >
            <span>Launch Assistant</span>
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>
      )}
    </aside>
  );
};

