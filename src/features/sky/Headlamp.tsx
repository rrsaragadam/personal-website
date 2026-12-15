'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { live } from './live'

const ray = new THREE.Raycaster()
const hit = new THREE.Vector3()

// After dark the cursor is a headlamp: a warm beam from just above the
// camera to wherever you point, found by marching the ray down to the
// ground.
export function Headlamp({
  surface,
  range = 30,
  power = 1,
}: {
  surface: (x: number, z: number) => number
  range?: number
  power?: number
}) {
  const light = useRef<THREE.SpotLight>(null)
  const aim = useRef(new THREE.Vector3())
  const target = useMemo(() => new THREE.Object3D(), [])

  useFrame(({ camera, pointer }, dt) => {
    const l = light.current
    if (!l) return
    const dark = THREE.MathUtils.smoothstep(live.palette.night, 0.35, 0.9)
    l.intensity = dark * 90 * power
    l.visible = dark > 0.01
    if (!l.visible) return

    ray.setFromCamera(pointer, camera)
    const { origin, direction } = ray.ray
    const below = (t: number) => {
      hit.copy(origin).addScaledVector(direction, t)
      return hit.y < surface(hit.x, hit.z)
    }
    // March until under the ground, then bisect back to the surface.
    const step = range / 80
    let near = 0
    let far = range
    for (let t = step; t <= range; t += step) {
      if (below(t)) {
        near = t - step
        far = t
        break
      }
    }
    for (let i = 0; i < 10; i++) {
      const mid = (near + far) / 2
      if (below(mid)) far = mid
      else near = mid
    }
    below(far)
    aim.current.lerp(hit, 1 - Math.exp(-dt * 10))
    l.position.copy(camera.position).add(new THREE.Vector3(0, 0.15, 0))
    target.position.copy(aim.current)
    target.updateMatrixWorld()
  })

  return (
    <>
      <primitive object={target} />
      <spotLight
        ref={light}
        target={target}
        angle={0.2}
        penumbra={0.85}
        decay={1.6}
        distance={range * 1.5}
        color="#ffe9c4"
      />
    </>
  )
}
