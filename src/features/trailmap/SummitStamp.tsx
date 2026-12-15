'use client'

import { motion } from 'motion/react'
import { metres, pointAt } from './trail'

// A rubber summit stamp, inked onto the note at an angle with today's date,
// like the ones in a hut register.
export function SummitStamp() {
  const date = new Date()
    .toLocaleDateString('en', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    .toUpperCase()
  const height = `${metres(pointAt(1).y).toLocaleString()} M`

  return (
    <motion.svg
      viewBox="0 0 120 120"
      initial={{ opacity: 0, scale: 1.6, rotate: -30 }}
      animate={{ opacity: 0.85, scale: 1, rotate: -14 }}
      transition={{ delay: 0.45, duration: 0.35, ease: [0.34, 1.4, 0.64, 1] }}
      className="absolute -top-8 -right-10 size-32 text-[#b23a2f] mix-blend-multiply"
      aria-label={`Summit, ${height}, ${date}`}
    >
      <defs>
        <path
          id="stamp-ring"
          d="M60,60 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0"
        />
      </defs>
      <circle
        cx="60"
        cy="60"
        r="56"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <circle
        cx="60"
        cy="60"
        r="33"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <text className="fill-current font-mono text-[10px] font-bold tracking-[0.28em]">
        <textPath href="#stamp-ring" startOffset="2%">
          SUMMIT · FIELD LOG · {date} ·
        </textPath>
      </text>
      <path d="M40 70 L53 50 L60 59 L66 52 L80 70 Z" className="fill-current" />
      <text
        x="60"
        y="82"
        textAnchor="middle"
        className="fill-current font-mono text-[8px] font-bold tracking-[0.15em]"
      >
        {height}
      </text>
    </motion.svg>
  )
}
