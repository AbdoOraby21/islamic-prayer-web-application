/**
 * Content that used to live inside the page. It is now data: the API serves it,
 * the web client keeps a bundled copy so the app still works offline.
 */
import { azkarMorning } from './azkarMorning.ts'
import { azkarEvening } from './azkarEvening.ts'
import { azkarCategories } from './azkarCategories.ts'
import { ruqyahCategories as ruqyah } from './ruqyah.ts'
import { featuredDuas as duas } from './duas.ts'
import { tasbeehOptions as tasbeeh } from './tasbeeh.ts'
import { eidTakbeerOptions as eidTakbeer } from './eidTakbeer.ts'
import { prayerRakaat as prayerRakaat } from './prayerRakaat.ts'
import { prayerLessons } from './prayerLessons.ts'
import { quizQuestions as quiz } from './quiz.ts'
import { surahs } from './surahs.ts'
import { reciters } from './reciters.ts'

export type ZikrItem = { title?: string; text: string; count?: number; audioId?: number }

export const morningAzkar = azkarMorning as ZikrItem[]
export const eveningAzkar = azkarEvening as ZikrItem[]
export const dailyAzkar = azkarCategories as {
  id: string; title: string; icon?: string; items: ZikrItem[]
}[]
export const ruqyahCategories = ruqyah as {
  id: string; title: string; icon?: string; items: {
    id: string; title: string; text: string; source: string; repeat: number; hasAudio: boolean; audioId?: number
  }[]
}[]
export const featuredDuas = duas as { id: number; title: string; text: string; source?: string }[]
export const tasbeehPhrases = tasbeeh as { text: string; target: number }[]
export const eidTakbeerPhrases = eidTakbeer as { label: string; text: string; color: string; bg: string; border: string }[]
export const prayerRakaatTable = prayerRakaat as {
  name: string; fard: number; sunnaBefore: number; sunnaAfter: number; icon?: string
}[]
export const lessons = prayerLessons as {
  id: string; title: string; icon?: string; description?: string
  steps?: { title: string; desc: string; detail?: string }[]
}[]
export const quizQuestions = quiz as { q: string; options: string[]; correct: number }[]
export const surahList = surahs
export const reciterList = reciters as { id: string; name: string; type: string; server: string }[]

export const azkarPeriods = [
  { id: 'morning', label: 'أذكار الصباح', from: 'fajr', to: 'dhuhr', items: morningAzkar },
  { id: 'evening', label: 'أذكار المساء', from: 'asr', to: 'isha', items: eveningAzkar },
] as const

export type AzkarPeriodId = 'morning' | 'evening'
