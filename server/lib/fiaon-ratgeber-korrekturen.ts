// ═══════════════════════════════════════════════════════════════════════════
// RATGEBER — KORREKTUREN AN VERÖFFENTLICHTEN BEITRÄGEN (E-629, 23.12.2026)
// ═══════════════════════════════════════════════════════════════════════════
// Ausfall: Beiträge aus Oktober und November nannten noch die vier alten Pakete samt Preisen, die alte Fassung der SS-4 und
// abgelaufene Fristen. Ursache: ein Beitrag liegt nach dem Veröffentlichen in der Datenbank; eine Änderung am Produkt oder am
// Formular zog ihn nicht nach. Fix: eine Liste „alt → neu“ im Quelltext (fiaon-ratgeber-korrekturen-daten.ts), die der Server beim
// Start EINMAL anwendet. Jede Zeile greift nur, solange der alte Wortlaut noch genau so dasteht; danach tut sie nichts.
// E-632 (23.12.2026): Wächst die Liste, läuft sie ganz neu durch. Steht der alte Wortlaut IM neuen („§ 5“ → „§ 5 (seit 2027)“), hätte sie
// den Zusatz ein zweites Mal angehängt (13 Zeilen, 12 Beiträge). Fix: was schon neu ist, bleibt unberührt. Dazu: Schlagworte sind korrigierbar.
// Die Adresse (slug) bleibt immer gleich. Die Fassung davor steht in der Spalte `vorfassung` — der Weg zurück.
import { createHash } from "node:crypto";
import { lesezeitVon } from "@shared/fiaon-ratgeber";
import { RATGEBER_KORREKTUREN } from "./fiaon-ratgeber-korrekturen-daten";

export const KORREKTUR_FELDER = ["titel", "untertitel", "teaser", "inhalt", "faq", "meta_titel", "meta_beschreibung", "schlagworte"] as const;
export type KorrekturFeld = (typeof KORREKTUR_FELDER)[number];
export interface RatgeberKorrektur { slug: string; feld: KorrekturFeld; alt: string; neu: string }
type Zeile = Record<string, any>;

/** Kennung der Liste: ändert sich eine Zeile, läuft sie beim nächsten Start noch einmal über die betroffenen Beiträge. */
export const korrekturStand = (liste: readonly RatgeberKorrektur[] = RATGEBER_KORREKTUREN): string => createHash("sha256").update(JSON.stringify(liste)).digest("hex").slice(0, 16);

/** Felder, die als JSON in der Tabelle liegen (Fragen, Schlagworte). */
const JSON_FELDER: readonly string[] = ["faq", "schlagworte"];
const jsonText = (v: any): string => (typeof v === "string" ? v : JSON.stringify(v ?? []));

const ersetzen = (text: string, k: RatgeberKorrektur): string => text.split(k.alt).join(k.neu);
const imText = (text: string, k: RatgeberKorrektur): string => !k.alt || !text.includes(k.alt) ? text
  : k.neu.includes(k.alt) ? text.split(k.neu).map((teil) => ersetzen(teil, k)).join(k.neu) : ersetzen(text, k);
const tief = (x: any, k: RatgeberKorrektur): any => typeof x === "string" ? imText(x, k) : Array.isArray(x) ? x.map((y) => tief(y, k)) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([s, y]) => [s, tief(y, k)])) : x;

/** Rein: der Beitrag nach allen Zeilen, die zu ihm gehören, und wie viele davon gegriffen haben. */
export function korrigiereBeitrag(z: Zeile, liste: readonly RatgeberKorrektur[] = RATGEBER_KORREKTUREN): { neu: Zeile; treffer: number; offen: RatgeberKorrektur[] } {
  const neu: Zeile = { ...z }; let treffer = 0; const offen: RatgeberKorrektur[] = [];
  for (const k of liste) {
    if (k.slug !== z.slug) continue;
    let vorher = neu[k.feld]; if (JSON_FELDER.includes(k.feld) && typeof vorher === "string") { try { vorher = JSON.parse(vorher); } catch { /* bleibt Text */ } }
    const nachher = tief(vorher ?? "", k);
    if (JSON.stringify(nachher) === JSON.stringify(vorher ?? "")) { offen.push(k); continue; }
    neu[k.feld] = nachher; treffer++;
  }
  return { neu, treffer, offen };
}

/** Beim Start, einmal je Stand der Liste. Fehler halten den Start nie auf. Gibt die Adressen der geänderten Beiträge zurück. */
export async function ratgeberKorrigieren(sql: any): Promise<{ slug: string; sprache: string; bereich: string }[]> {
  const stand = korrekturStand();
  const slugs = Array.from(new Set(RATGEBER_KORREKTUREN.map((k) => k.slug)));
  if (!slugs.length) return [];
  await sql`ALTER TABLE fiaon_ratgeber ADD COLUMN IF NOT EXISTS korrektur_stand TEXT`;
  await sql`ALTER TABLE fiaon_ratgeber ADD COLUMN IF NOT EXISTS vorfassung JSONB`;
  const zeilen = (await sql`SELECT * FROM fiaon_ratgeber WHERE slug = ANY(${slugs}) AND korrektur_stand IS DISTINCT FROM ${stand}`) as Zeile[];
  const geaendert: { slug: string; sprache: string; bereich: string }[] = [];
  for (const z of zeilen) {
    const { neu, treffer } = korrigiereBeitrag(z);
    if (!treffer) { await sql`UPDATE fiaon_ratgeber SET korrektur_stand = ${stand} WHERE id = ${z.id}`; continue; }
    const vor = Object.fromEntries(KORREKTUR_FELDER.map((f) => [f, z[f] ?? null]));
    // WHERE inhalt = alter Inhalt: hat die Redaktion den Beitrag in derselben Sekunde gespeichert, gewinnt ihre Fassung.
    const [ok] = (await sql`
      UPDATE fiaon_ratgeber SET titel = ${neu.titel}, untertitel = ${neu.untertitel ?? null}, teaser = ${neu.teaser}, inhalt = ${neu.inhalt}, faq = ${jsonText(neu.faq)}::text::jsonb, schlagworte = ${jsonText(neu.schlagworte)}::text::jsonb,
             meta_titel = ${neu.meta_titel}, meta_beschreibung = ${neu.meta_beschreibung}, lesezeit = ${lesezeitVon(neu.inhalt)},
             vorfassung = COALESCE(vorfassung, ${JSON.stringify(vor)}::text::jsonb), korrektur_stand = ${stand}, updated_at = NOW()
       WHERE id = ${z.id} AND inhalt = ${z.inhalt} RETURNING slug, sprache, bereich`) as any[];
    if (ok) geaendert.push(ok);
  }
  if (geaendert.length) console.log(`[RATGEBER] ${geaendert.length} Beiträge auf den heutigen Stand gebracht.`);
  return geaendert;
}
