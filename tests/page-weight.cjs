// Code visitors never use must not be sent to them. PostHog only loads when it has a key, and then loses no events.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { ROOT, startBrowser } = require('./helpers/browser.cjs')

;(async () => {
  // 1. Nothing outside the CMS editor (/studio) may import these heavy packages up front.
  for (const dir of ['app', 'components', 'lib', 'sanity']) for (const f of fs.readdirSync(path.join(ROOT, dir), { recursive: true })) {
    if (!/\.(tsx?|jsx?)$/.test(f) || /studio/.test(f)) continue
    const code = fs.readFileSync(path.join(ROOT, dir, f), 'utf8')
    assert.doesNotMatch(code, /^import (?!type)[^\n]*['"](posthog-js|next-sanity)['"]/m, `${dir}/${f}`)
  }

  const b = startBrowser('https://boxxautomations.space/')
  const calls = []
  const client = { init: (...a) => calls.push(['init', ...a]), capture: (...a) => calls.push(['capture', ...a]) }
  const start = async (key, pathname = '/') => {
    calls.length = 0
    if (key) process.env.NEXT_PUBLIC_BOXX_POSTHOG_KEY = key; else delete process.env.NEXT_PUBLIC_BOXX_POSTHOG_KEY
    const load = b.loader({ 'next/navigation': { usePathname: () => pathname }, 'posthog-js': { __esModule: true, default: client } })
    const { track } = load('lib/analytics.ts')
    await b.open(b.React.createElement(load('components/PostHogInit.tsx').default))
    return { track }
  }

  // 2. No key (today): PostHog never starts, even while the old variable is still set. GA still gets every event.
  process.env.NEXT_PUBLIC_POSTHOG_KEY = 'phc_old_name'
  let { track } = await start('')
  b.events.length = 0
  track('audit_open', { from: 'hero' })
  await b.settle()
  assert.deepEqual(calls, [])
  assert.deepEqual(b.events, [['audit_open', { page_path: '/', from: 'hero' }]])

  // 3. With a key: starts once with the same settings, and keeps events fired while it downloads, in order.
  process.env.NEXT_PUBLIC_BOXX_POSTHOG_KEY = 'phc_test'
  const load = b.loader({ 'posthog-js': { __esModule: true, default: client } })
  const analytics = load('lib/analytics.ts')
  analytics.capturePostHog('too_early')
  const started = analytics.startPostHog('phc_test', { defaults: '2025-05-24' })
  analytics.startPostHog('phc_test', {})
  analytics.track('one')
  analytics.capturePostHog('two', { a: 1 })
  await started
  analytics.track('three')
  assert.deepEqual(calls.map((c) => c.slice(0, 2)), [['init', 'phc_test'], ['capture', 'one'], ['capture', 'two'], ['capture', 'three']])

  // 4. Never in the CMS editor.
  await start('phc_test', '/studio')
  await b.settle()
  assert.deepEqual(calls, [])
  await start('phc_test')
  await b.settle()
  assert.equal(calls[0][0], 'init')

  console.log('page weight: all checks passed')
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
