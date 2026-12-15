'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useGuestbook } from '@/features/guestbook/useGuestbook'
import { live } from '@/features/sky/live'
import { heightAt } from './terrain'

// On the flat col below the summit block, just off the trail.
const AT = { x: 1.2, z: -18.2 }
const MAX_LOGS = 14
const SPARKS = 40

// Camp on the col below the summit: a tent and the shared campfire. Every
// visitor who signs the guestbook adds a log, and the fire grows with them.
// It smoulders by day and roars after dark.
export function Camp() {
  const logs = useGuestbook((s) => s.logs)
  const fire = useRef<THREE.PointLight>(null)
  const flames = useRef<THREE.Group>(null)
  const sparks = useRef<THREE.Points>(null)
  const y = heightAt(AT.x, AT.z)
  // Grows quickly at first, then slowly: ten logs is a good fire, a
  // thousand is a bonfire.
  const size = Math.min(3, 0.7 + Math.log10(logs + 1) * 0.8)

  const pile = useMemo(
    () =>
      Array.from({ length: Math.min(MAX_LOGS, Math.max(3, logs)) }, (_, i) => {
        const a =
          (i / Math.min(MAX_LOGS, Math.max(3, logs))) * Math.PI * 2 + i * 0.3
        return { a, tilt: 0.55 + (i % 3) * 0.12 }
      }),
    [logs]
  )

  const sparkGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(new Float32Array(SPARKS * 3), 3)
    )
    return g
  }, [])
  const seeds = useMemo(
    () => Array.from({ length: SPARKS }, () => Math.random()),
    []
  )

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const night = THREE.MathUtils.smoothstep(live.palette.night, 0.2, 0.7)
    const lit = 0.35 + night * 0.65
    const flicker = 0.85 + Math.sin(t * 13) * 0.08 + Math.sin(t * 29) * 0.06
    if (fire.current) fire.current.intensity = night * 6 * size * flicker
    flames.current?.children.forEach((f, i) => {
      const k = flicker * (1 + Math.sin(t * (7 + i * 3) + i) * 0.12)
      f.scale.set(size * lit, size * lit * k, size * lit)
    })
    if (sparks.current) {
      const pos = sparkGeo.attributes.position.array as Float32Array
      seeds.forEach((s, i) => {
        const life = (t * (0.35 + s * 0.3) + s) % 1
        pos[i * 3] =
          Math.sin(s * 40 + t) * 0.06 * size + Math.sin(life * 6 + s * 9) * 0.05
        pos[i * 3 + 1] = 0.15 + life * 0.9 * size
        pos[i * 3 + 2] = Math.cos(s * 33 + t) * 0.06 * size
      })
      sparkGeo.attributes.position.needsUpdate = true
      ;(sparks.current.material as THREE.PointsMaterial).opacity =
        night * Math.min(1, size - 0.6)
    }
  })

  return (
    <group position={[AT.x, y, AT.z]}>
      <mesh position={[0, 0.25, 0]} rotation-y={0.7} castShadow receiveShadow>
        <coneGeometry args={[0.5, 0.55, 4]} />
        <meshStandardMaterial color="#d8a13a" roughness={0.7} flatShading />
      </mesh>
      <group position={[0.95, 0, 0.4]}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <mesh
            key={i}
            position={[
              Math.cos(i * 0.785) * 0.2,
              0.03,
              Math.sin(i * 0.785) * 0.2,
            ]}
            castShadow
          >
            <dodecahedronGeometry args={[0.05, 0]} />
            <meshStandardMaterial color="#77736c" />
          </mesh>
        ))}
        {/* The log pile: one per guest, leaned into a teepee. */}
        {pile.map((l, i) => (
          <mesh
            key={i}
            position={[Math.cos(l.a) * 0.07, 0.07, Math.sin(l.a) * 0.07]}
            rotation={[0, -l.a, l.tilt]}
            castShadow
          >
            <cylinderGeometry args={[0.014, 0.018, 0.2, 5]} />
            <meshStandardMaterial color="#5a3d26" roughness={0.9} />
          </mesh>
        ))}
        <group ref={flames} position={[0, 0.04, 0]}>
          <mesh position={[0, 0.09, 0]}>
            <coneGeometry args={[0.06, 0.2, 6]} />
            <meshBasicMaterial color="#ff8a2a" toneMapped={false} />
          </mesh>
          <mesh position={[0.025, 0.07, 0.01]}>
            <coneGeometry args={[0.04, 0.15, 6]} />
            <meshBasicMaterial color="#ffc35a" toneMapped={false} />
          </mesh>
          <mesh position={[-0.02, 0.06, -0.015]}>
            <coneGeometry args={[0.035, 0.12, 6]} />
            <meshBasicMaterial color="#ffe08a" toneMapped={false} />
          </mesh>
        </group>
        <points ref={sparks} geometry={sparkGeo}>
          <pointsMaterial
            size={0.03}
            color="#ffb45a"
            transparent
            depthWrite={false}
            toneMapped={false}
          />
        </points>
        <pointLight
          ref={fire}
          position={[0, 0.35, 0]}
          distance={8}
          decay={1.6}
          color="#ff9a4a"
        />
      </group>
    </group>
  )
}
