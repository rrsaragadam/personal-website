'use client'

import { useEffect } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { useSound } from './useSound'

// One quiet button: the valley's sounds, on or off.
export function SoundToggle() {
  const { on, toggle, restore } = useSound()
  useEffect(() => restore(), [restore])
  const Icon = on ? Volume2 : VolumeX

  return (
    <button
      onClick={toggle}
      aria-label={on ? 'Turn sound off' : 'Turn sound on'}
      aria-pressed={on}
      className="pointer-events-auto grid size-9 place-items-center rounded-full bg-black/25 text-white backdrop-blur-md transition duration-300 ease-(--ease-out-soft) hover:scale-[1.04] hover:bg-black/35"
    >
      <Icon strokeWidth={1.5} className="size-4" />
    </button>
  )
}
