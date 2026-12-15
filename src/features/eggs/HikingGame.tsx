'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { X } from 'lucide-react'
import { FONT } from '@/features/journal/canvas'
import { live } from '@/features/sky/live'
import { useEggs } from './useEggs'

const W = 960
const H = 360
const GROUND = 290
const BEST = 'field-log:best-run'
const close = () => useEggs.getState().setGame(false)

interface Thing {
  x: number
  kind: 'rock' | 'flower'
  size: number
  taken?: boolean
}

// The Konami code's reward: a tiny trail run. Jump the rocks, pick the
// wildflowers, see how far you get. Lit by the same sky as the valley.
export function HikingGame() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [best, setBest] = useState(0)

  useEffect(() => {
    setBest(Number(localStorage.getItem(BEST) ?? 0))
    const c = canvas.current!
    const ctx = c.getContext('2d')!
    let raf = 0
    let last = performance.now()
    let state: 'ready' | 'running' | 'over' = 'ready'
    let y = 0
    let vy = 0
    let dist = 0
    let flowers = 0
    let speed = 260
    let spawn = 0
    let things: Thing[] = []
    let ridge = 0

    const reset = () => {
      y = vy = dist = flowers = spawn = 0
      speed = 260
      things = []
      state = 'running'
    }
    const jump = () => {
      if (state !== 'running') return reset()
      if (y === 0) vy = 640
    }

    const hill = (x: number) =>
      Math.sin(x * 0.004) * 40 +
      Math.sin(x * 0.011 + 2) * 18 +
      Math.sin(x * 0.027) * 6

    const draw = () => {
      const p = live.palette
      const sky = ctx.createLinearGradient(0, 0, 0, H)
      sky.addColorStop(0, `#${p.zenith.getHexString()}`)
      sky.addColorStop(1, `#${p.horizon.getHexString()}`)
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, W, H)

      // Far and near ridges, parallax.
      const layers: [number, number, string][] = [
        [0.15, 150, p.night > 0.5 ? '#1d2436' : '#9aa3b0'],
        [0.4, 210, p.night > 0.5 ? '#151b28' : '#6f7c6a'],
      ]
      for (const [k, base, col] of layers) {
        ctx.fillStyle = col
        ctx.beginPath()
        ctx.moveTo(0, H)
        for (let x = 0; x <= W; x += 8)
          ctx.lineTo(x, base - hill((x + ridge * k) / (k * 2)) * k * 2)
        ctx.lineTo(W, H)
        ctx.fill()
      }
      ctx.fillStyle = p.night > 0.5 ? '#2a2f3a' : '#d8cdb4'
      ctx.fillRect(0, GROUND, W, H - GROUND)
      ctx.fillStyle = p.night > 0.5 ? '#3a4150' : '#c4b799'
      for (let x = -((ridge * 1) % 40); x < W; x += 40)
        ctx.fillRect(x, GROUND + 14, 18, 3)

      for (const t of things) {
        if (t.kind === 'rock') {
          ctx.fillStyle = '#7f7a72'
          ctx.beginPath()
          ctx.moveTo(t.x - t.size, GROUND)
          ctx.lineTo(t.x - t.size * 0.4, GROUND - t.size * 1.1)
          ctx.lineTo(t.x + t.size * 0.5, GROUND - t.size * 0.9)
          ctx.lineTo(t.x + t.size, GROUND)
          ctx.fill()
        } else if (!t.taken) {
          ctx.strokeStyle = '#4f6b3c'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(t.x, GROUND)
          ctx.lineTo(t.x, GROUND - 70)
          ctx.stroke()
          ctx.fillStyle = '#e2763a'
          ctx.beginPath()
          ctx.arc(t.x, GROUND - 74, 7, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // The hiker: orange shell, green pack, a bob while running.
      const hx = 140
      const hy =
        GROUND -
        y -
        (state === 'running' && y === 0
          ? Math.abs(Math.sin(dist * 0.05)) * 3
          : 0)
      ctx.fillStyle = '#3d4a3a'
      ctx.fillRect(hx - 16, hy - 46, 12, 22)
      ctx.fillStyle = '#e2622f'
      ctx.beginPath()
      ctx.roundRect(hx - 8, hy - 50, 18, 34, 8)
      ctx.fill()
      ctx.fillStyle = '#e8c9a8'
      ctx.beginPath()
      ctx.arc(hx + 1, hy - 58, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#2a2318'
      ctx.lineWidth = 4
      ctx.lineCap = 'round'
      const leg = Math.sin(dist * 0.08) * (y === 0 ? 7 : 2)
      ctx.beginPath()
      ctx.moveTo(hx - 2, hy - 18)
      ctx.lineTo(hx - 2 + leg, hy)
      ctx.moveTo(hx + 4, hy - 18)
      ctx.lineTo(hx + 4 - leg, hy)
      ctx.stroke()
      if (p.night > 0.5) {
        const beam = ctx.createRadialGradient(
          hx + 120,
          hy - 40,
          0,
          hx + 120,
          hy - 40,
          140
        )
        beam.addColorStop(0, 'rgba(255,233,196,0.35)')
        beam.addColorStop(1, 'rgba(255,233,196,0)')
        ctx.fillStyle = beam
        ctx.fillRect(hx, hy - 180, 300, 260)
      }

      ctx.fillStyle = p.night > 0.5 ? '#f3ecdc' : '#2a2318'
      ctx.font = `600 14px ${FONT.mono()}`
      ctx.fillText(`${Math.floor(dist / 10)} M`, 24, 34)
      ctx.fillText(`${flowers} FLOWERS`, 24, 54)
      ctx.textAlign = 'center'
      ctx.font = `40px ${FONT.hand()}`
      if (state === 'ready')
        ctx.fillText('Space to start, space to jump', W / 2, 120)
      if (state === 'over') {
        ctx.fillText(
          `Tripped at ${Math.floor(dist / 10)} m. Space to go again`,
          W / 2,
          120
        )
      }
      ctx.textAlign = 'left'
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (state === 'running') {
        speed += dt * 8
        dist += speed * dt
        ridge += speed * dt
        vy -= 1700 * dt
        y = Math.max(0, y + vy * dt)
        if (y === 0) vy = 0
        spawn -= speed * dt
        if (spawn <= 0) {
          const rock = Math.random() < 0.7
          things.push({
            x: W + 40,
            kind: rock ? 'rock' : 'flower',
            size: 14 + Math.random() * 14,
          })
          spawn = 240 + Math.random() * 360
        }
        for (const t of things) {
          t.x -= speed * dt
          const hit =
            Math.abs(t.x - 141) < (t.kind === 'rock' ? t.size * 0.7 : 12)
          if (t.kind === 'rock' && hit && y < t.size * 0.9) {
            state = 'over'
            const score = Math.floor(dist / 10)
            const prev = Number(localStorage.getItem(BEST) ?? 0)
            if (score > prev) {
              localStorage.setItem(BEST, String(score))
              setBest(score)
            }
          }
          if (t.kind === 'flower' && !t.taken && hit && y > 30) {
            t.taken = true
            flowers++
          }
        }
        things = things.filter((t) => t.x > -60)
      }
      draw()
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    const onKey = (e: KeyboardEvent) => {
      if ([' ', 'ArrowUp', 'w'].includes(e.key)) {
        e.preventDefault()
        e.stopPropagation()
        jump()
      }
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey, true)
    c.addEventListener('pointerdown', jump)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKey, true)
      c.removeEventListener('pointerdown', jump)
    }
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 grid place-items-center bg-black/55 p-6 backdrop-blur-sm"
    >
      <div className="w-full max-w-[960px]">
        <div className="mb-3 flex items-baseline justify-between text-white">
          <p className="font-hand text-3xl">Trail run</p>
          <div className="flex items-center gap-4">
            <span className="font-mono text-[11px] tracking-[0.2em] text-white/60 uppercase">
              Best {best} m
            </span>
            <button
              onClick={close}
              aria-label="Close the game"
              className="grid size-9 place-items-center rounded-full bg-white/10 transition duration-300 ease-(--ease-out-soft) hover:scale-[1.04] hover:bg-white/20"
            >
              <X strokeWidth={1.5} className="size-4" />
            </button>
          </div>
        </div>
        <canvas
          ref={canvas}
          width={W}
          height={H}
          className="aspect-[8/3] w-full cursor-pointer rounded-2xl shadow-2xl"
        />
      </div>
    </motion.div>
  )
}
