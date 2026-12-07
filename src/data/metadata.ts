import { DASHBOARD_CONFIG } from './config';
import type {
  ActionBucket,
  CertificateTemplate,
  CollegeMetric,
  Initiative,
  NotificationItem,
} from '@/types';

const { TOTAL_REGISTRATIONS, TEAMS_FORMED, TOTAL_SUBMISSIONS, PAGE_VISITS } =
  DASHBOARD_CONFIG.COUNTS;

/**
 * Tiny synchronous metadata (< 2 KB) with zero Faker dependency.
 * Heavy entity tables and datasets are fetched lazily per page from /public/data/*.json.
 */
export const DEFAULT_INITIATIVES: Initiative[] = [
  {
    id: DASHBOARD_CONFIG.DEFAULT_INITIATIVE_ID,
    name: DASHBOARD_CONFIG.DEFAULT_INITIATIVE_NAME,
    slug: 'devlinkhub-hackathon-2026',
    code: 'DLH',
    externalUrl: 'https://devlinkhub.dev/events/hackathon-2026',
    startDate: DASHBOARD_CONFIG.DEFAULT_DATE_RANGE.start,
    endDate: DASHBOARD_CONFIG.DEFAULT_DATE_RANGE.end,
    endsInDays: 4,
    progressPercent: 82,
    tags: ['Free', 'Hybrid'],
    registeredCount: TOTAL_REGISTRATIONS,
    teamsCount: TEAMS_FORMED,
    submissionsCount: TOTAL_SUBMISSIONS,
    pageVisits: PAGE_VISITS,
    ongoingRound: 'Prototype Submission',
    status: 'Live',
  },
  {
    id: 'dlh-cloud-sprint-2026',
    name: 'DevLinkHub Cloud Systems Sprint',
    slug: 'devlinkhub-cloud-sprint',
    code: 'DCS',
    externalUrl: 'https://devlinkhub.dev/events/cloud-sprint',
    startDate: '2026-11-01',
    endDate: '2026-12-12',
    endsInDays: 18,
    progressPercent: 45,
    tags: ['Free', 'Online'],
    registeredCount: 640,
    teamsCount: 210,
    submissionsCount: 68,
    pageVisits: 6250,
    ongoingRound: 'Team Formation',
    status: 'Live',
  },
  {
    id: 'dlh-campus-build-2026',
    name: 'DevLinkHub Campus Builders League',
    slug: 'devlinkhub-campus-league',
    code: 'DCL',
    externalUrl: 'https://devlinkhub.dev/events/campus-league',
    startDate: '2026-12-10',
    endDate: '2027-01-15',
    endsInDays: 42,
    progressPercent: 12,
    tags: ['Free', 'In-person'],
    registeredCount: 190,
    teamsCount: 48,
    submissionsCount: 0,
    pageVisits: 2140,
    ongoingRound: 'Draft Setup',
    status: 'Draft',
  },
  {
    id: 'dlh-open-api-2026',
    name: 'DevLinkHub Open API Summit 2026',
    slug: 'devlinkhub-open-api-2026',
    code: 'DOA',
    externalUrl: 'https://devlinkhub.dev/events/open-api-2026',
    startDate: '2026-08-10',
    endDate: '2026-09-22',
    endsInDays: 0,
    progressPercent: 100,
    tags: ['Paid', 'In-person'],
    registeredCount: 980,
    teamsCount: 312,
    submissionsCount: 265,
    pageVisits: 11200,
    ongoingRound: 'Completed',
    status: 'Ended',
  },
];

export const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'not-1',
    title: `${TOTAL_SUBMISSIONS} prototype submissions reached`,
    description: `${TEAMS_FORMED - TOTAL_SUBMISSIONS} teams still pending before the 20 Nov deadline.`,
    time: '4 mins ago',
    category: 'System',
    unread: true,
  },
  {
    id: 'not-2',
    title: '@aarav mentioned you in Evaluator Allotment',
    description: 'Evaluator requested 2 additional teams in Cloud Systems.',
    time: '28 mins ago',
    category: 'Mentions',
    unread: true,
  },
  {
    id: 'not-3',
    title: 'Daily registration export ready',
    description: 'Scheduled snapshot for DevLinkHub Hackathon 2026 completed.',
    time: '2 hours ago',
    category: 'System',
    unread: false,
  },
];

export const DEFAULT_BUCKETS: ActionBucket[] = [
  {
    id: 'bkt-hybrid',
    name: 'Hybrid Finals Pool',
    color: '#4F46E5',
    moduleAccess: 'All Modules',
    description: 'Verified squads eligible for both online evaluation and Bengaluru demo day.',
  },
  {
    id: 'bkt-shortlist',
    name: 'Round 2 Shortlist',
    color: '#0891B2',
    moduleAccess: 'Submission, Finale',
    description: 'Teams advancing to jury presentation & mentor office hours.',
  },
  {
    id: 'bkt-pending',
    name: 'Needs Submission Nudge',
    color: '#D97706',
    moduleAccess: 'Registration, Submission',
    description: 'Formed teams that have not uploaded a prototype repository yet.',
  },
];

export const DEFAULT_CERTIFICATE_TEMPLATES: CertificateTemplate[] = [
  { id: 'cert-winner', name: 'Grand Winner Distinction', accent: '#4F46E5', subtitle: 'First Place Distinction' },
  { id: 'cert-finalist', name: 'Finalist Ribbon', accent: '#0891B2', subtitle: 'Top 24 National Finalists' },
  { id: 'cert-participant', name: 'Builder Participation', accent: '#0F172A', subtitle: 'Verified Hackathon Builder' },
];

export const DEFAULT_COLLEGE_SUMMARY: CollegeMetric[] = [
  { name: 'IIT Madras', initials: 'IM', city: 'Chennai', count: 145 },
  { name: 'IIIT Hyderabad', initials: 'IH', city: 'Hyderabad', count: 134 },
  { name: 'NIT Surathkal', initials: 'NS', city: 'Mangaluru', count: 123 },
  { name: 'RV College of Engineering', initials: 'RV', city: 'Bengaluru', count: 112 },
  { name: 'COEP Technological University', initials: 'CP', city: 'Pune', count: 101 },
];
