// Where the sun and moon are for a moment and a place, to within a degree
// or so: plenty for lighting a sky. Angles in radians; azimuth is measured
// clockwise from north.
const RAD = Math.PI / 180
const J2000 = Date.UTC(2000, 0, 1, 12)
const DAY = 86_400_000

export interface Body {
  elevation: number
  azimuth: number
}

function horizontal(
  ra: number,
  dec: number,
  d: number,
  lat: number,
  lon: number
): Body {
  const gmst = (18.697374558 + 24.06570982441908 * d) * 15
  const h = (gmst + lon) * RAD - ra
  const φ = lat * RAD
  const elevation = Math.asin(
    Math.sin(φ) * Math.sin(dec) + Math.cos(φ) * Math.cos(dec) * Math.cos(h)
  )
  const azimuth =
    Math.atan2(
      -Math.sin(h),
      Math.tan(dec) * Math.cos(φ) - Math.sin(φ) * Math.cos(h)
    ) +
    Math.PI * 2
  return { elevation, azimuth: azimuth % (Math.PI * 2) }
}

function sunEcliptic(d: number) {
  const g = (357.529 + 0.98560028 * d) * RAD
  const q = 280.459 + 0.98564736 * d
  const l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD
  const e = (23.439 - 0.00000036 * d) * RAD
  return {
    ra: Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)),
    dec: Math.asin(Math.sin(e) * Math.sin(l)),
    l,
    e,
  }
}

export function sunAt(date: Date, lat: number, lon: number): Body {
  const d = (date.getTime() - J2000) / DAY
  const { ra, dec } = sunEcliptic(d)
  return horizontal(ra, dec, d, lat, lon)
}

// 0 is new moon, 0.5 full.
export function moonPhase(date: Date) {
  const knownNew = Date.UTC(2000, 0, 6, 18, 14)
  const p = ((date.getTime() - knownNew) / DAY / 29.530588) % 1
  return p < 0 ? p + 1 : p
}

// The moon sits along the ecliptic, as far east of the sun as its phase.
export function moonAt(date: Date, lat: number, lon: number): Body {
  const d = (date.getTime() - J2000) / DAY
  const { l, e } = sunEcliptic(d)
  const ml = l + moonPhase(date) * Math.PI * 2
  const ra = Math.atan2(Math.cos(e) * Math.sin(ml), Math.cos(ml))
  const dec = Math.asin(Math.sin(e) * Math.sin(ml))
  return horizontal(ra, dec, d, lat, lon)
}

export type Season = 'winter' | 'spring' | 'summer' | 'autumn'

// Meteorological seasons, flipped south of the equator.
export function seasonAt(date: Date, lat: number): Season {
  const m = (date.getMonth() + (lat < 0 ? 6 : 0)) % 12
  if (m === 11 || m < 2) return 'winter'
  if (m < 5) return 'spring'
  if (m < 8) return 'summer'
  return 'autumn'
}
