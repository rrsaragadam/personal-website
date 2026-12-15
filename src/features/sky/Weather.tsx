'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { live } from './live'

// Weather you can see: soft cloud banks drifting on the real wind, and rain
// or snow falling around the camera.
export function Weather({
  area = 160,
  cloudHeight = 26,
}: {
  area?: number
  cloudHeight?: number
}) {
  return (
    <>
      <Clouds area={area} height={cloudHeight} />
      <Precipitation />
    </>
  )
}

function puff() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')!
  let s = 11
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 26; i++) {
    const x = 70 + r() * 116
    const y = 90 + r() * 80
    const rad = 26 + r() * 46
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
    g.addColorStop(0, 'rgba(255,255,255,0.55)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 256)
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

const COUNT = 70

function Clouds({ area, height }: { area: number; height: number }) {
  const group = useRef<THREE.Group>(null)
  const map = useMemo(puff, [])
  const clouds = useMemo(() => {
    let s = 5
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647
    return Array.from({ length: COUNT }, (_, i) => ({
      x: (r() - 0.5) * area,
      z: (r() - 0.5) * area,
      y: height + r() * 8,
      scale: 14 + r() * 22,
      // Clouds come in order, so a light sky gets the first few only.
      rank: i / COUNT,
      material: new THREE.SpriteMaterial({
        map,
        transparent: true,
        depthWrite: false,
        fog: false,
      }),
    }))
  }, [area, height, map])

  useFrame((_, dt) => {
    const p = live.palette
    const drift = (live.wind / 3.6) * dt * 0.4
    const lit = new THREE.Color()
      .copy(p.horizon)
      .lerp(new THREE.Color('#ffffff'), 0.5 * (1 - p.night))
      .multiplyScalar(1 - p.gloom * 0.35)
    group.current?.children.forEach((sprite, i) => {
      const c = clouds[i]
      c.x += drift
      if (c.x > area / 2) c.x -= area
      sprite.position.set(c.x, c.y, c.z)
      const show = THREE.MathUtils.smoothstep(
        live.cloud * 1.15 - c.rank,
        0,
        0.12
      )
      c.material.opacity = show * (0.55 + live.cloud * 0.4)
      c.material.color.copy(lit)
      sprite.visible = show > 0.01
    })
  })

  return (
    <group ref={group}>
      {clouds.map((c, i) => (
        <sprite
          key={i}
          material={c.material}
          scale={[c.scale * 1.8, c.scale, 1]}
        />
      ))}
    </group>
  )
}

const DROPS = 2400
const BOX = 24

function Precipitation() {
  const points = useRef<THREE.Points>(null)
  const { geometry, material, speeds } = useMemo(() => {
    const pos = new Float32Array(DROPS * 3)
    const speeds = new Float32Array(DROPS)
    for (let i = 0; i < DROPS; i++) {
      pos[i * 3] = (Math.random() - 0.5) * BOX
      pos[i * 3 + 1] = Math.random() * BOX
      pos[i * 3 + 2] = (Math.random() - 0.5) * BOX
      speeds[i] = 0.7 + Math.random() * 0.6
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const material = new THREE.PointsMaterial({
      size: 0.06,
      transparent: true,
      depthWrite: false,
      color: '#ffffff',
      fog: false,
    })
    return { geometry, material, speeds }
  }, [])

  useFrame(({ camera, clock }, dt) => {
    const pts = points.current
    if (!pts) return
    const snow = live.snow
    const rain = live.rain
    const amount = Math.max(snow, rain)
    pts.visible = amount > 0.02
    if (!pts.visible) return
    pts.position.set(
      camera.position.x,
      camera.position.y - BOX / 2,
      camera.position.z
    )
    const pos = geometry.attributes.position.array as Float32Array
    const fall = (snow > rain ? 1.4 : 14) * dt
    const t = clock.elapsedTime
    for (let i = 0; i < DROPS; i++) {
      pos[i * 3 + 1] -= fall * speeds[i]
      if (snow > rain) pos[i * 3] += Math.sin(t + i) * dt * 0.3
      if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] += BOX
    }
    geometry.attributes.position.needsUpdate = true
    geometry.setDrawRange(0, Math.floor(DROPS * amount))
    material.size = snow > rain ? 0.07 : 0.035
    material.opacity = (snow > rain ? 0.85 : 0.45) * amount
    material.color
      .copy(live.palette.horizon)
      .lerp(new THREE.Color('#ffffff'), 0.6)
  })

  return (
    <points
      ref={points}
      geometry={geometry}
      material={material}
      frustumCulled={false}
    />
  )
}
