// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE WÖRTER DER GLÄSERNEN UNTERLAGEN (E-542 Bau-3, 03.12.2026)
//
// Jedes sichtbare Wort der Gegenstände aus components/site/global/auftakt/gegenstaende/Urkunden.tsx, deutsch und englisch
// gleich gebaut (Hausform: „const de“, dann „const en: typeof de“). Was es schon gibt, wird geholt und nie ein zweites Mal
// getippt: Staat, Titel, Platzhalter und Siegel der Urkunde aus shared/fiaon-global-ueberfahrt.ts, die Honorarzeilen aus
// VERKAUF_TEXTE, jeder Betrag aus SAETZE_BETRAEGE.
//
// Bezeichnungen auf US-Dokumenten stehen in beiden Sprachen englisch (Services Agreement, Client …) — wie auf der Urkunde.
// Keine Behörde als Absender, kein Formular, kein Bank-, Plattform- oder Kundenname: Namen sind Platzhalter.
// ═══════════════════════════════════════════════════════════════════════════

const de = {
  /** Die verdeckten Steuernummern: die EIN gehört der Gesellschaft, die ITIN der Person. */
  nummern: {
    ein: { kurz: "EIN", lang: "Employer Identification Number", fuer: "Für Ihre Gesellschaft" },
    itin: { kurz: "ITIN", lang: "Individual Taxpayer Identification Number", fuer: "Für Sie persönlich" },
  },
  /** Die Rückseite der Urkunde auf der Kostenseite: der Name der Gruppe für Vorleser und das „mindestens“ am Erfolgshonorar. */
  mandat: { name: "Ihr Honorar", mindestens: (betrag: string) => `mindestens ${betrag}` },
  vertrag: { kopf: "Vertrag", titel: "Services Agreement", anbieter: "Provider", kunde: "Client", kundeName: "US-Kunde", ziffern: ["Services", "Fees", "Term"], unterschrift: "Signature" },
  projekte: ["PROJEKT NORD LLC", "PROJEKT SÜD LLC", "PROJEKT WEST LLC"],
  kasten: { schild: "Fragen und Antworten", frage: "Wem gehört die Gesellschaft?", antwort: "Allein Ihnen." },
};

const en: typeof de = {
  nummern: {
    ein: { kurz: "EIN", lang: "Employer Identification Number", fuer: "For your company" },
    itin: { kurz: "ITIN", lang: "Individual Taxpayer Identification Number", fuer: "For you personally" },
  },
  mandat: { name: "Your fee", mindestens: (betrag: string) => `at least ${betrag}` },
  vertrag: { kopf: "Contract", titel: "Services Agreement", anbieter: "Provider", kunde: "Client", kundeName: "US client", ziffern: ["Services", "Fees", "Term"], unterschrift: "Signature" },
  projekte: ["PROJECT NORTH LLC", "PROJECT SOUTH LLC", "PROJECT WEST LLC"],
  kasten: { schild: "Questions and answers", frage: "Who owns the company?", antwort: "You alone." },
};

export const AUFTAKT_URKUNDEN = { de, en };
