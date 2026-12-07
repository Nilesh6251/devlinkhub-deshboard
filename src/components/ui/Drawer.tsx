import React, { useEffect, useRef } from 'react';
import { Drawer as VaulDrawer } from 'vaul';
import { AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MotionBackdrop, MotionDrawer, MotionStack } from '@/components/motion';

interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  widthClass?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  open,
  onOpenChange,
  title,
  subtitle,
  children,
  widthClass = 'max-w-lg',
}) => {
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      prevFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      return undefined;
    }
    const prev = prevFocusRef.current;
    prevFocusRef.current = null;
    if (prev && prev.isConnected) {
      window.requestAnimationFrame(() => prev.focus());
    }
    return undefined;
  }, [open]);

  return (
    <VaulDrawer.Root direction="right" open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <VaulDrawer.Portal forceMount>
            <VaulDrawer.Overlay asChild forceMount>
              <MotionBackdrop className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm" />
            </VaulDrawer.Overlay>
            <VaulDrawer.Content
              forceMount
              className={cn(
                'fixed bottom-0 right-0 top-0 z-50 w-full outline-none',
                widthClass
              )}
            >
              <MotionDrawer
                side="right"
                onClose={() => onOpenChange(false)}
                className="flex h-full flex-col border-l border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-2xl"
              >
                <div className="flex items-start justify-between border-b border-[var(--border-subtle)] px-6 py-4">
                  <div>
                    <VaulDrawer.Title className="font-heading text-lg font-bold text-[var(--text-primary)]">
                      {title}
                    </VaulDrawer.Title>
                    {subtitle && (
                      <VaulDrawer.Description className="mt-0.5 text-[13px] text-[var(--text-muted)]">
                        {subtitle}
                      </VaulDrawer.Description>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenChange(false)}
                    aria-label="Close drawer"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-muted)] transition hover:scale-105 hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                  <MotionStack className="space-y-4">{children}</MotionStack>
                </div>
              </MotionDrawer>
            </VaulDrawer.Content>
          </VaulDrawer.Portal>
        )}
      </AnimatePresence>
    </VaulDrawer.Root>
  );
};
