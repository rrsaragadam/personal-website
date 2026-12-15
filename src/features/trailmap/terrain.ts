// The valley the trail climbs: a lake at the trailhead, forested slopes, a
// summit and a ring of far peaks. Pure functions of (x, z) so the camera,
// pins and headlamp can all ask how high the ground is.
export const SIZE = 160
export const LAKE = 0.55
export const SUMMIT = { x: 6, z: -24 }
const LAKE_AT = { x: -16, z: 20 }

function hash(x: number, z: number) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453
  return s - Math.floor(s)
}

function noise(x: number, z: number) {
  const xi = Math.floor(x)
  const zi = Math.floor(z)
  const xf = x - xi
  const zf = z - zi
  const u = xf * xf * (3 - 2 * xf)
  const v = zf * zf * (3 - 2 * zf)
  const a = hash(xi, zi)
  const b = hash(xi + 1, zi)
  const c = hash(xi, zi + 1)
  const d = hash(xi + 1, zi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

function fbm(x: number, z: number, octaves = 5) {
  let sum = 0
  let amp = 0.5
  let f = 1
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x * f, z * f)
    f *= 2.03
    amp *= 0.5
  }
  return sum
}

// Sharp-crested ridges: folded noise.
function ridged(x: number, z: number) {
  let sum = 0
  let amp = 0.5
  let f = 1
  for (let i = 0; i < 4; i++) {
    const n = 1 - Math.abs(noise(x * f, z * f) * 2 - 1)
    sum += amp * n * n
    f *= 2.1
    amp *= 0.5
  }
  return sum
}

const bump = (x: number, z: number, cx: number, cz: number, r: number) =>
  Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r))

export function heightAt(x: number, z: number) {
  const rolling = fbm(x * 0.045 + 3, z * 0.045 + 7) * 3.2
  // The peak: a broad massif topped by a sharp, craggy summit block.
  const d = Math.hypot(x - SUMMIT.x, z - SUMMIT.z)
  const massif = bump(x, z, SUMMIT.x, SUMMIT.z, 18) * 7
  const spire = Math.exp(-d / 4.2) * 6
  const crags = ridged(x * 0.24 + 2, z * 0.24 + 9) * 5 * Math.exp(-d / 6)
  const peak = massif + spire + crags
  const shoulder = bump(x, z, SUMMIT.x - 16, SUMMIT.z + 4, 12) * 5
  const crest = ridged(x * 0.03 + 11, z * 0.03 + 5)
  const ridges = crest * 6 * bump(x, z, SUMMIT.x, SUMMIT.z, 30)
  // Far peaks ring the valley so the horizon is mountains, not an edge.
  const r = Math.hypot(x, z)
  const ring = Math.min(1, Math.max(0, (r - 38) / 30))
  const far = ring * ring * (6 + crest * 16)
  const basin = bump(x, z, LAKE_AT.x, LAKE_AT.z, 10) * 3.4
  const meadow = bump(x, z, -6, 26, 14) * 0.9
  return rolling + peak + shoulder + ridges + far - basin - meadow
}
