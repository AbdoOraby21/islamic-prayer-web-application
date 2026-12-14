/** Notifications + the adhan audio element. */

export type NotifyPermission = 'unsupported' | 'default' | 'granted' | 'denied'

export function permission(): NotifyPermission {
  if (typeof Notification === 'undefined') return 'unsupported'
  return Notification.permission as NotifyPermission
}

export async function requestPermission(): Promise<NotifyPermission> {
  if (typeof Notification === 'undefined') return 'unsupported'
  try {
    return (await Notification.requestPermission()) as NotifyPermission
  } catch {
    return 'denied'
  }
}

let swReg: ServiceWorkerRegistration | null = null

export async function registerServiceWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) return
  try {
    swReg = await navigator.serviceWorker.register('/sw.js')
  } catch {
    swReg = null
  }
}

export async function show(title: string, body: string, tag = 'zikr'): Promise<void> {
  if (permission() !== 'granted') return
  const options: NotificationOptions = {
    body,
    tag,
    dir: 'rtl',
    lang: 'ar',
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-96.png',
    requireInteraction: false,
  }
  try {
    const reg = swReg ?? (await navigator.serviceWorker?.getRegistration())
    if (reg) {
      await reg.showNotification(title, options)
      return
    }
  } catch {
    /* fall through */
  }
  try {
    new Notification(title, options)
  } catch {
    /* some browsers require the SW path */
  }
}

/* ------------------------------------------------------------------ audio */

let audio: HTMLAudioElement | null = null

export function adhanAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio('/audio/adhan.mp3')
    audio.preload = 'auto'
    audio.volume = 1
  }
  return audio
}

/**
 * Browsers only allow audio after a gesture. The settings screen exposes a
 * "تمكين الصوت" button that calls this once; the flag is persisted.
 */
export async function unlockAudio(): Promise<boolean> {
  try {
    const el = adhanAudio()
    const prev = el.volume
    el.volume = 0.001
    await el.play()
    el.pause()
    el.currentTime = 0
    el.volume = prev
    return true
  } catch {
    return false
  }
}

export async function playAdhan(): Promise<boolean> {
  try {
    const el = adhanAudio()
    el.currentTime = 0
    el.volume = 1
    await el.play()
    return true
  } catch {
    return false
  }
}

export function stopAdhan() {
  if (!audio) return
  audio.pause()
  audio.currentTime = 0
}

export function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern)
  } catch {
    /* not supported */
  }
}
