/**
 * Zikr API — one process that serves the contract in docs/API.md.
 *
 *   node src/server.ts            (PORT=8787, DB_PATH=./data/zikr.db)
 *
 * Prayer times are computed here so a mobile client never reimplements the
 * astronomy; the same core module runs in the browser as an offline fallback.
 */
import Fastify, { type FastifyInstance, type FastifyRequest } from 'fastify'
import cors from '@fastify/cors'
import fastifyStatic from '@fastify/static'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

import { computePrayerDay, hijriFor, dateInZone, METHODS, MADHABS, PRAYERS } from '../../core/prayer.ts'
import { cities, searchCities } from '../../core/cities.ts'
import { morningAzkar, eveningAzkar, dailyAzkar, featuredDuas, surahList } from '../../core/content/index.ts'
import { Qibla, Coordinates } from 'adhan'
import { openDb, createUser, userForToken, nowIso, type Db } from './db.ts'
import { openapi } from './openapi.ts'

const here = path.dirname(fileURLToPath(import.meta.url))
const webDist = path.resolve(here, '../../web/dist')

export type AppOptions = { dbPath?: string; logger?: boolean; serveWeb?: boolean }

const num = (v: unknown): number | null => {
  if (v === undefined || v === null || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

const str = (v: unknown): string | null => (typeof v === 'string' && v.length > 0 ? v : null)

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

export function buildApp(opts: AppOptions = {}): FastifyInstance {
  const db: Db = openDb(opts.dbPath ?? ':memory:')
  const app = Fastify({ logger: opts.logger ?? false, trustProxy: true })

  app.register(cors, { origin: true, methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'] })

  const auth = async (req: FastifyRequest) => {
    const header = req.headers.authorization ?? ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : ''
    const userId = token ? userForToken(db, token) : null
    if (!userId) throw app.httpErrors?.unauthorized?.('missing or invalid token') ?? Object.assign(new Error('unauthorized'), { statusCode: 401 })
    return userId
  }

  /* ---------------------------------------------------------------- health */

  app.get('/health', async () => ({ status: 'ok', service: 'zikr-api', time: nowIso() }))

  app.get('/openapi.json', async (_req, reply) => {
    reply.header('content-type', 'application/json; charset=utf-8')
    return openapi
  })

  /* ---------------------------------------------------------------- prayer */

  app.get('/v1/meta', async () => ({
    methods: METHODS,
    madhabs: MADHABS,
    prayers: PRAYERS,
    defaults: { method: 'egyptian', madhab: 'shafi', timeZone: 'Africa/Cairo' },
  }))

  app.get('/v1/prayer-times', async (req, reply) => {
    const q = req.query as Record<string, unknown>
    const lat = num(q.lat)
    const lng = num(q.lng)
    if (lat === null || lng === null || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      reply.code(400)
      return { error: 'invalid_coordinates', message: 'lat and lng are required (lat -90..90, lng -180..180)' }
    }
    const tz = str(q.tz) ?? 'UTC'
    try {
      return computePrayerDay({
        lat,
        lng,
        timeZone: tz,
        date: str(q.date) ?? undefined,
        method: (str(q.method) as never) ?? undefined,
        madhab: (str(q.madhab) as never) ?? undefined,
        label: str(q.label),
      })
    } catch (error) {
      reply.code(400)
      return { error: 'bad_request', message: (error as Error).message }
    }
  })

  app.get('/v1/prayer-times/month', async (req, reply) => {
    const q = req.query as Record<string, unknown>
    const lat = num(q.lat)
    const lng = num(q.lng)
    if (lat === null || lng === null) {
      reply.code(400)
      return { error: 'invalid_coordinates' }
    }
    const tz = str(q.tz) ?? 'UTC'
    const month = str(q.month) ?? dateInZone(new Date(), tz).iso.slice(0, 7)
    if (!/^\d{4}-\d{2}$/.test(month)) {
      reply.code(400)
      return { error: 'invalid_month', message: 'month must be YYYY-MM' }
    }
    const [year, m] = month.split('-').map(Number)
    const days = new Date(year, m, 0).getDate()
    const out = []
    for (let d = 1; d <= days; d++) {
      const date = `${month}-${String(d).padStart(2, '0')}`
      out.push(
        computePrayerDay({
          lat,
          lng,
          timeZone: tz,
          date,
          method: (str(q.method) as never) ?? undefined,
          madhab: (str(q.madhab) as never) ?? undefined,
        }),
      )
    }
    return { month, timeZone: tz, days: out }
  })

  app.get('/v1/qibla', async (req, reply) => {
    const q = req.query as Record<string, unknown>
    const lat = num(q.lat)
    const lng = num(q.lng)
    if (lat === null || lng === null) {
      reply.code(400)
      return { error: 'invalid_coordinates' }
    }
    const bearing = Qibla(new Coordinates(lat, lng))
    return {
      bearing: Math.round(bearing * 100) / 100,
      distanceKm: Math.round(haversineKm(lat, lng, 21.4225, 39.8262) * 10) / 10,
      kaaba: { lat: 21.4225, lng: 39.8262 },
    }
  })

  app.get('/v1/hijri', async (req, reply) => {
    const q = req.query as Record<string, unknown>
    const tz = str(q.tz) ?? 'UTC'
    const date = str(q.date)
    const instant = date ? new Date(`${date}T12:00:00Z`) : new Date()
    if (Number.isNaN(instant.getTime())) {
      reply.code(400)
      return { error: 'invalid_date' }
    }
    return hijriFor(instant, tz)
  })

  app.get('/v1/cities', async req => {
    const q = req.query as Record<string, unknown>
    return { cities: searchCities(str(q.q) ?? '', 20) }
  })

  /* --------------------------------------------------------------- content */

  app.get('/v1/azkar', async req => {
    const q = req.query as Record<string, unknown>
    const period = str(q.period) ?? 'morning'
    if (period === 'evening') return { period, label: 'أذكار المساء', items: eveningAzkar }
    if (period === 'daily') return { period, label: 'أذكار اليوم', categories: dailyAzkar }
    return { period: 'morning', label: 'أذكار الصباح', items: morningAzkar }
  })

  app.get('/v1/duas', async () => ({ duas: featuredDuas }))

  app.get('/v1/quran/surahs', async () => ({ surahs: surahList }))

  /* --------------------------------------------------------------- account */

  app.post('/v1/auth/anon', async (req, reply) => {
    const body = (req.body ?? {}) as { deviceId?: string; platform?: string }
    const user = createUser(db, str(body.deviceId), str(body.platform) ?? 'web')
    reply.code(201)
    return { token: user.token, userId: user.id }
  })

  app.get('/v1/me/preferences', async req => {
    const userId = await auth(req)
    const row = db.prepare('SELECT json, updated_at FROM preferences WHERE user_id = ?').get(userId) as
      | { json: string; updated_at: string }
      | undefined
    return { preferences: row ? JSON.parse(row.json) : null, updatedAt: row?.updated_at ?? null }
  })

  app.put('/v1/me/preferences', async req => {
    const userId = await auth(req)
    const json = JSON.stringify(req.body ?? {})
    db.prepare(
      'INSERT INTO preferences (user_id, json, updated_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at',
    ).run(userId, json, nowIso())
    return { ok: true, updatedAt: nowIso() }
  })

  const readTasbih = (userId: string) =>
    (db.prepare('SELECT count, target, total, cycles, updated_at FROM tasbih WHERE user_id = ?').get(userId) as
      | { count: number; target: number; total: number; cycles: number; updated_at: string }
      | undefined) ?? { count: 0, target: 33, total: 0, cycles: 0, updated_at: '' }

  app.get('/v1/me/tasbih', async req => {
    const userId = await auth(req)
    return readTasbih(userId)
  })

  app.put('/v1/me/tasbih', async req => {
    const userId = await auth(req)
    const body = (req.body ?? {}) as Record<string, unknown>
    const count = Math.max(0, Math.trunc(num(body.count) ?? 0))
    const target = Math.max(1, Math.trunc(num(body.target) ?? 33))
    const total = Math.max(0, Math.trunc(num(body.total) ?? 0))
    const cycles = Math.max(0, Math.trunc(num(body.cycles) ?? 0))
    db.prepare(
      `INSERT INTO tasbih (user_id, count, target, total, cycles, updated_at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET count = excluded.count, target = excluded.target, total = excluded.total, cycles = excluded.cycles, updated_at = excluded.updated_at`,
    ).run(userId, count, target, total, cycles, nowIso())
    return readTasbih(userId)
  })

  /* --------------------------------------------------------------- devices */

  app.post('/v1/devices', async (req, reply) => {
    const userId = await auth(req)
    const body = (req.body ?? {}) as Record<string, unknown>
    const platform = str(body.platform) ?? 'unknown'
    const deviceId = str(body.deviceId) ?? randomUUID()
    const pushToken = str(body.pushToken)
    const timezone = str(body.timezone)
    const appVersion = str(body.appVersion)
    const existing = db
      .prepare('SELECT id FROM devices WHERE user_id = ? AND device_id = ?')
      .get(userId, deviceId) as { id?: string } | undefined
    const id = existing?.id ?? randomUUID()
    if (existing) {
      db.prepare('UPDATE devices SET push_token = ?, timezone = ?, app_version = ?, last_seen_at = ? WHERE id = ?').run(
        pushToken,
        timezone,
        appVersion,
        nowIso(),
        id,
      )
    } else {
      db.prepare(
        'INSERT INTO devices (id, user_id, device_id, platform, push_token, timezone, app_version, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ).run(id, userId, deviceId, platform, pushToken, timezone, appVersion, nowIso(), nowIso())
    }
    reply.code(201)
    return { deviceId: id, platform, pushRegistered: Boolean(pushToken) }
  })

  app.delete('/v1/devices/:id', async req => {
    const userId = await auth(req)
    const { id } = req.params as { id: string }
    db.prepare('DELETE FROM devices WHERE id = ? AND user_id = ?').run(id, userId)
    return { ok: true }
  })

  /* ------------------------------------------------------------- community */

  const duaRow = (row: Record<string, unknown>) => ({
    id: row.id,
    name: row.name,
    text: row.text,
    prayers: row.prayers,
    createdAt: row.created_at,
  })

  app.get('/v1/dua-requests', async req => {
    const q = req.query as Record<string, unknown>
    const limit = Math.min(100, Math.max(1, Math.trunc(num(q.limit) ?? 30)))
    const rows = db
      .prepare('SELECT * FROM dua_requests WHERE hidden = 0 ORDER BY created_at DESC LIMIT ?')
      .all(limit) as Record<string, unknown>[]
    return { requests: rows.map(duaRow) }
  })

  app.post('/v1/dua-requests', async (req, reply) => {
    const body = (req.body ?? {}) as Record<string, unknown>
    const name = (str(body.name) ?? 'مسلم').slice(0, 60)
    const text = (str(body.text) ?? '').slice(0, 600)
    if (text.length < 3) {
      reply.code(400)
      return { error: 'text_required', message: 'text must be at least 3 characters' }
    }
    const id = randomUUID()
    db.prepare('INSERT INTO dua_requests (id, name, text, created_at) VALUES (?, ?, ?, ?)').run(id, name, text, nowIso())
    const row = db.prepare('SELECT * FROM dua_requests WHERE id = ?').get(id) as Record<string, unknown>
    reply.code(201)
    return duaRow(row)
  })

  app.post('/v1/dua-requests/:id/pray', async (req, reply) => {
    const { id } = req.params as { id: string }
    const body = (req.body ?? {}) as Record<string, unknown>
    const exists = db.prepare('SELECT id FROM dua_requests WHERE id = ?').get(id) as { id?: string } | undefined
    if (!exists) {
      reply.code(404)
      return { error: 'not_found' }
    }
    db.prepare('INSERT INTO dua_prayers (id, request_id, device_id, created_at) VALUES (?, ?, ?, ?)').run(
      randomUUID(),
      id,
      str(body.deviceId),
      nowIso(),
    )
    db.prepare('UPDATE dua_requests SET prayers = prayers + 1 WHERE id = ?').run(id)
    const row = db.prepare('SELECT * FROM dua_requests WHERE id = ?').get(id) as Record<string, unknown>
    return duaRow(row)
  })

  /* ------------------------------------------------------------------ web */

  if ((opts.serveWeb ?? true) && fs.existsSync(path.join(webDist, 'index.html'))) {
    app.register(fastifyStatic, { root: webDist, prefix: '/' })
    app.setNotFoundHandler((req, reply) => {
      if (req.raw.url && req.raw.url.startsWith('/v1/')) {
        reply.code(404).send({ error: 'not_found' })
        return
      }
      reply.sendFile('index.html')
    })
  }

  app.decorate('db', db)
  return app
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 8787)
  const dbPath = process.env.DB_PATH ?? ':memory:'
  const app = buildApp({ dbPath, logger: true })
  app
    .listen({ port, host: process.env.HOST ?? '127.0.0.1' })
    .then(() => app.log.info(`zikr api on :${port}`))
    .catch(err => {
      app.log.error(err)
      process.exit(1)
    })
}
