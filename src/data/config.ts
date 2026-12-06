/**
 * Central configurable constants for the DevLinkHub Organizer Dashboard.
 * Change any count or initiative metadata here and all seeded metrics/tables adapt automatically.
 */
export const DASHBOARD_CONFIG = {
  /** Fixed Faker seed so every render produces deterministic Indian names, colleges, and cities */
  FAKER_SEED: 20260418,

  /** Fixed single event / initiative */
  DEFAULT_INITIATIVE_ID: 'dlh-hack-2026',
  DEFAULT_INITIATIVE_NAME: 'DevLinkHub Hackathon 2026',
  DEFAULT_INITIATIVE_TAGLINE: 'Build · Connect · Grow — National Product & Systems Sprint',
  DEFAULT_DATE_RANGE: {
    start: '2026-10-15',
    end: '2026-11-20',
  },

  /** Configurable seeded workspace counts for organizer dashboard demo state */
  COUNTS: {
    TOTAL_REGISTRATIONS: 1240,
    TEAMS_FORMED: 386,
    TOTAL_SUBMISSIONS: 294,
    PAGE_VISITS: 14820,
    SHORTLISTED_TEAMS: 84,
    FINALIST_TEAMS: 24,
    EMAIL_SENDING_LIMIT_TOTAL: 10000,
    EMAIL_SENDING_LIMIT_USED: 3420,
  },

  /** Default organizer profile (editable in UI) */
  ORGANIZER: {
    name: 'Aarav Deshmukh',
    email: 'aarav.deshmukh@devlinkhub.dev',
    role: 'Organizer',
    level: 'Level 2 Host',
    city: 'Bengaluru, Karnataka',
    bio: 'Building developer communities, national product sprints, and mentor-led student chapters.',
    college: 'RV College of Engineering',
    skills: ['React', 'TypeScript', 'Node.js', 'System Design'],
    githubUrl: 'https://github.com/aaravdeshmukh',
    linkedinUrl: 'https://linkedin.com/in/aaravdeshmukh',
    avatarUrl: '',
  },
} as const;

export const FIXED_INITIATIVE = {
  id: DASHBOARD_CONFIG.DEFAULT_INITIATIVE_ID,
  name: DASHBOARD_CONFIG.DEFAULT_INITIATIVE_NAME,
  code: 'DLH',
  status: 'Live' as const,
};
