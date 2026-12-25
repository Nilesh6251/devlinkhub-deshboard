import type { HostEvent } from './model';

export type ParticipationType = 'Solo' | 'Team' | 'Both';
export type EventSettings = {
  participationType: ParticipationType;
  minTeamSize: number;
  maxTeamSize: number;
  coverImage?: string;
  coverZoom?: number;
  coverX?: number;
  coverY?: number;
};
const key = (id: string) => `devlinkhub:event-settings:${id}`;
export const defaultEventSettings: EventSettings = { participationType: 'Both', minTeamSize: 2, maxTeamSize: 4 };
export function getEventSettings(event: HostEvent): EventSettings {
  try { return { ...defaultEventSettings, ...(JSON.parse(localStorage.getItem(key(event.id)) || '{}')) }; } catch { return defaultEventSettings; }
}
export function saveEventSettings(id: string, settings: EventSettings) { localStorage.setItem(key(id), JSON.stringify(settings)); }
