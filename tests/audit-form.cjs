const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const { JSDOM } = require('jsdom')
const babel = require('@babel/core')
const dom = new JSDOM('<div id="root"></div>', { url: 'https://boxxautomations.space/audit' })
Object.assign(global, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true })
const React = require('react')
const { act } = React
const { createRoot } = require('react-dom/client')
const { flushSync } = require('react-dom')
let modalOpen = true
const context = { useAuditModal: () => ({ open: modalOpen, closeModal: () => { modalOpen = false } }) }
const ts = require('typescript')
const config = { CALENDLY_URL: 'https://calendly.com/kaleellawrenceboxx/discovery-call', LINKEDIN_URL: '#', SPOTS_OPEN: 2, TOTAL_SPOTS: 5 }
// Bare /audit (the business-card QR code) carries no tags, so source stays "networking".
const events = []
const analytics = { track: (name, params) => events.push({ name, params }) }
const attribution = { tagsFromUrl: () => ({}), attributionPayload: () => ({ resource: '', channel: '', dlv: '', utm_source: '', utm_medium: '', utm_campaign: '', utm_content: '', first_touch: '' }) }
function load(file) {
  const code = babel.transformSync(fs.readFileSync(file, 'utf8'), { presets: ['@babel/preset-react'], plugins: ['@babel/plugin-transform-modules-commonjs'] }).code
  const mod = { exports: {} }
  vm.runInNewContext(code, { React, module: mod, exports: mod.exports, require: name => name === 'react' ? React : name === './BoxxAuditForm' ? { default: load('components/audit/BoxxAuditForm.jsx'), __esModule: true } : name === 'next/link' ? (({children,...props}) => React.createElement('a', props, children)) : name.includes('AuditModalContext') ? context : name.includes('attribution') ? attribution : name.includes('analytics') ? analytics : name.includes('send-lead') ? libModule('lib/send-lead.ts') : name.includes('lead-checks') ? libModule('lib/lead-checks.ts') : config, document, window, fetch: (...args) => global.fetch(...args), setTimeout, clearTimeout, Date })
  return mod.exports.default
}
function libModule(file) {
  const mod = { exports: {} }
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText
  new Function('module', 'exports', 'require', 'localStorage', code)(mod, mod.exports, () => analytics, window.localStorage)
  return mod.exports
}
const Audit = load('components/audit/AuditModal.jsx')
const root = createRoot(document.getElementById('root'))
let checks = 0
function check(condition,label) { assert.ok(condition,label); checks++; console.log('PASS',label) }
async function render(inline=true,url='https://example.test/webhook') { modalOpen=true; await act(async()=>root.render(null)); await act(async()=>root.render(React.createElement(Audit,{inline,webhookUrl:url}))) }
async function click(prefix) { const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim().includes(prefix)); assert.ok(b,prefix); await act(async()=>b.click()) }
async function fill(key,value) {
  const input=document.querySelector(`[name="${key}"]`)
  await act(async()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(input,value); input.dispatchEvent(new window.Event('input',{bubbles:true}))})
}
async function details(values={}) { for(const [k,v] of Object.entries({fullName:'BOXX QA',email:'qa@example.com',website:'example.com',phone:'4165551234',...values})) await fill(k,v); await click('Continue') }
async function start(service='My website',inline=true,url) { await render(inline,url); await click(service); await click('Continue') }
async function ready(service='My website',inline=true) { await start(service,inline); await details(inline?{}:{phone:''}) }
;(async()=>{
  // Flush the click update before the browser default action, matching the reported race.
  for (const inline of [true,false]) {
    let requests=0, payload, acknowledge;
    global.fetch=async(u,o)=>{requests++;payload=JSON.parse(o.body);return new Promise(resolve=>{acknowledge=resolve})};
    await start('My website',inline);
    check(requests===0&&document.body.textContent.includes('Where should I send your free audit?'),'First Continue advances without sending or showing success');
    await click('Continue');
    check(requests===0&&document.querySelector('[role="alert"]'),'Intermediate step validates without sending');
    await act(async()=>{document.querySelector('[name="email_marketing_consent"]').click();document.querySelector('[name="sms_marketing_consent"]').click()});
    const flushClick = () => flushSync(()=>{});
    document.addEventListener('click',flushClick);
    try { await details(); } finally { document.removeEventListener('click',flushClick); }
    check(requests===0&&document.body.textContent.includes('What budget would you be comfortable with?'),'Continue cannot submit when React flushes before browser default action');
    check(!document.querySelector('.audit-submit-spinner')&&!document.querySelector('.done'),'No loading or success before final submission');
    await click('Just exploring');
    check(requests===0,'Choosing budget does not submit');
    await click('Send My Free Audit');
    check(requests===1&&payload.budget==='just-exploring'&&payload.email_marketing_consent===true&&payload.sms_marketing_consent===true,'Only final Submit sends the complete budget and consent payload');
    check(document.querySelector('.audit-submit-spinner')&&!document.querySelector('.done'),'Loading waits for webhook acknowledgement');
    await act(async()=>acknowledge({ok:true,json:async()=>({ok:true})}));
    check(document.querySelector('.done'),'Success follows explicit successful webhook acknowledgement');
  }
  await render(); check(document.body.textContent.includes('What would you like to improve?')&&!document.querySelector('input'),'Service comes first'); await click('Continue'); check(document.querySelector('[role="alert"]'),'Service required')
  await start(); check(document.querySelector('input[type="checkbox"]').checked===false,'Consent starts unchecked'); check(document.querySelectorAll('input[type="checkbox"]').length===2,'Separate SMS consent available'); await details({fullName:'',email:'',website:'',phone:''}); check(document.querySelectorAll('[aria-invalid="true"]').length===3,'Audit requires name, email and website; phone optional')
  for(const [k,v] of [['fullName','X'],['email','bad'],['website','bad'],['phone','123']]) {await start();await details({[k]:v});check(document.querySelector(`[name="${k}"]`).getAttribute('aria-invalid')==='true',`${k} validates`)}
  await ready(); await click('Back'); check(document.querySelector('[name="fullName"]').value==='BOXX QA','Back preserves contact values'); await click('Back');check(document.querySelector('[aria-pressed="true"]').textContent.includes('My website'),'Back preserves service');await click('Continue');await click('Continue');check(document.body.textContent.includes('Optional'),'Budget optional')
  for(const [service,services,path] of [['My website',['website'],'website'],['My email follow-ups',['emails'],'emails'],['Both website',['website','emails'],'both']]){
    await ready(service);let payload;global.fetch=async(url,opts)=>{check(url==='https://example.test/webhook','Existing handler URL');payload=JSON.parse(opts.body);return{ok:true,json:async()=>({ok:true})}};await click('Send My Free Audit');check(document.body.textContent.includes("You're in, BOXX."),'Existing success state');assert.deepEqual(payload.services,services);check(payload.path===path,'Routing preserved');check(payload.budget===''&&payload.source==='networking','Optional budget and source preserved');check(payload.consent===false&&payload.consent_text==='','Unchecked consent preserved');check(payload.email_marketing_consent===false&&payload.sms_marketing_consent===false,'Explicit unchecked consent booleans')
  }
  for(const [label,value] of [['Under $1,000','under-1000'],['$1,000\u2013$2,500','1000-2500'],['$2,500+','2500-plus'],['Just exploring','just-exploring']]) {await ready();await click(label);let p;global.fetch=async(u,o)=>{p=JSON.parse(o.body);return{ok:true,json:async()=>({ok:true})}};await click('Send My Free Audit');check(p.budget===value,`${label} maps to backend`)}
  await ready();await click('Under $1,000');await click('Under $1,000');check(!document.querySelector('[aria-pressed="true"]'),'Budget can be cleared')
  await start();await act(async()=>document.querySelector('input[type="checkbox"]').click());await details();await click('Back');check(document.querySelector('input[type="checkbox"]').checked,'Consent survives Back');await click('Continue');let p;global.fetch=async(u,o)=>{p=JSON.parse(o.body);return{ok:true,json:async()=>({ok:true})}};await click('Send My Free Audit');check(p.consent===true&&p.consent_text==='Yes, email me my audit follow-ups and occasional tips from BOXX Automations. I can unsubscribe at any time.','Consent wording unchanged')
  for (const [emailConsent, smsConsent] of [[false,false],[true,false],[false,true],[true,true]]) {
    await start();
    const boxes = [...document.querySelectorAll('input[type="checkbox"]')];
    check(boxes.every(box => !box.checked), 'Both consents default unchecked');
    if (emailConsent) await act(async()=>boxes[0].click());
    if (smsConsent) await act(async()=>boxes[1].closest('label').click());
    check(boxes[0].checked===emailConsent&&boxes[1].checked===smsConsent,'Consent selections independent');
    await details({phone:''});
    await click('Back');
    check(document.querySelector('[name="sms_marketing_consent"]').checked===smsConsent,'SMS consent survives Back');
    await click('Continue');
    let payload;
    global.fetch=async(u,o)=>{payload=JSON.parse(o.body);return{ok:true,json:async()=>({ok:true})}};
    await click('Send My Free Audit');
    check(payload.email_marketing_consent===emailConsent&&payload.sms_marketing_consent===smsConsent,'All consent combinations reach webhook');
    check(payload.consent===emailConsent&&payload.phone==='','Legacy consent preserved and phone optional');
    check(document.querySelector('.done'),'Submission succeeds with optional consent');
  }
  for (const [phone, expected] of [['(416) 555-1234','+14165551234'],['1 416 555 1234','+14165551234'],['+44 20 7183 8750','+442071838750'],['4165551234 ext 25','4165551234 ext 25']]) {
    await start(); await details({phone});
    let payload;
    global.fetch=async(u,o)=>{payload=JSON.parse(o.body);return{ok:true,json:async()=>({ok:true})}};
    await click('Send My Free Audit');
    check(payload.phone===expected,'Phone normalization preserves contact and formats recognized numbers');
    check(payload.email_marketing_consent===false&&payload.sms_marketing_consent===false,'Phone supplied never implies consent');
  }
  for(const failure of ['network','http','validation','missing-ack']) {await ready();global.fetch=async()=>{if(failure==='network')throw Error('offline');return{ok:failure!=='http',json:async()=>failure==='missing-ack'?{}:({ok:false})}};await click('Send My Free Audit');check(document.querySelector('[role="alert"]')&&!document.querySelector('.done'),`${failure} fails without success`);check(![...document.querySelectorAll('button')].find(e=>e.textContent.startsWith('Send My')).disabled,'Retry enabled');global.fetch=async()=>({ok:true,json:async()=>({ok:true})});await click('Send My Free Audit');check(document.querySelector('.done'),'Retry succeeds after failure')}
  await start('My website',true,'');await details();await click('Send My Free Audit');check(document.body.textContent.includes('temporarily unavailable'),'Missing webhook fails closed')
  await ready();let resolve,count=0;global.fetch=()=>{count++;return new Promise(r=>resolve=r)};const button=[...document.querySelectorAll('button')].find(e=>e.textContent.startsWith('Send My'));await act(async()=>{button.click();button.click();button.form.requestSubmit();button.form.dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}))});check(count===1&&button.disabled,'Double-clicks and repeated form/implicit submissions blocked');check(button.textContent==='Submitting…'&&button.querySelector('.audit-submit-spinner')&&button.getAttribute('aria-busy')==='true','Loading text, spinner and busy state visible');check([...document.querySelectorAll('button')].find(e=>e.textContent.includes('Back')).disabled,'Back disabled while sending');await act(async()=>resolve({ok:true,json:async()=>({ok:true})}))
  await start('My email follow-ups',false);
  check(document.querySelectorAll('input[type="checkbox"]').length===2,'Homepage popup shows both consent checkboxes');
  check([...document.querySelectorAll('input[type="checkbox"]')].every(box=>!box.checked),'Popup consent defaults unchecked');
  await act(async()=>document.querySelector('[name="sms_marketing_consent"]').click());
  await details({phone:''});
  global.fetch=async(u,o)=>{p=JSON.parse(o.body);return{ok:true,json:async()=>({ok:true})}};
  await click('Send My Free Audit');
  check(p.sms_marketing_consent===true&&p.email_marketing_consent===false,'Popup submits independently selected SMS consent');
  await ready('My email follow-ups',false);global.fetch=async(u,o)=>{p=JSON.parse(o.body);return{ok:true,json:async()=>({ok:true})}};await click('Send My Free Audit');check(p.phone===''&&p.source===window.location.href,'Homepage phone optional and source unchanged');check(document.querySelector('[role="dialog"]')&&document.querySelector('.m-close'),'Homepage modal retained')
  // Verify the synchronous lock remains closed even if a successful handler leaves the form mounted.
  await act(async()=>root.render(null));
  let standaloneCount=0;
  await act(async()=>root.render(React.createElement(load('components/audit/BoxxAuditForm.jsx'),{phoneRequired:false,onSubmit:async()=>{standaloneCount++}})));
  await click('My website');await click('Continue');await details({phone:''});await click('Send My Free Audit');
  const completedForm=document.querySelector('form');
  await act(async()=>{completedForm.requestSubmit();completedForm.dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}))});
  check(standaloneCount===1&&document.querySelector('button[type="submit"]').disabled,'Successful submission stays locked until form unmounts');
  const leadEvents=events.filter(e=>e.name==='generate_lead');
  check(leadEvents.length>0&&leadEvents.every(e=>!JSON.stringify(e.params).match(/@|\+?\d{10}/)),'generate_lead fires on success and carries no email or phone');
  check(events.some(e=>e.name==='audit_step_view'&&e.params.step_number===1)&&events.some(e=>e.name==='audit_step_view'&&e.params.step_number===3),'audit_step_view fires for steps 1 and 3');
  await act(async()=>root.unmount());console.log(`${checks} checks passed`)
})().catch(e=>{console.error(e);process.exitCode=1})
