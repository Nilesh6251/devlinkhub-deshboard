import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { GradientButton } from '@/components/ui/GradientButton';
import { useAppStore } from '@/store/useAppStore';

const tourSteps = [
  {
    title: 'Welcome to DevLinkHub Organizer OS',
    body: 'Track registrations, formed squads, and submissions with high-contrast monochrome clarity.',
  },
  {
    title: 'Jury Calibration & DevLink Copilot',
    body: 'Press Ctrl+J anytime to ask DevLink AI for college leaderboards or balance evaluator workloads.',
  },
  {
    title: 'Keyboard Speed & Instant Exports',
    body: 'Use Ctrl+K for the Command Palette, G+A for Analytics, and export clean CSV/XLSX reports.',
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
      description={`Quick Tour · Step ${step + 1} of ${tourSteps.length}`}
      size="sm"
    >
      <div className="space-y-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A]">
          <Sparkles className="h-6 w-6" />
        </div>
        <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">{current.body}</p>
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => setTourOpen(false)}
            className="text-[13px] font-semibold text-[var(--text-muted)] hover:underline"
          >
            Skip tour
          </button>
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
    </Modal>
  );
};
