// Audit form when n8n lets us down: the visitor is never trapped, keeps their answers, can reach Kaleel another way,
// and the lead is kept and delivered later.
const assert = require('node:assert/strict')
const { mock } = require('node:test')
const { startBrowser, reply, FAILURES } = require('./helpers/browser.cjs')

;(async () => {
  const b = startBrowser('https://boxxautomations.space/services')
  let modalOpen = true
  const stubs = { './AuditModalContext': { useAuditModal: () => ({ open: modalOpen, closeModal: () => { modalOpen = false } }) } }
  const Modal = b.loader(stubs)('components/audit/AuditModal.jsx').default
  const saved = () => JSON.parse(localStorage.getItem('boxx_unsent_leads') || '{}')
  async function fillAndSend(server, details = {}) {
    global.fetch = server
    await b.open(b.React.createElement(Modal, { webhookUrl: 'https://n8n.test/webhook/boxx-lead' }))
    await b.click('My website')
    await b.click('Continue')
    for (const [name, value] of Object.entries({ fullName: 'Sam Visitor', email: 'sam@example.com', website: 'example.com', phone: '4165551234', ...details })) await b.type(`[name="${name}"]`, value)
    await b.click('Continue')
    await b.click('Send My Free Audit')
  }
  function checkFailure(name) {
    const alert = document.querySelector('[role="alert"]')
    assert.ok(alert, `says it failed: ${name}`)
    const mailto = decodeURIComponent(alert.querySelector('a[href^="mailto:hello@boxxautomations.space"]')?.href || '')
    for (const typed of ['Sam Visitor', 'sam@example.com', 'example.com', '4165551234']) assert.ok(mailto.includes(typed), `email link carries "${typed}": ${name}`)
    assert.ok(alert.querySelector('a[href="sms:+16476321709"]'), `phone offered: ${name}`)
    assert.equal(document.querySelector('.m-close').disabled, false, `popup can be closed: ${name}`)
    assert.equal(saved().audit.payload.email, 'sam@example.com', `lead kept: ${name}`)
    assert.ok(!b.events.some(([n]) => n === 'generate_lead'), `not counted as a lead yet: ${name}`)
  }

  for (const [name, server] of Object.entries(FAILURES)) {
    b.events.length = 0
    await fillAndSend(server)
    checkFailure(name)

    // Trying again works, sends the same answers, and leaves nothing behind.
    let sent
    global.fetch = async (_url, init) => { sent = JSON.parse(init.body); return reply(200, { ok: true }) }
    await b.click('Send My Free Audit')
    assert.equal(sent.name, 'Sam Visitor')
    assert.match(b.text(), /You're in, Sam/)
    assert.deepEqual(saved(), {})
    assert.equal(b.events.filter(([n]) => n === 'generate_lead').length, 1)
  }

  // The visitor gives up and leaves: the lead arrives on their next page view, counted once.
  await fillAndSend(FAILURES.offline)
  b.events.length = 0
  let late
  global.fetch = async (_url, init) => { late = JSON.parse(init.body); return reply(200, { ok: true }) }
  await b.loader()('lib/send-lead.ts').retryUnsentLeads()
  assert.equal(late.email, 'sam@example.com')
  assert.deepEqual(saved(), {})
  assert.deepEqual(b.events.map(([n]) => n), ['generate_lead'])

  // The tab is closed while the request is still in the air: the copy is already saved.
  mock.timers.enable({ apis: ['setTimeout'] })
  b.events.length = 0
  await fillAndSend(() => new Promise(() => {}))
  assert.match(b.text(), /Submitting/)
  assert.equal(saved().audit.payload.email, 'sam@example.com', 'saved before the answer comes back')

  // n8n never answers: after 20 seconds the visitor is let go.
  await b.act(async () => mock.timers.tick(20000))
  await b.settle()
  assert.doesNotMatch(b.text(), /Submitting/)
  checkFailure('no answer')
  mock.timers.reset()

  console.log('audit form failures: all checks passed')
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
