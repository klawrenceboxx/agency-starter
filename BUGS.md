# Bugs: boxxautomations.space

Checked 2026-12-27 against `main` at `dfd1144`, on a production build, with every outside call blocked or mocked.
Nothing was submitted to the live site. Every bug below was reproduced. Guesses are listed separately at the end.

**How form failures were tested:** a local production build in Chrome, with the n8n webhooks replaced by a fake that
answers `ok`, HTTP 500, HTTP 400, `{ok:false}`, a non-JSON page, offline, or never. "Live validator" means the code of the live
n8n node, read on 2026-12-27 and run locally.

| # | Severity | Bug | Status |
|---|---|---|---|
| 1 | Critical | PDF signup fails on 5 of 11 guides | Half fixed: visitors now get the PDF on the page. **Live n8n still needs the five guides added** |
| 2 | High | `/card` loses the email after two failed sends and says "You're in" | Fixed |
| 3 | High | Audit form hangs forever if n8n doesn't answer | Fixed |
| 4 | High | Audit form accepts websites n8n rejects, then blames the connection | Fixed |
| 5 | High | One failed Sanity read turns off the audit form site-wide | Fixed |
| 6 | High | "Book a Free Call" goes to a dead Calendly link on 5 pages | Fixed |
| 7 | High | White text on a white page on 6 pages | Fixed |
| 8 | High | "Get Your Free Audit" is purple on purple on 12 pages | Fixed |
| 9 | High | Private review feedback is thrown away | Fixed. Delivery still needs `RESEND_API_KEY` in Vercel |
| 42 | High | Deploys fail at random, so merged fixes may never go live | Fixed |
| 10-24 | Medium | See below | Listed |
| 25-41 | Low | See below | Listed |

**Still to do by hand for bug 1:** in n8n, open "BOXX - Guide Delivery", open the **Config** node, and replace its code with the Config code
from `n8n/workflows/5-boxx-guide-delivery.json` on this branch. Until then those five forms offer the PDF on the page but can't email it.
Emails refused so far should be in the CRM sheet's **Error Log** tab, marked `unknown_guide`.

**Tests:** `npm test` covers every fix. Each new test was also run against the old code to confirm it fails there.

---

## Critical

### 1. PDF signup fails for every visitor on 5 of 11 guides
Guides 008, 009, 011, 012 and 013.
- **Steps:** open `/guides/five-art-styles`, enter a valid email, tick the box, press "Send me the PDF".
- **Expected:** the PDF is emailed and the lead is saved.
- **Actual:** the live workflow "BOXX - Guide Delivery" only knows guides 002 to 007, so it answers `400 {"ok":false,"errors":["unknown_guide"]}`. The visitor sees "That didn't send. Check your connection and try again." Retrying never works and no PDF link is offered.
- **Where:** Config node of the live workflow (last updated 2026-12-05); `components/guides/GuidePdfForm.tsx`. The repo's own copy, `n8n/workflows/5-boxx-guide-delivery.json`, is also missing guide 013.
- **Also:** if the webhook never answers, the form shows "Sending…" forever (checked for 65 s).

## High

### 2. `/card` loses the email after two failed sends and says "You're in"
- **Steps:** open `/card?via=nfc`, enter a name and email, press "Get my card" twice while the webhook fails (any failure mode).
- **Expected:** the email is kept and sent later, or the visitor is told.
- **Actual:** "You're in, Sam." The email isn't stored anywhere, nothing retries, and the form never shows again on that phone.
- **Where:** `components/card/CardGate.tsx`

### 3. Audit form hangs forever if n8n doesn't answer
- **Steps:** fill in the audit form and send while the webhook never responds.
- **Expected:** it gives up, says so, and lets the visitor retry.
- **Actual:** "Submitting…" for as long as we watched (95 s). Close, Back, Escape and the backdrop are all disabled. Reloading is the only way out and wipes everything they typed. None of the form's failure messages offers another way to reach Kaleel.
- **Where:** `components/audit/AuditModal.jsx`

### 4. Audit form accepts websites n8n rejects, then blames the connection
- **Steps:** in the audit form enter `example.com and example.ca` (or `www.example`, `example.com.`, `https://https://example.com`, `example.com (new site)`) and send.
- **Expected:** the website field is flagged.
- **Actual:** the live validator answers `400 invalid_website` and the visitor sees "Check your connection and try again." It can never succeed. 19 of 53 website values tried were stuck this way. The same happens with a name like `<J` and an email over 254 characters.
- **Where:** `components/audit/BoxxAuditForm.jsx`, `components/audit/AuditModal.jsx`

### 5. One failed Sanity read turns off the audit form site-wide
- **Steps:** run the production build while Sanity refuses the request, wait 60 s, open `/audit` twice.
- **Expected:** the form keeps working.
- **Actual:** the page is rebuilt with no webhook address. Visitors fill in all three steps, then see "The audit form is temporarily unavailable", and nothing is sent.
- **Where:** `app/layout.tsx` (`getSettings()` returns `{}` on any error and there is no fallback address), `sanity/client.ts` (sends a token on public reads, so a bad token breaks every read).

### 6. "Book a Free Call" goes to a dead Calendly link on 5 pages
- **Steps:** open `/services/ai-automation-builds` and press "Book a Free Call".
- **Expected:** a booking page.
- **Actual:** Calendly says "This Calendly URL is not valid." The link comes from the old Sanity setting (`/30min`). The only event type in the account is `/discovery-call`.
- **Pages:** `/services/ai-automation-builds`, `/services/crm-email-marketing`, `/services/nextjs-sanity-websites`, `/case-studies/fast-website-with-lead-capture`, `/case-studies/lead-response-automation`

### 7. White text on a white page on 6 pages
- **Steps:** open `/case-studies` in light mode.
- **Expected:** readable headings.
- **Actual:** the page title, card titles, "Challenge" and "Solution" text and closing headings are `#fff` on `#fff` (contrast 1.00). The button has no background. These templates still use colour variables that the September redesign removed.
- **Pages:** `/case-studies`, both case studies, and the 3 service pages in bug 6.

### 8. "Get Your Free Audit" is purple on purple on 12 pages
- **Steps:** open any blog post and scroll to the button.
- **Expected:** white text on purple.
- **Actual:** `#7a10c4` on `#9c16f4`, contrast 1.42 (4.5 is the minimum). The general link colour wins over the button's.
- **Pages:** all 11 blog posts and `/partners`. Draft PR #31 has the same fix.

### 9. Private review feedback is thrown away
- **Steps:** open `/review`, choose 2 stars, type feedback, press Submit.
- **Expected:** the feedback reaches Kaleel, or the visitor is told it didn't.
- **Actual:** production has no delivery set up, so the server answers `202 {"ok":false}`. The page ignores that and goes straight to Google. The feedback isn't logged anywhere.
- **Where:** `components/ReviewForm.tsx`, `app/api/review/route.ts`

---

### 42. Deploys fail at random
- **What happens:** every build downloaded the Inter font from Google. When Google's reply is odd, the build stops with `Cannot read properties of null (reading '1')` in `next/font`. A failed deploy of `main` leaves the old site live.
- **Seen:** the first Vercel preview of this branch, then again on a local build of the same code. At least 2 of about 25 builds on 2026-12-27.
- **Fix:** the same font file now sits in `app/fonts/`. All 49 pages were already using only that one file. Text looks the same; arrows move by less than a pixel.
- **Test:** `tests/font-local.cjs`

## Medium (listed, not fixed unless it says so)

| # | Bug | How to see it | Where |
|---|---|---|---|
| 10 | **Fixed with bug 2.** "Skip for now" during a slow send throws the visitor back to the form | `/card`, submit with a hanging webhook, tap Skip, wait 8 s | `components/card/CardGate.tsx` |
| 11 | Enter does nothing on step 2 of the audit form | Fill in the fields and press Enter | `components/audit/BoxxAuditForm.jsx` |
| 12 | No audit button between 721 and 860 px wide on many pages | `/services` at 768 px | `app/globals.css` (header hides at 860, sticky button starts at 720) |
| 13 | Typed details vanish if the audit popup is closed by accident | Fill in, press Escape, reopen | `components/audit/AuditModal.jsx` |
| 14 | Audit requests from blog links are recorded as business-card leads | Click a text link to `/audit` in a post: `source` is `networking` | `components/audit/AuditModal.jsx` |
| 15 | Home page title and description are the old "AI Automation Agency" text | View source of `/` | Sanity `siteSettings.metaTitle` and `metaDescription` |
| 16 | Three old service pages are in the sitemap, have no links to them, and push a call instead of the audit | `/services/ai-automation-builds` | Sanity content, `app/sitemap.ts` |
| 17 | No share image on 35 of 45 sitemap pages | View source of `/` or any post: no `og:image` | `app/layout.tsx`, `app/blog/[slug]/page.tsx` |
| 18 | No favicon | `/favicon.ico` returns 404 | `app/` |
| 19 | `/studio` can be indexed, and the site header covers its top | `/studio` has `index, follow` | `app/robots.ts`, `app/studio`, `components/SiteChrome.jsx` |
| 20 | Header logo and menu icon are white on white at the top of 12 pages | `/privacy`, `/terms`, `/review`, `/earnit/privacy`, 404, plus the 6 in bug 7 | `components/Header.tsx` |
| 21 | Mobile menu: Escape and tapping outside don't close it, the page scrolls behind it, Tab skips it | Open the menu at 390 px | `components/Header.tsx` |
| 22 | Focus is lost after a successful audit request, and the `/review` Submit button does nothing (with no message) until a rating is picked | Keyboard only; `/review` with no rating | `components/audit/AuditModal.jsx`, `components/ReviewForm.tsx` |
| 23 | `/earnit/privacy` has no styling, and guides 011 and 012 are squashed on `/guides` | Open both on a phone | `app/earnit/privacy/page.tsx`, `app/guides/guides.module.css` |
| 24 | Broken links given to readers: guide 008's PDF page 2, and guide 007's React Bits link | Click them | `scripts/build-guide-pdf.js:93`, `content/guides/ten-react-bits-backgrounds.json:41` |
| 43 | **Fixed 2026-12-28.** A failed lead isn't kept for retry when the browser's storage is full, or when the visitor sends a corrected copy while the old one is being retried. They still saw that it didn't send | `tests/send-lead.cjs` repeats both | `lib/send-lead.ts` |
| 44 | **Fixed 2026-12-28.** The hosting cost post throws React errors #425, #418 and #423. Cloudflare hides the example email address in the text before React starts, so it only shows on the live site | `/blog/website-hosting-cost-canada`, console. Test: `tests/blog-emails.cjs` | `lib/blog-posts-hosting.ts` |
| 45 | **Fixed 2026-12-28.** The fixed header covers the top of the case study pages and three service pages, including part of the "All Services" and "All Case Studies" links | `/case-studies` at any width. Test: `tests/sanity-pages.cjs` | `app/case-studies`, `app/services/[slug]` |

## Low (listed, not fixed)

| # | Bug |
|---|---|
| 25 | Hero video keeps playing with "reduce motion" on, and has no pause button or captions |
| 26 | The `/guides/...#pdf` jump hides its heading under the header (10 guides) |
| 27 | Page tops sit tight under the header on local service pages, posts and the calculator |
| 28 | Sticky mobile button can cover the item you've tabbed to |
| 29 | Low contrast on `/services` bottom links (2.5 to 3.6), `/audit` "Tap here" (3.5) and eyebrow labels (2.9, in PR #31) |
| 30 | `/earnit/privacy` scrolls sideways at 320 px; the home "Next.js + e-commerce" label is cut at 320 px |
| 31 | No skip link; text links in posts and `/partners` have no underline |
| 32 | `/card` shows no form or contact info with JavaScript off |
| 33 | The card's Website tile always says `utm_medium=nfc`, even for QR visitors |
| 34 | Calculator says "Fill in all four boxes" when a box holds `0`, `2k` or `1500 CAD` |
| 35 | Unknown short links drop their tags (`/g/010?utm_source=ig`) |
| 36 | Guide 013's clips are cropped so text is cut; its PDF lacks the Accent Studio link; guide 011 has no "More free guides" |
| 37 | Leak Report says "Start with checks 1, 2 and 4" while "Fix first" can list 1, 2 and 3 |
| 38 | SMS-only consent sends an empty `consent_text`; long ad URLs cut `first_touch` into broken JSON |
| 39 | `/api/subscribe` answers `success: true` while saving nothing (no page uses it) and crashes on bad JSON |
| 40 | Browser Back with the audit popup open changes the page underneath |
| 41 | Incomplete video data for search on 4 guides; `/audit` and `/review` have no `h1`; four titles are over 65 characters; the 404 page is bare |

## Not reproduced

- Whether a browser ever autofills the hidden `company` field, which would make n8n reject a real person.
- Whether "Save contact" opens straight into Contacts on a real iPhone.
- Emails like `john@example.con` pass every check and would bounce.

## Checked and fine

- `/hub` returns 404. It isn't on `main` or live.
- `/practice/spin` is `noindex, nofollow`, isn't in the sitemap and isn't linked. Its API refuses every request without the key.
- No broken internal links or images, no console errors, no hydration warnings, correct 404s, correct canonicals.
- Short links, copy buttons, downloads, the vCard and calculator maths all work.
- Double clicks send one request, and `generate_lead` fires once and only on success.
