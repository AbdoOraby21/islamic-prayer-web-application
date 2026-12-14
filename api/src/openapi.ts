/** The contract, kept as data so it cannot drift from the docs page. */
export const openapi = {
  openapi: '3.1.0',
  info: {
    title: 'Zikr API',
    version: '1.0.0',
    description:
      'Prayer times, azkar and duas as data, Hijri dates, qibla, preferences and device registration for the Zikr web app and the mobile client.',
  },
  servers: [{ url: '/' }],
  tags: [
    { name: 'prayer' },
    { name: 'content' },
    { name: 'account' },
    { name: 'devices' },
    { name: 'community' },
  ],
  paths: {
    '/health': { get: { summary: 'Liveness', tags: ['prayer'], responses: { '200': { description: 'ok' } } } },
    '/v1/meta': {
      get: {
        summary: 'Calculation methods, madhabs and prayer keys',
        tags: ['prayer'],
        responses: { '200': { description: 'Reference data' } },
      },
    },
    '/v1/prayer-times': {
      get: {
        summary: 'Prayer times for one day',
        tags: ['prayer'],
        parameters: [
          { name: 'lat', in: 'query', required: true, schema: { type: 'number' } },
          { name: 'lng', in: 'query', required: true, schema: { type: 'number' } },
          { name: 'date', in: 'query', schema: { type: 'string', format: 'date' }, description: 'Defaults to today in tz' },
          { name: 'tz', in: 'query', schema: { type: 'string' }, description: 'IANA timezone, default UTC' },
          {
            name: 'method',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['egyptian', 'mwl', 'umm-al-qura', 'isna', 'karachi', 'dubai', 'kuwait', 'qatar', 'singapore', 'turkey', 'tehran', 'moonsighting'],
            },
          },
          { name: 'madhab', in: 'query', schema: { type: 'string', enum: ['shafi', 'hanafi'] } },
          { name: 'label', in: 'query', schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'PrayerDay' }, '400': { description: 'Invalid coordinates' } },
      },
    },
    '/v1/prayer-times/month': {
      get: {
        summary: 'Prayer times for a whole month',
        tags: ['prayer'],
        parameters: [
          { name: 'lat', in: 'query', required: true, schema: { type: 'number' } },
          { name: 'lng', in: 'query', required: true, schema: { type: 'number' } },
          { name: 'month', in: 'query', schema: { type: 'string' }, description: 'YYYY-MM, defaults to current month' },
          { name: 'tz', in: 'query', schema: { type: 'string' } },
          { name: 'method', in: 'query', schema: { type: 'string' } },
          { name: 'madhab', in: 'query', schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'List of PrayerDay' } },
      },
    },
    '/v1/qibla': {
      get: {
        summary: 'Qibla bearing and distance to the Kaaba',
        tags: ['prayer'],
        parameters: [
          { name: 'lat', in: 'query', required: true, schema: { type: 'number' } },
          { name: 'lng', in: 'query', required: true, schema: { type: 'number' } },
        ],
        responses: { '200': { description: '{ bearing, distanceKm }' } },
      },
    },
    '/v1/hijri': {
      get: {
        summary: 'Hijri date for a Gregorian date',
        tags: ['prayer'],
        parameters: [
          { name: 'date', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'tz', in: 'query', schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'HijriDate' } },
      },
    },
    '/v1/cities': {
      get: {
        summary: 'City search for the location picker',
        tags: ['prayer'],
        parameters: [{ name: 'q', in: 'query', schema: { type: 'string' } }],
        responses: { '200': { description: '{ cities: City[] }' } },
      },
    },
    '/v1/azkar': {
      get: {
        summary: 'Azkar as data',
        tags: ['content'],
        parameters: [{ name: 'period', in: 'query', schema: { type: 'string', enum: ['morning', 'evening', 'daily'] } }],
        responses: { '200': { description: '{ period, items }' } },
      },
    },
    '/v1/duas': { get: { summary: 'Featured duas', tags: ['content'], responses: { '200': { description: '{ duas }' } } } },
    '/v1/quran/surahs': {
      get: { summary: 'Surah index', tags: ['content'], responses: { '200': { description: '{ surahs }' } } },
    },
    '/v1/auth/anon': {
      post: {
        summary: 'Create an anonymous account and return a bearer token',
        tags: ['account'],
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: { type: 'object', properties: { deviceId: { type: 'string' }, platform: { type: 'string' } } },
            },
          },
        },
        responses: { '201': { description: '{ token, userId }' } },
      },
    },
    '/v1/me/preferences': {
      get: { summary: 'Read synced preferences', tags: ['account'], security: [{ bearer: [] }], responses: { '200': { description: '{ preferences }' } } },
      put: { summary: 'Replace synced preferences', tags: ['account'], security: [{ bearer: [] }], responses: { '200': { description: '{ ok: true }' } } },
    },
    '/v1/me/tasbih': {
      get: { summary: 'Read synced tasbih counters', tags: ['account'], security: [{ bearer: [] }], responses: { '200': { description: 'Tasbih' } } },
      put: { summary: 'Write synced tasbih counters', tags: ['account'], security: [{ bearer: [] }], responses: { '200': { description: 'Tasbih' } } },
    },
    '/v1/devices': {
      post: {
        summary: 'Register a device for push notifications',
        tags: ['devices'],
        security: [{ bearer: [] }],
        responses: { '201': { description: '{ deviceId }' } },
      },
    },
    '/v1/devices/{id}': {
      delete: { summary: 'Remove a device', tags: ['devices'], security: [{ bearer: [] }], responses: { '200': { description: '{ ok: true }' } } },
    },
    '/v1/dua-requests': {
      get: { summary: 'Public dua wall', tags: ['community'], responses: { '200': { description: '{ requests }' } } },
      post: { summary: 'Post a dua request', tags: ['community'], responses: { '201': { description: 'DuaRequest' } } },
    },
    '/v1/dua-requests/{id}/pray': {
      post: { summary: 'Say amen to a request', tags: ['community'], responses: { '200': { description: 'DuaRequest' } } },
    },
  },
  components: { securitySchemes: { bearer: { type: 'http', scheme: 'bearer' } } },
} as const
