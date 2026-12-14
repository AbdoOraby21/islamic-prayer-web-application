/**
 * Line icons drawn on a 24px grid, 1.4 stroke, currentColor.
 * Deliberately geometric: no filled blobs, no emoji.
 */
import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { size?: number }

function Svg({ size = 22, children, ...rest }: P) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const Moon = (p: P) => (
  <Svg {...p}>
    <path d="M16.2 3.4a8.6 8.6 0 1 0 4.4 13.1A9.2 9.2 0 0 1 16.2 3.4Z" />
  </Svg>
)

export const Sunrise = (p: P) => (
  <Svg {...p}>
    <path d="M2.5 19h19" />
    <path d="M7.5 19a4.5 4.5 0 0 1 9 0" />
    <path d="M12 3.6v3.2M5.4 7.1l1.9 1.9M18.6 7.1l-1.9 1.9" />
  </Svg>
)

export const Sun = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="4.1" />
    <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4L17 7M7 17l-1.6 1.6" />
  </Svg>
)

export const SunLow = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="13.4" r="3.9" />
    <path d="M12 4.2v2M4.6 6.6l1.5 1.5M19.4 6.6l-1.5 1.5M3 21h18" />
  </Svg>
)

export const Sunset = (p: P) => (
  <Svg {...p}>
    <path d="M2.5 19h19" />
    <path d="M7.5 19a4.5 4.5 0 0 1 9 0" />
    <path d="M12 8.4V4.2M9.6 6.6 12 4.2l2.4 2.4" />
  </Svg>
)

export const Night = (p: P) => (
  <Svg {...p}>
    <path d="M14.8 3.6a7.6 7.6 0 1 0 4.2 12.2 8.2 8.2 0 0 1-4.2-12.2Z" />
    <path d="M6.2 5.1v2.2M5.1 6.2h2.2" />
  </Svg>
)

export const Compass = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.6" />
    <path d="M15.4 8.6 13.6 13.6 8.6 15.4l1.8-5 5-1.8Z" />
  </Svg>
)

export const Beads = (p: P) => (
  <Svg {...p}>
    <path d="M6.6 4.6a8.6 8.6 0 1 1-1.5 12.9" />
    <circle cx="6.2" cy="6.4" r="1.5" />
    <circle cx="4.1" cy="13.6" r="1.5" />
    <circle cx="18.6" cy="5.6" r="1.5" />
    <circle cx="20.1" cy="12" r="1.5" />
    <path d="M5.1 18.6v2.4" />
  </Svg>
)

export const Book = (p: P) => (
  <Svg {...p}>
    <path d="M12 6.4C10.4 5 8.3 4.4 4.6 4.4v12.4c3.7 0 5.8.6 7.4 2 1.6-1.4 3.7-2 7.4-2V4.4c-3.7 0-5.8.6-7.4 2Z" />
    <path d="M12 6.4v12.4" />
  </Svg>
)

export const Hands = (p: P) => (
  <Svg {...p}>
    <path d="M4.6 11.4c0 4.2 3.2 7.4 7.4 7.4s7.4-3.2 7.4-7.4" />
    <path d="M7.4 11.2V5.6M12 10.6V4.2M16.6 11.2V5.6" />
  </Svg>
)

export const Question = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.6" />
    <path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9" />
    <path d="M12 17h.01" />
  </Svg>
)

export const Cap = (p: P) => (
  <Svg {...p}>
    <path d="M2.8 9.2 12 5l9.2 4.2L12 13.4 2.8 9.2Z" />
    <path d="M6.4 11v4.6c0 1.4 2.5 2.6 5.6 2.6s5.6-1.2 5.6-2.6V11" />
  </Svg>
)

export const Gear = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="3.1" />
    <path d="M12 3.2v2.1M12 18.7v2.1M3.2 12h2.1M18.7 12h2.1M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M18.2 5.8l-1.5 1.5M7.3 16.7l-1.5 1.5" />
  </Svg>
)

export const Bell = (p: P) => (
  <Svg {...p}>
    <path d="M18.4 16.4V11a6.4 6.4 0 1 0-12.8 0v5.4L4 18.6h16l-1.6-2.2Z" />
    <path d="M10 21.2a2.2 2.2 0 0 0 4 0" />
  </Svg>
)

export const BellOff = (p: P) => (
  <Svg {...p}>
    <path d="M18.4 16.4V11a6.4 6.4 0 0 0-9.8-5.4M5.6 8.6A6.4 6.4 0 0 0 5.6 11v5.4L4 18.6h13.6" />
    <path d="M10 21.2a2.2 2.2 0 0 0 4 0" />
    <path d="M3.4 3.4l17.2 17.2" />
  </Svg>
)

export const Calendar = (p: P) => (
  <Svg {...p}>
    <rect x="3.6" y="5.4" width="16.8" height="15" rx="1.2" />
    <path d="M3.6 10h16.8M8.4 3.4v3.6M15.6 3.4v3.6" />
  </Svg>
)

export const Pin = (p: P) => (
  <Svg {...p}>
    <path d="M12 21c4-4.4 6.4-7.6 6.4-10.6a6.4 6.4 0 1 0-12.8 0C5.6 13.4 8 16.6 12 21Z" />
    <circle cx="12" cy="10.2" r="2.4" />
  </Svg>
)

export const Check = (p: P) => (
  <Svg {...p}>
    <path d="M4.8 12.6 9.4 17 19.2 6.8" />
  </Svg>
)

export const Close = (p: P) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
)

export const Chevron = (p: P) => (
  <Svg {...p}>
    <path d="M8 10l4 4 4-4" />
  </Svg>
)

export const Volume = (p: P) => (
  <Svg {...p}>
    <path d="M4.4 9.6h3L12 5.6v12.8l-4.6-4H4.4V9.6Z" />
    <path d="M15.4 9.2a4 4 0 0 1 0 5.6M18 6.6a7.6 7.6 0 0 1 0 10.8" />
  </Svg>
)

export const Vibrate = (p: P) => (
  <Svg {...p}>
    <rect x="8.4" y="4.4" width="7.2" height="15.2" rx="1.4" />
    <path d="M4.6 8.4v7.2M2.2 10.4v3.2M19.4 8.4v7.2M21.8 10.4v3.2" />
  </Svg>
)

export const Plus = (p: P) => (
  <Svg {...p}>
    <path d="M12 5.4v13.2M5.4 12h13.2" />
  </Svg>
)

export const Minus = (p: P) => (
  <Svg {...p}>
    <path d="M5.4 12h13.2" />
  </Svg>
)

export const Reset = (p: P) => (
  <Svg {...p}>
    <path d="M4.4 12a7.6 7.6 0 1 0 2.4-5.5" />
    <path d="M4.2 4.6v4.2h4.2" />
  </Svg>
)

export const Index = (p: P) => (
  <Svg {...p}>
    <path d="M4 6.4h16M4 12h16M4 17.6h10" />
  </Svg>
)

export const Quran = (p: P) => (
  <Svg {...p}>
    <path d="M5.2 5.2h5.2a1.6 1.6 0 0 1 1.6 1.6v12.4a1.4 1.4 0 0 0-1.4-1.4H5.2V5.2Z" />
    <path d="M18.8 5.2h-5.2a1.6 1.6 0 0 0-1.6 1.6v12.4a1.4 1.4 0 0 1 1.4-1.4h5.4V5.2Z" />
  </Svg>
)

export const Mosque = (p: P) => (
  <Svg {...p}>
    <path d="M6 20v-7.4a6 6 0 0 1 12 0V20" />
    <path d="M3.4 20h17.2" />
    <path d="M10.4 20v-3.4a1.6 1.6 0 0 1 3.2 0V20" />
    <path d="M12 4.2v2" />
  </Svg>
)

export const Star8 = (p: P) => (
  <Svg {...p}>
    <path d="M12 3.2 14.5 9l5.8-2.5L17.8 12l2.5 5.8-5.8-2.5L12 20.8 9.5 15.3 3.7 17.8 6.2 12 3.7 6.5 9.5 9 12 3.2Z" />
  </Svg>
)

export const ArrowLeft = (p: P) => (
  <Svg {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Svg>
)

export const Play = (p: P) => (
  <Svg {...p}>
    <path d="M8.6 5.4 18 12l-9.4 6.6V5.4Z" />
  </Svg>
)

export const Pause = (p: P) => (
  <Svg {...p}>
    <path d="M9.4 5.4v13.2M14.6 5.4v13.2" />
  </Svg>
)

export const Info = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.6" />
    <path d="M12 11v5.4M12 7.8h.01" />
  </Svg>
)

export const Link = (p: P) => (
  <Svg {...p}>
    <path d="M10.2 13.8a3.6 3.6 0 0 0 5.1 0l2.4-2.4a3.6 3.6 0 1 0-5.1-5.1l-1.2 1.2" />
    <path d="M13.8 10.2a3.6 3.6 0 0 0-5.1 0l-2.4 2.4a3.6 3.6 0 1 0 5.1 5.1l1.2-1.2" />
  </Svg>
)

export const prayerIcon = (key: string, size = 20) => {
  switch (key) {
    case 'fajr': return <Moon size={size} />
    case 'sunrise': return <Sunrise size={size} />
    case 'dhuhr': return <Sun size={size} />
    case 'asr': return <SunLow size={size} />
    case 'maghrib': return <Sunset size={size} />
    case 'isha': return <Night size={size} />
    default: return <Sun size={size} />
  }
}
