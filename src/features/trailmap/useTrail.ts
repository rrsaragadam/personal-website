import gsap from 'gsap'
import { create } from 'zustand'

// How far along the trail you are (0 trailhead … 1 summit). `target` is
// where scrolling has sent you; `progress` eases after it each frame.
interface TrailStore {
  target: number
  progress: number
  setTarget: (t: number) => void
  setProgress: (t: number) => void
}

const clamp = (t: number) => Math.max(0, Math.min(1, t))

export const useTrail = create<TrailStore>((set) => ({
  target: 0,
  progress: 0,
  setTarget: (t) => set({ target: clamp(t) }),
  setProgress: (t) => set({ progress: t }),
}))

// Walk smoothly to a point on the trail, as when you click a sign.
export function walkTo(t: number) {
  const state = { t: useTrail.getState().target }
  gsap.to(state, {
    t,
    duration: 0.8,
    ease: 'power2.inOut',
    onUpdate: () => useTrail.getState().setTarget(state.t),
  })
}
