'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { SECTIONS } from '@/features/journal/sections'
import { heightAt, SUMMIT } from './terrain'

const TOP = new THREE.Vector3(SUMMIT.x, heightAt(SUMMIT.x, SUMMIT.z), SUMMIT.z)
// The far end of the flag line: a second pole a little way down the ridge.
const END = new THREE.Vector3(SUMMIT.x - 2.6, 0, SUMMIT.z + 1.6)
END.y = heightAt(END.x, END.z)

const FLAGS = 18
const POLE = 1.5

// What waits at the top: a stone cairn, and a line of prayer flags in the
// journal's tab colours strung down the ridge, snapping in the wind.
export function Summit() {
  return (
    <group>
      <Cairn />
      <Pole at={TOP} />
      <Pole at={END} />
      <Flags />
    </group>
  )
}

function Cairn() {
  const stones = useMemo(() => {
    let s = 9
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647
    let y = 0
    return Array.from({ length: 7 }, (_, i) => {
      const size = 0.26 - i * 0.03 + r() * 0.04
      const stone = {
        position: [
          (r() - 0.5) * 0.06,
          y + size * 0.55,
          (r() - 0.5) * 0.06,
        ] as THREE.Vector3Tuple,
        scale: [size * 1.4, size * 0.75, size * 1.2] as THREE.Vector3Tuple,
        rotation: r() * Math.PI,
        shade: 0.75 + r() * 0.25,
      }
      y += size * 1.1
      return stone
    })
  }, [])

  return (
    <group position={[TOP.x + 0.35, TOP.y - 0.15, TOP.z + 0.3]} scale={0.7}>
      {stones.map((s, i) => (
        <mesh
          key={i}
          position={s.position}
          scale={s.scale}
          rotation-y={s.rotation}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={new THREE.Color('#8f8a82').multiplyScalar(s.shade)}
            roughness={0.95}
            flatShading
          />
        </mesh>
      ))}
    </group>
  )
}

function Pole({ at }: { at: THREE.Vector3 }) {
  return (
    <mesh position={[at.x, at.y + POLE / 2 - 0.1, at.z]} castShadow>
      <cylinderGeometry args={[0.03, 0.04, POLE, 6]} />
      <meshStandardMaterial color="#5b4430" roughness={0.9} />
    </mesh>
  )
}

function Flags() {
  const group = useRef<THREE.Group>(null)
  const a = new THREE.Vector3(TOP.x, TOP.y + POLE - 0.15, TOP.z)
  const b = new THREE.Vector3(END.x, END.y + POLE - 0.15, END.z)
  const colors = SECTIONS.map((s) => s.color)
  const yaw = Math.atan2(-(b.z - a.z), b.x - a.x)

  // Hang each flag on a sagging line between the poles.
  const spots = useMemo(
    () =>
      Array.from({ length: FLAGS }, (_, i) => {
        const t = (i + 0.5) / FLAGS
        const p = new THREE.Vector3().lerpVectors(a, b, t)
        p.y -= Math.sin(t * Math.PI) * 0.45
        return p
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const line = useMemo(() => {
    const pts = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24
      const p = new THREE.Vector3().lerpVectors(a, b, t)
      p.y -= Math.sin(t * Math.PI) * 0.45
      return p
    })
    return new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: '#3b3128' })
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    group.current?.children.forEach((flag, i) => {
      flag.rotation.x = Math.sin(t * 4.2 + i * 0.8) * 0.35
      flag.rotation.y = yaw + Math.sin(t * 2.7 + i * 1.3) * 0.2
    })
  })

  return (
    <>
      <primitive object={line} />
      <group ref={group}>
        {spots.map((p, i) => (
          <group key={i} position={p}>
            <mesh position={[0, -0.12, 0]} castShadow>
              <planeGeometry args={[0.16, 0.22]} />
              <meshStandardMaterial
                color={colors[i % colors.length]}
                side={THREE.DoubleSide}
                roughness={0.85}
              />
            </mesh>
          </group>
        ))}
      </group>
    </>
  )
}
