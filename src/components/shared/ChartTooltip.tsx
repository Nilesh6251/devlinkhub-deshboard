import React from 'react';

interface ChartTooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: ChartTooltipPayloadItem[];
  label?: string;
  valueFormatter?: (value: number | string, name?: string) => string;
}

export const ChartTooltip: React.FC<ChartTooltipProps> = ({
  active,
  payload,
  label,
  valueFormatter,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2.5 text-xs shadow-lg">
      {label && (
        <p className="mb-1.5 font-semibold text-[var(--text-primary)]">{label}</p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={`${entry.dataKey ?? entry.name ?? idx}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color || 'var(--accent-primary)' }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-semibold tabular-nums text-[var(--text-primary)]">
              {valueFormatter && entry.value !== undefined
                ? valueFormatter(entry.value, entry.name)
                : typeof entry.value === 'number'
                  ? new Intl.NumberFormat('en-IN').format(entry.value)
                  : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
