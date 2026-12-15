'use client'

import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { live } from '@/features/sky/live'
import { headingAt, pointAt } from './trail'
import { useTrail } from './useTrail'

const at = new THREE.Vector3()
const dir = new THREE.Vector3()

// You, on the trail: a little figure in an orange shell with a pack, and a
// headlamp that switches on after dark.
export function Hiker() {
  const group = useRef<THREE.Group>(null)
  const lamp = useRef<THREE.PointLight>(null)
  const last = useRef(0)

  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    const t = useTrail.getState().progress
    pointAt(t, at)
    headingAt(t, dir, 0.01)
    // A little bob while walking.
    const moving = Math.min(1, Math.abs(t - last.current) * 400)
    last.current = t
    g.position.set(
      at.x,
      at.y + Math.abs(Math.sin(clock.elapsedTime * 9)) * 0.04 * moving,
      at.z
    )
    g.rotation.y = Math.atan2(dir.x, dir.z)
    if (lamp.current) lamp.current.intensity = live.palette.night * 1.4
  })

  return (
    <group ref={group}>
      <mesh position={[0, 0.32, 0]} castShadow>
        <capsuleGeometry args={[0.09, 0.26, 4, 8]} />
        <meshStandardMaterial color="#e2622f" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.36, -0.1]} castShadow>
        <boxGeometry args={[0.16, 0.22, 0.1]} />
        <meshStandardMaterial color="#3d4a3a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.6, 0]} castShadow>
        <sphereGeometry args={[0.075, 12, 10]} />
        <meshStandardMaterial color="#e8c9a8" roughness={0.7} />
      </mesh>
      <pointLight
        ref={lamp}
        position={[0, 0.65, 0.2]}
        distance={3}
        decay={1.5}
        color="#ffe2b0"
      />
    </group>
  )
}
