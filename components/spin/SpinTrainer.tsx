'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { PublicPersona } from '@/lib/spin/personas'
import s from './spin.module.css'

type Turn = { role: 'rep' | 'prospect'; text: string }
type QType = 'S' | 'P' | 'I' | 'N' | 'other'
type Debrief = {
  outcome: string
  outcome_reason: string
  was_fit: boolean
  reached_explicit_need: boolean
  advance_missed: boolean
  advance_note: string
  questions: { turn: number; quote: string; type: QType; comment: string }[]
  too_many_situation: boolean
  situation_note: string
  need_payoff_too_early: boolean
  need_payoff_note: string
  pitched_too_early: boolean
  pitch_note: string
  missed_opportunities: { turn: number; what_happened: string; better_question: string; type: string }[]
  strengths: string[]
  top_fix: string
  score: number
}
type Reveal = {
  isFit: boolean
  fitNote: string
  problems: string[]
  implications: string[]
  explicitNeedTrigger: string
  decisionProcess: string
  acceptableAdvances: string[]
}
type Attempt = { personaId: string; at: string; score: number; outcome: string }
type Screen = 'pick' | 'brief' | 'call' | 'grading' | 'debrief'

const KEY_STORE = 'spin-access-key'
const HISTORY_STORE = 'spin-history'
const PREFS_STORE = 'spin-prefs'
/** Must match MAX_TURNS in lib/spin/server.ts. */
const MAX_TURNS = 160

const Q_LABEL: Record<QType, string> = { S: 'Situation', P: 'Problem', I: 'Implication', N: 'Need-payoff', other: 'Other' }

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value))
  } catch {
    /* storage unavailable */
  }
}

// ---- Browser speech (Web Speech API). Types are loose because they are not in lib.dom everywhere.
type Recognition = {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null
  onend: (() => void) | null
  onerror: ((e: { error: string }) => void) | null
  start: () => void
  stop: () => void
}
function getRecognitionCtor(): (new () => Recognition) | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }
  return w.SpeechRecognition || w.webkitSpeechRecognition || null
}
const FEMALE_HINT = /female|samantha|victoria|karen|moira|tessa|zira|jenny|aria|susan|serena|fiona|allison|ava|google uk english female|google us english/i
const MALE_HINT = /male|daniel|alex|fred|david|guy|mark|george|ryan|tom|google uk english male/i
function pickVoice(gender: 'female' | 'male'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en'))
  if (!voices.length) return null
  const hint = gender === 'female' ? FEMALE_HINT : MALE_HINT
  const other = gender === 'female' ? MALE_HINT : FEMALE_HINT
  return (
    voices.find((v) => hint.test(v.name) && !(gender === 'female' && /\bmale\b/i.test(v.name) && !/female/i.test(v.name)) && !(gender === 'male' && /female/i.test(v.name))) ||
    voices.find((v) => !other.test(v.name)) ||
    voices[0]
  )
}

export default function SpinTrainer({ personas }: { personas: PublicPersona[] }) {
  const [screen, setScreen] = useState<Screen>('pick')
  const [persona, setPersona] = useState<PublicPersona | null>(null)
  const [turns, setTurns] = useState<Turn[]>([])
  const [draft, setDraft] = useState('')
  const [waiting, setWaiting] = useState(false)
  const [error, setError] = useState('')
  const [accessKey, setAccessKey] = useState('')
  const [needKey, setNeedKey] = useState(false)
  const [debrief, setDebrief] = useState<Debrief | null>(null)
  const [reveal, setReveal] = useState<Reveal | null>(null)
  const [history, setHistory] = useState<Attempt[]>([])
  const [speakReplies, setSpeakReplies] = useState(true)
  const [autoSend, setAutoSend] = useState(true)
  const [listening, setListening] = useState(false)
  const [micSupported, setMicSupported] = useState(false)
  const [startedAt, setStartedAt] = useState(0)
  const [now, setNow] = useState(0)
  const recRef = useRef<Recognition | null>(null)
  const suppressSendRef = useRef(false)
  const heardRef = useRef('')
  const endRef = useRef<HTMLDivElement | null>(null)
  const turnsRef = useRef<Turn[]>([])
  turnsRef.current = turns

  useEffect(() => {
    try {
      setAccessKey(localStorage.getItem(KEY_STORE) || '')
    } catch {
      /* storage unavailable */
    }
    setHistory(load<Attempt[]>(HISTORY_STORE, []))
    const prefs = load(PREFS_STORE, { speakReplies: true, autoSend: true })
    setSpeakReplies(prefs.speakReplies)
    setAutoSend(prefs.autoSend)
    setMicSupported(!!getRecognitionCtor())
    window.speechSynthesis?.getVoices() // warm up the voice list
  }, [])

  useEffect(() => {
    save(PREFS_STORE, { speakReplies, autoSend })
  }, [speakReplies, autoSend])
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [turns, waiting])
  useEffect(() => {
    if (screen !== 'call') return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [screen])

  const speak = useCallback(
    (text: string) => {
      if (!speakReplies || !persona || typeof window === 'undefined' || !window.speechSynthesis) return
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      const v = pickVoice(persona.voice.gender)
      if (v) u.voice = v
      u.rate = persona.voice.rate
      u.pitch = persona.voice.pitch
      window.speechSynthesis.speak(u)
    },
    [speakReplies, persona],
  )

  function stopAudio() {
    try {
      window.speechSynthesis?.cancel()
    } catch {
      /* ignore */
    }
    // Stopping the mic fires onend; never auto-send a half-spoken line after the call ends.
    suppressSendRef.current = true
    recRef.current?.stop()
  }

  async function api(path: string, payload: unknown) {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-spin-key': accessKey },
      body: JSON.stringify(payload),
    })
    const data = await res.json().catch(() => ({}))
    if (res.status === 401 || (res.status === 503 && String(data.error || '').includes('SPIN_ACCESS_KEY'))) setNeedKey(true)
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
    return data
  }

  function choose(p: PublicPersona) {
    setPersona(p)
    setScreen('brief')
    setError('')
    window.scrollTo({ top: 0 })
  }

  function startCall() {
    if (!persona) return
    const first: Turn = { role: 'prospect', text: persona.opener }
    setTurns([first])
    setDebrief(null)
    setReveal(null)
    setError('')
    setDraft('')
    setStartedAt(Date.now())
    setNow(Date.now())
    setScreen('call')
    speak(persona.opener)
  }

  async function send(textArg?: string) {
    const text = (textArg ?? draft).trim()
    if (!text || waiting || !persona || turnsRef.current.length >= MAX_TURNS - 1) return
    window.speechSynthesis?.cancel()
    const next = [...turnsRef.current, { role: 'rep' as const, text }]
    setTurns(next)
    setDraft('')
    setWaiting(true)
    setError('')
    try {
      const data = await api('/api/spin/chat', { personaId: persona.id, transcript: next })
      setTurns((t) => [...t, { role: 'prospect', text: data.reply }])
      speak(data.reply)
    } catch (e) {
      setError((e as Error).message)
      setTurns((t) => t.slice(0, -1))
      setDraft(text)
    } finally {
      setWaiting(false)
    }
  }

  function toggleMic() {
    if (listening) {
      recRef.current?.stop()
      return
    }
    const Ctor = getRecognitionCtor()
    if (!Ctor) return
    window.speechSynthesis?.cancel()
    const rec = new Ctor()
    rec.lang = 'en-CA'
    rec.interimResults = true
    rec.continuous = true
    heardRef.current = ''
    suppressSendRef.current = false
    const base = draft ? draft.trim() + ' ' : ''
    rec.onresult = (e) => {
      let finalText = ''
      let interim = ''
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) finalText += r[0].transcript
        else interim += r[0].transcript
      }
      heardRef.current = (base + finalText + interim).trim()
      setDraft(heardRef.current)
    }
    rec.onerror = (e) => {
      if (e.error !== 'no-speech' && e.error !== 'aborted') setError(`Mic error: ${e.error}`)
    }
    rec.onend = () => {
      setListening(false)
      recRef.current = null
      if (autoSend && heardRef.current && !suppressSendRef.current) send(heardRef.current)
    }
    recRef.current = rec
    setListening(true)
    rec.start()
  }

  async function endCall() {
    if (!persona) return
    stopAudio()
    if (turns.filter((t) => t.role === 'rep').length === 0) {
      setScreen('brief')
      return
    }
    setScreen('grading')
    setError('')
    try {
      const data = await api('/api/spin/debrief', { personaId: persona.id, transcript: turns })
      setDebrief(data.debrief)
      setReveal(data.reveal)
      const attempt: Attempt = { personaId: persona.id, at: new Date().toISOString(), score: data.debrief.score, outcome: data.debrief.outcome }
      const h = [attempt, ...history].slice(0, 200)
      setHistory(h)
      save(HISTORY_STORE, h)
      setScreen('debrief')
      window.scrollTo({ top: 0 })
    } catch (e) {
      setError((e as Error).message)
      setScreen('call')
    }
  }

  function retry() {
    setScreen('brief')
    window.scrollTo({ top: 0 })
  }

  function backToList() {
    stopAudio()
    setScreen('pick')
    setPersona(null)
    window.scrollTo({ top: 0 })
  }

  const attemptsFor = (id: string) => history.filter((a) => a.personaId === id)
  const elapsed = Math.max(0, Math.floor((now - startedAt) / 1000))

  return (
    <div className={s.page}>
      <header className={s.top}>
        <button className={s.brand} onClick={backToList} type="button">
          <span className={s.dot} /> SPIN Call Practice
        </button>
        <div className={s.toggles}>
          <a href="/hub" className={s.toggle}>
            ← All tools
          </a>
          <label className={s.toggle}>
            <input type="checkbox" checked={speakReplies} onChange={(e) => setSpeakReplies(e.target.checked)} /> Prospect talks out loud
          </label>
          {micSupported && (
            <label className={s.toggle}>
              <input type="checkbox" checked={autoSend} onChange={(e) => setAutoSend(e.target.checked)} /> Send when I stop talking
            </label>
          )}
        </div>
      </header>

      {needKey && (
        <div className={s.keyBar}>
          <span>Enter your practice access key</span>
          <input
            type="password"
            value={accessKey}
            onChange={(e) => setAccessKey(e.target.value)}
            placeholder="SPIN_ACCESS_KEY"
            aria-label="Access key"
          />
          <button
            type="button"
            onClick={() => {
              save(KEY_STORE, accessKey)
              setNeedKey(false)
              setError('')
            }}
          >
            Save
          </button>
        </div>
      )}

      {screen === 'pick' && (
        <main className={s.wrap}>
          <h1 className={s.h1}>Pick a prospect</h1>
          <p className={s.lead}>
            You have done your research. Now run the call. No hints during the call. You get a full SPIN debrief when you hang up, then
            retry.
          </p>
          <button type="button" className={s.random} onClick={() => choose(personas[Math.floor(Math.random() * personas.length)])}>
            Surprise me
          </button>
          {(['web', 'email'] as const).map((svc) => (
            <div key={svc} className={s.group}>
              <h2 className={s.h2}>{svc === 'web' ? 'Website prospects' : 'Email marketing prospects'}</h2>
              <div className={s.grid}>
                {personas
                  .filter((p) => p.service === svc)
                  .map((p) => {
                    const a = attemptsFor(p.id)
                    const best = a.length ? Math.max(...a.map((x) => x.score)) : null
                    return (
                      <button key={p.id} type="button" className={s.card} onClick={() => choose(p)}>
                        <span className={`${s.diff} ${s['d' + p.difficulty]}`}>{p.difficulty}</span>
                        <strong>{p.name}</strong>
                        <span className={s.muted}>
                          {p.role}, {p.company}
                        </span>
                        <span className={s.meta}>
                          {a.length ? `${a.length} attempt${a.length > 1 ? 's' : ''} · best ${best} · last: ${a[0].outcome}` : 'Not tried yet'}
                        </span>
                      </button>
                    )
                  })}
              </div>
            </div>
          ))}
          <SpinRefresher />
        </main>
      )}

      {screen === 'brief' && persona && (
        <main className={s.wrap}>
          <button type="button" className={s.back} onClick={backToList}>
            ← All prospects
          </button>
          <p className={s.kicker}>
            Pre-call brief · {persona.service === 'web' ? 'Website' : 'Email marketing'} · <span className={s['t' + persona.difficulty]}>{persona.difficulty}</span>
          </p>
          <h1 className={s.h1}>{persona.name}</h1>
          <p className={s.lead}>
            {persona.role}, {persona.company}
          </p>
          <div className={s.panel}>
            <h3>What your research found</h3>
            <ul>
              {persona.research.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div className={s.panel}>
            <h3>This call</h3>
            <p>{persona.callContext}</p>
          </div>
          {attemptsFor(persona.id).length > 0 && (
            <p className={s.muted}>
              Past attempts:{' '}
              {attemptsFor(persona.id)
                .slice(0, 5)
                .map((a) => `${a.score} (${a.outcome})`)
                .join(' · ')}
            </p>
          )}
          {debrief && (
            <div className={`${s.panel} ${s.fixPanel}`}>
              <h3>Your focus for this retry</h3>
              <p>{debrief.top_fix}</p>
            </div>
          )}
          <button type="button" className={s.primary} onClick={startCall}>
            Start the call
          </button>
          <p className={s.small}>
            {micSupported
              ? 'Tip: tap the mic and speak your questions out loud. It is closer to a real call.'
              : 'Your browser does not support speech-to-text, so type your side. Chrome or Edge support the mic.'}
          </p>
        </main>
      )}

      {(screen === 'call' || screen === 'grading') && persona && (
        <main className={`${s.wrap} ${s.callWrap}`}>
          <div className={s.callHead}>
            <div>
              <strong>{persona.name}</strong>
              <span className={s.muted}> · {persona.company}</span>
            </div>
            <span className={s.timer}>
              {String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}
            </span>
          </div>
          <div className={s.transcript}>
            {turns.map((t, i) => (
              <div key={i} className={t.role === 'rep' ? s.rep : s.prospect}>
                <span className={s.who}>{t.role === 'rep' ? 'You' : persona.name.split(' ')[0]}</span>
                <p>{t.text}</p>
              </div>
            ))}
            {waiting && (
              <div className={s.prospect}>
                <span className={s.who}>{persona.name.split(' ')[0]}</span>
                <p className={s.typing}>…</p>
              </div>
            )}
            <div ref={endRef} />
          </div>
          {error && <p className={s.error}>{error}</p>}
          {screen === 'call' && turns.length >= MAX_TURNS - 1 && <p className={s.error}>Call limit reached. Hang up to get your feedback.</p>}
          {screen === 'grading' ? (
            <p className={s.grading}>Grading your call… this takes about 20 to 40 seconds.</p>
          ) : (
            <div className={s.composer}>
              {micSupported && (
                <button
                  type="button"
                  className={`${s.mic} ${listening ? s.micOn : ''}`}
                  onClick={toggleMic}
                  disabled={waiting}
                  aria-label={listening ? 'Stop listening' : 'Speak'}
                >
                  {listening ? '■' : '🎙'}
                </button>
              )}
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    send()
                  }
                }}
                placeholder={listening ? 'Listening…' : 'Say or type your next line'}
                rows={2}
                disabled={waiting}
              />
              <button type="button" className={s.send} onClick={() => send()} disabled={waiting || !draft.trim() || turns.length >= MAX_TURNS - 1}>
                Send
              </button>
            </div>
          )}
          {screen === 'call' && (
            <button type="button" className={s.hangup} onClick={endCall} disabled={waiting}>
              Hang up and get feedback
            </button>
          )}
        </main>
      )}

      {screen === 'debrief' && persona && debrief && reveal && (
        <DebriefView persona={persona} debrief={debrief} reveal={reveal} turns={turns} onRetry={retry} onPick={backToList} />
      )}
    </div>
  )
}

function DebriefView({
  persona,
  debrief,
  reveal,
  turns,
  onRetry,
  onPick,
}: {
  persona: PublicPersona
  debrief: Debrief
  reveal: Reveal
  turns: Turn[]
  onRetry: () => void
  onPick: () => void
}) {
  const counts: Record<QType, number> = { S: 0, P: 0, I: 0, N: 0, other: 0 }
  debrief.questions.forEach((q) => (counts[q.type] = (counts[q.type] || 0) + 1))
  const total = debrief.questions.length || 1
  const good = (o: string) => o === 'Order' || o === 'Advance' || (o === 'Polite disqualification' && !reveal.isFit)

  const flags: { on: boolean; title: string; okTitle: string; note: string }[] = [
    { on: debrief.advance_missed, title: 'Qualified, but no advance', okTitle: 'Next step', note: debrief.advance_note },
    { on: debrief.too_many_situation, title: 'Too many Situation questions', okTitle: 'Situation questions OK', note: debrief.situation_note },
    { on: debrief.need_payoff_too_early, title: 'Need-payoff before the need was built', okTitle: 'Need-payoff timing OK', note: debrief.need_payoff_note },
    { on: debrief.pitched_too_early, title: 'Pitched features too early', okTitle: 'No early pitching', note: debrief.pitch_note },
  ]

  return (
    <main className={s.wrap}>
      <p className={s.kicker}>Debrief · {persona.name}</p>
      <div className={s.scoreRow}>
        <div className={s.score}>
          <span>{debrief.score}</span>
          <small>/100</small>
        </div>
        <div>
          <span className={`${s.outcome} ${good(debrief.outcome) ? s.ok : s.bad}`}>{debrief.outcome}</span>
          <p>{debrief.outcome_reason}</p>
          <p className={s.muted}>
            {reveal.isFit ? 'Real fit.' : 'Not a real fit.'} Explicit need reached: {debrief.reached_explicit_need ? 'yes' : 'no'}.
          </p>
        </div>
      </div>

      <div className={`${s.panel} ${s.fixPanel}`}>
        <h3>Fix this first on your retry</h3>
        <p>{debrief.top_fix}</p>
      </div>

      <div className={s.flags}>
        {flags.map((f) => (
          <div key={f.title} className={`${s.flag} ${f.on ? s.flagOn : s.flagOff}`}>
            <strong>
              {f.on ? '⚠ ' : '✓ '}
              {f.on ? f.title : f.okTitle}
            </strong>
            <p>{f.note}</p>
          </div>
        ))}
      </div>

      <div className={s.panel}>
        <h3>Your questions by type</h3>
        <div className={s.bar}>
          {(['S', 'P', 'I', 'N', 'other'] as QType[]).map((k) =>
            counts[k] ? (
              <span key={k} className={s['q' + k]} style={{ width: `${(counts[k] / total) * 100}%` }} title={`${Q_LABEL[k]}: ${counts[k]}`}>
                {k === 'other' ? '·' : k} {counts[k]}
              </span>
            ) : null,
          )}
        </div>
        <p className={s.small}>
          Situation {counts.S} · Problem {counts.P} · Implication {counts.I} · Need-payoff {counts.N} · Other {counts.other}
        </p>
        <ol className={s.qlist}>
          {debrief.questions.map((q, i) => (
            <li key={i}>
              <span className={`${s.qtag} ${s['q' + q.type]}`}>{q.type === 'other' ? '·' : q.type}</span>
              <div>
                <p>“{q.quote}”</p>
                <p className={s.muted}>{q.comment}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.panel}>
        <h3>What you could have asked</h3>
        {debrief.missed_opportunities.map((m, i) => (
          <div key={i} className={s.missed}>
            <p className={s.muted}>
              Line {m.turn}: {m.what_happened}
            </p>
            <p>
              <span className={`${s.qtag} ${s['q' + m.type] || s.qother}`}>{m.type}</span> “{m.better_question}”
            </p>
          </div>
        ))}
      </div>

      {debrief.strengths.length > 0 && (
        <div className={s.panel}>
          <h3>What you did well</h3>
          <ul>
            {debrief.strengths.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      )}

      <details className={s.panel}>
        <summary>
          <strong>Reveal {persona.name.split(' ')[0]}&apos;s hidden story</strong>
        </summary>
        <p>
          <strong>{reveal.isFit ? 'Fit: ' : 'Not a fit: '}</strong>
          {reveal.fitNote}
        </p>
        <h4>Problems (implied needs)</h4>
        <ul>
          {reveal.problems.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <h4>Implications you could have uncovered</h4>
        <ul>
          {reveal.implications.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <h4>What would have made them state an explicit need</h4>
        <p>{reveal.explicitNeedTrigger}</p>
        <h4>How they decide</h4>
        <p>{reveal.decisionProcess}</p>
        <h4>Advances they would have accepted</h4>
        <ul>
          {reveal.acceptableAdvances.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </details>

      <details className={s.panel}>
        <summary>
          <strong>Full transcript</strong>
        </summary>
        <ol className={s.lines}>
          {turns.map((t, i) => (
            <li key={i}>
              <strong>{t.role === 'rep' ? 'You' : persona.name.split(' ')[0]}:</strong> {t.text}
            </li>
          ))}
        </ol>
      </details>

      <div className={s.actions}>
        <button type="button" className={s.primary} onClick={onRetry}>
          Retry {persona.name.split(' ')[0]}
        </button>
        <button type="button" className={s.secondary} onClick={onPick}>
          Pick another prospect
        </button>
      </div>
    </main>
  )
}

function SpinRefresher() {
  return (
    <details className={s.panel}>
      <summary>
        <strong>SPIN refresher</strong>
      </summary>
      <ul>
        <li>
          <b>Situation:</b> facts and background. Ask few; your research covers most of them.
        </li>
        <li>
          <b>Problem:</b> difficulties and dissatisfaction. These uncover implied needs.
        </li>
        <li>
          <b>Implication:</b> the effects of a problem (cost, time, people). Make the problem bigger and more urgent. The “sad” questions.
        </li>
        <li>
          <b>Need-payoff:</b> get them to say the value of solving it. The “happy” questions. Only after implications have built the need.
        </li>
        <li>
          Talk about features only after they state an explicit need, and link them to that need (benefits).
        </li>
        <li>
          End by asking for an <b>advance</b>: a specific next step (free audit with a review date, meeting with the decision maker, proposal
          call). “Send me some info” is only a continuation.
        </li>
        <li>Not a fit? Say so kindly, ask for a referral or a check-in later.</li>
      </ul>
    </details>
  )
}
