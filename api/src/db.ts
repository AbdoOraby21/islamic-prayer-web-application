/**
 * SQLite storage. Node's built-in driver keeps the service dependency-free:
 * one file, real SQL, no native build step.
 */
import { DatabaseSync } from 'node:sqlite'
import { randomUUID, randomBytes } from 'node:crypto'

export type Db = DatabaseSync

export function openDb(path = ':memory:'): Db {
  const db = new DatabaseSync(path)
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      device_id TEXT,
      platform TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tokens (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS preferences (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tasbih (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      count INTEGER NOT NULL DEFAULT 0,
      target INTEGER NOT NULL DEFAULT 33,
      total INTEGER NOT NULL DEFAULT 0,
      cycles INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS devices (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      device_id TEXT,
      platform TEXT NOT NULL,
      push_token TEXT,
      timezone TEXT,
      app_version TEXT,
      created_at TEXT NOT NULL,
      last_seen_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS dua_requests (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL,
      prayers INTEGER NOT NULL DEFAULT 0,
      hidden INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS dua_prayers (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL REFERENCES dua_requests(id) ON DELETE CASCADE,
      device_id TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS dua_prayers_request ON dua_prayers(request_id);
    CREATE INDEX IF NOT EXISTS devices_user ON devices(user_id);
  `)
  return db
}

export const nowIso = () => new Date().toISOString()

export function createUser(db: Db, deviceId: string | null, platform: string) {
  const id = randomUUID()
  db.prepare('INSERT INTO users (id, device_id, platform, created_at) VALUES (?, ?, ?, ?)').run(
    id,
    deviceId,
    platform,
    nowIso(),
  )
  const token = randomBytes(24).toString('hex')
  db.prepare('INSERT INTO tokens (token, user_id, created_at) VALUES (?, ?, ?)').run(token, id, nowIso())
  return { id, token }
}

export function userForToken(db: Db, token: string): string | null {
  const row = db.prepare('SELECT user_id FROM tokens WHERE token = ?').get(token) as { user_id?: string } | undefined
  return row?.user_id ?? null
}
