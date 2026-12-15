'use client'

import { useFrame } from '@react-three/fiber'
import { step } from './live'
import { useSky } from './useSky'

// Mount first in any scene that uses the live sky: eases the drawn sky
// toward the real one each frame.
export function SkyClock() {
  useFrame((_, dt) => step(useSky.getState().sky, Math.min(dt, 0.1)))
  return null
}
