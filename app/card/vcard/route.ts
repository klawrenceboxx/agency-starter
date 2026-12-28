import { readFileSync } from 'node:fs'
import path from 'node:path'
import { CARD, buildVCard } from '@/lib/card'

// Built once at deploy time and served from Vercel's cache, so the tap on "Save contact" is instant.
export const dynamic = 'force-static'

// "Save contact" download. Phones open a .vcf served as text/vcard straight into Contacts.
export async function GET() {
  let photo: string | undefined
  try {
    photo = readFileSync(path.join(process.cwd(), 'public', CARD.photo)).toString('base64')
  } catch {
    // No photo is fine; the contact still saves.
  }
  return new Response(buildVCard(photo), {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'attachment; filename="Kaleel-Lawrence-Boxx.vcf"',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
