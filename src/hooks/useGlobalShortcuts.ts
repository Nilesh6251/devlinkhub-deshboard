import { useEffect, useRef } from 'react';

interface GlobalShortcutsOptions {
  onToggleCommandPalette: () => void;
  onOpenCommandPalette: () => void;
  onToggleCopilot: () => void;
  onToggleShortcuts: () => void;
  onNavigateDashboard: () => void;
  onNavigateAnalytics: () => void;
  onNavigatePulse: () => void;
}

const EDITABLE_SELECTOR =
  'input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"], [role="textbox"], [role="combobox"]';

/**
 * Returns true if the event target is inside an editable control where
 * single-key shortcuts must never steal keystrokes.
 */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target instanceof HTMLElement && target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return target.closest(EDITABLE_SELECTOR) !== null;
}

/**
 * Returns true when any modal dialog or palette overlay is currently open.
 */
function hasOpenDialog(): boolean {
  if (typeof document === 'undefined') return false;
  return document.querySelector('[role="dialog"], [aria-modal="true"]') !== null;
}

/**
 * Centralized keyboard shortcut manager for DevLinkHub.
 * Handles Ctrl/Cmd+K, Ctrl/Cmd+J, and single-key shortcuts (/, ?, G+D/A/P)
 * while ignoring keystrokes inside editable elements or open dialogs.
 */
export function useGlobalShortcuts(options: GlobalShortcutsOptions): void {
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const gPressedRef = useRef(false);
  const gTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const clearGSequence = () => {
      gPressedRef.current = false;
      if (gTimeoutRef.current !== null) {
        window.clearTimeout(gTimeoutRef.current);
        gTimeoutRef.current = null;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;

      const key = e.key.toLowerCase();

      // Modifier shortcuts work globally (Ctrl/Cmd + K, Ctrl/Cmd + J)
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        if (key === 'k') {
          e.preventDefault();
          clearGSequence();
          optionsRef.current.onToggleCommandPalette();
          return;
        }
        if (key === 'j') {
          e.preventDefault();
          clearGSequence();
          optionsRef.current.onToggleCopilot();
          return;
        }
        return;
      }

      // Do not match single-key shortcuts if any modifier is pressed
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      // Never intercept typing inside inputs, textareas, selects, contenteditables, or ARIA textboxes/comboboxes
      if (isEditableTarget(e.target)) {
        clearGSequence();
        return;
      }

      // Single-key shortcuts only fire when no dialog/modal is open
      if (hasOpenDialog()) {
        clearGSequence();
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        clearGSequence();
        optionsRef.current.onOpenCommandPalette();
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        clearGSequence();
        optionsRef.current.onToggleShortcuts();
        return;
      }

      if (gPressedRef.current) {
        clearGSequence();
        if (key === 'd') {
          e.preventDefault();
          optionsRef.current.onNavigateDashboard();
        } else if (key === 'a') {
          e.preventDefault();
          optionsRef.current.onNavigateAnalytics();
        } else if (key === 'p') {
          e.preventDefault();
          optionsRef.current.onNavigatePulse();
        }
        return;
      }

      if (key === 'g') {
        gPressedRef.current = true;
        if (gTimeoutRef.current !== null) {
          window.clearTimeout(gTimeoutRef.current);
        }
        gTimeoutRef.current = window.setTimeout(() => {
          gPressedRef.current = false;
          gTimeoutRef.current = null;
        }, 900);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearGSequence();
    };
  }, []);
}
