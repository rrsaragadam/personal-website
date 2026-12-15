'use client'

import { NotebookPen } from 'lucide-react'
import { PROFILE } from '@/content/profile'
import { SkyChip } from '@/features/sky/SkyChip'
import { SoundToggle } from '@/features/sound/SoundToggle'
import { useSite } from '@/features/site/useSite'
import { Profile } from './Profile'
import { Sign } from './Sign'
import { useTrail } from './useTrail'
import { WAYPOINTS } from './waypoints'

// Everything over the map: name, the sky, the sign for where you're
// standing, and the elevation profile as a scrubber.
export function MapHud() {
  const started = useTrail((s) => s.progress > 0.01)
  const openJournal = useSite((s) => s.openJournal)

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex items-start justify-between px-6 pt-6 text-white md:px-10 md:pt-8">
        <div>
          <h1 className="font-hand text-3xl leading-none whitespace-nowrap drop-shadow-[0_1px_8px_rgb(0_0_0/0.45)] md:text-4xl">
            {PROFILE.name}
          </h1>
          <p className="mt-2 font-mono text-[11px] tracking-[0.3em] uppercase opacity-80 drop-shadow-[0_1px_6px_rgb(0_0_0/0.5)]">
            Field log · vol. 07
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => openJournal(1)}
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-black/25 px-4 py-2 font-mono text-[11px] tracking-[0.18em] text-white uppercase backdrop-blur-md transition duration-300 ease-(--ease-out-soft) hover:scale-[1.02] hover:bg-black/35"
          >
            <NotebookPen strokeWidth={1.5} className="size-4" />
            Journal
          </button>
          <SoundToggle />
          <SkyChip />
        </div>
      </header>

      <Sign />
      <Profile />

      <p
        className={`font-hand pointer-events-none fixed inset-x-0 bottom-32 text-center text-2xl text-white drop-shadow-[0_1px_8px_rgb(0_0_0/0.5)] transition duration-700 ease-(--ease-out-soft) ${
          started ? 'translate-y-2 opacity-0' : 'opacity-100'
        }`}
      >
        Scroll to walk the trail
      </p>

      {/* The trail as text, for screen readers and search engines */}
      <nav className="sr-only" aria-label="Trail stops">
        <ul>
          {WAYPOINTS.map((w) => (
            <li key={w.id}>
              <button onClick={() => openJournal(w.spread)}>
                {w.label}: {w.title}. {w.notes.join('. ')}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
