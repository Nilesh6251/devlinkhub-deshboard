import type { HostEvent, Person } from './model';

export type LocalRegistration = Person & {
  registrationId: string;
  eventId: string;
  status: 'Confirmed' | 'Pending';
  whatsapp: string;
  mobile: string;
  city: string;
  gender: string;
  currentStatus: string;
  college: string;
  course: string;
  branch: string;
  academicYear: string;
  linkedin: string;
  github: string;
  registeredAt: number;
  isDemo?: boolean;
};

const key = (eventId: string) => `devlinkhub:registrations:${eventId}`;
const read = (eventId: string): LocalRegistration[] => {
  try { return JSON.parse(localStorage.getItem(key(eventId)) || '[]'); } catch { return []; }
};
export const getLocalRegistrations = (eventId: string) => read(eventId);
export const registrationCount = (event: HostEvent) => read(event.id).length;
export function saveLocalRegistration(event: HostEvent, input: Record<string, string>) {
  const records = read(event.id);
  if (records.some((record) => record.email.toLowerCase() === String(input.email || '').toLowerCase()))
    throw new Error('This email is already registered for this event.');
  if (records.length >= event.capacity) throw new Error('This event has reached capacity.');
  const now = Date.now();
  const record: LocalRegistration = {
    name: input.fullName || input.name || '', email: input.email || '', mobile: input.mobile || '', whatsapp: input.whatsapp || '',
    city: input.city || '', gender: input.gender || '', currentStatus: input.currentStatus || '', college: input.college || '',
    course: input.course || '', branch: input.branch || '', academicYear: input.academicYear || '', linkedin: input.linkedin || '', github: input.github || '',
    details: input, id: crypto.randomUUID(), registrationId: `DLH-${now.toString(36).toUpperCase()}`,
    eventId: event.id, registeredAt: now, created: now, checked: 0, team: null, status: 'Confirmed',
  };
  localStorage.setItem(key(event.id), JSON.stringify([...records, record]));
  window.dispatchEvent(new StorageEvent('storage', { key: key(event.id) }));
  return record;
}
export function deleteLocalRegistration(eventId: string, id: string) {
  localStorage.setItem(key(eventId), JSON.stringify(read(eventId).filter((record) => record.id !== id)));
}
export function updateLocalRegistration(eventId: string, id: string, patch: Partial<LocalRegistration>) {
  const records = read(eventId).map((record) => record.id === id ? { ...record, ...patch } : record);
  localStorage.setItem(key(eventId), JSON.stringify(records));
  window.dispatchEvent(new StorageEvent('storage', { key: key(eventId) }));
}
