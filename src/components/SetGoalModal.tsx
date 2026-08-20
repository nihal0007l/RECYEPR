import React, { useState, useEffect } from 'react';
import {
  Target,
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  Layers,
  Zap,
  Cpu,
  Recycle,
  AlertCircle,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import { EprCategory, EprTarget } from '../types';

interface SetGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  targets: EprTarget[];
  onSaveTarget: (target: EprTarget) => void;
  onDeleteTarget?: (targetId: string) => void;
  onLoadPreset?: (presetName: string) => void;
  editingTarget?: EprTarget | null;
}

export const PRESET_GOALS: Record<string, { label: string; desc: string; targets: Omit<EprTarget, 'id'>[] }> = {
  FMCG_STANDARD: {
    label: 'FMCG Packaging Standard',
    desc: 'Plastic CAT-1 Rigid (1,200 MT), CAT-2 Flexible (2,500 MT), CAT-3 Multi-layered (800 MT)',
    targets: [
      {
        category: 'Plastic',
        subCategory: 'CAT-1 Rigid (HDPE/PET/PP)',
        obligationYear: '2026-2027',
        introducedPackagingTons: 1500,
        statutoryPercentage: 80,
        targetTons: 1200,
        fulfilledTons: 0,
        creditsPurchasedTons: 0,
        shortfallTons: 1200,
        estimatedLiabilityUsd: 66000,
        status: 'At Risk',
      },
      {
        category: 'Plastic',
        subCategory: 'CAT-2 Flexible (LDPE/LLDPE Films)',
        obligationYear: '2026-2027',
        introducedPackagingTons: 3125,
        statutoryPercentage: 80,
        targetTons: 2500,
        fulfilledTons: 0,
        creditsPurchasedTons: 0,
        shortfallTons: 2500,
        estimatedLiabilityUsd: 150000,
        status: 'At Risk',
      },
      {
        category: 'Plastic',
        subCategory: 'CAT-3 Multi-layered (MLP / Pouches)',
        obligationYear: '2026-2027',
        introducedPackagingTons: 1000,
        statutoryPercentage: 80,
        targetTons: 800,
        fulfilledTons: 0,
        creditsPurchasedTons: 0,
        shortfallTons: 800,
        estimatedLiabilityUsd: 60000,
        status: 'At Risk',
      },
    ],
  },
  ELECTRONICS_OEM: {
    label: 'Electronics & IT Hardware Brand',
    desc: 'E-Waste IT & Telecom (950 MT), Consumer Electronics (600 MT)',
    targets: [
      {
        category: 'E-Waste',
        subCategory: 'IT & Telecom (Laptops, Servers, Routers)',
        obligationYear: '2026-2027',
        introducedPackagingTons: 1350,
        statutoryPercentage: 70,
        targetTons: 950,
        fulfilledTons: 0,
        creditsPurchasedTons: 0,
        shortfallTons: 950,
        estimatedLiabilityUsd: 85500,
        status: 'At Risk',
      },
      {
        category: 'E-Waste',
        subCategory: 'Consumer Electronics (Displays & AV)',
        obligationYear: '2026-2027',
        introducedPackagingTons: 850,
        statutoryPercentage: 70,
        targetTons: 600,
        fulfilledTons: 0,
        creditsPurchasedTons: 0,
        shortfallTons: 600,
        estimatedLiabilityUsd: 54000,
        status: 'At Risk',
      },
    ],
  },
  EV_BATTERY_MFG: {
    label: 'EV & Industrial Battery OEM',
    desc: 'Lithium-ion ESS (1,400 MT), Lead-acid Automotive (800 MT)',
    targets: [
      {
        category: 'Battery',
        subCategory: 'Lithium-ion (EV & Industrial ESS)',
        obligationYear: '2026-2027',
        introducedPackagingTons: 1750,
        statutoryPercentage: 80,
        targetTons: 1400,
        fulfilledTons: 0,
        creditsPurchasedTons: 0,
        shortfallTons: 1400,
        estimatedLiabilityUsd: 182000,
        status: 'At Risk',
      },
      {
        category: 'Battery',
        subCategory: 'Lead-acid (Automotive & UPS)',
        obligationYear: '2026-2027',
        introducedPackagingTons: 1000,
        statutoryPercentage: 80,
        targetTons: 800,
        fulfilledTons: 0,
        creditsPurchasedTons: 0,
        shortfallTons: 800,
        estimatedLiabilityUsd: 72000,
        status: 'At Risk',
      },
    ],
  },
};

const SUB_CATEGORIES_BY_CAT: Record<EprCategory, string[]> = {
  Plastic: [
    'CAT-1 Rigid (HDPE/PET/PP)',
    'CAT-2 Flexible (LDPE/LLDPE Films)',
    'CAT-3 Multi-layered (MLP / Pouches)',
    'CAT-4 Compostable & Biodegradable Polymers',
  ],
  Battery: [
    'Lithium-ion (EV & Industrial ESS)',
    'Lead-acid (Automotive & UPS)',
    'Nickel-cadmium & Portable Button Cells',
  ],
  'E-Waste': [
    'IT & Telecom (Laptops, Servers, Routers)',
    'Consumer Electronics (Displays & AV)',
    'Large Electrical Appliances & Solar PV Modules',
  ],
};

const PENALTY_RATES: Record<string, number> = {
  'CAT-1 Rigid': 55,
  'CAT-2 Flexible': 60,
  'CAT-3 Multi-layered': 75,
  'CAT-4 Compostable': 40,
  'Lithium-ion': 130,
  'Lead-acid': 90,
  'Nickel-cadmium': 110,
  'IT & Telecom': 90,
  'Consumer Electronics': 90,
  'Large Electrical': 80,
};

function getPenaltyRateForSubcategory(sub: string): number {
  for (const [key, rate] of Object.entries(PENALTY_RATES)) {
    if (sub.includes(key)) return rate;
  }
  return 60;
}

export const SetGoalModal: React.FC<SetGoalModalProps> = ({
  isOpen,
  onClose,
  targets,
  onSaveTarget,
  onDeleteTarget,
  onLoadPreset,
  editingTarget,
}) => {
  const [activeTab, setActiveTab] = useState<'custom' | 'presets'>('custom');
  
  // Form fields
  const [targetId, setTargetId] = useState<string>('');
  const [category, setCategory] = useState<EprCategory>('Plastic');
  const [subCategory, setSubCategory] = useState<string>(SUB_CATEGORIES_BY_CAT.Plastic[0]);
  const [customSubCategory, setCustomSubCategory] = useState<string>('');
  const [obligationYear, setObligationYear] = useState<string>('2026-2027');
  
  // Calculation mode: direct target vs sales introduced volume × quota %
  const [calcMode, setCalcMode] = useState<'sales_volume' | 'direct_target'>('sales_volume');
  const [introducedVolume, setIntroducedVolume] = useState<number>(1000);
  const [statutoryPercentage, setStatutoryPercentage] = useState<number>(80);
  const [directTargetTons, setDirectTargetTons] = useState<number>(800);
  const [existingFulfilledTons, setExistingFulfilledTons] = useState<number>(0);

  // Sync with editing target if provided
  useEffect(() => {
    if (editingTarget) {
      setTargetId(editingTarget.id);
      setCategory(editingTarget.category);
      setSubCategory(editingTarget.subCategory);
      setObligationYear(editingTarget.obligationYear || '2026-2027');
      setExistingFulfilledTons(editingTarget.fulfilledTons || 0);
      if (editingTarget.introducedPackagingTons) {
        setCalcMode('sales_volume');
        setIntroducedVolume(editingTarget.introducedPackagingTons);
        setStatutoryPercentage(editingTarget.statutoryPercentage || 80);
      } else {
        setCalcMode('direct_target');
        setDirectTargetTons(editingTarget.targetTons || 0);
      }
    } else {
      setTargetId('');
      setCategory('Plastic');
      setSubCategory(SUB_CATEGORIES_BY_CAT.Plastic[0]);
      setCustomSubCategory('');
      setObligationYear('2026-2027');
      setCalcMode('sales_volume');
      setIntroducedVolume(1000);
      setStatutoryPercentage(80);
      setDirectTargetTons(800);
      setExistingFulfilledTons(0);
    }
  }, [editingTarget, isOpen]);

  // Update sub-category dropdown when category changes
  const handleCategoryChange = (newCat: EprCategory) => {
    setCategory(newCat);
    setSubCategory(SUB_CATEGORIES_BY_CAT[newCat][0]);
  };

  // Calculated values
  const effectiveTargetTons = calcMode === 'sales_volume'
    ? Number(((introducedVolume * statutoryPercentage) / 100).toFixed(2))
    : directTargetTons;

  const shortfallTons = Math.max(0, Number((effectiveTargetTons - existingFulfilledTons).toFixed(2)));
  const penaltyRate = getPenaltyRateForSubcategory(subCategory || customSubCategory);
  const estimatedLiabilityUsd = Math.round(shortfallTons * penaltyRate);
  const fulfillmentPercent = effectiveTargetTons > 0
    ? Math.min(100, Math.round((existingFulfilledTons / effectiveTargetTons) * 100))
    : 0;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const finalSub = customSubCategory.trim() ? customSubCategory.trim() : subCategory;
    const finalId = targetId || `TGT-${obligationYear.split('-')[0]}-${category.slice(0, 2).toUpperCase()}-${Date.now().toString().slice(-4)}`;
    
    const newTarget: EprTarget = {
      id: finalId,
      category,
      subCategory: finalSub,
      obligationYear,
      introducedPackagingTons: calcMode === 'sales_volume' ? introducedVolume : Math.round(effectiveTargetTons / 0.8),
      statutoryPercentage: calcMode === 'sales_volume' ? statutoryPercentage : 80,
      targetTons: effectiveTargetTons,
      fulfilledTons: existingFulfilledTons,
      creditsPurchasedTons: editingTarget ? editingTarget.creditsPurchasedTons : 0,
      shortfallTons,
      estimatedLiabilityUsd,
      status: shortfallTons === 0 ? 'On Track' : fulfillmentPercent >= 85 ? 'At Risk' : 'Non-Compliant',
    };

    onSaveTarget(newTarget);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-6 text-zinc-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-zinc-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                <Target className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-bold text-white">
                {editingTarget ? 'Update EPR Recycling Goal' : 'Configure Annual EPR Recycling Goal'}
              </h2>
            </div>
            <p className="text-xs text-zinc-400">
              Set statutory recycling obligation targets under CPCB / EPA guidelines. Targets drive dynamic fulfillment, shortfall tracking, and liability calculations.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          >
            ✕
          </button>
        </div>

        {/* Tab switch: Custom Goal vs Industry Presets */}
        <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
          <button
            onClick={() => setActiveTab('custom')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'custom'
                ? 'bg-zinc-800 text-emerald-400 border border-emerald-500/30'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            Custom Obligation Form
          </button>
          <button
            onClick={() => setActiveTab('presets')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'presets'
                ? 'bg-zinc-800 text-emerald-400 border border-emerald-500/30'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            1-Click Industry Presets
          </button>
        </div>

        {activeTab === 'presets' ? (
          /* Presets View */
          <div className="space-y-4">
            <p className="text-xs text-zinc-300">
              Quickly populate standard statutory quotas tailored to your enterprise industry archetype:
            </p>
            <div className="space-y-3">
              {Object.entries(PRESET_GOALS).map(([key, preset]) => (
                <div
                  key={key}
                  className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-emerald-500/50 transition space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-emerald-400" />
                      {preset.label}
                    </h4>
                    <button
                      onClick={() => {
                        onLoadPreset?.(key);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition shadow-md"
                    >
                      Apply Preset
                    </button>
                  </div>
                  <p className="text-xs text-zinc-400">{preset.desc}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {preset.targets.map((t, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300 text-[11px] font-medium"
                      >
                        {t.subCategory.split(' ')[0]}: <b>{t.targetTons.toLocaleString()} MT</b> ({t.statutoryPercentage}% quota)
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Custom Goal Form */
          <form onSubmit={handleSave} className="space-y-5">
            {/* Category Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-zinc-300">
                Select Regulated Material Stream
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {(['Plastic', 'Battery', 'E-Waste'] as const).map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => handleCategoryChange(cat)}
                    className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                      category === cat
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-md'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {cat === 'Plastic' && <Recycle className="h-4 w-4" />}
                    {cat === 'Battery' && <Zap className="h-4 w-4" />}
                    {cat === 'E-Waste' && <Cpu className="h-4 w-4" />}
                    <span>{cat} EPR</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Subcategory & Financial Year */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Specific Material Category
                </label>
                <select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
                >
                  {SUB_CATEGORIES_BY_CAT[category].map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Obligation Compliance Period
                </label>
                <select
                  value={obligationYear}
                  onChange={(e) => setObligationYear(e.target.value)}
                  className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
                >
                  <option value="2025-2026">FY 2025-2026 (Current Active Period)</option>
                  <option value="2026-2027">FY 2026-2027 (Upcoming Cycle)</option>
                  <option value="2027-2028">FY 2027-2028 (Long-term Target)</option>
                </select>
              </div>
            </div>

            {/* Target Calculation Mode Switch */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-emerald-400" />
                  Obligation Determination Method
                </span>
                <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setCalcMode('sales_volume')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition ${
                      calcMode === 'sales_volume'
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Sales Volume × Quota %
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalcMode('direct_target')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition ${
                      calcMode === 'direct_target'
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Direct Target Tonnage
                  </button>
                </div>
              </div>

              {calcMode === 'sales_volume' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      Introduced Packaging / Sales Volume (Metric Tons)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      value={introducedVolume}
                      onChange={(e) => setIntroducedVolume(Math.max(0, Number(e.target.value)))}
                      required
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 mb-1">
                      Statutory Quota Mandate (% of Sales)
                    </label>
                    <select
                      value={statutoryPercentage}
                      onChange={(e) => setStatutoryPercentage(Number(e.target.value))}
                      className="w-full rounded-xl bg-zinc-950 border border-zinc-800 p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value={70}>70% (Year 1 Mandate)</option>
                      <option value={80}>80% (Year 2 Mandate)</option>
                      <option value={100}>100% (Full Circularity Mandate)</option>
                      <option value={60}>60% (Special Packaging Class)</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    Direct Annual Recycling Target (Metric Tons)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={directTargetTons}
                    onChange={(e) => setDirectTargetTons(Math.max(0, Number(e.target.value)))}
                    required
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}
            </div>

            {/* Live Calculated Output Summary Card */}
            <div className="p-4 rounded-2xl bg-zinc-900 border border-emerald-500/30 space-y-3 shadow-inner">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
                Live Projected Compliance & Liability Impact
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="space-y-0.5">
                  <span className="text-zinc-500 text-[10px]">Net Annual Target</span>
                  <p className="text-sm font-black text-white">{effectiveTargetTons.toLocaleString()} MT</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-zinc-500 text-[10px]">Fulfilled / Verified</span>
                  <p className="text-sm font-black text-emerald-400">{existingFulfilledTons.toLocaleString()} MT</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-zinc-500 text-[10px]">Deficit Shortfall</span>
                  <p className="text-sm font-black text-amber-400">{shortfallTons.toLocaleString()} MT</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-zinc-500 text-[10px]">Est. CPCB Liability</span>
                  <p className="text-sm font-black text-rose-400">${estimatedLiabilityUsd.toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
              {editingTarget && onDeleteTarget ? (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteTarget(editingTarget.id);
                    onClose();
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold hover:bg-rose-500/20 transition flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete Target
                </button>
              ) : <div />}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-semibold hover:bg-zinc-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition shadow-lg shadow-emerald-500/20 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="h-4 w-4" /> Save Goal to Cloud
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
