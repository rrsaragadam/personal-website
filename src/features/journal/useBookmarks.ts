import { create } from 'zustand'

// Pressed leaves the visitor has tucked into the journal to mark pages,
// remembered on this device.
const KEY = 'field-log:leaves'

interface BookmarkStore {
  spreads: number[]
  restore: () => void
  toggle: (spread: number) => void
}

export const useBookmarks = create<BookmarkStore>((set, get) => ({
  spreads: [],
  restore: () => {
    try {
      set({ spreads: JSON.parse(localStorage.getItem(KEY) ?? '[]') })
    } catch {}
  },
  toggle: (spread) => {
    const has = get().spreads.includes(spread)
    const spreads = has
      ? get().spreads.filter((s) => s !== spread)
      : [...get().spreads, spread].sort((a, b) => a - b)
    localStorage.setItem(KEY, JSON.stringify(spreads))
    set({ spreads })
  },
}))
