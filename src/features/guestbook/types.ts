// A note left by the campfire.
export interface Note {
  name: string
  note: string
  at: number
  place?: string
}

export interface Fire {
  logs: number
  notes: Note[]
}

export const LIMITS = { name: 32, note: 140 }
