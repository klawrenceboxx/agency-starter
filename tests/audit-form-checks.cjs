// The audit form and n8n must agree. Anything the form lets through that n8n refuses is a lost lead.
// Runs the workflow's own validator against what a visitor really types into the form.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { ROOT, startBrowser, reply } = require('./helpers/browser.cjs')

const workflow = JSON.parse(fs.readFileSync(path.join(ROOT, 'n8n/workflows/BOXX-Lead-Intake-Consent-Twilio.json'), 'utf8'))
const code = workflow.nodes.find((n) => n.name === 'Validate & normalize').parameters.jsCode
const validate = (body) => new Function('$', code)(() => ({ first: () => ({ json: { body } }) }))[0].json

const WEBSITES = {
  good: ['example.com', 'www.example.com', 'https://example.com/', 'HTTP://WWW.Example.CA', 'example.com/shop?ref=1', 'shop.example.co.uk', 'facebook.com/mybiz', 'münchen.de', ' example.com '],
  bad: ['example.com and example.ca', 'example.com, other.com', 'example.com (new site)', 'example.com - under construction', 'facebook.com/My Biz Page', 'example.com.', 'example..com', 'www.example', 'http://www.example',
    'https:/example.com', 'https//example.com', 'https://https://example.com', '//example.com', 'ftp://example.com', 'N.A.', 'none...', 'none', 'n/a', ''],
}

;(async () => {
  const b = startBrowser('https://boxxautomations.space/')
  const stubs = { './AuditModalContext': { useAuditModal: () => ({ open: true, closeModal() {} }) } }
  const Modal = b.loader(stubs)('components/audit/AuditModal.jsx').default

  // Returns what the form did with these details, and what n8n would say.
  async function submit(details) {
    let answer = null
    global.fetch = async (_url, init) => { answer = validate(JSON.parse(init.body)); return reply(answer.ok ? 200 : 400, { ok: answer.ok, errors: answer.errors }) }
    await b.open(b.React.createElement(Modal, { webhookUrl: 'https://n8n.test' }))
    await b.click('My website')
    await b.click('Continue')
    const typed = { fullName: 'Sam Visitor', email: 'sam@example.com', website: 'example.com', phone: '', ...details }
    for (const [name, value] of Object.entries(typed)) await b.type(`[name="${name}"]`, value)
    await b.click('Continue')
    const flagged = [...document.querySelectorAll('[aria-invalid="true"]')].map((e) => e.name)
    if (!flagged.length) await b.click('Send My Free Audit')
    return { flagged, answer }
  }

  for (const website of WEBSITES.good) {
    const { flagged, answer } = await submit({ website })
    assert.deepEqual(flagged, [], `form accepts "${website}"`)
    assert.deepEqual(answer.errors, [], `n8n accepts "${website}"`)
    assert.match(b.text(), /You're in/)
  }
  for (const website of WEBSITES.bad) assert.deepEqual((await submit({ website })).flagged, ['website'], `form flags "${website}" before sending`)
  for (const fullName of ['<J', '<>', 'X']) assert.deepEqual((await submit({ fullName })).flagged, ['fullName'], `form flags name "${fullName}"`)
  for (const email of [`${'a'.repeat(250)}@example.com`, 'bad', 'a b@example.com']) assert.deepEqual((await submit({ email })).flagged, ['email'], `form flags email "${email.slice(0, 20)}"`)

  console.log(`audit form checks: form and n8n agree on ${WEBSITES.good.length + WEBSITES.bad.length + 6} values`)
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
