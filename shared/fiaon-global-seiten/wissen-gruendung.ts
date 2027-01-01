// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WISSEN: GRÜNDUNG, STEUERNUMMERN, PRÄSENZ, STEUERN, STRUKTUR
// (23.09.2026, E-232 · neu gefasst 13.11.2026, E-510)
//
// Sechs Wissens-Artikel, je eine Suchfrage: LLC gründen, EIN beantragen, ITIN
// beantragen, Registered Agent und Adresse, US-Steuererklärung der LLC, Tochter
// oder Zweigniederlassung. Die vier Artikel zu Konto, Bonität und Karten stehen
// in wissen-konto-karten.ts.
//
// E-510 (13.11.2026, Justin: „keine Magie, sondern knallharte Fakten“): Jede
// Seite folgt dem Sprachleitfaden FIAON Global, Baustein „Wissens-Artikel“ (7.4):
// erklären, nicht verkaufen — der Artikel muss ohne uns stimmen. Je Seite gibt es
// EINEN Abschnitt „Was FIAON Global dabei übernimmt“ (höchstens 120 Wörter): was
// wir tun, Ihr Teil, die Bedingung (wer entscheidet). Die festen Sätze (S1 bis
// S17), die Schritte 1 und 2 der festen Erzählung und die Übergangssätze kommen
// aus shared/fiaon-global-saetze.ts — sie werden hier nie ein zweites Mal getippt.
// Kein Betrag ist getippt: Der eine Betrag (Jahresbetreuung) kommt aus der
// Preisquelle (SAETZE_BETRAEGE); Zahlen Dritter kommen aus fakten.ts (eine Quelle).
//
// WAS HIER NIE STEHT: der Satz zur Erstattung nach Ziffer 4 (er gilt nur für die
// Finanzierung — diese Artikel handeln von Gründung, Steuernummern und Pflichten),
// eine Zusage zu Konto, Karte oder Finanzierung (es entscheidet das jeweilige
// Institut), „eingetragen“ als unsere Leistung (eintragen kann nur der
// Bundesstaat), eine Dauer als Zusage (Dauern sind Angaben der Behörden oder
// Erfahrungswerte, mit S15), ein „Team vor Ort“, ein Partner bei der Arbeit im
// Präsens (nur die Rollenwörter: „Partner-Anwälte“, „US-Steuerberater (CPA) aus
// unserem Partnernetz“, „unsere Partner in den USA“), ein Steuerversprechen.
// ═══════════════════════════════════════════════════════════════════════════
import { GLOBAL_PFLICHTHINWEIS } from "../fiaon-global";
import {
  SAETZE_BETRAEGE, SCHRITTE_KOPF, SECHS_SCHRITTE,
  satz, weitererSatz, type Schritt, type SchrittNr,
} from "../fiaon-global-saetze";
import { EIN_PRODUKT } from "./ein-produkt";
import { EIN_WEG, FAKTEN_STAND, FRISTEN, IRS, MARKT, QUELLEN_STAATEN, QUELLEN_WISSEN as Q, SCHWELLEN, STAAT } from "./fakten";
import type { GlobalSeite } from "./typen";
import { CHECKLISTE_GRUENDUNG, ITIN_BLOECKE, ITIN_FRAGEN } from "./e629/ausbau";
// E-530 Korb A Teil 2 (25.11.2026): Titel für „llc registration“ und „usa gmbh gründen“, Link-Satz auf die eine Seite
// „US-Steuernummer“, die Anleitung verlinkt die Leistung, Abschnitt Betriebsstätte mit amtlichen Quellen.
import { STAND_A2, quelleA2, verweis } from "./e530-a2";

/** Tag der Erstveröffentlichung (E-232). */
const ERSCHIENEN = "2026-09-23";
/** Tag der letzten inhaltlichen Änderung (E-510, Sprachleitfaden). */
const S = "2026-12-24";
const P = EIN_PRODUKT.de;
const gross = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Ein Schritt der festen Erzählung (Leitfaden 2.2) — Satz, Bedingung und „Ihr Teil“ wortgleich aus der einen Quelle. */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.de.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const UNTERLAGEN = schritt(2);
/** Die Namen der festen Teile eines Schritts: „Ihr Teil“, „Bedingung“ (Leitfaden 2.1). */
const TEIL = SCHRITTE_KOPF.de.teile;
/** Überschrift des einen Abschnitts über uns (Leitfaden 7.4). */
const FIAON_H2 = "Was FIAON Global dabei übernimmt";
/** S15 mit dem Stand der Angaben — steht in jedem Baustein, der eine Dauer nennt (Leitfaden 5.5). */
const DAUERN = `${satz("S15")} Stand: ${FAKTEN_STAND}.`;
/** Grenze des Telefonwegs laut Anleitung der IRS zu Form SS-4 (12/2026, geprüft 23.12.2026): nur für Gesellschaften, die außerhalb der USA gegründet wurden. */
const TELEFON_GRENZE = "Den Telefonweg sieht die Anleitung der IRS vom Dezember 2026 nur für Gesellschaften vor, die außerhalb der USA gegründet wurden. Für eine LLC, die in einem US-Bundesstaat eingetragen ist, bleiben Fax oder Post.";
/** Bearbeitungszeit per Fax, laut IRS und in der Praxis — der erste Teil von IRS.einDauer. */
const EIN_FAX = IRS.einDauer.split("; ")[0];
/** Haftung bei Firmenkreditkarten (S11), dazu wer Gebühren und Zinsen festlegt und trägt. */
const KARTEN_HAFTUNG = `${satz("S11")} Gebühren und Zinsen legt jeder Herausgeber selbst fest; Sie tragen sie.`;
/** Was ab dem zweiten Jahr anfällt (Vertrag Ziffer 6 Absatz 3) — Betrag aus der Preisquelle. */
const LAUFEND = `Ab dem zweiten Jahr fallen die laufenden Kosten Ihrer Gesellschaft an: Staatsgebühr, Registered Agent und die jährliche US-Meldung. Mit der Jahresbetreuung übernehmen wir das auf Wunsch für ${SAETZE_BETRAEGE.de.jahresbetreuung} im Jahr, Staatsgebühr enthalten; sie verlängert sich nicht von selbst.`;
/** Die erste jährliche US-Meldung — Wortlaut des Vertrags (Ziffer 2), Rollenbezeichnung nach Leitplanke 5. */
const US_MELDUNG = "die erste jährliche US-Meldung durch einen US-Steuerberater (CPA) aus unserem Partnernetz";

export const WISSEN_GRUENDUNG: GlobalSeite[] = [
  // ─────────────────────────────────────────────────────────────────────────
  // 1 · LLC GRÜNDEN — der Überblick: alle zehn Schritte in Reihenfolge
  {
    pfad: "/business/wissen/llc-gruenden",
    art: "wissen",
    seo: {
      titel: "LLC gründen aus Deutschland: die Anleitung — FIAON Global",
      beschreibung: "Anleitung zum Selbermachen: zehn Schritte von der steuerlichen Einordnung bis zur Form 5472 — Gebühren, Unterlagen, Pflichten, mit Quellen und Stand.",
    },
    stand: STAND_A2,
    erschienen: ERSCHIENEN,
    kennung: "FG · 30",
    auge: "Wissen · Gründung",
    h1: "Eine LLC gründen.",
    h1b: "In zehn Schritten, aus Deutschland.",
    lead: "Eine US-LLC gründen Sie aus dem Ausland, ohne Wohnsitz in den USA und ohne Mindestkapital. Die Einreichung beim Bundesstaat ist einer von zehn Schritten. Dieser Artikel nennt sie in ihrer Reihenfolge, mit Gebühren, Zuständigkeiten und häufigen Fehlern.",
    ziffern: [
      { wert: "10 Schritte", label: "von der steuerlichen Einordnung bis zur ersten US-Meldung" },
      { wert: `${STAAT.wyoming.gruendung} – ${STAAT.florida.gruendung}`, label: "Gründungsgebühr des Bundesstaats" },
      { wert: "kein", label: "Mindestkapital, kein Notartermin" },
    ],
    blick: [
      ["Voraussetzung", "Reisepass, Wohnanschrift, ein Vorhaben; kein US-Wohnsitz nötig"],
      ["Reihenfolge", "Steuerliche Einordnung, Bundesstaat, Gründung, EIN, Kontoantrag"],
      ["Staatsgebühr", `Florida ${STAAT.florida.gruendung}, Delaware ${STAAT.delaware.gruendung}, Wyoming ${STAAT.wyoming.gruendung}`],
      ["Pflicht in den USA", "Registered Agent, Jahresmeldung im Staat, Form 5472"],
      ["Pflicht im Wohnsitzland", "Meldung nach § 138 AO, Steuer am Ort der Geschäftsleitung"],
      ["Seit August 2026", "BOI-Meldung für US-Gesellschaften entfallen"],
      ["Mit FIAON Global", "Anmeldung, Unterlagen und Anträge für die Steuernummern in einem Mandat"],
    ],
    kurz: `Eine US-LLC gründen Sie aus Deutschland in zehn Schritten. Zuerst klären Sie steuerliche Einordnung, Rechtsform, Bundesstaat und Namen. Dann folgen Registered Agent, Einreichung beim Staat und Operating Agreement, zuletzt Steuernummern, Kontoantrag und Pflichtenkalender. Die Gebühr des Staats liegt zwischen ${STAAT.wyoming.gruendung} (Wyoming) und ${STAAT.florida.gruendung} (Florida). Jedes Jahr fallen die Staatsgebühr und die Meldung mit Form 5472 an.`,
    bloecke: [
      {
        typ: "text", id: "vorab", h2: "Vor der Gründung: zwei Fragen",
        absaetze: [
          "Die erste Frage gilt dem Zweck der Gesellschaft. Beispiele sind Verträge mit US-Kunden, der Verkauf über US-Marktplätze und der Zahlungsverkehr in US-Dollar. Auch eine eigene Zahlungshistorie in den USA kann der Zweck sein. Vom Zweck hängen Rechtsform, Bundesstaat und Struktur ab.",
          "Die zweite Frage gilt dem Ort der Geschäftsleitung. Wird die Gesellschaft von Deutschland, Österreich oder der Schweiz aus geführt, ist sie dort in der Regel steuerpflichtig. Die steuerliche Einordnung gehört deshalb vor die Gründung. Von ihr hängt auch ab, ob die LLC Ihnen persönlich oder Ihrer GmbH gehören sollte.",
        ],
      },
      {
        typ: "etappen", id: "schritte", h2: "Die zehn Schritte",
        lead: `Halten Sie die Reihenfolge ein: Die meisten Schritte setzen den vorigen voraus. ${DAUERN}`,
        etappen: [
          { titel: "Vorhaben und steuerliche Einordnung", dauer: "als Erstes", text: "Sie legen fest, was die Gesellschaft tun soll und wo sie geführt wird. Ein Steuerberater mit US-Erfahrung prüft, wie Ihr Wohnsitzland die LLC einordnet, in Deutschland per Typenvergleich. Er nennt auch die Meldungen, die anfallen." },
          { titel: "Rechtsform wählen", text: "Die LLC passt zu Handel, Dienstleistung und einer eigenen Zahlungshistorie in den USA. Die Corporation kommt in Betracht, wenn Investoren einsteigen sollen. Eine LLC kann einer Person, mehreren Personen oder Ihrer GmbH gehören; jede Variante hat eigene Steuerfolgen." },
          { titel: "Bundesstaat wählen", text: "Die Wahl zwischen Delaware, Florida und Wyoming richtet sich nach vier Kriterien. Es sind die Dauer der Eintragung, der Ort des Geschäfts, geplante Investoren und Termine vor Ort. Wer in einem weiteren Staat tätig wird, registriert sich dort zusätzlich." },
          { titel: "Namen prüfen", text: "Jeder Staat vergibt einen Namen nur einmal. Der Name trägt den Zusatz „LLC“ oder „Limited Liability Company“. Prüfen Sie ihn im Register des Staats und halten Sie zwei Ausweichnamen bereit." },
          { titel: "Registered Agent benennen", text: "Jede LLC braucht im Gründungsstaat einen Registered Agent mit physischer Anschrift. Er nimmt amtliche Post und Klagen entgegen. Die Pflicht gilt ab dem ersten Tag und ohne Unterbrechung." },
          { titel: "Beim Bundesstaat einreichen", dauer: "je nach Staat ein bis zwei Werktage bis rund zwei Wochen", text: `Das Gründungsdokument geht mit der Gebühr an den Staat. In Florida sind es die Articles of Organization (${STAAT.florida.gruendung}), in Delaware das Certificate of Formation (${STAAT.delaware.gruendung}), in Wyoming die Articles of Organization (${STAAT.wyoming.gruendung}). Der Bundesstaat trägt die Gesellschaft ein; mit der Eintragung besteht sie.` },
          { titel: "Operating Agreement aufsetzen", text: "Das Operating Agreement ist der Gesellschaftsvertrag der LLC. Es regelt Beteiligung, Geschäftsführung, Gewinnverteilung und Nachfolge. Sie reichen es nicht beim Staat ein; Institute verlangen es in der Regel. Seit dem 1. Juni 2026 verlangt es auch die US-Steuerbehörde IRS für bestimmte ITIN-Anträge. Das betrifft Anträge, die sich auf die Beteiligung an einer LLC mit mehreren Gesellschaftern stützen." },
          { titel: "EIN beantragen", dauer: "per Fax oder Post", text: `Die EIN (Employer Identification Number) ist die Steuernummer der Gesellschaft. Sie beantragen sie mit Form SS-4. Ohne US-Sozialversicherungsnummer (SSN) und ohne ITIN geht das per Fax oder Post, nicht online. ${TELEFON_GRENZE} Bearbeitungszeit: ${IRS.einDauer}. Die EIN ist Voraussetzung für Kontoantrag, Kartenantrag und Form 5472, die jährliche Meldung an die IRS.` },
          { titel: "ITIN, wenn ein Grund vorliegt", text: "Die ITIN ist Ihre persönliche US-Steuernummer. Die IRS vergibt sie nur mit steuerlichem Grund (Form W-7). Für die EIN ist sie nicht nötig. Für eine persönliche Kredithistorie in den USA ist sie es oft." },
          { titel: "Kontoantrag, Pflichtenkalender, Meldung im Wohnsitzland", text: "Mit Gründungsdokument, EIN und Operating Agreement stellen Sie den Kontoantrag. Danach beginnen die laufenden Pflichten: die Jahresmeldung im Staat, Form 5472 bis zum 15. April und die Meldung ans Finanzamt nach § 138 AO." },
        ],
      },
      {
        typ: "tabelle", id: "kosten", h2: "Kosten der Gründung",
        lead: "Die Gebühr des Staats ist der kleinere Teil der Kosten. Der größere Teil entfällt auf Registered Agent, Verträge, Steuernummern und die jährliche Meldung. Fehler in der Reihenfolge verursachen zusätzliche Kosten.",
        kopf: ["Posten", "Florida", "Delaware", "Wyoming"],
        zeilen: [
          ["Gründungsgebühr des Staats", STAAT.florida.gruendung, STAAT.delaware.gruendung, STAAT.wyoming.gruendung],
          ["Jährlich an den Staat", STAAT.florida.jahr, STAAT.delaware.jahr, STAAT.wyoming.jahr],
          ["Registered Agent (marktüblich)", MARKT.agent, MARKT.agent, MARKT.agent],
          ["EIN bei der IRS", "keine Gebühr", "keine Gebühr", "keine Gebühr"],
          ["Form 5472 durch einen US-Steuerberater (CPA), marktüblich", MARKT.cpa5472, MARKT.cpa5472, MARKT.cpa5472],
        ],
        fuss: [
          `Stand ${FAKTEN_STAND}. Staatsgebühren nach den amtlichen Gebührenordnungen; marktübliche Beträge sind veröffentlichte Angaben mehrerer Anbieter, keine amtlichen Werte.`,
        ],
      },
      {
        typ: "text", id: "boi", h2: "BOI-Meldung: seit August 2026 entfallen",
        absaetze: [
          "Bis 2025 meldete jede neue US-Gesellschaft der Behörde FinCEN ihre wirtschaftlich Berechtigten (Beneficial Ownership Information, BOI). Für Gesellschaften, die in den USA gegründet wurden, ist diese Pflicht entfallen. Endgültig wurde das mit der Regel, die am 14. August 2026 in Kraft trat.",
          "Meldepflichtig bleiben ausländische Gesellschaften, die sich für Geschäfte in einem Bundesstaat registrieren. Ein Beispiel ist eine GmbH mit Zweigniederlassung in den USA. Für eine LLC, die Sie in Florida, Delaware oder Wyoming gründen, entfällt die Meldung. Hinweise auf Strafen für eine versäumte BOI-Meldung geben für diese Gesellschaften einen veralteten Stand wieder.",
        ],
      },
      CHECKLISTE_GRUENDUNG,
      {
        typ: "karten", id: "fehler", h2: "Sechs häufige Fehler", spalten: 3,
        karten: [
          { tag: "Fehler", titel: "Erst gründen, dann einordnen", text: "Die Steuerfrage im Wohnsitzland kommt erst nach der Gründung. Dann steht die Struktur bereits fest, auch wenn die LLC als Tochter der GmbH besser gepasst hätte." },
          { tag: "Fehler", titel: "Den Staat nach der Gebühr wählen", text: "Wer in Florida tätig ist und in Wyoming gründet, registriert sich in Florida zusätzlich. Die Gebühren fallen dann in beiden Staaten an." },
          { tag: "Fehler", titel: "Die Agent-Anschrift als Sitz", text: "Viele Institute lehnen Kontoanträge ab, wenn die Geschäftsadresse die Anschrift eines Registered Agent oder ein Postfach ist." },
          { tag: "Fehler", titel: "Kein Operating Agreement", text: "Institute verlangen das Operating Agreement in der Regel mit dem Kontoantrag. Es belegt, wer beteiligt ist und wer für die Gesellschaft handeln darf. Fehlt es, bleibt der Antrag unvollständig." },
          { tag: "Fehler", titel: "Form 5472 nicht eingereicht", text: `Schon die Einlage bei der Gründung ist meldepflichtig. Die Strafe für eine fehlende Meldung beträgt ${IRS.strafe5472}.` },
          { tag: "Fehler", titel: "Keine Meldung ans Finanzamt", text: "In Deutschland müssen Sie Gründung oder Beteiligung nach § 138 AO anzeigen, und zwar mit der nächsten Steuererklärung." },
        ],
      },
      {
        typ: "text", id: "fiaon", h2: FIAON_H2,
        absaetze: [
          `${GRUENDUNG.satz} ${UNTERLAGEN.satz}`,
        ],
        punkte: [
          `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil} ${UNTERLAGEN.ihrTeil}`,
          `Konto und Karten: ${satz("S2")}`,
          `${TEIL.bedingung}: ${UNTERLAGEN.bedingung}`,
        ],
      },
      verweis("leistung", "de", "leistung"),
      { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
      {
        typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
        punkte: [
          GLOBAL_PFLICHTHINWEIS.de[0],
          GLOBAL_PFLICHTHINWEIS.de[1],
          "Eine LLC ersetzt kein Geschäftsmodell. Institute prüfen die Tätigkeit der Gesellschaft, nicht den Staat ihrer Gründung.",
        ],
      },
    ],
    fragen: [
      { f: "Kann ich als Deutscher eine LLC in den USA gründen?", a: `Ja. Die Gründung setzt weder einen US-Wohnsitz noch die US-Staatsbürgerschaft noch ein Mindestkapital voraus. Nötig sind ein Registered Agent im Gründungsstaat und die Gebühr des Staats. Die Gesellschaft gehört allein Ihnen.` },
      { f: "Was kostet es, eine LLC zu gründen?", a: `Die Gebühr des Staats beträgt in Wyoming ${STAAT.wyoming.gruendung}, in Delaware ${STAAT.delaware.gruendung} und in Florida ${STAAT.florida.gruendung}. Hinzu kommen der Registered Agent und das Operating Agreement. Jedes Jahr fallen die Staatsgebühr und die Meldung mit Form 5472 an.` },
      { f: "Wie lange dauert die Gründung einer LLC?", a: `Die Eintragung dauert derzeit ein bis zwei Werktage in Delaware (mit Express), rund drei Werktage in Wyoming und oft rund zwei Wochen in Florida. EIN, ITIN und Kontoantrag dauern länger. ${satz("S15")}` },
      { f: "Brauche ich für die LLC eine US-Adresse?", a: "Ja. Die LLC braucht einen Registered Agent mit Anschrift im Gründungsstaat. Für Kontoantrag und Verträge braucht sie zusätzlich eine Geschäftsadresse. Die Anschrift des Agent reicht vielen Instituten dafür nicht; welche Adresse genügt, legt jedes Institut selbst fest." },
      { f: "Muss eine neue LLC noch eine BOI-Meldung abgeben?", a: "Nein, wenn sie in den USA gegründet wurde. Seit dem 14. August 2026 sind US-Gesellschaften endgültig von der BOI-Meldung befreit. Meldepflichtig bleiben ausländische Gesellschaften, die sich in einem Bundesstaat registrieren." },
    ],
    paket: "global_struktur",
    weiter: ["/business/us-firmengruendung", "/business/wissen/bundesstaat-waehlen", "/business/wissen/ein-beantragen", "/business/wissen/registered-agent-adresse", "/business/bundesstaaten", "/business/wissen/llc-name-pruefen", "/business/wissen/operating-agreement", "/business/wissen/us-firma-fahrplan"],
    quellen: [QUELLEN_STAATEN.florida[0], QUELLEN_STAATEN.delaware[0], QUELLEN_STAATEN.wyoming[0], Q.ein, Q.boiEnde, Q.caa, Q.ao138],
    prio: 0.7,
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 2 · EIN BEANTRAGEN — ohne SSN, Form SS-4 Zeile für Zeile
  {
    pfad: "/business/wissen/ein-beantragen",
    art: "wissen",
    seo: {
      titel: "EIN beantragen aus dem Ausland: Form SS-4 — FIAON Global",
      beschreibung: "EIN für Ihre LLC ohne SSN beantragen: Form SS-4 Zeile für Zeile, die Wege per Fax, Post oder Telefon und typische Fehler — mit Quellen und Stand.",
    },
    stand: "2026-12-24", // E-641: an der Quelle nachgeprüft
    erschienen: ERSCHIENEN,
    kennung: "FG · 31",
    auge: "Wissen · EIN",
    h1: "Die EIN beantragen.",
    h1b: "Ohne Sozialversicherungsnummer.",
    lead: "Die EIN ist die Steuernummer Ihrer US-Gesellschaft. Sie ist Voraussetzung für Kontoantrag, Kartenantrag und jede Meldung an die US-Steuerbehörde IRS. Der Online-Antrag setzt eine US-Sozialversicherungsnummer (SSN) oder eine ITIN voraus, die persönliche US-Steuernummer. Ohne beide beantragen Sie die EIN mit Form SS-4 per Fax oder Post; per Telefon nur, wenn die Gesellschaft außerhalb der USA gegründet wurde.",
    ziffern: [
      { wert: "keine Gebühr", label: "erhebt die IRS für die EIN" },
      { wert: "3 Wege", label: "Fax, Post, Telefon nur für außerhalb der USA gegründete Gesellschaften; online nur mit SSN oder ITIN" },
      { wert: "9 Ziffern", label: "im Format 12-3456789" },
    ],
    blick: [
      ["Was", "Employer Identification Number, die Steuernummer der Gesellschaft"],
      ["Wann", "Nach der Eintragung beim Bundesstaat"],
      ["Formular", "Form SS-4, unterzeichnet für die Gesellschaft"],
      ["Wege ohne SSN", "Fax oder Post; Telefon nur für außerhalb der USA gegründete Gesellschaften; nicht online"],
      ["Bearbeitungszeit der IRS", gross(IRS.einDauer)],
      ["Gebühr", "Die IRS erhebt keine"],
      ["Mit FIAON Global", "Antrag vorbereitet und eingereicht"],
    ],
    kurz: `Ohne US-Sozialversicherungsnummer (SSN) beantragen Sie die EIN mit Form SS-4 bei der US-Steuerbehörde IRS: per Fax oder per Post, per Telefon nur für außerhalb der USA gegründete Gesellschaften. Voraussetzung ist die Eintragung der Gesellschaft. Hat die verantwortliche Person weder SSN noch ITIN, steht in Zeile 7d „foreign“ oder „N/A“. Eine LLC mit einem ausländischen Gesellschafter vermerkt in Zeile 9a „${EIN_WEG.zeile9a}“.`,
    bloecke: [
      {
        typ: "text", id: "was", h2: "Die EIN: Zweck und Verwendung",
        absaetze: [
          "Die Employer Identification Number (EIN) ist die Steuernummer einer US-Gesellschaft. Sie hat neun Ziffern; die IRS vergibt sie. Der Name verweist auf Arbeitgeber, doch auch Gesellschaften ohne Mitarbeiter brauchen sie. Institute verlangen sie für jedes Geschäftskonto, Kartenherausgeber für jeden Antrag. Auch Form 5472, die jährliche Meldung an die IRS, setzt die EIN voraus.",
          "Eine LLC mit einem einzigen ausländischen Gesellschafter gibt jedes Jahr Form 5472 ab. Schon deshalb braucht sie die EIN. Sie meldet unter ihrem eigenen Namen und ihrer eigenen EIN.",
        ],
      },
      {
        typ: "text", id: "online", h2: "Online-Antrag: nur mit SSN oder ITIN",
        absaetze: [
          "Die IRS bietet einen Online-Antrag an, der die Nummer in derselben Sitzung ausgibt. Er setzt voraus, dass die verantwortliche Person eine gültige SSN oder ITIN hat. Gründer aus Deutschland, Österreich oder der Schweiz haben in der Regel keine von beiden. Für sie bleiben Fax und Post; das Telefon nur, wenn die Gesellschaft außerhalb der USA gegründet wurde.",
          "Eine ITIN eigens für die EIN zu beantragen, ist nicht nötig. Die IRS vergibt die EIN auch ohne ITIN, und die ITIN setzt einen eigenen steuerlichen Grund voraus.",
        ],
      },
      {
        typ: "text", id: "verantwortlich", h2: "Die verantwortliche Person",
        absaetze: [
          "Die IRS verlangt die Angabe der „responsible party“. Das ist die Person, die die Gesellschaft letztlich besitzt oder kontrolliert. Außer bei Behörden muss es eine natürliche Person sein, keine Gesellschaft. Gehört die LLC Ihrer GmbH, ist es die Person, die die GmbH und damit die LLC tatsächlich lenkt.",
          "Hat diese Person weder SSN noch ITIN und kann auch keine bekommen, steht in Zeile 7d „foreign“ oder „N/A“. Je verantwortlicher Person vergibt die IRS nur eine EIN am Tag.",
        ],
      },
      {
        typ: "tabelle", id: "zeilen", h2: "Form SS-4: die maßgeblichen Zeilen",
        lead: "Die Tabelle gilt für eine LLC mit einem ausländischen Gesellschafter. Die übrigen Zeilen des Formulars erläutert die Anleitung der IRS zu Form SS-4.",
        kopf: ["Zeile", "Was hinein gehört", "Typischer Fehler"],
        zeilen: [
          ["1", "Der Name der LLC wie im Gründungsdokument, mit dem Zusatz „LLC“", "Abkürzungen oder Schreibweisen, die vom Register abweichen"],
          ["4a–5b", "Post- und Geschäftsanschrift der Gesellschaft", "Eine Anschrift, an der die Briefe der IRS niemanden erreichen"],
          ["7c–7d", "Name der verantwortlichen Person; ohne SSN oder ITIN „foreign“ oder „N/A“", "Eine Gesellschaft statt einer natürlichen Person"],
          ["8a–8c", "LLC ja, Zahl der Gesellschafter, in den USA gegründet", "Die Zahl weicht vom Operating Agreement ab"],
          ["9a", `„Other“ mit dem Vermerk „${EIN_WEG.zeile9a}“`, "„Sole proprietor“ angekreuzt"],
          ["10", "Grund: neues Geschäft, mit Angabe der Tätigkeit", "Ein leeres Feld"],
          ["11", "Datum der Gründung", "Das Datum des Antrags statt der Eintragung"],
          ["16–17", "Haupttätigkeit, konkret beschrieben", "„Other“ ohne Erklärung"],
          ["Third Party Designee", "Wer die Nummer für Sie entgegennimmt und Fragen zum Formular beantwortet", "Keine Unterschrift von Hand; eine gestempelte oder elektronische nimmt die IRS nicht an"],
        ],
        fuss: ["Nach den Instructions for Form SS-4 der IRS (Fassung Dezember 2026; die Zeilen 7a und 7b gelten dort nur noch für minderjährige Antragsteller). Die Befugnis des Designee endet, sobald die EIN vergeben und übermittelt ist."],
      },
      {
        typ: "karten", id: "wege", h2: "Drei Wege zur Nummer", spalten: 3,
        lead: DAUERN,
        karten: [
          { tag: "Fax", titel: "Laut IRS in der Regel vier Werktage", text: `Mit Geschäftsadresse in den USA faxen Sie den Antrag an ${EIN_WEG.faxInland}; ohne Sitz und Geschäftsstelle in den USA aus dem Ausland an ${EIN_WEG.faxAusland}. Geben Sie eine Faxnummer für die Antwort an; die IRS sendet die Nummer dann auf demselben Weg zurück. Bearbeitungszeit: ${EIN_FAX}.` },
          { tag: "Post", titel: "Laut IRS etwa vier Wochen", text: `Mit Geschäftsadresse in den USA lautet die Anschrift: ${EIN_WEG.postInland}. Ohne Sitz und Geschäftsstelle in den USA: ${EIN_WEG.post}. Fehlt eine Angabe, kommt die Zeit für die Rückfrage hinzu.` },
          { tag: "Telefon", titel: "Nur für im Ausland gegründete Gesellschaften", text: `Die IRS nimmt den Antrag unter ${EIN_WEG.telefon} an, ${EIN_WEG.telefonZeit}. ${TELEFON_GRENZE} Anrufen darf, wer für die Gesellschaft unterzeichnen darf oder als Designee befugt ist.` },
        ],
      },
      {
        typ: "text", id: "danach", h2: "Nach der Vergabe",
        absaetze: [
          "Die IRS bestätigt die Nummer mit einem Schreiben (CP 575). Bewahren Sie es auf: Institute verlangen es beim Kontoantrag. Geht es verloren, bestätigt die IRS die Nummer auf Anfrage erneut (Letter 147C).",
          "Wechselt die verantwortliche Person, melden Sie das der IRS innerhalb von sechzig Tagen mit Form 8822-B. Auch eine neue Anschrift melden Sie mit diesem Formular.",
        ],
      },
      {
        typ: "text", id: "fiaon", h2: FIAON_H2,
        absaetze: [
          "Der EIN-Antrag ist Teil Ihres Mandats. Wir bereiten Form SS-4 vor und legen sie Ihnen unterschriftsreif vor. Wir reichen sie bei der IRS ein und verfolgen den Antrag. Rückfragen der IRS klären wir mit Ihnen; das Schreiben der IRS stellen wir in Ihr Portal ein.",
        ],
        punkte: [
          `${TEIL.ihrTeil}: ${UNTERLAGEN.ihrTeil}`,
          `${TEIL.bedingung}: Die EIN vergibt die US-Steuerbehörde IRS.`,
        ],
      },
      verweis("steuernummer", "de", "welche-nummer"),
      { typ: "paket", id: "mandat", h2: "Die EIN in Ihrem Mandat", lead: P.karteLead, paket: "global_struktur" },
      {
        typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
        punkte: [
          "Die EIN ist eine Steuernummer. Eine Gewerbeerlaubnis oder die Registrierung für die Sales Tax ersetzt sie nicht.",
          GLOBAL_PFLICHTHINWEIS.de[1],
          "Wer Form SS-4 unterzeichnet, versichert der IRS die Richtigkeit der Angaben. Schreibweisen und Zahlen müssen zum Gründungsdokument passen.",
        ],
      },
    ],
    fragen: [
      { f: "Kann ich eine EIN ohne SSN beantragen?", a: `Ja. Ohne SSN oder ITIN beantragen Sie die EIN mit Form SS-4 per Fax oder per Post. ${TELEFON_GRENZE} Nur der Online-Antrag verlangt eine SSN oder ITIN.` },
      { f: "Wie lange dauert es, eine EIN zu bekommen?", a: `${gross(IRS.einDauer)}. ${satz("S15")}` },
      { f: "Kostet die EIN etwas?", a: "Die IRS erhebt für die EIN keine Gebühr. Kosten entstehen nur, wenn Sie einen Dienstleister mit dem Antrag beauftragen." },
      { f: "Brauche ich eine ITIN, um eine EIN zu beantragen?", a: "Nein. Hat die verantwortliche Person weder SSN noch ITIN, steht in Zeile 7d der Form SS-4 „foreign“ oder „N/A“." },
      { f: "Was mache ich, wenn das EIN-Schreiben verloren ist?", a: "Die IRS bestätigt die Nummer auf Anfrage erneut (Letter 147C). Viele Institute akzeptieren diese Bestätigung anstelle des ursprünglichen Schreibens (CP 575)." },
    ],
    paket: "global_struktur",
    weiter: ["/business/ein-itin", "/business/wissen/itin-beantragen", "/business/wissen/llc-gruenden", "/business/wissen/us-steuernummer", "/business/wissen/llc-name-pruefen"],
    quellen: [Q.ss4, Q.ein, Q.smllc, Q.f8822b],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 3 · ITIN BEANTRAGEN — Form W-7, der steuerliche Grund, der Reisepass
  {
    pfad: "/business/wissen/itin-beantragen",
    art: "wissen",
    seo: {
      titel: "ITIN beantragen aus Deutschland: Form W-7 — FIAON Global",
      beschreibung: "ITIN aus Deutschland beantragen: Form W-7 Zeile für Zeile, die fünf Ausnahmen, Reisepass, Anschrift der IRS, Dauer und Verfall — mit Quellen und Stand.",
    },
    stand: "2027-01-01", // E-700: Einleitung beantwortet „ITIN beantragen“; vorher 2026-12-23
    erschienen: ERSCHIENEN,
    kennung: "FG · 32",
    auge: "Wissen · ITIN",
    h1: "Die ITIN beantragen.",
    h1b: "Nur mit steuerlichem Grund.",
    // E-700 (01.01.2027): Suchwort „itin beantragen“ — der erste Satz sagt, wie es geht (Formular, Behörde, Reisepass, Grund).
    lead: "Die ITIN beantragen Sie mit Form W-7 bei der US-Steuerbehörde IRS, mit Ihrem Reisepass und einem steuerlichen Grund. Die ITIN ist Ihre persönliche Steuernummer in den USA; die IRS vergibt sie nur für steuerliche Zwecke, die Kreditwürdigkeit allein ist kein Grund. Ein Antrag mit tragfähigem Grund und vollständigen Nachweisen vermeidet Rückfragen.",
    ziffern: [
      { wert: "Form W-7", label: "mit Reisepass und steuerlichem Grund" },
      { wert: "5 Ausnahmen", label: "erlauben den Antrag ohne US-Steuererklärung" },
      { wert: "9 Ziffern", label: "beginnt mit einer 9 und dient allein steuerlichen Zwecken" },
    ],
    blick: [
      ["Was", "Individual Taxpayer Identification Number, für Personen ohne US-Sozialversicherungsnummer (SSN)"],
      ["Wer", "Wer in den USA eine Steuererklärung abgeben muss oder eine Ausnahme nutzt"],
      ["Formular", "Form W-7, im Regelfall mit Steuererklärung"],
      ["Reisepass", "Original, Kopie der ausstellenden Behörde oder Bestätigung durch einen Certifying Acceptance Agent (CAA)"],
      ["Bearbeitungszeit der IRS", gross(IRS.itinDauer)],
      ["Verfall", "Nach drei Steuerjahren ohne Erklärung"],
      ["Mit FIAON Global", "ITIN-Check vorab, Antrag nur mit tragfähigem Grund"],
    ],
    kurz: "Die ITIN beantragen Sie mit Form W-7 bei der US-Steuerbehörde IRS, im Regelfall zusammen mit einer US-Steuererklärung. Ohne Steuererklärung braucht der Antrag eine der fünf Ausnahmen der IRS. Für die Steuernummer Ihrer Gesellschaft (EIN) ist die ITIN nicht nötig. Den Reisepass senden Sie im Original oder als behördlich beglaubigte Kopie; alternativ bestätigt ihn ein Certifying Acceptance Agent (CAA).",
    bloecke: [
      {
        typ: "text", id: "was", h2: "ITIN: Zweck und Grenzen",
        absaetze: [
          "Die IRS vergibt die Individual Taxpayer Identification Number (ITIN) an Personen, die in den USA steuerlich erfasst werden müssen. Voraussetzung ist, dass sie keine US-Sozialversicherungsnummer (SSN) erhalten können. Die ITIN hat neun Ziffern, beginnt mit einer 9 und dient allein steuerlichen Zwecken.",
          "Eine ITIN begründet keine Arbeitserlaubnis, keinen Aufenthaltstitel und keinen Anspruch auf Leistungen der US-Sozialversicherung. Außerhalb des Steuerrechts gilt sie nicht als Ausweis.",
        ],
      },
      {
        typ: "text", id: "grund", h2: "Der steuerliche Grund entscheidet",
        absaetze: [
          "Die IRS verlangt mit jedem Antrag einen Grund. Im Regelfall reichen Sie Form W-7 zusammen mit einer US-Steuererklärung ein. Ein Beispiel: Als Gesellschafter einer LLC erklären Sie Einkünfte aus Geschäft in den USA. Ohne Steuererklärung ist der Antrag nur zulässig, wenn eine der fünf Ausnahmen der IRS greift.",
          "Eine Ausnahme betrifft Gesellschafter einer Personengesellschaft mit Vermögen in den USA. Voraussetzung ist, dass die Erträge daraus meldepflichtig sind und dem Steuerabzug unterliegen. Steuerlich zählt dazu auch die LLC mit mehreren Gesellschaftern. Seit dem 1. Juni 2026 legt ein Acceptance Agent solchen Anträgen einen Teil des Gesellschaftsvertrags bei. Dieser Teil zeigt Name und EIN der Gesellschaft sowie Name und Unterschrift des Antragstellers.",
          "Für die Kreditwürdigkeit allein vergibt die IRS keine ITIN. Einen Antrag, der sich darauf stützt, weist sie zurück.",
        ],
      },
      {
        typ: "etappen", id: "ablauf", h2: "Ablauf des Antrags",
        lead: DAUERN,
        etappen: [
          { titel: "Grund klären", text: "Ein US-Steuerberater (CPA) prüft, welche Steuererklärung oder welche Ausnahme den Antrag trägt. Fehlt ein tragfähiger Grund, unterbleibt der Antrag." },
          { titel: "Form W-7 ausfüllen", text: "Sie kreuzen den Grund an; für Ausländer mit US-Steuererklärung ist das meist „b“. Es folgen Name wie im Reisepass, Anschrift im Ausland, Geburtsdaten und Passdaten. Bei einer Ausnahme legen Sie deren Nachweise bei." },
          { titel: "Reisepass bestätigen lassen", text: "Der Reisepass allein genügt als Nachweis für Identität und Staatsangehörigkeit. Er geht im Original an die IRS oder als Kopie, die die ausstellende Behörde beglaubigt hat. Alternativ prüft ihn ein Certifying Acceptance Agent (CAA) persönlich und gibt ihn im Termin zurück." },
          { titel: "Einreichen", text: "Der Antrag geht mit Steuererklärung oder Nachweis der Ausnahme an die ITIN-Stelle der IRS in Austin, Texas. Alternativ reicht ihn der Acceptance Agent ein." },
          { titel: "Bescheid", dauer: "etwa sieben Wochen", text: "Die IRS teilt die Nummer schriftlich mit (CP 565). Zwischen Mitte Januar und Ende April und bei Anträgen aus dem Ausland dauert es neun bis elf Wochen." },
        ],
      },
      {
        typ: "tabelle", id: "pass", h2: "Der Reisepass: drei Wege",
        kopf: ["Weg", "Was Sie tun", "Ihr Reisepass"],
        zeilen: [
          ["Original per Post", "Reisepass mit dem Antrag an die IRS senden", "ist für die Dauer der Bearbeitung unterwegs"],
          ["Beglaubigte Kopie", "Kopie, beglaubigt von der Behörde, die den Reisepass ausgestellt hat", "bleibt bei Ihnen"],
          ["Certifying Acceptance Agent", "Termin beim CAA, der den Reisepass bestätigt und den Antrag einreicht", "geht im Termin zurück"],
        ],
        fuss: [
          "Eine notariell beglaubigte Kopie genügt der IRS nicht. Beglaubigen muss die ausstellende Behörde.",
          `Acceptance Agents berechnen für Bestätigung und Einreichung ${MARKT.acceptanceAgent} (marktüblich, Stand September 2026).`,
        ],
      },
      ITIN_BLOECKE[0],
      ITIN_BLOECKE[1],
      ITIN_BLOECKE[2],
      {
        typ: "text", id: "verfall", h2: "Verfall der ITIN",
        absaetze: [
          "Eine ITIN, die drei Steuerjahre in Folge auf keiner US-Steuererklärung steht, verfällt am 31. Dezember nach dem dritten dieser Steuerjahre. Am 31. Dezember 2026 verfallen so alle ITINs, die für die Steuerjahre 2023, 2024 und 2025 auf keiner Erklärung standen.",
          "Eine verfallene ITIN erneuern Sie mit Form W-7. Der Aufwand entspricht dem ersten Antrag. Wer die Nummer behalten will, braucht deshalb einen laufenden steuerlichen Grund.",
        ],
      },
      {
        typ: "karten", id: "karten", h2: "ITIN, Konto und Karten", spalten: 2,
        karten: [
          { tag: "Zutreffend", titel: "Manche Herausgeber fragen nach der ITIN", text: "Die US-Auskunfteien führen eine persönliche Kredithistorie in der Praxis über SSN oder ITIN. Manche Kartenherausgeber prüfen Anträge mit ITIN, andere verlangen eine SSN. Das legt jeder Herausgeber selbst fest." },
          { tag: "Nicht zutreffend", titel: "„Mit ITIN gibt es Karten“", text: "Eine ITIN öffnet bei manchen Herausgebern den Antrag, mehr nicht. Geprüft wird jeder Antrag nach Historie, Einkommen und Geschäft." },
        ],
      },
      {
        typ: "text", id: "fiaon", h2: FIAON_H2,
        absaetze: [
          `${weitererSatz("UEBERGANG-ITIN")} Ohne tragfähigen Grund stellen wir keinen Antrag. Liegt er vor, bereiten wir Form W-7 mit allen Anlagen vor, reichen den Antrag ein und verfolgen ihn bis zum Bescheid.`,
          "Welchen der drei Wege Ihr Reisepass nimmt, stimmen wir vor dem Antrag mit Ihnen ab.",
        ],
        punkte: [
          `${TEIL.ihrTeil}: ${UNTERLAGEN.ihrTeil}`,
          `Aus Ihrem Vertrag: ${UNTERLAGEN.werMachtWas.wennEsAusbleibt}`,
          `${TEIL.bedingung}: ${UNTERLAGEN.bedingung}`,
        ],
      },
      verweis("steuernummer", "de", "welche-nummer"),
      { typ: "paket", id: "mandat", h2: "Die ITIN in Ihrem Mandat", lead: P.karteLead, paket: "global_struktur" },
      {
        typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
        punkte: [
          "Die ITIN dient nur steuerlichen Zwecken. Wer sie beantragt, übernimmt die Pflichten, auf die sich der Antrag stützt, etwa eine jährliche US-Steuererklärung.",
          KARTEN_HAFTUNG,
          "Eine ITIN ersetzt keine SSN. Für Arbeit und Sozialleistungen in den USA gelten eigene Regeln.",
        ],
      },
    ],
    fragen: [
      { f: "Brauche ich eine ITIN für meine LLC?", a: "Für die EIN der Gesellschaft nicht. Eine ITIN brauchen Sie persönlich, wenn Sie in den USA eine Steuererklärung abgeben müssen oder eine der Ausnahmen der IRS greift." },
      { f: "Wie lange dauert es, eine ITIN zu bekommen?", a: `${gross(IRS.itinDauer)}. ${satz("S15")}` },
      { f: "Muss ich für die ITIN meinen Reisepass aus der Hand geben?", a: "Nein, Sie müssen ihn nicht in die USA senden. Statt des Originals genügt eine Kopie, die die ausstellende Behörde beglaubigt hat. Alternativ bestätigt ein von der IRS zugelassener Certifying Acceptance Agent Ihren Reisepass." },
      { f: "Kann ich eine ITIN nur für eine Kreditkarte beantragen?", a: "Nein. Die IRS vergibt ITINs nur für steuerliche Zwecke; der Antrag braucht eine Steuererklärung oder eine Ausnahme. Manche Kartenherausgeber fragen nach der ITIN." },
      { f: "Verfällt eine ITIN?", a: "Ja, wenn sie drei Steuerjahre in Folge auf keiner US-Steuererklärung steht. Sie verfällt dann am 31. Dezember nach dem dritten dieser Steuerjahre. Sie erneuern sie mit Form W-7." },
      ...ITIN_FRAGEN,
    ],
    paket: "global_struktur",
    weiter: ["/business/ein-itin", "/business/wissen/ein-beantragen", "/business/wissen/us-bonitaet-aufbauen", "/business/wissen/llc-steuererklaerung", "/business/privatpersonen"],
    quellen: [Q.itin, Q.w7, Q.caa, Q.itinAusland, Q.itinUebersicht],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 4 · REGISTERED AGENT UND ADRESSE — die US-Präsenz
  {
    pfad: "/business/wissen/registered-agent-adresse",
    art: "wissen",
    seo: {
      titel: "Registered Agent der LLC: Pflicht und Adresse — FIAON Global",
      beschreibung: "Registered Agent, Adresse, Telefon: was die LLC bei der Registrierung im Bundesstaat braucht, was Institute verlangen und warum ein Postfach nicht reicht.",
    },
    stand: STAND_A2,
    erschienen: ERSCHIENEN,
    kennung: "FG · 33",
    auge: "Wissen · US-Präsenz",
    h1: "Registered Agent und Adresse.",
    h1b: "Die US-Präsenz Ihrer Gesellschaft.",
    lead: "Eine LLC aus Delaware, Florida oder Wyoming braucht vom ersten Tag an einen Registered Agent im Gründungsstaat. Fast jeder Bundesstaat schreibt ihn vor; in New York ist er freiwillig. Für Kontoantrag und Verträge braucht sie außerdem eine Geschäftsadresse, die das jeweilige Institut akzeptiert. Hinzu kommt eine Telefonnummer, unter der jemand erreichbar ist.",
    ziffern: [
      { wert: "Pflicht", label: "in Delaware, Florida und Wyoming, ohne Unterbrechung" },
      { wert: "3 Anschriften", label: "Agent, Geschäftsadresse, Postanschrift" },
      { wert: "4. Freitag im September", label: "Auflösung in Florida bei fehlender Jahresmeldung" },
    ],
    blick: [
      ["Registered Agent", "Nimmt Klagen und amtliche Post entgegen; gesetzliche Pflicht"],
      ["Anschrift des Agent", "Physisch im Gründungsstaat, kein Postfach"],
      ["Geschäftsadresse", "Wo die Gesellschaft erreichbar ist; Institute prüfen sie"],
      ["Postanschrift", "Wohin die US-Steuerbehörde IRS schreibt"],
      ["Telefonnummer", "Eine US-Nummer, unter der jemand erreichbar ist"],
      ["Fehlender Agent", "Verzug beim Staat; möglich ist die Auflösung von Amts wegen"],
      ["Mit FIAON Global", "Agent, Adresse und Nummer im ersten Jahr enthalten"],
    ],
    kurz: "Der Registered Agent ist die Stelle, an die Gerichte und Behörden im Gründungsstaat Klagen und amtliche Schreiben zustellen. Er braucht eine physische Anschrift in diesem Staat und muss zu Geschäftszeiten erreichbar sein. Fast jeder Bundesstaat schreibt ihn vor. Seine Anschrift ist keine Geschäftsadresse. Für ein Konto verlangen Institute eine Adresse, an der die Gesellschaft erreichbar ist; ein Postfach reicht meist nicht.",
    bloecke: [
      {
        typ: "text", id: "agent", h2: "Aufgabe des Registered Agent",
        absaetze: [
          "In den USA wird eine Klage persönlich übergeben („service of process“), nicht per Post zugestellt. Fast jeder Bundesstaat verlangt deshalb einen Registered Agent, auch für Gesellschaften ohne Büro im Staat. Der Agent ist eine Person oder ein Unternehmen mit Anschrift im Staat. Er nimmt Klagen und Schreiben der Behörden entgegen und gibt sie unverzüglich weiter.",
          "Florida verlangt ihn in § 605.0113 der Florida Statutes, Delaware im Limited Liability Company Act, Wyoming mit physischer Anschrift im Staat. Der Agent steht mit Name und Anschrift im öffentlichen Register.",
          "Selbst Agent sein kann nur, wer im Staat wohnt oder dort ein Büro hat, das zu Geschäftszeiten besetzt ist. Für Gründer aus Europa ist ein gewerblicher Agent der Regelfall.",
          "Schon bei der Registrierung der LLC im Bundesstaat steht der Registered Agent mit Name und Anschrift in der Gründungsurkunde, in Delaware im Certificate of Formation (§ 18-201 Delaware Code). Der Agent steht also fest, bevor die Urkunde eingereicht wird.",
        ],
      },
      {
        typ: "tabelle", id: "drei", h2: "Drei Anschriften, drei Aufgaben",
        kopf: ["", "Registered Agent", "Geschäftsadresse", "Postanschrift"],
        zeilen: [
          ["Zweck", "Klagen und amtliche Post", "Sitz der Gesellschaft für Institute und Kunden", "Briefe der IRS und der Staaten"],
          ["Pflicht", "ja, im Gründungsstaat", "für Kontoantrag und Verträge in der Praxis ja", "ja, in Form SS-4"],
          ["Wo", "im Gründungsstaat, physisch", "wo die Gesellschaft tätig ist", "wo die Post Sie verlässlich erreicht"],
          ["Öffentlich", "ja, im Register", "meist ja", "nein"],
          ["Typischer Fehler", "Agent gekündigt, Staat nicht informiert", "Agent-Anschrift oder Postfach als Sitz", "Briefe der IRS erreichen niemanden"],
        ],
      },
      {
        typ: "text", id: "institute", h2: "Physische Adresse: Anforderung der Institute",
        absaetze: [
          "US-Institute müssen die Identität jedes Kunden feststellen. Für Gesellschaften gehört dazu eine Anschrift: der Hauptsitz, ein örtliches Büro oder ein anderer physischer Ort der Geschäftstätigkeit (31 CFR 1020.220). Eine Adresse, unter der Hunderte Gesellschaften gemeldet sind, erfüllt diesen Zweck nicht.",
          "Viele Institute lehnen deshalb Kontoanträge ab, wenn die Geschäftsadresse die Anschrift eines Registered Agent, ein Postfach oder ein reiner Briefkasten ist. Andere akzeptieren eine Geschäftsadresse im Ausland, wenn sie zum Geschäft passt. Welche Adresse genügt, legt jedes Institut selbst fest.",
        ],
      },
      {
        typ: "text", id: "telefon", h2: "Die Telefonnummer",
        absaetze: [
          "Kartenherausgeber und Institute rufen an: zur Bestätigung eines Antrags, bei Rückfragen und bei ungewöhnlichen Zahlungen. Ist die US-Nummer nicht erreichbar oder meldet sich nur eine Bandansage, bleibt die Rückfrage offen. Die Nummer sollte deshalb zur Gesellschaft gehören, erreichbar sein und in allen Unterlagen gleich lauten.",
        ],
      },
      {
        typ: "karten", id: "folgen", h2: "Folgen eines fehlenden Agent", spalten: 3,
        karten: [
          { tag: "Folge", titel: "Keine Zustellung", text: "Findet das Gericht keinen Agent, sehen viele Staaten die Zustellung über den Secretary of State vor. Wer davon nichts erfährt, versäumt Fristen. Die Folge kann ein Urteil in Abwesenheit sein." },
          { tag: "Folge", titel: "Verlust des ordnungsgemäßen Status", text: "Ohne Agent verliert die Gesellschaft beim Staat den Status „in good standing“. Institute und Vertragspartner prüfen diesen Status." },
          { tag: "Folge", titel: "Auflösung von Amts wegen", text: "In Florida kann der Staat eine LLC ohne Registered Agent auflösen (§ 605.0714). Dasselbe gilt, wenn die Jahresmeldung fehlt: Die Auflösung folgt dann am vierten Freitag im September." },
        ],
      },
      {
        typ: "text", id: "wechsel", h2: "Wechsel des Agent",
        absaetze: [
          "Ein Wechsel ist jederzeit möglich. Der neue Agent erklärt sich bereit, und die Gesellschaft meldet den Wechsel beim Staat. Dafür gibt es meist ein eigenes Formular und eine Gebühr. Kündigen Sie den bisherigen Agent erst, wenn der neue im Register steht. Jede Lücke dazwischen unterbricht die Zustellung.",
          "Ändern sich Name oder Anschrift des Agent, muss auch das im Register stehen. In Florida ist die Änderung binnen dreißig Tagen zu melden. Andernfalls kann der Staat die Gesellschaft von Amts wegen auflösen (§ 605.0714).",
        ],
      },
      {
        typ: "text", id: "fiaon", h2: FIAON_H2,
        absaetze: [
          `Registered Agent, US-Geschäftsadresse und US-Telefonnummer sind im ersten Jahr Ihres Mandats enthalten. Zustellungen und Behördenpost stellen wir digital in Ihr Portal ein; die Fristen stehen im Pflichtenkalender Ihrer Gesellschaft. ${weitererSatz("UEBERGANG-ASSISTENZ")}`,
          LAUFEND,
        ],
        punkte: [
          `${TEIL.ihrTeil}: ${UNTERLAGEN.ihrTeil}`,
          `${TEIL.bedingung}: Ihre US-Geschäftsadresse ist im ersten Jahr enthalten.`,
        ],
      },
      { typ: "paket", id: "mandat", h2: "Die US-Präsenz in Ihrem Mandat", lead: P.karteLead, paket: "global_struktur" },
      {
        typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
        punkte: [
          "Eine US-Adresse verlegt die Geschäftsleitung nicht. Steuerlich zählt, wo die Gesellschaft tatsächlich geführt wird.",
          GLOBAL_PFLICHTHINWEIS.de[0],
          "Wird die Gesellschaft in einem weiteren Staat tätig, braucht sie dort in der Regel einen eigenen Registered Agent.",
        ],
      },
    ],
    fragen: [
      { f: "Was ist ein Registered Agent?", a: "Der Registered Agent ist die gesetzlich vorgeschriebene Empfangsstelle einer US-Gesellschaft im Gründungsstaat. Er nimmt Klagen und amtliche Schreiben entgegen und gibt sie weiter. Fast jeder Bundesstaat verlangt ihn." },
      { f: "Kann ich mein eigener Registered Agent sein?", a: "Nur, wenn Sie im Gründungsstaat wohnen oder dort ein Büro haben, das zu Geschäftszeiten besetzt ist. Für Gründer aus Europa ist ein gewerblicher Agent der Regelfall." },
      { f: "Kann ich die Adresse des Registered Agent als Geschäftsadresse nutzen?", a: "Rechtlich ist sie die Anschrift des Agent, nicht Ihr Geschäftssitz. Viele Institute lehnen Kontoanträge mit dieser Adresse als Geschäftsadresse ab. Planen Sie deshalb eine eigene Geschäftsadresse ein." },
      { f: "Was kostet ein Registered Agent?", a: `Gewerbliche Agents berechnen ${MARKT.agent}. Die Angabe ist marktüblich, kein amtlicher Wert (Stand ${FAKTEN_STAND}).` },
      { f: "Was passiert, wenn meine LLC keinen Registered Agent hat?", a: "Sie verliert ihren ordnungsgemäßen Status beim Staat. Bleibt der Mangel bestehen, kann der Staat sie auflösen. Klagen erreichen Sie dann möglicherweise nicht rechtzeitig." },
    ],
    paket: "global_struktur",
    weiter: ["/business/us-firmengruendung", "/business/wissen/llc-gruenden", "/business/wissen/us-bankkonto-unterlagen", "/business/florida", "/business/wissen/bestehende-llc-pruefen", "/business/wissen/us-adresse-und-telefon"],
    quellen: [QUELLEN_STAATEN.florida[3], Q.floridaAufloesung, Q.delawareAgent, QUELLEN_STAATEN.wyoming[1], Q.cip, quelleA2("delawareLlcGesetz", "de")],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 9 · DIE US-STEUERERKLÄRUNG DER LLC — welche Formulare, welche Fristen
  {
    pfad: "/business/wissen/llc-steuererklaerung",
    art: "wissen",
    seo: {
      titel: "US-Steuererklärung der LLC: die Fristen — FIAON Global",
      beschreibung: "Pro-forma-1120, 1040-NR, 1065, 1120-F, FBAR: welche US-Erklärungen Ihre LLC je nach Struktur abgibt — mit Fristen, Quellen und Stand.",
    },
    stand: S,
    erschienen: ERSCHIENEN,
    kennung: "FG · 38",
    auge: "Wissen · Steuererklärung",
    h1: "Die US-Steuererklärung der LLC.",
    h1b: "Formulare und Fristen nach Struktur.",
    lead: "Eine LLC gibt in den USA in der Regel eine Steuererklärung ab, auch wenn sie dort keine Steuer zahlt. Welche Formulare anfallen, hängt von Eigentümer, steuerlicher Einordnung und Geschäft in den USA ab. Diese Übersicht ordnet Formulare und Fristen nach Struktur.",
    ziffern: [
      { wert: "15. April", label: "Frist für Form 5472 mit Form 1120" },
      { wert: IRS.koerperschaftsteuer, label: "Bundessteuer auf Gewinne einer Corporation" },
      { wert: "10.000 $", label: "Auslandskonten in Summe; darüber ist der FBAR abzugeben" },
    ],
    blick: [
      ["Einzel-LLC ohne US-Geschäft", "Form 5472 mit Pro-forma-Form 1120"],
      ["Einzel-LLC mit US-Geschäft", "Zusätzlich Form 1040-NR (Person) oder 1120-F (GmbH)"],
      ["Mehrere Gesellschafter", "Form 1065, Steuerabzug für ausländische Gesellschafter"],
      ["Corporation", `Form 1120, ${IRS.koerperschaftsteuer} Bundessteuer`],
      ["Konten außerhalb der USA", `FBAR bei mehr als ${SCHWELLEN.fbar} in Summe`],
      ["Wohnsitzland", "Steuererklärung und Meldung nach § 138 AO, unabhängig von den USA"],
      ["Mit FIAON Global", `Im ersten Jahr enthalten: ${US_MELDUNG}`],
    ],
    kurz: `Eine LLC mit einem ausländischen Gesellschafter reicht jedes Jahr Form 5472 mit Pro-forma-Form 1120 ein (${IRS.frist5472}). Mit Einkünften aus Geschäft in den USA kommt Form 1040-NR (Person) oder Form 1120-F (GmbH) hinzu. Eine LLC mit mehreren Gesellschaftern gibt Form 1065 ab, eine Corporation Form 1120. Bei Auslandskonten über ${SCHWELLEN.fbar} kommt die FBAR-Meldung hinzu.`,
    bloecke: [
      {
        typ: "tabelle", id: "uebersicht", h2: "Übersicht: Erklärungen und Fristen",
        kopf: ["Struktur", "Erklärung", "Frist bei Kalenderjahr"],
        zeilen: [
          ["LLC mit einem ausländischen Gesellschafter, ohne Geschäft in den USA", "Form 5472 mit Pro-forma-Form 1120", IRS.frist5472],
          ["Dieselbe LLC mit Einkünften aus US-Geschäft, Gesellschafter ist eine Person", "zusätzlich Form 1040-NR des Gesellschafters", FRISTEN.f1040nr],
          ["Dieselbe LLC, Gesellschafterin ist eine GmbH", "zusätzlich Form 1120-F der GmbH", FRISTEN.f1120f],
          ["LLC mit mehreren Gesellschaftern", "Form 1065 mit Anteilsmitteilungen; Steuerabzug auf Anteile ausländischer Gesellschafter (Form 8804, 8805)", FRISTEN.f1065],
          ["Corporation, auch LLC mit Wahl nach Form 8832", `Form 1120, Bundessteuer ${IRS.koerperschaftsteuer}; dazu Form 5472 bei einem ausländischen Anteilseigner ab 25 %`, "15. April, mit Form 7004 verlängerbar bis 15. Oktober"],
          [`Jede US-Gesellschaft mit Auslandskonten über ${SCHWELLEN.fbar}`, "FBAR (FinCEN Form 114); Empfänger ist die US-Behörde FinCEN, nicht die IRS", FRISTEN.fbar],
        ],
        fuss: ["Vereinfachte Übersicht nach den Anleitungen der US-Steuerbehörde IRS und der Behörde FinCEN. Die Staaten verlangen je nach Tätigkeit eigene Erklärungen."],
      },
      {
        typ: "text", id: "geschaeft", h2: "Maßgeblich: Geschäft in den USA",
        absaetze: [
          "Die USA besteuern bei Ausländern vor allem Einkünfte, die mit einem Geschäft in den USA tatsächlich verbunden sind („effectively connected income“). Ob ein solches Geschäft vorliegt, entscheiden die Tatsachen. Dazu zählen Personal, Büro oder Lager vor Ort, Vertreter mit Abschlussvollmacht und eine laufende Tätigkeit in den USA. Wer die Arbeit für US-Kunden vollständig in Europa erbringt, erzielt in der Regel keine solchen Einkünfte. Wer in den USA ein Lager betreibt oder Mitarbeiter beschäftigt, erzielt sie meist.",
          "Das Doppelbesteuerungsabkommen zwischen Deutschland und den USA enthält eine zweite Voraussetzung. Die USA dürfen Unternehmensgewinne nur besteuern, soweit sie einer Betriebsstätte in den USA zuzurechnen sind (Art. 5 und 7). Ob das Abkommen im Einzelfall greift und welche Angaben die IRS dazu verlangt, klärt ein US-Steuerberater (CPA).",
        ],
      },
      {
        typ: "text", id: "einzel", h2: "Einzel-LLC ohne Geschäft in den USA",
        absaetze: [
          "Dieser Fall ist bei Gründern aus Deutschland, Österreich und der Schweiz häufig. Die LLC gehört einer Person und gilt steuerlich nicht als eigenes Steuersubjekt. Einkünfte aus Geschäft in den USA hat sie nicht. Sie zahlt dann in den USA meist keine Bundessteuer auf den Gewinn. Eine Erklärung gibt sie trotzdem ab: jedes Jahr Form 5472 mit einer Pro-forma-Form 1120, per Fax oder Post, nicht elektronisch.",
          `Meldepflichtig ist schon die Einlage bei der Gründung, dazu jede Entnahme und jedes Darlehen zwischen Ihnen und der Gesellschaft. Die Strafe für eine fehlende Meldung beträgt ${IRS.strafe5472}. Die Gesellschaft meldet unter ihrer EIN; für einen Gesellschafter ohne US-Steuernummer lässt die IRS eine Referenznummer zu.`,
        ],
      },
      {
        typ: "text", id: "mehrere", h2: "Mehrere Gesellschafter: die LLC als Personengesellschaft",
        absaetze: [
          `Hat die LLC zwei oder mehr Gesellschafter, gilt sie steuerlich als Personengesellschaft. Sie gibt Form 1065 ab und teilt jedem Gesellschafter seinen Anteil mit. Auf Gewinn, der mit Geschäft in den USA verbunden ist und auf ausländische Gesellschafter entfällt, behält sie Steuer ein und führt sie ab. Der Satz beträgt ${SCHWELLEN.abzug1446} (Form 8804, 8805, 8813). Das gilt auch, wenn sie nichts ausschüttet.`,
          "Die Gesellschafter geben dann selbst eine US-Erklärung ab und rechnen die einbehaltene Steuer an. Dafür brauchen sie eine ITIN. Den Antrag (Form W-7) stellen sie in der Regel zusammen mit dieser Erklärung. Wann er früher möglich ist, erklärt der Beitrag zur ITIN.",
        ],
      },
      {
        typ: "text", id: "corporation", h2: "Die Corporation",
        absaetze: [
          `Eine Corporation ist ein eigenes Steuersubjekt. Dasselbe gilt für eine LLC, die mit Form 8832 die Behandlung als Corporation wählt. Sie versteuert ihren Gewinn mit ${IRS.koerperschaftsteuer} auf Bundesebene. Hinzu kommt die Steuer des Staats, in Florida etwa ${STAAT.florida.steuer}.`,
          "Schüttet sie an einen Anteilseigner in Deutschland aus, begrenzt das Abkommen die US-Quellensteuer (Art. 10). Der Satz beträgt 5 Prozent für Gesellschaften mit mindestens 10 Prozent der Stimmrechte, sonst 15 Prozent. Hält eine Gesellschaft seit zwölf Monaten mindestens 80 Prozent der Stimmrechte und erfüllt sie die weiteren Voraussetzungen des Abkommens, entfällt die Quellensteuer (Art. 10 Abs. 3, Art. 28). Ausländische Anteilseigner ab 25 Prozent meldet die Corporation mit Form 5472 als Anlage zu ihrer Erklärung.",
        ],
      },
      {
        typ: "text", id: "fbar", h2: "Konten in Europa: der FBAR",
        absaetze: [
          `Eine US-Gesellschaft ist nach US-Recht eine US-Person, auch wenn sie Ihnen gehört und steuerlich transparent ist. Hält sie Konten außerhalb der USA, etwa ein Euro-Konto bei einem europäischen Institut, kann eine Meldepflicht entstehen. Liegt der Stand dieser Konten zusammen irgendwann im Jahr über ${SCHWELLEN.fbar}, meldet sie die Konten jährlich an FinCEN (FBAR, FinCEN Form 114). Die Frist endet am ${FRISTEN.fbar}.`,
          "Das betrifft vor allem Gesellschaften, die Mittel aus den USA auf Konten in Europa übertragen. Die steuerliche Behandlung solcher Überweisungen und Investitionen klären Sie vor der ersten Überweisung. Dasselbe gilt für die Meldungen, die dadurch in den USA entstehen. Zuständig sind ein US-Steuerberater (CPA) und Ihr Steuerberater im Wohnsitzland.",
        ],
      },
      {
        typ: "text", id: "zuhause", h2: "Pflichten im Wohnsitzland",
        absaetze: [
          "Dieser Artikel behandelt die Pflichten in den USA. Unabhängig davon ist die Gesellschaft dort steuerpflichtig, wo sie geführt wird. In Deutschland ist sie dem Finanzamt nach § 138 AO zu melden; in Österreich und der Schweiz gelten eigene Regeln. Ihr Steuerberater klärt, welche Erklärungen im Wohnsitzland anfallen und wie eine in den USA gezahlte Steuer angerechnet wird. Die Erklärungen in beiden Ländern müssen zueinander passen.",
        ],
      },
      {
        typ: "text", id: "fiaon", h2: FIAON_H2,
        absaetze: [
          `Im ersten Jahr Ihres Mandats ist der Pflichtenkalender enthalten. Enthalten ist auch ${US_MELDUNG} (Form 5472 mit Form 1120).`,
          LAUFEND,
        ],
        punkte: [
          `${TEIL.ihrTeil}: Ihre Steuererklärung und die Meldung im Wohnsitzland liegen bei Ihnen und Ihrem Steuerberater.`,
          `${TEIL.bedingung}: Form 7004 verlängert die Abgabe, nicht die Zahlung. Eine geschuldete Steuer zahlt die Gesellschaft zum ursprünglichen Termin.`,
        ],
      },
      { typ: "paket", id: "mandat", h2: "Die erste US-Meldung in Ihrem Mandat", lead: P.karteLead, paket: "global_struktur" },
      {
        typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
        punkte: [
          GLOBAL_PFLICHTHINWEIS.de[0],
          GLOBAL_PFLICHTHINWEIS.de[1],
          "Ihren Einzelfall prüfen ein US-Steuerberater (CPA) und Ihr Steuerberater im Wohnsitzland.",
        ],
      },
    ],
    fragen: [
      { f: "Muss meine LLC in den USA eine Steuererklärung abgeben?", a: "In der Regel ja. Eine LLC mit einem ausländischen Gesellschafter reicht jedes Jahr Form 5472 mit einer Pro-forma-Form 1120 ein, auch ohne Umsatz. Mit Geschäft in den USA kommen weitere Erklärungen hinzu." },
      { f: "Zahlt meine LLC in den USA Steuern?", a: `Das hängt von der Struktur ab. Eine Einzel-LLC ohne Geschäft in den USA zahlt meist keine US-Bundessteuer auf den Gewinn. Mit Einkünften aus Geschäft in den USA wird der Gesellschafter dort steuerpflichtig, soweit das Abkommen es zulässt. Eine Corporation zahlt ${IRS.koerperschaftsteuer} Bundessteuer.` },
      { f: "Wann ist die US-Steuererklärung meiner LLC fällig?", a: `Die Frist für Form 5472 mit Pro-forma-1120 ist der ${IRS.frist5472}. Form 1065 bei mehreren Gesellschaftern ist am ${FRISTEN.f1065} fällig, Form 1040-NR ohne US-Löhne am 15. Juni.` },
      { f: "Muss meine LLC ihr Konto in Europa melden?", a: `Ja, wenn die Konten der Gesellschaft außerhalb der USA zusammen irgendwann im Jahr mehr als ${SCHWELLEN.fbar} erreichen. Die Gesellschaft meldet diese Konten dann mit dem FBAR an FinCEN, bis ${FRISTEN.fbar}.` },
      { f: "Brauche ich für die US-Steuererklärung eine ITIN?", a: "Wer als Person eine eigene US-Erklärung abgibt, etwa Form 1040-NR, braucht eine ITIN oder SSN. Für Form 5472 genügt die EIN der Gesellschaft; für den Gesellschafter lässt die IRS eine Referenznummer zu." },
    ],
    paket: "global_struktur",
    weiter: ["/business/us-pflichten", "/business/wissen/form-5472", "/business/wissen/us-llc-steuern", "/business/wissen/us-llc-fristen", "/business/wissen/bestehende-llc-pruefen", "/business/fuer-steuerberater", "/business/agenturen-software"],
    quellen: [Q.i5472, Q.i1120, Q.i1040nr, Q.i1065, Q.i1120f, Q.abzug1446, Q.fbar, Q.dba],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 10 · TOCHTER ODER ZWEIGNIEDERLASSUNG — mit der GmbH in die USA
  {
    pfad: "/business/wissen/tochter-oder-zweigniederlassung",
    art: "wissen",
    seo: {
      titel: "GmbH in den USA: Tochter oder Niederlassung — FIAON Global",
      beschreibung: "Mit der GmbH in die USA: Zweigniederlassung oder Tochter als LLC bzw. Corporation — Haftung, Steuern, Quellensteuer, Meldungen im Vergleich, mit Quellen.",
    },
    stand: STAND_A2,
    erschienen: ERSCHIENEN,
    kennung: "FG · 39",
    auge: "Wissen · Struktur",
    h1: "Tochter oder Zweigniederlassung.",
    h1b: "Mit der GmbH in die USA.",
    lead: "Ein bestehendes Unternehmen hat für die USA drei Wege: die Zweigniederlassung, eine LLC als Tochter oder eine Corporation als Tochter. Die Wahl bestimmt Haftung, Steuern in beiden Ländern und Meldungen.",
    ziffern: [
      { wert: "3 Wege", label: "Zweigniederlassung, LLC, Corporation" },
      { wert: "5 %", label: "Quellensteuer nach dem Abkommen ab 10 % der Stimmrechte" },
      { wert: IRS.koerperschaftsteuer, label: "Bundessteuer der US-Corporation" },
    ],
    blick: [
      ["Zweigniederlassung", "Die GmbH selbst in den USA; volle Haftung, Form 1120-F"],
      ["LLC als Tochter", "Haftung getrennt, steuerlich ohne Wahl transparent"],
      ["Corporation als Tochter", "Eigenes Steuersubjekt; Instituten und Investoren vertraut"],
      ["Abkommen", "Quellensteuer auf Dividenden 5 %, unter Bedingungen keine"],
      ["Meldungen", "Form 5472, § 138 AO, bei der Zweigniederlassung auch die BOI-Meldung"],
      ["Steuerliche Einordnung", "Vor der Gründung, in beiden Ländern"],
      ["Mit FIAON Global", "Gründung einer LLC in einem Mandat; die Strukturfrage klären Sie vorab"],
    ],
    kurz: `Eine GmbH kann in den USA als Zweigniederlassung tätig werden oder eine Tochter gründen. Die Zweigniederlassung ist rechtlich die GmbH selbst; die GmbH haftet voll. Eine LLC als Tochter trennt die Haftung, ist ohne Wahl nach Form 8832 aber steuerlich transparent. Eine Corporation als Tochter ist ein eigenes Steuersubjekt (${IRS.koerperschaftsteuer} Bundessteuer). Auf Dividenden begrenzt das Doppelbesteuerungsabkommen die Quellensteuer.`,
    bloecke: [
      {
        typ: "text", id: "us-gmbh", h2: "Eine GmbH in den USA: welche Formen es gibt",
        absaetze: [
          "Eine GmbH nach US-Recht gibt es nicht. Die übliche Form ist die LLC oder die Corporation. Die LLC kommt der GmbH am nächsten: Die Haftung ist auf die Gesellschaft beschränkt, ein Mindestkapital gibt es nicht. Ihre GmbH kann Gesellschafterin einer solchen US-Gesellschaft werden oder selbst als Zweigniederlassung in einem Bundesstaat tätig sein.",
        ],
      },
      {
        typ: "tabelle", id: "vergleich", h2: "Die drei Wege im Vergleich",
        kopf: ["", "Zweigniederlassung", "LLC als Tochter", "Corporation als Tochter"],
        zeilen: [
          ["Rechtlich", "die GmbH selbst, als ausländische Gesellschaft im Bundesstaat registriert", "eigene Gesellschaft", "eigene Gesellschaft"],
          ["Haftung", "die GmbH haftet voll", "auf die LLC beschränkt", "auf die Corporation beschränkt"],
          ["US-Steuer", "die GmbH mit Form 1120-F", "ohne Wahl: bei der GmbH (Form 1120-F); mit Wahl: wie eine Corporation", `eigene Erklärung, Form 1120, ${IRS.koerperschaftsteuer} Bund`],
          ["Gewinne an die GmbH", "Branch Profits Tax, durch das Abkommen begrenzt", "je nach Wahl wie Zweigniederlassung oder Corporation", "Quellensteuer auf Dividenden, durch das Abkommen begrenzt"],
          ["Meldung", "BOI-Meldung als ausländische Gesellschaft; Form 5472 als Anlage zur Form 1120-F bei Geschäften mit nahestehenden Personen", "Form 5472 mit Pro-forma-1120", "Form 5472 als Anlage zur Form 1120"],
          ["Bei US-Instituten", "Antrag als ausländische Gesellschaft", "Antrag als US-Gesellschaft", "Antrag als US-Gesellschaft; bei Darlehen oft die übliche Form"],
        ],
        fuss: [
          "Vereinfachte Übersicht. Die Einordnung in Deutschland folgt dem Typenvergleich und kann von der US-Einordnung abweichen.",
        ],
      },
      {
        typ: "text", id: "zweig", h2: "Zweigniederlassung: die GmbH haftet selbst",
        absaetze: [
          `Die GmbH registriert sich im Bundesstaat als ausländische Gesellschaft („foreign qualification“) und wird dort unter eigenem Namen tätig. Die Einrichtung erfordert wenig Aufwand. Verträge, Haftung und Rechtsstreit in den USA liegen dafür bei der GmbH selbst. Die GmbH gibt jedes Jahr Form 1120-F ab; die Frist ist der ${FRISTEN.f1120f}.`,
          "Auf Gewinne der Zweigniederlassung, die nicht in den USA bleiben, erheben die USA die Branch Profits Tax von 30 Prozent. Das Abkommen begrenzt sie auf 5 Prozent und schließt sie für bestimmte Gesellschaften aus (Art. 10 Abs. 9 und 10). Anders als eine US-Gesellschaft bleibt die GmbH zur BOI-Meldung bei der Behörde FinCEN verpflichtet. Grund ist ihre Registrierung als ausländische Gesellschaft in einem Bundesstaat.",
        ],
      },
      {
        typ: "text", id: "llc", h2: "LLC als Tochter: steuerlich transparent",
        absaetze: [
          `Gehört die LLC der GmbH, ist die Haftung getrennt. Gläubiger der LLC können nicht auf die GmbH durchgreifen, solange die Trennung tatsächlich eingehalten wird. Steuerlich ist die LLC in den USA ohne Wahl kein eigenes Steuersubjekt. Die USA rechnen ihre Gewinne aus US-Geschäft der GmbH zu. Die GmbH gibt dann Form 1120-F ab, als hätte sie eine Zweigniederlassung. Jedes Jahr kommt Form 5472 mit Pro-forma-1120 hinzu. ${STAAT.florida.llcSteuer}`,
          "Mit Form 8832 kann die LLC die Behandlung als Corporation wählen. In Deutschland entscheidet unabhängig davon der Typenvergleich. Weicht die Einordnung in beiden Ländern voneinander ab, gelten eigene Regeln. Diese Frage klären Sie vor der Gründung.",
        ],
      },
      {
        typ: "text", id: "corp", h2: "Corporation als Tochter: eigenes Steuersubjekt",
        absaetze: [
          `Die Corporation ist ein eigenes Steuersubjekt. Sie versteuert ihren Gewinn mit ${IRS.koerperschaftsteuer} Bundessteuer zuzüglich der Steuer des Staats. Sie gibt Form 1120 ab, mit Form 5472 für die GmbH als Anteilseignerin. US-Instituten und Investoren ist diese Form vertraut. Für Darlehen, Leasing und größere Rahmen ist sie oft die übliche Form.`,
          "Schüttet die Corporation an die GmbH aus, begrenzt das Abkommen die US-Quellensteuer auf 5 Prozent. Voraussetzung ist, dass die GmbH mindestens 10 Prozent der Stimmrechte hält. Die Quellensteuer entfällt, wenn die GmbH seit zwölf Monaten mindestens 80 Prozent der Stimmrechte hält. Zusätzlich muss sie die Voraussetzungen der Missbrauchsklausel erfüllen (Art. 10 Abs. 3, Art. 28). Die Behandlung der Dividende bei der GmbH in Deutschland regelt § 8b KStG. Die Einzelheiten klärt Ihr Steuerberater.",
        ],
      },
      {
        typ: "text", id: "betriebsstaette", h2: "Betriebsstätte: wann die GmbH selbst in den USA steuerpflichtig wird",
        absaetze: [
          "Auch ohne eigene Gesellschaft kann die GmbH in den USA steuerpflichtig werden, und zwar über eine Betriebsstätte. Das Abkommen versteht darunter eine feste Geschäftseinrichtung, durch die die GmbH ihre Tätigkeit ganz oder teilweise ausübt, etwa den Ort der Leitung, eine Zweigniederlassung, ein Büro oder eine Werkstätte (Art. 5 Abs. 1 und 2). Eine Bau- oder Montagestelle zählt erst, wenn sie länger als zwölf Monate besteht (Art. 5 Abs. 3). Ein Lager allein zur Lagerung, Ausstellung oder Auslieferung eigener Ware begründet für sich keine Betriebsstätte (Art. 5 Abs. 4).",
          "Auch ein Vertreter kann eine Betriebsstätte begründen: wer in den USA für die GmbH Verträge in ihrem Namen abschließen darf und das gewöhnlich tut (Art. 5 Abs. 5). Ein unabhängiger Makler oder ein anderer unabhängiger Vertreter, der im Rahmen seiner gewöhnlichen Tätigkeit handelt, begründet keine (Art. 5 Abs. 6). Eine Tochtergesellschaft ist für sich keine Betriebsstätte der GmbH (Art. 5 Abs. 7).",
          "Liegt eine Betriebsstätte vor, dürfen die USA die Gewinne besteuern, die ihr zuzurechnen sind (Art. 7 Abs. 1). Das deutsche Recht beschreibt den Begriff in § 12 AO. Ob in Ihrem Fall eine Betriebsstätte entsteht, hängt von den Umständen ab. Das klären Ihr Steuerberater und ein US-Steuerberater (CPA) vor dem Start.",
        ],
      },
      {
        typ: "text", id: "verrechnung", h2: "Verrechnungspreise zwischen GmbH und Tochter",
        absaetze: [
          "Liefert die GmbH Waren, Software oder Leistungen an die Tochter, müssen die Verrechnungspreise dem entsprechen, was fremde Dritte vereinbaren würden. Beide Länder prüfen das: die USA nach eigenen Regeln, Deutschland nach dem Fremdvergleichsgrundsatz (§ 1 AStG). Das Protokoll zum Abkommen verweist auf die Leitlinien der OECD. Jede dieser Zahlungen meldet die Tochter zudem auf Form 5472.",
          "In den USA erlaubt Section 482 des Internal Revenue Code der IRS, Einkünfte zwischen verbundenen Unternehmen zu berichtigen. Maßstab ist das Ergebnis, das unabhängige Steuerpflichtige im selben Geschäft unter denselben Umständen erzielt hätten. Das Abkommen erlaubt, Gewinne zu berichtigen, die wegen nicht fremdüblicher Bedingungen zwischen verbundenen Unternehmen nicht angefallen sind (Art. 9 Abs. 1).",
          "Eine Dokumentation von Anfang an beugt Auseinandersetzungen in beiden Ländern vor.",
        ],
      },
      {
        typ: "etappen", id: "entscheidung", h2: "Fünf Kriterien für die Entscheidung",
        etappen: [
          { titel: "Tätigkeit in den USA", text: "Beispiele sind Vertrieb aus Europa, eigene Mitarbeiter in den USA, Lager, Projekte und Investoren. Je mehr davon in den USA stattfindet, desto eher kommt eine eigene Tochter in Betracht." },
          { titel: "Risiko und Haftung", text: "Verträge und Haftung in den USA gehören in eine eigene Gesellschaft, wenn sie die GmbH gefährden könnten." },
          { titel: "Verwendung der Gewinne", text: "Bleiben die Gewinne in den USA, zählt die Steuer dort. Fließen sie an die GmbH zurück, zählen Quellensteuer und Abkommen." },
          { titel: "Investoren und Darlehen", text: "US-Investoren setzen meist eine Corporation voraus. Bei größeren Darlehen erwarten Institute sie oft ebenfalls." },
          { titel: "Steuerliche Einordnung in beiden Ländern", text: "Ihr Steuerberater und ein US-Steuerberater (CPA) prüfen die Struktur gemeinsam vor der Gründung." },
        ],
      },
      {
        typ: "text", id: "fiaon", h2: FIAON_H2,
        absaetze: [
          "Ihr Mandat sieht die Gründung einer LLC vor. Wer seine Prüfung über den Honorarrechner startet, wird persönlich Gesellschafter. Soll Ihre GmbH die Anteile halten, stimmen wir das im Gespräch mit Ihnen ab. Kommt für Ihr Vorhaben eine Corporation in Betracht, klären wir auch das vorab mit Ihnen.",
          `${weitererSatz("UEBERGANG-EINREICHUNG")} ${UNTERLAGEN.satz}`,
        ],
        punkte: [
          `${TEIL.ihrTeil}: Die Strukturentscheidung treffen Sie vor der Gründung, mit Ihrem Steuerberater und einem US-Steuerberater (CPA).`,
          `${TEIL.bedingung}: ${UNTERLAGEN.bedingung}`,
        ],
      },
      { typ: "paket", id: "mandat", h2: "Ein Mandat, auch für Unternehmen", lead: P.karteLead, paket: "global_kapital" },
      {
        typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
        punkte: [
          GLOBAL_PFLICHTHINWEIS.de[0],
          "Die Haftungstrennung einer Tochter setzt voraus, dass sie tatsächlich eingehalten wird: eigene Konten, eigene Verträge, eigene Buchführung.",
          KARTEN_HAFTUNG,
        ],
      },
    ],
    fragen: [
      { f: "Soll meine GmbH in den USA eine LLC oder eine Corporation gründen?", a: "Das hängt vom Vorhaben ab. Für Vertrieb und kleinere Vorhaben reicht oft die LLC: Sie trennt die Haftung, ist ohne Wahl aber steuerlich transparent. Investoren erwarten meist eine Corporation, Institute bei größeren Darlehen ebenfalls. Auch für Gewinne, die in den USA bleiben sollen, ist sie oft die passende Form. Die Entscheidung treffen Sie vor der Gründung, mit Ihrem Steuerberater und einem US-Steuerberater (CPA)." },
      { f: "Was ist der Unterschied zwischen Tochtergesellschaft und Zweigniederlassung in den USA?", a: "Die Zweigniederlassung ist die GmbH selbst, tätig in den USA; die GmbH haftet voll. Die Tochter ist eine eigene US-Gesellschaft mit eigener Haftung, eigener Steuer und eigenen Meldungen." },
      { f: "Wie hoch ist die US-Quellensteuer auf Dividenden an eine GmbH?", a: "Nach dem Abkommen beträgt sie 5 Prozent, wenn die GmbH mindestens 10 Prozent der Stimmrechte hält, sonst 15 Prozent. Hält die GmbH seit zwölf Monaten mindestens 80 Prozent und erfüllt sie die Bedingungen der Missbrauchsklausel, fällt keine Quellensteuer an." },
      { f: "Muss eine Zweigniederlassung in den USA eine BOI-Meldung abgeben?", a: "Ja. Befreit sind seit August 2026 nur Gesellschaften, die in den USA gegründet wurden. Eine GmbH, die sich in einem Bundesstaat registriert, bleibt als ausländische Gesellschaft meldepflichtig." },
      { f: "Muss ich die US-Tochter dem Finanzamt melden?", a: "Ja. In Deutschland ist die Gründung oder der Erwerb einer Beteiligung an einer ausländischen Gesellschaft nach § 138 AO anzuzeigen, zusammen mit der Steuererklärung." },
    ],
    paket: "global_kapital",
    weiter: ["/business/tochtergesellschaft-usa", "/business/wissen/llc-oder-corporation", "/business/wissen/boi-meldung", "/business/aus-deutschland", "/business/industrie"],
    quellen: [Q.dba, Q.i1120f, Q.i5472, Q.f8832, Q.boi, Q.ao138, Q.astg1, Q.kstg8b, quelleA2("abkommenIrs", "de"), quelleA2("ao12", "de"), quelleA2("verrechnungIrs", "de")],
  },
];
