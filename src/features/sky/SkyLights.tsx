'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { live } from './live'

const MOON = new THREE.Color('#9fb2d8')

// Sun, moon and sky light, all driven by the live sky. The sun casts the
// shadows; the moon takes over, faint and blue, once it's dark. Fog takes
// the horizon's colour so the land melts into the sky.
export function SkyLights({
  focus,
  shadowSize = 20,
  distance = 40,
  fog = 0.012,
  strength = 1,
}: {
  // Where the shadows should be sharpest: usually what the camera looks at.
  focus?: React.RefObject<THREE.Vector3>
  shadowSize?: number
  distance?: number
  fog?: number
  strength?: number
}) {
  const scene = useThree((s) => s.scene)
  const sun = useRef<THREE.DirectionalLight>(null)
  const moon = useRef<THREE.DirectionalLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const fogObj = useMemo(() => new THREE.FogExp2('#cfe1ee', fog), [fog])
  scene.fog = fogObj

  useFrame(() => {
    const p = live.palette
    const at = focus?.current ?? new THREE.Vector3()
    if (sun.current) {
      const l = sun.current
      l.position.copy(at).addScaledVector(live.sunDir, distance)
      l.target.position.copy(at)
      l.target.updateMatrixWorld()
      l.color.copy(p.sun)
      l.intensity = p.sunIntensity * strength
      l.castShadow = p.sunIntensity > 0.05
    }
    if (moon.current) {
      const l = moon.current
      l.position.copy(at).addScaledVector(live.moonDir, distance)
      l.target.position.copy(at)
      l.target.updateMatrixWorld()
      const up = THREE.MathUtils.smoothstep(live.moonDir.y, -0.02, 0.2)
      const lit = 0.3 + 0.7 * Math.sin(live.phase * Math.PI)
      l.color.copy(MOON)
      l.intensity = p.night * up * lit * 0.55 * (1 - p.gloom * 0.7) * strength
      l.castShadow = l.intensity > 0.08 && p.sunIntensity < 0.05
    }
    if (hemi.current) {
      hemi.current.color.copy(p.zenith).lerp(p.horizon, 0.4)
      hemi.current.groundColor.copy(p.horizon).multiplyScalar(0.35)
      hemi.current.intensity = p.ambient * 1.6 * strength
    }
    fogObj.color.copy(p.horizon)
    fogObj.density = fog * (1 + live.fog * 3.5 + p.gloom * 0.6)
  })

  const shadow = {
    'shadow-mapSize': [2048, 2048] as [number, number],
    'shadow-bias': -0.0004,
    'shadow-normalBias': 0.03,
    'shadow-camera-left': -shadowSize,
    'shadow-camera-right': shadowSize,
    'shadow-camera-top': shadowSize,
    'shadow-camera-bottom': -shadowSize,
    'shadow-camera-near': 1,
    'shadow-camera-far': distance * 2.5,
  }

  return (
    <>
      <hemisphereLight ref={hemi} />
      <directionalLight ref={sun} castShadow {...shadow} />
      <directionalLight ref={moon} {...shadow} />
    </>
  )
}
