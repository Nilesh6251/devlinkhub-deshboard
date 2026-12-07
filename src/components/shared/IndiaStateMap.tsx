import React, { useState } from 'react';
import { m } from 'framer-motion';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import { ZoomIn, ZoomOut } from 'lucide-react';
import indiaStatesGeo from '@/data/india-states.json';
import { MOTION_DURATIONS, MOTION_EASINGS, useMotionPrefs } from '@/lib/motion';
import type { StateMetric } from '@/types';
import { formatNumber } from '@/lib/utils';

interface IndiaStateMapProps {
  states: StateMetric[];
  selectedCode: string;
  onSelectState: (code: string) => void;
  isDark: boolean;
}

export const IndiaStateMap: React.FC<IndiaStateMapProps> = React.memo(
  ({ states, selectedCode, onSelectState, isDark }) => {
    const { reduced } = useMotionPrefs();
    const [zoom, setZoom] = useState(1);
    const [hoveredName, setHoveredName] = useState<string | null>(null);

    const maxCount = Math.max(1, ...states.map((s) => s.count));

    const getFill = (code: string, isSelected: boolean) => {
      if (isSelected) return isDark ? '#818CF8' : '#4F46E5';
      const match = states.find((s) => s.code === code);
      if (!match) return isDark ? '#1E293B' : '#E2E8F0';
      const ratio = match.count / maxCount;
      if (ratio > 0.7) return isDark ? '#6366F1' : '#312E81';
      if (ratio > 0.4) return isDark ? '#4F46E5' : '#4338CA';
      return isDark ? '#334155' : '#A5B4FC';
    };

    return (
      <m.div
        initial={reduced ? false : { opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: MOTION_DURATIONS.base, ease: MOTION_EASINGS.enter }}
        className="relative h-[360px] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60"
      >
        <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.3).toFixed(1))))}
            aria-label="Zoom in India map"
            title="Zoom in"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm transition hover:bg-[var(--surface-2)]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.3).toFixed(1))))}
            aria-label="Zoom out India map"
            title="Zoom out"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm transition hover:bg-[var(--surface-2)]"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
        </div>

        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ center: [82.5, 22.5], scale: 760 }}
          className="h-full w-full"
        >
          <ZoomableGroup zoom={zoom} center={[82.5, 22.5]}>
            <Geographies geography={indiaStatesGeo as unknown as Record<string, unknown>}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const code = String(geo.properties?.code ?? geo.id ?? '');
                  const name = String(geo.properties?.name ?? code);
                  const match = states.find((s) => s.code === code);
                  const isSelected = code === selectedCode;
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onMouseEnter={() =>
                        setHoveredName(
                          match ? `${match.name}: ${formatNumber(match.count)} builders` : name
                        )
                      }
                      onMouseLeave={() => setHoveredName(null)}
                      onClick={() => onSelectState(code)}
                      style={{
                        default: {
                          fill: getFill(code, isSelected),
                          stroke: isDark ? '#0F1626' : '#FFFFFF',
                          strokeWidth: 0.9,
                          outline: 'none',
                          transition: reduced ? 'none' : 'fill 240ms ease-out',
                        },
                        hover: {
                          fill: isDark ? '#22D3EE' : '#0891B2',
                          stroke: '#FFFFFF',
                          strokeWidth: 1.1,
                          outline: 'none',
                          cursor: 'pointer',
                        },
                        pressed: {
                          fill: '#4F46E5',
                          outline: 'none',
                        },
                      }}
                    />
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>

        <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)]/95 px-3 py-1.5 text-[12px] font-medium text-[var(--text-primary)] shadow-sm backdrop-blur-sm">
          {hoveredName || 'Click or hover any state to inspect builder distribution'}
        </div>
      </m.div>
    );
  }
);
IndiaStateMap.displayName = 'IndiaStateMap';
