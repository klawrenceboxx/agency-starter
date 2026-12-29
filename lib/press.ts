// Real press only. Newest first. Used by the homepage strip and /press.
export type PressItem = {
  outlet: string
  title: string
  url: string
  date: string // YYYY-MM-DD
  summary: string
  note?: string // shown on the homepage strip and on /press, for an outlet whose name could be mistaken for another
}

export const PRESS: PressItem[] = [
  {
    // Its footer says "Independently operated; not affiliated with any similarly named publication", so keep "Source" in the name and keep the note.
    outlet: 'New York Daily News Source',
    title: "Paying for Software and AI Features You Don't Need: 4 Experts on Cutting Overlap",
    url: 'https://newyork-dailynews.com/paying-for-software-ai-features-you-dont-need/',
    date: '2026-12-25',
    summary: 'Kaleel on replacing some monthly software with simple tools a small business builds for itself.',
    note: 'Independent news site, not affiliated with the New York Daily News.',
  },
  {
    outlet: 'PSEEDR',
    title: 'Which Part of Your Internal AI Tool Should You Still Own?',
    url: 'https://pseedr.com/enterprise/which-part-of-your-internal-ai-tool-should-you-still-own',
    date: '2026-10-30',
    summary: 'How Boxx Automations runs its lead follow-up on its own n8n server, and why Kaleel kept that build instead of switching to a simpler setup.',
  },
]
