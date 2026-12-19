// Kaleel's tap-to-share business card at /card.
// An NFC sticker (NTAG215) or QR code opens https://boxxautomations.space/card?via=nfc|qr.
// Emails go to n8n workflow "BOXX - Card Lead" (n8n/workflows/7-boxx-card-lead.json),
// which saves them to the "Card Leads" tab of the BOXX CRM sheet.
import { INSTAGRAM_URL, LINKEDIN_URL, PHONE_DISPLAY, PHONE_E164 } from './site-config'

export const CARD_WEBHOOK_URL =
  process.env.NEXT_PUBLIC_CARD_WEBHOOK_URL || 'https://n8n.boxxautomations.space/webhook/boxx-card'

// 'hard': email required before the card shows.
// 'soft' (Kaleel's pick, Dec 10 2026): same form, plus a small "Skip for now" link so nobody walks away with nothing.
export const CARD_GATE: 'hard' | 'soft' = 'soft'

export const CARD = {
  firstName: 'Kaleel',
  lastName: 'Lawrence-Boxx',
  fullName: 'Kaleel Lawrence-Boxx',
  title: 'Founder',
  company: 'BOXX Automations',
  pitch: 'I build websites and automated emails that turn the leads you already paid for into customers.',
  email: 'hello@boxxautomations.space',
  phoneDisplay: PHONE_DISPLAY,
  phoneE164: PHONE_E164,
  website: 'https://boxxautomations.space',
  city: 'Vaughan',
  region: 'ON',
  country: 'Canada',
  instagram: INSTAGRAM_URL,
  linkedin: LINKEDIN_URL,
  photo: '/founder.jpg',
}

// Shown under the box and saved with every lead, word for word.
export const CARD_PURPOSE_TEXT = 'Kaleel gets your email so he can follow up after you meet. No spam.'
export const CARD_OPTIN_TEXT = 'Also send me the weekly BOXX email. I can unsubscribe anytime.'

// vCard 3.0: the version iPhone and Android contacts both import cleanly.
export function buildVCard(photoBase64?: string) {
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;')
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${esc(CARD.lastName)};${esc(CARD.firstName)};;;`,
    `FN:${esc(CARD.fullName)}`,
    `ORG:${esc(CARD.company)}`,
    `TITLE:${esc(CARD.title)}`,
    `TEL;TYPE=CELL,VOICE:${CARD.phoneE164}`,
    `EMAIL;TYPE=INTERNET,WORK:${CARD.email}`,
    `URL:${CARD.website}`,
    `ADR;TYPE=WORK:;;;${esc(CARD.city)};${esc(CARD.region)};;${esc(CARD.country)}`,
    `X-SOCIALPROFILE;TYPE=linkedin:${CARD.linkedin}`,
    `X-SOCIALPROFILE;TYPE=instagram:${CARD.instagram}`,
    `NOTE:${esc('Met through the BOXX card. Websites + automated emails that convert.')}`,
  ]
  if (photoBase64) lines.push(foldLine(`PHOTO;ENCODING=b;TYPE=JPEG:${photoBase64}`))
  lines.push('END:VCARD')
  return lines.join('\r\n') + '\r\n'
}

// vCard lines over 75 chars must be folded (CRLF + space).
function foldLine(line: string) {
  const out: string[] = []
  for (let i = 0; i < line.length; i += 74) out.push((i ? ' ' : '') + line.slice(i, i + 74))
  return out.join('\r\n')
}
