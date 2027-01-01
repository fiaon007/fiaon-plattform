// ═══════════════════════════════════════════════════════════════════════════
// DIE RATGEBER-BEITRÄGE DER PRIVATKUNDEN IM SPEICHER (01.01.2027, E-700)
//
// Ausfall: /llms.txt nannte von den 93 Beiträgen unter /ratgeber keinen einzigen (Messung vom 01.01.2027: 225 Adressen der
// Sitemap fehlten in der Datei). Ursache: /llms.txt entsteht synchron, die Beiträge liegen in der Datenbank.
// Fix: dieselbe Bauweise wie bei den Beiträgen der Business-Welt (fiaon-business-artikel-liste.ts) — eine schmale Liste
// (Adresse und Titel), die beim ersten Gebrauch lädt und danach höchstens alle fünf Minuten neu. Nur lesend.
// Dieselbe Auswahl wie die Übersicht /ratgeber: veröffentlicht, Bereich privat, deutsch.
// ═══════════════════════════════════════════════════════════════════════════
// db-pool erst beim Laden (dynamisch): Prüfstände ohne Datenbank importieren diese Datei, ohne eine Verbindung zu öffnen.

export interface PrivatArtikel { slug: string; titel: string }

/** Schutz gegen Ausreißer — bei einem Beitrag am Tag kappt nichts still. */
const GRENZE = 2000;

let liste: PrivatArtikel[] = [];
let geladenUm = 0;
let fehlerUm = 0;
let laeuft: Promise<void> | null = null;

export async function privatArtikelLaden(): Promise<PrivatArtikel[]> {
  if (laeuft) { await laeuft; return liste; }
  // Nach einem Fehler höchstens einmal je Minute neu.
  if (Date.now() - fehlerUm < 60_000) return liste;
  laeuft = (async () => {
    try {
      if (!process.env.DATABASE_URL) return;
      const { sqlPool } = await import("./db-pool");
      const rows = (await sqlPool`SELECT slug, titel FROM fiaon_ratgeber
        WHERE status = 'veroeffentlicht' AND bereich = 'privat' AND sprache = 'de' ORDER BY published_at DESC LIMIT ${GRENZE}`) as any[];
      liste = rows.map((r) => ({ slug: String(r.slug), titel: String(r.titel ?? "") })).filter((a) => a.slug && a.titel);
      geladenUm = Date.now();
    } catch (e) {
      console.error("[PRIVAT-ARTIKEL] Liste:", String(e).slice(0, 160));
      fehlerUm = Date.now();
    } finally { laeuft = null; }
  })();
  await laeuft;
  return liste;
}

/** Vor dem ersten Gebrauch einmal warten, bis die Liste da ist (für /llms.txt). Danach kehrt der Aufruf sofort zurück. Wirft nie. */
export async function privatArtikelBereit(): Promise<void> {
  if (!geladenUm) await privatArtikelLaden();
}

/** Synchron: die zuletzt geladene Liste; stößt im Hintergrund ein Nachladen an, wenn sie älter als fünf Minuten ist. */
export function privatArtikel(): PrivatArtikel[] {
  if (!laeuft && Date.now() - geladenUm > 5 * 60_000 && Date.now() - fehlerUm > 60_000) void privatArtikelLaden();
  return liste;
}

/** Nur für Prüfstände: eine feste Liste statt der Datenbank (null = wieder leer). */
export function privatArtikelSetzenFuerPruefung(neu: PrivatArtikel[] | null): void {
  liste = neu ?? [];
  geladenUm = neu ? Date.now() : 0;
  fehlerUm = neu ? Date.now() : 0;
}
