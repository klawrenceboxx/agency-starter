// /card: bad signal at an event must not cost Kaleel the lead, and the visitor must not be told it worked when it didn't.
const assert = require('node:assert/strict')
const { mock } = require('node:test')
const { startBrowser, reply, FAILURES } = require('./helpers/browser.cjs')

;(async () => {
  const b = startBrowser('https://boxxautomations.space/card?via=nfc')
  const saved = () => JSON.parse(localStorage.getItem('boxx_unsent_leads') || '{}')
  const NOT_YET = /hasn.t reached me yet/
  let load
  async function openCard({ fresh = true } = {}) {
    if (fresh) localStorage.clear()
    b.events.length = 0
    load = b.loader()
    await b.open(b.React.createElement(load('components/card/CardGate.tsx').default))
  }
  async function fill() {
    await b.type('#card-name', 'Sam')
    await b.type('#card-email', 'sam@example.com')
  }

  // Works first time: nothing kept, no warning.
  global.fetch = async () => reply(200, { ok: true })
  await openCard(); await fill(); await b.click('Get my card')
  assert.match(b.text(), /You're in, Sam/)
  assert.doesNotMatch(b.text(), NOT_YET)
  assert.deepEqual(saved(), {})

  for (const [name, server] of Object.entries(FAILURES)) {
    global.fetch = server
    await openCard(); await fill()
    await b.click('Get my card')
    assert.match(b.text(), /tap the button again/, `first failure asks for a retry: ${name}`)
    await b.click('Get my card')
    assert.match(b.text(), /You're in, Sam/, `second failure still opens the card: ${name}`)
    assert.match(b.text(), NOT_YET, `and says the email didn't arrive: ${name}`)
    assert.equal(saved().card.payload.email, 'sam@example.com', `lead kept: ${name}`)

    // Signal comes back while the card is open: sent, and the warning goes away.
    let sent
    global.fetch = async (_url, init) => { sent = JSON.parse(init.body); return reply(200, { ok: true }) }
    await b.act(async () => load('lib/send-lead.ts').retryUnsentLeads())
    assert.equal(sent.email, 'sam@example.com')
    assert.equal(sent.first_name, 'Sam')
    assert.doesNotMatch(b.text(), NOT_YET)
    assert.deepEqual(saved(), {})
    assert.ok(b.events.some(([n]) => n === 'card_lead_sent_later'))
  }

  // They close the page before signal returns, then tap the card again another day.
  global.fetch = FAILURES.offline
  await openCard(); await fill(); await b.click('Get my card'); await b.click('Get my card')
  await openCard({ fresh: false })
  assert.match(b.text(), NOT_YET, 'still says so on the next visit')
  assert.equal(saved().card.payload.email, 'sam@example.com')

  // The retry component itself sends on page load.
  let calls = 0
  global.fetch = async () => { calls++; return reply(200, { ok: true }) }
  global.setInterval = () => 0; global.clearInterval = () => {}
  await b.open(b.React.createElement(load('components/LeadRetry.tsx').default))
  await b.settle()
  assert.equal(calls, 1)
  assert.deepEqual(saved(), {})

  // Skip while a slow send is running: they stay on the card, and the email they gave is kept.
  mock.timers.enable({ apis: ['setTimeout'] })
  global.fetch = () => new Promise(() => {})
  await openCard(); await fill()
  await b.click('Get my card')
  await b.click('Skip for now')
  assert.match(b.text(), /You're in, Sam/)
  await b.act(async () => mock.timers.tick(8000))
  await b.settle()
  assert.match(b.text(), /You're in, Sam/, 'not thrown back to the form')
  assert.match(b.text(), NOT_YET)
  assert.equal(saved().card.payload.email, 'sam@example.com')
  mock.timers.reset()

  // The form is in the page before any JavaScript runs, and can't send itself (that would put the email in the URL and lose it).
  const { renderToString } = require('react-dom/server')
  const { hydrateRoot } = require('react-dom/client')
  localStorage.clear()
  global.fetch = async (_url, init) => { sentEarly = JSON.parse(init.body); return reply(200, { ok: true }) }
  let sentEarly
  load = b.loader()
  const Card = load('components/card/CardGate.tsx').default
  const html = renderToString(b.React.createElement(Card))
  assert.match(html, /Get my card/)
  const early = document.createElement('div')
  document.body.append(early)
  early.innerHTML = html
  assert.equal(early.querySelector('form [type="submit"], form button:not([type])'), null)

  // Typed before the code loads: kept, and sent.
  early.querySelector('#card-name').value = 'Early'
  early.querySelector('#card-email').value = 'early@example.com'
  early.querySelector('input[type="checkbox"]').checked = true
  await b.act(async () => { hydrateRoot(early, b.React.createElement(Card), { onRecoverableError: (e) => { throw e } }) })
  assert.equal(early.querySelector('#card-email').value, 'early@example.com')
  await b.act(async () => early.querySelector('form [type="submit"]').click())
  await b.settle()
  assert.equal(sentEarly.email, 'early@example.com')
  assert.equal(sentEarly.first_name, 'Early')
  assert.equal(sentEarly.email_marketing_consent, true)
  assert.match(early.textContent, /You're in, Early/)

  // Already unlocked on this phone: the form is hidden before the first paint.
  const script = early.ownerDocument.createElement('div')
  script.innerHTML = html
  const hide = new Function('localStorage', 'document', script.querySelector('script').textContent)
  const page = script.firstElementChild
  localStorage.clear()
  hide(localStorage, { currentScript: { parentNode: page } })
  assert.equal(page.hasAttribute('data-unlocked'), false)
  localStorage.setItem('boxx_card_unlocked', 'yes')
  hide(localStorage, { currentScript: { parentNode: page } })
  assert.equal(page.hasAttribute('data-unlocked'), true)
  assert.ok(html.includes('[data-unlocked] #card-form{display:none}'))

  console.log('card form: all checks passed')
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
