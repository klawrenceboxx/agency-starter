// "Save contact": built at deploy time (so it never waits on a server), and still a complete contact with the photo.
const assert = require('node:assert/strict')
const { startBrowser } = require('./helpers/browser.cjs')

;(async () => {
  global.fetch = async () => { throw new Error('the contact file must not need the network') }
  const route = startBrowser('https://boxxautomations.space/card').loader()('app/card/vcard/route.ts')
  assert.equal(route.dynamic, 'force-static')
  const res = await route.GET(new Request('https://boxxautomations.space/card/vcard'))
  assert.equal(res.headers.get('content-type'), 'text/vcard; charset=utf-8')
  assert.match(res.headers.get('content-disposition'), /attachment; filename="Kaleel-Lawrence-Boxx.vcf"/)
  const card = await res.text()
  for (const line of ['BEGIN:VCARD', 'FN:Kaleel Lawrence-Boxx', 'TEL;TYPE=CELL,VOICE:+1', 'EMAIL;TYPE=INTERNET,WORK:hello@boxxautomations.space', 'PHOTO;ENCODING=b;TYPE=JPEG:/9j/', 'END:VCARD']) assert.ok(card.includes(line), line)
  console.log('vcard: all checks passed')
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
