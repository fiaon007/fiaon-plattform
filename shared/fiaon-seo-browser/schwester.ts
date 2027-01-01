// ═══════════════════════════════════════════════════════════════════════════
// DIE SCHWESTERSEITE IN DER ANDEREN SPRACHE — FASSUNG FÜR DEN BROWSER (E-700 Teil D, 01.01.2027)
//
// Ausfall:  Wer im Browser schwesterPfad() aus shared/fiaon-seo-seiten.ts holt, lädt die ganze SEO-Tabelle mit: jeden Absatz
//           jeder Seite (305 KB Quelltext, im gebauten Skript 283 KB) — im Haupt-Skript, vor dem ersten Bild.
// Ursache:  Die Frage „Welche Adresse ist die Schwester?“ braucht davon nur die Adressen.
// Fix:      Dieselbe Funktion, gespeist aus der kleinen Paartabelle ./paare.ts. Die schreibt scripts/seo-browser.ts aus der
//           SEO-Tabelle; von Hand wird sie nie gepflegt.
// Abnahme:  scripts/pruef-seo-browser.ts fragt beide Fassungen nach jeder Adresse, die im Client vorkommt, in beiden
//           Zielsprachen, und wird rot, sobald eine Antwort abweicht oder ./paare.ts nicht mehr zur Tabelle passt.
//
// Der SERVER nimmt weiter schwesterPfad() aus shared/fiaon-seo-seiten.ts: Nur dort stehen auch die Seiten, die er beim Start
// selbst einträgt (FIAON Global). Im Browser kennt diese Seiten auch die große Tabelle nicht — dafür steht unten, wie dort,
// der Rückgriff auf die Paare von FIAON Global (shared/fiaon-global-pfade.ts).
// Diese Datei und ./paare.ts laden mit Absicht nichts aus der SEO-Tabelle.
// ═══════════════════════════════════════════════════════════════════════════
import { SEO_PAARE, SEO_OHNE_SCHWESTER } from "./paare";
import { globalSchwester } from "../fiaon-global-pfade";

const EN_VON_DE = new Map<string, string>(SEO_PAARE);
const DE_VON_EN = new Map<string, string>(SEO_PAARE.map(([de, en]): [string, string] => [en, de]));
const OHNE_SCHWESTER = new Set<string>(SEO_OHNE_SCHWESTER);

/** Dieselbe Normalisierung wie seoSeite() in der SEO-Tabelle: ohne Abfrage, ohne Schrägstrich am Ende, klein geschrieben. */
export const seoAdresse = (pfad: string): string => (pfad.split("?")[0].replace(/\/+$/, "") || "/").toLowerCase();

/** Adresse, Sprache und Schwester einer Seite der SEO-Tabelle — null, wenn die Adresse dort nicht steht. */
export function seoSprachpaar(pfad: string): { pfad: string; sprache: "de" | "en"; schwester?: string } | null {
  const p = seoAdresse(pfad);
  const en = EN_VON_DE.get(p);
  if (en !== undefined) return { pfad: p, sprache: "de", schwester: en };
  const de = DE_VON_EN.get(p);
  if (de !== undefined) return { pfad: p, sprache: "en", schwester: de };
  return OHNE_SCHWESTER.has(p) ? { pfad: p, sprache: "de" } : null;
}

/** Die Schwesterseite in der Zielsprache — oder null, wenn es sie (noch) nicht gibt. Zeile für Zeile wie in der SEO-Tabelle. */
export function schwesterPfad(pfad: string, ziel: "de" | "en"): string | null {
  const s = seoSprachpaar(pfad);
  if (s && s.sprache === ziel) return s.pfad;
  if (s?.schwester) return s.schwester;
  return globalSchwester(pfad, ziel);
}
