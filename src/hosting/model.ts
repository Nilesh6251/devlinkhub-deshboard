import { createContext, useContext } from 'react';
import { toast } from 'sonner';
export type HostEvent = {
  id: string;
  name: string;
  type: 'Hackathon' | 'Conference' | 'Workshop' | 'Meetup' | 'Event';
  start: string;
  end: string;
  registrationEnd?: string | null;
  registrationStart?: string | null;
  mode: 'Online' | 'In person' | 'Hybrid';
  location: string;
  capacity: number;
  teamSize: number;
  cover: number;
  description: string;
  published: boolean;
  closed: boolean;
  archived: boolean;
  total: number;
  registrationFields?: RegistrationField[];
  coverImage?: string;
  coverZoom?: number;
  coverX?: number;
  coverY?: number;
  participationType?: 'Solo' | 'Team' | 'Both';
  minTeamSize?: number;
  maxTeamSize?: number;
};
export type RegistrationField = {
  key: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'url' | 'number' | 'date' | 'textarea' | 'file' | 'checkbox' | 'select';
  required: boolean;
  placeholder?: string;
  helpText?: string;
  defaultValue?: string;
  options?: string[];
};
export const REGISTRATION_FIELD_OPTIONS: RegistrationField[] = [
  { key: 'fullName', label: 'Full Name', type: 'text', required: true },
  { key: 'email', label: 'Email Address', type: 'email', required: true },
  { key: 'mobile', label: 'Mobile Number', type: 'tel', required: true },
  { key: 'whatsapp', label: 'WhatsApp Number', type: 'tel', required: false },
  { key: 'gender', label: 'Gender', type: 'select', required: false, options: ['Male', 'Female', 'Other'] },
  { key: 'dateOfBirth', label: 'Date of Birth', type: 'date', required: false },
  { key: 'city', label: 'City', type: 'text', required: true },
  { key: 'state', label: 'State', type: 'text', required: false },
  { key: 'address', label: 'Address', type: 'textarea', required: false },
  { key: 'currentStatus', label: 'Current Status', type: 'select', required: true, options: ['Student', 'Working Professional', 'Other'] },
  { key: 'college', label: 'College / University / Organization Name', type: 'text', required: true },
  { key: 'course', label: 'Course / Degree', type: 'text', required: true },
  { key: 'branch', label: 'Branch / Specialization', type: 'text', required: false },
  { key: 'academicYear', label: 'Academic Year', type: 'select', required: false, options: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Other'] },
  { key: 'enrollmentNumber', label: 'Enrollment Number', type: 'text', required: false },
  { key: 'studentId', label: 'Student ID', type: 'text', required: false },
  { key: 'linkedin', label: 'LinkedIn Profile URL', type: 'url', required: false, placeholder: 'https://' },
  { key: 'github', label: 'GitHub Profile URL', type: 'url', required: false, placeholder: 'https://' },
  { key: 'portfolio', label: 'Portfolio URL', type: 'url', required: false, placeholder: 'https://' },
  { key: 'technicalSkills', label: 'Technical Skills', type: 'textarea', required: false },
  { key: 'previousExperience', label: 'Previous Event Experience', type: 'textarea', required: false },
  { key: 'referralCode', label: 'Referral Code', type: 'text', required: false },
  { key: 'heardAbout', label: 'How did you hear about this event?', type: 'text', required: false },
  { key: 'reason', label: 'Reason for Participation', type: 'textarea', required: false },
  { key: 'resume', label: 'Resume Upload', type: 'file', required: false },
  { key: 'collegeId', label: 'College ID Card Upload', type: 'file', required: false },
  { key: 'terms', label: 'Terms and Conditions', type: 'checkbox', required: true },
];
export const COMPACT_REGISTRATION_FIELD_OPTIONS: RegistrationField[] = [
  { key: 'fullName', label: 'Full Name', type: 'text', required: true },
  { key: 'email', label: 'Email Address', type: 'email', required: true },
  { key: 'mobile', label: 'Mobile Number', type: 'tel', required: true },
  { key: 'whatsapp', label: 'WhatsApp Number', type: 'tel', required: false },
  { key: 'gender', label: 'Gender', type: 'select', required: false, options: ['Male', 'Female', 'Other'] },
  { key: 'city', label: 'City', type: 'text', required: false },
  { key: 'currentStatus', label: 'Current Status', type: 'select', required: false, options: ['Student', 'Working Professional', 'Other'] },
  { key: 'college', label: 'College / University Name', type: 'text', required: true },
  { key: 'course', label: 'Course / Degree', type: 'text', required: false },
  { key: 'branch', label: 'Branch / Specialization', type: 'text', required: false },
  { key: 'academicYear', label: 'Academic Year', type: 'select', required: false, options: ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Other'] },
  { key: 'linkedin', label: 'LinkedIn Profile', type: 'url', required: false, placeholder: 'https://' },
  { key: 'github', label: 'GitHub Profile', type: 'url', required: false, placeholder: 'https://' },
];
export const LEGACY_REGISTRATION_FIELD_OPTIONS: RegistrationField[] = [
  { key: 'phone', label: 'Phone number', type: 'tel', required: false, placeholder: '+91 98765 43210' },
  { key: 'college', label: 'College or university', type: 'text', required: false, placeholder: 'Your institution' },
  { key: 'course', label: 'Course or branch', type: 'text', required: false, placeholder: 'B.Tech CSE' },
  { key: 'year', label: 'Year of study', type: 'number', required: false, placeholder: '2' },
  { key: 'city', label: 'City', type: 'text', required: false, placeholder: 'Bengaluru' },
  { key: 'github', label: 'GitHub profile', type: 'url', required: false, placeholder: 'https://github.com/username' },
  { key: 'linkedin', label: 'LinkedIn profile', type: 'url', required: false, placeholder: 'https://linkedin.com/in/username' },
  { key: 'dietary', label: 'Dietary requirements', type: 'text', required: false, placeholder: 'Vegetarian, vegan, etc.' },
  { key: 'accessibility', label: 'Accessibility needs', type: 'text', required: false, placeholder: 'Tell us how we can help' },
];
export interface Session {
  user: { id: string; name: string; email: string | null; demo: boolean } | null;
  events: HostEvent[];
  demoEnabled: boolean;
}
export type Person = {
  id: string;
  name: string;
  email: string;
  team: string | null;
  created: number;
  checked: number;
  details?: Record<string, string>;
};
export type Team = {
  id: string;
  name: string;
  created: number;
  project: string | null;
  url: string | null;
  submitted: number | null;
  score: number | null;
  notes: string | null;
};
export type Entry = { id: string; title: string; body: string; kind: string; time: number };
export type Details = {
  people: Person[];
  teams: Team[];
  activity: Entry[];
  entries: Entry[];
  views: { date: string; count: number }[];
};
export type PublicData = { event: HostEvent; entries: Entry[] };
export type Receipt = { receipt: string; invite?: string };

export const Workspace = createContext<{
  user: NonNullable<Session['user']>;
  events: HostEvent[];
  current?: HostEvent;
  data: Details;
  choose: (id: string) => void;
  edit: (event?: HostEvent) => void;
  refresh: () => Promise<void>;
  mutate: <T = unknown>(action: string, data: unknown) => Promise<T>;
  logout: () => Promise<void>;
} | null>(null);
export function useWorkspace() {
  const value = useContext(Workspace);
  if (!value) throw Error('Missing workspace');
  return value;
}
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}
export async function request<T = unknown>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(
    '/api' + path,
    body === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
  );
  const data = await res.json().catch(() => {
    throw Error('The hosting API is unavailable. Check your connection and try again.');
  });
  if (!res.ok) throw new ApiError(data.error || 'Request failed', res.status);
  return data;
}
export const message = (e: unknown) => (e instanceof Error ? e.message : 'Please try again.');
export const status = (e: HostEvent) =>
  e.archived
    ? 'Archived'
    : !e.published
      ? 'Draft'
      : Date.parse(e.end) <= Date.now()
        ? 'Ended'
        : Date.parse(e.start) > Date.now()
          ? 'Upcoming'
          : 'Live';
const timestamp = (value: string | null | undefined) => {
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
};
export const availability = (e: HostEvent) =>
  status(e) === 'Ended' || e.closed ||
  (timestamp(e.registrationEnd) !== null && timestamp(e.registrationEnd)! <= Date.now())
    ? 'Registration closed'
    : timestamp(e.registrationStart) !== null && timestamp(e.registrationStart)! > Date.now()
      ? 'Coming soon'
    : e.total >= e.capacity
      ? 'Event full'
      : 'Registration open';
export const eventLink = (e: HostEvent) => window.location.origin + '/events/' + e.id;
export const fmt = (
  value: string | number,
  options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }
) => new Date(value).toLocaleDateString('en-US', options);
export const dateTime = (value: string | number) =>
  fmt(value, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
export function range(e: HostEvent) {
  const start = new Date(e.start),
    end = new Date(e.end);
  if (fmt(e.start) === fmt(e.end)) return fmt(e.start);
  if (start.getFullYear() !== end.getFullYear()) return fmt(e.start) + ' – ' + fmt(e.end);
  return (
    fmt(e.start, { month: 'short', day: 'numeric' }) +
    ' – ' +
    (start.getMonth() === end.getMonth() ? end.getDate() + ', ' + end.getFullYear() : fmt(e.end))
  );
}
export function localTime(value: string | number) {
  const d = new Date(value);
  return new Date(d.valueOf() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
export function download(name: string, rows: (string | number | null)[][]) {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell ?? '');
          return '"' + (/^[\s]*[=+@-]|^[\r\t\n]/.test(s) ? "'" : '') + s.replace(/"/g, '""') + '"';
        })
        .join(',')
    )
    .join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' }));
  a.download = name.replace(/[^a-z0-9_-]/gi, '-') + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function exportPeople(event: HostEvent, data: Details) {
  const teams = new Map(data.teams.map((t) => [t.id, t.name]));
  const fields = event.registrationFields || [];
  download(event.name + '-participants', [
    ['Name', 'Email', 'Team', ...fields.map((field) => field.label), 'Registered (UTC)', 'Checked in'],
    ...data.people.map((p) => [
      p.name,
      p.email,
      teams.get(p.team ?? '') ?? '',
      ...fields.map((field) => p.details?.[field.key] ?? ''),
      new Date(p.created).toISOString(),
      p.checked ? 'Yes' : 'No',
    ]),
  ]);
}
export async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success('Copied to clipboard');
  } catch {
    window.prompt('Copy this link or code', value);
  }
}
