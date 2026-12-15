'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Moon,
  Snowflake,
  Sun,
} from 'lucide-react'
import { useSky } from './useSky'
import { LABEL, type Condition } from './weather'
import type { Season } from './sun'

const ICON: Record<Condition, typeof Sun> = {
  clear: Sun,
  cloudy: CloudSun,
  overcast: Cloud,
  fog: CloudFog,
  rain: CloudRain,
  snow: Snowflake,
  storm: CloudLightning,
}

const CONDITIONS: Condition[] = [
  'clear',
  'cloudy',
  'fog',
  'rain',
  'snow',
  'storm',
]
const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter']

const time = (d: Date) =>
  d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase()

// "Your sky": the visitor's local time, place and weather, which is what
// the scene is lit by. Open it to scrub the hour or try another sky.
export function SkyChip() {
  const [open, setOpen] = useState(false)
  const { sky, place, ready, setHour, setCondition, setSeason, goLive } =
    useSky()
  const dark = sky.sun.elevation < 0
  const Icon =
    sky.weather.condition === 'clear' && dark
      ? Moon
      : ICON[sky.weather.condition]
  const hour = sky.date.getHours() + sky.date.getMinutes() / 60
  const temp =
    sky.weather.temperature !== null && sky.live
      ? ` · ${Math.round(sky.weather.temperature)}°`
      : ''

  if (!ready) return null

  const pill = (on: boolean) =>
    `rounded-full px-3 py-1 text-xs capitalize transition duration-300 ease-(--ease-out-soft) ${
      on
        ? 'bg-white text-[#1d2128]'
        : 'bg-white/10 text-white/80 hover:bg-white/20'
    }`

  return (
    <div className="pointer-events-auto relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2.5 rounded-full bg-black/25 py-2 pr-4 pl-3 text-white backdrop-blur-md transition duration-300 ease-(--ease-out-soft) hover:scale-[1.02] hover:bg-black/35"
      >
        <Icon strokeWidth={1.5} className="size-4" />
        <span className="font-mono text-[11px] tracking-[0.18em] uppercase">
          {time(sky.date)} · {sky.live ? place.name : 'preview'} ·{' '}
          {LABEL[sky.weather.condition]}
          {temp}
        </span>
        {sky.live && (
          <span className="size-1.5 animate-pulse rounded-full bg-[#7fd48a]" />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-full right-0 mt-3 w-80 origin-top-right rounded-2xl bg-[#14181f]/70 p-5 text-white shadow-2xl backdrop-blur-xl"
          >
            <p className="font-hand text-2xl leading-none">Your sky</p>
            <p className="mt-2 text-xs leading-relaxed text-white/60">
              The valley is lit by the real time and weather where you are.
              Scrub the hour or try another sky.
            </p>

            <label className="mt-5 block font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
              Hour · {time(sky.date)}
            </label>
            <input
              type="range"
              min={0}
              max={23.99}
              step={0.05}
              value={hour}
              onChange={(e) => setHour(Number(e.target.value))}
              className="mt-2 w-full accent-[#f0a35e]"
            />

            <p className="mt-4 font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
              Weather
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CONDITIONS.map((c) => (
                <button
                  key={c}
                  onClick={() => setCondition(c)}
                  className={pill(sky.weather.condition === c)}
                >
                  {LABEL[c]}
                </button>
              ))}
            </div>

            <p className="mt-4 font-mono text-[10px] tracking-[0.2em] text-white/50 uppercase">
              Season
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SEASONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSeason(s)}
                  className={pill(sky.season === s)}
                >
                  {s}
                </button>
              ))}
            </div>

            <button
              onClick={goLive}
              disabled={sky.live}
              className="mt-5 w-full rounded-full bg-white/10 py-2 text-xs text-white/90 transition duration-300 ease-(--ease-out-soft) hover:bg-white/20 disabled:opacity-40"
            >
              {sky.live ? 'Showing your live sky' : 'Back to my live sky'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
