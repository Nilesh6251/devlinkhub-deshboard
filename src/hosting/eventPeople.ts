export type EventProfile = {
  id: string;
  photo: string;
  name: string;
  designation: string;
  company: string;
  expertise: string;
  bio: string;
  linkedin: string;
};
const key = (eventId: string) => `devlinkhub:event-people:${eventId}`;
export function getEventPeople(eventId: string): { mentors: EventProfile[]; judges: EventProfile[] } {
  try { return JSON.parse(localStorage.getItem(key(eventId)) || '{"mentors":[],"judges":[]}'); } catch { return { mentors: [], judges: [] }; }
}
export function saveEventPeople(eventId: string, people: { mentors: EventProfile[]; judges: EventProfile[] }) {
  localStorage.setItem(key(eventId), JSON.stringify(people));
}
