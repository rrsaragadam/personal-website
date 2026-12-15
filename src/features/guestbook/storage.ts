import 'server-only'
import { Redis } from '@upstash/redis'
import type { Fire, Note } from './types'

// Where the shared fire lives: Upstash Redis, added to the Vercel project
// from its Storage tab (which sets KV_REST_API_* or UPSTASH_REDIS_REST_*).
// Without it, e.g. in local dev, the fire lives in memory.
const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
const token =
  process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN
const redis = url && token ? new Redis({ url, token }) : null

const NOTES = 'guestbook:notes'
const LOGS = 'guestbook:logs'
const KEEP = 500

const memory: Fire = { logs: 0, notes: [] }
const recent = new Map<string, number>()

export async function readFire(limit = 40): Promise<Fire> {
  if (!redis) return { logs: memory.logs, notes: memory.notes.slice(0, limit) }
  const [logs, notes] = await Promise.all([
    redis.get<number>(LOGS),
    redis.lrange<Note>(NOTES, 0, limit - 1),
  ])
  return { logs: logs ?? 0, notes }
}

// One log per visitor per minute keeps the fire honest.
export async function tooSoon(who: string) {
  if (!redis) {
    const last = recent.get(who) ?? 0
    recent.set(who, Date.now())
    return Date.now() - last < 60_000
  }
  const ok = await redis.set(`guestbook:rate:${who}`, 1, { nx: true, ex: 60 })
  return ok === null
}

export async function addLog(note: Note | null) {
  if (!redis) {
    memory.logs++
    if (note) memory.notes.unshift(note)
    memory.notes.length = Math.min(memory.notes.length, KEEP)
    return
  }
  const tx = redis.multi()
  tx.incr(LOGS)
  if (note) {
    tx.lpush(NOTES, note)
    tx.ltrim(NOTES, 0, KEEP - 1)
  }
  await tx.exec()
}
