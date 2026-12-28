/**
 * The English text of the home page (the landing page); its shape is every language's. The
 * buttons to "Red flags" and "About the data" use the header's own words (`frame`).
 */
export const enHome = {
  metaTitle: 'Every public contract in Latvia, and the company behind it',
  description:
    'A free, open list of every public procurement contract awarded in Latvia since October 2023. Each winner is joined to the Register of Enterprises, and marks point at contracts that may be worth a closer look.',
  hero: {
    eyebrow: 'Public procurement in Latvia, from open data',
    title: 'Every public contract in Latvia, and the company behind it',
    lead: 'Who bought, who won, for how much and against how many bidders, with the winner’s own figures beside the price.',
    search: { label: 'Find a company or a buyer', submit: 'Search' },
    primary: 'Browse the contracts',
    note: 'Free, with no account. Updated every night.',
  },
  // A made-up row, beside the hero: what the list shows of one contract.
  sample: {
    label: 'An example. The company and the figures are made up.',
    kicker: 'Contract awarded',
    date: '26 November 2026',
    winner: 'Example Ltd',
    buyer: 'Example Municipality',
    price: 'Contract price',
    priceValue: '€41,999',
    bidders: 'Bidders',
    registered: 'Winner registered',
    registeredValue: '2 April 2026',
    note: 'Three marks: a reason to look closer, not a verdict.',
  },
  figures: {
    label: 'The list today',
    contracts: 'Contracts since October 2023',
    single: 'Competitions with one tender',
    limit: 'Small purchases at the limit',
    updated: 'Data up to',
  },
  why: {
    title: 'Why it exists',
    lead: 'Public money, public records, but in pieces.',
    apart: {
      title: 'Public, but apart',
      body: 'One office publishes the contracts, another the companies. Here they meet.',
    },
    pattern: {
      title: 'Patterns, not single notices',
      body: 'One tender or a new company means little alone. Across a buyer’s contracts, it can.',
    },
    again: {
      title: 'Built again',
      body: 'The first database stopped when the old feed ended in 2025. This one runs on the new feed.',
    },
  },
  how: {
    title: 'How it works',
    steps: {
      read: { title: 'Read', body: 'Every new award notice, every night.' },
      join: { title: 'Join', body: 'Each winner matched with the Register of Enterprises.' },
      mark: { title: 'Mark', body: 'Patterns worth a closer look, never a verdict.' },
    },
  },
  uses: {
    title: 'What you can do',
    search: { title: 'Search every contract', body: 'By buyer, winner, price or date.' },
    company: {
      title: 'See who won',
      body: 'The company’s age, turnover and staff, beside the price.',
    },
    follow: { title: 'Follow one name', body: 'Every contract of one company or one buyer.' },
    views: {
      title: 'Start from the red flags',
      body: '{count} patterns linked to risk, each with why it can matter.',
    },
  },
  closing: {
    title: 'Start with the contracts',
    lead: 'A mark is a question, not an answer.',
    primary: 'Browse the contracts',
  },
};
