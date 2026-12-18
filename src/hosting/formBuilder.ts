import { COMPACT_REGISTRATION_FIELD_OPTIONS, type HostEvent, type RegistrationField } from './model';

export const DEFAULT_REGISTRATION_FIELDS: RegistrationField[] = COMPACT_REGISTRATION_FIELD_OPTIONS
  .filter((field) => !['linkedin', 'github'].includes(field.key))
  .map((field) => ({ ...field }));

const storageKey = (id: string) => `devlinkhub:registration-form:${id}`;
export function getRegistrationForm(event?: HostEvent) {
  if (!event) return [] as RegistrationField[];
  try {
    const saved = localStorage.getItem(storageKey(event.id));
    if (saved) {
      const fields = JSON.parse(saved) as RegistrationField[];
      const compactFields = fields.filter((field) => COMPACT_REGISTRATION_FIELD_OPTIONS.some((option) => option.key === field.key) || field.key.startsWith('custom_'));
      return compactFields.length ? compactFields : DEFAULT_REGISTRATION_FIELDS;
    }
  } catch { /* use event data */ }
  if (event.registrationFields?.length) {
    const base = DEFAULT_REGISTRATION_FIELDS.filter((field) => ['fullName', 'email'].includes(field.key));
    return [...base, ...event.registrationFields.filter((field) => !base.some((baseField) => baseField.key === field.key))];
  }
  return DEFAULT_REGISTRATION_FIELDS;
}
export function saveRegistrationForm(eventId: string, fields: RegistrationField[]) {
  localStorage.setItem(storageKey(eventId), JSON.stringify(fields));
}
