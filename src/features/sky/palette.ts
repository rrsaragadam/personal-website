import * as THREE from 'three'
import { CLOUD, type Weather } from './weather'

// The colour of the day, keyed by the sun's elevation in degrees: deep
// navy at night, a violet-to-apricot band at twilight, a clean high blue
// by midday. Weather then greys and dims it.
const STOPS = [-18, -10, -4, 0, 4, 10, 25, 60]
const ZENITH = [
  '#04060d',
  '#0a1130',
  '#22305e',
  '#4a5a90',
  '#5a82bd',
  '#4c86cd',
  '#3f7fd0',
  '#3474c9',
]
const HORIZON = [
  '#0b111f',
  '#1b2440',
  '#86596c',
  '#ee9a6c',
  '#ffc792',
  '#f2dcc2',
  '#cfe1ee',
  '#c3dbee',
]
const SUN = [
  '#000000',
  '#000000',
  '#000000',
  '#ff7a3c',
  '#ffa766',
  '#ffd3a2',
  '#fff0dc',
  '#fff8f0',
]

const zenith = ZENITH.map((c) => new THREE.Color(c))
const horizon = HORIZON.map((c) => new THREE.Color(c))
const sun = SUN.map((c) => new THREE.Color(c))
const GREY = new THREE.Color('#a7adb4')
const NIGHT_GREY = new THREE.Color('#14171d')

function sample(stops: THREE.Color[], e: number, out: THREE.Color) {
  if (e <= STOPS[0]) return out.copy(stops[0])
  for (let i = 1; i < STOPS.length; i++) {
    if (e <= STOPS[i]) {
      const t = (e - STOPS[i - 1]) / (STOPS[i] - STOPS[i - 1])
      return out.copy(stops[i - 1]).lerp(stops[i], t)
    }
  }
  return out.copy(stops[stops.length - 1])
}

const smooth = THREE.MathUtils.smoothstep

export interface Palette {
  zenith: THREE.Color
  horizon: THREE.Color
  sun: THREE.Color
  sunIntensity: number
  ambient: number
  // 0 at full day, 1 at full night.
  night: number
  // 0…1: how much the weather has greyed the sky out.
  gloom: number
}

export function paletteFor(elevationDeg: number, weather: Weather): Palette {
  const e = elevationDeg
  const cloud = Math.max(weather.cloud, CLOUD[weather.condition] * 0.8)
  const gloom = smooth(cloud, 0.35, 1) * 0.85
  const night = 1 - smooth(e, -12, -2)
  const z = sample(zenith, e, new THREE.Color())
  const h = sample(horizon, e, new THREE.Color())
  const grey = GREY.clone().lerp(NIGHT_GREY, night)
  // Clouds flatten the sky toward grey, keeping some of the hour's warmth
  // at the horizon.
  z.lerp(grey.clone().multiplyScalar(0.85), gloom)
  h.lerp(grey, gloom * 0.8)
  return {
    zenith: z,
    horizon: h,
    sun: sample(sun, e, new THREE.Color()),
    sunIntensity: smooth(e, -1, 12) * 3.2 * (1 - gloom * 0.8),
    ambient: 0.12 + smooth(e, -12, 15) * 0.9,
    night,
    gloom,
  }
}
