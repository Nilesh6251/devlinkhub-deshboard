import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, m } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GradientButton } from './GradientButton';
import { MotionBackdrop, MotionDialog } from '@/components/motion';
import { useMotionPrefs } from '@/lib/motion';

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  size = 'md',
}) => {
  const sizeMap = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-6xl h-[90vh]',
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <MotionBackdrop className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-[6px]" />
            </Dialog.Overlay>
            <Dialog.Content
              forceMount
              className={cn(
                'fixed left-1/2 top-1/2 z-50 w-[94vw] -translate-x-1/2 -translate-y-1/2 outline-none',
                sizeMap[size]
              )}
            >
              <MotionDialog className="flex max-h-[90vh] flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-2xl">
                <div className="flex items-start justify-between border-b border-[var(--border-subtle)] px-6 py-4">
                  <div>
                    <Dialog.Title className="font-heading text-lg font-bold text-[var(--text-primary)]">
                      {title}
                    </Dialog.Title>
                    {description && (
                      <Dialog.Description className="mt-0.5 text-[13px] text-[var(--text-muted)]">
                        {description}
                      </Dialog.Description>
                    )}
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close modal"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-muted)] transition hover:scale-105 hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>
                <div className="flex-1 overflow-y-auto p-6">{children}</div>
              </MotionDialog>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
};

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  onConfirm,
}) => {
  const { reduced } = useMotionPrefs();
  return (
    <Modal open={open} onOpenChange={onOpenChange} title={title} description={description} size="sm">
      <div className="flex justify-end gap-2.5 pt-2">
        <GradientButton variant="outline" onClick={() => onOpenChange(false)}>
          {cancelLabel}
        </GradientButton>
        <m.div
          animate={
            !reduced && tone === 'danger' && open
              ? { x: [0, -3, 3, -2, 2, 0] }
              : undefined
          }
          transition={{ duration: 0.3, delay: 0.14 }}
        >
          <GradientButton
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            {confirmLabel}
          </GradientButton>
        </m.div>
      </div>
    </Modal>
  );
};
