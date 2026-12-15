// Roughly where the visitor is, from their clock's time zone alone: no
// permission prompt, no IP lookup. Close enough to put the sun in the right
// place and ask for the local weather.
export interface Place {
  name: string
  lat: number
  lon: number
}

const ZONES: Record<string, [string, number, number]> = {
  'America/Vancouver': ['Vancouver', 49.28, -123.12],
  'America/Los_Angeles': ['Los Angeles', 34.05, -118.24],
  'America/Edmonton': ['Edmonton', 53.55, -113.49],
  'America/Denver': ['Denver', 39.74, -104.99],
  'America/Phoenix': ['Phoenix', 33.45, -112.07],
  'America/Chicago': ['Chicago', 41.88, -87.63],
  'America/Winnipeg': ['Winnipeg', 49.9, -97.14],
  'America/Mexico_City': ['Mexico City', 19.43, -99.13],
  'America/Toronto': ['Toronto', 43.65, -79.38],
  'America/New_York': ['New York', 40.71, -74.0],
  'America/Halifax': ['Halifax', 44.65, -63.57],
  'America/St_Johns': ["St. John's", 47.56, -52.71],
  'America/Anchorage': ['Anchorage', 61.22, -149.9],
  'Pacific/Honolulu': ['Honolulu', 21.31, -157.86],
  'America/Sao_Paulo': ['São Paulo', -23.55, -46.63],
  'America/Argentina/Buenos_Aires': ['Buenos Aires', -34.6, -58.38],
  'America/Santiago': ['Santiago', -33.45, -70.67],
  'America/Bogota': ['Bogotá', 4.71, -74.07],
  'America/Lima': ['Lima', -12.05, -77.04],
  'Europe/London': ['London', 51.51, -0.13],
  'Europe/Dublin': ['Dublin', 53.35, -6.26],
  'Europe/Lisbon': ['Lisbon', 38.72, -9.14],
  'Europe/Madrid': ['Madrid', 40.42, -3.7],
  'Europe/Paris': ['Paris', 48.86, 2.35],
  'Europe/Amsterdam': ['Amsterdam', 52.37, 4.9],
  'Europe/Berlin': ['Berlin', 52.52, 13.4],
  'Europe/Zurich': ['Zürich', 47.38, 8.54],
  'Europe/Rome': ['Rome', 41.9, 12.5],
  'Europe/Stockholm': ['Stockholm', 59.33, 18.07],
  'Europe/Oslo': ['Oslo', 59.91, 10.75],
  'Europe/Helsinki': ['Helsinki', 60.17, 24.94],
  'Europe/Athens': ['Athens', 37.98, 23.73],
  'Europe/Istanbul': ['Istanbul', 41.01, 28.98],
  'Europe/Moscow': ['Moscow', 55.76, 37.62],
  'Africa/Cairo': ['Cairo', 30.04, 31.24],
  'Africa/Lagos': ['Lagos', 6.52, 3.38],
  'Africa/Nairobi': ['Nairobi', -1.29, 36.82],
  'Africa/Johannesburg': ['Johannesburg', -26.2, 28.05],
  'Asia/Dubai': ['Dubai', 25.2, 55.27],
  'Asia/Karachi': ['Karachi', 24.86, 67.0],
  'Asia/Kolkata': ['India', 20.59, 78.96],
  'Asia/Calcutta': ['India', 20.59, 78.96],
  'Asia/Kathmandu': ['Kathmandu', 27.72, 85.32],
  'Asia/Dhaka': ['Dhaka', 23.81, 90.41],
  'Asia/Bangkok': ['Bangkok', 13.76, 100.5],
  'Asia/Singapore': ['Singapore', 1.35, 103.82],
  'Asia/Jakarta': ['Jakarta', -6.21, 106.85],
  'Asia/Shanghai': ['Shanghai', 31.23, 121.47],
  'Asia/Hong_Kong': ['Hong Kong', 22.32, 114.17],
  'Asia/Taipei': ['Taipei', 25.03, 121.57],
  'Asia/Seoul': ['Seoul', 37.57, 126.98],
  'Asia/Tokyo': ['Tokyo', 35.68, 139.69],
  'Australia/Perth': ['Perth', -31.95, 115.86],
  'Australia/Adelaide': ['Adelaide', -34.93, 138.6],
  'Australia/Brisbane': ['Brisbane', -27.47, 153.03],
  'Australia/Sydney': ['Sydney', -33.87, 151.21],
  'Australia/Melbourne': ['Melbourne', -37.81, 144.96],
  'Pacific/Auckland': ['Auckland', -36.85, 174.76],
}

export function guessPlace(): Place {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const hit = ZONES[zone]
  if (hit) return { name: hit[0], lat: hit[1], lon: hit[2] }
  // Unknown zone: put them on the meridian their clock keeps, at a
  // temperate latitude.
  const lon = (-new Date().getTimezoneOffset() / 60) * 15
  const city = zone?.split('/').pop()?.replace(/_/g, ' ')
  return { name: city || 'your sky', lat: 40, lon }
}
