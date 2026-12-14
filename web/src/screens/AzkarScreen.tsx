import { useMemo, useState } from 'react'
import { morningAzkar, eveningAzkar, dailyAzkar, ruqyahCategories, type ZikrItem } from '../../../core/content/index.ts'
import { toArabicDigits, to12Hour } from '../../../core/prayer.ts'
import type { AzkarState, Settings } from '../lib/settings.ts'
import { Bell, Check, Play, Reset } from '../components/Icons.tsx'
import { vibrate } from '../lib/notify.ts'

type Tab = 'morning' | 'evening' | 'daily' | 'ruqyah'

type Props = {
  settings: Settings
  update: (patch: Partial<Settings>) => void
  azkar: AzkarState
  setAzkar: (next: AzkarState) => void
  onToast: (msg: string) => void
}

function ZikrRow({
  item,
  index,
  count,
  target,
  onIncrement,
  onReset,
}: {
  item: ZikrItem
  index: number
  count: number
  target: number
  onIncrement: () => void
  onReset: () => void
}) {
  const done = count >= target
  return (
    <li className={`zikr${done ? ' is-done' : ''}`}>
      <div className="zikr__head">
        <span className="zikr__title">{item.title ?? `ذكر ${toArabicDigits(index + 1)}`}</span>
        {done ? (
          <span className="zikr__badge" style={{ color: 'var(--green-2)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Check size={12} /> تم
          </span>
        ) : (
          <span className="zikr__badge">
            يُقال {toArabicDigits(target)} {target > 2 ? 'مرات' : target === 2 ? 'مرتين' : 'مرة'}
          </span>
        )}
      </div>
      <p className="zikr__text" onClick={onIncrement} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && onIncrement()}>
        {item.text}
      </p>
      <div className="zikr__foot">
        <div className="zikr__counter">
          <b className="num">{toArabicDigits(count)}</b>
          <span>/ {toArabicDigits(target)}</span>
          <span className="zikr__track" aria-hidden="true">
            <span style={{ width: `${Math.min(100, (count / target) * 100)}%` }} />
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn btn--ghost btn--sm" onClick={onIncrement} aria-label="زد العدد">
            عدّ
          </button>
          <button className="btn btn--ghost btn--sm" onClick={onReset} aria-label="إعادة">
            <Reset size={13} />
          </button>
        </div>
      </div>
    </li>
  )
}

export default function AzkarScreen({ settings, update, azkar, setAzkar, onToast }: Props) {
  const [tab, setTab] = useState<Tab>('morning')
  const [category, setCategory] = useState(0)

  const list = tab === 'morning' ? morningAzkar : tab === 'evening' ? eveningAzkar : []

  const bump = (key: string, target: number) => {
    const current = azkar.counts[key] ?? 0
    const next = Math.min(target, current + 1)
    setAzkar({ ...azkar, counts: { ...azkar.counts, [key]: next } })
    if (settings.tasbih.vibrate) vibrate(next >= target ? [12, 40, 12] : 8)
    if (next === target) onToast('تمّ الذكر')
  }

  const reset = (key: string) => {
    const counts = { ...azkar.counts }
    delete counts[key]
    setAzkar({ ...azkar, counts })
  }

  const totalTarget = useMemo(() => list.reduce((sum, z) => sum + (z.count ?? 1), 0), [list])
  const totalDone = useMemo(
    () => list.reduce((sum, z, i) => sum + Math.min(z.count ?? 1, azkar.counts[`${tab}:${i}`] ?? 0), 0),
    [list, azkar.counts, tab],
  )

  return (
    <div className="screen">
      <div className="screen__head">
        <h1 className="screen__title">الأذكار</h1>
        <p className="screen__note">
          {tab === 'ruqyah' ? 'الرقية الشرعية كما وردت في السنة' : `${toArabicDigits(totalDone)} من ${toArabicDigits(totalTarget)} ذكرًا في هذا الورد`}
        </p>
      </div>

      <div className="azkar__toolbar">
        <div className="segmented">
          <button className={tab === 'morning' ? 'is-on' : ''} onClick={() => setTab('morning')}>
            الصباح
          </button>
          <button className={tab === 'evening' ? 'is-on' : ''} onClick={() => setTab('evening')}>
            المساء
          </button>
          <button className={tab === 'daily' ? 'is-on' : ''} onClick={() => setTab('daily')}>
            أذكار اليوم
          </button>
          <button className={tab === 'ruqyah' ? 'is-on' : ''} onClick={() => setTab('ruqyah')}>
            الرقية
          </button>
        </div>

        {(tab === 'morning' || tab === 'evening') && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Bell size={15} />
            <span className="eyebrow">تذكير</span>
            <input
              className="input num"
              style={{ width: 92, height: 32 }}
              type="time"
              value={tab === 'morning' ? settings.azkar.morningTime : settings.azkar.eveningTime}
              onChange={e =>
                update({
                  azkar:
                    tab === 'morning'
                      ? { ...settings.azkar, morningTime: e.target.value, morningEnabled: true }
                      : { ...settings.azkar, eveningTime: e.target.value, eveningEnabled: true },
                })
              }
            />
            <button
              className={`switch ${(tab === 'morning' ? settings.azkar.morningEnabled : settings.azkar.eveningEnabled) ? 'is-on' : ''}`}
              aria-label="تشغيل التذكير"
              onClick={() =>
                update({
                  azkar:
                    tab === 'morning'
                      ? { ...settings.azkar, morningEnabled: !settings.azkar.morningEnabled }
                      : { ...settings.azkar, eveningEnabled: !settings.azkar.eveningEnabled },
                })
              }
            />
          </div>
        )}
      </div>

      {(tab === 'morning' || tab === 'evening') && (
        <ol>
          {list.map((item, i) => {
            const key = `${tab}:${i}`
            const target = item.count ?? 1
            return (
              <ZikrRow
                key={key}
                item={item}
                index={i}
                count={azkar.counts[key] ?? 0}
                target={target}
                onIncrement={() => bump(key, target)}
                onReset={() => reset(key)}
              />
            )
          })}
        </ol>
      )}

      {tab === 'daily' && (
        <>
          <div className="phrase-list" style={{ marginBottom: 18 }}>
            {dailyAzkar.map((c, i) => (
              <button key={c.id} className={`chip${category === i ? ' is-on' : ''}`} onClick={() => setCategory(i)}>
                {c.title}
              </button>
            ))}
          </div>
          <ol>
            {dailyAzkar[category]?.items.map((item, i) => {
              const key = `daily:${dailyAzkar[category].id}:${i}`
              const target = item.count ?? 1
              return (
                <ZikrRow
                  key={key}
                  item={item}
                  index={i}
                  count={azkar.counts[key] ?? 0}
                  target={target}
                  onIncrement={() => bump(key, target)}
                  onReset={() => reset(key)}
                />
              )
            })}
          </ol>
        </>
      )}

      {tab === 'ruqyah' && (
        <>
          <div className="phrase-list" style={{ marginBottom: 18 }}>
            {ruqyahCategories.map((c, i) => (
              <button key={c.id} className={`chip${category === i ? ' is-on' : ''}`} onClick={() => setCategory(i)}>
                {c.title}
              </button>
            ))}
          </div>
          <ol>
            {ruqyahCategories[category]?.items.map((item, i) => {
              const key = `ruqyah:${item.id}`
              const target = item.repeat ?? 1
              return (
                <ZikrRow
                  key={key}
                  item={{ title: `${item.title} — ${item.source}`, text: item.text }}
                  index={i}
                  count={azkar.counts[key] ?? 0}
                  target={target}
                  onIncrement={() => bump(key, target)}
                  onReset={() => reset(key)}
                />
              )
            })}
          </ol>
        </>
      )}

      <p className="eyebrow" style={{ marginTop: 28, display: 'flex', alignItems: 'center', gap: 6 }}>
        <Play size={12} /> اضغط على نص الذكر ليُحصى، والعدّ محفوظ لهذا اليوم
        {settings.azkar.morningEnabled && ` · تذكير الصباح ${to12Hour(settings.azkar.morningTime)}`}
      </p>
    </div>
  )
}
