import React from 'react';
import { toast } from 'sonner';

export function showUndoToast(message: string, onUndo: () => void) {
  toast(message, {
    duration: 5000,
    description: React.createElement(
      'div',
      { className: 'mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--surface-2)]' },
      React.createElement('div', {
        className: 'h-full origin-left bg-[var(--accent-primary)] animate-toast-drain',
      })
    ),
    action: {
      label: 'Undo',
      onClick: onUndo,
    },
  });
}
