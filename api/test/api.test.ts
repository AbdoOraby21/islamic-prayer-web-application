import test from 'node:test'
import assert from 'node:assert/strict'
import { buildApp } from '../src/server.ts'

const app = buildApp({ serveWeb: false })

test('health', async () => {
  const res = await app.inject({ method: 'GET', url: '/health' })
  assert.equal(res.statusCode, 200)
  assert.equal(res.json().status, 'ok')
})

test('prayer times for Cairo match the Egyptian authority reference', async () => {
  const res = await app.inject({
    method: 'GET',
    url: '/v1/prayer-times?lat=30.0444&lng=31.2357&date=2026-12-12&tz=Africa/Cairo&method=egyptian',
  })
  assert.equal(res.statusCode, 200)
  const body = res.json()
  const byKey = Object.fromEntries(body.times.map((t) => [t.key, t.time]))
  assert.equal(byKey.fajr, '05:09')
  assert.equal(byKey.sunrise, '06:41')
  assert.equal(byKey.maghrib, '16:56')
  assert.equal(byKey.isha, '18:19')
  assert.equal(body.hijri.iso, '03-07-1448')
  assert.equal(body.method.id, 'egyptian')
  assert.ok(Math.abs(body.qibla - 136.14) < 0.5)
})

test('hanafi asr is later than shafi asr', async () => {
  const q = '/v1/prayer-times?lat=30.0444&lng=31.2357&date=2026-12-12&tz=Africa/Cairo'
  const shafi = (await app.inject({ method: 'GET', url: q + '&madhab=shafi' })).json()
  const hanafi = (await app.inject({ method: 'GET', url: q + '&madhab=hanafi' })).json()
  const asr = (b) => b.times.find(t => t.key === 'asr').time
  assert.ok(asr(hanafi) > asr(shafi))
})

test('bad coordinates are rejected', async () => {
  const res = await app.inject({ method: 'GET', url: '/v1/prayer-times?lat=999&lng=0' })
  assert.equal(res.statusCode, 400)
  assert.equal(res.json().error, 'invalid_coordinates')
})

test('month endpoint returns every day of the month', async () => {
  const res = await app.inject({
    method: 'GET',
    url: '/v1/prayer-times/month?lat=30.04&lng=31.23&tz=Africa/Cairo&month=2026-02',
  })
  assert.equal(res.statusCode, 200)
  assert.equal(res.json().days.length, 28)
})

test('azkar are served as data', async () => {
  const morning = (await app.inject({ method: 'GET', url: '/v1/azkar?period=morning' })).json()
  assert.ok(Array.isArray(morning.items) && morning.items.length > 3)
  assert.ok(morning.items[0].text.length > 20)
  const daily = (await app.inject({ method: 'GET', url: '/v1/azkar?period=daily' })).json()
  assert.ok(Array.isArray(daily.categories) && daily.categories.length > 3)
})

test('anonymous account, preferences and tasbih round-trip', async () => {
  const auth = await app.inject({ method: 'POST', url: '/v1/auth/anon', payload: { deviceId: 't1', platform: 'web' } })
  assert.equal(auth.statusCode, 201)
  const { token, userId } = auth.json()
  assert.ok(token && userId)

  const unauth = await app.inject({ method: 'GET', url: '/v1/me/preferences' })
  assert.equal(unauth.statusCode, 401)

  const put = await app.inject({
    method: 'PUT',
    url: '/v1/me/preferences',
    headers: { authorization: 'Bearer ' + token },
    payload: { method: 'egyptian', madhab: 'hanafi', adhan: { global: true } },
  })
  assert.equal(put.statusCode, 200)

  const got = await app.inject({ method: 'GET', url: '/v1/me/preferences', headers: { authorization: 'Bearer ' + token } })
  assert.equal(got.json().preferences.madhab, 'hanafi')

  const tasbih = await app.inject({
    method: 'PUT',
    url: '/v1/me/tasbih',
    headers: { authorization: 'Bearer ' + token },
    payload: { count: 12, target: 33, total: 120, cycles: 3 },
  })
  assert.equal(tasbih.json().total, 120)
  const read = await app.inject({ method: 'GET', url: '/v1/me/tasbih', headers: { authorization: 'Bearer ' + token } })
  assert.equal(read.json().cycles, 3)
})

test('device registration is idempotent per device', async () => {
  const { token } = (await app.inject({ method: 'POST', url: '/v1/auth/anon', payload: { deviceId: 'd2' } })).json()
  const headers = { authorization: 'Bearer ' + token }
  const first = await app.inject({
    method: 'POST',
    url: '/v1/devices',
    headers,
    payload: { deviceId: 'phone-1', platform: 'ios', pushToken: 'abc', timezone: 'Africa/Cairo' },
  })
  const second = await app.inject({
    method: 'POST',
    url: '/v1/devices',
    headers,
    payload: { deviceId: 'phone-1', platform: 'ios', pushToken: 'def', timezone: 'Africa/Cairo' },
  })
  assert.equal(first.json().deviceId, second.json().deviceId)
})

test('dua wall posts and counts prayers', async () => {
  const created = await app.inject({ method: 'POST', url: '/v1/dua-requests', payload: { name: 'أحمد', text: 'اللهم اشفِ أمي' } })
  assert.equal(created.statusCode, 201)
  const id = created.json().id
  const prayed = await app.inject({ method: 'POST', url: '/v1/dua-requests/' + id + '/pray', payload: {} })
  assert.equal(prayed.json().prayers, 1)
  const list = await app.inject({ method: 'GET', url: '/v1/dua-requests' })
  assert.ok(list.json().requests.some(r => r.id === id))
})

test('empty dua text is rejected', async () => {
  const res = await app.inject({ method: 'POST', url: '/v1/dua-requests', payload: { name: 'x', text: '' } })
  assert.equal(res.statusCode, 400)
})

test('openapi document is served', async () => {
  const res = await app.inject({ method: 'GET', url: '/openapi.json' })
  assert.equal(res.statusCode, 200)
  assert.equal(res.json().openapi, '3.1.0')
})
