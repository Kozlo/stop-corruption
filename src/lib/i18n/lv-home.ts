import type { Dictionary } from '@/lib/i18n/dictionary';

/** The Latvian text of the home page (the landing page). */
export const lvHome: Dictionary['home'] = {
  metaTitle: 'Katrs publiskais līgums Latvijā un uzņēmums aiz tā',
  description:
    'Bezmaksas, atvērts saraksts ar visiem publisko iepirkumu līgumiem, kas Latvijā piešķirti kopš 2023. gada oktobra. Katrs uzvarētājs ir sasaistīts ar Uzņēmumu reģistru, un atzīmes norāda uz līgumiem, kurus var būt vērts aplūkot tuvāk.',
  hero: {
    eyebrow: 'Publiskie iepirkumi Latvijā, no atvērtajiem datiem',
    title: 'Katrs publiskais līgums Latvijā un uzņēmums aiz tā',
    lead: 'Kas pirka, kas uzvarēja, par cik un pret cik pretendentiem: par katru līgumu, kas piešķirts kopš 2023. gada oktobra. Katrs uzvarētājs ir sasaistīts ar Uzņēmumu reģistru, tāpēc redzams, cik vecs bija uzņēmums, kāds ir tā apgrozījums un ko var būt vērts aplūkot tuvāk.',
    primary: 'Skatīt līgumus',
    secondary: 'Kur skatīties',
    note: 'Bez maksas un bez konta. Atjaunots katru nakti.',
  },
  sample: {
    label: 'Piemērs: viens līgums sarakstā. Uzņēmums, pasūtītājs un skaitļi ir izdomāti.',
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
    contracts: 'Līgumi sarakstā',
    contractsNote: 'kopš 2023. gada 25. oktobra',
    single: 'Konkursi ar vienu pretendentu',
    singleNote: 'ES galvenais vājas konkurences rādītājs',
    limit: 'Mazie iepirkumi pie robežas',
    limitNote: 'cena 5% robežās no sliekšņa',
    updated: 'Dati līdz',
    updatedNote: 'katru nakti nolasīti no datu plūsmas',
  },
  why: {
    title: 'Kāpēc šī vietne tika izveidota',
    lead: 'Publisko naudu tērē atklāti. Arī ziņas par to ir publiskas, taču tās ir pa daļām, un neviens tās nesaliek kopā.',
    apart: {
      title: 'Fakti ir publiski, bet atsevišķi',
      body: 'Iepirkumu uzraudzības birojs publicē katru līguma piešķiršanu, Uzņēmumu reģistrs — katru uzņēmumu. Neviens no tiem nerāda otra datus, un netika atrasts neviens publisks rīks, kas Latvijas uzvarētājus parādītu blakus to reģistra datiem.',
    },
    pattern: {
      title: 'Atsevišķā paziņojumā likumsakarība nav redzama',
      body: 'Viens pretendents, dažus mēnešus vecs uzņēmums, cena eiro zem robežas: katrs no tiem pats par sevi ir parasts. Visos viena pasūtītāja vai viena uzņēmuma līgumos kopā likumsakarība ir tā, kas kaut ko pasaka.',
    },
    again: {
      title: 'Uzbūvēta no jauna un tālāk',
      body: 'Pirmā Pretkorupcijas datubāze apstājās, kad 2025. gada decembrī beidzās biroja vecā datu plūsma. Šī ir tā pati ideja, uzbūvēta no jauna uz jaunās plūsmas un attīstīta tālāk: uzņēmuma skaitļi blakus katrai cenai, atzīmes un gatavie skati.',
    },
  },
  how: {
    title: 'Kā tas darbojas',
    lead: 'Nekas netiek ievadīts ar roku. Katru nakti saraksts tiek izveidots no jauna no diviem atvērtiem reģistriem.',
  },
  uses: {
    title: 'Ko ar to var darīt',
    lead: 'Žurnālistiem, pētniekiem un uzraugiem, pašiem pasūtītājiem un ikvienam, kas maksā nodokļus Latvijā.',
    search: {
      title: 'Meklēt visos līgumos',
      body: 'Pēc pasūtītāja, uzvarētāja, cenas, datuma, pretendentu skaita vai procedūras veida, un kārtot pēc jebkuras kolonnas.',
    },
    company: {
      title: 'Redzēt uzņēmumu aiz cenas',
      body: 'Kad tas reģistrēts, tā apgrozījums un darbinieki, blakus katram līgumam, ko tas ieguvis.',
    },
    follow: {
      title: 'Sekot vienam uzņēmumam vai pasūtītājam',
      body: 'Visi līgumi, ko uzņēmums ieguvis, ar tā gada pārskatiem. Visi līgumi, ko pasūtītājs piešķīris, un cik bieži tā konkursos bija viens pretendents.',
    },
    views: {
      title: 'Sākt no tā, kur skatīties',
      body: '{count} gatavi skati ar likumsakarībām, ko pētījumi un uzraugi saista ar risku, un katram — iemesli, kāpēc viss var būt kārtībā.',
    },
    export: {
      title: 'Paņemt datus līdzi',
      body: 'Jebkuru atlasītu sarakstu kā CSV failu izklājlapai vai kā plūsmu, kas paziņo par jauniem līgumiem.',
    },
    explained: {
      title: 'Katra atzīme izskaidrota',
      body: 'Ko nozīmē katra atzīme, no kurienes nāk ideja un cik labi tā pārbaudīta — vienā lapā.',
    },
  },
  principles: {
    title: 'Jautājums, nevis atbilde',
    lead: 'Atzīme norāda uz līgumu, kuru var būt vērts aplūkot tuvāk. Tā nekad nav pierādījums, ka kāds rīkojies nepareizi.',
    verdict: {
      title: 'Bez spriedumiem, bez vērtējuma',
      body: 'Katra atzīme ir patstāvīga un pasaka, cik labi tā pārbaudīta. Nekas netiek sarindots un nekas netiek saskaitīts vienā skaitlī.',
    },
    persons: {
      title: 'Fiziskas personas netiek nosauktas',
      body: 'Uzvarētājs, kas ir fiziska persona, ir parādīts kā tāds, bez vārda.',
    },
    open: {
      title: 'Atvērts līdz pašam pamatam',
      body: 'Atvērtie dati ar licenci CC0 un pirmkods vietnē GitHub: katru skaitli var pārbaudīt pret tā avotu.',
    },
  },
  closing: {
    title: 'Sāciet ar līgumiem',
    lead: 'Vai vispirms izlasiet, no kurienes nāk katrs skaitlis un ko nozīmē katra atzīme.',
    primary: 'Skatīt līgumus',
    secondary: 'Kā to lasīt',
  },
};
