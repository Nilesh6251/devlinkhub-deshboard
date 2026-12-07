import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowRight, Send, Sparkles, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAppStore } from '@/store/useAppStore';
import { DEFAULT_COLLEGE_SUMMARY } from '@/data/metadata';
import { DASHBOARD_CONFIG } from '@/data/config';
import { GradientButton } from '@/components/ui/GradientButton';
import { ChartTooltip } from '@/components/shared/ChartTooltip';
import {
  REDUCED_FADE_VARIANTS,
  clearFilterOnComplete,
  copilotPanelVariants,
  slideUp,
  useMotionPrefs,
} from '@/lib/motion';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  chart?: { name: string; count: number }[];
  actionLabel?: string;
  actionRoute?: string;
}

const SUGGESTED_PROMPTS = [
  'Which colleges registered most?',
  "Send reminder to teams who haven't submitted",
  'Summarize conversion funnel drop-offs',
];

export const CopilotPanel: React.FC = () => {
  const copilotOpen = useAppStore((s) => s.copilotOpen);
  const setCopilotOpen = useAppStore((s) => s.setCopilotOpen);
  const { reduced } = useMotionPrefs();
  const navigate = useNavigate();
  const panelRef = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const [input, setInput] = useState('');

  useEffect(() => {
    if (copilotOpen) {
      prevFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      window.requestAnimationFrame(() => inputRef.current?.focus());
    }
    return () => {
      const prev = prevFocusRef.current;
      prevFocusRef.current = null;
      if (prev && prev.isConnected) {
        window.requestAnimationFrame(() => prev.focus());
      }
    };
  }, [copilotOpen]);

  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'ai',
      text: 'Ask anything about DevLinkHub Hackathon 2026 — college rankings, submission bottlenecks, or campaign actions.',
    },
  ]);

  const ask = (promptText: string) => {
    const q = promptText.trim();
    if (!q) return;
    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', text: q };

    let aiMsg: Message;
    if (q.toLowerCase().includes('college')) {
      aiMsg = {
        id: `a-${Date.now()}`,
        role: 'ai',
        text: 'IIT Madras (145), IIIT Hyderabad (134), and NIT Surathkal (123) lead verified builder registrations.',
        chart: DEFAULT_COLLEGE_SUMMARY.slice(0, 5).map((c) => ({
          name: c.initials,
          count: c.count,
        })),
        actionLabel: 'Open Insights',
        actionRoute: '/app/analytics',
      };
    } else if (q.toLowerCase().includes('reminder') || q.toLowerCase().includes('submit')) {
      const pending =
        DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED - DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS;
      aiMsg = {
        id: `a-${Date.now()}`,
        role: 'ai',
        text: `Found ${pending} formed squads without a submitted prototype. Ready to launch a pre-filled deadline nudge campaign.`,
        actionLabel: 'Launch Broadcast Composer',
        actionRoute: '/app/communications',
      };
    } else {
      const convPct = (
        (DASHBOARD_CONFIG.COUNTS.TOTAL_REGISTRATIONS / DASHBOARD_CONFIG.COUNTS.PAGE_VISITS) *
        100
      ).toFixed(1);
      const subPct = (
        (DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS / DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED) *
        100
      ).toFixed(1);
      aiMsg = {
        id: `a-${Date.now()}`,
        role: 'ai',
        text: `Visitor-to-builder conversion is ${convPct}%, and ${subPct}% of formed squads have already submitted prototypes.`,
        actionLabel: 'View Funnel Details',
        actionRoute: '/app/analytics',
      };
    }

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    window.setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [...prev, aiMsg]);
    }, reduced ? 40 : 200);
  };

  return (
    <AnimatePresence>
      {copilotOpen && (
        <m.aside
          ref={panelRef}
          aria-label="Ask DevLink AI Copilot"
          role="dialog"
          aria-modal="false"
          tabIndex={-1}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              setCopilotOpen(false);
            }
          }}
          variants={reduced ? REDUCED_FADE_VARIANTS : copilotPanelVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          onAnimationComplete={(def) => clearFilterOnComplete(panelRef.current, def)}
          style={{ transformOrigin: 'top right', willChange: 'transform, opacity, filter' }}
          className="fixed right-4 top-16 z-50 flex h-[520px] max-h-[82vh] w-[92vw] max-w-md flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-2xl lg:right-6"
        >
          <div className="flex items-center justify-between bg-[#0B1120] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[13.5px] font-semibold">Ask DevLink AI</p>
                <p className="text-[11.5px] text-slate-400">Workspace telemetry assistant</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCopilotOpen(false)}
              aria-label="Close AI Copilot"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_PROMPTS.map((p, idx) => (
                <m.button
                  key={p}
                  type="button"
                  initial={reduced ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: reduced ? 0.1 : 0.16,
                    delay: reduced ? 0 : idx * 0.03,
                  }}
                  onClick={() => ask(p)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] px-2.5 py-1.5 text-left text-[12px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                >
                  {p}
                </m.button>
              ))}
            </div>

            {messages.map((msg) => (
              <m.div
                key={msg.id}
                variants={reduced ? REDUCED_FADE_VARIANTS : slideUp}
                initial="initial"
                animate="animate"
                className={
                  msg.role === 'user'
                    ? 'ml-auto max-w-[85%] rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-[13px] text-white'
                    : 'max-w-[92%] space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/70 px-3.5 py-2.5 text-[13px] text-[var(--text-primary)]'
                }
              >
                <p className="leading-relaxed">{msg.text}</p>
                {msg.chart && (
                  <div className="h-28 w-full pt-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={msg.chart}>
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip content={<ChartTooltip />} />
                        <Bar dataKey="count" name="Builders" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                {msg.actionLabel && msg.actionRoute && (
                  <GradientButton
                    size="sm"
                    onClick={() => {
                      navigate(msg.actionRoute!);
                      setCopilotOpen(false);
                      toast.success(`Opened ${msg.actionLabel}`);
                    }}
                  >
                    {msg.actionLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </GradientButton>
                )}
              </m.div>
            ))}

            {isTyping && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3.5 py-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse [animation-delay:300ms]" />
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about colleges, drop-offs, or actions..."
              className="h-9 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            <GradientButton type="submit" size="sm" aria-label="Send AI prompt">
              <Send className="h-3.5 w-3.5" />
            </GradientButton>
          </form>
        </m.aside>
      )}
    </AnimatePresence>
  );
};
