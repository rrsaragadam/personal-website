'use client'

import { useMemo, useRef } from 'react'
import { KM, metres, PATH } from './trail'
import { useTrail, walkTo } from './useTrail'
import { WAYPOINTS } from './waypoints'

const W = 640
const H = 64
const PAD = 6

// The elevation profile of the whole route, with a stop marked for each
// section. It's also a scrubber: click or drag along it to walk there.
export function Profile() {
  const progress = useTrail((s) => s.progress)
  const svg = useRef<SVGSVGElement>(null)

  const { line, area, ys, lo, hi } = useMemo(() => {
    const ys = PATH.map((p) => p.y)
    const lo = Math.min(...ys)
    const hi = Math.max(...ys)
    const step = Math.ceil(PATH.length / 160)
    const pts: string[] = []
    for (let i = 0; i < PATH.length; i += step) {
      const x = (i / (PATH.length - 1)) * W
      const y = PAD + (1 - (ys[i] - lo) / (hi - lo)) * (H - PAD * 2)
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`)
    }
    pts.push(`${W},${PAD}`)
    const line = `M${pts.join(' L')}`
    return { line, area: `${line} L${W},${H} L0,${H} Z`, ys, lo, hi }
  }, [])

  const yAt = (t: number) => {
    const y = ys[Math.round(t * (ys.length - 1))]
    return (
      Math.round((PAD + (1 - (y - lo) / (hi - lo)) * (H - PAD * 2)) * 10) / 10
    )
  }

  const scrub = (e: React.PointerEvent) => {
    if (e.type === 'pointermove' && e.buttons !== 1) return
    const r = svg.current!.getBoundingClientRect()
    const t = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))
    if (e.type === 'pointerdown') walkTo(t)
    else useTrail.getState().setTarget(t)
  }

  return (
    <div className="fixed inset-x-0 bottom-6 z-10 flex justify-center px-6 md:bottom-8">
      <div className="w-full max-w-[720px] rounded-2xl bg-black/25 px-5 pt-3 pb-2.5 text-white backdrop-blur-md">
        <div className="flex justify-between font-mono text-[10px] tracking-[0.2em] text-white/60 uppercase">
          <span>Trailhead · {metres(lo).toLocaleString()} m</span>
          <span>
            {(progress * KM).toFixed(1)} / {KM} km
          </span>
          <span>Summit · {metres(hi).toLocaleString()} m</span>
        </div>
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="mt-2 h-14 w-full cursor-ew-resize touch-none overflow-visible"
          onPointerDown={scrub}
          onPointerMove={scrub}
          role="slider"
          aria-label="Distance along the trail"
          aria-valuemin={0}
          aria-valuemax={KM}
          aria-valuenow={Number((progress * KM).toFixed(1))}
        >
          <defs>
            <clipPath id="walked">
              <rect x={0} y={0} width={progress * W} height={H} />
            </clipPath>
          </defs>
          <path d={area} fill="rgb(255 255 255 / 0.08)" />
          <path
            d={line}
            fill="none"
            stroke="rgb(255 255 255 / 0.45)"
            strokeWidth={1.25}
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
          />
          <g clipPath="url(#walked)">
            <path d={area} fill="rgb(240 163 94 / 0.25)" />
            <path
              d={line}
              fill="none"
              stroke="#f0a35e"
              strokeWidth={1.75}
              vectorEffect="non-scaling-stroke"
            />
          </g>
          {WAYPOINTS.map((w) => (
            <line
              key={w.id}
              x1={w.t * W}
              x2={w.t * W}
              y1={yAt(w.t)}
              y2={H}
              stroke={w.color}
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
              opacity={0.9}
            />
          ))}
          <line
            x1={progress * W}
            x2={progress * W}
            y1={0}
            y2={H}
            stroke="white"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="relative mt-1 h-4">
          {WAYPOINTS.map((w) => (
            <button
              key={w.id}
              onClick={() => walkTo(w.t)}
              className={`font-hand absolute -translate-x-1/2 text-base leading-none transition duration-300 ease-(--ease-out-soft) first:translate-x-0 last:-translate-x-full hover:text-white ${
                Math.abs(progress - w.t) < 0.03 ? 'text-white' : 'text-white/60'
              }`}
              style={{ left: `${w.t * 100}%` }}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
