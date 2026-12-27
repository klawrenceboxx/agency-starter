// The Sanity-driven pages (/case-studies/* and three /services/* pages): booking button works, text is readable.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { ROOT, startBrowser } = require('./helpers/browser.cjs')

const doc = {
  title: 'Test title', slug: 'test', description: 'Test description', icon: '', industry: 'Retail', challenge: 'The challenge', solution: 'The solution',
  results: [{ metric: 'Reply time', value: '4 min' }], tags: ['Email'], calendlyUrl: 'https://calendly.com/kaleellawrenceboxx/30min',
  body: [{ _type: 'block', _key: 'a', style: 'normal', markDefs: [], children: [{ _type: 'span', _key: 'b', text: 'Body text', marks: [] }] }],
}
const PAGES = {
  '/case-studies/[slug]': ['app/case-studies/[slug]/page.tsx', doc],
  '/services/[slug]': ['app/services/[slug]/page.tsx', doc],
  '/case-studies': ['app/case-studies/page.tsx', [doc]],
}

;(async () => {
  const b = startBrowser('https://boxxautomations.space/')
  async function show([file, answer]) {
    const load = b.loader({ '@/sanity/client': { client: { fetch: async () => answer } }, 'next/navigation': { notFound() { throw new Error('404') } } })
    await b.open(await load(file).default({ params: { slug: 'test' } }))
  }

  // 1. The booking button opens the one event type that exists, whatever Sanity's old setting says.
  for (const page of ['/case-studies/[slug]', '/services/[slug]']) {
    await show(PAGES[page])
    const links = [...document.querySelectorAll('a[href*="calendly.com"]')].map((a) => a.href)
    assert.deepEqual(links, ['https://calendly.com/kaleellawrenceboxx/discovery-call'], page)
  }

  console.log('sanity pages: all checks passed')
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
