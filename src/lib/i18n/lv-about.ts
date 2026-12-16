import type { Dictionary } from '@/lib/i18n/dictionary';

/** The Latvian text of the page that says how to read the data. */
export const lvAbout: Dictionary['about'] = {
  metaTitle: 'Kā lasīt šos datus',
  title: 'Kā lasīt šos datus',
  description: 'No kurienes nāk katrs skaitlis, ko nozīmē katra atzīme un ko tā nenozīmē.',
  toc: 'Šajā lapā',
  steps: {
    notices: {
      title: 'Paziņojumi',
      body: 'Katrs līguma piešķiršanas paziņojums, ko publicē Iepirkumu uzraudzības birojs, tiek nolasīts katru nakti.',
    },
    register: {
      title: 'Uzņēmumi',
      body: 'Katrs uzvarētājs ir sasaistīts ar Uzņēmumu reģistra datiem: kad tas reģistrēts un kādi ir tā gada pārskati.',
    },
    marks: {
      title: 'Atzīmes',
      body: 'Atzīmes norāda uz rindām, kuras varētu būt vērts aplūkot tuvāk, un lapa “Kur skatīties” tās apkopo gatavos skatos. Neviena no tām nav spriedums.',
    },
  },
  what: {
    title: 'Kas tas ir',
    body: 'Visi publisko iepirkumu līgumu piešķiršanas rezultāti, ko Iepirkumu uzraudzības birojs publicējis kopš 2023. gada 25. oktobra: viena rinda katram uzvarētājam katrā iepirkuma daļā, ar pievienotiem Uzņēmumu reģistra atvērtajiem datiem. Dati tiek atjaunoti katru nakti.',
    links:
      'Uzvarētāja un pasūtītāja nosaukums sarakstā ir saite uz attiecīgā uzņēmuma vai pasūtītāja lapu ar tā līgumiem. Šīs lapas virsraksts ir tā nosaukums, un tā sākas ar skaitļiem: uzņēmumam — reģistra dati un apgrozījums pa gadiem, pasūtītājam — līgumu skaits, dažādu uzvarētāju skaits un to konkursu daļa, kuros bija viens pretendents.',
  },
  mark: {
    title: 'Atzīme ir jautājums, nevis atbilde',
    body: 'Šīs vietnes atzīmes norāda uz līgumiem, kurus var būt vērts apskatīt tuvāk. Tās nav pierādījums, ka kāds rīkojies nepareizi. Jauns uzņēmums var būt izveidots uz vecāka uzņēmuma bāzes; mazs uzņēmums kopā ar apakšuzņēmējiem var iegūt lielu līgumu; mazā tirgū var nebūt vairāk par vienu pretendentu. Pirms izdarāt secinājumus, izlasiet iepirkuma dokumentus (EIS saite katrā rindā) un pajautājiet pasūtītājam.',
  },
  marks: {
    title: 'Atzīmes',
    lead: 'Katra atzīme sarakstā redzama kā neliela nozīmīte, kā zemāk. Skaitļi attēlos ir izdomāti.',
    inList: 'Sarakstā',
    details: 'Sīkāk',
    age: {
      title: 'Uzvarētāja vecums',
      summary: 'Atzīmē, ja uzņēmums lēmuma dienā bija jaunāks par diviem gadiem.',
      diagram: {
        label: 'Uzņēmums, kas reģistrēts 1 gadu un 4 mēnešus pirms lēmuma',
        registered: 'Reģistrēts',
        decision: 'Lēmums',
        zone: 'Atzīmē: pirmie divi gadi',
        years: '{count} g.',
      },
      body: 'Laiks no uzņēmuma reģistrācijas līdz lēmumam. Atzīmēts, ja uzņēmums ir jaunāks par diviem gadiem. Pētnieki, kas to pārbaudīja Zviedrijas un Ungārijas datos, atklāja, ka uzņēmumi, kas jaunāki par gadu, nedaudz biežāk ir vienīgie pretendenti; viņi arī brīdina, ka godīgs jaunuzņēmums izskatās tāpat.',
    },
    turnover: {
      title: 'Līgums pret apgrozījumu',
      summary:
        'Atzīmē, ja līgumcena ir vismaz tikpat liela kā uzvarētāja apgrozījums tā pēdējā finanšu gadā.',
      diagram: {
        label: '2,0 milj. € līgums uzņēmumam ar 1,0 milj. € apgrozījumu',
        turnover: 'Apgrozījums',
        contract: 'Līgums',
        longLabel: 'Trīs gadu līgums par 3,6 milj. €: salīdzina viena gada daļu',
        whole: 'Trīs gadi',
        year: 'Viens gads',
      },
      body: 'Līgumcena blakus uzvarētāja neto apgrozījumam tā pēdējā finanšu gadā, kas beidzās pirms lēmuma, pēc Uzņēmumu reģistrā iesniegtā gada pārskata. Atzīmēts, ja līgumcena ir vismaz tikpat liela kā apgrozījums. Sarakstā tā ir nozīmīte pie apgrozījuma: “līgums 2,0×” nozīmē, ka līgumcena ir divreiz lielāka par apgrozījumu, bet “bez apgrozījuma” — ka apgrozījums ir 0.',
      term: 'Līgums, kas ilgst ilgāk par gadu, tiek salīdzināts pēc vienas gada daļas no tā cenas: cena, kas reizināta ar 365,25 un dalīta ar dienu skaitu no līguma sākuma (vai, ja tas nav norādīts, noslēgšanas dienas) līdz paziņojumā norādītajam beigu datumam. Trīsgadu līgums ar cenu 3,6 miljoni eiro tiek salīdzināts ar 1,2 miljoniem, nevis ar 3,6. Šādam līgumam zem cenas ir norādīts, cik ilgi tas ilgst, un tā nozīmītē ir rakstīts “gadā”. Līgums, kas ilgst līdz aptuveni divpadsmit ar pusi mēnešiem (380 dienām) no tā noslēgšanas, tiek salīdzināts pilnā apmērā, jo gada līgumu bieži noslēdz dažas dienas pirms tā sākuma. Tāpat tiek salīdzināts līgums, kura paziņojumā nav norādīts beigu datums.',
      limits:
        'Nav atzīmēts vairāku uzņēmumu grupai, ietvarlīgumam vai gadījumā, ja pēdējais pārskats ir vecāks par diviem gadiem. Apgrozījums tiek ņemts no paša uzņēmuma gada pārskata, nekad no grupas konsolidētā pārskata, un tikai par finanšu gadiem, kas beidzās 2020. gadā vai vēlāk. Pirmais finanšu gads var būt īsāks vai garāks par 12 mēnešiem (ja tā ir, sarakstā tas ir norādīts); uzņēmums, kas pieder grupai, var būt lielāks, nekā rāda tā paša pārskats. Neviens publicēts pētījums nenosaka šī salīdzinājuma slieksni, tāpēc tas tiek rādīts kā konteksts.',
    },
    procedure: {
      title: 'Procedūras veids',
      summary: 'Kā līgums piešķirts. Parastam konkursam nekas papildus netiek rādīts.',
      diagram: {
        competition: 'Konkurss',
        competitionShows: 'nekas papildus',
        direct: 'Bez izsludināšanas',
        unstated: 'Nav norādīts',
      },
      body: 'Katra rinda norāda, kā līgums piešķirts, pēc paziņojumā norādītā procedūras veida. “Konkurss”: tika publicēts paziņojums par līgumu (atklāts vai slēgts konkurss, sarunu procedūra ar paziņojumu, konkursa dialogs); sarakstā tam nekas papildus netiek rādīts. “Bez izsludināšanas”: sarunu procedūra bez paziņojuma par līgumu, brīvprātīgs paziņojums par šādu piešķiršanu vai paziņojums, kurā norādīts pamatojums piešķiršanai bez izsludināšanas; likums uzskaita gadījumus, kad pasūtītājs to drīkst darīt, piemēram, ja darbu var izpildīt tikai viens piegādātājs vai steidzamības dēļ. “Procedūra nav norādīta”: paziņojumā procedūras veida nav.',
      unstated:
        'Procedūras veidu nenorāda paziņojumi par projektu līdzekļu iepirkumiem pēc MK noteikumiem Nr. 104 un par sabiedrisko pakalpojumu sniedzēju iepirkumiem pēc vadlīnijām. Šo iepirkumu rindas tiek rādītas kā “procedūra nav norādīta”, nekad kā konkurss.',
    },
    tenders: {
      title: 'Pretendentu skaits',
      summary: 'Atzīmē, ja konkursā iesniegts tikai viens piedāvājums.',
      diagram: {
        label: 'Divi konkursi: vienā viens piedāvājums, otrā četri',
        one: 'Viens piedāvājums: atzīmē',
        several: 'Četri piedāvājumi: neatzīmē',
      },
      body: 'Pretendentu skaits ir tāds, kādu norādījis pasūtītājs. Konkursu, kurā bija viens pretendents, atzīmē ar “viens pretendents”. Iepirkumu pētījumos viens pretendents konkursā tiek uzskatīts par iemeslu paskatīties tuvāk; šeit lietotā definīcija ir paša Iepirkumu uzraudzības biroja, un tā neiekļauj brīvprātīgos paziņojumus, līgumus bez izsludināšanas, ietvarlīgumus un daļas bez rezultāta. Viens pretendents ir iemesls paskatīties un nekas vairāk: mazā tirgū var būt viens piegādātājs, kas darbu var izpildīt. Procedūra bez izsludināšanas ir likumīga likumā uzskaitītajos gadījumos, tāpēc viens pretendents tajā netiek atzīmēts.',
      panel:
        'Pasūtītāja lapā ieskaitīti tikai konkursi, kas nav ietvarlīgumi un kuros norādīts pretendentu skaits, — tās pašas rindas, kurām tiek dota atzīme; līgumi bez izsludināšanas, ietvarlīgumi un rindas bez procedūras veida tās daļā nav iekļauti.',
    },
  },
  missing: {
    title: 'Kā šeit nav',
    timeline: {
      label: 'Cik pilns ir saraksts laika gaitā',
      start: '25.10.2023.',
      partial: 'Trūkst divu veidu iepirkumu',
      complete: 'Pilns',
      partialKey:
        'Trūkst projektu iepirkumu (MK noteikumi Nr. 104) un sabiedrisko pakalpojumu sniedzēju iepirkumu pēc vadlīnijām: aptuveni 6–12 no katriem 100 līgumiem',
      completeKey: 'Visu veidu iepirkumi',
    },
    body: 'Šeit nav: divu veidu iepirkumu no 2023. gada 25. oktobra līdz 2025. gada beigām (kuru — redzams laika joslā augstāk); nekā, kas publicēts pirms 2023. gada 25. oktobra; ziņu par to, kas vēl iesniedza piedāvājumu (paziņojumos ir minēti tikai uzvarētāji); īpašnieku un valdes locekļu (šī vietne nenosauc nevienu fizisku personu).',
    reports:
      'Aptuveni vienam uzvarētājam no divdesmit atvērtajos datos nav gada pārskata (ārvalstu uzņēmumi, zemnieku saimniecības, individuālie komersanti, publiskās iestādes).',
  },
  sources: {
    title: 'Avoti un licence',
    body: 'Iepirkumu uzraudzības biroja atvērtie dati; Uzņēmumu reģistra atvērtie dati vietnē data.gov.lv, licence CC0. Pirmkods ir atvērts. Atradāt kļūdu? Izveidojiet pieteikumu vietnē GitHub.',
    iub: 'Iepirkumu uzraudzības birojs: atvērtie dati',
    register: 'Uzņēmumu reģistrs: atvērtie dati',
    repo: 'Pirmkods vietnē GitHub',
    issues: 'Ziņot par kļūdu vietnē GitHub',
  },
  back: 'Skatīt līgumus',
};
