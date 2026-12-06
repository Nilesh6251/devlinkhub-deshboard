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
    <MotionCard interactive={false} className="gradient-border-thin p-6 shadow-saas">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A]">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
            DevLink AI Insights
          </h2>
          <p className="text-[13px] text-[var(--text-muted)]">
            Automated diagnostics computed from live event conversion & submission trends
          </p>
        </div>
      </div>

      <MotionList className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {insights.map((ins, idx) => (
          <MotionListItem key={ins.id} index={idx}>
            <MotionCard
              hoverable
              className="flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[#FAFAFA] p-4 dark:bg-white/[0.04]"
            >
              <div>
                <span
                  className={cn(
                    'inline-block rounded-full border px-2.5 py-0.5 text-[13px] font-bold',
                    ins.impact === 'positive'
                      ? 'border-[#16A34A]/25 bg-[#F0FDF4] text-[#16A34A]'
                      : ins.impact === 'high'
                        ? 'border-[#B45309]/25 bg-[#FFFBEB] text-[#B45309]'
                        : 'border-[var(--border-subtle)] bg-[#F4F4F5] text-[#0A0A0A]'
                  )}
                >
                  {ins.impact === 'positive'
                    ? 'Peak Window'
                    : ins.impact === 'high'
                      ? 'Action Needed'
                      : 'Team Health'}
                </span>
                <h3 className="mt-2.5 font-heading text-sm font-bold text-[var(--text-primary)]">
                  {ins.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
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
                <ArrowRight className="h-4 w-4" />
              </GradientButton>
            </MotionCard>
          </MotionListItem>
        ))}
      </MotionList>
    </MotionCard>
  );
};
