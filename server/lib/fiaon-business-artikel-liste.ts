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

import { redaktionGruppen, schlagworteLesen, REDAKTION_LISTE_GRENZE, type RedaktionsEintrag } from "@shared/fiaon-business-artikel";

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
let spalteDa = false;

export async function businessArtikelLaden(): Promise<BusinessArtikel[]> {
  if (laeuft) { await laeuft; return liste; }
  // Nach einem Fehler höchstens einmal je Minute neu — auch für Aufrufer, die direkt laden (Nachprüfung 25.11.: der Vorrenderer
  // der Beiträge lud bei leerer Liste sonst bei jedem Aufruf neu, und jede Abfrage schlug wieder fehl).
  if (Date.now() - fehlerUm < 60_000) return liste;
  laeuft = (async () => {
    try {
      if (!process.env.DATABASE_URL) return;
      const { sqlPool } = await import("./db-pool");
      // E-530 A6d (25.11.2026): Die Übersicht zeigt jeden Beitrag (keine Kappung bei 80 mehr). Die alte Grenze von 400 hätte bei einem
      // Beitrag am Tag nach gut einem Jahr wieder still gekappt (Übersicht, hasPart); die Grenze je Sprache ist nur Schutz gegen Ausreißer.
      // Die Spalte schwester_slug (Sprachpaar, A6 e) gibt es in der Produktion; auf einer frischen Datenbank legt diese Zeile sie an
      // (dieselbe Zeile steht in ensureRatgeberTabelle). Die DDL-Wache (ddl-wache.ts) sieht vorher im Katalog nach: Ist die Spalte
      // da, läuft nichts und nichts wird gesperrt. Danach liest die Abfrage die Spalte direkt (Nachprüfung 25.11.: vorher über
      // to_jsonb der ganzen Zeile — mit Artikeltext und Recherche, rund 25 KB je Beitrag bei jedem Neuladen).
      if (!spalteDa) { try { await sqlPool`ALTER TABLE fiaon_ratgeber ADD COLUMN IF NOT EXISTS schwester_slug TEXT`; spalteDa = true; } catch { /* die Abfrage meldet es */ } }
      // Höchstens REDAKTION_LISTE_GRENZE je Sprache — dieselbe Grenze wie die Liste im Browser (shared/fiaon-business-artikel.ts).
      const rows = (await sqlPool`SELECT slug, titel, teaser, sprache, published_at, updated_at, schlagworte, land, schwester_slug FROM (
          SELECT slug, titel, teaser, sprache, published_at, updated_at, schlagworte, land, schwester_slug,
                 ROW_NUMBER() OVER (PARTITION BY sprache ORDER BY published_at DESC) AS nr
            FROM fiaon_ratgeber WHERE status = 'veroeffentlicht' AND bereich = 'business') x
        WHERE nr <= ${REDAKTION_LISTE_GRENZE} ORDER BY published_at DESC`) as any[];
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

/** Wurde die Liste schon einmal geladen (auch leer)? Erst dann ist „kein passender Beitrag“ eine Antwort und keine Lücke. */
export const businessArtikelGeladen = (): boolean => geladenUm > 0;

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
