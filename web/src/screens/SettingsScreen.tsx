import { useMemo, useState } from 'react'
import { MADHABS, METHODS, PRAYERS, to12Hour, type PrayerDay } from '../../../core/prayer.ts'
import { cities, searchCities } from '../../../core/cities.ts'
import type { Settings } from '../lib/settings.ts'
import { Bell, Check, Link, Pin, Volume } from '../components/Icons.tsx'
import { playAdhan, stopAdhan, unlockAudio } from '../lib/notify.ts'
import { setApiBase } from '../lib/api.ts'

type Props = {
  settings: Settings
  update: (patch: Partial<Settings>) => void
  day: PrayerDay
  apiStatus: 'unknown' | 'ok' | 'offline'
  onToast: (msg: string) => void
}

export default function SettingsScreen({ settings, update, day, apiStatus, onToast }: Props) {
  const [cityQuery, setCityQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const matches = useMemo(() => (cityQuery ? searchCities(cityQuery, 8) : cities.slice(0, 6)), [cityQuery])

  const useGeolocation = () => {
    if (!navigator.geolocation) {
      onToast('المتصفح لا يدعم تحديد الموقع')
      return
    }
    setBusy(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setBusy(false)
        update({
          location: {
            lat: Number(pos.coords.latitude.toFixed(4)),
            lng: Number(pos.coords.longitude.toFixed(4)),
            label: 'موقعي الحالي',
            source: 'geo',
          },
        })
        onToast('تم تحديث الموقع')
      },
      () => {
        setBusy(false)
        onToast('تعذّر تحديد الموقع، اختر مدينتك يدويًا')
      },
      { timeout: 8000, maximumAge: 600000 },
    )
  }

  const enableSound = async () => {
    const ok = await unlockAudio()
    update({ soundUnlocked: ok })
    if (ok) onToast('الصوت جاهز — جرّبه الآن')
    else onToast('لم يسمح المتصفح بالصوت، اضغط مرة أخرى')
  }

  return (
    <div className="screen">
      <div className="screen__head">
        <h1 className="screen__title">الإعدادات</h1>
        <p className="screen__note">كل ما هنا محفوظ على جهازك، ويُزامن مع الخادم عند توفره</p>
      </div>

      <div className="settings">
        <div>
          <section className="setgroup">
            <div className="setgroup__head">
              <h2 className="setgroup__title">الموقع</h2>
              <span className="setgroup__hint">{settings.location.label}</span>
            </div>

            <div className="row">
              <div className="row__main">
                <span className="row__title">الإحداثيات</span>
                <span className="row__sub">
                  <span className="ltr num">{settings.location.lat.toFixed(4)}, {settings.location.lng.toFixed(4)}</span> ·{' '}
                  {settings.location.source === 'geo' ? 'من الجهاز' : settings.location.source === 'city' ? 'مدينة مختارة' : 'يدوي'}
                </span>
              </div>
              <button className="btn btn--sm" onClick={useGeolocation} disabled={busy}>
                <Pin size={14} /> {busy ? 'جارٍ…' : 'موقعي'}
              </button>
            </div>

            <div className="row" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 10 }}>
              <input
                className="input"
                style={{ width: '100%' }}
                placeholder="ابحث عن مدينة"
                value={cityQuery}
                onChange={e => setCityQuery(e.target.value)}
              />
              <div className="phrase-list">
                {matches.map(c => (
                  <button
                    key={`${c.name}-${c.lat}`}
                    className={`chip${settings.location.label === c.name ? ' is-on' : ''}`}
                    onClick={() => {
                      update({ location: { lat: c.lat, lng: c.lng, label: c.name, source: 'city' } })
                      setCityQuery('')
                    }}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="setgroup">
            <div className="setgroup__head">
              <h2 className="setgroup__title">الحساب</h2>
              <span className="setgroup__hint ltr num">{day.method.angles}</span>
            </div>

            <div className="field" style={{ marginBottom: 14 }}>
              <label className="field__label">طريقة الحساب</label>
              <select
                className="input"
                value={settings.method}
                onChange={e => update({ method: e.target.value as Settings['method'] })}
              >
                {METHODS.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.label} — {m.region}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field__label">مذهب العصر</label>
              <div className="segmented">
                {MADHABS.map(m => (
                  <button
                    key={m.id}
                    className={settings.madhab === m.id ? 'is-on' : ''}
                    onClick={() => update({ madhab: m.id })}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <span className="field__hint">{MADHABS.find(m => m.id === settings.madhab)?.note}</span>
            </div>
          </section>

          <section className="setgroup">
            <div className="setgroup__head">
              <h2 className="setgroup__title">التعديل اليدوي</h2>
              <span className="setgroup__hint">دقائق تُضاف أو تُطرح</span>
            </div>
            <div className="grid-3">
              {PRAYERS.map(p => (
                <div key={p.key} className="field">
                  <label className="field__label">{p.label}</label>
                  <input
                    className="input num"
                    type="number"
                    min={-60}
                    max={60}
                    value={settings.adjustments[p.key]}
                    onChange={e =>
                      update({ adjustments: { ...settings.adjustments, [p.key]: Number(e.target.value) || 0 } })
                    }
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        <div>
          <section className="setgroup">
            <div className="setgroup__head">
              <h2 className="setgroup__title">الأذان</h2>
              <span className="setgroup__hint">{settings.adhan.mode === 'sound' ? 'بالصوت' : settings.adhan.mode === 'vibrate' ? 'اهتزاز' : 'صامت'}</span>
            </div>

            <div className="row">
              <div className="row__main">
                <span className="row__title">تشغيل الأذان</span>
                <span className="row__sub">يحتاج التطبيق مفتوحًا في المتصفح</span>
              </div>
              <button
                className={`switch ${settings.adhan.global ? 'is-on' : ''}`}
                onClick={() => update({ adhan: { ...settings.adhan, global: !settings.adhan.global } })}
                aria-label="تشغيل الأذان"
              />
            </div>

            {PRAYERS.filter(p => p.key !== 'sunrise').map(p => (
              <div key={p.key} className="prayer-toggle">
                <span className="prayer-toggle__name">
                  {p.label}
                  <span className="prayer-toggle__time num">{to12Hour(day.times.find(t => t.key === p.key)?.time ?? '')}</span>
                </span>
                <button
                  className={`switch ${settings.adhan.perPrayer[p.key] ? 'is-on' : ''}`}
                  onClick={() =>
                    update({
                      adhan: {
                        ...settings.adhan,
                        perPrayer: { ...settings.adhan.perPrayer, [p.key]: !settings.adhan.perPrayer[p.key] },
                      },
                    })
                  }
                  aria-label={`أذان ${p.label}`}
                />
              </div>
            ))}

            <div className="field" style={{ marginTop: 14 }}>
              <label className="field__label">وضع التنبيه</label>
              <div className="segmented">
                {[
                  { id: 'sound', label: 'صوت' },
                  { id: 'vibrate', label: 'اهتزاز' },
                  { id: 'silent', label: 'صامت' },
                ].map(m => (
                  <button
                    key={m.id}
                    className={settings.adhan.mode === m.id ? 'is-on' : ''}
                    onClick={() => update({ adhan: { ...settings.adhan, mode: m.id as Settings['adhan']['mode'] } })}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field" style={{ marginTop: 14 }}>
              <label className="field__label">تنبيه قبل الأذان</label>
              <select
                className="input"
                value={settings.adhan.preMinutes}
                onChange={e => update({ adhan: { ...settings.adhan, preMinutes: Number(e.target.value) } })}
              >
                <option value={0}>بدون</option>
                <option value={5}>٥ دقائق</option>
                <option value={10}>١٠ دقائق</option>
                <option value={15}>١٥ دقيقة</option>
                <option value={20}>٢٠ دقيقة</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
              <button className={`btn btn--sm${settings.soundUnlocked ? '' : ' btn--solid'}`} onClick={enableSound}>
                <Volume size={14} /> {settings.soundUnlocked ? 'الصوت جاهز' : 'تمكين الصوت'}
              </button>
              <button className="btn btn--sm" onClick={() => playAdhan()}>
                جرّب الأذان
              </button>
              <button className="btn btn--sm" onClick={stopAdhan}>
                إيقاف
              </button>
            </div>
          </section>

          <section className="setgroup">
            <div className="setgroup__head">
              <h2 className="setgroup__title">الأذكار</h2>
            </div>
            <div className="row">
              <div className="row__main">
                <span className="row__title">تذكير الصباح</span>
                <span className="row__sub">{to12Hour(settings.azkar.morningTime)}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  className="input num"
                  type="time"
                  style={{ height: 32, width: 92 }}
                  value={settings.azkar.morningTime}
                  onChange={e => update({ azkar: { ...settings.azkar, morningTime: e.target.value } })}
                />
                <button
                  className={`switch ${settings.azkar.morningEnabled ? 'is-on' : ''}`}
                  onClick={() => update({ azkar: { ...settings.azkar, morningEnabled: !settings.azkar.morningEnabled } })}
                  aria-label="تذكير الصباح"
                />
              </div>
            </div>
            <div className="row">
              <div className="row__main">
                <span className="row__title">تذكير المساء</span>
                <span className="row__sub">{to12Hour(settings.azkar.eveningTime)}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  className="input num"
                  type="time"
                  style={{ height: 32, width: 92 }}
                  value={settings.azkar.eveningTime}
                  onChange={e => update({ azkar: { ...settings.azkar, eveningTime: e.target.value } })}
                />
                <button
                  className={`switch ${settings.azkar.eveningEnabled ? 'is-on' : ''}`}
                  onClick={() => update({ azkar: { ...settings.azkar, eveningEnabled: !settings.azkar.eveningEnabled } })}
                  aria-label="تذكير المساء"
                />
              </div>
            </div>
          </section>

          <section className="setgroup">
            <div className="setgroup__head">
              <h2 className="setgroup__title">الخادم</h2>
              <span className="setgroup__hint">
                {apiStatus === 'ok' ? 'متصل' : apiStatus === 'offline' ? 'غير متصل — الحساب محلي' : 'جارٍ الفحص'}
              </span>
            </div>
            <div className="row" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 8 }}>
              <div className="row__main">
                <span className="row__title">عنوان الـ API</span>
                <span className="row__sub">اتركه فارغًا ليعمل التطبيق محليًا بالكامل</span>
              </div>
              <input
                className="input"
                style={{ width: '100%', direction: 'ltr' }}
                placeholder="https://api.example.com"
                defaultValue={settings.apiBase}
                onBlur={e => {
                  setApiBase(e.target.value.trim())
                  update({ apiBase: e.target.value.trim() })
                  onToast('سيُستخدم العنوان بعد إعادة التحميل')
                }}
              />
            </div>
            <div className="notice" style={{ marginTop: 12 }}>
              <Link size={14} />
              <span>
                نفس الواجهة تعمل بلا خادم: المواقيت تُحسب في المتصفح بنفس الكود الذي يستخدمه الخادم،
                والتزامن يعمل عند توفر الاتصال.
              </span>
            </div>
          </section>

          <section className="setgroup">
            <div className="setgroup__head">
              <h2 className="setgroup__title">عن التطبيق</h2>
            </div>
            <div className="stack">
              <div className="stack__row">
                <span className="stack__label">الإصدار</span>
                <span className="stack__value num">1.0.0</span>
              </div>
              <div className="stack__row">
                <span className="stack__label">حالة الإشعارات</span>
                <span className="stack__value">
                  {typeof Notification === 'undefined' ? 'غير مدعومة' : Notification.permission === 'granted' ? 'مسموحة' : Notification.permission === 'denied' ? 'مرفوضة' : 'لم تُطلب'}
                </span>
              </div>
              <div className="stack__row">
                <span className="stack__label">الخط</span>
                <span className="stack__value">Aref Ruqaa · IBM Plex Sans Arabic · Amiri</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button
                className="btn btn--sm"
                onClick={async () => {
                  const { requestPermission } = await import('../lib/notify.ts')
                  const p = await requestPermission()
                  onToast(p === 'granted' ? 'تم تفعيل الإشعارات' : 'لم يتم تفعيل الإشعارات')
                }}
              >
                <Bell size={14} /> تفعيل الإشعارات
              </button>
              <button
                className="btn btn--sm"
                onClick={() => {
                  onToast('تم حفظ الإعدادات')
                }}
              >
                <Check size={14} /> تم
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
