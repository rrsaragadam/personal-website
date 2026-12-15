'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Flame, X } from 'lucide-react'
import { useSky } from '@/features/sky/useSky'
import { LIMITS } from './types'
import { useGuestbook } from './useGuestbook'

const ago = (at: number) => {
  const m = Math.round((Date.now() - at) / 60_000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  return `${Math.round(h / 24)} d ago`
}

// The campfire guestbook: add a log to the shared fire, and leave a line
// for whoever comes up next. Notes read like slips of paper by the fire.
export function Guestbook() {
  const { open, logs, notes, error, setOpen, load, add } = useGuestbook()
  const place = useSky((s) => s.place.name)
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    load()
  }, [load])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const ok = await add(name, note, place)
    setBusy(false)
    if (ok) {
      setNote('')
      setAdded(true)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-end bg-black/30 p-6 backdrop-blur-[2px] md:p-10"
          onClick={() => setOpen(false)}
        >
          <motion.aside
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-full w-full max-w-md flex-col rounded-2xl bg-[#f3ecdc] text-[#2a2318] shadow-[0_24px_60px_-16px_rgb(0_0_0/0.6)]"
            aria-label="Campfire guestbook"
          >
            <header className="flex items-start justify-between px-7 pt-7">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#2a2318]/55 uppercase">
                  Campfire · {logs.toLocaleString()}{' '}
                  {logs === 1 ? 'log' : 'logs'} so far
                </p>
                <h2 className="font-hand mt-1 text-4xl leading-none">
                  Add a log to the fire
                </h2>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close the guestbook"
                className="grid size-9 place-items-center rounded-full bg-[#2a2318]/5 transition duration-300 ease-(--ease-out-soft) hover:scale-[1.04] hover:bg-[#2a2318]/10"
              >
                <X strokeWidth={1.5} className="size-4" />
              </button>
            </header>

            <form onSubmit={submit} className="mt-5 space-y-3 px-7">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={LIMITS.name}
                placeholder="Your name (optional)"
                className="font-hand w-full rounded-xl border border-[#2a2318]/15 bg-white/50 px-4 py-2 text-xl outline-none placeholder:text-[#2a2318]/35 focus:border-[#2a2318]/40"
              />
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={LIMITS.note}
                rows={3}
                placeholder="Leave a line for the next hiker (optional)"
                className="font-hand w-full resize-none rounded-xl border border-[#2a2318]/15 bg-white/50 px-4 py-2 text-xl leading-snug outline-none placeholder:text-[#2a2318]/35 focus:border-[#2a2318]/40"
              />
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#2a2318]/45 uppercase">
                  {note.length}/{LIMITS.note}
                </span>
                <button
                  disabled={busy}
                  className="flex items-center gap-2 rounded-full bg-[#2a2318] px-4 py-2 text-sm text-[#f3ecdc] transition duration-300 ease-(--ease-out-soft) hover:scale-[1.03] disabled:opacity-50"
                >
                  <Flame strokeWidth={1.5} className="size-4" />
                  {added ? 'Add another log' : 'Add a log'}
                </button>
              </div>
              {error && (
                <p className="font-hand text-lg text-[#b23a2f]">{error}</p>
              )}
              {added && !error && (
                <p className="font-hand text-lg text-[#2a2318]/70">
                  The fire flares up. Thanks for stopping by.
                </p>
              )}
            </form>

            <ul className="mt-5 flex-1 space-y-3 overflow-y-auto border-t border-[#2a2318]/10 px-7 py-5">
              {notes.length === 0 && (
                <li className="font-hand text-xl text-[#2a2318]/50">
                  No notes yet. Be the first.
                </li>
              )}
              {notes.map((n, i) => (
                <li
                  key={`${n.at}-${i}`}
                  className="rounded-lg bg-white/45 px-4 py-3"
                >
                  <p className="font-hand text-xl leading-snug">{n.note}</p>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-[#2a2318]/50 uppercase">
                    {n.name}
                    {n.place ? ` · ${n.place}` : ''} · {ago(n.at)}
                  </p>
                </li>
              ))}
            </ul>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
