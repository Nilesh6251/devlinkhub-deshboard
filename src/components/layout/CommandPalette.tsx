import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, m } from 'framer-motion';
import { Search } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { FIXED_INITIATIVE } from '@/data/config';
import { useParticipantsQuery, useTeamsQuery } from '@/hooks/useDashboardData';
import { MotionBackdrop, MotionDialog } from '@/components/motion';
import { MOTION_SPRING, useMotionPrefs } from '@/lib/motion';
import { SEARCHABLE_PAGES } from '@/lib/searchPages';

const pageLinks = SEARCHABLE_PAGES;

export const CommandPalette: React.FC = () => {
  const commandPaletteOpen = useAppStore((s) => s.commandPaletteOpen);
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const { data: teams = [] } = useTeamsQuery(FIXED_INITIATIVE.id, commandPaletteOpen);
  const { data: participants = [] } = useParticipantsQuery(
    FIXED_INITIATIVE.id,
    commandPaletteOpen
  );
  const { reduced } = useMotionPrefs();
  const navigate = useNavigate();
  const [activeValue, setActiveValue] = useState('');
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (commandPaletteOpen) {
      prevFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    return () => {
      const prev = prevFocusRef.current;
      prevFocusRef.current = null;
      if (prev && prev.isConnected) {
        window.requestAnimationFrame(() => prev.focus());
      }
    };
  }, [commandPaletteOpen]);

  const go = (path: string) => {
    navigate(path);
    setCommandPaletteOpen(false);
  };

  return (
    <Dialog.Root open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen}>
      <AnimatePresence>
        {commandPaletteOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <MotionBackdrop className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[4px]" />
            </Dialog.Overlay>
            <Dialog.Content
              forceMount
              className="fixed left-1/2 top-[14%] z-50 w-[94vw] max-w-xl -translate-x-1/2 outline-none"
            >
              <MotionDialog
                origin="top"
                className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-2xl"
              >
                <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
                <Dialog.Description className="sr-only">
                  Jump to pages, search teams or participants, or run organizer actions
                </Dialog.Description>
                <Command value={activeValue} onValueChange={setActiveValue} className="w-full">
                  <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4">
                    <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                    <Command.Input
                      autoFocus
                      placeholder="Search pages, teams, people, or actions..."
                      className="h-12 min-w-0 flex-1 bg-transparent text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                    />
                    <kbd className="shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-muted)]">
                      Esc
                    </kbd>
                  </div>

                  <Command.List className="max-h-80 overflow-y-auto p-2 text-[13px]">
                    <Command.Empty className="py-8 text-center text-[13px] text-[var(--text-muted)]">
                      No matching pages, squads, or builders found.
                    </Command.Empty>

                    <Command.Group
                      heading="Pages"
                      className="mt-1 px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      {pageLinks.map((item, idx) => {
                        const Icon = item.icon;
                        const rowVal = `${item.label.toLowerCase()} ${item.path}`;
                        const isSelected = activeValue.toLowerCase() === rowVal;
                        return (
                          <m.div
                            key={item.path}
                            initial={reduced ? false : { opacity: 0, y: 4 }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              transition: { delay: reduced ? 0 : Math.min(idx, 8) * 0.015 },
                            }}
                          >
                            <Command.Item
                              value={rowVal}
                              keywords={[item.label, item.path]}
                              onSelect={() => go(item.path)}
                              className="relative flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[var(--text-primary)]"
                            >
                              {isSelected && (
                                <m.span
                                  layoutId="cmd-active-row"
                                  transition={reduced ? { duration: 0.08 } : MOTION_SPRING}
                                  className="absolute inset-0 rounded-lg bg-[var(--accent-soft)]"
                                />
                              )}
                              <Icon className="relative z-10 h-4 w-4 text-[var(--text-muted)]" />
                              <span className="relative z-10 font-medium">{item.label}</span>
                            </Command.Item>
                          </m.div>
                        );
                      })}
                    </Command.Group>

                    <Command.Group
                      heading="Squads"
                      className="mt-2 px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      {teams.slice(0, 8).map((tm) => (
                        <Command.Item
                          key={tm.id}
                          onSelect={() => go('/app/teams')}
                          className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-[var(--text-primary)] aria-selected:bg-[var(--accent-soft)]"
                        >
                          <span className="font-medium">{tm.name}</span>
                          <span className="text-[12px] text-[var(--text-muted)]">
                            {tm.leaderName}
                          </span>
                        </Command.Item>
                      ))}
                    </Command.Group>

                    <Command.Group
                      heading="Builders"
                      className="mt-2 px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      {participants.slice(0, 8).map((pt) => (
                        <Command.Item
                          key={pt.id}
                          onSelect={() => go('/app/data-center')}
                          className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-[var(--text-primary)] aria-selected:bg-[var(--accent-soft)]"
                        >
                          <span className="font-medium">{pt.fullName}</span>
                          <span className="text-[12px] text-[var(--text-muted)]">{pt.city}</span>
                        </Command.Item>
                      ))}
                    </Command.Group>
                  </Command.List>
                </Command>
              </MotionDialog>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
};
