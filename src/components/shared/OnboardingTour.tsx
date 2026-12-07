import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { GradientButton } from '@/components/ui/GradientButton';
import { useAppStore } from '@/store/useAppStore';

const tourSteps = [
  {
    title: 'Welcome to DevLinkHub',
    body: 'Track registrations, formed squads, prototype submissions, and event readiness in one unified organizer command center.',
  },
  {
    title: 'Quick Telemetry & AI Assistant',
    body: 'Press Ctrl+J anytime to query college rankings, inspect conversion drop-offs, or launch targeted nudge campaigns.',
  },
  {
    title: 'Keyboard Speed & Instant Exports',
    body: 'Press Ctrl+K or / for the Command Palette, G then A for Insights, and export verified rosters to CSV or Excel.',
  },
];

export const OnboardingTour: React.FC = () => {
  const tourOpen = useAppStore((s) => s.tourOpen);
  const setTourOpen = useAppStore((s) => s.setTourOpen);
  const [step, setStep] = useState(0);
  const current = tourSteps[step];

  return (
    <Modal
      open={tourOpen}
      onOpenChange={setTourOpen}
      title={current.title}
      description={`Workspace Tour · Step ${step + 1} of ${tourSteps.length}`}
      size="sm"
    >
      <div className="space-y-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
          <Sparkles className="h-5 w-5" />
        </div>
        <p className="text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
          {current.body}
        </p>
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => setTourOpen(false)}
            className="text-[12.5px] font-medium text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
          >
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            <div className="mr-1 flex gap-1">
              {tourSteps.map((_, idx) => (
                <span
                  key={idx}
                  className={
                    idx === step
                      ? 'h-1.5 w-4 rounded-full bg-[var(--accent-primary)]'
                      : 'h-1.5 w-1.5 rounded-full bg-[var(--border-strong)]'
                  }
                />
              ))}
            </div>
            <GradientButton
              onClick={() => {
                if (step < tourSteps.length - 1) setStep((s) => s + 1);
                else {
                  setStep(0);
                  setTourOpen(false);
                }
              }}
            >
              {step < tourSteps.length - 1 ? 'Next tip' : 'Get started'}
            </GradientButton>
          </div>
        </div>
      </div>
    </Modal>
  );
};
