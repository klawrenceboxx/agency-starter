// Batch 3 blog posts (Oct 30, 2026): the Klaviyo cluster. Same locked template and rules as lib/blog-posts.ts.
// Keyword targets from Semrush Canada database, October 2026 (volume / KD), per the SEO Data sheet keyword bank.
// Pricing rule: no number appears here unless it links to a source. Since late 2026 Klaviyo's own page has a price
// calculator with a CAD switch (needs a real browser, a crawler only sees the free plan). Re-check all prices before each update.
// Canadian prices are the ones Klaviyo's page shows. Never convert with today's exchange rate, because it moves.
import type { Post } from './blog-posts'

const AUDIT = '/audit'
const EMAIL = '/services/email-marketing-automation'
const KLAVIYO_PRICING = 'https://www.klaviyo.com/pricing'
const OPTIMIZE = 'https://www.emailoptimize.com/blog/klaviyo-pricing'
const OMNISEND_PRICING = 'https://www.omnisend.com/pricing/'
const MAILCHIMP_PRICING = 'https://mailchimp.com/pricing/marketing/'

export const KLAVIYO_POSTS: Post[] = [
  {
    // primary: "klaviyo pricing" (480, KD 26)
    // cluster: "klaviyo vs mailchimp" (50, KD 32), "klaviyo vs omnisend" (20)
    // Dec 28 2026 pass: 265 views, position 15.7, 1 click. "klaviyo pricing" sits at 7.8 and "klaviyo canada" at 12.5.
    // Klaviyo's page now has a price calculator with a CAD switch, so this post leads with Canadian prices.
    slug: 'klaviyo-pricing',
    metaTitle: 'Klaviyo Pricing in Canada (2027): CAD Cost by List Size',
    metaDescription:
      'Klaviyo costs CA$30 a month for 500 contacts, CA$89 for 2,500 and CA$223 for 10,000. See every list size in CAD and USD, texting costs and ways to save.',
    h1: 'Klaviyo pricing in Canada: what you really pay at every list size',
    quickAnswer:
      "Klaviyo is free for up to 250 active profiles and 500 emails a month. In Canada, the paid email plan costs CA$29.70 a month for 500 profiles (US$20), CA$89.09 for 2,500 (US$60) and CA$222.74 for 10,000 (US$150). Your price goes up with the size of your list.",
    proofLine:
      "I build email follow-up in Klaviyo for online stores and service businesses. The prices below come from Klaviyo's own price calculator, set to Canadian dollars on December 28, 2026, so they are what a Canadian business sees.",
    published: '2026-10-30',
    updated: '2026-12-28',
    mainTable: {
      caption: 'Klaviyo email plan price per month by list size',
      head: ['Active profiles', 'In Canadian dollars', 'In US dollars', 'Emails you can send'],
      rows: [
        ['Up to 250', 'Free', 'Free', '500'],
        ['Up to 500', 'CA$30', 'US$20', '5,000'],
        ['Up to 1,000', 'CA$45', 'US$30', '10,000'],
        ['Up to 1,500', 'CA$67', 'US$45', '15,000'],
        ['Up to 2,500', 'CA$89', 'US$60', '25,000'],
        ['Up to 5,000', 'CA$148', 'US$100', '50,000'],
        ['Up to 10,000', 'CA$223', 'US$150', '100,000'],
        ['Up to 15,000', 'CA$520', 'US$350', '150,000'],
        ['Up to 25,000', 'CA$594', 'US$400', '250,000'],
        ['Up to 50,000', 'CA$1,069', 'US$720', '500,000'],
        ['Up to 100,000', 'CA$2,049', 'US$1,380', '1,000,000'],
      ],
      note: `Sources: [Klaviyo's pricing page](${KLAVIYO_PRICING}), read December 28, 2026, and the US price list from [Email Optimize](${OPTIMIZE}). Klaviyo showed CA$29.70, CA$89.09 and CA$222.74 for 500, 2,500 and 10,000 profiles. The other Canadian prices use that same rate, rounded, so check yours on Klaviyo's page.`,
    },
    midCta: "Paying for Klaviyo but not seeing sales from it? I'll check your signup form and your emails for free, and tell you what to fix first.",
    sections: [
      {
        h: 'Which Klaviyo plan do you need?',
        answer:
          'Most small businesses need the Free plan or the Email plan. The Marketing plan costs a little more and adds tools for social media, reviews and a customer page. Custom pricing starts above 150,000 profiles.',
        table: {
          caption: 'Klaviyo plans compared (December 2026)',
          head: ['Plan', 'Starting price', 'What you get'],
          rows: [
            ['Free', 'CA$0', 'Up to 250 profiles and 500 emails a month, plus a small text message allowance'],
            ['Email', 'CA$29.70 (US$20) for 500 profiles', '10 emails per profile each month, automations and signup forms'],
            ['Marketing', 'CA$37.12 (US$25) for 500 profiles', 'Everything in Email, plus social marketing, product reviews with no order limit, and Customer Hub'],
            ['Custom', 'Ask Klaviyo', 'More than 150,000 profiles or several brands'],
          ],
          note: `Source: [Klaviyo's pricing page](${KLAVIYO_PRICING}), December 28, 2026.`,
        },
        after: [
          'Not sure? Start with Email. You can move up later, and your first welcome email will not notice the difference.',
        ],
      },
      {
        h: 'Is Klaviyo free?',
        answer:
          'Yes, up to a point. The free plan covers up to 250 active profiles and 500 email sends a month. Go past either limit and you need a paid plan.',
        p: [
          `That's from [Klaviyo's pricing page](${KLAVIYO_PRICING}). It also lists US$5 of text messages a month. The page doesn't say the free plan ends after a set time.`,
          "Free is enough to test the tool and run a welcome email for a small list. [Omnisend's guide](https://www.omnisend.com/blog/klaviyo-vs-mailchimp/) says it lets you keep three automated messages live at once. It gets tight fast. 500 sends sounds like a lot until one welcome email plus one weekly update goes to 250 people. (Spoiler: that's already more than 1,000.)",
        ],
      },
      {
        h: 'What is an "active profile"?',
        answer:
          'An active profile is a contact you can market to. Klaviyo prices by how many of these you have, not by how many emails you send.',
        p: [
          `Klaviyo defines it as [any contact in your database that you can market to](${KLAVIYO_PRICING}). That means your price follows the size of your list, not how busy you are. Each paid plan also has a cap of 10 emails per profile each month.`,
          "Here's the part people miss: a bigger list raises your price even if you never email those people. A list full of people who never open, and a signup form that grabs everyone, can quietly push you up a tier. Store customers who never said yes to marketing can count too, so suppress the ones you will not email. Keep your list clean and you keep your bill lower.",
        ],
      },
      {
        h: 'How much does Klaviyo cost for a small business in Canada?',
        answer:
          'Most small businesses pay between nothing and about CA$148 a month. That covers lists up to 5,000 active profiles on the Email plan.',
        p: [
          'Look at the table at the top of this post. A store with 1,000 profiles pays about CA$45 a month. At 2,500 it is about CA$89. At 5,000 it is about CA$148.',
          "Watch the big jump after 10,000. The price goes from about CA$223 to about CA$520 at 15,000 profiles. If you're close to that line, clean your list first.",
        ],
      },
      {
        h: 'How much do text messages cost in Klaviyo in Canada?',
        answer:
          "A text to a Canadian number costs about US$0.018, compared with US$0.011 for a US number. Texts are billed on top of your email plan. For 1,000 texts a month to Canada, Klaviyo's calculator estimated US$30 a month.",
        p: [
          `Those are the toll-free number prices on [Klaviyo's page](${KLAVIYO_PRICING}) on December 28, 2026. Older guides talk about "credits". The page now shows a price per message.`,
          `Texts have their own consent rules too. [Klaviyo's CASL guide](https://help.klaviyo.com/hc/en-us/articles/4402385511579) says it requires explicit consent for SMS, so don't turn it on just because the button exists. If you're starting out, run email first.`,
        ],
      },
      {
        h: 'How do you keep your Klaviyo bill down?',
        answer:
          'Keep your active profiles clean. Remove people who never open, stop collecting contacts you will never email, and check your count before each billing date.',
        items: [
          'Remove or suppress people who have not opened in a long time',
          'Do not import old lists you do not have permission to email',
          'Use a signup form that asks for consent clearly (CASL needs it anyway)',
          'Check your profile count every month, because prices jump at set sizes',
          'Turn on automations before you pay for a bigger tier',
        ],
        after: [
          "That last one matters most. A paid plan with no automations switched on is a gym membership with a better logo.",
        ],
      },
      {
        h: 'Is Klaviyo worth the money?',
        answer:
          "It can be, if you run an online store and turn on the automations that make money: welcome, abandoned cart and post-purchase emails. If you only send one newsletter a month, a cheaper tool may do the job.",
        p: [
          `Not sure which fits you? Read the side-by-sides, with prices at the same list size: [Klaviyo vs Mailchimp](/blog/klaviyo-vs-mailchimp) and [Klaviyo vs Omnisend](/blog/klaviyo-vs-omnisend).`,
          'Running a Shopify store? Start with [abandoned cart emails](/blog/abandoned-cart-emails). They are usually the first automation worth paying for.',
        ],
      },
      {
        h: 'Can someone set up Klaviyo for you in Toronto or the GTA?',
        answer:
          'Yes. I set up Klaviyo for small businesses in Vaughan, Toronto and the rest of the GTA: signup forms with clear consent, a welcome email, and abandoned cart emails.',
        p: [
          `See what's included in my [email follow-up service](${EMAIL}), which has a 90-day money-back guarantee.`,
        ],
      },
    ],
    field: {
      h: 'How to work out your own Klaviyo price in 2 minutes',
      answer:
        "Open your Klaviyo account and find your number of active profiles, then match it to the table. That one number sets your bill.",
      p: [
        "If you haven't signed up yet, count the people who have agreed to hear from you: customers, newsletter signups and people who asked a question. That is your starting number. If you are not sure those people said yes, fix that first. In Canada, [CASL](/blog/email-marketing-for-small-business) needs consent before you send.",
        `Then open [Klaviyo's pricing page](${KLAVIYO_PRICING}), switch the currency to CAD at the top, and pick your list size. It takes less time than reading this sentence twice.`,
      ],
    },
    faq: [
      {
        q: 'How much is Klaviyo per month in Canada?',
        a: `It is free for up to 250 active profiles. The Email plan starts at CA$29.70 a month for 500 profiles, per [Klaviyo's pricing page](${KLAVIYO_PRICING}) on December 28, 2026.`,
      },
      {
        q: 'Can you pay for Klaviyo in Canadian dollars?',
        a: `Klaviyo's pricing page has a switch for Canadian dollars, and its sign-up link carries that choice. If you already have an account, check the currency on your billing page.`,
      },
      {
        q: 'Does Klaviyo charge by emails sent or by contacts?',
        a: `By active profiles, which means contacts you can market to, [per Klaviyo](${KLAVIYO_PRICING}). Each paid plan also caps your sends at 10 emails per profile each month, so 500 profiles comes with 5,000 emails.`,
      },
      {
        q: 'Is Klaviyo cheaper than Mailchimp?',
        a: 'At small sizes it is about the same as Mailchimp Standard, and dearer than Mailchimp Essentials. The [Klaviyo vs Mailchimp comparison](/blog/klaviyo-vs-mailchimp) has the prices side by side.',
      },
      {
        q: 'Does Klaviyo have a free trial?',
        a: `It has a free plan rather than a timed trial. [Klaviyo's page](${KLAVIYO_PRICING}) lists up to 250 active profiles and 500 sends a month.`,
      },
      {
        q: 'Did Klaviyo change how it counts profiles?',
        a: `Yes. [Retainful](https://www.retainful.com/blog/klaviyo-pricing) says billing changed on 18 February 2025, and [Omnisend](https://www.omnisend.com/blog/klaviyo-pricing/) explains that before then Klaviyo counted the profiles you emailed rather than all active profiles. Older price guides may not reflect that, so check your own count.`,
      },
      {
        q: 'Is Klaviyo available in Canada?',
        a: `Yes. [Capterra Canada](https://www.capterra.ca/software/156699/klaviyo) lists Canada as an available country, and Klaviyo's own page shows Canadian prices. CASL consent rules apply when you email Canadians.`,
      },
    ],
    bridge: `Already paying for Klaviyo and not sure it is earning its keep? Get a [free website audit](${AUDIT}). I'll check your signup, your forms and your follow-up, and tell you what I'd fix first.`,
    next: 'klaviyo-vs-mailchimp',
  },

  {
    // primary: "klaviyo vs mailchimp" (50, KD 32)
    // Dec 28 2026 pass: 109 views, position 36.4, 0 clicks. Added prices at the same list size and a feature table.
    slug: 'klaviyo-vs-mailchimp',
    metaTitle: 'Klaviyo vs Mailchimp (2027): Price at Every List Size',
    metaDescription:
      'Klaviyo vs Mailchimp compared: at 2,500 contacts Klaviyo is US$60 and Mailchimp US$45 to $60. See prices by list size, features, and which one to pick.',
    h1: 'Klaviyo vs Mailchimp: price, features and which one to pick',
    quickAnswer:
      "Pick Klaviyo if you run an online store and want emails that react to what shoppers do, like abandoned carts. Pick Mailchimp if you mostly send newsletters. They cost the same up to 5,000 contacts if you choose Mailchimp's Standard plan. After that, Mailchimp gets cheaper.",
    proofLine:
      "I mostly build in Klaviyo, so I'm biased toward it for stores. I've kept the numbers below to published prices, I've linked every one, and I say where Mailchimp wins.",
    published: '2026-10-30',
    updated: '2026-12-28',
    mainTable: {
      caption: 'Klaviyo vs Mailchimp price per month at the same list size (US dollars)',
      head: ['Contacts', 'Klaviyo Email', 'Mailchimp Essentials', 'Mailchimp Standard'],
      rows: [
        ['250', 'Free', 'Free plan', 'Free plan'],
        ['500', '$20', '$13', '$20'],
        ['1,500', '$45', '$26.50', '$45'],
        ['2,500', '$60', '$45', '$60'],
        ['5,000', '$100', '$75', '$100'],
        ['10,000', '$150', '$110', '$135'],
        ['25,000', '$400', '$270', '$310'],
        ['50,000', '$720', '$385', '$450'],
      ],
      note: `Prices from [Omnisend's comparison](https://www.omnisend.com/blog/klaviyo-vs-mailchimp/), accurate as of October 2026, before tax and discounts. Omnisend competes with both, so the Klaviyo prices were checked against [Klaviyo's page](${KLAVIYO_PRICING}). Mailchimp shows its prices as "for 12 months", so look up what you would pay after year one on [its pricing page](${MAILCHIMP_PRICING}). For Canadian dollars, see [Klaviyo pricing in Canada](/blog/klaviyo-pricing).`,
    },
    midCta: "The tool matters less than what you send. I'll check your signup form and follow-up for free, whichever one you use.",
    sections: [
      {
        h: 'What is the difference between Klaviyo and Mailchimp?',
        answer:
          "Klaviyo is built for online stores. It watches what shoppers do and sends emails that match. Mailchimp is a general email tool that suits newsletters and simple follow-ups for any kind of business.",
        table: {
          caption: 'Klaviyo vs Mailchimp features',
          head: ['', 'Klaviyo', 'Mailchimp'],
          rows: [
            ['Best for', 'Online stores', 'Newsletters and service businesses'],
            ['Free plan', '250 profiles, 500 emails a month', '250 contacts, 500 emails a month'],
            ['Automations', '3 live messages on Free, no step limit listed on Email', 'None on Free, 4 steps on Essentials, up to 200 steps on Standard'],
            ['Who you pay for', 'Everyone you can email', 'Every stored contact, even ones who unsubscribed, until you archive them'],
            ['Text messages', 'Yes, billed per message', 'Paid add-on, not on the free plan'],
          ],
          note: `Sources: [Klaviyo pricing](${KLAVIYO_PRICING}), [Mailchimp pricing](${MAILCHIMP_PRICING}) and [Omnisend's comparison](https://www.omnisend.com/blog/klaviyo-vs-mailchimp/).`,
        },
      },
      {
        h: 'Which is cheaper, Klaviyo or Mailchimp?',
        answer:
          "Mailchimp Essentials is cheaper at every size, but its automations stop at 4 steps. Compare Klaviyo with Mailchimp Standard and the price is the same up to 5,000 contacts. From 10,000 up, Mailchimp Standard costs less.",
        p: [
          "Two things can change that math. First, Mailchimp counts everyone you have stored, including people who unsubscribed, unless you archive them. Klaviyo leaves out people who unsubscribed. An old, messy list costs more in Mailchimp.",
          "Second, Mailchimp's page shows its prices for 12 months. Check month 13 before you commit. (Nothing ruins a good deal like a sequel.)",
          'A cheaper plan you do not use costs more than a pricier plan that makes sales.',
        ],
      },
      {
        h: 'Which is better for an online store?',
        answer:
          "Klaviyo. It connects to store platforms like Shopify and can send emails based on what shoppers do, like leaving a cart. That is why it is the one I set up most often for stores.",
        p: [
          'Mailchimp can work for a store too, especially a small one that mostly sends newsletters. If you want abandoned cart, welcome and post-purchase automations to carry the load, Klaviyo is the tool I would set up first.',
          'Start with this one: [abandoned cart emails, with subject lines you can copy](/blog/abandoned-cart-emails).',
        ],
      },
      {
        h: 'Which is better for a service business?',
        answer:
          'For a service business with a small list, either works. Choose the one you will actually switch on, and set up a welcome email and a follow-up for people who contact you.',
        p: [
          "A plumber, a tutor or a photographer doesn't need fancy store features. They need a signup box, a welcome email, and a nudge for people who asked a question and went quiet. One warning: Mailchimp's free plan has no automations, so that nudge needs a paid plan.",
          `The [email marketing for small business guide](/blog/email-marketing-for-small-business) shows the three emails to start with, and the Canadian consent rules.`,
        ],
      },
      {
        h: 'Can you switch from Mailchimp to Klaviyo later?',
        answer:
          'Yes. You export your contacts from one tool and import them into the other. The harder part is rebuilding your automations, so pick carefully and avoid switching every year.',
        ordered: true,
        items: [
          'Export your contacts, and keep the list of people who unsubscribed',
          'Import both, so nobody who said no gets an email',
          'Rebuild your welcome and abandoned cart emails first',
          'Move your signup forms, then turn the old ones off',
          'Cancel the old plan only after a week of both running',
        ],
        after: [
          `Switching tools mid-year is how a "quick afternoon job" turns into a three-week side quest. If you want it done for you, I set up [automated email follow-up](${EMAIL}) with a 90-day money-back guarantee.`,
        ],
      },
    ],
    field: {
      h: 'A 5-minute way to choose',
      answer:
        'Answer three questions: Do you sell products online? Do you want emails to react to what people do? Will you use texts? Three yeses points to Klaviyo. Mostly newsletters points to Mailchimp.',
      p: [
        "If you're torn, start on the free plan of the one that fits best and build a single welcome email. You'll learn more from one live email than from ten comparison tables.",
      ],
    },
    faq: [
      {
        q: 'Is Klaviyo better than Mailchimp?',
        a: 'For online stores that want emails triggered by what shoppers do, Klaviyo is the one I set up. For simple newsletters, Mailchimp is often enough. It depends on what you sell and what you will use.',
      },
      {
        q: 'Is Klaviyo more expensive than Mailchimp?',
        a: 'Compared with Mailchimp Standard, the price is the same up to 5,000 contacts, then Klaviyo costs more. At 10,000 contacts it is US$150 against US$135. At 50,000 it is US$720 against US$450.',
      },
      {
        q: 'Do Klaviyo and Mailchimp both have free plans?',
        a: `Yes. [Klaviyo's free plan](${KLAVIYO_PRICING}) covers up to 250 active profiles and 500 sends a month. [Mailchimp's free plan](${MAILCHIMP_PRICING}) is limited to 250 contacts and 500 sends a month, with a daily limit of 250.`,
      },
      {
        q: 'Does Mailchimp charge for unsubscribed contacts?',
        a: `Yes, unless you archive or delete them, per [Omnisend's comparison](https://www.omnisend.com/blog/klaviyo-vs-mailchimp/). Clean your list before you compare prices.`,
      },
      {
        q: 'Which one is easier for beginners?',
        a: 'Mailchimp is simpler for a plain newsletter. The tool matters less than the first email, though. Start with a welcome email, whichever one you pick, and build from there.',
      },
    ],
    bridge: `Not sure your email setup is catching the people who almost bought? Get a [free website audit](${AUDIT}). I'll show you where visitors slip away and what I'd fix first.`,
    next: 'klaviyo-vs-omnisend',
  },

  {
    // primary: "klaviyo vs omnisend" (20); Search Console shows people type "omnisend vs klaviyo" (104 views a month)
    // Dec 28 2026 pass: 158 views, position 25.8, 0 clicks. Old version said Omnisend's page hides the list size. It doesn't:
    // $11.20 and $41.30 are the 30% off prices for paying 3 months at once. Now compares the same list size.
    slug: 'klaviyo-vs-omnisend',
    metaTitle: 'Omnisend vs Klaviyo (2027): Price at Every List Size',
    metaDescription:
      'Omnisend vs Klaviyo compared at the same list size: US$44 vs US$60 at 2,500 contacts and US$132 vs US$150 at 10,000. Plus features and which to pick.',
    h1: 'Omnisend vs Klaviyo: price, features and which one to pick',
    quickAnswer:
      "Omnisend is cheaper. At 2,500 contacts its Standard plan is US$44 a month and Klaviyo is US$60. Klaviyo is stronger at sorting customers into groups and connects to more tools. Pick Omnisend for a small store on a tight budget. Pick Klaviyo if you plan to grow and will use the extra data.",
    proofLine:
      "I build in Klaviyo most often, so I'm not neutral. Most of the prices here come from Omnisend, which isn't neutral either, so they were checked against an independent review. Between the two of us, you should get a fair picture.",
    published: '2026-10-30',
    updated: '2026-12-28',
    mainTable: {
      caption: 'Omnisend vs Klaviyo price per month at the same list size (US dollars)',
      head: ['Contacts', 'Omnisend Standard', 'Omnisend Pro', 'Klaviyo Email'],
      rows: [
        ['250', 'Free plan', 'Free plan', 'Free'],
        ['500', '$16', 'Not listed', '$20'],
        ['1,000', '$20', '$59', '$30'],
        ['2,500', '$44', '$59', '$60'],
        ['5,000', '$81', '$90', '$100'],
        ['10,000', '$132', '$150', '$150'],
        ['20,000', '$265', '$375', '$375'],
        ['50,000', '$413', '$715', '$720'],
      ],
      note: `Prices from [Omnisend's comparison](https://www.omnisend.com/blog/omnisend-vs-klaviyo/) (August 2026), checked against [Style Factory's September 2026 review](https://www.stylefactoryproductions.com/blog/omnisend-vs-klaviyo) and [Klaviyo's page](${KLAVIYO_PRICING}). For Canadian dollars, see [Klaviyo pricing in Canada](/blog/klaviyo-pricing).`,
    },
    midCta: "Before you switch tools, check what your store is losing. I'll look at it for free and tell you what to fix first.",
    sections: [
      {
        h: 'What is the difference between Omnisend and Klaviyo?',
        answer:
          'Both are email and text tools built for online stores. Omnisend keeps things simple and costs less. Klaviyo gives you deeper customer data and more connections to other apps, and it costs more.',
        table: {
          caption: 'Omnisend vs Klaviyo features',
          head: ['', 'Omnisend', 'Klaviyo'],
          rows: [
            ['Free plan', '250 contacts, 500 emails a month', '250 profiles, 500 emails a month'],
            ['Emails you can send', '12 per contact on Standard, unlimited on Pro', '10 per profile'],
            ['Browser push messages', 'Included', 'Not included'],
            ['Live support', '24/7 chat and email on every plan', 'Email for the first 60 days on Free, weekday chat on paid plans'],
            ['Sorting customers into groups', 'By what they bought and did', 'The same, plus how much they are likely to spend'],
            ['Connections to other apps', '287', '402'],
            ['Help moving over', 'Free, takes about 5 days', 'No free service listed'],
          ],
          note: `Sources: [Omnisend's comparison](https://www.omnisend.com/blog/omnisend-vs-klaviyo/) and [Style Factory's review](https://www.stylefactoryproductions.com/blog/omnisend-vs-klaviyo).`,
        },
      },
      {
        h: 'Is Omnisend cheaper than Klaviyo?',
        answer:
          'Yes, on the Standard plan, at every list size in the table. The gap is about US$4 a month at 500 contacts, US$16 at 2,500 and US$18 at 10,000. Omnisend Pro costs about the same as Klaviyo from 2,500 contacts up.',
        p: [
          `You may see US$11.20 or US$41.30 on [Omnisend's pricing page](${OMNISEND_PRICING}). Those are the 30% off prices when you pay for three months at once. After that, the normal price applies.`,
          "Klaviyo's price also jumps, from US$150 at 10,000 to US$350 at 15,000. Omnisend Standard is US$207 at that size.",
          'Price is only half the picture. The cheaper tool is the one that makes you more than it costs.',
        ],
      },
      {
        h: 'Which is better for a Shopify store?',
        answer:
          'Both connect to Shopify and can run the emails that matter: welcome, abandoned cart and post-purchase. A small store that wants to be set up this weekend will like Omnisend. A store with lots of products and repeat buyers gets more from Klaviyo.',
        p: [
          "Whichever you choose, build the cart email first. Here are [abandoned cart subject lines and emails to copy](/blog/abandoned-cart-emails).",
        ],
      },
      {
        h: 'What should you compare besides price?',
        answer:
          'Compare the emails that make money: welcome, abandoned cart and post-purchase. Check how each tool connects to your store, how easy it is to build those emails, and what the reports show.',
        items: [
          'Does it connect to your store platform without a developer?',
          'Can you build a cart reminder in under an hour?',
          'Does it record consent so you stay CASL compliant?',
          'Can you see sales from each email?',
          'What does the plan cost at double your current list?',
          'Can you reach a real person when something breaks?',
        ],
        after: [
          "Test both free plans with one welcome email before you decide. It takes an afternoon and saves you from paying for the wrong tool for a year.",
        ],
      },
      {
        h: 'Which one would I pick?',
        answer:
          "For Shopify stores that plan to grow, I set up Klaviyo most often, mainly because I know it well and its customer data goes deeper. If your list is small and money is tight, Omnisend is worth a real trial.",
        p: [
          'That is my bias, said out loud. The best tool is the one with its automations switched on. Read [Klaviyo vs Mailchimp](/blog/klaviyo-vs-mailchimp) if Mailchimp is on your list too.',
        ],
      },
    ],
    field: {
      h: 'A fair test you can run this week',
      answer:
        'Open a free account on both. Build the same welcome email in each. Time yourself, and note which one felt clearer.',
      p: [
        "Then write down what each would cost at your list size today and at twice that size. That tiny spreadsheet beats any comparison post, including this one.",
      ],
    },
    faq: [
      {
        q: 'Is Omnisend better than Klaviyo?',
        a: 'For price and simple setup, Omnisend wins. For customer data and connections to other apps, Klaviyo wins. Small stores often do well on Omnisend, and growing stores tend to use more of Klaviyo.',
      },
      {
        q: 'How much is Omnisend per month?',
        a: 'Omnisend is free for 250 contacts. The Standard plan is US$16 a month for 500 contacts, US$44 for 2,500 and US$132 for 10,000. Pro starts at US$59 and includes unlimited emails.',
      },
      {
        q: 'Do both have a free plan?',
        a: `Yes. [Klaviyo](${KLAVIYO_PRICING}) and [Omnisend](${OMNISEND_PRICING}) both offer free plans with 500 emails a month and a list limit of 250.`,
      },
      {
        q: 'Can I move from Klaviyo to Omnisend, or the other way?',
        a: 'Yes. You export your contacts and import them into the new tool. Omnisend offers free help with moving. Rebuilding your automations takes longer than moving the list.',
      },
      {
        q: 'Do Omnisend and Klaviyo work in Canada?',
        a: 'Yes. Omnisend lists its prices in US dollars, while Klaviyo can show Canadian dollars. CASL consent rules apply to both when you email Canadians.',
      },
      {
        q: 'What about Mailchimp?',
        a: 'Mailchimp suits newsletters more than stores. See [Klaviyo vs Mailchimp](/blog/klaviyo-vs-mailchimp) for prices at the same list sizes.',
      },
    ],
    bridge: `Want a second opinion on your store's follow-up emails? Get a [free website audit](${AUDIT}). I'll show you where shoppers drop off and what I'd fix first.`,
    next: 'klaviyo-pricing',
  },
]
