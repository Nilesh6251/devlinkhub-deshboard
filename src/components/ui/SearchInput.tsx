import React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  shortcut?: string;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      value,
      onChange,
      placeholder = 'Search...',
      shortcut,
      className,
      ariaLabel,
      disabled = false,
    },
    ref
  ) => {
    return (
      <div
        className={cn(
          'relative flex h-9 min-w-0 items-center overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] transition-colors focus-within:border-[var(--accent-primary)] focus-within:ring-2 focus-within:ring-[var(--accent-primary)]/15',
          className
        )}
      >
        <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
        <input
          ref={ref}
          type="text"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={ariaLabel || placeholder}
          className="h-full w-full min-w-0 bg-transparent pl-8 pr-8 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="absolute right-2 inline-flex h-5 w-5 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text-primary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : shortcut ? (
          <kbd className="pointer-events-none absolute right-2 rounded border border-[var(--border-subtle)] bg-[var(--surface-2)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--text-muted)]">
            {shortcut}
          </kbd>
        ) : null}
      </div>
    );
  }
);
SearchInput.displayName = 'SearchInput';
