// "Get Your Free Audit" must stay white on purple wherever it sits. Inside posts, the link colour used to win.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { JSDOM } = require('jsdom')

const css = fs.readFileSync(path.join(__dirname, '../app/globals.css'), 'utf8').replace(/^\uFEFF?(@tailwind[^;]+;\s*)+/, '')
const blocks = ['local-block', 'post-proof', 'post-answer', 'post-bridge', 'post-next', 'post-author']
const { window } = new JSDOM(`<style>${css}</style>${blocks.map((b) => `<div class="${b}"><a class="btn btn-primary" href="/audit">Get Your Free Audit</a></div>`).join('')}`)
for (const block of blocks) {
  const { color } = window.getComputedStyle(window.document.querySelector(`.${block} a`))
  assert.ok(['#fff', 'rgb(255, 255, 255)'].includes(color), `button text in .${block} is ${color}, not white`)
}
console.log('button colour: all checks passed')
