// ═══════════════════════════════════════════════════════════════════════════
// RATGEBER — NEUFASSUNG MIT UMZUG (E-698, 01.01.2027)
// ═══════════════════════════════════════════════════════════════════════════
// Ausfall: Der Beitrag „Warum der 31. Dezember 2026 jetzt zählt“ war am 1. Januar 2027 überholt, im Text UND in der Adresse. Ursache: Die
// Korrekturliste (fiaon-ratgeber-korrekturen.ts) tauscht Sätze, lässt die Adresse aber immer stehen, und Privat-Beiträge kannten keine
// Weiterleitung. Fix: eine kleine Liste ganzer Neufassungen. Der Server schreibt jede beim Start EINMAL in denselben Datensatz (er erkennt ihn
// an der alten Adresse; danach gibt es sie nicht mehr, die Zeile tut nichts). Die alte Adresse leitet per 301 auf die neue (server/routes.ts).
// Rückweg: Spalte `vorfassung` hält die Fassung davor samt alter Adresse, die noch ältere liegt darin unter `davor`.
// E-700 (01.01.2027): Echte Doppel. Ausfall: Zwei Beiträge beantworteten dieselbe Frage und nahmen sich bei Google den Platz weg. Fix: Der schwächere geht
// beim Start EINMAL ins Archiv (nichts wird gelöscht, `vorfassung` merkt sich Status und Ziel), seine Adresse leitet per 301 auf den stärkeren.
// Wer einen Beitrag im Chefbüro wieder veröffentlicht, behält recht: Der Server archiviert ihn kein zweites Mal. Die Weiterleitung endet mit der Zeile hier.
// Prüfstand: scripts/pruef-ratgeber-neufassungen.ts
import { lesezeitVon, pruefstand } from "@shared/fiaon-ratgeber";
import { VERJAEHRUNG_2027 } from "./ratgeber-e698/verjaehrung-2027";

export interface RatgeberNeufassung {
  /** die Adresse, unter der der Beitrag bisher steht */
  alterSlug: string;
  slug: string; titel: string; untertitel: string; teaser: string; keyword: string; schlagworte: string[];
  metaTitel: string; metaBeschreibung: string; faq: { frage: string; antwort: string }[]; inhalt: string;
}

export const RATGEBER_NEUFASSUNGEN: readonly RatgeberNeufassung[] = [VERJAEHRUNG_2027];

/** Der Beitrag unter `alterSlug` geht ins Archiv, seine Leser landen auf `ziel`. */
export interface RatgeberZusammenlegung { alterSlug: string; ziel: string }
export const RATGEBER_ZUSAMMENLEGUNGEN: readonly RatgeberZusammenlegung[] = [
  { alterSlug: "schufa-score-verstehen", ziel: "neuer-schufa-score-2026-was-sich-aendert" }, // erklärte noch den alten Prozentwert
  { alterSlug: "schufa-datenkopie-wie-oft", ziel: "schufa-auskunft-kostenlos-datenkopie" },
  { alterSlug: "inkasso-kosten-pruefen", ziel: "inkasso-in-zahlen-gebuehren-grenzen" },
  { alterSlug: "kreditkarte-mit-sicherheitsleistung", ziel: "kreditkarte-kaution-prepaid-debit-kostenvergleich" },
];

/** Alte Adresse → neue Adresse (nur Schrägstrich-freie Slugs). */
export const RATGEBER_UMZUG: Readonly<Record<string, string>> = Object.fromEntries([
  ...RATGEBER_NEUFASSUNGEN.map((n) => [n.alterSlug, n.slug]), ...RATGEBER_ZUSAMMENLEGUNGEN.map((z) => [z.alterSlug, z.ziel]),
]);

/** Wohin ist ein Beitrag umgezogen? Erst wenn die neue Fassung wirklich steht — sonst liefe die Weiterleitung in den Sekunden nach dem Start ins Leere. */
export async function ratgeberUmzugsziel(sql: any, slug: string): Promise<string | null> {
  const neu = Object.prototype.hasOwnProperty.call(RATGEBER_UMZUG, slug) ? RATGEBER_UMZUG[slug] : null;
  if (!neu) return null;
  const [da] = (await sql`SELECT slug FROM fiaon_ratgeber WHERE slug = ${neu} AND status = 'veroeffentlicht' LIMIT 1`) as any[];
  return da ? neu : null;
}

/** Beim Start, nach den Korrekturen. Gibt die neu geschriebenen Beiträge zurück (für die Meldung an die Suchmaschinen). */
export async function ratgeberNeufassen(sql: any, liste: readonly RatgeberNeufassung[] = RATGEBER_NEUFASSUNGEN): Promise<{ slug: string; sprache: string; bereich: string }[]> {
  if (!liste.length) return [];
  await sql`ALTER TABLE fiaon_ratgeber ADD COLUMN IF NOT EXISTS vorfassung JSONB`;
  const fertig: { slug: string; sprache: string; bereich: string }[] = [];
  for (const n of liste) {
    const p = pruefstand({ titel: n.titel, teaser: n.teaser, inhalt: n.inhalt, faq: n.faq, metaTitel: n.metaTitel, metaBeschreibung: n.metaBeschreibung, keyword: n.keyword });
    const [ok] = (await sql`
      UPDATE fiaon_ratgeber SET
             vorfassung = jsonb_build_object('slug', slug, 'titel', titel, 'untertitel', untertitel, 'teaser', teaser, 'inhalt', inhalt, 'faq', faq, 'schlagworte', schlagworte,
                                             'meta_titel', meta_titel, 'meta_beschreibung', meta_beschreibung, 'keyword', keyword, 'davor', vorfassung),
             slug = ${n.slug}, titel = ${n.titel}, untertitel = ${n.untertitel}, teaser = ${n.teaser}, inhalt = ${n.inhalt}, keyword = ${n.keyword},
             faq = ${JSON.stringify(n.faq)}::text::jsonb, schlagworte = ${JSON.stringify(n.schlagworte)}::text::jsonb,
             meta_titel = ${n.metaTitel}, meta_beschreibung = ${n.metaBeschreibung}, lesezeit = ${lesezeitVon(n.inhalt)}, pruefung = ${JSON.stringify(p)}::text::jsonb, updated_at = NOW()
       WHERE slug = ${n.alterSlug} AND NOT EXISTS (SELECT 1 FROM fiaon_ratgeber x WHERE x.slug = ${n.slug})
       RETURNING slug, sprache, bereich`) as any[];
    if (ok) fertig.push(ok);
  }
  if (fertig.length) console.log(`[RATGEBER] ${fertig.length} Beitrag neu geschrieben und umgezogen: ${fertig.map((f) => f.slug).join(", ")}`);
  return fertig;
}

/** Beim Start, nach den Neufassungen. Archiviert ein Doppel nur, wenn das Ziel veröffentlicht ist, und jedes nur einmal. Gibt die alten Adressen zurück (Suchmaschinen sollen die Weiterleitung sehen). */
export async function ratgeberZusammenlegen(sql: any, liste: readonly RatgeberZusammenlegung[] = RATGEBER_ZUSAMMENLEGUNGEN): Promise<{ slug: string; sprache: string; bereich: string }[]> {
  if (!liste.length) return [];
  await sql`ALTER TABLE fiaon_ratgeber ADD COLUMN IF NOT EXISTS vorfassung JSONB`;
  const fertig: { slug: string; sprache: string; bereich: string }[] = [];
  for (const z of liste) {
    const [ok] = (await sql`
      UPDATE fiaon_ratgeber SET
             vorfassung = jsonb_build_object('slug', slug, 'titel', titel, 'inhalt', inhalt, 'faq', faq, 'status', status, 'zusammengelegtMit', ${z.ziel}::text, 'davor', vorfassung),
             status = 'archiv', updated_at = NOW()
       WHERE slug = ${z.alterSlug} AND status = 'veroeffentlicht' AND (vorfassung->>'zusammengelegtMit') IS DISTINCT FROM ${z.ziel}
         AND EXISTS (SELECT 1 FROM fiaon_ratgeber x WHERE x.slug = ${z.ziel} AND x.status = 'veroeffentlicht')
       RETURNING slug, sprache, bereich`) as any[];
    if (ok) fertig.push(ok);
  }
  if (fertig.length) console.log(`[RATGEBER] ${fertig.length} doppelte Beiträge zusammengelegt: ${fertig.map((f) => f.slug).join(", ")}`);
  return fertig;
}
