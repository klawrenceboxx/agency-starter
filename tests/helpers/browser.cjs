// Runs the site's real components in a fake browser (jsdom), with every network call faked.
const fs = require('node:fs')
const path = require('node:path')
const { JSDOM } = require('jsdom')
const ts = require('typescript')

const ROOT = path.join(__dirname, '..', '..')

function startBrowser(url) {
  const dom = new JSDOM('<div id="root"></div>', { url })
  Object.assign(global, {
    window: dom.window, document: dom.window.document, localStorage: dom.window.localStorage, Event: dom.window.Event,
    IS_REACT_ACT_ENVIRONMENT: true,
  })
  const React = require('react')
  const { act } = React
  const { createRoot } = require('react-dom/client')
  const container = document.getElementById('root')
  let root = createRoot(container)
  const events = []
  window.gtag = (...args) => events.push(args.slice(1))

  // Loads a source file (and what it imports) fresh, like opening the page.
  const styles = new Proxy({}, { get: (_, name) => (name === '__esModule' ? false : String(name)) })
  function loader(stubs = {}) {
    const cache = {}
    const base = {
      react: React,
      'next/link': { __esModule: true, default: ({ children, ...props }) => React.createElement('a', props, children) },
      'posthog-js': { __esModule: true, default: { __loaded: false } },
      ...stubs,
    }
    function load(file) {
      if (cache[file]) return cache[file].exports
      const mod = (cache[file] = { exports: {} })
      const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
        fileName: file,
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React, esModuleInterop: true, allowJs: true },
      }).outputText
      const requireFrom = (name) => {
        if (name in base) return base[name]
        if (name.endsWith('.css')) return styles
        if (!name.startsWith('@/') && !name.startsWith('.')) return require(name)
        const target = name.startsWith('@/') ? path.join(ROOT, name.slice(2)) : path.join(path.dirname(file), name)
        const found = ['', '.ts', '.tsx', '.js', '.jsx'].map((e) => target + e).find((f) => fs.existsSync(f) && fs.statSync(f).isFile())
        return load(found)
      }
      new Function('React', 'module', 'exports', 'require', js)(React, mod, mod.exports, requireFrom)
      return mod.exports
    }
    return (name) => load(path.join(ROOT, name))
  }

  const text = () => container.textContent
  const settle = () => act(async () => { for (let i = 0; i < 5; i++) await new Promise((r) => setImmediate(r)) })
  return {
    React, act, events, loader, text, settle,
    async open(element) { await act(async () => { root.unmount(); root = createRoot(container); root.render(element) }) },
    async type(selector, value) {
      const el = container.querySelector(selector)
      const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement : window.HTMLInputElement
      await act(async () => {
        Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, value)
        el.dispatchEvent(new window.Event('input', { bubbles: true }))
      })
    },
    async click(label) {
      const el = [...container.querySelectorAll('button, a, input[type="checkbox"]')].find((e) => (e.textContent || e.name || e.type).includes(label))
      if (!el) throw new Error(`No button "${label}" in: ${text()}`)
      await act(async () => el.click())
      await settle()
    },
  }
}

const reply = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => { if (typeof body === 'string') throw new SyntaxError('not JSON'); return body } })

// Every way a webhook can let a visitor down.
const FAILURES = {
  'HTTP 500': async () => reply(500, { message: 'Error in workflow' }),
  'ok:false': async () => reply(200, { ok: false }),
  'an HTML page': async () => reply(200, '<html>'),
  offline: async () => { throw new TypeError('Failed to fetch') },
}

module.exports = { ROOT, startBrowser, reply, FAILURES }
