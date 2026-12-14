import { useEffect, useMemo, useState } from 'react'
import { tasbeehPhrases, featuredDuas, surahList } from '../../../core/content/index.ts'
import { toArabicDigits, to12Hour, type PrayerDay } from '../../../core/prayer.ts'
import { upcomingOccasions } from '../../../core/occasions.ts'
import { BeadLoop, CompassRose, OrnamentRule, Rosette } from '../components/Ornaments.tsx'
import { ArrowLeft, Compass, Minus, Plus, Reset, Vibrate } from '../components/Icons.tsx'
import { vibrate } from '../lib/notify.ts'
import type { KhatmaState, Settings, TasbihState } from '../lib/settings.ts'

/* ------------------------------------------------------------------- tasbih */

export function TasbihScreen({
  settings,
  update,
  tasbih,
  setTasbih,
}: {
  settings: Settings
  update: (patch: Partial<Settings>) => void
  tasbih: TasbihState
  setTasbih: (next: TasbihState) => void
}) {
  const phrase = tasbeehPhrases[tasbih.phraseIndex] ?? tasbeehPhrases[0]
  const target = tasbih.target

  const tap = () => {
    const count = tasbih.count + 1
    const finished = count >= target
    const next: TasbihState = {
      ...tasbih,
      count: finished ? 0 : count,
      total: tasbih.total + 1,
      cycles: finished ? tasbih.cycles + 1 : tasbih.cycles,
      updatedAt: Date.now(),
    }
    setTasbih(next)
    if (settings.tasbih.vibrate) vibrate(finished ? [14, 50, 14, 50, 22] : 9)
  }

  return (
    <div className="screen">
      <div className="screen__head">
        <h1 className="screen__title">المسبحة</h1>
        <p className="screen__note">العدد محفوظ، ويُزامن مع حسابك حين يكون الخادم متاحًا</p>
      </div>

      <div className="tasbih">
        <button className="beads" onClick={tap} aria-label={`${phrase.text} — زد العدد`}>
          <BeadLoop className="beads__svg" total={target} done={tasbih.count} />
          <span className="beads__center">
            <span className="beads__phrase">{phrase.text}</span>
            <span className="beads__count num">{tasbih.count}</span>
            <span className="beads__target num">من {target}</span>
          </span>
        </button>

        <div className="tasbih__side">
          <div>
            <p className="eyebrow" style={{ marginBottom: 8 }}>
              اختر الذكر
            </p>
            <div className="phrase-list">
              {tasbeehPhrases.map((p, i) => (
                <button
                  key={p.text}
                  className={`chip${i === tasbih.phraseIndex ? ' is-on' : ''}`}
                  onClick={() => setTasbih({ ...tasbih, phraseIndex: i, count: 0, target: p.target })}
                >
                  {p.text}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow" style={{ marginBottom: 8 }}>
              العدد المستهدف
            </p>
            <div className="phrase-list">
              {[33, 66, 100, 1000].map(n => (
                <button
                  key={n}
                  className={`chip${target === n ? ' is-on' : ''}`}
                  onClick={() => setTasbih({ ...tasbih, target: n, count: Math.min(tasbih.count, n - 1) })}
                >
                  {toArabicDigits(n)}
                </button>
              ))}
            </div>
          </div>

          <div className="tasbih__stats">
            <div className="stat">
              <span className="stat__label">إجمالي التسبيح</span>
              <span className="stat__value num">{tasbih.total}</span>
            </div>
            <div className="stat">
              <span className="stat__label">دورات مكتملة</span>
              <span className="stat__value num">{tasbih.cycles}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn--sm" onClick={() => setTasbih({ ...tasbih, count: 0 })}>
              <Reset size={13} /> تصفير العد
            </button>
            <button className="btn btn--sm" onClick={() => setTasbih({ ...tasbih, total: 0, cycles: 0, count: 0 })}>
              تصفير الإجمالي
            </button>
            <button
              className={`btn btn--sm${settings.tasbih.vibrate ? ' btn--solid' : ''}`}
              onClick={() => update({ tasbih: { ...settings.tasbih, vibrate: !settings.tasbih.vibrate } })}
            >
              <Vibrate size={14} /> اهتزاز
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------- qibla */

type OrientationPermission = { requestPermission?: () => Promise<string> }

export function QiblaScreen({ day, settings }: { day: PrayerDay; settings: Settings }) {
  const [heading, setHeading] = useState<number | null>(null)
  const [enabled, setEnabled] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const qibla = day.qibla

  useEffect(() => {
    if (!enabled) return
    const handler = (event: DeviceOrientationEvent) => {
      const webkit = (event as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading
      if (typeof webkit === 'number' && !Number.isNaN(webkit)) {
        setHeading(webkit)
        return
      }
      if (typeof event.alpha === 'number') setHeading((360 - event.alpha) % 360)
    }
    window.addEventListener('deviceorientationabsolute' as keyof WindowEventMap, handler as EventListener, true)
    window.addEventListener('deviceorientation', handler, true)
    return () => {
      window.removeEventListener('deviceorientationabsolute' as keyof WindowEventMap, handler as EventListener, true)
      window.removeEventListener('deviceorientation', handler, true)
    }
  }, [enabled])

  const enable = async () => {
    const DOE = DeviceOrientationEvent as unknown as OrientationPermission
    try {
      if (DOE.requestPermission) {
        const res = await DOE.requestPermission()
        if (res !== 'granted') {
          setError('لم يُسمح بالوصول إلى البوصلة. يمكنك الاعتماد على الدرجة المكتوبة.')
          return
        }
      }
      setEnabled(true)
      setError(null)
    } catch {
      setError('المتصفح لا يمنح قراءة البوصلة على هذا الجهاز.')
    }
  }

  const diff = heading === null ? null : (qibla - heading + 360) % 360
  const aligned = diff !== null && (diff < 6 || diff > 354)

  return (
    <div className="screen">
      <div className="screen__head">
        <h1 className="screen__title">القبلة</h1>
        <p className="screen__note">اتجاه الكعبة من {settings.location.label}</p>
      </div>

      <div className="qibla">
        <div>
          <div className="rose">
            <CompassRose className="rose__svg" angle={qibla} heading={heading} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 8, marginTop: 4 }}>
            <span className="rose__deg num ltr">{qibla.toFixed(1)}°</span>
            <span className="rose__unit">من الشمال الحقيقي</span>
          </div>
          <p className="rose__caption" style={{ textAlign: 'center', marginTop: 2 }}>
            {aligned ? 'أنت في اتجاه القبلة' : 'أدر الجهاز حتى يشير السهم إلى أعلى'}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="stack">
            <div className="stack__row">
              <span className="stack__label">الموقع</span>
              <span className="stack__value">
                {settings.location.label} ·{' '}
                <span className="ltr num">
                  {settings.location.lat.toFixed(3)}, {settings.location.lng.toFixed(3)}
                </span>
              </span>
            </div>
            <div className="stack__row">
              <span className="stack__label">اتجاه القبلة</span>
              <span className="stack__value">
                <span className="ltr num">{qibla.toFixed(1)}°</span> شمالًا
              </span>
            </div>
            <div className="stack__row">
              <span className="stack__label">قراءة البوصلة</span>
              <span className="stack__value">
                {heading === null ? 'غير مفعّلة' : <span className="ltr num">{heading.toFixed(0)}°</span>}
              </span>
            </div>
            <div className="stack__row">
              <span className="stack__label">المسافة إلى مكة</span>
              <span className="stack__value">
                <span className="ltr num">{Math.round(distanceKm(settings.location.lat, settings.location.lng))}</span> كم
              </span>
            </div>
          </div>

          {!enabled && (
            <button className="btn btn--solid" onClick={enable}>
              <Compass size={15} /> تفعيل البوصلة
            </button>
          )}

          {error && <div className="notice">{error}</div>}

          <div className="notice">
            البوصلة المغناطيسية تتأثر بالمعادن والأجهزة. حرّك الهاتف على شكل رقم ٨ ثم توقف عن الحركة. إن لم تتوفر
            البوصلة، استخدم الدرجة المكتوبة مع بوصلة عادية أو تطبيق الخرائط.
          </div>
        </div>
      </div>
    </div>
  )
}

function distanceKm(lat: number, lng: number): number {
  const R = 6371
  const dLat = ((21.4225 - lat) * Math.PI) / 180
  const dLng = ((39.8262 - lng) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat * Math.PI) / 180) * Math.cos((21.4225 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

/* ------------------------------------------------------------------- khitma */

export function KhitmaScreen({
  khatma,
  setKhatma,
  now,
  timeZone,
}: {
  khatma: KhatmaState
  setKhatma: (next: KhatmaState) => void
  now: Date
  timeZone: string
}) {
  const done = khatma.juz.filter(Boolean).length
  const occasions = useMemo(() => upcomingOccasions(now, timeZone).slice(0, 4), [now, timeZone])

  const toggle = (i: number) => {
    const juz = khatma.juz.slice()
    juz[i] = !juz[i]
    const completed = juz.every(Boolean) ? khatma.completed + 1 : khatma.completed
    setKhatma({ juz: completed > khatma.completed ? Array(30).fill(false) : juz, completed })
    if (completed > khatma.completed) vibrate([16, 60, 16, 60, 24])
  }

  return (
    <div className="screen">
      <div className="screen__head">
        <h1 className="screen__title">ختمة القرآن</h1>
        <p className="screen__note">
          {toArabicDigits(done)} جزءًا من {toArabicDigits(30)} · {toArabicDigits(khatma.completed)} ختمة مكتملة
        </p>
      </div>

      <div className="khitma">
        <div>
          <div className="progress progress--brass" style={{ marginBottom: 20 }}>
            <div className="progress__fill" style={{ width: `${(done / 30) * 100}%` }} />
          </div>
          <div className="juz-grid">
            {khatma.juz.map((isDone, i) => (
              <button
                key={i}
                className={`juz${isDone ? ' is-done' : ''}`}
                onClick={() => toggle(i)}
                aria-label={`الجزء ${i + 1}`}
              >
                {toArabicDigits(i + 1)}
              </button>
            ))}
          </div>

          <div style={{ marginTop: 28 }}>
            <p className="eyebrow" style={{ marginBottom: 10 }}>
              فهرس السور
            </p>
            <ul className="surah-list">
              {surahList.map(s => (
                <li key={s.number}>
                  <span className="n num">{toArabicDigits(s.number)}</span>
                  <span>{s.name}</span>
                  <span className="muted" style={{ marginInlineStart: 'auto', fontSize: 10.5 }}>
                    {toArabicDigits(s.ayahs)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="tasbih__stats">
            <div className="stat">
              <span className="stat__label">الأجزاء المقروءة</span>
              <span className="stat__value num">{toArabicDigits(done)}</span>
            </div>
            <div className="stat">
              <span className="stat__label">ختمات</span>
              <span className="stat__value num">{toArabicDigits(khatma.completed)}</span>
            </div>
          </div>

          <div>
            <p className="eyebrow" style={{ marginBottom: 8 }}>
              مواعيد قادمة
            </p>
            {occasions.map(o => (
              <div key={o.id} className="occasion">
                <span className="occasion__name">{o.label}</span>
                <span className="occasion__in">
                  {o.daysAway === 0 ? 'اليوم' : `بعد ${toArabicDigits(o.daysAway)} يوم`}
                </span>
              </div>
            ))}
          </div>

          <div className="notice">اضغط على الجزء عند إتمام قراءته. عند إكمال الثلاثين تُحتسب ختمة وتبدأ واحدة جديدة.</div>
        </div>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------- duas */

export function DuasScreen({ day }: { day: PrayerDay }) {
  const [index, setIndex] = useState(0)
  const featured = featuredDuas[index % featuredDuas.length]

  return (
    <div className="screen">
      <div className="screen__head">
        <h1 className="screen__title">الأدعية</h1>
        <p className="screen__note">من القرآن والسنة، مع مواعيد يُستجاب فيها الدعاء</p>
      </div>

      <section className="dua-feature">
        <span className="eyebrow eyebrow--brass">دعاء اليوم</span>
        <p className="dua-feature__text">{featured.text}</p>
        <div className="dua-feature__meta">
          <span>{featured.title}</span>
          <span style={{ width: 1, height: 10, background: 'var(--line-2)' }} />
          <button className="btn btn--ghost btn--sm" onClick={() => setIndex(i => i + 1)}>
            التالي <ArrowLeft size={13} />
          </button>
        </div>
      </section>

      <div className="bands" style={{ paddingTop: 26 }}>
        <div className="band">
          <div className="band__head">
            <h2 className="band__title">أدعية مختارة</h2>
            <span className="band__meta">{toArabicDigits(featuredDuas.length)} دعاء</span>
          </div>
          <div className="dua-list" style={{ gridTemplateColumns: '1fr' }}>
            {featuredDuas.map(d => (
              <article key={d.id} className="dua-item">
                <h3 className="dua-item__title">{d.title}</h3>
                <p className="dua-item__text">{d.text}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="band">
          <div className="band__head">
            <h2 className="band__title">أوقات الدعاء</h2>
          </div>
          <div className="stack">
            <div className="stack__row">
              <span className="stack__label">الثلث الأخير من الليل</span>
              <span className="stack__value num">{to12Hour(day.lastThird.time)}</span>
            </div>
            <div className="stack__row">
              <span className="stack__label">بين الأذان والإقامة</span>
              <span className="stack__value">عند كل صلاة</span>
            </div>
            <div className="stack__row">
              <span className="stack__label">آخر ساعة من الجمعة</span>
              <span className="stack__value">قبل المغرب</span>
            </div>
            <div className="stack__row">
              <span className="stack__label">عند الإفطار</span>
              <span className="stack__value">في رمضان</span>
            </div>
          </div>
          <OrnamentRule />
          <p className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Rosette size={26} stroke="var(--brass-2)" weight={1.2} petals={false} />
            اللهم تقبّل منا
          </p>
        </div>
      </div>
    </div>
  )
}

export { Plus, Minus }
