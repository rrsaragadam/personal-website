import { NextResponse } from 'next/server'
import { addLog, readFire, tooSoon } from '@/features/guestbook/storage'
import { LIMITS } from '@/features/guestbook/types'

export const dynamic = 'force-dynamic'

const clean = (s: unknown, max: number) =>
  typeof s === 'string'
    ? s
        .replace(/[\u0000-\u001f\u007f]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, max)
    : ''

// The campfire guestbook: everyone who stops by can add a log to one
// shared fire and, if they like, leave a short note beside it.
export async function GET() {
  return NextResponse.json(await readFire())
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}))
  const note = clean(body.note, LIMITS.note)
  const name = clean(body.name, LIMITS.name) || 'A hiker'
  const place = clean(body.place, 40) || undefined
  const who =
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local'
  if (await tooSoon(who))
    return NextResponse.json(
      { error: 'One log a minute, please. The fire’s doing fine.' },
      { status: 429 }
    )
  await addLog(note ? { name, note, place, at: Date.now() } : null)
  return NextResponse.json(await readFire())
}
