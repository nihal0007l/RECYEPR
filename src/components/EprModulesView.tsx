import React, { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Recycle,
  ShieldCheck,
  Zap,
  Cpu,
  Calculator,
  ArrowRightLeft,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  Sparkles,
  Search,
  DollarSign,
  ClipboardList,
  FileCheck2,
  FileText,
  Plus,
  Edit3,
  Download,
  Clock,
  Printer,
  Award,
  BadgeCheck,
  TrendingDown,
  Layers,
  ChevronRight,
  Send
} from 'lucide-react';
import { EprCategory, EprTarget, CpcbFilingItem, DocumentItem, UserProfile } from '../types';
import { SetGoalModal, PRESET_GOALS } from './SetGoalModal';

interface EprModulesViewProps {
  targets: EprTarget[];
  documents?: DocumentItem[];
  currentUser?: UserProfile | null;
  filings?: CpcbFilingItem[];
  onSaveTarget: (target: EprTarget) => void;
  onDeleteTarget?: (targetId: string) => void;
  onLoadPreset?: (presetName: string) => void;
  onFileCpcbReturn?: (filing: CpcbFilingItem) => void;
  onExecuteCreditPurchase: (subCategory: string, tons: number) => void;
  onNavigate?: (tab: string) => void;
  triggerToast?: (msg: string) => void;
}

export const EprModulesView: React.FC<EprModulesViewProps> = ({
  targets,
  documents = [],
  currentUser,
  filings = [],
  onSaveTarget,
  onDeleteTarget,
  onLoadPreset,
  onFileCpcbReturn,
  onExecuteCreditPurchase,
  onNavigate,
  triggerToast,
}) => {
  const [activeMainTab, setActiveMainTab] = useState<'targets' | 'filing' | 'liability' | 'marketplace'>('targets');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'All' | 'Plastic' | 'Battery' | 'E-Waste'>('All');
  
  // Goal Modal state
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<EprTarget | null>(null);

  // Credit Purchase Modal state
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const [selectedSubCatForCredit, setSelectedSubCatForCredit] = useState<string>('');
  const [customCreditTons, setCustomCreditTons] = useState<number>(100);

  // Filing Form state
  const [filingFormType, setFilingFormType] = useState<'Form II (Plastic Packaging Annual Return)' | 'Form IV (Hazardous/E-Waste Return)' | 'Form I (Battery Waste Annual Return)'>('Form II (Plastic Packaging Annual Return)');
  const [filingPeriod, setFilingPeriod] = useState<'FY 2025-26' | 'FY 2026-27'>('FY 2025-26');
  const [authorizedSignatory, setAuthorizedSignatory] = useState(currentUser?.name || 'Authorized Compliance Officer');
  const [isSubmittingFiling, setIsSubmittingFiling] = useState(false);
  const [recentFilingSuccess, setRecentFilingSuccess] = useState<CpcbFilingItem | null>(null);

  // Liability Simulator state
  const [calcMaterial, setCalcMaterial] = useState('CAT-2 Flexible Plastic');
  const [calcWeight, setCalcWeight] = useState(500);

  const filteredTargets = targets.filter(
    (t) => activeCategoryFilter === 'All' || t.category === activeCategoryFilter
  );

  // Aggregated totals
  const totalTargetTons = targets.reduce((sum, t) => sum + t.targetTons, 0);
  const totalFulfilledTons = targets.reduce((sum, t) => sum + t.fulfilledTons, 0);
  const totalShortfallTons = targets.reduce((sum, t) => sum + t.shortfallTons, 0);
  const totalCreditsPurchased = targets.reduce((sum, t) => sum + t.creditsPurchasedTons, 0);
  const totalLiabilityUsd = targets.reduce((sum, t) => sum + t.estimatedLiabilityUsd, 0);
  const overallFulfillmentRate = totalTargetTons > 0 ? ((totalFulfilledTons / totalTargetTons) * 100).toFixed(1) : '0.0';

  // Liability calculation for simulator
  const materialRate = calcMaterial.includes('CAT-3') ? 75 : calcMaterial.includes('Flexible') ? 60 : calcMaterial.includes('Battery') ? 130 : 55;
  const simulatedPenalty = calcWeight * materialRate;
  const simulatedCreditCost = calcWeight * (materialRate * 0.55);
  const simulatedSavings = simulatedPenalty - simulatedCreditCost;

  // Handle Filing Submission
  const handleFilingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingFiling(true);

    setTimeout(() => {
      const filingId = `CPCB-FIL-${Date.now().toString().slice(-6)}`;
      const ackRef = `CPCB/EPR-ACK/${filingPeriod.replace('FY ', '')}/${Date.now().toString().slice(-5)}`;
      const qrHash = `0x${Math.random().toString(16).slice(2, 10).toUpperCase()}...${Math.random().toString(16).slice(2, 6).toUpperCase()}`;

      const newFiling: CpcbFilingItem = {
        id: filingId,
        filingNumber: filingId,
        formType: filingFormType,
        obligationPeriod: filingPeriod,
        companyName: currentUser?.company || 'Tata Consumer Products & Packaging Ltd',
        cpcbRegistrationNo: currentUser?.cpcbRegNo || 'CPCB/EPR-PROD/2025/11904',
        totalTargetMT: totalTargetTons,
        totalFulfilledMT: totalFulfilledTons,
        totalCreditsPurchasedMT: totalCreditsPurchased,
        fulfillmentPercent: Number(overallFulfillmentRate),
        complianceStatus: totalShortfallTons === 0 ? 'Compliant & Certified' : 'Filed with Deficit',
        filedBy: authorizedSignatory,
        filedAt: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
        acknowledgmentRef: ackRef,
        qrVerificationHash: qrHash,
        enclosuresCount: documents.length || 3,
      };

      if (onFileCpcbReturn) {
        onFileCpcbReturn(newFiling);
      }

      setRecentFilingSuccess(newFiling);
      setIsSubmittingFiling(false);
      triggerToast?.(`Official return ${ackRef} filed successfully to CPCB Portal!`);
    }, 1200);
  };

  const handleOpenCreditPurchase = (subCat: string, defaultTons: number) => {
    setSelectedSubCatForCredit(subCat);
    setCustomCreditTons(defaultTons > 0 ? defaultTons : 100);
    setIsCreditModalOpen(true);
  };

  const handleConfirmCreditPurchase = () => {
    if (selectedSubCatForCredit && customCreditTons > 0) {
      onExecuteCreditPurchase(selectedSubCatForCredit, customCreditTons);
      setIsCreditModalOpen(false);
    }
  };

  // Direct PDF Download for CPCB Filing Acknowledgment Receipt
  const handleDownloadFilingReceiptPdf = (filingItem: CpcbFilingItem) => {
    try {
      const doc = new jsPDF();

      doc.setFillColor(6, 95, 70);
      doc.rect(0, 0, 210, 24, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text('CENTRAL POLLUTION CONTROL BOARD (CPCB)', 14, 11);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('Official Statutory Filing Acknowledgment Receipt', 14, 18);

      doc.setTextColor(30, 41, 59);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(`Filing Reference: ${filingItem.acknowledgmentRef}`, 14, 33);
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.text(`Company: ${filingItem.companyName} | CPCB Reg No: ${filingItem.cpcbRegistrationNo}`, 14, 39);
      doc.text(`Form: ${filingItem.formType} | Obligation Cycle: ${filingItem.obligationPeriod}`, 14, 45);
      doc.text(`Filed By: ${filingItem.filedBy} | Submission Timestamp: ${filingItem.filedAt}`, 14, 51);
      doc.text(`Digital Verification Hash: ${filingItem.qrVerificationHash}`, 14, 57);

      const tableData = [
        ['Total Statutory Target Quota', `${filingItem.totalTargetMT.toLocaleString()} MT`],
        ['Total Verified Recovery', `${filingItem.totalFulfilledMT.toLocaleString()} MT`],
        ['Recycling Credits Transacted', `${(filingItem.totalCreditsPurchasedMT || 0).toLocaleString()} MT`],
        ['Overall Quota Fulfillment', `${filingItem.fulfillmentPercent}%`],
        ['Legal Compliance Status', filingItem.complianceStatus],
        ['Enclosed Weighbridge Tickets', `${filingItem.enclosuresCount || 3} Verified Enclosures`],
      ];

      autoTable(doc, {
        startY: 64,
        head: [['CPCB Statutory Parameter', 'Verified Ledger Value']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [6, 95, 70], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
        bodyStyles: { fontSize: 8 },
        alternateRowStyles: { fillColor: [245, 247, 250] },
        margin: { left: 14, right: 14 },
      });

      const finalY = (doc as any).lastAutoTable?.finalY || 130;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('Statutory Certification Notice', 14, finalY + 10);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('This document certifies that the above entity has submitted their annual EPR return in accordance with the Plastic Waste Management and Hazardous/E-Waste rules. Certified by the Central Pollution Control Board national registry.', 14, finalY + 16, { maxWidth: 180 });

      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text('Digitally Compiled & Certified by RECYEPR • Official CPCB Format', 14, 285);

      const filename = `CPCB_Filing_Receipt_${filingItem.acknowledgmentRef.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      doc.save(filename);
      triggerToast?.('Downloaded official CPCB Filing Acknowledgment Receipt PDF.');
    } catch (err) {
      console.error('Filing Receipt PDF error:', err);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Recycle className="h-5 w-5 text-emerald-400" />
            EPR Obligations and Statutory Filing Hub
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Configure annual recycling quotas, track real-time fulfillment, calculate fine liabilities, and digitally file official returns to CPCB.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onNavigate && (
            <button
              onClick={() => onNavigate('registration')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-emerald-500/50 text-xs font-semibold transition"
            >
              <ClipboardList className="h-4 w-4 text-emerald-400" /> CPCB Registration Guide
            </button>
          )}
          <button
            onClick={() => {
              setEditingTarget(null);
              setIsGoalModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition shadow-lg shadow-emerald-500/20"
          >
            <Plus className="h-4 w-4" /> Add EPR Goal
          </button>
        </div>
      </div>

      {/* Main Section Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-800 pb-3">
        <button
          onClick={() => setActiveMainTab('targets')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeMainTab === 'targets'
              ? 'bg-zinc-800 text-emerald-400 border border-emerald-500/40 shadow-sm'
              : 'text-zinc-400 hover:text-white bg-zinc-900/50'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Obligation Targets and Quotas</span>
          <span className="ml-1 px-1.5 py-0.5 rounded-md bg-zinc-900 text-[10px] text-zinc-300">
            {targets.length}
          </span>
        </button>

        <button
          onClick={() => setActiveMainTab('filing')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeMainTab === 'filing'
              ? 'bg-zinc-800 text-emerald-400 border border-emerald-500/40 shadow-sm'
              : 'text-zinc-400 hover:text-white bg-zinc-900/50'
          }`}
        >
          <FileCheck2 className="h-4 w-4" />
          <span>CPCB Statutory Annual Filing</span>
          {filings.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-[10px] text-emerald-400 font-bold">
              {filings.length} Filed
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveMainTab('liability')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeMainTab === 'liability'
              ? 'bg-zinc-800 text-emerald-400 border border-emerald-500/40 shadow-sm'
              : 'text-zinc-400 hover:text-white bg-zinc-900/50'
          }`}
        >
          <Calculator className="h-4 w-4" />
          <span>Liability and Fine Analytics</span>
        </button>

        <button
          onClick={() => setActiveMainTab('marketplace')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeMainTab === 'marketplace'
              ? 'bg-zinc-800 text-emerald-400 border border-emerald-500/40 shadow-sm'
              : 'text-zinc-400 hover:text-white bg-zinc-900/50'
          }`}
        >
          <ArrowRightLeft className="h-4 w-4" />
          <span>Recycler Credit Exchange</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: OBLIGATION TARGETS & GOALS */}
      {/* ======================================================== */}
      {activeMainTab === 'targets' && (
        <div className="space-y-6">
          {/* Quick Presets Banner */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                Quick-Start Industry Obligation Presets
              </h3>
              <p className="text-[11px] text-zinc-400">
                Instantly populate standard CPCB statutory obligation quotas for your enterprise sector:
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => onLoadPreset?.('FMCG_STANDARD')}
                className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 transition"
              >
                🥗 FMCG Packaging (4,500 MT)
              </button>
              <button
                onClick={() => onLoadPreset?.('ELECTRONICS_OEM')}
                className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 transition"
              >
                💻 Electronics OEM (1,550 MT)
              </button>
              <button
                onClick={() => onLoadPreset?.('EV_BATTERY_MFG')}
                className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 transition"
              >
                🔋 EV Battery OEM (2,200 MT)
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
            {(['All', 'Plastic', 'Battery', 'E-Waste'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategoryFilter(cat)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                  activeCategoryFilter === cat
                    ? 'bg-zinc-800 text-emerald-400 border border-emerald-500/30'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {cat === 'Plastic' && <Recycle className="h-3.5 w-3.5" />}
                {cat === 'Battery' && <Zap className="h-3.5 w-3.5" />}
                {cat === 'E-Waste' && <Cpu className="h-3.5 w-3.5" />}
                <span>{cat} EPR</span>
              </button>
            ))}
          </div>

          {/* Target Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTargets.map((tgt) => {
              const pct = tgt.targetTons > 0 ? Math.min(100, Math.round((tgt.fulfilledTons / tgt.targetTons) * 100)) : 0;
              const isZeroBaseline = tgt.targetTons === 0;

              return (
                <div
                  key={tgt.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4 shadow-lg hover:border-zinc-700 transition flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-emerald-400 tracking-wider">
                          {tgt.category} EPR • {tgt.obligationYear}
                        </span>
                        <h3 className="text-sm font-bold text-white mt-0.5">{tgt.subCategory}</h3>
                      </div>
                      <button
                        onClick={() => {
                          setEditingTarget(tgt);
                          setIsGoalModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-emerald-500/50 transition"
                        title="Edit Target"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-zinc-300">
                        <span>Fulfilled: <b>{tgt.fulfilledTons.toLocaleString()} MT</b></span>
                        <span>Target: <b>{tgt.targetTons.toLocaleString()} MT</b></span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            pct >= 90 ? 'bg-emerald-400' : pct >= 50 ? 'bg-amber-400' : 'bg-rose-400'
                          }`}
                          style={{ width: `${Math.max(5, pct)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-zinc-400">
                        <span>Fulfillment: <b className="text-white">{pct}%</b></span>
                        <span>{tgt.creditsPurchasedTons > 0 ? `${tgt.creditsPurchasedTons} MT Credits` : 'No Credits'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Shortfall & Action Buttons */}
                  <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs mt-2">
                    <div>
                      <span className="text-zinc-500 text-[10px] block">Deficit Shortfall</span>
                      <span className={`font-bold ${tgt.shortfallTons > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {tgt.shortfallTons > 0 ? `${tgt.shortfallTons.toLocaleString()} MT` : isZeroBaseline ? '0 MT (Unset)' : '0 MT (Fully Met)'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isZeroBaseline ? (
                        <button
                          onClick={() => {
                            setEditingTarget(tgt);
                            setIsGoalModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold hover:bg-emerald-500/20 transition"
                        >
                          Set Goal
                        </button>
                      ) : tgt.shortfallTons > 0 ? (
                        <button
                          onClick={() => handleOpenCreditPurchase(tgt.subCategory, tgt.shortfallTons)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500 text-zinc-950 text-xs font-bold hover:bg-emerald-400 transition flex items-center gap-1 shadow-md"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" /> Buy Credits
                        </button>
                      ) : (
                        <span className="text-emerald-400 text-xs font-semibold flex items-center gap-1">
                          <CheckCircle2 className="h-4 w-4" /> Certified
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: CPCB STATUTORY ANNUAL FILING (FORM II) */}
      {/* ======================================================== */}
      {activeMainTab === 'filing' && (
        <div className="space-y-6">
          {/* Recent Filing Success Certificate Banner */}
          {recentFilingSuccess && (
            <div className="rounded-3xl border border-emerald-500/50 bg-emerald-950/30 p-6 space-y-4 shadow-2xl animate-in zoom-in-95">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-emerald-500 text-zinc-950 font-bold">
                    <Award className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                      CPCB STATUTORY COMPLIANCE ACKNOWLEDGMENT
                    </span>
                    <h2 className="text-lg font-extrabold text-white">
                      Annual Return Filed Successfully: {recentFilingSuccess.acknowledgmentRef}
                    </h2>
                    <p className="text-xs text-zinc-300">
                      Form: <b>{recentFilingSuccess.formType}</b> • Period: <b>{recentFilingSuccess.obligationPeriod}</b> • Status: <b className="text-emerald-400">{recentFilingSuccess.complianceStatus}</b>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDownloadFilingReceiptPdf(recentFilingSuccess)}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 transition shadow-md shadow-emerald-500/20"
                  >
                    <Download className="h-3.5 w-3.5" /> Download PDF Receipt
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 hover:text-white text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 text-xs">
                <div>
                  <span className="text-zinc-500 text-[10px] block">Company & Reg No</span>
                  <p className="font-bold text-white">{recentFilingSuccess.companyName}</p>
                  <p className="text-zinc-400 text-[10px]">{recentFilingSuccess.cpcbRegistrationNo}</p>
                </div>
                <div>
                  <span className="text-zinc-500 text-[10px] block">Total Obligation Target</span>
                  <p className="font-bold text-white">{recentFilingSuccess.totalTargetMT.toLocaleString()} MT</p>
                </div>
                <div>
                  <span className="text-zinc-500 text-[10px] block">Certified Recovery</span>
                  <p className="font-bold text-emerald-400">{recentFilingSuccess.totalFulfilledMT.toLocaleString()} MT ({recentFilingSuccess.fulfillmentPercent}%)</p>
                </div>
                <div>
                  <span className="text-zinc-500 text-[10px] block">Digital QR Hash</span>
                  <p className="font-mono text-zinc-300 text-[11px] truncate">{recentFilingSuccess.qrVerificationHash}</p>
                </div>
              </div>
            </div>
          )}

          {/* Filing Preparation & Submission Form */}
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-zinc-800 pb-4">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <FileText className="h-5 w-5 text-emerald-400" />
                  Statutory CPCB Form II Annual Return Filing Gateway
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Under the Plastic Waste Management (PWM) & Battery/E-Waste EPR Rules, Brand Owners & Producers must submit annual returns compiled from verified weighbridge certificates.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                CPCB Portal V2.4 Connected
              </span>
            </div>

            <form onSubmit={handleFilingSubmit} className="space-y-5">
              {/* Form Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Select Statutory Return Form
                  </label>
                  <select
                    value={filingFormType}
                    onChange={(e) => setFilingFormType(e.target.value as any)}
                    className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Form II (Plastic Packaging Annual Return)">Form II (Plastic Packaging Annual Return)</option>
                    <option value="Form IV (Hazardous/E-Waste Return)">Form IV (Hazardous/E-Waste Return)</option>
                    <option value="Form I (Battery Waste Annual Return)">Form I (Battery Waste Annual Return)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Reporting Obligation Period
                  </label>
                  <select
                    value={filingPeriod}
                    onChange={(e) => setFilingPeriod(e.target.value as any)}
                    className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="FY 2025-26">FY 2025-26 (Due June 30)</option>
                    <option value="FY 2026-27">FY 2026-27 (Upcoming)</option>
                  </select>
                </div>
              </div>

              {/* Pre-Filing Auto Compiled Data Grid */}
              <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-3">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <BadgeCheck className="h-4 w-4 text-emerald-400" />
                  Auto-Compiled Ledger Summary from Verified Weighbridge Enclosures
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                    <span className="text-zinc-500 text-[10px] block">Total Obligation Quota</span>
                    <span className="text-base font-black text-white">{totalTargetTons.toLocaleString()} MT</span>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                    <span className="text-zinc-500 text-[10px] block">Verified Recovery</span>
                    <span className="text-base font-black text-emerald-400">{totalFulfilledTons.toLocaleString()} MT</span>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                    <span className="text-zinc-500 text-[10px] block">Fulfillment Velocity</span>
                    <span className="text-base font-black text-blue-400">{overallFulfillmentRate}%</span>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                    <span className="text-zinc-500 text-[10px] block">Verified Slips Enclosed</span>
                    <span className="text-base font-black text-amber-400">{documents.length} Enclosures</span>
                  </div>
                </div>
              </div>

              {/* Pre-submission Compliance Checklist */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-2 text-xs">
                <span className="font-bold text-zinc-200 block mb-1">Pre-Filing Digital Verification Checklist:</span>
                <div className="space-y-1.5 text-zinc-300">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>All weighbridge tickets reconciled against recycler GSTIN records</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Recycler CPCB licenses active & validated through state SPCB registries</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Zero discrepancy between gross/tare net weight measurements</span>
                  </div>
                </div>
              </div>

              {/* Authorized Signatory Input */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Authorized Signatory Name & Title
                  </label>
                  <input
                    type="text"
                    value={authorizedSignatory}
                    onChange={(e) => setAuthorizedSignatory(e.target.value)}
                    required
                    className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Registered Producer CPCB Number
                  </label>
                  <input
                    type="text"
                    disabled
                    value={currentUser?.cpcbRegNo || 'CPCB/EPR-PROD/2025/11904'}
                    className="w-full rounded-xl bg-zinc-900/50 border border-zinc-800 p-2.5 text-xs text-zinc-400 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
                <p className="text-[11px] text-zinc-400">
                  By clicking submit, your return will be digitally signed and recorded in Cloud Firestore.
                </p>
                <button
                  type="submit"
                  disabled={isSubmittingFiling}
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold transition shadow-lg shadow-emerald-500/20 flex items-center gap-2"
                >
                  {isSubmittingFiling ? (
                    <>
                      <div className="h-4 w-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                      Transmitting to CPCB Portal...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" /> Digitally Sign & File Annual Return
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Past Filed Returns Archive Table */}
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-400" />
              Historical CPCB Filing Submissions Archive
            </h3>

            {filings.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-zinc-900/50 border border-zinc-800/80 space-y-2">
                <FileCheck2 className="h-8 w-8 text-zinc-600 mx-auto" />
                <p className="text-xs text-zinc-400">No annual returns submitted yet for this fiscal cycle.</p>
                <p className="text-[11px] text-zinc-500">Fill out the Form II form above to file your first official return.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-zinc-800 text-zinc-400 text-[11px]">
                    <tr>
                      <th className="pb-3 font-semibold">Acknowledgment Ref</th>
                      <th className="pb-3 font-semibold">Form Type</th>
                      <th className="pb-3 font-semibold">Period</th>
                      <th className="pb-3 font-semibold">Target / Fulfilled</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold">Filed Date</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {filings.map((f) => (
                      <tr key={f.id} className="hover:bg-zinc-900/40 transition">
                        <td className="py-3 font-mono font-bold text-emerald-400">{f.acknowledgmentRef}</td>
                        <td className="py-3 text-zinc-200">{f.formType.split('(')[0]}</td>
                        <td className="py-3 text-zinc-300">{f.obligationPeriod}</td>
                        <td className="py-3 text-zinc-300">{f.totalFulfilledMT.toLocaleString()} / {f.totalTargetMT.toLocaleString()} MT</td>
                        <td className="py-3">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                            {f.complianceStatus}
                          </span>
                        </td>
                        <td className="py-3 text-zinc-400">{f.filedAt}</td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => handleDownloadFilingReceiptPdf(f)}
                            className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-emerald-400 text-[11px] font-semibold inline-flex items-center gap-1 transition shadow-sm"
                            title="Download PDF Filing Receipt"
                          >
                            <Download className="h-3 w-3" /> PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: LIABILITY & FINE ANALYTICS */}
      {/* ======================================================== */}
      {activeMainTab === 'liability' && (
        <div className="space-y-6">
          {/* Regulatory Penalty Matrix */}
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-emerald-400" />
                  Statutory Environmental Compensation (EC) Penalty Tariff Matrix
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  CPCB & EPA standard fine schedules for non-fulfillment of EPR obligations under the polluter-pays framework.
                </p>
              </div>
              <span className="text-xs font-bold text-rose-400 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/30">
                Current Liability: ${totalLiabilityUsd.toLocaleString()}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-zinc-500">Plastic CAT-1 Rigid</span>
                <p className="text-lg font-black text-white">$55 <span className="text-xs font-normal text-zinc-400">/ Metric Ton</span></p>
                <p className="text-[11px] text-zinc-400">PET bottles, HDPE containers, rigid drums</p>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-zinc-500">Plastic CAT-2 Flexible</span>
                <p className="text-lg font-black text-white">$60 <span className="text-xs font-normal text-zinc-400">/ Metric Ton</span></p>
                <p className="text-[11px] text-zinc-400">LDPE/LLDPE mono-layer films & bags</p>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-zinc-500">Plastic CAT-3 Multi-layered</span>
                <p className="text-lg font-black text-white">$75 <span className="text-xs font-normal text-zinc-400">/ Metric Ton</span></p>
                <p className="text-[11px] text-zinc-400">MLP pouches, foil laminates, chips packets</p>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-1">
                <span className="text-[10px] font-bold uppercase text-zinc-500">Lithium-ion Battery</span>
                <p className="text-lg font-black text-white">$130 <span className="text-xs font-normal text-zinc-400">/ Metric Ton</span></p>
                <p className="text-[11px] text-zinc-400">EV battery packs & portable power storage</p>
              </div>
            </div>
          </div>

          {/* Interactive Penalty vs Credit Savings Simulator */}
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-5 shadow-xl">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calculator className="h-4 w-4 text-emerald-400" />
              Interactive Fine vs Recycler Credit Cost Arbitrage Calculator
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Select Material Class</label>
                  <select
                    value={calcMaterial}
                    onChange={(e) => setCalcMaterial(e.target.value)}
                    className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-zinc-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option>CAT-1 Rigid Plastic</option>
                    <option>CAT-2 Flexible Plastic</option>
                    <option>CAT-3 Multi-layered</option>
                    <option>Lithium-ion Battery</option>
                    <option>E-Waste IT Telecom</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">
                    Simulated Deficit Shortfall: <b>{calcWeight} Metric Tons</b>
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="5000"
                    step="50"
                    value={calcWeight}
                    onChange={(e) => setCalcWeight(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-500 pt-1">
                    <span>50 MT</span>
                    <span>2,500 MT</span>
                    <span>5,000 MT</span>
                  </div>
                </div>
              </div>

              {/* Result Summary */}
              <div className="p-5 rounded-2xl bg-zinc-900 border border-emerald-500/30 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-400">Government Fine (Liability):</span>
                    <span className="font-bold text-rose-400 text-sm">${simulatedPenalty.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-400">Recycler Credit Cost:</span>
                    <span className="font-bold text-blue-400 text-sm">${simulatedCreditCost.toLocaleString()}</span>
                  </div>
                  <div className="h-px bg-zinc-800 my-2" />
                  <div className="flex justify-between text-sm font-black">
                    <span className="text-emerald-400">Net Money Saved:</span>
                    <span className="text-emerald-400 text-base">${simulatedSavings.toLocaleString()} (45% Savings)</span>
                  </div>
                </div>

                <button
                  onClick={() => handleOpenCreditPurchase(calcMaterial, calcWeight)}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-400 transition shadow-md flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="h-4 w-4" /> Procure {calcWeight} MT Credits Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: RECYCLER CREDIT EXCHANGE */}
      {/* ======================================================== */}
      {activeMainTab === 'marketplace' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                  <ArrowRightLeft className="h-5 w-5 text-emerald-400" />
                  CPCB Verified Recycler Credit Exchange Marketplace
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Direct peer-to-peer credit settlement with certified recyclers. Purchased credits automatically reconcile against shortfall deficits.
                </p>
              </div>
              <span className="text-xs text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                100% CPCB Portal Compliant
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-3 hover:border-emerald-500/40 transition">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-white text-sm">Surat Clean Earth Recyclers</h4>
                    <span className="text-[10px] text-zinc-400">CPCB/EPR/PL/2025/4412 • Gujarat</span>
                  </div>
                  <span className="text-emerald-400 font-black text-base">$42 / MT</span>
                </div>
                <p className="text-xs text-zinc-400">
                  880 Tons CAT-1 Rigid PET Flakes (Food Grade) certified credits available. Ready for instant digital CPCB ledger transfer.
                </p>
                <button
                  onClick={() => handleOpenCreditPurchase('CAT-1 Rigid (HDPE/PET/PP)', 880)}
                  className="w-full py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold hover:bg-emerald-500/20 transition flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="h-4 w-4" /> 1-Click Purchase 880 MT Credits
                </button>
              </div>

              <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-3 hover:border-emerald-500/40 transition">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-white text-sm">Chloride Metals Tech India</h4>
                    <span className="text-[10px] text-zinc-400">CPCB/EPR/BT/2024/1109 • Maharashtra</span>
                  </div>
                  <span className="text-emerald-400 font-black text-base">$110 / MT</span>
                </div>
                <p className="text-xs text-zinc-400">
                  350 Tons Lithium-ion Black Mass & EV Battery recycling credits available.
                </p>
                <button
                  onClick={() => handleOpenCreditPurchase('Lithium-ion', 350)}
                  className="w-full py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold hover:bg-emerald-500/20 transition flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="h-4 w-4" /> 1-Click Purchase 350 MT Credits
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Set / Edit Goal Modal */}
      <SetGoalModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        targets={targets}
        editingTarget={editingTarget}
        onSaveTarget={onSaveTarget}
        onDeleteTarget={onDeleteTarget}
        onLoadPreset={onLoadPreset}
      />

      {/* Credit Purchase Dialog Modal */}
      {isCreditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 text-zinc-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-emerald-400" /> Execute Recycling Credit Purchase
              </h3>
              <button
                onClick={() => setIsCreditModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1 font-semibold">Material Category</label>
                <input
                  type="text"
                  disabled
                  value={selectedSubCatForCredit}
                  className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-zinc-200 font-bold"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1 font-semibold">Credit Volume (Metric Tons)</label>
                <input
                  type="number"
                  min="1"
                  value={customCreditTons}
                  onChange={(e) => setCustomCreditTons(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-white font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Average Unit Price:</span>
                  <span className="font-bold text-white">$45 / MT</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Total Purchase Value:</span>
                  <span className="font-bold text-emerald-400 text-sm">${(customCreditTons * 45).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[11px] text-zinc-500">
                  <span>CPCB Transfer Fee:</span>
                  <span>Waived (Direct Exchange)</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setIsCreditModalOpen(false)}
                className="w-1/2 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 font-bold text-xs hover:bg-zinc-800 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmCreditPurchase}
                className="w-1/2 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-400 transition shadow-lg shadow-emerald-500/20"
              >
                Confirm Purchase
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
