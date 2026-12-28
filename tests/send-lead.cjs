// The retry box in lib/send-lead.ts: a failed lead is never dropped by another send, or by a full browser.
const assert = require('node:assert/strict')
const { startBrowser, reply } = require('./helpers/browser.cjs')

const URL = 'https://n8n.test/webhook/boxx-lead'
const lead = (email, more = {}) => ({ name: 'Sam', email, ...more })
const offline = async () => { throw new TypeError('Failed to fetch') }

;(async () => {
  const b = startBrowser('https://boxxautomations.space/')
  const sent = []
  const working = async (_url, init) => { sent.push(JSON.parse(init.body).email); return reply(200, { ok: true }) }
  // A fresh page. `send` is lib/send-lead.ts as that page sees it.
  function open() { localStorage.clear(); sent.length = 0; return b.loader()('lib/send-lead.ts') }
  // Answers one request by hand, so two can be in the air at once.
  function held() { let answer; const p = new Promise((r) => { answer = r }); return { server: (_url, init) => { sent.push(JSON.parse(init.body).email); return p }, answer } }

  // 1. The visitor fixes a typo and sends again while the old copy is being retried. The new one fails: it must be kept.
  let send = open()
  global.fetch = offline
  await send.sendLead('audit', URL, lead('typo@example.com'))
  let slow = held()
  global.fetch = slow.server
  let retry = send.retryUnsentLeads()
  global.fetch = offline
  assert.equal((await send.sendLead('audit', URL, lead('right@example.com'))).ok, false)
  slow.answer(reply(200, { ok: true }))
  await retry
  assert.ok(send.hasUnsentLeads('audit'), 'the corrected lead is still waiting')
  global.fetch = working
  await send.retryUnsentLeads()
  assert.equal(sent.at(-1), 'right@example.com')
  assert.equal(send.hasUnsentLeads(), false)

  // 2. Same start, but the new send is still in the air when the old retry ends: the next retry must not send it twice.
  send = open()
  global.fetch = offline
  await send.sendLead('audit', URL, lead('typo@example.com'))
  slow = held()
  global.fetch = slow.server
  retry = send.retryUnsentLeads()
  const slow2 = held()
  global.fetch = slow2.server
  const resend = send.sendLead('audit', URL, lead('right@example.com'))
  slow.answer(reply(200, { ok: true }))
  await retry
  global.fetch = working
  await send.retryUnsentLeads()
  slow2.answer(reply(200, { ok: true }))
  assert.equal((await resend).ok, true)
  assert.deepEqual(sent, ['typo@example.com', 'right@example.com'])
  assert.equal(send.hasUnsentLeads(), false)

  // 3. A bot's refused send must not throw away a real lead that is waiting.
  send = open()
  global.fetch = offline
  await send.sendLead('audit', URL, lead('real@example.com'))
  global.fetch = async () => reply(400, { ok: false, errors: ['spam'] })
  await send.sendLead('audit', URL, lead('bot@example.com', { company: 'Bot Inc' }))
  assert.ok(send.hasUnsentLeads('audit'), 'the real lead is still waiting')

  // 4. Browser storage can be read but is full: the lead is kept while the page is open, then sent once.
  send = open()
  const proto = Object.getPrototypeOf(localStorage)
  const setItem = proto.setItem
  proto.setItem = () => { throw new Error('QuotaExceededError') }
  global.fetch = offline
  await send.sendLead('audit', URL, lead('full@example.com'))
  await send.sendLead('card', URL, lead('card@example.com'))
  assert.ok(send.hasUnsentLeads('audit') && send.hasUnsentLeads('card'), 'both kept in the page')
  global.fetch = working
  await send.retryUnsentLeads()
  assert.deepEqual(sent, ['full@example.com', 'card@example.com'])
  assert.equal(send.hasUnsentLeads(), false)

  // ...and once there is room again, leads are stored as usual.
  proto.setItem = setItem
  global.fetch = offline
  await send.sendLead('audit', URL, lead('room@example.com'))
  assert.equal(JSON.parse(localStorage.getItem('boxx_unsent_leads')).audit.payload.email, 'room@example.com')

  console.log('send lead: all checks passed')
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
