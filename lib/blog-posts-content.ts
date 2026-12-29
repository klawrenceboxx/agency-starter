// Posts about making content, in Kaleel's own words (first one Dec 29, 2026, from his Doc).
// Short posts: intro, steps, pictures, nothing else. No quick answer, tables or FAQ on purpose.
// Don't reword, pad or add sections for SEO: he asked for as few words as possible.
import type { Post } from './blog-posts'

export const CONTENT_POSTS: Post[] = [
  {
    slug: 'find-a-format-that-gets-more-views',
    metaTitle: 'How to Find a Format That Gets You More Views',
    metaDescription:
      'Find a video that blew up in your niche, reverse engineer it, and make it yours. Seven short steps, with real Instagram Reels as examples.',
    h1: 'How to find a format that gets you more views',
    intro: 'Find a video that blew up in your niche, reverse engineer it, and make it yours.',
    published: '2026-12-29',
    updated: '2026-12-29',
    sections: [
      {
        h: '1. Find the outlier',
        p: [
          'Scroll the reels of people you follow in your niche, ideally with 10K to 100K followers. If most of their videos get around 10K and one hits hundreds of thousands, that’s your outlier.',
        ],
        images: [
          {
            src: '/blog/format/charles-hush-reel.webp',
            alt: "Charles's Reels page with the HUSH poster reel circled in red, 1.6M views",
            width: 1441,
            height: 964,
          },
        ],
      },
      {
        h: '2. Check it wasn’t boosted',
        p: ['If likes are under 1% of views, they may have paid for ads. Skip it.'],
      },
      {
        h: '3. Find others using the same format',
        p: [
          'The more examples, the better. I found this one on two more pages. It beat Niki’s usual numbers. For Pierre it didn’t, so it’s never a guarantee.',
        ],
        images: [
          {
            src: '/blog/format/niki-bloom-reel.webp',
            alt: "Niki's Reels page with the BLOOM poster reel circled in red, 228K views",
            width: 1451,
            height: 1073,
          },
          {
            src: '/blog/format/pierre-samba-reel.webp',
            alt: "Pierre's Reels page with the SAMBA poster reel circled in red, 17.8K views",
            width: 1451,
            height: 962,
          },
        ],
      },
      {
        h: '4. Reverse engineer it, shot by shot',
        p: [
          'Claude can do it, but you’ll learn more doing it yourself. Here, the design stops people and the steps keep them watching.',
        ],
      },
      {
        h: '5. Make it yours',
        p: ['Put in your own content and add a little extra sauce.'],
      },
      {
        h: '6. Iterate in trial reels until you figure it out',
        p: ['My early ones got 1.6K to 4K. Then this one hit 27K.'],
        images: [
          {
            src: '/blog/format/kaleel-hush-reel.webp',
            alt: "Kaleel's Reels page showing eight poster reels from 1,660 to 27K views, with the HUSH reel circled in red",
            width: 1451,
            height: 1068,
          },
        ],
      },
      {
        h: '7. Spam it until it stops working',
        p: ['Then go find the next one.'],
      },
    ],
    bridge: "Getting views but not customers? Get a [free website audit](/audit). I'll tell you what I'd fix first.",
  },
]
