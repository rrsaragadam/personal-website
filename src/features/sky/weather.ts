// Current conditions from Open-Meteo (free, keyless, CORS-friendly),
// boiled down to the handful of skies the scene knows how to draw.
export type Condition =
  | 'clear'
  | 'cloudy'
  | 'overcast'
  | 'fog'
  | 'rain'
  | 'snow'
  | 'storm'

export interface Weather {
  condition: Condition
  // 0…1
  cloud: number
  temperature: number | null
  wind: number
}

export const CALM: Weather = {
  condition: 'clear',
  cloud: 0.15,
  temperature: null,
  wind: 5,
}

export function fromCode(code: number): Condition {
  if (code <= 1) return 'clear'
  if (code === 2) return 'cloudy'
  if (code === 3) return 'overcast'
  if (code === 45 || code === 48) return 'fog'
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow'
  if (code >= 95) return 'storm'
  return 'rain'
}

// How much cloud each condition implies when we only know the condition.
export const CLOUD: Record<Condition, number> = {
  clear: 0.1,
  cloudy: 0.5,
  overcast: 0.9,
  fog: 0.8,
  rain: 0.85,
  snow: 0.85,
  storm: 1,
}

export async function fetchWeather(lat: number, lon: number): Promise<Weather> {
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}` +
    '&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m'
  const res = await fetch(url)
  if (!res.ok) throw new Error(`weather ${res.status}`)
  const { current } = await res.json()
  return {
    condition: fromCode(current.weather_code),
    cloud: current.cloud_cover / 100,
    temperature: current.temperature_2m,
    wind: current.wind_speed_10m,
  }
}

export const LABEL: Record<Condition, string> = {
  clear: 'Clear',
  cloudy: 'Some cloud',
  overcast: 'Overcast',
  fog: 'Fog',
  rain: 'Rain',
  snow: 'Snow',
  storm: 'Thunderstorm',
}
