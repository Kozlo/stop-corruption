# Research: red flags in procurement, and similar tools

Background to what this site shows and what it could show next. Written on
7 December 2026 from research done on 6 and 7 December; the ready-made views,
the mark "at the limit" and the filter "repeated single tenders" were added on
15 December 2026 (sections 1, 3, 5 and 6). What each mark on the
site means is on the site itself, at `/about`; this page is where the marks
come from, what was looked at and left out, and who else does this kind of
work.

How to read it:

- **Read** means the source was opened and read. **Summary** means it was
  seen only through a search engine's summary, or through a tool that
  summarises a page. **Not verified** means neither.
- Many of the tools below refused automated reading, so the section on
  similar tools rests on summaries more than the section on red flags does.
- A red flag is a question, not a finding. Every source below says so in its
  own words, and so does this site.

## 1. What the site shows, and where it came from

| On the site                                                                                                  | Where the idea comes from                                                                         | How well it is tested                                                                          |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| The number of tenders received, and a filter for at most one                                                 | The EU Single Market Scoreboard's main indicator; the Corruption Risk Index of Fazekas and others | The best tested of all (section 2). The site cannot yet tell a competition from a direct award |
| A winner registered less than a year before the decision                                                     | A study of Sweden and Hungary (Fazekas and Tóth, 2017)                                            | One study; its authors warn that a new, honest firm looks the same                             |
| The winner's turnover and employees beside the price, and a mark where the contract is at least the turnover | The owner's idea. The EU's anti-fraud office and the U4 centre mention it as something to look at | **No source gives a threshold.** The site calls it context, not a signal                       |
| All contracts of one company, and of one buyer                                                               | Hlídač státu (Czechia) and nearly every tool in section 5                                         | A way to read the data, not a flag                                                             |
| A page that says what each mark means and does not mean                                                      | The same tools; the Open Contracting Partnership's guide                                          |                                                                                                |
| A small procurement priced at 95% of its limit or more ("at the limit"), a mark and a filter                 | Hlídač státu's "contracts just under the limit"; Civio (Spain) on prices bunched under the limit  | A pattern in the data (section 3), not a test of outcomes. Many such prices are a term ceiling |
| The same buyer and company in three or more procedures with one tender ("repeated single tenders"), a filter | The OECD's advice that a pattern over time says more than one event; DoZorro's supplier checks    | Not tested by any study read. Counts only, never prices                                        |
| Ready-made views ("Red flags", `/flags`): each view's filters, why it can matter, why it may be in order     | Hlídač státu's risk page per body; DoZorro's risk filters; Integrity Watch Red Flags              | Each card says how well tested its signal is. No score, no ranking                             |

## 2. Red flags, and how well they are tested

The fullest public catalogue is the Open Contracting Partnership's guide of
2024: 73 indicators, each with a formula. Most of them need every tender
that was submitted, with its price. Latvia's award notices name the winner
and give the number of tenders, so most of the 73 are out of reach here.

The flags with a test behind them:

| Flag                                                                                     | Evidence                                                                                                         | On this site                                                                                                                                 |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| One tender in a competitive procedure                                                    | Goes with higher prices in all five countries of an IMF working paper (2022). The EU scoreboard's main indicator | Built: a mark and a filter, by the Procurement Monitoring Bureau's definition (a competition, not a framework agreement, exactly one tender) |
| No published call, or a procedure that is not open                                       | Higher prices in four of the five countries, lower in one                                                        | Built: each row says "without a call" where it is so, and the list filters by kind of procedure                                              |
| A short time to submit a tender; a very short or very long time to decide                | Part of the same index                                                                                           | Needs the call's dates, which the site does not import. Planned                                                                              |
| Prices bunched just under a legal threshold                                              | Czech and EU studies (summaries)                                                                                 | Needs only prices and the thresholds in force. Planned                                                                                       |
| One supplier's share of a buyer's spending                                               | Part of the index; the Open Contracting guide gives 40% as an example                                            | The site never adds prices up (section 3). A definition is needed first                                                                      |
| A company under a year old                                                               | Sweden and Hungary: such firms were 2 to 3 points more often single bidders                                      | Shown                                                                                                                                        |
| Owners who are party donors or officials                                                 | Czech and Lithuanian studies of party donors (summaries)                                                         | Not built: it needs data about persons (section 6)                                                                                           |
| Bidders that share an owner, an address or a director; cover bids; a winner that rotates | Used by competition authorities. Latvia's construction cartel of 2021 fits the pattern                           | Needs every bidder, not only the winner. Planned as research first                                                                           |
| Contract size against the winner's turnover                                              | None found                                                                                                       | Shown as context                                                                                                                             |

What the tests say about flags in general:

- **They are associations.** In the IMF paper one more flag of seven went
  with prices 1% to 5.5% higher, depending on the country. The paper itself
  says market structure may explain part of it.
- **They predict badly one contract at a time.** A study of Italian roadworks
  (Decarolis and Giorgiantonio, 2022) tested 18 flags against whether a
  winner's owner or manager was later investigated. Simple models were right
  about one time in four. Flags that firms knew were watched pointed the
  wrong way, which the authors read as avoidance.
- **One study found nothing.** A World Bank paper of 2010 (summary only)
  found that contracts known to be tainted did not show more flags than the
  rest.
- **A pattern over time says more than one event.** That is the OECD's
  advice on bid rigging, and the reason this site has views of one company
  and one buyer.
- **Flags are not one scale.** An Italian study (2023, abstract) found that
  15 flags measure different things and cannot stand in for each other. No
  source that was read tested how the public reads a single combined score.
  This site shows separate marks and no score.

## 3. What the site's own data showed

Measured on every award of September to November 2026 (7,264 rows; 6,931
with a Latvian company; 2,117 companies), before anything was built:

| Signal                                                      | Rows                   | What was done                                                                                                                              |
| ----------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Price at least the winner's turnover the year before        | 97 of 5,218 comparable | Built. A group's contract overstates it. Since 7 December 2026 a contract longer than 380 days is compared by one year's part of its price |
| Price at least half, and at least twice, the turnover       | 197 and 47             | The filter's other two steps                                                                                                               |
| A turnover of exactly 0                                     | 11                     | Its own mark                                                                                                                               |
| No employees, price from EUR 50,000                         | 7                      | Too few for a mark; the number of employees is shown                                                                                       |
| Negative equity                                             | 246 (3.7%)             | Shown in the company's table of reports, not as a mark                                                                                     |
| A loss in the year                                          | 1,241 (18.9%)          | Not a signal                                                                                                                               |
| Insolvency, liquidation or suspension in force at the award | 0, 0 and 0             | The law excludes such bidders, and the data agrees. Not built                                                                              |
| A company on the register's sanctions-risk list             | 0                      | The list has 69 entries, most of them persons. Not built                                                                                   |
| Registered under a year before the decision                 | 48 (0.7%)              | Already shown. It never coincided with a single tender in these three months                                                               |
| Several winners of one buyer at one legal address           | 183                    | Company data only, and weak alone: shared office addresses. Not built                                                                      |

Measured on 15 December 2026, on the feed's own files for September to November
2026 (7,125 rows after replacements and cancellations), read in a browser:

| Signal                                                                          | Rows                                                        | What was done                                                                                                                         |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Small procurement (`law-9`), goods or services, priced at 95–100% of EUR 42,000 | 143, against about 20 in each 5% band from 50% to 95%       | Built: the mark "at the limit" and its filter. 94 of 145 near the limit were EUR 41,999 or more, and 50 of 145 had one tender         |
| The same at the works limit, EUR 170,000                                        | 1 (only 19 small works procurements above half the limit)   | Included in the mark; too few to say anything                                                                                         |
| National procedures (`pil-under`) near EUR 140,000                              | 22 at 95–100%, against about 9 per band below               | Not built: the EU threshold differs by buyer, and the bump is small                                                                   |
| One buyer and one company with one tender in 2, or 3 or more, procedures        | 57 pairs (191 rows) and 6 pairs (32 rows) in three months   | Built as a filter at 3, counted over the whole list, by procedure                                                                     |
| A price-only award won above the lowest tender                                  | 459 of 1,312 lots that state both, most more than 50% above | Not built: the feed's lowest offer is often a unit price (EUR 97.55 against a contract of 600,000), so the comparison is mostly noise |
| Several small procurements of one buyer from one company summing over the limit | 15 pairs (44 contracts) in three months                     | Not built: it adds prices up, which this site does not (below); the owner's to decide                                                 |

Two facts about tenders from the same three months: in open competitions 23%
of awards had one tender; in negotiated procedures without a published call
84% did, by design. That is why the filter "at most one tender" needed the
kind of procedure before it meant much. Since 7 December 2026 the list keeps
it: after the whole history was read again, 79,461 of 84,655 rows were a
competition, 3,053 a procedure without a call and 2,141 stated none, and
15,369 rows carried the mark "one tender".

Why the site adds no prices up: a framework agreement has no price, a
group's price is repeated for each of its members, and a contract over
several lots is repeated for each lot.

## 4. Latvia

- **Thresholds** (Public Procurement Law, until the end of 2027): EUR 10,000
  for goods and services and 20,000 for works start the simplified
  procedure; EUR 42,000 and 170,000 start the full procedures; the EU's
  thresholds are EUR 140,000 and 5.4 million. The law changes on 1 January
  2028; the new figures were not verified.
- **The state's own indicators.** The Procurement Monitoring Bureau
  publishes indicators per buyer since July 2026
  (https://info.iub.gov.lv/kpi-metric; its method workbook was read). The
  share of lots with one tender is green up to 10%, yellow to 20% and red
  above, which are the EU scoreboard's bands. Its count leaves out voluntary
  notices, direct awards, lots with no result and framework agreements.
  The indicators are about buyers and use nothing from the Enterprise
  Register: no company age, no turnover. That is the gap this site fills.
- **Single tenders.** About 28% of Latvian contracts had one bidder against
  29% in the EU, by the scoreboard as quoted by the Foreign Investors'
  Council (https://www.ficil.lv/?p=23524; the year is not stated there). No
  official national figure for 2024 or 2025 was verified.
- **Cartels.** The Competition Council fined ten construction companies EUR
  16.7 million in 2021 for agreeing in advance who wins, who submits a cover
  offer and who stays out, over about 70 tenders
  (https://www.kp.gov.lv/en/article/competition-council-fines-10-construction-companies-participating-cartel,
  read). Later cases in road building and engineering networks were seen in
  summaries only. The Council's guidance on related companies says that bids
  must be prepared independently even when companies are related.
- **Exclusions.** About nine in ten exclusions from Latvian procurement are
  for tax debt (State Audit Office, 2024, as reported by LSM).

## 5. Similar tools

### Latvia

| Tool                                                            | Who                                          | What it does                                                                                                                                                                                     | How it was read |
| --------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------- |
| The bureau's data portal, https://info.iub.gov.lv               | Procurement Monitoring Bureau                | Notice search, complaints, a contracts register, indicators per buyer and a ranking of buyers                                                                                                    | Read in part    |
| The bureau's open data, https://www.iub.gov.lv/lv/atvertie-dati | The same                                     | The daily files this site imports                                                                                                                                                                | Read            |
| Delna, https://delna.lv                                         | Transparency International's Latvian chapter | Integrity pacts and monitoring of single projects. A 2024 hackathon prototype joined winners, beneficial owners and import data. "Deputāti uz Delnas" shows members of parliament's declarations | Read in part    |
| The party finance database, https://knab.gov.lv/en/financing    | The anti-corruption bureau (KNAB)            | Searchable donations to parties                                                                                                                                                                  | Summary         |
| Journalism                                                      | LTV's "De Facto" and others                  | Single investigations of who wins contracts; no standing dataset was found                                                                                                                       | Summary         |
| A study for the Finance Ministry, 2025                          | Riga Technical University                    | A graph of bidders from the bureau's data, to test whether public data can show restricted competition                                                                                           | Summary         |
| Lursoft, Firmas.lv                                              | Companies                                    | Paid company information. Neither home page mentions procurement                                                                                                                                 | Home pages only |

No standing public tool was found that shows Latvian winners beside
Enterprise Register data.

### The region

| Tool                                                                         | Country                                               | What it does                                                                                                                                                                                                                             | How it was read                                 |
| ---------------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Hlídač státu, https://www.hlidacstatu.cz                                     | Czechia                                               | Contracts, subsidies, tenders, politicians and sponsors; a page per company and per buyer; a risk rating of institutions; alerts for registered users; an API; training for journalists. Its checks carry a line that they prove nothing | Impact report read                              |
| Ausa Riigi Valvur, https://heakodanik.ee/en/?p=16214                         | Estonia                                               | The procurement register joined to the business register and to party finance, with full download                                                                                                                                        | Read                                            |
| DoZorro, https://dozorro.org                                                 | Ukraine                                               | Citizens and monitors report violations on tenders, and authorities answer on the platform; about 40 risk indicators                                                                                                                     | An account of it read                           |
| Red Flags, https://redflags.eu                                               | Hungary                                               | About 40 rule-based indicators on EU notices, with coloured flags                                                                                                                                                                        | Summary                                         |
| Integrity Watch Red Flags, https://transparency.eu/integrity-watch-red-flags | EU, Latvia among nine countries with national notices | Transparency International's tool: 20 indicators on EU-funded and national notices, filters by country, sector, kind of buyer and indicator; no regional map for Latvia                                                                  | Page read (the indicators are not listed there) |
| Tenders Guru, https://tenders.guru                                           | Hungary, Poland, Romania, Spain                       | Pooled and cleaned procurement data; it does not flag                                                                                                                                                                                    | Summary                                         |

### Elsewhere

| Tool                                      | What it does                                                                                                    | How it was read |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------- | --------------- |
| Opentender, https://opentender.eu         | 35 jurisdictions; the Corruption Risk Index: single bidding and a few other flags, each scored                  | Summary         |
| Cardinal, https://cardinal.readthedocs.io | Open-source code for eleven of the Open Contracting indicators. Most need every bid                             | Read            |
| Alice (Brazil)                            | A government robot that reads tenders and sends alerts to auditors: 35,000 alerts, 729 audits by its own report | Summary         |

What the tools do to help a reader find a suspicious contract (added 15
December 2026):

- **Hlídač státu** has a risk page for each public body, by year: the share of
  its contracts with no price, priced just under the limit for a tender, and
  with serious defects, each rated low, medium or high and linked to the
  search behind it, under a line that the check proves nothing (read, for one
  body).
- **DoZorro** launched its risk indicators in 2017 with 16 checks, among them
  unusually large savings and a supplier that works with one buyer only, and
  a top list of buyers by risk (an account by Transparency International
  Ukraine, read).
- **Civio** grouped Spain's small contracts by buyer, supplier and year, and
  found contracts that together passed the limit, many on the same day, and
  prices bunched just under it (Open Contracting Partnership's account, read).

### What the lasting ones have in common

- A state data feed, and a funder or an owner.
- Pages per company and per buyer, joins to other registers, a download or
  an API, a method page, and a line that a flag is not an accusation.
- The joins matter more than any score. The Estonian tool and Delna's
  prototype are valuable for what they put side by side.
- The tools with measured results have a route from a flag to someone who
  acts: authorities that answer on the platform, alerts sent to auditors,
  or journalists who are helped to use it. A dashboard alone has little
  published effect.

What one person can do cheaply is the first three. What takes an
organisation: community monitoring, following up what happened, alerts
tailored to auditors.

## 6. Ideas, and their state

| Idea                                                         | State on 7 December 2026                                                                                |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| A page per company and per buyer                             | Built                                                                                                   |
| A method page; a line saying how fresh the data is           | Built                                                                                                   |
| Tell an open competition with one tender from a direct award | Built, with the contract's term: one year of a long contract is set against the turnover                |
| The call's dates beside the award                            | Planned, after measuring how many awards can be joined to their call                                    |
| Prices just under a threshold                                | Built on 15 December 2026 for small procurements (the mark "at the limit"); not for the EU thresholds   |
| Ready-made views with explanations                           | Built on 15 December 2026: the page "Red flags" (first named "Where to look") and a note above the list |
| One buyer and one company meeting again with one tender      | Built on 15 December 2026 as a filter                                                                   |
| Small purchases from one company that together pass a limit  | Built on 16 December 2026 as a filter and a view, by the owner's exception to never adding prices       |
| A feed (RSS or Atom) of new contracts in any view            | Built on 16 December 2026: an Atom feed for any filter set, linked under the list and on each view      |
| One winner's share of a buyer's contracts                    | Waits for a definition of a sum                                                                         |
| Taxes paid and the tax office's rating beside the turnover   | Planned. Both are open data by registration number                                                      |
| Who else submitted a tender                                  | Research first. The procurement system publishes yearly files of opened tenders, without prices         |
| Download of the filtered rows                                | Built on 16 December 2026: CSV, the first 5,000 rows in the list's order, headings in the language      |
| A public API                                                 | To decide: for whom. The download comes first                                                           |
| Companies that share an officer or an owner                  | On hold. It touches data about persons, and the law on public access to it changed in autumn 2026       |
| Party donations joined to winners                            | On hold for the same reason. The donations database has no bulk file                                    |
| A sanctions check                                            | Measured: nothing found in three months. A yearly re-check is planned, shown to nobody                  |
| Alerts and watchlists                                        | To decide. A feed needs no account; alerts need accounts and email, which the site does not have        |
| Reporting a suspicion, and seeing what happened              | To decide. The site cannot answer reports; it could point to the institutions that do                   |
| A page on what the site has led to                           | To decide. The site measures nothing about its visitors                                                 |

"Planned" and "to decide" mean that the owner keeps a card for it, not that
it has a date.

This site stores and shows nothing about private persons, and none of the
ideas above changes that without a decision of its owner.

## 7. Sources

Read:

- Open Contracting Partnership, "Red flags in public procurement" (2024):
  https://www.open-contracting.org/resources/red-flags-in-public-procurement-a-guide-to-using-data-to-detect-and-mitigate-risks/
- IMF working paper 2022/094 (Abdou, Basdevant, Dávid-Barrett, Fazekas), on
  the Corruption Risk Index in five countries: read through a summarising
  tool.
- Decarolis and Giorgiantonio, "Corruption red flags in public procurement"
  (2022): https://pmc.ncbi.nlm.nih.gov/articles/PMC8933377
- Fazekas and Tóth, U4 Brief 2017:6, on company-level proxies.
- OECD, "Guidelines for fighting bid rigging in public procurement" (2009
  edition).
- European Anti-Fraud Office, "Fraud in Public Procurement: a collection of
  red flags and best practices" (2017).
- World Bank, "Warning signs of fraud and corruption in procurement": read
  through a summarising tool.
- The Procurement Monitoring Bureau's indicators and their method workbook:
  https://info.iub.gov.lv/kpi-metric
- The Competition Council on the construction cartel (2021), linked above.
- Hlídač státu's impact report: https://www.hlidacstatu.cz/impact-report
- Open Contracting Partnership on Ukraine:
  https://www.open-contracting.org/impact-ukraine
- Hlídač státu's risk page of one body:
  https://www.hlidacstatu.cz/subjekt/rizika/05306035
- Transparency International Ukraine on the risk indicators:
  https://ti-ukraine.org/en/news/the-new-electronic-monitoring-tool-for-prozorro-is-launched/
- Open Contracting Partnership on Civio's contract splitting:
  https://www.open-contracting.org/2020/10/26/divide-and-conquer-red-flag-monitoring-reveals-spain-splits-contracts-to-avoid-competitive-tendering-thresholds/
- Transparency International EU, Integrity Watch Red Flags:
  https://transparency.eu/integrity-watch-red-flags
- The Finance Ministry on 2025's procurement (26% with one bid), as published by
  LV portāls on 18 February 2026:
  https://lvportals.lv/dienaskartiba/386228-pasreizejais-publisko-iepirkumu-regulejums-nenodrosina-konkurenci-2026
- Where to report: https://www.knab.gov.lv/lv/ka-zinot-knab and
  https://www.kp.gov.lv/lv/zinot-par-parkapumu

Abstract or summary only: Fazekas and Kocsis (2020) and Fazekas, Tóth and
King (2016) on the index; the Czech and Lithuanian studies of party donors;
the studies of prices under thresholds; the World Bank paper of 2010; the
Italian study of 2023.

Not verified: what Opentender and Red Flags compute today (both refused
automated reading); the bureau's ranking of buyers; what a company's page
at Lursoft or Firmas.lv shows; the thresholds from 2028; an official Latvian
single-tender share for 2024 or 2025.
