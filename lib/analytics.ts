import type { PostHog, PostHogConfig } from 'posthog-js'

// Thin GA4 + PostHog event helper. Safe to call anywhere on the client: does nothing if gtag is blocked or not loaded.
// Never pass personal info (names, emails, phone numbers) as params.

type Params = Record<string, string | number | boolean | undefined>

export function track(event: string, params: Params = {}) {
  if (typeof window === 'undefined') return
  try {
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag
    if (typeof gtag === 'function') gtag('event', event, { page_path: window.location.pathname, ...params })
    capturePostHog(event, params)
  } catch {
    // analytics must never break the page
  }
}

let posthog: PostHog | undefined
// Events fired while PostHog is still downloading. Sent as soon as it's ready.
let waiting: [string, Record<string, unknown>][] | undefined

// PostHog is a big download (116 KB), so it's only fetched when there's a key to use it with.
export async function startPostHog(key: string, config: Partial<PostHogConfig>) {
  if (posthog || waiting) return
  waiting = []
  try {
    const { default: client } = await import('posthog-js')
    client.init(key, config)
    posthog = client
    for (const [event, params] of waiting) client.capture(event, params)
  } catch {
    // analytics must never break the page
  }
  waiting = undefined
}

// Sends an event to PostHog only, once PostHogInit has started it (no-op otherwise).
// For components that call window.gtag themselves and want PostHog to get the same event.
export function capturePostHog(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return
  try {
    if (posthog) posthog.capture(event, params)
    else waiting?.push([event, params])
  } catch {
    // analytics must never break the page
  }
}
