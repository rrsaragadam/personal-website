'use client'

import { useEffect } from 'react'
import { useEggs } from './useEggs'

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
]

// Listens for the secret keys: the Konami code opens the trail-run game,
// and the backtick (or tilde) toggles text mode.
export function useSecrets() {
  useEffect(() => {
    let i = 0
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.closest('input, textarea')) return
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      i = key === KONAMI[i] ? i + 1 : key === KONAMI[0] ? 1 : 0
      const eggs = useEggs.getState()
      if (i === KONAMI.length) {
        i = 0
        eggs.setGame(true)
        if (!eggs.found.includes('game'))
          eggs.find('game', 'Konami code! Up, up, down, down… go for a run.')
      }
      if (key === '`' || key === '~') {
        e.preventDefault()
        eggs.setAdventure(!eggs.adventure)
        if (!eggs.found.includes('adventure'))
          eggs.find('adventure', 'Text mode. Type "help" to look around.')
      }
    }
    window.addEventListener('keydown', onKey)
    console.info(
      '%cField log',
      'font: 600 14px monospace',
      '\nThere are three things hidden in this valley. One of them is very old school: ↑↑↓↓←→←→BA.'
    )
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
