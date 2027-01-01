// ═══════════════════════════════════════════════════════════════════════════
// RATGEBER FG · 74 — „BESTEHENDE US-LLC PRÜFEN UND ÜBERNEHMEN“ (E-629, 23.12.2026)
//
// Für Inhaber, die schon eine US-LLC haben, und für Käufer einer bestehenden LLC. Belegt an Gesetz
// und Gebührenordnung der drei Bundesstaaten, an der IRS (EIN, Responsible Party, Form 5472,
// Transcripts) und an FinCEN (BOI: endgültige Befreiung inländischer Gesellschaften, wirksam 14.08.2026).
// Alle Quellen am 23.12.2026 geöffnet; die Statuswörter Floridas stammen aus dem Suchauszug von
// dos.fl.gov „Explanation of Status Terms“, weil die Seite automatische Abrufe sperrt.
//
// Abgrenzung: Auflösung, Wiederherstellung und das Nachholen von Form 5472 stehen in
// llc-retten-oder-aufloesen. Hier steht nur, WIE man den Zustand feststellt und was ein Wechsel auslöst.
// Leistungsumfang nach E-506 (übernehmen statt neu gründen); das Honorar steht nur im Angebot.
// Schwester: en/e629/review-an-existing-us-llc.ts (gleicher Aufbau, gleiche Zahlen).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { beleg, satz, weitererSatz } from "../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../ein-produkt";
import { QUELLEN_WISSEN as Q, QUELLEN_STAATEN, STAAT, IRS } from "../fakten";

const S = "2026-12-23";
const P = EIN_PRODUKT.de;
/** Der persönliche Weg bei einer bestehenden Gesellschaft (Leitfaden 2.6) — fester Wortlaut. */
const UNTERLAGEN_ZUERST = weitererSatz("UNTERLAGEN-ZUERST", "de");
const FL = STAAT.florida;
const WY = STAAT.wyoming;
const DE = STAAT.delaware;

/** Eigene Quellen dieses Beitrags (geprüft am 23.12.2026). */
const QUELLEN: Record<string, GlobalQuelle> = {
  transcript: { titel: "IRS — Get a business tax transcript", url: "https://www.irs.gov/businesses/get-a-business-tax-transcript" },
  verantwortlich: { titel: "IRS — Responsible parties and nominees", url: "https://www.irs.gov/businesses/small-businesses-self-employed/responsible-parties-and-nominees" },
  deAnteile: { titel: "Delaware Code, Title 6, Chapter 18, Subchapter VII — Abtretung von LLC-Anteilen", url: "https://delcode.delaware.gov/title6/c018/sc07/index.html" },
  fl0211: { titel: "Florida Statutes 2026, § 605.0211 — Certificate of Status", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0211" },
  doj: { titel: "US-Justizministerium — Stellungnahme im Senat zu Mantelgesellschaften (18.06.2009)", url: "https://www.justice.gov/file/235871/dl" },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/bestehende-llc-pruefen",
  art: "wissen",
  seo: {
    titel: "Bestehende US-LLC prüfen und übernehmen — FIAON Global",
    beschreibung: "Bestehende US-LLC prüfen: Registerstand, Registered Agent, EIN-Nachweis, Form 5472, Inhaberwechsel und Mantelkauf, mit Ablauf in acht Schritten.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 74",
  auge: "Wissen · Bestehende LLC",
  h1: "Bestehende US-LLC prüfen.",
  h1b: "Und danach übernehmen.",
  lead: "Diese Seite richtet sich an Inhaber einer US-LLC und an Käufer, die eine bestehende LLC übernehmen wollen. Beide brauchen dieselbe Prüfung: Was steht im Register, was ist bei der US-Steuerbehörde IRS offen, und wem gehört die Gesellschaft? Sie lesen, welche Unterlage welche Frage beantwortet und wann eine Neugründung näherliegt.",
  ziffern: [
    { wert: "25.000 $", label: "kann die IRS je fehlender Form 5472 festsetzen" },
    { wert: "8 Unterlagen", label: "belegen Bestand, Steuerstand und Eigentum" },
    { wert: "14.08.2026", label: "Beginn der dauerhaften BOI-Befreiung für in den USA gegründete Gesellschaften" },
  ],
  blick: [
    ["Register", "Status, Jahresbericht oder Jahressteuer und Registered Agent beim Bundesstaat"],
    ["EIN-Nachweis", "CP 575, Letter 147C oder Entity Transcript der IRS"],
    ["Offene Meldungen", "Form 5472 mit Pro-forma-Form 1120, Jahr für Jahr"],
    ["Eigentum", "Operating Agreement und Abtretung, nicht das Register"],
    ["BOI-Meldung", "Für in den USA gegründete Gesellschaften entfallen"],
    ["Nach dem Wechsel", "Neue verantwortliche Person an die IRS, Form 8822-B binnen sechzig Tagen"],
    ["Mit FIAON Global", UNTERLAGEN_ZUERST],
  ],
  kurz: `Eine bestehende US-LLC prüfen Sie in drei Bereichen: beim Bundesstaat, bei der IRS und beim Eigentum. Der Bundesstaat belegt, ob die Gesellschaft ordnungsgemäß geführt ist. Fehlende Meldungen mit Form 5472 sind dort nicht zu sehen; je Formular kann die IRS 25.000 $ festsetzen. Wechselt der Inhaber, bleiben Verträge, Schulden und versäumte Meldungen bei der Gesellschaft. Deshalb steht die Prüfung vor der Übernahme.`,
  bloecke: [
    {
      typ: "tabelle", id: "status", h2: "Registerstand in drei Bundesstaaten",
      lead: "„Good Standing“ heißt: Die Gesellschaft hat ihre Pflichten gegenüber dem Bundesstaat erfüllt. „Delinquent“ heißt säumig, „Dissolved“ aufgelöst. Jeder Bundesstaat verwendet eigene Wörter und zeigt unterschiedlich viel. Stand: Dezember 2026.",
      kopf: ["", "Delaware", "Florida", "Wyoming"],
      zeilen: [
        ["Wo der Stand steht", "Die kostenlose Suche zeigt Gründung und Registered Agent, aber keinen Status. Ihn nennt erst die Bescheinigung.", "Registersuche auf sunbiz.org, mit Status", "Registersuche auf wyobiz.wyo.gov, mit Status"],
        ["Bezeichnungen", "„Good Standing“; verloren, solange die Jahressteuer offen ist (§ 18-1107)", "„Active“ oder „Inactive“; „INACT/UA“ heißt von Amts wegen aufgelöst", "„Active“; säumig „Delinquent“; danach „Inactive – Administratively Dissolved“"],
        ["Bescheinigung", "Certificate of Good Standing: 50 $, Langform 175 $", "Certificate of Status: 5 $", "Certificate of Good Standing: elektronisch kostenlos"],
        ["Jährliche Pflicht", `${DE.jahrName}: ${DE.jahr}; Frist: ${DE.jahrFrist}`, `${FL.jahrName}: ${FL.jahr}; Frist: ${FL.jahrFrist}`, `${WY.jahrName}: ${WY.jahr}; Frist: ${WY.jahrFrist}`],
        ["Bei Verzug", DE.jahrVerzug.replace("bei Verzug ", ""), FL.jahrVerzug, "säumig ab dem zweiten Tag des Folgemonats, Auflösung sechzig Tage nach Fälligkeit"],
        ["Registered Agent wechseln", "50 $", "25 $", "5 $"],
      ],
      fuss: [
        `Delaware: ${DE.jahrAlt}`,
        "Das Certificate of Status in Florida nennt, ob Gebühren bezahlt sind und der letzte Jahresbericht vorliegt (§ 605.0211).",
        "Ist die LLC bereits aufgelöst, gilt der Beitrag „US-LLC auflösen oder wiederherstellen“.",
      ],
    },
    {
      typ: "tabelle", id: "unterlagen", h2: "Acht Unterlagen und ihr Nachweis",
      lead: "Mit diesen Unterlagen lässt sich der Zustand einer LLC belegen. Fehlt eine davon, ist das ein eigener Befund und gehört auf die Liste der offenen Punkte.",
      kopf: ["Unterlage", "Was sie belegt", "Worauf Sie achten"],
      zeilen: [
        ["Gründungsurkunde", "Name, Bundesstaat und erster Registered Agent", "Gleiche Schreibweise wie im Register und bei der IRS; spätere Änderungen"],
        ["Bescheinigung des Bundesstaats", "Bestand und ordnungsgemäßer Status am Tag der Ausstellung", "Ausstellungstag: Eine ältere Bescheinigung belegt den heutigen Stand nicht"],
        ["Operating Agreement", "Gesellschafter, Anteile, Vertretung und Regeln zur Übertragung", "Alle Unterschriften; ob andere Gesellschafter einem Verkauf zustimmen müssen"],
        ["CP 575, Letter 147C oder Entity Transcript", "EIN, Name und Anschrift bei der IRS", "Das Entity Transcript nennt auch, ob die IRS einen oder mehrere Gesellschafter führt"],
        ["Form SS-4", "Angaben im Antrag auf die EIN: Tätigkeit und verantwortliche Person", "Eine vorgeschobene Person („Nominee“) lässt die IRS nicht zu"],
        ["Form 5472 mit Form 1120", "Meldung der Geschäfte mit dem ausländischen Inhaber, je Jahr", "Alle Jahre seit der Gründung, vollständig ausgefüllt, mit Sendenachweis"],
        ["Form 8821 und Form 2848", "Wer Auskünfte der IRS erhält oder die LLC dort vertritt", "Vollmachten früherer Dienstleister"],
        ["Kontoauszüge und Verträge", "Laufendes Geschäft, Forderungen und Schulden", "Klauseln zum Inhaberwechsel, persönliche Haftung, offene Rechnungen"],
      ],
    },
    {
      typ: "text", id: "irs", h2: "Offene Punkte bei der IRS",
      absaetze: [
        "Die EIN ist die Steuernummer der Gesellschaft; das erste Schreiben dazu heißt CP 575. Fehlt es, nennt die IRS drei Wege: das Entity Transcript, eine digitale CP 575 im Business Tax Account und Letter 147C, telefonisch angefordert. Ein ausführliches Entity Transcript zeigt auch, welche Erklärungen die IRS von der Gesellschaft erwartet.",
        "Gehört die LLC allein einer ausländischen Person, meldet sie ihre Geschäfte mit ihr jährlich auf Form 5472 mit einer Pro-forma-Form 1120. Dazu zählen nach der Anleitung der IRS auch Zahlungen für Gründung, Erwerb und Veräußerung der Gesellschaft. Auch ein Kauf kann deshalb meldepflichtig sein.",
        "Fehlt die Meldung oder fehlen die Aufzeichnungen dazu, nennt die IRS eine Strafe von 25.000 $. Ein wesentlich unvollständiges Formular gilt als nicht abgegeben. Dauert das Versäumnis länger als neunzig Tage nach einer Mitteilung der IRS, kommen je angefangene dreißig Tage weitere 25.000 $ hinzu. Wie sich fehlende Jahre nachholen lassen, steht im Beitrag „US-LLC auflösen oder wiederherstellen“.",
        "Ob etwas eingegangen ist, zeigt das Tax Account Transcript. Es nennt Eingang und Bearbeitung einer Erklärung, Zahlungen, Strafen und offene Beträge. Abrufen kann es die Gesellschaft kostenlos oder eine Person mit Vollmacht. Als Käufer lassen Sie sich diese Auszüge vom Verkäufer vorlegen.",
        "Die BOI-Meldung der wirtschaftlich Berechtigten an die US-Behörde FinCEN ist für in den USA gegründete Gesellschaften entfallen. Seit dem 26. März 2025 galt eine vorläufige Befreiung, seit dem 14. August 2026 gilt sie dauerhaft. Melden müssen nur Gesellschaften ausländischen Rechts, die sich in einem Bundesstaat registriert haben. FinCEN warnt vor Schreiben, die ein „Form 4022“ oder „Form 5102“ verlangen: Beide gibt es nicht.",
      ],
    },
    {
      typ: "text", id: "inhaberwechsel", h2: "Inhaberwechsel: Vertrag und Meldungen",
      absaetze: [
        "Das Register beweist nicht, wem eine LLC gehört. In Delaware nennt die Gründungsurkunde nur den Namen der LLC und den Registered Agent (§ 18-201). Das Eigentum ergibt sich aus dem Operating Agreement und aus jeder Abtretung seit der Gründung. Fehlt ein Glied in dieser Kette, ist es vor dem Kauf nachzuholen.",
        "Wer einen Anteil erwirbt, wird dadurch noch nicht Gesellschafter. In Delaware gilt zuerst das Operating Agreement, sonst müssen alle Gesellschafter zustimmen. Überträgt der einzige Gesellschafter freiwillig alle Anteile auf einen Erwerber, wird dieser Gesellschafter (§ 18-704). Auch in Florida und Wyoming gibt die bloße Übertragung nur Anspruch auf Ausschüttungen, nicht auf die Führung (§ 605.0502; W.S. § 17-29-502).",
        "Nach dem Wechsel folgt die Meldung an die IRS. Ändert sich die verantwortliche Person, reicht die Gesellschaft binnen sechzig Tagen Form 8822-B ein. Gemeint ist der Mensch, der die Gesellschaft kontrolliert, nicht eine andere Gesellschaft. Kommt binnen sechzig Tagen keine Bestätigung, sieht die IRS eine Kopie mit dem Vermerk „Second Request“ vor.",
        "Zwei weitere Meldungen hängen vom Erwerber ab. Erwirbt eine ausländische Person mindestens 10 Prozent der Stimmrechte, folgt binnen fünfundvierzig Kalendertagen die Meldung BE-13 an die US-Statistikbehörde BEA (15 CFR 801.7). Bei Kosten von höchstens 40 Mio. $ genügt die kurze Freistellungserklärung. In Deutschland teilen Sie den Erwerb nach § 138 AO dem Finanzamt mit, zusammen mit Ihrer Steuererklärung.",
        "Auch die steuerliche Einordnung kann sich ändern. Mit einem Gesellschafter gilt eine LLC in den USA ohne andere Wahl nicht als eigenes Steuersubjekt, mit mehreren als Personengesellschaft. Beim Kauf eines Anteils an einer Personengesellschaft kann der Käufer 10 Prozent des Erlöses einbehalten müssen (Section 1446(f)). Ob eine neue EIN nötig wird, hängt ebenfalls von der Einordnung ab. Diese Punkte klärt ein US-Steuerberater (CPA), bevor Sie den Kaufvertrag unterzeichnen.",
      ],
    },
    {
      typ: "text", id: "mantel", h2: "Shelf Company: Kauf eines Mantels",
      absaetze: [
        "Eine Shelf Company ist eine Gesellschaft, die auf Vorrat gegründet wurde und ohne Geschäft liegt. Verkauft wird vor allem ihr Alter. Das US-Justizministerium hat 2009 im Senat beschrieben, dass solches Alter Glaubwürdigkeit und Kredit verschaffen soll, die sonst nicht bestünden. Die US-Behörde FinCEN hält Institute an, Risiken bei Mantelgesellschaften zu bewerten und laufend zu überwachen.",
        "Rechtlich ist der Mantel keine leere Hülle. Eine LLC ist eine eigene Rechtsperson (6 Del. C. § 18-201), und ihre Schulden sind ihre eigenen (§ 18-303). Der neue Inhaber übernimmt die Gesellschaft mit allem, was seit der Gründung entstanden ist. Ein Kaufvertrag kann regeln, wer im Innenverhältnis dafür einsteht. Gegenüber Gläubigern und Behörden bleibt die Gesellschaft verpflichtet.",
      ],
      punkte: [
        "Vorgeschichte: alle früheren Namen, Inhaber, Konten und Verträge seit der Gründung, schriftlich vom Verkäufer.",
        "EIN: für wen sie beantragt wurde, welche Tätigkeit im Antrag steht und welche Jahre gemeldet sind.",
        "Freistellung: Der Verkäufer steht im Kaufvertrag für die Zeit vor der Übergabe ein.",
        "Zweck: ein geschäftlicher Grund für genau diese Gesellschaft, der über ihr Alter hinausgeht.",
      ],
    },
    {
      typ: "fuerwider", id: "vergleich", h2: "Übernehmen oder neu gründen",
      lead: "Es kommt darauf an, was an der bestehenden Gesellschaft hängt und was sich belegen lässt. Eine Neugründung erledigt versäumte Pflichten der alten LLC nicht; sie bleiben offen, bis sie erfüllt sind.",
      plus: {
        titel: "Für die Übernahme",
        punkte: [
          "Verträge, Händlerkonten oder eine Marke lauten auf die Gesellschaft und sollen bestehen bleiben.",
          "Register, EIN-Nachweis und Meldungen liegen lückenlos vor.",
          "Die Kette der Inhaber ist mit Operating Agreement und Abtretungen belegt.",
          "Offene Punkte lassen sich beziffern, bevor Sie unterzeichnen.",
        ],
      },
      minus: {
        titel: "Für die Neugründung",
        punkte: [
          "Meldungen fehlen, und es gibt keine Aufzeichnungen, um sie nachzuholen.",
          "Frühere Inhaber, Verträge oder Schulden sind nicht belegt.",
          "Die Gesellschaft hatte nie ein Geschäft, angeboten wird nur ihr Alter.",
          `Eine neue LLC kostet beim Bundesstaat ${DE.gruendung} in Delaware, ${FL.gruendung} in Florida und ${WY.gruendung} in Wyoming.`,
        ],
      },
    },
    {
      typ: "etappen", id: "ablauf", h2: "Bestehende LLC prüfen: acht Schritte",
      lead: "Die ersten sieben Schritte stellen den Zustand fest. Erst der achte ändert etwas. Als Käufer gehen Sie alle Schritte vor der Unterschrift durch.",
      etappen: [
        { titel: "Register abrufen", text: "Suchen Sie die LLC im Register ihres Bundesstaats. Halten Sie Namen, Nummer, Gründungstag, Status, Registered Agent und die letzte Jahresmeldung fest, soweit das Register sie zeigt." },
        { titel: "Bescheinigung anfordern", text: "Bestellen Sie eine aktuelle Bescheinigung des Bundesstaats. In Delaware ist sie der Nachweis des Status, denn die kostenlose Suche nennt ihn nicht. Wird sie nicht ausgestellt, ist der Grund der nächste Prüfpunkt." },
        { titel: "Urkunde abgleichen", text: "Vergleichen Sie Gründungsurkunde, Register und EIN-Schreiben Wort für Wort. Abweichungen bei Name oder Anschrift führen später bei Instituten und Behörden zu Rückfragen." },
        { titel: "EIN belegen", text: "Legen Sie CP 575 oder Letter 147C vor oder fordern Sie das Entity Transcript an. Prüfen Sie, welche verantwortliche Person und welche Anschrift der IRS gemeldet sind." },
        { titel: "Meldungen je Jahr auflisten", text: "Führen Sie für jedes Jahr seit der Gründung auf, was fällig war und was belegt ist: Jahresbericht oder Jahressteuer, Form 5472 mit Form 1120, bei mehreren Gesellschaftern Form 1065." },
        { titel: "Eigentum belegen", text: "Ordnen Sie Operating Agreement, Beschlüsse und Abtretungen nach Datum. Am Ende steht, wem die Anteile gehören und wer die Gesellschaft vertreten darf." },
        { titel: "Konten und Verträge sichten", text: "Listen Sie Konten, Händlerkonten, Verträge, Versicherungen und offene Forderungen auf. Prüfen Sie, welche davon bei einem Inhaberwechsel eine Zustimmung oder Mitteilung verlangen." },
        { titel: "Festlegen und umstellen", text: "Nun steht fest, ob Sie übernehmen, auflösen oder neu gründen. Bei der Übernahme folgen der Wechsel des Registered Agent, Form 8822-B, neue Vollmachten und ein Kalender mit allen Fristen." },
      ],
    },
    { typ: "paket", id: "mandat", h2: "Übernahme oder Neugründung im Mandat", lead: `Eine bestehende US-Gesellschaft übernehmen wir, statt neu zu gründen. ${UNTERLAGEN_ZUERST} Wir gleichen Register, Gründungsurkunde, EIN-Schreiben und Operating Agreement ab, reichen Berichtigungen beim Bundesstaat ein und stellen die Behördenpost um. Ihr Honorar für die Übernahme steht auf Ihrer Prüfungsseite. Für eine Neugründung gilt: ${P.karteLead}`, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Eine Bescheinigung des Bundesstaats sagt nichts über Meldungen bei der IRS. Beides wird getrennt geprüft.",
        `Fehlende Meldungen mit Form 5472 bleiben nach einem Inhaberwechsel bei der Gesellschaft; die Strafe beträgt ${IRS.strafe5472}.`,
        "Den Kaufvertrag prüft ein Anwalt, die Steuerfolgen in den USA ein US-Steuerberater (CPA), die Folgen im Wohnsitzland ein Steuerberater dort.",
        beleg("eigentum", "de"),
        satz("S8", "de"),
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Verwandte Beiträge",
      lead: "Je nach Befund führen diese Beiträge weiter.",
      eintraege: [
        { pfad: "/business/wissen/llc-retten-oder-aufloesen", tag: "Aufgelöst oder säumig" },
        { pfad: "/business/wissen/form-5472", tag: "Meldung fehlt" },
        { pfad: "/business/wissen/registered-agent-adresse", tag: "Agent wechseln" },
        { pfad: "/business/wissen/llc-steuererklaerung", tag: "Steuererklärung" },
      ],
    },
  ],
  fragen: [
    { f: "Wie prüfe ich, ob meine US-LLC noch aktiv ist?", a: "Suchen Sie die LLC im Register ihres Bundesstaats. Florida und Wyoming zeigen dort den Status. In Delaware nennt die kostenlose Suche ihn nicht; dort bestellen Sie ein Certificate of Good Standing für 50 $. In Wyoming ist die Bescheinigung elektronisch kostenlos, in Florida kostet sie 5 $ (Stand: Dezember 2026)." },
    { f: "Was bedeutet Good Standing bei einer LLC?", a: "„Good Standing“ heißt, dass die LLC ihre Pflichten gegenüber dem Bundesstaat erfüllt hat, vor allem Jahresbericht oder Jahressteuer. In Delaware verliert sie den Status, sobald die Jahressteuer überfällig ist, und erhält ihn mit der Zahlung zurück. Über Meldungen bei der IRS sagt der Status nichts." },
    { f: "Ich finde das EIN-Schreiben nicht mehr — wie weise ich die EIN nach?", a: "Die IRS nennt drei Wege. Sie fordern das Entity Transcript an, laden im Business Tax Account eine digitale CP 575 herunter oder verlangen telefonisch Letter 147C. Das Entity Transcript nennt zusätzlich, ob die IRS die LLC mit einem oder mehreren Gesellschaftern führt. Ein neuer Antrag auf eine EIN ist dafür nicht nötig." },
    { f: "Wer haftet, wenn die LLC früher keine Form 5472 abgegeben hat?", a: "Die Pflicht trifft die Gesellschaft, und sie bleibt es auch nach einem Verkauf. Die IRS nennt 25.000 $ Strafe je versäumtem Formular. Ein Kaufvertrag kann den Verkäufer verpflichten, Sie davon freizustellen; gegenüber der IRS ändert das nichts. Ob und wie Jahre nachgeholt werden, klärt ein US-Steuerberater (CPA)." },
    { f: "Muss ich für eine bestehende LLC noch eine BOI-Meldung abgeben?", a: "Nein, wenn die LLC in den USA gegründet wurde. FinCEN hat inländische Gesellschaften mit einer endgültigen Regel dauerhaft befreit, wirksam seit dem 14. August 2026. Meldepflichtig sind nur Gesellschaften ausländischen Rechts, die sich in einem Bundesstaat registriert haben. Eine Gebühr erhebt FinCEN nicht." },
    { f: "Wie melde ich einen neuen Inhaber der LLC?", a: "Der Übergang steht in einer schriftlichen Abtretung und im geänderten Operating Agreement. Wechselt die verantwortliche Person, geht binnen sechzig Tagen Form 8822-B an die IRS. Ein ausländischer Erwerber prüft außerdem die Meldung BE-13 an die BEA, in Deutschland kommt § 138 AO hinzu. Konten und Registered Agent werden gesondert umgestellt." },
    { f: "Lohnt sich der Kauf einer Shelf Company?", a: "Das Alter allein ist ein schwacher Grund. Mit dem Mantel übernehmen Sie auch Schulden, Verträge und versäumte Meldungen aus der Zeit davor. Der Kauf kommt in Betracht, wenn die Vorgeschichte vollständig belegt ist und es einen geschäftlichen Grund für genau diese Gesellschaft gibt. Eine neue LLC hat keine Vorgeschichte." },
    { f: "Übernimmt FIAON Global eine LLC, die ein anderer gegründet hat?", a: `Ja. ${UNTERLAGEN_ZUERST} Wir gleichen Register, Gründungsurkunde, EIN-Schreiben und Operating Agreement ab. Mit Ihrer Vollmacht reichen wir Berichtigungen ein und stellen Registered Agent und Behördenpost um. Offene Steuermeldungen liegen bei einem US-Steuerberater (CPA) aus unserem Partnernetz.` },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/ein-beantragen", "/business/wissen/us-llc-wohnsitz-deutschland", "/business/wissen/nachteile-us-llc", "/business/wissen/anbieter-pruefen", "/business/wissen/handelsregister-usa"],
  quellen: [
    Q.i5472,
    Q.ein,
    QUELLEN.transcript,
    QUELLEN.verantwortlich,
    Q.boiEnde,
    QUELLEN.deAnteile,
    QUELLEN_STAATEN.delaware[0],
    QUELLEN.fl0211,
    QUELLEN_STAATEN.wyoming[1],
    QUELLEN.doj,
  ],
};
