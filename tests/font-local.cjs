// Builds must not download fonts: when Google's reply is odd, the deploy fails and fixes never reach the live site.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ROOT = path.join(__dirname, '..')

for (const dir of ['app', 'components']) for (const f of fs.readdirSync(path.join(ROOT, dir), { recursive: true })) {
  if (/\.(tsx?|jsx?|css)$/.test(f)) assert.doesNotMatch(fs.readFileSync(path.join(ROOT, dir, f), 'utf8'), /next\/font\/google|fonts\.googleapis\.com/, `${dir}/${f}`)
}
const font = fs.readFileSync(path.join(ROOT, 'app/fonts/inter-latin.woff2'))
assert.equal(font.subarray(0, 4).toString(), 'wOF2')
console.log('font: all checks passed')
