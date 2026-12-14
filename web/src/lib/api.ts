/**
 * API client. The app is offline-first: every read here falls back to the
 * bundled core, and every write is fire-and-forget when the server is absent.
 */
import type { PrayerDay } from '../../../core/prayer.ts'
import type { Settings } from './settings.ts'

export type ApiStatus = 'unknown' | 'ok' | 'offline'

const TOKEN_KEY = 'zikr.token.v1'
const DEVICE_KEY = 'zikr.device.v1'

export function apiBase(): string {
  const stored = (() => {
    try {
      return localStorage.getItem('zikr.apibase.v1') ?? ''
    } catch {
      return ''
    }
  })()
  if (stored) return stored.replace(/\/$/, '')
  return ''
}

export function setApiBase(base: string) {
  try {
    if (base) localStorage.setItem('zikr.apibase.v1', base)
    else localStorage.removeItem('zikr.apibase.v1')
  } catch {
    /* ignore */
  }
}

function deviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_KEY)
    if (existing) return existing
    const id = `web-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
    localStorage.setItem(DEVICE_KEY, id)
    return id
  } catch {
    return 'web-anonymous'
  }
}

export function token(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function setToken(t: string) {
  try {
    localStorage.setItem(TOKEN_KEY, t)
  } catch {
    /* ignore */
  }
}

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  const base = apiBase()
  const headers: Record<string, string> = { 'content-type': 'application/json', ...(init.headers as Record<string, string>) }
  const t = token()
  if (t) headers.authorization = `Bearer ${t}`
  const res = await fetch(`${base}${path}`, { ...init, headers })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return (await res.json()) as T
}

export async function health(): Promise<boolean> {
  try {
    const res = await fetch(`${apiBase()}/health`, { method: 'GET' })
    return res.ok
  } catch {
    return false
  }
}

export async function fetchPrayerDay(params: {
  lat: number
  lng: number
  date: string
  method: string
  madhab: string
  tz: string
  label?: string
}): Promise<PrayerDay> {
  const q = new URLSearchParams({
    lat: String(params.lat),
    lng: String(params.lng),
    date: params.date,
    method: params.method,
    madhab: params.madhab,
    tz: params.tz,
  })
  if (params.label) q.set('label', params.label)
  return req<PrayerDay>(`/v1/prayer-times?${q.toString()}`)
}

export async function ensureSession(): Promise<string | null> {
  if (token()) return token()
  try {
    const out = await req<{ token: string; userId: string }>('/v1/auth/anon', {
      method: 'POST',
      body: JSON.stringify({ deviceId: deviceId(), platform: 'web' }),
    })
    setToken(out.token)
    return out.token
  } catch {
    return null
  }
}

export async function pushPreferences(settings: Settings): Promise<boolean> {
  if (!token()) return false
  try {
    await req('/v1/me/preferences', {
      method: 'PUT',
      body: JSON.stringify({
        location: settings.location,
        method: settings.method,
        madhab: settings.madhab,
        adjustments: settings.adjustments,
        adhan: settings.adhan,
        azkar: settings.azkar,
        tasbih: settings.tasbih,
      }),
    })
    return true
  } catch {
    return false
  }
}

export async function pushTasbih(state: { count: number; target: number; total: number; cycles: number }): Promise<boolean> {
  if (!token()) return false
  try {
    await req('/v1/me/tasbih', { method: 'PUT', body: JSON.stringify(state) })
    return true
  } catch {
    return false
  }
}

export async function registerDevice(payload: {
  platform: string
  pushToken?: string | null
  timezone: string
  appVersion?: string
}): Promise<boolean> {
  if (!token()) return false
  try {
    await req('/v1/devices', { method: 'POST', body: JSON.stringify({ ...payload, deviceId: deviceId() }) })
    return true
  } catch {
    return false
  }
}

/** Ask the API for a city list; falls back to the bundled one. */
export async function fetchCities(query: string): Promise<{ name: string; lat: number; lng: number; timeZone: string; country: string }[]> {
  const out = await req<{ cities: { name: string; lat: number; lng: number; timeZone: string; country: string }[] }>(
    `/v1/cities?q=${encodeURIComponent(query)}`,
  )
  return out.cities
}
