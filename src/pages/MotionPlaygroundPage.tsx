import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Layers, Sparkles } from 'lucide-react';
import { m } from 'framer-motion';
import { DevLinkLogo } from '@/components/ui/DevLinkLogo';
import { GradientButton } from '@/components/ui/GradientButton';
import { Modal } from '@/components/ui/Modal';
import { Drawer } from '@/components/ui/Drawer';
import {
  MotionCard,
  MotionItem,
  MotionList,
  MotionListItem,
  MotionNumber,
  MotionPage,
  MotionStack,
  MotionTabs,
  MotionTitle,
} from '@/components/motion';
import { blurItem, useMotionPrefs, zoomPop } from '@/lib/motion';

export const MotionPlaygroundPage: React.FC = () => {
  const { reduced } = useMotionPrefs();
  const [tab, setTab] = useState<'slide' | 'zoom' | 'stagger'>('slide');
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sampleValue, setSampleValue] = useState(1240);
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] p-6 text-[var(--text-primary)] lg:p-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
          <div className="flex items-center gap-4">
            <DevLinkLogo sizeClass="h-9" />
            <span className="rounded-full bg-black/5 px-3 py-1 text-[13px] font-semibold text-[#0A0A0A] dark:bg-white/10 dark:text-white">
              /dev/motion · {reduced ? 'Reduced Mode' : 'Full Blur-to-Sharp'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <GradientButton variant="outline" onClick={() => setReplayKey((k) => k + 1)}>
              Replay Entrance
            </GradientButton>
            <Link to="/app">
              <GradientButton>Back to Dashboard</GradientButton>
            </Link>
          </div>
        </div>

        <MotionPage key={replayKey}>
          <MotionStack className="space-y-6">
            <div>
              <MotionTitle tabIndex={-1} className="font-heading text-3xl font-extrabold">
                Blur-to-Sharp Motion System
              </MotionTitle>
              <MotionItem>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Side-by-side playground for pageVariants, two-phase MotionCard, word-by-word MotionTitle, MotionNumber, spring drawers, and layoutId tabs.
                </p>
              </MotionItem>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <MotionCard className="saas-card p-5">
                <p className="text-[13px] font-semibold text-[var(--text-muted)]">
                  MotionNumber (900ms ease-out)
                </p>
                <p className="mt-1 font-heading text-3xl font-extrabold">
                  <MotionNumber value={sampleValue} />
                </p>
                <GradientButton
                  size="sm"
                  variant="outline"
                  className="mt-3"
                  onClick={() => setSampleValue((v) => v + 185)}
                >
                  Increment KPI (+185)
                </GradientButton>
              </MotionCard>

              <MotionCard className="saas-card p-5">
                <p className="text-[13px] font-semibold text-[var(--text-muted)]">
                  Two-Phase Card + Spotlight
                </p>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Shell fades in first, content blurs to sharp 120ms later, and desktop hover reveals a 6% rAF spotlight.
                </p>
              </MotionCard>
            </div>

            <MotionTabs
              layoutId="playground-tabs"
              value={tab}
              onChange={setTab}
              items={[
                { value: 'slide', label: 'Directional Tabs' },
                { value: 'zoom', label: 'Overlays & Drawers' },
                { value: 'stagger', label: 'Stagger Grid' },
              ]}
            >
              {tab === 'slide' && (
                <MotionCard className="saas-card p-6">
                  <p className="font-heading text-lg font-bold">Directional Blur-Fade Tab Panel</p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    Clicking tabs glides the layoutId pill and slides panels 16px in the clicked tab direction with a quick blur-fade.
                  </p>
                </MotionCard>
              )}

              {tab === 'zoom' && (
                <MotionCard className="saas-card flex flex-wrap gap-3 p-6">
                  <GradientButton onClick={() => setModalOpen(true)}>
                    <Sparkles className="h-4 w-4" />
                    Open Blur-Fade Modal
                  </GradientButton>
                  <GradientButton variant="outline" onClick={() => setDrawerOpen(true)}>
                    <Layers className="h-4 w-4" />
                    Open Spring Drawer
                  </GradientButton>
                </MotionCard>
              )}

              {tab === 'stagger' && (
                <MotionList className="grid gap-4 sm:grid-cols-3">
                  {['KPI Tile 1', 'KPI Tile 2', 'KPI Tile 3', 'KPI Tile 4', 'KPI Tile 5', 'KPI Tile 6'].map(
                    (label, idx) => (
                      <MotionListItem key={label} index={idx}>
                        <div className="saas-card flex items-center justify-between p-4">
                          <span className="font-heading font-bold">{label}</span>
                          <m.span
                            variants={zoomPop}
                            initial="initial"
                            animate="animate"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4F5F9] dark:bg-white/10"
                          >
                            <Bell className="h-4 w-4" />
                          </m.span>
                        </div>
                      </MotionListItem>
                    )
                  )}
                </MotionList>
              )}
            </MotionTabs>

            <m.div variants={blurItem} className="saas-card p-5">
              <p className="text-sm font-semibold">
                Every transition clears CSS filter (&quot;none&quot;) and will-change (&quot;auto&quot;) via onAnimationComplete so sticky headers and text stay crisp.
              </p>
            </m.div>
          </MotionStack>
        </MotionPage>
      </div>

      <Modal open={modalOpen} onOpenChange={setModalOpen} title="Blur-Fade Scale Dialog">
        <p className="text-sm text-[var(--text-secondary)]">
          Backdrop blurs 6px while dialog blur-fades in with scale 0.97 to 1.
        </p>
      </Modal>

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} title="Spring Right Drawer">
        <p className="text-sm text-[var(--text-secondary)]">
          Slides from right with stiffness 380, damping 34, drag-to-dismiss, and blur-fade inner content.
        </p>
      </Drawer>
    </div>
  );
};
