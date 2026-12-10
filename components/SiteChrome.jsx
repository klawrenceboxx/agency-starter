'use client'

import { usePathname } from 'next/navigation'
import Header from './Header'
import Footer from './Footer'
import { AuditModalProvider } from './audit/AuditModalContext'
import AuditModal from './audit/AuditModal'
import StickyMobileCta from './audit/StickyMobileCta'
import Nudge from './audit/Nudge'
import AttributionCapture from './AttributionCapture'

export default function SiteChrome({ children, webhookUrl }) {
  const pathname = usePathname() || ''
  const networking = pathname === "/audit"
  const mood = pathname === '/mood'
  // Private practice tools are full-screen: no site header, footer or audit nudges.
  // The tap-to-share business card (/card) is full-screen too.
  if (pathname.startsWith('/practice') || pathname.startsWith('/card')) return <main>{children}</main>
  return (
    <AuditModalProvider>
      <AttributionCapture />
      {!networking && <Header />}
      <main>{networking ? <div className="networking-audit">
        {children}
        <AuditModal webhookUrl={webhookUrl} inline />
      </div> : children}</main>
      {!networking && <>
        <Footer />
        {!mood && <StickyMobileCta />}
        {!mood && <Nudge />}
        <AuditModal webhookUrl={webhookUrl} />
      </>}
    </AuditModalProvider>
  )
}
