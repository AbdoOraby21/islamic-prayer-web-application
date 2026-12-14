/**
 * Prayer-time core. One implementation, used by both the web client and the API,
 * so the mobile app can rely on the server and the browser stays correct offline.
 *
 * Astronomy comes from `adhan` (Batoul Apps), which implements the standard
 * PrayTimes-style solar equations. We only add: method/madhab wiring, timezone
 * correct formatting, next-prayer resolution and the wire format.
 */
import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PrayerTimes,
  Qibla,
  SunnahTimes,
} from 'adhan'

export type MethodId =
  | 'egyptian'
  | 'mwl'
  | 'umm-al-qura'
  | 'isna'
  | 'karachi'
  | 'dubai'
  | 'kuwait'
  | 'qatar'
  | 'singapore'
  | 'turkey'
  | 'tehran'
  | 'moonsighting'

export type MadhabId = 'shafi' | 'hanafi'
export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'

export type MethodInfo = {
  id: MethodId
  label: string
  region: string
  /** Fajr / Isha angles, for the settings caption. */
  angles: string
}

export const METHODS: MethodInfo[] = [
  { id: 'egyptian', label: 'الهيئة المصرية العامة للمساحة', region: 'مصر، السودان، ليبيا', angles: '19.5° / 17.5°' },
  { id: 'mwl', label: 'رابطة العالم الإسلامي', region: 'أوروبا والأمريكتين', angles: '18° / 17°' },
  { id: 'umm-al-qura', label: 'أم القرى', region: 'السعودية', angles: '18.5° / 90 min' },
  { id: 'isna', label: 'الجمعية الإسلامية لأمريكا الشمالية', region: 'أمريكا الشمالية', angles: '15° / 15°' },
  { id: 'karachi', label: 'جامعة العلوم الإسلامية بكراتشي', region: 'باكستان والهند', angles: '18° / 18°' },
  { id: 'dubai', label: 'هيئة الشؤون الإسلامية بدبي', region: 'الإمارات', angles: '18.2° / 18.2°' },
  { id: 'kuwait', label: 'وزارة الأوقاف الكويتية', region: 'الكويت', angles: '18° / 17.5°' },
  { id: 'qatar', label: 'وزارة الأوقاف القطرية', region: 'قطر', angles: '18° / 90 min' },
  { id: 'singapore', label: 'المجلس الإسلامي بسنغافورة', region: 'جنوب شرق آسيا', angles: '20° / 18°' },
  { id: 'turkey', label: 'رئاسة الشؤون الدينية التركية', region: 'تركيا', angles: '18° / 17°' },
  { id: 'tehran', label: 'معهد الجيوفيزياء بطهران', region: 'إيران', angles: '17.7° / 14°' },
  { id: 'moonsighting', label: 'لجنة رؤية الهلال', region: 'عالمي', angles: '18° / 18°' },
]

export const MADHABS: { id: MadhabId; label: string; note: string }[] = [
  { id: 'shafi', label: 'الشافعي', note: 'ظل النصف أو المثل — الشافعي والمالكي والحنبلي' },
  { id: 'hanafi', label: 'الحنفي', note: 'ظل المثلين — الحنفي' },
]

export const PRAYERS: { key: PrayerKey; label: string; arabicOrdinal: string }[] = [
  { key: 'fajr', label: 'الفجر', arabicOrdinal: '١' },
  { key: 'sunrise', label: 'الشروق', arabicOrdinal: '٢' },
  { key: 'dhuhr', label: 'الظهر', arabicOrdinal: '٣' },
  { key: 'asr', label: 'العصر', arabicOrdinal: '٤' },
  { key: 'maghrib', label: 'المغرب', arabicOrdinal: '٥' },
  { key: 'isha', label: 'العشاء', arabicOrdinal: '٦' },
]

export const ADHAN_PRAYERS: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']

export type HijriDate = {
  day: number
  month: number
  monthName: string
  year: number
  /** ٣ رجب ١٤٤٨ هـ */
  formatted: string
  /** 03-07-1448 */
  iso: string
}

export type PrayerMoment = {
  key: PrayerKey
  label: string
  /** HH:MM in the location's timezone. */
  time: string
  /** Absolute instant, ISO 8601 UTC. */
  timestamp: string
}

export type PrayerDay = {
  date: string
  timeZone: string
  location: { lat: number; lng: number; label?: string | null }
  method: MethodInfo
  madhab: MadhabId
  times: PrayerMoment[]
  sunrise: PrayerMoment
  sunset: PrayerMoment
  midnight: { time: string; timestamp: string }
  lastThird: { time: string; timestamp: string }
  hijri: HijriDate
  qibla: number
  /** First prayer strictly after `now` (tomorrow's Fajr after Isha). */
  next: PrayerMoment
  /** True when `next` belongs to the following day. */
  nextIsTomorrow: boolean
}

export type ComputeOptions = {
  lat: number
  lng: number
  /** Local calendar date at the location, YYYY-MM-DD. Defaults to today there. */
  date?: string
  timeZone?: string
  method?: MethodId
  madhab?: MadhabId
  /** Per-prayer minute offsets, applied after calculation. */
  adjustments?: Partial<Record<PrayerKey, number>>
  /** Instant used to resolve `next`. Defaults to now. */
  now?: Date
  label?: string | null
}

const MONTHS_AR = [
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
]

function methodParams(id: MethodId): CalculationParameters {
  switch (id) {
    case 'egyptian': return CalculationMethod.Egyptian()
    case 'mwl': return CalculationMethod.MuslimWorldLeague()
    case 'umm-al-qura': return CalculationMethod.UmmAlQura()
    case 'isna': return CalculationMethod.NorthAmerica()
    case 'karachi': return CalculationMethod.Karachi()
    case 'dubai': return CalculationMethod.Dubai()
    case 'kuwait': return CalculationMethod.Kuwait()
    case 'qatar': return CalculationMethod.Qatar()
    case 'singapore': return CalculationMethod.Singapore()
    case 'turkey': return CalculationMethod.Turkey()
    case 'tehran': return CalculationMethod.Tehran()
    case 'moonsighting': return CalculationMethod.MoonsightingCommittee()
    default: return CalculationMethod.Egyptian()
  }
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Wall-clock date in `timeZone` for a given instant. */
export function dateInZone(instant: Date, timeZone: string): { year: number; month: number; day: number; iso: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(instant)
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value ?? '0')
  const year = get('year'), month = get('month'), day = get('day')
  return { year, month, day, iso: `${year}-${pad(month)}-${pad(day)}` }
}

/** HH:MM in `timeZone`. */
export function timeInZone(instant: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(instant)
  const get = (t: string) => parts.find(p => p.type === t)?.value ?? '00'
  const hh = get('hour') === '24' ? '00' : get('hour')
  return `${hh}:${get('minute')}`
}

export function hijriFor(instant: Date, timeZone: string): HijriDate {
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
    timeZone, day: 'numeric', month: 'numeric', year: 'numeric',
  }).formatToParts(instant)
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value?.replace(/[^\d]/g, '') ?? '0')
  const day = get('day'), month = get('month'), year = get('year')
  const monthName = MONTHS_AR[Math.min(Math.max(month - 1, 0), 11)]
  return {
    day, month, monthName, year,
    formatted: `${toArabicDigits(day)} ${monthName} ${toArabicDigits(year)} هـ`,
    iso: `${pad(day)}-${pad(month)}-${year}`,
  }
}

export function toArabicDigits(value: number | string): string {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']
  const out = String(value).replace(/\d/g, d => map[Number(d)])
  // A lone Arabic-Indic zero renders as a dot in Arabic faces; keep it as "0".
  return out === '٠' ? '0' : out
}

export function computePrayerDay(opts: ComputeOptions): PrayerDay {
  const now = opts.now ?? new Date()
  const timeZone = opts.timeZone ?? 'UTC'
  const methodId = opts.method ?? 'egyptian'
  const madhabId = opts.madhab ?? 'shafi'

  const local = opts.date
    ? parseIsoDate(opts.date)
    : dateInZone(now, timeZone)

  const params = methodParams(methodId)
  params.madhab = madhabId === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi
  params.highLatitudeRule = HighLatitudeRule.MiddleOfTheNight
  params.rounding = 'nearest'
  const adj = opts.adjustments ?? {}
  params.adjustments = {
    fajr: adj.fajr ?? 0,
    sunrise: adj.sunrise ?? 0,
    dhuhr: adj.dhuhr ?? 0,
    asr: adj.asr ?? 0,
    maghrib: adj.maghrib ?? 0,
    isha: adj.isha ?? 0,
  }

  const coords = new Coordinates(opts.lat, opts.lng)
  const day = new Date(local.year, local.month - 1, local.day)
  const times = new PrayerTimes(coords, day, params)
  const sunnah = new SunnahTimes(times)

  const moment = (key: PrayerKey, label: string, at: Date): PrayerMoment => ({
    key, label, time: timeInZone(at, timeZone), timestamp: at.toISOString(),
  })

  const moments: PrayerMoment[] = [
    moment('fajr', 'الفجر', times.fajr),
    moment('sunrise', 'الشروق', times.sunrise),
    moment('dhuhr', 'الظهر', times.dhuhr),
    moment('asr', 'العصر', times.asr),
    moment('maghrib', 'المغرب', times.maghrib),
    moment('isha', 'العشاء', times.isha),
  ]

  const method = METHODS.find(m => m.id === methodId) ?? METHODS[0]
  const todayIso = dateInZone(now, timeZone).iso

  let next: PrayerMoment | null = null
  let nextIsTomorrow = false
  if (local.iso === todayIso) {
    next = moments.find(m => new Date(m.timestamp).getTime() > now.getTime()) ?? null
  } else if (local.iso > todayIso) {
    next = moments[0]
    nextIsTomorrow = local.iso !== todayIso
  }
  if (!next) {
    // Past Isha: next is tomorrow's Fajr.
    const tomorrow = new Date(local.year, local.month - 1, local.day + 1)
    const t = new PrayerTimes(coords, tomorrow, params)
    next = moment('fajr', 'الفجر', t.fajr)
    nextIsTomorrow = true
  }

  return {
    date: local.iso,
    timeZone,
    location: { lat: opts.lat, lng: opts.lng, label: opts.label ?? null },
    method,
    madhab: madhabId,
    times: moments,
    sunrise: moments[1],
    sunset: moment('maghrib', 'الغروب', times.maghrib),
    midnight: { time: timeInZone(sunnah.middleOfTheNight, timeZone), timestamp: sunnah.middleOfTheNight.toISOString() },
    lastThird: { time: timeInZone(sunnah.lastThirdOfTheNight, timeZone), timestamp: sunnah.lastThirdOfTheNight.toISOString() },
    hijri: hijriFor(times.fajr, timeZone),
    qibla: Math.round(Qibla(coords) * 100) / 100,
    next,
    nextIsTomorrow,
  }
}

export function parseIsoDate(iso: string): { year: number; month: number; day: number; iso: string } {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) throw new Error(`invalid date: ${iso}`)
  return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]), iso }
}

/** Seconds from `now` until `moment`. Negative once it has passed. */
export function secondsUntil(moment: PrayerMoment, now: Date): number {
  return Math.round((new Date(moment.timestamp).getTime() - now.getTime()) / 1000)
}

export function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return `${pad(h)}:${pad(m)}:${pad(sec)}`
}

/** 24h "HH:MM" -> "5:09 ص" / "4:56 م" */
export function to12Hour(time24: string): string {
  const [hStr, m] = time24.split(':')
  const h = Number(hStr)
  const suffix = h < 12 ? 'ص' : 'م'
  const hour = h % 12 === 0 ? 12 : h % 12
  return `${hour}:${m} ${suffix}`
}
