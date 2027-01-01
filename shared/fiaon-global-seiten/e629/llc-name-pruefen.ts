// ═══════════════════════════════════════════════════════════════════════════
// RATGEBER FG · 73 — „LLC-NAMEN PRÜFEN“ (E-629, 23.12.2026)
//
// Suchfrage: Wie prüfe ich, ob der Name einer US-LLC frei ist? Belegt am Gesetz und an der
// Gebührenordnung von Delaware, Florida und Wyoming, dazu USPTO (Marken) und DPMA/MarkenG
// (Wohnsitzland). Alle Quellen am 23.12.2026 geöffnet. Ausnahme: Die Registerseiten Floridas
// (search.sunbiz.org, dos.fl.gov) sperren automatische Abrufe; das Wort „insurance“ ist aus dem
// Suchauszug von dos.fl.gov „Restricted Words“ belegt, alles andere zu Florida aus dem Gesetz.
//
// Ableitung, die man kennen muss: Die Gebührenordnung Wyomings nennt für die Reservierung eines
// LLC-Namens keine eigene Zeile; sie fällt unter „Any Other Filing“ (60 $). Die Zeile „Trade Name
// Reservation“ (30 $) gilt für Trade Names, nicht für LLC-Namen.
// Wiederherstellung und Auflösung stehen in llc-retten-oder-aufloesen — hier nicht wiederholt.
// Schwester: en/e629/check-an-llc-name.ts (gleicher Aufbau, gleiche Zahlen).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { satz } from "../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../ein-produkt";
import { QUELLEN_STAATEN } from "../fakten";

const S = "2026-12-23";
const P = EIN_PRODUKT.de;

/** Eigene Quellen dieses Beitrags (geprüft am 23.12.2026). */
const QUELLEN: Record<string, GlobalQuelle> = {
  deGesetz: { titel: "Delaware Code, Title 6, Chapter 18, Subchapter I — Name und Reservierung (§§ 18-102, 18-103)", url: "https://delcode.delaware.gov/title6/c018/sc01/index.html" },
  deSuche: { titel: "Delaware Division of Corporations — Registersuche", url: "https://icis.corp.delaware.gov/ecorp/entitysearch/namesearch.aspx" },
  fl0112: { titel: "Florida Statutes 2026, § 605.0112 — Name der LLC", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0112" },
  flSuche: { titel: "Florida Division of Corporations — Registersuche", url: "https://search.sunbiz.org/Inquiry/CorporationSearch/ByName" },
  wyLeitfaden: { titel: "Wyoming Secretary of State — How to Choose a Company Name", url: "https://sos.wyo.gov/Business/Docs/HowToChooseACompanyName.pdf" },
  wySuche: { titel: "Wyoming Secretary of State — Registersuche", url: "https://wyobiz.wyo.gov/Business/FilingSearch.aspx" },
  uspto: { titel: "USPTO — Umfassende Suche nach ähnlichen Marken", url: "https://www.uspto.gov/trademarks/search/comprehensive-clearance-search-similar-trademarks" },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/llc-name-pruefen",
  art: "wissen",
  seo: {
    titel: "LLC-Namen prüfen: Register und Marke — FIAON Global",
    beschreibung: "LLC-Namen prüfen in Delaware, Florida und Wyoming: Regeln, Registersuche, Marke, Domain, Gebühren für Reservierung und Umbenennung, mit Prüfliste.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 73",
  auge: "Wissen · Name der LLC",
  h1: "LLC-Namen prüfen.",
  h1b: "Register, Marke, Domain.",
  lead: "Diese Seite zeigt, wie Sie den Namen einer US-LLC prüfen, bevor sie eingetragen wird. Der Bundesstaat vergleicht den Namen mit seinem eigenen Register; eine Suche nach US-Marken ersetzt das nicht. Sie lesen, welche Regeln in Delaware, Florida und Wyoming gelten, was Reservierung und Umbenennung kosten und in welcher Reihenfolge Sie prüfen.",
  ziffern: [
    { wert: "4 Prüfungen", label: "Register, Marke, Domain und Wohnsitzland" },
    { wert: "25 $ bis 75 $", label: "kostet die Reservierung des Namens je nach Bundesstaat" },
    { wert: "220 $", label: "kostet die Umbenennung in Delaware, in Wyoming 60 $, in Florida 25 $" },
  ],
  blick: [
    ["Pflichtzusatz", "„LLC“, „L.L.C.“ oder „Limited Liability Company“ im Namen"],
    ["Register", "Der Name muss sich von den Einträgen des Bundesstaats unterscheiden"],
    ["Geschützte Wörter", "„Bank“, „Insurance“ oder „University“ nur mit Zustimmung oder gar nicht"],
    ["Marke", "Suche bei der US-Markenbehörde USPTO, dazu ältere Rechte ohne Eintragung"],
    ["Reservierung", "Einhundertzwanzig Tage: 75 $ in Delaware, 25 $ in Florida, 60 $ in Wyoming"],
    ["Umbenennung", "Änderung der Gründungsurkunde: 220 $, 25 $ oder 60 $"],
    ["Mit FIAON Global", "Wir prüfen Ihren Wunschnamen im Register, bevor wir einreichen"],
  ],
  kurz: "Einen LLC-Namen prüfen Sie an vier Stellen: im Register des Bundesstaats, bei der US-Markenbehörde USPTO, bei den Domains und im Wohnsitzland. Das Register lässt nur Namen zu, die sich von bestehenden Einträgen unterscheiden und einen Zusatz wie „LLC“ tragen. Die Eintragung ersetzt keine Marke. Wer noch nicht gründet, kann den Namen in Delaware, Florida und Wyoming für einhundertzwanzig Tage reservieren.",
  bloecke: [
    {
      typ: "text", id: "regeln", h2: "Was der Bundesstaat prüft",
      absaetze: [
        "Jeder Bundesstaat führt ein eigenes Register. Er vergleicht einen neuen Namen mit den Gesellschaften und Reservierungen, die dort stehen. Ein Name, der in Florida frei ist, kann in Delaware vergeben sein. Sie prüfen deshalb in dem Bundesstaat, in dem Sie gründen.",
        "Zwei Regeln gelten in Delaware, Florida und Wyoming. Der Name trägt einen Zusatz, der die Rechtsform nennt. Und er unterscheidet sich von den vorhandenen Einträgen. Kleine Abweichungen reichen dafür nicht: „Nordlicht Holding LLC“ und „Nordlicht Holdings, L.L.C.“ gelten in Florida und Wyoming als derselbe Name. Zusatz, Komma und Mehrzahl zählen dort nicht.",
        "Einige Wörter sind geschützt. Delaware schließt „bank“ und Abwandlungen aus, außer bei beaufsichtigten Banken oder wenn der Zusammenhang eindeutig kein Bankgeschäft meint (§ 18-102). „Institute“ und „Trust“ lässt das Gesetz dort zu. In Florida dürfen nur zugelassene Finanzinstitute mit Wörtern wie „bank“ oder „trust company“ als solche auftreten (§ 655.922). „College“ und „university“ setzen dort die Zustimmung der zuständigen Kommission voraus (§ 1005.03). Versicherungswörter wie „insurance“ prüft Florida gesondert; nach Angaben des Registers ist eine schriftliche Zustimmung der Aufsicht nötig.",
        "Wyoming führt die längste Liste. „Academy“, „College“, „Institute“, „School“ und „University“ brauchen die Zustimmung des Bildungsministeriums, „Bank“ und „Trust“ die der Bankenaufsicht. Das gilt für Wörter ähnlicher Bedeutung in jeder Sprache, also auch für deutsche. Solche Gründungen nimmt Wyoming nur auf Papier an; die Bearbeitung kann länger dauern.",
      ],
    },
    {
      typ: "tabelle", id: "staaten", h2: "LLC-Name in drei Bundesstaaten",
      lead: "Die Tabelle nennt Regeln und Gebühren nach Gesetz und Gebührenordnung, Stand: Dezember 2026. Die Adressen der Registersuche stehen in der letzten Zeile, die Verweise dazu in den Quellen.",
      kopf: ["", "Delaware", "Florida", "Wyoming"],
      zeilen: [
        ["Zusatz im Namen", "„Limited Liability Company“, „L.L.C.“ oder „LLC“ (§ 18-102)", "„Limited Liability Company“, „L.L.C.“ oder „LLC“ (§ 605.0112)", "Dieselben Zusätze, außerdem „Limited Company“, „LC“, „L.C.“ und Kurzformen mit „Ltd.“ und „Co.“ (§ 17-29-108)"],
        ["Unterscheidbarkeit", "Unterscheidbar von jeder eingetragenen oder reservierten Gesellschaft; das Amt prüft bei Reservierung oder Einreichung", "Nicht genug sind andere Zusätze, Artikel, „and“ oder „&“, Einzahl oder Mehrzahl, Satzzeichen und Symbole", "Nicht genug sind andere Zusätze, „the“, „a“ oder „and“, Leerzeichen, Großschreibung, Einzahl oder Mehrzahl, Satzzeichen"],
        ["Geschützte Wörter", "„bank“ und Abwandlungen", "„bank“, „trust company“, „insurance“, „college“, „university“, Hinweise auf Behörden", "„bank“, „trust“, „academy“, „college“, „institute“, „school“, „university“"],
        ["Reservierung", "Einhundertzwanzig Tage, danach erneut möglich; 75 $", "Einhundertzwanzig Tage, nicht verlängerbar; 25 $", "Einhundertzwanzig Tage; 60 $ als sonstige Einreichung einer LLC"],
        ["Umbenennung", "Certificate of Amendment, 220 $", "Änderung der Articles of Organization, 25 $", "Änderung der Articles of Organization, 60 $"],
        ["Zweiter Name (DBA)", "Trade Name, 25 $ und Geschäftslizenz", "Fictitious Name, 50 $; Pflicht bei Auftritt unter anderem Namen", "Trade Name, 100 $; freiwillig"],
        ["Registersuche", "icis.corp.delaware.gov", "search.sunbiz.org", "wyobiz.wyo.gov"],
      ],
      fuss: [
        "Die Suche in Delaware ist kostenlos und zeigt laufende und gelöschte Gesellschaften. Ein Treffer sagt dort nichts über den aktuellen Status.",
        "In Wyoming fällt eine Reservierung des LLC-Namens unter „Any Other Filing“; die Zeile „Trade Name Reservation“ (30 $) gilt für zweite Namen.",
      ],
    },
    {
      typ: "etappen", id: "pruefliste", h2: "LLC-Namen prüfen: acht Schritte",
      lead: "Die Reihenfolge führt von der kürzesten zur gründlichsten Prüfung. Scheidet ein Name früh aus, sparen Sie die übrigen Schritte.",
      etappen: [
        { titel: "Zwei Namen festlegen", text: "Notieren Sie einen Wunschnamen und eine Ausweichform. Lassen Sie den Zusatz „LLC“ bei der Suche weg, denn er macht einen Namen nicht unterscheidbar. Widersprüchliche Zusätze wie „Corp LLC“ lässt Wyoming nicht zu." },
        { titel: "Register durchsuchen", text: "Suchen Sie nur die unterscheidenden Wörter, in Einzahl und Mehrzahl. In Wyoming wählen Sie dafür die Suchart „Contains“. Auch inaktive Einträge zählen: Der Name einer von Amts wegen aufgelösten LLC wird in Wyoming erst nach zwei Jahren frei, in Florida nach einem Jahr." },
        { titel: "Geschützte Wörter klären", text: "Enthält der Name ein Wort wie „Bank“, „Insurance“ oder „University“, klären Sie die Zustimmung vor der Einreichung. Ein anderer Name erspart dieses Verfahren." },
        { titel: "US-Marken suchen", text: "Suchen Sie in der Datenbank der USPTO nach gleichen und ähnlichen Zeichen. Achten Sie auf Klang, Schriftbild und Bedeutung. Maßgeblich sind verwandte Waren und Dienstleistungen, auch wenn sie in einer anderen Klasse stehen." },
        { titel: "Ältere Rechte suchen", text: "In den USA entstehen Markenrechte auch durch bloße Benutzung. Suchen Sie den Namen deshalb in mehreren Suchmaschinen, in den Markenregistern der Bundesstaaten und in deren Firmenregistern." },
        { titel: "Domain prüfen", text: "Prüfen Sie, ob die passende Adresse frei ist und wer ähnliche Adressen für welches Angebot nutzt. Eine freie Domain ist kein Hinweis auf eine freie Marke." },
        { titel: "Wohnsitzland prüfen", text: "Wollen Sie den Namen auch im Wohnsitzland führen, suchen Sie dort nach Marken und Firmen. In Deutschland beginnt die Suche im DPMAregister und im Handelsregister." },
        { titel: "Einreichen oder reservieren", text: "Sind alle Prüfungen abgeschlossen, folgt die Gründung oder die Reservierung. Verwenden Sie den Namen auf Drucksachen, Verträgen und Website erst, wenn der Bundesstaat die Eintragung bestätigt hat." },
      ],
    },
    {
      typ: "text", id: "marke", h2: "Marke, Domain und Wohnsitzland",
      absaetze: [
        "Firmenname und Marke sind zwei verschiedene Rechte. Der Eintrag im Register macht den Namen öffentlich bekannt. In Florida begründet er ausdrücklich keine Vermutung, dass der Name Ihnen gehört (§ 605.0112). Wyoming schließt zusätzlich Namen aus, die einer dort registrierten Marke gleichen oder täuschend ähneln (§ 17-29-108). Eine bundesweite Markensuche nimmt Ihnen keiner der drei Bundesstaaten ab.",
        "Die USPTO lehnt eine Marke ab, wenn Verwechslungsgefahr mit einer älteren Marke besteht. Die Zeichen müssen dafür nicht gleich sein. Ein ähnlicher Klang, ein ähnliches Bild oder eine ähnliche Bedeutung genügt, wenn auch die Waren oder Dienstleistungen verwandt sind. Denselben Maßstab legen Sie an Ihren LLC-Namen an, sobald er auf Produkten, Rechnungen oder der Website steht.",
        "Hinzu kommen Rechte ohne Eintragung, die Common Law Rights. Sie entstehen durch Benutzung im Geschäftsverkehr und gelten in dem Gebiet, in dem die Marke benutzt wird. Ihr Inhaber kann in bestimmten Fällen auch gegen eine eingetragene Marke vorgehen. Die USPTO nennt für diese Suche das Internet, die Register der Bundesstaaten und die Vergabestellen für Domains.",
        "Eine eigene US-Marke anzumelden, ist ein zweiter, getrennter Vorgang. Die Grundgebühr der USPTO beträgt 350 $ je Klasse. Antragsteller mit Wohnsitz oder Sitz außerhalb der USA brauchen dafür einen in den USA zugelassenen Anwalt.",
        "Im Wohnsitzland gelten eigene Regeln. In Deutschland ist der Name, unter dem ein Unternehmen auftritt, als Unternehmenskennzeichen geschützt (§ 5 MarkenG). Der Inhaber kann verlangen, dass verwechselbare Namen unterbleiben (§ 15 MarkenG). Das betrifft auch eine US-LLC, die ihre Leistungen in Deutschland anbietet. Das DPMAregister lässt sich kostenfrei durchsuchen, zeigt aber ähnliche Zeichen nicht von selbst an.",
      ],
    },
    {
      typ: "fuerwider", id: "reservieren", h2: "LLC-Namen vorab reservieren",
      lead: "Eine Reservierung hält den Namen frei, bevor die LLC besteht. Vorgeschrieben ist sie nicht: Mit der Eintragung der LLC steht der Name ohnehin im Register.",
      plus: {
        titel: "Für die Reservierung",
        punkte: [
          "Der Name bleibt einhundertzwanzig Tage für Sie gesperrt, während Unterlagen oder Zustimmungen noch fehlen.",
          "Die Reservierung lässt sich in allen drei Bundesstaaten auf eine andere Person übertragen.",
          "In Delaware können Sie denselben Namen nach Ablauf erneut reservieren.",
        ],
      },
      minus: {
        titel: "Gegen die Reservierung",
        punkte: [
          "Sie kostet eine eigene Gebühr: 75 $ in Delaware, 25 $ in Florida, 60 $ in Wyoming.",
          "In Florida lässt sie sich nicht verlängern (§ 605.01125).",
          "Sie gilt nur in diesem Bundesstaat und sagt nichts über Marken, Domains oder das Wohnsitzland.",
        ],
      },
    },
    {
      typ: "text", id: "dba", h2: "DBA: der zweite Name",
      absaetze: [
        "Eine LLC kann unter einem anderen Namen auftreten als dem in ihrer Gründungsurkunde. Dieser Name heißt allgemein DBA („Doing Business As“), in Florida Fictitious Name, in Delaware und Wyoming Trade Name. Er ist keine eigene Gesellschaft: Vertragspartner bleibt die LLC.",
        "Florida verlangt die Eintragung, wenn eine Gesellschaft dort unter einem anderen als ihrem gesetzlichen Namen Geschäfte macht (§ 865.09). Der Name wird vorher einmal in einer Zeitung des County bekannt gemacht. Die Gebühr beträgt 50 $, die Eintragung gilt längstens fünf Kalenderjahre und endet am 31. Dezember. Ohne sie kann die Gesellschaft vor den Gerichten Floridas nicht klagen.",
        "In Delaware führt seit dem 2. Februar 2026 die Division of Revenue ein landesweites Register, erreichbar über das Portal Delaware One Stop. Ein Trade Name kostet einmalig 25 $ und setzt eine Geschäftslizenz voraus. Für Gesellschaften ohne Geschäft in Delaware gibt es dafür eine eigene Lizenz für 25 $ im Jahr. In Wyoming ist die Eintragung freiwillig; sie kostet 100 $, die Verlängerung 50 $.",
        "Ein DBA hält den Namen nicht für Sie frei. In Florida und Delaware kann auch ein anderer denselben zweiten Namen eintragen lassen. Ältere Marken- und Firmenrechte bleiben davon unberührt.",
      ],
    },
    {
      typ: "text", id: "ablehnung", h2: "Ablehnung und Umbenennung",
      absaetze: [
        "Ist ein Name nicht unterscheidbar oder enthält er ein gesperrtes Wort, trägt der Bundesstaat die LLC nicht ein. In Delaware kann das Amt die Einreichung aussetzen. Geht binnen fünf Werktagen nach der Mitteilung eine berichtigte Fassung mit den Gebühren ein, gilt der ursprüngliche Zeitpunkt der Einreichung (§ 18-206). Wyoming prüft am folgenden Werktag und meldet sich per E-Mail; dann können weitere Unterlagen und Gebühren anfallen.",
        "Der zweite Fall betrifft die Zeit nach der Eintragung: Ein Markeninhaber beanstandet den Namen. Ob der Anspruch besteht, bewertet ein US-Anwalt. Außerhalb eines Rechtsstreits bleiben dann eine Einigung oder ein neuer Name.",
        "Für einen neuen Namen ändern Sie die Gründungsurkunde. Die Gebühr beträgt 220 $ in Delaware, 25 $ in Florida und 60 $ in Wyoming. Der neue Name durchläuft dieselbe Prüfung wie der erste. Die LLC bleibt dieselbe Gesellschaft, ihre Verträge gelten fort.",
        "Danach erfährt die US-Steuerbehörde IRS den neuen Namen: je nach Einordnung durch ein Kästchen in der Steuererklärung oder ein unterzeichnetes Schreiben. Für eine LLC verlangt die IRS bei einer bloßen Namensänderung keine neue EIN. Zuletzt passen Sie Operating Agreement, Konten, Verträge, Website und einen eingetragenen DBA an.",
      ],
    },
    { typ: "paket", id: "mandat", h2: "Namensprüfung im Mandat", lead: `Sie nennen uns einen Wunschnamen und eine Ausweichform. Wir prüfen den Namen im Register des Bundesstaats, bevor wir die Gründung einreichen. Die Suche nach Marken und die Wahl des Namens bleiben bei Ihnen. ${P.karteLead}`, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Ein freier Name im Register ist keine Aussage über Marken. Beide Prüfungen gehören zusammen.",
        "Der Bundesstaat prüft den Namen erst bei Reservierung oder Einreichung. Die eigene Suche vorab liegt in der Verantwortung des Antragstellers.",
        "Gebühren ändern sich. Maßgeblich ist die Gebührenordnung am Tag der Einreichung.",
        satz("S8", "de"),
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Verwandte Beiträge",
      lead: "Steht der Name fest, folgen Bundesstaat, Registered Agent, Gründung und EIN.",
      eintraege: [
        { pfad: "/business/wissen/llc-gruenden", tag: "Gründung" },
        { pfad: "/business/wissen/bundesstaat-waehlen", tag: "Bundesstaat" },
        { pfad: "/business/wissen/registered-agent-adresse", tag: "Adresse" },
        { pfad: "/business/wissen/ein-beantragen", tag: "EIN" },
      ],
    },
  ],
  fragen: [
    { f: "Wie prüfe ich, ob ein LLC-Name frei ist?", a: "Suchen Sie den Namen im Register des Bundesstaats, in dem Sie gründen, ohne den Zusatz „LLC“ und in Einzahl und Mehrzahl. Danach suchen Sie bei der US-Markenbehörde USPTO nach gleichen und ähnlichen Marken. Zum Schluss prüfen Sie Internet, Domain und die Register im Wohnsitzland. Verbindlich prüft der Bundesstaat erst bei Reservierung oder Einreichung." },
    { f: "Was kostet es, einen LLC-Namen zu reservieren?", a: "In Delaware kostet die Reservierung 75 $, in Florida 25 $ und in Wyoming 60 $ (Stand: Dezember 2026). Sie gilt in allen drei Bundesstaaten einhundertzwanzig Tage. Delaware lässt danach eine neue Reservierung zu, Florida schließt eine Verlängerung aus. Wer die LLC gleich gründet, braucht keine Reservierung." },
    { f: "Muss „LLC“ im Firmennamen stehen?", a: "Ja. Delaware und Florida verlangen „Limited Liability Company“, „L.L.C.“ oder „LLC“. Wyoming erlaubt außerdem Formen wie „Limited Company“, „LC“ und „L.C.“. Der Zusatz gehört zum eingetragenen Namen und steht auch auf Verträgen und Rechnungen. Unterscheidbar wird ein Name durch ihn nicht." },
    { f: "Darf eine LLC „Bank“, „Insurance“ oder „University“ im Namen führen?", a: "Meist nur mit Zustimmung einer Behörde. Delaware schließt „bank“ für nicht beaufsichtigte Gesellschaften im Grundsatz aus. Florida beschränkt Bankwörter sowie „college“ und „university“ und prüft Versicherungswörter gesondert. Wyoming verlangt die Zustimmung von Bankenaufsicht oder Bildungsministerium, auch bei Wörtern in anderen Sprachen." },
    { f: "Schützt die Eintragung der LLC meinen Namen als Marke?", a: "Nein. Die Eintragung verhindert nur, dass derselbe Bundesstaat eine zweite Gesellschaft mit diesem Namen einträgt. Florida stellt im Gesetz klar, dass sie keine Vermutung für ein Recht am Namen begründet. Markenrechte entstehen durch Benutzung oder durch Eintragung bei der USPTO oder einem Bundesstaat. Eine Marke bei der USPTO gilt in den gesamten USA." },
    { f: "Kann eine LLC in zwei Bundesstaaten denselben Namen führen?", a: "Das hängt von beiden Registern ab, denn jeder Bundesstaat prüft nur seine eigenen Einträge. Will die LLC in einem zweiten Bundesstaat tätig werden, meldet sie sich dort als auswärtige Gesellschaft an. Ist der Name dort vergeben, führt sie in diesem Bundesstaat einen Ersatznamen. Prüfen Sie deshalb auch die Bundesstaaten, in denen Sie später arbeiten wollen." },
    { f: "Wie ändere ich den Namen einer bestehenden LLC?", a: "Sie prüfen den neuen Namen und reichen beim Bundesstaat eine Änderung der Gründungsurkunde ein. Das kostet 220 $ in Delaware, 25 $ in Florida und 60 $ in Wyoming. Danach melden Sie den neuen Namen der IRS; die EIN bleibt bei einer bloßen Namensänderung bestehen. Es folgen Operating Agreement, Konten und Verträge." },
    { f: "Brauche ich für meine LLC ein DBA?", a: "Nur wenn die LLC unter einem anderen als ihrem eingetragenen Namen auftritt. Florida verlangt dann die Eintragung eines Fictitious Name für 50 $. In Delaware wird der Trade Name bei der Division of Revenue für 25 $ eingetragen. In Wyoming ist die Eintragung freiwillig. Wer unter dem vollen Namen der LLC arbeitet, braucht kein DBA." },
  ],
  paket: "global_struktur",
  weiter: ["/business/delaware", "/business/florida", "/business/wyoming", "/business/wissen/llc-oder-corporation", "/business/wissen/handelsregister-usa"],
  quellen: [
    QUELLEN.deGesetz,
    QUELLEN_STAATEN.delaware[0],
    QUELLEN.deSuche,
    QUELLEN.fl0112,
    QUELLEN_STAATEN.florida[0],
    QUELLEN.flSuche,
    QUELLEN.wyLeitfaden,
    QUELLEN_STAATEN.wyoming[0],
    QUELLEN.wySuche,
    QUELLEN.uspto,
  ],
};
