'use client'

import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { heightAt, SUMMIT } from './terrain'
import { pointAt } from './trail'
import { useTrail } from './useTrail'

const OVERVIEW = {
  eye: new THREE.Vector3(30, 21, 52),
  look: new THREE.Vector3(-4, 8.5, -14),
}
const eye = new THREE.Vector3()
const look = new THREE.Vector3()
const at = new THREE.Vector3()
const dir = new THREE.Vector3()
const side = new THREE.Vector3()
const UP = new THREE.Vector3(0, 1, 0)
const peakTop = new THREE.Vector3(
  SUMMIT.x,
  heightAt(SUMMIT.x, SUMMIT.z),
  SUMMIT.z
)
const VALLEY = new THREE.Vector3(-7, 2, 6)
const out = new THREE.Vector3()
const summitEye = new THREE.Vector3()
const summitLook = new THREE.Vector3()
const peak = new THREE.Vector3(
  SUMMIT.x,
  heightAt(SUMMIT.x, SUMMIT.z) + 4,
  SUMMIT.z
)

// At the trailhead you see the whole valley like a map spread out; start
// scrolling and the camera drops in behind you and follows you up. The
// cursor turns your head a little. `focus` is shared with the sun so its
// shadows stay sharp where you're looking.
export function MapCamera({
  focus,
}: {
  focus: React.RefObject<THREE.Vector3>
}) {
  const camera = useThree((s) => s.camera)
  const pointer = useRef({ x: 0, y: 0 })
  const current = useRef<{ eye: THREE.Vector3; look: THREE.Vector3 } | null>(
    null
  )

  useFrame((state, dt) => {
    dt = Math.min(dt, 0.1)
    const { target, progress, setProgress } = useTrail.getState()
    const t = progress + (target - progress) * (1 - Math.exp(-dt * 2.2))
    if (Math.abs(t - progress) > 1e-5) setProgress(t)

    const k = 1 - Math.exp(-dt * 3)
    pointer.current.x += (state.pointer.x - pointer.current.x) * k
    pointer.current.y += (state.pointer.y - pointer.current.y) * k

    // Follow: always facing the summit from just behind and above you, so
    // the switchbacks never swing the view and the peak and sky stay in
    // frame.
    pointAt(t, at)
    dir.set(SUMMIT.x - at.x, 0, SUMMIT.z - at.z)
    const toSummit = dir.length()
    dir.divideScalar(Math.max(toSummit, 1e-3))
    side.crossVectors(dir, UP)
    eye.copy(at).addScaledVector(dir, -10).addScaledVector(side, 2.5)
    eye.y = at.y + 4.2
    // Look up the mountain, part way to the peak, so there's sky above it.
    look.copy(at).addScaledVector(dir, Math.min(6, toSummit))
    look.y = at.y + 1.8
    look.lerp(peak, 0.22 * THREE.MathUtils.smoothstep(toSummit, 4, 14))
    // On the summit: step round behind the cairn and look back over
    // everything you've walked, the view drifting slowly side to side.
    const top = THREE.MathUtils.smoothstep(t, 0.93, 1)
    if (top > 0) {
      const sway = Math.sin(state.clock.elapsedTime * 0.11) * 0.16
      out.copy(VALLEY).sub(peakTop).setY(0).normalize()
      out.applyAxisAngle(UP, sway)
      summitEye.copy(peakTop).addScaledVector(out, -8.5)
      summitEye.y = peakTop.y + 4.2
      summitLook.copy(peakTop).addScaledVector(out, 18)
      summitLook.y = peakTop.y - 5.5
      eye.lerp(summitEye, top)
      look.lerp(summitLook, top)
    }

    // Blend from the overview over the first stretch of trail.
    const drop = THREE.MathUtils.smoothstep(t, 0, 0.07)
    eye.lerpVectors(OVERVIEW.eye, eye, drop)
    look.lerpVectors(OVERVIEW.look, look, drop)

    eye.addScaledVector(side, pointer.current.x * 0.8)
    eye.y += pointer.current.y * 0.5
    eye.y = Math.max(eye.y, heightAt(eye.x, eye.z) + 1.2)

    if (!current.current)
      current.current = { eye: eye.clone(), look: look.clone() }
    const c = current.current
    const ease = 1 - Math.exp(-dt * 2.6)
    c.eye.lerp(eye, ease)
    c.look.lerp(look, ease)
    camera.position.copy(c.eye)
    camera.lookAt(c.look)
    focus.current.copy(at).lerp(OVERVIEW.look, 1 - drop)
  })

  return null
}
