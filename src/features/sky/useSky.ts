import { create } from 'zustand'
import { guessPlace, type Place } from './place'
import {
  moonAt,
  moonPhase,
  seasonAt,
  sunAt,
  type Body,
  type Season,
} from './sun'
import {
  CALM,
  CLOUD,
  fetchWeather,
  type Condition,
  type Weather,
} from './weather'

// The visitor's real sky: their clock, their season, their weather. Any of
// it can be pinned by hand (the sky panel, or ?hour=21&weather=snow&season=
// winter in the URL) to preview another hour.
export interface SkyInputs {
  place: Place
  now: Date
  weather: Weather
  hour: number | null
  condition: Condition | null
  season: Season | null
}

export interface Sky {
  date: Date
  sun: Body
  moon: Body
  phase: number
  season: Season
  weather: Weather
  live: boolean
}

interface SkyStore extends SkyInputs {
  sky: Sky
  // False until the visitor's own clock and place are known (after mount).
  ready: boolean
  setHour: (hour: number | null) => void
  setCondition: (condition: Condition | null) => void
  setSeason: (season: Season | null) => void
  goLive: () => void
  start: () => () => void
}

export function derive(i: SkyInputs): Sky {
  const date = new Date(i.now)
  if (i.hour !== null) {
    const h = ((i.hour % 24) + 24) % 24
    date.setHours(Math.floor(h), Math.round((h % 1) * 60), 0, 0)
  }
  const weather = i.condition
    ? { ...i.weather, condition: i.condition, cloud: CLOUD[i.condition] }
    : i.weather
  return {
    date,
    sun: sunAt(date, i.place.lat, i.place.lon),
    moon: moonAt(date, i.place.lat, i.place.lon),
    phase: moonPhase(date),
    season: i.season ?? seasonAt(date, i.place.lat),
    weather,
    live: i.hour === null && i.condition === null && i.season === null,
  }
}

const initial: SkyInputs = {
  place: { name: 'Vancouver', lat: 49.28, lon: -123.12 },
  now: new Date(),
  weather: CALM,
  hour: null,
  condition: null,
  season: null,
}

export const useSky = create<SkyStore>((set, get) => {
  const update = (patch: Partial<SkyInputs>) => {
    const next = { ...get(), ...patch }
    set({ ...patch, sky: derive(next) })
  }
  return {
    ...initial,
    sky: derive(initial),
    ready: false,
    setHour: (hour) => update({ hour }),
    setCondition: (condition) => update({ condition }),
    setSeason: (season) => update({ season }),
    goLive: () => update({ hour: null, condition: null, season: null }),
    start: () => {
      const place = guessPlace()
      const q = new URLSearchParams(window.location.search)
      const hour = q.has('hour') ? Number(q.get('hour')) : null
      const condition = (q.get('weather') as Condition | null) ?? null
      const season = (q.get('season') as Season | null) ?? null
      update({ place, now: new Date(), hour, condition, season })
      set({ ready: true })

      const refresh = () =>
        fetchWeather(place.lat, place.lon)
          .then((weather) => update({ weather }))
          .catch(() => {})
      refresh()
      const clock = window.setInterval(
        () => update({ now: new Date() }),
        30_000
      )
      const forecast = window.setInterval(refresh, 15 * 60_000)
      return () => {
        window.clearInterval(clock)
        window.clearInterval(forecast)
      }
    },
  }
})
