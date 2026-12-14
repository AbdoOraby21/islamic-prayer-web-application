/**
 * User settings: one object, persisted locally, mirrored to the API when it is
 * reachable so a phone can pick up where the browser left off.
 */
import type { MadhabId, MethodId, PrayerKey } from '../../../core/prayer.ts'
import { defaultCity } from '../../../core/cities.ts'

export type AdhanMode = 'sound' | 'silent' | 'vibrate'

export type Settings = {
  version: 1
  location: { lat: number; lng: number; label: string; source: 'geo' | 'city' | 'manual' }
  method: MethodId
  madhab: MadhabId
  adjustments: Record<PrayerKey, number>
  adhan: {
    global: boolean
    perPrayer: Record<PrayerKey, boolean>
    mode: AdhanMode
    preMinutes: number
  }
  azkar: {
    morningEnabled: boolean
    morningTime: string
    eveningEnabled: boolean
    eveningTime: string
  }
  tasbih: { vibrate: boolean; target: number }
  ui: { scriptureScale: number; seconds: boolean }
  apiBase: string
  soundUnlocked: boolean
}

export const ALL_PRAYERS: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']

export const defaultSettings: Settings = {
  version: 1,
  location: { lat: defaultCity.lat, lng: defaultCity.lng, label: defaultCity.name, source: 'city' },
  method: 'egyptian',
  madhab: 'shafi',
  adjustments: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
  adhan: {
    global: true,
    perPrayer: { fajr: true, sunrise: false, dhuhr: true, asr: true, maghrib: true, isha: true },
    mode: 'sound',
    preMinutes: 0,
  },
  azkar: {
    morningEnabled: true,
    morningTime: '06:30',
    eveningEnabled: true,
    eveningTime: '17:45',
  },
  tasbih: { vibrate: true, target: 33 },
  ui: { scriptureScale: 1, seconds: true },
  apiBase: '',
  soundUnlocked: false,
}

const KEY = 'zikr.settings.v1'

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultSettings
    const parsed = JSON.parse(raw) as Partial<Settings>
    return {
      ...defaultSettings,
      ...parsed,
      location: { ...defaultSettings.location, ...(parsed.location ?? {}) },
      adjustments: { ...defaultSettings.adjustments, ...(parsed.adjustments ?? {}) },
      adhan: {
        ...defaultSettings.adhan,
        ...(parsed.adhan ?? {}),
        perPrayer: { ...defaultSettings.adhan.perPrayer, ...(parsed.adhan?.perPrayer ?? {}) },
      },
      azkar: { ...defaultSettings.azkar, ...(parsed.azkar ?? {}) },
      tasbih: { ...defaultSettings.tasbih, ...(parsed.tasbih ?? {}) },
      ui: { ...defaultSettings.ui, ...(parsed.ui ?? {}) },
    }
  } catch {
    return defaultSettings
  }
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* private mode: settings stay in memory */
  }
}

/** Tasbih session + lifetime totals. */
export type TasbihState = {
  phraseIndex: number
  count: number
  target: number
  total: number
  cycles: number
  updatedAt: number
}

const TASBIH_KEY = 'zikr.tasbih.v1'

export const emptyTasbih: TasbihState = {
  phraseIndex: 0,
  count: 0,
  target: 33,
  total: 0,
  cycles: 0,
  updatedAt: 0,
}

export function loadTasbih(): TasbihState {
  try {
    const raw = localStorage.getItem(TASBIH_KEY)
    if (!raw) return emptyTasbih
    return { ...emptyTasbih, ...(JSON.parse(raw) as Partial<TasbihState>) }
  } catch {
    return emptyTasbih
  }
}

export function saveTasbih(s: TasbihState) {
  try {
    localStorage.setItem(TASBIH_KEY, JSON.stringify(s))
  } catch {
    /* ignore */
  }
}

/** Khatma: which of the 30 juz are read, and how many complete readings. */
export type KhatmaState = { juz: boolean[]; completed: number }

const KHATMA_KEY = 'zikr.khitma.v1'

export const emptyKhatma: KhatmaState = { juz: Array(30).fill(false), completed: 0 }

export function loadKhatma(): KhatmaState {
  try {
    const raw = localStorage.getItem(KHATMA_KEY)
    if (!raw) return emptyKhatma
    const parsed = JSON.parse(raw) as Partial<KhatmaState>
    const juz = Array.isArray(parsed.juz) && parsed.juz.length === 30 ? parsed.juz : Array(30).fill(false)
    return { juz, completed: parsed.completed ?? 0 }
  } catch {
    return emptyKhatma
  }
}

export function saveKhatma(s: KhatmaState) {
  try {
    localStorage.setItem(KHATMA_KEY, JSON.stringify(s))
  } catch {
    /* ignore */
  }
}

/** Azkar progress for the current day (per period). */
export type AzkarState = { day: string; counts: Record<string, number> }

const AZKAR_KEY = 'zikr.azkar.v1'

export function loadAzkar(today: string): AzkarState {
  try {
    const raw = localStorage.getItem(AZKAR_KEY)
    if (!raw) return { day: today, counts: {} }
    const parsed = JSON.parse(raw) as AzkarState
    if (parsed.day !== today) return { day: today, counts: {} }
    return parsed
  } catch {
    return { day: today, counts: {} }
  }
}

export function saveAzkar(s: AzkarState) {
  try {
    localStorage.setItem(AZKAR_KEY, JSON.stringify(s))
  } catch {
    /* ignore */
  }
}
