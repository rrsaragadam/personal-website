'use client'

import { useEffect } from 'react'
import { useEggs } from '@/features/eggs/useEggs'
import { useTrail, walkTo } from './useTrail'
import { nearest, WAYPOINTS } from './waypoints'

// Scrolling walks the trail. Wheel, trackpad, touch drag and the arrow
// keys all move you; when you stop near a sign you drift the last step to
// it so it's easy to read.
export function useTrailInput(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const { setTarget } = useTrail.getState()
    // Deep links: /#reading starts you at the Reading stop.
    const linked = WAYPOINTS.find((w) => `#${w.id}` === window.location.hash)
    if (linked) setTarget(linked.t)
    const move = (d: number) => setTarget(useTrail.getState().target + d)
    let idle = 0
    const settle = () => {
      window.clearTimeout(idle)
      idle = window.setTimeout(() => {
        const t = useTrail.getState().target
        const w = nearest(t, 0.045)
        if (w && Math.abs(w.t - t) > 0.002) walkTo(w.t)
      }, 450)
    }

    const onWheel = (e: WheelEvent) => {
      move(e.deltaY * 0.00016)
      settle()
    }
    let touchY: number | null = null
    const onTouchStart = (e: TouchEvent) => (touchY = e.touches[0].clientY)
    const onTouchMove = (e: TouchEvent) => {
      if (touchY === null) return
      const y = e.touches[0].clientY
      move((touchY - y) * 0.0006)
      touchY = y
      settle()
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea')) return
      const eggs = useEggs.getState()
      if (eggs.game || eggs.adventure) return
      const t = useTrail.getState().target
      const ahead = WAYPOINTS.find((w) => w.t > t + 0.005)
      const behind = [...WAYPOINTS].reverse().find((w) => w.t < t - 0.005)
      if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key) && ahead)
        walkTo(ahead.t)
      if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key) && behind)
        walkTo(behind.t)
      if (e.key === 'Home') walkTo(0)
      if (e.key === 'End') walkTo(1)
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(idle)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('keydown', onKey)
    }
  }, [enabled])
}
