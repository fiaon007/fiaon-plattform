// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE WÖRTER, DIE DER PLAN DEN GEGENSTÄNDEN MITGIBT (E-542 Bau-3, A5 Zusammenbau, 03.12.2026)
//
// Fast alles, was auf einem Gegenstand steht, kommt aus der Seite selbst (Etappen, Kennziffern) oder aus den Wörtern der Bausteine
// (global-auftakt-urkunden/-wege/-menschen.ts). Hier stehen nur die Blätter der Stapel und der Paare, die je Seite verschieden sind.
// Jeder Titel ist der Wortlaut der Seite: die Unterlagen wie in der Tabelle „Die sieben Unterlagen“ (/business/wissen/us-bankkonto-unterlagen),
// die Paare wie in den Vergleichstabellen ihrer Seiten. Hausform: „const de“, dann „const en: typeof de“; britisches Englisch.
// Grenzen der Bausteine (A2): Blatt-Titel höchstens 24 Zeichen, im Paar „kopf“ höchstens 14 und „zeile“ höchstens 42 Zeichen (zwei Zeilen).
// Kein Betrag, keine Frist, kein Bank-, Plattform- oder Kundenname.
// A6 (04.12.2026): Paare für /business/aus-deutschland und /business/wissen/us-llc-steuern (statt derselben Delaware-Urkunde), die Tochter
// gegen die Zweigniederlassung mit eigenen großen Wörtern (vorher dreimal „LLC | GmbH“), die Karte im Kasten der Nachteile-Seite.
// ═══════════════════════════════════════════════════════════════════════════

const de = {
  /** Die Unterlagen hinter dem Konto (/business/us-geschaeftskonto) — das Konto erscheint zum Schluss davor. */
  konto: ["Gründungsdokument", "EIN-Bestätigung", "Operating Agreement"],
  /** Was Institute verlangen (/business/wissen/us-bankkonto-unterlagen). */
  institut: ["Gründungsdokument", "EIN-Bestätigung", "Operating Agreement", "Geschäftsbeschreibung"],
  /** Alles nach der Gründung, in einem Mandat (/business/vergleich). */
  mandat: ["Gründungsdokument", "Operating Agreement", "EIN-Bestätigung", "Pflichtenkalender"],
  /** Jede Unterlage unterschriftsreif (/business/aus-der-schweiz). */
  unterlagen: ["Operating Agreement", "Gründungsdokument", "EIN-Bestätigung"],
  /** E-629, /business/wissen/operating-agreement: der Vertrag und seine Nachträge. */
  vertrag: ["Operating Agreement", "Anlage: Anteile", "Nachtrag"],
  /** /business/wissen/w-8ben-e-formular (E-530): die Formulare, zwischen denen der Finder der Seite wählt. */
  formulare: ["W-8BEN-E", "W-8BEN", "W-9"],
  /** E-629: das Paar der 48 Staatsseiten (Abschnitt „Zwei Wege“). */
  staat: { vorOrt: "Direkt vor Ort gegründet", registriert: "Vor Ort zusätzlich registriert" },
  /** Die Paare: links die US-Seite, rechts Deutschland — so liegen die beiden Länder auch auf der Karte. */
  paar: {
    tochter: { links: { kopf: "USA", titel: "LLC", zeile: "Tochtergesellschaft" }, rechts: { kopf: "Deutschland", titel: "GmbH", zeile: "Muttergesellschaft" } },
    gmbh: { links: { kopf: "USA", titel: "LLC", zeile: "Für das Geschäft in den USA" }, rechts: { kopf: "Deutschland", titel: "GmbH", zeile: "Für das Geschäft in Deutschland" } },
    corporation: { links: { kopf: "USA", titel: "LLC", zeile: "Meist kein eigenes Steuersubjekt" }, rechts: { kopf: "USA", titel: "Corporation", zeile: "Eigenes Steuersubjekt" } },
    zweig: { links: { kopf: "LLC", titel: "Tochter", zeile: "Haftung auf die LLC beschränkt" }, rechts: { kopf: "GmbH", titel: "Zweigniederlassung", zeile: "Die GmbH haftet selbst" } },
    /** /business/aus-deutschland: Lead „ohne Wohnsitz in den USA“, Kennziffer „§ 138 AO — Meldung der ausländischen Beteiligung“. */
    deutschland: { links: { kopf: "USA", titel: "LLC", zeile: "Ohne Wohnsitz in den USA" }, rechts: { kopf: "Deutschland", titel: "§ 138 AO", zeile: "Meldung der ausländischen Beteiligung" } },
    /** /business/wissen/us-llc-steuern: „In der Regel steuerpflichtig, wo sie geführt wird“ — Sitz und Ort der Geschäftsleitung wie auf der Karte. */
    steuern: { links: { kopf: "Gegründet", titel: "USA", zeile: "Sitz der Gesellschaft" }, rechts: { kopf: "Geführt", titel: "Deutschland", zeile: "Ort der Geschäftsleitung" } },
    /** /business/wissen/boi-meldung (E-530): Kennziffer „dauerhaft befreit“ gegen „BOI Report für ausländische Gesellschaften“. */
    boi: { links: { kopf: "Gegründet", titel: "In den USA", zeile: "Dauerhaft befreit" }, rechts: { kopf: "Registriert", titel: "Aus dem Ausland", zeile: "Meldet an FinCEN" } },
  },
  /** E-629, /business/wissen/mitarbeiter-usa-entsenden: Lead der Tabelle „L-1, E-2, B-1 und H-1B im Vergleich“. */
  visum: { frage: "Welches Visum für Mitarbeiter?", antwort: "Üblich sind L-1 und E-2.", schild: "Visum für Mitarbeiter" },
  /** E-629, /business/bundesstaaten: die Spalten der Übersicht und ihre Leitfrage. */
  staatenKasten: { schild: "Alle US-Staaten", reiter: ["Kosten", "Steuern", "Fristen", "Vor- und Nachteile"], karte: { frage: "Welcher Staat passt?", antwort: "In der Regel der, in dem Sie arbeiten." } },
  /** /business/wissen/nachteile-us-llc: die Karte im Kasten — h2 „Wann eine US-LLC sinnvoll ist“ und „Sinnvoll ist eine LLC für Geschäft in den USA“. */
  nachteile: { frage: "Wann ist eine US-LLC sinnvoll?", antwort: "Für Geschäft in den USA." },
  /** /business/wissen/markteintritt-usa-kosten (E-530): die Karte im Kasten der Kostenblöcke. */
  budget: { karte: { frage: "Wie viel Kapital braucht der Start?", antwort: "Ihr Budget je Monat, mit Puffer gerechnet." }, schild: "Budget für den Markteintritt" },
  /** /business/werkzeuge (E-530): der Werkzeugkasten — die Reiter sind die Themen der Werkzeuge. */
  werkzeuge: { reiter: ["Fristen", "Steuernummer", "Sales Tax", "Jahreskosten", "Formulare"], karte: { frage: "Welche Frist gilt für Ihre LLC?", antwort: "Der Fristen-Planer nennt jeden Termin." }, schild: "Mit Quelle und Stand" },
};

const en: typeof de = {
  konto: ["Formation document", "EIN confirmation", "Operating agreement"],
  institut: ["Formation document", "EIN confirmation", "Operating agreement", "Business description"],
  mandat: ["Formation document", "Operating agreement", "EIN confirmation", "Compliance calendar"],
  unterlagen: ["Operating agreement", "Formation document", "EIN confirmation"],
  vertrag: ["Operating agreement", "Schedule: interests", "Amendment"],
  formulare: ["W-8BEN-E", "W-8BEN", "W-9"],
  staat: { vorOrt: "Formed in the state itself", registriert: "Also registered in the state" },
  paar: {
    tochter: { links: { kopf: "USA", titel: "LLC", zeile: "Subsidiary" }, rechts: { kopf: "Germany", titel: "GmbH", zeile: "Parent company" } },
    gmbh: { links: { kopf: "USA", titel: "LLC", zeile: "For business in the US" }, rechts: { kopf: "Germany", titel: "GmbH", zeile: "For business in Germany" } },
    corporation: { links: { kopf: "USA", titel: "LLC", zeile: "Usually not taxed on its own" }, rechts: { kopf: "USA", titel: "Corporation", zeile: "A separate taxable entity" } },
    zweig: { links: { kopf: "LLC", titel: "Subsidiary", zeile: "Liability limited to the LLC" }, rechts: { kopf: "GmbH", titel: "Branch", zeile: "The GmbH itself is liable" } },
    deutschland: { links: { kopf: "USA", titel: "LLC", zeile: "Without US residence" }, rechts: { kopf: "Germany", titel: "§ 138 AO", zeile: "Notification of the foreign shareholding" } },
    steuern: { links: { kopf: "Formed", titel: "USA", zeile: "Registered office" }, rechts: { kopf: "Managed", titel: "Germany", zeile: "Place of management" } },
    boi: { links: { kopf: "Formed", titel: "In the US", zeile: "Permanently exempt" }, rechts: { kopf: "Registered", titel: "From abroad", zeile: "Reports to FinCEN" } },
  },
  visum: { frage: "Which visa for employees?", antwort: "L-1 and E-2 are the usual routes.", schild: "Visas for employees" },
  staatenKasten: { schild: "All US states", reiter: ["Costs", "Taxes", "Deadlines", "Pros and cons"], karte: { frage: "Which state fits?", antwort: "Usually the one you work in." } },
  nachteile: { frage: "When does a US LLC make sense?", antwort: "For business in the US." },
  budget: { karte: { frage: "How much capital does the start need?", antwort: "Your monthly budget, with a buffer." }, schild: "Budget for US market entry" },
  werkzeuge: { reiter: ["Deadlines", "Tax ID number", "Sales tax", "Annual costs", "Forms"], karte: { frage: "Which deadline applies to your LLC?", antwort: "The deadline planner shows every date." }, schild: "With source and date" },
};

export const AUFTAKT_PLAN_WOERTER = { de, en };
