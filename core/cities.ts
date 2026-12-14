/**
 * City list for the picker. Coordinates and IANA timezones verified against the
 * Open-Meteo geocoding API on 2026-12-12; Egypt first, then the region and a few
 * diaspora cities.
 */
export type City = { name: string; lat: number; lng: number; timeZone: string; country: string }

export const cities: City[] = [
  { name: 'القاهرة', lat: 30.0626, lng: 31.2497, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'الإسكندرية', lat: 31.2018, lng: 29.9158, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'الجيزة', lat: 30.0094, lng: 31.2086, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'شبرا الخيمة', lat: 30.1251, lng: 31.2505, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'بورسعيد', lat: 31.2653, lng: 32.3019, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'السويس', lat: 29.9737, lng: 32.5263, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'الإسماعيلية', lat: 30.6043, lng: 32.2722, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'كفر الشيخ', lat: 31.1117, lng: 30.9399, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'دمنهور', lat: 31.0341, lng: 30.4682, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'طنطا', lat: 30.7885, lng: 31.0019, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'المنصورة', lat: 34.8616, lng: -1.3394, timeZone: 'Africa/Algiers', country: 'DZ' },
  { name: 'الزقازيق', lat: 30.5877, lng: 31.502, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'بنها', lat: 30.4598, lng: 31.1842, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'دمياط', lat: 31.4165, lng: 31.8133, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'أسوان', lat: 24.0908, lng: 32.8994, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'الأقصر', lat: 25.6989, lng: 32.6421, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'قنا', lat: 40.7336, lng: 19.5303, timeZone: 'Europe/Tirane', country: 'AL' },
  { name: 'سوهاج', lat: 26.557, lng: 31.6948, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'أسيوط', lat: 27.181, lng: 31.1837, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'المنيا', lat: 28.0919, lng: 30.7581, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'بني سويف', lat: 29.0744, lng: 31.0979, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'الغردقة', lat: 27.2574, lng: 33.8129, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'الطور', lat: 28.2417, lng: 33.6222, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'العريش', lat: 31.1316, lng: 33.7984, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'مرسى مطروح', lat: 31.3529, lng: 27.2372, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'مكة المكرمة', lat: 21.4266, lng: 39.8256, timeZone: 'Asia/Riyadh', country: 'SA' },
  { name: 'المدينة المنورة', lat: 24.4686, lng: 39.6142, timeZone: 'Asia/Riyadh', country: 'SA' },
  { name: 'الرياض', lat: 24.6877, lng: 46.7219, timeZone: 'Asia/Riyadh', country: 'SA' },
  { name: 'جدة', lat: 21.4901, lng: 39.1862, timeZone: 'Asia/Riyadh', country: 'SA' },
  { name: 'دبي', lat: 25.0772, lng: 55.3093, timeZone: 'Asia/Dubai', country: 'AE' },
  { name: 'أبو ظبي', lat: 24.4512, lng: 54.397, timeZone: 'Asia/Dubai', country: 'AE' },
  { name: 'مدينة الكويت', lat: 29.367, lng: 47.9743, timeZone: 'Asia/Kuwait', country: 'KW' },
  { name: 'الدوحة', lat: 25.2855, lng: 51.531, timeZone: 'Asia/Qatar', country: 'QA' },
  { name: 'المنامة', lat: 26.2279, lng: 50.5857, timeZone: 'Asia/Bahrain', country: 'BH' },
  { name: 'مسقط', lat: 23.5841, lng: 58.4078, timeZone: 'Asia/Muscat', country: 'OM' },
  { name: 'عمّان', lat: 31.9552, lng: 35.945, timeZone: 'Asia/Amman', country: 'JO' },
  { name: 'بيروت', lat: 33.8933, lng: 35.5016, timeZone: 'Asia/Beirut', country: 'LB' },
  { name: 'بغداد', lat: 33.3406, lng: 44.4009, timeZone: 'Asia/Baghdad', country: 'IQ' },
  { name: 'الخرطوم', lat: 15.5518, lng: 32.5324, timeZone: 'Africa/Khartoum', country: 'SD' },
  { name: 'طرابلس', lat: 32.8874, lng: 13.1873, timeZone: 'Africa/Tripoli', country: 'LY' },
  { name: 'تونس', lat: 36.819, lng: 10.1658, timeZone: 'Africa/Tunis', country: 'TN' },
  { name: 'الجزائر', lat: 36.7323, lng: 3.0875, timeZone: 'Africa/Algiers', country: 'DZ' },
  { name: 'الدار البيضاء', lat: 33.5883, lng: -7.6114, timeZone: 'Africa/Casablanca', country: 'MA' },
  { name: 'إستانبول', lat: 41.0138, lng: 28.9497, timeZone: 'Europe/Istanbul', country: 'TR' },
  { name: 'لندن', lat: 51.5085, lng: -0.1257, timeZone: 'Europe/London', country: 'GB' },
  { name: 'برلين', lat: 52.5244, lng: 13.4105, timeZone: 'Europe/Berlin', country: 'DE' },
  { name: 'باريس', lat: 48.8534, lng: 2.3488, timeZone: 'Europe/Paris', country: 'FR' },
  { name: 'تورونتو', lat: 43.7064, lng: -79.3986, timeZone: 'America/Toronto', country: 'CA' },
  { name: 'نيويورك', lat: 40.7143, lng: -74.006, timeZone: 'America/New_York', country: 'US' },
  { name: 'الخارجة', lat: 25.25, lng: 30.55, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'الفيوم', lat: 29.3167, lng: 30.8333, timeZone: 'Africa/Cairo', country: 'EG' },
  { name: 'شبين الكوم', lat: 30.5526, lng: 31.009, timeZone: 'Africa/Cairo', country: 'EG' },
]

export const defaultCity = cities[0]

export function findCity(name: string): City | undefined {
  return cities.find(c => c.name === name)
}

export function searchCities(query: string, limit = 8): City[] {
  const q = query.trim()
  if (!q) return cities.slice(0, limit)
  return cities.filter(c => c.name.includes(q)).slice(0, limit)
}
