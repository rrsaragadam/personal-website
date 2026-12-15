'use client'

import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { LEAF_H, LEAF_W } from './Leaf'
import { useJournal } from './useJournal'

// Autumn colours for pressed leaves, one per section of the journal.
const HUES = [
  '#c9562f',
  '#d9922e',
  '#b8452f',
  '#c7a23a',
  '#9c3b2a',
  '#d47a2c',
  '#a8612a',
]

function paintLeaf(color: string, seed: number) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 384
  const ctx = c.getContext('2d')!
  ctx.translate(128, 200)
  ctx.rotate((seed % 5) * 0.04 - 0.08)
  // Blade: a rounded aspen leaf with a pointed tip.
  ctx.beginPath()
  ctx.moveTo(0, -170)
  ctx.bezierCurveTo(95, -120, 110, 20, 0, 120)
  ctx.bezierCurveTo(-110, 20, -95, -120, 0, -170)
  const g = ctx.createRadialGradient(-20, -30, 10, 0, -20, 160)
  g.addColorStop(0, '#f0c25a')
  g.addColorStop(0.55, color)
  g.addColorStop(1, '#5a2a18')
  ctx.fillStyle = g
  ctx.fill()
  // Veins and stem.
  ctx.strokeStyle = 'rgba(70, 30, 12, 0.45)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(0, 175)
  ctx.lineTo(0, -160)
  ctx.stroke()
  ctx.lineWidth = 1.6
  for (let i = 0; i < 6; i++) {
    const y = -120 + i * 38
    for (const s of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(0, y + 20)
      ctx.quadraticCurveTo(s * 30, y, s * (60 - Math.abs(i - 2.5) * 8), y - 18)
      ctx.stroke()
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

const target = new THREE.Vector3()

// A pressed leaf marking a spread. When that spread is open it lies on the
// right-hand page; otherwise its tip pokes out of the top edge of the
// journal where it's tucked in, and clicking it opens to that page.
export function PressedLeaf({
  spread,
  slot,
}: {
  spread: number
  slot: number
}) {
  const mesh = useRef<THREE.Mesh>(null)
  const [hover, setHover] = useState(false)
  const map = useMemo(
    () => paintLeaf(HUES[spread % HUES.length], spread),
    [spread]
  )

  useFrame((_, dt) => {
    const m = mesh.current
    if (!m) return
    const open = useJournal.getState().spread
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 5)
    let rot = 0
    if (open === spread) {
      // On the page, in the empty middle, as if just left there.
      target.set(LEAF_W * 0.28, 0.034, LEAF_H * 0.1)
      rot = 0.5
    } else {
      // Tucked between the leaves: on whichever side that page now lies.
      const side = open > 0 && spread <= open ? -1 : 1
      const x = side * (LEAF_W * 0.2 + slot * 0.12)
      target.set(
        x,
        0.018 + (hover ? 0.004 : 0),
        -LEAF_H / 2 - (hover ? 0.12 : 0.08)
      )
      rot = side * 0.15 + Math.PI
    }
    m.position.lerp(target, k)
    m.rotation.z += (rot - m.rotation.z) * k
  })

  return (
    <mesh
      ref={mesh}
      rotation-x={-Math.PI / 2}
      position={[LEAF_W * 0.2, 0.018, -LEAF_H / 2 - 0.08]}
      castShadow
      onClick={(e) => {
        e.stopPropagation()
        useJournal.getState().go(spread)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHover(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHover(false)
        document.body.style.cursor = ''
      }}
    >
      <planeGeometry args={[0.16, 0.24]} />
      <meshStandardMaterial
        map={map}
        transparent
        alphaTest={0.4}
        roughness={0.8}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
