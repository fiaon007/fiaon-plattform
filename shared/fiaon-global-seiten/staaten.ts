// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE BUNDESSTAATEN (19.09.2026, E-191)
// Florida, Delaware, Wyoming — die drei, nach denen am häufigsten gesucht wird
// („florida llc gründen", „delaware llc gründen", „wyoming llc gründen").
// Beträge und Fristen aus fakten.ts (amtlich, Stand September 2026).
// Welcher Staat passt, hängt vom Vorhaben ab — die Seiten sagen, wann welcher
// passt, und nennen die Kehrseite.
//
// E-510 (13.11.2026) — Wortlaut nach dem Sprachleitfaden:
//   · Kein Satz über ein eigenes Team vor Ort; die Partnergesellschaft wird hier nicht genannt. Der Baustein
//     „standorte“ der Florida-Seite (bis 12.11.: „Unser Team in Miami“ mit der Orte-Karte) ist deshalb entfallen —
//     die Karte der verbundenen Gesellschaft gehört nur auf die Partnerseite (Leitfaden 6.2).
//   · „Banken und Investoren ist Delaware vertraut.“ statt einer Rangfolge ohne Beleg.
//   · Jede Dauer ist ein Erfahrungswert mit Stand und mit dem, der entscheidet — nie in Titel,
//     Beschreibung, H1, Lead oder Kennziffer (Leitfaden 5.5 und 5.14).
//   · Kein Honorar-Betrag auf diesen Seiten: Das Honorar hat drei Zeilen und steht in der Karte „Ein Mandat“.
//   · Die Sätze je Staat (Eintragungszeit, Kehrseite) kommen aus STAAT_SEITENTEXT in bundesstaat-wahl.ts,
//     feste Sätze aus shared/fiaon-global-saetze.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { GLOBAL_AGENT, GLOBAL_PFLICHTHINWEIS } from "../fiaon-global";
import { FAKTEN_STAND, IRS, QUELLEN_STAATEN, STAAT } from "./fakten";
import { STAATEN_STAND_TEXT, STAATEN_ZUR_WAHL } from "../fiaon-global-bundesstaaten";
import { beleg, satz, sechsSchritte, vierSchritte } from "../fiaon-global-saetze";
import { STAAT_SEITENTEXT, staatEintragung } from "./bundesstaat-wahl";
import type { GlobalBlock, GlobalSeite } from "./typen";
import { FLORIDA_BLOECKE, FLORIDA_FRAGEN } from "./e629/ausbau";
import { staatAbwaegung } from "./us-staaten/abwaegung";
import { STAND_A2 } from "./e530-a2";

/** Tag der letzten inhaltlichen Änderung (E-510: Wortlaut nach dem Sprachleitfaden). */
const STAND_SEITE = "2026-12-23";
/** Überschrift des Bausteins „Ein Mandat“ (E-509: ein Produkt statt vier Pakete; Wortlaut nach Leitfaden 7.2). */
const KARTE_H2 = "Ein Mandat";
// E-465 (29.10.2026): Eintragungszeiten als Erfahrungswerte, Express und Delaware als Standard für neue Mandate —
// Kurz-Zeiten aus shared/fiaon-global-bundesstaaten.ts (Stand Oktober 2026).
const ZEIT = STAATEN_STAND_TEXT.de;

// Feste Wortlaute aus shared/fiaon-global-saetze.ts — hier nur zusammengesetzt, nie neu getippt.
/** Was wir bei der Gründung tun, und wer entscheidet (Kurzfassung, Platz 1). */
const GRUENDUNG = vierSchritte("de").schritte[0].text;
/** Was der Klient selbst tut (Schritt 2 — den Bundesstaat nennt schon der Satz davor). */
const IHR_TEIL = sechsSchritte("de").schritte[1].ihrTeil;
/** Der Satz zum Honorar ohne Betrag. */
const HONORAR_VORAB = beleg("honorarVorab", "de");
/** Was im ersten Jahr an Staatsgebühren enthalten ist (Vertrag, Ziffer 2). */
const STAAT_ENTHALTEN = "Im Mandat von FIAON Global sind die Gründungsgebühr des Staats und die erste Jahresmeldung beim Bundesstaat enthalten.";

/** Der Vergleich der drei Staaten — auf jeder Staatsseite derselbe (E-465: Reihenfolge Delaware, Florida, Wyoming; Eintragung und Express). */
function vergleich(hervor: 1 | 2 | 3): GlobalBlock {
  return {
    typ: "tabelle", id: "vergleich", h2: "Delaware, Florida und Wyoming im Vergleich",
    lead: `Die drei Staaten für eine LLC nebeneinander — Sie wählen. Eintragungszeiten Stand ${ZEIT}.`,
    kopf: ["", ...STAATEN_ZUR_WAHL.map((b) => b.name)],
    zeilen: [
      ["Eintragung", ...STAATEN_ZUR_WAHL.map((b) => b.eintragungKurz.de)],
      ["Express", ...STAATEN_ZUR_WAHL.map((b) => b.express.kurz.de)],
      ["Gründung", STAAT.delaware.gruendung, STAAT.florida.gruendung, STAAT.wyoming.gruendung],
      ["Jährlich an den Staat", STAAT.delaware.jahr, STAAT.florida.jahr, STAAT.wyoming.jahr],
      ["Frist", "1. Juni", "1. Januar bis 1. Mai", "erster Tag des Gründungsmonats"],
      ["Steuer des Staats", "je nach Tätigkeit", "5,5 % für Corporations", "keine Körperschaft- und Einkommensteuer"],
      ["Stärke", "Express; Banken und Investoren vertraut", "Geschäft und Termine in Florida", "niedrige laufende Kosten"],
    ],
    hervor,
    fuss: [`Zeiten Stand ${ZEIT}, Beträge Stand ${FAKTEN_STAND} für LLCs. Delaware: ${STAAT.delaware.jahrAlt}`, satz("S15", "de")],
  };
}

export const STAATEN: GlobalSeite[] = [
  // ─────────────────────────────────────────────────────────────────────────
  {
    pfad: "/business/florida",
    art: "staat",
    seo: {
      // E-700 (01.01.2027): Suchwörter „firma gründen in florida“, „florida llc gründen“, „firmengründung florida“ — Titel, Hauptzeile, erster Satz.
      titel: "Firma in Florida gründen: die Florida LLC — FIAON Global",
      beschreibung: `Firmengründung in Florida: LLC mit ${STAAT.florida.gruendung} Gründungsgebühr, ${STAAT.florida.jahr} Annual Report bis 1. Mai, Registered Agent in Florida. Mit Quellen und Stand.`,
    },
    stand: "2027-01-01", // E-700: Titel, Hauptzeile und Einleitung auf „Firma in Florida gründen“; vorher 2026-12-23
    kennung: "FG · 19",
    auge: "Wissen · Bundesstaat",
    h1: "Florida LLC gründen.",
    h1b: "Firmengründung in Florida, in sechs Schritten.",
    lead: "Eine Firma in Florida gründen Sie als LLC, ohne Wohnsitz in den USA: Sie reichen die Articles of Organization beim Bundesstaat ein und benennen einen Registered Agent mit Anschrift in Florida. Florida passt für Unternehmen, die dort tätig sind: mit Kunden, Projekten oder Terminen im Staat. Für die Eintragung braucht Florida seit Herbst 2026 oft rund zwei Wochen; einen Express bietet der Staat nicht an.",
    ziffern: [
      { wert: STAAT.florida.gruendung, label: "Gründungsgebühr des Staats für eine LLC" },
      { wert: STAAT.florida.jahr, label: "Annual Report, 1. Januar bis 1. Mai" },
      { wert: "kein Express", label: `Florida bietet keine Eilbearbeitung an (Stand ${ZEIT})` },
    ],
    blick: [
      ["Eintragung", `derzeit rund zwei Wochen, kein Express (Stand ${ZEIT})`],
      ["Gründung", `${STAAT.florida.gruendung} — ${STAAT.florida.gruendungDetail}`],
      ["Jährlich", `${STAAT.florida.jahr} ${STAAT.florida.jahrName}, ${STAAT.florida.jahrFrist}`],
      ["Verzug", STAAT.florida.jahrVerzug],
      ["Registered Agent", STAAT.florida.agent],
      ["Steuer des Staats", STAAT.florida.steuer],
      ["LLC einer GmbH oder AG", "eigene Florida-Steuererklärung der Gesellschafterin (Form F-1120)"],
    ],
    kurz: `Eine LLC in Florida kostet bei der Gründung ${STAAT.florida.gruendung} Staatsgebühr. Jedes Jahr ist zwischen 1. Januar und 1. Mai ein Annual Report über ${STAAT.florida.jahr} fällig; danach kommen 400 $ hinzu. Ein Registered Agent mit Anschrift in Florida ist Pflicht. Die Eintragung dauert derzeit oft rund zwei Wochen, ohne Express (Stand ${ZEIT}).`,
    bloecke: [
      {
        typ: "tabelle", id: "fakten", h2: "Florida in Zahlen",
        kopf: ["", "Florida"],
        zeilen: [
          ["Gründung einer LLC", `${STAAT.florida.gruendung} (${STAAT.florida.gruendungDetail})`],
          ["Annual Report", `${STAAT.florida.jahr}, ${STAAT.florida.jahrFrist}`],
          ["Verzug", STAAT.florida.jahrVerzug],
          ["Registered Agent", STAAT.florida.agent],
          ["Steuer des Staats", STAAT.florida.steuer],
          ["LLC im Besitz einer GmbH oder AG", "eigene Florida-Steuererklärung der Gesellschafterin (Form F-1120)"],
        ],
        fuss: [`Stand ${FAKTEN_STAND}; Quellen am Ende der Seite.`],
      },
      staatAbwaegung("FL", "de"),
      {
        typ: "text", id: "wann", h2: "Wann Florida passt",
        absaetze: ["Florida wählt man weder der Steuern noch der Investoren wegen. Es ist der Staat für Unternehmen, die dort tätig sind. Florida passt, wenn:"],
        punkte: [
          "Ihre Kunden, Lieferanten oder Projekte in Florida liegen",
          "Ihre Gesellschaft in Florida ein Büro, ein Lager oder Mitarbeiter hat",
          "Sie Termine vor Ort brauchen — bei Behörden oder Instituten",
          "Sie ein Institut mit Filialen in Florida nutzen wollen",
        ],
        nach: STAAT.florida.llcSteuer,
      },
      ...FLORIDA_BLOECKE,
      vergleich(2),
      {
        typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
        punkte: [
          `Eintragung: ${staatEintragung("florida", "de")} Für einen festen Zeitplan kommen Delaware mit Express oder Wyoming in Betracht.`,
          `Wer den Annual Report nach dem 1. Mai abgibt, zahlt ${STAAT.florida.jahrVerzug.replace("nach dem 1. Mai ", "")}. 2027 fällt der 1. Mai auf einen Samstag; reichen Sie den Bericht bis Freitag, 30. April ein.`,
          GLOBAL_PFLICHTHINWEIS.de[0],
          `Unabhängig vom Staat verlangt die IRS jährlich Form 5472 mit Form 1120; bei Versäumnis drohen ${IRS.strafe5472}.`,
        ],
      },
      { typ: "paket", id: "mandat", h2: KARTE_H2, lead: `${GRUENDUNG} ${IHR_TEIL} Florida wählen Sie in Ihrer Prüfung als Bundesstaat.`, paket: "global_struktur" },
    ],
    fragen: [
      { f: "Was kostet eine LLC in Florida?", a: `Die Gründung kostet beim Staat ${STAAT.florida.gruendung}, der jährliche Annual Report ${STAAT.florida.jahr}. ${STAAT_ENTHALTEN} ${HONORAR_VORAB}` },
      { f: "Wann ist der Annual Report in Florida fällig?", a: "Zwischen 1. Januar und 1. Mai, erstmals im Jahr nach der Gründung. Nach dem 1. Mai kommen 400 $ Verspätungsgebühr hinzu." },
      { f: "Zahlt eine Florida-LLC Körperschaftsteuer?", a: "In der Regel nicht selbst. Eine LLC, die steuerlich nicht als eigenes Steuersubjekt gilt, gibt keine eigene Florida-Erklärung ab. Gehört sie einer Kapitalgesellschaft wie einer GmbH, gibt diese eine Florida-Erklärung ab; Corporations zahlen 5,5 % mit einem Freibetrag von 50.000 $." },
      { f: "Wie lange dauert die Gründung in Florida?", a: staatEintragung("florida", "de") },
      { f: "Brauche ich eine Adresse in Florida?", a: "Sie selbst nicht. Die Gesellschaft braucht einen Registered Agent mit Anschrift in Florida. Den Registered Agent und die US-Geschäftsadresse stellen wir im ersten Jahr." },
      ...FLORIDA_FRAGEN,
    ],
    paket: "global_struktur",
    weiter: ["/business/us-firmengruendung", "/business/miami", "/business/delaware", "/business/wyoming", "/business/wissen/bundesstaat-waehlen", "/business/bundesstaaten", "/business/wissen/llc-name-pruefen"],
    quellen: QUELLEN_STAATEN.florida,
  },

  // ─────────────────────────────────────────────────────────────────────────
  {
    pfad: "/business/delaware",
    art: "staat",
    seo: {
      titel: "Delaware LLC gründen: Kosten und Pflichten — FIAON Global",
      // E-530 Korb A Teil 2 (25.11.2026): so genau wie der Kasten auf der Seite (Steuerjahr 2026, erstmals fällig 1. Juni 2027, bis
      // Steuerjahr 2025 300 $) — gegengeprüft an der Delaware-Seite FG · 58 (House Bill 400, 6 Del. C. § 18-1107). Von hier liest /llms.txt.
      beschreibung: `Delaware LLC: ${STAAT.delaware.gruendung} Gründung, ${STAAT.delaware.jahr} Jahressteuer ab Steuerjahr 2026 (erstmals fällig 1. Juni 2027), Registered Agent Pflicht — mit Quellen und Stand.`,
    },
    stand: "2026-12-23",
    kennung: "FG · 20",
    auge: "Wissen · Bundesstaat",
    h1: "Delaware LLC.",
    h1b: "Banken und Investoren vertraut.",
    lead: `Delaware ist für sein Gesellschaftsrecht bekannt: ein eigenes Gericht für Gesellschaftsstreitigkeiten und eine lange Rechtsprechung. Banken und Investoren ist Delaware vertraut. Für die Eintragung bietet der Staat einen Express an; die Kehrseite ist die Jahressteuer von ${STAAT.delaware.jahr}.`,
    ziffern: [
      { wert: STAAT.delaware.gruendung, label: "Gründungsgebühr des Staats für eine LLC" },
      { wert: STAAT.delaware.jahr, label: "Jahressteuer der LLC ab Steuerjahr 2026" },
      { wert: "Express", label: `Eilbearbeitung des Staats gegen amtliche Gebühr (Stand ${ZEIT})` },
    ],
    blick: [
      ["Eintragung", `ein bis zwei Werktage mit Express (Stand ${ZEIT})`],
      ["Gründung", `${STAAT.delaware.gruendung} (${STAAT.delaware.gruendungDetail})`],
      ["Jährlich", `${STAAT.delaware.jahr} ${STAAT.delaware.jahrName}, fällig ${STAAT.delaware.jahrFrist}`],
      ["Verzug", STAAT.delaware.jahrVerzug],
      ["Neu", `Ab Steuerjahr 2026 ${STAAT.delaware.jahr} statt 300 $`],
      ["Registered Agent", STAAT.delaware.agent],
      ["Corporation", "Annual Report 50 $, Franchise Tax mindestens 175 $, fällig 1. März"],
    ],
    kurz: `Eine LLC in Delaware kostet bei der Gründung ${STAAT.delaware.gruendung}. Die Jahressteuer beträgt ab dem Steuerjahr 2026 ${STAAT.delaware.jahr}, fällig jeweils am 1. Juni des Folgejahres, erstmals am 1. Juni 2027; bis zum Steuerjahr 2025 waren es 300 $. Ein Registered Agent mit Büro in Delaware ist Pflicht. Mit dem Express des Staats dauert die Eintragung in der Regel ein bis zwei Werktage (Stand ${ZEIT}). Delaware ist unser Standard für neue Mandate.`,
    bloecke: [
      {
        typ: "tabelle", id: "fakten", h2: "Delaware in Zahlen",
        kopf: ["", "Delaware"],
        zeilen: [
          ["Gründung einer LLC", `${STAAT.delaware.gruendung} (${STAAT.delaware.gruendungDetail})`],
          ["Jahressteuer der LLC", `${STAAT.delaware.jahr}, fällig ${STAAT.delaware.jahrFrist}`],
          ["Verzug", STAAT.delaware.jahrVerzug],
          ["Registered Agent", STAAT.delaware.agent],
          ["Corporation", STAAT.delaware.corp.replace("Corporations: ", "")],
        ],
        fuss: [STAAT.delaware.jahrAlt, `Stand ${FAKTEN_STAND}; Quellen am Ende der Seite.`],
      },
      staatAbwaegung("DE", "de"),
      {
        typ: "karten", id: "wann", h2: "Wann Delaware passt und wann nicht", spalten: 3,
        karten: [
          { tag: "Passt", titel: "Fester Zeitplan", text: "Delaware bietet für die Eintragung einen Express an; die üblichen Zeiten stehen im Vergleich. Banken und Investoren ist Delaware vertraut." },
          { tag: "Passt", titel: "Corporation mit Investoren", text: "US-Investoren, Beteiligungsprogramme für Mitarbeiter, ein späterer Verkauf: Dafür wird in der Regel eine Corporation in Delaware gewählt." },
          { tag: "Passt weniger", titel: "Wenn niedrige laufende Kosten zählen", text: `Die Jahressteuer von ${STAAT.delaware.jahr} ist der höchste Posten der drei Staaten. Zählen vor allem niedrige laufende Kosten, liegt Wyoming mit ${STAAT.wyoming.jahr} License Tax im Jahr darunter.` },
        ],
      },
      vergleich(1),
      {
        typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
        punkte: [
          `Eintragung: ${staatEintragung("delaware", "de")}`,
          `Die Jahressteuer der LLC ist fällig, auch wenn die Gesellschaft ruht. Bei Verzug fallen ${STAAT.delaware.jahrVerzug.replace("bei Verzug ", "")} an.`,
          "Eine Gesellschaft aus Delaware, die in einem anderen Staat tätig ist, muss sich dort in der Regel zusätzlich registrieren — mit eigenen Gebühren.",
          GLOBAL_PFLICHTHINWEIS.de[0],
        ],
      },
      { typ: "paket", id: "mandat", h2: KARTE_H2, lead: `${GRUENDUNG} ${IHR_TEIL}`, paket: "global_struktur" },
    ],
    fragen: [
      { f: "Was kostet eine LLC in Delaware?", a: `Die Gründung kostet beim Staat ${STAAT.delaware.gruendung}, die Jahressteuer ${STAAT.delaware.jahr} — ab dem Steuerjahr 2026, fällig am 1. Juni des Folgejahres. Vorher betrug sie 300 $.` },
      { f: "Warum gründen so viele Unternehmen in Delaware?", a: "Wegen des Gesellschaftsrechts: ein eigenes Gericht für Gesellschaftsstreitigkeiten, eine lange Rechtsprechung und Investoren, denen Delaware vertraut ist. Das zählt vor allem für Corporations mit Investoren." },
      { f: "Wie lange dauert die Eintragung in Delaware?", a: staatEintragung("delaware", "de") },
      { f: "Ist Delaware auch für eine kleine LLC sinnvoll?", a: `Oft ja: Der Staat bietet einen Express an, und Banken und Investoren ist Delaware vertraut. Die Kehrseite ist die Jahressteuer von ${STAAT.delaware.jahr}. Zählen vor allem niedrige laufende Kosten, liegt Wyoming darunter.` },
      { f: "Muss sich eine Delaware-Gesellschaft in anderen Staaten registrieren?", a: "Ist sie in einem anderen Staat tätig, in der Regel ja — mit eigenen Gebühren dort." },
    ],
    paket: "global_struktur",
    weiter: ["/business/wissen/bundesstaat-waehlen", "/business/wissen/llc-oder-corporation", "/business/florida", "/business/wyoming", "/business/bundesstaaten", "/business/wissen/llc-name-pruefen"],
    quellen: QUELLEN_STAATEN.delaware,
  },

  // ─────────────────────────────────────────────────────────────────────────
  {
    pfad: "/business/wyoming",
    art: "staat",
    seo: {
      titel: "Wyoming LLC gründen: Kosten und Pflichten — FIAON Global",
      beschreibung: `Wyoming LLC: ${STAAT.wyoming.gruendung} Gründungsgebühr, License Tax ${STAAT.wyoming.jahr} im Jahr, keine Körperschaftsteuer des Staats. Mit Quellen und Stand.`,
    },
    stand: "2026-12-23",
    kennung: "FG · 21",
    auge: "Wissen · Bundesstaat",
    h1: "Wyoming LLC.",
    h1b: "Niedrige laufende Kosten.",
    lead: `Wyoming ist der Staat der niedrigen Gebühren: ${STAAT.wyoming.gruendung} zur Gründung, ${STAAT.wyoming.jahr} im Jahr, keine Körperschaft- und keine Einkommensteuer des Staats. Für eine LLC, die in keinem bestimmten Staat tätig ist, sind das die niedrigsten laufenden Kosten der drei Staaten. Steuerpflichtig bleibt die Gesellschaft dort, wo sie geführt wird — für Unternehmer aus Deutschland, Österreich oder der Schweiz in der Regel zu Hause.`,
    ziffern: [
      { wert: STAAT.wyoming.gruendung, label: "Gründungsgebühr des Staats für eine LLC" },
      { wert: STAAT.wyoming.jahr, label: "License Tax im Jahr" },
      { wert: "keine", label: "Körperschaft- und Einkommensteuer des Staats" },
    ],
    blick: [
      ["Eintragung", `rund drei Werktage (Stand ${ZEIT})`],
      ["Gründung", `${STAAT.wyoming.gruendung} (${STAAT.wyoming.gruendungDetail})`],
      ["Jährlich", `${STAAT.wyoming.jahrName}: ${STAAT.wyoming.jahrDetail}`],
      ["Frist", STAAT.wyoming.jahrFrist],
      ["Verzug", STAAT.wyoming.jahrVerzug],
      ["Registered Agent", STAAT.wyoming.agent],
      ["Steuer des Staats", STAAT.wyoming.steuer],
    ],
    kurz: `Eine LLC in Wyoming kostet bei der Gründung ${STAAT.wyoming.gruendung}. Jedes Jahr ist am ersten Tag des Gründungsmonats ein Annual Report mit License Tax fällig — 60 $ oder 0,02 % des Vermögens in Wyoming, der höhere Wert. Wyoming erhebt keine Körperschaft- und keine Einkommensteuer des Staats. Steuerpflichtig bleibt die Gesellschaft trotzdem dort, wo sie tatsächlich geführt wird.`,
    bloecke: [
      {
        typ: "tabelle", id: "fakten", h2: "Wyoming in Zahlen",
        kopf: ["", "Wyoming"],
        zeilen: [
          ["Gründung einer LLC", `${STAAT.wyoming.gruendung} (${STAAT.wyoming.gruendungDetail})`],
          ["Annual Report", `${STAAT.wyoming.jahrDetail}, ${STAAT.wyoming.jahrFrist}`],
          ["Verzug", STAAT.wyoming.jahrVerzug],
          ["Registered Agent", STAAT.wyoming.agent],
          ["Steuer des Staats", STAAT.wyoming.steuer],
        ],
        fuss: [`Stand ${FAKTEN_STAND}; Quellen am Ende der Seite.`],
      },
      staatAbwaegung("WY", "de"),
      {
        typ: "text", id: "wann", h2: "Wann Wyoming passt",
        absaetze: [
          "Wyoming passt, wenn Ihre LLC in keinem bestimmten Staat tätig ist und die laufenden Kosten niedrig bleiben sollen. Das gilt etwa für eine Gesellschaft, die ihr Geschäft online abwickelt oder eine Zahlungshistorie in den USA aufbaut.",
          "Dass Wyoming keine eigene Körperschaftsteuer erhebt, ändert nichts an der Steuerpflicht dort, wo die Gesellschaft geführt wird, und nichts an den Meldepflichten gegenüber der IRS.",
        ],
      },
      vergleich(3),
      {
        typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
        punkte: [
          `Eintragung: ${staatEintragung("wyoming", "de")}`,
          STAAT_SEITENTEXT.wyoming.nachteile.de[0],
          `Der Annual Report ist am ersten Tag des Gründungsmonats fällig; ${STAAT.wyoming.jahrVerzug}. Die Frist steht in Ihrem Pflichtenkalender.`,
          "Wyoming verlangt für jede Gesellschaft eine Kontaktperson mit Anschrift und Telefonnummer — in der Regel Sie selbst als Inhaber. Wir hinterlegen diese Angaben vertraulich; öffentlich einsehbar sind sie nicht.",
          GLOBAL_PFLICHTHINWEIS.de[0],
          `Unabhängig vom Staat verlangt die IRS jährlich Form 5472 mit Form 1120; bei Versäumnis drohen ${IRS.strafe5472}.`,
        ],
      },
      { typ: "paket", id: "mandat", h2: KARTE_H2, lead: `${GRUENDUNG} ${IHR_TEIL} Wyoming wählen Sie in Ihrer Prüfung als Bundesstaat.`, paket: "global_struktur" },
    ],
    fragen: [
      { f: "Was kostet eine LLC in Wyoming?", a: `Die Gründung kostet beim Staat ${STAAT.wyoming.gruendung}, der jährliche Annual Report ${STAAT.wyoming.jahr} License Tax. ${STAAT_ENTHALTEN} ${HONORAR_VORAB}` },
      { f: "Zahlt eine Wyoming-LLC keine Steuern?", a: "Doch, in der Regel dort, wo sie geführt wird. Wyoming selbst erhebt keine Körperschaft- und keine Einkommensteuer. Steuerpflichtig ist die Gesellschaft dort, wo sie geführt wird — für Unternehmer aus Deutschland, Österreich oder der Schweiz in der Regel zu Hause." },
      { f: "Wann ist der Annual Report in Wyoming fällig?", a: "Am ersten Tag des Monats, in dem die Gesellschaft gegründet wurde. Nach sechzig Tagen Verzug droht die Auflösung durch den Staat." },
      { f: "Ist Wyoming besser als Delaware?", a: `Wyoming hat die niedrigeren laufenden Kosten: ${STAAT.wyoming.jahr} License Tax im Jahr gegenüber ${STAAT.delaware.jahr} Jahressteuer in Delaware. Banken und Investoren ist Delaware vertraut; manche Institute schauen bei Wyoming-Gesellschaften ohne Geschäft vor Ort genauer hin. Die Eintragungszeiten beider Staaten stehen im Vergleich.` },
      { f: "Wie lange dauert die Eintragung in Wyoming?", a: staatEintragung("wyoming", "de") },
    ],
    paket: "global_struktur",
    weiter: ["/business/wissen/us-llc-steuern", "/business/florida", "/business/delaware", "/business/wissen/bundesstaat-waehlen", "/business/bundesstaaten", "/business/wissen/llc-name-pruefen"],
    quellen: QUELLEN_STAATEN.wyoming,
  },
];
