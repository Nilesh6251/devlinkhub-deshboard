import { useEffect, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Plus,
  Download,
  ChevronLeft,
  ChevronRight,
  Search,
  ArrowUpRight,
  Trash2,
  Check,
  FileBadge,
  Copy,
} from 'lucide-react';
import { BarChart3, CheckCircle2, Clock3, Users } from 'lucide-react';
import {
  dateTime,
  fmt,
  localTime,
  useWorkspace,
  exportPeople,
  message,
  download,
  type Person,
  type Team,
  type Receipt,
  copy,
  eventLink,
} from './model';
import { Blank, Form, Heading, Popup } from './ui';
import { PersonFields, ProjectFields, Confirmation } from './Public';
import { Feed } from './Overview';
import { deleteLocalRegistration, getLocalRegistrations, saveLocalRegistration, updateLocalRegistration, type LocalRegistration } from './localRegistrations';
import { getRegistrationForm } from './formBuilder';
import { StatsGrid } from './Stats';

function Directory({
  columns,
  rows,
  placeholder,
  filter,
}: {
  columns: string[];
  rows: { id: string; search: string; cells: ReactNode[] }[];
  placeholder: string;
  filter?: ReactNode;
}) {
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [page, setPage] = useState(0);
  const results = rows.filter((r) => r.search.toLowerCase().includes(query.trim().toLowerCase()));
  const last = Math.max(0, Math.ceil(results.length / 15) - 1);
  const index = Math.min(page, last);
  return (
    <section className="dl-panel">
      <div className="directory-tools">
        <label>
          <Search />
          <input
            type="search"
            aria-label={placeholder}
            value={query}
            placeholder={placeholder}
            onChange={(e) => {
              setPage(0);
              setQuery(e.target.value);
            }}
          />
        </label>
        {filter}
        <small>{results.length.toLocaleString()} results</small>
      </div>
      {!results.length ? (
        <Blank title={query ? 'No matching results' : 'No entries yet'} />
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.slice(index * 15, index * 15 + 15).map((row) => (
                  <tr key={row.id}>
                    {row.cells.map((cell, i) => (
                      <td key={i}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pager">
            <span>
              Page {index + 1} of {last + 1}
            </span>
            <button
              aria-label="Previous page"
              className="btn"
              disabled={index === 0}
              onClick={() => setPage(index - 1)}
            >
              <ChevronLeft />
            </button>
            <button
              aria-label="Next page"
              className="btn"
              disabled={index === last}
              onClick={() => setPage(index + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export function Participants({ certificates = false }: { certificates?: boolean }) {
  const { current: event, data, mutate, user } = useWorkspace();
  const [selected, setSelected] = useState<Person>();
  const [adding, setAdding] = useState(false);
  const [receipt, setReceipt] = useState<Receipt>();
  const [filter, setFilter] = useState('All participants');
  const [confirm, setConfirm] = useState(false);
  const [localPeople, setLocalPeople] = useState<LocalRegistration[]>(() => getLocalRegistrations(event?.id || ''));
  useEffect(() => {
    if (event) setLocalPeople(getLocalRegistrations(event.id));
  }, [event]);
  const people = [...data.people, ...localPeople.filter((local) => !data.people.some((person) => person.email === local.email))];
  if (!event) return null;
  const configuredEvent = { ...event, registrationFields: getRegistrationForm(event) };
  const teams = new Map(data.teams.map((t) => [t.id, t.name]));
  function close() {
    setAdding(false);
    setSelected(undefined);
    setReceipt(undefined);
    setConfirm(false);
  }
  const rows = people
    .filter(
      (p) => filter === 'All participants' || Boolean(p.checked) === (filter === 'Checked in')
    )
    .map((p) => ({
      id: p.id,
      search: p.name + ' ' + p.email + ' ' + teams.get(p.team || ''),
      cells: [
        <button className="name-cell" onClick={() => setSelected(p)}>
          <b>{p.name}</b>
          <small>{p.email}</small>
        </button>,
        teams.get(p.team || '') || '—',
        fmt(p.created),
        p.checked ? <span className="up">Checked in</span> : 'Registered',
        certificates ? (
          <button className="btn small" onClick={() => setSelected(p)}>
            <FileBadge />
            Certificate
          </button>
        ) : (
          <button
            className="btn small"
            onClick={async () => {
              try {
                await mutate('checkin', { id: p.id, checked: !p.checked });
              } catch (e) {
                toast.error(message(e));
              }
            }}
          >
            {p.checked ? (
              'Undo check-in'
            ) : (
              <>
                <Check />
                Check in
              </>
            )}
          </button>
        ),
      ],
    }));
  return (
    <>
      <Heading title={certificates ? 'Certificates' : 'Participants'}>
        <button className="btn" onClick={() => exportPeople(configuredEvent, data)}>
          <Download />
          Export CSV
        </button>
        {!certificates && (
          <button className="btn primary" onClick={() => setAdding(true)}>
            <Plus />
            Add participant
          </button>
        )}
      </Heading>
      {!certificates && (
        <StatsGrid items={[{ label: 'Total registrations', value: people.length, caption: 'All participants', icon: Users, tone: 'purple', to: '/app/participants' }, { label: 'Confirmed registrations', value: localPeople.filter((p) => p.status === 'Confirmed').length, caption: 'Confirmed', icon: CheckCircle2, tone: 'green' }, { label: 'Pending registrations', value: localPeople.filter((p) => p.status === 'Pending').length, caption: 'Needs review', icon: Clock3, tone: 'amber' }, { label: 'Available seats', value: Math.max(0, event.capacity - localPeople.length), caption: `of ${event.capacity} capacity`, icon: Users, tone: 'blue', progress: event.capacity ? ((event.capacity - localPeople.length) / event.capacity) * 100 : 0 }]} />
      )}
      {certificates && <p>Open a participant’s certificate to print it or save it as a PDF.</p>}
      <Directory
        columns={['Participant', 'Team', 'Registered', 'Status', 'Actions']}
        rows={rows}
        placeholder="Search name, email or team"
        filter={
          <select aria-label="Attendance" onChange={(e) => setFilter(e.target.value)}>
            {['All participants', 'Checked in', 'Not checked in'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        }
      />
      {adding && (
        <Popup title="Add participant" close={close}>
          {receipt ? (
            <Confirmation value={receipt} event={event} />
          ) : (
            <Form
              label="Add participant"
              cancel={close}
              save={async (form) => {
                const local = saveLocalRegistration(event, Object.fromEntries([...form].map(([key, value]) => [key, String(value)])));
                setLocalPeople(getLocalRegistrations(event.id));
                setReceipt({ receipt: local.registrationId });
              }}
            >
              <PersonFields event={event} admin />
            </Form>
          )}
        </Popup>
      )}
      {selected &&
        (certificates ? (
          <Popup title="Certificate" close={close} wide>
            <section className="certificate">
              <FileBadge />
              <h3>Certificate of participation</h3>
              <p>Presented to</p>
              <h1>{selected.name}</h1>
              <p>
                For participating in <b>{event.name}</b>
              </p>
              <p>
                {fmt(event.end)} · {user.name}
              </p>
            </section>
            <button className="btn primary" onClick={() => window.print()}>
              Print / Save PDF
            </button>
          </Popup>
        ) : (
          <Popup title={selected.name} close={close}>
            <div className="dl-results">
              <p>{selected.email}</p>
              {Object.entries(selected.details || {}).map(([key, value]) => (
                <p key={key}>
                  <b>{configuredEvent.registrationFields?.find((field) => field.key === key)?.label || key}:</b>{' '}
                  {value}
                </p>
              ))}
              <p>Registered {dateTime(selected.created)}</p>
              <p>
                {teams.get(selected.team || '') || 'No team'} ·{' '}
                {selected.checked ? 'Checked in' : 'Registered'}
              </p>
              {localPeople.some((person) => person.id === selected.id) && <div className="actions participant-status-actions">
                <button className="btn small" onClick={() => { updateLocalRegistration(event.id, selected.id, { status: 'Confirmed' }); setLocalPeople(getLocalRegistrations(event.id)); toast.success('Registration confirmed'); }}>Confirm</button>
                <button className="btn small" onClick={() => { updateLocalRegistration(event.id, selected.id, { status: 'Pending' }); setLocalPeople(getLocalRegistrations(event.id)); toast.success('Registration marked pending'); }}>Mark pending</button>
              </div>}
            </div>
            {confirm ? (
              <Form
                label="Confirm removal"
                cancel={close}
                save={async () => {
                  if (localPeople.some((person) => person.id === selected.id)) {
                    deleteLocalRegistration(event.id, selected.id);
                    setLocalPeople(getLocalRegistrations(event.id));
                  } else await mutate('remove', { id: selected.id });
                  close();
                }}
              >
                <p>
                  This permanently removes the registration. Removing a team’s last member also
                  deletes its submission and score.
                </p>
              </Form>
            ) : (
              <button className="btn danger" onClick={() => setConfirm(true)}>
                <Trash2 />
                Remove participant
              </button>
            )}
          </Popup>
        ))}
    </>
  );
}

export function Projects({ mode }: { mode: 'Teams' | 'Submissions' | 'Judging' }) {
  const { current, data, mutate } = useWorkspace();
  const [selected, setSelected] = useState<Team>();
  const [score, setScore] = useState(false);
  const [filter, setFilter] = useState('All scores');
  const [view, setView] = useState<'list' | 'grid'>('list');
  const members = new Map<string, Person[]>();
  for (const p of data.people)
    if (p.team) {
      const list = members.get(p.team) ?? [];
      list.push(p);
      members.set(p.team, list);
    }
  const teams = data.teams.filter(
    (t) =>
      (mode === 'Teams' || t.project) &&
      (filter === 'All scores' || (t.score !== null) === (filter === 'Scored'))
  );
  if (mode === 'Judging') teams.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  function open(team: Team, scoring: boolean) {
    setSelected(team);
    setScore(scoring);
  }
  function close() {
    setSelected(undefined);
  }
  const rows = teams.map((t) => ({
    id: t.id,
    search: t.name + ' ' + (t.project ?? ''),
    cells: [
      <button className="name-cell" onClick={() => open(t, mode === 'Judging')}>
        <b>{t.name}</b>
        <small>{members.get(t.id)?.length ?? 0} members</small>
      </button>,
      t.url ? (
        <a className="text-link" href={t.url} rel="noopener noreferrer" target="_blank">
          {t.project}
          <ArrowUpRight />
        </a>
      ) : (
        'Not submitted'
      ),
      t.submitted ? dateTime(t.submitted) : '—',
      t.score === null ? '—' : <b>{t.score}/100</b>,
      <button className="btn small" onClick={() => open(t, mode !== 'Teams')}>
        {mode === 'Teams' ? 'Manage' : t.score === null ? 'Score' : 'Review'}
      </button>,
    ],
  }));
  return (
    <>
      <Heading title={mode}>
        {mode === 'Teams' && <button className="btn primary" onClick={() => toast.info('Create a team by adding a participant with a team name.') }><Plus /> Create team</button>}
        <button className="btn" aria-pressed={view === 'grid'} onClick={() => setView(view === 'grid' ? 'list' : 'grid')}>{view === 'grid' ? 'List view' : 'Grid view'}</button>
        <button
          className="btn"
          onClick={() =>
            download((current?.name || 'event') + '-' + mode, [
              ['Team', 'Project', 'URL', 'Score', 'Notes'],
              ...teams.map((t) => [t.name, t.project, t.url, t.score, t.notes]),
            ])
          }
        >
          <Download />
          Export CSV
        </button>
        {mode === 'Teams' && (
          <Link className="btn primary" to="/app/participants">
            Manage participants
          </Link>
        )}
      </Heading>
      <p>
        {mode === 'Teams'
          ? 'Add a participant with a new team name to create a team. Open a team to manage its project.'
          : mode === 'Judging'
            ? 'Teams are ranked by score. Scoring a submission locks it for editing.'
            : 'Only submitted projects are listed. You can also record a project from Teams.'}
      </p>
      <StatsGrid items={mode === 'Submissions' ? [{ label: 'Total projects', value: teams.filter((t) => t.project).length, caption: 'Projects in workspace', icon: BarChart3, tone: 'purple' }, { label: 'Submitted projects', value: teams.filter((t) => t.submitted).length, caption: 'Submitted', icon: CheckCircle2, tone: 'green', progress: teams.length ? teams.filter((t) => t.submitted).length / teams.length * 100 : 0 }, { label: 'Pending submissions', value: teams.filter((t) => !t.submitted).length, caption: 'Awaiting submission', icon: Clock3, tone: 'amber' }, { label: 'Evaluated projects', value: teams.filter((t) => t.score !== null).length, caption: 'Scored projects', icon: Users, tone: 'blue' }] : [{ label: 'Total teams', value: teams.length, caption: 'Teams formed', icon: Users, tone: 'purple' }, { label: 'Team members', value: teams.reduce((n, t) => n + (members.get(t.id)?.length || 0), 0), caption: 'Registered members', icon: Users, tone: 'green' }, { label: 'Complete teams', value: teams.filter((t) => (members.get(t.id)?.length || 0) >= 2).length, caption: 'Ready to submit', icon: CheckCircle2, tone: 'blue' }, { label: 'Incomplete teams', value: teams.filter((t) => (members.get(t.id)?.length || 0) < 2).length, caption: 'Needs members', icon: Clock3, tone: 'amber' }]} />
      <Directory
        columns={['Team', 'Project', 'Submitted', 'Score', 'Actions']}
        rows={rows}
        placeholder="Search teams or projects"
        filter={
          <select aria-label="Filter by score" onChange={(e) => setFilter(e.target.value)}>
            <option>All scores</option>
            <option>Scored</option>
            <option>Unscored</option>
          </select>
        }
      />
      {selected && (
        <Popup close={close} title={selected.name}>
          <div className="dl-results">
            {members.get(selected.id)?.map((p) => (
              <p key={p.id}>
                <b>{p.name}</b> {p.email}
              </p>
            ))}
          </div>
          {selected.url && (
            <a href={selected.url} rel="noopener noreferrer" target="_blank" className="text-link">
              {selected.project}
              <ArrowUpRight />
            </a>
          )}
          {score || selected.score !== null ? (
            <Form
              label="Save score"
              cancel={close}
              save={async (d) => {
                await mutate('score', {
                  id: selected.id,
                  score: Number(d.get('score')),
                  notes: d.get('notes'),
                });
                close();
                toast.success('Score saved');
              }}
            >
              <label>
                Score out of 100
                <input
                  type="number"
                  min={0}
                  max={100}
                  required
                  name="score"
                  defaultValue={selected.score ?? ''}
                />
              </label>
              <label>
                Private notes
                <textarea name="notes" maxLength={1500} defaultValue={selected.notes ?? ''} />
              </label>
              <small>Saving locks the project for edits. You can still revise the score.</small>
            </Form>
          ) : (
            <Form
              label="Save project"
              cancel={close}
              save={async (d) => {
                await mutate('submit', { id: selected.id, ...Object.fromEntries(d) });
                close();
                toast.success('Project saved');
              }}
            >
              <ProjectFields name={selected.project ?? ''} url={selected.url ?? ''} />
              {selected.project && (
                <button type="button" className="text-link" onClick={() => setScore(true)}>
                  Score this project
                </button>
              )}
            </Form>
          )}
        </Popup>
      )}
    </>
  );
}

export function Posts({ schedule = false }: { schedule?: boolean }) {
  const { current, data, mutate } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [remove, setRemove] = useState('');
  const kind = schedule ? 'schedule' : 'announcement';
  const title = schedule ? 'Add session' : 'New announcement';
  const posts = data.entries.filter((p) => p.kind === kind);
  if (!schedule) posts.reverse();
  if (!current) return null;
  return (
    <>
      <Heading title={schedule ? 'Schedule' : 'Announcements'}>
        {current.published && (
          <button className="btn" onClick={() => copy(eventLink(current))}>
            <Copy />
            Copy event link
          </button>
        )}
        <button className="btn primary" onClick={() => setOpen(true)}>
          <Plus />
          {title}
        </button>
      </Heading>
      <p>
        {schedule
          ? 'Session times are shown in ' + Intl.DateTimeFormat().resolvedOptions().timeZone + '. '
          : ''}
        These updates appear on your public event page when published.
      </p>
      <section className="dl-panel padded">
        {!posts.length ? (
          <Blank title={schedule ? 'No sessions yet' : 'No announcements yet'} />
        ) : (
          posts.map((p) => (
            <article className="post" key={p.id}>
              <button
                className="icon-btn"
                aria-label={'Delete ' + p.title}
                onClick={() => setRemove(p.id)}
              >
                <Trash2 />
              </button>
              <small>{dateTime(p.time)}</small>
              <h3>{p.title}</h3>
              <p className="preserve">{p.body}</p>
            </article>
          ))
        )}
      </section>
      {open && (
        <Popup title={title} close={() => setOpen(false)}>
          <Form
            label={schedule ? 'Add session' : 'Post announcement'}
            cancel={() => setOpen(false)}
            save={async (form) => {
              await mutate(kind, {
                title: form.get('title'),
                body: form.get('body'),
                time: schedule ? new Date(String(form.get('time'))).toISOString() : undefined,
              });
              setOpen(false);
              toast.success('Event page updated');
            }}
          >
            <label>
              Title
              <input required name="title" maxLength={120} />
            </label>
            {schedule && (
              <label>
                Session time
                <input
                  name="time"
                  type="datetime-local"
                  defaultValue={localTime(current.start)}
                  required
                />
              </label>
            )}
            <label>
              Details
              <textarea rows={5} required name="body" maxLength={3000} />
            </label>
          </Form>
        </Popup>
      )}
      {remove && (
        <Popup title="Delete this update?" close={() => setRemove('')}>
          <Form
            label="Delete"
            cancel={() => setRemove('')}
            save={async () => {
              await mutate('removeEntry', { id: remove });
              setRemove('');
            }}
          >
            <p>This will remove it from your event page.</p>
          </Form>
        </Popup>
      )}
    </>
  );
}
export function ActivityPage() {
  const { data } = useWorkspace();
  return (
    <>
      <Heading title="Activity" />
      <section className="dl-panel padded">
        <Feed items={data.activity} />
      </section>
    </>
  );
}
