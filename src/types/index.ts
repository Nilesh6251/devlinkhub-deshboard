export type ThemeMode = 'light' | 'dark' | 'system';

export interface Initiative {
  id: string;
  name: string;
  slug: string;
  code: string;
  externalUrl: string;
  startDate: string;
  endDate: string;
  endsInDays: number;
  progressPercent: number;
  tags: string[];
  registeredCount: number;
  teamsCount: number;
  submissionsCount: number;
  pageVisits: number;
  ongoingRound: string;
  status: 'Live' | 'Draft' | 'Ended';
  archived?: boolean;
}

export interface OrganizerProfile {
  name: string;
  email: string;
  role: string;
  level: string;
  city: string;
  bio?: string;
  college?: string;
  skills?: string[];
  githubUrl?: string;
  linkedinUrl?: string;
  avatarUrl?: string;
}

export interface RegistrationPoint {
  date: string;
  label: string;
  registrations: number;
  previousPeriod: number;
  cumulative: number;
}

export interface FunnelStep {
  id: string;
  label: string;
  count: number;
  dropOffPercent: number;
}

export interface SmartInsight {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'positive';
  actionLabel: string;
  actionRoute: string;
}

export interface GenderMetric {
  label: string;
  value: number;
  percentage: number;
  color: string;
}

export interface StateMetric {
  code: string;
  name: string;
  count: number;
  percentage: number;
  topCity: string;
}

export interface CityMetric {
  city: string;
  state: string;
  count: number;
}

export interface CollegeMetric {
  name: string;
  initials: string;
  city: string;
  count: number;
}

export interface BreakdownItem {
  label: string;
  count: number;
  percentage: number;
  color?: string;
}

export interface TimelineField {
  id: string;
  label: string;
  type: 'text' | 'email' | 'phone' | 'date' | 'select' | 'url' | 'file';
  enabled: boolean;
  required: boolean;
  locked?: boolean;
  custom?: boolean;
}

export interface TimelineModule {
  id: string;
  title: string;
  lockedTitle?: boolean;
  startDate: string;
  endDate: string;
  timezone: string;
  maskDateAsTBA: boolean;
  status: 'Not started' | 'Live' | 'Completed';
  descriptionHtml: string;
  eligibility: {
    minAge: number;
    maxAge: number;
    collegeTypes: string[];
    locations: string[];
    minTeamSize: number;
    maxTeamSize: number;
  };
  communication: {
    confirmationSubject: string;
    reminderSubject: string;
    deadlineHoursBefore: number;
  };
  fields: TimelineField[];
}

export interface ParticipantRecord {
  id: string;
  timestamp: string;
  status: 'Verified' | 'Pending' | 'Rejected';
  fullName: string;
  email: string;
  phone: string;
  college: string;
  city: string;
  state: string;
  registeredOn: string;
  occupation: string;
  yearOrBranch: string;
  gender: 'Male' | 'Female' | 'Non-binary' | 'Prefer not to say';
  teamId?: string;
  teamName?: string;
  skills: string[];
  notes: string[];
  activityLog: { id: string; text: string; time: string }[];
}

export interface ActionBucket {
  id: string;
  name: string;
  color: string;
  moduleAccess: string;
  description: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Leader' | 'Member';
  skills: string[];
}

export interface TeamRecord {
  id: string;
  name: string;
  leaderName: string;
  leaderEmail: string;
  leaderCollege: string;
  bucketId: string;
  members: TeamMember[];
  teamSize: number;
  skills: string[];
  submissionStatus: 'Completed' | 'In Review' | 'Not Submitted';
  lastActivity: string;
  submittedAt: string;
  projectTitle: string;
  problemStatement: string;
  summary: string;
  repoUrl: string;
  demoUrl: string;
}

export interface AIEvaluationRecord {
  id: string;
  rank: number;
  teamId: string;
  teamName: string;
  projectTitle: string;
  aiScore: number;
  evaluatorScore: number;
  variance: number;
  overrideReason?: string;
  originalityPercent: number;
  plagiarismStatus: 'Original' | 'Review Suggested';
  criteria: {
    innovation: number;
    feasibility: number;
    impact: number;
    techQuality: number;
    presentation: number;
  };
  aiFeedback: string;
  githubActivity: {
    commits: number;
    contributors: number;
    languages: { name: string; pct: number }[];
    lastCommit: string;
  };
}

export interface EvaluatorRecord {
  id: string;
  name: string;
  email: string;
  collegeOrOrg: string;
  expertise: string[];
  evaluatedCount: number;
  assignedCount: number;
  assignedTeamIds: string[];
  inviteStatus: 'Accepted' | 'Pending';
  avgScoreGiven: number;
}

export interface MentorRecord {
  id: string;
  name: string;
  email: string;
  organization: string;
  expertise: string[];
  rating: number;
  sessionsCompleted: number;
}

export interface MentorSlot {
  id: string;
  day: string;
  timeRange: string;
  mentorName: string;
  bookedByTeam?: string;
  status: 'Free' | 'Booked' | 'Blocked';
}

export interface MentorRequest {
  id: string;
  teamName: string;
  topic: string;
  preferredTime: string;
  status: 'Pending' | 'Approved';
}

export interface EmailCampaignLog {
  id: string;
  title: string;
  channel: 'Email' | 'WhatsApp' | 'In-app';
  audience: string;
  delivered: number;
  opens: number;
  clicks: number;
  timestamp: string;
  status: 'Sent' | 'Scheduled';
}

export interface LiveActivityEvent {
  id: string;
  type: 'registration' | 'team' | 'submission' | 'email';
  actor: string;
  detail: string;
  timestamp: string;
  secondsAgo: number;
}

export interface CertificateTemplate {
  id: string;
  name: string;
  accent: string;
  subtitle: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  category: 'Mentions' | 'System';
  unread: boolean;
}

export interface CoOrganizerMember {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Editor' | 'Viewer';
  lastActive: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  description: string;
  connected: boolean;
  category: string;
}
