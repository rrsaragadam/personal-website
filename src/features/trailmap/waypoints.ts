import { BOOKS } from '@/content/books'
import { NOW } from '@/content/now'
import { PROFILE } from '@/content/profile'
import { PROJECTS } from '@/content/projects'
import { TRAILS } from '@/content/trails'
import { WORK } from '@/content/work'
import { SECTIONS } from '@/features/journal/sections'

// Every journal section is a stop on the trail. Each sign has the gist and
// a way into the full page in the journal.
export interface Waypoint {
  id: string
  t: number
  label: string
  title: string
  color: string
  notes: string[]
  spread: number
}

const section = (id: (typeof SECTIONS)[number]['id']) =>
  SECTIONS.find((s) => s.id === id)!

const km = TRAILS.reduce((s, t) => s + t.km, 0)

export const WAYPOINTS: Waypoint[] = [
  {
    id: 'trailhead',
    t: 0,
    label: 'Trailhead',
    title: PROFILE.name,
    color: '#f4efe4',
    notes: [PROFILE.intro, 'Scroll to walk the trail.'],
    spread: 1,
  },
  {
    id: 'now',
    t: 0.13,
    label: 'Now',
    title: 'What I’m up to',
    color: section('now').color,
    notes: NOW.items.slice(0, 3).map((i) => `${i.label}: ${i.text}`),
    spread: section('now').spread,
  },
  {
    id: 'projects',
    t: 0.29,
    label: 'Projects',
    title: 'Things I’ve made',
    color: section('projects').color,
    notes: PROJECTS.slice(0, 3).map((p) => `${p.title} · ${p.year}`),
    spread: section('projects').spread,
  },
  {
    id: 'work',
    t: 0.45,
    label: 'Work',
    title: 'Where I work',
    color: section('work').color,
    notes: WORK.slice(0, 3).map((w) => `${w.company} · ${w.period}`),
    spread: section('work').spread,
  },
  {
    id: 'reading',
    t: 0.61,
    label: 'Reading',
    title: 'On the nightstand',
    color: section('reading').color,
    notes: BOOKS.slice(0, 3).map((b) => `${b.title}, ${b.author}`),
    spread: section('reading').spread,
  },
  {
    id: 'trails',
    t: 0.79,
    label: 'Trails',
    title: 'Trail log',
    color: section('trails').color,
    notes: [
      `${TRAILS.length} hikes, ${km} km this season`,
      ...TRAILS.slice(0, 2).map((t) => `${t.name} · ${t.km} km`),
    ],
    spread: section('trails').spread,
  },
  {
    id: 'summit',
    t: 1,
    label: 'Summit',
    title: 'You made it.',
    color: section('contact').color,
    notes: [
      'Thanks for walking up. The whole journal is in my pack, and I’d love to hear from you.',
      PROFILE.links.map((l) => l.label).join(' · '),
    ],
    spread: section('contact').spread,
  },
]

// The stop you're at, if you're close enough to read the sign.
export function nearest(t: number, reach = 0.06) {
  let best: Waypoint | null = null
  let dist = reach
  for (const w of WAYPOINTS) {
    const d = Math.abs(w.t - t)
    if (d < dist) {
      dist = d
      best = w
    }
  }
  return best
}
