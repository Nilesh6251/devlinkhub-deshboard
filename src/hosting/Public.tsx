import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Copy, CheckCircle, Users, ArrowRight } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import {
  availability,
  copy,
  dateTime,
  range,
  message,
  request,
  type HostEvent,
  type PublicData,
  type Receipt,
  type Session,
} from './model';
import { Blank, Brand, EventBanner, Form } from './ui';
import { registrationCount, saveLocalRegistration } from './localRegistrations';
import { getRegistrationForm } from './formBuilder';
import { getEventSettings } from './eventSettings';
import { getEventPeople, type EventProfile } from './eventPeople';

export function organizerDestination(search: string) {
  const to = new URLSearchParams(search).get('redirect') || '';
  return /^\/app(?:\/|$|\?)/.test(to) && !to.includes('\\') ? to : '/app';
}
function formValues(body: FormData) {
  return Object.fromEntries(Array.from(body.entries()).map(([key, value]) => [key, value instanceof File ? value.name : String(value)]));
}

export function Auth({ signup, demo }: { signup: boolean; demo: boolean }) {
  const navigate = useNavigate();
  const client = useQueryClient();
  const { search } = useLocation();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  usePageMeta(
    (signup ? 'Create account' : 'Log in') + ' · DevLinkHub',
    'Manage your events with DevLinkHub.'
  );
  async function authenticate(path: string, body: unknown) {
    const result = await request<Session>('/' + path, body);
    client.removeQueries({ queryKey: ['event'] });
    client.setQueryData(['session'], result);
    // Demo users can still open login and signup to switch to a permanent workspace.
    if (result.user?.demo) navigate(organizerDestination(search), { replace: true });
  }
  return (
    <div className="dl auth-shell">
      <div className="auth-art">
        <div className="dl-art" />
        <Brand />
      </div>
      <div className="auth-content">
        <div>
          <Brand />
          <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
          <p>
            {signup
              ? 'Host events and hackathons with DevLinkHub.'
              : 'Log in to your organizer workspace.'}
          </p>
          <Form
            label={signup ? 'Create account' : 'Log in'}
            save={(data) => authenticate(signup ? 'signup' : 'login', Object.fromEntries(data))}
          >
            {signup && (
              <label>
                Full name
                <input name="name" autoComplete="name" required maxLength={80} />
              </label>
            )}
            <label>
              Email address
              <input
                id="auth-email"
                type="email"
                name="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
            <label>
              Password
              <input
                id="auth-password"
                type="password"
                name="password"
                required
                placeholder={signup ? 'At least 10 characters' : ''}
                minLength={10}
                maxLength={128}
                autoComplete={signup ? 'new-password' : 'current-password'}
              />
            </label>
          </Form>
          {demo && !signup && (
            <button
              disabled={loading}
              className="btn"
              onClick={async () => {
                setLoading(true);
                try {
                  await authenticate('demo', {});
                } catch (err) {
                  setError(message(err));
                  setLoading(false);
                }
              }}
            >
              Use demo account
              <ArrowRight />
            </button>
          )}
          {error && (
            <p role="alert" className="problem">
              {error}
            </p>
          )}
          <p>
            {signup ? 'Already have an account? ' : 'New to DevLinkHub? '}
            <Link className="text-link" to={(signup ? '/login' : '/signup') + search}>
              {signup ? 'Log in' : 'Sign up'}
            </Link>
          </p>
          <div className="legal">
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PersonFields({ event, admin = false }: { event: HostEvent; admin?: boolean }) {
  const [join, setJoin] = useState(false);
  return (
    <>
      <label>
        Full name
        <input name="name" required maxLength={90} autoComplete="name" />
      </label>
      {(event.registrationFields || []).map((field) => (
        <label key={field.key}>
          {field.label}{field.required ? ' *' : ' (optional)'}
          <input
            name={field.key}
            type={field.type}
            required={field.required}
            placeholder={field.placeholder}
            maxLength={500}
          />
        </label>
      ))}
      <label>
        Email address
        <input name="email" type="email" maxLength={254} autoComplete="email" required />
      </label>
      {event.type === 'Hackathon' && (
        <>
          {!admin && event.teamSize > 1 && (
            <label>
              Team
              <select onChange={(e) => setJoin(e.target.value === 'join')}>
                <option value="create">Start a team or enter solo</option>
                <option value="join">Join with an invite code</option>
              </select>
            </label>
          )}
          {join ? (
            <label>
              Team invite code
              <input key="code" name="code" required maxLength={100} />
            </label>
          ) : (
            <label>
              Team name
              <input key="team" name="team" maxLength={80} />
              <small>
                {admin
                  ? 'Use an existing team name or enter a new one.'
                  : 'Optional: enter a unique team name, or leave this blank to register as an individual.'}
              </small>
            </label>
          )}
        </>
      )}
    </>
  );
}
export function ProjectFields({ name = '', url = '' }: { name?: string; url?: string }) {
  return (
    <>
      <label>
        Project name
        <input required name="project" maxLength={120} defaultValue={name} />
      </label>
      <label>
        Project URL
        <input
          type="url"
          placeholder="https://"
          pattern="https://.+"
          name="url"
          defaultValue={url}
          required
          maxLength={2000}
        />
        <small>Link to a public demo or repository using HTTPS.</small>
      </label>
    </>
  );
}
export function Confirmation({ value, event }: { value: Receipt; event: HostEvent }) {
  const url = window.location.origin + '/events/' + event.id + '#' + value.receipt;
  return (
    <div className="dl-confirm">
      <CheckCircle />
      <h2>Registration confirmed</h2>
      <p>Your registration has been saved successfully.</p>
      <p><b>Registration ID:</b> {value.receipt}</p>
      {event.type === 'Hackathon' && value.invite && (
        <>
          <p>Save this private link to submit or update your project. It won’t be emailed.</p>
          <button className="btn" onClick={() => copy(url)}>
            <Copy />
            Copy submission link
          </button>
          {value.invite && event.teamSize > 1 && (
            <>
              <p>Share this invite code only with teammates.</p>
              <button className="btn code" onClick={() => copy(value.invite!)}>
                {value.invite}
                <Copy />
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}

export function PublicPage() {
  const { id } = useParams();
  const path = '/public/' + id;
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['public', id],
    queryFn: () => request<PublicData>(path),
    retry: false,
    refetchInterval: 60000,
  });
  const [localCount, setLocalCount] = useState(0);
  usePageMeta(
    (data?.event.name || 'Event') + ' · DevLinkHub',
    'Event information and registration.'
  );
  useEffect(() => {
    if (!data) return;
    const key = 'viewed-' + id;
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1');
      void request(path + '/view', {}).catch(() => sessionStorage.removeItem(key));
    }
  }, [id, data, path]);
  useEffect(() => {
    if (!data?.event) return;
    setLocalCount(registrationCount(data.event));
    const update = () => setLocalCount(registrationCount(data.event));
    window.addEventListener('storage', update);
    return () => window.removeEventListener('storage', update);
  }, [data?.event]);
  if (isPending)
    return (
      <p role="status" className="p-8">
        Loading event…
      </p>
    );
  if (!data || error)
    return (
      <div className="dl">
        <Blank title="Event unavailable">
          <p>{message(error)}</p>
          <button className="btn" onClick={() => refetch()}>
            Retry
          </button>
        </Blank>
      </div>
    );
  const { entries } = data;
  const settings = getEventSettings(data.event);
  const event = { ...data.event, ...settings, registrationStart: data.event.start, registrationFields: getRegistrationForm(data.event) };
  const people = getEventPeople(event.id);
  const displayEvent = { ...event, total: localCount };
  const open = availability({ ...event, total: localCount }) === 'Registration open';
  return (
    <div className="dl public-page">
      <Brand />
      <EventBanner event={displayEvent} publicPage />
      <div className="public-content">
        <div className="event-info-cards">
          <div className="event-info-card"><CalendarDays /><span><small>Event Date</small><b>{range(event)}</b></span></div>
          <div className="event-info-card"><Users /><span><small>Total Registrations</small><b>{localCount.toLocaleString()} / {event.capacity.toLocaleString()}</b></span></div>
          <div className="event-info-card"><Users /><span><small>Participation</small><b>{event.participationType === 'Solo' ? 'Solo' : event.participationType === 'Team' ? `Teams of ${event.minTeamSize}–${event.maxTeamSize}` : `Solo or teams of ${event.minTeamSize}–${event.maxTeamSize}`}</b></span></div>
        </div>
        <article className="dl-panel padded public-details">
          <h2>About the Event</h2>
          <p className="preserve">{event.description}</p>
          {(['announcement', 'schedule'] as const).map((kind) => {
            const list = entries.filter((e) => e.kind === kind);
            if (!list.length) return null;
            return (
              <section key={kind}>
                <h2>{kind === 'schedule' ? 'Schedule' : 'Announcements'}</h2>
                {(kind === 'schedule' ? list : list.reverse()).map((post) => (
                  <div className="post" key={post.id}>
                    <small>{dateTime(post.time)}</small>
                    <h3>{post.title}</h3>
                    <p className="preserve">{post.body}</p>
                  </div>
                ))}
              </section>
            );
          })}
          {people.mentors.length > 0 && <ProfileSection title="Meet Our Mentors" profiles={people.mentors} />}
          {people.judges.length > 0 && <ProfileSection title="Meet Our Judges" profiles={people.judges} />}
        </article>
        <aside className="registration-cta">
          <div className="status-line"><i />{open ? 'Registration is open' : availability({ ...event, total: localCount })}</div>
          <h2>Ready to participate?</h2>
          <p>{open ? 'Reserve your spot today.' : 'Registration is currently unavailable.'}</p>
          {open && <Link className="btn primary" to={`/events/${event.id}/register`}>Register Now <ArrowRight /></Link>}
        </aside>
      </div>
    </div>
  );
}

function ProfileSection({ title, profiles }: { title: string; profiles: EventProfile[] }) {
  return <section className="public-people-section"><h2>{title}</h2><div className="public-profile-grid">{profiles.map((profile) => <ProfileCard key={profile.id} profile={profile} />)}</div></section>;
}

function ProfileCard({ profile }: { profile: EventProfile }) {
  return <article className="public-profile-card">
    {profile.photo ? <img src={profile.photo} alt={profile.name || 'Profile'} /> : <span className="public-profile-avatar">{(profile.name || '?').slice(0, 1).toUpperCase()}</span>}
    <h3>{profile.name || 'Event profile'}</h3>
    {(profile.designation || profile.company) && <p>{[profile.designation, profile.company].filter(Boolean).join(' · ')}</p>}
    {profile.expertise && <p>{profile.expertise}</p>}
    {profile.bio && <p className="preserve">{profile.bio}</p>}
    {profile.linkedin && <a className="text-link" href={profile.linkedin} target="_blank" rel="noreferrer">View LinkedIn ↗</a>}
  </article>;
}

export function RegistrationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const path = '/public/' + id;
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ['public', id], queryFn: () => request<PublicData>(path), retry: false,
  });
  const [value, setValue] = useState<Receipt>();
  usePageMeta((data?.event.name || 'Event') + ' registration · DevLinkHub', 'Register for this event.');
  if (isPending) return <p role="status" className="p-8">Loading registration form…</p>;
  if (!data || error) return <div className="dl"><Blank title="Event unavailable"><p>{message(error)}</p><button className="btn" onClick={() => refetch()}>Retry</button></Blank></div>;
  const event = { ...data.event, ...getEventSettings(data.event), registrationStart: data.event.start, registrationFields: getRegistrationForm(data.event) };
  const open = availability({ ...event, total: registrationCount(event) }) === 'Registration open';
  return <div className="dl public-page registration-page">
    <Brand />
    <div className="registration-shell">
      <button className="btn" onClick={() => navigate(`/events/${event.id}`)}>← Back to Event</button>
      <EventBanner event={event} publicPage />
      <section className="dl-panel padded">
        {value ? <Confirmation event={event} value={value} /> : <>
          <p className="eyebrow">{event.type}</p>
          <h1>Register for {event.name}</h1>
          <p className="registration-intro">Complete the form below to reserve your place.</p>
          {open ? <Form label="Submit Registration" save={async (body) => {
            const input = formValues(body);
            const record = saveLocalRegistration(event, input);
            setValue({ receipt: record.registrationId });
          }}>
            <RegistrationFields event={event} />
            <small>Your registration is stored locally for frontend testing. See our <Link to="/privacy" className="text-link">Privacy</Link> page.</small>
          </Form> : <p className="problem">{availability({ ...event, total: registrationCount(event) })}</p>}
        </>}
      </section>
    </div>
  </div>;
}

function RegistrationFields({ event }: { event: HostEvent }) {
  const participation = event.participationType || 'Both';
  const [teamMode, setTeamMode] = useState<'Solo' | 'Team'>(participation === 'Team' ? 'Team' : 'Solo');
  const fields = event.registrationFields || [];
  return <>
    <h3>Registration Details</h3>
    {fields.map((field) => <label key={field.key}>{field.label}{field.required ? <span className="required-mark"> *</span> : ' (optional)'}
      {field.type === 'textarea' ? <textarea name={field.key} required={field.required} placeholder={field.placeholder} defaultValue={field.defaultValue} maxLength={2000} />
        : field.type === 'select' ? <select name={field.key} required={field.required} defaultValue={field.defaultValue || ''}><option value="">Select an option</option>{(field.options || []).map((option) => <option key={option}>{option}</option>)}</select>
          : field.type === 'checkbox' ? <input name={field.key} type="checkbox" required={field.required} defaultChecked={field.defaultValue === 'true'} />
            : <input name={field.key} type={field.type} required={field.required} placeholder={field.placeholder} defaultValue={field.defaultValue} maxLength={500} />}
      {field.helpText && <small>{field.helpText}</small>}
    </label>)}
    {event.type === 'Hackathon' && <>
      {participation === 'Both' && <label>Participation type<select name="teamChoice" value={teamMode} onChange={(e) => setTeamMode(e.target.value as 'Solo' | 'Team')}><option>Solo</option><option>Team</option></select></label>}
      {participation !== 'Solo' && teamMode === 'Team' && <>
        <label>Team name *<input name="teamName" required maxLength={80} /></label>
        {Array.from({ length: Math.max(0, (event.maxTeamSize || event.teamSize || 4) - 1) }, (_, index) => <div className="team-member-row" key={index}>
          <label>Team member {index + 2}{index < (event.minTeamSize || 2) - 1 ? <span className="required-mark"> *</span> : ' (optional)'}<input name={`teamMember${index + 1}`} required={index < (event.minTeamSize || 2) - 1} placeholder="Full name" /></label>
          <label>Email (optional)<input name={`teamMember${index + 1}Email`} type="email" placeholder="Email address" /></label>
        </div>)}
      </>}
    </>}
    <input type="hidden" name="eventName" value={event.name} />
    <input type="hidden" name="eventCategory" value={event.type} />
  </>;
}
