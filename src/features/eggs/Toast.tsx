'use client'

import { AnimatePresence, motion } from 'motion/react'
import { Sparkles } from 'lucide-react'
import { useEggs } from './useEggs'

// A quiet note when you find something hidden.
export function Toast() {
  const toast = useEggs((s) => s.toast)
  const found = useEggs((s) => s.found.length)

  return (
    <div className="pointer-events-none fixed inset-x-0 top-24 z-40 flex justify-center px-6">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3 rounded-full bg-[#f3ecdc] py-2.5 pr-5 pl-4 text-[#2a2318] shadow-[0_14px_30px_-10px_rgb(0_0_0/0.5)]"
          >
            <Sparkles strokeWidth={1.5} className="size-4 text-[#c2613a]" />
            <span className="font-hand text-xl leading-none">{toast}</span>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#2a2318]/50 uppercase">
              {found}/3 found
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
