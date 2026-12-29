import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { getPersona } from '@/lib/spin/personas'
import { MAX_TURNS, SPIN_CHAT_MODEL, anthropic, checkAccess, cleanTranscript, prospectSystemPrompt } from '@/lib/spin/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Plays the prospect: takes the call so far (ending with the rep's line) and returns the prospect's reply.
export async function POST(req: Request) {
  const access = checkAccess(req)
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status })

  const body = await req.json().catch(() => null)
  const persona = getPersona(String(body?.personaId || ''))
  const turns = cleanTranscript(body?.transcript)
  if (!persona || !turns) return NextResponse.json({ error: 'Bad request' }, { status: 400 })
  // The reply adds one more turn, so leave room for it: every call the chat can produce stays gradable.
  if (turns.length >= MAX_TURNS) return NextResponse.json({ error: 'Call limit reached. Hang up to get your feedback.' }, { status: 400 })
  if (turns[turns.length - 1].role !== 'rep') return NextResponse.json({ error: 'Last turn must be yours' }, { status: 400 })

  const messages: Anthropic.Beta.BetaMessageParam[] = [
    { role: 'user', content: '(The phone rings and you pick up.)' },
    ...turns.map((t) => ({ role: t.role === 'rep' ? ('user' as const) : ('assistant' as const), content: t.text })),
  ]

  try {
    const res = await anthropic().beta.messages.create({
      model: SPIN_CHAT_MODEL,
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      system: [{ type: 'text', text: prospectSystemPrompt(persona), cache_control: { type: 'ephemeral' } }],
      messages,
    })
    if (res.stop_reason === 'refusal') return NextResponse.json({ error: 'The prospect could not reply to that. Try rephrasing.' }, { status: 502 })
    const reply = res.content
      .map((b) => (b.type === 'text' ? b.text : ''))
      .join('')
      .replace(/\*[^*]+\*/g, '')
      .trim()
    return NextResponse.json({ reply: reply || '...Sorry, you cut out there. What was that?' })
  } catch (err) {
    console.error('[spin/chat]', err)
    const status = err instanceof Anthropic.APIError && err.status ? err.status : 500
    return NextResponse.json({ error: 'Could not reach the prospect. Try again.' }, { status: status === 429 ? 429 : 502 })
  }
}
