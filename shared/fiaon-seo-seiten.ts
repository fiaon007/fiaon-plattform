// ═══════════════════════════════════════════════════════════════════════════
// DER SEITENKOPF UND -KORPUS JEDER ÖFFENTLICHEN SEITE — eine Quelle (E-079)
// (02.09.2026)
//
// ── DER BEFUND, DER DIESE DATEI AUSGELÖST HAT ─────────────────────────────
// Onpage-Report vom 02.09.2026 (100 gecrawlte Seiten): Technik 72 %,
// Struktur 47 %, Inhalt 53 %. Die Ursache war in JEDEM Punkt dieselbe:
//   · 18 Seiten trugen den Titel und die Beschreibung der Startseite, weil
//     sie nach dem 25.08. gebaut wurden und in der Server-Tabelle fehlten.
//   · 45 Seiten hatten keine H1 und 44 „keinen auswertbaren Text" — weil das
//     ausgelieferte HTML nur <div id="root"></div> enthielt. Der Text kam
//     erst per JavaScript. Google rendert das (verzögert), der Report-Crawler
//     nicht, Bing kaum, KI-Suchen (Perplexity, ChatGPT-Suche) gar nicht.
//   · 90 Seiten hatten „sehr wenige interne Links" — aus demselben Grund:
//     Navigation und Fußzeile existierten nur nach dem Rendern.
//
// ── WAS DIESE DATEI IST ───────────────────────────────────────────────────
// Für jede öffentliche Seite: Titel (≤ 60 Zeichen), Beschreibung (≤ 155),
// H1, Einleitung, Abschnitte, Weiterlesen-Links, Brotkrumen, Stand.
// Der Server (server/lib/fiaon-seiten-seo.ts) rendert daraus den Kopf UND
// einen lesbaren Korpus in #root — React ersetzt ihn beim Start.
// Der Client (DunkleBuehne.Dunkel) setzt aus derselben Tabelle den
// Dokumenttitel, damit Server-HTML und gerendertes DOM denselben Titel
// tragen. Zwei Titel für eine Seite wären wieder derselbe Fehler.
//
// ── DIE DREI REGELN ───────────────────────────────────────────────────────
// 1. Der Korpus spiegelt die SICHTBARE Seite: H1, Einleitung und Abschnitte
//    stehen so auch auf der gerenderten Seite. Kein Text, den der Besucher
//    nicht zu sehen bekommt (Cloaking ist ein Abstrafungsgrund).
// 2. FAQ kommen NIE von Hand hierher, sondern aus shared/fiaon-seo-fragen.ts
//    (generiert aus den Seitendateien, scripts/seo-fragen-erzeugen.ts).
// 3. Wer eine Seite ändert, zieht diese Tabelle nach — wie beim Rundgang
//    (E-063). Die Prüfung: npx tsx scripts/seo-pruefen.ts
//
// Hausregeln: Sie-Form, keine „Beratung", keine „Garantie", kein
// Versprechen zu Karte oder Rahmen — „die Bank entscheidet".
// ═══════════════════════════════════════════════════════════════════════════
import { nachPunkt } from "./fiaon-saetze-teilen";
import { SEO_FRAGEN, SEO_GLOSSAR, SEO_GLOSSAR_EN, type SeoFrage } from "./fiaon-seo-fragen";
import { WORTE } from "./fiaon-felder/worte";
import { verzeichnisIn } from "./fiaon-felder/register-en";
import { FELD_UEBERSICHT, feldPfad } from "./fiaon-felder/pfade";

import { globalSchwester } from "./fiaon-global-pfade";
// E-510 (13.11.2026): die festen Sätze, die sechs Schritte und die Beträge des einen Mandats — geholt, nie getippt
// (shared/fiaon-global-saetze.ts bindet nur die Preisquelle und die Firmendaten ein: kein Kreis; Kopf und Fuß laden
// die Datei im Browser ohnehin). Vorher: GLOBAL_VERBUNDEN für den Abschnitt „Ein Ansprechpartner statt acht“ — den
// Abschnitt zeigt die Startseite seit E-510 nicht mehr.
import { SAETZE_BETRAEGE, SCHRITTE_KOPF, GELD_ZURUECK, satz, weitererSatz, beleg, sechsSchritte, type SatzSprache } from "./fiaon-global-saetze";
// E-509 (12.11.2026): die Preise des einen Produkts — aus dem Blatt ohne Importe (kein Kreis). Seit E-510 nur noch für den
// Abschnitt „Für Unternehmen: FIAON Global.“ der Privat-Seite /was-ist-fiaon; die Startseite holt ihre Beträge aus SAETZE_BETRAEGE.
import { VERKAUF_PREISE, verkaufEur } from "./fiaon-global-verkauf-preise";
// 24.09.2026 (E-240): Die Bonitätsauskunft ist ein Zusatzprodukt mit zwei
// Preisen (149 € einzeln, 74 € mit laufendem Paket; Unternehmen 349/199 €) —
// nicht „74 € einmalig", ohne Anrechnung auf ein Paket (die gab es nie), und in
// keinem Paket enthalten. Die Preise kommen aus der einen Quelle. Mitgezogen
// im selben Zug: keine Behauptung einer
// Prüfung durch Anwälte (kein Beleg, LEXR-Freigabe ausstehend) und keine
// Lieferfrist mit Zahl für die Auskunft (Wortwand, shared/fiaon-wortverbote.ts).
import {
  AUSKUNFT_KOSTENLOS_ANTWORT, AUSKUNFT_PREISE_CENTS, AUSWERTUNG_KEINE_AUSKUNFT_SATZ, AUSWERTUNG_SCHRITTE, AUSWERTUNG_UNTERZEILE,
  auskunfteienFuer, auskunfteienText, auskunftLeistung, euroText, type AuskunftLand,
} from "./fiaon-auskunft";
// 25.09.2026 (E-241): die Seitenfamilie /bonitaetsauskunft — Leistungszeit und Unternehmer-Satz
// wortgleich mit Bestellseite und Vertragsbestätigung.
import { AUSKUNFT_KEIN_WIDERRUF, auskunftLeistungszeit } from "./fiaon-auskunft-widerruf";
// 05.10.2026 (E-283): die AGB-Fassung und ihr Archiv unter /agb/<Fassung>.
import { AGB_FASSUNG, AGB_FRUEHERE_FASSUNGEN } from "./fiaon-vertrag-paket";
import { agbDatumLang } from "./fiaon-antrag-neu";
// 28.10.2026 (E-445): die Vertrauensseite „Ist FIAON seriös?“ — Abschnitte aus ihrer einen Quelle (sichtbar = Vorab-HTML).
// 29.10.2026 (E-459): ganz auf FIAON Global — hier nur der Kopf; den Korpus trägt der Server ein (server/lib/fiaon-global-seo.ts).
import { SERIOES_KOPF, SERIOES_PFAD, SERIOES_STAND, COMPANIES_HOUSE_URL } from "./fiaon-serioes";
// 08.12.2026 (E-557): Vorschaubild der Startseite von FIAON Global (E-461/E-510) für gemeinsame Seiten, die Global-Kunden
// geschickt bekommen (Termin mit Justin, Kontakt, Impressum, Datenschutz, Cookie-Einstellungen) — vorher das Privatkunden-Bild mit
// „Das Betriebssystem für Bonität“. Nicht: /agb (AGB des Privat-Produkts) und /termin bzw. /en/book-a-call (Privat-Startgespräch).
import { ogBusinessBild } from "./fiaon-og-business-regeln";
import { hotlinesSatz } from "./fiaon-firma";
// E-585 (18.12.2026): alle Hotlines aus EINER Quelle (shared/fiaon-firma.ts) statt der toten +41-Nummer.
const HOTLINES_DE = hotlinesSatz("de");
const HOTLINES_EN = hotlinesSatz("en");

const START_BILD = ogBusinessBild("/"), START_BILD_EN = ogBusinessBild("/en");
const START_BILD_DE: Pick<SeoSeite, "bild" | "bildAlt"> = START_BILD ? { bild: START_BILD.url, bildAlt: START_BILD.alt } : {};
const START_BILD_ENG: Pick<SeoSeite, "bild" | "bildAlt"> = START_BILD_EN ? { bild: START_BILD_EN.url, bildAlt: START_BILD_EN.alt } : {};
// E-530 (25.11.2026): die Personenseite des Gründers — hier nur der Kopf; Korpus, FAQ und Datenblock trägt der Server ein.
import { GRUENDER_KOPF, GRUENDER_PFAD, GRUENDER_STAND, GRUENDER_ERSCHIENEN } from "./fiaon-gruender";
// E-530 Korb A Teil 2 (25.11.2026): der Abschnitt „Nach Thema“ der Startseite — kleine Datei ohne Importe (lädt jeder Browser).
import { START_THEMEN, START_THEMEN_SICHTBAR, startThemenLinks, startThemenZeile } from "./fiaon-global-seiten/startseite-themen";

const AUSK_EINZELN = euroText(AUSKUNFT_PREISE_CENTS.privat.einzeln);
const AUSK_MIT_PAKET = euroText(AUSKUNFT_PREISE_CENTS.privat.mitAbo);
const AUSK_FIRMA_EINZELN = euroText(AUSKUNFT_PREISE_CENTS.firma.einzeln);
const AUSK_FIRMA_MIT_PAKET = euroText(AUSKUNFT_PREISE_CENTS.firma.mitAbo);
// 14.10.2026 (E-365): Das Produkt hinter 149/74 € ist die FIAON-Bonitätsauswertung (aus Ausweis und
// Kontoauszügen; keine Auskunft einer Auskunftei). Für NEUE Paketkunden ist sie enthalten — derselbe Satz
// wie BX_INKLUSIVE_NEU (client/src/i18n/bonitaetsauskunft-familie.ts; die Tabelle liest keine Client-Datei).
const AUSW_INKLUSIVE_NEU = "Für neue Paketkunden ist die Bonitätsauswertung im Paket enthalten — sie ist der Schritt vor dem Link unserer Partnerbank für Ihren Kartenantrag.";
/** Englische Schreibweise: „€149". */
const euroEn = (c: number) => `€${c / 100}`;
/** Die Auskunfteien eines Landes als Zeilen — wie die Liste „Bei wem wir anfragen" (E-241). */
const auskunfteienZeilen = (land: AuskunftLand) => auskunfteienFuer(land).map((a) => `${a.kurz}: ${a.name}, ${a.anschrift[1].replace(/^\d+\s*/, "")} — Datenkopie nach ${a.recht}`);

export const SEO_BASIS = "https://fiaon.com";
/** Vorschaubild der Business-Welt (FIAON Global, 1200 × 630) — deutsch und englisch (E-232). */
export const GLOBAL_BILD = `${SEO_BASIS}/og-global.jpg?v=2`;
export const GLOBAL_BILD_EN = `${SEO_BASIS}/og-global-en.jpg?v=2`;

export type SeoArt = "start" | "produkt" | "land" | "pfeiler" | "werkzeug" | "unternehmen" | "recht" | "intern";

export interface SeoAbschnitt {
  h2: string;
  text: string;
  /** Kurze Aufzählung unter dem Absatz — z. B. Schritte oder Hebel. */
  punkte?: string[];
  /**
   * 27.10.2026 (E-439): Eine echte Tabelle im Vorab-HTML (statt der flachen Punkte) — KI-Crawler und Bing führen
   * kein JavaScript aus und zitieren Tabellen am liebsten. Gibt es sie, rendert der Korpus sie statt `punkte`.
   */
  tabelle?: { kopf: string[]; zeilen: string[][]; fuss?: string[] };
  /**
   * 27.10.2026 (E-439): Verlinkte Einträge (Verzeichnisse) — im Vorab-HTML als <a href>, nicht nur als Text.
   * E-530 Korb A2 (A8): `zusatz` = die Zeile, die der Besucher unter dem Link sieht; der Vorrenderer schreibt sie hinter den
   * Link („Name – Zusatz“), der Linktext bleibt der Name. Neben einer Tabelle stehen die Links unter ihr (Werkzeug: Wege aus
   * dem Zitier-Kasten).
   */
  links?: { pfad: string; text: string; zusatz?: string }[];
  /** E-530 Korb A2 (A8): fester Anker des Abschnitts (<section id>) — beim Werkzeug #werkzeug / #tool, wie im Browser. */
  anker?: string;
}

export interface SeoSeite {
  pfad: string;
  art: SeoArt;
  /** <title>. Höchstens 60 Zeichen, das Suchwort vorn. */
  titel: string;
  /** Meta-Description. 120–155 Zeichen, ein Nutzen und ein Grund zu klicken. */
  beschreibung: string;
  /** Die sichtbare H1 der Seite (ohne Zeilenumbrüche). */
  h1: string;
  /** Der sichtbare Einleitungstext unter der H1. */
  lead: string;
  abschnitte?: SeoAbschnitt[];
  /** Pfade, auf die die Seite als „Weiterlesen" verweist. */
  weiter?: string[];
  /** Brotkrumen unterhalb der Startseite. */
  krumen?: { name: string; pfad: string }[];
  /** robots-Anweisung; leer = index,follow. */
  robots?: string;
  /** Canonical auf eine andere Seite (Dublette). */
  canonical?: string;
  /** Datum der letzten inhaltlichen Änderung (Sitemap lastmod). */
  stand: string;
  /** Tag der Erstveröffentlichung — Article: datePublished (fehlt = stand). */
  erschienen?: string;
  /** Sitemap-Priorität 0.1–1.0. */
  prio: number;
  /** Name des Werkzeugs → WebApplication-Markup. */
  werkzeug?: string;
  /**
   * E-530 (25.11.2026): Werkzeuge IN einer Seite (Baustein „werkzeug“ der Global-Ratgeber) — je eines ein
   * WebApplication-Knoten mit @id <url>#<id>, den der Article über hasPart nennt (server/lib/fiaon-seiten-seo.ts).
   */
  werkzeuge?: { id: string; name: string; beschreibung: string }[];
  /** Bild für Open Graph, falls die Seite ein eigenes hat. */
  bild?: string;
  /** 27.10.2026 (E-439): Quellen Dritter — im Vorab-HTML als verlinkte Liste (sonst nur per JavaScript sichtbar). */
  quellen?: { titel: string; url: string }[];
  /** Alternativtext zum Vorschaubild (E-439) — fehlt = Titel der Seite, nie der Werbesatz aus index.html. */
  bildAlt?: string;
  /**
   * E-530 (25.11.2026): Ein Porträt, das die Seite sichtbar zeigt (Personenseite) — im Vorab-HTML als <figure> mit dem
   * Hinweis am Bild (KI-Kennzeichnung), derselbe wie auf der gerenderten Seite.
   */
  portraet?: { src: string; alt: string; hinweis: string; breite: number; hoehe: number };
  /** Die Seite hat einen eigenen Vorrenderer (Ratgeber) — Tabelle liefert nur Titel/Beschreibung für den Client. */
  eigenerVorrenderer?: boolean;
  // ── Zweisprachigkeit (02.09.2026, shared/fiaon-sprache.ts) ──────────────
  /** Sprache des Eintrags — fehlt = Deutsch. Englische Einträge entstehen unten aus `en`. */
  sprache?: "de" | "en";
  /** Die Schwesterseite in der anderen Sprache (Pfad) — Grundlage für hreflang und den Umschalter. */
  schwester?: string;
  /** Die englische Fassung dieser Seite: eigener Pfad unter /en, eigener Kopf und Korpus. Britisches Englisch. */
  en?: SeoEnglisch;
  /** Unterseite von FIAON Global (shared/fiaon-global-seiten) — steuert Service- und Angebotsmarkup. */
  global?: "leistung" | "preise" | "werkzeug" | "zielgruppe" | "land" | "staat" | "wissen" | "hub" | "partner" | "feld";
  /** E-635: Leistungsseite der Unternehmensberatung — Name der Leistung und ihr Feld für den Service-Datenblock OHNE Preis. */
  dienst?: { name: string; gruppe: string };
}

export interface SeoEnglisch {
  /** Adresse unter /en — z. B. /en/pricing. */
  pfad: string;
  titel: string;
  beschreibung: string;
  h1: string;
  lead: string;
  abschnitte?: SeoAbschnitt[];
  /** Weiterlesen-Ziele (deutsche Pfade — der Renderer nimmt die englische Schwester, wo es sie gibt). */
  weiter?: string[];
  krumen?: { name: string; pfad: string }[];
  /** Eigenes Vorschaubild der englischen Fassung (sonst das der deutschen). */
  bild?: string;
  /** 08.12.2026 (E-557): Alternativtext zum englischen Vorschaubild — fehlt = wie bisher (Regel in seitenHtml). */
  bildAlt?: string;
}

// ── Die Navigation und die Fußzeile, wie sie auf der gerenderten Seite stehen.
// Sie werden im Vorrendering mitgeliefert, damit jede Seite von jeder Seite
// aus erreichbar ist — auch für einen Crawler, der kein JavaScript ausführt.
// 29.10.2026 (E-461): Die Startseite der Privatkunden ist /privat; fiaon.com/ ist FIAON Global („Business“).
export const SEO_NAV: [string, string][] = [
  ["/privat", "Startseite"],
  ["/was-ist-fiaon", "Was ist FIAON"],
  ["/privatkunden", "Privatkunden"],
  // 25.09.2026 (E-241): wie GlassNav — der Menüpunkt führt auf die Übersicht der Seitenfamilie.
  ["/bonitaetsauskunft", "Bonitätsauskunft"],
  ["/", "Business"],
  ["/ratgeber", "Ratgeber"],
  ["/werkzeuge", "Kostenlose Werkzeuge"],
  ["/preise", "Preise & Pakete"],
  ["/kontakt", "Kontakt & Support"],
  ["/termin", "Startgespräch buchen"],
  ["/hilfe", "Hilfe-Center"],
];

export const SEO_FUSS: { titel: string; links: [string, string][] }[] = [
  { titel: "Wissen", links: [
    ["/schufa-eintrag-loeschen", "SCHUFA-Eintrag löschen"],
    ["/bonitaet-verbessern", "Bonität verbessern"],
    ["/kredit-ohne-schufa", "Kredit ohne SCHUFA — die Wahrheit"],
    ["/auskunfteien", "Auskunfteien im Vergleich"],
    ["/schufa-score-verstehen", "SCHUFA-Score verstehen"],
    ["/bonitaetsauskunft-beantragen", "Bonitätsauskunft beantragen"],
    ["/inkasso-brief-erhalten", "Inkasso-Brief erhalten?"],
    ["/eintrag-verjaehrung", "Eintrag & Verjährung"],
    ["/girokonto-trotz-negativer-bonitaet", "Girokonto trotz negativer Bonität"],
    ["/ratenzahlung-und-bonitaet", "Ratenzahlung & Bonität"],
    ["/selbstauskunft-checkliste", "Selbstauskunft-Checkliste"],
    ["/schufa-neutral-anfragen", "SCHUFA-neutral anfragen"],
    ["/glossar-bonitaet", "Bonitäts-Glossar A–Z"],
  ] },
  { titel: "Plattform", links: [
    ["/privat", "Startseite"],
    ["/ratgeber", "Ratgeber"],
    ["/werkzeuge", "Kostenlose Werkzeuge"],
    ["/preise", "Preise & Pakete"],
    ["/kreditkarte", "Kreditkarte trotz Eintrag"],
    ["/partnerbank-dkb", "Konto & Karte mit der DKB"],
    ["/privatkunden", "Privatkunden"],
    ["/", "Business"],
    ["/oesterreich", "FIAON in Österreich"],
    ["/schweiz", "FIAON in der Schweiz"],
  ] },
  { titel: "Unternehmen", links: [
    ["/ueber-uns", "Über FIAON"],
    ["/was-ist-fiaon", "Was ist FIAON"],
    ["/fiaon-erfahrungen", "So arbeitet FIAON"],
    ["/ist-fiaon-serioes", "Ist FIAON seriös? Die Fakten"],
    ["/vergleich", "Anwalt, App, selbst – oder FIAON?"],
    ["/transparenz", "Transparenzbericht"],
    ["/status", "Status"],
    ["/sicherheit", "Datenschutz & Sicherheit"],
    ["/team", "Team"],
    ["/karriere", "Karriere"],
    ["/partner", "Partner"],
    ["/partnernetzwerk", "Partner-Netzwerk"],
    ["/business/presse", "Presse"],
    ["/investoren", "Investoren"],
    ["/kontakt", "Kontakt & Support"],
    ["/termin", "Startgespräch buchen"],
    ["/hilfe", "Hilfe-Center"],
  ] },
  { titel: "Rechtliches", links: [
    ["/impressum", "Impressum"],
    ["/privacy", "Datenschutzerklärung"],
    ["/agb", "Allgemeine Geschäftsbedingungen (AGB)"],
    ["/widerrufsbelehrung", "Widerrufsbelehrung"],
  ] },
];

/** Die zwanzig Werkzeuge, wie sie auf /werkzeuge stehen. */
export const SEO_WERKZEUGE: { pfad: string; name: string; frage: string; satz: string }[] = [
  { pfad: "/werkzeuge/selbstauskunft", name: "Datenkopie anfordern", frage: "Was steht über mich in den Auskunfteien?", satz: "Erzeugt das fertige Schreiben nach Art. 15 DSGVO — für SCHUFA, KSV und CRIF, kostenlos statt Bezahl-Abo." },
  { pfad: "/werkzeuge/eintrag-pruefen", name: "Ist mein Eintrag angreifbar?", frage: "Kann dieser Eintrag gelöscht werden?", satz: "Fünf Fragen, eine ehrliche Einschätzung nach § 37a BDSG und der Rechtsprechung." },
  { pfad: "/werkzeuge/loeschfrist", name: "Löschfrist-Rechner", frage: "Wann ist mein Eintrag von selbst weg?", satz: "Taggenaues Löschdatum — mit 100-Tage-Regel und Sechs-Monats-Frist nach Insolvenz." },
  { pfad: "/werkzeuge/verjaehrung", name: "Verjährungs-Prüfer", frage: "Muss ich diese alte Forderung noch zahlen?", satz: "Prüft die regelmäßige Verjährung und was sie unterbricht." },
  { pfad: "/werkzeuge/inkassokosten", name: "Inkassokosten-Prüfer", frage: "Darf das Inkasso so viel verlangen?", satz: "Vergleicht die Forderung mit den gesetzlichen Obergrenzen." },
  { pfad: "/werkzeuge/kreditrechner", name: "Kreditrechner", frage: "Was kostet dieser Kredit wirklich?", satz: "Monatsrate, Gesamtkosten, Tilgungsplan — und die Rate beim Zwei-Drittel-Zins." },
  { pfad: "/werkzeuge/umschuldung", name: "Umschuldungsrechner", frage: "Weiterzahlen oder zusammenlegen?", satz: "Alte Kredite und Dispo gegen ein neues Angebot gerechnet — mit Vorfälligkeitsentschädigung." },
  { pfad: "/werkzeuge/schulden-check", name: "Schulden-Check", frage: "Wie ernst ist meine Lage?", satz: "Schuldenquote und freies Einkommen — mit ehrlicher Ampel und den nächsten Schritten." },
  { pfad: "/werkzeuge/spielraum", name: "Spielraum-Rechner", frage: "Wie viel Rate trage ich?", satz: "Haushaltsrechnung, wie eine Bank sie ansetzt." },
  { pfad: "/werkzeuge/karten-check", name: "Karten-Check", frage: "Welche Kreditkarte ist realistisch?", satz: "Debit, Prepaid oder echter Rahmen — was heute geht und was den nächsten Schritt öffnet." },
  // 02.09.2026 (E-080): zehn weitere.
  { pfad: "/werkzeuge/widerspruch", name: "Löschantrag & Widerspruch", frage: "Wie bekomme ich den Eintrag weg?", satz: "Grund wählen, Eckdaten eintragen — zwei fertige Schreiben an Auskunftei und Gläubiger (Art. 17 DSGVO, § 37a BDSG)." },
  { pfad: "/werkzeuge/mahnbescheid", name: "Mahnbescheid-Fristenrechner", frage: "Bis wann muss ich widersprechen?", satz: "Zustelldatum eingeben — der letzte Tag für Widerspruch oder Einspruch, taggenau mit Feiertagen." },
  { pfad: "/werkzeuge/inkasso-antwort", name: "Inkasso-Antwortbrief", frage: "Was antworte ich dem Inkasso?", satz: "Bestreiten, Nachweise nach § 13a RDG verlangen, Kosten zurückweisen oder Verjährung einwenden — als Brief." },
  { pfad: "/werkzeuge/mahngebuehren", name: "Mahngebühren-Prüfer", frage: "Darf die Mahnung so viel kosten?", satz: "Rechnet nach, was ein Gläubiger für Mahnungen verlangen darf — und formuliert die Zurückweisung." },
  { pfad: "/werkzeuge/ratenplan", name: "Ratenplan-Rechner", frage: "Welche Rate nimmt der Gläubiger an?", satz: "Aus Forderung und Spielraum die Rate, die hält — mit dem Angebotsschreiben inklusive Zins- und Meldeverzicht." },
  { pfad: "/werkzeuge/schuldenplan", name: "Schuldenfrei-Plan", frage: "In welcher Reihenfolge werde ich schuldenfrei?", satz: "Lawine oder Schneeball, Monat für Monat simuliert — Datum, Zinsen, Reihenfolge." },
  { pfad: "/werkzeuge/dispo-rechner", name: "Dispo-Rechner", frage: "Was kostet mein Dauer-Dispo?", satz: "Zinsen im Jahr, Ratenkredit zur Ablösung, Abbau in festen Raten — drei Wege nebeneinander." },
  { pfad: "/werkzeuge/pfaendungsrechner", name: "Pfändungsrechner 2026", frage: "Was bleibt mir bei einer Pfändung?", satz: "Freibetrag nach § 850c ZPO und P-Konto-Schutz — Werte ab 1. Juli 2026." },
  { pfad: "/werkzeuge/basiskonto", name: "Basiskonto-Helfer", frage: "Basiskonto abgelehnt oder keine Antwort?", satz: "Zehn-Tage-Frist, zulässige Ablehnungsgründe, Erinnerung an die Bank und der Weg zur BaFin." },
  { pfad: "/werkzeuge/kartenkosten", name: "Kartenkosten-Vergleich", frage: "Kaution, Prepaid oder Debit?", satz: "Drei Kartenwege auf drei Jahre gerechnet — inklusive der Kaution, die stillliegt." },
];

/** Die zwanzig Werkzeuge auf Englisch (02.09.2026) — gleicher Pfad wie deutsch; die Schwester liefert schwesterPfad(). */
export const SEO_WERKZEUGE_EN: { pfad: string; name: string; frage: string; satz: string }[] = [
  { pfad: "/werkzeuge/selbstauskunft", name: "Request your data copy", frage: "What do the credit bureaus hold about me?", satz: "Generates the finished letter under Article 15 GDPR — for SCHUFA, KSV and CRIF, free instead of a paid subscription." },
  { pfad: "/werkzeuge/eintrag-pruefen", name: "Can my entry be challenged?", frage: "Can this entry be deleted?", satz: "Five questions, one honest assessment under Section 37a BDSG and case law." },
  { pfad: "/werkzeuge/loeschfrist", name: "Deletion deadline calculator", frage: "When is my entry gone by itself?", satz: "Deletion date to the day — with the 100-day rule and the six-month period after insolvency." },
  { pfad: "/werkzeuge/verjaehrung", name: "Limitation check", frage: "Do I still have to pay this old claim?", satz: "Checks the regular limitation period and what interrupts it." },
  { pfad: "/werkzeuge/inkassokosten", name: "Debt collection cost checker", frage: "May the debt collector demand that much?", satz: "Compares the claim with the statutory caps." },
  { pfad: "/werkzeuge/kreditrechner", name: "Loan calculator", frage: "What does this loan really cost?", satz: "Monthly instalment, total cost, repayment schedule — and the instalment at the two-thirds rate." },
  { pfad: "/werkzeuge/umschuldung", name: "Debt consolidation calculator", frage: "Keep paying or consolidate?", satz: "Old loans and overdraft calculated against a new offer — with the early repayment fee." },
  { pfad: "/werkzeuge/schulden-check", name: "Debt check", frage: "How serious is my situation?", satz: "Debt ratio and free income — with an honest traffic light and the next steps." },
  { pfad: "/werkzeuge/spielraum", name: "Monthly headroom calculator", frage: "How much instalment can I carry?", satz: "A household calculation the way a bank does it." },
  { pfad: "/werkzeuge/karten-check", name: "Card check", frage: "Which credit card is realistic?", satz: "Debit, prepaid or a real limit — what works today and what opens the next step." },
  { pfad: "/werkzeuge/widerspruch", name: "Deletion request & objection", frage: "How do I get the entry removed?", satz: "Choose the reason, enter the key facts — two finished letters to the credit bureau and the creditor (Article 17 GDPR, Section 37a BDSG)." },
  { pfad: "/werkzeuge/mahnbescheid", name: "Court payment order deadline calculator", frage: "By when do I have to object?", satz: "Enter the date of service — the last day for objection, to the day including public holidays." },
  { pfad: "/werkzeuge/inkasso-antwort", name: "Reply to the debt collector", frage: "What do I reply to the debt collector?", satz: "Dispute, demand evidence under Section 13a RDG, reject costs or plead limitation — as a letter." },
  { pfad: "/werkzeuge/mahngebuehren", name: "Reminder fee checker", frage: "May the reminder cost that much?", satz: "Recalculates what a creditor may charge for reminders — and drafts the rejection." },
  { pfad: "/werkzeuge/ratenplan", name: "Instalment plan calculator", frage: "Which instalment will the creditor accept?", satz: "From claim and headroom the instalment that holds — with the offer letter including waiver of interest and reporting." },
  { pfad: "/werkzeuge/schuldenplan", name: "Debt-free plan", frage: "In which order do I become debt-free?", satz: "Avalanche or snowball, simulated month by month — date, interest, order." },
  { pfad: "/werkzeuge/dispo-rechner", name: "Overdraft calculator", frage: "What does my permanent overdraft cost?", satz: "Interest per year, an instalment loan to pay it off, reduction in fixed instalments — three routes side by side." },
  { pfad: "/werkzeuge/pfaendungsrechner", name: "Attachment calculator 2026", frage: "What is left to me in an attachment?", satz: "Exempt amount under Section 850c ZPO and P-Konto protection — values from 1 July 2026." },
  { pfad: "/werkzeuge/basiskonto", name: "Basic account helper", frage: "Basic account refused or no reply?", satz: "Ten-day deadline, permissible grounds for refusal, reminder to the bank and the route to BaFin." },
  { pfad: "/werkzeuge/kartenkosten", name: "Card cost comparison", frage: "Deposit, prepaid or debit?", satz: "Three card routes calculated over three years — including the deposit that sits idle." },
];

const PFEILER = "2026-09-02";

// ═════════════════════════════════════════════════════════════════════════
// DIE STARTSEITE fiaon.com/ (FIAON Global) — DER VORAB-TEXT, WORTGLEICH MIT DER SEITE (E-510, 13.11.2026)
//
// Die Wahrheit steht in shared/fiaon-global-verkauf.ts (VERKAUF_TEXTE.de / .en), die Reihenfolge der Abschnitte in
// client/src/pages/site/business.tsx. Jede H2 hier steht so auf der Seite (scripts/pruef-global-seiten.ts, Abschnitt 8,
// vergleicht sie), und hier steht kein Satz, den die Seite nicht zeigt.
//
// WARUM NICHT EINFACH VERKAUF_TEXTE EINBINDEN? Diese Tabelle lädt der Browser auf JEDER Seite (Titel, Sprachumschalter).
// Mit VERKAUF_TEXTE käme der Vertragsmotor mit (rund 1 MB Quelltext) — auch auf den Privat-Seiten und auf /start.
// Deshalb:
//   · Feste Sätze (S1 bis S17), die sechs Schritte, Geld zurück und jeder Betrag kommen aus shared/fiaon-global-saetze.ts
//     — geholt, nie getippt. Diese Datei laden Kopf und Fuß im Browser ohnehin.
//   · Die Sätze, die NUR in VERKAUF_TEXTE (und im Wörterbuch client/src/i18n/global.ts) stehen, stehen in START_WORT
//     wortgleich — das Feld dort steht jeweils als Kommentar daneben. Wer dort einen Satz ändert, ändert ihn hier mit.
//     Titel und Beschreibung vergleicht scripts/pruef-verkaufsmotor.ts, die H2 scripts/pruef-global-seiten.ts.
// Nicht im Vorab-Text: das Vertrauens-Band (keine Überschrift), die Formulare von Honorarrechner und Erstgespräch und der
// Schluss-Satz. Kein Wort zur Bürgschaft, kein Betrag ohne die beiden anderen Honorarzeilen.
// ═════════════════════════════════════════════════════════════════════════
const B = SAETZE_BETRAEGE;
/** Die Sätze eines festen Satzes einzeln (getrennt an „Punkt Leerzeichen“) — um einen Teil zu zeigen, ohne ihn neu zu tippen. */
const saetzeVon = nachPunkt;

interface StartWort {
  titel: string; beschreibung: string; h1: string; lead: string;
  blickH2: string; blick: [frage: string, antwort: string][];
  mandatH2: string; mandatLead: string; bereiche: [titel: string, zeile: string][];
  honorarLabel: string; honorarSatz: string; honorarFein: string;
  angebotH2: string; angebotLead: string; rahmenTitel: string;
  garantieNicht: string;
  wissenH2: string; wissen: string[];
  rolleH2: string; rolleTitel: [string, string, string, string]; rolleInstitut: string; rolleFinanzierung: string; rolleSteuern: string;
  gespraechH2: string; gespraech: string;
  fragenH2: string; fragenAlle: string;
}
const START_WORT: Record<SatzSprache, StartWort> = {
  de: {
    // VERKAUF_TEXTE.de.seo.titel · .seo.beschreibung
    titel: "US-Gesellschaft (LLC) gründen mit Betreuung — FIAON Global",
    beschreibung: "Internationale Unternehmensberatung in London: US-Gesellschaft (LLC) gründen, EIN und ITIN, US-Büro, vorbereitete Anträge. Ihr Honorar sehen Sie vorab.",
    // buehne.h1a + „. “ + buehne.h1b + buehne.h1c · buehne.lead (E-542: das Suchwort klein vorn in der Überschrift, dann die
    // zwei Zeilen der Überfahrt; vorher „US-Gesellschaft gründen. In einem Mandat.“)
    h1: "US-Gesellschaft gründen · mit aktiver Betreuung. Von hier aus. Ihre Firma in den USA.",
    lead: "Sie wählen den Bundesstaat. Wir gründen Ihre Gesellschaft – sie gehört allein Ihnen.",
    // blick.titel · blick.punkte (Frage, Antwort) — die vier Antworten der 30-Sekunden-Probe
    blickH2: "Auf einen Blick",
    blick: [
      ["Was geschieht?", "Sie wählen den Bundesstaat. Wir gründen Ihre US-Gesellschaft, holen jede Unterlage ein und bereiten Ihre Anträge für Konten, auf Wunsch Kreditkarten und Finanzierung vor."],
      ["Was kostet es — und wann?", `${B.de.honorarAuftrag} mit Vertragsschluss. Mit der Absicherung Ihrer Finanzierung das Erfolgshonorar nach Ihrem Kapitalrahmen, mindestens ${B.de.erfolgMin}. Ab dem zweiten Jahr auf Wunsch die Jahresbetreuung für ${B.de.jahresbetreuung} im Jahr. Alle Beträge sind Endpreise und stehen auf Ihrer Prüfungsseite, bevor Sie unterzeichnen.`],
      ["Was tue ich selbst?", "Sie wählen Bundesstaat, Namen und Kapitalrahmen, laden Ihren Reisepass hoch und unterzeichnen die Unterlagen, die wir Ihnen unterschriftsreif vorlegen. Die Anträge bei Instituten stellen Sie selbst; wir bereiten sie vollständig vor."],
      ["Gibt es eine Erstattung?", "Ja, nach Ziffer 4 Ihres Vertrags: Kommt die Auszahlung Ihrer Finanzierung nicht binnen acht Wochen ab Vertragsschluss, erstatten wir Ihnen alles, was Sie an uns gezahlt haben. Wartezeiten bei Behörden und auf Ihre Unterlagen zählen nicht mit. Für Konten und Karten gilt das nicht."],
    ],
    // produkt.h2a + produkt.h2b · produkt.lead · produkt.bereiche (titel, zeile)
    mandatH2: "Ihre US-LLC: ein Mandat, acht Bereiche.",
    mandatLead: "Ein Mandat, ein Vertrag, ein Ansprechpartner. Wir legen Ihnen jede Unterlage unterschriftsreif vor.",
    bereiche: [
      ["Gründung", "Sie wählen den Bundesstaat — Delaware, Florida oder Wyoming. Wir gründen Ihre Gesellschaft (LLC), melden sie an und dokumentieren die Gründung."],
      ["Steuernummern", "Wir beantragen die EIN Ihrer Gesellschaft und, nach unserem ITIN-Check, Ihre ITIN."],
      ["Ihr US-Büro", "Registered Agent, Geschäftsadresse und Telefonnummer in den USA. Im ersten Jahr enthalten."],
      ["Recht", "Operating Agreement und Gründungsunterlagen Ihrer Gesellschaft. Rechtsfragen liegen bei Partner-Anwälten aus unserem Partnernetz."],
      ["Steuern", "Die erste jährliche US-Meldung Ihrer Gesellschaft. Steuerfragen liegen bei US-Steuerberatern (CPA) aus unserem Partnernetz."],
      ["Konten und Karten", "Wir bereiten jeden Antrag vollständig vor, Sie stellen ihn. Kreditkarten auf Wunsch, ohne zusätzliches Honorar von FIAON."],
      ["Finanzierung", "Sie wählen den Kapitalrahmen. Wir bereiten jeden Antrag vor und begleiten Ihre Gesellschaft auf dem Weg zur Finanzierung."],
      ["Pflichten und Fristen", "Pflichtenkalender und erste Jahresmeldung beim Bundesstaat. Ab dem zweiten Jahr auf Wunsch: Jahresbetreuung."],
    ],
    // produkt.preisLabel · produkt.preisSatz · produkt.preisFein — das Honorar vollständig: mit Vertragsschluss, mit der Eintragung, ab dem zweiten Jahr
    honorarLabel: "Mit Vertragsschluss",
    honorarSatz: "Gründung mit aktiver Betreuung im ersten Jahr. Staatsgebühr und eine etwaige Umsatzsteuer sind enthalten.",
    honorarFein: `Mit der Absicherung Ihrer Finanzierung wird das Erfolgshonorar fällig; es richtet sich nach Ihrem Kapitalrahmen und beträgt mindestens ${B.de.erfolgMin}. Ab dem zweiten Jahr auf Wunsch: Jahresbetreuung für ${B.de.jahresbetreuung} im Jahr. Alle Beträge sind Endpreise.`,
    // konfig.h2a + konfig.h2b · konfig.leadA (der Satz, der für jeden Besucher gilt) · buehne.kapitalTitel
    angebotH2: "Ihre Prüfung für die US-Gesellschaft.",
    angebotLead: "Sie wählen Ihre Schwerpunkte und Ihren Kapitalrahmen. Der Honorarrechner zeigt Ihr Honorar vollständig: mit Vertragsschluss, mit der Absicherung Ihrer Finanzierung und ab dem zweiten Jahr.",
    rahmenTitel: "Ihr Kapitalrahmen",
    // garantie.text, zweiter Satz (der erste ist S7)
    garantieNicht: "Für Konten und Karten gilt das nicht.",
    // GLOBAL_WOERTER.de.wissenTitel (client/src/i18n/global.ts) · GLOBAL_PFLICHTHINWEIS.de (shared/fiaon-global.ts)
    wissenH2: "Ihre Pflichten als Inhaber",
    wissen: [
      "Eine US-Gesellschaft, die aus Deutschland, Österreich oder der Schweiz geführt wird, bleibt dort steuerpflichtig. In Deutschland ist die Gründung dem Finanzamt zu melden (§ 138 AO); in Österreich und der Schweiz gelten eigene Regeln.",
      "In den USA gelten jährliche Meldepflichten, auch ohne Umsatz (Form 5472 mit Form 1120), dazu Staatsgebühren und die Kosten des Registered Agent.",
      "US-Firmenkarten setzen in der Regel die persönliche Haftung des Inhabers voraus.",
    ],
    // rolle.h2 · rolle.punkte (titel) · der Schluss-Satz von „Keine Bank“
    rolleH2: "Was FIAON für Sie tut.",
    rolleTitel: ["Ihr Konto", "Ihre Finanzierung", "Ihre Steuern", "Recht und Steuern"],
    rolleInstitut: "Wir bereiten jeden Antrag bei Instituten vollständig vor; Sie stellen ihn selbst. Jede Unterlage legen wir Ihnen unterschriftsreif vor.",
    // rolle.punkte[1], zweiter Satz (der erste ist S8) · rolle.punkte[2], erster Satz (der zweite ist S10)
    rolleFinanzierung: "Über jedes Finanzierungsangebot entscheidet Ihre Gesellschaft allein.",
    rolleSteuern: "Die erste jährliche US-Meldung ist im ersten Jahr enthalten.",
    // GLOBAL_WOERTER.de.gespraechH2 · GLOBAL_GESPRAECH_WOERTER.de.mitWemZusatz
    gespraechH2: "Ihr Erstgespräch.",
    gespraech: "Dreißig Minuten am Telefon — wir rufen Sie zur gewählten Zeit an.",
    // GLOBAL_WOERTER.de.fragenH2 · .fragenAlle (der Verweis unter der Überschrift)
    fragenH2: "Fragen zur Gründung Ihrer US-Gesellschaft.",
    fragenAlle: "Alle Fragen und Antworten zur US-Gesellschaft",
  },
  en: {
    titel: "US LLC formation with ongoing administration — FIAON Global",
    beschreibung: "International business consultancy in London: US LLC formation, EIN and ITIN, US office and prepared applications. Your fees are set out before you sign.",
    h1: "Form your US company · with ongoing administration. From here. Your company in the US.",
    lead: "You choose the state. We form your company — it belongs to you alone.",
    blickH2: "At a glance",
    blick: [
      ["What happens?", "You choose the state. We form your US company, assemble every document and prepare your applications for accounts, credit cards on request and financing."],
      ["What does it cost — and when?", `${B.en.honorarAuftrag} on engagement. On provision of security for your financing, the success fee set by your funding target — at least ${B.en.erfolgMin}. From the second year, on request, annual administration for ${B.en.jahresbetreuung} a year. All fees are stated in full on your assessment page before you sign.`],
      ["What do I do myself?", "You choose the state, the name and your funding target, upload your passport and sign the documents we present ready for your signature. You submit the applications to the institutions yourself; we prepare them in full."],
      ["Is there a refund?", "Yes, under clause 4 of your agreement: if the financing has not been disbursed within eight weeks of your engagement, we refund everything you have paid to us. Waiting times at authorities and for your documents are not counted. This does not apply to accounts and cards."],
    ],
    mandatH2: "Your US LLC: one engagement, eight areas.",
    mandatLead: "One engagement, one agreement, one dedicated contact. We present every document ready for your signature.",
    bereiche: [
      ["Formation", "You choose the state — Delaware, Florida or Wyoming. We form your company (LLC), file it with the state and document the formation."],
      ["Tax identification numbers", "We apply for your company’s EIN and, following our ITIN check, your ITIN."],
      ["Your US office", "Registered agent, business address and telephone number in the United States. Included in the first year."],
      ["Legal", "Operating agreement and formation documents for your company. Legal questions rest with partner lawyers from our partner network."],
      ["Tax", "The first annual US filing for your company. Tax questions rest with US certified public accountants (CPAs) from our partner network."],
      ["Accounts and cards", "We prepare every application in full; you submit it. Credit cards on request, at no additional fee from FIAON."],
      ["Financing", "You choose the funding target. We prepare each application and support your company on its way to financing."],
      ["Compliance", "Compliance calendar and the first annual report to the state. From the second year, on request: annual administration."],
    ],
    honorarLabel: "On engagement",
    honorarSatz: "Formation and administration in the first year. State fee and any VAT included.",
    honorarFein: `The success fee falls due on provision of security for your financing; it is set by your funding target and is at least ${B.en.erfolgMin}. From the second year, on request: annual administration for ${B.en.jahresbetreuung} a year. All fees are stated in full; nothing is added.`,
    angebotH2: "Your assessment for a US company.",
    angebotLead: "Choose your priorities and your funding target. The fee calculator sets out your fees in full: on engagement, on provision of security for your financing and from the second year.",
    rahmenTitel: "Your funding target",
    garantieNicht: "This does not apply to accounts and cards.",
    wissenH2: "Your duties as the owner",
    wissen: [
      "A US company that is managed from Germany, Austria or Switzerland remains taxable there. In Germany, its formation must be reported to the tax office (section 138 of the German Fiscal Code, AO); Austria and Switzerland have their own rules.",
      "Annual filing duties apply in the United States even without revenue (Form 5472 with Form 1120), along with state fees and the cost of the registered agent.",
      "US business credit cards generally require a personal guarantee from the owner.",
    ],
    rolleH2: "What FIAON does for you.",
    rolleTitel: ["Your account", "Your financing", "Your taxes", "Legal and tax"],
    rolleInstitut: "We prepare every application to an institution in full; you submit it yourself. We present every document ready for your signature.",
    rolleFinanzierung: "Your company alone decides on any financing offer.",
    rolleSteuern: "The first annual US filing is included in the first year.",
    gespraechH2: "Your initial call.",
    gespraech: "Thirty minutes by telephone — we call you at the time you choose.",
    fragenH2: "Questions about forming your US company.",
    fragenAlle: "All questions and answers about a US company",
  },
};

/**
 * Die Abschnitte der Startseite in der Reihenfolge der Seite: Mandat · Blick · Schritte · Angebot · Geld zurück · Pflichthinweise ·
 * Rolle · Erstgespräch · Fragen. E-542 (01.12.2026): Seit dem Hero „Die Überfahrt“ ist „Ein Mandat“ der zweite Akt direkt unter
 * dem Hero, „Auf einen Blick“ folgt darauf (vorher umgekehrt).
 */
function startAbschnitte(sp: SatzSprache): SeoAbschnitt[] {
  const W = START_WORT[sp];
  const s7 = saetzeVon(satz("S7", sp));
  // E-635 (23.12.2026): der Banner der Leistungen direkt unter dem Hero (client/src/components/felder/Banner.tsx) — Überschrift,
  // Zeilen und jede Leistung mit ihrem Link, wortgleich mit der Glas-Karte der Startseite (shared/fiaon-felder/worte.ts).
  const BT = WORTE[sp].banner; const vz = verzeichnisIn(sp);
  return [
    {
      h2: `${BT.h2a} ${BT.h2b}`,
      text: `${BT.label[0]}: ${BT.label[1].charAt(0).toLowerCase()}${BT.label[1].slice(1)}. ${BT.satz}`,
      links: [...[...vz.felder, ...vz.felderVon("branchen")].map((f) => ({ pfad: feldPfad(f.slug, sp), text: f.name, zusatz: f.zeile })), { pfad: feldPfad(FELD_UEBERSICHT, sp), text: BT.alle }],
    },
    {
      h2: W.mandatH2,
      text: `${W.mandatLead} ${W.honorarLabel}: ${B[sp].honorarAuftrag}. ${W.honorarSatz} ${W.honorarFein}`,
      punkte: W.bereiche.map(([titel, zeile]) => `${titel}: ${zeile}`),
    },
    { h2: W.blickH2, text: "", punkte: W.blick.map(([frage, antwort]) => `${frage} ${antwort}`) },
    // Die sechs Schritte: Satz und Bedingung stehen nie getrennt (Leitfaden 2.1).
    { h2: SCHRITTE_KOPF[sp].h2, text: SCHRITTE_KOPF[sp].lead, punkte: sechsSchritte(sp).schritte.map((x) => `${x.titel}: ${x.satz} ${x.bedingung}`) },
    // Der Honorarrechner: die Spanne des Kapitalrahmens nie ohne S9 und den Miami-Satz, dazu S1 (wie am Regler).
    { h2: W.angebotH2, text: `${W.angebotLead} ${W.rahmenTitel}: ${B[sp].rahmen}. ${satz("S9", sp)} ${weitererSatz("MIAMI", sp)} ${satz("S1", sp)}` },
    // Geld zurück: Kurz-Form (S7, erster Satz), die Mittel-Form in drei Zeilen, darunter Ziffer 4 und das Institut (S7, zweiter Satz).
    { h2: `${GELD_ZURUECK[sp].name}.`, text: `${s7[0]} ${W.garantieNicht}`, punkte: [...GELD_ZURUECK[sp].mittel, ...s7.slice(1)] },
    { h2: W.wissenH2, text: "", punkte: [...W.wissen] },
    {
      h2: W.rolleH2,
      text: weitererSatz("POSITIONIERUNG", sp),
      punkte: [
        `${W.rolleTitel[0]}: ${beleg("keinZugriff", sp)} ${W.rolleInstitut}`,
        `${W.rolleTitel[1]}: ${saetzeVon(satz("S8", sp))[1]} ${W.rolleFinanzierung}`,
        `${W.rolleTitel[2]}: ${W.rolleSteuern} ${satz("S10", sp)}`,
        `${W.rolleTitel[3]}: ${weitererSatz("ROLLEN", sp)}`,
      ],
    },
    // E-530 Korb A Teil 2 (25.11.2026, A7a): „Nach Thema“ — zwölf Fachseiten mit eigenem Ankertext, wortgleich mit der Seite
    // (dieselbe Quelle wie client/src/components/site/global/GlobalThemen.tsx; steht dort vor dem Erstgespräch). Der Text nennt
    // Augenzeile und die beiden Gruppentitel, die der Besucher über den Links sieht (Regel 1: der Korpus zeigt, was die Seite zeigt).
    // 23.12.2026: ausgeschaltet, solange die Startseite neu gewählt wird (START_THEMEN_SICHTBAR) — dann fehlt er auch hier.
    ...(START_THEMEN_SICHTBAR ? [{ h2: START_THEMEN[sp].h2, text: startThemenZeile(sp), links: startThemenLinks(sp) }] : []),
    { h2: W.gespraechH2, text: W.gespraech },
    // Die Fragen selbst hängt der Vorrenderer aus shared/fiaon-seo-fragen.ts an (Regel 2) — hier Überschrift und Verweis der Seite.
    { h2: W.fragenH2, text: "", links: [{ pfad: "/business/fragen", text: W.fragenAlle }] },
  ];
}

export const SEO_SEITEN: Record<string, SeoSeite> = {
  // ═════════════════════════════════════════════════════════════════════════
  // START UND PRODUKT
  // ═════════════════════════════════════════════════════════════════════════
  // 29.10.2026 (E-461): Die Startseite der Privatkunden — bis heute fiaon.com/ und /en. Justin: „wenn man fiaon.com
  // aufmacht sollte Business kommen nicht mehr Privat, wir tauschen es quasi aus“. Inhalt unverändert, nur die Adresse
  // (/privat, englisch /en/private); fiaon.com/ trägt seither den Eintrag von FIAON Global (unten).
  "/privat": {
    pfad: "/privat", art: "start", stand: "2026-10-29", prio: 0.9,
    titel: "Bonität verstehen, Einträge löschen, Karte — FIAON",
    beschreibung: "FIAON zeigt Ihre Bonität aus Sicht einer Bank, erklärt jeden Eintrag Ihrer Datenkopie, versendet geprüfte Schreiben und öffnet die Tür zu Konto und Karte.",
    h1: "Das Betriebssystem für Bonität.",
    lead: "FIAON zeigt Ihnen, was SCHUFA, KSV und CRIF über Sie wissen, und repariert es mit Ihnen – für Deutschland, Österreich und die Schweiz. In Deutschland begleiten wir Sie danach zu Konto und Karte unserer Partnerbank.",
    abschnitte: [
      { h2: "Ihre Bonität entscheidet über Konto, Karte und Kredit. Nur Sie selbst sehen sie nie.", text: "100 Millionen Menschen in Deutschland, Österreich und der Schweiz haben einen Eintrag bei SCHUFA, KSV oder CRIF. Allein in Deutschland gelten sechs Millionen als überschuldet. Die meisten wissen nicht, was dort steht – und niemand hilft ihnen, es zu ändern." },
      { h2: "Drei Schichten. Ein Weg.", text: "Score-Apps zeigen Ihnen eine Zahl. FIAON geht drei Schritte weiter: Wir zeigen, was dahintersteht, wir ändern es mit Ihnen – und wir öffnen danach die Tür. Im Kern arbeitet die FIAON-Analyse, gebaut für Bonität im DACH-Raum.", punkte: ["Einsicht: FIAON liest Ihre Kontoauszüge und zeigt Ihre Bonität aus Sicht einer Bank – Einnahmen, Fixkosten, Ampel und Spielraum. Ihre kostenlose Datenkopie von SCHUFA, KSV oder CRIF fordern Sie selbst an – laden Sie sie hoch, erklären wir jeden Eintrag.", "Aktion: Löschanträge, Widersprüche und Ratenvereinbarungen aus fertigen Vorlagen – Sie geben frei, FIAON versendet und verfolgt die Antwort.", "Zugang: in Deutschland Girokonto und Kreditkarte unserer Partnerbank – den Antrag stellen Sie selbst, über die Vergabe entscheidet immer die Bank; FIAON bereitet Sie darauf vor."] },
      { h2: "In drei Schritten zu Ihrer Bonität.", text: "Antrag stellen: Ihre Angaben in rund fünf Minuten, die Prüfung direkt im Antrag, dann Paket und Vertrag. Bonität sehen: Sie laden Ausweis und Kontoauszüge hoch, wir entwickeln Ihre Bonitätsauswertung – was eine Bank sieht und was sich ändern lässt. Handeln und Zugang erhalten: Schreiben freigeben, Raten vereinbaren, Etappen abschließen – am Ende stehen Konto und Karte." },
      { h2: "Wählen Sie, wie weit Sie gehen. Nicht, ob.", text: `${AUSW_INKLUSIVE_NEU} Je weiter Sie gehen, desto mehr nimmt FIAON Ihnen ab – in Deutschland bis zum Kartenantrag bei unserer Partnerbank. Pakete ab 7,99 € im Monat, zwölf Raten, keine versteckten Posten. Nur die Bonitätsauswertung: ${AUSK_EINZELN} einmalig, mit laufendem Paket ${AUSK_MIT_PAKET}.` },
      { h2: "Geführt wie ein Finanzinstitut. Gebaut wie eine App.", text: "FIAON LTD mit Sitz in London, Kunden in Deutschland, Österreich und der Schweiz. Jedes Schreiben, das Sie über FIAON versenden, geben Sie vorher frei. Jede Zahlung läuft per Überweisung auf das Geschäftskonto der FIAON LTD. Ihre Daten liegen verschlüsselt auf Servern in der EU." },
      { h2: "Kostenlos, sofort, ohne Anmeldung.", text: "Zehn Werkzeuge, die Ihnen heute schon etwas bringen – keine Anfrage bei einer Auskunftei, keine Spur im Score, nichts wird gespeichert: Datenkopie anfordern, Eintrag prüfen, Löschfrist und Verjährung berechnen, Inkassokosten nachrechnen, Kredit- und Umschuldungsrechner, Schulden-Check, Spielraum und Karten-Check." },
    ],
    weiter: ["/was-ist-fiaon", "/privatkunden", "/preise", "/schufa-eintrag-loeschen", "/bonitaet-verbessern", "/werkzeuge", "/ratgeber", "/kreditkarte"],
    en: {
      pfad: "/en/private",
      titel: "FIAON in English: your credit file, explained and acted on",
      beschreibung: "FIAON explains the credit file you upload, sends reviewed letters and prepares account and card. Germany, Austria, Switzerland.",
      h1: "Your credit file, explained — and acted on.",
      lead: "FIAON is a platform for people in Germany, Austria and Switzerland whose credit file stands between them and a bank account, a card or a flat. You request your free data copy and upload it; we explain it in plain language, send the letters and prepare the account. The bank decides — we make sure your file is ready.",
      abschnitte: [
        { h2: "Three layers: insight, action, access", text: "Insight: you request your free data copy from SCHUFA (Germany's main credit bureau), KSV1870 (Austria) or CRIF and Intrum (Switzerland) and upload it; we explain every entry. For new plan customers the FIAON credit assessment is included: your creditworthiness as a bank sees it, from your own bank statements. Action: reviewed letters for entries that can be challenged — deletion requests under Art. 17 GDPR, objections, corrections. You approve, FIAON sends and follows up. Access: a current account, then a card once your file meets the partner's threshold." },
        // 05.10.2026, E-283: Laufzeit nach AGB § 6 (vorher „jederzeit zum Monatsende“), Angaben rund fünf Minuten.
        { h2: "What it costs", text: "Monthly plans: twelve monthly instalments, then cancellable monthly. The FIAON credit assessment on its own: €149 one-off, €74 with a running plan. No commission on limits, no fee per letter.", punkte: ["Every instalment by bank transfer", "A named contact person in every plan", "Your details in the German application take about five minutes"] },
        { h2: "Honest limits", text: "FIAON does not give legal advice in individual cases, does not guarantee deletions and does not decide on cards or limits — the bank does. Correct entries stay. What we can do is make sure that nothing incorrect, outdated or unlawfully reported remains in your file." },
      ],
      weiter: ["/preise"],
    },
  },
  "/was-ist-fiaon": {
    pfad: "/was-ist-fiaon", art: "unternehmen", stand: PFEILER, prio: 0.8,
    titel: "Was ist FIAON? Einsicht, Aktion, Zugang erklärt",
    beschreibung: "Von der ersten Auskunft bis zum bereinigten Eintrag: Wie FIAON arbeitet, was in jedem Schritt passiert und woran Sie erkennen, dass es vorangeht.",
    h1: "Das Betriebssystem für Bonität.",
    lead: "FIAON zeigt Ihnen, was Auskunfteien über Sie wissen, repariert es mit Ihnen – und begleitet Sie in Deutschland dann zu Konto und Karte unserer Partnerbank. Ein Satz, drei Schichten, ein Weg.",
    abschnitte: [
      { h2: "Bonität ist kein Urteil. Sie ist ein Zustand.", text: "Und Zustände kann man ändern. Heute entscheidet eine Auskunft, die Sie nie gesehen haben, über Konto, Karte, Wohnung und Kredit. FIAON dreht das um: Zuerst sehen Sie, was gespeichert ist. Dann ändern Sie es. Dann bekommen Sie Zugang." },
      { h2: "Ein Markt, der nur anzeigt.", text: "100 Millionen Menschen in Deutschland, Österreich und der Schweiz haben einen Eintrag bei SCHUFA, KSV oder CRIF. Score-Apps zeigen eine Zahl, dann nichts. Schuldnerberatungen sind wertvoll – und analog. Banken entscheiden nach der Akte, nicht nach dem Menschen." },
      { h2: "FIAON tut wirklich etwas.", text: "Das ist der Unterschied zu allem, was es bisher gab – und der Grund, warum FIAON ein Betriebssystem ist und keine App: Aus jeder Einsicht wird ein Schreiben, das hinausgeht. Löschanträge, Berichtigungen, Widersprüche, Ratenvereinbarungen – vorbereitet, geprüft, von Ihnen freigegeben." },
      { h2: "Jeder Schritt hat ein Ziel. Die Bank entscheidet.", text: "Die Logik ist einfach und ehrlich: Bonität gut – Karte sofort. Bonität schlecht – FIAON-Programm, Karte später. Über die Vergabe entscheidet immer die Bank; FIAON bereitet Sie darauf vor und begleitet Sie." },
      { h2: "Von der E-Mail-Adresse zur Karte.", text: "Antrag stellen, Startgespräch, Einsicht mit jedem Eintrag erklärt, Aktion Etappe für Etappe mit festem Ansprechpartner, in Deutschland Zugang zu Konto und Karte unserer Partnerbank – beantragt von Ihnen selbst, mit dokumentierter Bonität." },
      { h2: "Gesellschafter, die selbst im Betrieb stehen.", text: "FIAON wird nicht von einer Zentrale geführt. Die drei Gesellschafter sehen täglich Kunden – im Startgespräch, im Vertrieb, in der Akte. Sie-Form immer, keine Fantasiezahlen, jede Entscheidung ein Eintrag im Register." },
    ],
    weiter: ["/privatkunden", "/plattform-konzept", "/fiaon-erfahrungen", "/team", "/preise", "/sicherheit"],
    krumen: [{ name: "Was ist FIAON", pfad: "/was-ist-fiaon" }],
    en: {
      pfad: "/en/what-is-fiaon",
      titel: "What is FIAON? The operating system for creditworthiness",
      beschreibung: "FIAON shows you what SCHUFA, KSV or CRIF hold on you, repairs it with you and, in Germany, guides you to the account and card of our partner bank.",
      h1: "The operating system for creditworthiness.",
      lead: "FIAON shows you what the credit bureaus hold on you, repairs it with you — and then, in Germany, guides you to the account and card of our partner bank. One sentence, three layers, one path.",
      abschnitte: [
        { h2: "Creditworthiness is not a verdict — it is a state", text: "Today a report you have never seen decides on your account, your card, your flat and your loan. FIAON turns that around: first you see what is stored, then you change it, then the door opens.", punkte: ["Layer 1 · Insight: your credit assessment from your bank statements, plus the data copy you request yourself, explained in plain language", "Layer 2 · Action: deletion requests, corrections, objections and instalment agreements — prepared, reviewed, sent", "Layer 3 · Access: a current account, a credit card, later finance — the bank decides"] },
        { h2: "Why FIAON exists", text: "100 million people in Germany, Austria and Switzerland have an entry with a credit bureau; six million in Germany alone are considered over-indebted. Score apps show a number, debt counselling is analogue, banks decide by the file. FIAON occupies the layer in between." },
        { h2: "The path from e-mail address to card", text: "Apply in about five minutes, an onboarding call with a person, your report explained entry by entry, letters approved and tracked stage by stage, then account and card prepared for partner banks. The bank always decides on the issue." },
      ],
      weiter: ["/preise", "/privat"],
      krumen: [{ name: "What is FIAON", pfad: "/en/what-is-fiaon" }],
    },
  },
  "/privatkunden": {
    pfad: "/privatkunden", art: "produkt", stand: PFEILER, prio: 0.9,
    titel: "Bonität verbessern & Kreditkarte für Privatkunden",
    beschreibung: "Einträge bereinigen, der Weg zu Konto und Karte unserer Partnerbank: FIAON erklärt jeden Eintrag Ihrer Bonitätsauskunft und versendet die Schreiben.",
    h1: "Die Kreditkarte, die am Ende Ihrer Bonität wartet.",
    lead: "Ein Eintrag ist kein Urteil. FIAON erklärt jeden Eintrag Ihrer Bonitätsauskunft, lässt angreifbare löschen – und öffnet dann die Tür: Girokonto sofort, Kreditkarte, sobald Ihr Wert reicht.",
    abschnitte: [
      { h2: "Vier Etappen. Ein Ziel.", text: "Niemand bekommt eine Karte, weil er sie beantragt. Er bekommt sie, weil seine Akte sie trägt. Genau daran arbeitet FIAON – in dieser Reihenfolge.", punkte: ["Einsicht: Ihre Bonitätsauswertung aus Ihren Kontoauszügen; Ihre selbst angeforderte Datenkopie, jeder Eintrag erklärt – berechtigt, bezahlt-aber-nicht-gelöscht, ohne Mahnung gemeldet.", "Aktion: Löschanträge, Widersprüche, Ratenvereinbarungen – fertig vorbereitet, von Ihnen freigegeben, per Einschreiben versendet.", "Konto: der Antrag auf das Girokonto unserer Partnerbank (bei Wohnsitz in Deutschland) – über die Eröffnung entscheidet die Bank. Ab hier läuft Ihr Zahlungsverhalten sauber.", "Karte: Aus Einträgen, Einkommen und Kontoverhalten berechnet FIAON Ihre Readiness. Reicht der Wert, ist der Antrag beim Kartenpartner vorbereitet – die Bank entscheidet."] },
      { h2: "Wählen Sie, wie weit Sie gehen. Nicht, ob.", text: `Jedes Paket beginnt mit Ihrer Bonitätsauswertung – für neue Paketkunden ist sie enthalten. Je weiter Sie gehen, desto näher rückt die Karte. FIAON Start ab 7,99 €, FIAON Pro 59,99 €, FIAON Ultra 79,99 €, FIAON High-End 99,99 € im Monat – zwölf Raten, danach fragen wir, ob Sie bleiben. Nur die Bonitätsauswertung: ${AUSK_EINZELN} einmalig, mit laufendem Paket ${AUSK_MIT_PAKET}.` },
      { h2: "So nah ist Ihre Karte.", text: "FIAON berechnet aus Einträgen, Einkommen und Kontoverhalten Ihre Karten-Readiness – und zeigt, welcher Schritt sie wie weit bewegt. Kein Versprechen, sondern ein Fortschrittsbalken, der steigt. Über Konto, Karte und Rahmen entscheidet die Bank; die Anträge stellen Sie selbst." },
      { h2: "Geführt wie ein Finanzinstitut. Gebaut wie eine App.", text: "FIAON LTD mit Sitz in London, Kunden in Deutschland, Österreich und der Schweiz. Jedes Schreiben erst nach Ihrer Freigabe, jede Zahlung per Überweisung, jede Akte verschlüsselt in der EU. Ein Mensch am Telefon – jeder Kunde beginnt mit einem Startgespräch. Ehrlich bis zum Nein: Berechtigte Einträge lassen sich nicht weglöschen." },
    ],
    weiter: ["/preise", "/kreditkarte", "/girokonto-trotz-negativer-bonitaet", "/schufa-eintrag-loeschen", "/werkzeuge/eintrag-pruefen", "/fiaon-erfahrungen"],
    krumen: [{ name: "Privatkunden", pfad: "/privatkunden" }],
    en: {
      pfad: "/en/personal",
      titel: "Personal: credit file, current account, credit card | FIAON",
      beschreibung: "Clean up entries, prepare account and card applications — FIAON explains every entry in your credit report and sends the letters.",
      h1: "The credit card waiting at the end of your credit file.",
      lead: "An entry is not a verdict. FIAON explains every entry in your credit report, has challengeable ones deleted — and then opens the door: a current account straight away, a credit card as soon as your file supports it.",
      abschnitte: [
        { h2: "Four stages, one goal", text: "Nobody gets a card because they apply for it; they get it because their file supports it.", punkte: ["Insight: your credit assessment from your bank statements; the data copy you request yourself, every entry explained", "Action: deletion requests, objections and instalment agreements — reviewed, approved by you, sent by registered post", "Account: the application for our partner bank's current account (for residents of Germany) — the bank decides", "Card: FIAON calculates your readiness and prepares the application with the card partner"] },
        { h2: "Four plans and your credit assessment", text: "FIAON Start, Pro, Ultra and High End in twelve monthly instalments, cancellable monthly thereafter. Every plan starts with your credit assessment — for new plan customers it is included; on its own it costs €149 one-off. The difference is how much FIAON takes on afterwards. The bank always decides on account and card." },
        { h2: "Honest comparison", text: "A score app shows a number, a lawyer charges by the hour, FIAON explains every entry of your report, sends the letters by registered post, prepares the account and the path to a card — with a person who knows your file." },
      ],
      weiter: ["/preise", "/was-ist-fiaon"],
      krumen: [{ name: "Personal", pfad: "/en/personal" }],
    },
  },
  // 17.09.2026 (E-188): /business IST FIAON Global — die US-Struktur für
  // Unternehmen. Die Business-Abos der Bonitätslinie sind eingestellt; /global
  // (Entwurf vom 15.09.) leitet dauerhaft hierher. Sie-Form wie die Seite,
  // keine Zahl im Blickfang, kein Bankname, Entscheidung beim Institut.
  // 06.10.2026 (E-293, Neubau /business): Der Korpus spiegelt die neue, kürzere Seite (Regel 1) — nur sichtbare
  // H2 und ihre Inhalte. „Auch für Privatpersonen.“ und „London, Zürich, Miami.“ sind keine Abschnitte mehr
  // (Chips und Fuß). Das persönliche Angebot mit Bürgschaftszusage steht NIE im Korpus, in der Beschreibung oder
  // im FAQ-Markup (pruef-global-seiten.ts §8). Jede H2 hier steht wortgleich in GLOBAL_WOERTER (Prüfstand §8).
  // Nachgezogen am 06.10.2026 (Gutachten): Die Jahresbetreuung sagt hier, was das Band sagt (bandSatz statt
  // `kurz` mit „um alles“), plus die vollen Bedingungen (im DOM unter „So funktioniert es“). Der Abschnitt
  // „Ein Ansprechpartner …“ endet mit GLOBAL_VERBUNDEN: Lead und Beschreibung nennen „unser Team in Miami“
  // (Schwarzott Global LLC) — wer ohne JS liest (Crawler, Snippet), sieht die Verbindung so wie im Fuß.
  // Bewusst so gelassen: „Was Sie vor dem Auftrag wissen müssen“ ist hier eine H2, auf der Seite die h3 im
  // Kleingedruckten (gleicher Wortlaut, eigener Abschnitt im Vorab-HTML). Die Mikrozeile „Dreißig Minuten …“
  // steht sichtbar nur im Hero und deshalb nicht mehr im Gesprächsabschnitt.
  // 29.10.2026 (E-461): Dieser Eintrag ist die Startseite von fiaon.com — vorher stand er unter /business und /en/business
  // (beide leiten seither dauerhaft hierher, server/routes.ts UMGEZOGEN). Inhalt und Wortlaut unverändert; ohne Brotkrumen
  // (die Startseite ist die Wurzel). Die Privat-Startseite steht unter /privat (oben).
  // 13.11.2026 (E-510, Kanzlei-Ton): Titel, Beschreibung, H1, Einleitung und jeder Abschnitt wortgleich mit der fertigen
  // Startseite — siehe START_WORT und startAbschnitte() oben. Vorher (E-509): „US-Gesellschaft gründen, aktiv betreut“,
  // „… Konto, Karten und Ihr Kapitalrahmen. Preis sofort sehen.“, H1 „Ihre US-Gesellschaft. Ihr Kapitalrahmen.“ und fünf
  // Abschnitte, die die Seite nicht mehr zeigt („Ein Mandat. Alles darin.“, „Stellen Sie es selbst zusammen.“,
  // „Ein Ansprechpartner statt acht Anlaufstellen.“, „Was Sie vor dem Auftrag wissen müssen“, „Erst sprechen, dann
  // entscheiden.“). Die Hinweise vom 06.10. oben beschreiben diesen früheren Stand.
  // 25.11.2026 (E-530 Korb A Teil 2): Stand hoch — der neue Abschnitt „Nach Thema“ (zwölf Fachseiten) ist neuer Inhalt; lastmod
  // der Sitemap und IndexNow lesen diesen Wert (vorher 2026-11-13).
  "/": {
    pfad: "/", art: "start", stand: "2026-12-23", prio: 1.0,
    // 23.09.2026 (E-232): eigenes Vorschaubild — bis heute zeigte jede geteilte Business-Seite „Das Betriebssystem für Bonität“.
    bild: GLOBAL_BILD,
    // Titel und Beschreibung: scripts/pruef-verkaufsmotor.ts und scripts/pruef-global-seiten.ts vergleichen sie mit VERKAUF_TEXTE.seo.
    // 27.10.2026 (E-439, Justin: „Platzhirsch als Unternehmensberatung“): das Wort in der Trefferzeile — Wortregel freigegeben.
    titel: START_WORT.de.titel,
    beschreibung: START_WORT.de.beschreibung,
    h1: START_WORT.de.h1,
    lead: START_WORT.de.lead,
    abschnitte: startAbschnitte("de"),
    weiter: ["/business/leistungen", "/business/us-firmengruendung", "/business/kosten", "/business/privatpersonen", "/business/wissen", "/business/partner", "/business/fragen"],
    en: {
      pfad: "/en",
      bild: GLOBAL_BILD_EN,
      titel: START_WORT.en.titel,
      beschreibung: START_WORT.en.beschreibung,
      h1: START_WORT.en.h1,
      lead: START_WORT.en.lead,
      abschnitte: startAbschnitte("en"),
      // 19.09.2026: Kein Verweis mehr auf /preise und /privatkunden — die Business-Welt verlinkt nie die Privatkunden-Seiten.
      // 24.09.2026 (E-234): dieselben Ziele wie deutsch — weiterlesen() nimmt die englischen Schwestern.
      weiter: ["/business/leistungen", "/business/us-firmengruendung", "/business/kosten", "/business/privatpersonen", "/business/wissen", "/business/partner", "/business/fragen"],
    },
  },
  // 02.09.2026 (E-091, Entscheidung TFO/Justin): Alt-Seite in Du-Form, 973 Zeilen — wird nicht
  // übersetzt und nicht mehr eigenständig indexiert; canonical zeigt auf die neue, zweisprachige
  // Seite /bonitaetsauskunft-beantragen. Erreichbar bleibt sie (Verweise, Kampagnen-Links).
  "/bonitaet": {
    // 24.09.2026 (E-240): wie die Seite neu in Sie-Form, ohne Lieferfrist und Score-Versprechen.
    // 25.09.2026 (E-241): /bonitaet leitet im Client auf die Übersicht /bonitaetsauskunft (mit Abfrage).
    // Bis ein 301 im Server steht: noindex, canonical auf die Übersicht — Kopf und Korpus wie dort.
    // 14.10.2026 (E-365): wie die Übersicht — die FIAON-Bonitätsauswertung.
    pfad: "/bonitaet", art: "produkt", stand: "2026-10-14", prio: 0.1, robots: "noindex,follow", canonical: "/bonitaetsauskunft",
    titel: "Bonitätsauskunft & Bonitätsauswertung: DE, AT, CH | FIAON",
    beschreibung: `Ihre Bonität aus Sicht einer Bank, aus Ihren Kontoauszügen: Haushaltsrechnung, Ampel, Finanzwert, Plan. Keine Auskunftei-Anfrage. ${AUSK_EINZELN}, mit Paket ${AUSK_MIT_PAKET}.`,
    h1: "Ihre Bonität aus Sicht einer Bank — die FIAON-Bonitätsauswertung.",
    lead: "Aus Ihrem Ausweis und Ihren Kontoauszügen der letzten drei Monate entwickeln wir Ihre Bonitätsauswertung: Haushaltsrechnung, die neun Merkmale einer Kreditprüfung, jede Ausgabe nach Empfänger, Ampel, FIAON-Finanzwert und Ihr Plan für zwölf Monate. Ein Mensch prüft und gibt frei.",
    weiter: ["/bonitaetsauskunft", "/bonitaetsauskunft/ablauf", "/bonitaetsauskunft/fragen", "/bonitaetsauskunft-beantragen"],
    krumen: [{ name: "Bonitätsauswertung", pfad: "/bonitaetsauskunft" }],
  },
  "/preise": {
    pfad: "/preise", art: "produkt", stand: PFEILER, prio: 0.9,
    titel: "Preise & Pakete: FIAON ab 7,99 € im Monat",
    beschreibung: "Alle FIAON-Pakete auf einen Blick: Start, Pro, Ultra und High-End – was enthalten ist, was es kostet, was Selbermachen kostet. Zwölf Raten.",
    h1: "Ein Preis, keine Überraschung.",
    lead: "Zwölf Monatsraten, danach monatlich kündbar – und wir fragen, ob Sie bleiben. Keine Provision auf Rahmen, keine Gebühr je Schreiben, kein Kleingedrucktes. Hier steht alles – inklusive dessen, was Selbermachen und Anwalt kosten.",
    abschnitte: [
      { h2: "Drei Fragen, ein Paket.", text: "Der Paketfinder ordnet ehrlich zu: Für wen, wie ist die Lage, wie schnell soll es gehen – und nennt das Paket mit Monatsrate und Gesamtpreis über zwölf Raten. Jedes Paket lässt sich im Startgespräch noch ändern." },
      { h2: "Vier Pakete und Ihre Bonitätsauswertung.", text: `${AUSW_INKLUSIVE_NEU} Ihre kostenlose Datenkopie der Auskunfteien fordern Sie selbst an und laden sie hoch – Ihr Paket erklärt sie in Menschensprache, inklusive des neuen SCHUFA-Scores je Kriterium. Der Unterschied der Pakete liegt darin, wie viel FIAON danach übernimmt.`, punkte: ["FIAON Start – 7,99 € im Monat: Bonitätsauswertung, Datenkopie erklärt, Schreiben zum Selbstversand, fester Ansprechpartner.", "FIAON Pro (Standard) – 59,99 € im Monat: FIAON versendet und verfolgt, Ratenvereinbarungen, Girokonto vorbereitet, Kreditkarte ab Schwelle.", "FIAON Ultra – 79,99 € im Monat: dazu Kreditkarte vorbereitet und Vorrang bei Fristen und Rückfragen.", "FIAON High-End – 99,99 € im Monat: alles aus Ultra plus direkte Durchwahl, alles aus einer Hand.", `Bonitätsauswertung – ${AUSK_EINZELN} einmalig, mit laufendem Paket ${AUSK_MIT_PAKET}, für neue Paketkunden enthalten: Ihre Bonität aus Sicht einer Bank – aus Ihren eigenen Kontoauszügen. Keine Auskunft einer Auskunftei und kein Score.`] },
      { h2: "Was kostet mein Fall?", text: "Einträge, Auskunfteien und Ziel eingeben – der Rechner nennt das passende Paket, den Gesamtpreis über zwölf Raten und was derselbe Fall in eigener Zeit oder beim Anwalt (Richtwert 190 € je Schreiben) kostet. Bei einem einzigen klaren Eintrag reichen die kostenlosen Werkzeuge oft aus." },
      { h2: "Der Zahlungsweg – Schritt für Schritt.", text: "Antrag und Vertrag, erste Rate per Überweisung (bankbestätigt, dann Startgespräch), ab Monat zwei jede weitere Rate ebenfalls per Überweisung; nach der zwölften Rate jederzeit mit einer Frist von einem Monat kündbar, formlos. Keine Vorkasse für Leistungen, die noch nicht erbracht sind." },
      // 17.09.2026 (E-188): Business-Abos eingestellt, für Unternehmen gibt es FIAON Global (Einmalpreise aus shared/fiaon-pakete.ts, geprüft von scripts/pruef-pakete.ts).
      { h2: "Für Unternehmen: FIAON Global.", text: `FIAON gründet Ihre US-Gesellschaft und bereitet Steuernummern, Unterlagen sowie Konto- und Kartenanträge vor. Ein Mandat, kein Abo: ${verkaufEur(VERKAUF_PREISE.gruendungCents)} mit Vertragsschluss, das Erfolgshonorar mit der Absicherung Ihrer Finanzierung nach Ihrem Kapitalrahmen.` },
      { h2: "Wann Sie FIAON nicht brauchen", text: "Ein einziger, klar erledigter Eintrag: der kostenlose Löschantrag-Generator. Nur wissen, was drinsteht: die kostenlose Datenkopie. FIAON lohnt sich bei mehreren Einträgen, mehreren Ländern, Fristen und Antworten – oder wenn Konto und Karte das Ziel sind." },
    ],
    weiter: ["/privatkunden", "/", "/bonitaetsauskunft-beantragen", "/fiaon-erfahrungen", "/werkzeuge"],
    krumen: [{ name: "Preise & Pakete", pfad: "/preise" }],
    en: {
      pfad: "/en/pricing",
      titel: "Pricing and plans: twelve instalments, no surprises | FIAON",
      beschreibung: "What FIAON costs: twelve monthly instalments, then cancellable monthly, or the credit assessment on its own. Every service compared with doing it yourself.",
      h1: "One price, no surprises.",
      lead: "Twelve monthly instalments, then we ask whether you want to stay. No commission on limits, no fee per letter, no small print. Everything is here — including what it costs to do it yourself.",
      abschnitte: [
        { h2: "Four personal plans and your credit report", text: `Every plan explains your credit report in plain language. The report itself is not included: add it at the customer price of ${euroEn(AUSKUNFT_PREISE_CENTS.privat.mitAbo)} (${euroEn(AUSKUNFT_PREISE_CENTS.privat.einzeln)} on its own) or upload a data copy you requested yourself. The difference is how much FIAON takes on afterwards: letters to send yourself or sent by FIAON, deadlines tracked, a current account and card prepared, priority on queries.` },
        { h2: "What doing it yourself costs", text: "Everything FIAON does you can do yourself — the data copy under Art. 15 GDPR is free and the law is public. The question is what your time is worth and how often you will have to chase. Our calculator on this page compares registered letters, hours and a lawyer's fee with a twelve-month plan." },
        { h2: "How you pay", text: "Every instalment by bank transfer, the first and all further ones (payment details with a QR code in your customer area and in every payment e-mail). No credit card needed. Prices include VAT. The bank decides on account, card and limit." },
      ],
      weiter: ["/privat"],
      krumen: [{ name: "Pricing", pfad: "/en/pricing" }],
    },
  },
  "/kreditkarte": {
    pfad: "/kreditkarte", art: "produkt", stand: PFEILER, prio: 0.9,
    titel: "Kreditkarte trotz SCHUFA-Eintrag: der ehrliche Weg",
    beschreibung: "Kreditkarte trotz Eintrag: Welche Karte heute realistisch ist, wie der Rahmen in zwölf Monaten wächst und was Herausgeber sehen. Die Bank entscheidet.",
    h1: "Die Karte kommt über die Auskunft.",
    lead: "Kreditkarte trotz SCHUFA-Eintrag: Welche Karte heute realistisch ist, wie der Rahmen in zwölf Monaten wächst und was Kartenherausgeber wirklich sehen. FIAON bereitet vor – die Bank entscheidet.",
    abschnitte: [
      { h2: "Welche Karte heute geht.", text: "Es gibt nicht „die“ Kreditkarte. Es gibt drei Wege – Debitkarte zum Konto, Prepaid-Karte mit Guthaben, echte Kreditkarte mit Rahmen – und für jede Lage einen, der offen ist." },
      { h2: "So wächst der Rahmen.", text: "Kein Versprechen – der typische Verlauf über zwölf Monate, wenn Auskunft, Konto und Abrechnung stimmen: erst das Konto auf Guthabenbasis, dann ein kleiner Rahmen, dann die Aufstockung, sobald die Zahlungshistorie sie trägt." },
      { h2: "Die fünf Dinge, die zählen.", text: "Kartenpartner lesen Ihre Auskunft in einer Minute. Negativmerkmale, offene Forderungen, Kreditanfragen der letzten zwölf Monate, Kontoverhalten und Einkommen sind die Stellen, an denen sie hängen bleiben – und genau daran arbeitet FIAON." },
      { h2: "Was wir nicht versprechen.", text: "Keine Karte ohne Bonitätsprüfung, keinen zugesagten Rahmen, keine Löschung berechtigter Einträge. Wer das verspricht, verkauft Hoffnung. Der Weg über die bereinigte Auskunft ist langsamer – und der einzige, der trägt." },
    ],
    weiter: ["/partnerbank-dkb", "/girokonto-trotz-negativer-bonitaet", "/werkzeuge/karten-check", "/schufa-score-verstehen", "/schufa-eintrag-loeschen", "/preise", "/privatkunden"],
    krumen: [{ name: "Kreditkarte trotz Eintrag", pfad: "/kreditkarte" }],
    en: {
      pfad: "/en/credit-card",
      titel: "A credit card despite a SCHUFA entry: the route via report",
      beschreibung: "Which card is realistic today, how the limit grows over twelve months and what issuers really see. FIAON prepares — the bank decides on card and limit.",
      h1: "The card comes through your report.",
      lead: "Not through tricks, not through providers that promise “guaranteed” — but by making sure that what issuers read about you is correct. FIAON takes care of that. The bank decides on card and limit.",
      abschnitte: [
        { h2: "Three routes to a card", text: "A debit or prepaid card works today for open entries; a credit card with a small limit of €500 to €2,000 for settled entries and short histories; a full limit with a good file and the headroom to match — the issuer decides on the amount." },
        { h2: "How the limit grows over twelve months", text: "Month 0: your credit assessment from your bank statements; your data copy, requested by you, explained. Months 1–2: clean-up and current account. Months 2–4: first card, often with a small limit. Month 6: first review after statements settled on time. Month 12: the limit that income and headroom allow. A typical course, not a promise." },
        { h2: "What issuers see", text: "Negative entries, credit enquiries, account behaviour, address and identity, headroom. FIAON checks every entry for its legal requirements (Section 37a BDSG), makes no enquiry without your approval and prepares corrections under Art. 16 GDPR.", punkte: ["Free card check: five inputs, no enquiry, no trace", "Headroom calculator: income minus fixed costs", "No guarantee, no score trick, no flood of enquiries"] },
      ],
      weiter: ["/privatkunden", "/preise"],
      krumen: [{ name: "Credit card", pfad: "/en/credit-card" }],
    },
  },
  "/oesterreich": {
    pfad: "/oesterreich", art: "land", stand: PFEILER, prio: 0.8,
    titel: "Bonität in Österreich: KSV1870, CRIF, Ihre Rechte",
    beschreibung: "Bonität in Österreich: KSV1870 und CRIF erklärt, Selbstauskunft nach Art. 15 DSGVO, Löschfristen, Warnliste der Banken – und wie FIAON Einträge bereinigt.",
    h1: "Bonität in Österreich, Klartext.",
    lead: "KSV1870, CRIF, die Warnlisten der Banken: In Österreich entscheiden andere Stellen über Konto, Karte und Handyvertrag als in Deutschland – mit eigenen Regeln und eigenen Fristen. FIAON kennt sie.",
    abschnitte: [
      { h2: "Von der Auskunft zur sauberen Akte.", text: "Vier Etappen nach österreichischem Recht.", punkte: ["Bonitätsauswertung und Selbstauskunft: Ihre Bonitätsauswertung zeigt Ihre Bonität aus Sicht einer Bank – aus Ihren eigenen Kontoauszügen. Ihre kostenlose Selbstauskunft bei KSV1870 und CRIF fordern Sie selbst an – unser Generator schreibt den Brief – und laden sie hoch.", "Jeder Eintrag erklärt: Was steht da, wer hat es gemeldet, ist es berechtigt, wann ist es weg.", "Schreiben nach österreichischem Recht: Richtigstellung, Löschung, Widerspruch – mit den richtigen Paragraphen, per Einschreiben, mit Frist.", "Ihr Recht auf ein Konto: Auf ein Basiskonto haben Sie nach dem Verbraucherzahlungskontogesetz einen Rechtsanspruch. Wir erklären Ihnen, worauf es beim Antrag ankommt – stellen Sie ihn dann selbst bei einer Bank Ihrer Wahl."] },
      { h2: "Kostenlos, sofort.", text: "Datenkopie-Generator für KSV1870 und CRIF, Eintrag-Prüfer und Löschfrist-Rechner – alles im Browser, ohne Anmeldung, nichts wird gespeichert." },
    ],
    weiter: ["/auskunfteien", "/werkzeuge/selbstauskunft", "/werkzeuge/eintrag-pruefen", "/preise", "/schweiz"],
    krumen: [{ name: "Österreich", pfad: "/oesterreich" }],
    en: {
      pfad: "/en/austria",
      titel: "FIAON in Austria: KSV1870, CRIF and your rights",
      beschreibung: "KSV1870 and CRIF explained, self-disclosure under Art. 15 GDPR, deletion deadlines, the banks' warning lists and how FIAON helps you exercise your rights.",
      h1: "Creditworthiness in Austria, in plain terms.",
      lead: "KSV1870, CRIF, the banks' warning lists: in Austria, different bodies decide on account, card and mobile contract than in Germany — with their own rules and their own deadlines. FIAON knows them.",
      abschnitte: [
        { h2: "Who stores what", text: "KSV1870, the country's largest credit bureau; CRIF, strong in telecommunications and mail order; the banks' joint warning lists. Free self-disclosure under Art. 15 GDPR from all of them within one month." },
        { h2: "Your rights and the path with FIAON", text: "Access, rectification, erasure and objection under the GDPR, Section 152 GewO for credit bureaus, complaint to the Data Protection Authority in Vienna. You request your free self-disclosure yourself; FIAON explains every entry and writes under Austrian law. You apply for a basic account yourself at a bank of your choice." },
      ],
      weiter: ["/auskunfteien", "/schweiz"],
      krumen: [{ name: "FIAON in Austria", pfad: "/en/austria" }],
    },
  },
  "/schweiz": {
    pfad: "/schweiz", art: "land", stand: PFEILER, prio: 0.8,
    titel: "Bonität in der Schweiz: Betreibungsregister, CRIF, Intrum",
    beschreibung: "Bonität in der Schweiz: Betreibungsregisterauszug, CRIF und Intrum erklärt, Auskunft nach Art. 25 DSG, Löschung unbegründeter Betreibungen (Art. 8a SchKG).",
    h1: "Bonität in der Schweiz, Klartext.",
    lead: "Betreibungsregister, CRIF, Intrum: In der Schweiz entscheidet oft ein Auszug vom Betreibungsamt über Wohnung, Handy und Karte – und fünf Jahre sind lang. FIAON kennt die Wege, ihn zu bereinigen.",
    abschnitte: [
      { h2: "Vom Registerauszug zur sauberen Akte.", text: "Vier Etappen nach Schweizer Recht.", punkte: ["Bonitätsauswertung und Auszug: Ihre Bonitätsauswertung zeigt Ihre Bonität aus Sicht einer Bank – aus Ihren eigenen Kontoauszügen. Den Betreibungsregisterauszug bestellen Sie beim Amt, die kostenlosen Auskünfte bei CRIF und Intrum fordern Sie selbst an – und laden alles hoch.", "Jede Betreibung erklärt: Gläubiger, Betrag, Stand, Rechtsvorschlag, Frist. Welche lässt sich sperren, welche zurückziehen, welche bleibt.", "Gesuche und Schreiben: Nichtbekanntgabe nach Art. 8a SchKG, Rückzugserklärung vom Gläubiger, Berichtigung bei CRIF und Intrum – per Einschreiben, mit Frist.", "Konto trotz Betreibung: PostFinance führt Konten für Personen mit Wohnsitz in der Schweiz weitgehend unabhängig von Betreibungen. Den Antrag stellen Sie selbst – FIAON erklärt Ihnen vorher, worauf es ankommt."] },
      { h2: "Kostenlos, sofort.", text: "Datenkopie-Generator für CRIF und Intrum, Verjährungs-Prüfer und Löschfrist-Rechner – im Browser, ohne Anmeldung." },
    ],
    weiter: ["/auskunfteien", "/werkzeuge/selbstauskunft", "/werkzeuge/verjaehrung", "/preise", "/oesterreich"],
    krumen: [{ name: "Schweiz", pfad: "/schweiz" }],
    en: {
      pfad: "/en/switzerland",
      titel: "FIAON in Switzerland: enforcement register, CRIF, Intrum",
      beschreibung: "The debt enforcement register extract, CRIF and Intrum explained, access under Art. 25 DSG, blocking unjustified enforcements (Art. 8a SchKG).",
      h1: "Creditworthiness in Switzerland, in plain terms.",
      lead: "Debt enforcement register, CRIF, Intrum: in Switzerland an extract from the enforcement office often decides on flat, phone and card — and five years is a long time. FIAON knows the routes to clean it up.",
      abschnitte: [
        { h2: "Who stores what", text: "The debt enforcement register at your place of residence (every enforcement visible for five years, extract CHF 17), CRIF as the private bureau and Intrum with debt collection and its own credit data. Access under Art. 25 DSG within 30 days." },
        { h2: "Your rights and the path with FIAON", text: "Block an unjustified enforcement under Art. 8a SchKG, withdrawal declaration from the creditor after payment, rectification and erasure at CRIF and Intrum under Art. 32 DSG, complaint to the FDPIC. You get the extract and the reports yourself; FIAON explains every enforcement and drafts requests and letters. You apply for an account yourself." },
      ],
      weiter: ["/auskunfteien", "/oesterreich"],
      krumen: [{ name: "FIAON in Switzerland", pfad: "/en/switzerland" }],
    },
  },
  "/sicherheit": {
    pfad: "/sicherheit", art: "unternehmen", stand: PFEILER, prio: 0.6,
    titel: "Datenschutz & Sicherheit bei FIAON: Wer darf was?",
    beschreibung: "Wie FIAON mit Ihren sensibelsten Daten umgeht: EU-Hosting, Verschlüsselung, nur was Sie hochladen, Freigabe vor jedem Schreiben, Löschung auf Wunsch",
    h1: "Das sensibelste Dokument über Sie.",
    lead: "Ihre Kontoauszüge und Ihre Bonitätsauskunft sagen mehr über Sie als jedes Zeugnis. Deshalb ist Sicherheit bei FIAON keine Seite im Impressum, sondern der Bauplan: nur, was Sie selbst hochladen, nichts ohne Ihre Freigabe, nichts länger als nötig.",
    abschnitte: [
      { h2: "Unter der Haube.", text: "Server in Frankfurt, Verschlüsselung in Ruhe und Übertragung, Zugriff nur für den Ansprechpartner, der Ihre Akte führt. Uploads werden beim Hochladen geprüft, nicht Wochen später." },
      { h2: "Wer darf was mit Ihren Daten?", text: "Darf eine Bank Ihre SCHUFA-Daten ohne Ihr Wissen abfragen? Darf der Vermieter eine Bonitätsauskunft verlangen? Darf ein Inkassobüro melden? Der Datenschutz-Check beantwortet die Fragen, die uns Kunden immer wieder stellen – mit Rechtsgrundlage." },
      { h2: "Drei Wege, sofort.", text: "Auskunft über Ihre Daten bei FIAON (Art. 15), Berichtigung (Art. 16) über Ihren Ansprechpartner, Löschung (Art. 17) nach Vertragsende mit einem Klick unter Abo & Zahlungen oder per E-Mail – Bestätigung innerhalb von 30 Tagen." },
    ],
    weiter: ["/fiaon-erfahrungen", "/privacy", "/plattform-konzept", "/kontakt", "/bonitaetsauskunft-beantragen"],
    krumen: [{ name: "Datenschutz & Sicherheit", pfad: "/sicherheit" }],
    en: {
      pfad: "/en/security",
      titel: "Privacy & security: how FIAON handles your credit data",
      beschreibung: "EU hosting, encryption, only what you upload, approval before every letter, deletion on request. Plus a privacy check: who may do what with your data?",
      h1: "The most sensitive document about you.",
      lead: "Your bank statements and your credit report say more about you than any reference. That is why security at FIAON is not a page in the legal notice but the blueprint: only what you upload yourself, nothing without your approval, nothing longer than necessary.",
      abschnitte: [
        { h2: "Five principles", text: "Upload: FIAON requests no reports from credit bureaus — only what you upload counts. Approval: no letter without you. Purpose limitation: your data serves your file, never advertising. Access: every access logged. Deletion: complete on request after the contract ends. Payments are made by bank transfer to the business account of FIAON LTD; no card data at FIAON." },
        { h2: "Under the bonnet", text: "Servers in the EU with a GDPR data processing agreement, HTTPS with TLS 1.3 and HSTS, encrypted database and backups, documents stored separately from the profile, role-based staff access with logging, no customer data in the AI assistant, retention until the end of the contract plus 90 days." },
        { h2: "Your rights", text: "Access under Art. 15, rectification under Art. 16, erasure under Art. 17 GDPR — in the customer area or by e-mail, confirmed within 30 days.", punkte: ["Privacy check: six questions on who may do what with your credit data", "No data used for AI training", "Data breach: notification within 72 hours (Art. 33, 34 GDPR)"] },
      ],
      weiter: ["/fiaon-erfahrungen", "/was-ist-fiaon"],
      krumen: [{ name: "Privacy & security", pfad: "/en/security" }],
    },
  },
  "/plattform-konzept": {
    pfad: "/plattform-konzept", art: "unternehmen", stand: PFEILER, prio: 0.6,
    titel: "So funktioniert FIAON: Plattform-Konzept Tag für Tag",
    beschreibung: "Die ganze Plattform erklärt: drei Schichten, der Weg Tag für Tag, Paketfinder, Kundenbereich, Startgespräch, DACH, Sicherheit – und was FIAON nicht ist.",
    h1: "Bonität, zu Ende gedacht.",
    lead: "Einsicht, Aktion, Zugang: FIAON zeigt Ihre Bonität aus Sicht einer Bank, bereinigt, was angreifbar ist, und öffnet Konto und Karte. Hier ist die ganze Plattform – Schicht für Schicht, Tag für Tag.",
    abschnitte: [
      { h2: "Eine Plattform, drei Schichten.", text: "Jede Schicht baut auf der vorigen auf. Die meisten Anbieter hören nach der ersten auf: Einsicht (Auskunft und Kontoauszug erklärt), Aktion (Schreiben, die hinausgehen), Zugang (in Deutschland Konto und Karte unserer Partnerbank)." },
      { h2: "Was passiert, Tag für Tag.", text: "Antrag in rund fünf Minuten, Startgespräch in 15 Minuten, Unterlagen per Link hochladen, Bonitätsauswertung, jeder Eintrag Ihrer Datenkopie erklärt, Schreiben gehen raus, Antworten und Löschungen, Girokonto, Kreditkarte – und nach zwölf Raten entscheiden Sie, ob Sie bleiben." },
      { h2: "Drei Länder, drei Systeme.", text: "FIAON kennt die Auskunfteien, Fristen und Rechte in Deutschland, Österreich und der Schweiz – und schreibt die Schreiben so, wie sie dort gelesen werden." },
      { h2: "Gebaut wie eine Bank, gesprochen wie ein Mensch.", text: "Nur, was Sie hochladen: FIAON fordert nichts bei Auskunfteien an. Kein Schreiben ohne Sie: Jedes Schreiben sehen Sie vor dem Versand. Ihre Daten, Ihr Ende: Nach Vertragsende löschen wir auf Wunsch vollständig." },
      { h2: "Was FIAON nicht ist.", text: "Keine Bank, kein Kreditvermittler, keine Rechtsberatung, keine Schuldnerberatung. FIAON ist die Gegenprüfung Ihrer Auskunft und der Weg, der daraus folgt – mit der Bank am Ende, die entscheidet." },
    ],
    weiter: ["/was-ist-fiaon", "/privatkunden", "/preise", "/sicherheit", "/demo"],
    krumen: [{ name: "Plattform-Konzept", pfad: "/plattform-konzept" }],
    en: {
      pfad: "/en/how-the-platform-works",
      titel: "How FIAON works: the platform concept day by day | FIAON",
      beschreibung: "The whole platform explained: three layers, the route day by day, plan finder, customer area, onboarding call, DACH, security – and what FIAON is not.",
      h1: "Creditworthiness, thought through to the end.",
      lead: "Insight, action, access: FIAON shows your creditworthiness as a bank sees it, clears up what can be challenged, and opens account and card. Here is the whole platform – layer by layer, day by day.",
      abschnitte: [
        { h2: "One platform, three layers.", text: "Each layer builds on the previous one. Most providers stop after the first: insight (report and bank statement explained), action (letters that go out), access (account, card, financing)." },
        { h2: "What happens, day by day.", text: "Application in about five minutes, onboarding call in 15 minutes, documents uploaded via a link, credit assessment, every entry of your data copy explained, letters go out, replies and deletions, current account, credit card – and after twelve instalments you decide whether to stay." },
        { h2: "Three countries, three systems.", text: "FIAON knows the credit bureaus, deadlines and rights in Germany, Austria and Switzerland – and writes the letters the way they are read there." },
        { h2: "Built like a bank, spoken like a human.", text: "Only what you upload: FIAON requests nothing from credit bureaus. No letter without you: you see every letter before it is sent. Your data, your ending: after the contract ends we delete completely on request." },
        { h2: "What FIAON is not.", text: "Not a bank, not a loan broker, not legal advice, not debt counselling. FIAON is the cross-check of your credit report and the route that follows from it – with the bank at the end, which decides." },
      ],
      weiter: ["/was-ist-fiaon", "/privatkunden", "/preise", "/sicherheit", "/demo"],
      krumen: [{ name: "The platform concept", pfad: "/en/how-the-platform-works" }],
    },
  },

  // ═════════════════════════════════════════════════════════════════════════
  // UNTERNEHMEN
  // ═════════════════════════════════════════════════════════════════════════
  "/kontakt": {
    pfad: "/kontakt", art: "unternehmen", stand: PFEILER, prio: 0.6, ...START_BILD_DE,
    titel: "Kontakt & Support: FIAON erreichen — Telefon, E-Mail",
    beschreibung: "FIAON erreichen: Telefon mit Nummern für Deutschland, Österreich und die Schweiz, E-Mail support@fiaon.com, Rückruf oder der Assistent — werktags.",
    h1: "Wir sind erreichbar.",
    lead: "Telefon, E-Mail, der FIAON-Assistent oder „Dringend melden“ direkt an die Geschäftsführung: Kunden erreichen ihre Ansprechpartnerin, Interessenten den Vertrieb. Kein Ticket, keine Warteschleife.",
    abschnitte: [
      { h2: "Fragen Sie, was Sie wollen.", text: "Pakete, Ablauf, Zahlung, Startgespräch, Ihre Rechte gegenüber SCHUFA, KSV und CRIF – der Assistent kennt die Plattform im Detail und antwortet sofort. Er sieht keine Kundendaten und ersetzt keine Rechtsberatung." },
      { h2: "Wenn es nicht warten kann.", text: "Eine Frist läuft morgen ab, eine Zahlung ist falsch zugeordnet, ein Brief der Gegenseite braucht sofort eine Antwort: Ihre Meldung landet direkt als Aufgabe mit Priorität „heute“ bei der Geschäftsführung – oder bei Ihrer Ansprechpartnerin." },
      { h2: "Ein Mensch, der die Akte kennt.", text: "Support: Telefon " + HOTLINES_DE + ", E-Mail support@fiaon.com. Post an FIAON LTD, 128 City Road, London, EC1V 2NX, United Kingdom." },
    ],
    weiter: ["/fiaon-erfahrungen", "/team", "/preise", "/privatkunden"],
    krumen: [{ name: "Kontakt", pfad: "/kontakt" }],
    en: {
      pfad: "/en/contact", ...START_BILD_ENG,
      titel: "Contact & support: phone, e-mail, assistant, urgent matters",
      beschreibung: "How to reach FIAON: phone numbers for Germany, Austria and Switzerland, e-mail support@fiaon.com, a call-back or the assistant — on working days.",
      h1: "We are reachable.",
      lead: "A person on the phone, an answer by e-mail, an assistant that knows the platform — and a direct line for everything that cannot wait.",
      abschnitte: [
        { h2: "Three ways to reach us", text: "Phone " + HOTLINES_EN + " on weekdays, in German and English. E-mail support@fiaon.com with a reply usually on the same working day. Urgent matters straight to the management with priority today.", punkte: ["Customers reach their contact person directly in the customer area under Help", "The assistant answers questions about plans, process and rights straight away — it sees no customer data", "Post: FIAON LTD, 128 City Road, London, EC1V 2NX, United Kingdom"] },
      ],
      weiter: ["/termin", "/hilfe"],
      krumen: [{ name: "Contact & support", pfad: "/en/contact" }],
    },
  },
  "/team": {
    pfad: "/team", art: "unternehmen", stand: PFEILER, prio: 0.5,
    titel: "Das Team hinter FIAON: Gründer, Vertrieb, Onboarding",
    beschreibung: "Wer bei FIAON arbeitet: Justin Schwarzott (Gründer), Florentine Lombardi (Onboarding), Daniel Stripling (Vertrieb) und das Team am Telefon. Mit Namen.",
    h1: "Ein junges Legal- und FinTech auf dem Weg zum Unicorn.",
    lead: "FIAON ist ein Team aus Vertrieb, Onboarding und Forderungsmanagement – und drei Gesellschaftern, die selbst im Betrieb stehen. Wir bauen das Betriebssystem für Bonität in Deutschland, Österreich und der Schweiz.",
    abschnitte: [
      { h2: "Die Menschen, die Sie am Telefon erreichen.", text: "Vertrieb, Onboarding, Forderungsmanagement – wer bei FIAON anruft, spricht mit einem dieser Menschen. Viele von ihnen waren selbst Kunden." },
      { h2: "Ein Kunde, drei Hände.", text: "Jeder Kunde durchläuft dieselben drei Stationen – und an jeder steht jemand, der seinen Namen kennt: Daniels Team führt das erste Gespräch, Florentines Team übernimmt das Startgespräch und den Fahrplan, die Betreuung gibt Schreiben frei und hält Fristen. Justin liest jede Woche die Zahlen." },
      { h2: "Woran wir uns halten.", text: "Respekt zuerst – Kunden werden gesiezt, immer. Keine Fantasiezahlen – über Konto und Karte entscheidet die Bank. Jede Entscheidung ein Eintrag im Register. Wer geholfen bekam, hilft." },
    ],
    weiter: ["/was-ist-fiaon", "/karriere", "/investoren", "/kontakt", "/fiaon-erfahrungen"],
    krumen: [{ name: "Team", pfad: "/team" }],
    en: {
      pfad: "/en/team",
      titel: "The FIAON team: the people you reach on the phone",
      beschreibung: "Sales, onboarding and collections — anyone who calls FIAON speaks to one of these people. Three shareholders in daily operations, one investor.",
      h1: "A young legal and fintech company on its way to becoming a unicorn.",
      lead: "FIAON is a team in sales, onboarding and collections — and three shareholders who work in the business themselves. We are building the operating system for creditworthiness in Germany, Austria and Switzerland.",
      abschnitte: [
        { h2: "The people you reach on the phone", text: "Sales explains the report and finds the right plan; onboarding leads the first fifteen minutes and the first weeks; collections keeps deadlines and negotiates with creditors. Many in the team were customers themselves and passed the Academy before their first call." },
        { h2: "Who is responsible for what", text: "Justin Schwarzott, founder and managing director: product, strategy, partners. Florentine Lombardi, shareholder: people and onboarding. Daniel Stripling, shareholder: head of sales. Investor and partner: Schwarzott Group." },
        { h2: "What we hold to", text: "Courtesy always, no fantasy numbers, every decision on record, and a team that explains the path because it has walked it.", punkte: ["Get in touch: names, e-mail addresses and phone numbers on this page", "Careers: employed or freelance, remote in Germany, Austria and Switzerland"] },
      ],
      weiter: ["/ueber-uns", "/was-ist-fiaon"],
      krumen: [{ name: "Team", pfad: "/en/team" }],
    },
  },
  "/karriere": {
    pfad: "/karriere", art: "unternehmen", stand: PFEILER, prio: 0.5,
    titel: "Karriere bei FIAON: remote in DACH, fest oder frei",
    beschreibung: "Arbeiten bei FIAON: fest angestellt oder frei, remote in Deutschland, Österreich und der Schweiz. Sieben Bereiche, Academy vor dem ersten Kundengespräch.",
    h1: "Bauen Sie mit an dem, was 100 Millionen Menschen bisher fehlt.",
    lead: "FIAON ist ein junges, schnell wachsendes Start-up mit Sitz in London und Kunden in Deutschland, Österreich und der Schweiz. Wir suchen immer Menschen, die Verantwortung wollen – fest angestellt oder frei, remote oder vor Ort.",
    abschnitte: [
      { h2: "Ein Start-up, das etwas repariert.", text: "Wir bauen das Betriebssystem für Bonität: Menschen sehen, was Auskunfteien über sie speichern, und ändern, was falsch ist. Das ist Arbeit mit Sinn, in einem Tempo, das nur ein junges Unternehmen hat." },
      { h2: "Wo Sie einsteigen können.", text: "Vertrieb, Onboarding, Forderungsmanagement, Kundenbetreuung, Marketing, Technik, Partner – wählen Sie einen Bereich und sehen Sie, was Sie dort tun, was Sie mitbringen und in welcher Form wir zusammenarbeiten." },
      { h2: "Remote, aber nie allein.", text: "Erst lernen, dann Kunden: Niemand spricht mit Kunden, bevor er die Academy bestanden hat. Alles in einem Portal – Softphone, Kalender, Akte, Aufträge. Feste Ansprechpartner: Florentine führt Onboarding und Einschulung, Daniel den Vertrieb." },
      { h2: "In vier Schritten zu uns.", text: "Kein Lebenslauf-Upload, kein Anschreiben. Vier kurze Schritte, drei Minuten. Danach meldet sich Florentine Lombardi persönlich bei Ihnen." },
    ],
    weiter: ["/team", "/was-ist-fiaon", "/fiaon-erfahrungen"],
    krumen: [{ name: "Karriere", pfad: "/karriere" }],
    en: {
      pfad: "/en/careers",
      titel: "Careers at FIAON: remote in DACH, employed or freelance",
      beschreibung: "Working at FIAON: employed or freelance, remote in Germany, Austria and Switzerland. Seven areas, academy before the first customer call.",
      h1: "Help build what 100 million people have been missing.",
      lead: "FIAON is a young, fast-growing start-up based in London with customers in Germany, Austria and Switzerland. We are always looking for people who want responsibility – employed or freelance, remote or on site.",
      abschnitte: [
        { h2: "Where you can join", text: "Sales, onboarding and customer care, receivables management, marketing and content, product and engineering, legal and compliance, finance and operations – mostly remote in DACH." },
        { h2: "Employed or freelance – both regulated honestly", text: "Employment with fixed salary, equipment and a clear development path; freelance work with remuneration per deal and per collected instalment, visible in the portal. Nobody speaks to customers before passing the academy." },
        { h2: "Four steps to join us", text: "No CV upload, no cover letter: choose the area, set the framework, tell us who you are, send. Florentine Lombardi gets in touch with you personally." },
      ],
      weiter: ["/team", "/ueber-uns", "/was-ist-fiaon"],
      krumen: [{ name: "Careers", pfad: "/en/careers" }],
    },
  },
  "/partner": {
    pfad: "/partner", art: "unternehmen", stand: PFEILER, prio: 0.6,
    titel: "Partner werden: Banken, Auskunfteien, Vermittler — FIAON",
    beschreibung: "Für Banken, Kartenherausgeber, Auskunfteien, Inkasso und Vermittler: FIAON bringt Kunden mit reparierter, dokumentierter Bonität – mit Einwilligung.",
    h1: "Kunden, deren Bonität repariert ist, sind die besten Kunden.",
    lead: "FIAON bringt Ihnen keinen Antrag, sondern eine Akte: bereinigte Einträge, dokumentierter Spielraum aus dem Kontoauszug, eine Zahlungshistorie aus zwölf Raten – und die Einwilligung des Kunden, Ihnen genau das zu zeigen.",
    abschnitte: [
      { h2: "Vier Partner. Eine Akte.", text: "Banken und Kartenherausgeber bekommen Neukunden mit Geschichte statt Antrag. Auskunfteien bekommen weniger Streit und saubere Daten. Inkasso bekommt Ratenvereinbarungen, die halten. Vermittler bekommen Provision je Abschluss." },
      { h2: "Was passiert, bevor ein Kunde bei Ihnen ankommt.", text: "Drei Etappen, jede dokumentiert: Einsicht (Auskunft und Kontoauszug), Aktion (vom Kunden freigegebene Schreiben, Ratenvereinbarungen), Zugang (Vorstellung mit Einwilligung und Zahlungshistorie)." },
      { h2: "In vier Schritten zum Pilot.", text: "Anfrage – Gespräch mit der Plattform auf dem Bildschirm – Pilot mit begrenzter Kundenzahl und Auswertung nach 90 Tagen – Anbindung per Schnittstelle oder strukturierter Übergabe. Ein Mensch antwortet innerhalb von zwei Werktagen." },
    ],
    weiter: ["/investoren", "/was-ist-fiaon", "/sicherheit", "/kontakt"],
    krumen: [{ name: "Partner", pfad: "/partner" }],
    en: {
      pfad: "/en/partners",
      titel: "Become a partner: banks, credit bureaus, introducers — FIAON",
      beschreibung: "For banks, card issuers, credit bureaus, debt collectors and introducers: FIAON brings customers with a repaired, documented credit file – with consent.",
      h1: "Customers whose credit file has been repaired are the best customers.",
      lead: "FIAON brings you not an application but a file: cleaned-up entries, documented headroom from the bank statement, a payment history of twelve instalments – and the customer's consent to show you exactly that.",
      abschnitte: [
        { h2: "Four partners. One file.", text: "Banks and card issuers get new customers with a history; credit bureaus get structured requests and complete deletion applications; debt collectors and creditors get instalment agreements that hold; introducers get commission per deal and per collected instalment." },
        { h2: "What happens before a customer arrives with you", text: "Insight (report and bank statement analysis), action (letters approved by the customer, instalment agreements), access (introduction with consent and all documents)." },
        { h2: "Four steps to a pilot", text: "Enquiry, conversation with the platform on screen, pilot with a limited number of customers and joint evaluation after 90 days, then integration and scaling." },
      ],
      weiter: ["/", "/investoren", "/karriere"],
      krumen: [{ name: "Partners", pfad: "/en/partners" }],
    },
  },
  "/investoren": {
    pfad: "/investoren", art: "unternehmen", stand: PFEILER, prio: 0.5,
    titel: "Investoren: das Modell hinter FIAON und der Datenraum",
    beschreibung: "Warum der Platz zwischen Auskunftei und Bank unbesetzt ist, wie FIAON ihn besetzt, drei Erlösquellen, vier Kennzahlen – und der Datenraum unter NDA.",
    h1: "Der größte unbesetzte Platz im Finanzleben von 100 Millionen Menschen.",
    lead: "Score-Apps zeigen eine Zahl. Banken entscheiden. Dazwischen steht niemand. FIAON besetzt diesen Platz: Wir zeigen die Bonität, reparieren sie mit dem Kunden – und öffnen dann die Tür zurück ins Finanzsystem.",
    abschnitte: [
      { h2: "Ein Markt, der nur anzeigt.", text: "Bonität entscheidet über Konto, Wohnung und Finanzierung. Trotzdem ist sie für die meisten Menschen unsichtbar – und für die, die sie sehen, unveränderbar." },
      { h2: "Drei Schichten. Der Burggraben liegt in der Mitte.", text: "Einsicht können viele. Zugang verkaufen Banken. Die Aktion – geprüfte Schreiben, verfolgte Antworten, Ratenvereinbarungen, die halten – besetzt niemand. Daraus entsteht Wissen, das keine App hat." },
      { h2: "Eine Plattform, die selbst arbeitet.", text: "FIAON ist kein Callcenter mit Software, sondern Software mit Menschen an den richtigen Stellen. Die Plattform bucht, mahnt, prüft und antwortet selbst – dokumentiert im Logbuch seit Tag eins." },
      { h2: "Drei Erlösquellen. Eine Beziehung.", text: "Der Kunde zahlt für Einsicht und Aktion. Der Partner zahlt für Zugang. Beides hängt an derselben Akte – deshalb wächst der Wert eines Kunden mit jeder Etappe." },
      { h2: "Woran wir uns messen.", text: "Zeit bis zur ersten Einsicht, Antwortquote auf Schreiben, Graduation-Rate, Raten-Einzugsquote. Die aktuellen Werte liegen im Datenraum und werden monatlich aktualisiert. Zahlen gibt es unter NDA – Antwort innerhalb von zwei Werktagen von Justin Schwarzott persönlich." },
    ],
    weiter: ["/datenraum", "/team", "/was-ist-fiaon", "/demo", "/business/presse"],
    krumen: [{ name: "Investoren", pfad: "/investoren" }],
  },
  "/datenraum": {
    pfad: "/datenraum", art: "unternehmen", stand: PFEILER, prio: 0.3, robots: "noindex,follow",
    titel: "Datenraum: Due Diligence auf Anfrage — FIAON",
    beschreibung: "FIAON wird geführt, als würde morgen verkauft: Entscheidungsregister, Logbuch, Kennzahlen, Verträge und Technik-Dokumentation – auf Anfrage unter NDA.",
    h1: "Geführt, als würde morgen verkauft.",
    lead: "Seit dem ersten Tag hält FIAON jede Entscheidung, jede Änderung und jede Zahl fest – nicht für den Verkauf, sondern weil ein Unternehmen, das jederzeit geprüft werden kann, besser geführt wird. Der Datenraum ist die Folge davon.",
    weiter: ["/investoren", "/team"],
    krumen: [{ name: "Datenraum", pfad: "/datenraum" }],
  },
  "/fiaon-erfahrungen": {
    pfad: "/fiaon-erfahrungen", art: "unternehmen", stand: PFEILER, prio: 0.8,
    titel: "FIAON Erfahrungen: So arbeitet FIAON — ehrlich erklärt",
    beschreibung: "FIAON Erfahrungen: bankbestätigte Zahlen, der Ablauf in drei Schritten, was wir nicht versprechen – und ein Seriositäts-Check, der für jeden Anbieter gilt.",
    h1: "So arbeitet FIAON.",
    lead: "Wer „FIAON Erfahrungen“ sucht, will wissen: Kann ich denen trauen? Die ehrlichste Antwort ist, Ihnen alles Prüfbare hinzulegen – Zahlen aus dem Betrieb, den Ablauf, die Preise, die Grenzen. Und einen Check, mit dem Sie jeden Anbieter prüfen können. Auch uns.",
    abschnitte: [
      { h2: "FIAON in Zahlen", text: "Stand 3. September 2026, bankbestätigt: über 440 zahlende Kunden, 440 bezahlte Monatsraten, drei Länder (Deutschland, Österreich, Schweiz), 20 kostenlose Werkzeuge. Gezählt wird nur, was die Bank bestätigt hat." },
      { h2: "So funktioniert's – in drei Schritten", text: "Antrag mit Festpreis und Startgespräch mit einem Menschen; Einsicht – Bonitätsauswertung aus Ihren Kontoauszügen, Ihre selbst angeforderte Datenkopie Zeile für Zeile gegen § 37a BDSG und die Löschfristen geprüft; Aktion und Zugang – Schreiben nach Ihrer Freigabe, Fristen, Girokonto und Karte beim Partnerinstitut. Die Entscheidung trifft die Bank." },
      { h2: "Der Seriositäts-Check – für jeden Anbieter", text: "Sechs Fragen: Löschgarantie? Erfolgsbeteiligung pro Eintrag? Kostenlose Rechte genannt? Vollständiges Impressum? Zeitdruck? Jeder Schritt sichtbar? FIAON beantwortet sie offen – Festpreis, keine Garantie, Impressum mit Registernummer, zwölf Monatsraten und danach monatlich kündbar." },
      { h2: "Woran Sie unseriöse Anbieter erkennen", text: "Löschgarantien, Erfolgsbeteiligung pro Eintrag, verschwiegene Gratis-Rechte, Vorkasse an anonyme Empfänger, Erfolg über Nacht, Druck statt Klarheit." },
      { h2: "Zwei typische Verläufe", text: "Nachgestellt aus der Praxis: der Eintrag, der nie hätte gemeldet werden dürfen (Löschung nach acht Wochen, Konto nach zehn) – und der berechtigte Eintrag, bei dem keine Löschung möglich ist, aber Ratenvereinbarung, Erledigt-Vermerk und Guthabenkonto den Weg bauen." },
      { h2: "Bewertungen – im Aufbau", text: "FIAON legt die öffentlichen Bewertungsprofile (Trustpilot, ProvenExpert, Google) im September 2026 an; bis echte Bewertungen vorliegen, zeigen wir lieber nichts als erfundene Sterne." },
    ],
    weiter: [SERIOES_PFAD.de, "/was-ist-fiaon", "/preise", "/team", "/sicherheit", "/kontakt", "/privatkunden"],
    krumen: [{ name: "So arbeitet FIAON", pfad: "/fiaon-erfahrungen" }],
    en: {
      pfad: "/en/how-fiaon-works",
      titel: "FIAON reviews: how FIAON works, explained honestly",
      beschreibung: "Bank-confirmed figures, the process in three steps, what we do not promise — and a seriousness check that applies to every provider, including us.",
      h1: "How FIAON works.",
      lead: "Anyone searching for “FIAON reviews” wants to know: can I trust them? The most honest answer is to lay out everything verifiable — figures from operations, the process, the prices, the limits. And a check with which you can test any provider. Including us.",
      abschnitte: [
        { h2: "Figures, not claims", text: "Over 440 paying customers with bank-confirmed payment, 440 paid monthly instalments, three countries, 20 free tools — as of 3 September 2026. Only what the bank has confirmed is counted." },
        { h2: "How it works in three steps", text: "An application with a fixed price and a 15-minute onboarding call; your credit assessment from your bank statements, and the data copy you requested yourself checked line by line against Section 37a BDSG and the deletion deadlines; letters approved by you sent by registered post, deadlines tracked, account and card prepared with the partner institution. The bank decides." },
        { h2: "The seriousness check", text: "Six questions that apply to every provider: deletion guarantees, success fees, concealed free rights, a missing legal notice, time pressure, no insight into the steps. FIAON answers all six — and shows where reviews stand: being set up, nothing invented.", punkte: ["Six warning signs of dubious providers", "Two typical journeys, reconstructed from practice", "Honest up to the no: justified entries stay"] },
      ],
      weiter: ["/preise", "/ueber-uns", "/transparenz", SERIOES_PFAD.de],
      krumen: [{ name: "How FIAON works", pfad: "/en/how-fiaon-works" }],
    },
  },
  // 28.10.2026 (E-445): Search Console — „fiaon seriös“, „ist das abzocke“. 29.10.2026 (E-459): ganz auf FIAON Global (Justin:
  // „alles auf Business“) — Seite im Rahmen der Business-Welt (istBusinessPfad). Hier stehen Kopf, Sprachpaar und Sitemap;
  // Abschnitte und FAQ trägt der Server beim Start aus shared/fiaon-serioes-seite.ts ein (dieselben Sätze wie auf der Seite).
  [SERIOES_PFAD.de]: {
    pfad: SERIOES_PFAD.de, art: "unternehmen", stand: SERIOES_STAND, prio: 0.8, bild: GLOBAL_BILD,
    titel: SERIOES_KOPF.de.titel,
    beschreibung: SERIOES_KOPF.de.beschreibung,
    h1: `${SERIOES_KOPF.de.h1} ${SERIOES_KOPF.de.h1b}`,
    lead: SERIOES_KOPF.de.lead,
    quellen: [{ titel: "Companies House (England and Wales): FIAON LTD, Nr. 17318250", url: COMPANIES_HOUSE_URL }],
    weiter: ["/business/was-ist-fiaon-global", "/business/kosten", "/business/ablauf", "/business/fragen"],
    krumen: [{ name: SERIOES_KOPF.de.krume, pfad: SERIOES_PFAD.de }],
    en: {
      pfad: SERIOES_PFAD.en, bild: GLOBAL_BILD_EN,
      titel: SERIOES_KOPF.en.titel,
      beschreibung: SERIOES_KOPF.en.beschreibung,
      h1: `${SERIOES_KOPF.en.h1} ${SERIOES_KOPF.en.h1b}`,
      lead: SERIOES_KOPF.en.lead,
      weiter: ["/en/business/what-is-fiaon-global", "/en/business/costs", "/en/business/process", "/en/business/faq"],
      krumen: [{ name: SERIOES_KOPF.en.krume, pfad: SERIOES_PFAD.en }],
    },
  },
  // 25.11.2026 (E-530): die Personenseite des Gründers — für die Suche nach seinem Namen und für KI-Suchen die eine Heimat
  // der Person (Entity Home). Ganz im Rahmen von FIAON Global (istBusinessPfad). Hier stehen Kopf, Sprachpaar und Sitemap;
  // Abschnitte, FAQ, Porträt und den Datenblock (ProfilePage + Person) trägt der Server aus shared/fiaon-gruender-seite.ts ein.
  [GRUENDER_PFAD.de]: {
    pfad: GRUENDER_PFAD.de, art: "unternehmen", stand: GRUENDER_STAND, erschienen: GRUENDER_ERSCHIENEN, prio: 0.7, bild: GLOBAL_BILD,
    titel: GRUENDER_KOPF.de.titel,
    beschreibung: GRUENDER_KOPF.de.beschreibung,
    h1: `${GRUENDER_KOPF.de.h1} — ${GRUENDER_KOPF.de.h1b}`,
    lead: GRUENDER_KOPF.de.lead,
    quellen: [{ titel: "Companies House (England and Wales): FIAON LTD, Nr. 17318250", url: COMPANIES_HOUSE_URL }],
    weiter: ["/", "/business/was-ist-fiaon-global", "/business/wissen", "/business/us-firmengruendung"],
    krumen: [{ name: GRUENDER_KOPF.de.krume, pfad: GRUENDER_PFAD.de }],
    en: {
      pfad: GRUENDER_PFAD.en, bild: GLOBAL_BILD_EN,
      titel: GRUENDER_KOPF.en.titel,
      beschreibung: GRUENDER_KOPF.en.beschreibung,
      h1: `${GRUENDER_KOPF.en.h1} — ${GRUENDER_KOPF.en.h1b}`,
      lead: GRUENDER_KOPF.en.lead,
      weiter: ["/en", "/en/business/what-is-fiaon-global", "/en/business/knowledge", "/en/business/us-company-formation"],
      krumen: [{ name: GRUENDER_KOPF.en.krume, pfad: GRUENDER_PFAD.en }],
    },
  },


  // ── Zehn-Seiten-Plan, 02.09.2026 (E-083): die ersten sechs ───────────────
  // 05.09.2026 (E-124): Justins Buchungsseite — ein Link zum Weitergeben, nicht
  // zum Finden. noindex, damit Google keine Termine beim Gründer anpreist.
  "/justin": {
    pfad: "/justin", art: "unternehmen", stand: "2026-09-05", prio: 0.1, robots: "noindex,follow", ...START_BILD_DE,
    titel: "Termin mit Justin Schwarzott, Gründer von FIAON",
    beschreibung: "Wählen Sie eine Zeit – Justin Schwarzott ruft Sie an. 30 Minuten, telefonisch, höchstens drei Gespräche am Tag. Für Partner, Investoren, Presse und Kunden.",
    h1: "Sprechen Sie direkt mit dem Gründer.",
    lead: "Wählen Sie einen Tag und eine Uhrzeit – Justin Schwarzott ruft Sie zur vereinbarten Zeit an. 30 Minuten, telefonisch, kostenfrei.",
    weiter: ["/kontakt", "/team", "/investoren"],
    krumen: [{ name: "Termin mit dem Gründer", pfad: "/justin" }],
  },
  "/termin": { pfad: "/termin", art: "unternehmen", stand: PFEILER, prio: 0.9,
    titel: "Startgespräch buchen: 15 Minuten mit einem Menschen",
    beschreibung: "Lieber erst reden? Zeitfenster wählen – ein Mitarbeiter ruft Sie an, erklärt, was Ihre Auskunft hergibt und welches Paket passt. Kostenlos.",
    h1: "Lieber erst reden?",
    lead: "15 Minuten am Telefon, ein Mensch, der die Auskunft lesen kann. Sie sagen, was Sie beschäftigt – wir sagen, was geht, was nicht geht und was es kosten würde. Wählen Sie ein Zeitfenster; der Rückruf kommt spätestens am nächsten Werktag.",
    abschnitte: [{ h2: "Was in den 15 Minuten passiert.", text: "Ihre Lage, was die Auskunft hergibt, Ihr Ziel, der ehrliche Vorschlag (Werkzeuge, Bonitätsauswertung oder Paket) und die nächsten Schritte – dieselbe Agenda wie in jedem Startgespräch." }, { h2: "Zeitfenster wählen – wir rufen an.", text: "Name, Telefon, E-Mail, Land, Wunsch-Zeitfenster und Anliegen. Kostenlos, ohne Verpflichtung, werktags 9 bis 19 Uhr." }, { h2: "Warum reden, bevor Sie etwas kaufen?", text: "Weil die Antwort manchmal „Sie brauchen uns nicht“ lautet: Bei einem klaren Eintrag reichen die Werkzeuge; die Frist, die gerade läuft, klären wir in zwei Minuten; das passende Paket ist selten das größte." }],
    weiter: ["/kontakt", "/preise", "/werkzeuge/eintrag-pruefen", "/fiaon-erfahrungen", "/hilfe"],
    krumen: [{ name: "Startgespräch buchen", pfad: "/termin" }],
    en: {
      pfad: "/en/book-a-call",
      titel: "Book a call: 15 minutes with a person, free | FIAON",
      beschreibung: "Rather talk first? Choose a time slot — one of our team calls you, explains what your report shows and which plan fits. Free and without obligation.",
      h1: "Rather talk first?",
      lead: "15 minutes on the phone with a person who can read a credit report. You say what is on your mind — we say what is possible, what is not and what it would cost. Choose a time slot; the call comes back on the next working day at the latest.",
      abschnitte: [
        { h2: "What happens in the 15 minutes", text: "Your situation, what the report shows, your goal, the honest suggestion, the next steps — the same agenda our team follows in every onboarding call. Sometimes the answer is that the free tools are enough." },
        { h2: "Choose a time slot — we call you", text: "Name, phone, e-mail, country, preferred time slot and topic. Your details go straight to the team; nobody outside FIAON sees them. Free, no obligation, on the next working day at the latest. Our team speaks English." },
      ],
      weiter: ["/kontakt", "/preise"],
      krumen: [{ name: "Book a call", pfad: "/en/book-a-call" }],
    },
  },
  "/hilfe": { pfad: "/hilfe", art: "unternehmen", stand: PFEILER, prio: 0.8,
    titel: "Hilfe-Center: Antworten zu Antrag, Zahlung, Auskunft",
    beschreibung: "Antrag, Zahlung, Auskunft, Schreiben, Konto und Karte, Kündigung, Datenschutz, Mitarbeiter werden: das FIAON-Hilfe-Center mit Suche.",
    h1: "Antworten, bevor Sie fragen müssen.",
    lead: "Acht Themen, dieselben Antworten wie am Telefon und im Assistenten. Suchen Sie – oder öffnen Sie das Thema, das gerade dran ist.",
    // 05.10.2026, E-283: der neue Antrag wie client/src/i18n/hilfe.ts (vorher „Zwei Minuten Antrag, Passwort, „Jetzt aktivieren“…“) und die Laufzeit nach AGB § 6.
    abschnitte: [{ h2: "Antrag und Start", text: "Ihre Angaben in rund fünf Minuten, Prüfung direkt im Antrag, persönliche PIN, Paket und Ziel-Limit, Vertrag am Bildschirm unterschreiben, erste Rate per QR-Code, Startgespräch nach Zahlungseingang." }, { h2: "Zahlung und Raten", text: `Jede Rate per Überweisung, Zahlungskalender, Rechnung je Rate; die Bonitätsauswertung: ${AUSK_EINZELN} einzeln, mit laufendem Paket ${AUSK_MIT_PAKET}, für neue Paketkunden enthalten.` }, { h2: "Auskunft und Einträge", text: "Die Bonitätsauswertung aus Ihren Kontoauszügen; Ihre Datenkopie von SCHUFA, KSV1870, CRIF, Intrum oder dem Betreibungsregister fordern Sie selbst an; jeder Eintrag eingeordnet; der neue SCHUFA-Score je Kriterium." }, { h2: "Schreiben und Fristen", text: "Fertige Vorlagen, Freigabe vor dem Versand, Einschreiben ab Pro, ein Monat Antwortfrist, Beschwerde bei der Aufsicht." }, { h2: "Konto und Karte", text: "Der Antrag auf das Girokonto unserer Partnerbank (bei Wohnsitz in Deutschland), die Karte, sobald die Akte die Schwelle erreicht – die Bank entscheidet; Karten-Readiness als Fortschritt." }, { h2: "Kündigung und Widerruf", text: "Zwölf Monatsraten, danach monatlich kündbar, formlos; 14 Tage Widerruf; Löschung auf Wunsch binnen 30 Tagen." }, { h2: "Datenschutz und Sicherheit", text: "Server in Frankfurt, verschlüsselt; Akte nur für Ansprechpartner und Betreiber; kein Zugriff auf Online-Banking." }, { h2: "Mitarbeiter werden", text: "Bewerbung in vier Schritten, fest oder frei, remote in DACH, Academy vor dem ersten Kundengespräch." }],
    weiter: ["/kontakt", "/termin", "/preise", "/sicherheit", "/werkzeuge", "/karriere"],
    krumen: [{ name: "Hilfe-Center", pfad: "/hilfe" }],
    en: {
      pfad: "/en/help",
      titel: "Help centre: answers on application, payment and report",
      beschreibung: "Application, payment, report, letters, account and card, cancellation, privacy, joining the team: the FIAON help centre answers the most common questions.",
      h1: "Answers, before you have to ask.",
      lead: "Eight topics, the same answers as on the phone and in the assistant. Search — or open the topic that is on your mind.",
      abschnitte: [
        { h2: "Eight topics", text: "Application and start, payment and instalments, report and entries, letters and deadlines, account and card, cancellation and withdrawal, privacy and security, joining the team — every answer follows the same rules as on the phone: bank-confirmed means paid, the bank decides on account and card, twelve monthly instalments, then cancellable monthly and informally." },
        { h2: "Three ways to a person", text: "The assistant on the contact page answers straight away. Customers reach their contact person in the customer area under Help. Everyone else: by phone on weekdays on " + HOTLINES_EN + ", otherwise by e-mail at support@fiaon.com, a reply within one working day." },
      ],
      weiter: ["/kontakt", "/termin"],
      krumen: [{ name: "Help", pfad: "/en/help" }],
    },
  },
  "/vergleich": { pfad: "/vergleich", art: "pfeiler", stand: PFEILER, prio: 0.9,
    titel: "FIAON, Anwalt, Score-App oder selbst? Der Vergleich",
    beschreibung: "SCHUFA-Eintrag löschen lassen: FIAON, Anwalt, Score-App oder selbst im ehrlichen Vergleich – Kosten, Dauer, Verfolgung, Konto danach.",
    h1: "Anwalt, App, selbst – oder FIAON?",
    lead: "Vier Wege führen zu einer sauberen Auskunft, und keiner ist immer der richtige. Hier stehen Kosten, Dauer und Grenzen nebeneinander – inklusive der Fälle, in denen Sie uns nicht brauchen.",
    abschnitte: [{ h2: "Vier Wege nebeneinander.", text: `Selbst mit Werkzeugen (0 Euro plus Porto), Score-App (0 Euro, zeigt nur), Anwalt (150–300 Euro je Schreiben, unersetzlich bei Klage und Schadensersatz), FIAON (Pakete 7,99–99,99 Euro im Monat über zwölf Raten, Bonitätsauswertung für neue Paketkunden enthalten, einzeln ${AUSK_EINZELN}; Versand, Nachfassen, Raten, Konto und Karte vorbereitet). Kein Weg löscht berechtigte Einträge vor der Frist.` }, { h2: "Drei Fragen, ein Weg.", text: "Lage, Zeit, Ziel – zwei der vier Antworten führen weg von FIAON: zum Anwalt bei Streit und Schadensersatz, zu den kostenlosen Werkzeugen bei einem klaren Eintrag." }, { h2: "Die drei Alternativen – fair betrachtet.", text: "Selbermachen ist der günstigste Weg, wenn Sie dranbleiben. Score-Apps sehen, handeln nicht. Der Anwalt ist unersetzlich, wenn es streitig wird – und für den ersten Löschantrag oft teurer als nötig." }],
    weiter: ["/schufa-eintrag-loeschen", "/werkzeuge/widerspruch", "/preise", "/fiaon-erfahrungen", "/termin", "/werkzeuge"],
    krumen: [{ name: "Vergleich", pfad: "/vergleich" }],
    en: {
      pfad: "/en/compare",
      titel: "FIAON, a lawyer, a score app or yourself? The comparison",
      beschreibung: "Having a SCHUFA entry deleted: FIAON, a lawyer, a score app or doing it yourself in an honest comparison — cost, duration, follow-up, account afterwards.",
      h1: "Lawyer, app, yourself — or FIAON?",
      lead: "Four routes lead to a clean report, and none is always the right one. Here cost, duration and limits stand side by side — including the cases in which you do not need us.",
      abschnitte: [
        { h2: "Four routes side by side", text: "Doing it yourself with the free tools costs nothing but time; a score app shows but does not act; a lawyer is irreplaceable in court and for damages; FIAON explains, checks, sends, follows up and prepares account and card for a fixed price over twelve instalments. No route deletes justified, lawfully reported entries before the deadline." },
        { h2: "Three questions, one route", text: "Situation, time and goal decide: a clear single entry fits doing it yourself; a refused deletion or a claim for damages fits a lawyer; several entries or an account as the goal fit FIAON. Two of the four answers lead away from FIAON." },
      ],
      weiter: ["/preise", "/fiaon-erfahrungen"],
      krumen: [{ name: "Comparison", pfad: "/en/compare" }],
    },
  },
  "/ueber-uns": { pfad: "/ueber-uns", art: "unternehmen", stand: PFEILER, prio: 0.7,
    titel: "Über FIAON: Geschichte, Meilensteine und Haltung",
    beschreibung: "Warum es FIAON gibt, wer dahintersteht, was seit der Gründung passiert ist und woran sich das Haus hält: Sie-Form, keine Garantien, alles im Register.",
    h1: "Der Platz, den niemand besetzt hatte.",
    lead: "Score-Apps zeigen eine Zahl. Banken entscheiden. Dazwischen stand niemand – bis FIAON. Hier steht, warum es uns gibt, was seit der Gründung passiert ist und woran wir uns halten. Mit Daten, nicht mit Gefühlen.",
    abschnitte: [{ h2: "Warum es FIAON gibt.", text: "100 Millionen Menschen in DACH haben einen Eintrag; Score-Apps zeigen, Anwälte klagen, Schuldnerberatungen warten. FIAON besetzt den Platz dazwischen: Einsicht, Aktion, Zugang." }, { h2: "Was seit der Gründung passiert ist.", text: "Frühjahr 2026 Plattform; 3. Juli 2026 Eintragung als FIAON LTD (Company No. 17318250); 4. Juli 2026 erste bankbestätigte Zahlung; August 2026 Team, Academy, Ratgeber, Werkzeuge; 24. August 2026 Server nach Frankfurt; 2. September 2026 über 440 zahlende Kunden und 20 Werkzeuge." }, { h2: "Woran wir uns halten.", text: "Sie-Form immer, keine Fantasiezahlen, jede Entscheidung ein Eintrag im Register, wem geholfen wurde, hilft." }, { h2: "Sitz London, Betrieb in DACH.", text: "FIAON LTD im britischen Handelsregister mit öffentlichen Unterlagen; Server in Frankfurt, Team und Kunden in Deutschland, Österreich und der Schweiz; eine Gesellschaft im EWR ist in Vorbereitung." }],
    weiter: ["/team", "/was-ist-fiaon", "/fiaon-erfahrungen", "/transparenz", "/business/presse", "/investoren"],
    krumen: [{ name: "Über FIAON", pfad: "/ueber-uns" }],
    en: {
      pfad: "/en/about",
      titel: "About FIAON: history, milestones and principles",
      beschreibung: "Why FIAON exists, who is behind it, what has happened since it was founded and what the company holds to: courtesy, no guarantees, every decision recorded.",
      h1: "The place nobody had taken.",
      lead: "Score apps show a number. Banks decide. In between stood nobody — until FIAON. Here is why we exist, what has happened since we were founded and what we hold to. With data, not feelings.",
      abschnitte: [
        { h2: "Why FIAON exists", text: "100 million people in Germany, Austria and Switzerland have an entry with SCHUFA, KSV or CRIF; most do not know what it says. Score apps show the number, lawyers are there for the lawsuit, debt counselling has waiting lists. FIAON takes the place in between: insight, action, access." },
        { h2: "Milestones since the founding", text: "Platform built in spring 2026; registered as FIAON LTD on 3 July 2026 (Company No. 17318250); first bank-confirmed payment on 4 July 2026; team, Academy, guides and tools in August 2026; servers moved to Frankfurt on 24 August 2026; over 440 paying customers and 20 free tools as of 2 September 2026. Every point can be verified in the register, the logbook or the database." },
        { h2: "Registered in London, operating in DACH", text: "FIAON LTD is registered at Companies House with publicly available filings. Servers and database are in Frankfurt, team and customers are in Germany, Austria and Switzerland. A company in the EEA is being prepared.", punkte: ["Courtesy, always", "No fantasy numbers — the bank decides", "Every decision on record", "Those who were helped, help"] },
      ],
      weiter: ["/was-ist-fiaon", "/preise"],
      krumen: [{ name: "About FIAON", pfad: "/en/about" }],
    },
  },
  "/transparenz": { pfad: "/transparenz", art: "unternehmen", stand: PFEILER, prio: 0.7,
    titel: "FIAON Transparenzbericht: Zahlen mit Definition, Stand",
    beschreibung: "Was FIAON misst und veröffentlicht: zahlende Kunden, bezahlte Raten, Länder, Werkzeuge, Ratgeber – bankbestätigt, mit Definition und Stand.",
    h1: "Zahlen, die man nachrechnen kann.",
    lead: "Kein Marktteilnehmer zeigt, wie viele Kunden wirklich bezahlt haben und wie viele Raten wirklich eingegangen sind. FIAON tut es – mit Definition, Stand und Herkunft. Und sagt, was noch nicht gemessen ist.",
    abschnitte: [{ h2: "Die Zahlen, Stand 3. September 2026", text: "440 zahlende Kunden (bankbestätigt, ohne Testkonten und Dubletten, auf Zehner gerundet), 440 bezahlte Monatsraten, Kunden nach Land DE 277 · AT 157 · CH 4, 20 Werkzeuge, 57 Ratgeber – live aus derselben Zählung wie das Chefbüro. Nächste Aktualisierung Anfang Oktober 2026." }, { h2: "Jede Zahl mit Definition.", text: "Zahlende Kunden: Bestellung mit bankbestätigter Zahlung, Dubletten und Testkonten ausgeschlossen. Bezahlte Raten: Zahlungsdatum im Bankbuch, stornierte ausgeschlossen." }, { h2: "Die vier Nordstern-Kennzahlen – in Messung.", text: "Zeit bis zur ersten Einsicht, Antwortquote auf Schreiben, Graduation-Rate, Raten-Einzugsquote – veröffentlicht, sobald sie über ein Quartal belastbar sind, nicht vorher." }, { h2: "Was hier nicht steht", text: "Keine Bewertungen, die es noch nicht gibt; keine Umsätze außerhalb des Datenraums; keine Einzelfälle ohne Freigabe; keine Erfolgsquote ohne belastbare Antwortquote." }],
    weiter: ["/fiaon-erfahrungen", "/status", "/investoren", "/ueber-uns", "/preise"],
    krumen: [{ name: "Transparenzbericht", pfad: "/transparenz" }],
    en: {
      pfad: "/en/transparency",
      titel: "FIAON transparency report: figures with definition and date",
      beschreibung: "What FIAON measures and publishes: paying customers, paid instalments, countries, tools, guides — bank-confirmed, with definition, date and source.",
      h1: "Figures you can check yourself.",
      lead: "No market participant shows how many customers have really paid and how many instalments have really arrived. FIAON does — with definition, date and source. And says what has not been measured yet.",
      abschnitte: [
        { h2: "The figures as of 3 September 2026", text: "440 paying customers with bank-confirmed payment (rounded to tens, without test accounts and duplicates), 440 paid monthly instalments, 277 customers in Germany, 157 in Austria and 4 in Switzerland, 20 free tools and 57 guides — measured in the platform's database with the same definitions the management uses internally. Next update at the beginning of October 2026." },
        { h2: "Four north-star metrics being measured", text: "Time to first insight, reply rate on letters, graduation rate into an account or finance, instalment collection rate. Published as soon as they are reliable over a quarter — not before." },
        { h2: "What is not here", text: "No reviews that do not exist yet, no revenue outside the data room, no individual cases without approval, no success rate of deleted entries until the reply rate is reliable." },
      ],
      weiter: ["/fiaon-erfahrungen", "/ueber-uns"],
      krumen: [{ name: "Transparency report", pfad: "/en/transparency" }],
    },
  },
  "/status": { pfad: "/status", art: "unternehmen", stand: PFEILER, prio: 0.5,
    titel: "FIAON Status: Verfügbarkeit, Datenstandort, Störungen",
    beschreibung: "Läuft FIAON gerade? Live-Prüfung, Datenstandort Frankfurt, Verschlüsselung, Regeln für Wartung und die Liste bekannter Störungen – prüfbar.",
    h1: "Läuft FIAON gerade?",
    lead: "Diese Seite fragt die Plattform beim Öffnen selbst – und sagt Ihnen, wo Ihre Daten liegen, wie sie geschützt sind und was zuletzt nicht funktioniert hat. Keine Marketingzahlen, nur Prüfbares.",
    abschnitte: [{ h2: "Datenstandort und Schutz.", text: "Frankfurt am Main (EU) für Anwendung und Datenbank, Umzug abgeschlossen am 24.08.2026; TLS-verschlüsselt; Zugriff nur für Ansprechpartner und Betreiber; Zahlung per Überweisung, keine Kartendaten bei FIAON; Deploys unterbrechungsfrei über Gesundheitspfad; Löschung auf Wunsch binnen 30 Tagen." }, { h2: "Bekannte Störungen – ehrlich geführt.", text: "27.08.2026, rund 12 Stunden: Kundenbereich nach Anmeldung nicht erreichbar – eine Datenbankabfrage schlug fehl; seither Praxistest gegen die echte Datenbank vor jedem Deploy und ein Gesundheitspfad für unterbrechungsfreies Umschalten." }],
    weiter: ["/sicherheit", "/transparenz", "/kontakt", "/privacy"],
    krumen: [{ name: "Status", pfad: "/status" }],
    en: {
      pfad: "/en/status",
      titel: "FIAON status: availability, data location, incidents",
      beschreibung: "Is FIAON up right now? Live check of the platform, data location Frankfurt, encryption, maintenance rules and the list of known incidents – verifiable.",
      h1: "Is FIAON up right now?",
      lead: "This page queries the platform itself when it opens – and tells you where your data is, how it is protected and what last failed. No marketing figures, only what can be verified.",
      abschnitte: [
        { h2: "Data location and protection", text: "Frankfurt am Main, EU region, for application and database; TLS-encrypted transfer; encrypted storage; access only for the responsible contact and the operators; payment by bank transfer, no card data; deploys without interruption; complete deletion on request after the contract ends." },
        { h2: "Known incidents – kept honestly", text: "What did not work is listed with cause and consequence. 27 August 2026: customer area unreachable after login for around 12 hours; since then a practical test against the live database before every deploy." },
      ],
      weiter: ["/sicherheit", "/transparenz", "/kontakt"],
      krumen: [{ name: "Status", pfad: "/en/status" }],
    },
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PFEILERSEITEN — jede beantwortet eine Suchfrage vollständig
  // ═════════════════════════════════════════════════════════════════════════
  "/schufa-eintrag-loeschen": {
    pfad: "/schufa-eintrag-loeschen", art: "pfeiler", stand: PFEILER, prio: 0.9,
    titel: "SCHUFA-Eintrag löschen lassen: Fristen, Rechte, Weg",
    beschreibung: "SCHUFA-Eintrag löschen lassen: Welche Einträge angreifbar sind (§ 37a BDSG), alle Löschfristen als Tabelle, der Weg in 4 Schritten mit freien Werkzeugen.",
    h1: "SCHUFA-Eintrag löschen lassen.",
    lead: "Welche Einträge angreifbar sind, welche Löschfristen gelten und wie der Weg in vier Schritten aussieht – mit kostenlosen Werkzeugen für jeden Schritt. Ehrlich: Berechtigte, zulässig gemeldete Einträge bleiben bis zum Fristablauf.",
    abschnitte: [
      { h2: "Welche Einträge angreifbar sind", text: "Drei Angriffspunkte, die in der Praxis am häufigsten tragen.", punkte: ["Ohne die Voraussetzungen gemeldet: Eine offene Forderung darf nur gemeldet werden nach mindestens zwei schriftlichen Mahnungen, die erste mindestens vier Wochen her, mit vorherigem Hinweis auf die Meldung und ohne Ihren Widerspruch (§ 37a Abs. 3 BDSG, bis 19. November 2026 § 31 BDSG).", "Verfristet und trotzdem noch da: Drei Jahre nach Erledigung, 18 Monate bei der 100-Tage-Regel, sechs Monate nach Restschuldbefreiung, zwölf Monate für Kreditanfragen.", "Schlicht falsch: Falscher Betrag, falsches Datum, falsche Person, doppelt gemeldet, Erledigung nie nachgetragen – unrichtige Daten müssen berichtigt werden (Art. 16 DSGVO)."] },
      { h2: "Die Löschfristen auf einen Blick", text: "Stand der Verhaltensregeln 2024 – taggenau gerechnet, nicht mehr zum Jahresende: erledigte Forderung drei Jahre, 100-Tage-Fälle 18 Monate, Restschuldbefreiung sechs Monate, Kreditanfrage zwölf Monate, Girokonto und Karte mit der Beendigung." },
      { h2: "Der Weg in vier Schritten", text: "Alles davon können Sie selbst tun – die Werkzeuge bereiten jeden Schritt kostenlos vor: Datenkopie anfordern (Art. 15 DSGVO), jeden Eintrag prüfen, Löschung oder Berichtigung schriftlich verlangen, Antwort nachhalten und bei Bedarf zur Datenschutzbehörde eskalieren." },
    ],
    weiter: ["/werkzeuge/eintrag-pruefen", "/werkzeuge/loeschfrist", "/werkzeuge/selbstauskunft", "/eintrag-verjaehrung", "/inkasso-brief-erhalten", "/schufa-score-verstehen", "/selbstauskunft-checkliste", "/privatkunden"],
    krumen: [{ name: "SCHUFA-Eintrag löschen", pfad: "/schufa-eintrag-loeschen" }],
    en: {
      pfad: "/en/delete-a-schufa-entry",
      titel: "Deleting a SCHUFA entry: deadlines, rights, route | FIAON",
      beschreibung: "Deleting a SCHUFA entry: which entries can be challenged (Section 37a BDSG), all deletion periods as a table, the route in four steps with free tools.",
      h1: "Deleting a SCHUFA entry.",
      lead: "Which entries can be challenged, which deletion periods apply and what the route looks like in four steps – with free tools for every step. Honestly: justified, lawfully reported entries stay until their period expires.",
      abschnitte: [
        { h2: "Which entries can be challenged", text: "Reported without the requirements of Section 37a BDSG (at least two written reminders, the first at least four weeks ago, prior notice, claim not disputed), past the deletion period, or simply wrong under Article 16 GDPR — three points of attack that most often succeed in practice." },
        { h2: "The deletion periods at a glance", text: "Settled claim three years after settlement; settled within 100 days of the report 18 months; discharge of residual debt six months; loan enquiry twelve months; contract data on termination; open undisputed claims three years from the report, restarted by every new report." },
        { h2: "The route in four steps", text: "Request the data copy, hold every entry against the rules, demand deletion or rectification in writing with a deadline, and if refused go to the ombudsman and the supervisory authority — every step prepared by a free tool.", punkte: ["Request the data copy (Article 15 GDPR)", "Check an entry against Section 37a BDSG", "Calculate the deletion deadline to the day"] },
      ],
      weiter: ["/eintrag-verjaehrung", "/selbstauskunft-checkliste", "/schufa-score-verstehen", "/inkasso-brief-erhalten"],
      krumen: [{ name: "Deleting a SCHUFA entry", pfad: "/en/delete-a-schufa-entry" }],
    },
  },
  "/bonitaet-verbessern": {
    pfad: "/bonitaet-verbessern", art: "pfeiler", stand: PFEILER, prio: 0.9,
    titel: "Bonität verbessern: die Hebel, die wirklich wirken",
    beschreibung: "Bonität verbessern: Welche Maßnahmen wirklich wirken, welche Monate brauchen und welche nichts bringen – mit 90-Tage-Plan und kostenlosen Werkzeugen.",
    h1: "Bonität verbessern — was wirklich wirkt.",
    lead: "Die Hebel nach Wirkung geordnet: Welche Maßnahmen in Wochen wirken, welche Monate brauchen und welche gar nichts bringen – mit 90-Tage-Plan und den Regeln hinter SCHUFA-, KSV- und CRIF-Score.",
    abschnitte: [
      { h2: "Die großen Hebel", text: "Wirkung in Wochen bis Monaten – hier beginnt jede ernsthafte Verbesserung.", punkte: ["Angreifbare Einträge entfernen: Negativeinträge sind das schwerste Einzelmerkmal, ein erheblicher Teil ist angreifbar.", "Dispo ausgleichen, Rücklastschriften stoppen: Für die Bank ist der Kontoauszug die Wahrheit.", "Anfragen bündeln: Mehrere Anfragen für Girokonten und Kreditkarten in einem Zeitraum von 28 Tagen gelten im Score als eine."] },
      { h2: "Die stillen Hebel", text: "Wirkung über Monate – unspektakulär, aber sie tragen die Historie: alles pünktlich ohne Ausnahme, wenige, alte, stabile Verträge, einmal im Jahr die Datenkopie." },
      { h2: "Der 90-Tage-Plan", text: "Tage 1–14 Wissen: Datenkopien anfordern, Kontoauszüge durchsehen. Tage 15–45 Aufräumen: jeden Eintrag prüfen, Löschung und Berichtigung schriftlich verlangen. Tage 46–90 Festigen: Dauerauftrag, Zweitkonten schließen, Antworten nachhalten." },
    ],
    weiter: ["/schufa-score-verstehen", "/schufa-eintrag-loeschen", "/schufa-neutral-anfragen", "/ratenzahlung-und-bonitaet", "/girokonto-trotz-negativer-bonitaet", "/werkzeuge/schulden-check", "/werkzeuge", "/privatkunden"],
    krumen: [{ name: "Bonität verbessern", pfad: "/bonitaet-verbessern" }],
    en: {
      pfad: "/en/strengthen-your-credit-file",
      titel: "Strengthening your credit file: the levers ranked by effect",
      beschreibung: "Which measures really work, which take months and which achieve nothing — with a 90-day plan, free tools and the rules behind SCHUFA, KSV and CRIF scores.",
      h1: "Strengthening your credit file — what really works.",
      lead: "Most advice about the score is folklore. Here the levers are in order of their effect — with an honest statement of how long each one takes.",
      abschnitte: [
        { h2: "The big levers", text: "Remove challengeable entries (Section 37a BDSG, expiry, errors), clear the overdraft and stop returned direct debits, make rate enquiries instead of credit enquiries. Effect within weeks to months." },
        { h2: "The quiet levers", text: "Everything on time without exception, few old stable contracts, the free data copy once a year. Effect over months — they carry the history." },
        { h2: "The 90-day plan", text: "Days 1–14 know, days 15–45 tidy up, days 46–90 consolidate — each stage with the free tool that prepares it. Only the credit bureaus calculate scores; nobody can guarantee a particular change." },
      ],
      weiter: ["/schufa-score-verstehen", "/kreditkarte"],
      krumen: [{ name: "Strengthening your credit file", pfad: "/en/strengthen-your-credit-file" }],
    },
  },
  "/kredit-ohne-schufa": {
    pfad: "/kredit-ohne-schufa", art: "pfeiler", stand: PFEILER, prio: 0.9,
    titel: "Kredit ohne SCHUFA: Was wirklich dahintersteckt",
    beschreibung: "Kredit ohne SCHUFA: Was es seriös gibt, was es kostet, woran Sie Betrug in 30 Sekunden erkennen – und warum der bessere Weg meist über die Auskunft führt.",
    h1: "Kredit ohne SCHUFA — die ganze Wahrheit.",
    lead: "Was es seriös tatsächlich gibt, was es kostet, woran Sie Betrug in 30 Sekunden erkennen – und warum der bessere Weg meist ist, die Auskunft in Ordnung zu bringen. FIAON vermittelt keine Kredite.",
    abschnitte: [
      { h2: "Was es seriös tatsächlich gibt", text: "Der „Schweizer Kredit“: Ausländische Banken (heute vor allem aus Liechtenstein) vergeben Kredite ohne SCHUFA-Abfrage und ohne Meldung – feste Summen, feste Laufzeiten. Ohne Einkommen: nichts. Teurer, immer: 10 bis 16 Prozent effektiv statt 5 bis 9 beim regulären Ratenkredit." },
      { h2: "Betrug in 30 Sekunden erkennen", text: "Drei Muster, ein Grundsatz: Seriöse Kreditgeber verlangen niemals Geld, bevor Geld fließt. Vorkosten vor der Auszahlung, Hausbesuch mit Nebenprodukten, Garantieversprechen wie „100 % Zusage“." },
      { h2: "Der bessere Weg: die Auskunft in Ordnung bringen", text: "Der Umgehungskredit behandelt das Symptom. Die Ursache steht in Ihrer Auskunft – und ist oft angreifbar: Datenkopie anfordern, jeden Eintrag prüfen, dann erst zum Kredit – zu Zinsen, die um Prozentpunkte unter dem Kredit ohne SCHUFA liegen." },
    ],
    weiter: ["/schufa-eintrag-loeschen", "/werkzeuge/kreditrechner", "/werkzeuge/eintrag-pruefen", "/schufa-neutral-anfragen", "/girokonto-trotz-negativer-bonitaet", "/ratenzahlung-und-bonitaet", "/bonitaet-verbessern"],
    krumen: [{ name: "Kredit ohne SCHUFA", pfad: "/kredit-ohne-schufa" }],
    en: {
      pfad: "/en/loans-without-schufa",
      titel: "Loans without SCHUFA: what is really behind them",
      beschreibung: "What legitimately exists, what it costs, how to spot fraud in 30 seconds — and why the better route is usually to put your credit file in order.",
      h1: "Loans without SCHUFA — the whole truth.",
      lead: "They exist. They are small, expensive and strictly checked — and around them stands the biggest fraud industry in the German credit market. Here is what you need to know before you sign anywhere.",
      abschnitte: [
        { h2: "What legitimately exists", text: "So-called Swiss loans from foreign banks without a SCHUFA enquiry: fixed sums of €3,500 to €7,500, terms around 40 months, effective rates of 10 to 16 per cent, an attachable income required. Without income there is nothing." },
        { h2: "Spot fraud in 30 seconds", text: "Advance costs before the payout, home visits with add-on products, guarantee promises such as “100 % approval”. Legitimate lenders never demand money before money flows." },
        { h2: "The better route", text: "Request the data copy, check every entry, enforce deletion where it can be challenged — then the normal credit market is open again at normal rates. FIAON does not broker loans." },
      ],
      weiter: ["/schufa-neutral-anfragen", "/girokonto-trotz-negativer-bonitaet"],
      krumen: [{ name: "Loans without SCHUFA", pfad: "/en/loans-without-schufa" }],
    },
  },
  "/auskunfteien": {
    pfad: "/auskunfteien", art: "pfeiler", stand: PFEILER, prio: 0.8,
    titel: "Auskunfteien im Vergleich: SCHUFA, KSV1870, CRIF",
    beschreibung: "SCHUFA, KSV1870, CRIF und Betreibungsregister im Vergleich: Wer speichert was, welche Rechte gelten, welche Löschfristen laufen – in DE, AT und CH.",
    h1: "Drei Länder, drei Regelwerke — ein Überblick.",
    lead: "SCHUFA, KSV1870, CRIF und das Schweizer Betreibungsregister im Vergleich: Wer speichert was, welche Rechte gelten, welche Löschfristen laufen – und was in Österreich und der Schweiz anders ist.",
    abschnitte: [
      { h2: "Die drei Systeme", text: "Gleicher Zweck, verschiedene Regeln – die Unterschiede stecken in Fristen und Rechtsgrundlagen.", punkte: ["SCHUFA und die DSGVO: Rund 68 Millionen erfasste Personen, Datengrundlage sind Vertrags- und Zahlungsdaten der Vertragspartner. Rechte: kostenlose Datenkopie, Berichtigung, Löschung.", "KSV1870 und die Warnliste: Der Kreditschutzverband führt neben Bonitätsdaten die „Warnliste“ der Banken. Die DSGVO gilt unmittelbar.", "CRIF, Intrum – und das Betreibungsregister: In der Schweiz wiegt das staatliche Betreibungsregister schwerer als jede private Auskunft."] },
      { h2: "Der direkte Vergleich", text: "Die Zahlen, die man ständig braucht – nebeneinander: Rechtsgrundlage, Speicherfristen, Kosten der Auskunft, Weg zur Löschung, Beschwerdestelle." },
      { h2: "Für Österreich und die Schweiz im Detail", text: "Die Länderseiten erklären Besonderheiten, Wege und Fristen vor Ort – und was FIAON in jedem Land konkret tut." },
    ],
    weiter: ["/oesterreich", "/schweiz", "/bonitaetsauskunft-beantragen", "/werkzeuge/selbstauskunft", "/eintrag-verjaehrung", "/selbstauskunft-checkliste", "/glossar-bonitaet"],
    krumen: [{ name: "Auskunfteien", pfad: "/auskunfteien" }],
    en: {
      pfad: "/en/credit-bureaus",
      titel: "SCHUFA, KSV1870, CRIF: credit bureaus compared | FIAON",
      beschreibung: "Who stores what in Germany, Austria and Switzerland — rights, deletion deadlines and differences between SCHUFA, KSV1870, CRIF and the Swiss register.",
      h1: "Three countries, three sets of rules — one overview.",
      lead: "SCHUFA, KSV1870, CRIF: who stores what, which rights apply and which deadlines run. Anyone who knows the differences gives away no claims.",
      abschnitte: [
        { h2: "The three systems", text: "Germany: SCHUFA and the GDPR, settled entries three years or 18 months with the 100-day rule. Austria: KSV1870 with the banks' warning list and CRIF, usually three years after full payment. Switzerland: CRIF, Intrum and above all the debt enforcement register, enforcements visible for five years, blockable under Art. 8a SchKG." },
        { h2: "The direct comparison", text: "Free access under Art. 15 GDPR in Germany and Austria and Art. 25 DSG in Switzerland; after personal insolvency six months in Germany, deletion after the discharge procedure in Austria, loss certificates up to 20 years in Switzerland; supervision by the state data protection authorities, the Austrian DSB and the Swiss FDPIC." },
      ],
      weiter: ["/oesterreich", "/schweiz", "/bonitaetsauskunft-beantragen"],
      krumen: [{ name: "Credit bureaus compared", pfad: "/en/credit-bureaus" }],
    },
  },
  "/schufa-score-verstehen": {
    pfad: "/schufa-score-verstehen", art: "pfeiler", stand: PFEILER, prio: 0.9,
    titel: "SCHUFA-Score verstehen: neue Skala 100–999, Tabelle",
    beschreibung: "Der neue SCHUFA-Score seit März 2026: Skala 100 bis 999, fünf Klassen, zwölf Kriterien mit Punkten – als Tabelle erklärt, mit den Hebeln dahinter.",
    h1: "SCHUFA-Score verstehen: Was Ihre Zahl wirklich bedeutet.",
    lead: "Seit März 2026 ist der Score eine Zahl zwischen 100 und 999 – aus zwölf veröffentlichten Kriterien, in fünf Klassen. Hier steht die Tabelle, jedes Kriterium mit seinen Punkten, die Hebel dahinter und der Weg, falsche Einträge loszuwerden.",
    abschnitte: [
      { h2: "Die Skala: 100 bis 999 Punkte", text: "Der neue SCHUFA-Score ersetzt seit dem 17. März 2026 den Basisscore in Prozent und die sechs Branchenscores. Er wird bei jeder Anfrage tagesaktuell berechnet; Verbraucher und Vertragspartner sehen dieselbe Zahl." },
      { h2: "Die Score-Tabelle: fünf Klassen", text: "Hervorragend 776–999 (rund 62 Prozent der Menschen), gut 709–775, akzeptabel 642–708, ausreichend 100–641, ungenügend bei offener Zahlungsstörung ohne Punktwert. Jede Bank setzt ihre Grenzen trotzdem selbst." },
      { h2: "Die zwölf Kriterien", text: "Zahlungsstörungen 264 Punkte, Anfragen Girokonto/Kreditkarte 117, Anfragen außerhalb des Bankenbereichs 99, Alter der Adresse 94, älteste Kreditkarte 81, ältester Bankvertrag 69, neue Ratenkredite 66, längste Restlaufzeit 61, Immobilienkredit 55, Identitätsprüfung 38, jüngster Rahmenkredit 36, Kreditstatus 19 – Summe 999 (Quelle: SCHUFA)." },
      { h2: "Was den Score bewegt", text: "Sechs Hebel nach Punkten: keine offene Zahlungsstörung, Anfragen bündeln, alte Verträge behalten, Adresse stabil halten, Kredite maßvoll, falsche Daten raus." },
      { h2: "Was FIAON daraus macht", text: "Datenkopie selbst anfordern und hochladen, jeden Eintrag gegen § 37a BDSG und die Löschfristen prüfen, Schriftwechsel führen und Fristen halten – was berechtigt gemeldet ist, bleibt." },
    ],
    weiter: ["/bonitaet-verbessern", "/schufa-eintrag-loeschen", "/schufa-neutral-anfragen", "/bonitaetsauskunft-beantragen", "/eintrag-verjaehrung", "/werkzeuge/selbstauskunft", "/glossar-bonitaet"],
    krumen: [{ name: "SCHUFA-Score verstehen", pfad: "/schufa-score-verstehen" }],
    en: {
      pfad: "/en/schufa-score",
      titel: "Understanding the SCHUFA score: new scale 100–999, table",
      beschreibung: "The new SCHUFA score since March 2026: a scale from 100 to 999, five classes, twelve criteria with points — as a table, with the levers behind it.",
      h1: "Understanding the SCHUFA score: what your number really means.",
      lead: "Since March 2026 the score has been a number between 100 and 999 — from twelve published criteria, in five classes. Here is the table, every criterion with its points, the levers behind it and the route to getting rid of wrong entries.",
      abschnitte: [
        { h2: "The score table: five classes", text: "776 to 999 excellent (around 62 % of people), 709 to 775 good (around 20 %), 642 to 708 acceptable (around 8 %), 100 to 641 sufficient (around 2 %), no value with an open payment default — insufficient (around 8 %). Source: SCHUFA, retrieved 2 September 2026. Every bank still sets its own thresholds." },
        { h2: "The twelve criteria", text: "Payment defaults 264 points, account and card enquiries 117, enquiries outside banking 99, age of address 94, oldest credit card 81, oldest bank contract 69, instalment loans taken out 66, longest remaining term 61, mortgage loan 55, identity check 38, most recent credit line 36, credit status 19 — 999 in total." },
        { h2: "What moves the score", text: "No open payment default, bundled enquiries, old contracts kept, a stable address, loans in moderation, wrong data out. You request your free data copy and upload it; FIAON checks every entry against Section 37a BDSG and the deletion deadlines and handles the correspondence. Nobody can seriously promise a particular number." },
      ],
      weiter: ["/bonitaet-verbessern", "/schufa-eintrag-loeschen", "/eintrag-verjaehrung"],
      krumen: [{ name: "Understanding the SCHUFA score", pfad: "/en/schufa-score" }],
    },
  },
  // 24.09.2026 (E-240): zwei Preise, keine Anrechnung, keine Lieferfrist mit Zahl.
  // 14.10.2026 (E-365): Das Produkt hinter 149/74 € ist die FIAON-Bonitätsauswertung — die Seite sagt
  // ehrlich: die Datenkopie beantragen Sie kostenlos selbst (client/src/i18n/bonitaetsauskunft-beantragen.ts).
  "/bonitaetsauskunft-beantragen": {
    pfad: "/bonitaetsauskunft-beantragen", art: "pfeiler", stand: "2026-10-14", prio: 0.9,
    titel: "Bonitätsauskunft beantragen oder Bonitätsauswertung?",
    beschreibung: "Bonitätsauskunft kostenlos beantragen (Art. 15 DSGVO) — und was die FIAON-Bonitätsauswertung aus Ihren Kontoauszügen zeigt: Ihre Bonität aus Bankensicht.",
    h1: "Bonitätsauskunft kostenlos beantragen — und Ihre Bonität mit FIAON auswerten.",
    lead: `Ihre Datenkopie steht Ihnen bei jeder Auskunftei kostenlos zu — das sagen wir zuerst, und Sie fordern sie selbst an. Die FIAON-Bonitätsauswertung ist etwas anderes: Ihre Bonität aus Sicht einer Bank, aus Ihren eigenen Kontoauszügen — einmalig ${AUSK_EINZELN}, mit laufendem FIAON-Paket ${AUSK_MIT_PAKET}, kein Abo.`,
    abschnitte: [
      { h2: "Datenkopie oder Bonitätsauswertung?", text: `Beides hat seinen Platz. Die Datenkopie nach Art. 15 DSGVO ist kostenlos – bei jeder Auskunftei; unser Generator erzeugt den fertigen Brief. Sie zeigt, was Auskunfteien gespeichert haben – in Deutschland etwa ${auskunfteienText("DE")}, in Österreich ${auskunfteienText("AT")}, in der Schweiz ${auskunfteienText("CH")}. Die Bonitätsauswertung zeigt, was eine Bank aus Ihren Kontoauszügen liest.` },
      { h2: "Was Sie bekommen", text: "Die Bonitätsauswertung ist in Deutschland, Österreich und der Schweiz dieselbe. Für Unternehmen gibt es eine eigene Bonitätsauskunft mit den Firmendaten.", punkte: [...auskunftLeistung("privat", "DE"), AUSWERTUNG_KEINE_AUSKUNFT_SATZ] },
      { h2: "So läuft es ab", text: "Vier Schritte – den Stand sehen Sie in Ihrem FIAON-Bereich: bestellen und bezahlen, Ausweis und Kontoauszüge per Link hochladen (ohne Anmeldung), Ihr FIAON-Team entwickelt die Auswertung und ein Mensch gibt sie frei, Sie erhalten den Bericht als PDF per E-Mail und in Ihrem FIAON-Bereich. Bei keiner Auskunftei wird etwas angefragt." },
      { h2: "Zwei Preise, keine Überraschungen", text: `${AUSK_EINZELN} einmalig, mit laufendem FIAON-Paket ${AUSK_MIT_PAKET}. ${AUSW_INKLUSIVE_NEU} Bonitätsauskunft für Unternehmen: ${AUSK_FIRMA_EINZELN} einzeln, ${AUSK_FIRMA_MIT_PAKET} mit Paket. Kein Abo, keine Erfolgsbeteiligung.` },
    ],
    // 25.09.2026 (E-241): die Seite verweist in die Seitenfamilie (Übersicht, Ablauf, Fragen) — canonical bleibt eigenständig.
    weiter: ["/bonitaetsauskunft", "/bonitaetsauskunft/ablauf", "/bonitaetsauskunft/fragen", "/werkzeuge/selbstauskunft", "/selbstauskunft-checkliste", "/auskunfteien", "/schufa-score-verstehen", "/werkzeuge/eintrag-pruefen", "/preise"],
    // E-241: Brotkrumen über die Übersicht der Seitenfamilie — wie sichtbar auf der Seite.
    krumen: [{ name: "Bonitätsauswertung", pfad: "/bonitaetsauskunft" }, { name: "Bonitätsauskunft beantragen", pfad: "/bonitaetsauskunft-beantragen" }],
    en: {
      pfad: "/en/request-your-credit-report",
      titel: "Credit report or credit assessment? Both routes",
      beschreibung: "Request your credit report free under Art. 15 GDPR — and what the FIAON credit assessment shows from your bank statements: your credit as a bank sees it.",
      h1: "Requesting your credit report for free — and assessing your credit with FIAON.",
      lead: `You are legally entitled to your data copy from every credit bureau free of charge — we say that first, and you request it yourself. The FIAON credit assessment is something else: your creditworthiness as a bank sees it, from your own bank statements — ${euroEn(AUSKUNFT_PREISE_CENTS.privat.einzeln)} one-off, ${euroEn(AUSKUNFT_PREISE_CENTS.privat.mitAbo)} with a running FIAON plan, no subscription.`,
      abschnitte: [
        { h2: "Data copy or credit assessment?", text: `Self-disclosure under Art. 15 GDPR costs nothing and shows what each credit bureau has stored; our free tools prepare that route. The FIAON credit assessment costs ${euroEn(AUSKUNFT_PREISE_CENTS.privat.einzeln)} one-off (${euroEn(AUSKUNFT_PREISE_CENTS.privat.mitAbo)} with a running plan) and shows what a bank reads from your bank statements: household budget, the nine criteria of a credit check, every expense by payee, a traffic light, your FIAON financial score and a twelve-month plan.` },
        { h2: "How it works", text: "Order and pay; upload your ID and your bank statements for the last three months via a link, no login needed; your FIAON team develops the assessment and a person releases it; you receive it as a PDF by email and in your FIAON area. No credit bureau is contacted. The credit assessment is not a report from a credit bureau and not a credit score.", punkte: ["No success fee, no hidden costs", "The same in Germany, Austria and Switzerland", "Your free data copy stays your right — upload it and we will include it"] },
      ],
      weiter: ["/schufa-score-verstehen", "/auskunfteien", "/preise"],
      krumen: [{ name: "Requesting your credit report", pfad: "/en/request-your-credit-report" }],
    },
  },
  // ═════════════════════════════════════════════════════════════════════════
  // DIE SEITENFAMILIE /bonitaetsauskunft (25.09.2026, E-241 · seit 14.10.2026 E-365:
  // die FIAON-Bonitätsauswertung). client/src/pages/site/bonitaetsauskunft/*, Texte in
  // client/src/i18n/bonitaetsauskunft-familie.ts. H1, Einleitung und die H2 hier sind
  // wortgleich mit der sichtbaren Seite. Preise, Leistung, Auskunfteien und Leistungszeit
  // aus shared/fiaon-auskunft(-widerruf).ts. Die FAQ stehen sichtbar auf den Seiten und
  // als FAQPage im Client (SeoDaten); ins Vorab-HTML kommen sie erst mit einem Eintrag in
  // scripts/seo-fragen-erzeugen.ts. Die Firmen-Auskunft (/unternehmen) ist unverändert.
  // ═════════════════════════════════════════════════════════════════════════
  "/bonitaetsauskunft": {
    pfad: "/bonitaetsauskunft", art: "produkt", stand: "2026-10-14", prio: 0.9,
    titel: "Bonitätsauskunft & Bonitätsauswertung: DE, AT, CH | FIAON",
    beschreibung: `Ihre Bonität aus Sicht einer Bank, aus Ihren Kontoauszügen: Haushaltsrechnung, Ampel, Finanzwert, Plan. Keine Auskunftei-Anfrage. ${AUSK_EINZELN}, mit Paket ${AUSK_MIT_PAKET}.`,
    h1: "Ihre Bonität aus Sicht einer Bank — die FIAON-Bonitätsauswertung.",
    lead: "Aus Ihrem Ausweis und Ihren Kontoauszügen der letzten drei Monate entwickeln wir Ihre Bonitätsauswertung: Haushaltsrechnung, die neun Merkmale einer Kreditprüfung, jede Ausgabe nach Empfänger, Ampel, FIAON-Finanzwert und Ihr Plan für zwölf Monate. Ein Mensch prüft und gibt frei.",
    abschnitte: [
      { h2: "Was Sie bekommen", text: `${AUSWERTUNG_UNTERZEILE} Für Unternehmen gibt es eine eigene Bonitätsauskunft mit den Firmendaten.`, punkte: [...auskunftLeistung("privat", "DE"), AUSWERTUNG_KEINE_AUSKUNFT_SATZ, `${AUSK_EINZELN} einmalig · ${AUSK_MIT_PAKET} für FIAON-Kunden mit laufendem Paket`, AUSW_INKLUSIVE_NEU] },
      { h2: "Für wen", text: "Für Privatpersonen in Deutschland, Österreich und der Schweiz — und für Unternehmen, mit einer eigenen Bonitätsauskunft für die Firmendaten.", punkte: [
        `Deutschland: Was Banken in Deutschland prüfen — ${AUSK_EINZELN}, mit Paket ${AUSK_MIT_PAKET}`,
        `Österreich: Was Banken in Österreich prüfen — ${AUSK_EINZELN}, mit Paket ${AUSK_MIT_PAKET}`,
        `Schweiz: Was Banken in der Schweiz prüfen — ${AUSK_EINZELN}, mit Paket ${AUSK_MIT_PAKET}`,
        `Unternehmen: Firmendaten u. a. bei Creditreform und CRIF, dazu die persönliche Datenkopie der Inhaber — ${AUSK_FIRMA_EINZELN}, mit Paket ${AUSK_FIRMA_MIT_PAKET}`,
      ] },
      { h2: "Der Ablauf in vier Schritten", text: "Bestellen, hochladen — dann arbeiten wir. Ihren Bericht bekommen Sie als PDF per E-Mail und in Ihrem FIAON-Bereich.", punkte: AUSWERTUNG_SCHRITTE.map((s, i) => `${s.titel}: ${s.text}${i === 0 ? " Ihre Zahlungsseite öffnet sich gleich nach der Bestellung." : ""}`) },
      { h2: "So sieht Ihr Plan aus", text: "Ein Beispiel mit erfundenen Daten: jeder Bereich mit Ampel, das Potenzial benannt, der nächste Schritt in Reihenfolge." },
      { h2: "Kostenlose Datenkopie — oder Bonitätsauswertung?", text: AUSKUNFT_KOSTENLOS_ANTWORT },
    ],
    weiter: ["/bonitaetsauskunft/schufa", "/bonitaetsauskunft/oesterreich", "/bonitaetsauskunft/schweiz", "/bonitaetsauskunft/unternehmen", "/bonitaetsauskunft/ablauf", "/bonitaetsauskunft/handlungsplan", "/bonitaetsauskunft/fragen", "/selbstauskunft-checkliste", "/auskunfteien", "/partnerbank-dkb", "/bonitaetsauskunft-beantragen", "/preise"],
    krumen: [{ name: "Bonitätsauswertung", pfad: "/bonitaetsauskunft" }],
  },
  "/bonitaetsauskunft/schufa": {
    pfad: "/bonitaetsauskunft/schufa", art: "produkt", stand: "2026-10-14", prio: 0.8,
    titel: "SCHUFA-Auskunft kostenlos – Bonitätsauswertung | FIAON",
    beschreibung: `Ihre SCHUFA-Datenkopie fordern Sie kostenlos selbst an. Die FIAON-Bonitätsauswertung zeigt, was eine Bank aus Ihren Kontoauszügen liest. ${AUSK_EINZELN} einmalig.`,
    h1: "Bonitätsauswertung für Deutschland — Ihre SCHUFA-Datenkopie bleibt kostenlos.",
    lead: "Bei einer Kreditprüfung zählt beides: was Auskunfteien wie SCHUFA, CRIF und Creditreform Boniversum gespeichert haben — und was Ihre Kontoauszüge über Einnahmen und Ausgaben zeigen. Ihre Bonitätsauswertung zeigt den zweiten Teil. Die Datenkopie fordern Sie kostenlos selbst an.",
    abschnitte: [
      { h2: "Was Sie bekommen", text: "Ein Auftrag, ein Preis — Ihre Bonitätsauswertung aus Ihren eigenen Kontoauszügen.", punkte: [...auskunftLeistung("privat", "DE"), AUSWERTUNG_KEINE_AUSKUNFT_SATZ] },
      { h2: "Ihre Datenkopien — kostenlos, von Ihnen angefordert", text: "Jede Datenkopie steht Ihnen nach Art. 15 DSGVO kostenlos zu. Fordern Sie sie selbst an — unser Generator schreibt den Brief. Laden Sie sie hoch, beziehen wir sie in Ihre Auswertung ein.", punkte: auskunfteienZeilen("DE") },
      { h2: "Warum nicht nur die SCHUFA?", text: "Die SCHUFA-Datenkopie zeigt, was gemeldet wurde. Bei einer Kreditprüfung sieht die Bank zusätzlich auf Ihren Haushalt: Einnahmen, feste Ausgaben, Verträge und wie Ihr Konto läuft. Genau das zeigt die Bonitätsauswertung — aus Ihren eigenen Kontoauszügen.", punkte: [
        AUSWERTUNG_KEINE_AUSKUNFT_SATZ,
        "Sie ist keine Kreditanfrage: Wir fragen bei keiner Auskunftei an, es entsteht kein Eintrag.",
        "Über Konto, Karte und Rahmen entscheidet die Bank.",
      ] },
    ],
    weiter: ["/bonitaetsauskunft", "/bonitaetsauskunft/ablauf", "/bonitaetsauskunft/handlungsplan", "/schufa-score-verstehen", "/schufa-eintrag-loeschen", "/auskunfteien"],
    krumen: [{ name: "Bonitätsauswertung", pfad: "/bonitaetsauskunft" }, { name: "Deutschland", pfad: "/bonitaetsauskunft/schufa" }],
  },
  "/bonitaetsauskunft/oesterreich": {
    pfad: "/bonitaetsauskunft/oesterreich", art: "produkt", stand: "2026-10-14", prio: 0.8,
    titel: "KSV-Auskunft kostenlos – Bonitätsauswertung AT | FIAON",
    beschreibung: `Ihre Datenkopie bei KSV1870 und CRIF fordern Sie kostenlos selbst an. Die FIAON-Bonitätsauswertung zeigt Ihre Bonität aus Sicht einer Bank. ${AUSK_EINZELN} einmalig.`,
    h1: "Bonitätsauswertung für Österreich — Ihre KSV-Datenkopie bleibt kostenlos.",
    lead: "Bei einer Kreditprüfung zählt beides: was KSV1870 und CRIF gespeichert haben — und was Ihre Kontoauszüge über Einnahmen und Ausgaben zeigen. Ihre Bonitätsauswertung zeigt den zweiten Teil, zum selben Preis wie überall. Die Datenkopie fordern Sie kostenlos selbst an.",
    abschnitte: [
      { h2: "Was Sie bekommen", text: "Ein Auftrag, ein Preis — Ihre Bonitätsauswertung aus Ihren eigenen Kontoauszügen.", punkte: [...auskunftLeistung("privat", "AT"), AUSWERTUNG_KEINE_AUSKUNFT_SATZ] },
      { h2: "Ihre Datenkopien — kostenlos, von Ihnen angefordert", text: "KSV1870 und CRIF, beide in Wien. Die Datenkopie steht Ihnen nach Art. 15 DSGVO kostenlos zu — die DSGVO gilt in Österreich unmittelbar. Laden Sie sie hoch, beziehen wir sie in Ihre Auswertung ein.", punkte: auskunfteienZeilen("AT") },
      { h2: "Derselbe Preis, derselbe Weg", text: "Die Bonitätsauswertung kostet in Österreich dasselbe wie in Deutschland und der Schweiz: einmalig, kein Abo, per Überweisung. Ihre Unterlagen laden Sie über einen Link hoch — ohne Anmeldung.", punkte: [`${AUSK_EINZELN} einmalig · ${AUSK_MIT_PAKET} für FIAON-Kunden mit laufendem Paket`] },
    ],
    weiter: ["/bonitaetsauskunft", "/bonitaetsauskunft/ablauf", "/bonitaetsauskunft/handlungsplan", "/oesterreich", "/auskunfteien"],
    krumen: [{ name: "Bonitätsauswertung", pfad: "/bonitaetsauskunft" }, { name: "Österreich", pfad: "/bonitaetsauskunft/oesterreich" }],
  },
  "/bonitaetsauskunft/schweiz": {
    pfad: "/bonitaetsauskunft/schweiz", art: "produkt", stand: "2026-10-14", prio: 0.8,
    titel: "Bonitätsauswertung Schweiz: CRIF-Auskunft kostenlos | FIAON",
    beschreibung: `Die Auskunft nach Art. 25 DSG bei CRIF und Intrum fordern Sie selbst an. Die FIAON-Bonitätsauswertung zeigt Ihre Bonität aus Bankensicht. ${AUSK_EINZELN} einmalig.`,
    h1: "Bonitätsauswertung für die Schweiz — Ihre Auskunft nach Art. 25 DSG bleibt kostenlos.",
    lead: "Bei einer Kreditprüfung zählt beides: was Auskunfteien wie CRIF und Intrum gespeichert haben — und was Ihre Kontoauszüge über Einnahmen und Ausgaben zeigen. Ihre Bonitätsauswertung zeigt den zweiten Teil. Die Auskunft nach Art. 25 DSG fordern Sie selbst an.",
    abschnitte: [
      { h2: "Was Sie bekommen", text: "Ein Auftrag, ein Preis — Ihre Bonitätsauswertung aus Ihren eigenen Kontoauszügen.", punkte: [...auskunftLeistung("privat", "CH"), AUSWERTUNG_KEINE_AUSKUNFT_SATZ] },
      { h2: "Ihre Auskünfte — von Ihnen angefordert", text: "CRIF in Zürich und Intrum in Schwerzenbach, jeweils nach Art. 25 DSG. Die Auskunft ist in der Regel kostenlos. Laden Sie sie hoch, beziehen wir sie in Ihre Auswertung ein.", punkte: auskunfteienZeilen("CH") },
      { h2: "Was nicht dazugehört — und der Preis", text: "Den Betreibungsregisterauszug stellt das Betreibungsamt Ihres Wohnorts aus; er ist ein amtliches Dokument und nicht Teil der Bonitätsauswertung. Wir fragen bei keiner Auskunftei an — auch nicht bei ZEK oder IKO.", punkte: [
        "Der Preis gilt in Euro — einmalig, per Überweisung, wie in Deutschland und Österreich.",
        "Die Auskunft nach Art. 25 DSG ist in der Regel kostenlos; Sie fordern sie selbst an. Laden Sie sie hoch, beziehen wir sie ein.",
      ] },
    ],
    weiter: ["/bonitaetsauskunft", "/bonitaetsauskunft/ablauf", "/bonitaetsauskunft/handlungsplan", "/schweiz", "/auskunfteien"],
    krumen: [{ name: "Bonitätsauswertung", pfad: "/bonitaetsauskunft" }, { name: "Schweiz", pfad: "/bonitaetsauskunft/schweiz" }],
  },
  "/bonitaetsauskunft/unternehmen": {
    pfad: "/bonitaetsauskunft/unternehmen", art: "produkt", stand: "2026-09-25", prio: 0.8,
    titel: "Bonitätsauskunft für Unternehmen erklärt | FIAON",
    beschreibung: `Firmendaten bei Creditreform und CRIF, dazu die Datenkopie der Inhaber – jeder Eintrag erklärt, mit Handlungsplan. ${AUSK_FIRMA_EINZELN} einmalig, mit Paket ${AUSK_FIRMA_MIT_PAKET}.`,
    h1: "Bonitätsauskunft für Unternehmen — was Wirtschaftsauskunfteien über Ihre Firma speichern.",
    lead: "Wir fordern die Daten Ihres Unternehmens bei den Wirtschaftsauskunfteien an — u. a. Creditreform und CRIF — und dazu die persönliche Datenkopie der Inhaberin, des Inhabers oder der Geschäftsführung. Jeder Eintrag erklärt, Fristen und veraltete Firmendaten geprüft, dazu Handlungsplan und fertige Schreiben.",
    abschnitte: [
      { h2: "Was Sie bekommen", text: "Die Firmenvariante: Wirtschaftsauskunfteien für das Unternehmen, dazu die persönliche Datenkopie im Land des Firmensitzes.", punkte: [...auskunftLeistung("firma", "DE"), `${AUSK_FIRMA_EINZELN} einmalig · ${AUSK_FIRMA_MIT_PAKET} für FIAON-Kunden mit laufendem Paket`] },
      { h2: "Für wen", text: "Bestellen darf, wer das Unternehmen vertreten kann — Inhaberin, Inhaber, Geschäftsführung oder eine berechtigte Person. Bei der Bestellung wählen Sie die Rechtsform:", punkte: [
        "Deutschland: Einzelunternehmen, e.K., GbR, UG (haftungsbeschränkt), GmbH, GmbH & Co. KG, KG, OHG, AG und freie Berufe",
        "Österreich: Einzelunternehmen, e.U., OG, KG, GmbH, FlexCo und AG",
        "Schweiz: Einzelunternehmen, Kollektivgesellschaft, GmbH und AG",
      ] },
      { h2: "Wie lange es dauert", text: auskunftLeistungszeit("firma") },
      { h2: "Kein Widerrufsrecht für Unternehmen", text: `${AUSKUNFT_KEIN_WIDERRUF} Bei der Bestellung bestätigen Sie, dass Sie für das Unternehmen zu gewerblichen Zwecken bestellen und es vertreten dürfen.` },
    ],
    weiter: ["/bonitaetsauskunft", "/bonitaetsauskunft/ablauf", "/bonitaetsauskunft/fragen", "/auskunfteien", "/"],
    krumen: [{ name: "Bonitätsauswertung", pfad: "/bonitaetsauskunft" }, { name: "Unternehmen", pfad: "/bonitaetsauskunft/unternehmen" }],
  },
  "/bonitaetsauskunft/ablauf": {
    pfad: "/bonitaetsauskunft/ablauf", art: "produkt", stand: "2026-10-14", prio: 0.7,
    titel: "Bonitätsauswertung: der Ablauf nach der Bestellung | FIAON",
    beschreibung: "Was nach der Bestellung Ihrer Bonitätsauswertung passiert: Zahlung, Ausweis und Kontoauszüge hochladen, Auswertung, Freigabe – und Ihr Widerrufsrecht.",
    h1: "Was nach der Bestellung passiert — Schritt für Schritt.",
    lead: "Vom Klick auf „Zahlungspflichtig bestellen“ bis zu Ihrem Bericht als PDF: was wann passiert, wovon es abhängt — und wo Sie gefragt sind.",
    abschnitte: [
      { h2: "Schritt 1 · Bestellen und bezahlen", text: "Wenige Minuten: Name, Anschrift, Geburtsdatum, E-Mail und Telefon. Direkt danach öffnet sich Ihre Zahlungsseite mit Bankverbindung, Verwendungszweck und Betrag — per Überweisung, einmalig, kein Abo. Die Rechnung und die Bestätigung Ihres Vertrags mit Widerrufsbelehrung kommen per E-Mail." },
      { h2: "Schritt 2 · Hochladen", text: "Per E-Mail bekommen Sie einen Link: Dort laden Sie Ihren Ausweis und Ihre Kontoauszüge der letzten drei Monate hoch — ohne Anmeldung. Haben Sie die kostenlose Datenkopie einer Auskunftei, laden Sie sie gern dazu." },
      { h2: "Schritt 3 · Wir entwickeln", text: "Ihr FIAON-Team wertet jede Buchung aus: Haushaltsrechnung, die neun Merkmale einer Kreditprüfung, Ampel, FIAON-Finanzwert, Potenzial und Plan. Ein Mensch prüft den Bericht und gibt ihn frei. Bei keiner Auskunftei wird etwas angefragt." },
      { h2: "Schritt 4 · Sie erhalten Ihren Bericht", text: "Rund 25 Seiten als PDF per E-Mail und jederzeit in Ihrem FIAON-Bereich. Ihre Ansprechperson geht ihn mit Ihnen durch." },
      { h2: "Wie lange es dauert", text: `Es hängt an zwei Dingen: wann Ihre Überweisung eingeht und wann Ihre Unterlagen vollständig vorliegen. ${auskunftLeistungszeit("privat")} Den Stand sehen Sie in Ihrem FIAON-Bereich.` },
      { h2: "Ihr Widerrufsrecht, verständlich", text: "Als Verbraucherin oder Verbraucher können Sie den Vertrag vierzehn Tage lang ohne Angabe von Gründen widerrufen.", punkte: [
        "Damit wir nicht erst nach Ablauf dieser Frist beginnen, verlangen Sie auf unserer Bestellseite ausdrücklich, dass wir vorher beginnen.",
        "Widerrufen Sie danach, zahlen Sie nur den Anteil der bis dahin erbrachten Leistung.",
        "Ist die Leistung vollständig erbracht, erlischt das Widerrufsrecht.",
        "Die vollständige Belehrung sehen Sie auf der Bestellseite vor dem Klick, und Sie erhalten sie mit der Vertragsbestätigung per E-Mail.",
        "Für Unternehmen gilt kein gesetzliches Widerrufsrecht.",
      ] },
    ],
    weiter: ["/bonitaetsauskunft", "/bonitaetsauskunft/handlungsplan", "/bonitaetsauskunft/fragen", "/werkzeuge/spielraum", "/selbstauskunft-checkliste", "/widerrufsbelehrung"],
    krumen: [{ name: "Bonitätsauswertung", pfad: "/bonitaetsauskunft" }, { name: "Ablauf", pfad: "/bonitaetsauskunft/ablauf" }],
  },
  "/bonitaetsauskunft/handlungsplan": {
    pfad: "/bonitaetsauskunft/handlungsplan", art: "produkt", stand: "2026-10-14", prio: 0.7,
    titel: "Ihr Plan in der Bonitätsauswertung: zwölf Monate | FIAON",
    beschreibung: "Was im Plan Ihrer FIAON-Bonitätsauswertung steht: Haushaltsrechnung, Ampel, Potenzial im Monat und im Jahr, Reihenfolge – hochgerechnet auf zwölf Monate.",
    h1: "Ihr Plan in der Bonitätsauswertung — Potenzial und zwölf Monate.",
    lead: "Die Auswertung sagt, wo Sie stehen. Ihr Plan sagt, was Sie daraus machen können: was im Monat und im Jahr frei werden kann, in welcher Reihenfolge — hochgerechnet auf zwölf Monate.",
    abschnitte: [
      { h2: "Was in Ihrem Plan steht", text: "Fünf Teile, in derselben Ordnung für jeden Bericht.", punkte: [
        "Ihre Haushaltsrechnung: was hereinkommt, was fest abgeht, was bleibt.",
        "Die Ampel für sieben Bereiche — wo es ruhig läuft und wo eine Bank genauer hinsieht.",
        "Ihr Potenzial: welche Ausgaben sich senken oder bündeln lassen, im Monat und im Jahr.",
        "Die Reihenfolge: was zuerst, was danach, was Zeit braucht.",
        "Die Hochrechnung auf zwölf Monate — mit Ihrem FIAON-Finanzwert als Ausgangspunkt.",
      ] },
      { h2: "So sieht Ihr Plan aus", text: "Ein Beispiel mit erfundenen Daten: jeder Bereich mit Ampel, das Potenzial benannt, der nächste Schritt in Reihenfolge." },
      { h2: "Woraus Ihr Plan entsteht", text: "Aus Ihren eigenen Kontoauszügen der letzten drei Monate — jede Buchung zugeordnet, nach Empfänger und Monat. Bei keiner Auskunftei wird etwas angefragt.", punkte: [
        "Einnahmen (Monat für Monat): Gehalt, Rente oder Leistungen — wie regelmäßig sie kommen und wie hoch sie sind.",
        "Feste Ausgaben (nach Empfänger): Miete, Energie, Versicherungen, Verträge und Abos — jeder Empfänger einzeln.",
        "Kontoführung (Merkmale einer Kreditprüfung): Dispo, Rücklastschriften und Puffer — was eine Bank an einem Konto abliest.",
      ] },
      { h2: "Was der Plan nicht ist", text: "Keine Rechtsberatung im Einzelfall, kein Score und keine Zusage: Über Konto, Karte und Rahmen entscheidet die Bank. Ihr Plan zeigt, was in Ihrer Hand liegt — welche Ausgaben Sie senken, was Sie ordnen und in welcher Reihenfolge." },
    ],
    weiter: ["/bonitaetsauskunft", "/bonitaetsauskunft/ablauf", "/werkzeuge/spielraum", "/werkzeuge/schuldenplan", "/ratenzahlung-und-bonitaet", "/schufa-score-verstehen"],
    krumen: [{ name: "Bonitätsauswertung", pfad: "/bonitaetsauskunft" }, { name: "Ihr Plan", pfad: "/bonitaetsauskunft/handlungsplan" }],
  },
  "/bonitaetsauskunft/fragen": {
    pfad: "/bonitaetsauskunft/fragen", art: "produkt", stand: "2026-10-14", prio: 0.7,
    titel: "Bonitätsauswertung: Fragen zu Preis, Dauer, Score | FIAON",
    beschreibung: "Kostenlose Datenkopie oder FIAON? Was die Bonitätsauswertung kostet, wie lange sie dauert, ob sie den Score ändert, wie Sie widerrufen: die Antworten.",
    h1: "Fragen zur Bonitätsauswertung — ehrlich beantwortet.",
    lead: "Die Fragen, die uns am häufigsten gestellt werden — mit den Antworten, die wir auch am Telefon geben. Auch die unbequemen.",
    // Die Fragen selbst (sichtbar auf der Seite) als Punkte — die Antworten und das
    // FAQPage-Markup setzt der Client (SeoDaten); Quelle: client/src/i18n/bonitaetsauskunft-fragen.ts.
    abschnitte: [
      { h2: "Preis und Leistung", text: "Was es kostet, was drin ist und was Sie auch kostenlos bekommen.", punkte: [
        "Kann ich die Datenkopie nicht kostenlos selbst anfordern?", "Was kostet die Bonitätsauswertung?", "Was genau bekomme ich?",
        "Brauche ich dafür ein FIAON-Paket?", "Ist das eine Auskunft einer Auskunftei oder ein Score?", "Arbeitet FIAON mit Auskunfteien zusammen?",
      ] },
      { h2: "Dauer und Ablauf", text: "Wann was passiert und was Sie dafür tun.", punkte: [
        "Wie lange dauert es, bis ich meine Auswertung habe?", "Was muss ich selbst tun?", "Wie bezahle ich?",
        "Was, wenn meine Unterlagen unvollständig sind?",
      ] },
      { h2: "Score, Datenschutz und Widerruf", text: "Was die Auswertung bewirkt, was mit Ihren Daten geschieht, wie Sie widerrufen.", punkte: [
        "Verändert die Bonitätsauswertung meinen Score?", "Wird mein Score danach besser?", "Was passiert mit meinen Daten?", "Kann ich den Vertrag widerrufen?",
      ] },
    ],
    weiter: ["/bonitaetsauskunft", "/bonitaetsauskunft/ablauf", "/bonitaetsauskunft/handlungsplan", "/schufa-score-verstehen", "/sicherheit", "/bonitaetsauskunft-beantragen"],
    krumen: [{ name: "Bonitätsauswertung", pfad: "/bonitaetsauskunft" }, { name: "Fragen", pfad: "/bonitaetsauskunft/fragen" }],
  },
  "/inkasso-brief-erhalten": {
    pfad: "/inkasso-brief-erhalten", art: "pfeiler", stand: PFEILER, prio: 0.9,
    titel: "Inkasso-Brief erhalten? Erst prüfen, dann zahlen",
    beschreibung: "Inkasso-Brief erhalten: der ruhige 5-Schritte-Plan – Forderung prüfen, Kosten nachrechnen, Fristen kennen, SCHUFA-Eintrag verhindern. Mit freien Prüfern.",
    h1: "Inkasso-Brief erhalten? Erst prüfen, dann zahlen.",
    lead: "Der ruhige 5-Schritte-Plan: Forderung prüfen, Kosten nachrechnen, Fristen kennen, Eintrag verhindern. FIAON ist kein Inkasso und keine Rechtsberatung – FIAON ist Ihre Gegenprüfung.",
    abschnitte: [
      { h2: "Der 5-Schritte-Sofortplan", text: "In dieser Reihenfolge – und nichts davon am Telefon, alles schriftlich: Forderung zuordnen, Inkassokosten nachrechnen, Verjährung prüfen, schriftlich reagieren, Fristen im Kalender." },
      { h2: "Diese Fristen gelten", text: "Widerspruch gegen den gerichtlichen Mahnbescheid: zwei Wochen. Die 100-Tage-Regel der SCHUFA: vollständig ausgeglichen innerhalb von 100 Tagen verkürzt die Speicherfrist auf 18 Monate. Regelverjährung: drei Jahre nach dem Ende des Jahres, in dem die Forderung entstand." },
      { h2: "Wann ein SCHUFA-Eintrag droht — und wann nicht", text: "Die Angst vor dem Eintrag ist das Druckmittel. Gemeldet werden darf ohne Urteil oder Titel nur nach mindestens zwei schriftlichen Mahnungen, die erste mindestens vier Wochen her, mit vorherigem Hinweis und ohne Ihren Widerspruch – eine bestrittene Forderung darf nicht gemeldet werden." },
      { h2: "Wie FIAON Sie dabei unterstützt", text: "Gegenprüfung der Forderung, Zurückweisung überhöhter Kosten, Ratenvorschlag aus Ihrem Spielraum, Verfolgung der Antwort – und der Blick in Ihre Datenkopie danach, damit nichts hängen bleibt." },
    ],
    weiter: ["/werkzeuge/inkassokosten", "/werkzeuge/verjaehrung", "/schufa-eintrag-loeschen", "/eintrag-verjaehrung", "/ratenzahlung-und-bonitaet", "/kontakt"],
    krumen: [{ name: "Inkasso-Brief erhalten", pfad: "/inkasso-brief-erhalten" }],
    en: {
      pfad: "/en/debt-collection-letter",
      titel: "Debt collection letter? Check first, then pay | FIAON",
      beschreibung: "Received a debt collection letter: the calm five-step plan — check the claim, work out the costs, know the deadlines, prevent an entry. Checked for free.",
      h1: "Received a debt collection letter? Check first, then pay.",
      lead: "A debt collection letter is not a judgment — it is a claim on letterhead. Some claims are justified, many inflated, some simply invented. Here is the calm plan for the next few days, step by step.",
      abschnitte: [
        { h2: "The five-step immediate plan", text: "Stay calm and sign nothing; check sender and claim in the register of legal service providers; work out the costs against the legal caps; if justified, pay or agree instalments in writing; if unjustified, object in writing with a deadline to agency and creditor. A disputed claim may not be reported to SCHUFA (Section 37a BDSG)." },
        { h2: "These deadlines apply", text: "14 days to object to a court payment order; the 100-day rule shortens SCHUFA storage to 18 months if you settle in time; most everyday claims become time-barred after three years — but you must raise the defence yourself." },
        { h2: "How FIAON supports you", text: "FIAON is not a debt collector and not legal advice — FIAON is your cross-check: you upload your free data copy, we hold every entry against the rules and take on letters and deadlines. Justified, lawfully reported entries stay." },
      ],
      weiter: ["/schufa-eintrag-loeschen", "/eintrag-verjaehrung"],
      krumen: [{ name: "Received a debt collection letter", pfad: "/en/debt-collection-letter" }],
    },
  },
  "/eintrag-verjaehrung": {
    pfad: "/eintrag-verjaehrung", art: "pfeiler", stand: PFEILER, prio: 0.8,
    titel: "SCHUFA-Eintrag und Verjährung: alle Fristen erklärt",
    beschreibung: "Wann ein SCHUFA-Eintrag verschwinden muss: Verjährungs-Checker, alle Speicherfristen je Eintragsart, berechtigt oder unberechtigt, der Weg bei Verfristung.",
    h1: "SCHUFA-Eintrag nach Jahren: Wann er verschwinden muss.",
    lead: "Verjährungs-Checker, alle Speicherfristen je Eintragsart und der Weg bei Verfristung. Verjährung der Forderung und Löschfrist des Eintrags sind zwei verschiedene Dinge – hier stehen beide.",
    abschnitte: [
      { h2: "Alle Speicherfristen je Eintragsart", text: "Stand der Verhaltensregeln 2024 – taggenau gerechnet: erledigte Forderung drei Jahre, 100-Tage-Fälle 18 Monate, Restschuldbefreiung sechs Monate, Kreditanfragen zwölf Monate, Vertragsdaten bis zur Beendigung." },
      { h2: "Berechtigt oder unberechtigt — der Unterschied entscheidet", text: "Die Frist ist nur ein Löschgrund von dreien: Frist abgelaufen – muss gelöscht werden. Ohne die Voraussetzungen gemeldet – angreifbar. Zulässig gemeldet und noch in der Frist – dann bleibt der Eintrag; das ist die ehrliche Antwort." },
      { h2: "Der FIAON-Weg bei verfristeten Einträgen", text: "Nachrechnen ist der Anfang – durchsetzen die Arbeit: Löschverlangen mit Fristsetzung, Nachhalten, Eskalation zur Datenschutzbehörde, Datenkopie danach." },
    ],
    weiter: ["/werkzeuge/loeschfrist", "/werkzeuge/verjaehrung", "/schufa-eintrag-loeschen", "/inkasso-brief-erhalten", "/glossar-bonitaet", "/kontakt"],
    krumen: [{ name: "Eintrag & Verjährung", pfad: "/eintrag-verjaehrung" }],
    en: {
      pfad: "/en/entries-and-limitation",
      titel: "SCHUFA entries and limitation: all the deadlines | FIAON",
      beschreibung: "When a SCHUFA entry has to disappear: expiry checker, all storage periods per entry type and the route when a period has expired. Check the deadline now.",
      h1: "A SCHUFA entry after years: when it has to disappear.",
      lead: "Every entry has an expiry date — it just is not written anywhere. Here you work it out, see all storage periods per entry type and the difference from the limitation period of the claim. To the day, under the 2024 rules.",
      abschnitte: [
        { h2: "All storage periods per entry type", text: "Settled claim three years from settlement; settled within 100 days of the report 18 months; discharge of residual debt six months; credit enquiry twelve months (visible to others for ten days); rate enquiry score-neutral; contract data deleted on termination; open claims have no period until settlement." },
        { h2: "Justified or unjustified — the difference decides", text: "Expired entries must be deleted without ifs or buts; entries reported without the requirements of Section 37a BDSG can be challenged regardless of any deadline; justified entries within the period stay — the honest answer. Limitation of the claim and the storage period of the entry are two different things." },
        { h2: "The FIAON route", text: "Your free data copies from all three credit bureaus — you request and upload them —, every deadline recalculated to the day, deletion demands with a deadline under Art. 17 GDPR — up to the ombudsman if need be.", punkte: ["Expiry checker on this page", "Free deletion deadline calculator", "Free limitation checker"] },
      ],
      weiter: ["/schufa-eintrag-loeschen", "/werkzeuge"],
      krumen: [{ name: "Entries and limitation periods", pfad: "/en/entries-and-limitation" }],
    },
  },
  // 14.10.2026: Konto und Karte mit der Partnerbank DKB. Zahlen der Bank nur aus shared/fiaon-partnerbank-dkb.ts.
  "/partnerbank-dkb": {
    pfad: "/partnerbank-dkb", art: "produkt", stand: "2026-10-14", prio: 0.8,
    titel: "DKB Konto & Visa Karte über FIAON: alle Vorteile",
    beschreibung: "Girokonto und Visa Kreditkarte unserer Partnerbank DKB: kostenlose Kontoführung ab 700 € Eingang, Aktivstatus, Echtzeitüberweisung — begleitet von FIAON.",
    h1: "Konto und Karte. Mit unserer Partnerbank.",
    lead: "Das Girokonto der DKB mit Visa Debitkarte, dazu auf Wunsch die Visa Kreditkarte — für FIAON-Kunden mit persönlichem Link, in der richtigen Reihenfolge und mit Ihrem Betreuer an der Seite.",
    abschnitte: [
      { h2: "Das Girokonto", text: "Kostenlose Kontoführung ab 700 € Geldeingang im Monat oder unter 28, Visa Debitkarte ohne Jahresgebühr, Eröffnung online in rund fünf Minuten per Video-Ident, Echtzeitüberweisung in zehn Sekunden, kostenloser Kontowechsel-Service, Apple Pay und Google Pay." },
      { h2: "Der Aktivstatus", text: "Ab 700 € Geldeingang im Monat oder unter 28: weltweit kostenlos bezahlen und Bargeld abheben, kein Umrechnungsentgelt, günstigerer Dispozins und ein kostenloses Notfallpaket bei Kartenverlust im Ausland. Neukunden haben ihn die ersten drei Monate automatisch." },
      { h2: "Die Visa Kreditkarte", text: "Auf Wunsch für 2,49 € im Monat, im Banking dazugebucht, sobald das Konto steht. Abrechnung einmal im Monat in einer Summe vom Girokonto, Rahmen nach Gehaltseingängen, Apple Pay, Visa Secure und Notfallpaket." },
      { h2: "Exklusiv für FIAON-Kunden", text: "Das Konto steht jedem offen. FIAON-Kunden bekommen den begleiteten Weg: den fertigen Link der Partnerbank, sobald ihre FIAON-Bonitätsauswertung vorliegt, die richtige Reihenfolge — erst Konto, dann Karte — und ihren Betreuer an der Seite. Über Konto und Karte entscheidet die Bank." },
      { h2: "Offen gesagt", text: "FIAON ist Kooperationspartner der DKB und erhält für eine Kontoeröffnung über den Link eine Vergütung. Für Kunden entstehen keine Kosten, der Paketpreis hängt davon nicht ab. Konditionen laut dkb.de, verbindlich ist das Preis- und Leistungsverzeichnis der DKB." },
    ],
    weiter: ["/kreditkarte", "/girokonto-trotz-negativer-bonitaet", "/bonitaetsauskunft", "/preise", "/privatkunden"],
    krumen: [{ name: "Konto & Karte mit der DKB", pfad: "/partnerbank-dkb" }],
    en: {
      pfad: "/en/partner-bank-dkb",
      titel: "DKB account & Visa card via FIAON: all benefits",
      beschreibung: "Current account and Visa credit card from our partner bank DKB: no account fee from €700 a month, Active status, real-time transfers — guided by FIAON.",
      h1: "Account and card. With our partner bank.",
      lead: "DKB's current account with a Visa debit card and, if you wish, the Visa credit card — for FIAON customers with a personal link, in the right order and with your account manager at your side.",
      abschnitte: [
        { h2: "The current account", text: "No account fee with €700 paid in each month or under 28, a Visa debit card without annual fee, opened online in about five minutes by video identification, real-time transfers in ten seconds, a free account switching service, Apple Pay and Google Pay." },
        { h2: "Active status", text: "From €700 paid in each month or under 28: free payments and cash withdrawals worldwide, no conversion fee, a lower overdraft rate and a free emergency package if you lose your card abroad. New customers have it automatically for the first three months." },
        { h2: "The Visa credit card", text: "If you wish, for €2.49 a month, added in online banking once the account is open. Settled once a month in a single sum from the current account, limit based on salary payments, Apple Pay, Visa Secure and emergency package." },
        { h2: "Exclusively for FIAON customers", text: "The account is open to everyone. FIAON customers get the guided route: the ready-made link from the partner bank as soon as their FIAON credit assessment is ready, the right order — account first, then card — and their account manager at their side. The bank decides on account and card." },
        { h2: "In plain words", text: "FIAON is a cooperation partner of DKB and receives a fee when an account is opened via the link. Customers pay nothing for it, and the package price does not depend on it. Conditions according to dkb.de; DKB's schedule of prices and services is binding." },
      ],
      weiter: ["/kreditkarte", "/girokonto-trotz-negativer-bonitaet", "/preise"],
      krumen: [{ name: "Account & card with DKB", pfad: "/en/partner-bank-dkb" }],
    },
  },
  // E-388 (16.10.2026): Partner-Netzwerk für Privatkunden — Hub und fünf Bereiche. Texte aus client/src/i18n/partnernetz.ts,
  // Preise aus shared/fiaon-partnernetz.ts (bei Änderung hier mitziehen).
  "/partnernetzwerk": {
    pfad: "/partnernetzwerk", art: "unternehmen", stand: "2026-10-16", prio: 0.7,
    titel: "Partner-Netzwerk von FIAON · Für Berater & Versorger",
    beschreibung: "Vorsorge, Recht, Steuern, Energie, Telefon: Werden Sie Partner von FIAON und lernen Sie Menschen kennen, die ihre Finanzen neu ordnen — mit Einwilligung.",
    h1: "Menschen, die neu anfangen. Partner, die mitgehen.",
    lead: "Unsere Kunden ordnen ihre Finanzen — und brauchen dabei mehr als eine Bonitätsauswertung: Vorsorge, Recht, Steuern, Strom, einen Handyvertrag. Für jeden dieser Wege suchen wir wenige, geprüfte Partner.",
    abschnitte: [
      { h2: "Gut für Ihre Kunden. Gut für Ihr Geschäft.", text: "Ein Partner-Netzwerk funktioniert nur, wenn beide Seiten etwas davon haben. Deshalb gelten für jede Vermittlung dieselben Regeln.", punkte: ["Einen geprüften Ansprechpartner statt einer Suche im Netz","Ein Gespräch nur, wenn er es ausdrücklich möchte","Einen festen Termin in Ruhe — am Telefon, per Video oder vor Ort","Rücksicht auf seine Lage: nichts, was er nicht dauerhaft tragen kann","Seine FIAON-Leistungen hängen nie davon ab","Menschen mit echtem, erfragtem Bedarf — keine gekauften Adresslisten","Dokumentierte Einwilligung zu jedem Kontakt","Termine direkt in Ihren freigegebenen Zeiten","Exklusivität statt Mehrfachverkauf","Ein Partnerbereich mit allen Terminen, Reklamationen und Rechnungen"] },
      { h2: "Vorsorge & Versicherung", text: "Altersvorsorge, Krankenzusatz, Absicherung der Familie — fertige Termine für Ihre Beratung. Vermögensberater, Versicherungsmakler und -vertreter · 89 € je Termin-Kontakt." },
      { h2: "Recht", text: "Inkasso, Schulden, Verbraucher-, Miet- und Arbeitsrecht — Mandanten mit klarer Frage. Rechtsanwältinnen und Rechtsanwälte · 690 € Partnerplatz je Monat." },
      { h2: "Steuern", text: "Steuererklärung, Erstattung, Ordnung in den Belegen — oft der erste Schritt zu mehr Luft. Steuerberater und Lohnsteuerhilfevereine · 490 € Partnerplatz je Monat." },
      { h2: "Energie", text: "Strom und Gas mit fairen Abschlägen — für Menschen, die anderswo abgewiesen werden. Strom- und Gasversorger · ab 129 € je Wechsel." },
      { h2: "Telefon & Internet", text: "Handyvertrag und Internetanschluss trotz Eintrag — ehrlich geprüft statt pauschal abgelehnt. Mobilfunk- und Internetanbieter · ab 99 € je Vertrag." },
      { h2: "Von der Bewerbung zum ersten Termin.", text: "Bewerbung: Zwei Minuten Formular. Wir prüfen Erlaubnis, Zulassung und Ruf — persönlich, nicht automatisch. Vertrag: Sie bekommen Ihren Kooperationsvertrag als Link, lesen ihn in Ruhe und nehmen online an. Partnerbereich: Sie geben Ihre Zeiten frei und legen fest, wie viel Sie je Woche möchten. Termine: Unser Team spricht mit Kunden, die es wünschen, und trägt Termine direkt bei Ihnen ein. Abrechnung: Einmal im Monat, mit Aufstellung. Was nicht stimmt, reklamieren Sie mit einem Klick." },
      { h2: "Was für jeden Partner gleich gilt.", text: "Einwilligung zuerst: Kein Kontakt ohne ausdrückliches Ja des Kunden — mit Datum, Uhrzeit und Wortlaut gespeichert und Ihnen auf Anfrage nachgewiesen. FIAON empfiehlt nichts: Wir fragen nur, worüber ein Kunde sprechen möchte. Beratung, Angebot und Abschluss liegen bei Ihnen. Rücksicht: Unsere Kunden ordnen gerade ihre Finanzen. Partner verkaufen nichts, was erkennbar nicht dauerhaft tragbar ist. Sauber geregelt: Kein Anteil an Provisionen, keine Vergütung je Mandat bei Anwälten und Steuerberatern — jedes Modell im Rahmen des Berufsrechts." },
      { h2: "Sehen Sie Ihren Partnerbereich, bevor Sie sich bewerben.", text: "Der Demo-Zugang zeigt den echten Partnerbereich — gefüllt mit einem vollen Monat Beispieldaten: Termine, Reklamationen, Monatsrechnungen, Ihr Jahr in Zahlen." },
    ],
    krumen: [{"name":"Partner-Netzwerk","pfad":"/partnernetzwerk"}],
    weiter: ["/partnernetzwerk/vorsorge","/partnernetzwerk/recht","/partnernetzwerk/steuern","/partnernetzwerk/energie","/partnernetzwerk/telekommunikation"],
    en: {
      pfad: "/en/partner-network",
      titel: "FIAON partner network · For advisers & suppliers",
      beschreibung: "Financial planning, legal, tax, energy, telecoms: become a FIAON partner and meet people who are rebuilding their finances — always with their consent.",
      h1: "People starting over. Partners who go with them.",
      lead: "Our customers are putting their finances in order — and they need more than a credit assessment: pensions and insurance, a lawyer, a tax return, electricity, a phone contract. For each of these we look for a few vetted partners.",
      abschnitte: [
        { h2: "Good for your customers. Good for your business.", text: "A partner network only works when both sides gain. That is why the same rules apply to every introduction.", punkte: ["A vetted contact instead of a search online","A conversation only when they expressly want one","A fixed appointment, without pressure — by phone, video or in person","Consideration for their situation: nothing they cannot afford in the long run","Their FIAON services never depend on it","People with a real, confirmed need — no bought address lists","Documented consent for every contact","Appointments placed straight into the times you release","Exclusivity instead of multiple resale","A partner area with every appointment, claim and invoice"] },
        { h2: "Financial planning & insurance", text: "Pensions, supplementary health cover, protecting the family — ready-made appointments for your consultations. Financial planners, insurance brokers and agents · €89 per appointment contact." },
        { h2: "Legal", text: "Debt collection, debts, consumer, tenancy and employment law — clients with a clear question. Lawyers · €690 partner seat per month." },
        { h2: "Tax", text: "Tax returns, refunds, order in the receipts — often the first step to more breathing room. Tax advisers and income tax assistance associations · €490 partner seat per month." },
        { h2: "Energy", text: "Electricity and gas with fair instalments — for people who are turned away elsewhere. Electricity and gas suppliers · from €129 per switch." },
        { h2: "Phone & internet", text: "A mobile contract and broadband despite a credit entry — assessed fairly instead of rejected across the board. Mobile and broadband providers · from €99 per contract." },
        { h2: "From application to the first appointment.", text: "Application: Two minutes of form. We check licence, admission and reputation — personally, not automatically. Contract: You receive your cooperation agreement as a link, read it at leisure and accept online. Partner area: You release your times and decide how many contacts you want each week. Appointments: Our team speaks with customers who want it and books appointments straight into your diary. Billing: Once a month, itemised. Anything wrong is claimed with one click." },
        { h2: "What applies to every partner.", text: "Consent first: No contact without the customer's express yes — stored with date, time and wording and shown to you on request. FIAON sells nothing: We only ask what a customer would like to talk about. Consultation, offer and contract stay with you. Consideration: Our customers are putting their finances in order. Partners sell nothing that is clearly unaffordable in the long run. Properly regulated: No share of commissions, no fee per mandate for lawyers and tax advisers — every model within professional rules." },
        { h2: "See your partner area before you apply.", text: "The demo shows the real partner area — filled with a full month of sample data: appointments, claims, monthly invoices, your year in figures." },
      ],
      krumen: [{"name":"Partner network","pfad":"/en/partner-network"}],
      weiter: ["/en/partner-network/financial-planning","/en/partner-network/legal","/en/partner-network/tax","/en/partner-network/energy","/en/partner-network/telecoms"],
    },
  },
  "/partnernetzwerk/vorsorge": {
    pfad: "/partnernetzwerk/vorsorge", art: "unternehmen", stand: "2026-10-16", prio: 0.6,
    titel: "Termine für Vermögensberater · FIAON Partner-Netzwerk",
    beschreibung: "Fertige Termine mit Menschen, die Vorsorge und Absicherung wirklich angehen wollen: mit Einwilligung, Wunschthema und festem Termin. 89 € netto je Kontakt.",
    h1: "Fertige Termine. Mit Menschen, die wollen.",
    lead: "Wir sprechen mit unseren Kunden, fragen nach ihrem Wunschthema und tragen den Termin direkt in Ihre freien Zeiten ein. Sie beraten — wir füllen Ihren Kalender.",
    abschnitte: [
      { h2: "Was der Kunde davon hat.", text: "Viele unserer Kunden wollen sich neu aufstellen — auch bei Vorsorge und Absicherung. Sie wissen nur nicht, wem sie vertrauen können.", punkte: ["Kostenloses Erstgespräch","Geprüfter Berater","Rücksicht auf die Lage","Nur auf Wunsch","Klare Rollen","Ein Thema, das passt"] },
      { h2: "Was Sie davon haben.", text: "Keine Kaltakquise, keine gekauften Listen. Jeder Kontakt kommt mit Thema, Termin und Einwilligung.", punkte: ["Termin statt Telefonnummer","Einwilligung dokumentiert","Exklusiv","Ihre Menge","Eine Rechnung im Monat","Faire Reklamation"] },
      { h2: "Vom Wunsch bis in Ihren Kalender.", text: "Einwilligung: Der Kunde stimmt ausdrücklich zu — wir lesen den Text mit Ihrem Namen vor und speichern sein Ja. Wunschthema: Wir fragen nur, worüber er sprechen möchte. Keine Empfehlung, kein Produkt. Termin: In Ihren freigegebenen Zeiten — Telefon, Video oder vor Ort. Übermittlung: Name, Telefon, E-Mail, Thema, Termin und eine kurze Notiz — sofort per E-Mail und im Partnerbereich. Ihr Gespräch: Sie beraten nach Bedarf. Am Monatsende kommt die Rechnung mit Aufstellung." },
      { h2: "Ein Preis. Je Termin-Kontakt.", text: "Sie zahlen nur, was wir tatsächlich übermitteln. Ohne Grundgebühr, ohne Mindestmenge, ohne Anteil an Ihrer Provision. 89 € netto je qualifiziertem Kontakt mit Termin. Nettopreis. FIAON LTD sitzt in London — Reverse Charge, die Umsatzsteuer schuldet Ihr Unternehmen. FIAON erhält nie einen Anteil an einer Provision und wirkt an Abschlüssen nicht mit (§ 34d GewO bleibt bei Ihnen).", punkte: ["Abrechnung zum Monatsende, zahlbar binnen 14 Tagen","Start-Rahmen 40 Kontakte bis zur ersten bezahlten Rechnung","Reklamation binnen 7 Tagen nach dem Termin","Kündbar mit 14 Tagen Frist"] },
      { h2: "Was wir von Partnern erwarten.", text: "Erlaubnis bzw. Registrierung nach § 34d oder § 34f GewO und Berufshaftpflicht · Freigabe Ihrer Vertriebsgesellschaft, Kontakte von Dritten gegen Entgelt anzunehmen · Feste Zeiten für Termine und pünktliche Termine · Beratung nach Bedarf — nichts, was erkennbar nicht dauerhaft tragbar ist · Information des Kunden nach Art. 14 DSGVO beim ersten Kontakt" },
    ],
    krumen: [{"name":"Partner-Netzwerk","pfad":"/partnernetzwerk"},{"name":"Vorsorge & Versicherung","pfad":"/partnernetzwerk/vorsorge"}],
    weiter: ["/partnernetzwerk","/partnernetzwerk/recht","/partnernetzwerk/steuern","/partnernetzwerk/energie","/partnernetzwerk/telekommunikation"],
    en: {
      pfad: "/en/partner-network/financial-planning",
      titel: "Appointments for financial planners · FIAON",
      beschreibung: "Ready-made appointments with people who want to sort out pensions and protection: consent, chosen topic and a fixed time. €89 net per contact.",
      h1: "Ready-made appointments. With people who want them.",
      lead: "We talk with our customers, ask about their topic and book the appointment straight into your free times. You hold the consultation — we fill your diary.",
      abschnitte: [
        { h2: "What the customer gains.", text: "Many of our customers want a fresh start — with pensions and protection too. They just do not know whom to trust.", punkte: ["Free first meeting","Vetted adviser","Consideration for their situation","Only if they want it","Clear roles","A topic that fits"] },
        { h2: "What you gain.", text: "No cold calling, no bought lists. Every contact comes with a topic, an appointment and consent.", punkte: ["An appointment, not a number","Consent documented","Exclusive","Your volume","One invoice a month","Fair claims"] },
        { h2: "From a wish into your diary.", text: "Consent: The customer expressly agrees — we read out the text with your name and store their yes. Topic: We only ask what they want to talk about. No product, no suggestion. Appointment: In your released times — phone, video or in person. Hand-over: Name, phone, email, topic, appointment and a short note — by email right away and in your partner area. Your meeting: You consult according to need. At month end the itemised invoice arrives." },
        { h2: "One price. Per appointment contact.", text: "You only pay for what we actually pass on. No base fee, no minimum volume, no share of your commission. €89 net per qualified contact with an appointment. Net price. FIAON LTD is based in London — reverse charge, your business owes the VAT. FIAON never receives a share of a commission and takes no part in contracts (§ 34d GewO stays with you).", punkte: ["Invoiced at month end, payable within 14 days","Starter allowance of 40 contacts until the first invoice is paid","Claims within 7 days after the appointment","Terminable on 14 days' notice"] },
        { h2: "What we expect from partners.", text: "Licence or registration under § 34d or § 34f GewO and professional indemnity cover · Approval from your sales organisation to accept paid contacts from third parties · Fixed appointment times and punctual meetings · Consultation according to need — nothing clearly unaffordable in the long run · Informing the customer under Art. 14 GDPR at first contact" },
      ],
      krumen: [{"name":"Partner network","pfad":"/en/partner-network"},{"name":"Financial planning & insurance","pfad":"/en/partner-network/financial-planning"}],
      weiter: ["/en/partner-network","/en/partner-network/legal","/en/partner-network/tax","/en/partner-network/energy","/en/partner-network/telecoms"],
    },
  },
  "/partnernetzwerk/recht": {
    pfad: "/partnernetzwerk/recht", art: "unternehmen", stand: "2026-10-16", prio: 0.6,
    titel: "Mandanten für Rechtsanwälte · FIAON Partner-Netzwerk",
    beschreibung: "Partnerplatz für Kanzleien: Inkasso, Schulden, Verbraucher-, Miet- und Arbeitsrecht. Höchstens drei je Region, 690 € netto im Monat — nie je Mandat.",
    h1: "Menschen mit einer klaren Frage. Und einer Kanzlei an ihrer Seite.",
    lead: "Inkassoschreiben, Forderungen, Kündigungen, Mietstreit: Unsere Kunden stehen oft vor Fragen, die eine Anwältin oder ein Anwalt klären muss. Ihre Kanzlei ist dann der Name, den wir nennen.",
    abschnitte: [
      { h2: "Was der Kunde davon hat.", text: "Wer ein Inkassoschreiben in der Hand hält, braucht keine Suchmaschine, sondern einen schnellen, verlässlichen Termin.", punkte: ["Schnell ein Termin","Kosten vorab","Zugelassene Kanzlei","Unterlagen auf Wunsch","Nur auf Wunsch","Freie Wahl"] },
      { h2: "Was Ihre Kanzlei davon hat.", text: "Sichtbarkeit bei Menschen mit konkretem Anliegen — berufsrechtlich sauber über einen festen Partnerplatz.", punkte: ["Wenige Kanzleien je Region","Termine in Ihren Zeiten","Vorbereitete Mandanten","Berufsrechtlich sauber","Partnerbereich","Planbar"] },
      { h2: "Vom Schreiben zum Erstgespräch.", text: "Anliegen: Der Kunde schildert sein Anliegen — wir ordnen nur das Rechtsgebiet zu, rechtlich beraten wir nicht. Einwilligung: Er stimmt ausdrücklich zu, dass wir Ihre Kanzlei nennen und Kontaktdaten übermitteln. Termin: Wir vereinbaren die Erstberatung in Ihren freigegebenen Zeiten. Unterlagen: Auf seinen Wunsch liegen Schreiben und Belege vorab in Ihrem Partnerbereich. Mandat: Ob und wie Sie das Mandat übernehmen, entscheiden allein Sie und der Mandant." },
      { h2: "Ein fester Preis. Kein Entgelt je Mandat.", text: "Anwälte dürfen für die Vermittlung von Mandaten nichts zahlen. Deshalb gibt es bei uns nur den Partnerplatz — unabhängig davon, wie viele Mandate entstehen. 690 € netto im Monat je Rechtsgebiet und Region. Nettopreis, Reverse Charge. Der Preis gilt für Sichtbarkeit und Terminorganisation — unabhängig von Zahl und Ausgang der Mandate (§ 49b Abs. 3 BRAO). Eine Zahl an Mandaten sagt FIAON nicht zu.", punkte: ["Höchstens drei Kanzleien je Region und Rechtsgebiet","Mindestlaufzeit drei Monate, danach monatlich kündbar","Monatliche Rechnung, zahlbar binnen 14 Tagen","Keine Erfolgsbeteiligung, keine Abrechnung je Mandat"] },
      { h2: "Was wir von Partnerkanzleien erwarten.", text: "Zulassung zur Rechtsanwaltschaft und Berufshaftpflichtversicherung · Schwerpunkt in mindestens einem Gebiet: Inkasso und Forderungen, Verbraucherrecht, Insolvenz, Miet- oder Arbeitsrecht · Kosten der Erstberatung werden vor dem Gespräch genannt · Feste Zeiten für Erstberatungen, Antwort binnen eines Werktags · Respektvoller Umgang mit Menschen in angespannter finanzieller Lage" },
    ],
    krumen: [{"name":"Partner-Netzwerk","pfad":"/partnernetzwerk"},{"name":"Recht","pfad":"/partnernetzwerk/recht"}],
    weiter: ["/partnernetzwerk","/partnernetzwerk/vorsorge","/partnernetzwerk/steuern","/partnernetzwerk/energie","/partnernetzwerk/telekommunikation"],
    en: {
      pfad: "/en/partner-network/legal",
      titel: "Clients for law firms · FIAON partner network",
      beschreibung: "Partner seat for law firms: debt collection, consumer, tenancy and employment law. At most three firms per region, €690 net a month — never per mandate.",
      h1: "People with a clear question. And a law firm at their side.",
      lead: "Debt collection letters, claims, dismissals, tenancy disputes: our customers often face questions only a lawyer can settle. Your firm is then the name we give.",
      abschnitte: [
        { h2: "What the customer gains.", text: "Anyone holding a debt collection letter needs no search engine but a quick, reliable appointment.", punkte: ["A quick appointment","Costs up front","Admitted firm","Documents on request","Only if they want it","Free choice"] },
        { h2: "What your firm gains.", text: "Visibility with people who have a concrete matter — within professional rules through a fixed partner seat.", punkte: ["Few firms per region","Appointments in your times","Prepared clients","Within professional rules","Partner area","Predictable"] },
        { h2: "From a letter to the first consultation.", text: "Matter: The customer describes the matter — we only identify the field of law; we give no legal guidance. Consent: They expressly agree that we name your firm and pass on their contact details. Appointment: We book the first consultation in your released times. Documents: If they wish, letters and records are in your partner area beforehand. Mandate: Whether and how you take the mandate is for you and the client alone." },
        { h2: "A fixed price. No fee per mandate.", text: "Lawyers may not pay for introductions of mandates. That is why we only offer the partner seat — regardless of how many mandates arise. €690 net a month per field of law and region. Net price, reverse charge. The price covers visibility and appointment organisation — regardless of the number and outcome of mandates (§ 49b(3) BRAO). FIAON promises no number of mandates.", punkte: ["At most three firms per region and field of law","Minimum term three months, then terminable monthly","Monthly invoice, payable within 14 days","No success fee, no billing per mandate"] },
        { h2: "What we expect from partner firms.", text: "Admission to the bar and professional indemnity insurance · Focus in at least one field: debt collection and claims, consumer law, insolvency, tenancy or employment law · The cost of the first consultation is stated before the meeting · Fixed times for first consultations, reply within one working day · Respectful treatment of people in a strained financial situation" },
      ],
      krumen: [{"name":"Partner network","pfad":"/en/partner-network"},{"name":"Legal","pfad":"/en/partner-network/legal"}],
      weiter: ["/en/partner-network","/en/partner-network/financial-planning","/en/partner-network/tax","/en/partner-network/energy","/en/partner-network/telecoms"],
    },
  },
  "/partnernetzwerk/steuern": {
    pfad: "/partnernetzwerk/steuern", art: "unternehmen", stand: "2026-10-16", prio: 0.6,
    titel: "Mandanten für Steuerberater · FIAON Partner-Netzwerk",
    beschreibung: "Partnerplatz für Steuerberater und Lohnsteuerhilfevereine: Menschen, die ihre Finanzen ordnen und ihre Erstattung holen wollen. 490 € netto im Monat.",
    h1: "Ordnung in den Belegen. Luft im Monat.",
    lead: "Wer seine Finanzen neu ordnet, lässt oft Geld liegen: nicht abgegebene Erklärungen, offene Erstattungen, ungeordnete Belege. Mit Ihnen wird daraus ein klarer Schritt nach vorn.",
    abschnitte: [
      { h2: "Was der Kunde davon hat.", text: "Für viele unserer Kunden ist die Steuer der Punkt, an dem sie endlich wieder Geld zurückbekommen könnten — wenn jemand hilft.", punkte: ["Erstattung holen","Belege digital","Ein fester Termin","Geprüft","Kosten vorab","Nur auf Wunsch"] },
      { h2: "Was Ihre Kanzlei davon hat.", text: "Planbare neue Mandanten mit vorbereiteten Unterlagen — berufsrechtlich sauber über einen festen Partnerplatz.", punkte: ["Wenige Partner je Region","Vorbereitete Unterlagen","Termine in Ihren Zeiten","Berufsrechtlich sauber","Partnerbereich","Planbar"] },
      { h2: "Vom Belegstapel zur Erklärung.", text: "Wunsch: Der Kunde möchte seine Steuer erledigen lassen — wir fragen nach offenen Jahren, nicht nach Zahlen. Einwilligung: Er stimmt ausdrücklich zu, dass wir Ihre Kanzlei nennen und Kontaktdaten übermitteln. Termin: Wir vereinbaren das Erstgespräch in Ihren Zeiten. Unterlagen: Auf seinen Wunsch liegen Belege und Kontoauszüge vorab bereit. Mandat: Umfang und Gebühr vereinbaren allein Sie und der Mandant." },
      { h2: "Ein fester Preis. Kein Entgelt je Mandat.", text: "Steuerberater dürfen für die Vermittlung von Aufträgen nichts zahlen. Deshalb gibt es nur den Partnerplatz — unabhängig davon, wie viele Mandate entstehen. 490 € netto im Monat je Region. Nettopreis, Reverse Charge. Der Preis gilt für Sichtbarkeit und Terminorganisation — unabhängig von Zahl und Ausgang der Mandate (§ 9 StBerG). Eine Zahl an Mandaten sagt FIAON nicht zu.", punkte: ["Höchstens drei Partner je Region","Mindestlaufzeit drei Monate, danach monatlich kündbar","Monatliche Rechnung, zahlbar binnen 14 Tagen","Keine Erfolgsbeteiligung, keine Abrechnung je Mandat"] },
      { h2: "Was wir von Partnern erwarten.", text: "Bestellung als Steuerberater oder anerkannter Lohnsteuerhilfeverein mit Beratungsstelle · Berufshaftpflichtversicherung · Gebühr bzw. Mitgliedsbeitrag vor Beginn der Arbeit genannt · Feste Zeiten für Erstgespräche, digitale Belegannahme · Respektvoller Umgang mit Menschen in angespannter finanzieller Lage" },
    ],
    krumen: [{"name":"Partner-Netzwerk","pfad":"/partnernetzwerk"},{"name":"Steuern","pfad":"/partnernetzwerk/steuern"}],
    weiter: ["/partnernetzwerk","/partnernetzwerk/vorsorge","/partnernetzwerk/recht","/partnernetzwerk/energie","/partnernetzwerk/telekommunikation"],
    en: {
      pfad: "/en/partner-network/tax",
      titel: "Clients for tax advisers · FIAON partner network",
      beschreibung: "Partner seat for tax advisers and income tax assistance associations: people putting their finances in order and claiming refunds. €490 net a month.",
      h1: "Order in the receipts. Room to breathe each month.",
      lead: "People rebuilding their finances often leave money behind: returns never filed, refunds unclaimed, receipts in a shoebox. With you, that becomes a clear step forward.",
      abschnitte: [
        { h2: "What the customer gains.", text: "For many of our customers, tax is where they could finally get money back — if someone helps.", punkte: ["Claim refunds","Receipts digital","A fixed appointment","Vetted","Costs up front","Only if they want it"] },
        { h2: "What your practice gains.", text: "Predictable new clients with prepared records — within professional rules through a fixed partner seat.", punkte: ["Few partners per region","Prepared records","Appointments in your times","Within professional rules","Partner area","Predictable"] },
        { h2: "From a pile of receipts to a tax return.", text: "Wish: The customer wants their tax done — we ask about open years, not figures. Consent: They expressly agree that we name your practice and pass on their contact details. Appointment: We book the first meeting in your times. Records: If they wish, receipts and bank statements are ready beforehand. Mandate: Scope and fee are agreed between you and the client alone." },
        { h2: "A fixed price. No fee per mandate.", text: "Tax advisers may not pay for introductions. That is why there is only the partner seat — regardless of how many mandates arise. €490 net a month per region. Net price, reverse charge. The price covers visibility and appointment organisation — regardless of the number and outcome of mandates (§ 9 StBerG). FIAON promises no number of mandates.", punkte: ["At most three partners per region","Minimum term three months, then terminable monthly","Monthly invoice, payable within 14 days","No success fee, no billing per mandate"] },
        { h2: "What we expect from partners.", text: "Appointment as a tax adviser or recognised income tax assistance association with an office · Professional indemnity insurance · Fee or membership contribution stated before work begins · Fixed times for first meetings, digital receipt intake · Respectful treatment of people in a strained financial situation" },
      ],
      krumen: [{"name":"Partner network","pfad":"/en/partner-network"},{"name":"Tax","pfad":"/en/partner-network/tax"}],
      weiter: ["/en/partner-network","/en/partner-network/financial-planning","/en/partner-network/legal","/en/partner-network/energy","/en/partner-network/telecoms"],
    },
  },
  "/partnernetzwerk/energie": {
    pfad: "/partnernetzwerk/energie", art: "unternehmen", stand: "2026-10-16", prio: 0.6,
    titel: "Neukunden für Strom & Gas · FIAON Partner-Netzwerk",
    beschreibung: "Für Energieversorger: wechselbereite Kunden mit Einwilligung und vollständigen Daten. 129 € je bestätigtem Stromwechsel, 159 € je Gaswechsel, netto.",
    h1: "Strom für einen Neuanfang. Kunden, die bleiben wollen.",
    lead: "Viele unserer Kunden zahlen zu hohe Abschläge oder werden beim Wechsel pauschal abgewiesen. Versorger, die genauer hinsehen, gewinnen Kunden, die einen festen Platz suchen.",
    abschnitte: [
      { h2: "Was der Kunde davon hat.", text: "Ein fairer Energievertrag ist für Menschen im Neuaufbau ein großer Hebel: weniger Abschlag, keine Kaution, ein Vertrag ohne Umwege.", punkte: ["Ein fairer Tarif","Kein pauschales Nein","Abschlag, der passt","Wechsel ohne Lücke","Nur auf Wunsch","Freie Wahl"] },
      { h2: "Was Sie davon haben.", text: "Wechselbereite Haushalte mit vollständigen Daten — statt teurer Klicks auf Vergleichsportalen.", punkte: ["Wechselbereit","Einwilligung dokumentiert","Zahlen nur bei Erfolg","Exklusiv","Partnerbereich","Faire Reklamation"] },
      { h2: "Vom Abschlag zum Lieferbeginn.", text: "Bedarf: Im Gespräch fällt auf: Der Abschlag ist zu hoch oder der Vertrag läuft aus. Einwilligung: Der Kunde stimmt ausdrücklich zu, dass wir seine Daten an Sie übermitteln. Daten: Zählernummer, Verbrauch, bisheriger Versorger — vollständig erfragt. Wechsel: Sie erstellen das Angebot, der Kunde unterschreibt bei Ihnen. Lieferbeginn: Erst mit bestätigtem Lieferbeginn wird der Wechsel berechnet." },
      { h2: "Sie zahlen nur für echte Wechsel.", text: "Keine Grundgebühr, keine Klicks, keine Leads ohne Abschluss. Berechnet wird ein Wechsel erst mit bestätigtem Lieferbeginn. 129 € netto je bestätigtem Stromwechsel, 159 € netto je bestätigtem Gaswechsel. Nettopreise, Reverse Charge. FIAON ist Tippgeber: Den Vertrag schließt allein der Kunde mit Ihnen. Eine bestimmte Zahl an Wechseln sagt FIAON nicht zu.", punkte: ["Berechnung erst mit bestätigtem Lieferbeginn","Monatliche Rechnung mit Aufstellung, zahlbar binnen 14 Tagen","Start-Rahmen 50 Wechsel bis zur ersten bezahlten Rechnung","Kündbar mit 14 Tagen Frist"] },
      { h2: "Was wir von Versorgern erwarten.", text: "Lieferant für Haushaltskunden in Deutschland, angezeigt bei der Bundesnetzagentur · Einzelprüfung statt pauschaler Ablehnung wegen eines Bonitätseintrags · Transparente Preise und Abschläge nach Verbrauch, keine überhöhte Vorauszahlung · Bestätigung des Lieferbeginns an FIAON · Respektvoller Umgang mit Menschen in angespannter finanzieller Lage" },
    ],
    krumen: [{"name":"Partner-Netzwerk","pfad":"/partnernetzwerk"},{"name":"Energie","pfad":"/partnernetzwerk/energie"}],
    weiter: ["/partnernetzwerk","/partnernetzwerk/vorsorge","/partnernetzwerk/recht","/partnernetzwerk/steuern","/partnernetzwerk/telekommunikation"],
    en: {
      pfad: "/en/partner-network/energy",
      titel: "New customers for power & gas · FIAON partner network",
      beschreibung: "For energy suppliers: households ready to switch, with consent and complete data. €129 per confirmed electricity switch, €159 per gas switch, net.",
      h1: "Power for a fresh start. Customers who want to stay.",
      lead: "Many of our customers pay instalments that are too high or are turned away when they try to switch. Suppliers who look more closely win customers looking for a settled place.",
      abschnitte: [
        { h2: "What the customer gains.", text: "A fair energy contract is a big lever for people rebuilding: lower instalments, no deposit, a contract without detours.", punkte: ["A fair tariff","No blanket no","Instalments that fit","Switching without a gap","Only if they want it","Free choice"] },
        { h2: "What you gain.", text: "Households ready to switch, with complete data — instead of expensive clicks on comparison sites.", punkte: ["Ready to switch","Consent documented","Pay only on success","Exclusive","Partner area","Fair claims"] },
        { h2: "From an instalment to the start of supply.", text: "Need: In conversation it emerges: the instalment is too high or the contract is ending. Consent: The customer expressly agrees that we pass their data to you. Data: Meter number, consumption, current supplier — fully established. Switch: You make the offer, the customer signs with you. Start of supply: A switch is only charged once the start of supply is confirmed." },
        { h2: "You only pay for real switches.", text: "No base fee, no clicks, no leads without a contract. A switch is charged only once the start of supply is confirmed. €129 net per confirmed electricity switch, €159 net per confirmed gas switch. Net prices, reverse charge. FIAON is an introducer: the contract is concluded solely between the customer and you. FIAON promises no number of switches.", punkte: ["Charged only once the start of supply is confirmed","Monthly itemised invoice, payable within 14 days","Starter allowance of 50 switches until the first invoice is paid","Terminable on 14 days' notice"] },
        { h2: "What we expect from suppliers.", text: "Supplier to household customers in Germany, notified to the Federal Network Agency · Individual assessment instead of blanket rejection for a credit entry · Transparent prices and consumption-based instalments, no inflated advance payment · Confirmation of the start of supply to FIAON · Respectful treatment of people in a strained financial situation" },
      ],
      krumen: [{"name":"Partner network","pfad":"/en/partner-network"},{"name":"Energy","pfad":"/en/partner-network/energy"}],
      weiter: ["/en/partner-network","/en/partner-network/financial-planning","/en/partner-network/legal","/en/partner-network/tax","/en/partner-network/telecoms"],
    },
  },
  "/partnernetzwerk/telekommunikation": {
    pfad: "/partnernetzwerk/telekommunikation", art: "unternehmen", stand: "2026-10-16", prio: 0.6,
    titel: "Neukunden für Mobilfunk & Internet · FIAON",
    beschreibung: "Für Mobilfunk- und Internetanbieter: Kunden, die einen Vertrag wirklich wollen — mit Einwilligung. 99 € je Mobilfunkvertrag, 149 € je Anschluss, netto.",
    h1: "Erreichbar sein. Wieder dazugehören.",
    lead: "Ohne Handyvertrag kein Termin beim Amt, ohne Internet kein Online-Banking. Viele unserer Kunden werden trotzdem abgewiesen. Anbieter, die genauer hinsehen, gewinnen treue Kunden.",
    abschnitte: [
      { h2: "Was der Kunde davon hat.", text: "Ein eigener Vertrag ist für Menschen im Neuaufbau mehr als Technik: Er ist ein Stück Normalität.", punkte: ["Ein eigener Vertrag","Klare Kosten","Kein Lockangebot","Schnell erreichbar","Nur auf Wunsch","Freie Wahl"] },
      { h2: "Was Sie davon haben.", text: "Abschlussbereite Kunden mit klarem Bedarf — bezahlt wird erst bei Aktivierung.", punkte: ["Abschlussbereit","Einwilligung dokumentiert","Zahlen bei Aktivierung","Exklusiv","Partnerbereich","Faire Reklamation"] },
      { h2: "Vom Bedarf zur Aktivierung.", text: "Bedarf: Im Gespräch fällt auf: kein eigener Vertrag oder ein viel zu teurer. Einwilligung: Der Kunde stimmt ausdrücklich zu, dass wir seine Daten an Sie übermitteln. Daten: Gewünschter Tarif, Rufnummernmitnahme, Anschlussadresse — vollständig erfragt. Prüfung: Sie prüfen einzeln und machen ein Angebot, das passt. Aktivierung: Erst der aktivierte Vertrag wird berechnet." },
      { h2: "Sie zahlen nur für aktive Verträge.", text: "Keine Grundgebühr, keine Leads ohne Abschluss. Berechnet wird erst der aktivierte Vertrag. 99 € netto je aktiviertem Mobilfunkvertrag, 149 € netto je aktiviertem Internetanschluss. Nettopreise, Reverse Charge. FIAON ist Tippgeber: Den Vertrag schließt allein der Kunde mit Ihnen. Eine bestimmte Zahl an Verträgen sagt FIAON nicht zu.", punkte: ["Berechnung erst bei Aktivierung, nach Ablauf der Widerrufsfrist","Monatliche Rechnung mit Aufstellung, zahlbar binnen 14 Tagen","Start-Rahmen 50 Verträge bis zur ersten bezahlten Rechnung","Kündbar mit 14 Tagen Frist"] },
      { h2: "Was wir von Anbietern erwarten.", text: "Mobilfunk- oder Internetanbieter mit eigenem Vertrieb in Deutschland · Einzelprüfung statt pauschaler Ablehnung wegen eines Bonitätseintrags · Klare Kosten vor der Unterschrift, keine untragbaren Geräte-Bündel · Bestätigung der Aktivierung an FIAON · Respektvoller Umgang mit Menschen in angespannter finanzieller Lage" },
    ],
    krumen: [{"name":"Partner-Netzwerk","pfad":"/partnernetzwerk"},{"name":"Telefon & Internet","pfad":"/partnernetzwerk/telekommunikation"}],
    weiter: ["/partnernetzwerk","/partnernetzwerk/vorsorge","/partnernetzwerk/recht","/partnernetzwerk/steuern","/partnernetzwerk/energie"],
    en: {
      pfad: "/en/partner-network/telecoms",
      titel: "New customers for mobile & broadband · FIAON",
      beschreibung: "For mobile and broadband providers: customers who really want a contract — with consent. €99 per mobile contract, €149 per connection, net.",
      h1: "Being reachable. Belonging again.",
      lead: "Without a phone contract, no appointment at the authorities; without internet, no online banking. Many of our customers are still turned away. Providers who look more closely win loyal customers.",
      abschnitte: [
        { h2: "What the customer gains.", text: "For people rebuilding, a contract of their own is more than technology: it is a piece of normal life.", punkte: ["A contract of their own","Clear costs","No bait offers","Reachable quickly","Only if they want it","Free choice"] },
        { h2: "What you gain.", text: "Customers ready to sign with a clear need — you pay only on activation.", punkte: ["Ready to sign","Consent documented","Pay on activation","Exclusive","Partner area","Fair claims"] },
        { h2: "From a need to activation.", text: "Need: In conversation it emerges: no contract of their own, or one that is far too expensive. Consent: The customer expressly agrees that we pass their data to you. Data: Preferred tariff, number porting, connection address — fully established. Assessment: You assess individually and make an offer that fits. Activation: Only the activated contract is charged." },
        { h2: "You only pay for active contracts.", text: "No base fee, no leads without a contract. Only the activated contract is charged. €99 net per activated mobile contract, €149 net per activated broadband connection. Net prices, reverse charge. FIAON is an introducer: the contract is concluded solely between the customer and you. FIAON promises no number of contracts.", punkte: ["Charged only on activation, after the withdrawal period","Monthly itemised invoice, payable within 14 days","Starter allowance of 50 contracts until the first invoice is paid","Terminable on 14 days' notice"] },
        { h2: "What we expect from providers.", text: "Mobile or broadband provider with its own sales in Germany · Individual assessment instead of blanket rejection for a credit entry · Clear costs before signing, no unaffordable device bundles · Confirmation of activation to FIAON · Respectful treatment of people in a strained financial situation" },
      ],
      krumen: [{"name":"Partner network","pfad":"/en/partner-network"},{"name":"Phone & internet","pfad":"/en/partner-network/telecoms"}],
      weiter: ["/en/partner-network","/en/partner-network/financial-planning","/en/partner-network/legal","/en/partner-network/tax","/en/partner-network/energy"],
    },
  },
  "/girokonto-trotz-negativer-bonitaet": {
    pfad: "/girokonto-trotz-negativer-bonitaet", art: "pfeiler", stand: PFEILER, prio: 0.9,
    titel: "Girokonto trotz negativer Bonität: der ehrliche Weg",
    beschreibung: "Girokonto trotz negativer Bonität: was wirklich erreichbar ist, was ein aktives Konto für Ihre Bonität baut, Basiskonto oder FIAON-Weg – ohne Versprechen.",
    h1: "Girokonto trotz negativer Bonität — der ehrliche Weg.",
    lead: "Was wirklich erreichbar ist, was ein aktives Konto für Ihre Bonität baut und was niemand versprechen kann. Das Basiskonto ist Ihr gesetzliches Recht – unabhängig von uns.",
    abschnitte: [
      { h2: "Warum ein aktives Konto Ihre Bonität baut", text: "Kein Trick, sondern Datenlage: Risiko-Modelle lesen Verhalten – ein geführtes Konto erzeugt das richtige. Regelmäßige Gehaltseingänge, pünktliche Abbuchungen, keine Rückgaben: Über Monate entsteht genau das Bild, das Banken sehen wollen." },
      { h2: "Der Weg über FIAON", text: "Vier Etappen – und an der entscheidenden steht nicht FIAON, sondern die Bank: Bonitätsauswertung und Datenkopie, Konto auf Guthabenbasis bei einer Partnerbank, saubere Kontoführung, dann Karte als Ziel." },
      { h2: "Was wir nicht versprechen", text: "Kein Konto ohne Prüfung der Bank, keinen Dispo, keine Karte mit Rahmen ab Tag eins. Dieser Abschnitt fehlt auf den meisten Seiten zu dieser Suche. Genau deshalb steht er hier." },
      { h2: "Basiskonto oder FIAON-Weg?", text: "Beides hat seinen Platz: Das Basiskonto nach § 31 ZKG muss jede kontoführende Bank in Deutschland auf Antrag eröffnen. Der FIAON-Weg baut darauf die Bonität, die später Karte und Finanzierung trägt." },
    ],
    weiter: ["/kreditkarte", "/partnerbank-dkb", "/ratenzahlung-und-bonitaet", "/werkzeuge/karten-check", "/werkzeuge/selbstauskunft", "/bonitaet-verbessern", "/fiaon-erfahrungen", "/privatkunden"],
    krumen: [{ name: "Girokonto trotz negativer Bonität", pfad: "/girokonto-trotz-negativer-bonitaet" }],
    en: {
      pfad: "/en/current-account-despite-poor-credit",
      titel: "Current account despite poor credit: honest route | FIAON",
      beschreibung: "A current account despite a poor credit record: what is really achievable, what an active account builds for your credit file, and what nobody can promise.",
      h1: "A current account despite a poor credit record — the honest route.",
      lead: "Yes, an account is achievable even with a difficult credit file — and no, nobody can seriously promise it: the bank always decides on the opening. Here is what really works, what an active account builds for your credit file, and what we expressly do not promise.",
      abschnitte: [
        { h2: "Why an active account builds your credit file", text: "Risk models read behaviour: regular receipts, punctual debits and no returned direct debits build the history banks want to see. One cleanly run account ends the chaos that causes many negative entries — and the card is the goal of the next stage, never a promise." },
        { h2: "The route via FIAON", text: "Apply to FIAON in about five minutes, have your credit assessment (included for new plan customers) and the free data copy you upload checked and tidied up, then the prepared application goes to the partner institution. The bank decides on the opening under its own rules — we never leave that sentence out." },
        { h2: "What we do not promise", text: "No guaranteed account opening, no card as a promise, no deletion of justified entries, no score tuning overnight. The basic account under Section 31 ZKG is your legal right independent of us — both routes are compared in the table.", punkte: ["Basic account: legal entitlement, credit basis, sometimes expensive", "FIAON route: full current account as the goal, credit file cleaned up in parallel"] },
      ],
      weiter: ["/kreditkarte", "/ratenzahlung-und-bonitaet", "/fiaon-erfahrungen"],
      krumen: [{ name: "A current account despite a poor credit record", pfad: "/en/current-account-despite-poor-credit" }],
    },
  },
  "/ratenzahlung-und-bonitaet": {
    pfad: "/ratenzahlung-und-bonitaet", art: "pfeiler", stand: PFEILER, prio: 0.8,
    titel: "Ratenzahlung und Bonität: Ihr stärkster Hebel",
    beschreibung: "Wie Raten auf SCHUFA und Bonität wirken: die 12-Raten-Logik, die vier Eskalationsstufen bei Rückstand, sechs Praxis-Tipps und der FIAON-Zahlungskalender.",
    h1: "Ratenzahlung und Bonität: Pünktlich zahlt sich aus.",
    lead: "Wie Raten auf SCHUFA und Bonität wirken: die 12-Raten-Logik, die Eskalationsstufen bei Rückstand und sechs Praxis-Tipps. Rückstände entstehen meist aus Organisation, nicht aus Geldmangel.",
    abschnitte: [
      { h2: "Pünktliche Raten sind Ihr stärkster Hebel", text: "Zwölf Raten, zwölf Beweise. Jede pünktliche Zahlung ist ein Positivdatum – zusammen ergeben sie eine Historie, die Modelle belohnen." },
      { h2: "Was bei Rückständen passiert", text: "Die Eskalation ist kein Schicksal – sie ist eine Treppe mit vier Stufen: Erinnerung, Mahnung, zweite Mahnung mit Hinweis auf die Meldung, Meldung an die Auskunftei. Auf jeder Stufe kann man sie anhalten." },
      { h2: "Sechs Tipps aus der Praxis", text: "Ein Abbuchungstag für alles, Puffer aufs Zahlkonto, Erinnerung vor Fälligkeit, nicht stapeln, bei Engpass reden statt reißen lassen, Erledigtes dokumentieren." },
      { h2: "Der FIAON-Zahlungskalender", text: "Für Kunden eingebaut: keine Rate ohne Erinnerung – zwei Tage vor jeder Fälligkeit, im Kundenbereich und per E-Mail." },
    ],
    weiter: ["/bonitaet-verbessern", "/schufa-score-verstehen", "/inkasso-brief-erhalten", "/eintrag-verjaehrung", "/werkzeuge/spielraum", "/glossar-bonitaet", "/preise"],
    krumen: [{ name: "Ratenzahlung & Bonität", pfad: "/ratenzahlung-und-bonitaet" }],
    en: {
      pfad: "/en/instalments-and-credit-file",
      titel: "Instalments and your credit file: strongest lever | FIAON",
      beschreibung: "How instalments affect SCHUFA and your credit file: the twelve-instalment logic, the four escalation stages with arrears and six practical tips.",
      h1: "Instalments and creditworthiness: paying on time pays off.",
      lead: "No feature moves your credit file as reliably as your payment behaviour — in both directions. Here is how twelve punctual instalments work, in which stages arrears escalate and how you keep both under control.",
      abschnitte: [
        { h2: "Punctual instalments are your strongest lever", text: "Twelve instalments, twelve proofs: every punctual payment is a positive data point, together they form a history that risk models reward. The FIAON plans run over twelve monthly instalments and build exactly this history." },
        { h2: "What happens with arrears", text: "Escalation is a staircase with four steps: reminder, formal reminder with default costs, threat of a report at the earliest four weeks after the first reminder (Section 37a BDSG), then entry, debt collection and title. It can be stopped on every step — settling within 100 days shortens the storage period to 18 months." },
        { h2: "Six tips from practice", text: "One debit day for everything, a buffer on the payment account, a reminder before the due date, no stacking of financings, talking before an instalment bounces, documenting what is settled. The FIAON payment calendar reminds customers before every instalment." },
      ],
      weiter: ["/inkasso-brief-erhalten", "/eintrag-verjaehrung", "/schufa-score-verstehen", "/preise"],
      krumen: [{ name: "Instalments and creditworthiness", pfad: "/en/instalments-and-credit-file" }],
    },
  },
  "/selbstauskunft-checkliste": {
    pfad: "/selbstauskunft-checkliste", art: "pfeiler", stand: PFEILER, prio: 0.8,
    titel: "Selbstauskunft lesen: die 10-Punkte-Checkliste",
    beschreibung: "Selbstauskunft verstehen: die interaktive 10-Punkte-Checkliste, die fünf häufigsten Fehler beim Lesen und ein erklärter Muster-Ausschnitt Ihrer Datenkopie.",
    h1: "Selbstauskunft lesen: die 10-Punkte-Checkliste.",
    lead: "Die Datenkopie liegt vor Ihnen, aber niemand hat erklärt, wie man sie liest? Diese Checkliste geht Punkt für Punkt durch. Danach wissen Sie, was stimmt, was fehlt und was angreifbar ist.",
    abschnitte: [
      { h2: "Die Checkliste", text: "Zehn Punkte, in dieser Reihenfolge.", punkte: ["Persönliche Daten stimmen", "Jeden Vertrag zuordnen können", "Beendete Verträge sind ausgetragen", "Erledigte Forderungen tragen das Erledigt-Kennzeichen", "Löschfristen nachgerechnet", "Doppelte Einträge markiert", "Beträge und Daten geprüft", "Bestrittene Forderungen erkennen", "Anfragen der letzten 12 Monate zählen", "Unklares notiert statt ignoriert"] },
      { h2: "Die fünf häufigsten Fehler beim Lesen", text: "Nur den Score anschauen. Das Bezahlprodukt mit der Datenkopie verwechseln. Erledigt mit gelöscht verwechseln. Nur die SCHUFA prüfen. Widerspruch am Telefon statt schriftlich." },
      { h2: "Und wie sieht Sie eine Bank?", text: `Die Checkliste liest Ihre Datenkopie. Die FIAON-Bonitätsauswertung zeigt Ihre Bonität aus Sicht einer Bank — aus Ihren eigenen Kontoauszügen. ${AUSWERTUNG_KEINE_AUSKUNFT_SATZ}` },
    ],
    weiter: ["/werkzeuge/selbstauskunft", "/bonitaetsauskunft-beantragen", "/auskunfteien", "/schufa-score-verstehen", "/schufa-eintrag-loeschen", "/glossar-bonitaet"],
    krumen: [{ name: "Selbstauskunft-Checkliste", pfad: "/selbstauskunft-checkliste" }],
    en: {
      pfad: "/en/reading-your-credit-report",
      titel: "Reading your credit report: 10-point checklist | FIAON",
      beschreibung: "Understand your credit report: the interactive 10-point checklist, the 5 most common mistakes and an explained sample extract. Check your report now.",
      h1: "Reading your credit report: the 10-point checklist.",
      lead: "The data copy is in front of you, but nobody has explained how to read it? This checklist goes through it point by point — your ticks stay saved until you are done. Afterwards you know what is right, what is missing and what can be challenged.",
      abschnitte: [
        { h2: "The checklist", text: "Ten points in this order: personal details, every contract attributable, ended contracts removed, settled markers, deletion periods recalculated, duplicates marked, amounts and dates checked, disputed claims recognised, enquiries of the last twelve months counted, unclear items noted." },
        { h2: "The five most common mistakes when reading", text: "Looking only at the score, confusing the paid product with the free data copy under Article 15 GDPR, confusing settled with deleted, checking only SCHUFA, objecting by telephone instead of in writing." },
        { h2: "And how does a bank see you?", text: "The checklist reads your data copy. The FIAON credit assessment shows your creditworthiness as a bank sees it — from your own bank statements. The credit assessment is not a report from a credit bureau and not a credit score." },
      ],
      weiter: ["/bonitaetsauskunft-beantragen", "/schufa-score-verstehen", "/glossar-bonitaet", "/auskunfteien"],
      krumen: [{ name: "Credit report checklist", pfad: "/en/reading-your-credit-report" }],
    },
  },
  "/schufa-neutral-anfragen": {
    pfad: "/schufa-neutral-anfragen", art: "pfeiler", stand: PFEILER, prio: 0.8,
    titel: "SCHUFA-neutral anfragen: Konditions- statt Kreditanfrage",
    beschreibung: "Kredit anfragen ohne Score-Wirkung: der Unterschied zwischen Konditions- und Kreditanfrage, die richtigen Sätze für die Bank – und was gespeichert bleibt.",
    h1: "SCHUFA-neutral anfragen: Konditionen statt Kredit.",
    lead: "Der Unterschied zwischen Konditions- und Kreditanfrage, die richtigen Sätze für die Bank und die Wirkung auf den Score. Beide Anfragen liefern dieselben Zahlen – nur eine hinterlässt Spuren, die andere Banken sehen.",
    abschnitte: [
      { h2: "Die Gegenüberstellung", text: "Kreditanfrage: zwölf Monate gespeichert, zehn Tage für andere Banken sichtbar. Konditionsanfrage: dieselben Daten, echte Konditionen, für andere unsichtbar. Im SCHUFA-Score seit März 2026 zählen beide nicht, in älteren Werten kann die Kreditanfrage noch wirken." },
      { h2: "So fragen Sie richtig an", text: "Vier Schritte – und der wichtigste ist ein einziger Satz: „Bitte stellen Sie eine Anfrage Kreditkonditionen, keine Kreditanfrage.“ Schriftlich, vor der Prüfung, und die Bestätigung aufheben." },
      { h2: "Die Wirkung auf den Score", text: "Im neuen SCHUFA-Score zählen Anfragen und Abschlüsse bei Girokonten und Kreditkarten sowie Anfragen außerhalb des Bankenbereichs, Anfragen zu Krediten nicht mehr. Dazu steht hier, was Sie tun, wenn eine Konditionsanfrage falsch als Kreditanfrage gespeichert wurde: Berichtigung nach Art. 16 DSGVO." },
    ],
    weiter: ["/schufa-score-verstehen", "/werkzeuge/kreditrechner", "/bonitaetsauskunft-beantragen", "/ratenzahlung-und-bonitaet", "/kredit-ohne-schufa", "/kontakt"],
    krumen: [{ name: "SCHUFA-neutral anfragen", pfad: "/schufa-neutral-anfragen" }],
    en: {
      pfad: "/en/schufa-neutral-enquiries",
      titel: "SCHUFA-neutral enquiries: how to do it right | FIAON",
      beschreibung: "Enquire about a loan without affecting your score: the difference between a conditions enquiry and a loan enquiry, and the right sentences for the bank.",
      h1: "SCHUFA-neutral enquiries: conditions instead of loan.",
      lead: "Anyone comparing loans can spoil the comparison — with the wrong type of enquiry. The difference between a conditions enquiry and a loan enquiry costs one word in the conversation with the bank and decides whether other banks hear about it.",
      abschnitte: [
        { h2: "Side by side", text: "A conditions enquiry is stored but visible only to you and does not flow into the score. A loan enquiry is visible to other banks for ten days and stored for twelve months. In the SCHUFA score since March 2026 it no longer counts, in older values it still can." },
        { h2: "How to enquire correctly", text: "Know your credit file first, say the sentence “Please make a conditions enquiry only — not a loan enquiry”, compare calmly, and let the one real loan enquiry happen only with the contract you actually sign." },
        { h2: "The effect on the score", text: "Both enquiry types are stored for twelve months; only the loan enquiry is visible to others. In the new SCHUFA score, enquiries for current accounts, credit cards and contracts outside the banking sector count, enquiries about loans do not. Wrongly filed enquiries can be corrected under Article 16 GDPR — your own data copy shows how every enquiry is stored." },
      ],
      weiter: ["/schufa-score-verstehen", "/ratenzahlung-und-bonitaet", "/bonitaetsauskunft-beantragen", "/selbstauskunft-checkliste"],
      krumen: [{ name: "SCHUFA-neutral enquiries", pfad: "/en/schufa-neutral-enquiries" }],
    },
  },
  "/glossar-bonitaet": {
    pfad: "/glossar-bonitaet", art: "pfeiler", stand: PFEILER, prio: 0.7,
    titel: "Bonitäts-Glossar: alle Begriffe von A bis Z erklärt",
    beschreibung: "Von Anfrage bis Zahlungshistorie: das Bonitäts-Glossar erklärt jeden Begriff in Klartext – Score-Klasse, Datenkopie, Löschfrist, Mahnbescheid, Restschuld.",
    h1: "Das Bonitäts-Glossar: alle Begriffe erklärt.",
    lead: "Von Anfrage bis Zahlungshistorie: jeder Begriff in zwei bis vier Sätzen Klartext – und der Verweis auf die Themenseite, die in die Tiefe geht.",
    weiter: ["/schufa-score-verstehen", "/schufa-eintrag-loeschen", "/bonitaetsauskunft-beantragen", "/ratgeber", "/auskunfteien", "/eintrag-verjaehrung"],
    krumen: [{ name: "Bonitäts-Glossar", pfad: "/glossar-bonitaet" }],
    en: {
      pfad: "/en/credit-glossary",
      titel: "Credit glossary: every term explained | FIAON",
      beschreibung: "From enquiry to payment history: the credit glossary explains every term in plain language – score class, data copy, deletion period, court payment order.",
      h1: "The credit glossary: every term explained.",
      lead: "Every term in two to four sentences of plain language – and the route to the topic page that goes into depth. German technical terms are kept alongside their English explanation.",
      weiter: ["/schufa-score-verstehen", "/schufa-eintrag-loeschen", "/bonitaetsauskunft-beantragen", "/ratgeber"],
      krumen: [{ name: "Credit glossary", pfad: "/en/credit-glossary" }],
    },
  },

  "/ratgeber": {
    pfad: "/ratgeber", art: "pfeiler", stand: PFEILER, prio: 0.9, eigenerVorrenderer: true,
    titel: "Ratgeber: SCHUFA, Bonität, Inkasso erklärt | FIAON",
    beschreibung: "SCHUFA-Eintrag löschen, Auskunft kostenlos anfordern, Kreditkarte trotz Eintrag, KSV und CRIF – geprüfte Ratgeber von FIAON, ehrlich und ohne Versprechen.",
    h1: "Wissen, das Einträge bewegt.",
    lead: "Welche Einträge angreifbar sind, wie die kostenlose Auskunft funktioniert, was trotz Eintrag realistisch ist – für Deutschland, Österreich und die Schweiz. Jeder Text wird gegen Gesetz, Verhaltensregeln der Auskunfteien und die Praxis aus FIAON-Akten geprüft.",
    weiter: ["/schufa-eintrag-loeschen", "/bonitaet-verbessern", "/werkzeuge", "/glossar-bonitaet"],
    krumen: [{ name: "Ratgeber", pfad: "/ratgeber" }],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // WERKZEUGE — jedes beantwortet EINE Suchfrage, kostenlos, ohne Anmeldung
  // ═════════════════════════════════════════════════════════════════════════
  "/werkzeuge": {
    pfad: "/werkzeuge", art: "werkzeug", stand: PFEILER, prio: 0.9,
    titel: "Kostenlose SCHUFA- und Bonitäts-Werkzeuge — FIAON",
    beschreibung: "Zwanzig kostenlose Rechner, Prüfer und Brief-Generatoren zu SCHUFA, Bonität, Inkasso und Kredit: Löschantrag, Fristen, Pfändung, Dispo, Schuldenplan.",
    h1: "Erst wissen, dann handeln.",
    lead: "Zwanzig Werkzeuge, jedes beantwortet eine Frage, die sonst Geld oder Wochen kostet. Alles läuft in Ihrem Browser – nichts wird gespeichert, keine Anmeldung, keine Anfrage bei einer Auskunftei.",
    abschnitte: [
      { h2: "Einträge und Forderungen", text: "Wissen, was gespeichert ist – und was davon weg kann: Datenkopie anfordern, Eintrag prüfen, Löschantrag und Widerspruch schreiben, Löschfrist und Verjährung rechnen, Mahnbescheid-Frist, Inkassokosten und Mahngebühren prüfen, dem Inkasso antworten." },
      { h2: "Kredit und Haushalt", text: "Rechnen, bevor Sie unterschreiben: Kreditrechner, Umschuldungsrechner, Schulden-Check, Spielraum-Rechner, Ratenplan mit Angebotsbrief, Schuldenfrei-Plan, Dispo-Rechner, Pfändungsrechner 2026." },
      { h2: "Karte und Konto", text: "Realistisch einschätzen statt hoffen: Karten-Check, Kartenkosten-Vergleich und der Basiskonto-Helfer mit dem Weg zur BaFin." },
    ],
    weiter: ["/schufa-eintrag-loeschen", "/inkasso-brief-erhalten", "/eintrag-verjaehrung", "/selbstauskunft-checkliste", "/glossar-bonitaet", "/ratgeber"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }],
    en: {
      pfad: "/en/tools",
      titel: "Free SCHUFA and credit tools — FIAON",
      beschreibung: "Twenty free calculators, checkers and letter generators on SCHUFA, credit files, debt collection and loans: deletion request, deadlines, debt plan.",
      h1: "First know, then act.",
      lead: "Twenty tools, each answering a question that otherwise costs money or weeks. Everything runs in your browser – nothing is stored, no sign-up, no enquiry at a credit bureau.",
      abschnitte: [
        { h2: "Entries and claims", text: "Know what is stored – and what can go: request the data copy, check an entry, write deletion request and objection, calculate deletion deadline and limitation, court payment order deadline, check debt collection costs and reminder fees, reply to the debt collector." },
        { h2: "Loans and household", text: "Calculate before you sign: loan calculator, debt consolidation calculator, debt check, headroom calculator, instalment plan with offer letter, debt-free plan, overdraft calculator, attachment calculator 2026." },
        { h2: "Card and account", text: "Assess realistically instead of hoping: card check, card cost comparison and the basic account helper with the route to BaFin." },
      ],
      weiter: ["/schufa-eintrag-loeschen", "/inkasso-brief-erhalten", "/eintrag-verjaehrung", "/selbstauskunft-checkliste", "/glossar-bonitaet"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }],
    },
  },
  "/werkzeuge/selbstauskunft": {
    pfad: "/werkzeuge/selbstauskunft", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Selbstauskunft-Generator",
    titel: "Selbstauskunft kostenlos anfordern: Brief-Generator",
    beschreibung: "In einer Minute den fertigen Brief für Ihre kostenlose Datenkopie nach Art. 15 DSGVO erzeugen – an SCHUFA, KSV1870, CRIF oder Intrum. Ohne Speicherung.",
    h1: "Ihre Datenkopie – der fertige Brief.",
    lead: "Vier Angaben, und der Antrag auf die kostenlose Datenkopie steht – mit den Punkten, die Auskunfteien oft weglassen: Score-Werte, Empfänger, Herkunft. Nichts wird gespeichert; der Brief entsteht in Ihrem Browser.",
    abschnitte: [
      { h2: "Ausfüllen, kopieren, absenden.", text: "Auskunftei wählen (SCHUFA, KSV1870, CRIF oder Intrum), Name und Anschrift eintragen, Brief kopieren oder drucken, per Post absenden. Die Auskunftei hat einen Monat Zeit – die Datenkopie ist kostenlos, beliebig oft." },
    ],
    weiter: ["/bonitaetsauskunft-beantragen", "/selbstauskunft-checkliste", "/auskunfteien", "/werkzeuge/eintrag-pruefen", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Datenkopie anfordern", pfad: "/werkzeuge/selbstauskunft" }],
    en: {
      pfad: "/en/tools/request-your-data-copy",
      titel: "Data copy request generator: your free credit report | FIAON",
      beschreibung: "Generate the finished letter for your free data copy under Article 15 GDPR in one minute – to SCHUFA, KSV1870, CRIF or Intrum. Copy, print, send. Free.",
      h1: "Your data copy – the finished letter.",
      lead: "Four details, and the request for the free data copy is ready – including the points credit bureaus often leave out: score values, recipients, origin. The letter is in German, ready to send.",
      weiter: ["/bonitaetsauskunft-beantragen", "/selbstauskunft-checkliste", "/werkzeuge/eintrag-pruefen", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Data copy request generator", pfad: "/en/tools/request-your-data-copy" }],
    },
  },
  "/werkzeuge/eintrag-pruefen": {
    pfad: "/werkzeuge/eintrag-pruefen", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Eintrag-Prüfer",
    titel: "Ist mein SCHUFA-Eintrag angreifbar? Kurzprüfung",
    beschreibung: "Fünf Fragen, eine ehrliche Einschätzung: Ob Ihr SCHUFA-, KSV- oder CRIF-Eintrag gelöscht werden kann – nach § 37a BDSG und Löschfristen. Ohne Anmeldung.",
    h1: "Ist mein Eintrag angreifbar?",
    lead: "Fünf Fragen, eine ehrliche Einschätzung. Wir prüfen die Voraussetzungen, die das Gesetz für eine Meldung verlangt – und sagen auch, wenn ein Eintrag berechtigt ist.",
    abschnitte: [
      { h2: "Fünf Fragen. Eine Antwort.", text: "Art des Eintrags, Mahnungen vor der Meldung, Widerspruch, Datum der Erledigung, Betrag – daraus entsteht die Einordnung: angreifbar, verfristet, berichtigbar oder berechtigt. Mit dem nächsten Schritt für jeden Fall." },
    ],
    weiter: ["/schufa-eintrag-loeschen", "/werkzeuge/loeschfrist", "/werkzeuge/selbstauskunft", "/eintrag-verjaehrung", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Eintrag prüfen", pfad: "/werkzeuge/eintrag-pruefen" }],
    en: {
      pfad: "/en/tools/check-my-entry",
      titel: "Can my entry be challenged? Five questions, one answer",
      beschreibung: "Five questions, one honest assessment: whether your SCHUFA, KSV or CRIF entry can be deleted – under Section 37a BDSG, deletion periods and case law. Free.",
      h1: "Can my entry be challenged?",
      lead: "Five questions, one honest assessment. We check the requirements the law sets for a report – and we also say when an entry is justified.",
      weiter: ["/schufa-eintrag-loeschen", "/werkzeuge/loeschfrist", "/werkzeuge/selbstauskunft", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Can my entry be challenged?", pfad: "/en/tools/check-my-entry" }],
    },
  },
  "/werkzeuge/loeschfrist": {
    pfad: "/werkzeuge/loeschfrist", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Löschfrist-Rechner",
    titel: "Löschfrist-Rechner: Wann ist mein SCHUFA-Eintrag weg?",
    beschreibung: "Art des Eintrags und Daten eingeben – der Rechner nennt das taggenaue Löschdatum, mit 100-Tage-Regel und Sechs-Monats-Frist nach Insolvenz. Kostenlos.",
    h1: "Wann ist mein Eintrag weg?",
    lead: "Drei Jahre, 18 Monate oder sechs Monate – je nach Art des Eintrags und Ihrem Verhalten. Der Rechner nennt das taggenaue Datum und sagt, wann Sie den Eintrag früher angreifen können.",
    weiter: ["/eintrag-verjaehrung", "/schufa-eintrag-loeschen", "/werkzeuge/eintrag-pruefen", "/werkzeuge/verjaehrung", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Löschfrist-Rechner", pfad: "/werkzeuge/loeschfrist" }],
    en: {
      pfad: "/en/tools/deletion-deadline",
      titel: "Deletion deadline calculator: when is my SCHUFA entry gone?",
      beschreibung: "Enter the type of entry and the dates – the calculator names the deletion date to the day, with the 100-day rule and the six-month period after insolvency.",
      h1: "When is my entry gone?",
      lead: "Three years, 18 months or six months – depending on the type of entry and your behaviour. The calculator names the date to the day and says when you can challenge the entry earlier.",
      weiter: ["/eintrag-verjaehrung", "/schufa-eintrag-loeschen", "/werkzeuge/eintrag-pruefen", "/werkzeuge/verjaehrung", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Deletion deadline calculator", pfad: "/en/tools/deletion-deadline" }],
    },
  },
  "/werkzeuge/verjaehrung": {
    pfad: "/werkzeuge/verjaehrung", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Verjährungs-Rechner",
    titel: "Verjährungsrechner: Ist die Forderung verjährt?",
    beschreibung: "Fälligkeit, Titel und letzte Anerkennung eingeben – der Rechner nennt das Verjährungsdatum nach BGB und formuliert die Einrede der Verjährung. Kostenlos.",
    h1: "Ist die Forderung verjährt?",
    lead: "Drei Jahre ab Jahresende – oder 30 Jahre mit Titel. Der Rechner nennt das Datum und formuliert die Einrede, die Inkassobüros nicht gern lesen.",
    weiter: ["/inkasso-brief-erhalten", "/eintrag-verjaehrung", "/werkzeuge/inkassokosten", "/werkzeuge/loeschfrist", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Verjährungs-Rechner", pfad: "/werkzeuge/verjaehrung" }],
    en: {
      pfad: "/en/tools/limitation-check",
      titel: "Limitation check: is the old claim time-barred? | FIAON",
      beschreibung: "Enter due date, title and last acknowledgement – the check names the limitation date under the BGB and provides the German wording for the plea.",
      h1: "Is the claim time-barred?",
      lead: "Three years from the end of the year – or 30 years with a title. The calculator names the date and drafts the plea, in German, that debt collectors do not like to read.",
      weiter: ["/inkasso-brief-erhalten", "/eintrag-verjaehrung", "/werkzeuge/inkassokosten", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Limitation check", pfad: "/en/tools/limitation-check" }],
    },
  },
  "/werkzeuge/inkassokosten": {
    pfad: "/werkzeuge/inkassokosten", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Inkassokosten-Prüfer",
    titel: "Inkassokosten prüfen: Sind die Gebühren zu hoch?",
    beschreibung: "Hauptforderung und Inkassokosten eingeben – der Prüfer rechnet die zulässigen Gebühren nach RVG und § 13e RDG nach und formuliert die Zurückweisung.",
    h1: "Sind die Inkassokosten zu hoch?",
    lead: "Seit Oktober 2021 gelten gesetzliche Obergrenzen. Der Prüfer rechnet nach, was zulässig ist – und formuliert die Zurückweisung überhöhter Posten.",
    weiter: ["/inkasso-brief-erhalten", "/werkzeuge/verjaehrung", "/ratenzahlung-und-bonitaet", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Inkassokosten-Prüfer", pfad: "/werkzeuge/inkassokosten" }],
    en: {
      pfad: "/en/tools/debt-collection-costs",
      titel: "Debt collection cost checker: are the fees too high? | FIAON",
      beschreibung: "Enter principal claim and costs demanded – the checker recalculates the permissible fees under the RVG and Section 13e RDG and drafts the rejection.",
      h1: "Are the debt collection costs too high?",
      lead: "Statutory caps have applied since October 2021. The checker recalculates what is permissible – and drafts the rejection of the excess, in German for the debt collector.",
      weiter: ["/inkasso-brief-erhalten", "/werkzeuge/verjaehrung", "/werkzeuge/mahngebuehren", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Debt collection cost checker", pfad: "/en/tools/debt-collection-costs" }],
    },
  },
  "/werkzeuge/kreditrechner": {
    pfad: "/werkzeuge/kreditrechner", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Kreditrechner",
    titel: "Kreditrechner: Monatsrate und Gesamtkosten berechnen",
    beschreibung: "Kostenloser Kreditrechner: Betrag, Laufzeit und Zins eingeben – Monatsrate, Gesamtkosten und Zinsanteil sofort sehen. Mit Zwei-Drittel-Zins (§ 6a PAngV).",
    h1: "Was kostet dieser Kredit wirklich?",
    lead: "Monatsrate, Gesamtkosten, Zinsanteil – und daneben die Rate zu dem Zins, den zwei Drittel der Antragsteller tatsächlich bekommen.",
    weiter: ["/werkzeuge/umschuldung", "/kredit-ohne-schufa", "/schufa-neutral-anfragen", "/werkzeuge/spielraum", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Kreditrechner", pfad: "/werkzeuge/kreditrechner" }],
    en: {
      pfad: "/en/tools/loan-calculator",
      titel: "Loan calculator: monthly instalment and total cost | FIAON",
      beschreibung: "Free loan calculator: enter amount, term and rate – see monthly instalment, total cost and interest share, with the two-thirds rate under Section 6a PAngV.",
      h1: "What does this loan really cost?",
      lead: "Monthly instalment, total cost, interest share — and next to it the instalment at the rate that two thirds of applicants actually get.",
      weiter: ["/werkzeuge/umschuldung", "/kredit-ohne-schufa", "/schufa-neutral-anfragen", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Loan calculator", pfad: "/en/tools/loan-calculator" }],
    },
  },
  "/werkzeuge/umschuldung": {
    pfad: "/werkzeuge/umschuldung", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Umschuldungsrechner",
    titel: "Umschuldungsrechner: Kredite zusammenlegen und sparen",
    beschreibung: "Kostenloser Umschuldungsrechner: Kredite und Dispo eintragen – sehen, was Weiterlaufen kostet und was Zusammenlegen spart. Mit Vorfälligkeitsentschädigung.",
    h1: "Alte Kredite: weiterzahlen oder zusammenlegen?",
    lead: "Tragen Sie ein, was läuft – der Rechner stellt beide Wege nebeneinander, einschließlich Dispo und Vorfälligkeitsentschädigung.",
    weiter: ["/werkzeuge/kreditrechner", "/werkzeuge/schulden-check", "/bonitaet-verbessern", "/werkzeuge/eintrag-pruefen", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Umschuldungsrechner", pfad: "/werkzeuge/umschuldung" }],
    en: {
      pfad: "/en/tools/debt-consolidation",
      titel: "Debt consolidation calculator: combine loans, save | FIAON",
      beschreibung: "Enter existing loans and overdraft – see what continuing costs and what consolidation saves, with the early repayment fee under Section 500 BGB. Free.",
      h1: "Old loans: keep paying or consolidate?",
      lead: "Enter what is running — the calculator puts both routes side by side, including overdraft and early repayment fee.",
      weiter: ["/werkzeuge/kreditrechner", "/werkzeuge/dispo-rechner", "/ratenzahlung-und-bonitaet", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Debt consolidation calculator", pfad: "/en/tools/debt-consolidation" }],
    },
  },
  "/werkzeuge/schulden-check": {
    pfad: "/werkzeuge/schulden-check", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Schulden-Check",
    titel: "Schulden-Check: Bin ich überschuldet? Ehrliche Antwort",
    beschreibung: "Kostenloser Schulden-Check: Einnahmen, Ausgaben und Raten eingeben – ehrliche Einschätzung mit Schuldenquote, freiem Einkommen und den nächsten Schritten.",
    h1: "Wie ernst ist die Lage wirklich?",
    lead: "Fünf Zahlen, eine ehrliche Antwort – mit denselben Kennzahlen, die auch eine Schuldnerberatung ansetzen würde. Bei ernster Lage steht die kostenlose, staatlich anerkannte Schuldnerberatung vor jedem anderen Schritt.",
    weiter: ["/werkzeuge/umschuldung", "/werkzeuge/spielraum", "/ratenzahlung-und-bonitaet", "/inkasso-brief-erhalten", "/kontakt", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Schulden-Check", pfad: "/werkzeuge/schulden-check" }],
    en: {
      pfad: "/en/tools/debt-check",
      titel: "Debt check: am I over-indebted? | FIAON",
      beschreibung: "Enter income, expenses and instalments – an honest assessment with debt ratio, free income and next steps. If serious: free debt counselling first.",
      h1: "How serious is the situation really?",
      lead: "Five figures, one honest answer — with the same key figures a debt counselling service would use.",
      weiter: ["/werkzeuge/umschuldung", "/werkzeuge/spielraum", "/inkasso-brief-erhalten", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Debt check", pfad: "/en/tools/debt-check" }],
    },
  },
  "/werkzeuge/spielraum": {
    pfad: "/werkzeuge/spielraum", art: "werkzeug", stand: PFEILER, prio: 0.7, werkzeug: "Spielraum-Rechner",
    titel: "Haushaltsrechner: Was bleibt Ihnen monatlich?",
    beschreibung: "Einnahmen und Fixkosten eingeben – der Rechner zeigt Ihren monatlichen Spielraum, die Fixkostenquote und was Kartenpartner daraus ablesen. Kostenlos.",
    h1: "Was bleibt im Monat?",
    lead: "Dieselbe Rechnung, die Banken mit Ihrem Kontoauszug machen – nur vorher, und nur für Sie.",
    weiter: ["/werkzeuge/karten-check", "/werkzeuge/schulden-check", "/ratenzahlung-und-bonitaet", "/kreditkarte", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Spielraum-Rechner", pfad: "/werkzeuge/spielraum" }],
    en: {
      pfad: "/en/tools/monthly-headroom",
      titel: "Monthly headroom calculator: what is left each month | FIAON",
      beschreibung: "Enter income and fixed costs – the calculator shows your monthly headroom, the fixed-cost ratio and what card partners read from it. Free, no sign-up.",
      h1: "What is left each month?",
      lead: "The same calculation banks do with your bank statement – just beforehand, and just for you.",
      weiter: ["/werkzeuge/karten-check", "/werkzeuge/schulden-check", "/kreditkarte", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Monthly headroom calculator", pfad: "/en/tools/monthly-headroom" }],
    },
  },
  "/werkzeuge/karten-check": {
    pfad: "/werkzeuge/karten-check", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Karten-Check",
    titel: "Karten-Check: Welche Kreditkarte ist realistisch?",
    beschreibung: "Fünf Angaben, eine ehrliche Einschätzung: Welcher Kartenweg heute realistisch ist – Debit, Prepaid oder Rahmen – und was den nächsten Schritt öffnet.",
    h1: "Welche Karte ist realistisch?",
    lead: "Fünf Angaben, keine Anfrage bei einer Auskunftei, keine Spur im Score – nur eine ehrliche Einordnung und der nächste Schritt.",
    weiter: ["/kreditkarte", "/girokonto-trotz-negativer-bonitaet", "/werkzeuge/spielraum", "/privatkunden", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Karten-Check", pfad: "/werkzeuge/karten-check" }],
    en: {
      pfad: "/en/tools/card-check",
      titel: "Card check: which credit card is realistic for me? | FIAON",
      beschreibung: "Five details – an honest assessment of which card route is realistic today (debit, prepaid, credit limit) and what opens the next step. Free, no sign-up.",
      h1: "Which card is realistic?",
      lead: "Five details, no enquiry at a credit bureau, no trace in your score – just an honest assessment and the next step.",
      weiter: ["/kreditkarte", "/werkzeuge/spielraum", "/werkzeuge/eintrag-pruefen", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Card check", pfad: "/en/tools/card-check" }],
    },
  },


  "/werkzeuge/widerspruch": { pfad: "/werkzeuge/widerspruch", art: "werkzeug", stand: PFEILER, prio: 0.9, werkzeug: "Widerspruch-Generator",
    titel: "Löschantrag & Widerspruch gegen SCHUFA-Eintrag: Generator",
    beschreibung: "Löschantrag nach Art. 17 DSGVO und Widerspruch nach § 37a BDSG in zwei Minuten: Grund wählen, Eckdaten eintragen, zwei fertige Musterschreiben.",
    h1: "Der Löschantrag, fertig formuliert.",
    lead: "Wählen Sie, was mit dem Eintrag nicht stimmt. Das Werkzeug schreibt den Antrag an die Auskunftei und die Aufforderung an den Gläubiger – mit den richtigen Paragrafen, Fristen und der Bitte um Nachweise.",
    abschnitte: [{ h2: "Vier Gründe, die tragen", text: "Ohne zwei Mahnungen gemeldet, vor der Meldung bestritten, Löschfrist abgelaufen oder schlicht falsch – für jeden Grund den passenden Antrag mit § 37a Abs. 3 BDSG und Art. 16, 17, 21 DSGVO." }, { h2: "Zwei Schreiben, ein Ziel", text: "Die Auskunftei muss prüfen, der Gläubiger kann zurücknehmen. Beide bekommen ein Schreiben mit vierwöchiger Frist; danach steht der Weg zur Datenschutzaufsicht (Art. 77 DSGVO) offen." }],
    weiter: ["/schufa-eintrag-loeschen", "/werkzeuge/eintrag-pruefen", "/werkzeuge/loeschfrist", "/eintrag-verjaehrung", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Widerspruch-Generator", pfad: "/werkzeuge/widerspruch" }],
    en: {
      pfad: "/en/tools/deletion-request",
      titel: "Deletion request and objection against a SCHUFA entry",
      beschreibung: "Deletion request under Article 17 GDPR and objection under Section 37a BDSG in two minutes: choose the reason, enter the facts, two ready German letters.",
      h1: "The deletion request, fully drafted.",
      lead: "Choose what is wrong with the entry. The tool writes the request to the credit bureau and the demand to the creditor – with the right sections of law, deadlines and the request for evidence. Both letters are in German, ready to send.",
      weiter: ["/schufa-eintrag-loeschen", "/werkzeuge/eintrag-pruefen", "/werkzeuge/loeschfrist", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Objection generator", pfad: "/en/tools/deletion-request" }],
    },
  },
  "/werkzeuge/mahnbescheid": { pfad: "/werkzeuge/mahnbescheid", art: "werkzeug", stand: PFEILER, prio: 0.9, werkzeug: "Mahnbescheid-Fristenrechner",
    titel: "Mahnbescheid-Fristenrechner: Widerspruch bis wann?",
    beschreibung: "Mahnbescheid erhalten? Zustelldatum eingeben – der Rechner nennt den letzten Tag für Widerspruch oder Einspruch (§§ 694, 700 ZPO) und die Folgen.",
    h1: "Gelber Umschlag: Bis wann muss ich reagieren?",
    lead: "Zwei Wochen ab Zustellung – taggenau gerechnet, Wochenenden und Feiertage berücksichtigt. Der Rechner sagt, welcher Tag der letzte ist, was Sie ankreuzen und was passiert, wenn Sie nichts tun.",
    abschnitte: [{ h2: "Das Gericht prüft nichts", text: "Das Mahnverfahren ist automatisiert: Es prüft nur die Form, nicht die Forderung. Deshalb kommen auch verjährte und überhöhte Forderungen als Mahnbescheid – der Widerspruch ist der einzige Hebel und kostet nichts." }, { h2: "Nach dem Widerspruch", text: "Der Gläubiger muss klagen, wenn er die Forderung will – erst dann prüft ein Gericht. Ohne Widerspruch wird die Forderung tituliert: 30 Jahre vollstreckbar und meldefähig, egal ob bestritten." }],
    weiter: ["/inkasso-brief-erhalten", "/werkzeuge/verjaehrung", "/werkzeuge/inkasso-antwort", "/werkzeuge/inkassokosten", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Mahnbescheid-Fristenrechner", pfad: "/werkzeuge/mahnbescheid" }],
    en: {
      pfad: "/en/tools/court-payment-order",
      titel: "Court payment order deadline: object by when? | FIAON",
      beschreibung: "Received a Mahnbescheid? Enter the date of service – the calculator names the last day for objection (Sections 694, 700 ZPO) and what to tick. Free.",
      h1: "Yellow envelope: by when do I have to react?",
      lead: "Two weeks from service – calculated to the day, weekends and public holidays taken into account. The calculator says which day is the last, what you tick and what happens if you do nothing.",
      weiter: ["/inkasso-brief-erhalten", "/werkzeuge/verjaehrung", "/werkzeuge/inkasso-antwort", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Court payment order deadline calculator", pfad: "/en/tools/court-payment-order" }],
    },
  },
  "/werkzeuge/ratenplan": { pfad: "/werkzeuge/ratenplan", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Ratenplan-Rechner",
    titel: "Ratenzahlung vereinbaren: Rechner und Angebotsschreiben",
    beschreibung: "Forderung und Spielraum eingeben – der Rechner nennt eine Rate, die hält, und schreibt das Angebot an den Gläubiger mit Bitte um Zins- und Meldeverzicht.",
    h1: "Die Rate, die wirklich hält.",
    lead: "Gläubiger nehmen Angebote an, die tragfähig sind – nicht die höchsten. Der Rechner findet die Rate, die auch im schlechten Monat kommt, und schreibt das Angebot dazu.",
    abschnitte: [{ h2: "Sicher oder zügig", text: "Die Hälfte des Spielraums hält auch in einem schlechten Monat; 70 Prozent nur bei stabilen Einnahmen. Eine kleine Rate, die zwölfmal pünktlich kommt, baut Bonität – eine große, die zweimal platzt, zerstört sie." }, { h2: "Das Angebot mit drei Bitten", text: "Verzicht auf weitere Zinsen und Kosten, keine Meldung an Auskunfteien während der pünktlichen Zahlung, Ruhen der Beitreibung – schriftlich bestätigt, damit der Erledigt-Vermerk später belegt ist." }],
    weiter: ["/ratenzahlung-und-bonitaet", "/werkzeuge/spielraum", "/werkzeuge/inkassokosten", "/werkzeuge/schuldenplan", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Ratenplan-Rechner", pfad: "/werkzeuge/ratenplan" }],
    en: {
      pfad: "/en/tools/instalment-plan",
      titel: "Agreeing instalments: calculator and offer letter | FIAON",
      beschreibung: "Enter claim and headroom – the calculator names an instalment that holds, the term, and writes the German offer to the creditor with a waiver request.",
      h1: "The instalment that really holds.",
      lead: "Creditors accept offers that are sustainable – not the highest ones. The calculator finds the instalment that arrives even in a bad month, and writes the offer to go with it.",
      weiter: ["/ratenzahlung-und-bonitaet", "/werkzeuge/spielraum", "/werkzeuge/schulden-check", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Instalment plan calculator", pfad: "/en/tools/instalment-plan" }],
    },
  },
  "/werkzeuge/inkasso-antwort": { pfad: "/werkzeuge/inkasso-antwort", art: "werkzeug", stand: PFEILER, prio: 0.9, werkzeug: "Inkasso-Antwortbrief",
    titel: "Inkasso-Antwortbrief: bestreiten, Nachweise verlangen",
    beschreibung: "Inkassobrief erhalten? Lage wählen – der Generator schreibt die Antwort: Nachweise nach § 13a RDG, Kosten zurückweisen, Verjährung, Zahlungsbeleg.",
    h1: "Die Antwort, die das Inkasso ernst nimmt.",
    lead: "Ein Inkassobrief ist eine Behauptung mit Briefkopf. Wählen Sie, was auf Sie zutrifft – der Generator schreibt die Antwort mit den Paragrafen, die das Unternehmen kennt: Nachweise, Kostenkürzung, Verjährung oder Zahlungsbeleg.",
    abschnitte: [{ h2: "Vier Haltungen, vier Briefe", text: "Forderung unbekannt (Nachweise nach § 13a RDG), Forderung richtig aber Kosten überhöht (§ 13e RDG, BGH VIII ZR 95/18), Forderung verjährt (Einrede), bereits bezahlt (Nachweis und Erledigt-Vermerk)." }, { h2: "Immer dabei", text: "Der Widerspruch gegen jede Meldung an Auskunfteien – eine bestrittene Forderung darf nicht gemeldet werden (§ 37a Abs. 3 Nr. 4 BDSG) – und die Bitte um ausschließlich schriftliche Kommunikation." }],
    weiter: ["/inkasso-brief-erhalten", "/werkzeuge/inkassokosten", "/werkzeuge/verjaehrung", "/werkzeuge/mahnbescheid", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Inkasso-Antwortbrief", pfad: "/werkzeuge/inkasso-antwort" }],
    en: {
      pfad: "/en/tools/reply-to-debt-collector",
      titel: "Reply to the debt collector: dispute, demand evidence",
      beschreibung: "Received a debt collection letter? Choose your situation – the generator writes the German reply: evidence under Section 13a RDG, costs, limitation.",
      h1: "The reply the debt collector takes seriously.",
      lead: "A debt collection letter is an assertion on letterhead. Choose what applies to you – the generator writes the reply with the sections of law the company knows: evidence, cost reduction, limitation or proof of payment.",
      weiter: ["/inkasso-brief-erhalten", "/werkzeuge/inkassokosten", "/werkzeuge/mahnbescheid", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Reply to the debt collector", pfad: "/en/tools/reply-to-debt-collector" }],
    },
  },
  "/werkzeuge/basiskonto": { pfad: "/werkzeuge/basiskonto", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Basiskonto-Helfer",
    titel: "Basiskonto abgelehnt oder keine Antwort? Der Helfer",
    beschreibung: "Basiskonto beantragt? Der Helfer rechnet die Zehn-Tage-Frist (§ 33 ZKG), nennt die zulässigen Ablehnungsgründe und den Weg zur BaFin (§ 48 ZKG).",
    h1: "Das Konto, das Ihnen zusteht.",
    lead: "Zehn Geschäftstage hat die Bank. Ein SCHUFA-Eintrag ist kein Ablehnungsgrund. Der Helfer rechnet die Frist, prüft die Begründung der Bank und bereitet die Erinnerung und den Antrag bei der BaFin vor.",
    abschnitte: [{ h2: "Nur vier Gründe erlauben eine Ablehnung", text: "Bereits ein nutzbares Konto in Deutschland, Straftat gegen die Bank in den letzten drei Jahren, früheres Konto wegen schwerer Vertragsverletzung gekündigt, Geldwäscheverstöße (§§ 35, 36 ZKG). Bonität steht nicht in dieser Liste." }, { h2: "Der Weg zur BaFin", text: "Formular „Verwaltungsverfahren nach § 48 ZKG“, kostenlos, mit Kopie des Antrags und der Ablehnung. Die BaFin ordnet die Eröffnung an, wenn die Ablehnung unrechtmäßig war – parallel lohnt der Antrag bei einer zweiten Bank." }],
    weiter: ["/girokonto-trotz-negativer-bonitaet", "/kreditkarte", "/werkzeuge/karten-check", "/werkzeuge/kartenkosten", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Basiskonto-Helfer", pfad: "/werkzeuge/basiskonto" }],
    en: {
      pfad: "/en/tools/basic-account",
      titel: "Basic account refused or no reply? The helper | FIAON",
      beschreibung: "Applied for a basic account? The helper calculates the ten-day deadline (Section 33 ZKG), names permissible refusal grounds and drafts the reminder.",
      h1: "The account you are entitled to.",
      lead: "The bank has ten business days. A SCHUFA entry is not a ground for refusal. The helper calculates the deadline, checks the bank's reasons and prepares the reminder and the application to BaFin.",
      weiter: ["/girokonto-trotz-negativer-bonitaet", "/werkzeuge/karten-check", "/werkzeuge/kartenkosten", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Basic account helper", pfad: "/en/tools/basic-account" }],
    },
  },
  "/werkzeuge/pfaendungsrechner": { pfad: "/werkzeuge/pfaendungsrechner", art: "werkzeug", stand: PFEILER, prio: 0.9, werkzeug: "Pfändungsrechner",
    titel: "Pfändungsrechner 2026: Freibetrag und P-Konto-Schutz",
    beschreibung: "Netto und Unterhaltspflichten eingeben – der Rechner nennt den pfändbaren Betrag nach § 850c ZPO und den P-Konto-Schutz. Werte ab 1. Juli 2026.",
    h1: "Was Ihnen bei einer Pfändung bleibt.",
    lead: "Die Pfändungstabelle, ohne die Tabelle: Netto und Unterhaltspflichten eingeben – der Rechner nennt den pfändbaren Betrag und den Schutz auf dem P-Konto. Werte ab 1. Juli 2026.",
    abschnitte: [{ h2: "Die Zahlen ab 1. Juli 2026", text: "Grundbetrag 1.587,40 Euro, 597,42 Euro für die erste unterhaltsberechtigte Person, 332,83 Euro für jede weitere bis zur fünften; ab 4.866,30 Euro netto ist alles darüber voll pfändbar (Pfändungsfreigrenzenbekanntmachung 2026)." }, { h2: "P-Konto", text: "Der Grundfreibetrag gilt sofort nach der Umwandlung; Erhöhungen für Unterhalt, Kindergeld und bestimmte Sozialleistungen brauchen eine Bescheinigung (§ 903 ZPO) – die kostenlose Schuldnerberatung stellt sie aus." }],
    weiter: ["/werkzeuge/schulden-check", "/werkzeuge/ratenplan", "/werkzeuge/verjaehrung", "/inkasso-brief-erhalten", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Pfändungsrechner", pfad: "/werkzeuge/pfaendungsrechner" }],
    en: {
      pfad: "/en/tools/attachment-calculator",
      titel: "Attachment calculator 2026: exempt amount and P-Konto",
      beschreibung: "Enter net income and maintenance obligations – the attachable amount under Section 850c ZPO and the P-Konto protection. Values from 1 July 2026. Free.",
      h1: "What is left to you in an attachment.",
      lead: "The attachment table, without the table: enter net income and maintenance obligations – the calculator names the attachable amount and the protection on the P-Konto. Values from 1 July 2026.",
      weiter: ["/werkzeuge/schulden-check", "/werkzeuge/ratenplan", "/werkzeuge/verjaehrung", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Attachment calculator", pfad: "/en/tools/attachment-calculator" }],
    },
  },
  "/werkzeuge/dispo-rechner": { pfad: "/werkzeuge/dispo-rechner", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Dispo-Rechner",
    titel: "Dispo-Rechner: Was der Dauer-Dispo wirklich kostet",
    beschreibung: "Dispo-Stand und Zins eingeben – der Rechner zeigt, was das Minus im Jahr kostet, was ein Ratenkredit spart und wie lange der Abbau dauert.",
    h1: "Das Minus, das jeden Monat mitläuft.",
    lead: "Rund 11 Prozent Zinsen, jeden Tag, ohne Ende – und für jede Bank das Warnsignal Nummer eins im Kontoauszug. Der Rechner zeigt, was Ihr Dispo kostet und welcher Ausstieg wie viel spart.",
    abschnitte: [{ h2: "Drei Wege nebeneinander", text: "Weiter im Minus (Zinsen ohne Ende), Ratenkredit zur Ablösung (Annuität, nur mit Konditionsanfrage), Abbau in festen Raten aus dem Spielraum – und was 50 Euro mehr im Monat ausmachen." }, { h2: "Was Banken daraus lesen", text: "Ein dauerhaft ausgereizter Dispo ist für Kartenpartner das stärkste Negativmerkmal, das keine Auskunftei zeigt. Ein Konto, das in sechs Monaten auf null geht, erzählt die Geschichte, die eine Bank sehen will." }],
    weiter: ["/bonitaet-verbessern", "/werkzeuge/umschuldung", "/werkzeuge/spielraum", "/schufa-neutral-anfragen", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Dispo-Rechner", pfad: "/werkzeuge/dispo-rechner" }],
    en: {
      pfad: "/en/tools/overdraft-calculator",
      titel: "Overdraft calculator: what a permanent overdraft costs",
      beschreibung: "Enter overdraft balance and rate – see what the minus costs per year, what an instalment loan saves and how long a fixed monthly reduction takes. Free.",
      h1: "The minus that runs along every month.",
      lead: "Around 11 per cent interest, every day, without end – and for every bank the number one warning sign on the bank statement. The calculator shows what your overdraft costs and which exit saves how much.",
      weiter: ["/werkzeuge/umschuldung", "/werkzeuge/spielraum", "/schufa-neutral-anfragen", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Overdraft calculator", pfad: "/en/tools/overdraft-calculator" }],
    },
  },
  "/werkzeuge/mahngebuehren": { pfad: "/werkzeuge/mahngebuehren", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Mahngebühren-Prüfer",
    titel: "Mahngebühren-Prüfer: Wie hoch dürfen Mahnkosten sein?",
    beschreibung: "Mahngebühren nachrechnen: Anzahl und Höhe eingeben – der Prüfer sagt, was nach §§ 286, 288 BGB und BGH VIII ZR 95/18 zulässig ist.",
    h1: "Mahngebühren: Was davon ist erlaubt?",
    lead: "Ein Brief kostet rund einen Euro – nicht 7,50. Der Prüfer rechnet nach, was ein Gläubiger für Mahnungen verlangen darf, und formuliert die Zurückweisung für alles darüber.",
    abschnitte: [{ h2: "Die erste Mahnung ist meist kostenlos", text: "Sie setzt erst in Verzug (§ 286 Abs. 1 BGB) – ihre Kosten sind kein Verzugsschaden. Danach zählt nur der tatsächliche Schaden: Porto, Papier, Druck. Der BGH hat 2,50 Euro Pauschale gegenüber Verbrauchern gekippt (VIII ZR 95/18)." }, { h2: "Die 40-Euro-Pauschale", text: "Gilt ausschließlich zwischen Unternehmern (§ 288 Abs. 5 BGB). In einer Mahnung an Verbraucher ist sie unzulässig – genau wie Bearbeitungs-, Kontoführungs- oder Adressermittlungsgebühren ohne Nachweis." }],
    weiter: ["/inkasso-brief-erhalten", "/werkzeuge/inkassokosten", "/werkzeuge/inkasso-antwort", "/ratenzahlung-und-bonitaet", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Mahngebühren-Prüfer", pfad: "/werkzeuge/mahngebuehren" }],
    en: {
      pfad: "/en/tools/reminder-fees",
      titel: "Reminder fee checker: how high may reminder costs be?",
      beschreibung: "Enter the number of reminders and the fee – the checker says what is permissible under Sections 286, 288 BGB and case law and drafts the rejection.",
      h1: "Reminder fees: what of it is allowed?",
      lead: "A letter costs around one euro – not 7.50. The checker recalculates what a creditor may charge for reminders and drafts the rejection of everything above that.",
      weiter: ["/werkzeuge/inkassokosten", "/werkzeuge/inkasso-antwort", "/ratenzahlung-und-bonitaet", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Reminder fee checker", pfad: "/en/tools/reminder-fees" }],
    },
  },
  "/werkzeuge/kartenkosten": { pfad: "/werkzeuge/kartenkosten", art: "werkzeug", stand: PFEILER, prio: 0.8, werkzeug: "Kartenkosten-Vergleich",
    titel: "Kreditkarte mit Kaution, Prepaid oder Debit: Kostenvergleich",
    beschreibung: "Kaution, Prepaid oder Debit: Der Rechner legt Gebühren, Aufladekosten und die festliegende Kaution auf drei Jahre um und zeigt, was jede Karte kann.",
    h1: "Drei Karten, ein ehrlicher Preis.",
    lead: "Kaution, Prepaid oder Debit – die Angebote sehen alle günstig aus, bis man sie auf drei Jahre umlegt. Tragen Sie die Zahlen aus Ihren Angeboten ein; der Rechner zählt auch das Geld mit, das als Kaution stillliegt.",
    abschnitte: [{ h2: "Kosten und Können", text: "Jahresgebühr, Aufladegebühr, Bargeldgebühr, Kontoführung und der entgangene Zins auf die Kaution – über drei Jahre. Daneben, was jede Karte kann: Hotelkaution, Kreditrahmen, Meldung an Auskunfteien, Verfügbarkeit trotz Eintrag." }, { h2: "Der FIAON-Weg", text: "Erst das Girokonto mit Debitkarte – es baut die Kontohistorie. Dann die Kreditkarte mit Rahmen, wenn Auskunft und Kontoführung sie tragen. Keine Anbieternamen, keine Provision auf dieser Seite." }],
    weiter: ["/kreditkarte", "/werkzeuge/karten-check", "/girokonto-trotz-negativer-bonitaet", "/werkzeuge/basiskonto", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Kartenkosten-Vergleich", pfad: "/werkzeuge/kartenkosten" }],
    en: {
      pfad: "/en/tools/card-costs",
      titel: "Card cost comparison: deposit, prepaid or debit? | FIAON",
      beschreibung: "Credit card with a deposit, prepaid or debit card: fees, top-up costs and the idle deposit spread over three years – and which card delivers what. Free.",
      h1: "Three cards, one honest price.",
      lead: "Deposit, prepaid or debit – the offers all look cheap until you spread them over three years. Enter the figures from your offers; the calculator also counts the money that sits idle as a deposit.",
      weiter: ["/kreditkarte", "/werkzeuge/karten-check", "/werkzeuge/basiskonto", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Card cost comparison", pfad: "/en/tools/card-costs" }],
    },
  },
  "/werkzeuge/schuldenplan": { pfad: "/werkzeuge/schuldenplan", art: "werkzeug", stand: PFEILER, prio: 0.9, werkzeug: "Schuldenfrei-Plan",
    titel: "Schuldenfrei-Plan: Lawine oder Schneeball? Rechner",
    beschreibung: "Bis zu sechs Schulden und Ihr Budget eingeben – der Rechner simuliert Lawine und Schneeball: Monate bis schuldenfrei, Zinsen, Reihenfolge.",
    h1: "In welcher Reihenfolge werde ich schuldenfrei?",
    lead: "Teuerste Schuld zuerst oder kleinste zuerst? Der Rechner simuliert beide Wege Monat für Monat und nennt das Datum, die Zinsen und die Reihenfolge – ehrlich auch dann, wenn das Budget nicht reicht.",
    abschnitte: [{ h2: "Lawine gegen Schneeball", text: "Die Lawine (höchster Zins zuerst) spart am meisten Zinsen; der Schneeball (kleinste Schuld zuerst) liefert früh den ersten getilgten Gläubiger und hält deshalb oft besser durch. Der Rechner zeigt die Differenz in Euro und Monaten." }, { h2: "Die ehrliche Grenze", text: "Deckt das Budget die Mindestraten nicht, sagt der Rechner es – dann gehört der Fall in ein Ratenangebot an die Gläubiger und in die kostenlose, staatlich anerkannte Schuldnerberatung, nicht in eine Tabelle." }],
    weiter: ["/werkzeuge/ratenplan", "/werkzeuge/umschuldung", "/werkzeuge/dispo-rechner", "/ratenzahlung-und-bonitaet", "/werkzeuge/schulden-check", "/werkzeuge"],
    krumen: [{ name: "Werkzeuge", pfad: "/werkzeuge" }, { name: "Schuldenfrei-Plan", pfad: "/werkzeuge/schuldenplan" }],
    en: {
      pfad: "/en/tools/debt-free-plan",
      titel: "Debt-free plan: avalanche or snowball? Calculator | FIAON",
      beschreibung: "Enter up to six debts and your budget – the calculator simulates avalanche (most expensive first) and snowball (smallest first): months, interest, order.",
      h1: "In which order do I become debt-free?",
      lead: "Most expensive debt first or smallest first? The calculator simulates both routes month by month and names the date, the interest and the order – honestly, even when the budget is not enough.",
      weiter: ["/werkzeuge/ratenplan", "/werkzeuge/umschuldung", "/werkzeuge/schulden-check", "/werkzeuge"],
      krumen: [{ name: "Tools", pfad: "/en/tools" }, { name: "Debt-free plan", pfad: "/en/tools/debt-free-plan" }],
    },
  },

  // ═════════════════════════════════════════════════════════════════════════
  // RECHTLICHES — indexierbar, nicht beworben
  // ═════════════════════════════════════════════════════════════════════════
  "/impressum": {
    pfad: "/impressum", art: "recht", stand: "2026-11-25", prio: 0.3, ...START_BILD_DE,
    titel: "Impressum: FIAON LTD, London — Anbieterkennzeichnung",
    beschreibung: "Anbieterkennzeichnung: FIAON LTD, 128 City Road, London, Company Registration Number 17318250, Vertretung, Kontakt und Verbraucherstreitbeilegung.",
    h1: "Impressum / Legal Notice",
    // E-530 (25.11.2026, Prüfung A14): Vertretung und Verantwortung stehen jetzt auch im Vorab-Text — vorher nur im Browser
    // (client/src/pages/impressum.tsx), Crawler lasen auf der Pflichtseite keinen Namen.
    lead: "FIAON LTD, 128 City Road, London, EC1V 2NX, United Kingdom. Company Registration Number 17318250. Kontakt: support@fiaon.com, Telefon " + HOTLINES_DE + ". Vertreten durch den vertretungsberechtigten Director Justin Schwarzott. Verantwortlich für redaktionelle und journalistische Inhalte (§ 18 Abs. 2 MStV): Justin Schwarzott, Anschrift wie oben.",
    weiter: ["/privacy", "/agb", "/widerrufsbelehrung", "/kontakt"],
    krumen: [{ name: "Impressum", pfad: "/impressum" }],
  },
  "/privacy": {
    pfad: "/privacy", art: "recht", stand: "2026-08-22", prio: 0.3, ...START_BILD_DE,
    titel: "Datenschutzerklärung — FIAON",
    beschreibung: "Welche Daten FIAON verarbeitet, auf welcher Rechtsgrundlage, wie lange wir sie speichern und welche Rechte Sie nach der DSGVO haben – bis zur Löschung.",
    h1: "Datenschutzerklärung",
    lead: "Welche Daten wir verarbeiten, auf welcher Rechtsgrundlage, wie lange wir sie speichern und welche Rechte Sie nach der DSGVO haben.",
    weiter: ["/sicherheit", "/impressum", "/agb"],
    krumen: [{ name: "Datenschutzerklärung", pfad: "/privacy" }],
  },
  // 06.09.2026: der deutsche Pfad, den Mails und Kundenbereich verlinken — kanonisch bleibt /privacy.
  "/datenschutz": {
    pfad: "/datenschutz", art: "recht", stand: "2026-09-06", prio: 0.1, robots: "noindex,follow", canonical: "/privacy", ...START_BILD_DE,
    titel: "Datenschutzerklärung — FIAON",
    beschreibung: "Welche Daten FIAON verarbeitet, auf welcher Rechtsgrundlage, wie lange wir sie speichern und welche Rechte Sie nach der DSGVO haben – bis zur Löschung.",
    h1: "Datenschutzerklärung",
    lead: "Welche Daten wir verarbeiten, auf welcher Rechtsgrundlage, wie lange wir sie speichern und welche Rechte Sie nach der DSGVO haben.",
    weiter: ["/sicherheit", "/impressum", "/agb"],
    krumen: [{ name: "Datenschutzerklärung", pfad: "/privacy" }],
  },
  // stand = die Fassung der AGB (E-283): Der Text ändert sich mit der Fassung, nicht dazwischen.
  "/agb": {
    pfad: "/agb", art: "recht", stand: AGB_FASSUNG, prio: 0.3,
    titel: "Allgemeine Geschäftsbedingungen (AGB) — FIAON",
    beschreibung: "Die Bedingungen für die Leistungen von FIAON: Vertragsschluss, Laufzeit von zwölf Monatsraten, Zahlung per Überweisung, Kündigung, Widerruf und Haftung.",
    h1: "Allgemeine Geschäftsbedingungen (AGB)",
    lead: "Die Bedingungen für unsere Leistungen: Vertragsschluss, Laufzeit, Zahlung, Kündigung und Haftung – vollständig zum Nachlesen.",
    weiter: ["/widerrufsbelehrung", "/preise", "/impressum", "/privacy"],
    krumen: [{ name: "AGB", pfad: "/agb" }],
  },
  // E-283 (05.10.2026): Der Server leitet /terms mit 301 auf /agb um (der fremde ARAS-Text ist weg) —
  // der Eintrag bleibt für die Weiterleitung im Browser und für ?bereich=business.
  "/terms": {
    pfad: "/terms", art: "recht", stand: "2026-08-22", prio: 0.1, robots: "noindex,follow", canonical: "/agb",
    titel: "Allgemeine Geschäftsbedingungen — FIAON",
    beschreibung: "Die Bedingungen für die Nutzung dieser Website und des Kundenbereichs.",
    h1: "Allgemeine Geschäftsbedingungen",
    lead: "Die aktuelle Fassung finden Sie unter Allgemeine Geschäftsbedingungen (AGB).",
    weiter: ["/agb"],
  },
  "/widerrufsbelehrung": {
    pfad: "/widerrufsbelehrung", art: "recht", stand: "2026-10-05", prio: 0.3,
    titel: "Widerrufsbelehrung: Ihr Widerrufsrecht bei FIAON",
    beschreibung: "Ihr Widerrufsrecht als Verbraucher: Frist von 14 Tagen, Form, Folgen des Widerrufs und das Muster-Widerrufsformular – für alle Verträge mit FIAON LTD.",
    h1: "Widerrufsbelehrung",
    lead: "Ihr Widerrufsrecht als Verbraucher: Frist, Form, Folgen des Widerrufs und das Muster-Widerrufsformular.",
    weiter: ["/agb", "/impressum", "/kontakt"],
    krumen: [{ name: "Widerrufsbelehrung", pfad: "/widerrufsbelehrung" }],
  },
  "/cookie-einstellungen": {
    pfad: "/cookie-einstellungen", art: "recht", stand: "2026-08-22", prio: 0.1, robots: "noindex,follow", ...START_BILD_DE,
    titel: "Cookie-Einstellungen — FIAON",
    beschreibung: "Entscheiden Sie selbst, welche Cookies gesetzt werden. Notwendige Cookies lassen sich nicht abwählen, alle anderen jederzeit widerrufen.",
    h1: "Cookie-Einstellungen & Lokale Speicherung",
    lead: "Entscheiden Sie selbst, welche Cookies gesetzt werden. Notwendige Cookies lassen sich nicht abwählen, alle anderen jederzeit widerrufen.",
    weiter: ["/privacy"],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // KEIN SUCHZIEL — Formulare, Konto, interne Wege (noindex, aber follow)
  // ═════════════════════════════════════════════════════════════════════════
  "/login": { pfad: "/login", art: "intern", stand: "2026-08-23", prio: 0.1, robots: "noindex,follow", titel: "Anmelden — FIAON", beschreibung: "Melden Sie sich in Ihrem FIAON-Kundenbereich an.", h1: "Willkommen zurück.", lead: "Melden Sie sich in Ihrem FIAON-Kundenbereich an." },
  // 05.09.2026: der NEUE Kundenbereich unter /app (läuft parallel zu /login und
  // /mein-bereich, bis er fertig ist). Kein Suchziel — wie /login.
  "/app/login": { pfad: "/app/login", art: "intern", stand: "2026-09-05", prio: 0.1, robots: "noindex,follow", titel: "Anmelden — Mein FIAON", beschreibung: "Melden Sie sich in Ihrem FIAON-Kundenbereich an.", h1: "Ihr Weg zur Karte beginnt hier.", lead: "Ihr Ziel, Ihr Stand, Ihr nächster Schritt – auf einen Blick." },
  "/app": { pfad: "/app", art: "intern", stand: "2026-09-05", prio: 0.1, robots: "noindex,nofollow", titel: "Mein FIAON", beschreibung: "Ihr persönlicher FIAON-Bereich: Ziel, Stand und nächster Schritt.", h1: "Mein FIAON", lead: "Ihr Ziel, Ihr Stand, Ihr nächster Schritt – auf einen Blick." },
  "/app/demo": { pfad: "/app/demo", art: "intern", stand: "2026-09-05", prio: 0.1, robots: "noindex,nofollow", titel: "Mein FIAON — Demo-Ansicht", beschreibung: "Feste Vorführdaten des FIAON-Kundenbereichs, kein echtes Konto.", h1: "Demo-Ansicht", lead: "Feste Vorführdaten, kein echtes Konto." },
  "/passwort-vergessen": { pfad: "/passwort-vergessen", art: "intern", stand: "2026-08-23", prio: 0.1, robots: "noindex,follow", titel: "Passwort vergessen — FIAON", beschreibung: "Setzen Sie Ihr Passwort für den FIAON-Kundenbereich zurück.", h1: "Passwort zurücksetzen", lead: "Setzen Sie Ihr Passwort für den FIAON-Kundenbereich zurück." },
  "/antrag-neu": { pfad: "/antrag-neu", art: "intern", stand: "2026-10-05", prio: 0.1, robots: "noindex,nofollow", titel: "Ihr Antrag — FIAON", beschreibung: "Ihr Antrag bei FIAON: Angaben, Prüfung, persönliche PIN, Paket und Vertrag – Schritt für Schritt.", h1: "Ihr Antrag bei FIAON", lead: "Angaben, Prüfung, persönliche PIN, Paket und Vertrag – Schritt für Schritt." },
  // 05.10.2026 (E-283): /antrag führt in den neuen Antrag (die Weiche leitet auf /antrag-neu) — Kopf und
  // Linkvorschau beschreiben dessen Ablauf, nicht mehr „Paket wählen … zwei Minuten".
  "/antrag": { pfad: "/antrag", art: "intern", stand: "2026-10-05", prio: 0.1, robots: "noindex,follow", titel: "Antrag stellen — FIAON", beschreibung: "Ihr Antrag bei FIAON: Angaben, Prüfung, persönliche PIN, Paket und Vertrag – Schritt für Schritt.", h1: "Ihr Antrag bei FIAON", lead: "Angaben, Prüfung, persönliche PIN, Paket und Vertrag – Schritt für Schritt." },
  "/business/auftrag": { pfad: "/business/auftrag", art: "intern", stand: "2026-09-17", prio: 0.1, robots: "noindex,nofollow", bild: GLOBAL_BILD, titel: "Mein Auftrag — FIAON Global", beschreibung: "Stand Ihres Auftrags bei FIAON Global: Etappen, nächster Schritt, Dokumente, Pflichtenkalender und Ihr Ansprechpartner.", h1: "Mein Auftrag", lead: "Etappen, nächster Schritt, Dokumente und Pflichtenkalender Ihres Auftrags.", en: { pfad: "/en/business/auftrag", bild: GLOBAL_BILD_EN, titel: "My order — FIAON Global", beschreibung: "The status of your FIAON Global order: stages, next step, documents, compliance calendar and your contact.", h1: "My order", lead: "Stages, next step, documents and compliance calendar of your order." } },
  // 19.09.2026: Rechtliches der Business-Welt (client/src/pages/site/global-recht.tsx).
  // 13.11.2026 (E-510, Gegenlesen): Beschreibung und Einleitung wortgleich mit der sichtbaren Seite (global-recht.tsx, Leitfaden 9.1
  // Nr. 10) — vorher „Aufträge über FIAON Global“ / “orders placed”, “contract”; die Seite sagt „Mandat erteilen“ / “instruct”.
  "/business/widerrufsbelehrung": { pfad: "/business/widerrufsbelehrung", art: "recht", stand: "2026-11-13", prio: 0.1, robots: "noindex,follow", bild: GLOBAL_BILD, titel: "Widerrufsbelehrung — FIAON Global", beschreibung: "Die Widerrufsbelehrung für Verbraucher, die FIAON Global ein Mandat erteilen — mit Muster-Widerrufsformular.", h1: "Widerrufsbelehrung für Privatpersonen", lead: "Sie gilt, wenn Sie FIAON Global als Verbraucher ein Mandat erteilen. Erteilen Sie es als Unternehmen, besteht kein gesetzliches Widerrufsrecht. Derselbe Wortlaut steht als Anlage in Ihrem Vertrag.", en: { pfad: "/en/business/widerrufsbelehrung", bild: GLOBAL_BILD_EN, titel: "Withdrawal instructions — FIAON Global", beschreibung: "The withdrawal instructions for consumers who instruct FIAON Global — with the model withdrawal form.", h1: "Withdrawal instructions for private individuals", lead: "They apply where you instruct FIAON Global as a consumer. If you instruct us as a company, there is no statutory right of withdrawal. The same wording is annexed to your agreement." } },
  // E-509 (Leitplanke 12.11.2026): /business/mustervertrag ist „Ihr Vertrag im Überblick“ — der Aufbau des Vertrags in Stichpunkten,
  // nicht sein Wortlaut (der steht nur im persönlichen Angebot). Titel, Beschreibung, Überschrift und Lead wortgleich mit
  // VERKAUF_TEXTE.vertrag (shared/fiaon-global-verkauf.ts; scripts/pruef-verkaufsmotor.ts prüft die Gleichheit).
  // Vorher: „Der Vertrag von FIAON Global im Wortlaut … mit Musterdaten“; davor „für alle vier Pakete“.
  // 13.11.2026 (E-510): Beschreibung und Einleitung wortgleich mit VERKAUF_TEXTE.*.vertrag.seo.beschreibung und .lead —
  // „bevor Sie unterzeichnen“ (ein Wort je Sache), englisch “personal proposal” (nie “offer”). Vorher: „unterschreiben“, “personal offer”.
  "/business/mustervertrag": { pfad: "/business/mustervertrag", art: "intern", stand: "2026-11-13", prio: 0.1, robots: "noindex,follow", bild: GLOBAL_BILD, titel: "Ihr Vertrag im Überblick — FIAON Global", beschreibung: "Der Aufbau des Vertrags von FIAON Global in Stichpunkten. Den vollständigen Vertrag lesen Sie auf Ihrer Prüfungsseite, bevor Sie unterzeichnen.", h1: "Ihr Vertrag, im Überblick.", lead: "Diese Seite zeigt, wie Ihr Vertrag aufgebaut ist — in Stichpunkten, nicht im Wortlaut. Den vollständigen Vertrag mit Ihren Zahlen lesen Sie auf Ihrer Prüfungsseite, bevor Sie unterzeichnen. Vertragspartner ist die FIAON LTD, London.", en: { pfad: "/en/business/mustervertrag", bild: GLOBAL_BILD_EN, titel: "Your agreement at a glance — FIAON Global", beschreibung: "How the FIAON Global agreement is structured, point by point. You read the complete agreement on your assessment page before you sign.", h1: "Your agreement, at a glance.", lead: "This page shows how your agreement is structured — point by point, not word for word. You read the complete agreement with your own figures on your assessment page before you sign. The agreement is in German, the language of the contract. Your contracting party is FIAON LTD, London." } },
  // E-509 (12.11.2026): /business/start ist der Konfigurator des einen Produkts (vorher: Direktkauf mit Paketwahl, E-188).
  // 13.11.2026 (E-510): sichtbar heißt er „Honorarrechner“. Titel nach Sprachleitfaden 9.3; H1 und Einleitung wortgleich mit der
  // Seite (VERKAUF_TEXTE.*.konfig.h2a + h2b und .konfig.leadA — der Satz, der für jeden Besucher gilt; kein Satz verspricht,
  // dass sich das Angebot gleich öffnet). Vorher: „Ihr Angebot zusammenstellen“, „Zwei Angaben, ein Preis.“, “Build your offer”.
  "/business/start": { pfad: "/business/start", art: "intern", stand: "2026-11-13", prio: 0.1, robots: "noindex,follow", bild: GLOBAL_BILD, titel: "US-Gesellschaft: Prüfung starten — FIAON Global", beschreibung: "Der Honorarrechner von FIAON Global: Schwerpunkte und Kapitalrahmen wählen, Honorar vollständig sehen, Prüfung starten.", h1: START_WORT.de.angebotH2, lead: START_WORT.de.angebotLead, en: { pfad: "/en/business/start", bild: GLOBAL_BILD_EN, titel: "US company: start your assessment — FIAON Global", beschreibung: "The FIAON Global fee calculator: choose your priorities and your funding target, see your fees in full and start your assessment.", h1: START_WORT.en.angebotH2, lead: START_WORT.en.angebotLead } },
  // 14.10.2026 (E-365): die Bestellseite der FIAON-Bonitätsauswertung (privat) und der Firmen-Auskunft.
  "/bonitaet-antrag": { pfad: "/bonitaet-antrag", art: "intern", stand: "2026-10-14", prio: 0.1, robots: "noindex,follow", titel: "Bonitätsauswertung bestellen — FIAON", beschreibung: "Bestellen Sie Ihre FIAON-Bonitätsauswertung: Ihre Bonität aus Sicht einer Bank — aus Ihren eigenen Kontoauszügen.", h1: "Ihre Bonitätsauswertung. Aus Sicht einer Bank.", lead: "Bestellen Sie Ihre FIAON-Bonitätsauswertung — Ausweis und Kontoauszüge laden Sie nach der Bestellung hoch." },
  "/bonitaet-danke": { pfad: "/bonitaet-danke", art: "intern", stand: "2026-08-22", prio: 0.1, robots: "noindex,follow", titel: "Vielen Dank — FIAON", beschreibung: "Ihre Anfrage ist bei uns eingegangen.", h1: "Vielen Dank", lead: "Ihre Anfrage ist bei uns eingegangen." },
  "/abo-kuendigen": { pfad: "/abo-kuendigen", art: "intern", stand: "2026-08-22", prio: 0.1, robots: "noindex,follow", titel: "Kündigung — FIAON", beschreibung: "Kündigen Sie Ihr FIAON-Abonnement.", h1: "Kündigung", lead: "Kündigen Sie Ihr FIAON-Abonnement." },
  "/karte-sichern": { pfad: "/karte-sichern", art: "intern", stand: "2026-08-22", prio: 0.1, robots: "noindex,follow", titel: "Karte sichern — FIAON", beschreibung: "Sichern Sie sich Ihre Karte über FIAON.", h1: "Karte sichern", lead: "Sichern Sie sich Ihre Karte über FIAON." },
  "/start": { pfad: "/start", art: "intern", stand: "2026-08-22", prio: 0.1, robots: "noindex,follow", titel: "Start — FIAON", beschreibung: "Ihr Einstieg bei FIAON.", h1: "Ihr Einstieg bei FIAON", lead: "Ihr Einstieg bei FIAON." },
  "/mein-bereich": { pfad: "/mein-bereich", art: "intern", stand: "2026-08-22", prio: 0.1, robots: "noindex,follow", titel: "Mein Bereich — FIAON", beschreibung: "Ihr persönlicher Bereich bei FIAON.", h1: "Mein Bereich", lead: "Ihr persönlicher Bereich bei FIAON." },
  "/demo": { pfad: "/demo", art: "intern", stand: "2026-08-23", prio: 0.2, robots: "noindex,follow", titel: "Demo-Konto: der Kundenbereich, durchgespielt — FIAON", beschreibung: "Der FIAON-Kundenbereich im besten Fall – mit Platzhalterdaten – und die Sicht des Mitarbeiters im Startgespräch. Kein Login, keine echten Daten.", h1: "Das perfekte Konto, einmal durchgespielt.", lead: "So sieht FIAON aus, wenn alles läuft: ein Kunde nach vier Monaten, Auskunft ausgewertet, zwei Einträge angegangen, Kreditkarte in Sicht. Alle Namen und Zahlen sind erfunden.", weiter: ["/investoren", "/plattform-konzept"] },
  "/demo/produkt": { pfad: "/demo/produkt", art: "intern", stand: "2026-08-23", prio: 0.1, robots: "noindex,follow", titel: "Produkt-Demo — FIAON", beschreibung: "Die Produktansicht von FIAON.", h1: "Produkt-Demo", lead: "Die Produktansicht von FIAON." },
  "/demo/kundenbereich": { pfad: "/demo/kundenbereich", art: "intern", stand: "2026-08-23", prio: 0.1, robots: "noindex,follow", titel: "Demo-Kundenbereich — FIAON", beschreibung: "Der Kundenbereich mit Platzhalterdaten.", h1: "Demo-Kundenbereich", lead: "Der Kundenbereich mit Platzhalterdaten – kein Login, keine echten Daten." },
  "/banking": { pfad: "/banking", art: "intern", stand: "2026-10-28", prio: 0.1, robots: "noindex,nofollow", titel: "Investoren-Banking — Anmeldung", beschreibung: "Geschützter Bereich.", h1: "Investoren-Banking", lead: "Geschützter Bereich." },
  "/als-kunde": { pfad: "/als-kunde", art: "intern", stand: "2026-08-25", prio: 0.1, robots: "noindex,nofollow", titel: "Kundenansicht — FIAON", beschreibung: "Interne Ansicht des Kundenbereichs für Mitarbeiter.", h1: "Kundenansicht", lead: "Interne Ansicht." },
  "/banking/dashboard": { pfad: "/banking/dashboard", art: "intern", stand: "2026-08-22", prio: 0.1, robots: "noindex,nofollow", titel: "Investoren-Banking — FIAON", beschreibung: "Geschützter Bereich.", h1: "Investoren-Banking", lead: "Geschützter Bereich." },
  // 25.09.2026 (E-241): leitet im Client auf die Übersicht /bonitaetsauskunft (vorher: auf die Bestellseite).
  // 14.10.2026 (E-365): die FIAON-Bonitätsauswertung.
  "/bonitaet-service": { pfad: "/bonitaet-service", art: "produkt", stand: "2026-10-14", prio: 0.1, robots: "noindex,follow", canonical: "/bonitaetsauskunft", titel: "FIAON-Bonitätsauswertung — FIAON", beschreibung: "Die FIAON-Bonitätsauswertung: Ihre Bonität aus Sicht einer Bank — aus Ihren eigenen Kontoauszügen, mit Ampel, Finanzwert und Plan für zwölf Monate.", h1: "Ihre Bonität aus Sicht einer Bank — die FIAON-Bonitätsauswertung.", lead: "Die FIAON-Bonitätsauswertung – alles zu Leistung, Preis, Ablauf und Fragen steht auf der Übersicht.", weiter: ["/bonitaetsauskunft", "/bonitaetsauskunft/ablauf", "/bonitaetsauskunft-beantragen"] },
  "/vereinbarung": { pfad: "/vereinbarung", art: "intern", stand: "2026-08-22", prio: 0.1, robots: "noindex,nofollow", bild: "", titel: "Vertrauliches Dokument — FIAON", beschreibung: "Diese Seite ist geschützt.", h1: "Vertrauliches Dokument", lead: "Diese Seite ist geschützt." },
  "/scp-datenraum": { pfad: "/scp-datenraum", art: "intern", stand: "2026-08-22", prio: 0.1, robots: "noindex,nofollow", bild: "", titel: "Datenraum", beschreibung: "Vertraulicher Zugang.", h1: "Datenraum", lead: "Vertraulicher Zugang." },
};

// ── Das AGB-Archiv /agb/<Fassung> (05.10.2026, E-283) ───────────────────────
// Verträge und Bestätigungsmails verlinken die Fassung, die für sie gilt
// (agbAdresse in shared/fiaon-vertrag-paket.ts). Jede Fassung bekommt hier
// einen Eintrag, damit der Server sie mit 200 und eigenem Kopf ausliefert —
// eine Adresse, die ein Vertrag nennt, darf nie als 404 oder Soft-404 enden
// (seiteUnbekannt in server/lib/fiaon-seiten-seo.ts kennt nur diese).
// noindex: In den Suchindex gehört nur /agb. Die aktuelle Fassung zeigt dieselbe
// Seite wie /agb und verweist deshalb per canonical dorthin.
for (const f of [AGB_FASSUNG, ...AGB_FRUEHERE_FASSUNGEN]) {
  const aktuell = f === AGB_FASSUNG;
  const datum = agbDatumLang(f);
  SEO_SEITEN[`/agb/${f}`] = {
    pfad: `/agb/${f}`, art: "recht", stand: f, prio: 0.1, robots: "noindex,follow",
    ...(aktuell ? { canonical: "/agb" } : {}),
    titel: `AGB, Fassung vom ${datum} — FIAON`,
    beschreibung: aktuell
      ? `Die Allgemeinen Geschäftsbedingungen von FIAON in der aktuellen Fassung vom ${datum} – zum Nachlesen und Speichern.`
      : `Archivfassung der Allgemeinen Geschäftsbedingungen von FIAON vom ${datum} – für Verträge, für die sie gilt. Zum Nachlesen und Speichern.`,
    h1: "Allgemeine Geschäftsbedingungen (AGB)",
    lead: aktuell
      ? `Fassung vom ${datum} – die aktuelle Fassung.`
      : `Archivfassung vom ${datum}. Die aktuelle Fassung steht unter fiaon.com/agb.`,
    weiter: ["/agb", "/widerrufsbelehrung", "/impressum"],
    krumen: [{ name: "AGB", pfad: "/agb" }],
  };
}

// ── Einträge, die der SERVER ergänzt (19.09.2026, E-191) ────────────────────
// Die Unterseiten von FIAON Global kommen aus shared/fiaon-global-seiten —
// mit ihrem ganzen Text. Diese Tabelle wird aber auch im Browser geladen
// (Titel im Client, Sprachumschalter); dort würde der Text jede Seite der
// Website schwerer machen. Deshalb trägt der Server sie beim Start ein
// (server/lib/fiaon-global-seo.ts); der Client kennt die Titel aus den
// Seitendaten selbst.
const FRAGEN_ZUSATZ = new Map<string, SeoFrage[]>();
export function seoZusatzEintragen(seiten: SeoSeite[], fragen: Map<string, SeoFrage[]>): void {
  for (const s of seiten) SEO_SEITEN[s.pfad] = s;
  fragen.forEach((f, pfad) => FRAGEN_ZUSATZ.set(pfad, f));
}

// ── Die englischen Einträge entstehen aus `en` — eine Tabelle, zwei Sprachen ──
// Jede Seite mit `en` bekommt einen zweiten Eintrag unter ihrem englischen
// Pfad (sprache "en", schwester = deutscher Pfad) und trägt selbst die
// Schwester. Sitemap, Vorrenderer, Titel im Client und der Umschalter lesen
// dieselbe Tabelle; hreflang entsteht aus `schwester`.
for (const s of Object.values(SEO_SEITEN)) {
  if (!s.en || s.sprache === "en") continue;
  const { en } = s;
  SEO_SEITEN[en.pfad] = {
    pfad: en.pfad, art: s.art, stand: s.stand, prio: Math.max(0.1, Math.round((s.prio - 0.1) * 10) / 10),
    titel: en.titel, beschreibung: en.beschreibung, h1: en.h1, lead: en.lead,
    abschnitte: en.abschnitte, weiter: en.weiter, krumen: en.krumen,
    werkzeug: s.werkzeug, bild: en.bild ?? s.bild, robots: s.robots,
    // 08.12.2026 (E-557): nur ein ausdrücklich englischer Alternativtext — sonst bleibt alles wie bisher.
    ...(en.bildAlt ? { bildAlt: en.bildAlt } : {}),
    sprache: "en", schwester: s.pfad,
  };
  s.sprache = "de";
  s.schwester = en.pfad;
}

// ── Mindestens drei Wege zu jeder Seite der Privat-Welt (01.01.2027, E-700) ──
// Gemessen am 01.01.2027: Vierzig Seiten hatten weniger als drei Links aus dem Inhalt anderer Seiten. Google holt solche
// Seiten selten ab, und Besucher finden sie nur über das Menü. Diese Tabelle ergänzt die Listen oben um passende Ziele.
// Dieselbe Liste steht im fertigen HTML des Servers und für Leser sichtbar am Ende der Seite (components/site/privat/Weiterlesen.tsx).
const WEGE_ZUSATZ: Record<string, string> = {
  "/was-ist-fiaon": "/ueber-uns /ist-fiaon-serioes /vergleich /termin",
  "/privatkunden": "/vergleich /termin",
  "/preise": "/vergleich /ist-fiaon-serioes /hilfe /transparenz",
  "/team": "/ueber-uns /ist-fiaon-serioes",
  "/karriere": "/ueber-uns",
  "/kontakt": "/termin /hilfe /ist-fiaon-serioes /status /partner",
  "/investoren": "/karriere /partner /ueber-uns /transparenz",
  "/partnernetzwerk": "/partner",
  "/ueber-uns": "/karriere /partner /plattform-konzept",
  "/sicherheit": "/status /transparenz /hilfe",
  "/transparenz": "/plattform-konzept /ist-fiaon-serioes",
  "/fiaon-erfahrungen": "/transparenz /ueber-uns /termin",
  "/hilfe": "/status",
  "/bonitaet-verbessern": "/vergleich /kredit-ohne-schufa",
  "/schufa-eintrag-loeschen": "/werkzeuge/widerspruch",
  "/schufa-score-verstehen": "/bonitaetsauskunft/schufa",
  "/auskunfteien": "/bonitaetsauskunft/schufa /bonitaetsauskunft/unternehmen",
  "/selbstauskunft-checkliste": "/bonitaetsauskunft/schufa",
  "/bonitaetsauskunft/ablauf": "/bonitaetsauskunft/unternehmen",
  "/bonitaetsauskunft/fragen": "/bonitaetsauskunft/unternehmen",
  "/oesterreich": "/bonitaetsauskunft/oesterreich",
  "/schweiz": "/bonitaetsauskunft/schweiz",
  "/inkasso-brief-erhalten": "/werkzeuge/inkasso-antwort /werkzeuge/mahnbescheid /werkzeuge/mahngebuehren",
  "/ratenzahlung-und-bonitaet": "/werkzeuge/ratenplan /werkzeuge/schuldenplan",
  "/girokonto-trotz-negativer-bonitaet": "/werkzeuge/basiskonto",
  "/kreditkarte": "/werkzeuge/kartenkosten",
  "/partnerbank-dkb": "/werkzeuge/kartenkosten",
  "/kredit-ohne-schufa": "/werkzeuge/umschuldung",
  "/werkzeuge/schulden-check": "/werkzeuge/pfaendungsrechner /werkzeuge/schuldenplan",
  "/werkzeuge/verjaehrung": "/werkzeuge/mahnbescheid",
  "/en/what-is-fiaon": "/en/about /en/how-the-platform-works /en/is-fiaon-legit /en/compare /en/personal /en/book-a-call",
  "/en/about": "/en/team /en/careers /en/partners /en/transparency /en/is-fiaon-legit",
  "/en/team": "/en/careers",
  "/en/careers": "/en/partners",
  "/en/private": "/en/personal /en/what-is-fiaon /en/austria /en/switzerland",
  "/en/personal": "/en/compare /en/credit-card /en/book-a-call",
  "/en/pricing": "/en/personal /en/compare /en/is-fiaon-legit /en/help /en/book-a-call",
  "/en/contact": "/en/status /en/partners /en/is-fiaon-legit /en/security",
  "/en/help": "/en/status /en/security /en/pricing",
  "/en/book-a-call": "/en/team /en/help /en/what-is-fiaon",
  "/en/partners": "/en/team",
  "/en/security": "/en/transparency /en/status /en/how-the-platform-works",
  "/en/transparency": "/en/is-fiaon-legit /en/security /en/how-the-platform-works /en/status",
  "/en/status": "/en/help",
  "/en/partner-network": "/en/partners",
  "/en/credit-bureaus": "/en/credit-glossary /en/tools/request-your-data-copy",
  "/en/schufa-score": "/en/credit-glossary",
  "/en/request-your-credit-report": "/en/tools/request-your-data-copy /en/reading-your-credit-report /en/credit-glossary",
  "/en/reading-your-credit-report": "/en/tools/request-your-data-copy",
  "/en/entries-and-limitation": "/en/tools/deletion-deadline /en/tools/limitation-check /en/tools/deletion-request",
  "/en/delete-a-schufa-entry": "/en/tools/deletion-request /en/tools/check-my-entry /en/strengthen-your-credit-file",
  "/en/strengthen-your-credit-file": "/en/instalments-and-credit-file /en/tools/overdraft-calculator /en/loans-without-schufa",
  "/en/schufa-neutral-enquiries": "/en/loans-without-schufa /en/tools/loan-calculator",
  "/en/loans-without-schufa": "/en/tools/loan-calculator /en/strengthen-your-credit-file /en/tools/debt-consolidation",
  "/en/credit-card": "/en/partner-bank-dkb /en/tools/card-check /en/tools/card-costs /en/strengthen-your-credit-file",
  "/en/current-account-despite-poor-credit": "/en/partner-bank-dkb /en/tools/basic-account /en/loans-without-schufa",
  "/en/partner-bank-dkb": "/en/tools/card-costs /en/tools/basic-account",
  "/en/debt-collection-letter": "/en/tools/reply-to-debt-collector /en/tools/court-payment-order /en/tools/reminder-fees /en/tools/attachment-calculator",
  "/en/instalments-and-credit-file": "/en/tools/instalment-plan /en/tools/debt-free-plan /en/strengthen-your-credit-file",
  "/en/austria": "/en/tools/request-your-data-copy /en/book-a-call",
  "/en/switzerland": "/en/tools/request-your-data-copy /en/book-a-call",
  "/en/tools/card-check": "/en/partner-bank-dkb /en/tools/card-costs",
  "/en/tools/check-my-entry": "/en/tools/deletion-request",
  "/en/tools/deletion-deadline": "/en/tools/deletion-request",
  "/en/tools/limitation-check": "/en/tools/court-payment-order",
  "/en/tools/debt-check": "/en/tools/debt-free-plan /en/tools/attachment-calculator",
  "/en/tools/instalment-plan": "/en/tools/debt-free-plan",
  "/en/tools/court-payment-order": "/en/tools/attachment-calculator",
  "/en/tools/reply-to-debt-collector": "/en/tools/reminder-fees",
  "/en/tools/monthly-headroom": "/en/tools/overdraft-calculator /en/tools/loan-calculator",
  "/en/tools/overdraft-calculator": "/en/tools/loan-calculator",
};
for (const [pfad, ziele] of Object.entries(WEGE_ZUSATZ)) {
  const s = SEO_SEITEN[pfad];
  if (s) s.weiter = Array.from(new Set([...(s.weiter ?? []), ...ziele.split(" ")]));
}

/** Kurze Namen für die sichtbare Liste, wo die Brotkrume allein nicht sagt, wohin es geht (oder erst der Server die Seite kennt). */
const WEGE_NAMEN: Record<string, string> = {
  "/": "FIAON Global", "/en": "FIAON Global",
  "/ist-fiaon-serioes": "Ist FIAON seriös?", "/en/is-fiaon-legit": "Is FIAON legit?",
  "/en/private": "Your credit file, explained", "/en/personal": "Personal customers",
  "/vergleich": "Wege im Vergleich", "/en/compare": "Your options compared",
  "/demo": "Demo ansehen", "/status": "Status der Plattform", "/en/status": "Platform status",
  "/oesterreich": "Bonität in Österreich", "/schweiz": "Bonität in der Schweiz",
  "/bonitaetsauskunft/schufa": "Bonitätsauswertung für Deutschland", "/bonitaetsauskunft/oesterreich": "Bonitätsauswertung für Österreich",
  "/bonitaetsauskunft/schweiz": "Bonitätsauswertung für die Schweiz", "/bonitaetsauskunft/unternehmen": "Bonitätsauskunft für Unternehmen",
  "/bonitaetsauskunft/ablauf": "So läuft die Auswertung ab", "/bonitaetsauskunft/fragen": "Fragen zur Auswertung", "/bonitaetsauskunft/handlungsplan": "Ihr Handlungsplan",
};

/** „Weiterlesen“ für die sichtbare Liste am Seitenende: Ziel in der Sprache der Seite und sein kurzer Name (letzte Brotkrume). */
export function weiterNamen(pfad: string): { pfad: string; name: string }[] {
  const s = seoSeite(pfad);
  if (!s) return [];
  const en = s.sprache === "en";
  return (s.weiter ?? []).map((p) => {
    const ziel = en ? (schwesterPfad(p, "en") ?? p) : p;
    const z = seoSeite(ziel);
    const krume = z?.krumen?.[z.krumen.length - 1];
    return { pfad: ziel, name: WEGE_NAMEN[ziel] ?? (krume?.pfad === ziel ? krume.name : z?.h1.replace(/\s+/g, " ") ?? "") };
  }).filter((z) => z.name && !(en && !z.pfad.startsWith("/en")));
}

/**
 * Die Schwesterseite in der Zielsprache — oder null, wenn es sie (noch) nicht gibt.
 * E-700 Teil D (01.01.2027): Das ist die Fassung für den SERVER und die Prüfstände. Der Browser nimmt dieselbe Funktion aus
 * shared/fiaon-seo-browser/schwester.ts (kleine, erzeugte Paartabelle) — wer sie von hier holt, lädt diese ganze Datei mit.
 * Nach einer neuen Seite, einem neuen Sprachpaar oder einem geänderten Titel: node_modules/.bin/tsx scripts/seo-browser.ts
 * (sonst wird scripts/pruef-seo-browser.ts rot).
 */
export function schwesterPfad(pfad: string, ziel: "de" | "en"): string | null {
  const s = seoSeite(pfad);
  if (s && (s.sprache ?? "de") === ziel) return s.pfad;
  if (s?.schwester) return s.schwester;
  // 24.09.2026 (E-234): Die Unterseiten von FIAON Global trägt erst der Server in diese Tabelle ein —
  // im Browser kennt sie nur die kleine Paartabelle (shared/fiaon-global-pfade.ts).
  return globalSchwester(pfad, ziel);
}

/** Die FAQ einer Seite — aus der generierten Datei, nie von Hand. */
export function seoFragen(pfad: string): SeoFrage[] {
  // FIAON Global: die Fragen stehen am Datensatz der Seite (sichtbar dort, FAQPage hier).
  return SEO_FRAGEN[pfad] ?? FRAGEN_ZUSATZ.get(pfad) ?? [];
}

export { SEO_GLOSSAR, SEO_GLOSSAR_EN };

/** Alle Seiten, die in die Sitemap gehören: indexierbar und ohne fremde Canonical. */
export function seoIndexierbar(): SeoSeite[] {
  return Object.values(SEO_SEITEN).filter((s) => !String(s.robots ?? "").includes("noindex") && !s.canonical && !s.eigenerVorrenderer);
}

/** Pfad → Seite, mit Normalisierung (Schrägstrich am Ende, Kleinschreibung). */
export function seoSeite(pfad: string): SeoSeite | null {
  const p = (pfad.split("?")[0].replace(/\/+$/, "") || "/").toLowerCase();
  return SEO_SEITEN[p] ?? null;
}
