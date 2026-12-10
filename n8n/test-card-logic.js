// Runs the exact Validate + Decide code from build-card-workflow.js against fake n8n inputs.
const assert = require('assert')
const { VALIDATE_CODE, DECIDE_CODE } = require('./build-card-workflow')

const run = (src, ctx) => new Function('$', '$input', src)(ctx.$, ctx.$input)
const validate = (body) => run(VALIDATE_CODE, { $: () => ({ first: () => ({ json: { body } }) }) })[0].json
const decide = (lead, rows) =>
  run(DECIDE_CODE, {
    $: () => ({ first: () => ({ json: { lead } }) }),
    $input: { all: () => rows.map((json) => ({ json })) },
  })[0].json

// Valid, no opt-in: saved with consent FALSE and no consent fields.
let v = validate({ email: ' Alex@Biz.com ', first_name: 'Alex', via: 'NFC', email_marketing_consent: false, purpose_text: 'p' })
assert.strictEqual(v.ok, true)
assert.strictEqual(v.lead.email, 'alex@biz.com')
assert.strictEqual(v.lead.source, 'nfc-card')
assert.strictEqual(v.lead.via, 'nfc')
let row = decide(v.lead, [])
assert.strictEqual(row.email_marketing_consent, 'FALSE')
assert.strictEqual(row.submit_count, 1)
assert.ok(!('email_consent_at' in row))
assert.ok(row.lead_id.startsWith('cl_'))

// Source can't be spoofed from the browser.
assert.strictEqual(validate({ email: 'a@b.co', source: 'audit' }).lead.source, 'nfc-card')

// Opt-in ticked: consent recorded with its wording.
v = validate({ email: 'a@b.co', email_marketing_consent: true, consent_text: 'weekly' })
row = decide(v.lead, [])
assert.strictEqual(row.email_marketing_consent, 'TRUE')
assert.strictEqual(row.consent_text, 'weekly')

// Second visit without the box keeps earlier consent, bumps count, keeps id and first_seen.
v = validate({ email: 'a@b.co', email_marketing_consent: false })
row = decide(v.lead, [{ email: 'a@b.co', lead_id: 'cl_x', first_seen_at: '2026-01-01', submit_count: '1', email_marketing_consent: 'TRUE', first_name: 'Sam' }])
assert.strictEqual(row.email_marketing_consent, 'TRUE')
assert.strictEqual(row.submit_count, 2)
assert.strictEqual(row.lead_id, 'cl_x')
assert.strictEqual(row.first_seen_at, '2026-01-01')
assert.strictEqual(row.first_name, 'Sam')

// Rejections.
assert.deepStrictEqual(validate({ email: 'nope' }).errors, ['invalid_email'])
assert.deepStrictEqual(validate({ email: 'a@b.co', company: 'bot' }).errors, ['honeypot'])

console.log('card logic: all checks passed')
