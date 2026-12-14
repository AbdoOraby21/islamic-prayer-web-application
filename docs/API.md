# Zikr API — contract v1

One service, no build step, SQLite on disk. It computes prayer times so a mobile
client never reimplements the astronomy, serves the azkar and duas as data
instead of baking them into a page, and holds the per-user state that has to
survive a device change.

Base URL: whatever you deploy it behind. Locally `http://127.0.0.1:8787`.

- All responses are `application/json; charset=utf-8`.
- Timestamps are ISO 8601 UTC. Local clock strings are `HH:MM` in the requested
  `tz`, and every response that contains them also contains the absolute
  timestamp, so a client never has to trust the string alone.
- Authenticated routes take `Authorization: Bearer <token>`.
- Errors are `{ "error": "<code>", "message": "..." }` with a 4xx status.

## Run

```bash
cd api
npm install
node src/server.ts                 # :8787, in-memory DB
PORT=8787 DB_PATH=./data/zikr.db node src/server.ts
npm test                           # node --test, 11 tests
```

If `web/dist` exists the service also serves the built app from `/`, so one
process is the whole product. `/v1/*` is never rewritten to `index.html`.

## Prayer calculation

`method` picks the convention (Fajr/Isha angles, or a fixed interval):

| id | label | region |
| --- | --- | --- |
| `egyptian` (default) | الهيئة المصرية العامة للمساحة | مصر، السودان، ليبيا |
| `mwl` | رابطة العالم الإسلامي | أوروبا والأمريكتين |
| `umm-al-qura` | أم القرى | السعودية |
| `isna` | الجمعية الإسلامية لأمريكا الشمالية | أمريكا الشمالية |
| `karachi` | جامعة العلوم الإسلامية بكراتشي | باكستان والهند |
| `dubai` | هيئة الشؤون الإسلامية بدبي | الإمارات |
| `kuwait` | وزارة الأوقاف الكويتية | الكويت |
| `qatar` | وزارة الأوقاف القطرية | قطر |
| `singapore` | المجلس الإسلامي بسنغافورة | جنوب شرق آسيا |
| `turkey` | رئاسة الشؤون الدينية التركية | تركيا |
| `tehran` | معهد الجيوفيزياء بطهران | إيران |
| `moonsighting` | لجنة رؤية الهلال | عالمي |

`madhab` is `shafi` (default) or `hanafi`; it moves Asr only (shadow factor 1 vs 2).
High-latitude rule is middle-of-the-night. Times are rounded to the nearest minute.

Verification: Cairo (30.0444, 31.2357) on 2026-12-12 with `egyptian` gives
Fajr 05:09, Sunrise 06:41, Dhuhr 11:50, Asr 14:37, Maghrib 16:56, Isha 18:19.
The Egyptian General Authority reference for that date is 05:09 / 06:41 / 11:49 /
14:38 / 16:56 / 18:19 — identical except one minute on Dhuhr and Asr, which is
rounding, not method.

## GET /health

```json
{ "status": "ok", "service": "zikr-api", "time": "2026-12-12T01:53:24.786Z" }
```

## GET /v1/prayer-times

| query | required | notes |
| --- | --- | --- |
| `lat`, `lng` | yes | decimal degrees |
| `date` | no | `YYYY-MM-DD`, defaults to today in `tz` |
| `tz` | no | IANA zone, default `UTC` |
| `method` | no | see table, default `egyptian` |
| `madhab` | no | `shafi` / `hanafi` |
| `label` | no | echoed back, for the UI |

```json
{
  "date": "2026-12-12",
  "timeZone": "Africa/Cairo",
  "location": { "lat": 30.0444, "lng": 31.2357, "label": "القاهرة" },
  "method": { "id": "egyptian", "label": "الهيئة المصرية العامة للمساحة", "region": "مصر، السودان، ليبيا", "angles": "19.5° / 17.5°" },
  "madhab": "shafi",
  "times": [
    { "key": "fajr", "label": "الفجر", "time": "05:09", "timestamp": "2026-12-12T03:09:00.000Z" },
    { "key": "sunrise", "label": "الشروق", "time": "06:41", "timestamp": "2026-12-12T04:41:00.000Z" },
    { "key": "dhuhr", "label": "الظهر", "time": "11:50", "timestamp": "2026-12-12T09:50:00.000Z" },
    { "key": "asr", "label": "العصر", "time": "14:37", "timestamp": "2026-12-12T12:37:00.000Z" },
    { "key": "maghrib", "label": "المغرب", "time": "16:56", "timestamp": "2026-12-12T14:56:00.000Z" },
    { "key": "isha", "label": "العشاء", "time": "18:19", "timestamp": "2026-12-12T16:19:00.000Z" }
  ],
  "sunrise": { "...": "same shape as a times entry" },
  "sunset": { "...": "" },
  "midnight": { "time": "23:03", "timestamp": "2026-12-12T21:03:00.000Z" },
  "lastThird": { "time": "01:05", "timestamp": "2026-12-12T23:05:00.000Z" },
  "hijri": { "day": 3, "month": 7, "monthName": "رجب", "year": 1448, "formatted": "٣ رجب ١٤٤٨ هـ", "iso": "03-07-1448" },
  "qibla": 136.14,
  "next": { "key": "dhuhr", "label": "الظهر", "time": "11:50", "timestamp": "2026-12-12T09:50:00.000Z" },
  "nextIsTomorrow": false
}
```

`next` is resolved against the server clock: the first prayer strictly after now,
and after Isha it is tomorrow's Fajr with `nextIsTomorrow: true`. A client that
wants to tick a countdown should use `next.timestamp`, not `time`.

## GET /v1/prayer-times/month

`lat`, `lng` required; `month=YYYY-MM` (default: current month in `tz`), `tz`,
`method`, `madhab` optional. Returns `{ month, timeZone, days: PrayerDay[] }` —
28 to 31 full day objects, the same shape as above.

## GET /v1/qibla

`lat`, `lng` → `{ "bearing": 136.14, "distanceKm": 1288.3, "kaaba": { "lat": 21.4225, "lng": 39.8262 } }`.
Bearing is degrees from true north, clockwise.

## GET /v1/hijri

`date` (`YYYY-MM-DD`, default today), `tz` → the `hijri` object above. Uses the
Umm al-Qura calendar through `Intl`, so it does not drift with the machine year.

## GET /v1/cities

`q` → `{ "cities": [{ "name": "القاهرة", "lat": 30.0626, "lng": 31.2497, "timeZone": "Africa/Cairo", "country": "EG" }] }`.
52 cities, Egypt first. Coordinates and zones were checked against the Open-Meteo
geocoding API.

## GET /v1/azkar

`period` = `morning` (default) | `evening` | `daily`.

```json
{ "period": "morning", "label": "أذكار الصباح",
  "items": [{ "title": "آية الكرسي", "text": "أَعُوذُ بِاللَّهِ ...", "count": 1 }] }
```

`daily` returns `{ categories: [{ id, title, items: [...] }] }` instead of a flat list.

## GET /v1/duas

`{ "duas": [{ "id": 1, "title": "دعاء الصباح", "text": "اللَّهُمَّ بِكَ أَصْبَحْنَا ..." }] }`

## GET /v1/quran/surahs

`{ "surahs": [{ "number": 1, "name": "الفاتحة", "ayahs": 7, "type": "مكية" }] }` — all 114.

## POST /v1/auth/anon

Anonymous account so the app can sync before anyone signs up. Optional body
`{ "deviceId": "...", "platform": "web" }`.

```json
201 { "token": "<48 hex chars>", "userId": "<uuid>" }
```

The token is bearer-only, long-lived, and there is no password. A real sign-in
(Apple/Google) would add a provider column later without breaking this shape.

## GET / PUT /v1/me/preferences

Auth required. `PUT` stores the body verbatim (it is the client's settings
object) and returns `{ "ok": true, "updatedAt": "..." }`. `GET` returns
`{ "preferences": {...} | null, "updatedAt": "..." }`.

## GET / PUT /v1/me/tasbih

Auth required. `PUT` body `{ "count": 12, "target": 33, "total": 120, "cycles": 3 }`,
all clamped to non-negative integers, `target` at least 1. Both verbs return
`{ "count", "target", "total", "cycles", "updated_at" }`.

## POST /v1/devices · DELETE /v1/devices/:id

Auth required. Registers a device for push and stores the push token:

```json
POST { "deviceId": "phone-1", "platform": "ios", "pushToken": "...", "timezone": "Africa/Cairo", "appVersion": "1.0.0" }
201  { "deviceId": "<uuid>", "platform": "ios", "pushRegistered": true }
```

Upsert is idempotent on `(user, deviceId)`: the same device re-registering gets
the same id and an updated token. `DELETE` removes it and returns `{ "ok": true }`.

This is the table a scheduler would read to send a push at prayer time when the
app is closed. The endpoint exists; the sender does not, and the docs say so
rather than implying closed-app adhan already works.

## GET / POST /v1/dua-requests · POST /v1/dua-requests/:id/pray

The community wall that used to run on a public JSONBin key.

```json
GET  { "requests": [{ "id": "uuid", "name": "أحمد", "text": "اللهم اشفِ أمي", "prayers": 4, "createdAt": "..." }] }
POST { "name": "أحمد", "text": "..." }        -> 201 with the request
POST /{id}/pray  { "deviceId": "..." }        -> the request with prayers incremented
```

`name` is capped at 60 characters and `text` at 600; text under 3 characters is a
400. There is no moderation queue yet — a `hidden` flag exists in the schema and
`GET` already filters on it.

## GET /openapi.json

The same contract as an OpenAPI 3.1 document, generated from `api/src/openapi.ts`.
