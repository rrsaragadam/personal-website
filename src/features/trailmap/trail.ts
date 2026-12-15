import * as THREE from 'three'
import { heightAt, SUMMIT } from './terrain'

// The route, in plan: from the trailhead on the lakeshore up through the
// forest, over a shoulder and up the switchbacks to the summit.
const PLAN: [number, number][] = [
  [-8, 27],
  [-4, 22],
  [-7, 15],
  [-2, 9],
  [-9, 3],
  [-15, -1],
  [-12, -6],
  [-5, -8],
  [-2, -13],
  [-8, -17],
  [-3, -21],
  [2, -20],
  [SUMMIT.x, SUMMIT.z],
]

const SAMPLES = 900
const curve = new THREE.CatmullRomCurve3(
  PLAN.map(([x, z]) => new THREE.Vector3(x, 0, z)),
  false,
  'centripetal'
)

// Evenly spaced points along the trail, sitting on the ground.
export const PATH = curve.getSpacedPoints(SAMPLES).map((p) => {
  p.y = heightAt(p.x, p.z)
  return p
})

const lengths = [0]
for (let i = 1; i < PATH.length; i++)
  lengths.push(lengths[i - 1] + PATH[i].distanceTo(PATH[i - 1]))

export const LENGTH = lengths[lengths.length - 1]

// A point on the trail, 0 at the trailhead and 1 at the summit.
export function pointAt(t: number, out = new THREE.Vector3()) {
  const f = THREE.MathUtils.clamp(t, 0, 1) * (PATH.length - 1)
  const i = Math.min(Math.floor(f), PATH.length - 2)
  return out.lerpVectors(PATH[i], PATH[i + 1], f - i)
}

// The trail's heading at t, averaged over a stretch so the camera doesn't
// whip round each switchback.
export function headingAt(t: number, out = new THREE.Vector3(), span = 0.04) {
  const a = pointAt(t - span)
  const b = pointAt(t + span)
  return out.subVectors(b, a).setY(0).normalize()
}

// Map units to the numbers on the signs: the trail is 9.6 km and climbs
// from 1,180 m.
export const KM = 9.6
export const metres = (y: number) => Math.round(1180 + y * 105)
export const km = (t: number) => t * KM
