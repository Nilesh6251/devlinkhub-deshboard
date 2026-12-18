import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { toast } from 'sonner';
import { localTime, request, useWorkspace, COMPACT_REGISTRATION_FIELD_OPTIONS, type HostEvent, type RegistrationField } from './model';
import { DEFAULT_REGISTRATION_FIELDS, getRegistrationForm, saveRegistrationForm } from './formBuilder';
import { Form, Popup } from './ui';

export function EventEditor({ event, close }: { event?: HostEvent; close: () => void }) {
  const { refresh, choose } = useWorkspace();
  const navigate = useNavigate();
  const [type, setType] = useState(event?.type ?? 'Hackathon');
  const [mode, setMode] = useState(event?.mode ?? 'Online');
  const [cover, setCover] = useState(event?.cover ?? 0);
  const [registrationFields, setRegistrationFields] = useState<RegistrationField[]>(() => event ? getRegistrationForm(event) : DEFAULT_REGISTRATION_FIELDS);
  const [customFieldName, setCustomFieldName] = useState('');
  const start = Date.now() + 86400000;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  async function save(data: FormData) {
    const published = !data.has('draft');
    const startValue = String(data.get('start'));
    const endValue = String(data.get('end'));
    const registrationValue = String(data.get('registrationEnd') || endValue);
    if (new Date(endValue) <= new Date(startValue)) throw new Error('Event end must be after event start.');
    if (new Date(registrationValue) > new Date(endValue)) throw new Error('Registration closing time must be on or before the event end.');
    const input = {
      name: data.get('name'),
      description: data.get('description'),
      type,
      mode,
      cover,
      location: data.get('location') ?? '',
      capacity: Number(data.get('capacity')),
      teamSize: Number(data.get('teamSize') ?? 4),
      start: new Date(startValue).toISOString(),
      end: new Date(endValue).toISOString(),
      registrationEnd: new Date(registrationValue).toISOString(),
      closed: data.has('closed'),
      published,
      archived: false,
    };
    const saved = await request<{ id: string }>(
      event ? '/events/' + event.id + '/edit' : '/events',
      input
    );
    await refresh();
    saveRegistrationForm(saved.id, registrationFields);
    choose(saved.id);
    close();
    if (!event) navigate('/app');
    toast.success(
      !published ? 'Draft saved' : event?.published ? 'Changes saved' : 'Event published'
    );
  }
  return (
    <Popup wide title={event ? 'Edit event' : 'Create event'} close={close}>
      <Form
        save={save}
        label={event?.published ? 'Save changes' : 'Publish event'}
        extra={
          <button name="draft" value="yes" className="btn">
            {event?.published ? 'Unpublish' : 'Save draft'}
          </button>
        }
        cancel={close}
      >
        <p className="section-kicker">Basic Event Information</p>
        <label>
          Event name
          <input
            name="name"
            required
            maxLength={90}
            placeholder="Give your event a name"
            defaultValue={event?.name}
          />
        </label>
        <fieldset className="form-builder compact-builder">
          <legend>Registration Form Settings</legend>
          <div className="registration-table" role="table" aria-label="Registration form settings">
            <div className="registration-row registration-header" role="row"><b>Field Name</b><b>Include</b><b>Required (*)</b></div>
            {[...COMPACT_REGISTRATION_FIELD_OPTIONS.map((option) => registrationFields.find((selected) => selected.key === option.key) || option), ...registrationFields.filter((field) => !COMPACT_REGISTRATION_FIELD_OPTIONS.some((option) => option.key === field.key))].map((field) => {
              const index = registrationFields.findIndex((selected) => selected.key === field.key);
              const included = index >= 0;
              return <div className="registration-row" role="row" key={field.key}>
                <span>{field.label}{included && field.required && <b className="required-mark"> *</b>}</span>
                <label className="check circle-check"><input type="checkbox" checked={included} onChange={(e) => setRegistrationFields((current) => e.target.checked ? [...current, { ...field }] : current.filter((selected) => selected.key !== field.key))} /><i /></label>
                <label className="check circle-check"><input type="checkbox" checked={included && field.required} disabled={!included} onChange={(e) => setRegistrationFields((current) => current.map((selected) => selected.key === field.key ? { ...selected, required: e.target.checked } : selected))} /><i /></label>
              </div>;
            })}
            {registrationFields.filter((field) => !COMPACT_REGISTRATION_FIELD_OPTIONS.some((option) => option.key === field.key)).map((field) => <div className="registration-row" role="row" key={field.key}>
              <span>{field.label}{field.required && <b className="required-mark"> *</b>}</span>
              <label className="check circle-check"><input type="checkbox" checked onChange={() => setRegistrationFields((current) => current.filter((selected) => selected.key !== field.key))} /><i /></label>
              <label className="check circle-check"><input type="checkbox" checked={field.required} onChange={(e) => setRegistrationFields((current) => current.map((selected) => selected.key === field.key ? { ...selected, required: e.target.checked } : selected))} /><i /></label>
            </div>)}
          </div>
          <div className="custom-field-row"><input value={customFieldName} onChange={(e) => setCustomFieldName(e.target.value)} placeholder="Custom field name" /><button type="button" className="btn" onClick={() => { const label = customFieldName.trim(); if (!label) return; setRegistrationFields((current) => [...current, { key: `custom_${Date.now()}`, label, type: 'text', required: false }]); setCustomFieldName(''); }}>+ Add Field</button></div>
          <div className="registration-summary"><span>Selected fields: <b>{registrationFields.length}</b></span><span>Required fields: <b>{registrationFields.filter((field) => field.required).length}</b></span></div>
        </fieldset>
        <p className="section-kicker">Event Venue and Mode</p>
        <div className="form-grid">
          <label>
            Event type
            <select value={type} onChange={(e) => setType(e.target.value as HostEvent['type'])}>
              {['Hackathon', 'Conference', 'Meetup', 'Workshop', 'Event'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Format
            <select value={mode} onChange={(e) => setMode(e.target.value as HostEvent['mode'])}>
              {['Online', 'In person', 'Hybrid'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          {mode !== 'Online' && (
            <label className="span">
              Venue
              <input required name="location" maxLength={200} defaultValue={event?.location} />
            </label>
          )}
          <label>
            Capacity
            <input
              name="capacity"
              type="number"
              min="1"
              max="100000"
              required
              defaultValue={event?.capacity ?? 500}
            />
          </label>
          {type === 'Hackathon' && (
            <label>
              Max. team size
              <input
                type="number"
                name="teamSize"
                min={1}
                max={20}
                required
                defaultValue={event?.teamSize ?? 4}
              />
            </label>
          )}
        </div>
        <fieldset className="schedule-fieldset">
          <legend>Event Schedule</legend>
          <p className="form-help">Use the date picker and 12-hour time controls. Dates are shown as DD/MM/YYYY.</p>
          <div className="schedule-grid">
            <DateTimeField label="Event Start Date & Time" name="start" required value={event?.start ?? new Date(start).toISOString()} />
            <DateTimeField label="Event End Date & Time" name="end" required value={event?.end ?? new Date(start + 86400000).toISOString()} />
            <DateTimeField label="Registration Closing Date & Time" name="registrationEnd" value={event?.registrationEnd ?? ''} optionalHelp="Leave empty to close registration when the event ends." />
          </div>
          <small>Times are shown in {zone}. Guests see their local time.</small>
        </fieldset>
        <label>
          Description
          <textarea
            rows={3}
            maxLength={5000}
            name="description"
            placeholder="What should participants know?"
            defaultValue={event?.description}
          />
        </label>
        <fieldset>
          <legend>Event cover</legend>
          <div className="covers">
            {['Summit', 'Lagoon', 'Sunset', 'Twilight', 'Forest'].map((c, i) => (
              <button
                type="button"
                aria-label={c}
                aria-pressed={i === cover}
                onClick={() => setCover(i)}
                key={c}
                className={'cover-' + i}
              >
                <span className="dl-art" />
                {cover === i && <Check />}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="check">
          <input type="checkbox" name="closed" defaultChecked={event?.closed} />
          Pause public registration
        </label>
      </Form>
    </Popup>
  );
}

function DateTimeField({ label, name, value, required = false, optionalHelp }: { label: string; name: string; value: string; required?: boolean; optionalHelp?: string }) {
  const initial = value ? localTime(value) : '';
  const [current, setCurrent] = useState(initial);
  const datePart = current.slice(0, 10);
  const timePart = current.slice(11, 16) || '09:00';
  const [rawHour, rawMinute] = timePart.split(':').map(Number);
  const period = rawHour >= 12 ? 'PM' : 'AM';
  const hour = rawHour % 12 || 12;
  function update(nextDate: string, nextHour: number, nextMinute: number, nextPeriod: string) {
    if (!nextDate) { setCurrent(''); return; }
    const h = nextPeriod === 'PM' ? (nextHour % 12) + 12 : nextHour % 12;
    const next = `${nextDate}T${String(h).padStart(2, '0')}:${String(nextMinute).padStart(2, '0')}`;
    setCurrent(next);
  }
  return <label className="schedule-control">{label}{required && <span className="required-mark"> *</span>}
    <input type="hidden" name={name} value={current} required={required} />
    <div className="schedule-inputs">
      <input type="date" aria-label={`${label} date`} value={datePart} required={required} onChange={(e) => update(e.target.value, hour, rawMinute, period)} />
      <select aria-label={`${label} hour`} value={hour} onChange={(e) => update(datePart, Number(e.target.value), rawMinute, period)}>{Array.from({ length: 12 }, (_, i) => i + 1).map((item) => <option key={item}>{item}</option>)}</select>
      <span>:</span>
      <select aria-label={`${label} minute`} value={rawMinute} onChange={(e) => update(datePart, hour, Number(e.target.value), period)}>{[0, 15, 30, 45].map((item) => <option key={item} value={item}>{String(item).padStart(2, '0')}</option>)}</select>
      <select aria-label={`${label} period`} value={period} onChange={(e) => update(datePart, hour, rawMinute, e.target.value)}><option>AM</option><option>PM</option></select>
    </div>
    <small>{optionalHelp || 'DD/MM/YYYY · 12-hour time'}</small>
  </label>;
}
