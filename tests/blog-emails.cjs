// Cloudflare rewrites every email address in the page text ("[email protected]") before React starts,
// which makes React throw away the page and draw it again. So posts must not spell one out.
const assert = require('node:assert/strict')
const { startBrowser } = require('./helpers/browser.cjs')

const { POSTS } = startBrowser('https://boxxautomations.space/').loader()('lib/blog-posts.ts')
assert.ok(POSTS.length > 0)
const found = POSTS.flatMap((p) => (JSON.stringify(p).match(/[\w.%+-]+@[\w-]+\.[a-z]{2,}/gi) || []).map((email) => `${p.slug}: ${email}`))
assert.deepEqual(found, [])
console.log('blog emails: all checks passed')
process.exit(0)
