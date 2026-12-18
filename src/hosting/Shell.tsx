import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  LayoutDashboard,
  CalendarDays,
  ChartNoAxesCombined,
  Users,
  UsersRound,
  FolderGit2,
  Gavel,
  CalendarClock,
  Megaphone,
  Award,
  Settings,
  HelpCircle,
  PanelLeft,
  ChevronRight,
  Search,
  Moon,
  Sun,
  Bell,
  ChevronDown,
  Check,
  Plus,
  LogOut,
  UserRound,
  Menu,
  ChevronsUpDown,
  ArrowRight,
  Activity,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useGlobalShortcuts } from '@/hooks/useGlobalShortcuts';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import {
  request,
  Workspace,
  useWorkspace,
  ApiError,
  message,
  type Session,
  type Details,
  type HostEvent,
} from './model';
import { Avatar, Blank, Brand, CreateButton, Dropdown, Option, Popup } from './ui';
import { EventEditor } from './EventEditor';

const links = [
  { path: '', label: 'Dashboard', icon: LayoutDashboard },
  { path: 'events', label: 'My events', icon: CalendarDays },
  { path: 'analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  { path: 'participants', label: 'Participants', icon: Users },
  { path: 'teams', label: 'Teams', icon: UsersRound, hack: true },
  { path: 'submissions', label: 'Submissions', icon: FolderGit2, hack: true },
  { path: 'judging', label: 'Judging', icon: Gavel, hack: true },
  { path: 'schedule', label: 'Schedule', icon: CalendarClock },
  { path: 'announcements', label: 'Announcements', icon: Megaphone },
  { path: 'certificates', label: 'Certificates', icon: Award },
  { path: 'settings', label: 'Settings', icon: Settings },
  { path: 'help', label: 'Help center', icon: HelpCircle },
  { path: 'activity', label: 'Activity', icon: Activity },
];
const destination = (path: string) => (path ? '/app/' + path : '/app');
const fallback: Details = { activity: [], views: [], people: [], teams: [], entries: [] };
function Navigation({ dismiss }: { dismiss?: () => void }) {
  const { current, events, user, logout } = useWorkspace();
  function group(start: number, end: number) {
    return links
      .slice(start, end)
      .filter((item) => !item.hack || !current || current.type === 'Hackathon')
      .map(({ label, path, icon: Icon }) => (
        <NavLink key={label} to={destination(path)} end title={label} onClick={dismiss}>
          <Icon />
          <span>{label}</span>
          {path === 'events' && <small>{events.filter((e) => !e.archived).length}</small>}
        </NavLink>
      ));
  }
  return (
    <div className="dl-navigation">
      {!dismiss && (
        <div className="brand-bar">
          <Brand />
        </div>
      )}
      <nav aria-label="Organizer navigation">
        <h3>Workspace</h3>
        {group(0, 3)}
        <h3>Event management</h3>
        {group(3, 10)}
        <div className="nav-bottom">{group(10, 12)}</div>
      </nav>
      <Dropdown
        align="start"
        trigger={
          <button className="user-panel" aria-label="User menu">
            <Avatar name={user.name} demo={user.demo} />
            <span>
              <b>{user.name}</b>
              <small>{user.demo ? 'Demo organizer' : 'Organizer'}</small>
            </span>
            <ChevronsUpDown />
          </button>
        }
      >
        <Option asChild>
          <Link to="/app/profile" onClick={dismiss}>
            <UserRound />
            My profile
          </Link>
        </Option>
        <Option asChild>
          <Link to="/app/settings" onClick={dismiss}>
            <Settings />
            Account settings
          </Link>
        </Option>
        {user.demo && (
          <Option asChild>
            <Link to="/signup" onClick={dismiss}>
              <Plus />
              Create a real account
            </Link>
          </Option>
        )}
        <Option
          onSelect={() => {
            dismiss?.();
            void logout().catch((e) => toast.error(message(e)));
          }}
        >
          <LogOut />
          Log out
        </Option>
      </Dropdown>
    </div>
  );
}
function Finder({ close }: { close: () => void }) {
  const { events, choose, current, data } = useWorkspace();
  const [term, setTerm] = useState('');
  const navigate = useNavigate();
  const entries = [
    ...links
      .filter((l) => !l.hack || current?.type === 'Hackathon')
      .map((l) => ({ label: l.label, note: 'Page', go: () => navigate(destination(l.path)) })),
    ...events
      .filter((e) => !e.archived)
      .map((e) => ({
        label: e.name,
        note: e.type,
        go: () => {
          choose(e.id);
          navigate('/app');
        },
      })),
    ...data.people.map((p) => ({
      label: p.name,
      note: p.email,
      go: () => navigate('/app/participants?q=' + encodeURIComponent(p.email)),
    })),
    ...data.teams.map((t) => ({
      label: t.name,
      note: t.project || 'Team',
      go: () => navigate('/app/teams?q=' + encodeURIComponent(t.name)),
    })),
  ]
    .filter((v) => (v.label + ' ' + v.note).toLowerCase().includes(term.trim().toLowerCase()))
    .slice(0, 9);
  return (
    <Popup title="Search workspace" close={close}>
      <input
        type="search"
        aria-label="Search workspace"
        placeholder="Search events, pages, people or teams"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && entries.length) {
            entries[0].go();
            close();
          }
        }}
      />
      <div className="dl-results">
        {entries.map(({ label, note, go }, i) => (
          <button
            key={i}
            onClick={() => {
              go();
              close();
            }}
          >
            <b>{label}</b>
            <small>{note}</small>
          </button>
        ))}
        {!entries.length && <Blank title="No results" />}
      </div>
    </Popup>
  );
}
function Header({ toggle, open }: { toggle: () => void; open: () => void }) {
  const { user, current, choose, events, edit, data } = useWorkspace();
  const navigate = useNavigate();
  const [modal, setModal] = useState('');
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const dark =
    theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  const close = () => setModal('');
  const search = () => setModal('search');
  const key = 'seen-' + user.id + '-' + current?.id;
  const [read, setRead] = useState('');
  const latest = data.activity[0]?.id;
  useGlobalShortcuts({
    onToggleCommandPalette: () => (modal ? close() : search()),
    onOpenCommandPalette: search,
    onToggleCopilot: search,
    onToggleShortcuts: () => setModal('shortcuts'),
    onNavigateDashboard: () => navigate('/app'),
    onNavigateAnalytics: () => navigate('/app/analytics'),
    onNavigatePulse: () => navigate('/app/activity'),
  });
  return (
    <header className="dl-header">
      <button className="icon-btn sidebar-control" aria-label="Toggle sidebar" onClick={toggle}>
        <PanelLeft />
      </button>
      <button className="icon-btn mobile-control" aria-label="Open navigation" onClick={open}>
        <Menu />
      </button>
      <i />
      <Dropdown
        align="start"
        trigger={
          <button className="switcher">
            {current ? (
              <span className={'cover-' + current.cover}>
                <span className="dl-art" />
              </span>
            ) : (
              <CalendarDays />
            )}
            <b>{current?.name || 'Organizer workspace'}</b>
            <ChevronDown />
          </button>
        }
      >
        {events
          .filter((e) => !e.archived)
          .map((e) => (
            <Option
              key={e.id}
              onSelect={() => {
                choose(e.id);
                navigate('/app');
              }}
            >
              {e.name}
              {current?.id === e.id && <Check />}
            </Option>
          ))}
        <Option asChild>
          <Link to="/app/events">
            <CalendarDays />
            All events
          </Link>
        </Option>
        <Option onSelect={() => edit()}>
          <Plus />
          Create event
        </Option>
      </Dropdown>
      <div className="header-tools">
        <button className="search-trigger" aria-label="Search" onClick={search}>
          <Search />
          <span>Search anything...</span>
          <kbd>⌘ K</kbd>
        </button>
        <button
          title={dark ? 'Light mode' : 'Dark mode'}
          aria-label="Toggle theme"
          className="icon-btn"
          onClick={() => setTheme(dark ? 'light' : 'dark')}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
        <button
          title="Notifications"
          aria-label="Notifications"
          className="icon-btn"
          onClick={() => {
            setModal('notifications');
            localStorage.setItem(key, latest || '');
            setRead(latest || '');
          }}
        >
          <Bell />
          {latest && latest !== read && latest !== localStorage.getItem(key) && <i />}
        </button>
      </div>
      {modal === 'search' && <Finder close={close} />}
      {modal === 'notifications' && (
        <Popup title="Notifications" close={close}>
          <div className="dl-results">
            {data.activity.slice(0, 6).map((a) => (
              <p key={a.id}>
                <b>{a.title}</b> {a.body}
              </p>
            ))}
            {!latest ? (
              <Blank title="You're all caught up" />
            ) : (
              <Link className="text-link" to="/app/activity" onClick={close}>
                View all activity
                <ArrowRight />
              </Link>
            )}
          </div>
        </Popup>
      )}
      {modal === 'shortcuts' && (
        <Popup title="Keyboard shortcuts" close={close}>
          <div className="dl-results">
            <p>Ctrl or ⌘ + K &nbsp; Search workspace</p>
            <p>G then D &nbsp; Dashboard</p>
            <p>G then A &nbsp; Analytics</p>
            <p>G then P &nbsp; Activity</p>
            <p>Esc &nbsp; Close dialog</p>
          </div>
        </Popup>
      )}
    </header>
  );
}

export function Shell({ session }: { session: Session }) {
  const location = useLocation();
  const navigate = useNavigate();
  const client = useQueryClient();
  const user = session.user;
  const key = 'dl-event-' + user?.id;
  const [selected, setSelected] = useState(() => localStorage.getItem(key));
  const active = session.events.filter((e) => !e.archived);
  const current = active.find((e) => e.id === selected) ?? active[0];
  const [editor, setEditor] = useState<{ event?: HostEvent } | null>(null);
  const [drawer, setDrawer] = useState(false);
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggle = useAppStore((s) => s.toggleSidebar);
  const eventPath = '/events/' + current?.id;
  const details = useQuery({
    queryKey: ['event', user?.id, current?.id],
    queryFn: () => request<Details>(eventPath),
    enabled: !!current,
    refetchInterval: 30000,
    retry: false,
  });
  const page = location.pathname.split('/')[2] || '';
  const pageInfo = links.find((l) => l.path === page);
  useEffect(() => {
    document.title = (pageInfo?.label || 'Organizer') + ' · DevLinkHub';
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
  }, [pageInfo, current?.id]);
  const expired = details.error instanceof ApiError && details.error.status === 401;
  useEffect(() => {
    if (expired) void client.invalidateQueries({ queryKey: ['session'] });
  }, [client, expired]);
  if (expired && user)
    return (
      <p role="status" className="p-8">
        Checking your session…
      </p>
    );
  if (!user)
    return (
      <Navigate
        to={'/login?redirect=' + encodeURIComponent(location.pathname + location.search)}
        replace
      />
    );
  function choose(id: string) {
    setSelected(id);
    localStorage.setItem(key, id);
  }
  async function refresh() {
    await Promise.all([
      client.invalidateQueries({ queryKey: ['session'] }),
      client.invalidateQueries({ queryKey: ['event', user?.id, current?.id] }),
    ]);
  }
  async function mutate<T>(action: string, data: unknown) {
    const result = await request<T>(eventPath + '/' + action, data);
    await refresh();
    return result;
  }
  async function logout() {
    const session = await request<Session>('/logout', {});
    client.removeQueries({ queryKey: ['event'] });
    client.setQueryData(['session'], session);
    sessionStorage.setItem('dl-logged-out', '1');
    navigate('/login', { replace: true });
  }
  const global = ['events', 'profile', 'settings', 'help', 'examples'].includes(page);
  return (
    <Workspace.Provider
      value={{
        user,
        events: session.events,
        current,
        data: details.data ?? fallback,
        choose,
        edit: (event) => setEditor({ event }),
        refresh,
        mutate,
        logout,
      }}
    >
      <div className={'dl dl-shell ' + (collapsed ? 'mini' : '')}>
        <a href="#content" className="skip">
          Skip to content
        </a>
        <aside>
          <Navigation />
        </aside>
        <div className="dl-body">
          <Header toggle={toggle} open={() => setDrawer(true)} />
          <main
            className="dl-main"
            id="content"
            key={location.pathname + location.search + (global ? '' : current?.id)}
          >
            <ErrorBoundary resetKey={location.pathname}>
              <Suspense fallback={<p role="status">Loading…</p>}>
                {!global && current && details.isPending ? (
                  <p role="status">Loading event…</p>
                ) : !global && current && details.error ? (
                  <Blank title="Could not refresh this event">
                    <button className="btn" onClick={() => details.refetch()}>
                      Retry
                    </button>
                  </Blank>
                ) : !global && !current && page !== '' ? (
                  <Blank title="Create or restore an event first">
                    <CreateButton />
                    <Link to="/app/events" className="text-link">
                      My events
                      <ChevronRight />
                    </Link>
                  </Blank>
                ) : pageInfo?.hack && current?.type !== 'Hackathon' ? (
                  <Navigate to="/app" replace />
                ) : (
                  <Outlet />
                )}
              </Suspense>
            </ErrorBoundary>
          </main>
        </div>
        {drawer && (
          <Popup title="DevLinkHub" close={() => setDrawer(false)}>
            <Navigation dismiss={() => setDrawer(false)} />
          </Popup>
        )}
        {editor && <EventEditor event={editor.event} close={() => setEditor(null)} />}
      </div>
    </Workspace.Provider>
  );
}
