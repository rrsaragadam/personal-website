'use client'

import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { live } from '@/features/sky/live'
import { heightAt } from './terrain'

// On the flat col below the summit block, just off the trail.
const AT = { x: 1.2, z: -18.2 }

// Camp on the col below the summit: a tent and a fire that's only lit once the
// light goes.
export function Camp() {
  const fire = useRef<THREE.PointLight>(null)
  const flame = useRef<THREE.Mesh>(null)
  const y = heightAt(AT.x, AT.z)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const lit = THREE.MathUtils.smoothstep(live.palette.night, 0.2, 0.7)
    const flicker = 0.85 + Math.sin(t * 13) * 0.08 + Math.sin(t * 29) * 0.06
    if (fire.current) fire.current.intensity = lit * 6 * flicker
    if (flame.current) {
      flame.current.visible = lit > 0.02
      flame.current.scale.set(1, flicker * 1.1, 1)
    }
  })

  return (
    <group position={[AT.x, y, AT.z]}>
      <mesh position={[0, 0.25, 0]} rotation-y={0.7} castShadow receiveShadow>
        <coneGeometry args={[0.5, 0.55, 4]} />
        <meshStandardMaterial color="#d8a13a" roughness={0.7} flatShading />
      </mesh>
      <group position={[0.85, 0, 0.35]}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh
            key={i}
            position={[Math.cos(i) * 0.16, 0.03, Math.sin(i) * 0.16]}
            castShadow
          >
            <dodecahedronGeometry args={[0.05, 0]} />
            <meshStandardMaterial color="#77736c" />
          </mesh>
        ))}
        <mesh ref={flame} position={[0, 0.12, 0]}>
          <coneGeometry args={[0.07, 0.24, 6]} />
          <meshBasicMaterial color="#ffb347" toneMapped={false} />
        </mesh>
        <pointLight
          ref={fire}
          position={[0, 0.35, 0]}
          distance={6}
          decay={1.6}
          color="#ff9a4a"
        />
      </group>
    </group>
  )
}
