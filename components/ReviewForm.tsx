'use client'

import { useState } from 'react'
import { CONTACT_EMAIL } from '@/lib/site-config'

export default function ReviewForm({ googleReviewUrl }: { googleReviewUrl: string }) {
  const [rating, setRating] = useState(0)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [feedback, setFeedback] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [undelivered, setUndelivered] = useState(false)

  const happy = rating >= 4

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!rating || busy) return
    setBusy(true)
    // Fire and wait: the API route emails the response to Kaleel and says { ok: true } once it's on its way.
    let delivered = false
    try {
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, rating, feedback }),
        signal: AbortSignal.timeout(15000),
      })
      delivered = res.ok && (await res.json())?.ok === true
    } catch {
      /* handled below */
    }
    // They wrote something private and it didn't get through: say so and keep their words, don't send them away.
    if (!delivered && feedback.trim()) {
      setUndelivered(true)
      setBusy(false)
      return
    }
    if (googleReviewUrl) {
      window.location.href = googleReviewUrl
      return
    }
    setDone(true)
    setBusy(false)
  }

  if (undelivered) {
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('My feedback')}&body=${encodeURIComponent(`${feedback}\n\nRating: ${rating} out of 5\n${name}`)}`
    return (
      <div className="review-card" role="alert">
        <h2 className="h3">That didn&rsquo;t reach me.</h2>
        <p>
          Your feedback matters, so please <a href={mailto}>send it by email</a>. Your message is already filled in.
        </p>
        {googleReviewUrl && (
          <p>
            You are always welcome to share your experience publicly too:{' '}
            <a href={googleReviewUrl} target="_blank" rel="noopener noreferrer">leave a Google review</a>.
          </p>
        )}
      </div>
    )
  }

  if (done) {
    return (
      <div className="review-card">
        <h2 className="h3">Thank you.</h2>
        <p>{happy ? 'We appreciate it.' : 'I will read this myself and get back to you soon.'}</p>
        {!happy && googleReviewUrl && (
          <p>
            You are always welcome to share your experience publicly too:{' '}
            <a href={googleReviewUrl} target="_blank" rel="noopener noreferrer">leave a Google review</a>.
          </p>
        )}
      </div>
    )
  }

  return (
    <form className="review-card" onSubmit={onSubmit}>
      <h2 className="h3">How likely are you to refer us?</h2>
      <p>1 means not likely. 5 means definitely.</p>
      <div className="review-scale" role="group" aria-label="Rating from 1 to 5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-pressed={rating === n} onClick={() => setRating(n)}>
            {n}
          </button>
        ))}
      </div>
      {rating > 0 && !happy && (
        <>
          <p>Sorry we missed the mark. Tell me what happened and I will make it right.</p>
          <textarea rows={4} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Your feedback" />
        </>
      )}
      <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" />
      <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" autoComplete="email" />
      <button className="btn btn-primary" type="submit" disabled={!rating || busy}>
        {busy ? 'Sending...' : 'Submit'}
      </button>
    </form>
  )
}
