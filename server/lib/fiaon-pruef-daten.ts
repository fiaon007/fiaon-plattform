// ═══════════════════════════════════════════════════════════════════════════
// E-665 (30.12.2026): schalter.pruefdaten am Angebot — Handynummer, Vorhaben, Zahlen, Rückrufzeit (Regeln: shared/fiaon-pruef-phasen.ts)
//
// Geschrieben wird immer nur dieser eine Schlüssel, atomar über jsonb_set. updated_at bleibt, wie es ist: Die Angaben stehen nicht im
// Vertrag, und die Annahme prüft updated_at — sonst müsste der Kunde nach jeder Antwort neu laden. Wirft nie: Fällt das Speichern aus,
// meldet die Seite es und der Kunde tippt noch einmal.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { PRUEF_DATEN_SCHLUESSEL, pruefDatenAus, pruefDatenZeilen, type PruefDaten } from "@shared/fiaon-pruef-phasen";
import { telefonText } from "@shared/fiaon-angaben-aendern";

const OBJ = "(CASE WHEN jsonb_typeof(schalter) = 'string' THEN (schalter #>> '{}')::jsonb ELSE COALESCE(schalter, '{}'::jsonb) END)";
const S = () => sqlPool.unsafe(OBJ);
/** Ein oder mehrere Teile ergänzen, nur solange das Angebot in einem der Stände ist. true = geschrieben. */
export async function pruefDatenSetzen(id: number, teil: Partial<PruefDaten>, staende: string[] = ["offen"]): Promise<boolean> {
  const [r] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET schalter = jsonb_set(${S()}, ARRAY[${PRUEF_DATEN_SCHLUESSEL}::text], COALESCE((${S()})->(${PRUEF_DATEN_SCHLUESSEL}::text), '{}'::jsonb) || ${sqlPool.json(teil as any)}, true)
     WHERE id = ${id} AND status = ANY(${staende}) RETURNING id`.catch((e) => { console.error(`[PRUEF-DATEN] ${id}: nicht gespeichert:`, e); return []; })) as any[];
  return !!r;
}
export function pruefDatenDerZeile(z: { schalter?: unknown }): PruefDaten | null {
  let s: unknown = z.schalter;
  if (typeof s === "string") { try { s = JSON.parse(s); } catch { s = null; } }
  return pruefDatenAus(s as Record<string, unknown> | null);
}
/** Die Zeilen für Mail „Zur Prüfung“, Vorrang-Anruf und Chefbüro (leer ohne neue Angaben). */
export const pruefDatenText = (z: { schalter?: unknown }): string[] => pruefDatenZeilen(pruefDatenDerZeile(z), telefonText);
