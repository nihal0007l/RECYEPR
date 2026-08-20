import React from 'react';
import {
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Recycle,
  Sparkles,
  ArrowUpRight,
  FileCheck,
  Calendar,
  Clock,
  ChevronRight,
  CheckCircle,
  FileText,
  Building,
  Activity,
  Layers,
  Award
} from 'lucide-react';
import {
  EprTarget,
  AiRecommendation,
  AuditLogEntry,
  DocumentItem
} from '../types';
import { ActiveTab } from './Sidebar';

interface DashboardViewProps {
  targets: EprTarget[];
  recommendations: AiRecommendation[];
  auditLogs: AuditLogEntry[];
  documents: DocumentItem[];
  onNavigate: (tab: ActiveTab) => void;
  onExecuteAction: (cmd: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  targets,
  recommendations,
  auditLogs,
  documents,
  onNavigate,
  onExecuteAction,
}) => {
  // Aggregate stats dynamically computed from state
  const totalTargetTons = targets.reduce((sum, t) => sum + t.targetTons, 0);
  const totalFulfilledTons = targets.reduce((sum, t) => sum + t.fulfilledTons, 0);
  const totalCreditsTons = targets.reduce((sum, t) => sum + t.creditsPurchasedTons, 0);
  const totalShortfallTons = targets.reduce((sum, t) => sum + t.shortfallTons, 0);
  const totalLiabilityUsd = targets.reduce((sum, t) => sum + t.estimatedLiabilityUsd, 0);
  const fulfillmentRate = totalTargetTons > 0 ? ((totalFulfilledTons / totalTargetTons) * 100).toFixed(1) : '0.0';
  const progressScore = totalTargetTons > 0 ? Math.min(100, Math.round((totalFulfilledTons / totalTargetTons) * 100)) : 0;
  const calculatedSavings = totalCreditsTons > 0 ? totalCreditsTons * 18 : 0;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Top Banner: AI Executive Status */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-zinc-950 via-zinc-900 to-emerald-950/40 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <ShieldCheck className="h-48 w-48 text-emerald-400" />
        </div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-400">
                <Sparkles className="h-3.5 w-3.5" />
                OVERALL COMPLIANCE STATUS • {totalTargetTons === 0 ? 'READY FOR TARGET ASSIGNMENT' : progressScore >= 100 ? 'FULLY FULFILLED' : 'ACTIVE CYCLE'}
              </span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
              Recycling Progress Score: <span className="text-emerald-400">{progressScore} / 100</span>
            </h1>
            <p className="text-xs lg:text-sm text-zinc-300 leading-relaxed">
              {totalTargetTons === 0 ? (
                <>Your compliance workspace is initialized with <span className="font-semibold text-white">0 MT baseline obligations</span>. Upload weighbridge slips or configure annual obligations to start tracking fulfillment.</>
              ) : (
                <>Your company has met <span className="font-semibold text-white">{fulfillmentRate}% of its government recycling target</span> ({totalFulfilledTons.toLocaleString()} MT fulfilled of {totalTargetTons.toLocaleString()} MT quota).</>
              )}
            </p>
          </div>

          {/* Score Gauge Widget */}
          <div className="flex items-center gap-4 bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl shadow-inner">
            <div className="relative flex items-center justify-center h-20 w-20">
              <svg className="h-full w-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-zinc-800"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-emerald-400 transition-all duration-1000 ease-out"
                  strokeDasharray={`${progressScore}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute text-sm font-extrabold text-white">{fulfillmentRate}%</span>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <CheckCircle className="h-3.5 w-3.5" /> {totalTargetTons === 0 ? 'Baseline Ready' : 'On Track'}
              </div>
              <p className="text-zinc-400 text-[11px]">{totalTargetTons.toLocaleString()} Tons Required</p>
              <p className="text-zinc-400 text-[11px]">{totalFulfilledTons.toLocaleString()} Tons Collected & Recycled</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Worker Guidance Banner */}
      <div className="rounded-2xl border border-blue-500/30 bg-blue-950/20 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 shrink-0 mt-0.5">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Compliance Overview and Workflow</h3>
            <p className="text-xs text-zinc-300 mt-0.5">
              <b>Upload Slips:</b> Upload receipts or weighbridge slips under <i>Documents and Invoices</i>.<br />
              <b>Track Progress:</b> Monitor real-time recycling progress and quota fulfillment below.<br />
              <b>Regulatory Guidance:</b> Consult the <i>AI Assistant</i> for statutory CPCB guidelines.
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('documents')}
          className="px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-semibold text-xs shrink-0 transition shadow-md"
        >
          Upload Weighbridge Slip
        </button>
      </div>

      {/* KPI Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1 */}
        <div className="group relative rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 transition hover:-translate-y-1 hover:border-emerald-500/50 hover:shadow-xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium mb-3">
            <span>Total Target to Recycle</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">
            {totalTargetTons.toLocaleString()} <span className="text-sm font-normal text-zinc-400">Tons</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-emerald-400 font-semibold flex items-center gap-0.5">
              <TrendingUp className="h-3 w-3" /> Annual Legal Requirement
            </span>
          </div>
        </div>

        {/* Stat 2 */}
        <div className="group relative rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 transition hover:-translate-y-1 hover:border-emerald-500/50 hover:shadow-xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium mb-3">
            <span>Recycled & Verified</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Recycle className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">
            {totalFulfilledTons.toLocaleString()} <span className="text-sm font-normal text-zinc-400">Tons</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-blue-400 font-semibold">{fulfillmentRate}% Completed</span>
            <span className="text-zinc-500">Government Certified</span>
          </div>
        </div>

        {/* Stat 3 */}
        <div className="group relative rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 transition hover:-translate-y-1 hover:border-amber-500/50 hover:shadow-xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium mb-3">
            <span>Remaining Shortfall</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-400">
            {totalShortfallTons.toLocaleString()} <span className="text-sm font-normal text-zinc-400">Tons</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-amber-400 font-semibold">{totalShortfallTons > 0 ? 'Pending Recycler Credits' : 'Zero Deficit'}</span>
            <span className="text-zinc-500">Official Ledger</span>
          </div>
        </div>

        {/* Stat 4 */}
        <div className="group relative rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 transition hover:-translate-y-1 hover:border-violet-500/50 hover:shadow-xl">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium mb-3">
            <span>Money Saved by Buying Credits</span>
            <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-400">${calculatedSavings.toLocaleString()}</div>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-emerald-400 font-semibold">Savings vs Fines</span>
            <span className="text-zinc-500">Smart Credit Trade</span>
          </div>
        </div>
      </div>

      {/* Proactive AI Recommendations Section */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-zinc-100">AI Proactive Recommendations Engine</h2>
          </div>
          <button
            onClick={() => onNavigate('copilot')}
            className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-medium"
          >
            Launch Copilot <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/70 space-y-3 hover:border-zinc-700 transition"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold text-zinc-200">{rec.title}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    rec.impact === 'High'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-blue-500/20 text-blue-400'
                  }`}
                >
                  {rec.impact} Impact
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">{rec.description}</p>
              <div className="flex items-center justify-between pt-1">
                {rec.estimatedSavingsUsd ? (
                  <span className="text-xs font-bold text-emerald-400">
                    Est. Savings: ${rec.estimatedSavingsUsd.toLocaleString()}
                  </span>
                ) : <span />}
                <button
                  onClick={() => onExecuteAction(rec.actionCommand || rec.title)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20 transition flex items-center gap-1 ml-auto"
                >
                  {rec.actionLabel}
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Middle Section: Fulfillment Breakdown + Compliance Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* EPR Category Fulfillment Progress */}
        <div className="lg:col-span-2 rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4 shadow-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <Recycle className="h-4 w-4 text-emerald-400" />
              EPR Category Obligations & Fulfillment Progress
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('epr')}
                className="px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 text-xs font-bold transition flex items-center gap-1"
              >
                Set / Edit Goals
              </button>
              <button
                onClick={() => onNavigate('epr')}
                className="text-xs text-zinc-400 hover:text-white"
              >
                View Full Ledger →
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {targets.map((tgt) => {
              const pct = tgt.targetTons > 0 ? Math.min(100, Math.round((tgt.fulfilledTons / tgt.targetTons) * 100)) : 0;
              return (
                <div key={tgt.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-200">{tgt.subCategory}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-zinc-400">
                        {tgt.fulfilledTons.toLocaleString()} / {tgt.targetTons.toLocaleString()} MT
                      </span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                          pct >= 100 || tgt.targetTons === 0
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {pct}% ({tgt.targetTons === 0 ? '0 MT Quota' : tgt.status})
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${
                        pct >= 90
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                          : 'bg-gradient-to-r from-amber-500 to-yellow-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Regulatory Calendar & Upcoming Deadlines */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4 shadow-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-400" />
              Compliance Deadlines & Official Gateway
            </h2>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
              CPCB Schedule
            </span>
          </div>

          {/* Official National Unified CPCB Portal Direct Gateway */}
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-950/50 via-zinc-900 to-zinc-900 border border-emerald-500/40 flex items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-emerald-500 text-zinc-950 font-black text-xs shadow-sm">
                CPCB
              </div>
              <div>
                <p className="font-extrabold text-white text-xs flex items-center gap-1.5">
                  <span>National Unified CPCB EPR Portal</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-400/20 text-emerald-300 text-[9px] font-mono font-bold">GOVT OF INDIA</span>
                </p>
                <p className="text-[11px] text-zinc-300 font-mono mt-0.5">https://epr.cpcb.gov.in/home</p>
              </div>
            </div>
            <a
              href="https://epr.cpcb.gov.in/home"
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs transition shrink-0 shadow-md shadow-emerald-500/20 flex items-center gap-1"
              title="Launch official epr.cpcb.gov.in portal in new tab"
            >
              <span>Open Portal</span>
            </a>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0 mt-0.5">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold text-zinc-200">Plastic EPR Q2 Return Submission</p>
                <p className="text-zinc-400 text-[11px] mt-0.5">Due in 8 days (31 July 2026)</p>
                <span className="inline-block mt-1 text-[10px] text-emerald-400 font-medium">
                  AI Draft Ready for One-click Filing
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-start gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 shrink-0 mt-0.5">
                <FileCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold text-zinc-200">Battery Recycling Credit Audit</p>
                <p className="text-zinc-400 text-[11px] mt-0.5">Due in 22 days (14 August 2026)</p>
                <span className="inline-block mt-1 text-[10px] text-zinc-400">
                  92.4% certificates auto-verified
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-start gap-3">
              <div className="p-2 rounded-lg bg-violet-500/10 text-violet-400 shrink-0 mt-0.5">
                <Award className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold text-zinc-200">BRSR ESG Principle 6 Filing</p>
                <p className="text-zinc-400 text-[11px] mt-0.5">Annual Board Review</p>
                <span className="inline-block mt-1 text-[10px] text-violet-400">
                  Scope 3 CO2 avoid data linked
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Live Audit Stream */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4 shadow-lg">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-400" />
            Live Enterprise Audit & Compliance Log Stream
          </h2>
          <span className="text-[11px] text-zinc-500">Real-time Session Immutable Log</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="pb-3 pt-1 px-2">Timestamp</th>
                <th className="pb-3 pt-1 px-2">User / Actor</th>
                <th className="pb-3 pt-1 px-2">Action</th>
                <th className="pb-3 pt-1 px-2">Details</th>
                <th className="pb-3 pt-1 px-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-zinc-900/50 transition">
                  <td className="py-3 px-2 font-mono text-[11px] text-zinc-400">{log.timestamp}</td>
                  <td className="py-3 px-2 font-medium text-zinc-200">{log.user}</td>
                  <td className="py-3 px-2 font-semibold text-emerald-400">{log.action}</td>
                  <td className="py-3 px-2 text-zinc-400 max-w-md truncate">{log.details}</td>
                  <td className="py-3 px-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        log.status === 'SUCCESS'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : log.status === 'FLAGGED'
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-blue-500/20 text-blue-400'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
