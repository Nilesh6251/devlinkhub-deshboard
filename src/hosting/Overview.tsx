import { useState, useId } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UsersRound,
  FolderGit2,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  ChevronDown,
  Download,
  UserPlus,
  Send,
  Megaphone,
  Trophy,
  ClipboardCheck,
  CalendarCheck,
  CheckCheck,
  Globe,
} from 'lucide-react';
import { formatDistanceToNowStrict } from 'date-fns';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { download, exportPeople, fmt, useWorkspace, type Entry, type Details } from './model';
import { Blank, CreateButton, Dropdown, EventBanner, Heading, Option } from './ui';

function days(data: Details) {
  const today = new Date().setUTCHours(0, 0, 0, 0);
  const daily = Array.from({ length: 60 }, (_, i) => {
    const date = new Date(today + (i - 59) * 86400000);
    return {
      label: fmt(+date, { day: 'numeric', month: 'short', timeZone: 'UTC' }),
      date: date.toISOString().slice(0, 10),
      registrations: 0,
      teams: 0,
      submissions: 0,
      views: 0,
      checked: 0,
    };
  });
  const bucket = (time: number) => daily[59 + Math.floor((time - today) / 86400000)];
  for (const p of data.people) {
    const d = bucket(p.created);
    if (d) {
      d.registrations++;
      d.checked += p.checked;
    }
  }
  for (const t of data.teams) {
    const d = bucket(t.created);
    if (d) d.teams++;
    const s = t.submitted && bucket(t.submitted);
    if (s) s.submissions++;
  }
  for (const v of data.views) {
    const d = daily.find((d) => d.date === v.date);
    if (d) d.views = v.count;
  }
  return daily;
}
type Days = ReturnType<typeof days>;
const num = (n: number) => n.toLocaleString('en-US');

function Sparkline({ series }: { series: number[] }) {
  const id = useId();
  const low = Math.min(...series),
    spread = Math.max(...series) - low || 1;
  const points = series.map((v, i) => [
    i * (100 / (series.length - 1)),
    36 - ((v - low) / spread) * 32,
  ]);
  let path = 'M' + points[0].join(' ');
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i],
      [px, py] = points[i - 1];
    path += ' C' + (px + 4) + ' ' + py + ' ' + (x - 4) + ' ' + y + ' ' + x + ' ' + y;
  }
  return (
    <svg className="dl-spark" viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".22" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
        </linearGradient>
      </defs>
      <path d={path + ' L100 44 H0 Z'} fill={'url(#' + id + ')'} />
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Stats({ daily }: { daily: Days }) {
  const { data, current } = useWorkspace();
  const hack = current?.type === 'Hackathon';
  const stats = [
    {
      title: 'Total registrations',
      key: 'registrations',
      value: data.people.length,
      icon: Users,
      path: 'participants',
    },
    ...(hack
      ? ([
          {
            title: 'Teams formed',
            key: 'teams',
            value: data.teams.length,
            icon: UsersRound,
            path: 'teams',
          },
          {
            title: 'Submissions',
            key: 'submissions',
            value: data.teams.filter((t) => t.submitted).length,
            icon: FolderGit2,
            path: 'submissions',
          },
        ] as const)
      : ([
          {
            title: 'Checked in',
            key: 'checked',
            value: data.people.filter((p) => p.checked).length,
            icon: ClipboardCheck,
            path: 'participants',
          },
        ] as const)),
    {
      title: 'Event page views',
      key: 'views',
      value: data.views.reduce((n, v) => n + v.count, 0),
      icon: Eye,
      path: 'analytics',
    },
  ] as const;
  return (
    <div className={'dl-stats ' + (!hack ? 'three' : '')}>
      {stats.map(({ key, title, value, icon: Icon, path }) => {
        const series = daily.slice(-14).map((d) => d[key]);
        const total = (v: number[]) => v.reduce((n, i) => n + i, 0);
        const before = total(series.slice(0, 7)),
          now = total(series.slice(7));
        const growth = before ? Math.round(((now - before) * 1000) / before) / 10 : null;
        return (
          <Link className={'dl-panel dl-stat ' + key} to={'/app/' + path} key={key}>
            <div className="stat-label">
              <span className="stat-icon">
                <Icon />
              </span>
              {title}
            </div>
            <strong>{num(value)}</strong>
            <div className="stat-foot">
              {growth !== null ? (
                <span className={growth < 0 ? 'down' : 'up'}>
                  {growth < 0 ? <ArrowDownRight /> : <ArrowUpRight />}
                  {Math.abs(growth)}%
                </span>
              ) : (
                <span className="up">+{now}</span>
              )}
              {growth === null ? 'this week' : 'vs last week'}
            </div>
            <Sparkline series={series} />
          </Link>
        );
      })}
    </div>
  );
}
function Trends({ daily }: { daily: Days }) {
  const [period, setPeriod] = useState(14);
  const id = useId();
  const rows = daily
    .slice(-period)
    .map((d, i) => ({ ...d, previous: daily[daily.length - 2 * period + i].registrations }));
  return (
    <section className="dl-panel trends">
      <div className="panel-title">
        <h2>Registration trends</h2>
        <Dropdown
          trigger={
            <button className="btn small">
              Last {period} days <ChevronDown />
            </button>
          }
        >
          {[7, 14, 30].map((n) => (
            <Option key={n} onSelect={() => setPeriod(n)}>
              Last {n} days
            </Option>
          ))}
        </Dropdown>
      </div>
      <div className="chart-key">
        <span>Current period</span>
        <span>Previous period</span>
      </div>
      <div className="chart-area" aria-label="Daily registrations, current and previous periods">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={rows}
            margin={{ top: 10, right: 13, left: 0, bottom: 0 }}
            accessibilityLayer
          >
            <defs>
              <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="var(--accent)" stopOpacity={0.23} />
                <stop offset="1" stopColor="var(--accent)" stopOpacity={0.015} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 4" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              minTickGap={24}
              interval="equidistantPreserveStart"
              tickMargin={11}
              tick={{ fontSize: 11, fill: 'var(--muted)' }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={36}
              tickMargin={10}
              allowDecimals={false}
              tick={{ fontSize: 11, fill: 'var(--muted)' }}
            />
            <Tooltip
              isAnimationActive={false}
              cursor={{ stroke: 'var(--muted)', strokeDasharray: '4 3' }}
              contentStyle={{
                background: 'var(--paper)',
                border: '1px solid var(--line)',
                borderRadius: '9px',
                fontSize: 12,
              }}
            />
            <Area
              dataKey="previous"
              name="Previous period"
              type="monotone"
              isAnimationActive={false}
              fill="none"
              stroke="var(--comparison)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />
            <Area
              dataKey="registrations"
              name="Current period"
              type="monotone"
              isAnimationActive={false}
              stroke="var(--accent)"
              strokeWidth={2.7}
              fill={'url(#' + id + ')'}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

const icons: Record<string, typeof UserPlus> = {
  registration: UserPlus,
  team: UsersRound,
  submission: Send,
  post: Megaphone,
  score: Trophy,
  checkin: CheckCheck,
  update: CalendarCheck,
};
export function Feed({ items, limit }: { items: Entry[]; limit?: number }) {
  return (
    <div className="dl-feed">
      {items.length === 0 ? (
        <Blank title="No activity yet" />
      ) : (
        items.slice(0, limit).map((a) => {
          const Icon = icons[a.kind] ?? Globe;
          const ago = formatDistanceToNowStrict(a.time).replace(
            / (seconds?|minutes?|hours?|days?)$/,
            (_, unit: string) => unit[0]
          );
          return (
            <div key={a.id} className={'feed-item ' + a.kind}>
              <span className="stat-icon">
                <Icon />
              </span>
              <p>
                <b>{a.title}</b> {a.body}
              </p>
              <time title={new Date(a.time).toLocaleString()}>{ago} ago</time>
            </div>
          );
        })
      )}
    </div>
  );
}

export function Overview({ analytics = false }: { analytics?: boolean }) {
  const { current, data } = useWorkspace();
  const daily = days(data);
  if (!current)
    return (
      <>
        <Heading title="Dashboard" />
        <section className="dl-hero empty-hero">
          <div className="dl-art" />
          <div className="hero-content">
            <h2>Host your first event</h2>
            <p>Set a date, publish a registration page and invite your community.</p>
            <CreateButton />
          </div>
        </section>
      </>
    );
  function report() {
    download(current!.name + '-activity', [
      ['Date (UTC)', 'Registrations', 'Teams', 'Submissions', 'Page views'],
      ...daily.map((d) => [d.date, d.registrations, d.teams, d.submissions, d.views]),
    ]);
  }
  return (
    <>
      <Heading title={analytics ? 'Analytics' : 'Dashboard'}>
        <Dropdown
          trigger={
            <button className="btn export-btn">
              <Download />
              Export
              <ChevronDown />
            </button>
          }
        >
          <Option onSelect={() => exportPeople(current, data)}>Participants CSV</Option>
          <Option onSelect={report}>Activity CSV · 60 days</Option>
          <Option onSelect={() => window.print()}>Print report</Option>
        </Dropdown>
        <CreateButton />
      </Heading>
      {!analytics && <EventBanner event={current} />}
      <Stats daily={daily} />
      <div className="dl-pair">
        <Trends daily={daily} />
        <section className="dl-panel recent">
          <div className="panel-title">
            <h2>Recent activity</h2>
            <Link to="/app/activity" className="text-link">
              View all
              <ArrowRight />
            </Link>
          </div>
          <Feed items={data.activity} limit={5} />
        </section>
      </div>
      {analytics && (
        <section className="dl-panel padded">
          <h2>{current.name}</h2>
          {[
            ['Capacity filled', data.people.length, current.capacity],
            ['Checked in', data.people.filter((p) => p.checked).length, data.people.length],
            ...(current.type === 'Hackathon'
              ? [
                  [
                    'Teams submitted',
                    data.teams.filter((t) => t.project).length,
                    data.teams.length,
                  ],
                  [
                    'Submissions scored',
                    data.teams.filter((t) => t.score !== null).length,
                    data.teams.filter((t) => t.project).length,
                  ],
                ]
              : []),
          ].map(([label, n, max]) => (
            <div key={label} className="progress-row">
              <span>{label}</span>
              <progress value={Number(n)} max={Number(max) || 1} />
              <b>
                {n} / {max}
              </b>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
