import * as THREE from 'three'
import { paletteFor, type Palette } from './palette'
import type { Sky } from './useSky'
import { CLOUD, type Condition } from './weather'

// The sky as drawn this frame. The store holds where the sky should be;
// this eases toward it, so scrubbing the hour sweeps the sun across rather
// than cutting. Everything in a scene reads from here inside useFrame.
export const live = {
  elevation: 30,
  azimuth: 180,
  moonElevation: -10,
  moonAzimuth: 0,
  phase: 0.5,
  cloud: 0.2,
  wind: 5,
  rain: 0,
  snow: 0,
  fog: 0,
  sunDir: new THREE.Vector3(0, 1, 0),
  moonDir: new THREE.Vector3(0, -1, 0),
  palette: paletteFor(30, {
    condition: 'clear',
    cloud: 0.2,
    temperature: null,
    wind: 5,
  }) as Palette,
  primed: false,
}

const DEG = 180 / Math.PI

export function direction(
  elevation: number,
  azimuth: number,
  out: THREE.Vector3
) {
  const e = elevation / DEG
  const a = azimuth / DEG
  // North is -z, east is +x.
  return out.set(
    Math.sin(a) * Math.cos(e),
    Math.sin(e),
    -Math.cos(a) * Math.cos(e)
  )
}

const amount = (c: Condition, ...hits: Condition[]) =>
  hits.includes(c) ? 1 : 0

export function step(sky: Sky, dt: number) {
  const k = live.primed ? 1 - Math.exp(-dt * 2.2) : 1
  live.primed = true
  const toward = (from: number, to: number) => from + (to - from) * k
  // Azimuth wraps: ease the short way round.
  const angle = (from: number, to: number) => {
    const d = ((to - from + 540) % 360) - 180
    return (from + d * k + 360) % 360
  }
  const c = sky.weather.condition
  live.elevation = toward(live.elevation, sky.sun.elevation * DEG)
  live.azimuth = angle(live.azimuth, sky.sun.azimuth * DEG)
  live.moonElevation = toward(live.moonElevation, sky.moon.elevation * DEG)
  live.moonAzimuth = angle(live.moonAzimuth, sky.moon.azimuth * DEG)
  live.phase = sky.phase
  live.cloud = toward(live.cloud, Math.max(sky.weather.cloud, CLOUD[c] * 0.8))
  live.wind = toward(live.wind, sky.weather.wind)
  live.rain = toward(live.rain, amount(c, 'rain', 'storm'))
  live.snow = toward(live.snow, amount(c, 'snow'))
  live.fog = toward(
    live.fog,
    amount(c, 'fog') + amount(c, 'rain', 'snow', 'storm') * 0.35
  )
  direction(live.elevation, live.azimuth, live.sunDir)
  direction(live.moonElevation, live.moonAzimuth, live.moonDir)
  live.palette = paletteFor(live.elevation, {
    ...sky.weather,
    cloud: live.cloud,
  })
}
