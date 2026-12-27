'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './card.module.css'
import { CARD, CARD_GATE, CARD_OPTIN_TEXT, CARD_PURPOSE_TEXT, CARD_WEBHOOK_URL } from '@/lib/card'
import { attributionPayload } from '@/lib/attribution'
import { capturePostHog } from '@/lib/analytics'
import { hasUnsentLeads, RETRIED_EVENT, sendLead } from '@/lib/send-lead'

const UNLOCK_KEY = 'boxx_card_unlocked'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Runs before the first paint: someone who already gave their email must not see the form flash up.
const HIDE_FORM_IF_UNLOCKED = `try{if(localStorage.getItem('${UNLOCK_KEY}'))document.currentScript.parentNode.setAttribute('data-unlocked','')}catch(e){}`

type Stage = 'gate' | 'sending' | 'card'

function track(event: string, params: Record<string, unknown> = {}) {
  window.gtag?.('event', event, params)
  capturePostHog(event, params)
}

export default function CardGate() {
  const [stage, setStage] = useState<Stage>('gate')
  const [ready, setReady] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [optIn, setOptIn] = useState(false)
  const [error, setError] = useState('')
  const [fails, setFails] = useState(0)
  const [via, setVia] = useState('link')
  // Their email hasn't reached me yet. LeadRetry keeps trying; until it works, the card says so.
  const [undelivered, setUndelivered] = useState(false)
  const skipped = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('via') || 'link'
    setVia(v.replace(/[^a-z0-9-]/gi, '').slice(0, 20) || 'link')
    // Someone who already gave their email (same phone) goes straight to the card.
    try {
      if (localStorage.getItem(UNLOCK_KEY)) setStage('card')
    } catch {}
    setUndelivered(hasUnsentLeads('card'))
    // The form shows before this code has loaded, so keep anything they already typed.
    const form = formRef.current
    if (form) {
      setName(form.querySelector<HTMLInputElement>('#card-name')?.value || '')
      setEmail(form.querySelector<HTMLInputElement>('#card-email')?.value || '')
      setOptIn(!!form.querySelector<HTMLInputElement>('input[type="checkbox"]')?.checked)
    }
    setReady(true)
    track('card_view', { via: v })

    const update = () => setUndelivered(hasUnsentLeads('card'))
    window.addEventListener(RETRIED_EVENT, update)
    return () => window.removeEventListener(RETRIED_EVENT, update)
  }, [])

  function unlock(how: 'email' | 'skip' | 'fallback') {
    if (how === 'skip') skipped.current = true
    try {
      if (how !== 'skip') localStorage.setItem(UNLOCK_KEY, new Date().toISOString())
    } catch {}
    setStage('card')
    track('card_unlock', { method: how, via })
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (stage === 'sending') return
    const value = email.trim()
    if (!EMAIL_RE.test(value)) {
      setError('Enter an email like you@business.com.')
      return
    }
    const hp = (e.currentTarget.elements.namedItem('company') as HTMLInputElement | null)?.value || ''
    setError('')
    setStage('sending')
    const payload = {
      ...attributionPayload(),
      email: value,
      first_name: name.trim().slice(0, 60),
      email_marketing_consent: optIn,
      consent_text: optIn ? CARD_OPTIN_TEXT : '',
      purpose_text: CARD_PURPOSE_TEXT,
      source: 'nfc-card',
      via,
      gate: CARD_GATE,
      page: window.location.href,
      company: hp,
      submittedAt: new Date().toISOString(),
    }
    // Weak signal at an event: give up after 8s so the retry and fallback can run.
    const result = await sendLead('card', CARD_WEBHOOK_URL, payload, {
      timeoutMs: 8000,
      event: { name: 'card_lead_sent_later', params: { via } },
    })
    if (result.ok) {
      setUndelivered(false)
      unlock('email')
      return
    }
    // They tapped Skip while it was sending: leave them on the card.
    if (skipped.current) {
      setUndelivered(true)
      return
    }
    const n = fails + 1
    setFails(n)
    // Bad signal at an event shouldn't leave them with nothing. Second failure: show the card anyway.
    if (n >= 2) {
      track('card_submit_failed', { via })
      setUndelivered(true)
      unlock('fallback')
      return
    }
    setError('That didn’t send. Check your signal and tap the button again.')
    setStage('gate')
  }

  const first = name.trim().split(/\s+/)[0]

  return (
    <div className={styles.page} suppressHydrationWarning>
      {/* Paint the whole viewport, so iOS overscroll never shows the site's white body. */}
      <style>{'html,body{background:#16091f}[data-unlocked] #card-form{display:none}'}</style>
      <script dangerouslySetInnerHTML={{ __html: HIDE_FORM_IF_UNLOCKED }} />
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.wrap}>
        <header className={styles.head}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={CARD.photo} alt={CARD.fullName} width={96} height={96} className={styles.photo} />
          <p className={styles.kicker}>BOXX AUTOMATIONS</p>
          <h1 className={styles.name}>
            {CARD.fullName}
            <span className={styles.dot}>.</span>
          </h1>
          <p className={styles.role}>
            {CARD.title}, {CARD.company} · {CARD.city}, {CARD.region}
          </p>
        </header>

        {stage !== 'card' ? (
          <form id="card-form" ref={formRef} className={styles.panel} onSubmit={submit} noValidate>
            <h2 className={styles.panelTitle}>Good meeting you.</h2>
            <p className={styles.panelText}>Drop your email and my contact card is yours. One tap and I&rsquo;m saved in your phone.</p>

            <label className={styles.label} htmlFor="card-name">
              First name <span className={styles.optional}>(optional)</span>
            </label>
            <input
              id="card-name"
              className={styles.input}
              type="text"
              autoComplete="given-name"
              placeholder="Alex"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
            />

            <label className={styles.label} htmlFor="card-email">
              Email
            </label>
            <input
              id="card-email"
              className={styles.input}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@business.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? 'card-error' : 'card-purpose'}
              required
            />

            {/* Honeypot: real people never see or fill this. */}
            <input className={styles.hp} type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />

            <label className={styles.check}>
              <input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} />
              <span>{CARD_OPTIN_TEXT}</span>
            </label>

            {error && (
              <p id="card-error" className={styles.error} role="alert">
                {error}
              </p>
            )}

            {/* Not a submit button until this code has loaded, or the browser would send the form itself and lose the email. */}
            <button type={ready ? 'submit' : 'button'} className={styles.btn} disabled={stage === 'sending'}>
              {stage === 'sending' ? 'Unlocking…' : 'Get my card'}
            </button>
            <p id="card-purpose" className={styles.fine}>
              {CARD_PURPOSE_TEXT}
            </p>
            {CARD_GATE === 'soft' && (
              <button type="button" className={styles.skip} onClick={() => unlock('skip')}>
                Skip for now
              </button>
            )}
          </form>
        ) : (
          <section className={styles.panel} aria-live="polite">
            <h2 className={styles.panelTitle}>{first ? `You're in, ${first}.` : "You're in."}</h2>
            <p className={styles.panelText}>{CARD.pitch}</p>
            {undelivered && (
              <p className={styles.error} role="status">
                Your email hasn&rsquo;t reached me yet. I&rsquo;ll keep trying from this page. To be sure, tap Text and say hi.
              </p>
            )}

            <a
              className={styles.btn}
              href="/card/vcard"
              onClick={() => track('card_save_contact', { via })}
            >
              Save contact
            </a>

            <div className={styles.grid}>
              <a className={styles.tile} href={`tel:${CARD.phoneE164}`} onClick={() => track('card_click', { target: 'call' })}>
                <span className={styles.tileLabel}>Call</span>
                <span className={styles.tileValue}>{CARD.phoneDisplay}</span>
              </a>
              <a className={styles.tile} href={`sms:${CARD.phoneE164}`} onClick={() => track('card_click', { target: 'text' })}>
                <span className={styles.tileLabel}>Text</span>
                <span className={styles.tileValue}>{CARD.phoneDisplay}</span>
              </a>
              <a className={`${styles.tile} ${styles.wide}`} href={`mailto:${CARD.email}`} onClick={() => track('card_click', { target: 'email' })}>
                <span className={styles.tileLabel}>Email</span>
                <span className={styles.tileValue}>{CARD.email}</span>
              </a>
              <a className={styles.tile} href={CARD.linkedin} target="_blank" rel="noopener noreferrer" onClick={() => track('card_click', { target: 'linkedin' })}>
                <span className={styles.tileLabel}>LinkedIn</span>
                <span className={styles.tileValue}>klawrenceboxx</span>
              </a>
              <a className={styles.tile} href={CARD.instagram} target="_blank" rel="noopener noreferrer" onClick={() => track('card_click', { target: 'instagram' })}>
                <span className={styles.tileLabel}>Instagram</span>
                <span className={styles.tileValue}>@kaleel.lawrence</span>
              </a>
              <a className={`${styles.tile} ${styles.wide}`} href="/?utm_source=card&utm_medium=nfc" onClick={() => track('card_click', { target: 'website' })}>
                <span className={styles.tileLabel}>Website</span>
                <span className={styles.tileValue}>boxxautomations.space</span>
              </a>
            </div>

            <div className={styles.cta}>
              <p className={styles.ctaTitle}>Want to know where your site is losing leads?</p>
              <p className={styles.ctaText}>I&rsquo;ll look at your website and tell you what I&rsquo;d fix first. Free.</p>
              <a className={styles.btnLight} href={`/audit?utm_source=card&utm_medium=${via}`} onClick={() => track('card_click', { target: 'audit' })}>
                Get Your Free Audit
              </a>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
