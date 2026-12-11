// Generates the importable "BOXX - Card Lead" workflow.
// Run: node n8n/build-card-workflow.js   ->  n8n/workflows/7-boxx-card-lead.json
//
// Flow: /card email gate (NFC tap or QR) -> validate -> find row -> decide -> upsert "Card Leads" tab -> respond 200.
// Own tab on purpose (same reason as Guide Leads): writing to "Leads" would make a later audit request
// look like a duplicate and skip the audit's Email 1.
// Consent: giving an email to get the card is NOT a newsletter opt-in. email_marketing_consent is TRUE
// only when they ticked the box, and it only ever grows (an unticked later visit never erases it).
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const uuid = () => crypto.randomUUID()
const CRED_SHEETS = { googleSheetsOAuth2Api: { id: 'REPLACE_ME', name: 'Google Sheets account' } }
const ORIGIN = 'https://boxxautomations.space'

const CONFIG_CODE = `// ====== BOXX CARD LEAD CONFIG (secrets live in n8n Credentials, not here) ======
return [{ json: { sheetId: '16s4qGSyevCuW_aZjPkbQDoDForhP7V-DzIqXQihAG6g', siteUrl: '${ORIGIN}' } }]`

const VALIDATE_CODE = `const b = $('Card webhook').first().json.body || {}
const clean = s => String(s == null ? '' : s).replace(/[\\u0000-\\u001f\\u007f<>]/g, '').trim()
const errors = []
const email = clean(b.email).toLowerCase()
if (email.length > 254 || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(email)) errors.push('invalid_email')
if (clean(b.company)) errors.push('honeypot') // bots fill the hidden field
const lead = {
  email,
  first_name: clean(b.first_name).slice(0, 60),
  email_marketing_consent: b.email_marketing_consent === true,
  consent_text: clean(b.consent_text).slice(0, 300),
  purpose_text: clean(b.purpose_text).slice(0, 300),
  source: 'nfc-card',
  via: clean(b.via).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20) || 'link',
  gate: clean(b.gate).slice(0, 10),
  page: clean(b.page).slice(0, 300),
  utm_source: clean(b.utm_source).slice(0, 60), utm_medium: clean(b.utm_medium).slice(0, 60),
  utm_campaign: clean(b.utm_campaign).slice(0, 80), utm_content: clean(b.utm_content).slice(0, 80),
  first_touch: clean(b.first_touch).slice(0, 600),
}
return [{ json: { ok: errors.length === 0, errors, lead, raw: JSON.stringify(b).slice(0, 1500) } }]`

const ERROR_ROW_CODE = `const v = $input.first().json
return [{ json: { error_id: 'err_' + Date.now().toString(36), timestamp: new Date().toISOString(),
  workflow: 'BOXX - Card Lead', email: v.lead.email, error_message: 'invalid_submission: ' + v.errors.join(','), payload: v.raw } }]`

const DECIDE_CODE = `const L = $('Validate & normalize').first().json.lead
const rows = $input.all().map(i => i.json).filter(r => r && r.email)
const ex = rows.find(r => String(r.email).toLowerCase().trim() === L.email)
const T = x => String(x == null ? '' : x).toUpperCase() === 'TRUE'
const iso = new Date().toISOString()
const consent = L.email_marketing_consent || !!(ex && T(ex.email_marketing_consent))
const row = {
  email: L.email,
  first_name: L.first_name || (ex && ex.first_name) || '',
  lead_id: ex && ex.lead_id ? ex.lead_id : 'cl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
  first_seen_at: ex && ex.first_seen_at ? ex.first_seen_at : iso,
  last_seen_at: iso,
  submit_count: (Number(ex && ex.submit_count) || 0) + 1,
  source: L.source,
  via: L.via,
  gate: L.gate,
  purpose_text: L.purpose_text,
  email_marketing_consent: consent ? 'TRUE' : 'FALSE',
  page: L.page,
  utm_source: L.utm_source, utm_medium: L.utm_medium, utm_campaign: L.utm_campaign, utm_content: L.utm_content,
  updated_at: iso,
}
if (!ex) row.first_touch = L.first_touch
if (L.email_marketing_consent) {
  row.email_consent_at = iso
  row.email_consent_source = 'BOXX card (/card, via ' + L.via + ')'
  row.consent_text = L.consent_text
}
return [{ json: row }]`

const CARD_HEADERS = ['email', 'first_name', 'lead_id', 'first_seen_at', 'last_seen_at', 'submit_count', 'source', 'via', 'gate',
  'purpose_text', 'email_marketing_consent', 'email_consent_at', 'email_consent_source', 'consent_text', 'page',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'first_touch', 'updated_at', 'notes']

const respond = (name, pos, code, body) => ({
  id: uuid(), position: pos, name, type: 'n8n-nodes-base.respondToWebhook', typeVersion: 1.1,
  parameters: { respondWith: 'json', responseBody: body,
    options: { responseCode: code, responseHeaders: { entries: [{ name: 'Access-Control-Allow-Origin', value: ORIGIN }] } } },
})
const sheetDoc = { __rl: true, mode: 'id', value: "={{ $('Config').first().json.sheetId }}" }
const sheet = (name, pos, operation, tab, matching) => ({
  id: uuid(), position: pos, name, type: 'n8n-nodes-base.googleSheets', typeVersion: 4.5, credentials: CRED_SHEETS,
  retryOnFail: true, maxTries: 3, waitBetweenTries: 2000,
  parameters: { resource: 'sheet', operation, documentId: sheetDoc, sheetName: { __rl: true, mode: 'name', value: tab },
    columns: { mappingMode: 'autoMapInputData', value: {}, matchingColumns: matching, schema: [] },
    options: { handlingExtraData: 'ignoreIt' } },
})
const code = (name, pos, js) => ({ id: uuid(), position: pos, name, type: 'n8n-nodes-base.code', typeVersion: 2, parameters: { jsCode: js } })

function build() {
  const nodes = [
    { id: uuid(), position: [0, 200], name: 'Card webhook', type: 'n8n-nodes-base.webhook', typeVersion: 2, webhookId: uuid(),
      parameters: { httpMethod: 'POST', path: 'boxx-card', responseMode: 'responseNode', options: { allowedOrigins: ORIGIN } } },
    code('Config', [260, 200], CONFIG_CODE),
    code('Validate & normalize', [520, 200], VALIDATE_CODE),
    { id: uuid(), position: [780, 200], name: 'Valid submission?', type: 'n8n-nodes-base.if', typeVersion: 2,
      parameters: { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 1 },
        conditions: [{ id: uuid(), leftValue: '={{ $json.ok }}', rightValue: true, operator: { type: 'boolean', operation: 'equals' } }], combinator: 'and' }, options: {} } },
    code('Error row: invalid submission', [1040, 400], ERROR_ROW_CODE),
    sheet('Log invalid submission', [1300, 400], 'append', 'Error Log', []),
    respond('Respond 400', [1560, 400], 400, "={{ JSON.stringify({ ok: false, errors: $('Validate & normalize').first().json.errors }) }}"),
    { id: uuid(), position: [1040, 200], name: 'Find card lead', type: 'n8n-nodes-base.googleSheets', typeVersion: 4.5, alwaysOutputData: true,
      credentials: CRED_SHEETS,
      parameters: { documentId: sheetDoc, sheetName: { __rl: true, mode: 'name', value: 'Card Leads' },
        filtersUI: { values: [{ lookupColumn: 'email', lookupValue: "={{ $('Validate & normalize').first().json.lead.email }}" }] }, options: {} } },
    code('Decide', [1300, 200], DECIDE_CODE),
    sheet('Save card lead (upsert by email)', [1560, 200], 'appendOrUpdate', 'Card Leads', ['email']),
    respond('Respond 200', [1820, 200], 200, '={{ JSON.stringify({ ok: true }) }}'),
    { id: uuid(), position: [0, 460], name: 'Setup notes', type: 'n8n-nodes-base.stickyNote', typeVersion: 1,
      parameters: { width: 640, height: 300, content: '## BOXX - Card Lead\nWebhook `POST /webhook/boxx-card` receives the email gate on boxxautomations.space/card (NFC tag or QR).\n\n1. CRM sheet tab **Card Leads**, headers:\n`' + CARD_HEADERS.join(', ') + '`\n2. Google Sheets credential on the three Sheets nodes.\n3. Active. Test: submit /card with your own email, check the tab.\n\n`email_marketing_consent` is TRUE only when they ticked the weekly-email box. The `notes` column is yours (who they are, where you met).' } },
  ]
  const link = (from, to) => ({ [from]: { main: [[{ node: to, type: 'main', index: 0 }]] } })
  const connections = {
    ...link('Card webhook', 'Config'),
    ...link('Config', 'Validate & normalize'),
    ...link('Validate & normalize', 'Valid submission?'),
    'Valid submission?': { main: [[{ node: 'Find card lead', type: 'main', index: 0 }], [{ node: 'Error row: invalid submission', type: 'main', index: 0 }]] },
    ...link('Error row: invalid submission', 'Log invalid submission'),
    ...link('Log invalid submission', 'Respond 400'),
    ...link('Find card lead', 'Decide'),
    ...link('Decide', 'Save card lead (upsert by email)'),
    ...link('Save card lead (upsert by email)', 'Respond 200'),
  }
  return { name: 'BOXX - Card Lead', nodes, connections, active: false, settings: { executionOrder: 'v1' }, pinData: {}, meta: { templateCredsSetupCompleted: false } }
}

module.exports = { VALIDATE_CODE, DECIDE_CODE, CARD_HEADERS, build }

if (require.main === module) {
  const out = path.join(__dirname, 'workflows', '7-boxx-card-lead.json')
  fs.writeFileSync(out, JSON.stringify(build(), null, 2) + '\n')
  console.log('Wrote', out)
  console.log('Card Leads tab headers:', CARD_HEADERS.join(','))
}
