import { useMemo } from 'react'
import { formatCountdown, secondsUntil, to12Hour, toArabicDigits, type PrayerDay, type PrayerMoment } from '../../../core/prayer.ts'
import { nextOccasion } from '../../../core/occasions.ts'
import type { Settings } from '../lib/settings.ts'
import type { KhatmaState, TasbihState } from '../lib/settings.ts'
import { MihrabNiche, Ring, Rosette } from '../components/Ornaments.tsx'
import { ArrowLeft, Bell, Check, Compass, prayerIcon, Pin } from '../components/Icons.tsx'

type Props = {
  day: PrayerDay
  now: Date
  settings: Settings
  khatma: KhatmaState
  tasbih: TasbihState
  azkarProgress: number
  onNavigate: (tab: string) => void
}

function remainingWords(seconds: number): string {
  const s = Math.max(0, seconds)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  if (h > 0) return `بعد ${toArabicDigits(h)} س ${toArabicDigits(m)} د`
  if (m > 0) return `بعد ${toArabicDigits(m)} دقيقة`
  return 'بعد لحظات'
}

function previousMoment(day: PrayerDay, now: Date): PrayerMoment | null {
  let prev: PrayerMoment | null = null
  for (const m of day.times) {
    if (new Date(m.timestamp).getTime() <= now.getTime()) prev = m
  }
  return prev
}

export default function PrayerScreen({ day, now, settings, khatma, tasbih, azkarProgress, onNavigate }: Props) {
  const next = day.next
  const left = secondsUntil(next, now)
  const prev = previousMoment(day, now)

  const pct = useMemo(() => {
    const nextAt = new Date(next.timestamp).getTime()
    const start = prev ? new Date(prev.timestamp).getTime() : nextAt - 6 * 3600 * 1000
    const span = nextAt - start
    if (span <= 0) return 0
    return Math.min(100, Math.max(0, ((now.getTime() - start) / span) * 100))
  }, [now, next, prev])

  const occasion = useMemo(() => nextOccasion(now, day.timeZone), [now, day.timeZone])
  const juzDone = khatma.juz.filter(Boolean).length
  const hhmmss = formatCountdown(left)
  const [hh, mm, ss] = hhmmss.split(':')

  const adhanCount = Object.entries(settings.adhan.perPrayer).filter(([k, v]) => v && k !== 'sunrise').length
  const modeLabel =
    settings.adhan.mode === 'sound' ? 'بالصوت' : settings.adhan.mode === 'vibrate' ? 'اهتزاز' : 'صامت'

  return (
    <div className="screen">
      <section className="hero">
        <div className="hero__now">
          <div className="hero__eyebrow">
            <span className="dot dot--live" />
            <span>الصلاة القادمة</span>
            <span className="hide-sm" style={{ width: 1, height: 10, background: 'var(--line-2)' }} />
            <span className="hide-sm">{day.nextIsTomorrow ? 'غدًا' : 'اليوم'}</span>
            <span className="hide-sm" style={{ width: 1, height: 10, background: 'var(--line-2)' }} />
            <span className="hide-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Pin size={12} /> {settings.location.label}
            </span>
          </div>

          <h1 className="hero__name">{next.label}</h1>

          <div className="hero__clock">
            <span className="hero__clock-label">متبقٍ</span>
            <div className="hero__count num" aria-label={`متبقٍ ${hh} ساعة ${mm} دقيقة`}>
              {hh}
              <i>:</i>
              {mm}
              <i>:</i>
              {ss}
            </div>
          </div>

          <div className="hero__when">
            <b className="num">{to12Hour(next.time)}</b>
            <span className="sep" />
            <span>{remainingWords(left)}</span>
          </div>

          <div className="hero__bar">
            <div className="progress">
              <div className="progress__fill" style={{ width: `${pct}%` }} />
            </div>
            <div className="hero__bar-labels">
              <span>
                {prev ? `${prev.label} ${to12Hour(prev.time)}` : 'بداية اليوم'}
              </span>
              <span>
                {next.label} {to12Hour(next.time)}
              </span>
            </div>
          </div>

          <div className="hero__actions">
            <button className="btn btn--solid" onClick={() => onNavigate('azkar')}>
              أذكار الصلاة
            </button>
            <button className="btn" onClick={() => onNavigate('qibla')}>
              <Compass size={15} /> القبلة
            </button>
            <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Bell size={14} /> الأذان {modeLabel} · {adhanCount} صلوات
            </span>
          </div>
        </div>

        <figure className="niche" style={{ margin: 0 }}>
          <MihrabNiche className="niche__svg" />
          <div className="niche__inner">
            <ol className="times">
              {day.times.map(m => {
                const at = new Date(m.timestamp).getTime()
                const isNext = m.key === next.key && m.timestamp === next.timestamp
                const isPassed = at < now.getTime() && !isNext
                const [h, min] = m.time.split(':')
                const h24 = Number(h)
                return (
                  <li key={m.key} className={`times__row${isNext ? ' is-next' : ''}${isPassed ? ' is-passed' : ''}`}>
                    <span className="times__icon">{prayerIcon(m.key, 17)}</span>
                    <span className="times__name">{m.label}</span>
                    <span className="times__time num">
                      {to12Hour(m.time).replace(/\s(ص|م)$/, '')}
                      <span className="times__mer">{h24 < 12 ? 'ص' : 'م'}</span>
                    </span>
                    <span className="times__tag">
                      {isNext ? (
                        remainingWords(left).replace('بعد ', '')
                      ) : isPassed ? (
                        <Check size={13} />
                      ) : (
                        ''
                      )}
                    </span>
                  </li>
                )
              })}
            </ol>
          </div>
          <figcaption className="niche__caption">
            {day.method.label} · {settings.madhab === 'hanafi' ? 'الحنفي' : 'الشافعي'}
          </figcaption>
        </figure>
      </section>

      <section className="bands">
        <div className="band">
          <div className="band__head">
            <h2 className="band__title">أذكارك اليوم</h2>
            <span className="band__meta">
              {settings.azkar.morningEnabled ? `تذكير ${to12Hour(settings.azkar.morningTime)}` : 'التذكير متوقف'}
            </span>
          </div>

          <div className="azkar-strip">
            <div className="ring">
              <Ring value={azkarProgress} />
              <span className="ring__label num ltr">{Math.round(azkarProgress * 100)}%</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={{ fontSize: 14 }}>أذكار الصباح والمساء</span>
              <span className="muted" style={{ fontSize: 11.5 }}>
                {azkarProgress >= 1 ? 'أتممت أذكار اليوم، تقبّل الله' : 'أكمل وردك قبل أن يذهب يومك'}
              </span>
            </div>
            <button className="btn btn--sm" onClick={() => onNavigate('azkar')}>
              {azkarProgress >= 1 ? 'مراجعة' : 'ابدأ'}
              <ArrowLeft size={14} />
            </button>
          </div>

          <div className="azkar-strip">
            <Rosette size={46} stroke="var(--brass-2)" weight={1.1} petals={false} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 14 }}>المسبحة</span>
              <span className="muted" style={{ fontSize: 11.5 }}>
                {tasbih.total} تسبيحة · {tasbih.cycles} دورة
              </span>
            </div>
            <button className="btn btn--sm" onClick={() => onNavigate('tasbih')}>
              افتح
            </button>
          </div>

          <div className="azkar-strip" style={{ display: 'flex', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span>ختمة القرآن</span>
                <span className="num muted">
                  {toArabicDigits(juzDone)} / {toArabicDigits(30)}
                </span>
              </div>
              <div className="progress progress--brass">
                <div className="progress__fill" style={{ width: `${(juzDone / 30) * 100}%` }} />
              </div>
            </div>
            <button className="btn btn--sm" onClick={() => onNavigate('khitma')} style={{ flex: 'none' }}>
              تابع
            </button>
          </div>
        </div>

        <div className="band">
          <div className="band__head">
            <h2 className="band__title">التقويم</h2>
            <span className="band__meta">{day.timeZone.replace('_', ' ')}</span>
          </div>

          <div className="stack">
            <div className="stack__row">
              <span className="stack__label">التاريخ الهجري</span>
              <span className="stack__value stack__value--display">{day.hijri.formatted}</span>
            </div>
            {occasion && (
              <div className="stack__row">
                <span className="stack__label">{occasion.label}</span>
                <span className="stack__value">
                  {occasion.daysAway === 0 ? 'اليوم' : `بعد ${toArabicDigits(occasion.daysAway)} يوم`}
                </span>
              </div>
            )}
            <div className="stack__row">
              <span className="stack__label">منتصف الليل</span>
              <span className="stack__value num">{to12Hour(day.midnight.time)}</span>
            </div>
            <div className="stack__row">
              <span className="stack__label">الثلث الأخير</span>
              <span className="stack__value num">{to12Hour(day.lastThird.time)}</span>
            </div>
            <div className="stack__row">
              <span className="stack__label">اتجاه القبلة</span>
              <span className="stack__value">
                <span className="ltr num">{day.qibla.toFixed(1)}°</span>
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
