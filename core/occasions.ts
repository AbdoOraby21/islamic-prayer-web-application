/**
 * Islamic calendar landmarks, derived from the Umm al-Qura calendar that
 * Intl ships, so nothing here is hard-coded to a year.
 */
import { hijriFor, type HijriDate } from './prayer.ts'

const TARGETS = [
  { id: 'ramadan', month: 9, day: 1, label: 'رمضان', note: 'أول الشهر' },
  { id: 'eid-fitr', month: 10, day: 1, label: 'عيد الفطر', note: '' },
  { id: 'arafah', month: 12, day: 9, label: 'يوم عرفة', note: '' },
  { id: 'eid-adha', month: 12, day: 10, label: 'عيد الأضحى', note: '' },
  { id: 'hijri-new-year', month: 1, day: 1, label: 'رأس السنة الهجرية', note: '' },
  { id: 'ashura', month: 1, day: 10, label: 'عاشوراء', note: '' },
  { id: 'mawlid', month: 3, day: 12, label: 'المولد النبوي', note: '' },
  { id: 'isra', month: 7, day: 27, label: 'الإسراء والمعراج', note: '' },
] as const

export type Occasion = {
  id: string
  label: string
  daysAway: number
  date: Date
  hijri: HijriDate
}

const cache = new Map<string, Occasion[]>()

/** Next occurrence of each landmark within `horizon` days. */
export function upcomingOccasions(now: Date, timeZone: string, horizon = 420): Occasion[] {
  const key = `${timeZone}:${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`
  const hit = cache.get(key)
  if (hit) return hit

  const found = new Map<string, Occasion>()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)

  for (let d = 0; d < horizon && found.size < TARGETS.length; d++) {
    const date = new Date(start.getTime() + d * 86400000)
    const h = hijriFor(date, timeZone)
    const match = TARGETS.find(t => t.month === h.month && t.day === h.day)
    if (match && !found.has(match.id)) {
      found.set(match.id, { id: match.id, label: match.label, daysAway: d, date, hijri: h })
    }
  }

  const list = [...found.values()].sort((a, b) => a.daysAway - b.daysAway)
  cache.set(key, list)
  return list
}

export function nextOccasion(now: Date, timeZone: string): Occasion | null {
  return upcomingOccasions(now, timeZone)[0] ?? null
}
