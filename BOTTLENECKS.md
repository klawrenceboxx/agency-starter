# Bottlenecks: boxxautomations.space

Measured 2026-12-27 on production builds, served locally on one Windows laptop. "Before" is the bug-fix pull request and "after" is
the speed one, so the two don't blur together. Lighthouse 13 mobile, median of 9 to 21 runs per page, switching between the two versions.
Google and Clarity scripts were loaded, but their reporting was blocked so tests don't show up in the real stats.

## Before and after

| Page | Score | LCP | JavaScript | Page weight | Blocking time (noisy) |
|---|---|---|---|---|---|
| Home | 97 → 98 | 0.99 → 0.99 s | 505 → 332 KB | 2,575 → 2,402 KB | 189 → 173 ms |
| `/services/web-design-vaughan` | 100 → 100 | 0.77 → 0.76 s | 507 → 333 KB | 588 → 414 KB | 83 → 86 ms |
| `/guides/five-art-styles` | 100 → 100 | 0.91 → 0.92 s | 516 → 343 KB | 1,086 → 882 KB | 77 → 45 ms |
| **`/card`** | **86 → 100** | **4.10 → 0.91 s** | 496 → 323 KB | 584 → 412 KB | 72 → 70 ms |
| `/guides` | 100 → 99 | 0.91 → 0.92 s | 516 → 343 KB | **1,558 → 523 KB** | 72 → 106 ms |

**Blocking time: no proven change.** Single runs of the same page ranged from 37 to 447 ms, mostly Google's and Clarity's scripts.
`/guides` looked worse, so it was measured again with those scripts blocked: 168 → 88 ms over 11 runs. It isn't slower.

| Also | Before | After |
|---|---|---|
| "Save contact" file, first tap after a quiet spell | 0.90 s live (0.70 to 1.04, 3 tries) | 0.23 s (1 try), then 0.07 s, on a Vercel preview |
| Size of `public/` | 80.3 MB | 14.7 MB |
| Layout shift (CLS) | 0 to 0.003 | same |
| Cached page response, live | about 0.07 s | not changed |

**Flame graphs of the slowest page, `/card`:** [before](docs/perf/flame-card-before.svg), [after](docs/perf/flame-card-after.svg). Open them in a browser and hover for details.

## Is there a 10x?

Not across the site. Pages already scored 86 to 100 and most showed their main content in under a second. The 10x-sized wins were in two spots:
images on `/guides` (942 to 80 KB, 12x) and the "Save contact" file (0.90 to 0.07 s once stored, up to 13x). The `/card` form itself shows 4.5x sooner.

## Ranked

| # | Bottleneck | Measured | Result |
|---|---|---|---|
| 1 | The `/card` form only appeared after all the JavaScript had run | 3.0 s in a throttled browser; the name above it showed at 0.9 s | **Fixed.** 0.98 s |
| 2 | "Save contact" was rebuilt instead of stored | 0.90 s when not cached. The cache lasted an hour, so most taps were uncached | **Fixed.** Built at deploy time, same bytes |
| 3 | Every page sent code that never runs | 173 KB of 278 KB: PostHog 116 KB (no key set), Sanity's editing tools 57 KB | **Fixed.** A third less JavaScript to download on every page. No proven drop in processor time. PostHog still loads if a key is added |
| 4 | Guide covers sent far larger than shown | 942 KB of images on `/guides` | **Fixed.** 80 KB |
| 5 | Unused files in `public/` | 65.6 MB in 6 files, including the 47.6 MB video. Nothing links to them | **Removed.** Doesn't speed up visitors or deploys; it's tidying |
| 6 | Google tag and Clarity | More than half of the script time on `/card` | **Not changed.** Loading them later would miss people who leave quickly |
| 7 | Home page video | 1,885 KB, 78% of the page | **Not changed.** Smaller means lower quality, so it needs your eye |
| 8 | Opening the audit form | 250 to 480 ms on a slow phone; Google's "good" is under 200 | **No safe fix found.** The time goes on laying out the form |
| 9 | Home page background animation | 2 to 3x the idle work of other pages, still light | **Not changed.** Same look needs the same drawing |

## Tried and dropped

- **Smaller video posters on guides:** saved 8 to 10%, under the 10% bar.
- **Removing the blur behind the audit form:** 256 to 240 ms over 15 runs, 6%, and it changes the look.

## Checked and fine

- **Fonts:** one 48 KB file, loaded early. Five weights cost nothing extra.
- **Sanity:** pages are stored and refreshed every 60 seconds, so visitors never wait for it.
- **Static pages:** everything that can be stored is. Only `/studio` and the API routes run per request.
- **Images elsewhere:** already resized. Live, 0.07 s when stored and 0.2 to 0.4 s the first time.
- **Scrolling:** about 4% of a phone's main thread on inner pages.

## Could not measure

- **Real INP.** It needs real visitors. In the lab, taps took the same time before and after (menu 184 and 192 ms, audit form 472 and 480 ms, 15 runs each).
- **Build time, reliably.** Before any changes it took 83 s (median of 3). Later the laptop ran short of memory and the same code took up to 220 s, so there's no fair local "after". On Vercel the build step took 60 s before and 54 s after, one run each, which is too close to call.
