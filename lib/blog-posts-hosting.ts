// Website hosting cost post (Dec 28, 2026). Same locked template and rules as lib/blog-posts.ts.
// Why: Search Console (Nov 28 to Dec 26, 2026) shows the site at position 8.2 for "website hosting cost" with no page of its own.
// Pricing rule: every price was opened at its source on Dec 28, 2026 and is in CAD, before tax. Re-check all of them before each update.
// Host prices move often. "Regular" is the renewal or list price the host shows, "first term" is the sale price.
import type { Post } from './blog-posts'

const AUDIT = '/audit'
const IDEA = 'https://ideamarketing.ca/how-much-does-a-website-cost-in-canada/'
const GODADDY = 'https://www.godaddy.com/resources/ca/launch/how-much-does-it-cost-to-build-a-website-in-canada'
const HOLLER = 'https://hollerdigital.com/insights/how-much-does-hosting-a-website-cost-in-canada/'
const WHC = 'https://whc.ca/canadian-web-hosting'
const WHC_WP = 'https://whc.ca/managed-wordpress-hosting/'
const WHC_DOMAIN = 'https://whc.ca/domain-names/search'
const WHC_EMAIL = 'https://whc.ca/business-email'
const HOSTINGER = 'https://www.hostinger.com/ca/web-hosting'
const WEBNAMES = 'https://www.webnames.ca/hosting/web-hosting'
const OVH = 'https://www.ovhcloud.com/en-ca/domains/tld/ca/'
const GANDI = 'https://www.gandi.net/en-CA/domain/tld/ca'
const SHOPIFY = 'https://www.shopify.com/ca/pricing'
const OPC = 'https://www.priv.gc.ca/en/privacy-topics/airports-and-borders/gl_dab_090127/'

export const HOSTING_POSTS: Post[] = [
  {
    slug: 'website-hosting-cost-canada',
    metaTitle: 'Website Hosting Cost in Canada: 2027 Monthly Price Guide',
    metaDescription:
      'Basic website hosting in Canada costs about $4 to $6 a month at first, then $10 to $24 at the regular price. See costs by type, plus domain and email.',
    h1: 'How much does website hosting cost in Canada?',
    quickAnswer:
      'Basic website hosting in Canada costs about $4 to $6 a month on a first-term sale, then about $10 to $24 a month at the regular price. A .ca domain adds about $15 a year. Wix, Squarespace and Shopify include hosting in their plans. If someone looks after the site for you, budget $50 to $600 a month more.',
    proofLine:
      "I'm Kaleel Lawrence-Boxx. I build websites for small businesses from Vaughan, and what it costs to keep one online is worth knowing before you build it. Every price below was checked at its source in December 2026, in Canadian dollars and before tax.",
    published: '2026-12-28',
    updated: '2026-12-28',
    mainTable: {
      caption: 'Website hosting cost per month in Canada, by type (CAD)',
      head: ['Type of hosting', 'First-term price', 'Regular price', 'Good fit if'],
      rows: [
        ['Basic shared hosting', '$3.89 to $5.59', '$9.99 to $23.69', 'You have a small site for a service business'],
        ['WordPress hosting', '$3.99 to $11.99', '$11.99 to $28.50', 'Your site runs on WordPress'],
        ['Website builder plan', 'Varies', 'About $14 to $28', 'You want to build it yourself'],
        ['Shopify Basic', 'Varies', '$37 paid yearly, $49 paid monthly', 'You sell products online'],
        ['Virtual private server (VPS)', 'Varies', '$20 to $100', 'You have a developer to run it'],
        ['WordPress looked after for you', 'Varies', '$125 to $400', 'You want updates, backups and help included'],
        ['Your own server', 'Varies', '$100 to $500+', 'You have a very busy site'],
      ],
      note: `Sources: [Web Hosting Canada](${WHC}) and its [WordPress plans](${WHC_WP}), [Hostinger Canada](${HOSTINGER}), [GoDaddy Canada](${GODADDY}), [Shopify Canada](${SHOPIFY}) and [Holler Digital](${HOLLER}), checked December 2026. The lowest first-term prices need you to pay for three or four years up front.`,
    },
    midCta: "Paying for a website every month and not sure it's bringing in customers? I'll check it for free and tell you what I'd fix first.",
    sections: [
      {
        h: 'Why does hosting cost more when it renews?',
        answer:
          'Hosts put the first term on sale, then charge the regular price when it ends. At the hosts below, the regular price is about two and a half to four times the sale price, apart from one that charges the same price from day one. Before you buy, look for the word "renews" and use that number in your budget.',
        table: {
          caption: 'First-term price vs regular price at three hosts (CAD per month)',
          head: ['Plan', 'First term', 'Regular price', 'What to know'],
          rows: [
            ['Web Hosting Canada Go', '$3.89', '$9.99', 'One website and one email account'],
            ['Web Hosting Canada Pro', '$3.92', '$14.99', 'Includes a domain for the first year'],
            ['Hostinger Premium', '$4.19', '$15.39', '$201.12 up front for 48 months'],
            ['Hostinger Unlimited', '$5.59', '$23.69', '$268.32 up front for 48 months'],
            ['Webnames.ca Value', '$13.00', '$13.00', 'Same price at renewal, security certificate costs extra'],
          ],
          note: `Sources: [Web Hosting Canada](${WHC}), [Hostinger Canada](${HOSTINGER}) and [Webnames.ca](${WEBNAMES}), checked December 28, 2026.`,
        },
        after: [
          "Here's how that plays out. Hostinger's Premium plan costs $201.12 for the first four years. Then it renews at $15.39 a month, which is $184.68 for one year. So year five costs almost as much as the first four put together.",
          "That isn't a trick. The renewal price is on the page. It's just easy to miss when the sale price is the one in big numbers.",
        ],
      },
      {
        h: 'What does a website cost per month in total?',
        answer:
          'A small business website costs about $11 to $17 a month to keep online if you look after it yourself. A Shopify store costs about $38 to $50. Paying an agency to look after the site adds $50 to $600 a month.',
        table: {
          caption: 'What three common setups cost to run (CAD, regular prices, before tax)',
          head: ['Setup', "What's in it", 'Per year', 'Per month'],
          rows: [
            ['Small site you look after', 'Basic hosting and a .ca domain', '$135 to $200', '$11 to $17'],
            ['Small site an agency looks after', 'The same, plus a maintenance plan', '$735 to $7,400', '$61 to $617'],
            ['Shopify store', 'Shopify Basic and a .ca domain', '$459 to $603', '$38 to $50'],
          ],
          note: `My math, using regular prices from [Web Hosting Canada](${WHC}), [Hostinger Canada](${HOSTINGER}) and [Shopify Canada](${SHOPIFY}), a $14.99 .ca domain, and maintenance prices from [Idea Marketing](${IDEA}). Card fees and paid apps are extra.`,
        },
        after: [
          'This is the cost to keep a site running, not to build it. For build prices, see [how much a website costs in Canada](/blog/how-much-does-a-website-cost-in-canada).',
        ],
      },
      {
        h: 'How much does a domain name cost in Canada?',
        answer:
          'A .ca domain costs about $10 to $14 for the first year and usually about $15 a year after that. Check the renewal price before you buy, because one seller charges more than four times as much as another for the same kind of name.',
        table: {
          caption: 'What a .ca domain costs at three sellers (CAD)',
          head: ['Seller', 'First year', 'Each year after'],
          rows: [
            ['OVHcloud', '$9.99', '$14.99'],
            ['Web Hosting Canada', '$10.99', '$14.99'],
            ['Gandi', '$14.29', '$63.57'],
          ],
          note: `Sources: [OVHcloud](${OVH}), [Web Hosting Canada](${WHC_DOMAIN}) and [Gandi](${GANDI}), checked December 2026. A .com at Web Hosting Canada is $16.99, then $21.99 a year.`,
        },
        after: [
          'Buy the domain in your own name, with your own email address. If a designer or an old employee owns it, they control your website address, and getting it back is no fun.',
          'A "free" domain with hosting is usually free for the first year only. After that you pay the regular yearly price.',
        ],
      },
      {
        h: 'How much does business email cost?',
        answer:
          "Some hosting plans include email at your own domain. If yours doesn't, Web Hosting Canada sells up to 10 addresses from $5.49 a month, with a regular price of $7.49.",
        p: [
          `Check what your plan gives you before you pay twice. [Web Hosting Canada's](${WHC}) Go plan includes one email account. [Hostinger's](${HOSTINGER}) plans include mailboxes, but only free for the first year. Web Hosting Canada also sells [email on its own](${WHC_EMAIL}).`,
          "An address like hello@yourbusiness.ca looks more trustworthy on a quote than a free one. It's one of the cheapest upgrades a small business can make.",
        ],
      },
      {
        h: 'Do you have to pay for an SSL certificate?',
        answer:
          'Usually not. An SSL certificate puts the padlock and "https" in your web address. Many hosts include one for free, so check before you buy one on its own.',
        p: [
          `[Web Hosting Canada](${WHC}) and [Hostinger](${HOSTINGER}) both include one. At [Webnames.ca](${WEBNAMES}) it costs extra. [Idea Marketing](${IDEA}) puts paid ones at $10 to $100 or more a year.`,
          "You do need one. Without it, browsers can warn visitors that your site isn't secure, which is a hard thing to talk your way out of.",
        ],
      },
      {
        h: 'Do Wix, Squarespace and Shopify include hosting?',
        answer:
          'Yes. Hosting is part of the plan on all three, so you never buy it separately. You only add a domain, and sometimes email and apps.',
        p: [
          `[GoDaddy Canada](${GODADDY}) puts a typical website builder at $170 to $336 a year, or about $14 to $28 a month. [Shopify Canada](${SHOPIFY}) lists its Basic plan at $37 a month paid yearly, or $49 paid monthly.`,
          "That can look like more than basic hosting. But you're also paying for someone else to handle updates and security. Not sure which one suits you? I compared [Wix, Squarespace, Shopify and WordPress](/blog/wix-vs-squarespace-vs-shopify-vs-wordpress).",
        ],
      },
      {
        h: 'How much does website maintenance cost?',
        answer:
          'Looking after a website yourself costs about $15 to $100 a month in tools, plus your time. A small agency charges $50 to $600 a month, and a large one $300 to $1,200 or more.',
        p: [
          `Those ranges come from [Idea Marketing's Canadian price guide](${IDEA}). The gap is wide because "maintenance" can mean almost anything, so ask what you get each month.`,
        ],
        items: [
          'Who updates the software, and how often?',
          'Are backups included, and has anyone tested one?',
          'How many small text or photo changes do I get?',
          'How fast do you reply if the site goes down?',
          'Can I leave at any time and take my site with me?',
        ],
        after: [
          "A simple five-page site that rarely changes may not need a monthly plan at all. If you're paying for one now, ask for a list of what was done last month. A short silence is also an answer.",
        ],
      },
      {
        h: 'Do you need a host with servers in Canada?',
        answer:
          "Most small businesses don't have to. Canada's federal privacy law doesn't ban sending personal information to another country. But you stay responsible for it, and you should tell people it may be processed abroad.",
        p: [
          `That comes from the [Privacy Commissioner of Canada](${OPC}). Some provinces and fields, such as health care, have their own rules, so check yours first.`,
          'A Canadian host can still make sense if your customers ask where their information is kept. Web Hosting Canada, for one, says its servers are in Canada.',
        ],
      },
      {
        h: 'How do you choose a hosting plan?',
        answer: 'Compare the regular price, not the sale price. Then check five things before you pay.',
        ordered: true,
        items: [
          '**The renewal price.** Write down what you pay in the year after the sale ends.',
          '**What you pay today.** A $4 monthly price can mean a $200 bill at checkout.',
          "**What's included.** Look for a security certificate, backups and email.",
          '**Help.** See if you can reach a person, and at what hours.',
          '**Leaving.** Make sure you can move your site and your domain to another company.',
        ],
        after: [
          "Not technical? Start with a basic plan that includes backups and a security certificate. You can move up later. Most small business sites don't need the biggest plan, whatever the comparison table's highlighted column says.",
        ],
      },
    ],
    field: {
      h: "What better hosting won't fix",
      answer:
        "Hosting keeps your site online. It doesn't make people call. In October 2026, I reviewed the homepages of 10 Vaughan Chamber of Commerce member businesses, and only 1 of the 10 scored full marks for answering doubts about price, process or guarantees near its main button.",
      p: [
        "Half had nothing on any of the three. No hosting plan changes that. If your site is online and loads fine but the phone is quiet, the words and the buttons are a better place to look than the server.",
        'You can run the same checks on your own site with my [website checklist](/blog/website-conversion-checklist-small-business).',
      ],
    },
    faq: [
      {
        q: 'How much does it cost to host a website per year in Canada?',
        a: `About $120 to $285 a year for basic hosting at the regular price, going by [Web Hosting Canada](${WHC}) and [Hostinger](${HOSTINGER}). Add about $15 for a .ca domain. The first term is often much cheaper.`,
      },
      {
        q: 'Can I host a website for free?',
        a: "Yes, but it's rarely right for a business. Free website builder plans usually show the builder's own branding and don't let you use your own domain name. Basic hosting at the regular price starts around $10 a month.",
      },
      {
        q: 'What is the difference between a domain and hosting?',
        a: 'A domain is your address, like yourbusiness.ca. Hosting is the space where your website lives. You need both. You can buy them from the same company or from two different ones.',
      },
      {
        q: 'Is it cheaper to pay for hosting monthly or yearly?',
        a: 'Paying for a longer term is usually cheaper per month, but you pay it all up front. If you are not sure about a host, a shorter term costs more per month and is easier to walk away from.',
      },
      {
        q: 'Do I pay tax on website hosting in Ontario?',
        a: 'Usually, yes. HST in Ontario is 13%, so a $184.68 yearly plan becomes $208.69. The prices in this guide are before tax. If your business is registered for HST, ask your accountant about claiming it back.',
      },
      {
        q: 'Does my web designer include hosting?',
        a: "Ask before you sign, because it varies. On my own projects, hosting is separate from the build fee. Whoever you hire, make sure the hosting and domain accounts are in your name. Here's [what else to ask a web designer](/blog/how-to-choose-a-web-designer).",
      },
      {
        q: 'Does hosting affect my Google ranking?',
        a: "It can play a small part, because a very slow site or one that keeps going down is bad for visitors. For most small businesses, clear pages that answer what people search for matter more. See [what SEO costs in Canada](/blog/how-much-does-seo-cost-in-canada).",
      },
    ],
    bridge: `Paying to keep a website online that isn't bringing you customers? Get a [free website audit](${AUDIT}). I'll show you where visitors leave and what I'd fix first.`,
    next: 'how-much-does-a-website-cost-in-canada',
  },
]
