import { PACK } from '@/content/trails'
import { PROFILE } from '@/content/profile'
import { useSky } from '@/features/sky/useSky'
import { LABEL } from '@/features/sky/weather'
import { useSite } from '@/features/site/useSite'
import { useTrail, walkTo } from '@/features/trailmap/useTrail'
import { nearest, WAYPOINTS } from '@/features/trailmap/waypoints'
import { useGuestbook } from '@/features/guestbook/useGuestbook'

// The trail as a text adventure. Every command answers in a few lines; the
// ones that move you also walk the hiker on the map.
const here = () => {
  const t = useTrail.getState().target
  return nearest(t, 1) ?? WAYPOINTS[0]
}

const describe = (i: number) => {
  const w = WAYPOINTS[i]
  const lines = [`${w.label.toUpperCase()} · ${w.title}`]
  const scenery = [
    'A gravel lot by a cold lake. A wooden sign points uphill.',
    'The trail ducks into the trees. Someone has pinned notes to a post.',
    'A clearing with a view of the lake. A signpost is plastered with project stickers.',
    'Switchbacks. A bench, and a sign listing places worked.',
    'Above the trees now. A flat rock, good for reading.',
    'A windy shoulder. Cairns mark the route. A logbook sits in a tin.',
    'The summit. Prayer flags snap in the wind. Camp is just below, with a fire ring.',
  ][i]
  lines.push(scenery, ...w.notes.map((n) => `  · ${n}`))
  const exits = [i < WAYPOINTS.length - 1 && 'up', i > 0 && 'down'].filter(
    Boolean
  )
  lines.push(
    `Exits: ${exits.join(', ')}. Type "read" to open this page of the journal.`
  )
  return lines
}

const move = (to: number) => {
  walkTo(WAYPOINTS[to].t)
  return describe(to)
}

export function run(input: string): string[] {
  const [verb, ...rest] = input.trim().toLowerCase().split(/\s+/)
  const arg = rest.join(' ')
  const at = WAYPOINTS.indexOf(here())

  switch (verb) {
    case '':
      return []
    case 'help':
    case '?':
      return [
        'look · up · down · go <stop> · read · pack · sky · map',
        'sign (the guestbook, at the summit) · sing · sleep · exit',
      ]
    case 'look':
    case 'l':
      return describe(at)
    case 'up':
    case 'u':
    case 'climb':
    case 'north':
    case 'n':
    case 'forward':
      return at < WAYPOINTS.length - 1
        ? move(at + 1)
        : ['There is no more up. Only sky.']
    case 'down':
    case 'd':
    case 'south':
    case 's':
    case 'back':
      return at > 0
        ? move(at - 1)
        : ['The lake is cold. You stay on the shore.']
    case 'go':
    case 'walk': {
      const to = WAYPOINTS.findIndex(
        (w) => w.id.startsWith(arg) || w.label.toLowerCase().startsWith(arg)
      )
      return to >= 0
        ? move(to)
        : [`There's no "${arg}" on this trail. Try "map".`]
    }
    case 'map':
      return WAYPOINTS.map((w, i) => `${i === at ? '▸' : ' '} ${w.label}`)
    case 'read':
    case 'open':
      useSite.getState().openJournal(WAYPOINTS[at].spread)
      return ['You sit down on a rock and open the journal.']
    case 'pack':
    case 'inventory':
    case 'i':
      return ['In the pack:', ...PACK.map((p) => `  · ${p}`)]
    case 'sky':
    case 'weather': {
      const { sky, place } = useSky.getState()
      const time = sky.date.toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      })
      const sun =
        sky.sun.elevation > 0
          ? 'The sun is up.'
          : 'The sun is down; the stars are out.'
      return [
        `${time} near ${place.name}. ${LABEL[sky.weather.condition]}.`,
        sun,
        sky.sun.elevation < 0
          ? 'Something about the stars to the northwest looks deliberate.'
          : '',
      ]
    }
    case 'sign':
    case 'guestbook':
      if (WAYPOINTS[at].id !== 'summit')
        return ['The logbook is at the summit.']
      useGuestbook.getState().setOpen(true)
      return ['You add a log to the fire and pick up the pen.']
    case 'sing':
      return ['You sing. A marmot looks unimpressed.']
    case 'sleep':
      return ['You lie back on the heather. Ten minutes pass. Worth it.']
    case 'hi':
    case 'hello':
      return [`Hi! I'm ${PROFILE.name.split(' ')[0]}. Thanks for walking up.`]
    case 'xyzzy':
      return ['Nothing happens. This is a different kind of adventure.']
    default:
      return [`You can't "${verb}" here. Type "help".`]
  }
}

export const intro = () => [
  'FIELD LOG · TEXT MODE',
  'You stand at a trailhead. The air smells of pine. Type "help" if lost.',
  '',
  ...describe(WAYPOINTS.indexOf(here())),
]
