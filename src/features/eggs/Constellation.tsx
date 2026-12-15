'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { live } from '@/features/sky/live'
import { useEggs } from './useEggs'

// A hidden constellation low in the northwest sky. After dark it's just a
// few brighter stars; sweep the headlamp over it and the lines draw in to
// spell "HI".
const STARS: [number, number][] = [
  [0, 0],
  [0, 1],
  [0, 2],
  [1.1, 0],
  [1.1, 1],
  [1.1, 2],
  [2.1, 0],
  [2.1, 1.15],
  [2.1, 2],
]
const LINES: [number, number][] = [
  [0, 1],
  [1, 2],
  [3, 4],
  [4, 5],
  [1, 4],
  [6, 7],
  [7, 8],
]
const CENTRE = new THREE.Vector3(-0.6, 0.07, -0.8).normalize()
const DISTANCE = 300
const SCALE = 10
const ray = new THREE.Raycaster()

export function Constellation() {
  const group = useRef<THREE.Group>(null)
  const reveal = useRef(
    useEggs.getState().found.includes('constellation') ? 1 : 0
  )

  const { points, lines } = useMemo(() => {
    // A little frame on the sky: x across, y up, facing the viewer.
    const right = new THREE.Vector3()
      .crossVectors(CENTRE, new THREE.Vector3(0, 1, 0))
      .normalize()
    const up = new THREE.Vector3().crossVectors(right, CENTRE).normalize()
    const at = (x: number, y: number) =>
      CENTRE.clone()
        .multiplyScalar(DISTANCE)
        .addScaledVector(right, (x - 1.05) * SCALE)
        .addScaledVector(up, (y - 1) * SCALE)
    const stars = STARS.map(([x, y]) => at(x, y))
    const points = new THREE.Points(
      new THREE.BufferGeometry().setFromPoints(stars),
      new THREE.PointsMaterial({
        size: 2.6,
        sizeAttenuation: false,
        color: '#eef2ff',
        transparent: true,
        depthWrite: false,
        fog: false,
      })
    )
    const lines = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(
        LINES.flatMap(([a, b]) => [stars[a], stars[b]])
      ),
      new THREE.LineBasicMaterial({
        color: '#bcd0ff',
        transparent: true,
        depthWrite: false,
        fog: false,
      })
    )
    points.frustumCulled = lines.frustumCulled = false
    points.renderOrder = lines.renderOrder = 0
    return { points, lines }
  }, [])

  useFrame(({ camera, pointer }, dt) => {
    group.current?.position.copy(camera.position)
    const dark =
      Math.max(0, (live.palette.night - 0.5) / 0.5) * (1 - live.palette.gloom)
    ;(points.material as THREE.PointsMaterial).opacity = dark * 0.95
    // Found by pointing at it in the dark.
    ray.setFromCamera(pointer, camera)
    const aimed =
      ray.ray.direction.dot(CENTRE) > Math.cos(THREE.MathUtils.degToRad(5))
    if (aimed && dark > 0.5) {
      reveal.current = Math.min(1, reveal.current + dt * 0.8)
      if (
        reveal.current > 0.6 &&
        !useEggs.getState().found.includes('constellation')
      )
        useEggs
          .getState()
          .find('constellation', 'You found a constellation. It says hi.')
    }
    ;(lines.material as THREE.LineBasicMaterial).opacity =
      dark * reveal.current * 0.7
  })

  return (
    <group ref={group}>
      <primitive object={points} />
      <primitive object={lines} />
    </group>
  )
}
