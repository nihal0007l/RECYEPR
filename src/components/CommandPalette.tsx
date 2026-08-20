import React, { useState, useEffect } from 'react';
import {
  Search,
  Sparkles,
  FileText,
  Recycle,
  Bot,
  Building2,
  X,
  ArrowRight,
  ShieldAlert,
  Download,
  BarChart3,
  CheckCircle2
} from 'lucide-react';
import { ActiveTab } from './Sidebar';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: ActiveTab) => void;
  onRunAiAction: (actionCommand: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onRunAiAction,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open handled by parent or state
        }
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickCommands = [
    {
      id: 'cmd-1',
      title: 'Generate this month\'s EPR return report',
      type: 'AI Action',
      icon: Sparkles,
      color: 'text-emerald-400 bg-emerald-500/10',
      action: () => {
        onRunAiAction('generate-monthly-report');
        onClose();
      },
    },
    {
      id: 'cmd-2',
      title: 'Show all missing recycler invoices & weight slips',
      type: 'Filter View',
      icon: FileText,
      color: 'text-amber-400 bg-amber-500/10',
      action: () => {
        onNavigate('documents');
        onClose();
      },
    },
    {
      id: 'cmd-3',
      title: 'Open Recycler Capacity & State Heatmap',
      type: 'Navigation',
      icon: Building2,
      color: 'text-blue-400 bg-blue-500/10',
      action: () => {
        onNavigate('recyclers');
        onClose();
      },
    },
    {
      id: 'cmd-4',
      title: 'Calculate CAT-2 Flexible Plastic Liability',
      type: 'AI Calculation',
      icon: Bot,
      color: 'text-violet-400 bg-violet-500/10',
      action: () => {
        onNavigate('epr');
        onClose();
      },
    },
    {
      id: 'cmd-5',
      title: 'Export BRSR ESG Principle 6 Disclosure PDF',
      type: 'Export',
      icon: Download,
      color: 'text-teal-400 bg-teal-500/10',
      action: () => {
        onNavigate('reports');
        onClose();
      },
    },
  ];

  const filtered = quickCommands.filter((cmd) =>
    cmd.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-950 p-4 shadow-2xl space-y-3">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
          <Search className="h-5 w-5 text-emerald-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) {
                if (filtered.length > 0) {
                  filtered[0].action();
                } else {
                  onRunAiAction(query);
                  onClose();
                }
              }
            }}
            placeholder="Type an AI command or search EPR records... (e.g. 'Generate PET report')"
            className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
            autoFocus
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Command List */}
        <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
          <div className="px-2 py-1 text-[10px] font-bold uppercase text-zinc-500 tracking-wider">
            Suggested Actions
          </div>
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-zinc-500">
              No matching commands. Press Enter to submit string to AI Copilot.
            </div>
          ) : (
            filtered.map((cmd) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.id}
                  onClick={cmd.action}
                  className="flex w-full items-center justify-between p-3 rounded-xl hover:bg-zinc-900 transition border border-transparent hover:border-zinc-800 group"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${cmd.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-medium text-zinc-200 group-hover:text-emerald-400 transition">
                        {cmd.title}
                      </p>
                      <span className="text-[10px] text-zinc-500">{cmd.type}</span>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-600 group-hover:text-emerald-400 group-hover:translate-x-1 transition" />
                </button>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between border-t border-zinc-800 pt-2 text-[10px] text-zinc-500">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono">↑↓</kbd> Navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono">↵</kbd> Select
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono">Esc</kbd> Close
            </span>
          </div>
          <div className="flex items-center gap-1 text-emerald-400 font-medium">
            <Sparkles className="h-3 w-3" /> Gemini AI Command Engine
          </div>
        </div>
      </div>
    </div>
  );
};
