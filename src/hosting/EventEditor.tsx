import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Check, CloudUpload, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { toast } from 'sonner';
import { localTime, request, useWorkspace, COMPACT_REGISTRATION_FIELD_OPTIONS, type HostEvent, type RegistrationField } from './model';
import { DEFAULT_REGISTRATION_FIELDS, getRegistrationForm, saveRegistrationForm } from './formBuilder';
import { Form, Popup } from './ui';
import { getEventPeople, saveEventPeople, type EventProfile } from './eventPeople';
import { defaultEventSettings, getEventSettings, saveEventSettings, type EventSettings } from './eventSettings';

export function EventEditor({ event, close }: { event?: HostEvent; close: () => void }) {
  const { refresh, choose } = useWorkspace();
  const navigate = useNavigate();
  const [type, setType] = useState(event?.type ?? 'Hackathon');
  const [mode, setMode] = useState(event?.mode ?? 'Online');
  const [cover, setCover] = useState(event?.cover ?? 0);
  const [coverImage, setCoverImage] = useState(() => event ? getEventSettings(event).coverImage || '' : '');
  const [eventSettings, setEventSettings] = useState<EventSettings>(() => event ? getEventSettings(event) : defaultEventSettings);
  const [coverZoom, setCoverZoom] = useState(() => event ? getEventSettings(event).coverZoom || 1 : 1);
  const [coverX, setCoverX] = useState(() => event ? getEventSettings(event).coverX ?? 50 : 50);
  const [coverY, setCoverY] = useState(() => event ? getEventSettings(event).coverY ?? 50 : 50);
  const [registrationFields, setRegistrationFields] = useState<RegistrationField[]>(() => event ? getRegistrationForm(event) : DEFAULT_REGISTRATION_FIELDS);
  const [customFieldName, setCustomFieldName] = useState('');
  const [people, setPeople] = useState(() => event ? getEventPeople(event.id) : { mentors: [], judges: [] });
  const [scheduleError, setScheduleError] = useState('');
  const start = Date.now() + 86400000;
  const zone = 'Asia/Kolkata (IST)';
  function handleCoverFile(file?: File) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { toast.error('Upload a JPG, PNG, JPEG, or WebP image.'); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error('Event cover must be 5 MB or smaller.'); return; }
    const reader = new FileReader();
    reader.onload = () => { setCoverImage(String(reader.result)); setCover(0); setCoverZoom(1); setCoverX(50); setCoverY(50); };
    reader.readAsDataURL(file);
  }
  async function save(data: FormData) {
    const published = !data.has('draft');
    const startValue = String(data.get('registrationStart'));
    const endValue = String(data.get('registrationEnd'));
    if (!startValue || !endValue) { setScheduleError('Both registration dates and times are required.'); throw new Error('Both registration dates and times are required.'); }
    if (new Date(endValue) <= new Date(startValue)) { setScheduleError('Registration end must be after registration start.'); throw new Error('Registration end must be after registration start.'); }
    setScheduleError('');
    if (eventSettings.participationType !== 'Solo' && (eventSettings.minTeamSize < 2 || eventSettings.maxTeamSize < eventSettings.minTeamSize)) throw new Error('Maximum team size must be greater than or equal to minimum team size.');
    const input = {
      name: data.get('name'),
      description: data.get('description'),
      type,
      mode,
      cover,
      location: data.get('location') ?? '',
      capacity: Number(data.get('capacity')),
      teamSize: eventSettings.participationType === 'Solo' ? 1 : eventSettings.maxTeamSize,
      start: new Date(startValue).toISOString(),
      end: new Date(endValue).toISOString(),
      registrationEnd: new Date(endValue).toISOString(),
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
    saveEventSettings(saved.id, { ...eventSettings, coverImage, coverZoom, coverX, coverY });
    saveEventPeople(saved.id, people);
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
          {type === 'Hackathon' && <>
            <label>Participation type<select value={eventSettings.participationType} onChange={(e) => setEventSettings((current) => ({ ...current, participationType: e.target.value as EventSettings['participationType'] }))}><option>Solo</option><option>Team</option><option>Both</option></select></label>
            {eventSettings.participationType !== 'Solo' && <>
              <label>Minimum team size<input type="number" min={2} max={20} value={eventSettings.minTeamSize} onChange={(e) => setEventSettings((current) => ({ ...current, minTeamSize: Number(e.target.value) }))} /></label>
              <label>Maximum team size<input type="number" min={2} max={20} value={eventSettings.maxTeamSize} onChange={(e) => setEventSettings((current) => ({ ...current, maxTeamSize: Number(e.target.value) }))} /></label>
            </>}
          </>}
        </div>
        <section className="registration-schedule-card">
          <div className="schedule-card-header"><span className="schedule-card-icon"><CalendarDays /></span><div><h3>Registration Schedule</h3><p>Set when participants can register for this event.</p></div></div>
          <div className="registration-date-grid">
            <DateTimeField label="Registration Start" name="registrationStart" required value={event?.start ?? new Date(start).toISOString()} accent="green" />
            <DateTimeField label="Registration End" name="registrationEnd" required value={event?.registrationEnd ?? event?.end ?? new Date(start + 86400000).toISOString()} accent="red" />
          </div>
          {scheduleError && <p className="schedule-inline-error" role="alert">{scheduleError}</p>}
          <small className="schedule-timezone">All times use {zone}.</small>
        </section>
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
        <div className="event-people-grid">
          <ProfileSection title="Event Mentors" buttonLabel="+ Add Mentor" profiles={people.mentors} onChange={(mentors) => setPeople((current) => ({ ...current, mentors }))} />
          <ProfileSection title="Event Judges" buttonLabel="+ Add Judge" profiles={people.judges} onChange={(judges) => setPeople((current) => ({ ...current, judges }))} />
        </div>
        <fieldset className="event-cover-fieldset">
          <legend>Event cover</legend>
          <div className="cover-uploader" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); handleCoverFile(e.dataTransfer.files?.[0]); }}>
            {coverImage ? <>
              <div className="cover-preview" style={{ backgroundImage: `url(${coverImage})`, backgroundPosition: `${coverX}% ${coverY}%`, transform: `scale(${coverZoom})` }} aria-label="Custom cover preview" />
              <div className="cover-preview-overlay"><b>Custom cover selected</b><span>1200 × 600 recommended · max 5 MB</span></div>
              <div className="cover-preview-actions"><button type="button" className="btn small" onClick={() => document.getElementById('custom-cover-upload')?.click()}>Replace Image</button><button type="button" className="btn small danger" onClick={() => setCoverImage('')}>Remove Image</button></div>
            </> : <><CloudUpload /><b>Drag and drop your event cover here</b><span>PNG, JPG, JPEG or WebP · 1200 × 600 recommended · max 5 MB</span><button type="button" className="btn primary" onClick={() => document.getElementById('custom-cover-upload')?.click()}>Browse Images</button></>}
            <input id="custom-cover-upload" className="cover-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleCoverFile(e.target.files?.[0])} />
          </div>
          {coverImage && <div className="cover-edit-toolbar"><b>Adjust cover</b><button type="button" className="btn small" onClick={() => setCoverZoom(Math.min(2, coverZoom + .1))}><ZoomIn /> Zoom in</button><button type="button" className="btn small" onClick={() => setCoverZoom(Math.max(1, coverZoom - .1))}><ZoomOut /> Zoom out</button><button type="button" className="btn small" onClick={() => { setCoverZoom(1); setCoverX(50); setCoverY(50); }}><RotateCcw /> Reset crop</button><button type="button" className="btn small primary" onClick={() => toast.success('Cover selection confirmed.')}>Confirm Selection</button></div>}
          <div className="cover-adjustments-new">{coverImage && <><label>Zoom<input type="range" min="1" max="2" step="0.05" value={coverZoom} onChange={(e) => setCoverZoom(Number(e.target.value))} /></label><label>Reposition horizontally<input type="range" min="0" max="100" value={coverX} onChange={(e) => setCoverX(Number(e.target.value))} /></label><label>Reposition vertically<input type="range" min="0" max="100" value={coverY} onChange={(e) => setCoverY(Number(e.target.value))} /></label></>}</div>
          <p className="cover-section-label">Or choose a predefined cover</p>
          <div className="covers">
            {['Summit', 'Lagoon', 'Sunset', 'Twilight', 'Forest'].map((c, i) => (
              <button
                type="button"
                aria-label={c}
                aria-pressed={i === cover && !coverImage}
                onClick={() => { setCover(i); setCoverImage(''); }}
                key={c}
                className={'cover-' + i}
              >
                <span className="dl-art" />
                {cover === i && !coverImage && <Check />}
              </button>
            ))}
            {coverImage && <button type="button" className="custom-cover-card selected" aria-pressed="true" onClick={() => setCover(0)}><img src={coverImage} alt="Custom event cover" style={{ objectPosition: `${coverX}% ${coverY}%` }} /><Check /></button>}
          </div>
        </fieldset>
        <label className="toggle-row"><span><b>Pause public registration</b><small>Temporarily hide the public registration action.</small></span><input type="checkbox" name="closed" defaultChecked={event?.closed} /><i /></label>
      </Form>
    </Popup>
  );
}

function ProfileSection({ title, buttonLabel, profiles, onChange }: { title: string; buttonLabel: string; profiles: EventProfile[]; onChange: (profiles: EventProfile[]) => void }) {
  const add = () => onChange([...profiles, { id: crypto.randomUUID(), photo: '', name: '', designation: '', company: '', expertise: '', bio: '', linkedin: '' }]);
  return <section className="profile-builder-section">
    <div className="profile-builder-heading"><div><h3>{title}</h3><p>Optional event profiles shown publicly.</p></div><button type="button" className="btn small" onClick={add}>{buttonLabel}</button></div>
    {!profiles.length ? <p className="profile-empty">No profiles added yet.</p> : <div className="profile-builder-list">{profiles.map((profile, index) => <ProfileEditor key={profile.id} profile={profile} index={index} total={profiles.length} onChange={(next) => onChange(profiles.map((item) => item.id === next.id ? next : item))} onRemove={() => onChange(profiles.filter((item) => item.id !== profile.id))} onMove={(direction) => { const next = [...profiles]; const target = index + direction; if (target < 0 || target >= next.length) return; [next[index], next[target]] = [next[target], next[index]]; onChange(next); }} />)}</div>}
  </section>;
}

function ProfileEditor({ profile, index, total, onChange, onRemove, onMove }: { profile: EventProfile; index: number; total: number; onChange: (profile: EventProfile) => void; onRemove: () => void; onMove: (direction: number) => void }) {
  const update = (field: keyof EventProfile, value: string) => onChange({ ...profile, [field]: value });
  return <article className="profile-editor-card">
    <div className="profile-editor-top"><div className="profile-photo-preview">{profile.photo ? <img src={profile.photo} alt="Profile preview" /> : <span>Photo</span>}</div><label className="profile-upload">{profile.photo ? 'Replace photo' : 'Upload photo'}<input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const file = e.target.files?.[0]; if (!file || file.size > 5 * 1024 * 1024 || !file.type.startsWith('image/')) return; const reader = new FileReader(); reader.onload = () => update('photo', String(reader.result)); reader.readAsDataURL(file); }} /></label><button type="button" className="text-button" onClick={onRemove}>Remove</button></div>
    <div className="profile-fields"><label>Full name<input value={profile.name} onChange={(e) => update('name', e.target.value)} placeholder="Full name" /></label><label>Designation<input value={profile.designation} onChange={(e) => update('designation', e.target.value)} placeholder="Senior Product Designer" /></label><label>Company / Organization<input value={profile.company} onChange={(e) => update('company', e.target.value)} placeholder="Company name" /></label><label>Area of expertise<input value={profile.expertise} onChange={(e) => update('expertise', e.target.value)} placeholder="Product, AI, Design" /></label><label>LinkedIn profile URL<input type="url" value={profile.linkedin} onChange={(e) => update('linkedin', e.target.value)} placeholder="https://linkedin.com/in/..." /></label><label className="span">Short biography<textarea rows={2} value={profile.bio} onChange={(e) => update('bio', e.target.value)} placeholder="A short introduction" /></label></div>
    <div className="profile-order"><button type="button" className="btn small" disabled={index === 0} onClick={() => onMove(-1)}>↑</button><span>{index + 1} of {total}</span><button type="button" className="btn small" disabled={index === total - 1} onClick={() => onMove(1)}>↓</button></div>
  </article>;
}

function DateTimeField({ label, name, value, required = false, accent }: { label: string; name: string; value: string; required?: boolean; accent: 'green' | 'red' }) {
  const initial = value ? localTime(value) : '';
  const [current, setCurrent] = useState(initial);
  const datePart = current.slice(0, 10);
  const timePart = current.slice(11, 16) || '09:00';
  function update(nextDate: string, nextTime: string) {
    setCurrent(nextDate ? `${nextDate}T${nextTime || '09:00'}` : '');
  }
  return <div className={`registration-date-card ${accent}`}>
    <div className="registration-date-title"><span>{label}</span>{required && <b className="required-mark"> *</b>}</div>
    <input type="hidden" name={name} value={current} required={required} />
    <div className="registration-date-inputs">
      <label><small>Date</small><span className="date-input-wrap"><CalendarDays /><input lang="en-IN" type="date" aria-label={`${label} date`} value={datePart} required={required} onChange={(e) => update(e.target.value, timePart)} /></span></label>
      <label><small>Time</small><input lang="en-IN" type="time" aria-label={`${label} time`} value={timePart} required={required} onChange={(e) => update(datePart, e.target.value)} /></label>
    </div>
    <small>DD/MM/YYYY · 12-hour time with AM/PM</small>
  </div>;
}
