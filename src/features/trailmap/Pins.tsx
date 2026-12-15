'use client'

import { useState } from 'react'
import { Html } from '@react-three/drei'
import { pointAt } from './trail'
import { WAYPOINTS, type Waypoint } from './waypoints'
import { useTrail, walkTo } from './useTrail'

// A signpost at each stop: a timber post with a paper flag in the
// section's tab colour, and a handwritten label you can click to walk
// straight there.
export function Pins() {
  return (
    <>
      {WAYPOINTS.map((w) => (
        <Pin key={w.id} waypoint={w} />
      ))}
    </>
  )
}

function Pin({ waypoint }: { waypoint: Waypoint }) {
  const p = pointAt(waypoint.t)
  const [hover, setHover] = useState(false)
  const here = useTrail((s) => Math.abs(s.progress - waypoint.t) < 0.03)

  return (
    <group position={[p.x, p.y, p.z]}>
      {/* The summit has its cairn and flags instead of a signpost. */}
      {waypoint.id !== 'summit' && (
        <>
          <mesh position={[0.25, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.045, 1.1, 6]} />
            <meshStandardMaterial color="#6b4a2e" roughness={0.9} />
          </mesh>
          <mesh position={[0.48, 0.92, 0]} castShadow>
            <boxGeometry args={[0.44, 0.24, 0.02]} />
            <meshStandardMaterial color={waypoint.color} roughness={0.8} />
          </mesh>
        </>
      )}
      <Html
        position={[0.25, 1.45, 0]}
        center
        zIndexRange={[5, 0]}
        className="pointer-events-auto"
      >
        <button
          onClick={() => walkTo(waypoint.t)}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          className={`font-hand rounded-full px-3 py-0.5 text-xl leading-tight whitespace-nowrap backdrop-blur-md transition duration-300 ease-(--ease-out-soft) ${
            here || hover
              ? 'scale-[1.04] bg-[#f4efe4]/90 text-[#2a2318]'
              : 'bg-black/30 text-white/90'
          }`}
        >
          {waypoint.label}
        </button>
      </Html>
    </group>
  )
}
