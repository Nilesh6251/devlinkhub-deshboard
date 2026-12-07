import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { SmartInsight } from '@/types';
import { GradientButton } from '@/components/ui/GradientButton';
import { MotionCard, MotionList, MotionListItem } from '@/components/motion';
import { cn } from '@/lib/utils';

interface InsightCardProps {
  insights: SmartInsight[];
}

export const InsightCard: React.FC<InsightCardProps> = ({ insights }) => {
  const navigate = useNavigate();

  return (
    <MotionCard interactive={false} className="saas-card p-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)]">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
            Operational Insights
          </h2>
          <p className="text-[12.5px] text-[var(--text-muted)]">
            Actionable signals derived from event conversion and submission pacing
          </p>
        </div>
      </div>

      <MotionList className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {insights.map((ins, idx) => (
          <MotionListItem key={ins.id} index={idx}>
            <MotionCard
              hoverable
              className="flex h-full flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 p-4"
            >
              <div>
                <span
                  className={cn(
                    'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium',
                    ins.impact === 'positive'
                      ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : ins.impact === 'high'
                        ? 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : 'border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                  )}
                >
                  {ins.impact === 'positive'
                    ? 'Peak Window'
                    : ins.impact === 'high'
                      ? 'Needs Attention'
                      : 'Squad Health'}
                </span>
                <h3 className="mt-2.5 text-[13.5px] font-semibold text-[var(--text-primary)]">
                  {ins.title}
                </h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                  {ins.description}
                </p>
              </div>
              <GradientButton
                variant="outline"
                size="sm"
                onClick={() => navigate(ins.actionRoute)}
                className="mt-4 w-full justify-between"
              >
                <span>{ins.actionLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </GradientButton>
            </MotionCard>
          </MotionListItem>
        ))}
      </MotionList>
    </MotionCard>
  );
};
