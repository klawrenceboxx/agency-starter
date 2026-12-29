import { createHash, timingSafeEqual } from 'node:crypto'

// The tools hub reuses SPIN_ACCESS_KEY, so Kaleel has one passphrase for all private pages.
export const HUB_COOKIE = 'boxx_hub'

export function accessKey(): string | undefined {
  return process.env.SPIN_ACCESS_KEY || undefined
}

export function hashKey(key: string): string {
  return createHash('sha256').update(`boxx-hub:${key}`).digest('hex')
}

export function sameSecret(a: string, b: string): boolean {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

/** Locally, with no key set, the hub stays open. In production a missing key keeps it locked. */
export function isUnlocked(cookieValue: string | undefined): boolean {
  const key = accessKey()
  if (!key) return process.env.NODE_ENV !== 'production'
  return !!cookieValue && sameSecret(cookieValue, hashKey(key))
}
