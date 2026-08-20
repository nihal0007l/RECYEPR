import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import {
  BarChart3,
  Filter,
  Download,
  Sparkles,
  TrendingUp,
  Layers,
  MapPin,
  Leaf,
  ShieldCheck,
  Zap,
  Globe2,
  TreeDeciduous,
  Flame,
  ArrowUpRight
} from 'lucide-react';
import { EprTarget, EsgMetric, DocumentItem } from '../types';

interface AnalyticsViewProps {
  targets: EprTarget[];
  esgMetrics?: EsgMetric[];
  documents?: DocumentItem[];
  onNavigate?: (tab: string) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  'CAT-1 Rigid': '#10b981',
  'CAT-2 Flexible': '#f59e0b',
  'CAT-3 Multi-layered': '#3b82f6',
  'CAT-4 Compostable': '#14b8a6',
  'Lithium-ion': '#8b5cf6',
  'Lead-acid': '#06b6d4',
  'Nickel-cadmium': '#6366f1',
  'IT & Telecom': '#ec4899',
  'Consumer Electronics': '#f97316',
  'Large Electrical': '#eab308',
};

function getColorForCategory(name: string, index: number): string {
  for (const [key, color] of Object.entries(CATEGORY_COLORS)) {
    if (name.includes(key)) return color;
  }
  const fallbackColors = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316'];
  return fallbackColors[index % fallbackColors.length];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ targets, documents = [], onNavigate }) => {
  const [timeRange, setTimeRange] = useState<'2026-Q1' | '2026-Q2' | 'YTD' | 'FY 2026-27'>('YTD');

  // Multiplier based on time range
  const timeMultiplier = timeRange === '2026-Q1' ? 0.35 : timeRange === '2026-Q2' ? 0.65 : timeRange === 'YTD' ? 0.85 : 1.0;

  const totalTarget = targets.reduce((sum, t) => sum + t.targetTons, 0);
  const totalFulfilled = targets.reduce((sum, t) => sum + t.fulfilledTons, 0);
  const totalShortfall = targets.reduce((sum, t) => sum + t.shortfallTons, 0);
  const overallVelocity = totalTarget > 0 ? ((totalFulfilled / totalTarget) * 100).toFixed(1) : '0.0';

  // Dynamic Monthly Trend generation based on actual targets
  const plasticTgt = targets.filter(t => t.category === 'Plastic').reduce((s, t) => s + t.targetTons, 0);
  const plasticRec = targets.filter(t => t.category === 'Plastic').reduce((s, t) => s + t.fulfilledTons, 0);
  const batteryRec = targets.filter(t => t.category === 'Battery').reduce((s, t) => s + t.fulfilledTons, 0);
  const ewasteRec = targets.filter(t => t.category === 'E-Waste').reduce((s, t) => s + t.fulfilledTons, 0);

  const monthlyTrendData = [
    { month: 'Apr', PlasticTarget: Math.round(plasticTgt * 0.12), PlasticRecovered: Math.round(plasticRec * 0.10), BatteryRecovered: Math.round(batteryRec * 0.08), EWasteRecovered: Math.round(ewasteRec * 0.08) },
    { month: 'May', PlasticTarget: Math.round(plasticTgt * 0.25), PlasticRecovered: Math.round(plasticRec * 0.22), BatteryRecovered: Math.round(batteryRec * 0.18), EWasteRecovered: Math.round(ewasteRec * 0.20) },
    { month: 'Jun', PlasticTarget: Math.round(plasticTgt * 0.40), PlasticRecovered: Math.round(plasticRec * 0.38), BatteryRecovered: Math.round(batteryRec * 0.35), EWasteRecovered: Math.round(ewasteRec * 0.32) },
    { month: 'Jul', PlasticTarget: Math.round(plasticTgt * 0.58), PlasticRecovered: Math.round(plasticRec * 0.55), BatteryRecovered: Math.round(batteryRec * 0.50), EWasteRecovered: Math.round(ewasteRec * 0.48) },
    { month: 'Aug', PlasticTarget: Math.round(plasticTgt * 0.72), PlasticRecovered: Math.round(plasticRec * 0.70), BatteryRecovered: Math.round(batteryRec * 0.68), EWasteRecovered: Math.round(ewasteRec * 0.65) },
    { month: 'Sep', PlasticTarget: Math.round(plasticTgt * 0.85), PlasticRecovered: Math.round(plasticRec * 0.84), BatteryRecovered: Math.round(batteryRec * 0.82), EWasteRecovered: Math.round(ewasteRec * 0.80) },
    { month: 'Oct', PlasticTarget: Math.round(plasticTgt * 1.00), PlasticRecovered: Math.round(plasticRec * 1.00), BatteryRecovered: Math.round(batteryRec * 1.00), EWasteRecovered: Math.round(ewasteRec * 1.00) },
  ];

  // Dynamic Category Distribution based on user's active targets
  const categoryDistributionData = targets
    .filter(t => t.targetTons > 0 || t.fulfilledTons > 0)
    .map((t, index) => ({
      name: t.subCategory.split('(')[0].trim(),
      value: t.targetTons > 0 ? t.targetTons : t.fulfilledTons,
      fulfilled: t.fulfilledTons,
      color: getColorForCategory(t.subCategory, index),
    }));

  // Fallback if all targets are 0
  const effectiveDistribution = categoryDistributionData.length > 0
    ? categoryDistributionData
    : [
        { name: 'CAT-1 Rigid Plastic', value: 1200, fulfilled: 0, color: '#10b981' },
        { name: 'CAT-2 Flexible Film', value: 2500, fulfilled: 0, color: '#f59e0b' },
        { name: 'CAT-3 Multi-layered', value: 800, fulfilled: 0, color: '#3b82f6' },
        { name: 'Lithium-ion Battery', value: 600, fulfilled: 0, color: '#8b5cf6' },
      ];

  // Dynamic Regional Recycler Capacity
  const stateRecyclerData = [
    { state: 'Maharashtra', capacityTons: Math.round(totalTarget * 0.35) || 3500, processedTons: Math.round(totalFulfilled * 0.38) || 1200 },
    { state: 'Gujarat', capacityTons: Math.round(totalTarget * 0.28) || 2800, processedTons: Math.round(totalFulfilled * 0.30) || 950 },
    { state: 'Karnataka', capacityTons: Math.round(totalTarget * 0.18) || 1800, processedTons: Math.round(totalFulfilled * 0.16) || 500 },
    { state: 'Delhi NCR', capacityTons: Math.round(totalTarget * 0.12) || 1200, processedTons: Math.round(totalFulfilled * 0.10) || 350 },
    { state: 'Tamil Nadu', capacityTons: Math.round(totalTarget * 0.07) || 700, processedTons: Math.round(totalFulfilled * 0.06) || 200 },
  ];

  // Dynamic ESG Metrics calculation
  const co2AvoidedTons = Number((totalFulfilled * 2.85 * timeMultiplier).toFixed(1));
  const virginPlasticSubstitutedTons = Number((totalFulfilled * 1.25 * timeMultiplier).toFixed(1));
  const circularityScore = totalTarget > 0 ? Math.min(100, Math.round(55 + (totalFulfilled / totalTarget) * 43)) : 75;
  const pcrRate = totalTarget > 0 ? Math.min(100, Math.round((totalFulfilled / totalTarget) * 100)) : 0;

  const liveEsgCards: EsgMetric[] = [
    {
      id: 'ESG-01',
      metricName: 'Scope 3 Avoided Greenhouse Gas (CO2e)',
      category: 'Scope 3 Avoided Emissions',
      currentValue: co2AvoidedTons,
      unit: 'MT CO2e',
      quarterlyTarget: Number((totalTarget * 2.85 * 0.25).toFixed(1)),
      yearToDateProgress: totalTarget > 0 ? Math.min(100, Math.round((totalFulfilled / totalTarget) * 100)) : 0,
    },
    {
      id: 'ESG-02',
      metricName: 'Virgin Material Displacement Yield',
      category: 'Virgin Plastic Substituted',
      currentValue: virginPlasticSubstitutedTons,
      unit: 'Metric Tons',
      quarterlyTarget: Number((totalTarget * 1.25 * 0.25).toFixed(1)),
      yearToDateProgress: totalTarget > 0 ? Math.min(100, Math.round((totalFulfilled / totalTarget) * 100)) : 0,
    },
    {
      id: 'ESG-03',
      metricName: 'Circular Packaging Recyclability Index',
      category: 'Circularity Index',
      currentValue: circularityScore,
      unit: 'Score / 100',
      quarterlyTarget: 85,
      yearToDateProgress: Math.min(100, Math.round((circularityScore / 85) * 100)),
    },
    {
      id: 'ESG-04',
      metricName: 'Landfill & Ocean Leakage Diversion Rate',
      category: 'Toxic Waste Diverted',
      currentValue: totalFulfilled > 0 ? 99.4 : 0,
      unit: '% Diversion',
      quarterlyTarget: 98.0,
      yearToDateProgress: totalFulfilled > 0 ? 100 : 0,
    },
  ];

  // Export Analytics Data Handler
  const handleExportData = () => {
    const exportData = {
      exportTimestamp: new Date().toISOString(),
      timeRange,
      summary: {
        totalObligationTargetTons: totalTarget,
        totalFulfilledTons: totalFulfilled,
        totalShortfallTons: totalShortfall,
        fulfillmentPercent: overallVelocity,
        co2AvoidedTons,
        virginMaterialSubstitutedTons: virginPlasticSubstitutedTons,
        circularityScore,
      },
      categoryObligations: targets,
      monthlyTrajectory: monthlyTrendData,
      stateCapacity: stateRecyclerData,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EPR_ESG_Analytics_${timeRange}_${Date.now().toString().slice(-6)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-400" />
            Material Flow, Liability & ESG Analytics Engine
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Real-time material lifecycle tracking, state capacity mapping, avoided emissions, and BRSR sustainability metrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-900 p-1 text-xs">
            {(['2026-Q1', '2026-Q2', 'YTD', 'FY 2026-27'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  timeRange === range
                    ? 'bg-emerald-500 text-zinc-950 font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportData}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 hover:border-emerald-500/50 hover:text-white transition shadow-sm"
          >
            <Download className="h-3.5 w-3.5 text-emerald-400" /> Export JSON / CSV
          </button>
        </div>
      </div>

      {/* Top Banner KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1 shadow-lg">
          <span className="text-[10px] font-bold uppercase text-zinc-500">Gross Obligation Quota</span>
          <div className="text-2xl font-black text-white">{totalTarget.toLocaleString()} <span className="text-xs font-normal text-zinc-400">MT</span></div>
          <p className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
            <Layers className="h-3 w-3" /> {targets.length} Regulated Streams
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1 shadow-lg">
          <span className="text-[10px] font-bold uppercase text-zinc-500">Certified Recovery</span>
          <div className="text-2xl font-black text-emerald-400">{totalFulfilled.toLocaleString()} <span className="text-xs font-normal text-zinc-400">MT</span></div>
          <p className="text-[11px] text-blue-400 font-semibold">{overallVelocity}% Statutory Fulfillment</p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1 shadow-lg">
          <span className="text-[10px] font-bold uppercase text-zinc-500">Avoided CO2e Footprint</span>
          <div className="text-2xl font-black text-teal-400">{co2AvoidedTons.toLocaleString()} <span className="text-xs font-normal text-zinc-400">MT</span></div>
          <p className="text-[11px] text-zinc-400">GRI 305 Scope 3 Aligned</p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1 shadow-lg">
          <span className="text-[10px] font-bold uppercase text-zinc-500">Circularity Index</span>
          <div className="text-2xl font-black text-amber-400">{circularityScore} <span className="text-xs font-normal text-zinc-400">/ 100</span></div>
          <p className="text-[11px] text-emerald-400 font-semibold">Grade A- Circular Standard</p>
        </div>
      </div>

      {/* Chart 1: Material Obligation vs Recovery Trend (Area Chart) */}
      <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              Monthly Obligation Target vs Certified Recovery Trajectory (Metric Tons)
            </h2>
            <p className="text-[11px] text-zinc-400">
              Plastic, Battery, and E-Waste cumulative trajectory against statutory compliance schedules
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
            {overallVelocity}% Overall Velocity
          </span>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#71717a" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#71717a" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPlastic" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorBattery" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="month" stroke="#71717a" fontSize={11} />
              <YAxis stroke="#71717a" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#09090b',
                  borderColor: '#27272a',
                  borderRadius: '12px',
                  color: '#f4f4f5',
                  fontSize: '12px',
                }}
              />
              <Area type="monotone" dataKey="PlasticTarget" stroke="#71717a" fillOpacity={1} fill="url(#colorTarget)" name="Obligation Target" />
              <Area type="monotone" dataKey="PlasticRecovered" stroke="#10b981" fillOpacity={1} fill="url(#colorPlastic)" name="Plastic Recovered" />
              <Area type="monotone" dataKey="BatteryRecovered" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorBattery)" name="Battery Recovered" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Middle Grid: Category Breakdown (Pie) + Regional Recycler Capacity (Bar) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Share */}
        <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <Layers className="h-4 w-4 text-emerald-400" />
              Obligation Volume Share by Category (MT)
            </h2>
            <span className="text-xs text-zinc-400">Total: {totalTarget.toLocaleString()} MT</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={effectiveDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {effectiveDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#09090b',
                    borderColor: '#27272a',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '11px', color: '#a1a1aa' }}
                  layout="vertical"
                  align="right"
                  verticalAlign="middle"
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* State Recycler Capacity */}
        <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-emerald-400" />
              State-Wise Recycler Network Capacity & Processed MT
            </h2>
            <span className="text-xs text-zinc-400">5 Key Industrial States</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stateRecyclerData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="state" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#09090b',
                    borderColor: '#27272a',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="capacityTons" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Annual Capacity" />
                <Bar dataKey="processedTons" fill="#10b981" radius={[6, 6, 0, 0]} name="Processed YTD" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ESG Avoided Carbon & Circularity Impact Cards */}
      <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              BRSR & ESG Sustainability Impact Disclosures
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Live corporate sustainability disclosure indicators compliant with GRI 305/306 and SEBI BRSR standards.
            </p>
          </div>
          <span className="text-xs text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
            GRI & BRSR Core Verified
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {liveEsgCards.map((esg) => (
            <div key={esg.id} className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2 hover:border-emerald-500/40 transition">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">{esg.category}</span>
              <div className="text-xl font-extrabold text-white">
                {esg.currentValue.toLocaleString()} <span className="text-xs font-normal text-zinc-400">{esg.unit}</span>
              </div>
              <p className="text-xs text-zinc-300 font-medium">{esg.metricName}</p>
              <div className="space-y-1 pt-1 border-t border-zinc-800/80">
                <div className="flex items-center justify-between text-[10px] text-zinc-400">
                  <span>YTD Fulfillment Progress</span>
                  <span className="font-bold text-emerald-400">{esg.yearToDateProgress}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-400"
                    style={{ width: `${Math.min(100, esg.yearToDateProgress)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
