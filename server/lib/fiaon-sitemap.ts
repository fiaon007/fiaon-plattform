// ═══════════════════════════════════════════════════════════════════════════
// DIE SITEMAP IN VIER TEILEN, MIT ECHTEM STAND (E-530 A13, 25.11.2026)
//
// ── DER BEFUND VOM 25.11. ─────────────────────────────────────────────────
// /sitemap.xml war EINE Datei mit 394 Adressen. 108 davon trugen dasselbe Sammel-
// Datum (2026-11-13), denn lastmod war das Feld „stand“ der Tabelle — von Hand gesetzt,
// bei Umbauten für viele Seiten auf einmal. Privat-Werkzeuge hatten Priorität 0,8–0,9,
// das Register-Wissen von FIAON Global nur 0,5–0,6 — und genau diese Zahl entscheidet,
// welche Seiten der Prüf-Lauf der Search Console zuerst ansieht (B1). Welcher Bereich wie
// gut im Index ist, war in der Search Console nicht zu sehen (nur eine Datei).
//
// ── WAS JETZT GILT ────────────────────────────────────────────────────────
// /sitemap.xml ist ein Sitemap-Index (die Adresse in robots.txt bleibt) mit vier Dateien:
//   /sitemap-global-de.xml  FIAON Global, deutsch (ohne Wissen)
//   /sitemap-global-en.xml  FIAON Global, englisch (ohne Wissen)
//   /sitemap-wissen.xml     Register-Wissen (inklusive der Ratgeber mit Werkzeug) und die Tagesbeiträge, beide Sprachen
//   /sitemap-privat.xml     die Privat-Welt (Seiten, /ratgeber und seine Beiträge)
// lastmod: aus einer Prüfsumme des Seiteninhalts (Titel, Beschreibung, Überschrift, Text, Abschnitte, Fragen, Quellen,
// Werkzeuge, Stand; bei der Wissens-Übersicht die Liste der Beiträge). Ändert sich die Summe, gilt der Tag der Erkennung
// (Berliner Kalendertag); beim ersten Mal der Stand der Tabelle. Gespeichert in fiaon_sitemap_stand — angelegt und
// beschrieben nur im Betrieb oder gegen eine lokale Prüf-Datenbank (wie fiaon_teilzahlungen in server/index.ts). Ohne
// Datenbank gilt der Stand der Tabelle (wie vorher). Die Beiträge aus der Datenbank tragen ihr eigenes updated_at.
// Prioritäten (Plan A13): Kern von FIAON Global hoch (Startseite 1,0, Leistungen 0,9, übrige Kernseiten 0,8), Register-
// Wissen 0,8, Tagesbeiträge 0,7, Privat höchstens 0,4; englisch eine Stufe darunter (Hausregel seit E-079).
//
// Wer die Sitemap liest: Suchmaschinen über /sitemap.xml; der Prüf-Lauf der Search Console über sitemapAlleXml()
// (server/lib/fiaon-search-console.ts → sitemapKandidaten) — dieselben Adressen, Prioritäten und Stände wie die vier
// Dateien. IndexNow meldet weiter nach dem Stand der Tabelle (fiaon-indexnow.ts) und schickt /sitemap.xml mit.
// Die reinen Teile (Bereich, Priorität, Prüfsumme, Stand-Rechnung, XML) prüft scripts/pruef-e530-a2-technik.ts ohne Datenbank.
// ═══════════════════════════════════════════════════════════════════════════
import { createHash } from "crypto";
import { SEO_BASIS, seoIndexierbar, seoFragen, type SeoSeite } from "@shared/fiaon-seo-seiten";
// Trägt die Unterseiten von FIAON Global in die SEO-Tabelle ein — VOR jeder Abfrage.
import "./fiaon-global-seo";
import { istBusinessPfad, BUSINESS_START } from "@shared/fiaon-business-grenze";
import { businessArtikelPfad } from "@shared/fiaon-business-artikel";
import { businessArtikelGeladen } from "./fiaon-business-artikel-liste";

export type SitemapTeil = "global-de" | "global-en" | "wissen" | "privat";
/** Die vier Dateien in der Reihenfolge des Index. */
export const SITEMAP_TEILE: readonly { teil: SitemapTeil; pfad: string }[] = [
  { teil: "global-de", pfad: "/sitemap-global-de.xml" },
  { teil: "global-en", pfad: "/sitemap-global-en.xml" },
  { teil: "wissen", pfad: "/sitemap-wissen.xml" },
  { teil: "privat", pfad: "/sitemap-privat.xml" },
] as const;

type SeiteKurz = Pick<SeoSeite, "pfad" | "sprache" | "global" | "art" | "prio">;

/** In welche der vier Dateien gehört eine Seite der Tabelle? */
export function sitemapTeil(s: Pick<SeoSeite, "pfad" | "sprache" | "global">): SitemapTeil {
  if (!istBusinessPfad(s.pfad)) return "privat";
  if (s.global === "wissen" || s.global === "hub") return "wissen";
  return s.sprache === "en" ? "global-en" : "global-de";
}

const runden = (x: number) => Math.round(x * 10) / 10;
/** Englisch eine Stufe unter Deutsch, nie unter 0,1. */
const stufe = (de: number, en: boolean) => (en ? Math.max(0.1, runden(de - 0.1)) : de);

/** Die Priorität in der Sitemap (Plan A13) — die Tabelle behält ihre eigene Zahl (Titel im Client, Vorrang anderswo). */
export function sitemapPrio(s: SeiteKurz): number {
  const en = s.sprache === "en";
  if (!istBusinessPfad(s.pfad)) return Math.min(runden(s.prio), 0.4);
  if (s.pfad === BUSINESS_START.de) return 1.0;
  if (s.pfad === BUSINESS_START.en) return 0.9;
  if (s.global === "wissen" || s.global === "hub") return stufe(0.8, en);
  if (s.global === "leistung" || s.global === "feld") return stufe(0.9, en);
  // Partnerseiten behalten ihre Zahl — sie sind kein Kern.
  if (s.global === "partner") return runden(s.prio);
  return Math.max(runden(s.prio), stufe(0.8, en));
}

/** Tagesbeiträge (Business) und Privat-Beiträge aus der Datenbank. */
export function beitragPrio(bereich: string, sprache: string): number {
  return bereich === "business" ? stufe(0.7, sprache === "en") : 0.4;
}

/** Prüfsumme des Inhalts einer Seite — dasselbe, was der Leser liest; Rahmen (Menü, Fuß) zählt nicht. */
export function inhaltPruefsumme(s: SeoSeite, beitraege: string[] = []): string {
  const inhalt = {
    titel: s.titel, beschreibung: s.beschreibung, h1: s.h1, lead: s.lead, abschnitte: s.abschnitte ?? [],
    fragen: seoFragen(s.pfad), quellen: s.quellen ?? [], werkzeuge: s.werkzeuge ?? [], werkzeug: s.werkzeug ?? null,
    weiter: s.weiter ?? [], stand: s.stand, beitraege,
  };
  return createHash("sha256").update(JSON.stringify(inhalt)).digest("hex").slice(0, 32);
}

const BERLIN_TAG = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
/** Der Berliner Kalendertag als JJJJ-MM-TT — über formatToParts (nie Number(format()), siehe fiaon-zeit-berlin-falle). */
export function berlinTag(at: Date = new Date()): string {
  const teile = BERLIN_TAG.formatToParts(at);
  const teil = (typ: string) => teile.find((p) => p.type === typ)?.value ?? "";
  return `${teil("year")}-${teil("month")}-${teil("day")}`;
}

const datum = (x: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(String(x ?? "").slice(0, 10)) ? String(x).slice(0, 10) : "");

export interface StandZeile { pfad: string; summe: string; geaendert: string }

/**
 * Der Stand jeder Seite aus ihrer Prüfsumme — rein, ohne Datenbank.
 *   neu (nicht gespeichert)   → Stand der Tabelle, wird gespeichert
 *   Summe gleich              → gespeicherter Tag (nie älter als der Stand der Tabelle)
 *   Summe anders              → heute (der Tag der Erkennung), wird gespeichert
 */
export function staendeRechnen(
  seiten: { pfad: string; summe: string; stand: string }[],
  gespeichert: Map<string, { summe: string; geaendert: string }>,
  heute: string,
): { staende: Map<string, string>; schreiben: StandZeile[] } {
  const staende = new Map<string, string>();
  const schreiben: StandZeile[] = [];
  for (const s of seiten) {
    const tabelle = datum(s.stand);
    const alt = gespeichert.get(s.pfad);
    if (!alt) {
      const g = tabelle || heute;
      staende.set(s.pfad, g);
      schreiben.push({ pfad: s.pfad, summe: s.summe, geaendert: g });
    } else if (alt.summe === s.summe) {
      const g = datum(alt.geaendert);
      staende.set(s.pfad, g && g >= tabelle ? g : tabelle || g || heute);
    } else {
      const g = tabelle > heute ? tabelle : heute;
      staende.set(s.pfad, g);
      schreiben.push({ pfad: s.pfad, summe: s.summe, geaendert: g });
    }
  }
  return { staende, schreiben };
}

/**
 * Wissens-Übersichten: Ihre Prüfsumme umfasst die Liste der Beiträge (ein neuer Beitrag ändert die Übersicht). Die Liste kommt
 * aus derselben Abfrage wie die Einträge der Sitemap (ohne Zwischenspeicher, ohne Obergrenze) — NICHT aus der Liste im Speicher
 * (businessArtikel): Die ist direkt nach dem Start leer und lädt erst im Hintergrund; der Stand der Übersicht sprang sonst zweimal
 * auf „heute“ (leer → voll), ohne dass sich etwas geändert hatte. null = die Beiträge waren nicht lesbar → der Stand bleibt.
 */
export function beitraegeFuer(s: Pick<SeoSeite, "global" | "sprache">, zeilen: BeitragZeile[] | null): string[] | null {
  if (s.global !== "hub") return [];
  if (!zeilen) return null;
  const sp = s.sprache === "en" ? "en" : "de";
  return zeilen.filter((z) => z.bereich === "business" && (z.sprache === "en" ? "en" : "de") === sp).map((z) => `${z.slug}@${z.geaendert}`);
}

// ── Die Datenbank-Teile (austauschbar für den Prüfstand, wie indexNowTechnik) ──
/** Nur im Betrieb oder gegen eine lokale Prüf-Datenbank — ein Entwicklungsserver gegen die Produktion legt nichts an. */
const datenbankErlaubt = () => process.env.NODE_ENV === "production" || /@(127\.0\.0\.1|localhost)[:/]/.test(String(process.env.DATABASE_URL || ""));

let tabelleBereit: Promise<void> | null = null;
async function ensureSitemapStand(): Promise<void> {
  if (!tabelleBereit) {
    tabelleBereit = (async () => {
      const { sqlPool } = await import("./db-pool");
      await sqlPool`
        CREATE TABLE IF NOT EXISTS fiaon_sitemap_stand (
          pfad        TEXT PRIMARY KEY,
          pruefsumme  TEXT NOT NULL,
          geaendert   DATE NOT NULL,
          geprueft_am TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
    })().catch((e) => { tabelleBereit = null; throw e; });
  }
  return tabelleBereit;
}

export interface BeitragZeile { slug: string; bereich: string; sprache: string; geaendert: string }

export const sitemapTechnik: {
  aktiv: () => boolean;
  lesen: () => Promise<Map<string, { summe: string; geaendert: string }>>;
  schreiben: (zeilen: StandZeile[]) => Promise<void>;
  beitraege: () => Promise<BeitragZeile[]>;
} = {
  aktiv: datenbankErlaubt,
  lesen: async () => {
    await ensureSitemapStand();
    const { sqlPool } = await import("./db-pool");
    const rows = (await sqlPool`SELECT pfad, pruefsumme, to_char(geaendert, 'YYYY-MM-DD') AS geaendert FROM fiaon_sitemap_stand`) as any[];
    return new Map(rows.map((r) => [String(r.pfad), { summe: String(r.pruefsumme), geaendert: String(r.geaendert) }]));
  },
  schreiben: async (zeilen) => {
    if (!zeilen.length) return;
    await ensureSitemapStand();
    const { sqlPool } = await import("./db-pool");
    // Je Pfad eine Zeile; gleichzeitige Läufe (zwei Instanzen beim Deploy) überschreiben sich mit demselben Ergebnis.
    await sqlPool`
      INSERT INTO fiaon_sitemap_stand (pfad, pruefsumme, geaendert, geprueft_am)
      SELECT p, s, g::date, NOW() FROM unnest(${zeilen.map((z) => z.pfad)}::text[], ${zeilen.map((z) => z.summe)}::text[], ${zeilen.map((z) => z.geaendert)}::text[]) AS t(p, s, g)
      ON CONFLICT (pfad) DO UPDATE SET pruefsumme = EXCLUDED.pruefsumme, geaendert = EXCLUDED.geaendert, geprueft_am = EXCLUDED.geprueft_am`;
  },
  beitraege: async () => {
    if (!process.env.DATABASE_URL) return [];
    const { sqlPool } = await import("./db-pool");
    const rows = (await sqlPool`SELECT slug, bereich, sprache, updated_at FROM fiaon_ratgeber WHERE status = 'veroeffentlicht' ORDER BY published_at DESC`) as any[];
    return rows.map((r) => ({ slug: String(r.slug), bereich: String(r.bereich ?? "privat"), sprache: String(r.sprache ?? "de"), geaendert: new Date(r.updated_at).toISOString().slice(0, 10) }));
  },
};

/** Zuletzt berechnete Stände (Pfad → JJJJ-MM-TT) — für den synchronen Weg (sitemapEintraege in fiaon-seiten-seo.ts). */
let staendeSpeicher: { um: number; staende: Map<string, string> } | null = null;
let abgleichLaeuft: Promise<Map<string, string>> | null = null;
const SPEICHER_MS = 10 * 60_000;

/** Der Stand einer Seite aus dem letzten Abgleich — sonst der Stand der Tabelle. */
export function sitemapStand(s: Pick<SeoSeite, "pfad" | "stand">): string {
  return staendeSpeicher?.staende.get(s.pfad) ?? s.stand;
}

/**
 * Prüfsummen rechnen, mit der Tabelle abgleichen, Änderungen speichern — höchstens alle zehn Minuten (die Sitemap ist
 * ebenso lange im Zwischenspeicher). Wirft nie: Ohne Datenbank gilt der Stand der Tabelle.
 * `beitraege`: die Zeilen aus sitemapTechnik.beitraege() (null = nicht lesbar; ohne Angabe holt der Abgleich sie selbst).
 */
export async function sitemapStaendeAbgleichen(jetzt: Date = new Date(), beitraege?: BeitragZeile[] | null): Promise<Map<string, string>> {
  if (staendeSpeicher && jetzt.getTime() - staendeSpeicher.um < SPEICHER_MS) return staendeSpeicher.staende;
  if (abgleichLaeuft) return abgleichLaeuft;
  abgleichLaeuft = (async () => {
    let zeilen: BeitragZeile[] | null = beitraege ?? null;
    if (beitraege === undefined) {
      try { zeilen = await sitemapTechnik.beitraege(); } catch (e) { console.error("[SITEMAP] Beiträge:", String((e as Error)?.message || e).slice(0, 160)); }
    }
    // Eine Übersicht, deren Beiträge nicht lesbar waren, rechnet keine neue Summe — sie behält ihren Stand und wird nicht gespeichert.
    const offen = new Set<string>();
    const seiten = seoIndexierbar().flatMap((s) => {
      const liste = beitraegeFuer(s, zeilen);
      if (!liste) { offen.add(s.pfad); return []; }
      // Schlussprüfung A2: Global-Seiten tragen „Aktuell zum Thema“ (Getter aus fiaon-global-seo, Liste im Speicher). Direkt nach
      // einem Neustart ist die Liste leer — die Summe wäre falsch und lastmod spränge auf heute. Bis sie geladen ist: Stand behalten.
      if (s.global && s.global !== "hub" && !businessArtikelGeladen()) { offen.add(s.pfad); return []; }
      return [{ pfad: s.pfad, summe: inhaltPruefsumme(s, liste), stand: s.stand }];
    });
    const stehenLassen = (staende: Map<string, string>, gespeichert: Map<string, { summe: string; geaendert: string }>) => {
      for (const s of seoIndexierbar()) {
        if (!offen.has(s.pfad)) continue;
        const g = datum(gespeichert.get(s.pfad)?.geaendert ?? ""), t = datum(s.stand);
        staende.set(s.pfad, (g && g >= t ? g : t || g) || berlinTag(jetzt));
      }
      return staende;
    };
    let gespeichert = new Map<string, { summe: string; geaendert: string }>();
    let mitDatenbank = false;
    if (sitemapTechnik.aktiv()) {
      try { gespeichert = await sitemapTechnik.lesen(); mitDatenbank = true; } catch (e) { console.error("[SITEMAP] Stand lesen:", String((e as Error)?.message || e).slice(0, 160)); }
    }
    if (!mitDatenbank) {
      // Ohne Datenbank: der Stand der Tabelle, wie vor E-530 A13.
      const staende = stehenLassen(new Map(seiten.map((s) => [s.pfad, datum(s.stand) || berlinTag(jetzt)])), gespeichert);
      staendeSpeicher = { um: jetzt.getTime(), staende };
      return staende;
    }
    const { staende, schreiben } = staendeRechnen(seiten, gespeichert, berlinTag(jetzt));
    stehenLassen(staende, gespeichert);
    try { await sitemapTechnik.schreiben(schreiben); } catch (e) { console.error("[SITEMAP] Stand schreiben:", String((e as Error)?.message || e).slice(0, 160)); }
    // Waren die Beiträge nicht lesbar, gilt dieser Abgleich nur kurz (eine Minute) — dann versucht er es neu.
    staendeSpeicher = { um: jetzt.getTime() - (offen.size ? SPEICHER_MS - 60_000 : 0), staende };
    return staende;
  })().finally(() => { abgleichLaeuft = null; });
  return abgleichLaeuft;
}

/** Nur für Prüfstände: den Zwischenspeicher leeren. */
export function sitemapSpeicherLeeren(): void { staendeSpeicher = null; abgleichLaeuft = null; }

// ── XML ─────────────────────────────────────────────────────────────────────
const xmlEsc = (s: string) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface SitemapEintrag { pfad: string; lastmod: string; prio: number; teil: SitemapTeil }

/** Eine Zeile <url> — dieselbe Form wie vor E-530 (loc, lastmod, changefreq, priority). */
export function urlZeile(e: Pick<SitemapEintrag, "pfad" | "lastmod" | "prio">): string {
  const loc = `${SEO_BASIS}${e.pfad === "/" ? "/" : e.pfad}`;
  return `  <url><loc>${xmlEsc(loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}<changefreq>${e.prio >= 0.9 ? "weekly" : "monthly"}</changefreq><priority>${e.prio.toFixed(1)}</priority></url>`;
}

/** Sortierung: höchste Priorität zuerst, dann nach Pfad (die Startseite steht vorn). */
const ordnen = (a: SitemapEintrag, b: SitemapEintrag) => b.prio - a.prio || a.pfad.localeCompare(b.pfad);

/** Die Seiten der Tabelle als Einträge — mit dem Stand aus `staende` (sonst der Tabelle). */
export function seitenEintraege(staende?: Map<string, string>): SitemapEintrag[] {
  return seoIndexierbar().map((s) => ({ pfad: s.pfad, lastmod: staende?.get(s.pfad) ?? sitemapStand(s), prio: sitemapPrio(s), teil: sitemapTeil(s) }));
}

/** Die Beiträge aus der Datenbank als Einträge (Business → Wissen, Privat → Privat) und die Übersicht /ratgeber. */
export function beitragEintraege(zeilen: BeitragZeile[]): SitemapEintrag[] {
  const privat = zeilen.filter((z) => z.bereich !== "business");
  const neuestePrivat = privat.map((z) => z.geaendert).sort().pop() ?? "";
  return [
    { pfad: "/ratgeber", lastmod: neuestePrivat, prio: 0.4, teil: "privat" as const },
    ...zeilen.map((z) => ({
      pfad: z.bereich === "business" ? businessArtikelPfad(z.slug, z.sprache) : `/ratgeber/${z.slug}`,
      lastmod: z.geaendert, prio: beitragPrio(z.bereich, z.sprache), teil: (z.bereich === "business" ? "wissen" : "privat") as SitemapTeil,
    })),
  ];
}

/** Alle Einträge: Seiten der Tabelle (Stand abgeglichen) und Beiträge (falls die Datenbank antwortet). */
export async function sitemapAlleEintraege(): Promise<SitemapEintrag[]> {
  // EINE Abfrage der Beiträge: für die Einträge und für die Prüfsumme der Übersichten (sitemapStaendeAbgleichen).
  let beitraege: BeitragZeile[] | null = null;
  try { beitraege = await sitemapTechnik.beitraege(); } catch (e) { console.error("[SITEMAP] Beiträge:", String((e as Error)?.message || e).slice(0, 160)); }
  const staende = await sitemapStaendeAbgleichen(new Date(), beitraege);
  const gesehen = new Set<string>();
  return [...seitenEintraege(staende), ...beitragEintraege(beitraege ?? [])].filter((e) => !gesehen.has(e.pfad) && !!gesehen.add(e.pfad)).sort(ordnen);
}

const URLSET_KOPF = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

/** Eine der vier Dateien als urlset. */
export function urlsetXml(eintraege: SitemapEintrag[]): string {
  return `${URLSET_KOPF}\n${eintraege.map(urlZeile).join("\n")}\n</urlset>`;
}

/** Der Index: die vier Dateien, je mit dem jüngsten Stand ihrer Einträge. */
export function indexXml(eintraege: SitemapEintrag[]): string {
  const zeilen = SITEMAP_TEILE.map(({ teil, pfad }) => {
    const juengster = eintraege.filter((e) => e.teil === teil).map((e) => e.lastmod).filter(Boolean).sort().pop();
    return `  <sitemap><loc>${SEO_BASIS}${pfad}</loc>${juengster ? `<lastmod>${juengster}</lastmod>` : ""}</sitemap>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${zeilen.join("\n")}\n</sitemapindex>`;
}

/** /sitemap.xml */
export async function sitemapIndex(): Promise<string> {
  return indexXml(await sitemapAlleEintraege());
}

/** /sitemap-<teil>.xml — null, wenn es den Teil nicht gibt. */
export async function sitemapDatei(pfad: string): Promise<string | null> {
  const t = SITEMAP_TEILE.find((x) => x.pfad === pfad);
  if (!t) return null;
  return urlsetXml((await sitemapAlleEintraege()).filter((e) => e.teil === t.teil));
}

/** Alle Adressen der vier Dateien in EINEM urlset — für den Prüf-Lauf der Search Console (sitemapKandidaten). */
export async function sitemapAlleXml(): Promise<string> {
  return urlsetXml(await sitemapAlleEintraege());
}
