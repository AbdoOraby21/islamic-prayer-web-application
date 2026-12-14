/**
 * Ornament, drawn rather than imported.
 *
 * The eight-fold rosette, the girih band, the mihrab niche and the compass rose
 * are all constructed from geometry in code, so every line meets where it should.
 */
import { useMemo } from 'react'

const TAU = Math.PI * 2
const pt = (cx: number, cy: number, r: number, angle: number) => {
  const a = angle - Math.PI / 2
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const
}

function poly(points: readonly (readonly [number, number])[]) {
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ') + ' Z'
}

/** Eight-fold rosette: two squares, an octagon, eight petals. */
export function Rosette({
  size = 40,
  stroke = 'currentColor',
  weight = 1,
  petals = true,
  className,
}: {
  size?: number
  stroke?: string
  weight?: number
  petals?: boolean
  className?: string
}) {
  const paths = useMemo(() => {
    const c = 50
    const outer = 46
    const squareA = [0, 1, 2, 3].map(i => pt(c, c, outer * 0.72, (i * TAU) / 4))
    const squareB = [0, 1, 2, 3].map(i => pt(c, c, outer * 0.72, (i * TAU) / 4 + Math.PI / 4))
    const oct = Array.from({ length: 8 }, (_, i) => pt(c, c, outer * 0.42, (i * TAU) / 8))
    const petalPaths = Array.from({ length: 8 }, (_, i) => {
      const a = (i * TAU) / 8
      const tip = pt(c, c, outer, a)
      const l = pt(c, c, outer * 0.44, a - Math.PI / 8)
      const r = pt(c, c, outer * 0.44, a + Math.PI / 8)
      return `M${l[0].toFixed(2)} ${l[1].toFixed(2)} Q${tip[0].toFixed(2)} ${tip[1].toFixed(2)} ${r[0].toFixed(2)} ${r[1].toFixed(2)}`
    })
    return { squareA: poly(squareA), squareB: poly(squareB), oct: poly(oct), petalPaths }
  }, [])

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
      <g stroke={stroke} strokeWidth={weight * 1.6} strokeLinejoin="miter" opacity="0.95">
        <path d={paths.squareA} />
        <path d={paths.squareB} />
      </g>
      <path d={paths.oct} stroke={stroke} strokeWidth={weight * 1.1} opacity="0.7" fill="none" />
      {petals && (
        <g stroke={stroke} strokeWidth={weight} opacity="0.5">
          {paths.petalPaths.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      )}
      <circle cx="50" cy="50" r="2.6" fill={stroke} opacity="0.8" />
    </svg>
  )
}

/**
 * Girih band: an interlaced eight-fold strip, tiled.
 * Used as a hairline divider — the motif repeats every 40 units.
 */
export function GirihBand({ height = 14, className, color = 'currentColor' }: { height?: number; className?: string; color?: string }) {
  return (
    <svg
      className={className}
      width="100%"
      height={height}
      viewBox="0 0 160 20"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ display: 'block', color }}
    >
      <defs>
        <pattern id="girih-tile" width="40" height="20" patternUnits="userSpaceOnUse">
          <g stroke={color} strokeWidth="0.9" fill="none" opacity="0.85">
            <path d="M0 10h40" />
            <path d="M10 2.5 17.5 10 10 17.5 2.5 10Z" />
            <path d="M30 2.5 37.5 10 30 17.5 22.5 10Z" />
            <path d="M10 2.5 20 10 10 17.5M30 2.5 20 10 30 17.5" opacity="0.45" />
          </g>
        </pattern>
      </defs>
      <rect width="160" height="20" fill="url(#girih-tile)" />
    </svg>
  )
}

/**
 * Mihrab niche. The path is a pointed arch with a double frame and a keystone;
 * the SVG stretches to its box, which is how arches behave in masonry.
 */
export function MihrabNiche({ className, color = 'currentColor' }: { className?: string; color?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 440"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      style={{ color }}
    >
      <path
        d="M6 436V206c0-40 8-66 44-92 26-18 60-44 110-72 50 28 84 54 110 72 36 26 44 52 44 92v230"
        stroke={color}
        strokeWidth="1.1"
        opacity="0.75"
      />
      <path
        d="M22 436V210c0-34 8-58 40-82 24-16 58-42 98-68 40 26 74 52 98 68 32 24 40 48 40 82v226"
        stroke={color}
        strokeWidth="0.7"
        opacity="0.35"
      />
      <path d="M2 436h316" stroke={color} strokeWidth="0.9" opacity="0.5" />
      <path d="M160 56l7 11-7 11-7-11 7-11Z" fill={color} opacity="0.45" />
      <circle cx="20" cy="200" r="2.4" fill={color} opacity="0.45" />
      <circle cx="300" cy="200" r="2.4" fill={color} opacity="0.45" />
    </svg>
  )
}

/** Compass rose: bezel with ticks, cardinal letters, eight-point star, needle. */
export function CompassRose({
  angle,
  heading,
  className,
}: {
  angle: number
  heading: number | null
  className?: string
}) {
  const ticks = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => {
        const a = (i * TAU) / 48
        const major = i % 4 === 0
        const r1 = major ? 168 : 176
        const [x1, y1] = pt(200, 200, r1, a)
        const [x2, y2] = pt(200, 200, 186, a)
        return { x1, y1, x2, y2, major }
      }),
    [],
  )

  const star = useMemo(() => {
    const a = [0, 1, 2, 3].map(i => pt(200, 200, 96, (i * TAU) / 4))
    const b = [0, 1, 2, 3].map(i => pt(200, 200, 96, (i * TAU) / 4 + Math.PI / 4))
    return { a: poly(a), b: poly(b) }
  }, [])

  const needleRot = heading === null ? angle : angle - heading

  return (
    <svg className={className} viewBox="0 0 400 400" fill="none" aria-hidden="true">
      <circle cx="200" cy="200" r="192" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <circle cx="200" cy="200" r="188" stroke="currentColor" strokeWidth="0.6" opacity="0.2" />
      {ticks.map((t, i) => (
        <line
          key={i}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke="currentColor"
          strokeWidth={t.major ? 1.1 : 0.6}
          opacity={t.major ? 0.8 : 0.45}
        />
      ))}
      <path d={star.a} stroke="currentColor" strokeWidth="0.9" opacity="0.5" />
      <path d={star.b} stroke="currentColor" strokeWidth="0.9" opacity="0.5" />
      <circle cx="200" cy="200" r="64" stroke="currentColor" strokeWidth="0.7" opacity="0.28" />

      {/* cardinal letters */}
      <g fill="currentColor" fontFamily="'IBM Plex Sans Arabic', sans-serif" fontSize="13" opacity="0.75">
        <text x="200" y="42" textAnchor="middle">ش</text>
        <text x="362" y="205" textAnchor="middle">ق</text>
        <text x="200" y="374" textAnchor="middle">ج</text>
        <text x="38" y="205" textAnchor="middle">غ</text>
      </g>

      {/* needle */}
      <g transform={`rotate(${needleRot} 200 200)`}>
        <path d="M200 104 214 200 200 214 186 200Z" fill="var(--brass-2)" opacity="0.95" />
        <path d="M200 296 214 200 200 186 186 200Z" fill="currentColor" opacity="0.28" />
        <circle cx="200" cy="200" r="5" fill="var(--paper-2)" stroke="currentColor" strokeWidth="1" opacity="0.9" />
      </g>
    </svg>
  )
}

/** Bead loop for the tasbih: 33 beads in three groups of eleven. */
export function BeadLoop({
  total,
  done,
  className,
}: {
  total: number
  done: number
  className?: string
}) {
  const beads = useMemo(() => {
    const count = 33
    const radius = 168
    return Array.from({ length: count }, (_, i) => {
      const a = (i * TAU) / count
      const [x, y] = pt(200, 200, radius, a)
      const groupStart = i % 11 === 0
      const filled = i < Math.min(count, Math.round((done / Math.max(total, 1)) * count))
      return { x, y, groupStart, filled, i }
    })
  }, [done, total])

  return (
    <svg className={className} viewBox="0 0 400 400" fill="none" aria-hidden="true">
      <circle cx="200" cy="200" r="168" stroke="currentColor" strokeWidth="0.6" opacity="0.18" />
      {beads.map(b => (
        <g key={b.i}>
          {b.filled ? (
            <circle cx={b.x} cy={b.y} r={b.groupStart ? 9.4 : 7.2} fill="var(--brass-2)" opacity="0.95" />
          ) : (
            <circle
              cx={b.x}
              cy={b.y}
              r={b.groupStart ? 9.4 : 7.2}
              fill="var(--paper-2)"
              stroke="currentColor"
              strokeWidth={b.groupStart ? 1.1 : 0.8}
              opacity={b.groupStart ? 0.75 : 0.45}
            />
          )}
          {b.groupStart && <circle cx={b.x} cy={b.y} r="2.2" fill="currentColor" opacity="0.5" />}
        </g>
      ))}
      <circle cx="200" cy="200" r="126" stroke="currentColor" strokeWidth="0.5" opacity="0.12" />
    </svg>
  )
}

/** Progress ring for the azkar strip. */
export function Ring({ value, size = 52 }: { value: number; size?: number }) {
  const r = 22
  const c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox="0 0 52 52" fill="none" aria-hidden="true">
      <circle cx="26" cy="26" r={r} stroke="currentColor" strokeWidth="1.4" opacity="0.16" />
      <circle
        cx="26"
        cy="26"
        r={r}
        stroke="var(--green-2)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray={`${c * Math.min(Math.max(value, 0), 1)} ${c}`}
        style={{ transition: 'stroke-dasharray .5s cubic-bezier(.22,.61,.36,1)' }}
      />
    </svg>
  )
}

/** Thin divider with a centred diamond. */
export function OrnamentRule({ className }: { className?: string }) {
  return (
    <div className={className} style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--brass-2)' }} aria-hidden="true">
      <span style={{ flex: 1, height: 1, background: 'var(--line)' }} />
      <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
        <path d="M5 .8 9.2 5 5 9.2.8 5 5 .8Z" stroke="currentColor" strokeWidth="1" />
      </svg>
      <span style={{ flex: 1, height: 1, background: 'var(--line)' }} />
    </div>
  )
}
