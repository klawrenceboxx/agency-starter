'use client'

import { useEffect } from 'react'
import { hasUnsentLeads, retryUnsentLeads } from '@/lib/send-lead'

const EVERY_MS = 30000
const MAX_TRIES = 10 // per page view

// Resends leads that failed earlier: on page load, when the phone gets signal back,
// when the visitor returns to the tab, and every 30 seconds while the page is open.
export default function LeadRetry() {
  useEffect(() => {
    let tries = 0
    function retry() {
      if (tries >= MAX_TRIES || !hasUnsentLeads()) return
      tries++
      retryUnsentLeads()
    }
    function onVisible() {
      if (document.visibilityState === 'visible') retry()
    }
    retry()
    const timer = setInterval(retry, EVERY_MS)
    window.addEventListener('online', retry)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(timer)
      window.removeEventListener('online', retry)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])
  return null
}
