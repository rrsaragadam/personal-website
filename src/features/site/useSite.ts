import { create } from 'zustand'
import { useJournal } from '@/features/journal/useJournal'

// Which world you're in: out on the trail map, or sat at the table with
// the journal open.
interface SiteStore {
  view: 'map' | 'journal'
  openJournal: (spread: number) => void
  showMap: () => void
}

export const useSite = create<SiteStore>((set) => ({
  view: 'map',
  openJournal: (spread) => {
    set({ view: 'journal' })
    // Let the table scene mount before the leaves start to turn.
    window.setTimeout(() => useJournal.getState().go(spread), 900)
  },
  showMap: () => {
    useJournal.getState().close()
    set({ view: 'map' })
  },
}))
