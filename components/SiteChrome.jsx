'use client'

import { usePathname } from 'next/navigation'
import Header from './Header'
import Footer from './Footer'
import { AuditModalProvider } from './audit/AuditModalContext'
import AuditModal from './audit/AuditModal'
import StickyMobileCta from './audit/StickyMobileCta'
import Nudge from './audit/Nudge'
import AttributionCapture from './AttributionCapture'
import LeadRetry from './LeadRetry'

export default function SiteChrome({ children, webhookUrl }) {
  const pathname = usePathname() || ''
  const networking = pathname === "/audit"
  const mood = pathname === '/mood'
  // Private tools (/hub, /practice/*) are full-screen: no site header, footer or audit nudges.
  if (pathname.startsWith('/practice') || pathname === '/hub') return <main>{children}</main>
  // The tap-to-share business card (/card) is full-screen too, but keeps attribution capture.
  if (pathname.startsWith('/card')) return <main><AttributionCapture /><LeadRetry />{children}</main>
  return (
    <AuditModalProvider>
      <AttributionCapture />
      <LeadRetry />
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
