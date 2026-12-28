import type { Dictionary } from '@/lib/i18n/dictionary';

/** The Latvian text of the page that says how to read the data. */
export const lvAbout: Dictionary['about'] = {
  metaTitle: 'Kā lasīt šos datus',
  title: 'Kā lasīt šos datus',
  description: 'Ko satur saraksts, ko nozīmē katra atzīme un ko tā nenozīmē, un kā tajā nav.',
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
      body: 'Atzīmes norāda uz rindām, kuras varētu būt vērts aplūkot tuvāk, un lapa “Riska pazīmes” tās apkopo, katrai savs saraksts. Neviena no tām nav spriedums.',
    },
  },
  what: {
    title: 'Kas tas ir',
    body: 'Visi līgumu piešķiršanas rezultāti, ko Iepirkumu uzraudzības birojs publicējis kopš 2023. gada 25. oktobra, pa rindai katram uzvarētājam katrā iepirkuma daļā, ar Uzņēmumu reģistra datiem. Atjauno katru nakti.',
    links:
      'Uzvarētāja vai pasūtītāja nosaukums sarakstā atver tā lapu ar visiem tā līgumiem un skaitļiem.',
    titles:
      'Zem pasūtītāja nosaukuma ir arī līguma nosaukums, kā to uzrakstījis pasūtītājs. Ja nosaukums neko nepasaka (“Līgums Nr. 5”), tā vietā ir iepirkuma daļas vai visa iepirkuma nosaukums. Līgumam, ko ieguvusi vai pasūtījusi privātpersona, nosaukumu nerādām, jo tajā reizēm ir minēts cilvēka vārds.',
    bought:
      'Iepirkuma priekšmets zem pasūtītāja nosaukuma ir visa paziņojuma galvenais kods (CPV). Paziņojumā par iepirkumu vairākās daļās tas ir viens visām daļām, tāpēc līgums par vienu daļu var būt par ko citu.',
  },
  mark: {
    title: 'Atzīme ir jautājums, nevis atbilde',
    body: 'Atzīme norāda uz līgumu, ko varētu būt vērts aplūkot tuvāk. Tā nav pierādījums, ka kāds rīkojies nepareizi: katrai atzīmei ir arī parasti izskaidrojumi, tie ir sadaļā “Sīkāk”. Pirms izdarāt secinājumus, izlasiet iepirkuma dokumentus (saite “Dokumenti (EIS)” katrā rindā) un pajautājiet pasūtītājam.',
  },
  marks: {
    title: 'Atzīmes',
    lead: 'Sarakstā katra atzīme ir neliela nozīmīte, kā zemāk. Skaitļi attēlos ir izdomāti.',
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
    lead: 'Šeit nav:',
    items: {
      kinds: 'Divu veidu iepirkumu līdz 2025. gada beigām (redzams laika joslā augstāk).',
      before: 'Nekā, kas publicēts pirms 2023. gada 25. oktobra.',
      bidders: 'Ziņu par to, kas vēl iesniedza piedāvājumu: paziņojumos minēti tikai uzvarētāji.',
      people:
        'Īpašnieku un valdes locekļu: paziņojumos viņu nav. Arī fizisku personu, kas ieguvusi vai pasūtījusi līgumu, šī vietne nenosauc.',
      reports:
        'Gada pārskata aptuveni vienam uzvarētājam no divdesmit (ārvalstu uzņēmumi, zemnieku saimniecības, individuālie komersanti, publiskās iestādes).',
    },
  },
  sources: {
    title: 'Avoti un licence',
    body: 'Iepirkumu uzraudzības biroja un Uzņēmumu reģistra atvērtie dati (data.gov.lv, licence CC0). Iepirkuma priekšmetu nosaukumi ir no ES kopējās publiskā iepirkuma vārdnīcas (CPV): © Eiropas Savienība, Publikāciju birojs, licence CC BY 4.0, latviešu un angļu valodā bez izmaiņām. Nosaukumus krievu valodā tulkojusi šī vietne, un tie apzīmē plašākas grupas. Vietnes pirmkods ir atvērts.',
    iub: 'Iepirkumu uzraudzības birojs: atvērtie dati',
    register: 'Uzņēmumu reģistrs: atvērtie dati',
    cpv: 'ES Publikāciju birojs: CPV kodu nosaukumi',
    repo: 'Pirmkods vietnē GitHub',
    issues: 'Ziņot par kļūdu vietnē GitHub',
  },
  contact: {
    title: 'Kontakti',
    body: 'Šo vietni veido un uztur privātpersona, nevis valsts iestāde. Atradāt kļūdu vai ir jautājums? Rakstiet e-pastu vai ziņojiet vietnē GitHub.',
    email: 'E-pasts: {address}',
  },
  back: 'Skatīt līgumus',
};
