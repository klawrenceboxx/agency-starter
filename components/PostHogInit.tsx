'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import posthog from 'posthog-js'

// Starts PostHog product analytics once per visit. It stays off until
// NEXT_PUBLIC_POSTHOG_KEY is set, so merging this changes nothing on its own.
// Pageviews and page leaves are captured automatically on every route change.
// It runs alongside GA4 and Microsoft Clarity and doesn't replace either.
const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com'

export default function PostHogInit() {
  const pathname = usePathname() || ''
  // The embedded Sanity Studio is an admin tool, not part of the site.
  const skip = pathname.startsWith('/studio')

  useEffect(() => {
    if (!KEY || skip || posthog.__loaded) return
    posthog.init(KEY, {
      api_host: HOST,
      defaults: '2025-05-24',
      person_profiles: 'identified_only',
    })
  }, [skip])

  return null
}
