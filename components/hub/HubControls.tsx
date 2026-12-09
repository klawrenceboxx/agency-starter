'use client'

import { useState } from 'react'
import s from './hub.module.css'

export function HubUnlock() {
  const [key, setKey] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!key || busy) return
    setBusy(true)
    setError('')
    const res = await fetch('/api/hub/unlock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key }),
    }).catch(() => null)
    setBusy(false)
    if (!res?.ok) {
      const data = await res?.json().catch(() => ({}))
      setError(data?.error || 'Could not unlock. Try again.')
      return
    }
    try {
      localStorage.setItem('spin-access-key', key) // the SPIN page uses the same key
    } catch {
      /* storage unavailable */
    }
    window.location.reload()
  }

  return (
    <form className={s.form} onSubmit={submit}>
      <label htmlFor="hub-key">Access key</label>
      <div className={s.row}>
        <input id="hub-key" type="password" autoComplete="current-password" value={key} onChange={(e) => setKey(e.target.value)} />
        <button type="submit" disabled={busy || !key}>
          {busy ? 'Checking…' : 'Unlock'}
        </button>
      </div>
      {error && <p className={s.error}>{error}</p>}
    </form>
  )
}

export function HubLock() {
  return (
    <button
      type="button"
      className={s.lock}
      onClick={async () => {
        await fetch('/api/hub/unlock', { method: 'DELETE' }).catch(() => null)
        try {
          localStorage.removeItem('spin-access-key') // locking signs out of SPIN practice too
        } catch {
          /* storage unavailable */
        }
        window.location.reload()
      }}
    >
      Lock
    </button>
  )
}
