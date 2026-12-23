// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE UNTERSEITEN: DAS DATENMODELL (19.09.2026, E-191)
//
// Justin (18.09.2026, spät): „Wir brauchen für die /global Seite und im Menü
// Business mehr Seiten, perfekt optimiert auf die Kunden und natürlich PERFEKT
// SEO und SEA optimiert!" — und nach dem Plan: „Starte mit allen und baue es
// fix fertig … ultra seriös … wie von einer Anwaltskanzlei, Unternehmens-
// berater, aber dennoch ultra modern, denke an JEDES Detail!"
//
// ── EINE QUELLE FÜR ALLES ─────────────────────────────────────────────────
// Jede Unterseite von FIAON Global ist ein Datensatz in diesem Verzeichnis.
// Aus demselben Datensatz entstehen:
//   · die sichtbare Seite (client/src/pages/site/global-seite.tsx),
//   · Kopf und lesbarer Korpus für Suchmaschinen (shared/fiaon-seo-seiten.ts
//     registriert jede Seite; server/lib/fiaon-seiten-seo.ts rendert sie),
//   · die FAQ als strukturierte Daten (FAQPage),
//   · das Business-Menü (GlassNav) und die Mobil-Navigation,
//   · die Wortprüfung (scripts/pruef-wortwand-de.ts, scripts/pruef-global-seiten.ts).
// Ein Satz, der auf der Seite steht, steht damit auch im Korpus — und nichts
// im Korpus, was der Besucher nicht sieht (Regel 1 der SEO-Tabelle).
//
// ── DIE WORTGRENZEN (E-188, E-190) ────────────────────────────────────────
// Jeder Text hier passiert shared/fiaon-wortverbote.ts und die schärferen
// Global-Regeln: kein „bis zu“ (einzige Ausnahme: die VIP-Zahl über
// globalKapital), kein Bankname, keine Frist mit Ziffer, keine Empfehlung,
// kein „Beratung/beraten“, kein Steuerversprechen, kein „ohne Sicherheiten“,
// keine Selbstbezeichnung als Gruppe (Unternehmensberatung erlaubt seit E-439). Über Konto,
// Karte, Rahmen und Darlehen entscheidet immer das Institut. Zahlen Dritter
// (Gebühren, Fristen, Strafen) nur mit Quelle und Stand.
// ═══════════════════════════════════════════════════════════════════════════
import type { ChecklistenId } from "../fiaon-global-checklisten-karte";
import type { GlobalSchluessel } from "../fiaon-global";
import type { WerkzeugKey } from "./werkzeuge";

/** Welche Art Seite — steuert Vorlage, Brotkrumen und strukturierte Daten. */
export type GlobalSeitenArt =
  | "leistung"   // eine Leistung von FIAON Global (Service + Angebot)
  | "preise"     // Kosten, Ablauf, Vergleich, Fragen
  | "werkzeug"   // Paket-Finder
  | "zielgruppe" // für wen: Branche oder Unternehmensform
  | "land"       // aus Deutschland, aus der Schweiz
  | "staat"      // US-Bundesstaat
  | "wissen"     // Ratgeber (Article)
  | "hub"        // Übersicht „Wissen“
  | "partner"    // Standorte und Partner
  | "feld";      // E-635: Leistungsseite der Unternehmensberatung (shared/fiaon-felder) — eigene Bauteile, Service ohne Preisangabe

/** Die Spalte im Business-Menü — das Menü selbst steht in shared/fiaon-global-menue.ts. */
export type { MenueGruppe } from "../fiaon-global-menue";

export interface GlobalQuelle { titel: string; url: string }

/**
 * Ein Eintrag im Baustein „verzeichnis“. Ohne eigene Angaben zeigt er die der Zielseite: Kopfzeile = auge, Titel = h1 + h1b,
 * Text = seo.beschreibung (verzeichnisEintragSicht in ./index.ts — dieselbe Ansicht für Browser und Vorab-HTML).
 * E-530 (25.11.2026): Eine Seite mit freigegebenem Wortlaut (die Personenseite /justin-schwarzott) setzt `titel` und
 * `text: null` (keine Textzeile) — sonst stünden fremde Sätze der Zielseiten auf ihr, die nie freigegeben wurden.
 */
export interface VerzeichnisEintrag {
  pfad: string;
  tag?: string;
  /** Eigener Titel statt h1 + h1b der Zielseite. */
  titel?: string;
  /** Eigener Text statt seo.beschreibung der Zielseite; null = keine Textzeile. */
  text?: string | null;
}

/** Die Bausteine einer Seite — jeder mit eigener Gestaltung in global-seite.tsx. */
export type GlobalBlock =
  /** Fließtext mit optionaler Aufzählung. */
  | { typ: "text"; id: string; h2: string; absaetze: string[]; punkte?: string[]; nach?: string }
  /** Etappen mit römischer Ziffer — Reihenfolge trägt Bedeutung. */
  | { typ: "etappen"; id: string; h2: string; lead?: string; etappen: { titel: string; dauer?: string; text: string }[] }
  /** Wer was tut: FIAON, Partner, Sie. */
  | { typ: "rollen"; id: string; h2: string; lead?: string; fiaon: string[]; partner: string[]; sie: string[] }
  /** Tabelle wie in einem Bericht — Zahlen rechtsbündig, Fußnoten darunter. */
  | { typ: "tabelle"; id: string; h2: string; lead?: string; kopf: string[]; zeilen: string[][]; hervor?: number; fuss?: string[];
      /** E-629: Zahlenliste mit kurzen Werten — am Telefon eine Zeile je Eintrag statt einer Karte. */ kompakt?: boolean }
  /** Karten im Raster. */
  | { typ: "karten"; id: string; h2: string; lead?: string; karten: { tag?: string; titel: string; text: string; pfad?: string }[]; spalten?: 2 | 3 }
  /** „Was Sie wissen müssen“ — die ehrlichen Grenzen, nie versteckt. */
  | { typ: "hinweis"; id: string; h2: string; lead?: string; punkte: string[] }
  /** Ein Satz, groß gesetzt. */
  | { typ: "zitat"; id: string; text: string; quelle?: string }
  /** Das eine Paket, das zu dieser Seite passt. */
  | { typ: "paket"; id: string; h2: string; lead?: string; paket: GlobalSchluessel }
  /** Alle vier Pakete kompakt. */
  | { typ: "pakete"; id: string; h2: string; lead?: string }
  /** London · Zürich · Miami. */
  | { typ: "standorte"; id: string; h2: string; lead?: string }
  /** Der Paket-Finder (Werkzeug). */
  | { typ: "finder"; id: string; h2: string; lead?: string }
  /** Verzeichnis von Seiten (Wissen, Fragen). */
  | { typ: "verzeichnis"; id: string; h2: string; lead?: string; eintraege: VerzeichnisEintrag[] }
  /** E-629 (23.12.2026): Vorteile und Nachteile nebeneinander — zwei Listen mit eigener Überschrift. */
  | { typ: "fuerwider"; id: string; h2: string; lead?: string; plus: { titel: string; punkte: string[] }; minus: { titel: string; punkte: string[] } }
  /** E-629: Karte, Filter und Tabelle aller 51 US-Staaten (Daten aus us-staaten/liste.ts). */
  | { typ: "staaten"; id: string; h2: string; lead?: string }
  /** E-629: Checkliste zum Mitnehmen (PDF) — Karte aus fiaon-global-checklisten-karte.ts. */
  | { typ: "checkliste"; id: string; h2: string; lead?: string; welche: ChecklistenId }
  /** E-634: Karte und Tabelle der 51 Staaten zum Verwenden mit Quelle (us-staaten/einbetten.ts). */
  | { typ: "einbetten"; id: string; h2: string; lead?: string }
  /** Fragen einer Gruppe — für die Seite „Fragen & Antworten“. */
  | { typ: "fragen"; id: string; h2: string; lead?: string; fragen: { f: string; a: string }[] }
  /**
   * E-439 (27.10.2026): fertiges HTML aus dem Markdown eines Redaktionsartikels (fiaon_ratgeber, bereich business).
   * NUR zur Laufzeit im Browser (global-seite.tsx → RedaktionsArtikel), nie im Register — dort gilt jeder Satz
   * einzeln geprüft und zweisprachig gleich gebaut.
   */
  | { typ: "html"; id: string; h2: string; html: string }
  /**
   * E-530 (25.11.2026): ein interaktives Werkzeug (Rechner, Prüfer) auf einer Ratgeberseite. Felder, Rechnung und
   * Ergebnistexte stehen im Modul shared/fiaon-global-seiten/werkzeuge/<rechner>.ts (DE und EN) — hier nur Überschrift,
   * Einleitung und Name/Beschreibung für den Datenblock (WebApplication). Beim Laden zeigt die Seite das Ergebnis der
   * festen Beispiel-Eingabe; dasselbe steht im Vorab-HTML (werkzeugAlsText).
   */
  | { typ: "werkzeug"; id: string; h2: string; lead?: string; rechner: WerkzeugKey; name: string; beschreibung: string };

export interface GlobalSeite {
  /** Adresse, z. B. /business/us-firmengruendung (englisch: /en/business/us-company-formation). */
  pfad: string;
  /**
   * Sprache der Seite (24.09.2026, E-234) — fehlt = Deutsch. Englische Seiten stehen in
   * shared/fiaon-global-seiten/en/, ihre Adresse kommt aus en-pfade.ts (GLOBAL_EN_PFADE),
   * die Schwester ist immer die deutsche Seite, aus der sie übersetzt ist.
   */
  sprache?: "de" | "en";
  /** Die Schwesterseite in der anderen Sprache (Pfad) — Grundlage für hreflang, Umschalter und Prüfstand. */
  schwester?: string;
  art: GlobalSeitenArt;
  /** <title> (Suchwort vorn, ≤ 60 Zeichen) und Meta-Description (120–155). */
  seo: { titel: string; beschreibung: string };
  /** Datum der letzten inhaltlichen Änderung. */
  stand: string;
  /** Tag der Erstveröffentlichung (Article: datePublished) — fehlt = 19.09.2026, Start des Registers (E-191). */
  erschienen?: string;
  /** Merkblatt-Nummer im Kopf, z. B. „FG · 01“. */
  kennung: string;
  /** Die Oberzeile über der H1. */
  auge: string;
  /** H1 — erste Zeile gerade, zweite kursiv (wie auf /business). */
  h1: string;
  h1b?: string;
  lead: string;
  /** Zwei bis drei Kennziffern unter dem Lead. */
  ziffern?: { wert: string; label: string }[];
  /** „Auf einen Blick“ — das Merkblatt rechts im Kopf. */
  blick: [string, string][];
  /** „Kurz beantwortet“ — zwei, drei Sätze, die die Suchfrage beantworten. */
  kurz: string;
  bloecke: GlobalBlock[];
  fragen: { f: string; a: string }[];
  /** Das Paket, auf das die Knöpfe zeigen (fehlt = Paketübersicht). */
  paket?: GlobalSchluessel;
  /** Die Seite spricht Privatpersonen an: Jeder Auftrags-Knopf öffnet /business/start?art=privat. */
  auftraggeber?: "privat";
  /** Weiterlesen — Pfade anderer Seiten. */
  weiter: string[];
  /** Quellen für Zahlen und Regeln Dritter. */
  quellen?: GlobalQuelle[];
  /** Schlussband. */
  schluss?: { a: string; b: string; text: string };
  /** Sitemap-Priorität (Standard nach Art). */
  prio?: number;
  /** E-635: Name der Leistung und ihr Feld (nur Art „feld“) — für den Service-Datenblock ohne Preis. */
  feld?: { name: string; gruppe: string };
}

/** Eine Anzeigen-Landingpage — nicht im Index, eine Handlung. */
export interface GlobalLandingpage {
  pfad: string;
  /** Die Seite, deren Inhalt sie verdichtet (Canonical-Ziel für Nutzer, nicht für Google). */
  quelle: string;
  seo: { titel: string; beschreibung: string };
  auge: string;
  h1: string;
  h1b?: string;
  lead: string;
  vorteile: string[];
  paket: GlobalSchluessel;
  fragen: { f: string; a: string }[];
}
