/** The English text of the page that says how to read the data; its shape is every language's. */
export const enAbout = {
  metaTitle: 'How to read this data',
  title: 'How to read this data',
  description: 'Where each figure comes from, what each mark means and what it does not mean.',
  toc: 'On this page',
  steps: {
    notices: {
      title: 'The notices',
      body: 'Every contract award notice the Procurement Monitoring Bureau publishes, read every night.',
    },
    register: {
      title: 'The companies',
      body: 'Each winner joined to the Register of Enterprises: when it was registered, and its annual reports.',
    },
    marks: {
      title: 'The marks',
      body: 'Marks point at rows that may be worth a closer look, and the page “Where to look” gathers them into ready-made views. None of them is a verdict.',
    },
  },
  what: {
    title: 'What this is',
    body: 'Every public procurement contract award published by the Procurement Monitoring Bureau since 25 October 2023, one row per winner of each lot, joined to the Register of Enterprises’ open data. Updated every night.',
    links:
      'A winner’s name and a buyer’s name in the list are links to that company’s or that buyer’s own page, with its contracts. That page is titled with its name and starts with its figures: for a company, its facts from the register and its turnover by year; for a buyer, the number of its contracts, the number of different winners and the share of its competitions with one tender.',
  },
  mark: {
    title: 'A mark is a question, not an answer',
    body: 'The marks on this site point at contracts that may be worth a closer look. They are not evidence that anyone did anything wrong. A new company can be a spin-off of an old one; a small company can win a large contract together with subcontractors; one tender can be all a small market has. Before drawing any conclusion, read the procurement’s documents (the EIS link on each row) and ask the buyer.',
  },
  marks: {
    title: 'The marks',
    lead: 'Each mark shows in the list as a small badge, as below. The figures in the pictures are made up.',
    inList: 'In the list',
    details: 'The details',
    age: {
      title: 'The winner’s age',
      summary:
        'Marked when the company was under two years old on the day the contract was decided.',
      diagram: {
        label: 'A company registered 1 year and 4 months before the decision',
        registered: 'Registered',
        decision: 'Decision',
        zone: 'Marked: the first two years',
        years: '{count} y',
      },
      body: 'The time from the company’s registration to the decision. Marked under two years. Researchers who tested this on Swedish and Hungarian data found companies under a year old somewhat more often the only bidder; they also warn that an honest start-up looks the same.',
    },
    turnover: {
      title: 'The contract against the turnover',
      summary:
        'Marked when the contract’s price is at least the winner’s turnover in its last financial year.',
      diagram: {
        label: 'A contract of €2.0m won by a company with a turnover of €1.0m',
        turnover: 'Turnover',
        contract: 'Contract',
        longLabel: 'A three-year contract of €3.6m: one year of it is compared',
        whole: 'Three years',
        year: 'One year',
      },
      body: 'The contract’s price beside the winner’s net turnover in its last financial year that ended before the decision, from the annual report filed with the Register of Enterprises. Marked when the price is at least the turnover. In the list it is a badge under the turnover: “contract 2.0×” means the price is twice the turnover, and “no turnover” means the turnover is 0.',
      term: 'A contract that runs longer than a year is compared by one year’s part of its price: the price times 365.25, divided by the number of days from the contract’s start (or, when none is stated, its conclusion) to the end the notice states. A three-year contract of 3.6 million euros is set against 1.2 million, not 3.6. Such a contract shows how long it runs under its price, and its badge says “per year”. A contract of up to about twelve and a half months (380 days) from its conclusion is compared whole, because a one-year contract is often signed some days before it starts. So is one whose notice states no end.',
      limits:
        'Not marked for a group of several companies, for a framework agreement, or when the last report is more than two years old. An annual report is shown from the company’s own report, never a group’s consolidated one, and only for financial years that ended in 2020 or later. A first financial year may be shorter or longer than twelve months (the list says so when it is); a company that belongs to a group may be larger than its own report shows. No published study gives a threshold for this comparison: it is shown as context.',
    },
    procedure: {
      title: 'The kind of procedure',
      summary: 'How the contract was awarded. An ordinary competition shows nothing extra.',
      diagram: {
        competition: 'Competition',
        competitionShows: 'nothing extra',
        direct: 'Without a call',
        unstated: 'Not stated',
      },
      body: 'Each row says how the contract was awarded, from the procedure type stated in the notice. “Competition”: a call for tenders was published (an open or restricted procedure, a negotiated procedure with a call, a competitive dialogue); the list shows nothing extra for it. “Without a call”: a negotiated procedure without a call for competition, the voluntary notice of such an award, or a notice that states a reason for awarding without a call; the law lists the cases where a buyer may do this, for example when only one supplier can deliver, or in an emergency. “Procedure not stated”: the notice gives no procedure type.',
      unstated:
        'Notices of buyers that spend project money under Cabinet Regulation No. 104, and of utilities procurements under guidelines, state no procedure type. Their rows are shown as “procedure not stated”, never as a competition.',
    },
    tenders: {
      title: 'The number of tenders',
      summary: 'Marked when a competition drew a single tender.',
      diagram: {
        label: 'Two competitions: one drew a single tender, the other four',
        one: 'One tender: marked',
        several: 'Four tenders: not marked',
      },
      body: 'As the buyer stated it. A competition that drew one tender is marked “one tender”. Studies of procurement treat a single tender in a competition as a reason to look more closely; the definition used here is the Procurement Monitoring Bureau’s own, which leaves out voluntary notices, direct awards, framework agreements and lots with no result. One tender is a reason to look and nothing more: a small market can have one supplier that can do the job. A procedure without a call is lawful in the cases the law lists, so one tender there is not marked.',
      panel:
        'The buyer’s panel counts only competitions that are not framework agreements and that state a number of tenders, the rows the mark is given to; direct awards, framework agreements and rows with no procedure type are not in its share.',
    },
  },
  missing: {
    title: 'What is not here',
    timeline: {
      label: 'How complete the list is over time',
      start: '25 Oct 2023',
      partial: 'Two kinds of procurement missing',
      complete: 'Complete',
      partialKey:
        'Missing project procurements (Cabinet Regulation No. 104) and utilities’ procurements under guidelines: roughly 6 to 12 of every 100 contracts',
      completeKey: 'Every kind of procurement',
    },
    body: 'Two kinds of procurement for 25 October 2023 to the end of 2025 (the timeline above says which); everything before 25 October 2023; who else submitted a tender (the notices name winners only); owners and board members (this site names no private person).',
    reports:
      'About one winner in twenty has no annual report in the open data (foreign companies, farms, sole traders, public bodies).',
  },
  sources: {
    title: 'Sources and licence',
    body: 'The Procurement Monitoring Bureau’s open data; the Register of Enterprises’ open data on data.gov.lv, licence CC0. The code is open. Found a mistake? Open an issue on GitHub.',
    iub: 'Procurement Monitoring Bureau: open data',
    register: 'Register of Enterprises: open data',
    repo: 'Source code on GitHub',
    issues: 'Report a mistake on GitHub',
  },
  back: 'Browse the contracts',
};
