// ═══════════════════════════════════════════════════════════════════════════
// VORSCHAUBILDER DER BUSINESS-WELT — DIE REGELN (27.10.2026, E-439)
//
// Justin: „Jeder Link, den wir vom Business teilen, soll darauf aufbauen und so aussehen.“
// Jede Business-Adresse bekommt ein eigenes 1200×630-Bild (scripts/og-business-bilder.ts);
// die Liste steht in shared/fiaon-og-business.ts (GENERIERT). Hier steht nur, wie aus
// einem Pfad ein Dateiname und eine Bildadresse wird — Server, Skript und Prüfstand
// lesen dieselbe Regel.
// Redaktionsartikel, die nach dem letzten Skriptlauf erschienen sind, tragen das
// Redaktionsbild ihrer Sprache — nie das Bonitäts-Bild aus index.html.
// ═══════════════════════════════════════════════════════════════════════════
import { OG_BUSINESS } from "./fiaon-og-business";

/** Cache-Bruch: bei neuer Bildfassung hochzählen (Plattformen wie LinkedIn halten Bilder sonst Tage). */
export const OG_BUSINESS_VERSION = 8;   // 8 = E-530 (23.12.2026) zehn Ratgeber mit Werkzeug, Werkzeug-Übersicht, Datenseite, Personenseite, neue Überschriften auf Ablauf, Vergleich, Fragen, Markteintritt; 7 = E-542 (01.12.2026) Angst-Sätze ersetzt: neue Überschriften und Zeile „Konten und Karten“ — alle Bilder neu; 2 = E-466 Anzeigen-Landingpage neu; 3 = E-466 (30.10.2026) „Schwarzott Group“ statt AG/LLC in vier Bildern; 4 = E-509 (12.11.2026) ein Produkt, ein Preis — alle Bilder neu; 5 = E-510 (13.11.2026) Kanzlei-Ton: neue Überschriften, Leiste ohne Betrag und ohne Länderzeile; 6 = E-510 Runde 2 (13.11.2026) neue Überschriften der neu gefassten Wissens-Artikel

/** Die zwei Pseudo-Pfade des Redaktionsbilds (keine Seite, nur ein Bild). */
export const OG_BUSINESS_REDAKTION = { de: "/business/wissen/~redaktion", en: "/en/business/knowledge/~redaktion" } as const;

/** Schlüssel eines Redaktionsartikels (fiaon_ratgeber, bereich business) in der Bildliste. */
export const ogArtikelSchluessel = (slug: string) => `artikel:${slug}`;

/** „/en/business/knowledge/form-a-us-llc“ → „en--business--knowledge--form-a-us-llc“; „artikel:x“ → „artikel--x“. */
export function ogDateiName(pfad: string): string {
  return pfad.replace(/^artikel:/, "artikel/").replace(/^\/+|\/+$/g, "").replace(/~/g, "").replace(/\//g, "--") || "start";
}

/**
 * 29.10.2026 (E-461): Die Übersicht von FIAON Global ist die Startseite (/ und /en) — sie trägt das Bild, das der
 * Generator weiter unter dem alten Schlüssel /business und /en/business erzeugt (dieselbe Seite, neue Adresse).
 */
const OG_ALIAS: Record<string, string> = { "/": "/business", "/en": "/en/business" };

/**
 * Bildadresse + Alternativtext für eine Business-Adresse — null, wenn es (noch) kein eigenes Bild gibt.
 * E-629 (23.12.2026): Mit `ueberschrift` (H1 samt h1b oder Titel des Beitrags) zählt ein fertiges Bild nur, solange es genau diese
 * Überschrift zeigt. Sonst null — dann malt der Server das Bild aus dem heutigen Titel (E-631), ein veraltetes Bild geht nie mehr raus.
 */
export function ogBusinessBild(pfad: string, ueberschrift?: string): { url: string; alt: string } | null {
  const p = pfad.split(/[?#]/)[0];
  const e = OG_BUSINESS[OG_ALIAS[p] ?? p];
  if (e && ueberschrift !== undefined && e.alt !== `${ueberschrift} — FIAON Global`) return null;
  return e ? { url: `https://fiaon.com/og/business/${e.datei}.jpg?v=${OG_BUSINESS_VERSION}`, alt: e.alt } : null;
}

/** Für Redaktionsartikel (bereich business): eigenes Bild, sonst das Redaktionsbild der Sprache. */
export function ogBusinessArtikelBild(slug: string, sprache: "de" | "en"): { url: string; alt: string } | null {
  return ogBusinessBild(ogArtikelSchluessel(slug)) ?? ogBusinessBild(OG_BUSINESS_REDAKTION[sprache]);
}

/** Gehört die Adresse zur Business-Welt? Die Regel steht in shared/fiaon-business-grenze.ts (klein, auch im Browser). */
export { istBusinessPfad, BUSINESS_EIGENE_PFADE } from "./fiaon-business-grenze";
