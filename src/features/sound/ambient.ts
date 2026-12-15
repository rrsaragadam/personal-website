import { live } from '@/features/sky/live'
import { useSky } from '@/features/sky/useSky'
import { useTrail } from '@/features/trailmap/useTrail'

// The valley's soundscape, synthesised live so there are no audio files:
// wind that gusts with the real wind speed, rain when it's raining, birds
// by day, crickets on summer nights, gravel underfoot as you walk, and the
// campfire crackling near the summit after dark.
let ctx: AudioContext | null = null
let master: GainNode | null = null
let wind: GainNode | null = null
let windFilter: BiquadFilterNode | null = null
let rain: GainNode | null = null
let tick = 0
let lastProgress = 0
let lastStep = 0
let nextBird = 0
let nextCricket = 0
let gust = 0

function noiseBuffer(c: AudioContext, seconds = 4) {
  const buffer = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate)
  const data = buffer.getChannelData(0)
  // Pinkish noise: softer and more natural than white.
  let b0 = 0
  let b1 = 0
  let b2 = 0
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1
    b0 = 0.99765 * b0 + white * 0.099046
    b1 = 0.963 * b1 + white * 0.2965164
    b2 = 0.57 * b2 + white * 1.0526913
    data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12
  }
  return buffer
}

function loop(c: AudioContext, buffer: AudioBuffer, ...chain: AudioNode[]) {
  const src = c.createBufferSource()
  src.buffer = buffer
  src.loop = true
  let node: AudioNode = src
  for (const n of chain) {
    node.connect(n)
    node = n
  }
  src.start()
  return node
}

function burst(
  c: AudioContext,
  buffer: AudioBuffer,
  at: number,
  length: number,
  freq: number,
  q: number,
  level: number
) {
  const src = c.createBufferSource()
  src.buffer = buffer
  const band = c.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = freq
  band.Q.value = q
  const g = c.createGain()
  g.gain.setValueAtTime(0, at)
  g.gain.linearRampToValueAtTime(level, at + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, at + length)
  src.connect(band).connect(g).connect(master!)
  src.start(at, Math.random() * 3, length + 0.05)
}

function chirp(c: AudioContext, at: number) {
  const notes = 2 + Math.floor(Math.random() * 4)
  const base = 2600 + Math.random() * 1600
  for (let i = 0; i < notes; i++) {
    const t = at + i * (0.09 + Math.random() * 0.05)
    const o = c.createOscillator()
    o.type = 'sine'
    o.frequency.setValueAtTime(base * (1 + Math.random() * 0.15), t)
    o.frequency.exponentialRampToValueAtTime(
      base * (1.25 + Math.random() * 0.3),
      t + 0.06
    )
    const g = c.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.025, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08)
    const pan = c.createStereoPanner()
    pan.pan.value = Math.random() * 1.6 - 0.8
    o.connect(g).connect(pan).connect(master!)
    o.start(t)
    o.stop(t + 0.1)
  }
}

function cricket(c: AudioContext, at: number) {
  for (let i = 0; i < 3; i++) {
    const t = at + i * 0.055
    const o = c.createOscillator()
    o.type = 'triangle'
    o.frequency.value = 4400
    const g = c.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.008, t + 0.01)
    g.gain.linearRampToValueAtTime(0, t + 0.035)
    o.connect(g).connect(master!)
    o.start(t)
    o.stop(t + 0.05)
  }
}

let noise: AudioBuffer | null = null

function update() {
  const c = ctx
  if (!c || !master || !noise) return
  const now = c.currentTime
  const p = live.palette
  const progress = useTrail.getState().progress
  const season = useSky.getState().sky.season

  // Wind: a base level from the real wind speed, with slow gusts.
  gust += (Math.random() - 0.5) * 0.08
  gust *= 0.97
  const w = Math.min(1, 0.25 + live.wind / 35 + gust + progress * 0.25)
  wind!.gain.setTargetAtTime(0.35 + w * 0.65, now, 0.6)
  windFilter!.frequency.setTargetAtTime(280 + w * 520, now, 0.8)
  rain!.gain.setTargetAtTime(live.rain * 0.9, now, 1)

  const day = 1 - p.night
  if (now > nextBird) {
    if (day > 0.6 && live.rain < 0.3 && progress < 0.85) chirp(c, now + 0.05)
    nextBird = now + 2 + Math.random() * 6
  }
  if (now > nextCricket) {
    if (p.night > 0.6 && season !== 'winter' && live.rain < 0.3) cricket(c, now)
    nextCricket = now + 0.4 + Math.random() * 0.8
  }

  // Gravel underfoot while the hiker is moving.
  const moved = Math.abs(progress - lastProgress)
  lastProgress = progress
  if (moved > 0.0004 && now - lastStep > 0.34) {
    lastStep = now
    burst(c, noise, now, 0.09, 900 + Math.random() * 900, 0.9, 0.5)
    burst(c, noise, now + 0.02, 0.05, 3000, 2, 0.2)
  }

  // The campfire, only once it's lit and you're near camp.
  const near = Math.max(0, (progress - 0.85) / 0.15)
  const fire = near * Math.min(1, Math.max(0, (p.night - 0.2) / 0.5))
  if (fire > 0.05 && Math.random() < 0.35 * fire) {
    burst(
      c,
      noise,
      now + Math.random() * 0.1,
      0.03,
      2000 + Math.random() * 3000,
      3,
      0.35 * fire
    )
  }
}

export function startAmbient() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    noise = noiseBuffer(ctx)

    windFilter = ctx.createBiquadFilter()
    windFilter.type = 'lowpass'
    windFilter.frequency.value = 400
    windFilter.Q.value = 0.7
    wind = ctx.createGain()
    loop(ctx, noise, windFilter, wind).connect(master)

    const hiss = ctx.createBiquadFilter()
    hiss.type = 'highpass'
    hiss.frequency.value = 1400
    rain = ctx.createGain()
    rain.gain.value = 0
    loop(ctx, noiseBuffer(ctx, 3), hiss, rain).connect(master)
  }
  ctx.resume()
  master!.gain.setTargetAtTime(0.7, ctx.currentTime, 0.8)
  window.clearInterval(tick)
  tick = window.setInterval(update, 100)
}

export function stopAmbient() {
  if (!ctx || !master) return
  master.gain.setTargetAtTime(0, ctx.currentTime, 0.4)
  window.clearInterval(tick)
  window.setTimeout(() => ctx?.suspend(), 1500)
}
