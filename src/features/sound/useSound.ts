import { create } from 'zustand'
import { startAmbient, stopAmbient } from './ambient'

// Sound is off until the visitor asks for it, and remembered after that.
// Browsers only allow audio after a click, so a remembered "on" waits for
// the first one.
const KEY = 'field-log:sound'

interface SoundStore {
  on: boolean
  toggle: () => void
  restore: () => () => void
}

export const useSound = create<SoundStore>((set, get) => ({
  on: false,
  toggle: () => {
    const on = !get().on
    localStorage.setItem(KEY, on ? '1' : '0')
    if (on) startAmbient()
    else stopAmbient()
    set({ on })
  },
  restore: () => {
    if (localStorage.getItem(KEY) !== '1') return () => {}
    const wake = () => {
      startAmbient()
      set({ on: true })
    }
    window.addEventListener('pointerdown', wake, { once: true })
    window.addEventListener('keydown', wake, { once: true })
    return () => {
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
    }
  },
}))
