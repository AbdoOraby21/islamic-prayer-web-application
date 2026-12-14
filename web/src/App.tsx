import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { computePrayerDay, dateInZone, to12Hour, toArabicDigits, type PrayerDay } from '../../core/prayer.ts'
import PrayerScreen from './screens/PrayerScreen.tsx'
import AzkarScreen from './screens/AzkarScreen.tsx'
import SettingsScreen from './screens/SettingsScreen.tsx'
import { LearnScreen } from './screens/LearnScreen.tsx'
import { DuasScreen, KhitmaScreen, QiblaScreen, TasbihScreen } from './screens/DevotionalScreens.tsx'
import {
  loadAzkar,
  loadKhatma,
  loadSettings,
  loadTasbih,
  saveAzkar,
  saveKhatma,
  saveSettings,
  saveTasbih,
  type AzkarState,
  type KhatmaState,
  type Settings,
  type TasbihState,
} from './lib/settings.ts'
import { useNow } from './lib/hooks.ts'
import { ensureSession, fetchPrayerDay, health, pushPreferences, pushTasbih, registerDevice } from './lib/api.ts'
import { permission, playAdhan, registerServiceWorker, show, vibrate } from './lib/notify.ts'
import { Beads, Book, Cap, Close, Compass, Gear, Hands, Index, Mosque, Pin, Star8 } from './components/Icons.tsx'
import { Rosette } from './components/Ornaments.tsx'

const TABS = [
  { id: 'prayer', label: 'الصلاة', hint: 'المواقيت والعد التنازلي' },
  { id: 'azkar', label: 'الأذكار', hint: 'الصباح والمساء والرقية' },
  { id: 'tasbih', label: 'المسبحة', hint: 'عدّاد التسبيح' },
  { id: 'qibla', label: 'القبلة', hint: 'اتجاه الكعبة' },
  { id: 'khitma', label: 'الختمة', hint: 'متابعة قراءة القرآن' },
  { id: 'duas', label: 'الأدعية', hint: 'أدعية مأثورة' },
  { id: 'learn', label: 'تعلّم', hint: 'الركعات والوضوء والمسابقة' },
  { id: 'settings', label: 'الإعدادات', hint: 'الموقع والأذان والتنبيهات' },
] as const

type TabId = (typeof TABS)[number]['id']

const ICONS: Record<TabId, React.ReactNode> = {
  prayer: <Mosque size={21} />,
  azkar: <Star8 size={21} />,
  tasbih: <Beads size={21} />,
  qibla: <Compass size={21} />,
  khitma: <Book size={21} />,
  duas: <Hands size={21} />,
  learn: <Cap size={21} />,
  settings: <Gear size={21} />,
}

const BOTTOM: TabId[] = ['prayer', 'azkar', 'tasbih', 'qibla']

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export default function App() {
  const [tab, setTab] = useState<TabId>(() => {
    const fromHash = (typeof location !== 'undefined' ? location.hash.replace('#', '') : '') as TabId
    return TABS.some(t => t.id === fromHash) ? fromHash : 'prayer'
  })
  const [indexOpen, setIndexOpen] = useState(false)
  const [settings, setSettings] = useState<Settings>(loadSettings)
  const [tasbih, setTasbihState] = useState<TasbihState>(loadTasbih)
  const [khatma, setKhatmaState] = useState<KhatmaState>(loadKhatma)
  const [serverDay, setServerDay] = useState<PrayerDay | null>(null)
  const [apiStatus, setApiStatus] = useState<'unknown' | 'ok' | 'offline'>('unknown')
  const [toast, setToast] = useState<string | null>(null)
  const now = useNow(1000)

  const timeZone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo'
    } catch {
      return 'Africa/Cairo'
    }
  }, [])

  const today = dateInZone(now, timeZone).iso
  const [azkar, setAzkarState] = useState<AzkarState>(() => loadAzkar(today))

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings(prev => {
      const next = { ...prev, ...patch }
      saveSettings(next)
      return next
    })
  }, [])

  const setTasbih = useCallback((next: TasbihState) => {
    setTasbihState(next)
    saveTasbih(next)
  }, [])

  const setKhatma = useCallback((next: KhatmaState) => {
    setKhatmaState(next)
    saveKhatma(next)
  }, [])

  const setAzkar = useCallback((next: AzkarState) => {
    setAzkarState(next)
    saveAzkar(next)
  }, [])

  // New day: reset the azkar counters.
  useEffect(() => {
    if (azkar.day !== today) setAzkar({ day: today, counts: {} })
  }, [today, azkar.day, setAzkar])

  const localDay = useMemo(
    () =>
      computePrayerDay({
        lat: settings.location.lat,
        lng: settings.location.lng,
        date: today,
        timeZone,
        method: settings.method,
        madhab: settings.madhab,
        adjustments: settings.adjustments,
        label: settings.location.label,
        now,
      }),
    [settings.location, settings.method, settings.madhab, settings.adjustments, today, timeZone, now],
  )

  const day = serverDay && serverDay.date === today ? serverDay : localDay

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 2600)
  }, [])

  // Server: health check, anonymous session, then the authoritative times.
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const ok = await health()
      if (cancelled) return
      setApiStatus(ok ? 'ok' : 'offline')
      if (!ok) return
      await ensureSession()
      try {
        const remote = await fetchPrayerDay({
          lat: settings.location.lat,
          lng: settings.location.lng,
          date: today,
          method: settings.method,
          madhab: settings.madhab,
          tz: timeZone,
          label: settings.location.label,
        })
        if (!cancelled) setServerDay(remote)
      } catch {
        if (!cancelled) setApiStatus('offline')
      }
      registerDevice({ platform: 'web', timezone: timeZone, appVersion: '1.0.0' })
    })()
    return () => {
      cancelled = true
    }
  }, [today, settings.location, settings.method, settings.madhab, timeZone])

  // Push preference changes (debounced) once a session exists.
  const prefTimer = useRef<number | null>(null)
  useEffect(() => {
    if (apiStatus !== 'ok') return
    if (prefTimer.current) window.clearTimeout(prefTimer.current)
    prefTimer.current = window.setTimeout(() => {
      pushPreferences(settings)
    }, 1200)
    return () => {
      if (prefTimer.current) window.clearTimeout(prefTimer.current)
    }
  }, [settings, apiStatus])

  const tasbihTimer = useRef<number | null>(null)
  useEffect(() => {
    if (apiStatus !== 'ok') return
    if (tasbihTimer.current) window.clearTimeout(tasbihTimer.current)
    tasbihTimer.current = window.setTimeout(() => {
      pushTasbih({ count: tasbih.count, target: tasbih.target, total: tasbih.total, cycles: tasbih.cycles })
    }, 2500)
    return () => {
      if (tasbihTimer.current) window.clearTimeout(tasbihTimer.current)
    }
  }, [tasbih, apiStatus])

  // Alerts: adhan, pre-adhan reminder, azkar reminders. Deduped per occurrence.
  const fired = useRef<Set<string>>(new Set())
  useEffect(() => {
    const storeKey = `zikr.fired.${today}`
    try {
      const raw = localStorage.getItem(storeKey)
      if (raw && fired.current.size === 0) fired.current = new Set(JSON.parse(raw) as string[])
    } catch {
      /* ignore */
    }
    const mark = (key: string) => {
      fired.current.add(key)
      try {
        localStorage.setItem(storeKey, JSON.stringify([...fired.current]))
      } catch {
        /* ignore */
      }
    }

    const nowMs = now.getTime()

    for (const moment of day.times) {
      if (moment.key === 'sunrise') continue
      const at = new Date(moment.timestamp).getTime()
      const key = `adhan:${moment.timestamp}`

      if (settings.adhan.preMinutes > 0) {
        const preAt = at - settings.adhan.preMinutes * 60_000
        const preKey = `pre:${moment.timestamp}`
        if (nowMs >= preAt && nowMs - preAt < 60_000 && !fired.current.has(preKey)) {
          mark(preKey)
          show(`بعد ${toArabicDigits(settings.adhan.preMinutes)} دقيقة`, `${moment.label} ${to12Hour(moment.time)}`, `pre-${moment.key}`)
          showToast(`بعد ${toArabicDigits(settings.adhan.preMinutes)} دقيقة: ${moment.label}`)
        }
      }

      if (nowMs >= at && nowMs - at < 90_000 && !fired.current.has(key)) {
        mark(key)
        if (!settings.adhan.global || !settings.adhan.perPrayer[moment.key]) continue
        if (settings.adhan.mode === 'sound') playAdhan()
        if (settings.adhan.mode === 'vibrate' || settings.tasbih.vibrate) vibrate([18, 60, 18, 60, 26])
        show(`حان وقت ${moment.label}`, `${to12Hour(moment.time)} — ${settings.location.label}`, `adhan-${moment.key}`)
        showToast(`حان وقت ${moment.label}`)
      }
    }

    const hhmm = `${pad(now.getHours())}:${pad(now.getMinutes())}`
    if (settings.azkar.morningEnabled && hhmm === settings.azkar.morningTime) {
      const key = `azkar:morning:${today}`
      if (!fired.current.has(key)) {
        mark(key)
        show('أذكار الصباح', 'وقت وردك الصباحي', 'azkar-morning')
        showToast('وقت أذكار الصباح')
      }
    }
    if (settings.azkar.eveningEnabled && hhmm === settings.azkar.eveningTime) {
      const key = `azkar:evening:${today}`
      if (!fired.current.has(key)) {
        mark(key)
        show('أذكار المساء', 'وقت وردك المسائي', 'azkar-evening')
        showToast('وقت أذكار المساء')
      }
    }
  }, [now, day, settings, today, showToast])

  useEffect(() => {
    if (import.meta.env.PROD) registerServiceWorker()
    if (permission() === 'default') {
      /* asked from settings, never on load */
    }
  }, [])

  const azkarProgress = useMemo(() => {
    const { morningAzkar, eveningAzkar } = contentRef
    const all = [...morningAzkar, ...eveningAzkar]
    const target = all.reduce((s, z) => s + (z.count ?? 1), 0)
    let done = 0
    morningAzkar.forEach((z, i) => {
      done += Math.min(z.count ?? 1, azkar.counts[`morning:${i}`] ?? 0)
    })
    eveningAzkar.forEach((z, i) => {
      done += Math.min(z.count ?? 1, azkar.counts[`evening:${i}`] ?? 0)
    })
    return target === 0 ? 0 : done / target
  }, [azkar.counts])

  const gregorian = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now)
    } catch {
      return today
    }
  }, [now, today])

  const go = (next: string) => {
    setTab(next as TabId)
    setIndexOpen(false)
    try {
      history.replaceState(null, '', `#${next}`)
    } catch {
      /* ignore */
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="shell">
      <aside className="rail">
        <div className="rail__mark">
          <Rosette size={34} stroke="var(--green)" weight={1.15} petals={false} />
          <span className="rail__word">ذِكْر</span>
        </div>
        <nav className="rail__nav" aria-label="أقسام التطبيق">
          {TABS.map(t => (
            <button
              key={t.id}
              className={`navitem${tab === t.id ? ' is-active' : ''}`}
              onClick={() => go(t.id)}
              title={t.hint}
            >
              {ICONS[t.id]}
              <span className="navitem__label">{t.label}</span>
              <span className="navitem__bar" />
            </button>
          ))}
        </nav>
        <div className="rail__foot">
          <span>صُنع بعناية</span>
          <br />
          <span>© {toArabicDigits(new Date().getFullYear())}</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar__date">
            <span className="topbar__hijri">{day.hijri.formatted}</span>
            <span className="topbar__greg">{gregorian}</span>
          </div>
          <div className="topbar__right">
            <button className="place" onClick={() => go('settings')}>
              <Pin size={13} />
              {settings.location.label}
              <span className={`dot ${apiStatus === 'ok' ? 'dot--live' : ''}`} />
            </button>
            <button className="btn btn--ghost btn--sm" onClick={() => setIndexOpen(true)} aria-label="الفهرس">
              <Index size={18} />
            </button>
          </div>
        </header>

        {tab === 'prayer' && (
          <PrayerScreen
            day={day}
            now={now}
            settings={settings}
            khatma={khatma}
            tasbih={tasbih}
            azkarProgress={azkarProgress}
            onNavigate={go}
          />
        )}
        {tab === 'azkar' && (
          <AzkarScreen settings={settings} update={update} azkar={azkar} setAzkar={setAzkar} onToast={showToast} />
        )}
        {tab === 'tasbih' && <TasbihScreen settings={settings} update={update} tasbih={tasbih} setTasbih={setTasbih} />}
        {tab === 'qibla' && <QiblaScreen day={day} settings={settings} />}
        {tab === 'khitma' && <KhitmaScreen khatma={khatma} setKhatma={setKhatma} now={now} timeZone={timeZone} />}
        {tab === 'duas' && <DuasScreen day={day} />}
        {tab === 'learn' && <LearnScreen />}
        {tab === 'settings' && (
          <SettingsScreen settings={settings} update={update} day={day} apiStatus={apiStatus} onToast={showToast} />
        )}
      </main>

      <nav className="tabbar" aria-label="التنقل">
        {BOTTOM.map(id => {
          const t = TABS.find(x => x.id === id)!
          return (
            <button key={id} className={`tabbar__item${tab === id ? ' is-active' : ''}`} onClick={() => go(id)}>
              {ICONS[id]}
              <span>{t.label}</span>
            </button>
          )
        })}
        <button className="tabbar__item" onClick={() => setIndexOpen(true)}>
          <Index size={21} />
          <span>الفهرس</span>
        </button>
      </nav>

      {indexOpen && (
        <div className="sheet" role="dialog" aria-label="فهرس الأقسام">
          <div className="sheet__head">
            <span className="sheet__title">الفهرس</span>
            <button className="btn btn--ghost btn--sm" onClick={() => setIndexOpen(false)} aria-label="إغلاق">
              <Close size={18} />
            </button>
          </div>
          <div className="sheet__body">
            {TABS.map((t, i) => (
              <button key={t.id} className="sheet__item" onClick={() => go(t.id)}>
                <span className="sheet__num num">{toArabicDigits(i + 1)}</span>
                <span className="sheet__label">{t.label}</span>
                <span className="sheet__hint">{t.hint}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          <span className="toast__inner">{toast}</span>
        </div>
      )}
    </div>
  )
}

import { morningAzkar, eveningAzkar } from '../../core/content/index.ts'
const contentRef = { morningAzkar, eveningAzkar }
