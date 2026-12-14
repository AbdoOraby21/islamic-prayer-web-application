import { useEffect, useState } from 'react'

/** A ticking clock at a fixed interval (default: one second). */
export function useNow(intervalMs = 1000): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])
  return now
}

export function useLocalStorageFlag(key: string): [boolean, (v: boolean) => void] {
  const [value, setValue] = useState(() => {
    try {
      return localStorage.getItem(key) === '1'
    } catch {
      return false
    }
  })
  const set = (v: boolean) => {
    setValue(v)
    try {
      if (v) localStorage.setItem(key, '1')
      else localStorage.removeItem(key)
    } catch {
      /* ignore */
    }
  }
  return [value, set]
}
