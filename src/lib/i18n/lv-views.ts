import type { Dictionary } from '@/lib/i18n/dictionary';

/** The Latvian text of the page "Riska pazīmes" and of each of them. */
export const lvViews: Dictionary['views'] = {
  metaTitle: 'Riska pazīmes publiskajos līgumos',
  title: 'Riska pazīmes',
  description:
    'Līgumi, kurus varētu būt vērts aplūkot tuvāk, katrai pazīmei savs saraksts, un kāpēc līgums tajā tomēr var būt kārtībā.',
  question:
    'Riska pazīme ir jautājums, nevis atbilde: to saista ar risku, bet katrai pazīmei ir arī parasti izskaidrojumi.',
  viewsTitle: 'Visas riska pazīmes',
  shows: 'Ko tas rāda',
  why: 'Kāpēc tas var būt svarīgi',
  innocent: 'Kāpēc tas var būt kārtībā',
  more: 'Sīkāk',
  open: {
    zero: 'Rādīt {count} līgumus',
    one: 'Rādīt {count} līgumu',
    other: 'Rādīt {count} līgumus',
  },
  openUncounted: 'Rādīt līgumus',
  counting: 'Skaita…',
  strengths: {
    tested: 'Labi pārbaudīta',
    mixed: 'Pārbaudīta, rezultāti dažādi',
    study: 'Viens pētījums',
    pattern: 'Pazīme, ko lieto uzraugi',
    context: 'Konteksts, nav pārbaudīta',
  },
  items: {
    single: {
      short: 'Viens pretendents',
      summary: 'Konkurss, kurā iesniegts viens piedāvājums.',
      title: 'Viens pretendents konkursā',
      shows:
        'Līgumi no atklāta konkursa, kas nav vispārīgā vienošanās, kurā tika iesniegts tieši viens piedāvājums.',
      why: 'Vislabāk pārbaudītā pazīme: ES galvenais konkurences rādītājs, un SVF pētījumā tā visās valstīs saistīta ar augstākām cenām. Latvijā aptuveni katrs ceturtais konkurss beidzas ar vienu piedāvājumu.',
      innocent:
        'Mazā vai šaurā tirgū var būt tikai viens piegādātājs, kas spēj izpildīt līgumu, un īss vai slikti izziņots termiņš var atturēt arī godīgus pretendentus.',
    },
    repeat: {
      short: 'Tas pats pāris, atkal viens pretendents',
      summary: 'Tas pats pasūtītājs un uzņēmums, ar vienu pretendentu, vismaz trīs reizes.',
      title: 'Tas pats pasūtītājs, tas pats uzņēmums, atkal viens pretendents',
      shows:
        'Līgumi ar vienu pretendentu, kur šis pasūtītājs un šis uzņēmums tikušies vismaz trīs iepirkumos, katrā ar vienu piedāvājumu.',
      why: 'Viens gadījums ar vienu pretendentu pasaka maz; tas pats pāris atkal un atkal ir tāda veida pazīme, ko meklē konkurences iestādes. Tā izskatītos prasības, kas uzrakstītas vienam piegādātājam.',
      innocent:
        'Pasūtītājs var būt atkarīgs no vienīgā vietējā pakalpojuma sniedzēja vai no jau iegādāto iekārtu ražotāja.',
    },
    limit: {
      short: 'Pie mazā iepirkuma robežas',
      summary: 'Mazais iepirkums ar cenu tieši zem robežas, virs kuras vajag pilnāku procedūru.',
      title: 'Cena pie mazā iepirkuma robežas',
      shows:
        'Mazie iepirkumi (Publisko iepirkumu likuma 9. pants) ar cenu vismaz 95% no robežas: no 39 900 € precēm un pakalpojumiem, kur robeža ir 42 000 €, un no 161 500 € būvdarbiem, kur tā ir 170 000 €.',
      why: 'Virs robežas likums prasa pilnāku procedūru. Cenas sablīvējas tieši zem tās: 2026. gada septembrī līdz novembrī šādu līgumu ar 95–100% no robežas bija aptuveni septiņas reizes vairāk nekā jebkurā 5% joslā zem tās, lielākā daļa par 41 999 €. To pašu pazīmi izceļ uzraugi Čehijā un Spānijā.',
      innocent:
        'Daudzas no šīm cenām ir termiņlīguma griesti, ko pasūtītājs noteicis tik augstus, cik procedūra atļauj, nevis samaksātā summa.',
    },
    split: {
      short: 'Mazie pirkumi, kas summējas',
      summary: 'Mazie pirkumi no viena uzņēmuma, kas gada laikā kopā pārsniedz robežu.',
      title: 'Mazie pirkumi no viena uzņēmuma, kas kopā pārsniedz robežu',
      shows:
        'Viena pasūtītāja mazie iepirkumi (9. pants) no viena uzņēmuma vienā kalendāra gadā, vismaz divi iepirkumi, kuru cenas kopā sasniedz robežu: 42 000 € precēm un pakalpojumiem vai 170 000 € būvdarbiem. Saskaita tikai līguma paša cenu: bez vispārīgajām vienošanām, bez uzņēmumu apvienībām, un katru iepirkumu vienreiz, pēc tā lielākās cenas, tāpēc summa nekad nav lielāka par nopirkto.',
      why: 'Likums aizliedz sadalīt vienu pirkumu daļās, lai paliktu zem robežas (to pašu nosaka ES iepirkumu direktīva). Vairāki mazi līgumi ar vienu uzņēmumu vienā gadā ir tas, kā sadalīšana izskatās no malas.',
      innocent:
        'Pirkumi var būt par dažādām lietām, ko pamatoti pērk atsevišķi, pasūtītājs tos var būt plānojis kopā un pārējam izmantojis atklātu procedūru, vai kāda cena var būt termiņlīguma griesti, nevis samaksātais. Šī vietne cenas saskaita tikai šeit; pirms secinājumiem izlasiet līgumus.',
    },
    'young-single': {
      short: 'Jauns uzņēmums, viens pretendents',
      summary: 'Viens pretendents, un uzvar uzņēmums, kas jaunāks par gadu.',
      title: 'Jauns uzņēmums, viens pretendents',
      shows:
        'Līgumi no konkursa ar vienu piedāvājumu, ko uzvarējis uzņēmums, kas reģistrēts mazāk nekā gadu pirms lēmuma.',
      why: 'Divas pazīmes vienlaikus. Pētījumā par Zviedriju un Ungāriju uzņēmumi, kas jaunāki par gadu, biežāk bija vienīgie pretendenti.',
      innocent:
        'Jauns uzņēmums var būt pieredzējuša uzņēmuma atzars vai izveidots vienam projektam kā pieredzējušu uzņēmumu apvienība.',
    },
    direct: {
      short: 'Bez uzaicinājuma',
      summary: 'Piešķirts bez publicēta uzaicinājuma piedalīties.',
      title: 'Bez uzaicinājuma piedalīties konkursā',
      shows:
        'Līgumi, kas piešķirti bez publicēta uzaicinājuma: sarunu procedūrā bez dalības uzaicinājuma vai ar brīvprātīgu paziņojumu par tiešu piešķiršanu.',
      why: 'Neviens cits nevarēja piedāvāt. SVF pētījumā šādas procedūras četrās no piecām valstīm bija saistītas ar augstākām cenām.',
      innocent:
        'Likums to atļauj steidzamības dēļ, ja ir viens piegādātājs ar izņēmuma tiesībām vai ja atkārto jau iepirktus darbus. Paziņojumā norādīts iemesls.',
    },
    young: {
      short: 'Jauns uzņēmums',
      summary: 'Uzvar uzņēmums, kas jaunāks par gadu.',
      title: 'Uzņēmums, kas jaunāks par gadu',
      shows: 'Līgumi, ko uzvarējis uzņēmums, kas reģistrēts mazāk nekā gadu pirms lēmuma.',
      why: 'Uzņēmums, kas izveidots īsi pirms līguma, var būt čaula. Viens pētījums saista jaunus uzņēmumus ar vienu pretendentu.',
      innocent:
        'Lielākā daļa jaunu uzņēmumu ir vienkārši jauni. Uzņēmuma lapā redzami tā vēlākie līgumi un pārskati.',
    },
    turnover: {
      short: 'Lielāks par uzņēmumu',
      summary: 'Līgums ir vismaz tikpat liels kā uzvarētāja gada apgrozījums.',
      title: 'Līgums lielāks par uzņēmumu',
      shows:
        'Līgumi, kuru cena (ilgākam līgumam — viena gada daļa) ir vismaz uzvarētāja apgrozījums tā pēdējā gadā pirms lēmuma.',
      why: 'Uzņēmumam, kas nekad nav nopelnījis tik daudz, var pietrūkt darbinieku vai līdzekļu, un tas var nodot darbu tālāk.',
      innocent:
        'Daļu darba var veikt apakšuzņēmēji, un augoša uzņēmuma pēdējais pārskats rāda pagātni. Neviens pētījums nenosaka robežu, tāpēc tas ir konteksts.',
    },
  },
  next: {
    title: 'Atradāt ko vērts jautāt?',
    lead: 'Riska pazīme dod iemeslu paskatīties, nevis secinājumu. Trīs soļi ved no līguma pie tiem, kas var rīkoties.',
    steps: {
      read: {
        title: 'Izlasiet dokumentus',
        body: 'Saite “Dokumenti (EIS)” katrā rindā atver iepirkumu: nolikumu, vērtēšanu un to, kas vēl iesniedza piedāvājumus.',
      },
      ask: {
        title: 'Pajautājiet pasūtītājam',
        body: 'Ikviens var pieprasīt iestādei informāciju, kas ir tās rīcībā; tai jāatbild 15 darbdienu laikā.',
      },
      report: {
        title: 'Pastāstiet tiem, kas var izmeklēt',
        body: 'KNAB pieņem ziņojumus par korupciju. Konkurences padome pieņem ziņojumus par vienošanos iepirkumos, arī anonīmi.',
      },
    },
    knab: 'Kā ziņot KNAB',
    competition: 'Ziņot Konkurences padomei',
  },
  quick: 'Riska pazīmes:',
  inList: 'Rādīt šos līgumus sarakstā',
  aboutLink: 'Par šo pazīmi',
  allViews: 'Visas riska pazīmes',
};
