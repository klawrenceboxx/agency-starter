// If Sanity is down or refuses us, the audit form must still know where to send leads.
const assert = require('node:assert/strict')
const { startBrowser } = require('./helpers/browser.cjs')

;(async () => {
  const b = startBrowser('https://boxxautomations.space/')
  const pass = ({ children }) => children || null
  async function webhookWhenSanity(fetch) {
    const Chrome = () => null
    const layout = b.loader({
      'next/font/local': { __esModule: true, default: () => ({ variable: '' }) },
      'next/script': { __esModule: true, default: pass },
      '@/sanity/client': { client: { fetch } },
      '@/components/SiteChrome': { __esModule: true, default: Chrome },
      '@/components/PostHogInit': { __esModule: true, default: pass },
      '@/components/JsonLd': { __esModule: true, default: pass },
    })('app/layout.tsx').default
    const find = (el) => {
      if (Array.isArray(el)) return el.map(find).find(Boolean)
      if (!el?.props) return undefined
      return el.type === Chrome ? el : find(el.props.children)
    }
    return find(await layout({ children: null })).props.webhookUrl
  }
  const backup = 'https://n8n.boxxautomations.space/webhook/boxx-lead'
  assert.equal(await webhookWhenSanity(async () => { throw new Error('Unauthorized') }), backup, 'Sanity refuses the read')
  assert.equal(await webhookWhenSanity(async () => null), backup, 'settings document missing')
  assert.equal(await webhookWhenSanity(async () => ({ n8nLeadWebhookUrl: 'https://n8n.test/x' })), 'https://n8n.test/x', 'Sanity still wins when it answers')

  // Public reads never carry a token: an expired one makes Sanity refuse everything.
  process.env.SANITY_API_TOKEN = 'expired'
  let config
  b.loader({ '@sanity/client': { createClient: (c) => { config = c } } })('sanity/client.ts')
  assert.ok(!('token' in config) || config.token === undefined, 'no token on public reads')

  console.log('sanity outage: all checks passed')
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
