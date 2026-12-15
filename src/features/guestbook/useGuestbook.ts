import { create } from 'zustand'
import type { Fire, Note } from './types'

// The shared campfire, as this visitor sees it.
interface GuestbookStore extends Fire {
  open: boolean
  loaded: boolean
  error: string | null
  setOpen: (open: boolean) => void
  load: () => Promise<void>
  add: (name: string, note: string, place: string) => Promise<boolean>
}

export const useGuestbook = create<GuestbookStore>((set) => ({
  logs: 0,
  notes: [],
  open: false,
  loaded: false,
  error: null,
  setOpen: (open) => set({ open, error: null }),
  load: async () => {
    try {
      const res = await fetch('/api/guestbook')
      if (res.ok) set({ ...(await res.json()), loaded: true })
    } catch {}
  },
  add: async (name, note, place) => {
    const res = await fetch('/api/guestbook', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name, note, place }),
    }).catch(() => null)
    if (!res) {
      set({ error: 'The fire’s out of reach right now. Try again in a bit.' })
      return false
    }
    const data = await res.json()
    if (!res.ok) {
      set({ error: data.error ?? 'Something went wrong.' })
      return false
    }
    set({ ...(data as Fire), error: null })
    return true
  },
}))

export type { Note }
