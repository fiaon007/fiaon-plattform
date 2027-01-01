// ═══════════════════════════════════════════════════════════════════════════
// TITEL UND BESCHREIBUNG EINER SEITE — FASSUNG FÜR DEN BROWSER (E-700 Teil D, 01.01.2027)
//
// Der Browser setzt beim Seitenwechsel Titel und Beschreibung aus der SEO-Tabelle, damit das gezeichnete Dokument denselben
// Kopf trägt wie das HTML vom Server. Dafür braucht er je Adresse zwei Sätze, nicht die ganze Tabelle
// (shared/fiaon-seo-seiten.ts) mit jedem Absatz. seoKopf() liefert genau das, was die Aufrufer von seoSeite() im Browser
// lesen: pfad, titel, beschreibung, sprache, schwester.
//
// Gespeist aus ./koepfe.ts und ./paare.ts (beide schreibt scripts/seo-browser.ts aus der SEO-Tabelle).
// scripts/pruef-seo-browser.ts hält seoKopf() gegen seoSeite(): jede Adresse, jedes Feld.
// VORBEREITET, NOCH OHNE AUFRUFER (Stand 01.01.2027): Die Aufrufer von seoSeite() im Browser liegen in Dateien, die an
// diesem Tag ein anderer Umbau bearbeitet. Solange nichts diese Datei lädt, kommt sie in kein Skript für den Browser.
// Wie ./schwester.ts nur die festen Einträge der Tabelle — die Seiten von FIAON Global trägt erst der Server ein.
// ═══════════════════════════════════════════════════════════════════════════
import { SEO_KOEPFE } from "./koepfe";
import { seoSprachpaar } from "./schwester";

export interface SeoKopf {
  pfad: string;
  titel: string;
  beschreibung: string;
  sprache: "de" | "en";
  /** Die Schwesterseite in der anderen Sprache — fehlt, wenn es sie nicht gibt. */
  schwester?: string;
}

/** Pfad → Kopf der Seite, mit derselben Normalisierung wie seoSeite() — null, wenn die Adresse nicht in der SEO-Tabelle steht. */
export function seoKopf(pfad: string): SeoKopf | null {
  const s = seoSprachpaar(pfad);
  if (!s) return null;
  const k = SEO_KOEPFE[s.pfad];
  return k ? { ...s, titel: k[0], beschreibung: k[1] } : null;
}
