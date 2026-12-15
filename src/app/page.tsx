'use client'

import dynamic from 'next/dynamic'
import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Adventure } from '@/features/eggs/Adventure'
import { HikingGame } from '@/features/eggs/HikingGame'
import { Toast } from '@/features/eggs/Toast'
import { useEggs } from '@/features/eggs/useEggs'
import { useSecrets } from '@/features/eggs/useSecrets'
import { Guestbook } from '@/features/guestbook/Guestbook'
import { Hud } from '@/features/journal/Hud'
import { useSky } from '@/features/sky/useSky'
import { useSite } from '@/features/site/useSite'
import { MapHud } from '@/features/trailmap/MapHud'
import { useTrailInput } from '@/features/trailmap/useTrailInput'

const MapScene = dynamic(
  () => import('@/features/trailmap/MapScene').then((m) => m.MapScene),
  { ssr: false }
)
const Scene = dynamic(
  () => import('@/features/journal/Scene').then((m) => m.Scene),
  { ssr: false }
)

// The site is a trail through a valley under the visitor's own sky. Each
// stop is a section of my field journal; open it and you're sat at a
// picnic table with the journal itself.
export default function Home() {
  const view = useSite((s) => s.view)
  useEffect(() => useSky.getState().start(), [])
  const game = useEggs((s) => s.game)
  const adventure = useEggs((s) => s.adventure)
  useTrailInput(view === 'map')
  useSecrets()

  return (
    <main className="h-svh overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {view === 'map' ? (
            <>
              <MapScene />
              <MapHud />
            </>
          ) : (
            <>
              <Scene />
              <Hud />
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {game && <HikingGame key="game" />}
        {adventure && view === 'map' && <Adventure key="adventure" />}
      </AnimatePresence>
      <Guestbook />
      <Toast />
    </main>
  )
}
