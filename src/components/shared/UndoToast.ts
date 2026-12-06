import React from 'react';
import { toast } from 'sonner';

export function showUndoToast(message: string, onUndo: () => void) {
  toast(message, {
    duration: 5000,
    description: React.createElement(
      'div',
      { className: 'mt-2 h-1 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-white/15' },
      React.createElement('div', {
        className: 'h-full origin-left bg-[#0A0A0A] dark:bg-white animate-toast-drain',
      })
    ),
    action: {
      label: 'Undo',
      onClick: onUndo,
    },
  });
}
