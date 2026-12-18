import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomUUID, randomBytes, createHash } from 'node:crypto';

export const id = randomUUID;
export const token = () => randomBytes(32).toString('hex');
export const digest = (value) => createHash('sha256').update(value).digest('hex');
export const day = 86400000;

export function database(filename) {
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY, email TEXT UNIQUE, name TEXT NOT NULL, password TEXT, created INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      hash TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES accounts ON DELETE CASCADE, expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES accounts ON DELETE CASCADE, details TEXT NOT NULL, created INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS owners ON events(owner);
    CREATE TABLE IF NOT EXISTS teams (
      id TEXT PRIMARY KEY, event TEXT NOT NULL REFERENCES events ON DELETE CASCADE, name TEXT COLLATE NOCASE NOT NULL,
      code TEXT UNIQUE, created INTEGER NOT NULL, project TEXT, url TEXT, submitted INTEGER, score INTEGER, notes TEXT,
      UNIQUE(event,name)
    );
    CREATE TABLE IF NOT EXISTS people (
      id TEXT PRIMARY KEY, event TEXT NOT NULL REFERENCES events ON DELETE CASCADE, name TEXT NOT NULL, email TEXT NOT NULL,
      team TEXT REFERENCES teams ON DELETE SET NULL, created INTEGER NOT NULL, checked INTEGER NOT NULL DEFAULT 0,
      details TEXT NOT NULL DEFAULT '{}', receipt TEXT UNIQUE, UNIQUE(event,email)
    );
    CREATE TABLE IF NOT EXISTS entries (
      id TEXT PRIMARY KEY, event TEXT NOT NULL REFERENCES events ON DELETE CASCADE, kind TEXT NOT NULL, title TEXT NOT NULL,
      body TEXT NOT NULL, time INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS posts ON entries(event, time);
    CREATE TABLE IF NOT EXISTS views (
      event TEXT NOT NULL REFERENCES events ON DELETE CASCADE, date TEXT NOT NULL, count INTEGER NOT NULL,
      PRIMARY KEY(event,date)
    );
  `);
  try { db.exec("ALTER TABLE people ADD COLUMN details TEXT NOT NULL DEFAULT '{}'"); } catch {}
  function run(sql, ...params) {
    return db.prepare(sql).run(...params);
  }
  function all(sql, ...params) {
    return db.prepare(sql).all(...params);
  }
  function one(sql, ...params) {
    return db.prepare(sql).get(...params);
  }
  function transaction(fn) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      db.exec('COMMIT');
      return result;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }
  function entry(event, kind, title, body = '', time = Date.now()) {
    run('INSERT INTO entries VALUES(?,?,?,?,?,?)', id(), event, kind, title, body, time);
  }
  function view(event, time = Date.now(), count = 1) {
    run(
      'INSERT INTO views VALUES(?,?,?) ON CONFLICT(event,date) DO UPDATE SET count=count+excluded.count',
      event,
      new Date(time).toISOString().slice(0, 10),
      count
    );
  }
  function events(owner) {
    return all(
      'SELECT id,details,(SELECT count(*) FROM people p WHERE p.event=e.id) AS total FROM events e WHERE owner=? ORDER BY created DESC',
      owner
    ).map(({ id, details, total }) => ({ id, ...JSON.parse(details), total }));
  }
  function details(event) {
    const result = {
      people: all(
        'SELECT id,name,email,team,created,checked,details FROM people WHERE event=? ORDER BY created DESC',
        event
      ),
      teams: all(
        'SELECT id,name,created,project,url,submitted,score,notes FROM teams WHERE event=? ORDER BY created DESC',
        event
      ),
      views: all('SELECT date,count FROM views WHERE event=? ORDER BY date', event),
      entries: all(
        "SELECT id,title,body,kind,time FROM entries WHERE event=? AND kind IN ('schedule','announcement') ORDER BY time",
        event
      ),
      activity: all(
        "SELECT id,title,body,kind,time FROM entries WHERE event=? AND kind NOT IN ('schedule','announcement') ORDER BY time DESC LIMIT 100",
        event
      ),
    };
    result.people = result.people.map((person) => ({ ...person, details: JSON.parse(person.details || '{}') }));
    return result;
  }
  return { run, one, all, transaction, events, details, entry, view, close: () => db.close() };
}
