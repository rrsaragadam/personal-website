'use client'

import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { live } from '@/features/sky/live'
import { useSky } from '@/features/sky/useSky'
import { LAKE } from './terrain'

const DEEP = new THREE.Color('#1f3a44')

// The lake mirrors the sky's colour and glints where the sun hits; in
// winter it freezes over.
export function Lake() {
  const material = useRef<THREE.MeshStandardMaterial>(null)
  const frozen = useSky((s) => s.sky.season === 'winter')

  useFrame(() => {
    const m = material.current
    if (!m) return
    const p = live.palette
    if (frozen) {
      m.color.set('#c9d6dc').multiplyScalar(0.4 + p.ambient * 0.6)
      m.roughness = 0.45
    } else {
      m.color.copy(DEEP).lerp(p.zenith, 0.35).lerp(p.horizon, 0.2)
      m.roughness = 0.08 + live.rain * 0.3
    }
  })

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, LAKE, 0]} receiveShadow>
      <planeGeometry args={[160, 160]} />
      <meshStandardMaterial ref={material} metalness={0.1} />
    </mesh>
  )
}
