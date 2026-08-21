import React, { useState } from 'react';
import {
  Settings,
  Shield,
  Key,
  Webhook,
  Database,
  Lock,
  CheckCircle2,
  Save,
  Palette,
  Check,
  Building2,
  RefreshCw,
  User,
  LogOut,
  FileCheck2,
  Scale
} from 'lucide-react';
import { ThemeMode, UserProfile } from '../types';
import { seedInitialFirestoreData, seedUserInitialData } from '../lib/firebase';
import { INITIAL_EP_TARGETS, INITIAL_DOCUMENTS, INITIAL_AUDIT_LOGS } from '../data/mockData';

interface SettingsViewProps {
  currentTheme?: ThemeMode;
  onThemeChange?: (theme: ThemeMode) => void;
  currentUser?: UserProfile | null;
  triggerToast?: (msg: string) => void;
  onLogout?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentTheme = 'dark',
  onThemeChange,
  currentUser,
  triggerToast,
  onLogout,
}) => {
  const [mfaEnabled, setMfaEnabled] = useState(true);
  const [webhookUrl, setWebhookUrl] = useState('https://erp.enterprise.com/webhooks/cpcb-epr-sync');
  const [isSeeding, setIsSeeding] = useState(false);

  const isRecycler = currentUser?.portalType === 'RECYCLER_OPERATOR';

  const themes: { key: ThemeMode; label: string; desc: string; previewBg: string; border: string }[] = [
    { key: 'dark', label: 'Dark Mode', desc: 'Sleek dark zinc canvas with emerald accents', previewBg: 'bg-zinc-950', border: 'border-emerald-500' },
    { key: 'light', label: 'Light Mode', desc: 'Clean bright layout with high-contrast text', previewBg: 'bg-slate-100', border: 'border-slate-400' },
    { key: 'midnight', label: 'Midnight Blue', desc: 'Deep ocean navy backdrop for late night work', previewBg: 'bg-slate-950', border: 'border-sky-500' },
    { key: 'graphite', label: 'Graphite Theme', desc: 'Refined deep charcoal with silver highlights', previewBg: 'bg-neutral-900', border: 'border-neutral-500' },
    { key: 'amoled', label: 'AMOLED Black', desc: 'Pure pitch black canvas for max OLED efficiency', previewBg: 'bg-black', border: 'border-emerald-400' },
    { key: 'corporate', label: 'Corporate Clean', desc: 'Professional navy blue theme for enterprise teams', previewBg: 'bg-blue-950', border: 'border-blue-500' },
  ];

  const handleReSeedData = async () => {
    setIsSeeding(true);
    try {
      if (currentUser?.id) {
        await seedUserInitialData(currentUser.id, INITIAL_EP_TARGETS, INITIAL_DOCUMENTS, INITIAL_AUDIT_LOGS);
      }
      await seedInitialFirestoreData(INITIAL_EP_TARGETS, INITIAL_DOCUMENTS, INITIAL_AUDIT_LOGS);
      triggerToast?.('Ledger database synchronised with latest CPCB records!');
    } catch (e: any) {
      triggerToast?.(`Sync issue: ${e.message || 'Check connection'}`);
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Settings className="h-5 w-5 text-emerald-400" />
            System Settings & Organization Profile
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Manage organization identity, visual themes, enterprise security, and ERP webhooks.
          </p>
        </div>
      </div>

      {/* Organization & Active Account Profile */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border ${
              isRecycler
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-teal-500/10 border-teal-500/30 text-teal-400'
            }`}>
              {isRecycler ? <Scale className="h-5 w-5" /> : <Building2 className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                {currentUser?.company || 'Enterprise Organization'}
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                  isRecycler
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : 'bg-teal-500/20 text-teal-300 border-teal-500/30'
                }`}>
                  {isRecycler ? 'Recycler Facility' : 'PIBO Brand Owner'}
                </span>
              </h2>
              <p className="text-xs text-zinc-400">
                {currentUser?.role || 'Compliance Officer'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onLogout && (
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-red-400 text-xs font-semibold transition"
                title="Sign out of current session"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              onClick={handleReSeedData}
              disabled={isSeeding}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition shadow-lg shadow-emerald-950/40 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSeeding ? 'animate-spin' : ''}`} />
              <span>{isSeeding ? 'Syncing...' : 'Sync CPCB Ledger'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Active User</span>
            <div className="text-xs font-bold text-white truncate">{currentUser?.name || 'Authenticated User'}</div>
            <div className="text-[11px] text-zinc-400 truncate">{currentUser?.email}</div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">CPCB Reg No.</span>
            <div className="text-xs font-bold font-mono text-emerald-400 truncate">{currentUser?.cpcbRegNo}</div>
            <div className="text-[11px] text-zinc-400 truncate">{currentUser?.state || 'Maharashtra'}</div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Corporate GSTIN</span>
            <div className="text-xs font-bold font-mono text-zinc-200 truncate">{currentUser?.gstNumber || '27AAECE8932K1Z8'}</div>
            <div className="text-[11px] text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> GST Portal Verified
            </div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
              {isRecycler ? 'Scale Station ID' : 'Capacity Quota'}
            </span>
            <div className="text-xs font-bold font-mono text-zinc-200 truncate">
              {isRecycler ? (currentUser?.scaleStationId || 'PUNE-SCALE-BAY-02') : `${(currentUser?.authorizedCapacityMT || 50000).toLocaleString()} MT/Year`}
            </div>
            <div className="text-[11px] text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> Statutory Registered
            </div>
          </div>
        </div>
      </div>

      {/* Theme Selection Card */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 shadow-xl">
        <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
          <Palette className="h-4 w-4 text-emerald-400" />
          Background Theme & Appearance
        </h2>
        <p className="text-xs text-zinc-400">Select your preferred background theme. It applies across all views immediately.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {themes.map((t) => {
            const isSelected = currentTheme === t.key;
            return (
              <button
                key={t.key}
                onClick={() => onThemeChange?.(t.key)}
                className={`p-4 rounded-xl border text-left transition flex items-start justify-between gap-3 ${
                  isSelected
                    ? 'border-emerald-400 bg-emerald-500/10 shadow-lg'
                    : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`h-3 w-3 rounded-full ${t.previewBg} border border-zinc-600`} />
                    <span className="text-xs font-bold text-white">{t.label}</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-snug">{t.desc}</p>
                </div>
                {isSelected && (
                  <div className="p-1 rounded-full bg-emerald-500 text-zinc-950 shrink-0">
                    <Check className="h-3 w-3" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Security Settings */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 shadow-xl">
        <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
          <Shield className="h-4 w-4 text-emerald-400" />
          Enterprise Security & Access Control
        </h2>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-800">
            <div>
              <span className="font-bold text-white block">Multi-Factor Authentication (MFA) Enforcement</span>
              <p className="text-zinc-400 text-[11px] mt-0.5">Require TOTP / Hardware Key for all Compliance Officers and Admins.</p>
            </div>
            <button
              onClick={() => setMfaEnabled(!mfaEnabled)}
              className={`px-3 py-1.5 rounded-xl font-bold transition ${
                mfaEnabled ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              {mfaEnabled ? 'Enforced' : 'Disabled'}
            </button>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-800">
            <div>
              <span className="font-bold text-white block">Role-Based Access Control & Cryptographic Verification</span>
              <p className="text-zinc-400 text-[11px] mt-0.5">Authenticated security rules applied to weighbridge slips, targets, batches, and audit logs.</p>
            </div>
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" /> Active & Deployed
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-800">
            <div>
              <span className="font-bold text-white block">Gemini 3.6 AI Server Proxy Protection</span>
              <p className="text-zinc-400 text-[11px] mt-0.5">Server-side proxy active for scale slip OCR intelligence and compliance forecasting.</p>
            </div>
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" /> Protected
            </span>
          </div>
        </div>
      </div>

      {/* ERP Integration & Webhooks */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 shadow-xl">
        <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
          <Webhook className="h-4 w-4 text-emerald-400" />
          Enterprise ERP System Webhooks (SAP / Tally / Oracle)
        </h2>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-zinc-400 mb-1">Live Ingestion Webhook URL</label>
            <input
              type="text"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-3 text-zinc-200 font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
              <span className="font-bold text-zinc-200">SAP S/4HANA ERP</span>
              <span className="text-emerald-400 font-bold text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded-full">Connected</span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
              <span className="font-bold text-zinc-200">Tally Prime GST</span>
              <span className="text-emerald-400 font-bold text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded-full">Connected</span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
              <span className="font-bold text-zinc-200">Salesforce Net Zero</span>
              <span className="text-emerald-400 font-bold text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded-full">Connected</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
