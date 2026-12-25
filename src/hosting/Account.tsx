import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Archive,
  ArchiveRestore,
  CalendarDays,
  Users,
  Globe,
  ArrowRight,
  Ellipsis,
  Pencil,
  Link2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAppStore } from '@/store/useAppStore';
import { request, useWorkspace, range, copy, eventLink, type HostEvent } from './model';
import { Blank, CreateButton, Dropdown, EventBadge, Form, Heading, Option, Popup } from './ui';
import { clearDemoData, getDemoEvents, loadDemoData, resetDemoData } from './demoData';

export function Events() {
  const { events, edit, choose, refresh } = useWorkspace();
  const navigate = useNavigate();
  const [demoEvents] = useState(() => getDemoEvents());
  const [archive, setArchive] = useState<HostEvent>();
  const [filter, setFilter] = useState('Active');
  const allEvents = [...events, ...demoEvents.filter((demo) => !events.some((event) => event.id === demo.id))];
  const list = allEvents.filter((e) =>
    filter === 'Archived'
      ? e.archived
      : !e.archived && (filter === 'Active' || (filter === 'Published') === e.published)
  );
  function open(e: HostEvent) {
    choose(e.id);
    navigate('/app');
  }
  return (
    <>
      <Heading title="My events">
        <CreateButton />
      </Heading>
      <div className="dl-tabs">
        {['Active', 'Published', 'Drafts', 'Archived'].map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>
      {list.length ? (
        <div className="event-list">
          {list.map((e) => (
              <article key={e.id} className="dl-panel">
              <div className={'event-thumb cover-' + e.cover}>
                <span className="dl-art" />
                <EventBadge event={e} />
              </div>
              <div className="padded">
                <h2>{e.name}</h2>
                <p className="with-icon">
                  <CalendarDays />
                  {range(e)}
                </p>
                <p className="with-icon">
                  <Globe />
                  {e.mode} · {e.type}
                </p>
                <p className="with-icon">
                  <Users />
                  {e.total.toLocaleString()} / {e.capacity.toLocaleString()} registered
                </p>
                <div className="actions">
                  {(e as HostEvent & { isDemo?: boolean }).isDemo ? <span className="dl-badge">Demo preview</span> : e.archived ? (
                    <button className="btn" onClick={() => setArchive(e)}>
                      <ArchiveRestore />
                      Restore as draft
                    </button>
                  ) : (
                    <>
                      <button className="btn" onClick={() => open(e)}>
                        Manage event
                        <ArrowRight />
                      </button>
                      <Dropdown
                        trigger={
                          <button className="btn" aria-label={'Actions for ' + e.name}>
                            <Ellipsis />
                          </button>
                        }
                      >
                        <Option onSelect={() => edit(e)}>
                          <Pencil />
                          Edit event
                        </Option>
                        {e.published && (
                          <Option onSelect={() => copy(eventLink(e))}>
                            <Link2 />
                            Copy link
                          </Option>
                        )}
                        <Option onSelect={() => setArchive(e)}>
                          <Archive />
                          Archive
                        </Option>
                      </Dropdown>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Blank title="No events in this view" />
      )}
      {archive && (
        <Popup
          title={archive.archived ? 'Restore as a draft?' : 'Archive event?'}
          close={() => setArchive(undefined)}
        >
          <Form
            label={archive.archived ? 'Restore' : 'Archive'}
            cancel={() => setArchive(undefined)}
            save={async () => {
              await request('/events/' + archive.id + '/edit', {
                ...archive,
                archived: !archive.archived,
                published: false,
              });
              await refresh();
              setFilter(archive.archived ? 'Drafts' : 'Archived');
              setArchive(undefined);
            }}
          >
            <p>
              {archive.archived
                ? 'You can edit and republish this event.'
                : 'This hides the event page and pauses registration. You can restore it later.'}
            </p>
          </Form>
        </Popup>
      )}
    </>
  );
}

export function Account({ profile = false }: { profile?: boolean }) {
  const { user, refresh } = useWorkspace();
  const theme = useAppStore((s) => s.theme),
    setTheme = useAppStore((s) => s.setTheme);
  const [demoAction, setDemoAction] = useState<'reset' | 'clear' | null>(null);
  return (
    <>
      <Heading title={profile ? 'My profile' : 'Settings'} />
      <div className="account-grid">
        <section className="dl-panel padded">
          <h2>Organizer profile</h2>
          <Form
            save={async (d) => {
              await request('/profile', Object.fromEntries(d));
              await refresh();
              toast.success('Profile saved');
            }}
          >
            <label>
              Full name
              <input name="name" required defaultValue={user.name} maxLength={80} />
            </label>
            {user.email ? (
              <label>
                Email address
                <input disabled value={user.email} />
              </label>
            ) : (
              <p>
                This demo workspace expires after seven days. Create an account for a permanent
                workspace.
              </p>
            )}
          </Form>
        </section>
        {!profile && <section className="dl-panel padded demo-data-panel">
          <h2>Demo data</h2>
          <p>Load fictional, interconnected records for local preview. Demo records are marked and never replace your real records.</p>
          <div className="actions">
            <button className="btn primary" onClick={() => { loadDemoData(); toast.success('Demo data loaded'); }}>Load Demo Data</button>
            <button className="btn" onClick={() => setDemoAction('reset')}>Reset Demo Data</button>
            <button className="btn danger" onClick={() => setDemoAction('clear')}>Clear Demo Data</button>
          </div>
        </section>}
        <section className="dl-panel padded">
          <h2>Appearance</h2>
          <label>
            Theme
            <select value={theme} onChange={(e) => setTheme(e.target.value as typeof theme)}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
          </label>
        </section>
        {user.demo ? (
          <section className="dl-panel padded">
            <h2>Personal workspace</h2>
            <p>Demo data stays separate from your own events.</p>
            <div className="actions">
              <Link to="/signup" className="btn primary">
                Create account
              </Link>
              <Link to="/login" className="btn">
                Log in
              </Link>
            </div>
          </section>
        ) : (
          <section className="dl-panel padded">
            <h2>Change password</h2>
            <Form
              label="Update password"
              save={async (d) => {
                await request('/password', Object.fromEntries(d));
                toast.success('Password updated. Other sessions have ended.');
              }}
            >
              <label>
                Current password
                <input required type="password" autoComplete="current-password" name="current" />
              </label>
              <label>
                New password
                <input
                  autoComplete="new-password"
                  required
                  type="password"
                  minLength={10}
                  maxLength={128}
                  name="password"
                />
              </label>
            </Form>
          </section>
        )}
      </div>
      {demoAction && <Popup title={`${demoAction === 'reset' ? 'Reset' : 'Clear'} demo data?`} close={() => setDemoAction(null)}><p>{demoAction === 'reset' ? 'This will replace only existing demo records with the standard preview dataset.' : 'This will remove only records marked as demo. Real records will remain unchanged.'}</p><div className="popup-actions"><button className="btn" onClick={() => setDemoAction(null)}>Cancel</button><button className="btn danger" onClick={() => { if (demoAction === 'reset') resetDemoData(); else clearDemoData(); setDemoAction(null); toast.success(`Demo data ${demoAction === 'reset' ? 'reset' : 'cleared'}`); }}>Confirm</button></div></Popup>}
    </>
  );
}

export function Help() {
  const { user } = useWorkspace();
  return (
    <>
      <Heading title="Help center" />
      <div className="dl-panel padded help-copy">
        <h2>Hosting an event</h2>
        <h3>1. Set the date and format</h3>
        <p>
          Choose Create event, enter the details, then save a private draft or publish immediately.
          Switch between events from the top bar.
        </p>
        <h3>2. Share the event page</h3>
        <p>
          Copy the link on your dashboard. Sessions and announcements appear there. Edit the event
          to pause registration or unpublish it.
        </p>
        <h3>3. Manage participants</h3>
        <p>
          Use Participants to check people in and export the roster. For hackathons, each team can
          share its invite code and submit a project with its private link. Organizers can record
          projects from Teams and score them in Judging.
        </p>
        <h3>4. Wrap up</h3>
        <p>
          Save certificates as PDFs and export your analytics. Archive past events from My events to
          hide the public page while keeping your records.
        </p>
        <h3>Keyboard shortcuts</h3>
        <p>Use the search bar to find events, pages, people, or teams.</p>
        {user.demo && (
          <>
            <h3>Sample tools</h3>
            <p>
              These additional examples use separate, fixed sample data. Changes in them do not
              affect your events.
            </p>
            <div className="actions">
              {Object.entries(examples).map(([path, label]) => (
                <Link key={path} className="text-link" to={'/app/examples/' + path}>
                  {label}
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
const examples = {
  mentors: 'Mentors',
  evaluators: 'Evaluators',
  timeline: 'Form builder',
  'action-center': 'Team board',
  pulse: 'Build pulse',
  'demo-day': 'Demo day',
  communications: 'Campaigns',
  report: 'Event report',
  analytics: 'Audience map',
};
