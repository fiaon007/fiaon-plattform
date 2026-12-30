// ═══════════════════════════════════════════════════════════════════════════
// NACH DEM TELEFONAT DIE PRÜFUNG SCHICKEN (30.12.2026, E-671)
//
// Wer am Telefon Interesse gezeigt oder ein Gespräch geführt hat und noch keine Prüfungsseite besitzt, stand auf keiner Liste:
// Das Willkommen lässt ihn aus (zu alt), das Office legt die Seite nur an, wenn jemand daran denkt. Hier steht er.
//
// Dieses Modul sucht und zeigt nur. Die Leitung wählt im Chefbüro aus und drückt den Knopf; gesendet wird über die Liste aus
// E-669 (pruefNachholAuftrag → lead_post) mit allen Sperren, die dort gelten: Kunde, Termin, abgemeldet, unzustellbar, kein
// Interesse, Kontakt-Sperre, höchstens eine Lead-Mail am Tag, Mo–Fr 9 bis 18 Uhr.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { parseBerlinInput } from "./fiaon-time";

type Lauf = typeof sqlPool;
/** So weit zurück zählt ein Telefonat. */
export const TELEFONAT_TAGE = 90;

/** Wann wirklich gesprochen wurde: „Gespräch geführt“ wird oft erst Tage später abgehakt, der echte Tag steht in der Notiz „(11.12.2026, 19:30 Uhr)“. Rein. */
export function gespraechZeit(z: { ergebnis: string; notiz: string | null; created_at: Date | string }): Date {
  const eintrag = new Date(z.created_at);
  const m = z.ergebnis === "gespraech_gefuehrt" ? /\((\d{2})\.(\d{2})\.(\d{4}), (\d{2}:\d{2}) Uhr\)/.exec(z.notiz ?? "") : null;
  const echt = m ? parseBerlinInput(`${m[3]}-${m[2]}-${m[1]}T${m[4]}`) : null;
  return echt && !Number.isNaN(echt.getTime()) && echt < eintrag ? echt : eintrag;
}

/**
 * Wann zuletzt jemand mit Interesse dran war — oder null. Ein „kein Interesse“ gilt, bis er am Telefon wieder Ja sagt: Der Eintrag
 * „Gespräch geführt“ kommt oft erst danach (die Plattform schreibt ihn beim Abhaken des Termins) und hebt das Nein nicht auf.
 */
export async function letztesTelefonat(firmaId: number | null, lauf: Lauf = sqlPool): Promise<Date | null> {
  if (!firmaId) return null;
  const [z] = (await lauf`
    SELECT COALESCE(MAX(created_at) FILTER (WHERE ergebnis = 'erreicht_kein_interesse')
             > COALESCE(MAX(created_at) FILTER (WHERE art = 'anruf' AND ergebnis IN ('erreicht_interesse', 'erreicht_termin')), '-infinity'), FALSE) AS nein
      FROM fiaon_firmen_log WHERE firma_id = ${firmaId}`) as any[];
  if (z?.nein) return null;
  const zeilen = (await lauf`
    SELECT ergebnis, notiz, created_at FROM fiaon_firmen_log
     WHERE firma_id = ${firmaId} AND created_at > NOW() - ${TELEFONAT_TAGE}::int * INTERVAL '1 day'
       AND ((art = 'anruf' AND ergebnis IN ('erreicht_interesse', 'erreicht_termin')) OR (art = 'global' AND ergebnis = 'gespraech_gefuehrt'))`) as any[];
  return zeilen.length ? new Date(Math.max(...zeilen.map((e) => gespraechZeit(e).getTime()))) : null;
}

export interface TelefonatKandidat {
  anfrageId: number; name: string; firma: string | null; telefonatAm: string; gespraech: boolean; geantwortet: boolean;
  /** Was er zuletzt am Telefon gesagt hat (die Notiz an der Karte) — „erst im März“ heißt: jetzt nicht anschreiben. */
  notiz: string | null;
  /** „senden“ = kann heute raus, „wartet“ = geht von selbst später, „nicht“ = eine Sperre greift. */
  stand: "senden" | "wartet" | "nicht"; grund: string | null;
}

/** Alle mit Telefonat, ohne Prüfungsseite, noch auf keiner Liste — je Firma die neueste Anfrage. Liest nur. */
export async function telefonatKandidaten(jetzt: Date = new Date(), lauf: Lauf = sqlPool): Promise<TelefonatKandidat[]> {
  const { pruefNachholPruefen, pruefNachholSchema } = await import("./fiaon-global-lead-post");
  await pruefNachholSchema(lauf);
  const zeilen = (await lauf`
    WITH k AS (
      SELECT DISTINCT ON (w.firma_id) w.firma_id, a.id, a.name, w.antwort_am, f.firma, RIGHT(REGEXP_REPLACE(COALESCE(a.telefon, ''), '[^0-9]', '', 'g'), 8) AS tel
        FROM fiaon_lead_weg w JOIN fiaon_anfragen a ON a.id = w.anfrage_id JOIN fiaon_firmen_leads f ON f.id = w.firma_id
       WHERE a.art = 'global' AND a.ist_test IS NOT TRUE AND COALESCE(a.status, '') <> 'privat' AND w.abgemeldet_am IS NULL
         AND COALESCE(f.status, '') NOT IN ('kein_interesse', 'ungueltig', 'kunde') AND a.created_at > ${jetzt}::timestamptz - ${TELEFONAT_TAGE}::int * INTERVAL '1 day'
       ORDER BY w.firma_id, a.id DESC)
    SELECT k.*, t.created_at AS telefonat_am,
           (SELECT l.notiz FROM fiaon_firmen_log l WHERE l.firma_id = k.firma_id AND l.art = 'anruf' AND l.ergebnis LIKE 'erreicht%' AND COALESCE(l.notiz, '') <> ''
             ORDER BY l.created_at DESC LIMIT 1) AS notiz,
           EXISTS (SELECT 1 FROM fiaon_firmen_log g WHERE g.firma_id = k.firma_id AND g.ergebnis = 'gespraech_gefuehrt') AS gespraech
      FROM k CROSS JOIN LATERAL (
        SELECT l.created_at FROM fiaon_firmen_log l
         WHERE l.firma_id = k.firma_id AND l.created_at > ${jetzt}::timestamptz - ${TELEFONAT_TAGE}::int * INTERVAL '1 day'
           AND ((l.art = 'anruf' AND l.ergebnis IN ('erreicht_interesse', 'erreicht_termin')) OR (l.art = 'global' AND l.ergebnis = 'gespraech_gefuehrt'))
         ORDER BY l.created_at DESC LIMIT 1) t
     WHERE NOT EXISTS (SELECT 1 FROM fiaon_firmen_log n WHERE n.firma_id = k.firma_id AND n.ergebnis = 'erreicht_kein_interesse'
             AND NOT EXISTS (SELECT 1 FROM fiaon_firmen_log j WHERE j.firma_id = k.firma_id AND j.art = 'anruf'
                   AND j.ergebnis IN ('erreicht_interesse', 'erreicht_termin') AND j.created_at > n.created_at))
       AND NOT EXISTS (SELECT 1 FROM fiaon_pruef_nachholen n WHERE n.anfrage_id = k.id AND n.stand <> 'ausgelassen')
       -- Eine Seite unter anderer Mail-Adresse, aber derselben Nummer: Er hat sie schon.
       AND NOT (LENGTH(k.tel) = 8 AND EXISTS (SELECT 1 FROM fiaon_global_angebote o
             WHERE REGEXP_REPLACE(COALESCE(CASE WHEN jsonb_typeof(o.kunde) = 'object' THEN o.kunde->>'telefon' WHEN jsonb_typeof(o.kunde) = 'string' THEN (o.kunde #>> '{}')::jsonb->>'telefon' END, ''), '[^0-9]', '', 'g') LIKE '%' || k.tel))
     ORDER BY gespraech DESC, t.created_at DESC LIMIT 100`) as any[];
  const raus: TelefonatKandidat[] = [];
  for (let i = 0; i < zeilen.length; i += 4) {
    raus.push(...await Promise.all(zeilen.slice(i, i + 4).map(async (z): Promise<TelefonatKandidat> => {
      const [{ urteil }, am] = await Promise.all([pruefNachholPruefen(Number(z.id), null, jetzt, lauf), letztesTelefonat(Number(z.firma_id), lauf)]);
      return {
        anfrageId: Number(z.id), name: String(z.name ?? "").trim() || `Anfrage #${z.id}`, firma: z.firma ? String(z.firma) : null,
        telefonatAm: (am ?? new Date(z.telefonat_am)).toISOString(), gespraech: !!z.gespraech, geantwortet: !!z.antwort_am,
        notiz: z.notiz ? String(z.notiz).replace(/\s+/g, " ").trim().slice(0, 220) : null,
        stand: urteil.art === "senden" ? "senden" : urteil.art === "wartet" ? "wartet" : "nicht", grund: urteil.art === "senden" ? null : urteil.grund,
      };
    })));
  }
  return raus.sort((a, b) => Number(b.gespraech) - Number(a.gespraech) || b.telefonatAm.localeCompare(a.telefonatAm));
}

/** Die ausgewählten auf die Sende-Liste — nur, wer JETZT noch in der Kandidatenliste steht und keine Sperre hat. */
export async function telefonatSenden(ids: number[], wer: string, jetzt: Date = new Date(), lauf: Lauf = sqlPool): Promise<{ aufgenommen: number; ausgelassen: number }> {
  const gewollt = Array.from(new Set(ids.filter((n) => Number.isInteger(n) && n > 0))).slice(0, 100);
  if (!gewollt.length) return { aufgenommen: 0, ausgelassen: 0 };
  const darf = new Set((await telefonatKandidaten(jetzt, lauf)).filter((k) => k.stand !== "nicht").map((k) => k.anfrageId));
  const liste = gewollt.filter((id) => darf.has(id));
  const { pruefNachholAuftrag } = await import("./fiaon-global-lead-post");
  const aufgenommen = await pruefNachholAuftrag(liste.map((anfrageId) => ({ anfrageId })), wer, lauf);
  return { aufgenommen, ausgelassen: gewollt.length - aufgenommen };
}
