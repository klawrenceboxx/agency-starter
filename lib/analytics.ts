import posthog from 'posthog-js'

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

// Sends an event to PostHog only, once PostHogInit has started it (no-op otherwise).
// For components that call window.gtag themselves and want PostHog to get the same event.
export function capturePostHog(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return
  try {
    if (posthog.__loaded) posthog.capture(event, params)
  } catch {
    // analytics must never break the page
  }
}
