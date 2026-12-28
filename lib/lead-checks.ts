// The same checks the live n8n workflow "BOXX - Lead Intake" runs ("Validate & normalize" node).
// If the form accepts something n8n refuses, the lead bounces. tests/audit-form-checks.cjs compares the two.

const clean = (s: string) => s.replace(/[\u0000-\u001f\u007f<>]/g, '').trim()

export function isName(value: string) {
  return clean(value).slice(0, 100).length >= 2
}

export function isEmail(value: string) {
  const email = clean(value)
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
}

export function isWebsite(value: string) {
  const site = clean(value).toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '').slice(0, 200)
  return /^[^\s./]+(\.[^\s./]+)+(\/\S*)?$/.test(site)
}
