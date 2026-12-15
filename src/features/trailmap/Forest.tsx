'use client'

import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useSky } from '@/features/sky/useSky'
import { DRESS } from './seasons'
import { heightAt, LAKE } from './terrain'
import { PATH } from './trail'

const COUNT = 4200

// Conifers on every slope below the treeline, with stands of larch that
// turn gold in autumn and go bare in winter. The trail is kept clear.
export function Forest() {
  const season = useSky((s) => s.sky.season)
  const mesh = useRef<THREE.InstancedMesh>(null)

  const geometry = useMemo(() => {
    const lower = new THREE.ConeGeometry(0.42, 1.0, 7)
    lower.translate(0, 0.75, 0)
    const upper = new THREE.ConeGeometry(0.3, 0.8, 7)
    upper.translate(0, 1.25, 0)
    const trunk = new THREE.CylinderGeometry(0.05, 0.07, 0.4, 5)
    trunk.translate(0, 0.2, 0)
    const merged = mergeGeometries([trunk, lower, upper])
    return merged
  }, [])

  const trees = useMemo(() => {
    let s = 3
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647
    const out: {
      x: number
      y: number
      z: number
      scale: number
      larch: boolean
      shade: number
    }[] = []
    let tries = 0
    while (out.length < COUNT && tries < COUNT * 12) {
      tries++
      const x = (r() - 0.5) * 120
      const z = (r() - 0.5) * 120
      const y = heightAt(x, z)
      if (y < LAKE + 0.6 || y > 9.2 + r() * 1.5) continue
      // Thin out near the treeline and on steep ground.
      const slope =
        Math.abs(heightAt(x + 0.5, z) - y) + Math.abs(heightAt(x, z + 0.5) - y)
      if (slope > 0.55 || r() > 1 - (y - 6) / 5) continue
      // Clumps: skip where low-frequency noise says meadow.
      if (
        Math.sin(x * 0.21 + Math.cos(z * 0.17) * 2) + Math.sin(z * 0.19) * 0.8 <
        -0.6
      )
        continue
      let clear = true
      for (let i = 0; i < PATH.length; i += 6) {
        const p = PATH[i]
        if ((p.x - x) ** 2 + (p.z - z) ** 2 < 1.1) {
          clear = false
          break
        }
      }
      if (!clear) continue
      out.push({
        x,
        y,
        z,
        scale: 0.6 + r() * 0.7 - Math.max(0, y - 7) * 0.08,
        larch: y > 5 && r() < 0.28,
        shade: Math.floor(r() * 3),
      })
    }
    return out
  }, [])

  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    const d = DRESS[season]
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    trees.forEach((t, i) => {
      o.position.set(t.x, t.y - 0.05, t.z)
      const bare = t.larch && season === 'winter'
      o.scale.set(
        t.scale * (bare ? 0.7 : 1),
        t.scale,
        t.scale * (bare ? 0.7 : 1)
      )
      o.rotation.y = i
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
      c.set(t.larch ? d.larch : d.trees[t.shade])
      m.setColorAt(i, c)
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [season, trees])

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, undefined, trees.length]}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial roughness={0.9} flatShading />
    </instancedMesh>
  )
}

// A tiny merge: the three parts share attributes, so concatenate them.
function mergeGeometries(parts: THREE.BufferGeometry[]) {
  const geos = parts.map((p) => p.toNonIndexed())
  const position: number[] = []
  const normal: number[] = []
  for (const g of geos) {
    position.push(...(g.attributes.position.array as Float32Array))
    normal.push(...(g.attributes.normal.array as Float32Array))
  }
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  out.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3))
  return out
}
