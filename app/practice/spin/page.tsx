import type { Metadata } from 'next'
import SpinTrainer from '@/components/spin/SpinTrainer'
import { PERSONAS, toPublicPersona } from '@/lib/spin/personas'

// Private practice tool for Kaleel. Unlisted: not in the sitemap or nav, noindex, and the
// API routes need SPIN_ACCESS_KEY in production.
export const metadata: Metadata = {
  title: 'SPIN Call Practice',
  robots: { index: false, follow: false },
}

export default function SpinPracticePage() {
  return <SpinTrainer personas={PERSONAS.map(toPublicPersona)} />
}
