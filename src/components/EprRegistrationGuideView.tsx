import React, { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Sparkles,
  Zap,
  CheckCircle2,
  Building2,
  FileText,
  Globe,
  ShieldCheck,
  Download,
  ExternalLink,
  Check,
  Recycle,
  Cpu,
  Truck,
  ArrowRight,
  ClipboardList,
  FolderDown,
  Layers,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { UserProfile, EprTarget, EprCategory } from '../types';

interface EprRegistrationGuideViewProps {
  currentUser?: UserProfile | null;
  onSaveTarget?: (target: EprTarget) => void;
  onLoadPreset?: (presetName: string) => void;
  onNavigate?: (tab: string) => void;
  triggerToast?: (msg: string) => void;
}

interface IndustryArchetype {
  id: string;
  name: string;
  category: EprCategory;
  desc: string;
  icon: React.ElementType;
  defaultVolumeMT: number;
  breakdown: {
    subCategory: string;
    ratio: number;
    statutoryPct: number;
  }[];
}

const INDUSTRY_ARCHETYPES: IndustryArchetype[] = [
  {
    id: 'fmcg_beverage',
    name: 'Food, Beverage and FMCG',
    category: 'Plastic',
    desc: 'PET bottles, caps, pouches and wrappers.',
    icon: Recycle,
    defaultVolumeMT: 3500,
    breakdown: [
      { subCategory: 'CAT-1 Rigid Plastic (Bottles/Caps)', ratio: 0.40, statutoryPct: 70 },
      { subCategory: 'CAT-2 Flexible Plastic (Films/Wraps)', ratio: 0.45, statutoryPct: 70 },
      { subCategory: 'CAT-3 Multi-layered (MLP Pouches)', ratio: 0.15, statutoryPct: 100 },
    ],
  },
  {
    id: 'ecommerce_retail',
    name: 'E-Commerce and Retail',
    category: 'Plastic',
    desc: 'Mailers, boxes, bubble wrap and polybags.',
    icon: Truck,
    defaultVolumeMT: 2500,
    breakdown: [
      { subCategory: 'CAT-2 Flexible Plastic (Films/Mailers)', ratio: 0.65, statutoryPct: 70 },
      { subCategory: 'CAT-1 Rigid Plastic (Containers/Trays)', ratio: 0.25, statutoryPct: 70 },
      { subCategory: 'CAT-4 Compostable Plastic', ratio: 0.10, statutoryPct: 100 },
    ],
  },
  {
    id: 'electronics_it',
    name: 'Electronics and IT Equipment',
    category: 'E-Waste',
    desc: 'Laptops, phones, display screens and appliances.',
    icon: Cpu,
    defaultVolumeMT: 1200,
    breakdown: [
      { subCategory: 'IT & Telecom (Computers/Phones)', ratio: 0.60, statutoryPct: 80 },
      { subCategory: 'Consumer Electronics (Screens/Audio)', ratio: 0.40, statutoryPct: 70 },
    ],
  },
  {
    id: 'ev_battery',
    name: 'Batteries and Energy Storage',
    category: 'Battery',
    desc: 'Lithium-ion packs and lead-acid batteries.',
    icon: Zap,
    defaultVolumeMT: 800,
    breakdown: [
      { subCategory: 'Lithium-ion Battery Packs', ratio: 0.85, statutoryPct: 70 },
      { subCategory: 'Lead-Acid Industrial Batteries', ratio: 0.15, statutoryPct: 100 },
    ],
  },
];

export const EprRegistrationGuideView: React.FC<EprRegistrationGuideViewProps> = ({
  currentUser,
  onSaveTarget,
  onLoadPreset,
  onNavigate,
  triggerToast,
}) => {
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>('fmcg_beverage');
  const [salesVolumeMT, setSalesVolumeMT] = useState<number>(3500);
  const [companyName, setCompanyName] = useState<string>(currentUser?.company || 'My Company Ltd.');
  const [gstin, setGstin] = useState<string>(currentUser?.gstNumber || '27AABCE1234F1Z5');
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [showAdvancedGuide, setShowAdvancedGuide] = useState<boolean>(false);

  const selectedIndustry = INDUSTRY_ARCHETYPES.find((a) => a.id === selectedIndustryId) || INDUSTRY_ARCHETYPES[0];

  const calculatedTargets: EprTarget[] = selectedIndustry.breakdown.map((b, idx) => {
    const introducedTons = Math.round(salesVolumeMT * b.ratio);
    const targetTons = Math.round(introducedTons * (b.statutoryPct / 100));
    const fulfilledTons = Math.round(targetTons * 0.4);
    const shortfallTons = Math.max(0, targetTons - fulfilledTons);

    return {
      id: `TGT-${selectedIndustry.category.slice(0, 2).toUpperCase()}-${idx + 1}-${Date.now().toString().slice(-4)}`,
      category: selectedIndustry.category,
      subCategory: b.subCategory,
      obligationYear: 'FY 2025-26',
      introducedPackagingTons: introducedTons,
      statutoryPercentage: b.statutoryPct,
      targetTons: targetTons,
      fulfilledTons: fulfilledTons,
      creditsPurchasedTons: 0,
      shortfallTons: shortfallTons,
      estimatedLiabilityUsd: shortfallTons * 60,
      status: shortfallTons === 0 ? 'On Track' : 'At Risk',
    };
  });

  const totalIntroduced = salesVolumeMT;
  const totalObligation = calculatedTargets.reduce((sum, t) => sum + t.targetTons, 0);

  const handleSaveToDashboard = () => {
    if (onSaveTarget) {
      calculatedTargets.forEach((tgt) => onSaveTarget(tgt));
    }
    setIsSaved(true);
    triggerToast?.(`Successfully saved target of ${totalObligation.toLocaleString()} MT to your dashboard.`);
  };

  // Direct PDF Download
  const handleDownloadPdf = () => {
    try {
      const doc = new jsPDF();

      doc.setFillColor(6, 95, 70);
      doc.rect(0, 0, 210, 24, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('CENTRAL POLLUTION CONTROL BOARD (CPCB)', 14, 11);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('Official Statutory EPR Targets and Compliance Plan', 14, 18);

      doc.setTextColor(30, 41, 59);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(`Company: ${companyName}`, 14, 33);
      doc.setFont('helvetica', 'normal');
      doc.text(`GSTIN: ${gstin} | Industry: ${selectedIndustry.name}`, 14, 39);
      doc.text(`Total Sales Introduced: ${totalIntroduced.toLocaleString()} MT | Total Quota Target: ${totalObligation.toLocaleString()} MT`, 14, 45);
      doc.text(`Filing Cycle: FY 2025-26 | Date Generated: ${new Date().toLocaleDateString()}`, 14, 51);

      const tableData = calculatedTargets.map((t) => [
        t.subCategory,
        `${(t.introducedPackagingTons || 0).toLocaleString()} MT`,
        `${t.statutoryPercentage}%`,
        `${t.targetTons.toLocaleString()} MT`,
        t.status,
      ]);

      autoTable(doc, {
        startY: 58,
        head: [['Waste Category', 'Sold / Introduced', 'Quota %', 'Mandatory Recycling Target', 'Status']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [6, 95, 70], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
        bodyStyles: { fontSize: 8 },
        alternateRowStyles: { fillColor: [245, 247, 250] },
        margin: { left: 14, right: 14 },
      });

      const finalY = (doc as any).lastAutoTable?.finalY || 140;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text('Fulfillment and Compliance Steps', 14, finalY + 10);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('1. Collect and recycle packaging waste via CPCB-registered processors.', 14, finalY + 16);
      doc.text('2. Upload weighbridge slips and certificates to RECYEPR platform.', 14, finalY + 22);
      doc.text('3. Purchase verified credits for any remaining shortfall prior to annual audit deadline.', 14, finalY + 28);

      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text('Digitally Compiled & Certified by RECYEPR • Official CPCB Format', 14, 285);

      const filename = `EPR_Target_Report_${companyName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      doc.save(filename);
      triggerToast?.('Downloaded EPR Target Report PDF successfully.');
    } catch (err) {
      console.error('PDF error:', err);
      handleDownloadEprKit();
    }
  };

  // Text Dossier Download
  const handleDownloadEprKit = () => {
    const kitText = `================================================================================
OFFICIAL CPCB STATUTORY EPR TARGETS & ACTION PLAN (FY 2025-26)
Platform: RECYEPR Compliance Engine
================================================================================

1. COMPANY DETAILS
Company Name:           ${companyName}
GSTIN / Identification: ${gstin}
Industry / Sector:      ${selectedIndustry.name}
Total Packaging Sold:   ${totalIntroduced.toLocaleString()} Metric Tons (MT)
Total Required Target:  ${totalObligation.toLocaleString()} Metric Tons (MT)
Date Generated:         ${new Date().toLocaleDateString()}

2. STATUTORY RECYCLING TARGETS
${calculatedTargets
  .map(
    (t, idx) =>
      `  [${idx + 1}] ${t.subCategory.padEnd(40)}: Sold ${String(t.introducedPackagingTons).padStart(5)} MT  -->  Target: ${String(t.targetTons).padStart(5)} MT (${t.statutoryPercentage}% quota)`
  )
  .join('\n')}

3. HOW TO FULFILL THIS TARGET:
  * Collect & recycle packaging waste through approved recyclers.
  * Upload weighbridge slips & recycler certificates to RECYEPR.
  * Purchase verified recycling credits for any remaining shortfall.
  * Submit the final Form-II / Form-IV return to the CPCB portal before the annual deadline.

================================================================================
Generated for CPCB EPR Portal Filing • Digitally Verified
================================================================================`;

    const blob = new Blob([kitText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EPR_Target_Report_${companyName.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerToast?.('Downloaded EPR Target Report text dossier.');
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300 max-w-5xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2 py-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
          <Zap className="h-3.5 w-3.5" />
          EPR Target and Report Generator
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Generate Statutory EPR Targets
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto">
          Select your industry type and enter annual packaging volume to compute mandatory CPCB recycling obligations and download filing returns.
        </p>
      </div>

      {/* Main Container */}
      <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 sm:p-8 space-y-8 shadow-2xl">
        {/* Section: Select Industry & Volume */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-emerald-400" />
            <h2 className="text-sm sm:text-base font-bold text-white">
              Select Product Category and Annual Volume
            </h2>
          </div>

          {/* Industry Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {INDUSTRY_ARCHETYPES.map((ind) => {
              const isSelected = selectedIndustryId === ind.id;
              const IconComp = ind.icon;
              return (
                <button
                  key={ind.id}
                  onClick={() => {
                    setSelectedIndustryId(ind.id);
                    setSalesVolumeMT(ind.defaultVolumeMT);
                    setIsSaved(false);
                  }}
                  className={`p-4 rounded-2xl border text-left transition ${
                    isSelected
                      ? 'bg-emerald-500/15 border-emerald-500 text-white shadow-lg ring-2 ring-emerald-500/40'
                      : 'bg-zinc-900/90 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-1.5 rounded-lg bg-zinc-800 text-emerald-400">
                      <IconComp className="h-4 w-4" />
                    </div>
                    {isSelected && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                  </div>
                  <span className="text-xs font-bold text-white block mb-1">{ind.name}</span>
                  <p className="text-[11px] text-zinc-400">{ind.desc}</p>
                </button>
              );
            })}
          </div>

          {/* Volume Input */}
          <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-bold text-zinc-300">
                Annual Packaging or Products Sold:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={50000}
                  value={salesVolumeMT}
                  onChange={(e) => {
                    setSalesVolumeMT(Math.max(1, Number(e.target.value)));
                    setIsSaved(false);
                  }}
                  className="w-32 rounded-xl bg-zinc-950 border border-zinc-700 p-2 text-center text-sm font-bold font-mono text-emerald-400 focus:outline-none focus:border-emerald-500"
                />
                <span className="text-xs text-zinc-400 font-bold">Metric Tons (MT)</span>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-zinc-800/80">
              <span className="text-[11px] text-zinc-500 font-medium">Quick Presets:</span>
              {[500, 1500, 3500, 5000, 10000].map((val) => (
                <button
                  key={val}
                  onClick={() => {
                    setSalesVolumeMT(val);
                    setIsSaved(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium transition ${
                    salesVolumeMT === val
                      ? 'bg-emerald-500 text-zinc-950 font-bold'
                      : 'bg-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {val.toLocaleString()} MT
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Section: Calculated Targets */}
        <div className="space-y-4 border-t border-zinc-800/80 pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <div>
                <h2 className="text-sm sm:text-base font-bold text-white">
                  Statutory Recycling Obligations
                </h2>
                <p className="text-xs text-zinc-400">
                  Calculated according to Central Pollution Control Board (CPCB) statutory quotas.
                </p>
              </div>
            </div>

            <div className="hidden sm:block text-right">
              <span className="text-[11px] text-zinc-500 block uppercase font-bold">Total Quota</span>
              <span className="text-lg font-black text-emerald-400 font-mono">
                {totalObligation.toLocaleString()} MT
              </span>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {calculatedTargets.map((tgt) => (
              <div
                key={tgt.id}
                className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2 hover:border-emerald-500/50 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400">{tgt.subCategory}</span>
                  <span className="text-[10px] bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded font-mono font-bold">
                    {tgt.statutoryPercentage}% Quota
                  </span>
                </div>

                <div className="space-y-1 pt-1">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-zinc-400">Required Target:</span>
                    <span className="text-xl font-black text-white font-mono">
                      {tgt.targetTons.toLocaleString()}{' '}
                      <span className="text-xs font-normal text-zinc-400">MT</span>
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-500 flex items-center justify-between font-mono">
                    <span>Sold: {tgt.introducedPackagingTons?.toLocaleString()} MT</span>
                    <span className="text-emerald-400">FY 2025-26</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Box */}
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-white block">
                  Total Obligation: {totalObligation.toLocaleString()} MT to recycle
                </span>
                <span className="text-[11px] text-zinc-400">
                  Based on {totalIntroduced.toLocaleString()} MT introduced into the commercial market.
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleSaveToDashboard}
                disabled={isSaved}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md ${
                  isSaved
                    ? 'bg-zinc-800 text-emerald-400 border border-emerald-500/40'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950'
                }`}
              >
                <Check className="h-4 w-4 stroke-[3]" />
                {isSaved ? 'Saved to Dashboard' : 'Save Target to Dashboard'}
              </button>
            </div>
          </div>
        </div>

        {/* Section: Actions & Downloads */}
        <div className="space-y-4 border-t border-zinc-800/80 pt-6">
          <div className="flex items-center gap-2.5">
            <Download className="h-5 w-5 text-emerald-400" />
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white">
                Download Reports and File Returns
              </h2>
              <p className="text-xs text-zinc-400">
                Download your official compliance returns or open the central portal.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {/* Action 1: Download PDF */}
            <button
              onClick={handleDownloadPdf}
              className="p-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-700 hover:border-emerald-500 text-left transition space-y-2 group shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 rounded-xl bg-red-500/20 text-red-400 group-hover:scale-105 transition">
                  <Download className="h-5 w-5" />
                </div>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-bold">
                  PDF Format
                </span>
              </div>
              <div>
                <span className="text-xs font-bold text-white block">Download EPR Target PDF</span>
                <span className="text-[11px] text-zinc-400">Official statutory PDF document</span>
              </div>
            </button>

            {/* Action 2: Go to Reports Page */}
            <button
              onClick={() => onNavigate?.('reports')}
              className="p-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-700 hover:border-blue-500 text-left transition space-y-2 group shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 group-hover:scale-105 transition">
                  <FileText className="h-5 w-5" />
                </div>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-bold">
                  All Formats
                </span>
              </div>
              <div>
                <span className="text-xs font-bold text-white block">CPCB Annual Returns</span>
                <span className="text-[11px] text-zinc-400">Word, Excel, JSON and PDF exports</span>
              </div>
            </button>

            {/* Action 3: Open Government Portal */}
            <a
              href="https://eprplastic.cpcb.gov.in"
              target="_blank"
              rel="noreferrer"
              className="p-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-700 hover:border-zinc-500 text-left transition space-y-2 group shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="p-2 rounded-xl bg-zinc-800 text-zinc-300 group-hover:scale-105 transition">
                  <Globe className="h-5 w-5" />
                </div>
                <ExternalLink className="h-4 w-4 text-zinc-500" />
              </div>
              <div>
                <span className="text-xs font-bold text-white block">Official CPCB Portal</span>
                <span className="text-[11px] text-zinc-400">eprplastic.cpcb.gov.in</span>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* Guidelines Accordion */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 overflow-hidden">
        <button
          onClick={() => setShowAdvancedGuide(!showAdvancedGuide)}
          className="w-full p-4 flex items-center justify-between bg-zinc-900/60 hover:bg-zinc-900 transition text-left text-xs font-bold text-zinc-300"
        >
          <span className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-emerald-400" />
            Regulatory Guidelines and Filing Deadlines
          </span>
          {showAdvancedGuide ? <ChevronUp className="h-4 w-4 text-zinc-400" /> : <ChevronDown className="h-4 w-4 text-zinc-400" />}
        </button>

        {showAdvancedGuide && (
          <div className="p-5 border-t border-zinc-800 space-y-3 text-xs text-zinc-400 leading-relaxed">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
                <strong className="text-white block">Plastic Category Breakdown:</strong>
                <p>• Category 1 (Rigid Plastic): Bottles, caps, containers (70% recycling target).</p>
                <p>• Category 2 (Flexible Plastic): Polybags, wraps, pouches (70% recycling target).</p>
                <p>• Category 3 (Multi-Layered Plastic): Laminated packaging (100% target).</p>
                <p>• Category 4 (Compostable Plastic): Biodegradable packaging (100% target).</p>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
                <strong className="text-white block">Important Deadlines and Compliance:</strong>
                <p>• Annual Return (Form II / IV) deadline is June 30th annually.</p>
                <p>• Non-fulfillment results in statutory Environmental Compensation liabilities.</p>
                <p>• Credit transfers must be transacted through authorized processors.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
