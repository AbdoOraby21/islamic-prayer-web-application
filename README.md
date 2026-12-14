# ذِكْر

A prayer app that is also an azkar app: times computed for wherever you are, the
adhan, morning and evening azkar with a reminder, a tasbih, the qibla, the Hijri
date, a khatma tracker, duas, and a quiz. Arabic-first, RTL, warm paper rather
than dark glass.

Two halves:

```
zikr/
  core/        shared TypeScript: prayer math, hijri, qibla, occasions, cities,
               azkar + duas + surah content. Imported by BOTH the web app and
               the API, so the browser can compute offline and still agree with
               the server to the minute.
  web/         React 19 + Vite. Hand-written CSS, no Tailwind, no UI kit.
  api/         Fastify 5 + node:sqlite. The contract in docs/API.md.
  docs/API.md  the API contract
```

## Run

```bash
# the app
cd web && npm install && npm run dev      # http://127.0.0.1:5173, proxies /v1 to :8787

# the API
cd api && npm install && node src/server.ts

# everything from one process, after a build
cd web && npm run build
cd ../api && PORT=8787 DB_PATH=./data/zikr.db node src/server.ts   # app + API on :8787
```

`npm test` in `api/` runs 11 tests on `node --test`; `npm run typecheck` and
`npm run build` in `web/` must stay clean.

## What is where

| screen | what it does |
| --- | --- |
| الصلاة | next prayer, live countdown, the day's board inside a mihrab niche, progress between prayers, midnight and last third |
| الأذكار | morning / evening / daily / ruqyah, tap the text to count, per-item progress, reminder time |
| المسبحة | 33-bead loop, phrase and target, lifetime total, cycles, haptics |
| القبلة | bearing from your coordinates, live compass when the device allows it, distance to Makkah |
| الختمة | 30 juz, khatma count, surah index with ayah counts, upcoming Islamic dates |
| الأدعية | featured dua of the day, selected duas, the hours when dua is answered |
| تعلّم | rakaat table, wudu and prayer steps, a 10-question quiz |
| الإعدادات | location, method, madhab, per-prayer offsets, adhan toggles and mode, azkar reminders, API address |

## Design

- Paper `#F4EEE2`, ink `#191713`, one deep green, brass hairlines. No dark
  surfaces, no gradients as decoration, no glass.
- Aref Ruqaa for the wordmark and the large headings; IBM Plex Sans Arabic for
  everything you operate; Amiri for scripture. All three are self-hosted in
  `web/public/fonts` — no Google Fonts request at runtime, no Inter, no Cairo.
- The prayer board sits inside a mihrab arch; the rosette, the girih band, the
  compass rose and the bead loop are drawn from geometry in
  `web/src/components/Ornaments.tsx`, not imported as art.
- Icons are drawn on a 24px grid at 1.4 stroke. No emoji anywhere in the UI.
- Numbers: clock strings and bearings are LTR-isolated Latin numerals; counts and
  dates use Arabic-Indic numerals. Every numeric run is wrapped so an RTL
  paragraph cannot reorder it.

## Honest limits

- **Adhan with the tab closed does not work in a browser.** The audio and the
  notification fire while the app is open in any tab; iOS and Android both stop
  timers in a closed tab. That is what `/v1/devices` is for: a mobile build
  registers its push token and a scheduler sends the adhan. The settings screen
  says this in plain Arabic instead of pretending.
- Notification permission must be granted once, from the settings screen.
- Audio needs one user gesture first; the settings screen has a "تمكين الصوت"
  button that unlocks it and remembers.
- The compass needs a device with a magnetometer, and permission on iOS. Without
  it the screen still gives the true bearing to read off another compass.
- The API is single-node SQLite. Fine for this, not for a million users.
- No auth provider yet: anonymous accounts only, bearer token, no password.

## Next, if he wants it

1. Push sender (FCM + APNs) reading `/v1/devices`, and a prayer-time scheduler.
2. Real accounts (Apple / Google) so a phone and the browser share one profile.
3. A mushaf reader. The old site fetched 604 pages from a public Quran API; that
   is the one feature not carried over, because it wants its own screen and its
   own caching rather than a corner of the khatma page.
