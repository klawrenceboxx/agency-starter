// Kaleel's private tools, shown on /hub. Add a line here when a new tool ships.
export type HubTool = {
  name: string
  description: string
  href: string
  group: 'Create' | 'Practice' | 'Website'
}

export const HUB_TOOLS: HubTool[] = [
  {
    name: 'Accent Studio',
    description: 'Accent-colour hero templates, video designs and member files.',
    href: 'https://studio.boxxautomations.space',
    group: 'Create',
  },
  {
    name: 'Animations',
    description: 'The viral animation rebuilds and their maker pages.',
    href: 'https://studio.boxxautomations.space/animations/',
    group: 'Create',
  },
  {
    name: 'Design editor',
    description: 'The Accent Studio browser editor and your local designs.',
    href: 'https://editor.boxxautomations.space',
    group: 'Create',
  },
  {
    name: 'Inspiration library',
    description: 'Saved inspiration you can drop into a design.',
    href: 'https://editor.boxxautomations.space/inspiration',
    group: 'Create',
  },
  {
    name: 'Cloud files',
    description: 'Editor files saved to your account, with history and sharing.',
    href: 'https://editor.boxxautomations.space/files',
    group: 'Create',
  },
  {
    name: 'SPIN call practice',
    description: 'Role-play sales calls with AI prospects, then get a SPIN debrief.',
    href: '/practice/spin',
    group: 'Practice',
  },
  {
    name: 'Site content (Sanity)',
    description: 'Edit services, case studies and site settings.',
    href: '/studio',
    group: 'Website',
  },
  {
    name: 'Business card',
    description: 'Your tap-to-share card for networking events.',
    href: '/card',
    group: 'Website',
  },
  {
    name: 'Free guides',
    description: 'The public guide pages from your reels.',
    href: '/guides',
    group: 'Website',
  },
  {
    name: 'Missed-lead calculator',
    description: 'The public lead-cost calculator.',
    href: '/tools/missed-lead-calculator',
    group: 'Website',
  },
]
