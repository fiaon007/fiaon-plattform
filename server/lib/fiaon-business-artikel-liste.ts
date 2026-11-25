// ═══════════════════════════════════════════════════════════════════════════
// DIE REDAKTIONSARTIKEL DER BUSINESS-WELT IM SPEICHER (27.10.2026, E-439)
//
// Der Vorrenderer (seitenHtml) und /llms.txt sind synchron — sie können nicht auf die
// Datenbank warten. Diese Liste hält die veröffentlichten Business-Artikel (Slug,
// Titel, Teaser, Sprache) bereit; sie lädt beim ersten Gebrauch und danach höchstens
// alle fünf Minuten neu, im Hintergrund. Nur lesend.
// So stehen die Artikel im Vorab-HTML von /business/wissen als echte Links — vorher
// kamen sie nur per JavaScript, und KI-Crawler fanden sie nie.
// ═══════════════════════════════════════════════════════════════════════════
// db-pool erst beim Laden (dynamisch): Wer nur den Vorrenderer importiert (Prüfstände ohne DATABASE_URL), braucht keine Datenbank.

import { redaktionGruppen, schlagworteLesen, type RedaktionsEintrag } from "@shared/fiaon-business-artikel";

// E-530 Korb A2 (25.11.2026, Prüfung A6): dazu Schlagworte, Land und die Schwester in der anderen Sprache — daraus rechnen
// „Aktuell zum Thema“, „Verwandte Beiträge“ und „Weiterlesen“ (shared/fiaon-business-artikel.ts) im Vorab-HTML.
export interface BusinessArtikel extends RedaktionsEintrag {
  slug: string; titel: string; teaser: string; sprache: "de" | "en"; erschienen: string; geaendert: string;
  schlagworte: string[]; land: string | null;
  /** Slug des Beitrags in der anderen Sprache (Spalte schwester_slug) — oder null. */
  schwester: string | null;
}

let liste: BusinessArtikel[] = [];
let geladenUm = 0;
let fehlerUm = 0;
let laeuft: Promise<void> | null = null;

export async function businessArtikelLaden(): Promise<BusinessArtikel[]> {
  if (laeuft) { await laeuft; return liste; }
  laeuft = (async () => {
    try {
      if (!process.env.DATABASE_URL) return;
      const { sqlPool } = await import("./db-pool");
      // schwester_slug über to_jsonb: Die Spalte gibt es in der Produktion, im Code legt sie (noch) keiner an — so bricht die
      // Abfrage auf einer frischen Datenbank nicht, und es reist nur das eine Feld (nicht der ganze Artikeltext).
      const rows = (await sqlPool`SELECT slug, titel, teaser, sprache, published_at, updated_at, schlagworte, land,
          to_jsonb(fiaon_ratgeber) ->> 'schwester_slug' AS schwester_slug
        FROM fiaon_ratgeber
        WHERE status = 'veroeffentlicht' AND bereich = 'business' ORDER BY published_at DESC LIMIT 400`) as any[];
      liste = rows.map((r) => ({
        slug: String(r.slug), titel: String(r.titel ?? ""), teaser: String(r.teaser ?? ""), sprache: r.sprache === "en" ? "en" : "de",
        erschienen: new Date(r.published_at ?? r.updated_at).toISOString().slice(0, 10), geaendert: new Date(r.updated_at).toISOString().slice(0, 10),
        schlagworte: schlagworteLesen(r.schlagworte), land: r.land ? String(r.land) : null,
        schwester: r.schwester_slug ? String(r.schwester_slug) : null,
      }));
      geladenUm = Date.now();
    } catch (e) {
      console.error("[BUSINESS-ARTIKEL] Liste:", String(e).slice(0, 160));
      // Nach einem Fehler höchstens einmal je Minute neu versuchen (vorher: bei jedem Aufruf — jede Register-Seite fragt jetzt).
      fehlerUm = Date.now();
    }
    finally { laeuft = null; }
  })();
  await laeuft;
  return liste;
}

/** Synchron: die zuletzt geladene Liste; stößt im Hintergrund ein Nachladen an, wenn sie älter als fünf Minuten ist. */
export function businessArtikel(sprache?: "de" | "en"): BusinessArtikel[] {
  if (!laeuft && Date.now() - geladenUm > 5 * 60_000 && Date.now() - fehlerUm > 60_000) void businessArtikelLaden();
  return sprache ? liste.filter((a) => a.sprache === sprache) : liste;
}

/**
 * E-530 Korb A2 (Prüfung A6 f): die Übersicht in zwei Gruppen — „Aktuell aus der Redaktion“ (ohne die Firmenbonität) und die
 * 20 Beiträge zur Firmenbonität vom 09.09.2026 als eigene Gruppe. Nur Darstellung: Beide Gruppen bleiben verlinkt und im Index.
 * Für den Vorab-Text der Übersicht (server/lib/fiaon-seiten-seo.ts, korpus) und /llms.txt.
 */
export function businessArtikelGruppen(sprache: "de" | "en"): { aktuell: BusinessArtikel[]; firmenbonitaet: BusinessArtikel[] } {
  return redaktionGruppen(businessArtikel(sprache));
}

/** Nur für Prüfstände: eine feste Liste statt der Datenbank (null = wieder leer). */
export function businessArtikelSetzenFuerPruefung(neu: BusinessArtikel[] | null): void {
  liste = neu ?? [];
  geladenUm = neu ? Date.now() : 0;
  fehlerUm = neu ? Date.now() : 0;
}
