import { CARD, buildVCard } from '@/lib/card'

export const dynamic = 'force-dynamic'

// "Save contact" download. Phones open a .vcf served as text/vcard straight into Contacts.
export async function GET(req: Request) {
  let photo: string | undefined
  try {
    const res = await fetch(new URL(CARD.photo, req.url), { cache: 'force-cache' })
    if (res.ok) photo = Buffer.from(await res.arrayBuffer()).toString('base64')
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
