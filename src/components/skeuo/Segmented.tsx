import { cn } from '@/lib/utils';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: SegmentedProps<T>) {
  return (
    <div
      role="tablist"
      className={cn('inset inline-flex flex-wrap items-center gap-1 p-1', className)}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'min-h-[34px] rounded-[10px] px-3 text-[13px] font-semibold transition',
              active
                ? 'raised text-[var(--ink)]'
                : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
