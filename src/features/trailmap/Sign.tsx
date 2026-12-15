'use client'

import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { useSite } from '@/features/site/useSite'
import { SummitStamp } from './SummitStamp'
import { km, metres, pointAt } from './trail'
import { useTrail } from './useTrail'
import { nearest } from './waypoints'

// The note for the stop you're at: a torn-out journal page, taped down in
// the section's colour, with the gist and a way into the full spread.
export function Sign() {
  const waypoint = useTrail((s) => nearest(s.progress, 0.035))
  const openJournal = useSite((s) => s.openJournal)

  return (
    <div className="pointer-events-none fixed top-1/2 left-6 z-10 -translate-y-1/2 md:left-10">
      <AnimatePresence mode="wait">
        {waypoint && (
          <motion.article
            key={waypoint.id}
            initial={{ opacity: 0, y: 16, rotate: -2.5 }}
            animate={{ opacity: 1, y: 0, rotate: -1 }}
            exit={{ opacity: 0, y: -10, rotate: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto relative w-80 rounded-[3px] bg-[#f3ecdc] px-7 pt-8 pb-6 text-[#2a2318] shadow-[0_18px_40px_-12px_rgb(0_0_0/0.55),0_2px_6px_rgb(0_0_0/0.2)]"
          >
            <span
              className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[3deg] opacity-85"
              style={{ backgroundColor: waypoint.color }}
              aria-hidden
            />
            {waypoint.id === 'summit' && <SummitStamp />}
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#2a2318]/55 uppercase">
              {waypoint.label} · km {km(waypoint.t).toFixed(1)} ·{' '}
              {metres(pointAt(waypoint.t).y).toLocaleString()} m
            </p>
            <h2 className="font-hand mt-2 text-4xl leading-[0.95]">
              {waypoint.title}
            </h2>
            <ul className="font-hand mt-4 space-y-1 text-xl leading-snug text-[#2a2318]/85">
              {waypoint.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <button
              onClick={() => openJournal(waypoint.spread)}
              className="group mt-5 flex items-center gap-2 rounded-full bg-[#2a2318] px-4 py-2 text-sm text-[#f3ecdc] transition duration-300 ease-(--ease-out-soft) hover:scale-[1.03]"
            >
              {waypoint.id === 'summit'
                ? 'Open the whole journal'
                : 'Read this page'}
              <ArrowRight
                strokeWidth={1.5}
                className="size-4 transition duration-300 ease-(--ease-out-soft) group-hover:translate-x-0.5"
              />
            </button>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  )
}
