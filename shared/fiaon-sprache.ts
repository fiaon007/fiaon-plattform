// ═══════════════════════════════════════════════════════════════════════════
// DIE ZWEITE SPRACHE — Englisch auf eigenen Adressen (02.09.2026)
//
// Justin: „JEDE Seite auf DE und EN, perfektes Englisch, der Umschalter
// perfekt platziert." Entschieden (02.09.2026): britisches Englisch, Pfade
// unter /en/ (keine Subdomain), hreflang-Paare. x-default zeigte bis E-700 immer
// auf Deutsch; seit dem 01.01.2027 in der Business-Welt auf Englisch, auf der
// Startseite und in der Privat-Welt weiter auf Deutsch (die Regel steht einmal:
// xDefaultSprache in server/lib/fiaon-seiten-seo.ts).
//
// ── WARUM ADRESSEN, NICHT NUR EIN SCHALTER ─────────────────────────────────
// Ein Schalter im Browser (localStorage) ist für Google unsichtbar: Der
// Crawler sieht immer die deutsche Fassung. Erst eine eigene Adresse macht
// die englische Seite auffindbar — und erst hreflang sagt der Suche, dass
// beide dieselbe Seite in zwei Sprachen sind (sonst: Dublette).
//
// ── WAS HIER STEHT ─────────────────────────────────────────────────────────
// Die Sprachlogik (Pfad → Sprache, Schwesteradresse) und die englischen
// Texte von Navigation und Fußzeile. Die englischen Seitenköpfe und -körper
// stehen als `en`-Objekt am jeweiligen Eintrag in shared/fiaon-seo-seiten.ts
// — eine Tabelle, zwei Sprachen. Seitentexte je Seite: client/src/i18n/.
//
// ── DIE REGELN FÜR DAS ENGLISCH ────────────────────────────────────────────
// · Britisch, konsequent: colour, organisation, licence, instalment.
// · Kein Wort-für-Wort: dieselbe Struktur, dieselben Zahlen, neu geschrieben.
// · Fachbegriffe bleiben deutsch mit Erklärung beim ersten Vorkommen:
//   SCHUFA (Germany's main credit bureau), KSV1870 (Austria), CRIF/Intrum
//   (Switzerland), Datenkopie (free data copy under Art. 15 GDPR),
//   Basiskonto (basic payment account under the German Payment Accounts Act).
// · Wortverbote gelten auch hier: no „guaranteed", no „advice", no
//   „improve your score", no „affiliate". Card, account and limit are goals,
//   never promises — the bank decides.
// · Rechtsangaben mit deutscher Norm in Klammern: „at least two written
//   reminders, the first at least four weeks ago (Section 37a(3) BDSG)".
// · Rechtstexte (Impressum, Privacy, AGB, Widerruf) nur anwaltlich geprüft;
//   bis dahin gilt: „The German version is legally binding."
// ═══════════════════════════════════════════════════════════════════════════

export type Sprache = "de" | "en";

/** Steht ein Pfad unter /en? */
export function spracheVonPfad(pfad: string): Sprache {
  const p = (pfad.split("?")[0] || "/").toLowerCase();
  return p === "/en" || p.startsWith("/en/") ? "en" : "de";
}

/** Die englische Navigation — Ziel ist die englische Schwester, wo es sie gibt (siehe schwesterPfad). */
// 29.10.2026 (E-461): "Home" is the personal start page (/privat → /en/private); fiaon.com/ is FIAON Global ("Business").
export const EN_NAV: [string, string][] = [
  ["/privat", "Home"],
  ["/was-ist-fiaon", "What is FIAON"],
  ["/privatkunden", "Personal"],
  ["/bonitaet", "Credit report"],
  ["/", "Business"],
  ["/ratgeber", "Guides"],
  ["/werkzeuge", "Free tools"],
  ["/preise", "Pricing & plans"],
  ["/kontakt", "Contact & support"],
];

export const EN_FUSS: { titel: string; links: [string, string][] }[] = [
  { titel: "Knowledge", links: [
    ["/schufa-eintrag-loeschen", "Removing a SCHUFA entry"],
    ["/bonitaet-verbessern", "Strengthening your credit file"],
    ["/kredit-ohne-schufa", "Loans without SCHUFA — the truth"],
    ["/auskunfteien", "Credit bureaus compared"],
    ["/schufa-score-verstehen", "Understanding the SCHUFA score"],
    ["/bonitaetsauskunft-beantragen", "Requesting your credit report"],
    ["/inkasso-brief-erhalten", "Received a debt collection letter?"],
    ["/eintrag-verjaehrung", "Entries and limitation periods"],
    ["/girokonto-trotz-negativer-bonitaet", "A current account despite a poor record"],
    ["/ratenzahlung-und-bonitaet", "Instalments and creditworthiness"],
    ["/selbstauskunft-checkliste", "Self-disclosure checklist"],
    ["/schufa-neutral-anfragen", "SCHUFA-neutral enquiries"],
    ["/glossar-bonitaet", "Credit glossary A–Z"],
  ] },
  { titel: "Platform", links: [
    ["/privat", "Home"],
    ["/ratgeber", "Guides"],
    ["/werkzeuge", "Free tools"],
    ["/preise", "Pricing & plans"],
    ["/kreditkarte", "A credit card despite an entry"],
    ["/partnerbank-dkb", "Account & card with DKB"],
    ["/privatkunden", "Personal"],
    ["/", "Business"],
    ["/oesterreich", "FIAON in Austria"],
    ["/schweiz", "FIAON in Switzerland"],
  ] },
  { titel: "Company", links: [
    ["/was-ist-fiaon", "About FIAON"],
    ["/fiaon-erfahrungen", "How FIAON works"],
    ["/ist-fiaon-serioes", "Is FIAON legit?"],
    ["/sicherheit", "Privacy & security"],
    ["/team", "Team"],
    ["/karriere", "Careers"],
    ["/partner", "Partners"],
    ["/partnernetzwerk", "Partner network"],
    ["/business/presse", "Press"],
    ["/investoren", "Investors"],
    ["/kontakt", "Contact & support"],
  ] },
  { titel: "Legal", links: [
    ["/impressum", "Legal notice (Impressum)"],
    ["/privacy", "Privacy policy"],
    ["/agb", "Terms and conditions"],
    ["/widerrufsbelehrung", "Right of withdrawal"],
  ] },
];

/** Kurze Oberflächentexte für Navigation und Fußzeile — beide Sprachen an einem Ort. */
export const UI: Record<Sprache, Record<string, string>> = {
  de: {
    kontoEroeffnen: "Konto eröffnen", login: "Login", meinBereich: "Mein Bereich",
    menueAuf: "Menü öffnen", menueZu: "Menü schließen",
    fuerKunden: "Für Kunden", unternehmen: "Unternehmen", ihrKonto: "Ihr Konto",
    // 05.10.2026 (E-283): der neue Antrag — Angaben rund fünf Minuten (vorher „Konto in zwei Minuten“).
    kontoSatz: "Antrag in rund fünf Minuten. Ihre Bonität aus Sicht einer Bank. Ein Mensch, der Sie begleitet.",
    vertrauen: "Zahlung per Überweisung · EU-Hosting · Anwaltlich geprüft",
    sprache: "Sprache", zurAnderenSprache: "Read this page in English", spracheKurz: "EN",
    fussMission: "Das Betriebssystem für Bonität: Einsicht, Aktion, Zugang. Für Deutschland, Österreich und die Schweiz.",
    fussAbzeichen: "Hosted in EU / DSGVO Compliant",
    fussPlattform: "Plattform", fussUnternehmen: "Unternehmen", fussRecht: "Rechtliches",
    fussWissen: "Wissen von A bis Z", fussWissenZahl: "Ratgeber-Themen", fussEinklappen: "Einklappen", fussAlle: "Alle Themen zeigen",
    demoBand: "Sehen Sie den Kundenbereich, wie er gemeint ist – eine geführte Präsentation in fünfzehn Stationen.",
    demoFuer: "Für Investoren und Partner:", demoKnopf: "Präsentation ansehen",
  },
  en: {
    kontoEroeffnen: "Open an account", login: "Log in", meinBereich: "My account",
    menueAuf: "Open menu", menueZu: "Close menu",
    fuerKunden: "For customers", unternehmen: "Company", ihrKonto: "Your account",
    kontoSatz: "Application in about five minutes. Your creditworthiness as a bank sees it. A person who stays with you.",
    vertrauen: "Payment by bank transfer · Hosted in the EU · Reviewed by lawyers",
    sprache: "Language", zurAnderenSprache: "Diese Seite auf Deutsch lesen", spracheKurz: "DE",
    fussMission: "The operating system for creditworthiness: insight, action, access. For Germany, Austria and Switzerland.",
    fussAbzeichen: "Hosted in the EU / GDPR compliant",
    fussPlattform: "Platform", fussUnternehmen: "Company", fussRecht: "Legal",
    fussWissen: "Knowledge from A to Z", fussWissenZahl: "guide topics", fussEinklappen: "Collapse", fussAlle: "Show all topics",
    demoBand: "See the customer area as it is meant to be — a guided presentation in fifteen stations.",
    demoFuer: "For investors and partners:", demoKnopf: "View the presentation",
  },
};
