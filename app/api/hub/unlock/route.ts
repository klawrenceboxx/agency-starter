import { NextResponse } from 'next/server'
import { HUB_COOKIE, accessKey, hashKey, sameSecret } from '@/lib/hub-access'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const key = accessKey()
  if (!key) return NextResponse.json({ error: 'SPIN_ACCESS_KEY is not set on the server yet.' }, { status: 503 })
  const body = await req.json().catch(() => null)
  const given = typeof body?.key === 'string' ? body.key : ''
  if (!given || !sameSecret(given, key)) return NextResponse.json({ error: 'Wrong key.' }, { status: 401 })
  const res = NextResponse.json({ ok: true })
  res.cookies.set(HUB_COOKIE, hashKey(key), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 180,
  })
  return res
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set(HUB_COOKIE, '', { path: '/', maxAge: 0 })
  return res
}
