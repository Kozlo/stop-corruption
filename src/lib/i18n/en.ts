import type { UiLabels } from '@nativefirst/ui';
import type { PluralForms } from '@/types/i18n';

/**
 * The English dictionary. Its shape is the type of every other language
 * (`Dictionary`), so a key missing from another file is a type error.
 * Sentences with a value in them use `{name}` placeholders.
 */
export const en = {
  ui: {
    close: 'Close',
    loading: 'Loading',
    showPassword: 'Show password',
    clear: 'Clear',
    open: 'Open',
    noOptions: 'No options',
    done: 'Done',
    notifications: 'Notifications',
    previous: 'Previous photo',
    next: 'Next photo',
    photos: '{count} photos',
    photosOne: '1 photo',
    photoCount: '{index} of {count}',
  } satisfies UiLabels,
  site: {
    name: 'Anti-Corruption Database',
  },
  frame: {
    skipToContent: 'Skip to main content',
    mainNav: 'Main',
    menu: 'Menu',
    footerNav: 'Footer',
    language: 'Language',
    home: 'Contracts',
    about: 'How to read this',
    externalLabel: 'opens in a new tab',
    footerSources: 'Sources',
    footerProject: 'The project',
    sourceIub: 'Procurement Monitoring Bureau: open data',
    sourceRegister: 'Register of Enterprises: open data',
    sourceRepo: 'Source code on GitHub',
    footerNote: 'Open data, licence CC0. Winners who are private persons are never named.',
  },
  status: {
    notFoundTitle: 'Page not found',
    notFoundDescription: 'The page may have moved, or the address may have a typo.',
    goHome: 'Go to the contracts',
    errorTitle: 'Something went wrong',
    errorDescription: 'The page could not be shown. Try again in a moment.',
    retry: 'Try again',
  },
  awards: {
    metaTitle: 'Awarded contracts',
    title: 'Awarded contracts',
    description:
      'Public procurements where the right to conclude a contract was awarded: who bought, who won, for how much and how many bidders applied. Data from the open data of the Procurement Monitoring Bureau.',
    resultsLabel: 'Contracts',
    howToRead: 'How to read this',
    // Typed as `PluralForms` so that a language with more forms (Latvian has `zero`) fits.
    summary: {
      one: '{count} contract',
      other: '{count} contracts',
    } as PluralForms,
    loading: 'Loading contracts…',
    freshness: {
      current: 'Data up to {date}',
      stale: 'Data not updated since {date}: the latest notices may be missing.',
      none: 'No data has been imported yet.',
    },
    note: 'From 25 October 2023 to the end of 2025, two kinds of procurement are not yet included here: project procurements under Cabinet Regulation No. 104, and procurements by utilities under guidelines (roughly 6 to 12 of every 100 contracts). Since 2026 the data is complete.',
    filters: {
      label: 'Filters',
      authority: 'Buyer',
      winner: 'Winner',
      priceMin: 'Contract price from, €',
      priceMax: 'to',
      age: 'Winner’s age on the decision day',
      anyAge: 'Any',
      ages: {
        '6m': 'Under 6 months',
        '1y': 'Under 1 year',
        '2y': 'Under 2 years',
      },
      share: 'Contract against the winner’s turnover',
      anyShare: 'Any',
      shares: {
        half: 'At least half the turnover',
        whole: 'At least the turnover',
        double: 'At least twice the turnover',
      },
      more: 'More filters',
      offersMin: 'Bidders from',
      offersMax: 'to',
      from: 'Decision from',
      to: 'to',
      procedure: 'Kind of procedure',
      anyProcedure: 'Any',
      procedures: {
        competition: 'Competition',
        direct: 'Without a call',
        unstated: 'Not stated',
      },
      single: 'Only competitions with one tender',
      buyerKind: 'Kind of buyer',
      anyBuyerKind: 'Any',
      submit: 'Show',
      clear: 'Clear',
    },
    buyerKinds: {
      public: 'Public bodies',
      project: 'Project procurement',
      service: 'Utilities procurement',
    },
    sort: {
      label: 'Sort by',
      apply: 'Sort',
      options: {
        'decided-desc': 'Decision: newest first',
        'decided-asc': 'Decision: oldest first',
        'price-desc': 'Price: highest first',
        'price-asc': 'Price: lowest first',
        'offers-asc': 'Bidders: fewest first',
        'offers-desc': 'Bidders: most first',
        'registered-desc': 'Winner registered: newest first',
        'registered-asc': 'Winner registered: oldest first',
        'winner-asc': 'Winner: A to Z',
        'winner-desc': 'Winner: Z to A',
        'authority-asc': 'Buyer: A to Z',
        'authority-desc': 'Buyer: Z to A',
        'turnover-desc': 'Winner’s turnover: highest first',
        'turnover-asc': 'Winner’s turnover: lowest first',
        'share-desc': 'Contract against turnover: largest first',
      },
    },
    table: {
      caption: 'Awarded contracts',
      winner: 'Winner',
      registered: 'Registered',
      authority: 'Buyer',
      price: 'Contract price, € excl. VAT',
      offers: 'Bidders',
      decided: 'Decision',
      tender: 'Tender',
      eis: 'EIS',
      eisFor: 'EIS: {authority}',
      person: 'Private person',
      foreign: 'Foreign company',
      framework: 'framework agreement',
      registeredAfter: 'registered after the decision',
      ageUnderMonth: 'under a month old',
      ageMonths: '{months} mo. old',
      ageYears: '{years} y old',
      ageYearsMonths: '{years} y {months} mo. old',
      turnover: 'Turnover',
      turnoverLabel: 'Winner’s turnover',
      reportMonths: '{months} mo.',
      employees: {
        one: '{count} employee',
        other: '{count} employees',
      } as PluralForms,
      // The words after the times are read aloud only: the badge is short so that the table fits.
      turnoverTimes: 'contract {times}×',
      turnoverTimesRest: ' the turnover',
      // The badge of a long contract says it is one year of it that is compared.
      turnoverTimesYear: 'contract per year {times}×',
      turnoverTimesYearRest: ' the turnover (one year of the contract is compared)',
      // Under the number of tenders: the ordinary competition adds nothing, these are what the eye should find.
      procedureDirect: 'without a call',
      procedureUnstated: 'procedure not stated',
      oneTender: 'one tender',
      oneTenderRest: ' in a competition',
      // Under the price of a contract longer than a year.
      termYears: {
        one: 'for {count} year',
        other: 'for {count} years',
      } as PluralForms,
      termMonths: {
        one: 'for {count} month',
        other: 'for {count} months',
      } as PluralForms,
      noTurnover: 'no turnover',
    },
    empty: {
      title: 'No contracts match',
      description: 'Try fewer filters, or a different name.',
    },
    panel: {
      winner: {
        number: 'Registration number',
        registered: 'Registered',
        removed: 'Removed from the register',
        contracts: 'Contracts in the list',
        buyers: 'Buyers',
        reportsTitle: 'Annual reports',
        reportsCaption: 'Annual reports, newest first',
        noReports: 'The register’s open data holds no annual report for this company.',
        period: 'Year',
        turnover: 'Turnover',
        profit: 'Profit or loss',
        equity: 'Equity',
        employees: 'Employees',
        empty: 'The list holds no contracts for number {id}.',
      },
      buyer: {
        number: 'Registration number',
        contracts: 'Contracts in the list',
        winners: 'Different winners',
        oneTender: 'Competitions with one tender',
        oneTenderValue: '{share}, {single} of {stated}',
        oneTenderNone: 'No competition states a number of tenders.',
        oneTenderNote:
          'This share is counted over competitions that are not framework agreements and that state a number of tenders: the same rows the “one tender” mark is given to. Direct awards, framework agreements and rows with no procedure type are not in it.',
        empty: 'The list holds no contracts for number {id}.',
      },
    },
    pagination: {
      label: 'Pages of contracts',
      previous: 'Go to previous page',
      next: 'Go to next page',
      page: 'Go to page {page}',
      current: 'Page {page}, current page',
    },
  },
  about: {
    metaTitle: 'How to read this data',
    title: 'How to read this data',
    description: 'Where each figure comes from, what each mark means and what it does not mean.',
    what: {
      title: 'What this is',
      body: 'Every public procurement contract award published by the Procurement Monitoring Bureau since 25 October 2023, one row per winner of each lot, joined to the Register of Enterprises’ open data. Updated every night.',
      links:
        'A winner’s name and a buyer’s name in the list are links to that company’s or that buyer’s contracts. Above the list stands a panel: for a company, its facts from the register and its annual reports; for a buyer, the number of its contracts, the number of different winners and the share of its competitions with one tender.',
    },
    mark: {
      title: 'A mark is a question, not an answer',
      body: 'The marks on this site point at contracts that may be worth a closer look. They are not evidence that anyone did anything wrong. A new company can be a spin-off of an old one; a small company can win a large contract together with subcontractors; one tender can be all a small market has. Before drawing any conclusion, read the procurement’s documents (the EIS link on each row) and ask the buyer.',
    },
    marks: {
      title: 'The marks',
      age: {
        title: 'The winner’s age',
        body: 'The time from the company’s registration to the decision. Marked under two years. Researchers who tested this on Swedish and Hungarian data found companies under a year old somewhat more often the only bidder; they also warn that an honest start-up looks the same.',
      },
      turnover: {
        title: 'The contract against the turnover',
        body: 'The contract’s price beside the winner’s net turnover in its last financial year that ended before the decision, from the annual report filed with the Register of Enterprises. Marked when the price is at least the turnover. In the list it is a badge under the turnover: “contract 2.0×” means the price is twice the turnover, and “no turnover” means the turnover is 0.',
        term: 'A contract that runs longer than a year is compared by one year’s part of its price: the price times 365.25, divided by the number of days from the contract’s start (or, when none is stated, its conclusion) to the end the notice states. A three-year contract of 3.6 million euros is set against 1.2 million, not 3.6. Such a contract shows how long it runs under its price, and its badge says “per year”. A contract of up to about twelve and a half months (380 days) from its conclusion is compared whole, because a one-year contract is often signed some days before it starts. So is one whose notice states no end.',
        limits:
          'Not marked for a group of several companies, for a framework agreement, or when the last report is more than two years old. An annual report is shown from the company’s own report, never a group’s consolidated one, and only for financial years that ended in 2020 or later. A first financial year may be shorter or longer than twelve months (the list says so when it is); a company that belongs to a group may be larger than its own report shows. No published study gives a threshold for this comparison: it is shown as context.',
      },
      procedure: {
        title: 'The kind of procedure',
        body: 'Each row says how the contract was awarded, from the procedure type stated in the notice. “Competition”: a call for tenders was published (an open or restricted procedure, a negotiated procedure with a call, a competitive dialogue); the list shows nothing extra for it. “Without a call”: a negotiated procedure without a call for competition, the voluntary notice of such an award, or a notice that states a reason for awarding without a call; the law lists the cases where a buyer may do this, for example when only one supplier can deliver, or in an emergency. “Procedure not stated”: the notice gives no procedure type.',
        unstated:
          'Notices of buyers that spend project money under Cabinet Regulation No. 104, and of utilities procurements under guidelines, state no procedure type. Their rows are shown as “procedure not stated”, never as a competition.',
      },
      tenders: {
        title: 'The number of tenders',
        body: 'As the buyer stated it. A competition that drew one tender is marked “one tender”. Studies of procurement treat a single tender in a competition as a reason to look more closely; the definition used here is the Procurement Monitoring Bureau’s own, which leaves out voluntary notices, direct awards, framework agreements and lots with no result. One tender is a reason to look and nothing more: a small market can have one supplier that can do the job. A procedure without a call is lawful in the cases the law lists, so one tender there is not marked.',
        panel:
          'The buyer’s panel counts only competitions that are not framework agreements and that state a number of tenders, the rows the mark is given to; direct awards, framework agreements and rows with no procedure type are not in its share.',
      },
    },
    missing: {
      title: 'What is not here',
      body: 'Two kinds of procurement for 25 October 2023 to the end of 2025 (the list’s own note says which); everything before 25 October 2023; who else submitted a tender (the notices name winners only); owners and board members (this site names no private person).',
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
  },
};
