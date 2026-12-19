import type { Metadata } from 'next'
import CardGate from '@/components/card/CardGate'
import { CARD } from '@/lib/card'

export const metadata: Metadata = {
  title: `${CARD.fullName} · ${CARD.company}`,
  description: CARD.pitch,
  // A personal card, not a page to rank. Opened by tapping an NFC tag or scanning a QR code.
  robots: { index: false, follow: false },
}

export default function CardPage() {
  return <CardGate />
}
