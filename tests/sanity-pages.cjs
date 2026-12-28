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

  // 2. No white text: these pages sit on the site's normal background, which is white in light mode.
  for (const [page, args] of Object.entries(PAGES)) {
    await show(args)
    const classes = [...document.querySelectorAll('#root *')].flatMap((el) => [...el.classList])
    assert.deepEqual(classes.filter((c) => c === 'text-white' || c === 'prose-invert'), [], page)
    assert.match(b.text(), /Test title/)
  }

  // 3. Every colour variable the pages and Tailwind use is really defined.
  const css = fs.readFileSync(path.join(ROOT, 'app/globals.css'), 'utf8')
  const files = ['tailwind.config.ts', ...['app', 'components'].flatMap((dir) => fs.readdirSync(path.join(ROOT, dir), { recursive: true }).filter((f) => /\.(tsx|jsx|css)$/.test(f)).map((f) => path.join(dir, f)))]
  const used = new Set(files.flatMap((f) => [...fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/var\((--color-[a-z-]+)\)/g)].map((m) => m[1])))
  assert.ok(used.size > 0)
  for (const name of used) assert.ok(new RegExp(`\\s${name}:`).test(css), `${name} is used but never defined`)

  // 4. The header is fixed and ends 76px down. Nothing on these pages may start under it (Tailwind: 1 step = 4px).
  for (const [page, args] of Object.entries(PAGES)) {
    await show(args)
    const top = Number(document.querySelector('#root > div').className.match(/(?:^|\s)p[ty]-(\d+)/)?.[1]) * 4
    assert.ok(top >= 76 + 24, `${page} starts ${top}px down`)
  }

  console.log('sanity pages: all checks passed')
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })
