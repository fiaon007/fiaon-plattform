// E-700 (01.01.2027): Der Server legt den Artikel schon ins fertige HTML (#fiaon-ratgeber-daten, server/lib/fiaon-ratgeber-seo.ts). Mit diesen
// Daten steht der Text beim ersten Zeichnen da; ohne sie zeigte die Seite „Der Text wird geladen …“, bis die Schnittstelle antwortet.
import type { Artikel } from "@shared/fiaon-ratgeber";

export interface WeitererRatgeber { slug: string; titel: string; teaser: string; kategorie: string; land: string; lesezeit: number; veroeffentlichtAm: string | null }

/** Der mitgelieferte Artikel, wenn er zu dieser Adresse gehört — sonst null (Seitenwechsel in der App, Vorschau der Redaktion). */
export function ratgeberVorab(slug: string): { artikel: Artikel; weitere: WeitererRatgeber[] } | null {
  try {
    const el = typeof document === "undefined" ? null : document.getElementById("fiaon-ratgeber-daten");
    const j = el?.textContent ? JSON.parse(el.textContent) : null;
    return j?.ok && j.artikel?.slug === slug ? { artikel: j.artikel, weitere: j.weitere || [] } : null;
  } catch { return null; }
}
