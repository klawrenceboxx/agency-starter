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

let memory: Outbox = {} // stands in when the browser blocks storage
const sending = new Set<string>()

function readOutbox(): Outbox {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}') || {}
  } catch {
    return memory
  }
}

function writeOutbox(outbox: Outbox) {
  memory = outbox
  try {
    if (Object.keys(outbox).length) localStorage.setItem(KEY, JSON.stringify(outbox))
    else localStorage.removeItem(KEY)
  } catch {
    // Storage blocked: the copy lasts as long as the page is open.
  }
}

function keep(form: string, lead: Unsent) {
  writeOutbox({ ...readOutbox(), [form]: lead })
}

function forget(form: string) {
  const outbox = { ...readOutbox() }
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
  sending.add(form)
  // Bots fill the hidden "company" field. n8n refuses those, so don't keep them.
  // Saved before sending, so a closed tab halfway through doesn't lose the lead either.
  if (!payload.company) keep(form, { url, payload, event, savedAt: Date.now() })
  const result = await post(url, payload, timeoutMs)
  sending.delete(form)
  if (result.ok || result.reason === 'refused') forget(form)
  if (!result.ok) track('lead_send_failed', { form, reason: result.reason, errors: result.errors.join(',') })
  return result
}

export function hasUnsentLeads(form?: string) {
  const outbox = readOutbox()
  return form ? form in outbox : Object.keys(outbox).length > 0
}

/** Tries every kept lead once. Leads older than 7 days are dropped. */
export async function retryUnsentLeads() {
  for (const [form, lead] of Object.entries(readOutbox())) {
    if (sending.has(form)) continue
    if (Date.now() - lead.savedAt > KEEP_MS) {
      forget(form)
      continue
    }
    sending.add(form)
    const result = await post(lead.url, lead.payload, 20000)
    sending.delete(form)
    if (result.ok || result.reason === 'refused') forget(form)
    if (result.ok && lead.event) track(lead.event.name, { ...lead.event.params, retried: true })
  }
  window.dispatchEvent(new Event(RETRIED_EVENT))
}
