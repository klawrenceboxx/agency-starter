// Guide PDF form: every guide is known to n8n, and a failed send still gives the visitor the PDF and keeps the lead.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { mock } = require('node:test')
const { ROOT, startBrowser, reply, FAILURES } = require('./helpers/browser.cjs')

const guides = fs.readdirSync(path.join(ROOT, 'content/guides')).map((f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content/guides', f), 'utf8')))
const workflow = JSON.parse(fs.readFileSync(path.join(ROOT, 'n8n/workflows/5-boxx-guide-delivery.json'), 'utf8'))
const node = (name) => workflow.nodes.find((n) => n.name === name).parameters.jsCode
const config = new Function(node('Config'))()[0].json
const validate = (body) => new Function('$', node('Validate & normalize'))((name) => ({ first: () => ({ json: name === 'Config' ? config : { body } }) }))[0].json

;(async () => {
  const b = startBrowser('https://boxxautomations.space/guides/five-art-styles')
  const load = b.loader()
  const Form = load('components/guides/GuidePdfForm.tsx').default
  const { retryUnsentLeads } = load('lib/send-lead.ts')
  const saved = () => JSON.parse(localStorage.getItem('boxx_unsent_leads') || '{}')
  const pdfLink = () => document.querySelector('a[href*="/guides/pdf/"]')
  async function send(guide, server) {
    global.fetch = server
    await b.open(b.React.createElement(Form, { slug: guide.slug, resource: guide.guide_number, pdfUrl: guide.pdf_url }))
    await b.type('#guide-email', 'visitor@example.com')
    await b.act(async () => document.querySelector('input[type="checkbox"]').click())
    await b.click('Send me the PDF')
  }

  // 1. The workflow file in this repo accepts a real submission from every published guide.
  for (const guide of guides) {
    let answer
    await send(guide, async (_url, init) => { answer = validate(JSON.parse(init.body)); return reply(answer.ok ? 200 : 400, answer.ok ? { ok: true } : { ok: false, errors: answer.errors }) })
    assert.deepEqual(answer.errors, [], `n8n knows guide ${guide.guide_number} (run: node n8n/build-guide-workflow.js)`)
    assert.match(b.text(), /Check your inbox/, guide.slug)
    assert.deepEqual(saved(), {}, 'nothing left over after a good send')
  }

  // 2. n8n doesn't know the guide yet: the visitor still gets the PDF, and isn't told to check their connection.
  const guide = guides.find((g) => g.slug === 'five-art-styles')
  await send(guide, async () => reply(400, { ok: false, errors: ['unknown_guide'] }))
  assert.ok(pdfLink(), 'PDF link offered when n8n refuses')
  assert.doesNotMatch(b.text(), /connection/i)
  assert.deepEqual(saved(), {}, 'a refused lead is not resent forever')
  assert.ok(b.events.some(([name, p]) => name === 'lead_send_failed' && p.errors === 'unknown_guide'), 'failure is reported to analytics')
  assert.ok(!JSON.stringify(b.events).includes('visitor@example.com'), 'no email in analytics')

  // 3. n8n is down: the visitor gets the PDF, and the lead is kept, then delivered on a later visit.
  for (const [name, server] of Object.entries(FAILURES)) {
    await send(guide, server)
    assert.ok(pdfLink(), `PDF link offered: ${name}`)
    assert.equal(saved()['guide:five-art-styles'].payload.email, 'visitor@example.com', `lead kept: ${name}`)
    let sent
    b.events.length = 0
    global.fetch = async (_url, init) => { sent = JSON.parse(init.body); return reply(200, { ok: true }) }
    await b.loader()('lib/send-lead.ts').retryUnsentLeads() // a fresh load, like a new page view
    assert.equal(sent.email, 'visitor@example.com')
    assert.equal(sent.slug, 'five-art-styles')
    assert.deepEqual(saved(), {}, 'copy deleted once delivered')
    assert.equal(b.events.filter(([n]) => n === 'guide_pdf_request').length, 1, 'delivered lead counted once')
  }

  // 4. n8n never answers: give up after 20 seconds instead of "Sending…" forever.
  mock.timers.enable({ apis: ['setTimeout'] })
  await send(guide, () => new Promise(() => {}))
  assert.match(b.text(), /Sending/)
  await b.act(async () => mock.timers.tick(20000))
  await b.settle()
  assert.doesNotMatch(b.text(), /Sending/)
  assert.ok(pdfLink(), 'PDF link offered after a timeout')
  mock.timers.reset()

  // 5. A lead that never got through is dropped after 7 days.
  const old = saved()
  old['guide:five-art-styles'].savedAt -= 8 * 24 * 60 * 60 * 1000
  localStorage.setItem('boxx_unsent_leads', JSON.stringify(old))
  let calls = 0
  global.fetch = async () => { calls++; return reply(200, { ok: true }) }
  await retryUnsentLeads()
  assert.equal(calls, 0)
  assert.deepEqual(saved(), {})

  // 6. Bots that fill the hidden field are never kept.
  global.fetch = FAILURES.offline
  await load('lib/send-lead.ts').sendLead('guide:x', 'https://n8n.test', { email: 'bot@example.com', company: 'x' })
  assert.deepEqual(saved(), {})

  console.log(`guide form: all checks passed (${guides.length} guides)`)
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
