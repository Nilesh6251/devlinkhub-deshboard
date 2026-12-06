import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { mockApi } from '@/data/mockApi';

const STALE_MS = 5 * 60_000;
const GC_MS = 30 * 60_000;

export function useDashboardQuery() {
  return useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: mockApi.getDashboardSummary,
    staleTime: STALE_MS,
    gcTime: GC_MS,
  });
}

export function useAnalyticsQuery(initiativeId: string) {
  return useQuery({
    queryKey: ['analytics', initiativeId],
    queryFn: () => mockApi.getAnalytics(initiativeId),
    staleTime: STALE_MS,
    gcTime: GC_MS,
    placeholderData: keepPreviousData,
  });
}

export function useParticipantsQuery(initiativeId: string, enabled = true) {
  return useQuery({
    queryKey: ['participants', initiativeId],
    queryFn: mockApi.getParticipants,
    enabled,
    staleTime: STALE_MS,
    gcTime: GC_MS,
    placeholderData: keepPreviousData,
  });
}

export function useTeamsQuery(initiativeId: string, enabled = true) {
  return useQuery({
    queryKey: ['teams', initiativeId],
    queryFn: mockApi.getTeams,
    enabled,
    staleTime: STALE_MS,
    gcTime: GC_MS,
    placeholderData: keepPreviousData,
  });
}

export function useTimelineQuery() {
  return useQuery({
    queryKey: ['timeline-modules'],
    queryFn: mockApi.getTimelineModules,
    staleTime: STALE_MS,
    gcTime: GC_MS,
  });
}

export function useEvaluatorsQuery(initiativeId: string) {
  return useQuery({
    queryKey: ['evaluators', initiativeId],
    queryFn: mockApi.getEvaluators,
    staleTime: STALE_MS,
    gcTime: GC_MS,
    placeholderData: keepPreviousData,
  });
}

export function useMentorsQuery(initiativeId: string) {
  return useQuery({
    queryKey: ['mentors', initiativeId],
    queryFn: mockApi.getMentorsBundle,
    staleTime: STALE_MS,
    gcTime: GC_MS,
    placeholderData: keepPreviousData,
  });
}

export function useCommunicationsQuery(initiativeId: string) {
  return useQuery({
    queryKey: ['communications', initiativeId],
    queryFn: mockApi.getCommunicationsBundle,
    staleTime: STALE_MS,
    gcTime: GC_MS,
    placeholderData: keepPreviousData,
  });
}

export function useLiveActivityQuery(initiativeId: string) {
  return useQuery({
    queryKey: ['live-activity', initiativeId],
    queryFn: mockApi.getLiveActivity,
    staleTime: 30_000,
    gcTime: GC_MS,
  });
}

export function useCertificatesQuery() {
  return useQuery({
    queryKey: ['certificates-bundle'],
    queryFn: mockApi.getCertificates,
    staleTime: STALE_MS,
    gcTime: GC_MS,
  });
}

export function useWorkspaceSettingsQuery() {
  return useQuery({
    queryKey: ['workspace-settings'],
    queryFn: mockApi.getWorkspaceSettings,
    staleTime: STALE_MS,
    gcTime: GC_MS,
  });
}

export function useCountUp(target: number, duration = 600, precision = 0): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setValue(target);
      return;
    }

    let start: number | null = null;
    let rafId = 0;

    const tick = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Number((target * eased).toFixed(precision)));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration, precision]);

  return value;
}

export function useDebouncedValue<T>(value: T, delayMs = 200): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(id);
  }, [value, delayMs]);

  return debounced;
}
