import { scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { z } from 'zod';
import { database, day, id, digest, token } from './database.mjs';
import { populateDemo } from './demo.mjs';

const derive = promisify(scrypt);
const line = (max) => z.string().trim().min(1).max(max);
const email = z.string().trim().toLowerCase().max(254).email();
const password = z.string().min(10).max(128);
const date = z.iso.datetime();
const field = z.object({
  key: z.enum(['phone', 'college', 'course', 'year', 'city', 'github', 'linkedin', 'dietary', 'accessibility']),
  label: line(80),
  type: z.enum(['text', 'email', 'tel', 'url', 'number']),
  required: z.boolean(),
  placeholder: z.string().max(120).optional(),
});
const eventForm = z.object({
  name: line(90),
  type: z.enum(['Hackathon', 'Workshop', 'Meetup', 'Conference', 'Event']),
  start: date,
  end: date,
  registrationEnd: date.nullable().optional(),
  mode: z.enum(['Online', 'In person', 'Hybrid']),
  location: z.string().trim().max(200),
  description: z.string().trim().max(5000),
  capacity: z.int().min(1).max(100000),
  teamSize: z.int().min(1).max(20),
  cover: z.int().min(0).max(4),
  published: z.boolean(),
  closed: z.boolean(),
  archived: z.boolean(),
  registrationFields: z.array(field).max(9).default([]),
});
const person = z.object({
  name: line(90),
  email,
  team: z.string().trim().max(80).default(''),
  code: z.string().trim().max(100).default(''),
});
const project = z.object({ project: line(120), url: z.url({ protocol: /^https$/ }).max(2000) });
const key = z.object({ id: z.uuid() });
const error = (status, message) => {
  throw Object.assign(new Error(message), { status });
};
const missing = () => error(404, 'This item is unavailable.');
const conflict = (message) => error(409, message);

async function hashPassword(value, salt = token()) {
  const hash = await derive(value, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 });
  return salt + '.' + hash.toString('hex');
}
async function verify(value, stored) {
  const hash = await hashPassword(value, stored?.split('.')[0]);
  if (!stored || !timingSafeEqual(Buffer.from(stored), Buffer.from(hash)))
    error(401, 'Email or password is incorrect.');
}

async function read(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    error(415, 'Expected JSON.');
  const parts = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size > 40000) error(413, 'Request is too large.');
    parts.push(part);
  }
  try {
    return z.record(z.string(), z.unknown()).parse(JSON.parse(Buffer.concat(parts).toString()));
  } catch {
    error(400, 'Invalid JSON request.');
  }
}

export function createApi({
  filename = process.env.DLH_DB || '.devlinkhub/events.sqlite',
  demo = false,
  secure = false,
  origin = process.env.DLH_ORIGIN,
} = {}) {
  const db = database(filename);
  const rates = new Map();
  const cookie = secure ? '__Host-dlh' : 'dlh';
  function setCookie(res, value) {
    res.setHeader(
      'Set-Cookie',
      cookie +
        '=' +
        value +
        '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' +
        (value ? 604800 : 0) +
        (secure ? '; Secure' : '')
    );
  }
  function session(account) {
    return {
      demoEnabled: demo,
      user: account
        ? { id: account.id, email: account.email, name: account.name, demo: !account.email }
        : null,
      events: account ? db.events(account.id) : [],
    };
  }
  function startSession(res, account, old) {
    const secret = token();
    db.run('DELETE FROM sessions WHERE hash=? OR expires<=?', old, Date.now());
    db.run('DELETE FROM accounts WHERE email IS NULL AND created<?', Date.now() - 7 * day);
    db.run('INSERT INTO sessions VALUES(?,?,?)', digest(secret), account.id, Date.now() + 7 * day);
    setCookie(res, secret);
    return session(account);
  }
  function saveEvent(owner, data, event) {
    const form = eventForm.parse(data);
    const start = Date.parse(form.start);
    const end = Date.parse(form.end);
    const registrationEnd = form.registrationEnd ? Date.parse(form.registrationEnd) : null;
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start)
      error(400, 'End time must be after start time.');
    if (registrationEnd !== null && (!Number.isFinite(registrationEnd) || registrationEnd > end))
      error(400, 'Registration end must be on or before the event end.');
    if (form.mode !== 'Online' && !form.location) error(400, 'Add the event venue.');
    if (form.archived) form.published = false;
    if (event) {
      const counts = db.one(
        'SELECT count(*) AS total,count(team) AS members FROM people WHERE event=?',
        event
      );
      if (counts.total > form.capacity)
        conflict('Capacity cannot be below the registration count.');
      if (form.type !== 'Hackathon' && db.one('SELECT id FROM teams WHERE event=?', event))
        conflict('This hackathon already has teams.');
      if (
        db.one(
          'SELECT team FROM people WHERE event=? AND team IS NOT NULL GROUP BY team HAVING count(*)>?',
          event,
          form.teamSize
        )
      )
        conflict('An existing team exceeds this size.');
      db.run('UPDATE events SET details=? WHERE id=?', JSON.stringify(form), event);
    } else {
      event = id();
      db.run('INSERT INTO events VALUES(?,?,?,?)', event, owner, JSON.stringify(form), Date.now());
    }
    db.entry(
      event,
      'update',
      form.name,
      form.archived
        ? 'was archived'
        : form.published
          ? 'was published or updated'
          : 'was saved as a draft'
    );
    return { id: event };
  }
  function register(event, form, input, publicRequest) {
    const data = person.parse(input);
    const details = {};
    for (const field of form.registrationFields || []) {
      const value = String(input[field.key] ?? '').trim();
      if (field.required && !value) error(400, `${field.label} is required.`);
      if (value.length > 500) error(400, `${field.label} is too long.`);
      if (value) details[field.key] = value;
    }
    const registrationEnd = form.registrationEnd ? Date.parse(form.registrationEnd) : null;
    if (
      publicRequest &&
      (form.closed ||
        Date.parse(form.end) <= Date.now() ||
        (registrationEnd !== null && registrationEnd <= Date.now()))
    )
      conflict('Registration is closed.');
    if (db.one('SELECT count(*) AS n FROM people WHERE event=?', event).n >= form.capacity)
      conflict('This event has reached capacity.');
    if (db.one('SELECT id FROM people WHERE event=? AND email=?', event, data.email))
      conflict('This email is already registered.');
    let team = null;
    if (data.code || data.team) {
      if (form.type !== 'Hackathon') error(400, 'Teams are only available for hackathons.');
      team = data.code
        ? db.one('SELECT * FROM teams WHERE event=? AND code=?', event, data.code)
        : db.one('SELECT * FROM teams WHERE event=? AND name=?', event, data.team);
      if (data.code && !team) error(400, 'Check the team invite code.');
      if (team && publicRequest && !data.code)
        conflict('Team name taken. Join with an invite code or choose another name.');
      if (!team) {
        team = { id: id(), name: data.team, code: id() };
        db.run(
          'INSERT INTO teams(id,event,name,code,created) VALUES(?,?,?,?,?)',
          team.id,
          event,
          team.name,
          team.code,
          Date.now()
        );
        db.entry(event, 'team', team.name, 'formed a new team');
      }
      if (db.one('SELECT count(*) AS n FROM people WHERE team=?', team.id).n >= form.teamSize)
        conflict('This team is full.');
    }
    const receipt = token();
    db.run(
      'INSERT INTO people(id,event,name,email,team,created,checked,details,receipt) VALUES(?,?,?,?,?,?,0,?,?)',
      id(),
      event,
      data.name,
      data.email,
      team?.id ?? null,
      Date.now(),
      JSON.stringify(details),
      digest(receipt)
    );
    db.entry(event, 'registration', data.name, 'registered for the event');
    return { receipt, invite: team?.code };
  }
  function submit(event, team, data) {
    const p = project.parse(data);
    if (team.score !== null) conflict('This project has already been scored.');
    db.run(
      'UPDATE teams SET project=?,url=?,submitted=? WHERE id=?',
      p.project,
      p.url,
      Date.now(),
      team.id
    );
    db.entry(event, 'submission', team.name, 'submitted ' + p.project);
    return { ok: true };
  }
  function publicEvent(event, action, body) {
    const row = db.one('SELECT details FROM events WHERE id=?', event);
    if (!row) missing();
    const form = JSON.parse(row.details);
    if (!form.published || form.archived) missing();
    if (action === 'view') {
      db.view(event);
      return { ok: true };
    }
    if (action === 'register') return register(event, form, body, true);
    if (action === 'submit') {
      if (form.type !== 'Hackathon' || Date.parse(form.end) <= Date.now())
        conflict('Submissions are closed.');
      const team = db.one(
        'SELECT t.* FROM teams t JOIN people p ON p.team=t.id WHERE p.event=? AND receipt=?',
        event,
        digest(line(64).parse(body.receipt))
      );
      if (!team) error(403, 'Use the private link from your team registration.');
      return submit(event, team, body);
    }
    if (action) missing();
    return {
      event: {
        ...form,
        id: event,
        total: db.one('SELECT count(*) AS n FROM people WHERE event=?', event).n,
      },
      entries: db.all(
        "SELECT id,title,body,kind,time FROM entries WHERE event=? AND kind IN ('schedule','announcement') ORDER BY time",
        event
      ),
    };
  }

  function manage(owner, event, action, body) {
    const row = db.one('SELECT details FROM events WHERE id=? AND owner=?', event, owner);
    if (!row) missing();
    const form = JSON.parse(row.details);
    if (!action) return db.details(event);
    if (action === 'edit') return saveEvent(owner, body, event);
    if (form.archived) conflict('Restore this event first.');
    if (action === 'register') return register(event, form, body, false);
    if (action === 'announcement' || action === 'schedule') {
      const title = line(120).parse(body.title);
      const text = line(3000).parse(body.body);
      db.entry(
        event,
        action,
        title,
        text,
        action === 'schedule' ? Date.parse(date.parse(body.time)) : Date.now()
      );
      db.entry(
        event,
        'post',
        title,
        action === 'schedule' ? 'was added to the schedule' : 'was posted to the event page'
      );
      return { ok: true };
    }
    const target = key.parse(body).id;
    if (action === 'removeEntry') {
      if (
        !db.run(
          "DELETE FROM entries WHERE id=? AND event=? AND kind IN ('schedule','announcement')",
          target,
          event
        ).changes
      )
        missing();
    } else if (action === 'checkin' || action === 'remove') {
      const p = db.one('SELECT * FROM people WHERE event=? AND id=?', event, target);
      if (!p) missing();
      if (action === 'checkin') {
        const checked = z.boolean().parse(body.checked);
        db.run('UPDATE people SET checked=? WHERE id=?', Number(checked), target);
        db.entry(event, 'checkin', p.name, checked ? 'checked in' : 'had their check-in reversed');
      } else {
        db.run('DELETE FROM people WHERE id=?', target);
        db.run(
          'DELETE FROM teams WHERE id=? AND NOT EXISTS(SELECT id FROM people WHERE team=?)',
          p.team,
          p.team
        );
        db.run(
          "DELETE FROM entries WHERE event=? AND title=? AND kind IN ('registration','checkin')",
          event,
          p.name
        );
      }
    } else {
      const team = db.one('SELECT * FROM teams WHERE event=? AND id=?', event, target);
      if (!team) missing();
      if (action === 'submit') return submit(event, team, body);
      if (action !== 'score' || !team.project) missing();
      const score = z.int().min(0).max(100).parse(body.score);
      db.run(
        'UPDATE teams SET score=?,notes=? WHERE id=?',
        score,
        z.string().trim().max(1500).parse(body.notes),
        target
      );
      db.entry(event, 'score', team.name, 'received a score of ' + score + '/100');
    }
    return { ok: true };
  }

  async function dispatch(req, res) {
    const path = new URL(req.url, 'http://local').pathname;
    const method = req.method;
    const post = method === 'POST';
    if (!post && method !== 'GET') error(405, 'Method not allowed.');
    if (
      req.headers['sec-fetch-site'] === 'cross-site' ||
      (req.headers.origin &&
        req.headers.origin !== (origin || (secure ? 'https' : 'http') + '://' + req.headers.host))
    )
      error(403, 'Origin not allowed.');
    if (post) {
      const now = Date.now();
      const auth = ['/signup', '/login', '/demo', '/password'].includes(path);
      const k = (auth ? 'auth:' : 'write:') + req.socket.remoteAddress;
      if (rates.size > 5000)
        for (const [key, item] of rates) if (item.until < now) rates.delete(key);
      if (!rates.has(k) || rates.get(k).until < now) rates.set(k, { until: now + 60000, n: 0 });
      if (++rates.get(k).n > (auth ? 15 : 300))
        error(429, 'Too many requests. Please try again in a minute.');
    }
    const body = post ? await read(req) : {};
    const sessionId = digest(
      req.headers.cookie
        ?.split(/;\s*/)
        .find((c) => c.startsWith(cookie + '='))
        ?.slice(cookie.length + 1) || ''
    );
    const account = db.one(
      'SELECT a.* FROM sessions s JOIN accounts a ON a.id=s.owner WHERE s.hash=? AND expires>?',
      sessionId,
      Date.now()
    );
    if (path === '/session' && !post) return session(account);
    if (post && path === '/logout') {
      db.run('DELETE FROM sessions WHERE hash=?', sessionId);
      setCookie(res, '');
      return session(null);
    }
    if (post && path === '/demo' && demo) {
      if (account) return session(account);
      const user = { id: id(), name: 'Aarav Deshmukh', email: null };
      return db.transaction(() => {
        db.run('INSERT INTO accounts VALUES(?,NULL,?,NULL,?)', user.id, user.name, Date.now());
        populateDemo(db, user.id);
        return startSession(res, user, sessionId);
      });
    }
    if (post && (path === '/signup' || path === '/login')) {
      const fields = z.object({ email, password }).parse(body);
      if (path === '/signup') {
        const user = { id: id(), name: line(80).parse(body.name), email: fields.email };
        const hash = await hashPassword(fields.password);
        if (
          !db.run(
            'INSERT OR IGNORE INTO accounts VALUES(?,?,?,?,?)',
            user.id,
            user.email,
            user.name,
            hash,
            Date.now()
          ).changes
        )
          conflict('An account already exists for this email.');
        return startSession(res, user, sessionId);
      }
      const user = db.one('SELECT * FROM accounts WHERE email=?', fields.email);
      await verify(fields.password, user?.password);
      return startSession(res, user, sessionId);
    }
    const match = path.match(/^\/(public|events)\/([a-f0-9-]+)(?:\/([A-Za-z]+))?$/);
    if (match && post === Boolean(match[3])) {
      if (match[1] === 'public') return db.transaction(() => publicEvent(match[2], match[3], body));
      if (!account) error(401, 'Please sign in.');
      return db.transaction(() => manage(account.id, match[2], match[3], body));
    }
    if (!account) error(401, 'Please sign in.');
    if (post && path === '/events') return db.transaction(() => saveEvent(account.id, body));
    if (post && path === '/profile') {
      db.run('UPDATE accounts SET name=? WHERE id=?', line(80).parse(body.name), account.id);
      return { ok: true };
    }
    if (post && path === '/password' && account.password) {
      await verify(password.parse(body.current), account.password);
      const hash = await hashPassword(password.parse(body.password));
      return db.transaction(() => {
        if (
          !db.run(
            'UPDATE accounts SET password=? WHERE id=? AND password=?',
            hash,
            account.id,
            account.password
          ).changes
        )
          conflict('Please sign in again.');
        db.run('DELETE FROM sessions WHERE owner=?', account.id);
        return startSession(res, account, sessionId);
      });
    }
    missing();
  }
  const api = async (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      res.end(JSON.stringify(await dispatch(req, res)));
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            error:
              'Check ' + (e.issues[0].path.join('.') || 'your input') + '. ' + e.issues[0].message,
          })
        );
      } else {
        res.statusCode = e.status || 500;
        if (!e.status) console.error('API error', e.code || e.name);
        res.end(
          JSON.stringify({ error: e.status ? e.message : 'Something went wrong. Please retry.' })
        );
      }
    }
  };
  api.close = db.close;
  return api;
}
