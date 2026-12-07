import { fakerEN_IN as faker } from '@faker-js/faker';
import fs from 'node:fs';
import path from 'node:path';
import { DASHBOARD_CONFIG } from '../src/data/config';
import type {
  AIEvaluationRecord,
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
  LiveActivityEvent,
  MentorRecord,
  MentorRequest,
  MentorSlot,
  ParticipantRecord,
  RegistrationPoint,
  SmartInsight,
  StateMetric,
  TeamMember,
  TeamRecord,
  TimelineModule,
} from '../src/types';

faker.seed(DASHBOARD_CONFIG.FAKER_SEED);

const OUT_DIR = path.resolve(process.cwd(), 'public', 'data');
fs.mkdirSync(OUT_DIR, { recursive: true });

const INDIAN_STATES = [
  { code: 'KA', name: 'Karnataka', topCity: 'Bengaluru', weight: 0.22 },
  { code: 'MH', name: 'Maharashtra', topCity: 'Pune', weight: 0.18 },
  { code: 'DL', name: 'NCT of Delhi', topCity: 'New Delhi', weight: 0.13 },
  { code: 'TN', name: 'Tamil Nadu', topCity: 'Chennai', weight: 0.11 },
  { code: 'TS', name: 'Telangana', topCity: 'Hyderabad', weight: 0.1 },
  { code: 'UP', name: 'Uttar Pradesh', topCity: 'Noida', weight: 0.08 },
  { code: 'GJ', name: 'Gujarat', topCity: 'Ahmedabad', weight: 0.06 },
  { code: 'WB', name: 'West Bengal', topCity: 'Kolkata', weight: 0.05 },
  { code: 'RJ', name: 'Rajasthan', topCity: 'Jaipur', weight: 0.04 },
  { code: 'KL', name: 'Kerala', topCity: 'Kochi', weight: 0.03 },
];

const COLLEGES = [
  { name: 'IIT Madras', initials: 'IM', city: 'Chennai' },
  { name: 'IIIT Hyderabad', initials: 'IH', city: 'Hyderabad' },
  { name: 'NIT Surathkal', initials: 'NS', city: 'Mangaluru' },
  { name: 'RV College of Engineering', initials: 'RV', city: 'Bengaluru' },
  { name: 'COEP Technological University', initials: 'CP', city: 'Pune' },
  { name: 'Delhi Technological University', initials: 'DT', city: 'New Delhi' },
  { name: 'VIT Vellore', initials: 'VV', city: 'Vellore' },
  { name: 'BITS Pilani', initials: 'BP', city: 'Pilani' },
  { name: 'Jadavpur University', initials: 'JU', city: 'Kolkata' },
  { name: 'DAIICT Gandhinagar', initials: 'DG', city: 'Gandhinagar' },
];

const SKILLS = [
  'React', 'TypeScript', 'Node.js', 'Python', 'FastAPI', 'PostgreSQL',
  'Docker', 'Tailwind CSS', 'Figma', 'Go', 'Next.js', 'Kubernetes',
];

const PROBLEM_STATEMENTS = [
  'Unified Civic Grievance & Urban Infrastructure Routing',
  'Low-Bandwidth Rural Telemedicine & Diagnostic Triage',
  'Open-Source Supply Chain Provenance for MSMEs',
  'Real-Time FinOps & Cloud Carbon Telemetry',
];

const TEAM_ADJECTIVES = [
  'Build', 'Pulse', 'Vector', 'Karya', 'Nexus', 'Apex', 'Orbit', 'Stack', 'Prism', 'Astra',
];
const TEAM_NOUNS = [
  'Forge', 'Labs', 'Guild', 'Mesh', 'Craft', 'Matrix', 'Bridge', 'Flow', 'Works', 'Core',
];

const {
  TOTAL_REGISTRATIONS,
  TEAMS_FORMED,
  TOTAL_SUBMISSIONS,
  PAGE_VISITS,
  SHORTLISTED_TEAMS,
  FINALIST_TEAMS,
} = DASHBOARD_CONFIG.COUNTS;

const buckets: ActionBucket[] = [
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

const teams: TeamRecord[] = Array.from({ length: TEAMS_FORMED }, (_, idx) => {
  const leaderName = faker.person.fullName();
  const college = COLLEGES[idx % COLLEGES.length];
  const size = (idx % 3) + 2;
  const teamSkills = faker.helpers.arrayElements(SKILLS, 3);
  const name = `${TEAM_ADJECTIVES[idx % TEAM_ADJECTIVES.length]}${TEAM_NOUNS[(idx * 3) % TEAM_NOUNS.length]} ${idx < 10 ? '' : `#${idx + 1}`}`.trim();

  const members: TeamMember[] = Array.from({ length: size }, (__, mIdx) => {
    const mName = mIdx === 0 ? leaderName : faker.person.fullName();
    return {
      id: `mem-${idx}-${mIdx}`,
      name: mName,
      email: faker.internet
        .email({
          firstName: mName.split(' ')[0],
          lastName: mName.split(' ')[1],
          provider: 'devlinkhub.dev',
        })
        .toLowerCase(),
      role: mIdx === 0 ? 'Leader' : 'Member',
      skills: faker.helpers.arrayElements(SKILLS, 2),
    };
  });

  const submissionStatus: TeamRecord['submissionStatus'] =
    idx < TOTAL_SUBMISSIONS
      ? 'Completed'
      : idx < TOTAL_SUBMISSIONS + 46
        ? 'In Review'
        : 'Not Submitted';

  const bucketId =
    idx < SHORTLISTED_TEAMS
      ? 'bkt-shortlist'
      : submissionStatus === 'Not Submitted'
        ? 'bkt-pending'
        : 'bkt-hybrid';

  return {
    id: `DLH-T-${String(idx + 1).padStart(3, '0')}`,
    name,
    leaderName,
    leaderEmail: members[0].email,
    leaderCollege: college.name,
    bucketId,
    members,
    teamSize: size,
    skills: teamSkills,
    submissionStatus,
    lastActivity: `${(idx % 23) + 1}h ago`,
    submittedAt:
      submissionStatus === 'Completed'
        ? `${String(10 + (idx % 10)).padStart(2, '0')} Nov 2026`
        : 'Pending',
    projectTitle: `${name} — ${PROBLEM_STATEMENTS[idx % PROBLEM_STATEMENTS.length].split(' ').slice(0, 4).join(' ')}`,
    problemStatement: PROBLEM_STATEMENTS[idx % PROBLEM_STATEMENTS.length],
    summary:
      'Production-focused architecture combining resilient API gateways, offline-first web client, and automated telemetry dashboards.',
    repoUrl: `https://github.com/devlinkhub/${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    demoUrl: `https://${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.devlinkhub.dev`,
  };
});

const participants: ParticipantRecord[] = Array.from(
  { length: TOTAL_REGISTRATIONS },
  (_, idx) => {
    const fullName = faker.person.fullName();
    const stateObj = INDIAN_STATES[idx % INDIAN_STATES.length];
    const collegeObj = COLLEGES[idx % COLLEGES.length];
    const linkedTeam = idx < TEAMS_FORMED * 3 ? teams[idx % TEAMS_FORMED] : undefined;
    const status: ParticipantRecord['status'] =
      idx % 24 === 0 ? 'Rejected' : idx % 9 === 0 ? 'Pending' : 'Verified';
    const gender: ParticipantRecord['gender'] =
      idx % 25 === 0
        ? 'Non-binary'
        : idx % 18 === 0
          ? 'Prefer not to say'
          : idx % 3 === 0
            ? 'Female'
            : 'Male';
    const occupations = ['College Student', 'Working Professional', 'Startup Founder', 'Freelancer'];
    const branches = ['B.Tech CSE', 'B.Tech ECE', 'MCA / M.Tech', 'Product & Design', 'Working Dev'];

    const day = 15 + (idx % 30);
    const month = day > 31 ? '11' : '10';
    const normDay = day > 31 ? day - 31 : day;
    const dateStr = `${String(normDay).padStart(2, '0')}/${month}/2026`;

    return {
      id: `DLH-P-${String(idx + 1).padStart(4, '0')}`,
      timestamp: `${dateStr} ${String(9 + (idx % 12)).padStart(2, '0')}:${String((idx * 7) % 60).padStart(2, '0')}`,
      status,
      fullName,
      email: faker.internet
        .email({
          firstName: fullName.split(' ')[0],
          lastName: fullName.split(' ')[1],
          provider: 'gmail.com',
        })
        .toLowerCase(),
      phone: `+91 ${faker.string.numeric(10)}`,
      college: collegeObj.name,
      city: stateObj.topCity,
      state: stateObj.name,
      registeredOn: dateStr,
      occupation: occupations[idx % occupations.length],
      yearOrBranch: branches[idx % branches.length],
      gender,
      teamId: linkedTeam?.id,
      teamName: linkedTeam?.name,
      skills: faker.helpers.arrayElements(SKILLS, 3),
      notes: idx % 5 === 0 ? ['Verified student ID card during onboarding'] : [],
      activityLog: [
        { id: `act-1-${idx}`, text: 'Registered for DevLinkHub Hackathon 2026', time: dateStr },
        ...(linkedTeam
          ? [{ id: `act-2-${idx}`, text: `Joined squad ${linkedTeam.name}`, time: '2 days later' }]
          : []),
      ],
    };
  }
);

const aiEvaluations: AIEvaluationRecord[] = teams.slice(0, 28).map((team, idx) => {
  const innovation = Math.max(72, 97 - idx + (idx % 3));
  const feasibility = Math.max(71, 95 - Math.floor(idx * 0.7));
  const impact = Math.max(74, 96 - Math.floor(idx * 0.65));
  const techQuality = Math.max(70, 94 - Math.floor(idx * 0.8));
  const presentation = Math.max(73, 95 - Math.floor(idx * 0.75));
  const aiScore = Number(
    ((innovation + feasibility + impact + techQuality + presentation) / 5).toFixed(1)
  );
  const evaluatorScore = Number(
    Math.min(99, Math.max(66, aiScore + ((idx % 5) - 2) * 1.4)).toFixed(1)
  );
  const variance = Number(Math.abs(aiScore - evaluatorScore).toFixed(1));
  const originalityPercent = idx === 7 || idx === 16 ? 78 : 94 + (idx % 5);

  return {
    id: `aiev-${idx + 1}`,
    rank: idx + 1,
    teamId: team.id,
    teamName: team.name,
    projectTitle: team.projectTitle,
    aiScore,
    evaluatorScore,
    variance,
    originalityPercent,
    plagiarismStatus: originalityPercent < 85 ? 'Review Suggested' : 'Original',
    criteria: { innovation, feasibility, impact, techQuality, presentation },
    aiFeedback:
      'Clean modular architecture with comprehensive test coverage, responsive UI, and clear domain problem fit. Latency benchmarks meet production targets.',
    githubActivity: {
      commits: 42 + ((idx * 7) % 68),
      contributors: team.teamSize,
      languages: [
        { name: 'TypeScript', pct: 62 },
        { name: 'Python', pct: 28 },
        { name: 'CSS', pct: 10 },
      ],
      lastCommit: `${(idx % 6) + 1}h ago`,
    },
  };
});

const series: RegistrationPoint[] = Array.from({ length: 30 }, (_, i) => {
  const base = Math.round(TOTAL_REGISTRATIONS / 30);
  const wave = Math.round(Math.sin(i * 0.45) * 14 + (i === 18 ? 38 : 0) + (i % 4) * 4);
  const count = Math.max(12, base + wave);
  const prev = Math.max(10, count - 6 + (i % 7));
  const day = i + 1;
  const label =
    day <= 17
      ? `${String(day + 14).padStart(2, '0')} Oct`
      : `${String(day - 17).padStart(2, '0')} Nov`;
  const iso =
    day <= 17
      ? `2026-10-${String(day + 14).padStart(2, '0')}`
      : `2026-11-${String(day - 17).padStart(2, '0')}`;
  return {
    date: iso,
    label,
    registrations: count,
    previousPeriod: prev,
    cumulative: (i + 1) * base,
  };
});

const funnel: FunnelStep[] = [
  { id: 'visits', label: 'Page Visits', count: PAGE_VISITS, dropOffPercent: 0 },
  {
    id: 'registered',
    label: 'Registered',
    count: TOTAL_REGISTRATIONS,
    dropOffPercent: Number((((PAGE_VISITS - TOTAL_REGISTRATIONS) / PAGE_VISITS) * 100).toFixed(1)),
  },
  {
    id: 'teams',
    label: 'Team Formed',
    count: TEAMS_FORMED,
    dropOffPercent: Number((((TOTAL_REGISTRATIONS - TEAMS_FORMED * 2.7) / TOTAL_REGISTRATIONS) * 100).toFixed(1)),
  },
  {
    id: 'submitted',
    label: 'Submitted',
    count: TOTAL_SUBMISSIONS,
    dropOffPercent: Number((((TEAMS_FORMED - TOTAL_SUBMISSIONS) / TEAMS_FORMED) * 100).toFixed(1)),
  },
  {
    id: 'evaluated',
    label: 'Evaluated',
    count: SHORTLISTED_TEAMS + 120,
    dropOffPercent: Number((((TOTAL_SUBMISSIONS - (SHORTLISTED_TEAMS + 120)) / TOTAL_SUBMISSIONS) * 100).toFixed(1)),
  },
  {
    id: 'finalists',
    label: 'Finalists',
    count: FINALIST_TEAMS,
    dropOffPercent: Number((((SHORTLISTED_TEAMS + 120 - FINALIST_TEAMS) / (SHORTLISTED_TEAMS + 120)) * 100).toFixed(1)),
  },
];

const gender: GenderMetric[] = [
  { label: 'Male', value: Math.round(TOTAL_REGISTRATIONS * 0.62), percentage: 62.0, color: '#4F46E5' },
  { label: 'Female', value: Math.round(TOTAL_REGISTRATIONS * 0.31), percentage: 31.0, color: '#0891B2' },
  { label: 'Non-binary', value: Math.round(TOTAL_REGISTRATIONS * 0.04), percentage: 4.0, color: '#64748B' },
  { label: 'Prefer not to say', value: Math.round(TOTAL_REGISTRATIONS * 0.03), percentage: 3.0, color: '#CBD5E1' },
];

const states: StateMetric[] = INDIAN_STATES.map((s) => ({
  code: s.code,
  name: s.name,
  count: Math.round(TOTAL_REGISTRATIONS * s.weight),
  percentage: Number((s.weight * 100).toFixed(1)),
  topCity: s.topCity,
}));

const cities: CityMetric[] = INDIAN_STATES.map((s) => ({
  city: s.topCity,
  state: s.name,
  count: Math.round(TOTAL_REGISTRATIONS * s.weight * 0.78),
}));

const colleges: CollegeMetric[] = COLLEGES.map((c, idx) => ({
  ...c,
  count: Math.max(24, 145 - idx * 11),
}));

const occupations: BreakdownItem[] = [
  { label: 'College Student', count: Math.round(TOTAL_REGISTRATIONS * 0.56), percentage: 56, color: '#4F46E5' },
  { label: 'Working Professional', count: Math.round(TOTAL_REGISTRATIONS * 0.24), percentage: 24, color: '#0891B2' },
  { label: 'Startup Founder', count: Math.round(TOTAL_REGISTRATIONS * 0.11), percentage: 11, color: '#64748B' },
  { label: 'Freelancer', count: Math.round(TOTAL_REGISTRATIONS * 0.09), percentage: 9, color: '#94A3B8' },
];

const branches: BreakdownItem[] = [
  { label: 'B.Tech CSE / IT', count: 520, percentage: 42 },
  { label: 'B.Tech ECE / EEE', count: 248, percentage: 20 },
  { label: 'Working Engineers', count: 298, percentage: 24 },
  { label: 'Product & Design', count: 174, percentage: 14 },
];

const teamSizes: BreakdownItem[] = [
  { label: '2 Members', count: Math.round(TEAMS_FORMED * 0.32), percentage: 32 },
  { label: '3 Members', count: Math.round(TEAMS_FORMED * 0.44), percentage: 44 },
  { label: '4 Members', count: Math.round(TEAMS_FORMED * 0.24), percentage: 24 },
];

const problemStats: BreakdownItem[] = PROBLEM_STATEMENTS.map((ps, idx) => ({
  label: ps,
  count: [132, 98, 86, 70][idx],
  percentage: [34, 25, 22, 19][idx],
}));

const soloCount = participants.filter((p) => !p.teamId).length;
const submissionRate = Math.round((TOTAL_SUBMISSIONS / TEAMS_FORMED) * 100);
const insights: SmartInsight[] = [
  {
    id: 'ins-1',
    title: 'Registrations peaked on 02 Nov after the email blast',
    description:
      'Your 6:00 PM IST newsletter drove +38% daily signups. Reuse that send window for the final submission reminder.',
    impact: 'positive',
    actionLabel: 'Schedule Campaign',
    actionRoute: '/app/communications',
  },
  {
    id: 'ins-2',
    title: `${TEAMS_FORMED - TOTAL_SUBMISSIONS} formed teams have not submitted yet`,
    description: `Submission completion is at ${submissionRate}%. Sending a nudge to pending team leaders can boost final prototypes.`,
    impact: 'high',
    actionLabel: 'Nudge Pending Teams',
    actionRoute: '/app/action-center',
  },
  {
    id: 'ins-3',
    title: `${soloCount} solo builders are ready for Team Matching`,
    description:
      'Pair ungrouped frontend, backend, and UI builders into active squads before the registration window closes.',
    impact: 'medium',
    actionLabel: 'Open Team Matching',
    actionRoute: '/app/teams',
  },
];

const heatmap = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, dIdx) => ({
  day,
  slots: ['00h', '03h', '06h', '09h', '12h', '15h', '18h', '21h'].map((hour, hIdx) => ({
    hour,
    count: Math.max(
      2,
      Math.round((hIdx >= 3 && hIdx <= 7 ? 24 : 6) + (dIdx >= 4 ? 14 : 4) + ((dIdx * 5 + hIdx * 7) % 18))
    ),
  })),
}));

const evaluators: EvaluatorRecord[] = Array.from({ length: 6 }, (_, idx) => {
  const name = faker.person.fullName();
  const org = [
    'DevLinkHub Engineering Council',
    'DevLinkHub Product Guild',
    'DevLinkHub Campus Network',
    'DevLinkHub Systems Lab',
    'DevLinkHub Builder Community',
    'DevLinkHub Research Circle',
  ][idx];
  const assignedIds = teams.slice(idx * 12, idx * 12 + 12).map((t) => t.id);
  return {
    id: `ev-${idx + 1}`,
    name,
    email: faker.internet
      .email({
        firstName: name.split(' ')[0],
        lastName: name.split(' ')[1],
        provider: 'devlinkhub.dev',
      })
      .toLowerCase(),
    collegeOrOrg: org,
    expertise: faker.helpers.arrayElements(SKILLS, 2),
    evaluatedCount: idx === 5 ? 4 : 8 + (idx % 4),
    assignedCount: assignedIds.length,
    assignedTeamIds: assignedIds,
    inviteStatus: idx === 5 ? 'Pending' : 'Accepted',
    avgScoreGiven: Number((76 + idx * 2.3).toFixed(1)),
  };
});

const mentors: MentorRecord[] = Array.from({ length: 5 }, (_, idx) => {
  const name = faker.person.fullName();
  return {
    id: `mnt-${idx + 1}`,
    name,
    email: faker.internet
      .email({
        firstName: name.split(' ')[0],
        lastName: name.split(' ')[1],
        provider: 'devlinkhub.dev',
      })
      .toLowerCase(),
    organization: `DevLinkHub ${INDIAN_STATES[idx % INDIAN_STATES.length].topCity} Chapter`,
    expertise: faker.helpers.arrayElements(SKILLS, 3),
    rating: Number((4.6 + (idx % 4) * 0.1).toFixed(1)),
    sessionsCompleted: 6 + idx * 3,
  };
});

const slots: MentorSlot[] = [
  { id: 'ms-1', day: 'Mon, 16 Nov', timeRange: '11:00 AM - 11:30 AM IST', mentorName: mentors[0].name, status: 'Free' },
  { id: 'ms-2', day: 'Mon, 16 Nov', timeRange: '04:00 PM - 04:30 PM IST', mentorName: mentors[1].name, bookedByTeam: teams[0].name, status: 'Booked' },
  { id: 'ms-3', day: 'Tue, 17 Nov', timeRange: '02:00 PM - 02:30 PM IST', mentorName: mentors[2].name, status: 'Free' },
  { id: 'ms-4', day: 'Wed, 18 Nov', timeRange: '05:00 PM - 05:30 PM IST', mentorName: mentors[3].name, bookedByTeam: teams[1].name, status: 'Booked' },
  { id: 'ms-5', day: 'Thu, 19 Nov', timeRange: '06:30 PM - 07:00 PM IST', mentorName: mentors[4].name, status: 'Free' },
  { id: 'ms-6', day: 'Fri, 20 Nov', timeRange: '10:30 AM - 11:00 AM IST', mentorName: mentors[0].name, status: 'Blocked' },
];

const requests: MentorRequest[] = [
  { id: 'mr-1', teamName: teams[2].name, topic: 'PostgreSQL indexing & query tuning', preferredTime: 'Tue, 17 Nov · 2:00 PM', status: 'Pending' },
  { id: 'mr-2', teamName: teams[4].name, topic: 'Pitch deck storytelling review', preferredTime: 'Thu, 19 Nov · 6:30 PM', status: 'Approved' },
];

const campaigns: EmailCampaignLog[] = [
  {
    id: 'cmp-1',
    title: 'DevLinkHub Hackathon 2026 — Registration Confirmed',
    channel: 'Email',
    audience: 'All Verified Participants',
    delivered: 1218,
    opens: 942,
    clicks: 512,
    timestamp: '18 Oct 2026, 06:00 PM IST',
    status: 'Sent',
  },
  {
    id: 'cmp-2',
    title: 'Problem Statements & Architecture Rubric Live',
    channel: 'Email',
    audience: 'Teams Formed (386)',
    delivered: 980,
    opens: 745,
    clicks: 418,
    timestamp: '02 Nov 2026, 06:00 PM IST',
    status: 'Sent',
  },
  {
    id: 'cmp-3',
    title: 'Prototype Submission Reminder — 92 Teams Pending',
    channel: 'WhatsApp',
    audience: 'Registered but not submitted',
    delivered: 268,
    opens: 244,
    clicks: 162,
    timestamp: '16 Nov 2026, 05:30 PM IST',
    status: 'Sent',
  },
];

const timelineModules: TimelineModule[] = [
  {
    id: 'mod-reg',
    title: 'Registration',
    lockedTitle: true,
    startDate: '2026-10-15',
    endDate: '2026-11-10',
    timezone: 'Asia/Kolkata (IST)',
    maskDateAsTBA: false,
    status: 'Completed',
    descriptionHtml:
      '<p>Open registration for students, working developers, and indie builders across India. Complete profile verification to unlock team formation.</p>',
    eligibility: {
      minAge: 16,
      maxAge: 45,
      collegeTypes: ['Engineering', 'Design', 'Working Professionals'],
      locations: ['Pan-India'],
      minTeamSize: 2,
      maxTeamSize: 4,
    },
    communication: {
      confirmationSubject: 'Welcome to DevLinkHub Hackathon 2026!',
      reminderSubject: 'Complete your squad before registration closes',
      deadlineHoursBefore: 24,
    },
    fields: [
      { id: 'fld-name', label: 'Full Name', type: 'text', enabled: true, required: true, locked: true },
      { id: 'fld-email', label: 'Email Address', type: 'email', enabled: true, required: true, locked: true },
      { id: 'fld-phone', label: 'Mobile Number', type: 'phone', enabled: true, required: true, locked: true },
      { id: 'fld-college', label: 'College / Organization', type: 'text', enabled: true, required: true, locked: true },
      { id: 'fld-github', label: 'GitHub Profile Link', type: 'url', enabled: true, required: true },
      { id: 'fld-portfolio', label: 'Portfolio / LinkedIn', type: 'url', enabled: true, required: false },
      { id: 'fld-resume', label: 'Resume Upload', type: 'file', enabled: false, required: false },
    ],
  },
  {
    id: 'mod-sub',
    title: 'Prototype Submission',
    lockedTitle: false,
    startDate: '2026-11-05',
    endDate: '2026-11-20',
    timezone: 'Asia/Kolkata (IST)',
    maskDateAsTBA: false,
    status: 'Live',
    descriptionHtml:
      '<p>Submit your working GitHub repository, deployed live URL, and 3-minute product walkthrough before <strong>20 Nov 2026</strong>.</p>',
    eligibility: {
      minAge: 16,
      maxAge: 45,
      collegeTypes: ['Engineering', 'Design', 'Working Professionals'],
      locations: ['Pan-India'],
      minTeamSize: 2,
      maxTeamSize: 4,
    },
    communication: {
      confirmationSubject: 'Submission received for DevLinkHub Hackathon 2026',
      reminderSubject: '48 hours remaining to submit your prototype',
      deadlineHoursBefore: 48,
    },
    fields: [
      { id: 'sub-title', label: 'Project Title', type: 'text', enabled: true, required: true, locked: true },
      { id: 'sub-repo', label: 'GitHub Repository URL', type: 'url', enabled: true, required: true, locked: true },
      { id: 'sub-demo', label: 'Live Demo URL', type: 'url', enabled: true, required: true },
      { id: 'sub-deck', label: 'Architecture Deck', type: 'file', enabled: true, required: false },
    ],
  },
  {
    id: 'mod-finale',
    title: 'Grand Finale & Demo Day',
    lockedTitle: false,
    startDate: '2026-12-05',
    endDate: '2026-12-06',
    timezone: 'Asia/Kolkata (IST)',
    maskDateAsTBA: true,
    status: 'Not started',
    descriptionHtml:
      '<p>Top 24 finalist squads pitch live at the DevLinkHub Bengaluru Hub in front of engineering leaders.</p>',
    eligibility: {
      minAge: 16,
      maxAge: 45,
      collegeTypes: ['Shortlisted Finalists'],
      locations: ['Bengaluru Onsite'],
      minTeamSize: 2,
      maxTeamSize: 4,
    },
    communication: {
      confirmationSubject: 'Congratulations! You are a DevLinkHub Finalist',
      reminderSubject: 'Bengaluru Demo Day check-in pass',
      deadlineHoursBefore: 72,
    },
    fields: [
      { id: 'fin-travel', label: 'Travel Confirmation', type: 'select', enabled: true, required: true },
    ],
  },
];

const liveActivity: LiveActivityEvent[] = [
  {
    id: 'la-1',
    type: 'submission',
    actor: teams[0].name,
    detail: 'Uploaded final GitHub repo & live demo link',
    timestamp: 'Just now',
    secondsAgo: 18,
  },
  {
    id: 'la-2',
    type: 'registration',
    actor: participants[0].fullName,
    detail: `Verified registration from ${participants[0].city}`,
    timestamp: '2 min ago',
    secondsAgo: 120,
  },
  {
    id: 'la-3',
    type: 'team',
    actor: teams[3].name,
    detail: 'Formed 3-member squad in Civic Infrastructure track',
    timestamp: '5 min ago',
    secondsAgo: 300,
  },
  {
    id: 'la-4',
    type: 'email',
    actor: 'Submission Nudge Campaign',
    detail: 'Opened by 42 team leaders in last 15 minutes',
    timestamp: '9 min ago',
    secondsAgo: 540,
  },
];

const certificateTemplates: CertificateTemplate[] = [
  { id: 'cert-winner', name: 'Grand Winner Distinction', accent: '#4F46E5', subtitle: 'First Place Distinction' },
  { id: 'cert-finalist', name: 'Finalist Ribbon', accent: '#0891B2', subtitle: 'Top 24 National Finalists' },
  { id: 'cert-participant', name: 'Builder Participation', accent: '#0F172A', subtitle: 'Verified Hackathon Builder' },
];

const coOrganizers: CoOrganizerMember[] = [
  { id: 'co-1', name: DASHBOARD_CONFIG.ORGANIZER.name, email: DASHBOARD_CONFIG.ORGANIZER.email, role: 'Admin', lastActive: 'Online now' },
  { id: 'co-2', name: faker.person.fullName(), email: 'priya.nair@devlinkhub.dev', role: 'Editor', lastActive: '14 mins ago' },
  { id: 'co-3', name: faker.person.fullName(), email: 'rohan.kapoor@devlinkhub.dev', role: 'Viewer', lastActive: '3 hours ago' },
];

const integrations = [
  { id: 'int-github', name: 'GitHub', description: 'Verify submission repos, commit velocity & contributor stats automatically.', connected: true, category: 'Developer' },
  { id: 'int-slack', name: 'Slack', description: 'Stream registration spikes and jury alerts into your organizer channel.', connected: true, category: 'Messaging' },
  { id: 'int-sheets', name: 'Google Sheets', description: 'Two-way live sync for participant and team rosters.', connected: false, category: 'Data' },
  { id: 'int-whatsapp', name: 'WhatsApp Business', description: 'Dispatch deadline reminders & QR check-in passes on WhatsApp.', connected: true, category: 'Messaging' },
];

function writeJson(filename: string, payload: unknown) {
  fs.writeFileSync(path.join(OUT_DIR, filename), JSON.stringify(payload));
}

writeJson('participants.json', participants);
writeJson('teams.json', { teams, buckets });
writeJson('analytics.json', {
  series,
  funnel,
  insights,
  gender,
  heatmap,
  states,
  cities,
  colleges,
  occupations,
  branches,
  teamSizes,
  problemStats,
});
writeJson('evaluations.json', { aiEvaluations, evaluators });
writeJson('mentors.json', { mentors, slots, requests });
writeJson('communications.json', {
  sendingLimitTotal: DASHBOARD_CONFIG.COUNTS.EMAIL_SENDING_LIMIT_TOTAL,
  sendingLimitUsed: DASHBOARD_CONFIG.COUNTS.EMAIL_SENDING_LIMIT_USED,
  campaigns,
});
writeJson('timeline.json', timelineModules);
writeJson('activity.json', liveActivity);
writeJson('certificates.json', { templates: certificateTemplates, finalistTeams: teams.slice(0, 24) });
writeJson('workspace.json', { coOrganizers, integrations });

console.log(`Generated static seed JSON files in ${OUT_DIR}`);
