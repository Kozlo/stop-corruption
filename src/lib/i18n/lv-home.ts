import type { Dictionary } from '@/lib/i18n/dictionary';

/** The Latvian text of the home page (the landing page). */
export const lvHome: Dictionary['home'] = {
  metaTitle: 'Katrs publiskais līgums Latvijā un uzņēmums aiz tā',
  description:
    'Bezmaksas, atvērts saraksts ar visiem publisko iepirkumu līgumiem, kas Latvijā piešķirti kopš 2023. gada oktobra. Katrs uzvarētājs ir sasaistīts ar Uzņēmumu reģistru, un atzīmes norāda uz līgumiem, kurus var būt vērts aplūkot tuvāk.',
  hero: {
    eyebrow: 'Publiskie iepirkumi Latvijā, no atvērtajiem datiem',
    title: 'Katrs publiskais līgums Latvijā un uzņēmums aiz tā',
    lead: 'Kas pirka, kas uzvarēja, par cik un pret cik pretendentiem, un blakus cenai paša uzvarētāja skaitļi.',
    search: { label: 'Atrodiet uzņēmumu vai pasūtītāju', submit: 'Meklēt' },
    primary: 'Skatīt līgumus',
    note: 'Bez maksas un bez konta. Atjaunots katru nakti.',
  },
  sample: {
    label: 'Piemērs. Uzņēmums un skaitļi ir izdomāti.',
    kicker: 'Līgums piešķirts',
    date: '2026. gada 26. novembrī',
    winner: 'SIA “Paraugs”',
    buyer: 'Parauga novada pašvaldība',
    price: 'Līgumcena',
    priceValue: '41 999 €',
    bidders: 'Pretendenti',
    registered: 'Uzvarētājs reģistrēts',
    registeredValue: '2026. gada 2. aprīlī',
    note: 'Trīs atzīmes: iemesls ieskatīties tuvāk, nevis spriedums.',
  },
  figures: {
    label: 'Saraksts šodien',
    contracts: 'Līgumi kopš 2023. gada oktobra',
    single: 'Konkursi ar vienu pretendentu',
    limit: 'Mazie iepirkumi pie robežas',
    updated: 'Dati līdz',
  },
  why: {
    title: 'Kāpēc tā radīta',
    lead: 'Publiska nauda, publiski dati, bet pa daļām.',
    apart: {
      title: 'Publiski, bet atsevišķi',
      body: 'Līgumus publicē viena iestāde, uzņēmumus — cita. Šeit tie satiekas.',
    },
    pattern: {
      title: 'Likumsakarības, nevis atsevišķi paziņojumi',
      body: 'Viens pretendents vai jauns uzņēmums pats par sevi nozīmē maz. Visos pasūtītāja līgumos tas var nozīmēt daudz.',
    },
    again: {
      title: 'Uzbūvēta no jauna',
      body: 'Pirmā datubāze apstājās, kad 2025. gadā beidzās vecā datu plūsma. Šī darbojas uz jaunās.',
    },
  },
  how: {
    title: 'Kā tas darbojas',
    steps: {
      read: {
        title: 'Nolasa',
        body: 'Katru jaunu paziņojumu par līguma piešķiršanu, katru nakti.',
      },
      join: { title: 'Sasaista', body: 'Katru uzvarētāju ar Uzņēmumu reģistru.' },
      mark: { title: 'Atzīmē', body: 'Likumsakarības, ko vērts aplūkot tuvāk, nekad spriedumu.' },
    },
  },
  uses: {
    title: 'Ko var darīt',
    search: {
      title: 'Meklēt visos līgumos',
      body: 'Pēc pasūtītāja, uzvarētāja, cenas vai datuma.',
    },
    company: {
      title: 'Redzēt, kas uzvarēja',
      body: 'Uzņēmuma vecums, apgrozījums un darbinieki blakus cenai.',
    },
    follow: {
      title: 'Sekot vienam vārdam',
      body: 'Visi viena uzņēmuma vai viena pasūtītāja līgumi.',
    },
    views: {
      title: 'Sākt no riska pazīmēm',
      body: '{count} pazīmes, ko saista ar risku, katra ar paskaidrojumu.',
    },
  },
  closing: {
    title: 'Sāciet ar līgumiem',
    lead: 'Atzīme ir jautājums, nevis atbilde.',
    primary: 'Skatīt līgumus',
  },
};
