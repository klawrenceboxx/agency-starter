import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { getPersona } from '@/lib/spin/personas'
import {
  DEBRIEF_SCHEMA,
  SPIN_MODEL,
  anthropic,
  checkAccess,
  cleanTranscript,
  debriefSystemPrompt,
  list,
  transcriptText,
} from '@/lib/spin/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 120

// Grades a finished call and reveals the prospect's hidden story.
export async function POST(req: Request) {
  const access = checkAccess(req)
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status })

  const body = await req.json().catch(() => null)
  const persona = getPersona(String(body?.personaId || ''))
  const turns = cleanTranscript(body?.transcript)
  if (!persona || !turns) return NextResponse.json({ error: 'Bad request' }, { status: 400 })
  const h = persona.hidden

  const prompt = `# The prospect (hidden from the rep during the call)
${persona.name}, ${persona.role} at ${persona.company}. Difficulty: ${persona.difficulty}.
Genuine fit for Boxx: ${h.isFit ? 'YES' : 'NO'}. ${h.fitNote}

Pre-call research the rep was given (asking about these counts as wasted Situation questions):
${list(persona.research)}

Hidden problems (implied needs):
${list(h.problems)}

Hidden implications:
${list(h.implications)}

Explicit-need trigger: ${h.explicitNeedTrigger}
Decision process: ${h.decisionProcess}
Acceptable advances: ${h.acceptableAdvances.join('; ')}

# Transcript
${transcriptText(persona, turns)}

Grade this call. ${turns.filter((t) => t.role === 'rep').length < 3 ? 'The call was very short; if it ended before any real discovery, use outcome "Call ended early".' : ''}`

  try {
    const res = await anthropic().beta.messages.create({
      model: SPIN_MODEL,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      // effort was 'high' until Dec 21 2026 (cost); medium is the Opus 5.5 default.
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: DEBRIEF_SCHEMA as unknown as Record<string, unknown> } },
      system: debriefSystemPrompt(),
      messages: [{ role: 'user', content: prompt }],
    })
    if (res.stop_reason === 'refusal') return NextResponse.json({ error: 'Could not grade this call.' }, { status: 502 })
    const text = res.content.map((b) => (b.type === 'text' ? b.text : '')).join('')
    const debrief = JSON.parse(text)
    return NextResponse.json({
      debrief,
      reveal: {
        isFit: h.isFit,
        fitNote: h.fitNote,
        problems: h.problems,
        implications: h.implications,
        explicitNeedTrigger: h.explicitNeedTrigger,
        decisionProcess: h.decisionProcess,
        acceptableAdvances: h.acceptableAdvances,
      },
    })
  } catch (err) {
    console.error('[spin/debrief]', err)
    const status = err instanceof Anthropic.APIError && err.status === 429 ? 429 : 502
    return NextResponse.json({ error: 'Could not grade the call. Try again.' }, { status })
  }
}
