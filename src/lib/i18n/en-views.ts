import type { PluralForms } from '@/types/i18n';

/**
 * The English text of the page "Red flags" and of each of them; its shape is every language's. The
 * reader meets two names only: a red flag (a ready-made view of the list; the header's own word,
 * `frame.views`) and a mark (a badge on a row, `awards.table.marks`).
 */
export const enViews = {
  metaTitle: 'Red flags in public contracts',
  title: 'Red flags',
  description:
    'Contracts that may be worth a closer look, one list for each red flag, and why a contract in it may still be in order.',
  question:
    'A red flag is a question, not an answer: it is a pattern linked to risk, and every pattern also has ordinary explanations.',
  viewsTitle: 'All red flags',
  shows: 'What it shows',
  why: 'Why it can matter',
  innocent: 'Why it may be in order',
  more: 'The details',
  open: {
    one: 'Show {count} contract',
    other: 'Show {count} contracts',
  } as PluralForms,
  openUncounted: 'Show the contracts',
  counting: 'Counting…',
  strengths: {
    tested: 'Well tested',
    mixed: 'Tested, mixed results',
    study: 'One study',
    pattern: 'A pattern watchdogs use',
    context: 'Context, not tested',
  },
  items: {
    single: {
      short: 'One tender',
      summary: 'A competition that drew one tender.',
      title: 'One tender in a competition',
      shows:
        'Contracts from an open competition, not a framework agreement, that drew exactly one tender.',
      why: 'The best tested signal there is: the EU’s main measure of competition, and linked to higher prices in every country of an IMF study. In Latvia about one competition in four ends with one tender.',
      innocent:
        'A small or specialised market may have only one supplier able to deliver, and a short or poorly advertised call can deter honest bidders as well.',
    },
    repeat: {
      short: 'Same pair, one tender again',
      summary: 'The same buyer and company, with one tender, at least three times.',
      title: 'The same buyer, the same company, one tender again',
      shows:
        'Single-tender contracts where this buyer and this company have met in at least three procedures that drew one tender each.',
      why: 'One single tender says little; the same pair again and again is the kind of pattern competition authorities look for. Requirements written for one supplier would look like this.',
      innocent:
        'A buyer can depend on the one local supplier of a service, or on the maker of equipment it already owns.',
    },
    limit: {
      short: 'At the small-procurement limit',
      summary: 'A small procurement priced just under the limit for a fuller procedure.',
      title: 'Priced at the small-procurement limit',
      shows:
        'Small procurements (Public Procurement Law, section 9) priced at 95% of the limit or more: from €39,900 for goods and services, where the limit is €42,000, and from €161,500 for works, where it is €170,000.',
      why: 'Above the limit the law asks for a fuller procedure. Prices bunch just below it: in September to November 2026 there were about seven times as many such contracts at 95–100% of the limit as in any 5% band below it, most at €41,999. Watchdogs in Czechia and Spain flag the same pattern.',
      innocent:
        'Many of these prices are a ceiling for a term contract that the buyer set at the most the procedure allows, not what was paid.',
    },
    split: {
      short: 'Small purchases that add up',
      summary: 'Small purchases from one company that together pass the limit in a year.',
      title: 'Small purchases from one company that add up past the limit',
      shows:
        'Small procurements (section 9) of one buyer from one company in one calendar year, at least two procedures, whose prices together reach the limit of €42,000 for goods and services or €170,000 for works. Only a price that is the contract’s own is added: no framework agreements, no groups of companies, and each procedure once, at its largest price, so the sum is never more than what was bought.',
      why: 'The law forbids splitting one purchase into parts to stay under a limit (the EU procurement directive says the same). Several small contracts with the same company in one year is what splitting looks like from outside.',
      innocent:
        'The purchases may be of different things that are rightly bought apart, the buyer may have planned them as one and used the open procedure for the rest, or one may be a ceiling for a term contract rather than what was paid. This site sums prices only here; read the contracts before drawing a conclusion.',
    },
    'young-single': {
      short: 'New company, one tender',
      summary: 'One tender, won by a company under a year old.',
      title: 'A new company, one tender',
      shows:
        'Contracts from a competition with one tender, won by a company registered less than a year before the decision.',
      why: 'Two signals at once. A study of Sweden and Hungary found that firms under a year old were more often the only bidder.',
      innocent:
        'A new company can be the spin-off of an established one, or set up for one project as a group of experienced firms.',
    },
    direct: {
      short: 'Without a call',
      summary: 'Awarded with no published call for competition.',
      title: 'Without a call for competition',
      shows:
        'Contracts awarded with no published call: a negotiated procedure without a call, or a voluntary notice of a direct award.',
      why: 'No one else had the chance to offer. In the IMF study such procedures went with higher prices in four of five countries.',
      innocent:
        'The law allows it for urgency, for a sole supplier with exclusive rights, or for a repeat of works already tendered. The notice states the reason.',
    },
    young: {
      short: 'New company',
      summary: 'Won by a company under a year old.',
      title: 'A company under a year old',
      shows: 'Contracts won by a company registered less than a year before the decision.',
      why: 'A company set up shortly before a contract can be a shell. One study links new firms with single tenders.',
      innocent:
        'Most new companies are simply new. The company’s page shows its later contracts and reports.',
    },
    turnover: {
      short: 'Larger than the company',
      summary: 'The contract is at least the winner’s yearly turnover.',
      title: 'A contract larger than the company',
      shows:
        'Contracts whose price (one year of it, for a longer contract) is at least the winner’s turnover in its last year before the decision.',
      why: 'A company that has never earned this much may lack the staff or the means to deliver, and may pass the work on.',
      innocent:
        'Subcontractors may do part of the work, and a growing company’s last report shows the past. No study gives a threshold, so this is context.',
    },
  },
  next: {
    title: 'Found something worth a question?',
    lead: 'A red flag is a reason to look, not a conclusion. Three steps lead from a contract to someone who can act.',
    steps: {
      read: {
        title: 'Read the documents',
        body: 'The link “Documents (EIS)” on each row opens the procurement: its terms, the evaluation and who else tendered.',
      },
      ask: {
        title: 'Ask the buyer',
        body: 'Anyone may ask a public body for information it holds; it must answer within 15 working days.',
      },
      report: {
        title: 'Tell those who can investigate',
        body: 'KNAB takes reports of corruption. The Competition Council takes reports of bid rigging, also anonymously.',
      },
    },
    knab: 'How to report to KNAB',
    competition: 'Report to the Competition Council',
  },
  quick: 'Red flags:',
  inList: 'Show these contracts in the list',
  aboutLink: 'About this red flag',
  allViews: 'All red flags',
};
