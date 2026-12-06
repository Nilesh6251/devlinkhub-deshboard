import { DASHBOARD_CONFIG } from './config';
import { DEFAULT_BUCKETS, DEFAULT_INITIATIVES, DEFAULT_NOTIFICATIONS } from './metadata';
import type {
  ActionBucket,
  BreakdownItem,
  CertificateTemplate,
  CityMetric,
  CoOrganizerMember,
  CollegeMetric,
  EmailCampaignLog,
  EvaluatorRecord,
  FunnelStep,
  GenderMetric,
  IntegrationItem,
  LiveActivityEvent,
  MentorRecord,
  MentorRequest,
  MentorSlot,
  ParticipantRecord,
  RegistrationPoint,
  SmartInsight,
  StateMetric,
  TeamRecord,
  TimelineModule,
} from '@/types';

const jsonCache = new Map<string, Promise<unknown>>();

function fetchJson<T>(path: string): Promise<T> {
  const cached = jsonCache.get(path);
  if (cached) return cached as Promise<T>;
  const req = fetch(path).then((res) => {
    if (!res.ok) throw new Error(`Failed to load ${path}`);
    return res.json() as Promise<T>;
  });
  jsonCache.set(path, req);
  return req;
}

interface TeamsBundle {
  teams: TeamRecord[];
  buckets: ActionBucket[];
}

interface AnalyticsBundle {
  series: RegistrationPoint[];
  funnel: FunnelStep[];
  insights: SmartInsight[];
  gender: GenderMetric[];
  heatmap: { day: string; slots: { hour: string; count: number }[] }[];
  states: StateMetric[];
  cities: CityMetric[];
  colleges: CollegeMetric[];
  occupations: BreakdownItem[];
  branches: BreakdownItem[];
  teamSizes: BreakdownItem[];
  problemStats: BreakdownItem[];
}

interface EvaluationsBundle {
  evaluators: EvaluatorRecord[];
}

interface MentorsBundle {
  mentors: MentorRecord[];
  slots: MentorSlot[];
  requests: MentorRequest[];
}

interface CommunicationsBundle {
  sendingLimitTotal: number;
  sendingLimitUsed: number;
  campaigns: EmailCampaignLog[];
}

interface CertificatesBundle {
  templates: CertificateTemplate[];
  finalistTeams: TeamRecord[];
}

interface WorkspaceBundle {
  coOrganizers: CoOrganizerMember[];
  integrations: IntegrationItem[];
}

export const mockApi = {
  getDashboardSummary: async () => ({
    initiatives: DEFAULT_INITIATIVES,
    notifications: DEFAULT_NOTIFICATIONS,
    pendingTeamsCount:
      DASHBOARD_CONFIG.COUNTS.TEAMS_FORMED - DASHBOARD_CONFIG.COUNTS.TOTAL_SUBMISSIONS,
  }),

  getAnalytics: async (initiativeId: string) => {
    const raw = await fetchJson<AnalyticsBundle>('/data/analytics.json');
    const initiative =
      DEFAULT_INITIATIVES.find((i) => i.id === initiativeId) || DEFAULT_INITIATIVES[0];
    const ratio =
      initiative.registeredCount > 0
        ? initiative.registeredCount / DASHBOARD_CONFIG.COUNTS.TOTAL_REGISTRATIONS
        : 0.15;

    const registrations = initiative.registeredCount || 48;
    const teams = initiative.teamsCount || 12;
    const submissions = initiative.submissionsCount || 8;
    const visits = initiative.pageVisits || 620;

    return {
      initiativeId,
      kpis: {
        registrations,
        teams,
        submissions,
        visits,
        conversionRate: visits > 0 ? Number(((registrations / visits) * 100).toFixed(1)) : 0,
        submissionRate: teams > 0 ? Number(((submissions / teams) * 100).toFixed(1)) : 0,
      },
      series: raw.series.map((pt) => ({
        ...pt,
        registrations: Math.max(2, Math.round(pt.registrations * ratio)),
        previousPeriod: Math.max(1, Math.round(pt.previousPeriod * ratio)),
        cumulative: Math.max(5, Math.round(pt.cumulative * ratio)),
      })),
      funnel: raw.funnel.map((step, idx) => {
        const counts = [
          visits,
          registrations,
          teams,
          submissions,
          Math.max(1, Math.round(submissions * 0.7)),
          Math.max(1, Math.round(submissions * 0.08)),
        ];
        const count = counts[idx] ?? Math.round(step.count * ratio);
        return { ...step, count };
      }),
      insights: raw.insights,
      gender: raw.gender.map((g) => ({
        ...g,
        value: Math.max(1, Math.round(g.value * ratio)),
      })),
      heatmap: raw.heatmap,
      states: raw.states.map((s) => ({
        ...s,
        count: Math.max(1, Math.round(s.count * ratio)),
      })),
      cities: raw.cities.map((c) => ({
        ...c,
        count: Math.max(1, Math.round(c.count * ratio)),
      })),
      colleges: raw.colleges.map((col) => ({
        ...col,
        count: Math.max(1, Math.round(col.count * ratio)),
      })),
      occupations: raw.occupations,
      branches: raw.branches,
      teamSizes: raw.teamSizes,
      problemStats: raw.problemStats,
    };
  },

  getParticipants: () => fetchJson<ParticipantRecord[]>('/data/participants.json'),
  getTeams: () => fetchJson<TeamsBundle>('/data/teams.json').then((d) => d.teams),
  getBuckets: () =>
    fetchJson<TeamsBundle>('/data/teams.json')
      .then((d) => d.buckets)
      .catch(() => DEFAULT_BUCKETS),
  getTimelineModules: () => fetchJson<TimelineModule[]>('/data/timeline.json'),
  getEvaluators: () =>
    fetchJson<EvaluationsBundle>('/data/evaluations.json').then((d) => d.evaluators),
  getMentorsBundle: () => fetchJson<MentorsBundle>('/data/mentors.json'),
  getCommunicationsBundle: () => fetchJson<CommunicationsBundle>('/data/communications.json'),
  getLiveActivity: () => fetchJson<LiveActivityEvent[]>('/data/activity.json'),
  getCertificates: () => fetchJson<CertificatesBundle>('/data/certificates.json'),
  getWorkspaceSettings: () => fetchJson<WorkspaceBundle>('/data/workspace.json'),
};
