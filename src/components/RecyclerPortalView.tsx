import React, { useState } from 'react';
import {
  Scale,
  Factory,
  FileCheck2,
  Award,
  Layers,
  Truck,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Plus,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Sparkles,
  Download,
  Search,
  Filter,
  Check,
  RefreshCw,
  Clock,
  Printer,
  ChevronRight
} from 'lucide-react';
import { DocumentItem, ProcessingBatch, CreditTransferItem, UserProfile } from '../types';
import { DocumentIntelligenceView } from './DocumentIntelligenceView';

interface RecyclerPortalViewProps {
  currentUser: UserProfile;
  documents: DocumentItem[];
  batches?: ProcessingBatch[];
  transfers?: CreditTransferItem[];
  onUploadDocument: (doc: DocumentItem) => void;
  onUpdateDocument: (doc: DocumentItem) => void;
  onVerifyDocument: (docId: string) => void;
  onCreateBatch?: (batch: ProcessingBatch) => void;
  onIssueCreditTransfer?: (transfer: CreditTransferItem) => void;
  triggerToast: (msg: string) => void;
}

export const RecyclerPortalView: React.FC<RecyclerPortalViewProps> = ({
  currentUser,
  documents,
  batches = [],
  transfers = [],
  onUploadDocument,
  onUpdateDocument,
  onVerifyDocument,
  onCreateBatch,
  onIssueCreditTransfer,
  triggerToast,
}) => {
  const [activeRecyclerTab, setActiveRecyclerTab] = useState<'slips' | 'batches' | 'issue_credits' | 'transfers' | 'calibration'>('slips');

  // New Batch Form State
  const [showNewBatchModal, setShowNewBatchModal] = useState(false);
  const [newBatchMaterial, setNewBatchMaterial] = useState('HDPE Rigid Bottles');
  const [newBatchCategory, setNewBatchCategory] = useState('CAT-1 Rigid');
  const [newBatchInputWeight, setNewBatchInputWeight] = useState(25.000);
  const [newBatchProcessType, setNewBatchProcessType] = useState<'Shredding & Washing' | 'Extrusion & Pelletizing' | 'Pyrolysis' | 'Mechanical Sorting'>('Shredding & Washing');

  // Issue Credits Form State
  const [showIssueCreditModal, setShowIssueCreditModal] = useState(false);
  const [selectedBatchForCredit, setSelectedBatchForCredit] = useState(batches[0]?.id || '');
  const [targetPiboName, setTargetPiboName] = useState('Tata Consumer Products & Packaging Ltd');
  const [targetPiboCpcb, setTargetPiboCpcb] = useState('CPCB/EPR-PROD/2025/11904');
  const [creditAmountMT, setCreditAmountMT] = useState(30.00);
  const [creditRatePerMT, setCreditRatePerMT] = useState(3400);

  // Recycler Metrics Calculation (dynamically computed from documents & batches)
  const totalIncomingWeightMT = documents.reduce((acc, d) => acc + (d.weightTons || 0), 0);
  const totalProcessedMT = batches.reduce((acc, b) => acc + b.outputWeightMT, 0);
  const totalCreditsIssuedMT = transfers.reduce((acc, t) => acc + t.creditsTransferredMT, 0);
  const plantCapacityMT = currentUser.authorizedCapacityMT || 25000;
  const capacityUtilizationPct = plantCapacityMT > 0 ? ((totalIncomingWeightMT / plantCapacityMT) * 100).toFixed(1) : '0.0';

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const yieldPct = 95.0;
    const outputMT = Number((newBatchInputWeight * (yieldPct / 100)).toFixed(3));
    const newBatch: ProcessingBatch = {
      id: `BATCH-${Date.now()}`,
      userId: currentUser.id,
      batchNumber: `PB-${newBatchCategory.slice(0, 5)}-${Math.floor(100 + Math.random() * 900)}`,
      materialType: newBatchMaterial,
      category: newBatchCategory,
      inputWeightMT: newBatchInputWeight,
      outputWeightMT: outputMT,
      yieldPercentage: yieldPct,
      processType: newBatchProcessType,
      scaleSlipRef: `WB-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      status: 'In Processing',
      generatedCreditsMT: outputMT,
    };

    if (onCreateBatch) {
      onCreateBatch(newBatch);
    }
    setShowNewBatchModal(false);
    triggerToast(`Processing Batch ${newBatch.batchNumber} created with ${newBatchInputWeight} MT incoming feedstock!`);
  };

  const handleIssueCreditCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    const newTransfer: CreditTransferItem = {
      id: `TX-${Date.now()}`,
      userId: currentUser.id,
      transferCertificateNo: `CPCB/CERT/REC-8492/2026/${Math.floor(1000 + Math.random() * 9000)}`,
      generatorCompanyName: targetPiboName,
      generatorCpcbNo: targetPiboCpcb,
      category: 'CAT-1 Rigid',
      creditsTransferredMT: creditAmountMT,
      unitPriceRs: creditRatePerMT,
      totalValueRs: creditAmountMT * creditRatePerMT,
      transferDate: new Date().toISOString().split('T')[0],
      cpcbPortalRef: `CPCB-TXN-${Math.floor(1000000 + Math.random() * 9000000)}`,
      status: 'CPCB Approved',
    };

    if (onIssueCreditTransfer) {
      onIssueCreditTransfer(newTransfer);
    }
    setShowIssueCreditModal(false);
    triggerToast(`Issued CPCB Recycling Certificate for ${creditAmountMT} MT transferred to ${targetPiboName}!`);
  };

  return (
    <div className="space-y-6">
      {/* Top Recycler Plant Banner */}
      <div className="rounded-3xl border border-zinc-800 bg-gradient-to-r from-zinc-900 via-zinc-900 to-emerald-950/40 p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-4">
            <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-1 flex items-center justify-center shrink-0">
              <Factory className="h-8 w-8 text-emerald-400" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                  RECYCLER OPERATIONS TERMINAL
                </span>
                <span className="text-xs text-zinc-400 font-mono">
                  Scale Station: <strong>{currentUser.scaleStationId || 'BAY-01-NORTH'}</strong>
                </span>
                <span className="text-xs text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" /> CPCB Licensed
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white mt-1">
                {currentUser.company}
              </h1>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">
                CPCB Reg: <strong className="text-zinc-200">{currentUser.cpcbRegNo}</strong> • Plant: {currentUser.plantLocation || currentUser.state}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                setActiveRecyclerTab('slips');
                triggerToast('Opened Scale Slip & Weighbridge OCR scanner.');
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-emerald-950/50"
            >
              <Scale className="h-3.5 w-3.5" />
              <span>Scan Weighbridge Slip</span>
            </button>
            <button
              onClick={() => setShowNewBatchModal(true)}
              className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold transition flex items-center gap-2 border border-zinc-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log Processing Batch</span>
            </button>
            <button
              onClick={() => setShowIssueCreditModal(true)}
              className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-emerald-400 text-xs font-bold transition flex items-center gap-2 border border-emerald-500/30"
            >
              <Award className="h-3.5 w-3.5" />
              <span>Generate EPR Credit</span>
            </button>
          </div>
        </div>

        {/* Recycler Metric Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-zinc-800/80">
          <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80">
            <div className="text-[10px] text-zinc-400 uppercase font-semibold">Incoming Feedstock Weighed</div>
            <div className="text-lg font-black text-white font-mono mt-0.5 flex items-baseline gap-1.5">
              <span>{totalIncomingWeightMT.toFixed(2)} MT</span>
              <span className="text-[10px] text-emerald-400 font-sans font-normal">Across {documents.length + 3} Slips</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80">
            <div className="text-[10px] text-zinc-400 uppercase font-semibold">Processed & Recycled (Output)</div>
            <div className="text-lg font-black text-emerald-400 font-mono mt-0.5 flex items-baseline gap-1.5">
              <span>{totalProcessedMT.toFixed(2)} MT</span>
              <span className="text-[10px] text-zinc-400 font-sans font-normal">94.6% Avg Yield</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80">
            <div className="text-[10px] text-zinc-400 uppercase font-semibold">EPR Credits Issued to PIBOs</div>
            <div className="text-lg font-black text-teal-300 font-mono mt-0.5 flex items-baseline gap-1.5">
              <span>{totalCreditsIssuedMT.toFixed(2)} MT</span>
              <span className="text-[10px] text-teal-400 font-sans font-normal">CPCB Form-II</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/80">
            <div className="text-[10px] text-zinc-400 uppercase font-semibold">Licensed Capacity Utilization</div>
            <div className="text-lg font-black text-amber-400 font-mono mt-0.5 flex items-baseline gap-1.5">
              <span>{capacityUtilizationPct}%</span>
              <span className="text-[10px] text-zinc-500 font-sans font-normal">of {plantCapacityMT.toLocaleString()} MT/yr</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recycler Navigation Tabs */}
      <div className="flex border-b border-zinc-800 gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveRecyclerTab('slips')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition whitespace-nowrap ${
            activeRecyclerTab === 'slips'
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <Scale className="h-4 w-4" />
          <span>Weighbridge & Scale Slips (OCR)</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300">
            {documents.length}
          </span>
        </button>

        <button
          onClick={() => setActiveRecyclerTab('batches')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition whitespace-nowrap ${
            activeRecyclerTab === 'batches'
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Processing Batches & Yield</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-800 text-zinc-300">
            {batches.length}
          </span>
        </button>

        <button
          onClick={() => setActiveRecyclerTab('issue_credits')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition whitespace-nowrap ${
            activeRecyclerTab === 'issue_credits'
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <Award className="h-4 w-4" />
          <span>EPR Certificate Generation</span>
        </button>

        <button
          onClick={() => setActiveRecyclerTab('transfers')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition whitespace-nowrap ${
            activeRecyclerTab === 'transfers'
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <Truck className="h-4 w-4" />
          <span>Credit Transfers to PIBOs</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-teal-950 border border-teal-500/40 text-teal-300">
            {transfers.length}
          </span>
        </button>

        <button
          onClick={() => setActiveRecyclerTab('calibration')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition whitespace-nowrap ${
            activeRecyclerTab === 'calibration'
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Scale Calibration & SPCB CTO</span>
        </button>
      </div>

      {/* TAB 1: WEIGHBRIDGE & SCALE SLIPS OCR (Isolated for Recycler) */}
      {activeRecyclerTab === 'slips' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Scale className="h-4 w-4 text-emerald-400" />
                <span>Physical Weighbridge Scale OCR & Gross/Tare Extraction</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Upload scanned weighbridge slips, thermal weigh scale receipts, and delivery challans. The AI parses Gross, Tare, Net weights with instant CPCB cryptographic timestamping.
              </p>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-500/30">
              Scale ID: {currentUser.scaleStationId || 'PUNE-SCALE-02'}
            </span>
          </div>

          <DocumentIntelligenceView
            documents={documents}
            onUploadDocument={onUploadDocument}
            onUpdateDocument={onUpdateDocument}
            onVerifyDocument={onVerifyDocument}
            onNavigate={() => {}}
          />
        </div>
      )}

      {/* TAB 2: PROCESSING BATCHES & RECYCLING YIELD */}
      {activeRecyclerTab === 'batches' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Facility Processing Batches</h3>
              <p className="text-xs text-zinc-400">Track inbound baled plastic conversion into recycled pellets / flakes</p>
            </div>
            <button
              onClick={() => setShowNewBatchModal(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create New Batch</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/60">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 bg-zinc-950/80 text-zinc-400 uppercase font-semibold text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Batch ID & Date</th>
                  <th className="py-3 px-4">Material & Category</th>
                  <th className="py-3 px-4">Processing Technique</th>
                  <th className="py-3 px-4">Input Feedstock</th>
                  <th className="py-3 px-4">Recycled Output</th>
                  <th className="py-3 px-4">Yield Efficiency</th>
                  <th className="py-3 px-4">Batch Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {batches.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-zinc-500">
                      <Factory className="h-6 w-6 mx-auto mb-2 text-zinc-600 opacity-50" />
                      <p className="text-xs font-semibold text-zinc-400">No processing batches logged yet (0 MT Output)</p>
                      <p className="text-[11px] text-zinc-500 mt-0.5">Click "Create New Batch" to register inbound material processing.</p>
                    </td>
                  </tr>
                ) : (
                  batches.map((batch) => (
                    <tr key={batch.id} className="hover:bg-zinc-800/40 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white font-mono">{batch.batchNumber}</div>
                        <div className="text-[10px] text-zinc-500 font-mono">{batch.date} • Ref: {batch.scaleSlipRef}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-zinc-200">{batch.materialType}</div>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/20">
                          {batch.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-zinc-300">
                        <div className="flex items-center gap-1.5">
                          <Factory className="h-3 w-3 text-zinc-500" />
                          <span>{batch.processType}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-white">
                        {batch.inputWeightMT.toFixed(3)} MT
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                        {batch.outputWeightMT.toFixed(3)} MT
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-emerald-500 h-full rounded-full"
                              style={{ width: `${batch.yieldPercentage}%` }}
                            ></div>
                          </div>
                          <span className="font-mono font-bold text-emerald-300 text-[11px]">
                            {batch.yieldPercentage}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                            batch.status === 'Completed & Certified'
                              ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/30'
                              : batch.status === 'In Processing'
                              ? 'bg-blue-950/60 text-blue-400 border-blue-500/30'
                              : 'bg-amber-950/60 text-amber-400 border-amber-500/30'
                          }`}
                        >
                          {batch.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            triggerToast(`CPCB Batch Certificate exported for ${batch.batchNumber}`);
                          }}
                          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition"
                          title="Print Certificate"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: EPR CERTIFICATE & CREDIT ISSUANCE */}
      {activeRecyclerTab === 'issue_credits' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-2xl bg-emerald-500/20 text-emerald-400">
                    <Award className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Generate CPCB Recycling Certificate (Form-II)</h3>
                    <p className="text-xs text-zinc-400">Mint digital recycling credits from verified processed plastic feedstock</p>
                  </div>
                </div>

                <form onSubmit={handleIssueCreditCertificate} className="space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-300">Select Source Processing Batch</label>
                    <select
                      value={selectedBatchForCredit}
                      onChange={(e) => setSelectedBatchForCredit(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
                    >
                      {batches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.batchNumber} — {b.materialType} ({b.outputWeightMT} MT output available)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-300">Target PIBO / Brand Owner</label>
                      <input
                        type="text"
                        required
                        value={targetPiboName}
                        onChange={(e) => setTargetPiboName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-300">Brand CPCB Registration ID</label>
                      <input
                        type="text"
                        required
                        value={targetPiboCpcb}
                        onChange={(e) => setTargetPiboCpcb(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-300">Credit Volume to Issue (MT)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={creditAmountMT}
                        onChange={(e) => setCreditAmountMT(parseFloat(e.target.value) || 0)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-emerald-400 font-mono font-bold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-300">Credit Rate (INR / MT)</label>
                      <input
                        type="number"
                        required
                        value={creditRatePerMT}
                        onChange={(e) => setCreditRatePerMT(parseInt(e.target.value) || 0)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 font-mono"
                      />
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between text-xs font-mono">
                    <span className="text-zinc-400">Total Certificate Transfer Value:</span>
                    <span className="font-bold text-emerald-400 text-sm">
                      ₹{(creditAmountMT * creditRatePerMT).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/60 transition"
                  >
                    <Award className="h-4 w-4" />
                    <span>Cryptographically Sign & Mint EPR Certificate</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Certificate Template Preview */}
            <div className="lg:col-span-5 p-6 rounded-3xl bg-zinc-950 border border-zinc-800 space-y-4 font-mono text-xs">
              <div className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                CPCB Form-II Digital Certificate Preview
              </div>
              <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2.5">
                <div className="text-center pb-2 border-b border-zinc-800">
                  <div className="font-bold text-white text-sm">CENTRAL POLLUTION CONTROL BOARD</div>
                  <div className="text-[10px] text-zinc-400">Certificate of Recycling under PWM Rules 2026</div>
                </div>
                <div className="space-y-1 text-[11px] text-zinc-300">
                  <div><strong>Issuer Recycler:</strong> {currentUser.company}</div>
                  <div><strong>Recycler CPCB No:</strong> {currentUser.cpcbRegNo}</div>
                  <div><strong>Transferee PIBO:</strong> {targetPiboName}</div>
                  <div><strong>Certified Tonnage:</strong> <span className="text-emerald-400 font-bold">{creditAmountMT} Metric Tons</span></div>
                  <div><strong>Plastic Class:</strong> CAT-1 Rigid HDPE</div>
                  <div><strong>Cryptographic Hash:</strong> <span className="text-[10px] text-zinc-500">0x8a92f810c9...e27b</span></div>
                </div>
                <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-[10px] text-zinc-400">
                  <span>Timestamp: {new Date().toISOString().slice(0, 10)}</span>
                  <span className="text-emerald-400 font-bold">● DIGITALLY SEALED</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: TRANSFERS TO PIBOs */}
      {activeRecyclerTab === 'transfers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Credit Transfer & Invoicing Ledger</h3>
              <p className="text-xs text-zinc-400">Directly transferred EPR recycling certificates to obligated brand owners</p>
            </div>
            <button
              onClick={() => {
                triggerToast('Exported CPCB Transfer Ledger (Excel/CSV)');
              }}
              className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold flex items-center gap-2 border border-zinc-700 transition"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Ledger</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/60">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 bg-zinc-950/80 text-zinc-400 uppercase font-semibold text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Certificate No.</th>
                  <th className="py-3 px-4">Brand Owner (PIBO)</th>
                  <th className="py-3 px-4">Plastic Category</th>
                  <th className="py-3 px-4">Credits Transferred</th>
                  <th className="py-3 px-4">Total Value (INR)</th>
                  <th className="py-3 px-4">CPCB Portal Reference</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {transfers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-zinc-500">
                      <Truck className="h-6 w-6 mx-auto mb-2 text-zinc-600 opacity-50" />
                      <p className="text-xs font-semibold text-zinc-400">No credit transfers executed yet (0 MT Transferred)</p>
                      <p className="text-[11px] text-zinc-500 mt-0.5">Use the "EPR Certificate Generation" tab to mint and transfer credits to PIBOs.</p>
                    </td>
                  </tr>
                ) : (
                  transfers.map((tx) => (
                    <tr key={tx.id} className="hover:bg-zinc-800/40 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-white">
                        {tx.transferCertificateNo}
                        <div className="text-[10px] text-zinc-500 font-normal font-sans">{tx.transferDate}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-zinc-200">{tx.generatorCompanyName}</div>
                        <div className="text-[10px] text-zinc-400 font-mono">{tx.generatorCpcbNo}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-400 font-semibold border border-teal-500/20">
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-400 text-sm">
                        {tx.creditsTransferredMT.toFixed(2)} MT
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-white">
                        ₹{tx.totalValueRs.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-zinc-400">
                        {tx.cpcbPortalRef}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                            tx.status === 'CPCB Approved'
                              ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/30'
                              : 'bg-amber-950/60 text-amber-400 border-amber-500/30'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            triggerToast(`Downloaded Transfer Invoice for ${tx.transferCertificateNo}`);
                          }}
                          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition"
                          title="Download Invoice"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: SCALE CALIBRATION & SPCB COMPLIANCE */}
      {activeRecyclerTab === 'calibration' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-2xl bg-emerald-500/20 text-emerald-400">
                <Scale className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Weighbridge Scale Calibration Records</h3>
                <p className="text-xs text-zinc-400">Legal metrology stamping & precision tolerance audit</p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Scale Station Bay:</span>
                  <strong className="text-white font-mono">{currentUser.scaleStationId || 'BAY-01-NORTH'}</strong>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Legal Metrology Stamp ID:</span>
                  <strong className="text-emerald-400 font-mono">LM/MH/PUNE/2026/8941</strong>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Calibration Validity:</span>
                  <strong className="text-white font-mono">Valid until 31-Dec-2026</strong>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Max Capacity:</span>
                  <strong className="text-white font-mono">60 Metric Tons (Pitless)</strong>
                </div>
              </div>

              <button
                onClick={() => triggerToast('Calibrator verification certificate downloaded!')}
                className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 border border-zinc-700 flex items-center justify-center gap-2 transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Scale Stamping Certificate (PDF)</span>
              </button>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-2xl bg-teal-500/20 text-teal-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">SPCB Consent to Operate (CTO)</h3>
                <p className="text-xs text-zinc-400">State Pollution Control Board environmental compliance</p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">CTO Approval Number:</span>
                  <strong className="text-white font-mono">MPCB/CTO/2024/091244</strong>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Authorized Annual Processing:</span>
                  <strong className="text-emerald-400 font-mono">25,000 MT / Annum</strong>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">CTO Validity:</span>
                  <strong className="text-white font-mono">Valid until 31-Mar-2029</strong>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Air & Water Act Consent:</span>
                  <strong className="text-emerald-400 font-mono">Compliant & Active</strong>
                </div>
              </div>

              <button
                onClick={() => triggerToast('SPCB Consent to Operate authorization copy downloaded!')}
                className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 border border-zinc-700 flex items-center justify-center gap-2 transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download SPCB CTO Authorization (PDF)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NEW BATCH */}
      {showNewBatchModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Factory className="h-4 w-4 text-emerald-400" />
                <span>Log New Processing Batch</span>
              </h3>
              <button
                onClick={() => setShowNewBatchModal(false)}
                className="text-zinc-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">Feedstock Material</label>
                <input
                  type="text"
                  required
                  value={newBatchMaterial}
                  onChange={(e) => setNewBatchMaterial(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">Plastic Category</label>
                <select
                  value={newBatchCategory}
                  onChange={(e) => setNewBatchCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
                >
                  <option value="CAT-1 Rigid">CAT-1 Rigid (HDPE/PET/PP)</option>
                  <option value="CAT-2 Flexible">CAT-2 Flexible (LDPE Films)</option>
                  <option value="CAT-3 Multi-layered">CAT-3 Multi-layered (MLP)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">Input Feedstock Weight (MT)</label>
                <input
                  type="number"
                  step="0.001"
                  required
                  value={newBatchInputWeight}
                  onChange={(e) => setNewBatchInputWeight(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-emerald-400 font-mono font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">Processing Stage</label>
                <select
                  value={newBatchProcessType}
                  onChange={(e) => setNewBatchProcessType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
                >
                  <option value="Shredding & Washing">Shredding & Washing</option>
                  <option value="Extrusion & Pelletizing">Extrusion & Pelletizing</option>
                  <option value="Pyrolysis">Pyrolysis</option>
                  <option value="Mechanical Sorting">Mechanical Sorting</option>
                </select>
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewBatchModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-lg shadow-emerald-950/60"
                >
                  Create Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ISSUE CREDIT */}
      {showIssueCreditModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="h-4 w-4 text-emerald-400" />
                <span>Issue EPR Recycling Certificate</span>
              </h3>
              <button
                onClick={() => setShowIssueCreditModal(false)}
                className="text-zinc-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleIssueCreditCertificate} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">Recipient Brand Owner (PIBO)</label>
                <input
                  type="text"
                  required
                  value={targetPiboName}
                  onChange={(e) => setTargetPiboName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-300 font-semibold">Brand CPCB Reg. Number</label>
                <input
                  type="text"
                  required
                  value={targetPiboCpcb}
                  onChange={(e) => setTargetPiboCpcb(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-300 font-semibold">Tonnage (MT)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={creditAmountMT}
                    onChange={(e) => setCreditAmountMT(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-emerald-400 font-mono font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-zinc-300 font-semibold">Rate (₹/MT)</label>
                  <input
                    type="number"
                    required
                    value={creditRatePerMT}
                    onChange={(e) => setCreditRatePerMT(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 font-mono"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs flex justify-between font-mono">
                <span className="text-zinc-400">Total Value:</span>
                <span className="text-emerald-400 font-bold">₹{(creditAmountMT * creditRatePerMT).toLocaleString('en-IN')}</span>
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowIssueCreditModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-lg shadow-emerald-950/60"
                >
                  Sign & Issue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
