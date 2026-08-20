import React, { useState } from 'react';
import {
  Factory,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Star,
  Search,
  Mail,
  Phone,
  ShieldCheck,
  Send
} from 'lucide-react';
import { RecyclerFacility } from '../types';

interface RecyclerNetworkViewProps {
  recyclers: RecyclerFacility[];
  onRequestTransfer: (recyclerName: string) => void;
}

export const RecyclerNetworkView: React.FC<RecyclerNetworkViewProps> = ({
  recyclers,
  onRequestTransfer,
}) => {
  const [selectedState, setSelectedState] = useState('All States');
  const [searchQuery, setSearchQuery] = useState('');

  const states = ['All States', 'Maharashtra', 'Gujarat', 'Karnataka', 'Delhi NCR', 'Tamil Nadu'];

  const filtered = recyclers.filter((r) => {
    const matchesState = selectedState === 'All States' || r.state === selectedState;
    const matchesQuery =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.cpcbRegistration.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.city.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesState && matchesQuery;
  });

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Factory className="h-5 w-5 text-emerald-400" />
            Verified Recycler & Processing Facility Directory
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Audit CPCB registration status, processing capacity, state licenses, and initiates credit transfers.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search facility name, CPCB reg #, city..."
            className="w-full rounded-xl bg-zinc-900 border border-zinc-800 pl-9 pr-4 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {states.map((st) => (
            <button
              key={st}
              onClick={() => setSelectedState(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedState === st
                  ? 'bg-emerald-500 text-zinc-950 font-bold'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Recycler Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((r) => {
          const capPct = r.annualCapacityTons > 0 ? Math.round((r.processedThisYearTons / r.annualCapacityTons) * 100) : 0;
          return (
            <div
              key={r.id}
              className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4 shadow-lg hover:border-zinc-700 transition"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white leading-snug">{r.name}</h3>
                  <p className="text-[10px] text-zinc-500 font-mono mt-0.5">{r.cpcbRegistration}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    r.status === 'Active & Verified'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-amber-500/20 text-amber-400'
                  }`}
                >
                  {r.status}
                </span>
              </div>

              <div className="text-xs space-y-1.5 text-zinc-300">
                <div className="flex items-center gap-1.5 text-zinc-400">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>
                    {r.city}, {r.state}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1 pt-1">
                  {r.categoriesHandled.map((cat, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-emerald-400 font-semibold"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>

              {/* Capacity Progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Capacity Utilization</span>
                  <span>
                    {r.processedThisYearTons.toLocaleString()} / {r.annualCapacityTons.toLocaleString()} MT ({capPct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full"
                    style={{ width: `${capPct}%` }}
                  />
                </div>
              </div>

              {/* Rating & Contact */}
              <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1 text-amber-400 font-bold">
                  <Star className="h-3.5 w-3.5 fill-amber-400" />
                  <span>{r.rating} / 5.0</span>
                </div>

                <button
                  onClick={() => onRequestTransfer(r.name)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/20 transition flex items-center gap-1"
                >
                  <Send className="h-3 w-3" /> Tender Request
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
