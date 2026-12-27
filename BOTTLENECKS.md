# Bottlenecks: boxxautomations.space

Measured 2026-12-27 on a production build of `fix/bug-pass-2026-12-27`, served locally on one Windows laptop.
Lighthouse 13 mobile, median of 5 runs (3 for the wider survey). Google and Clarity scripts were loaded, but their reporting was
blocked so tests don't show up in the real stats. Live numbers are plain page requests to the live site.

## Before

| Page | Score | LCP | Blocking time | CLS | JavaScript | Page weight |
|---|---|---|---|---|---|---|
| Home | 99 | 0.98 s | 139 ms | 0.003 | 505 KB | 2,576 KB |
| `/services/web-design-vaughan` | 99 | 0.91 s | 95 ms | 0 | 507 KB | 589 KB |
| `/guides/five-art-styles` | 100 | 0.91 s | 62 ms | 0 | 516 KB | 1,087 KB |
| **`/card`** | **86** | **4.14 s** | 73 ms | 0.001 | 496 KB | 586 KB |

- **Slowest page:** `/card`. The other 13 pages measured score 91 to 100.
- **Server response, live:** about 0.07 s for cached pages, 0.13 to 0.31 s when a page is being refreshed.
- **Build time:** 83.1 s (clean, median of 3).
- **Flame graph of `/card`:** [docs/perf/flame-card-before.svg](docs/perf/flame-card-before.svg)

## Ranked

| # | Bottleneck | Measured | Status |
|---|---|---|---|
| 1 | The `/card` form only appears after all the JavaScript has run | Form shows at 3.8 s on a slow phone; the name above it shows at 1.2 s | Open |
| 2 | "Save contact" is rebuilt instead of stored | Live: 0.70 to 1.04 s when not cached, 0.07 s when cached. The cache lasts an hour, so most taps are uncached | Open |
| 3 | Every page sends code that never runs | 173 KB of 278 KB: PostHog 116 KB (no key set) and Sanity's editing tools 57 KB | Open |
| 4 | Guide images are sent far larger than shown | `/guides` 942 KB of images, `/guides/ten-react-bits-backgrounds` 563 KB, `/guides/five-art-styles` 472 KB | Open |
| 5 | Unused files in `public/` | 65.6 MB of 77 MB, including the 47.6 MB video. Slows clones and deploys, not visitors | Open |
| 6 | Google tag and Clarity | 922 of 1,658 ms of script time on `/card` | Listed |
| 7 | Home page video | 1,885 KB, 73% of the page | Listed |
| 8 | Home page background animation | Keeps the main thread 21 to 27% busy when idle, against 9 to 10% elsewhere (4x slowdown) | Listed |

## Could not measure

- **Real INP.** It needs real visitors. Lab stand-in, tap to response at 4x slowdown: open audit form 216 ms, open menu 168 ms, `/card` button 40 ms, guide PDF checkbox 360 ms.
- **Smoothness on a real phone.** Tests ran without a graphics card, which makes scrolling look worse than it is.
- **Build time on Vercel.** Only the local build was timed.
