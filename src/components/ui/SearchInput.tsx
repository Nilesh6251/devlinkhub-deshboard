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
      className,
      ariaLabel,
      disabled = false,
    },
    ref
  ) => {
    return (
      <div
        className={cn(
          'relative flex h-9 min-w-0 items-center overflow-hidden rounded-xl border border-black/15 bg-white shadow-sm transition focus-within:border-[#0A0A0A] focus-within:ring-2 focus-within:ring-black/10 dark:border-white/15 dark:bg-[#141416] dark:focus-within:border-white/40 dark:focus-within:ring-white/15',
          className
        )}
      >
        <Search className="pointer-events-none absolute left-3 h-4 w-4 shrink-0 text-[var(--ink-3)]" />
        <input
          ref={ref}
          type="text"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={ariaLabel || placeholder}
          className="h-full w-full min-w-0 bg-transparent pl-9 pr-9 text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="absolute right-2 inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--ink-3)] hover:bg-black/5 hover:text-[var(--ink)] dark:hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    );
  }
);
SearchInput.displayName = 'SearchInput';
