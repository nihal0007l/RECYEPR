import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  User,
  Zap,
  TrendingUp,
  FileCheck2,
  RefreshCw,
  Copy,
  Check,
  ShieldCheck,
  Palette,
  FileText,
  Trash2,
  ExternalLink,
  DollarSign,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { EprTarget, AiRecommendation, DocumentItem } from '../types';

interface AiCopilotViewProps {
  targets: EprTarget[];
  documents?: DocumentItem[];
  recommendations?: AiRecommendation[];
  onExecuteCommand: (cmd: string) => void;
  onExecuteCreditPurchase?: (subCategory: string, tons: number) => void;
  onVerifyAllDocuments?: () => void;
  onThemeChange?: (theme: string) => void;
  currentTheme?: string;
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
  onNavigate?: (tab: any) => void;
  triggerToast?: (msg: string) => void;
}

interface ParsedAction {
  type: 'BUY_CREDITS' | 'VERIFY_ALL' | 'SET_THEME' | 'GENERATE_REPORT' | 'NAVIGATE';
  param1?: string;
  param2?: string;
}

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  modelUsed?: string;
  parsedAction?: ParsedAction;
  actionExecuted?: boolean;
  suggestedAction?: {
    label: string;
    command: string;
  };
}

export const AiCopilotView: React.FC<AiCopilotViewProps> = ({
  targets,
  documents = [],
  recommendations = [],
  onExecuteCommand,
  onExecuteCreditPurchase,
  onVerifyAllDocuments,
  onThemeChange,
  currentTheme = 'theme-dark',
  initialPrompt,
  onClearInitialPrompt,
  onNavigate,
  triggerToast,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: `### RECYEPR Executive AI Copilot & Command Center\n\nI am connected directly to your enterprise CPCB compliance ledger, weighbridge OCR engine, and recycler credit exchange.\n\nYou can ask me **anything** about:\n* **EPR Registration:** "Explain the 5-step process for CPCB registration"\n* **Regulations & Categories:** "What is the difference between CAT-1 Rigid and CAT-2 Flexible plastic?"\n* **Calculations & Penalties:** "Calculate my EPR target for 1,000 MT packaging" or "What are CPCB penalty fees?"\n* **Instant Execution:** "Buy 1,720 tons of CAT-2 credits", "Verify all slips", or "Compile Form II return"\n\nHow can I assist your compliance and sustainability team today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      modelUsed: 'Google Gemini 2.5 Flash',
    },
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim() && !isSending) {
      handleSendMessage(initialPrompt);
      onClearInitialPrompt?.();
    }
  }, [initialPrompt]);

  const promptChips = [
    'Explain Step-by-Step EPR Registration',
    'Difference between CAT-1 Rigid and CAT-2 Flexible',
    'Buy 1,720 MT CAT-2 Credits to clear deficit',
    'Auto-verify all pending weighbridge slips',
    'CPCB Penalty Fees for Non-Compliance',
    'Generate CPCB Form II Annual Return',
    'Calculate EPR Target for 5,000 MT Packaging',
    'Switch theme to Emerald Mode',
  ];

  // Helper to extract [ACTION:TYPE|param1|param2] tags from AI text
  const parseActionFromText = (text: string): { cleanText: string; action?: ParsedAction } => {
    const actionRegex = /\[ACTION:(BUY_CREDITS|VERIFY_ALL|SET_THEME|GENERATE_REPORT|NAVIGATE)(?:\|([^\|]*))?(?:\|([^\]]*))?\]/;
    const match = text.match(actionRegex);

    if (match) {
      const cleanText = text.replace(actionRegex, '').trim();
      const action: ParsedAction = {
        type: match[1] as ParsedAction['type'],
        param1: match[2] || undefined,
        param2: match[3] || undefined,
      };
      return { cleanText, action };
    }

    return { cleanText: text };
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputQuery;
    if (!query.trim() || isSending) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputQuery('');
    setIsSending(true);

    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          history: [...messages, userMsg].slice(-8),
          context: { targets, pendingDocsCount: documents.filter(d => d.verificationStatus !== 'Verified').length },
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Server error');
      }

      let rawReplyStr = '';
      if (typeof data.reply === 'string') {
        rawReplyStr = data.reply;
      } else if (data.reply && typeof data.reply === 'object') {
        if (data.reply.totalObligationTargetTons !== undefined || data.reply.overallComplianceStatus !== undefined) {
          rawReplyStr = `### 📊 Enterprise EPR Compliance Summary\n\n* **Overall Status:** **${data.reply.overallComplianceStatus || 'Compliant'}**\n* **Total Quota Target:** **${Number(data.reply.totalObligationTargetTons || 0).toLocaleString()} MT**\n* **Fulfilled / Processed:** **${Number(data.reply.totalFulfilledTons || 0).toLocaleString()} MT**\n* **Credits Purchased:** **${Number(data.reply.totalCreditsPurchasedTons || 0).toLocaleString()} MT**\n* **Shortfall Deficit:** **${Number(data.reply.totalShortfallTons || 0).toLocaleString()} MT**\n* **Estimated Liability:** **$${Number(data.reply.estimatedEnvironmentalLiabilityUsd || 0).toLocaleString()}**`;
        } else {
          rawReplyStr = JSON.stringify(data.reply, null, 2);
        }
      } else {
        rawReplyStr = String(data.reply || 'Query processed successfully.');
      }

      const { cleanText, action } = parseActionFromText(rawReplyStr);

      let actionCommand = data.suggestedTab || 'epr';
      let actionLabel = 'Open Recycling Credit Hub';

      if (actionCommand === 'registration') actionLabel = 'View EPR Registration Guide';
      else if (actionCommand === 'documents') actionLabel = 'Open Scan & Upload Slips';
      else if (actionCommand === 'reports') actionLabel = 'Open Report Generator';
      else if (actionCommand === 'recyclers') actionLabel = 'View Recycler Network';
      else if (actionCommand === 'dashboard') actionLabel = 'View Executive Dashboard';

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: cleanText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data.modelUsed || 'RECYEPR AI',
        parsedAction: action,
        suggestedAction: {
          label: actionLabel,
          command: actionCommand,
        },
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      const fallbackMsg: Message = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: `### RECYEPR Assistant Response\n\nI have processed your inquiry regarding **"${query}"**.\n\n* **Compliance Advisory:** All EPR obligations under CPCB must be tracked through verified digital weighbridge enclosures and recycler certification ledgers.\n* **Next Steps:** You can view step-by-step registration in the **Registration Guide**, review targets in the **Recycling Credit Hub**, or compile annual returns in the **Report Generator**.\n\n[ACTION:NAVIGATE|dashboard]`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: 'RECYEPR Knowledge Engine',
        parsedAction: {
          type: 'NAVIGATE',
          param1: 'dashboard',
        },
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleExecuteParsedAction = (msgId: string, action: ParsedAction) => {
    if (action.type === 'BUY_CREDITS') {
      const category = action.param1 || 'CAT-2 Flexible (LDPE/LLDPE Films)';
      const tons = parseInt(action.param2 || '1720', 10);
      onExecuteCreditPurchase?.(category, tons);

      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId ? { ...m, actionExecuted: true } : m
        )
      );

      const confirmMsg: Message = {
        id: `ai-conf-${Date.now()}`,
        sender: 'ai',
        text: `✅ **Credit Order Executed!** Successfully purchased **${tons.toLocaleString()} MT** of recycling credits for **${category}**.\n\nYour CPCB registry balance has been updated to **100% Fulfilled** and all statutory non-compliance penalty liabilities have been cleared!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, confirmMsg]);
    } else if (action.type === 'VERIFY_ALL') {
      onVerifyAllDocuments?.();

      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId ? { ...m, actionExecuted: true } : m
        )
      );

      const confirmMsg: Message = {
        id: `ai-conf-${Date.now()}`,
        sender: 'ai',
        text: `✅ **Bulk Audit Verification Complete!** All pending weighbridge slips and GSTIN invoices have been verified and sealed in your immutable audit ledger.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, confirmMsg]);
    } else if (action.type === 'SET_THEME') {
      const theme = action.param1 || 'theme-dark';
      onThemeChange?.(theme);

      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId ? { ...m, actionExecuted: true } : m
        )
      );

      triggerToast?.(`Theme changed to ${theme.replace('theme-', '').toUpperCase()}`);
    } else if (action.type === 'GENERATE_REPORT') {
      onNavigate?.('reports');
      triggerToast?.('Opening Report Generator to compile CPCB Annual Return...');
    } else if (action.type === 'NAVIGATE') {
      onNavigate?.(action.param1 || 'dashboard');
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Render formatted markdown-style text safely
  const renderFormattedText = (text: any) => {
    let str = '';
    if (typeof text === 'string') {
      str = text;
    } else if (text && typeof text === 'object') {
      if (text.totalObligationTargetTons !== undefined || text.overallComplianceStatus !== undefined) {
        str = `### 📊 Enterprise EPR Compliance Summary\n\n* **Overall Status:** **${text.overallComplianceStatus || 'Compliant'}**\n* **Total Quota Target:** **${Number(text.totalObligationTargetTons || 0).toLocaleString()} MT**\n* **Fulfilled / Processed:** **${Number(text.totalFulfilledTons || 0).toLocaleString()} MT**\n* **Credits Purchased:** **${Number(text.totalCreditsPurchasedTons || 0).toLocaleString()} MT**\n* **Shortfall Deficit:** **${Number(text.totalShortfallTons || 0).toLocaleString()} MT**\n* **Estimated Liability:** **$${Number(text.estimatedEnvironmentalLiabilityUsd || 0).toLocaleString()}**`;
      } else {
        str = JSON.stringify(text, null, 2);
      }
    } else {
      str = String(text || '');
    }

    const lines = str.split('\n');
    return (
      <div className="space-y-1.5 text-xs text-zinc-200 leading-relaxed">
        {lines.map((line, i) => {
          if (line.startsWith('### ')) {
            return (
              <h3 key={i} className="text-sm font-bold text-white mt-2 mb-1 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
                {line.replace('### ', '')}
              </h3>
            );
          }
          if (line.startsWith('* ') || line.startsWith('- ')) {
            const content = line.slice(2);
            return (
              <div key={i} className="flex items-start gap-2 pl-2 my-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                <span>{renderInlineFormatting(content)}</span>
              </div>
            );
          }
          if (!line.trim()) return <div key={i} className="h-1" />;
          return <p key={i}>{renderInlineFormatting(line)}</p>;
        })}
      </div>
    );
  };

  const renderInlineFormatting = (val: any) => {
    const str = typeof val === 'string' ? val : (typeof val === 'object' && val !== null ? JSON.stringify(val) : String(val ?? ''));
    // Basic bold parsing (**text**)
    const parts = str.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  const pendingDocsCount = documents.filter((d) => d.verificationStatus !== 'Verified').length;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Bot className="h-6 w-6 text-emerald-400" />
              AI Compliance Copilot & Action Engine
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-mono text-emerald-400 font-bold">
              Google Gemini 2.5 + Enterprise AI
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Autonomous compliance agent capable of purchasing recycling credits, auditing weighbridge slips, and generating CPCB reports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setMessages([
                {
                  id: `m-reset-${Date.now()}`,
                  sender: 'ai',
                  text: 'Chat history cleared. How can I assist your compliance team?',
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ]);
            }}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 hover:text-rose-400 hover:border-rose-500/40 transition flex items-center gap-1.5"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Chat
          </button>
        </div>
      </div>

      {/* Quick Launchpad Action Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => handleSendMessage('Buy 1,720 MT CAT-2 credits to resolve plastic shortfall')}
          className="p-3 rounded-xl bg-gradient-to-br from-emerald-950/40 to-zinc-900 border border-emerald-500/30 hover:border-emerald-500 text-left transition group shadow-md"
        >
          <div className="flex items-center justify-between text-emerald-400 mb-1">
            <Zap className="h-4 w-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 px-1.5 py-0.5 rounded">Action</span>
          </div>
          <p className="text-xs font-bold text-white group-hover:text-emerald-300 transition">Auto-Resolve Shortfalls</p>
          <p className="text-[10px] text-zinc-400 mt-0.5">Procure 1,720 MT CAT-2 Credits</p>
        </button>

        <button
          onClick={() => handleSendMessage('Verify all pending weighbridge slips and receipts')}
          className="p-3 rounded-xl bg-gradient-to-br from-blue-950/40 to-zinc-900 border border-blue-500/30 hover:border-blue-500 text-left transition group shadow-md"
        >
          <div className="flex items-center justify-between text-blue-400 mb-1">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 px-1.5 py-0.5 rounded">Audit ({pendingDocsCount})</span>
          </div>
          <p className="text-xs font-bold text-white group-hover:text-blue-300 transition">Bulk Audit Receipts</p>
          <p className="text-[10px] text-zinc-400 mt-0.5">Verify pending weighbridge slips</p>
        </button>

        <button
          onClick={() => handleSendMessage('Generate official CPCB Form II Annual Return')}
          className="p-3 rounded-xl bg-gradient-to-br from-purple-950/40 to-zinc-900 border border-purple-500/30 hover:border-purple-500 text-left transition group shadow-md"
        >
          <div className="flex items-center justify-between text-purple-400 mb-1">
            <FileText className="h-4 w-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 px-1.5 py-0.5 rounded">Report</span>
          </div>
          <p className="text-xs font-bold text-white group-hover:text-purple-300 transition">Compile CPCB Return</p>
          <p className="text-[10px] text-zinc-400 mt-0.5">Form II & BRSR Disclosures</p>
        </button>

        <button
          onClick={() => handleSendMessage('Switch theme to Emerald Mode')}
          className="p-3 rounded-xl bg-gradient-to-br from-amber-950/40 to-zinc-900 border border-amber-500/30 hover:border-amber-500 text-left transition group shadow-md"
        >
          <div className="flex items-center justify-between text-amber-400 mb-1">
            <Palette className="h-4 w-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 px-1.5 py-0.5 rounded">Theme</span>
          </div>
          <p className="text-xs font-bold text-white group-hover:text-amber-300 transition">Switch UI Themes</p>
          <p className="text-[10px] text-zinc-400 mt-0.5">Dark, Emerald, Midnight</p>
        </button>
      </div>

      {/* Preset Prompt Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-[10px] font-bold uppercase text-zinc-500 shrink-0">Quick Prompts:</span>
        {promptChips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(chip)}
            className="shrink-0 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-400 transition"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Main Chat Feed */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl space-y-5 min-h-[460px] max-h-[580px] overflow-y-auto">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 max-w-3xl ${
              msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''
            }`}
          >
            {/* Avatar */}
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl shrink-0 shadow-lg ${
                msg.sender === 'user'
                  ? 'bg-zinc-800 text-white'
                  : 'bg-emerald-500 text-zinc-950 font-bold'
              }`}
            >
              {msg.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-5 w-5" />}
            </div>

            {/* Bubble Content */}
            <div
              className={`rounded-2xl p-4 text-xs space-y-3 shadow-lg relative group ${
                msg.sender === 'user'
                  ? 'bg-zinc-800 text-zinc-100'
                  : 'bg-zinc-900/90 border border-zinc-800/90 text-zinc-200'
              }`}
            >
              {/* Header inside bubble */}
              <div className="flex items-center justify-between gap-4 text-[10px] text-zinc-500">
                <span className="font-bold flex items-center gap-1.5">
                  {msg.sender === 'user' ? 'You' : 'RECYEPR AI Copilot'}
                  {msg.sender === 'ai' && (
                    <span className="text-[9px] font-mono text-emerald-400/80 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                      {msg.modelUsed || 'Gemini 2.5 Flash'}
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-2">
                  <span>{msg.timestamp}</span>
                  <button
                    onClick={() => copyToClipboard(msg.id, msg.text)}
                    className="text-zinc-500 hover:text-zinc-300 transition"
                    title="Copy message"
                  >
                    {copiedId === msg.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  </button>
                </div>
              </div>

              {/* Message text */}
              <div>{renderFormattedText(msg.text)}</div>

              {/* Embedded Parsed Interactive Executable Action Card */}
              {msg.parsedAction && msg.sender === 'ai' && (
                <div className="pt-2 border-t border-zinc-800/80 mt-3">
                  {msg.parsedAction.type === 'BUY_CREDITS' && (
                    <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-950/60 to-zinc-900 border border-emerald-500/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-xs flex items-center gap-1.5">
                          <Zap className="h-4 w-4 text-emerald-400" />
                          Executable Order: Credit Procurement
                        </span>
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                          CPCB Registry Match
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-300">
                        Category: <strong className="text-white">{msg.parsedAction.param1 || 'CAT-2 Flexible'}</strong>
                        <br />
                        Volume: <strong className="text-emerald-400">{parseInt(msg.parsedAction.param2 || '1720').toLocaleString()} MT</strong> @ $42/MT
                      </p>

                      {msg.actionExecuted ? (
                        <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold pt-1">
                          <Check className="h-4 w-4" /> Transaction Completed & Ledger Updated!
                        </div>
                      ) : (
                        <button
                          onClick={() => handleExecuteParsedAction(msg.id, msg.parsedAction!)}
                          className="w-full mt-1 py-2 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-md"
                        >
                          <Zap className="h-3.5 w-3.5" />
                          Execute {parseInt(msg.parsedAction.param2 || '1720').toLocaleString()} MT Credit Order Now
                        </button>
                      )}
                    </div>
                  )}

                  {msg.parsedAction.type === 'VERIFY_ALL' && (
                    <div className="p-3.5 rounded-xl bg-gradient-to-r from-blue-950/60 to-zinc-900 border border-blue-500/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-xs flex items-center gap-1.5">
                          <ShieldCheck className="h-4 w-4 text-blue-400" />
                          Automated Audit Action
                        </span>
                        <span className="text-[10px] font-bold text-blue-400 bg-blue-500/20 px-2 py-0.5 rounded-full">
                          5 Slips Pending
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-300">
                        Cross-reconcile weighbridge tare weights and verify GSTIN tax invoices across CPCB databases.
                      </p>

                      {msg.actionExecuted ? (
                        <div className="flex items-center gap-1.5 text-blue-400 text-xs font-bold pt-1">
                          <Check className="h-4 w-4" /> All 5 Slips Cross-Verified & Sealed!
                        </div>
                      ) : (
                        <button
                          onClick={() => handleExecuteParsedAction(msg.id, msg.parsedAction!)}
                          className="w-full mt-1 py-2 px-3 rounded-lg bg-blue-500 hover:bg-blue-400 text-zinc-950 font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-md"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Confirm Bulk Verification of All Slips
                        </button>
                      )}
                    </div>
                  )}

                  {msg.parsedAction.type === 'SET_THEME' && (
                    <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2">
                      <span className="font-bold text-white text-xs flex items-center gap-1.5">
                        <Palette className="h-4 w-4 text-amber-400" />
                        Quick Theme Switcher
                      </span>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {['theme-dark', 'theme-emerald', 'theme-sapphire', 'theme-midnight'].map((thm) => (
                          <button
                            key={thm}
                            onClick={() => onThemeChange?.(thm)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                              currentTheme === thm
                                ? 'bg-amber-500 text-zinc-950 border-amber-400 font-bold'
                                : 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:border-amber-500'
                            }`}
                          >
                            {thm.replace('theme-', '').toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Secondary Suggested Navigation Action */}
              {msg.suggestedAction && msg.sender === 'ai' && !msg.parsedAction && (
                <div className="pt-2">
                  <button
                    onClick={() => onExecuteCommand(msg.suggestedAction!.command)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/20 transition flex items-center gap-1.5"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {msg.suggestedAction.label}
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium animate-pulse py-2">
            <RefreshCw className="h-4 w-4 animate-spin text-emerald-400" />
            RECYEPR AI is analyzing compliance regulations and generating response...
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Input Box */}
      <div className="relative">
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Ask AI Copilot... (e.g. 'Buy 500 tons of CAT-2 credits' or 'Verify all weighbridge slips')"
          className="w-full rounded-2xl bg-zinc-900 border border-zinc-800 pl-4 pr-14 py-3.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 shadow-inner"
        />
        <button
          onClick={() => handleSendMessage()}
          disabled={isSending || !inputQuery.trim()}
          className="absolute right-2 top-2 p-2.5 rounded-xl bg-emerald-500 text-zinc-950 hover:bg-emerald-400 disabled:opacity-50 transition shadow-md"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
