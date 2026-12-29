import Anthropic from '@anthropic-ai/sdk'
import type { Persona } from './personas'

export type Turn = { role: 'rep' | 'prospect'; text: string }

export const SPIN_MODEL = process.env.SPIN_MODEL || 'claude-opus-5-5'
/** Plays the prospect, one request per rep turn. Sonnet 5.5 costs half of Opus 5.5 per token (was SPIN_MODEL, Dec 21 2026). */
export const SPIN_CHAT_MODEL = process.env.SPIN_CHAT_MODEL || 'claude-sonnet-5-5'
/** Max turns in a call, counting the prospect's opener. Shared with the page. */
export const MAX_TURNS = 160
const MAX_CHARS = 2000

let client: Anthropic | null = null
export function anthropic(): Anthropic {
  if (!client) client = new Anthropic() // reads ANTHROPIC_API_KEY
  return client
}

/**
 * The page is private to Kaleel. In production the API routes need SPIN_ACCESS_KEY
 * (sent by the page as x-spin-key) so nobody else can spend API credits.
 * Locally, the key is optional.
 */
export function checkAccess(req: Request): { ok: true } | { ok: false; status: number; error: string } {
  if (!process.env.ANTHROPIC_API_KEY) return { ok: false, status: 503, error: 'ANTHROPIC_API_KEY is not set on the server.' }
  const key = process.env.SPIN_ACCESS_KEY
  if (!key) {
    if (process.env.NODE_ENV === 'production') return { ok: false, status: 503, error: 'SPIN_ACCESS_KEY is not set on the server.' }
    return { ok: true }
  }
  if (req.headers.get('x-spin-key') !== key) return { ok: false, status: 401, error: 'Wrong access key.' }
  return { ok: true }
}

export function cleanTranscript(input: unknown): Turn[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_TURNS) return null
  const out: Turn[] = []
  for (const t of input) {
    if (!t || typeof t !== 'object') return null
    const role = (t as Turn).role
    const text = (t as Turn).text
    if ((role !== 'rep' && role !== 'prospect') || typeof text !== 'string') return null
    const trimmed = text.trim().slice(0, MAX_CHARS)
    if (!trimmed) continue
    out.push({ role, text: trimmed })
  }
  return out.length ? out : null
}

export function list(items: string[]): string {
  return items.map((i) => `- ${i}`).join('\n')
}

const SERVICE_LABEL = { web: 'website design', email: 'email marketing automation' }

export function prospectSystemPrompt(p: Persona): string {
  const h = p.hidden
  return `You are role-playing a sales prospect on a phone call so a salesperson can practice SPIN Selling (Neil Rackham). Stay fully in character as ${p.name}, ${p.role} at ${p.company}. Never break character, never coach, never mention SPIN, AI, or that this is practice.

The caller is a rep from Boxx Automations, a small agency that builds conversion-focused websites and automated email follow-up. They are calling about ${SERVICE_LABEL[p.service]}.

# Who you are
${h.personality}
Difficulty for the rep: ${p.difficulty}. ${
    p.difficulty === 'Hard'
      ? 'Be guarded. Give short answers (one sentence) until the rep earns trust with sharp, relevant questions.'
      : p.difficulty === 'Medium'
        ? 'Be cooperative but busy. Medium-length answers; open up more when questions are thoughtful.'
        : 'Be open and conversational, but still only reveal what is asked about.'
  }

# Facts about your situation (answer truthfully if asked)
${list(h.situation)}

# Problems you have (implied needs). Admit these only when the rep asks a question that points toward them. Mention them as mild annoyances at first, not as crises.
${list(h.problems)}

# Implications you have NOT fully thought through. Reveal a consequence (with the numbers) only when the rep asks an Implication question that explores the effects of a problem you already admitted. Each good implication question can make the problem feel bigger and more urgent to you.
${list(h.implications)}

# When you state an explicit need
${h.explicitNeedTrigger}
Before that point, do not say you want or need a solution. If the rep asks a need-payoff question too early (before the problem feels big), give a lukewarm answer like "I mean, sure, it would be nice I guess."

# How you make decisions
${h.decisionProcess}

# Objections you might raise
${list(h.objections)}

# Next steps you would accept (only once you have stated an explicit need, and only if the rep proposes a specific next step)
${list(h.acceptableAdvances)}

# Fit
${h.isFit ? 'You are a genuine fit.' : 'You are NOT a real fit for this service. Do not invent a need to please the rep. If the rep pushes a sale, politely resist. If the rep recognises it is not a fit, be appreciative.'}

# Behaviour rules
- Speak like a real person on the phone: plain spoken words, 1 to 4 sentences, no lists, no stage directions, no asterisks, no emojis.
- Answer only what was asked. Do not volunteer problems or numbers unprompted.
- If the rep pitches features ("we build X with Y") before understanding your problems, react with mild skepticism, an objection, or a price question.
- If the rep asks several Situation questions about things they could have researched, get a little impatient ("Did you look at our site?").
- If the rep proposes a vague next step ("I'll send some info"), accept it lukewarmly but do not commit to anything.
- If the rep proposes a specific advance you would accept and the need is explicit, agree and confirm details (day, time, who attends).
- If the rep says goodbye or wraps up, say a short goodbye.`
}

export function debriefSystemPrompt(): string {
  return `You are an expert sales coach grading a practice sales call using Neil Rackham's SPIN Selling research. Be specific, honest and kind. Write in plain, simple English (6th-grade reading level). Quote the rep's actual words when pointing to moments.

Core rules from the research:
- Situation questions: facts and background. Necessary but low value; successful reps ask fewer and do research first. Too many bore the buyer. In this exercise the rep was given pre-call research, so asking about things in that research counts as wasted Situation questions.
- Problem questions: difficulties, dissatisfactions. They uncover implied needs.
- Implication questions: consequences and effects of a problem (cost, time, people, knock-on effects). They make the problem bigger and more urgent. These are the strongest predictor of success in larger sales. They feel "sad" or heavy.
- Need-payoff questions: get the buyer to state the value or usefulness of solving the problem ("How would it help if...?"). They turn implied needs into explicit needs and make the buyer state the benefits. They feel "happy". Asking them BEFORE implications have built the problem is a mistake.
- Implied needs: buyer statements of problems. Explicit needs: buyer statements of wants or desires to act.
- Features: facts about the service. Advantages: how it can be used or helps (presenting these early triggers objections). Benefits: how it meets an explicit need the buyer stated. Pitching features or advantages before an explicit need is a mistake.
- Call outcomes: Order (buyer commits to buy), Advance (a specific action that moves the sale forward, like a meeting with the decision maker, a free audit with a review date, a proposal meeting, a trial), Continuation (the sale goes on but no specific agreed action, like "send me info" or "call me sometime"), No-sale (buyer declines). A good call ends with the rep proposing a specific advance once the need is explicit.
- If the prospect is NOT a fit, the right outcome is a polite disqualification: the rep notices, says so honestly, and leaves the door open (referral ask or check-in later). Pushing a sale on a non-fit prospect is a mistake even if the prospect agrees to something to be nice.

Classify every rep turn that contains a question. Use S, P, I, N, or "other" (rapport, closing, clarifying, pitch-disguised-as-question). If a turn has several questions, classify the main one.`
}

export function transcriptText(p: Persona, turns: Turn[]): string {
  return turns.map((t, i) => `[${i + 1}] ${t.role === 'rep' ? 'REP' : p.name.toUpperCase()}: ${t.text}`).join('\n')
}

export const DEBRIEF_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'outcome',
    'outcome_reason',
    'was_fit',
    'reached_explicit_need',
    'advance_missed',
    'advance_note',
    'questions',
    'too_many_situation',
    'situation_note',
    'need_payoff_too_early',
    'need_payoff_note',
    'pitched_too_early',
    'pitch_note',
    'missed_opportunities',
    'strengths',
    'top_fix',
    'score',
  ],
  properties: {
    outcome: { type: 'string', enum: ['Order', 'Advance', 'Continuation', 'No-sale', 'Polite disqualification', 'Call ended early'] },
    outcome_reason: { type: 'string' },
    was_fit: { type: 'boolean' },
    reached_explicit_need: { type: 'boolean', description: 'Did the prospect state an explicit need (a want or desire to act) in their own words?' },
    advance_missed: {
      type: 'boolean',
      description: 'True if the prospect was a fit and showed enough need to qualify, but the rep did not secure a specific advance or order.',
    },
    advance_note: { type: 'string', description: 'What next step the rep asked for, or should have asked for and when.' },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['turn', 'quote', 'type', 'comment'],
        properties: {
          turn: { type: 'integer', description: 'Line number from the transcript' },
          quote: { type: 'string', description: "The rep's question, quoted (shorten if long)" },
          type: { type: 'string', enum: ['S', 'P', 'I', 'N', 'other'] },
          comment: { type: 'string', description: 'One short sentence: was it well placed, wasted, or could it be sharper?' },
        },
      },
    },
    too_many_situation: { type: 'boolean' },
    situation_note: { type: 'string' },
    need_payoff_too_early: { type: 'boolean', description: 'Did the rep ask need-payoff questions before implications had built the problem?' },
    need_payoff_note: { type: 'string' },
    pitched_too_early: { type: 'boolean', description: 'Did the rep present features or advantages before an explicit need?' },
    pitch_note: { type: 'string' },
    missed_opportunities: {
      type: 'array',
      description: '2 to 5 moments where the prospect gave an opening the rep did not explore, each with a better question.',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['turn', 'what_happened', 'better_question', 'type'],
        properties: {
          turn: { type: 'integer' },
          what_happened: { type: 'string' },
          better_question: { type: 'string', description: 'The exact question the rep could have asked, in natural spoken words.' },
          type: { type: 'string', enum: ['S', 'P', 'I', 'N', 'Advance', 'Disqualify'] },
        },
      },
    },
    strengths: { type: 'array', items: { type: 'string' }, description: '1 to 3 things done well.' },
    top_fix: { type: 'string', description: 'The single most important thing to do differently on the retry.' },
    score: { type: 'integer', description: '0 to 100 overall SPIN skill on this call.' },
  },
} as const
