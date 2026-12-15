import { create } from 'zustand'

// Secrets a visitor has found, and the little note that pops up when they
// find one. Remembered on this device.
export type Egg = 'constellation' | 'game' | 'adventure'

interface EggStore {
  found: Egg[]
  toast: string | null
  game: boolean
  adventure: boolean
  find: (egg: Egg, message: string) => void
  dismiss: () => void
  setGame: (open: boolean) => void
  setAdventure: (open: boolean) => void
}

const KEY = 'field-log:eggs'

const load = (): Egg[] => {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

let timer = 0

export const useEggs = create<EggStore>((set, get) => ({
  found: load(),
  toast: null,
  game: false,
  adventure: false,
  find: (egg, message) => {
    const found = get().found.includes(egg)
      ? get().found
      : [...get().found, egg]
    localStorage.setItem(KEY, JSON.stringify(found))
    set({ found, toast: message })
    window.clearTimeout(timer)
    timer = window.setTimeout(() => set({ toast: null }), 5200)
  },
  dismiss: () => set({ toast: null }),
  setGame: (game) => set({ game }),
  setAdventure: (adventure) => set({ adventure }),
}))
