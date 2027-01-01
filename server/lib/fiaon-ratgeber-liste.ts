// ═══════════════════════════════════════════════════════════════════════════
// DIE PRIVAT-RATGEBER IM SPEICHER UND IHR LINK-NETZ (E-700, 01.01.2027)
// ═══════════════════════════════════════════════════════════════════════════
// Wie fiaon-business-artikel-liste.ts für die Business-Welt: Slug, Titel, Kurztext, Kategorie, Land, Schlagworte — einmal geladen, danach höchstens
// alle fünf Minuten neu. Daraus stehen im fertigen HTML der Beiträge „Passende Ratgeber“ und auf jeder Themen- und Werkzeugseite „Ratgeber zum
// Thema“ (shared/fiaon-ratgeber-netz.ts rechnet, wer zu wem gehört). Nur lesend; schlägt die Abfrage fehl, fehlt der Kasten, nie die Seite.
import { ratgeberNetz, seitenNetz, SEITEN_PROFIL, type NetzEintrag } from "@shared/fiaon-ratgeber-netz";
import { schlagworteLesen } from "@shared/fiaon-business-artikel";

export interface RatgeberEintrag extends NetzEintrag { teaser: string; lesezeit: number; erschienen: string | null; geaendert: string }

const FRISCH_MS = 5 * 60_000, NACH_FEHLER_MS = 60_000;
let liste: RatgeberEintrag[] = [], nachbarn = new Map<string, RatgeberEintrag[]>(), seiten = new Map<string, RatgeberEintrag[]>();
let geladenUm = 0, fehlerUm = 0; let laeuft: Promise<void> | null = null;

/** Nur für den Prüfstand und nach dem Laden: Liste setzen und das Netz neu rechnen. */
export function ratgeberListeSetzen(neu: RatgeberEintrag[]): void { liste = neu; nachbarn = ratgeberNetz(neu); seiten = seitenNetz(neu); geladenUm = Date.now(); }

async function laden(): Promise<void> {
  if (!process.env.DATABASE_URL || Date.now() - fehlerUm < NACH_FEHLER_MS) return;
  try {
    const { sqlPool } = await import("./db-pool");
    const rows = (await sqlPool`SELECT slug, titel, teaser, kategorie, land, keyword, schlagworte, lesezeit, published_at, updated_at FROM fiaon_ratgeber
      WHERE status = 'veroeffentlicht' AND bereich = 'privat' AND sprache = 'de' ORDER BY published_at DESC, id DESC`) as any[];
    ratgeberListeSetzen(rows.map((r) => ({ slug: String(r.slug), titel: String(r.titel), teaser: String(r.teaser ?? ""), kategorie: String(r.kategorie), land: String(r.land ?? "DE"), keyword: r.keyword ?? null,
      schlagworte: schlagworteLesen(r.schlagworte), lesezeit: Number(r.lesezeit || 6), erschienen: r.published_at ? new Date(r.published_at).toISOString() : null, geaendert: new Date(r.updated_at).toISOString() })));
  } catch (e) { fehlerUm = Date.now(); console.error("[RATGEBER-NETZ]", String(e).slice(0, 160)); }
}

/** Die Liste, höchstens fünf Minuten alt. Nur der erste Aufruf wartet; danach lädt sie im Hintergrund nach. */
export async function ratgeberListe(): Promise<RatgeberEintrag[]> {
  if (Date.now() - geladenUm > FRISCH_MS && !laeuft) laeuft = laden().finally(() => { laeuft = null; });
  if (!geladenUm && laeuft) await laeuft;
  return liste;
}
export async function nachbarnVon(slug: string): Promise<RatgeberEintrag[]> { await ratgeberListe(); return nachbarn.get(slug) ?? []; }
export const hatRatgeberKasten = (pfad: string): boolean => Object.prototype.hasOwnProperty.call(SEITEN_PROFIL, pfad.replace(/\/+$/, "") || "/");
export async function ratgeberFuerSeite(pfad: string): Promise<RatgeberEintrag[]> { if (!hatRatgeberKasten(pfad)) return []; await ratgeberListe(); return seiten.get(pfad.replace(/\/+$/, "")) ?? []; }

const esc = (s: string) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function ratgeberKastenHtml(titel: string, eintraege: readonly RatgeberEintrag[]): string {
  return eintraege.length ? `<nav aria-label="${esc(titel)}"><h2>${esc(titel)}</h2><ul>${eintraege.map((a) => `<li><a href="/ratgeber/${esc(a.slug)}">${esc(a.titel)}</a> – ${esc(a.teaser)}</li>`).join("")}</ul></nav>` : "";
}
/** Hängt „Ratgeber zum Thema“ ans Ende des Artikels einer Themenseite (server/routes.ts). Ohne Treffer bleibt das HTML, wie es ist. */
export async function mitRatgeberKasten(html: string, pfad: string): Promise<string> {
  if (!hatRatgeberKasten(pfad)) return html;
  const kasten = ratgeberKastenHtml("Ratgeber zum Thema", await ratgeberFuerSeite(pfad));
  const i = kasten ? html.lastIndexOf("</article></main>") : -1;
  return i < 0 ? html : html.slice(0, i) + kasten + html.slice(i);
}
