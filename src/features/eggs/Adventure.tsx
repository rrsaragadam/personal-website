'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { X } from 'lucide-react'
import { intro, run } from './adventure'
import { useEggs } from './useEggs'

// Text mode: the trail as a little terminal adventure, docked at the
// bottom of the screen. Moving here moves the hiker on the map too.
export function Adventure() {
  const [lines, setLines] = useState<string[]>(intro)
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [back, setBack] = useState(0)
  const log = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const close = () => useEggs.getState().setAdventure(false)

  useEffect(() => {
    field.current?.focus()
  }, [])
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' })
  }, [lines])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const cmd = input.trim()
    if (['exit', 'quit', 'q'].includes(cmd.toLowerCase())) return close()
    if (cmd.toLowerCase() === 'clear') {
      setLines([])
      setInput('')
      return
    }
    setLines((l) => [...l, '', `> ${cmd}`, ...run(cmd).filter((x) => x !== '')])
    if (cmd) setHistory((h) => [...h, cmd])
    setBack(0)
    setInput('')
  }

  const onKey = (e: React.KeyboardEvent) => {
    e.stopPropagation()
    if (e.key === 'Escape') close()
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault()
      const b = Math.min(history.length, back + 1)
      setBack(b)
      setInput(history[history.length - b])
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const b = Math.max(0, back - 1)
      setBack(b)
      setInput(b ? history[history.length - b] : '')
    }
  }

  return (
    <motion.section
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 30, opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 bottom-0 z-40 mx-auto mb-6 w-[min(760px,calc(100%-3rem))] rounded-2xl bg-[#0f1210]/85 font-mono text-[13px] leading-relaxed text-[#cfe3c4] shadow-2xl backdrop-blur-xl"
      aria-label="Text adventure"
      onClick={() => field.current?.focus()}
    >
      <header className="flex items-center justify-between border-b border-white/10 px-5 py-2.5 text-[10px] tracking-[0.22em] text-white/45 uppercase">
        <span>Field log · text mode</span>
        <button
          onClick={close}
          aria-label="Close text mode"
          className="grid size-7 place-items-center rounded-full transition duration-300 ease-(--ease-out-soft) hover:bg-white/10"
        >
          <X strokeWidth={1.5} className="size-3.5" />
        </button>
      </header>
      <div
        ref={log}
        className="h-64 overflow-y-auto px-5 py-3 whitespace-pre-wrap"
      >
        {lines.map((l, i) => (
          <p
            key={i}
            className={l.startsWith('>') ? 'text-[#f0a35e]' : undefined}
          >
            {l || ' '}
          </p>
        ))}
      </div>
      <form
        onSubmit={submit}
        className="flex items-center gap-2 border-t border-white/10 px-5 py-3"
      >
        <span className="text-[#f0a35e]">&gt;</span>
        <input
          ref={field}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKey}
          spellCheck={false}
          autoComplete="off"
          aria-label="Command"
          className="flex-1 bg-transparent text-[#e9f4e2] caret-[#f0a35e] outline-none"
        />
      </form>
    </motion.section>
  )
}
