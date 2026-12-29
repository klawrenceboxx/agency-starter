'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { startPostHog } from '@/lib/analytics'

// Starts PostHog product analytics once per visit. It stays off until
// NEXT_PUBLIC_BOXX_POSTHOG_KEY is set to the key of Boxx's own PostHog project.
// The old name, NEXT_PUBLIC_POSTHOG_KEY, is ignored on purpose: on Dec 28 2026 it
// held another workspace's key, so visits went to the wrong place. Don't read it again.
// Pageviews and page leaves are captured automatically on every route change.
// It runs alongside GA4 and Microsoft Clarity and doesn't replace either.
const KEY = process.env.NEXT_PUBLIC_BOXX_POSTHOG_KEY
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com'

export default function PostHogInit() {
  const pathname = usePathname() || ''
  // The embedded Sanity Studio is an admin tool, not part of the site.
  const skip = pathname.startsWith('/studio')

  useEffect(() => {
    if (!KEY || skip) return
    startPostHog(KEY, {
      api_host: HOST,
      defaults: '2025-05-24',
      person_profiles: 'identified_only',
    })
  }, [skip])

  return null
}
