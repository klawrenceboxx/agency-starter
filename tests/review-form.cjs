// /review: private feedback that can't be delivered is never thrown away, and everyone is still offered Google.
const assert = require('node:assert/strict')
const { startBrowser, reply, FAILURES } = require('./helpers/browser.cjs')

;(async () => {
  const b = startBrowser('https://boxxautomations.space/review')
  const Form = b.loader()('components/ReviewForm.tsx').default
  const google = 'https://boxxautomations.space/review#google' // a hash change is the only navigation jsdom can do
  async function review(server, { stars, feedback }) {
    window.location.hash = ''
    global.fetch = server
    await b.open(b.React.createElement(Form, { googleReviewUrl: google }))
    await b.click(String(stars))
    if (feedback) await b.type('textarea', feedback)
    await b.type('input[autocomplete="name"]', 'Sam')
    await b.type('input[type="email"]', 'sam@example.com')
    await b.click('Submit')
    return window.location.hash === '#google'
  }

  assert.equal(await review(async () => reply(200, { ok: true }), { stars: 2, feedback: 'Too slow' }), true, 'delivered: on to Google')
  assert.equal(await review(async () => reply(202, { ok: false }), { stars: 5 }), true, 'nothing private to lose: on to Google')

  const cases = { ...FAILURES, 'no delivery set up (production today)': async () => reply(202, { ok: false }), 'refused email': async () => reply(400, { error: 'Invalid rating or email' }) }
  for (const [name, server] of Object.entries(cases)) {
    assert.equal(await review(server, { stars: 2, feedback: 'Too slow & unclear' }), false, `stays on the page: ${name}`)
    const mailto = decodeURIComponent(document.querySelector('a[href^="mailto:hello@boxxautomations.space"]').href)
    assert.ok(mailto.includes('Too slow & unclear') && mailto.includes('2 out of 5'), `their words are kept: ${name}`)
    assert.ok(document.querySelector(`a[href="${google}"]`), `Google is still offered: ${name}`)
  }

  console.log('review form: all checks passed')
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
