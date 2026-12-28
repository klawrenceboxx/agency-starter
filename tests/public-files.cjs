// Every file named in the site's code and content exists, and nothing huge is deployed by accident.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ROOT = path.join(__dirname, '..')

let checked = 0
for (const dir of ['app', 'components', 'lib', 'content']) for (const f of fs.readdirSync(path.join(ROOT, dir), { recursive: true })) {
  if (!/\.(tsx?|jsx?|css|json)$/.test(f)) continue
  const code = fs.readFileSync(path.join(ROOT, dir, f), 'utf8')
  for (const [, url] of code.matchAll(/["'(](\/[\w./-]+\.(?:png|jpe?g|webp|svg|mp4|pdf|zip|md|ico))["')]/g)) {
    checked++
    assert.ok(fs.existsSync(path.join(ROOT, 'public', url)) || fs.existsSync(path.join(ROOT, 'app', url)), `${dir}/${f} uses ${url}, which doesn't exist`)
  }
}
assert.ok(checked > 40)
for (const f of fs.readdirSync(path.join(ROOT, 'public'), { recursive: true })) {
  const { size } = fs.statSync(path.join(ROOT, 'public', f))
  assert.ok(size < 5e6, `public/${f} is ${Math.round(size / 1e6)} MB. Compress it first`)
}
console.log(`public files: all checks passed (${checked} links)`)
