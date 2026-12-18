import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { createApi } from '../server/api.mjs';

const event = {
  name: 'Build week',
  type: 'Hackathon',
  start: new Date().toISOString(),
  end: new Date(Date.now() + 86400000).toISOString(),
  mode: 'Online',
  location: '',
  description: 'Build together',
  capacity: 3,
  teamSize: 2,
  cover: 0,
  published: false,
  archived: false,
  closed: false,
};
const credentials = {
  name: 'Organizer',
  email: 'organizer@example.org',
  password: 'unrelated password for testing',
};
async function fixture(t, demo = false) {
  const api = createApi({ filename: ':memory:', demo });
  const server = createServer(api).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {
    server.close();
    api.close();
  });
  const url = 'http://127.0.0.1:' + server.address().port;
  return function client() {
    let cookie = '';
    return async function send(path, body, expected = 200, headers = {}) {
      const res = await fetch(url + path, {
        method: body ? 'POST' : 'GET',
        headers: { cookie, 'Content-Type': 'application/json', ...headers },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (res.headers.has('set-cookie')) cookie = res.headers.get('set-cookie').split(';')[0];
      const reply = await res.json();
      assert.equal(res.status, expected, path + ' ' + reply.error);
      return reply;
    };
  };
}
test('sessions, private drafts, event scope, input validation and logout', async (t) => {
  const client = await fixture(t);
  const host = client(),
    other = client();
  await host('/events', event, 401);
  await host('/signup', credentials, 403, { Origin: 'https://example.net' });
  await host('/signup', credentials);
  await host('/events', { ...event, start: event.end }, 400);
  const { id } = await host('/events', event);
  await other('/public/' + id, undefined, 404);
  await other('/signup', { ...credentials, email: 'other@example.org' });
  await other('/events/' + id, undefined, 404);
  await other('/events/' + id + '/edit', event, 404);
  assert.equal((await other('/session')).events.length, 0);
  await host('/logout', {});
  await host('/events/' + id, undefined, 401);
  await host('/login', { ...credentials, password: 'badpassword' }, 401);
  const me = await host('/login', credentials);
  assert.equal(me.events[0].id, id);
  assert.equal(me.user.password, undefined);
  assert.equal(me.demoEnabled, false);
  await host('/demo', {}, 404);
});
test('published page, team invitations, capacity, submissions, judging and check-in', async (t) => {
  const client = await fixture(t);
  const host = client(),
    guest = client();
  await host('/signup', credentials);
  const details = { ...event, published: true };
  const { id } = await host('/events', details);
  const admin = '/events/' + id,
    pub = '/public/' + id;
  const p = { name: 'Member', email: 'one@example.org', team: 'Builders' };
  const { receipt, invite } = await guest(pub + '/register', p);
  await guest(pub + '/register', { ...p, email: 'ONE@example.org' }, 409);
  await guest(pub + '/register', { ...p, email: 'two@example.org' }, 409);
  await guest(pub + '/register', { ...p, email: 'two@example.org', code: invite });
  await guest(pub + '/register', { ...p, email: 'three@example.org', code: invite }, 409);
  await guest(pub + '/register', { ...p, email: 'three@example.org', team: 'Others' });
  await guest(pub + '/register', { ...p, email: 'four@example.org', team: 'More' }, 409);
  const project = { receipt, project: 'Travel', url: 'https://example.org/demo' };
  await guest(pub + '/submit', { ...project, url: 'javascript:void(0)' }, 400);
  await guest(pub + '/submit', { ...project, receipt: 'invalid' }, 403);
  await guest(pub + '/submit', project);
  const { people, teams } = await host(admin);
  assert.equal(people.length, 3);
  assert.equal(people[0].receipt, undefined);
  assert.equal(teams.length, 2);
  const team = teams.find((t) => t.name === p.team);
  await host(admin + '/score', { id: team.id, score: 101, notes: '' }, 400);
  await host(admin + '/score', { id: team.id, score: 90, notes: 'Nice work' });
  await guest(pub + '/submit', project, 409);
  await host(admin + '/checkin', { id: people[0].id, checked: true });
  assert.equal((await host(admin)).people[0].checked, 1);
  await host(admin + '/announcement', { title: 'Hi', body: 'Welcome' });
  await host(admin + '/schedule', { title: 'Demos', body: 'Show your work', time: event.end });
  const page = await guest(pub);
  assert.equal(page.entries.length, 2);
  assert.equal(page.event.total, 3);
  assert.equal(page.people, undefined);
  assert.equal(JSON.stringify(page).includes(p.email), false);
  await host(admin + '/edit', { ...details, archived: true });
  await guest(pub, undefined, 404);
  await guest(pub + '/register', p, 404);
});
test('demo sessions have independent records and do not grant access to other events', async (t) => {
  const client = await fixture(t, true);
  const first = client(),
    second = client();
  const demo = await first('/demo', {});
  const other = await second('/demo', {});
  assert.notEqual(demo.user.id, other.user.id);
  const path = '/events/' + demo.events[0].id;
  assert.equal((await first(path)).people.length, demo.events[0].total);
  await second(path, undefined, 404);
});
