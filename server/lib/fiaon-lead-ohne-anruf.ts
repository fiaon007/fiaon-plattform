// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — LEADS NUR NOCH ÜBER E-MAIL UND WHATSAPP: DER MOTOR (E-692, 31.12.2026)
//
// Regeln und Sätze: shared/fiaon-lead-ohne-anruf.ts (rein). Diese Datei liest und schreibt dazu:
//   1. Der Schalter lead_anruf_neu_an (Vorgabe AUS = zuerst die Prüfung; AN = der Ablauf bis 31.12.2026).
//   2. Die Weiche am Eingang (eingangsWegLesen) — globalAnfrageAnnehmen fragt sie, bevor aus einer Anfrage eine Anruf-Aufgabe wird.
//      Nur Lesen, höchstens vier Sekunden; jede Störung heißt „mit Aufgabe, wie bisher“.
//   3. „Läuft seine Prüfung noch?“ — eine Quelle für Dialer, Startseite, Raum Firmen (pruefungenLesen) und für einen einzelnen Lead
//      (pruefungZuLead: Absage, Stand-Leiste, Übersicht, Aufräumen).
//   4. Aus „kein Anruf nötig“ wird doch ein Anruf (anrufAufgabeSichern, anrufUhrStarten): Hilfe-Wunsch, Willkommen statt Prüf-Mail,
//      Sicherheitsnetz. Die Erinnerungsleiter zählt dann ab diesem Zeitpunkt, nicht ab dem Eingang.
//   5. Das Sicherheitsnetz (leadNetzLauf) im Lauf lead_takt: Wen nach drei Stunden keine Nachricht von uns erreicht hat, den ruft jemand an.
// Spalten: Migration 149 und leadTaktSchema (fiaon_lead_takt.ohne_anruf_am, anruf_ab, netz_am, netz_grund) — nie im Eingangs-Pfad abwarten.
// Repo öffentlich: keine Kundendaten im Code.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { LEAD_TAKT_SCHLUESSEL, LEAD_TAKT_VORGABE as V, schalterLesen, STAND_ABSCHLUSS } from "@shared/fiaon-lead-takt";
import { berlinTagStunde, ERINNERUNG_VORGABE } from "@shared/fiaon-pruef-erinnerung";
import { leadAnzeigeName, type LeadAntwort } from "@shared/fiaon-global-lead";
import {
  absageSatz, eingangsWeg, istRuhig, netzBitte, netzGrundSatz, netzTitel, netzUrteil, ohneAnrufGrund, pruefungLaeuftBis, rufWunschOffen, OHNE_ANRUF_GRUND_WA,
  type EingangsLage, type EingangsWeg, type LaufendePruefung, type LeadPruefStand, type OhneAnrufArt, type RufWunsch,
} from "@shared/fiaon-lead-ohne-anruf";

type Lauf = typeof sqlPool;
const kurz = (e: unknown): string => String((e as Error)?.message ?? e).slice(0, 200);
/** Die letzten neun Ziffern einer Nummer — dieselbe Zuordnung wie Lead-Weg, Takt und Prüf-WhatsApp. "" = keine brauchbare Nummer. */
const tel9 = (t: unknown): string => { const z = String(t ?? "").replace(/\D/g, ""); return z.length >= 9 ? z.slice(-9) : ""; };
const klein = (s: unknown): string => String(s ?? "").trim().toLowerCase();
const STUNDE_MS = 3_600_000;

// ═══════════════════════════════════════════════════════════════════════════
// 1. DER SCHALTER
// ═══════════════════════════════════════════════════════════════════════════
/** AN = jeder neue Lead ist eine Anruf-Aufgabe (der Ablauf bis 31.12.2026). Wirft bei einer Störung — der Aufrufer sagt, was dann gilt. */
export async function anrufNeuAn(lauf: Lauf = sqlPool): Promise<boolean> {
  const [r] = (await lauf`SELECT value FROM fiaon_settings WHERE key = ${LEAD_TAKT_SCHLUESSEL.anrufNeuAn} LIMIT 1`) as any[];
  return schalterLesen(r?.value, false);
}

// ═══════════════════════════════════════════════════════════════════════════
// 2. LÄUFT SEINE PRÜFUNG NOCH?
// ═══════════════════════════════════════════════════════════════════════════
interface Seite {
  id: number; ref: string; status: string; bis: string | null; email: string; tel9: string; personId: number | null;
  anfrageId: number | null; firmaId: number | null; laeuft: boolean; laeuftBis: string | null;
  /** Es gibt eine Zeile im Erinnerungsplan. */
  plan: boolean;
}
/** Wessen Seiten? Ohne Angabe: alle offenen und gerade abgelaufenen. */
interface SeitenFrage { anfrageId?: number | null; email?: string | null; telefon?: string | null; personId?: number | null; gestartet?: boolean }

/**
 * Die Prüfungsseiten (Fassung C mit Prüfvorbehalt, dieselbe Regel wie istPruefung) mit ihrem Erinnerungsplan. `gestartet` nimmt die schon
 * eingereichten und angenommenen dazu. Ob eine Seite „läuft“, sagt pruefungLaeuftBis — und nur, wenn die Prüf-Erinnerung überhaupt an ist.
 */
async function seitenLesen(f: SeitenFrage | null, jetzt: Date, lauf: Lauf): Promise<Seite[]> {
  const heute = berlinTagStunde(jetzt).tag;
  const staende = ["offen", "abgelaufen", ...(f?.gestartet ? ["eingereicht", "angenommen"] : [])];
  const email = klein(f?.email), nummer = tel9(f?.telefon), anfrageId = f?.anfrageId ?? null, personId = f?.personId ?? null;
  if (f && !email && !nummer && !anfrageId && !personId) return [];
  const { erinnerungAn } = await import("./fiaon-pruef-erinnerung");
  const an = await erinnerungAn(lauf);
  const zeilen = (await lauf`
    WITH s AS (
      SELECT g.id, g.angebot_ref, g.status, to_char(g.gueltig_bis, 'YYYY-MM-DD') AS bis, g.person_id,
             CASE WHEN jsonb_typeof(g.parameter) = 'string' THEN (g.parameter #>> '{}')::jsonb ELSE g.parameter END AS p,
             LOWER(TRIM(COALESCE(CASE WHEN jsonb_typeof(g.kunde) = 'object' THEN g.kunde->>'email' END, ''))) AS email,
             REGEXP_REPLACE(COALESCE(CASE WHEN jsonb_typeof(g.kunde) = 'object' THEN g.kunde->>'telefon' END, ''), '\\D', '', 'g') AS tel
        FROM fiaon_global_angebote g
       WHERE g.fassung LIKE 'IA-KAPITAL-%-C' AND g.status = ANY(${staende})
         AND (g.status <> 'abgelaufen' OR ${!!f} OR g.gueltig_bis >= ${heute}::date - ${ERINNERUNG_VORGABE.wiederHoechstens + 1}::int))
    SELECT s.id, s.angebot_ref, s.status, s.bis, s.person_id, s.email, s.tel,
           s.p->>'pruefVorbehalt' AS vorbehalt, s.p->>'pruefAnfrage' AS anfrage_erst,
           e.angebot_id IS NOT NULL AS plan_da, e.stopp_am IS NOT NULL AS plan_gestoppt, e.verlaengert_am IS NOT NULL AS verlaengert,
           LOWER(TRIM(COALESCE(e.an, ''))) AS plan_an, COALESCE(e.anfrage_id, w.anfrage_id) AS anfrage_id, COALESCE(e.firma_id, w.firma_id) AS firma_id,
           -- Noch keine Plan-Zeile: Die Prüf-Mail geht gerade hinaus (der Plan entsteht im nächsten 10-Minuten-Lauf danach).
           (w.anfrage_id IS NOT NULL AND w.stopp_am IS NULL
             AND GREATEST(w.selbst_am, w.willkommen_am) > ${jetzt}::timestamptz - ${V.netzStunden}::int * INTERVAL '1 hour') AS unterwegs
      FROM s
      LEFT JOIN fiaon_pruef_erinnerung e ON e.angebot_id = s.id
      LEFT JOIN LATERAL (SELECT lw.anfrage_id, lw.firma_id, lw.stopp_am, lw.selbst_am, lw.willkommen_am FROM fiaon_lead_weg lw
                          WHERE lw.selbst_angebot_id = s.id ORDER BY lw.anfrage_id DESC LIMIT 1) w ON TRUE
     WHERE ${!f}
        OR (${email} <> '' AND (s.email = ${email} OR LOWER(TRIM(COALESCE(e.an, ''))) = ${email}))
        OR (${nummer} <> '' AND RIGHT(s.tel, 9) = ${nummer})
        OR (${anfrageId}::int IS NOT NULL AND (e.anfrage_id = ${anfrageId}::int
             OR s.id IN (SELECT lw2.selbst_angebot_id FROM fiaon_lead_weg lw2 WHERE lw2.anfrage_id = ${anfrageId}::int AND lw2.selbst_angebot_id IS NOT NULL)))
        OR (${personId}::int IS NOT NULL AND s.person_id = ${personId}::int)
     ORDER BY s.id DESC`) as any[];
  return zeilen.filter((z) => z.vorbehalt === "true" && z.anfrage_erst !== "true").map((z) => {
    const l = an ? pruefungLaeuftBis({
      status: String(z.status), gueltigBis: z.bis ?? null, plan: z.plan_da ? { gestoppt: !!z.plan_gestoppt, verlaengert: !!z.verlaengert } : null, unterwegs: !!z.unterwegs,
    }, heute, ERINNERUNG_VORGABE.wiederHoechstens) : { laeuft: false, bis: null };
    return {
      id: Number(z.id), ref: String(z.angebot_ref), status: String(z.status), bis: z.bis ?? null, email: String(z.email || z.plan_an || ""), tel9: tel9(z.tel),
      personId: z.person_id ? Number(z.person_id) : null, anfrageId: z.anfrage_id ? Number(z.anfrage_id) : null, firmaId: z.firma_id ? Number(z.firma_id) : null,
      laeuft: l.laeuft, laeuftBis: l.bis, plan: !!z.plan_da,
    };
  });
}

/** `plan` = zu dieser Seite gibt es eine Zeile im Erinnerungsplan (laufend oder gestoppt). */
export interface PruefungZuLead { angebotId: number; ref: string; status: string; laeuft: boolean; bis: string | null; plan: boolean }
/**
 * Die Prüfung EINES Leads: die laufende vor einer gestarteten vor der neuesten anderen. null = er hat keine. Gilt unabhängig vom Schalter
 * (der Aufrufer entscheidet, was er daraus macht). Wirft bei einer Störung.
 */
export async function pruefungZuLead(f: SeitenFrage, opt: { jetzt?: Date; lauf?: Lauf } = {}): Promise<PruefungZuLead | null> {
  const jetzt = opt.jetzt ?? new Date(), heute = berlinTagStunde(jetzt).tag;
  const alle = await seitenLesen({ ...f, gestartet: true }, jetzt, opt.lauf ?? sqlPool);
  const s = alle.find((x) => x.laeuft) ?? alle.find((x) => x.status === "eingereicht") ?? alle.find((x) => x.status === "angenommen")
    ?? alle.find((x) => x.status === "offen" && !!x.bis && x.bis >= heute) ?? alle[0] ?? null;
  if (!s) return null;
  // „offen“ mit einem Tag in der Vergangenheit ist für den Kunden abgelaufen (die Datenbank zieht der Nachtlauf nach).
  const status = s.status === "offen" && s.bis && s.bis < heute ? "abgelaufen" : s.status;
  return { angebotId: s.id, ref: s.ref, status, laeuft: s.laeuft, bis: s.laeuft ? s.laeuftBis : s.bis, plan: s.plan };
}

export interface LaufendePruefungen { jeFirma: Map<number, LaufendePruefung>; jeAngebot: Map<number, LaufendePruefung> }
const keineLaufenden = (): LaufendePruefungen => ({ jeFirma: new Map(), jeAngebot: new Map() });

/** Karten und Anfragen mit einer offenen Aufgabe zu einem Lead — dort wartet jemand auf uns, also bleibt der Lead oben. */
export async function offeneLeadAufgaben(lauf: Lauf, arten: readonly ("anfrage" | "rueckruf" | "antwort")[] = ["anfrage", "rueckruf", "antwort"]): Promise<{ firmen: Set<number>; anfragen: Set<number> }> {
  const zeilen = (await lauf`
    SELECT SPLIT_PART(t.schluessel, ':', 2)::int AS anfrage_id,
           COALESCE(SUBSTRING(COALESCE(t.link, '') FROM '[?&]firma=([0-9]{1,9})')::int, tk.firma_id, w.firma_id) AS firma_id
      FROM fiaon_betreiber_todos t
      LEFT JOIN fiaon_lead_takt tk ON tk.anfrage_id = SPLIT_PART(t.schluessel, ':', 2)::int
      LEFT JOIN fiaon_lead_weg w ON w.anfrage_id = SPLIT_PART(t.schluessel, ':', 2)::int
     WHERE t.status <> 'erledigt' AND t.schluessel ~ ${`^global-(${arten.join("|")}):[0-9]{1,9}$`}`) as any[];
  return { firmen: new Set(zeilen.filter((z) => z.firma_id).map((z) => Number(z.firma_id))), anfragen: new Set(zeilen.map((z) => Number(z.anfrage_id))) };
}

/**
 * Alle laufenden Prüfungen, je Firmen-Karte und je Seite — für die ruhige Gruppe in Dialer, Startseite und Raum Firmen. Dazu die ganz neuen
 * Leads, deren Seite gerade entsteht (`vorbereitung`, höchstens V.netzStunden nach dem Eingang: danach greift das Sicherheitsnetz).
 * Mit dem Schalter AN leer: Dann steht jeder Lead dort, wo er bis 31.12.2026 stand. Wirft bei einer Störung.
 */
export async function pruefungenLesen(opt: { jetzt?: Date; lauf?: Lauf } = {}): Promise<LaufendePruefungen> {
  const lauf = opt.lauf ?? sqlPool, jetzt = opt.jetzt ?? new Date();
  const erg = keineLaufenden();
  if (await anrufNeuAn(lauf)) return erg;
  const { erinnerungSchema } = await import("./fiaon-pruef-erinnerung");
  const { leadTaktSchema } = await import("./fiaon-lead-takt");
  await erinnerungSchema(); await leadTaktSchema(lauf);
  const [seiten, aufgaben, frisch] = await Promise.all([
    seitenLesen(null, jetzt, lauf).then((s) => s.filter((x) => x.laeuft)),
    offeneLeadAufgaben(lauf),
    lauf`
      SELECT tk.anfrage_id, COALESCE(tk.firma_id, w.firma_id) AS firma_id FROM fiaon_lead_takt tk LEFT JOIN fiaon_lead_weg w ON w.anfrage_id = tk.anfrage_id
       WHERE tk.ohne_anruf_am > ${jetzt}::timestamptz - ${V.netzStunden}::int * INTERVAL '1 hour' AND tk.anruf_ab IS NULL AND tk.abgesagt_am IS NULL
         AND w.stopp_am IS NULL AND w.selbst_angebot_id IS NULL AND COALESCE(tk.firma_id, w.firma_id) IS NOT NULL` as unknown as Promise<any[]>,
  ]);
  // Office-Prüfungen tragen die Karte nicht immer an der Plan-Zeile: dann über Person oder E-Mail.
  const ohne = seiten.filter((s) => !s.firmaId && (s.email || s.personId));
  if (ohne.length) {
    const karten = (await lauf`
      SELECT id, person_id, LOWER(TRIM(COALESCE(email, ''))) AS email FROM fiaon_firmen_leads
       WHERE LOWER(TRIM(COALESCE(email, ''))) = ANY(${ohne.map((s) => s.email).filter(Boolean)}::text[]) OR person_id = ANY(${ohne.map((s) => s.personId ?? 0)}::int[])
       ORDER BY id`) as any[];
    for (const s of ohne) {
      const k = karten.find((x) => s.personId && Number(x.person_id) === s.personId) ?? karten.find((x) => s.email && x.email === s.email);
      if (k) s.firmaId = Number(k.id);
    }
  }
  for (const s of seiten) {
    const l: LaufendePruefung = {
      anfrageId: s.anfrageId, angebotId: s.id, ref: s.ref, bis: s.laeuftBis, vorbereitung: false,
      hilfe: (!!s.firmaId && aufgaben.firmen.has(s.firmaId)) || (!!s.anfrageId && aufgaben.anfragen.has(s.anfrageId)),
    };
    erg.jeAngebot.set(s.id, l);
    const da = s.firmaId ? erg.jeFirma.get(s.firmaId) : undefined;
    if (s.firmaId && (!da || String(l.bis ?? "") > String(da.bis ?? ""))) erg.jeFirma.set(s.firmaId, l);
  }
  for (const r of frisch) {
    const firmaId = Number(r.firma_id), anfrageId = Number(r.anfrage_id);
    if (!erg.jeFirma.has(firmaId)) erg.jeFirma.set(firmaId, { anfrageId, angebotId: null, ref: null, bis: null, vorbereitung: true, hilfe: aufgaben.firmen.has(firmaId) || aufgaben.anfragen.has(anfrageId) });
  }
  return erg;
}
/**
 * Dasselbe für Seiten, die nie warten dürfen (Dialer, Startseite, Raum Firmen): nach vier Sekunden ohne Antwort ein Fehler. Der Aufrufer nennt die
 * Lücke beim Namen, und jeder Lead steht dann dort, wo er ohne E-692 stünde — sichtbar statt verschwunden.
 */
export const pruefungenMitFrist = (opt: { jetzt?: Date; lauf?: Lauf } = {}): Promise<LaufendePruefungen> => mitFrist(pruefungenLesen(opt), WEICHE_FRIST_MS);

/** Die Karten der ruhigen Gruppe (Raum Firmen › „Jetzt dran“). Wirft nie: Eine Störung heißt „niemand ruhig“, dann steht jeder Lead wie bisher da. */
export async function ruhigeFirmen(lauf: Lauf = sqlPool): Promise<number[]> {
  try {
    const { jeFirma } = await pruefungenMitFrist({ lauf });
    return Array.from(jeFirma.entries()).filter(([, p]) => istRuhig(p)).map(([id]) => id);
  } catch (e) { console.error("[LEAD-OHNE-ANRUF] laufende Prüfungen nicht lesbar:", kurz(e)); return []; }
}

/** Die ruhige Prüfung EINER Karte (Stand-Leiste) — null = keine, oder es wartet jemand auf uns. Wirft bei einer Störung. */
export async function ruhigePruefungDerFirma(firmaId: number, lauf: Lauf = sqlPool, jetzt: Date = new Date()): Promise<LaufendePruefung | null> {
  const p = (await pruefungenLesen({ jetzt, lauf })).jeFirma.get(firmaId) ?? null;
  return istRuhig(p) ? p : null;
}

/** Seine letzte Bitte um einen Anruf über seinen Link, mit der Wunschzeit in seinen Worten (Stand-Leiste). Null = keine, oder gerade nicht lesbar. */
export async function rueckrufBitte(firmaId: number, lauf: Lauf = sqlPool): Promise<RufWunsch | null> {
  const [z] = (await lauf`
    SELECT created_at, notiz FROM fiaon_firmen_log
     WHERE firma_id = ${firmaId} AND art = 'global' AND ergebnis = 'rueckruf' ORDER BY created_at DESC, id DESC LIMIT 1`.catch(() => [])) as any[];
  return z ? rufWunschOffen({ bitteAm: new Date(z.created_at).toISOString(), bitte: z.notiz ?? null, wegAm: null, weg: null }, 0) : null;
}

/** Wie steht es um die Prüfung dieses Leads (Übersicht um 18:30, Wächter)? Wirft nie: Eine Störung heißt „keine“, dann fällt er auf. */
export async function pruefStandLesen(l: { anfrageId: number; email: string; telefon: string }, lauf: Lauf = sqlPool, jetzt: Date = new Date()): Promise<LeadPruefStand> {
  try {
    const p = await pruefungZuLead({ anfrageId: l.anfrageId, email: l.email, telefon: l.telefon }, { lauf, jetzt });
    // E-695: Eine offene Seite, an die ihn niemand erinnert, läuft nicht. Vorher stand hier „läuft“, und der Lead fiel nirgends auf.
    if (p && (p.laeuft || (p.status === "offen" && p.plan))) return "laeuft";
    if (p && (p.status === "eingereicht" || p.status === "angenommen")) return "gestartet";
    const [t] = (await lauf`SELECT ohne_anruf_am, anruf_ab, t1_grund FROM fiaon_lead_takt WHERE anfrage_id = ${l.anfrageId}`) as any[];
    if (!t?.ohne_anruf_am || t.anruf_ab) return "keine";
    if (String(t.t1_grund ?? "") === OHNE_ANRUF_GRUND_WA) return "whatsapp";
    return jetzt.getTime() - new Date(t.ohne_anruf_am).getTime() < V.netzStunden * STUNDE_MS ? "vorbereitung" : "keine";
  } catch (e) { console.error(`[LEAD-OHNE-ANRUF] Prüfung zu #${l.anfrageId} nicht lesbar:`, kurz(e)); return "keine"; }
}

/** Die drei Aufgaben-Schlüssel eines Leads (Anruf-Aufgabe, Rückruf der Vertretung, Antwort des Leads). */
const leadSchluessel = (anfrageId: number): string[] => [`global-anfrage:${anfrageId}`, `global-rueckruf:${anfrageId}`, `global-antwort:${anfrageId}`];

/** Gibt (oder gab) es zu diesem Lead eine Aufgabe? Für die Übersicht. Wirft nie: Eine Störung heißt „ja, offen“ — dann steht er wie bisher da. */
export async function leadAufgabenStand(anfrageId: number, lauf: Lauf = sqlPool): Promise<{ aufgabeOffen: boolean; aufgabeJe: boolean }> {
  try {
    const zeilen = (await lauf`SELECT status FROM fiaon_betreiber_todos WHERE schluessel = ANY(${leadSchluessel(anfrageId)})`) as any[];
    return { aufgabeOffen: zeilen.some((z) => z.status !== "erledigt"), aufgabeJe: zeilen.length > 0 };
  } catch (e) { console.error(`[LEAD-OHNE-ANRUF] Aufgaben zu #${anfrageId}:`, kurz(e)); return { aufgabeOffen: true, aufgabeJe: true }; }
}

/**
 * Neue Leads der letzten drei Tage, um die sich niemand kümmert: keine Prüfung (oder eine offene ohne Erinnerungsplan, E-695), nie eine Aufgabe,
 * kein Gespräch, kein Anruf. Eine Stunde länger als das Sicherheitsnetz — was es auffängt, ist hier schon versorgt. Schalter AN = leer. Wirft bei einer Störung.
 */
export async function leadsOhneWeg(jetzt: Date = new Date(), lauf: Lauf = sqlPool): Promise<number[]> {
  if (await anrufNeuAn(lauf)) return [];
  const T = await import("./fiaon-lead-takt");
  await T.leadTaktSchema(lauf);
  const { ab } = await T.taktEinstellungen(lauf);
  const zeilen = (await lauf`
    SELECT a.id FROM fiaon_anfragen a LEFT JOIN fiaon_lead_takt tk ON tk.anfrage_id = a.id LEFT JOIN fiaon_lead_weg w ON w.anfrage_id = a.id
     WHERE a.art = 'global' AND NOT COALESCE(a.ist_test, FALSE) AND COALESCE(a.status, 'neu') IN ('neu', 'in_arbeit')
       AND a.created_at <= ${jetzt}::timestamptz - ${V.netzStunden + 1}::int * INTERVAL '1 hour' AND a.created_at > ${jetzt}::timestamptz - INTERVAL '3 days'
       AND a.created_at >= ${ab ?? new Date(0).toISOString()}::timestamptz AND tk.abgesagt_am IS NULL
       AND (w.selbst_angebot_id IS NULL OR NOT EXISTS (SELECT 1 FROM fiaon_pruef_erinnerung e WHERE e.angebot_id = w.selbst_angebot_id))
       AND NOT EXISTS (SELECT 1 FROM fiaon_betreiber_todos t WHERE t.schluessel IN ('global-anfrage:' || a.id, 'global-rueckruf:' || a.id, 'global-antwort:' || a.id))
     ORDER BY a.id DESC LIMIT 20`) as any[];
  const ohne: number[] = [];
  for (const z of zeilen) {
    const l = await T.taktLageLesen(Number(z.id), lauf);
    if (!l || l.terminGebucht || l.gefuehrt || l.anrufeN > 0 || l.selbst || l.abgesagt || (!!l.firmaStatus && (STAND_ABSCHLUSS as readonly string[]).includes(l.firmaStatus))) continue;
    if (await T.kontaktGesperrt(l, lauf)) continue;
    if ((await pruefStandLesen(l, lauf, jetzt)) === "keine") ohne.push(l.anfrageId);
  }
  return ohne;
}

// ═══════════════════════════════════════════════════════════════════════════
// 3. DIE WEICHE AM EINGANG
// ═══════════════════════════════════════════════════════════════════════════
const WEICHE_FRIST_MS = 4_000;
async function mitFrist<T>(arbeit: Promise<T>, ms: number): Promise<T> {
  let uhr: ReturnType<typeof setTimeout> | undefined;
  arbeit.catch(() => {}); // Kommt der Fehler erst nach der Frist, hört ihm niemand mehr zu.
  try {
    return await Promise.race([arbeit, new Promise<never>((_, nein) => { uhr = setTimeout(() => nein(new Error(`keine Antwort nach ${ms / 1000} Sekunden`)), ms); })]);
  } finally { if (uhr) clearTimeout(uhr); }
}

export interface EingangEin {
  kanal: EingangsLage["kanal"]; empfehlung: boolean; wunschzeit: string | null;
  name: string; email: string; telefon: string; land: string | null; sprache: "de" | "en";
  antworten: readonly LeadAntwort[]; metaWeg: string | null; metaErstellt: string | null;
}
async function eingangsLageLesen(e: EingangEin, lauf: Lauf): Promise<EingangsLage> {
  const l: EingangsLage = {
    anrufNeuAn: await anrufNeuAn(lauf), empfehlung: e.empfehlung, wunschzeit: !!String(e.wunschzeit ?? "").trim(), kanal: e.kanal,
    pruefungLaeuft: false, seite: { ja: false, grund: "nicht geprüft" }, dach: false, maraAn: false,
  };
  if (l.anrufNeuAn || l.empfehlung || l.wunschzeit || l.kanal === "website") return l; // steht schon fest, keine weitere Abfrage
  l.pruefungLaeuft = (await seitenLesen({ email: e.email, telefon: e.telefon }, new Date(), lauf)).some((s) => s.laeuft);
  if (l.pruefungLaeuft) return l;
  if (l.kanal === "whatsapp") {
    l.dach = ["DE", "AT", "CH"].includes(String(e.land ?? "").trim().toUpperCase());
    l.maraAn = l.dach && await (await import("./fiaon-mara-business")).mbAn(lauf);
    return l;
  }
  l.seite = await (await import("./fiaon-lead-selbst-pruefung")).selbstSeiteMoeglich({
    name: e.name, email: e.email, telefon: e.telefon, land: e.land, sprache: e.sprache, antworten: e.antworten, metaWeg: e.metaWeg, metaErstellt: e.metaErstellt,
  }, lauf);
  return l;
}
/** Prüfung oder Anruf? Wirft nie und wartet nie lange: Eine Störung heißt „Anruf-Aufgabe, wie bisher“ — so geht kein Lead verloren. */
export async function eingangsWegLesen(e: EingangEin, lauf: Lauf = sqlPool, fristMs: number = WEICHE_FRIST_MS): Promise<EingangsWeg> {
  try { return eingangsWeg(await mitFrist(eingangsLageLesen(e, lauf), fristMs)); }
  catch (err) { console.error("[LEAD-OHNE-ANRUF] Weiche am Eingang:", kurz(err)); return { weg: "anruf", grund: `Störung beim Prüfen: ${kurz(err).slice(0, 120)}` }; }
}

/** Die Takt-Zeile „kein Anruf nötig“. Aus dem Eingang angestoßen, nie abgewartet; fehlt sie, holt der Lauf lead_takt sie nach. Wirft nie. */
export async function ohneAnrufVermerken(anfrageId: number, firmaId: number | null, art: OhneAnrufArt, lauf: Lauf = sqlPool): Promise<void> {
  try {
    await (await import("./fiaon-lead-takt")).leadTaktSchema(lauf);
    await lauf`
      INSERT INTO fiaon_lead_takt (anfrage_id, firma_id, eingang_am, t1_status, t1_grund, ohne_anruf_am)
      SELECT a.id, ${firmaId}::int, a.created_at, 'nicht_noetig', ${ohneAnrufGrund(art)}, NOW() FROM fiaon_anfragen a WHERE a.id = ${anfrageId}
      ON CONFLICT (anfrage_id) DO UPDATE SET firma_id = COALESCE(fiaon_lead_takt.firma_id, EXCLUDED.firma_id), t1_status = EXCLUDED.t1_status,
             t1_grund = EXCLUDED.t1_grund, ohne_anruf_am = COALESCE(fiaon_lead_takt.ohne_anruf_am, EXCLUDED.ohne_anruf_am), updated_at = NOW()
       WHERE COALESCE(fiaon_lead_takt.t1_status, 'nicht_noetig') = 'nicht_noetig' AND fiaon_lead_takt.anruf_ab IS NULL`;
  } catch (e) { console.error(`[LEAD-OHNE-ANRUF] Vermerk zu #${anfrageId}:`, kurz(e)); }
}

// ═══════════════════════════════════════════════════════════════════════════
// 4. DOCH EIN ANRUF
// ═══════════════════════════════════════════════════════════════════════════
/**
 * Die Uhr der Erinnerungen (15/60/120) beginnt JETZT, nicht beim Eingang: Ein Lead, der am dritten Tag um einen Rückruf bittet, wartet nicht
 * seit drei Tagen. `meldung`: „t1“ = die Lead-Meldung geht noch hinaus; „auftrag“ = die Person hat die Meldung schon als Auftrag-Mail.
 * `ab`: seine Wunschzeit, sonst jetzt. Nur für Leads, die ohne Anruf begonnen haben, und nur einmal. Wirft nie.
 */
export async function anrufUhrStarten(anfrageId: number, meldung: "t1" | "auftrag", opt: { ab?: Date | null; lauf?: Lauf } = {}): Promise<boolean> {
  const lauf = opt.lauf ?? sqlPool, ab = opt.ab && opt.ab.getTime() > Date.now() ? opt.ab : new Date();
  try {
    await (await import("./fiaon-lead-takt")).leadTaktSchema(lauf);
    const r = (await lauf`
      UPDATE fiaon_lead_takt SET anruf_ab = ${ab}, t1_status = ${meldung === "t1" ? null : "auftrag"}::text, t1_versuche = 0, t1_laeuft = NULL,
             t1_grund = ${meldung === "t1" ? null : "Meldung ging als Auftrag-Mail (E-692)"}::text, geoeffnet_am = NULL, geoeffnet_von = NULL,
             e15_am = NULL, e60_am = NULL, e120_am = NULL, vertretung_am = NULL, vertretung_name = NULL, updated_at = NOW()
       WHERE anfrage_id = ${anfrageId} AND ohne_anruf_am IS NOT NULL AND anruf_ab IS NULL AND COALESCE(t1_status, 'nicht_noetig') = 'nicht_noetig'
      RETURNING anfrage_id`) as any[];
    return r.length > 0;
  } catch (e) { console.error(`[LEAD-OHNE-ANRUF] Uhr zu #${anfrageId}:`, kurz(e)); return false; }
}

/**
 * Seine Karte rückt in „Jetzt dran“ nach vorn (Wiedervorlage heute), wie früher bei jeder neuen Anfrage. Ein zugesagter Rückruf mit Uhrzeit, ein
 * gebuchtes Gespräch und „kein Interesse“ bleiben, wie sie sind; mit `nurOhneTag` auch ein Tag, den jemand aus dem Team gesetzt hat. Wirft nie.
 */
export async function karteNachVorn(firmaId: number | null, opt: { nurOhneTag?: boolean; lauf?: Lauf } = {}): Promise<void> {
  if (!firmaId) return;
  const lauf = opt.lauf ?? sqlPool, heute = berlinTagStunde(new Date()).tag;
  await lauf`
    UPDATE fiaon_firmen_leads SET status = 'wiedervorlage', wiedervorlage = ${heute}::date, updated_at = NOW()
     WHERE id = ${firmaId} AND status IN ('neu', 'in_arbeit', 'wiedervorlage') AND rueckruf_um IS NULL
       AND (wiedervorlage IS NULL OR (NOT ${!!opt.nurOhneTag} AND wiedervorlage > ${heute}::date))`.catch((e) => console.error(`[LEAD-OHNE-ANRUF] Karte ${firmaId} nach vorn:`, kurz(e)));
}

/**
 * Die Anruf-Aufgabe zu einer Anfrage, die ohne begonnen hat — derselbe Schlüssel wie am Eingang (global-anfrage:<id>), also nie doppelt.
 * Gibt es sie schon (auch erledigt), bleibt alles, wie es ist; mit `wiederOeffnen` geht eine erledigte wieder auf (er bittet neu um einen
 * Anruf). true = angelegt oder wieder offen. Wirft bei einer Störung.
 */
export async function anrufAufgabeSichern(e: { anfrageId: number; firmaId: number | null; titel: string; text: string; anlass: string; meldung: "t1" | "auftrag"; ab?: Date | null; wiederOeffnen?: boolean }, lauf: Lauf = sqlPool): Promise<boolean> {
  const [da] = (await lauf`SELECT id, status FROM fiaon_betreiber_todos WHERE schluessel = ${`global-anfrage:${e.anfrageId}`} LIMIT 1`) as any[];
  if (da && !(e.wiederOeffnen && String(da.status) === "erledigt")) return false;
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  const { globalZustaendig, leadMeldungFuerEingang } = await import("./fiaon-global-termin");
  const { leadAuftragMeldung } = await import("./fiaon-lead-takt");
  const { berlinToday } = await import("./fiaon-time");
  const wer = await globalZustaendig().catch(() => null);
  const erg = await auftragFuerKunden({
    personId: null, ref: null, titel: e.titel, text: e.text, faelligAm: berlinToday(), dringend: true, schluessel: `global-anfrage:${e.anfrageId}`,
    bereich: "sonstiges", quelle: "global", autorName: "FIAON Global", link: e.firmaId ? `/agent/firmen?firma=${e.firmaId}` : "/agent/firmen",
    agentId: wer?.id ?? null, anlageText: e.anlass, meldung: e.meldung === "t1" ? await leadMeldungFuerEingang() : await leadAuftragMeldung(lauf),
  });
  if (!erg?.id) throw new Error("Aufgabe nicht angelegt");
  if (erg.agentId) await lauf`UPDATE fiaon_anfragen SET zustaendig_agent_id = COALESCE(zustaendig_agent_id, ${erg.agentId}) WHERE id = ${e.anfrageId}`.catch(() => {});
  await anrufUhrStarten(e.anfrageId, e.meldung, { ab: e.ab ?? null, lauf });
  await karteNachVorn(e.firmaId, { lauf });
  return true;
}

/**
 * Statt der Prüf-Mail geht doch die Willkommens-Mail hinaus (Tagesgrenze, Störung, Angaben passen nicht): Dann gibt es die Anruf-Aufgabe wie
 * bisher. willkommenSenden ruft das direkt VOR dem Versand — kündigt die Mail einen Anruf an, steht die Aufgabe schon. Wirft nie.
 */
export async function willkommenStattPruefung(l: { anfrageId: number; firmaId: number | null; firma: string; name: string; telefon: string; email: string; versprichtAnruf: boolean }, grund: string | null, lauf: Lauf = sqlPool): Promise<boolean> {
  try {
    // Läuft schon eine Prüfung (z. B. aus dem Office) und kündigt die Mail keinen Anruf an, braucht es keinen.
    if (!l.versprichtAnruf && !(await anrufNeuAn(lauf)) && (await pruefungZuLead({ anfrageId: l.anfrageId, email: l.email, telefon: l.telefon }, { lauf }))?.laeuft) return false;
    const [schon] = (await lauf`
      SELECT 1 AS ja FROM fiaon_betreiber_todos WHERE schluessel = ANY(${leadSchluessel(l.anfrageId)}) LIMIT 1`) as any[];
    if (schon) return false;
    const { leadCockpitZeile } = await import("./fiaon-global-lead-post");
    const anzeige = leadAnzeigeName(l.firma, l.name);
    const neu = await anrufAufgabeSichern({
      anfrageId: l.anfrageId, firmaId: l.firmaId, titel: `FIAON Global: ${anzeige} bittet um einen Anruf`, meldung: "t1",
      text: [
        `Anfrage #${l.anfrageId} — der Lead bekommt die Willkommens-Mail, keine eigene Prüfungsseite${grund ? ` (${grund})` : ""}.`,
        `Telefon: ${l.telefon || "—"} · E-Mail: ${l.email || "—"}`,
        "Bitte heute anrufen und ihn in seine Prüfung führen. Das Ergebnis hältst du im Firmen-Cockpit fest.",
      ].join("\n"),
      anlass: "Anfrage zu FIAON Global: keine eigene Prüfungsseite, deshalb der Anruf (E-692).",
    }, lauf);
    if (neu) await leadCockpitZeile(l.firmaId, "anruf_noetig", `Doch ein Anruf: Der Lead bekommt keine eigene Prüfungsseite${grund ? ` (${grund})` : ""}. Die Aufgabe steht.`, lauf);
    return neu;
  } catch (e) { console.error(`[LEAD-OHNE-ANRUF] Aufgabe zum Willkommen #${l.anfrageId}:`, kurz(e)); return false; }
}

/** Der Lead sagt Mara, dass er lieber telefoniert (wegSetzen). Im alten Ablauf steht die Aufgabe schon. Wirft bei einer Störung. */
export async function telefonWunsch(anfrageId: number, firmaId: number | null, lauf: Lauf = sqlPool): Promise<boolean> {
  if (await anrufNeuAn(lauf)) return false;
  const l = await (await import("./fiaon-lead-takt")).taktLageLesen(anfrageId, lauf);
  if (!l || l.istTest || l.status === "privat" || l.terminGebucht) return false;
  return anrufAufgabeSichern({
    anfrageId, firmaId: l.firmaId ?? firmaId, titel: `FIAON Global: ${leadAnzeigeName(l.firmaRoh, l.name)} möchte telefonieren`, meldung: "auftrag", wiederOeffnen: true,
    text: [
      `Der Lead hat auf WhatsApp gesagt, dass er lieber telefoniert (Anfrage #${anfrageId}).`,
      `Telefon: ${l.telefon || "—"} · E-Mail: ${l.email || "—"}`,
      "Bitte heute anrufen und ihm durch seine Prüfung helfen. Bucht er mit Mara ein Gespräch, schließt sich diese Aufgabe von selbst.",
    ].join("\n"),
    anlass: "Der Lead möchte telefonieren (WhatsApp mit Mara, E-692).",
  }, lauf);
}

/**
 * Ein Gespräch wurde abgesagt: Läuft die Prüfung dieses Leads weiter, braucht es keinen Anruf und kein neues Gespräch — null = wie bisher
 * (Schalter AN, keine laufende Prüfung, Störung). Wirft nie.
 */
export async function pruefungNachAbsage(e: { terminId?: number; anfrageId?: number | null; email?: string | null; telefon?: string | null; personId?: number | null }, lauf: Lauf = sqlPool): Promise<{ ref: string; satz: string } | null> {
  try {
    if (await anrufNeuAn(lauf)) return null;
    const [t] = e.terminId ? (await lauf`
      SELECT p.id AS person_id, p.primary_email AS email, p.primary_phone AS telefon, g.anfrage_id
        FROM fiaon_termine t JOIN fiaon_persons p ON p.id = t.person_id LEFT JOIN fiaon_lead_gespraech g ON g.termin_id = t.id
       WHERE t.id = ${e.terminId} ORDER BY g.anfrage_id DESC NULLS LAST LIMIT 1`) as any[] : [];
    const p = await pruefungZuLead({
      anfrageId: e.anfrageId ?? (t?.anfrage_id ? Number(t.anfrage_id) : null), email: e.email ?? t?.email ?? null, telefon: e.telefon ?? t?.telefon ?? null,
      personId: e.personId ?? (t?.person_id ? Number(t.person_id) : null),
    }, { lauf });
    return p?.laeuft ? { ref: p.ref, satz: absageSatz(p.bis) } : null;
  } catch (err) { console.error("[LEAD-OHNE-ANRUF] Prüfung nach einer Absage:", kurz(err)); return null; }
}

/** Steht zu diesem Lead eine Anruf-Aufgabe? Ein Satz für Alarme und Meldungen. Wirft bei einer Störung. */
export async function aufgabenSatz(anfrageId: number, lauf: Lauf = sqlPool): Promise<string> {
  const [t] = (await lauf`SELECT 1 AS ja FROM fiaon_betreiber_todos WHERE schluessel = ${`global-anfrage:${anfrageId}`} AND status <> 'erledigt' LIMIT 1`) as any[];
  return t ? "Daniels Anruf-Auftrag steht trotzdem." : "Eine Anruf-Aufgabe gibt es nicht. Erreicht ihn in drei Stunden nichts von uns, entsteht sie von selbst.";
}

// ═══════════════════════════════════════════════════════════════════════════
// 5. DAS SICHERHEITSNETZ (im Lauf lead_takt, nur Mo–Fr 9–18 Uhr — der Aufrufer prüft die Dienstzeit)
// ═══════════════════════════════════════════════════════════════════════════
/** So weit schaut das Netz zurück: länger als jedes Feiertags-Wochenende, damit ein Lead vom Vorabend nicht aus dem Blick fällt. */
export const NETZ_TAGE = 7;
/** Mails, die einem Lead seine Prüfung oder unser Willkommen bringen (dazu die Erinnerungen und die Info-Mail aus dem Cockpit). */
const KONTAKT_MAILS = ["global_lead_pruefmail", "global_lead_willkommen", "global_lead_nachfass", "global_pruefmail_office", "global_pruef_erinnerung", "global_info"];

/**
 * Wen haben wir nicht erreicht? Neue Leads ohne jede Aufgabe, deren Eingang mindestens V.netzStunden her ist: kein Termin, keine Mail, kein
 * WhatsApp, die Prüfungsseite nie geöffnet — oder die Mail kam zurück, oder er hat seine Seite offen und es läuft keine Erinnerung dazu (E-695).
 * Einmal je Lead (netz_am), derselbe Aufgaben-Schlüssel wie am Eingang.
 * Gibt die Zahl der neuen Aufgaben zurück. Wirft nie je Lead.
 */
export async function leadNetzLauf(jetzt: Date = new Date(), lauf: Lauf = sqlPool, ab: string | null = null): Promise<number> {
  const T = await import("./fiaon-lead-takt");
  await T.leadTaktSchema(lauf);
  const kandidaten = (await lauf`
    SELECT a.id FROM fiaon_anfragen a LEFT JOIN fiaon_lead_takt tk ON tk.anfrage_id = a.id
     WHERE a.art = 'global' AND NOT COALESCE(a.ist_test, FALSE) AND COALESCE(a.status, '') <> 'privat' AND tk.netz_am IS NULL AND tk.abgesagt_am IS NULL
       AND a.created_at <= ${jetzt}::timestamptz - ${V.netzStunden}::int * INTERVAL '1 hour'
       AND a.created_at > ${jetzt}::timestamptz - ${NETZ_TAGE}::int * INTERVAL '1 day' AND a.created_at >= ${ab ?? new Date(0).toISOString()}::timestamptz
       AND NOT EXISTS (SELECT 1 FROM fiaon_betreiber_todos t WHERE t.schluessel IN ('global-anfrage:' || a.id, 'global-rueckruf:' || a.id, 'global-antwort:' || a.id))
     ORDER BY a.created_at LIMIT 40`) as any[];
  let n = 0;
  for (const k of kandidaten) {
    try { if (await netzPruefen(Number(k.id), jetzt, lauf)) n++; }
    catch (e) { console.error(`[LEAD-OHNE-ANRUF] Sicherheitsnetz zu #${k.id}:`, kurz(e)); }
  }
  return n;
}

async function netzPruefen(anfrageId: number, jetzt: Date, lauf: Lauf): Promise<boolean> {
  const T = await import("./fiaon-lead-takt");
  const l = await T.taktLageLesen(anfrageId, lauf);
  if (!l) return false;
  const sperre = await T.kontaktGesperrt(l, lauf);
  if (sperre === T.SPERRE_NICHT_LESBAR) return false; // der nächste Lauf versucht es wieder
  const abschluss = [l.firmaStatus, l.status].find((s) => !!s && (STAND_ABSCHLUSS as readonly string[]).includes(s));
  const ausgenommen = l.istTest ? "Test-Anfrage" : l.status === "privat" ? "Privat-Weg" : sperre ? `Kontakt-Sperre (${sperre})` : l.abgesagt ? "schriftlich abgesagt" : abschluss ? `Stand „${abschluss}“` : null;
  const mail = klein(l.email), nummer = tel9(l.telefon);
  const [w] = (await lauf`SELECT willkommen_am, willkommen_grund, selbst_grund, stopp_grund FROM fiaon_lead_weg WHERE anfrage_id = ${anfrageId}`.catch(() => [])) as any[];
  // Auch eine Prüf-Mail zu einer früheren Anfrage zählt: Dann schickt willkommenSenden bewusst keine zweite.
  const [m] = (await lauf`
    SELECT COUNT(*) FILTER (WHERE COALESCE(zustellung, '') NOT IN ('gebounct', 'spam', 'blockiert'))::int AS raus,
           COUNT(*) FILTER (WHERE zustellung IN ('gebounct', 'spam', 'blockiert'))::int AS zurueck
      FROM fiaon_mail_log WHERE ${mail} <> '' AND LOWER(TRIM(COALESCE(empfaenger, ''))) = ${mail} AND status = 'versandt' AND COALESCE(art, 'echt') = 'echt'
       AND event = ANY(${KONTAKT_MAILS}) AND created_at > ${l.eingangAm}::timestamptz - INTERVAL '14 days'`) as any[];
  const [r] = (await lauf`
    SELECT 1 AS ja FROM fiaon_lead_post p JOIN fiaon_anfragen a ON a.id = p.anfrage_id
     WHERE p.art = 'ruecklaeufer' AND (p.anfrage_id = ${anfrageId} OR (${mail} <> '' AND LOWER(TRIM(COALESCE(a.email, ''))) = ${mail})) LIMIT 1`.catch(() => [])) as any[];
  const [wa] = nummer ? (await lauf`
    SELECT 1 AS ja FROM fiaon_whatsapp WHERE RIGHT(REGEXP_REPLACE(COALESCE(nummer, ''), '\\D', '', 'g'), 9) = ${nummer} AND COALESCE(status, '') <> 'fehler'
       AND created_at > ${l.eingangAm}::timestamptz - INTERVAL '1 day' LIMIT 1`) as any[] : [];
  const seiten = await seitenLesen({ anfrageId, email: l.email, telefon: l.telefon, gestartet: true }, jetzt, lauf);
  const [auf] = seiten.length ? (await lauf`
    SELECT 1 AS ja FROM fiaon_global_angebot_aufrufe WHERE angebot_id = ANY(${seiten.map((s) => s.id)}::int[]) AND NOT intern AND NOT roboter LIMIT 1`.catch(() => [])) as any[] : [];
  const gestartet = seiten.some((s) => s.status === "eingereicht" || s.status === "angenommen");
  const urteil = netzUrteil({
    ausgenommen, aufgabe: !!l.auftrag || !!l.rueckruf, gespraech: l.terminGebucht || l.gefuehrt || l.anrufeN > 0 || !!l.selbst,
    mailRaus: !!w?.willkommen_am || Number(m?.raus) > 0, mailZurueck: !!r || Number(m?.zurueck) > 0 || w?.stopp_grund === "unzustellbar",
    whatsapp: !!wa, seiteBekannt: !!auf || gestartet, seiteOhnePlan: !gestartet && seiten.some((s) => s.status === "offen") && !seiten.some((s) => s.laeuft),
  });
  if (!urteil.greift) return false;
  const satz = netzGrundSatz({ art: urteil.art, stunden: Math.max(V.netzStunden, Math.floor((jetzt.getTime() - l.eingangAm.getTime()) / STUNDE_MS)), vermerkt: w?.willkommen_grund ?? w?.selbst_grund ?? null });
  // Erst beanspruchen, dann anlegen: Zwei Läufe zugleich ergeben eine Aufgabe.
  const [frei] = (await lauf`
    INSERT INTO fiaon_lead_takt (anfrage_id, firma_id, eingang_am, t1_status, t1_grund, ohne_anruf_am, netz_am, netz_grund)
    VALUES (${anfrageId}, ${l.firmaId}, ${l.eingangAm}, 'nicht_noetig', 'Sicherheitsnetz (E-692)', NOW(), NOW(), ${satz})
    ON CONFLICT (anfrage_id) DO UPDATE SET netz_am = NOW(), netz_grund = EXCLUDED.netz_grund, ohne_anruf_am = COALESCE(fiaon_lead_takt.ohne_anruf_am, NOW()),
           firma_id = COALESCE(fiaon_lead_takt.firma_id, EXCLUDED.firma_id), updated_at = NOW()
     WHERE fiaon_lead_takt.netz_am IS NULL
    RETURNING anfrage_id`) as any[];
  if (!frei) return false;
  try {
    const neu = await anrufAufgabeSichern({
      anfrageId, firmaId: l.firmaId, titel: netzTitel(leadAnzeigeName(l.firmaRoh, l.name)), meldung: "auftrag",
      text: [satz, `Telefon: ${l.telefon || "—"} · E-Mail: ${l.email || "—"}`, netzBitte(urteil.art)].join("\n"),
      anlass: "Sicherheitsnetz: Unsere Nachrichten erreichen diesen Lead nicht (E-692).",
    }, lauf);
    if (neu) await (await import("./fiaon-global-lead-post")).leadCockpitZeile(l.firmaId, "anruf_noetig", `Kontaktweg klären: ${satz} Die Aufgabe zum Anrufen steht.`, lauf);
    return neu;
  } catch (e) {
    await lauf`UPDATE fiaon_lead_takt SET netz_am = NULL, netz_grund = NULL WHERE anfrage_id = ${anfrageId}`.catch(() => {});
    throw e;
  }
}
