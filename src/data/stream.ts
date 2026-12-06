export type StreamEventType =
  | 'commit'
  | 'repo_created'
  | 'submission'
  | 'squad_formed'
  | 'mentor_session'
  | 'builder_registered';

export interface StreamEvent {
  id: string;
  type: StreamEventType;
  timestamp: string;
  hoursAgo: number;
  builder: string;
  squad: string;
  repo: string;
  payload: string;
}

export interface SquadHeartbeat {
  id: string;
  name: string;
  repo: string;
  lastActivityHoursAgo: number;
  lastActivityLabel: string;
  status: 'Active' | 'Slowing' | 'Stalled';
  sparkline: number[];
  commits: number;
  timeline: { label: string; time: string }[];
}

const BUILDERS = [
  'aarav_d',
  'ananya_k',
  'karthik_s',
  'rohan_m',
  'sneha_iyer',
  'vikram_r',
  'priya_nair',
  'aditya_v',
  'neha_j',
  'ishita_b',
];

const SQUADS = [
  { id: 'sq-1', name: 'BuildForge', repo: 'devlinkhub/buildforge-civic' },
  { id: 'sq-2', name: 'PulseMesh', repo: 'devlinkhub/pulsemesh-edge' },
  { id: 'sq-3', name: 'ByteCraft', repo: 'devlinkhub/bytecraft-sync' },
  { id: 'sq-4', name: 'GridZero', repo: 'devlinkhub/gridzero-telemetry' },
  { id: 'sq-5', name: 'KinetixLab', repo: 'devlinkhub/kinetix-cli' },
  { id: 'sq-6', name: 'StackVeda', repo: 'devlinkhub/stackveda-agent' },
  { id: 'sq-7', name: 'VectorOps', repo: 'devlinkhub/vectorops-db' },
  { id: 'sq-8', name: 'NodePulse', repo: 'devlinkhub/nodepulse-monitor' },
  { id: 'sq-9', name: 'CodeYatra', repo: 'devlinkhub/codeyatra-offline' },
];

const EVENT_TYPES: StreamEventType[] = [
  'commit',
  'repo_created',
  'submission',
  'squad_formed',
  'mentor_session',
  'builder_registered',
];

function createPayload(type: StreamEventType, squad: string, idx: number): string {
  switch (type) {
    case 'commit':
      return `pushed ${(idx % 5) + 1} commit(s) to main`;
    case 'repo_created':
      return `initialized ${squad.toLowerCase()} starter repo`;
    case 'submission':
      return `submitted prototype + deployment URL`;
    case 'squad_formed':
      return `locked 4-builder squad roster`;
    case 'mentor_session':
      return `completed architecture review slot`;
    case 'builder_registered':
      return `verified GitHub & campus profile`;
  }
}

export function getStream(): StreamEvent[] {
  const now = Date.now();
  return Array.from({ length: 48 }, (_, i) => {
    const type = EVENT_TYPES[i % EVENT_TYPES.length];
    const squad = SQUADS[i % SQUADS.length];
    const builder = BUILDERS[i % BUILDERS.length];
    const hoursAgo = Number((i * 0.9).toFixed(1));
    return {
      id: `strm-${i + 1}`,
      type,
      timestamp: new Date(now - hoursAgo * 3600_000).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      hoursAgo,
      builder,
      squad: squad.name,
      repo: squad.repo,
      payload: createPayload(type, squad.name, i),
    };
  });
}

export function subscribe(cb: (event: StreamEvent) => void): () => void {
  let tick = 100;
  const id = window.setInterval(() => {
    if (document.visibilityState === 'hidden') return;
    tick += 1;
    const type = EVENT_TYPES[tick % EVENT_TYPES.length];
    const squad = SQUADS[tick % SQUADS.length];
    const builder = BUILDERS[tick % BUILDERS.length];
    cb({
      id: `strm-live-${Date.now()}-${tick}`,
      type,
      timestamp: 'Just now',
      hoursAgo: 0,
      builder,
      squad: squad.name,
      repo: squad.repo,
      payload: createPayload(type, squad.name, tick),
    });
  }, 3500);
  return () => window.clearInterval(id);
}

export function getCommitsPerHour(hours = 24) {
  const count = Math.min(48, Math.max(6, hours));
  return Array.from({ length: count }, (_, idx) => {
    const label = `${String((idx * 2) % 24).padStart(2, '0')}:00`;
    const commits = Math.round(18 + Math.sin(idx * 0.55) * 10 + (idx % 5) * 3);
    const expected = Math.round(20 + idx * 0.35);
    const activeSquads = Math.round(14 + Math.cos(idx * 0.45) * 6 + (idx % 4) * 2);
    return { label, commits, expected, activeSquads };
  });
}

export function getSquadHeartbeats(): SquadHeartbeat[] {
  return SQUADS.map((sq, idx) => {
    const lastActivityHoursAgo = idx % 3 === 2 ? 9 + idx : idx % 3 === 1 ? 4 : 0.4;
    const status: SquadHeartbeat['status'] =
      lastActivityHoursAgo >= 8 ? 'Stalled' : lastActivityHoursAgo >= 3 ? 'Slowing' : 'Active';
    return {
      id: sq.id,
      name: sq.name,
      repo: sq.repo,
      lastActivityHoursAgo,
      lastActivityLabel:
        lastActivityHoursAgo < 1
          ? `${Math.round(lastActivityHoursAgo * 60)}m ago`
          : `${lastActivityHoursAgo}h ago`,
      status,
      commits: 18 + ((idx * 7) % 34),
      sparkline: Array.from({ length: 12 }, (_, sIdx) =>
        status === 'Stalled' && sIdx > 7
          ? 1
          : Math.max(2, Math.round(6 + Math.sin((idx + sIdx) * 0.8) * 4))
      ),
      timeline: [
        { label: 'Repo created', time: '42h ago' },
        { label: 'First commit pushed', time: '38h ago' },
        { label: 'Mentor architecture sync', time: '16h ago' },
        {
          label: 'Last commit pushed',
          time: lastActivityHoursAgo < 1 ? '24m ago' : `${lastActivityHoursAgo}h ago`,
        },
      ],
    };
  });
}

export interface ReplayFrame {
  hour: number;
  label: string;
  registrations: number;
  squads: number;
  commits: number;
  submissions: number;
  milestone?: string;
}

export function getReplayFrames(): ReplayFrame[] {
  return Array.from({ length: 25 }, (_, i) => {
    const hour = i * 2;
    const progress = i / 24;
    const milestone =
      hour === 0
        ? 'Kickoff & Repo Init'
        : hour === 12
          ? 'Team Formation Lock'
          : hour === 24
            ? 'Mid-Sprint Mentor Review'
            : hour === 36
              ? 'Code Freeze Warning'
              : hour === 48
                ? 'Prototype Submission Cutoff'
                : undefined;
    return {
      hour,
      label: `T+${hour}h`,
      registrations: Math.round(420 + progress * 820),
      squads: Math.round(110 + progress * 276),
      commits: Math.round(80 + Math.pow(progress, 1.25) * 1420),
      submissions: Math.round(progress * progress * 294),
      milestone,
    };
  });
}
