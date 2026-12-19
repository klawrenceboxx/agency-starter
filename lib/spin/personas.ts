// SPIN practice personas. Server-only: the `hidden` block is never sent to the
// browser until the debrief reveals it. The page passes only toPublicPersona().

/** What the rep is calling about. Whether they are really a fit is hidden.isFit. */
export type Service = 'web' | 'email'
export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export type Persona = {
  id: string
  name: string
  role: string
  company: string
  service: Service
  difficulty: Difficulty
  /** What you already found in pre-call research (stands in for most Situation questions). */
  research: string[]
  /** Why this call is happening and what you should be aiming for. */
  callContext: string
  /** First thing the prospect says when the call connects. */
  opener: string
  voice: { gender: 'female' | 'male'; rate: number; pitch: number }
  hidden: {
    personality: string
    situation: string[]
    /** Implied needs: real problems, admitted only when asked a good Problem question. */
    problems: string[]
    /** Consequences they have not fully thought through, revealed by Implication questions. */
    implications: string[]
    /** What makes them state an explicit need, and in what words. */
    explicitNeedTrigger: string
    decisionProcess: string
    /** Next steps they would agree to once the need is explicit. */
    acceptableAdvances: string[]
    objections: string[]
    /** True when Boxx can genuinely help. False = the right move is a polite disqualification. */
    isFit: boolean
    fitNote: string
  }
}

export const PERSONAS: Persona[] = [
  // ---------------- WEB DESIGN ----------------
  {
    id: 'marco-hvac',
    name: 'Marco Bellini',
    role: 'Owner',
    company: 'Bellini Heating & Cooling (Vaughan, 9 staff)',
    service: 'web',
    difficulty: 'Easy',
    research: [
      'Family HVAC business, 22 years old, 6 trucks, serves Vaughan, Woodbridge and Maple.',
      'Website built around 2016 on an old WordPress theme. Not mobile-friendly; phone number is an image, so it cannot be tapped.',
      'Only a "Contact us" email form, no online booking or emergency request option.',
      '4.7 stars on Google with 180 reviews. Running Google Ads (you saw their ad for "furnace repair Vaughan").',
      'He accepted your LinkedIn request and replied "sure, call me Thursday morning."',
    ],
    callContext:
      'Warm call. He agreed to talk. Goal: uncover what the website is costing him and secure an advance (free site audit, a follow-up call, or a proposal meeting).',
    opener: "Bellini Heating, Marco speaking. Oh right, you're the website guy from LinkedIn. I've got about fifteen minutes, go ahead.",
    voice: { gender: 'male', rate: 1.05, pitch: 0.9 },
    hidden: {
      personality:
        'Friendly, talkative, practical. Talks in stories about jobs and customers. Trusts people who ask about his business before selling. Gets impatient if you list features or use jargon.',
      situation: [
        'About 60% of new work comes from Google (ads + map listing), the rest from referrals.',
        'Spends about $2,500/month on Google Ads, managed by "a guy" who sends a monthly report he does not read.',
        'His wife Rosa answers the phone 8 to 5. After hours, calls go to voicemail.',
        'Busy season: Nov to Feb (furnaces) and Jun to Aug (AC).',
      ],
      problems: [
        'After-hours calls go to voicemail and many never leave a message. He suspects they call the next company.',
        'People say "I tried to book on your website" and could not; the form emails go to an old inbox he rarely checks.',
        'On his phone the site looks "squished" and his daughter told him it looks outdated.',
      ],
      implications: [
        'An emergency no-heat call is worth about $400 to $900; a furnace replacement lead is worth $5,000 to $8,000.',
        'If he thinks about it, he probably loses 5 to 10 after-hours emergency calls a month in winter, which is $3,000+ a month.',
        'He is paying for ad clicks that land on a site where people cannot tap to call or book, so some of that $2,500 a month is wasted.',
        'Lost form leads found weeks later in the old inbox, already gone cold. It embarrasses him.',
        'Techs sometimes have empty slots in the morning while leads sit unanswered.',
      ],
      explicitNeedTrigger:
        'Only after at least one implication has been explored (lost emergency calls or wasted ad spend) AND the rep asks a need-payoff style question (e.g. what it would mean if people could book or request an emergency visit from their phone at 10pm). Then say something like: "Yeah, honestly, I need something that catches those people when we are closed."',
      decisionProcess: 'He decides alone, but likes to show Rosa before signing anything. Budget is not a big issue if the return is clear.',
      acceptableAdvances: [
        'A free audit of the site and ads landing page',
        'A follow-up call or meeting where the rep shows a mock-up or proposal',
        'Sending over a short proposal and booking a time to review it with Rosa',
      ],
      objections: [
        'If pitched early: "I already have a website, it works fine, people still call."',
        'On price: "My nephew said he could redo it for $800."',
      ],
      isFit: true,
      fitNote: 'Clear fit for a conversion-focused website with mobile click-to-call and after-hours booking/emergency request.',
    },
  },
  {
    id: 'priya-dental',
    name: 'Priya Nair',
    role: 'Office Manager',
    company: 'Lakeshore Family Dental (Mississauga, 2 dentists)',
    service: 'web',
    difficulty: 'Medium',
    research: [
      'Two-dentist family clinic, open 6 days, accepting new patients (says so on Google).',
      'Website loads slowly (about 7 seconds on mobile). New-patient form is a downloadable PDF to print and bring in.',
      'No online booking; "Request an appointment" button opens an email.',
      'Owner is Dr. Kevin Osei. Priya Nair is listed as office manager on LinkedIn and handles vendors.',
      'You emailed her a 2-minute video showing the slow load time; she replied "We can chat, call me at 1pm."',
    ],
    callContext:
      'She is not the final decision maker. Goal: build the need with her, then get an advance that involves Dr. Osei (a meeting with both of them, or a short summary she will take to him with a set follow-up).',
    opener: "Hi, this is Priya. Thanks for the video, I watched part of it. I only have a few minutes between patients, so what did you want to talk about?",
    voice: { gender: 'female', rate: 1.08, pitch: 1.05 },
    hidden: {
      personality:
        'Polite, busy, organized, a little protective of her time and of Dr. Osei. Answers questions directly but briefly at first; opens up when the rep shows they understand front-desk life. Dislikes being "sold to."',
      situation: [
        'The front desk is her plus one receptionist. Phones ring constantly 8 to 10am.',
        'New patients mostly come from Google and from people moving into the new condos nearby.',
        'Dr. Osei wants 40 new patients a month; they are getting about 25.',
        'They tried a booking widget years ago, it double-booked, so Dr. Osei is wary of online booking.',
      ],
      problems: [
        'New patients arrive without the PDF form, so check-in takes 15 extra minutes and appointments start late.',
        'Calls go unanswered at peak times; people hang up instead of leaving a voicemail.',
        'Some patients say they "could not find the hours or insurance info" on the site.',
      ],
      implications: [
        'Late starts push the whole day back; hygienists get overtime about twice a week.',
        'Each new patient is worth about $1,200 in the first year and much more over time; missing 15 a month is a lot of money.',
        'The new condos are a big opportunity and a competitor two blocks away has online booking.',
        'Stress at the front desk; her receptionist has hinted she might leave.',
      ],
      explicitNeedTrigger:
        'After the rep explores late starts / overtime or the gap vs the 40 new patient target, and asks a need-payoff question (e.g. how it would help if new patients filled the forms online before arriving). Then: "If the forms were done before they walked in, that would honestly change my mornings."',
      decisionProcess:
        'Dr. Osei signs off on anything over $500. Priya can recommend and schedule. She will only bring it to him if she believes it will help and will not create a double-booking mess.',
      acceptableAdvances: [
        'A 20-minute meeting with Priya and Dr. Osei together',
        'A one-page summary she brings to Dr. Osei with a follow-up call already booked',
        'A free audit report they review together on a set date',
      ],
      objections: [
        'If online booking is pushed: "We tried that, it was a disaster. Dr. Osei will say no."',
        '"I would have to run this by Dr. Osei, I cannot decide this."',
      ],
      isFit: true,
      fitNote:
        'Good fit (faster mobile site, online intake forms, clear hours and insurance info, request-a-time form instead of full booking). The advance must involve the decision maker.',
    },
  },
  {
    id: 'derek-reno',
    name: 'Derek Walsh',
    role: 'Owner',
    company: 'Walsh Renovations (Oakville, 4 crew)',
    service: 'web',
    difficulty: 'Hard',
    research: [
      'High-end kitchen and basement renovation company, about 12 years in business.',
      'Website is a Wix template built by a family member. Gallery photos are small and blurry; no project pages or prices.',
      'He pays for HomeStars and has 60 reviews there.',
      'A Google review from last year mentions "great work but hard to get a quote."',
      'Cold call. You got his cell from the website. He did not expect your call.',
    ],
    callContext:
      'Cold, guarded and skeptical (burned by an agency before). Goal: earn permission to ask questions, find a real problem, and get a small advance such as a free audit or a second call. Do not pitch early.',
    opener: "Yeah, Derek here. ...Who's this? If this is about SEO, I'm not interested.",
    voice: { gender: 'male', rate: 1.0, pitch: 0.8 },
    hidden: {
      personality:
        'Gruff, short answers (one sentence) until he respects the rep. Paid an SEO agency $6,000 two years ago and "got nothing." Hates jargon, hates being pitched. Respects directness and good questions about his actual jobs. If the rep pitches or uses words like SEO, funnel, or conversion early, he gets shorter and tries to end the call.',
      situation: [
        'Booked about 4 months ahead. Average project $45,000 to $90,000.',
        'Leads come from HomeStars, referrals and some Google.',
        'He does all the quoting himself on evenings and weekends.',
      ],
      problems: [
        'Most HomeStars leads are price shoppers who want a $20,000 kitchen; he wastes evenings quoting jobs he will not win.',
        'Good clients from referrals sometimes look at his website and go quiet. One told him "your site did not look like your work."',
        'He cannot show off his best projects; photos are on his phone.',
      ],
      implications: [
        'He spends about 8 to 10 hours a week on quotes; maybe 1 in 6 turns into a job.',
        'That time is away from his kids; his wife is unhappy about weekend quoting.',
        'He is competing on price with cheaper contractors, so his margins are getting squeezed.',
        'Losing even one $70,000 referral job because the site looks cheap is a big loss.',
      ],
      explicitNeedTrigger:
        'Only if the rep has asked about wasted quoting time or price-shopper leads AND explored the cost (hours, family, margins). Then a need-payoff question about attracting the right clients or filtering out bad leads before he quotes. He then says: "If the site sorted out the tire-kickers before I drove out there, that would be worth something."',
      decisionProcess: 'Decides alone. Wants proof (examples of real work) before spending anything. Will not sign on the first call.',
      acceptableAdvances: [
        'A free audit or a short Loom video review of his site',
        'A second call to look at examples of other contractor sites',
        'Meeting at a job site or coffee to look at his project photos',
      ],
      objections: [
        '"I got burned by an agency before. Six grand for nothing."',
        '"I am booked four months out. Why would I need more leads?"',
        '"Just send me an email." (a stall to get off the phone)',
      ],
      isFit: true,
      fitNote:
        'Fit, but the need is not "more leads": it is better-quality leads and a site that matches his premium work (portfolio pages, a project-budget filter on the quote form).',
    },
  },

  // ---------------- EMAIL MARKETING ----------------
  {
    id: 'hannah-skincare',
    name: 'Hannah Cho',
    role: 'Founder',
    company: 'Glowpath Skincare (Shopify store, Toronto)',
    service: 'email',
    difficulty: 'Easy',
    research: [
      'DTC skincare brand on Shopify, about 3 years old, 11 products.',
      'Instagram: 38k followers. Website pop-up offers 10% off for email signup.',
      'You signed up: got the discount code, then nothing for 9 days, then a generic sale email.',
      'You added an item to cart and left: no abandoned-cart email arrived.',
      'She commented on your Instagram post "this is so me lol" and agreed to a call.',
    ],
    callContext:
      'Warm and open. Goal: uncover what the missing email flows cost her and get an advance (free email audit, a strategy call, or a proposal).',
    opener: "Hey! Hannah here. I saw your post and felt so called out, haha. So what's up?",
    voice: { gender: 'female', rate: 1.12, pitch: 1.15 },
    hidden: {
      personality: 'Warm, chatty, a bit scattered, does everything herself. Answers fully. Feels guilty about email ("I know, I know").',
      situation: [
        'Uses Klaviyo (free plan almost maxed) with about 6,200 subscribers.',
        'Sends a campaign "when I remember," about once or twice a month.',
        'Revenue about $28,000/month; 70% from Instagram traffic. Average order $48.',
        'Pays about $4,000/month on Meta ads.',
      ],
      problems: [
        'No welcome series, no abandoned-cart or browse-abandonment flow; she set them up once but they broke after a theme change.',
        'Repeat purchase rate is low; most customers buy once.',
        'Email feels like a chore so she avoids it.',
      ],
      implications: [
        'Shopify shows about 1,100 abandoned checkouts a month; even 5% recovered at $48 is about $2,600/month.',
        'Rising Meta ad costs: if customers only buy once, each sale costs more and margins shrink.',
        'Her moisturizer lasts 6 weeks; nobody reminds people to reorder, so they buy at Sephora instead.',
        'She is burning out and has not taken a weekend off in months.',
      ],
      explicitNeedTrigger:
        'After an implication about abandoned checkouts, one-time buyers or ad costs is explored, and the rep asks a need-payoff question. Then: "Okay, I really need these flows running without me touching them."',
      decisionProcess: 'Decides alone. Cash flow is tight around big inventory orders; prefers monthly payments.',
      acceptableAdvances: ['A free email/flows audit', 'A strategy call with a plan', 'A proposal call this week'],
      objections: ['"I could probably set it up myself if I just found the time."', '"How much does this cost? Money is tight this month."'],
      isFit: true,
      fitNote: 'Strong fit for welcome, abandoned-cart, browse and replenishment flows.',
    },
  },
  {
    id: 'tom-gym',
    name: 'Tom Reyes',
    role: 'Owner',
    company: 'Forge Strength Studio (Etobicoke, 1 location)',
    service: 'email',
    difficulty: 'Medium',
    research: [
      'Boutique strength gym, about 180 members, opened 4 years ago.',
      'Website offers a "Free 7-day trial pass" form.',
      'You filled out the trial form 6 days ago. You got one automated "Thanks!" email and nothing else, no call, no text.',
      'Instagram posts are frequent; email list unknown.',
      'He replied to your DM: "Busy but call me Tuesday 2pm."',
    ],
    callContext:
      'Medium openness. Goal: find out what happens to trial leads, build the cost of losing them, and get an advance (free audit, follow-up call to map a trial-to-member sequence).',
    opener: "Tom here. Yeah, I got your message. I'm between classes, so keep it quick?",
    voice: { gender: 'male', rate: 1.1, pitch: 1.0 },
    hidden: {
      personality:
        'Energetic but distracted. Medium-length answers. Proud of his coaching; slightly defensive when asked about the business side. Thinks his front desk "handles follow-up."',
      situation: [
        'About 45 trial sign-ups a month from Instagram and Google.',
        'Membership is $189/month; average member stays about 14 months.',
        'Front desk staff are part-time students who are supposed to call trial leads.',
        'Uses Mindbody and Mailchimp (sends a monthly newsletter to members only).',
      ],
      problems: [
        'Only about 8 of 45 trials become members. He thinks it is a pricing issue.',
        'He does not actually know if front desk calls the leads; there is no tracking.',
        'About a third of trial sign-ups never show up for their first class.',
      ],
      implications: [
        'Each member is worth about $2,600 over their lifetime; if 5 more trials converted per month that is $13,000 in lifetime value each month.',
        'He spends about $1,500/month on Instagram ads to get trials that then disappear.',
        'Classes at 6am and 7pm are full, but midday classes are half empty, which hurts coach morale.',
        'Rent went up 12% this year; he needs about 25 more members to feel safe.',
      ],
      explicitNeedTrigger:
        'After the rep explores no-shows or the trial-to-member gap and connects it to ad spend or member lifetime value, then asks a need-payoff question. Then: "Yeah, I need something that follows up with these people automatically, I cannot rely on the desk."',
      decisionProcess: 'Decides alone but runs big spending past his business partner Jen (silent partner). Anything under $1,000/month he can approve himself.',
      acceptableAdvances: [
        'Free audit of his trial follow-up (rep signs up and maps it)',
        'Follow-up call to sketch a 7-day trial email and text sequence',
        'Proposal meeting, possibly with Jen',
      ],
      objections: ['"My front desk already follows up."', '"People who want to join will join."'],
      isFit: true,
      fitNote: 'Good fit for an automated trial nurture sequence (email + SMS reminders) and tracking.',
    },
  },
  {
    id: 'lisa-brokerage',
    name: 'Lisa Morgan',
    role: 'Director of Marketing',
    company: 'Northgate Realty Group (GTA brokerage, 70 agents)',
    service: 'email',
    difficulty: 'Hard',
    research: [
      'Mid-size real estate brokerage with about 70 agents across 3 offices.',
      'Has a monthly market newsletter (you subscribed; it is a long PDF-style email).',
      'Website has a "Get your home value" form; you filled it out and got one email with a link to a PDF report.',
      'LinkedIn shows a marketing coordinator, Ethan, who joined 8 months ago.',
      'Scheduled call: she booked a 20-minute slot through your Calendly after a cold email.',
    ],
    callContext:
      'Analytical, time-boxed, has an in-house team. Goal: get past "we already do email," find the real gap, and secure an advance that fits a committee (a call with Ethan and the broker of record, or a written proposal with a review date).',
    opener: "Lisa Morgan. I have twenty minutes. I'll be honest, we already do email in-house, so tell me why I booked this.",
    voice: { gender: 'female', rate: 1.0, pitch: 0.95 },
    hidden: {
      personality:
        'Sharp, data-driven, skeptical of small agencies. Short, precise answers. Respects questions that use numbers and show the rep listened. Pushes back hard on vague claims. Tests the rep with "what would you do differently?" If the rep answers with a pitch instead of more questions, she challenges with "That is generic."',
      situation: [
        'Uses Follow Up Boss CRM and Mailchimp. Ethan builds the monthly newsletter.',
        'About 900 "home value" and buyer leads a month from portals and the website.',
        'Leads are routed to agents, who are supposed to follow up; most do one call and stop.',
        'The brokerage pays for leads and splits commission with agents.',
      ],
      problems: [
        'Leads that are not ready now (6 to 18 months out) get no nurture beyond the monthly newsletter.',
        'Agents complain lead quality is bad; marketing says agents do not follow up. Internal tension.',
        'Newsletter open rate fell to 18% and Ethan does not have time to build segments.',
      ],
      implications: [
        'Average commission to the brokerage is about $4,000 per deal; if 1% more of 900 monthly leads converted over time, that is 9 deals or $36,000 a month.',
        'Top agents are threatening to leave for a brokerage with better lead nurture tools.',
        'She is presenting a lead ROI report to the owners next quarter and the numbers look weak.',
        'Paid lead spend is about $18,000/month; leads going cold make that spend look wasteful.',
      ],
      explicitNeedTrigger:
        'Only after the rep quantifies the cost of unnurtured long-term leads or connects it to agent retention or the ROI report, and asks a precise need-payoff question. Then: "If we could keep those 12-month leads warm automatically and hand them to agents when they re-engage, that is something I would take to the owners."',
      decisionProcess: 'Committee: Lisa recommends, broker of record (Paul) and the two owners approve. Budget cycle is quarterly. Ethan would implement.',
      acceptableAdvances: [
        'A meeting with Lisa and Ethan to map the long-term nurture gap',
        'A written proposal with numbers, reviewed on a set date, then presented to Paul',
        'A small paid pilot on one lead source',
      ],
      objections: [
        '"We already have Mailchimp and a coordinator. Why would I pay an agency?"',
        '"How many brokerages have you done this for?"',
        '"Send me something in writing." (stall)',
      ],
      isFit: true,
      fitNote: 'Fit for long-term lead nurture automation, but only if the rep finds the 6 to 18 month gap rather than pitching newsletters.',
    },
  },

  // ---------------- NOT A FIT ----------------
  {
    id: 'sam-bookkeeper',
    name: 'Sam Patel',
    role: 'Owner',
    company: 'Patel Bookkeeping (solo, Markham)',
    service: 'web',
    difficulty: 'Easy',
    research: [
      'Solo bookkeeper serving about 30 small businesses.',
      'Simple, clean one-page website with a contact form and a calendar link. Loads fast.',
      'Google profile has 25 five-star reviews.',
      'LinkedIn headline: "Currently not accepting new clients, waitlist open."',
      'He agreed to a quick call after you sent a website teardown video.',
    ],
    callContext:
      'Warm call after your website teardown video. Goal: find out whether there is a real problem worth solving, and get an advance if there is.',
    opener: "Hi, Sam speaking. Thanks for the video, that was kind of you. I'm happy to chat, though I'm not sure I need much.",
    voice: { gender: 'male', rate: 1.0, pitch: 1.0 },
    hidden: {
      personality: 'Kind, honest, relaxed. Answers openly. Will politely say no to anything he does not need.',
      situation: [
        'Fully booked with 8 people on a waitlist; works alone and likes it that way.',
        'All clients come from referrals from 2 accountants he partners with.',
        'Sends a short quarterly tax-deadline email to clients from Gmail; clients like it.',
        'Plans to stay solo; no plans to hire.',
      ],
      problems: [
        'Honestly no meaningful website or email problems. Minor: he occasionally forgets to update his waitlist status. That is it.',
        'If pushed for any pain, mentions a real but unrelated one: chasing clients for receipts at month end (a document-collection issue, not web or email marketing).',
      ],
      implications: [
        'More leads would only grow the waitlist. A redesign would not change revenue.',
        'The receipts issue costs him a few hours a month; mildly annoying.',
      ],
      explicitNeedTrigger:
        'No explicit need for web design or email marketing. If asked a good need-payoff question about receipt chasing he may say "a simple reminder system would be nice, but my accounting software probably does that."',
      decisionProcess: 'Decides alone; very low budget appetite for marketing because he does not need clients.',
      acceptableAdvances: [
        'None for a sale. Good outcomes: rep politely says it is not a fit right now, offers a tip, asks if he knows anyone who might need help (referral), or agrees to check back in a year.',
      ],
      objections: ['"I am fully booked, more leads do not help me."', '"My site does what it needs to."'],
      isFit: false,
      fitNote:
        'Not a fit. The best outcome is a polite disqualification, maybe a referral ask. Pitching a redesign or email program here is a miss.',
    },
  },
  {
    id: 'angela-restaurant',
    name: 'Angela Russo',
    role: 'Owner',
    company: "Nonna Lu's Trattoria (Little Italy, Toronto)",
    service: 'email',
    difficulty: 'Medium',
    research: [
      'Family Italian restaurant, 48 seats, mostly walk-in and regulars.',
      'Website launched 6 weeks ago (built by her cousin): mobile-friendly, has the menu and an OpenTable link.',
      'Busy Thursday to Sunday; reviews mention long waits and "short-staffed."',
      'No email signup on the site.',
      'She answered your call to the restaurant line at 3pm (between lunch and dinner).',
    ],
    callContext:
      'You are calling about starting an email list and automated emails for the restaurant. She is friendly and talkative. Goal: find out whether there is a real problem worth solving, and get an advance if there is.',
    opener: "Nonna Lu's, this is Angela! Oh, you're not calling for a reservation? Okay okay, I have a few minutes before dinner prep, what is it?",
    voice: { gender: 'female', rate: 1.15, pitch: 1.1 },
    hidden: {
      personality:
        'Warm, very talkative, tells stories, goes off on tangents. Says "yes" a lot to be nice, which can look like interest but is not. Proud of the new website her cousin made.',
      situation: [
        'Fully booked Thursday to Sunday; Monday and Tuesday closed. Wednesday is fine.',
        'Regulars are 60% of guests; tourists and neighbourhood walk-ins the rest.',
        'Cousin built the site for free and maintains it.',
        'No budget for marketing this year; she just paid for a new walk-in fridge.',
      ],
      problems: [
        'Real problem: staffing. Two servers quit; she is working the floor and the kitchen herself.',
        'Food costs went up and margins are thin.',
        'No website or email problem worth paying for: tables are already full on busy nights.',
      ],
      implications: [
        'Burnout; she is thinking about closing on Wednesdays too.',
        'Wait times hurt reviews a little, but that is a staffing issue, not marketing.',
      ],
      explicitNeedTrigger:
        'No real need for web design or email. If the rep asks a need-payoff question about email she will be polite: "Maybe someday, but right now I need hands, not more customers."',
      decisionProcess: 'Decides alone; no budget this year; would never replace a site her cousin just made.',
      acceptableAdvances: [
        'None for a sale. Good outcomes: rep recognises it is not a fit, says so kindly, maybe offers to check back in 6 months or asks for a referral to other owners.',
      ],
      objections: ['"My cousin just made the website, it is beautiful."', '"We are full every weekend, I cannot fit more people."'],
      isFit: false,
      fitNote:
        'Not a fit right now: the problem is staffing and costs, demand is already high, and there is no budget. Pitching here is a miss even if she says "yes" to be nice.',
    },
  },
]

export type PublicPersona = Omit<Persona, 'hidden'>

export function toPublicPersona(p: Persona): PublicPersona {
  const rest: Partial<Persona> = { ...p }
  delete rest.hidden
  return rest as PublicPersona
}

export function getPersona(id: string): Persona | undefined {
  return PERSONAS.find((p) => p.id === id)
}
