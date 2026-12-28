import { track } from './analytics'

// Sends a lead to n8n. Forms use this instead of calling fetch themselves, so no lead is lost quietly:
//  - it gives up after a time limit, so a stuck server never traps the visitor
//  - it keeps a copy in the visitor's own browser until n8n confirms with { ok: true },
//    and <LeadRetry /> sends that copy again later (see components/LeadRetry.tsx)
//  - it tells the form why it failed: n8n refused the details, or never got them

const KEY = 'boxx_unsent_leads'
/** Fires on window after each retry, so a page can update what it told the visitor. */
export const RETRIED_EVENT = 'boxx-leads-retried'
const KEEP_MS = 7 * 24 * 60 * 60 * 1000

type LeadEvent = { name: string; params: Record<string, string | number | boolean | undefined> }
type Unsent = { url: string; payload: Record<string, unknown>; event?: LeadEvent; savedAt: number }
type Outbox = Record<string, Unsent>

export type SendResult =
  | { ok: true }
  // refused: n8n read it and said no (its Error Log tab has the details). Trying again can't help.
  // unreachable: offline, timed out, or n8n broke. Worth trying again.
  | { ok: false; reason: 'refused' | 'unreachable'; errors: string[] }

// Holds the outbox when the browser won't save it (storage blocked or full). It lasts as long as the page is open.
let memory: Outbox | null = null
const inFlight = new Set<string>()
const id = (lead: Unsent) => JSON.stringify(lead)

function readOutbox(): Outbox {
  if (memory) return memory
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}') || {}
  } catch {
    return {}
  }
}

function writeOutbox(outbox: Outbox) {
  try {
    if (Object.keys(outbox).length) localStorage.setItem(KEY, JSON.stringify(outbox))
    else localStorage.removeItem(KEY)
    memory = null
  } catch {
    memory = outbox
  }
}

function keep(form: string, lead: Unsent) {
  writeOutbox({ ...readOutbox(), [form]: lead })
}

/** Drops this exact lead. If the visitor has sent a newer one from the same form since, that one stays. */
function forget(form: string, lead: Unsent) {
  const outbox = { ...readOutbox() }
  if (!outbox[form] || id(outbox[form]) !== id(lead)) return
  delete outbox[form]
  writeOutbox(outbox)
}

async function post(url: string, payload: unknown, timeoutMs: number): Promise<SendResult> {
  const ctrl = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      ctrl.abort()
      reject(new Error('timeout'))
    }, timeoutMs)
  })
  try {
    const request = (async (): Promise<SendResult> => {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      })
      const json = await res.json().catch(() => null)
      if (res.ok && json?.ok === true) return { ok: true }
      const errors = Array.isArray(json?.errors) ? json.errors.map(String) : []
      return { ok: false, reason: res.status === 400 && json?.ok === false ? 'refused' : 'unreachable', errors }
    })()
    request.catch(() => {}) // if the timer wins, a late failure here is not an unhandled error
    return await Promise.race([request, timeout])
  } catch {
    return { ok: false, reason: 'unreachable', errors: [] }
  } finally {
    clearTimeout(timer)
  }
}

/**
 * @param form  Name of the form. One unsent lead is kept per form, so a corrected resend replaces the old one.
 * @param event Analytics event to fire if a later retry delivers the lead. The form fires its own when a send works first time.
 */
export async function sendLead(
  form: string,
  url: string,
  payload: Record<string, unknown>,
  { timeoutMs = 20000, event }: { timeoutMs?: number; event?: LeadEvent } = {},
): Promise<SendResult> {
  const lead: Unsent = { url, payload, event, savedAt: Date.now() }
  inFlight.add(id(lead))
  // Bots fill the hidden "company" field. n8n refuses those, so don't keep them.
  // Saved before sending, so a closed tab halfway through doesn't lose the lead either.
  if (!payload.company) keep(form, lead)
  const result = await post(url, payload, timeoutMs)
  inFlight.delete(id(lead))
  if (result.ok || result.reason === 'refused') forget(form, lead)
  if (!result.ok) track('lead_send_failed', { form, reason: result.reason, errors: result.errors.join(',') })
  return result
}

export function hasUnsentLeads(form?: string) {
  const outbox = readOutbox()
  return form ? form in outbox : Object.keys(outbox).length > 0
}

/** Tries every kept lead once. Leads older than 7 days are dropped. */
export async function retryUnsentLeads() {
  for (const form of Object.keys(readOutbox())) {
    const lead = readOutbox()[form] // read again: it may have changed while the one before was sending
    if (!lead || inFlight.has(id(lead))) continue
    if (Date.now() - lead.savedAt > KEEP_MS) {
      forget(form, lead)
      continue
    }
    inFlight.add(id(lead))
    const result = await post(lead.url, lead.payload, 20000)
    inFlight.delete(id(lead))
    if (result.ok || result.reason === 'refused') forget(form, lead)
    if (result.ok && lead.event) track(lead.event.name, { ...lead.event.params, retried: true })
  }
  window.dispatchEvent(new Event(RETRIED_EVENT))
}
