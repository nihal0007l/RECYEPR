import React from 'react';
import { ShieldCheck, Sparkles, ArrowRight, Check, Recycle, Bot, FileCheck2 } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-lg animate-in fade-in">
      <div className="w-full max-w-lg rounded-3xl border border-zinc-800 bg-zinc-950 p-6 space-y-6 text-zinc-100 shadow-2xl relative">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/20">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-extrabold text-white">Welcome to RECYEPR</h2>
          <p className="text-xs text-zinc-400">
            Simple, smart recycling compliance for Plastic, Battery, and E-Waste targets.
          </p>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-start gap-3">
            <Recycle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white block">1. Check Recycling Progress</span>
              <span className="text-zinc-400">See exact tons of plastic, battery, and e-waste collected vs government targets.</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-start gap-3">
            <FileCheck2 className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white block">2. Scan Weighbridge Slips</span>
              <span className="text-zinc-400">Upload photos or PDFs of invoices. The AI reads weights, dates, and companies automatically.</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-start gap-3">
            <Bot className="h-5 w-5 text-violet-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white block">3. Ask AI Compliance Helper</span>
              <span className="text-zinc-400">Ask any question in simple English or click quick prompts to get instant help.</span>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-400 transition flex items-center justify-center gap-2 shadow-lg"
        >
          <span>Get Started</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
