// ═══════════════════════════════════════════════════════════════════════════
// EINE MAIL JE LEAD — DER FADEN JE LEAD UND EMPFÄNGER (E-602 Scheibe 2, 18.12.2026)
//
// Justin (18.12.2026): „Nimm die Visitenkarte mit einer Mail pro Lead.“ Jede Meldung zu einem Lead (neuer Lead,
// Recherche, weitere Anfrage, Buchung, „Termin steht“, Anruf-Karte, Erinnerung, Erledigt, der Lead schreibt …) landet
// je Empfänger in EINEM Gmail-Faden: gleicher Betreff UND In-Reply-To/References auf die erste Mail des Fadens.
//
// ── DER WEG ──────────────────────────────────────────────────────────────
//   Brevo (eigeneMailSenden). Brevos Doku sagt zu `headers` „Standard email headers are not supported“ — im Betrieb
//   kamen In-Reply-To und References aber an (Lead-Dossier 17.12.2026: Kopfzeilen im Original der zweiten Mail, Gmail
//   legte beide in einen Faden; Brevos messageId ist die Message-Id der Mail). Lehnt Brevo sie einmal ab, sendet
//   eigeneMailSenden dieselbe Mail ohne sie (ohneKopfzeilen) — der gleiche Betreff hält den Faden dann allein.
//   Der Gmail-Weg (neueMailSendenMitFaden) bleibt den Mails an Leads vorbehalten: er sendet aus js@, eine interne
//   Meldung käme dann „von Justin an Justin“.
//
// ── DIE REGELN ─────────────────────────────────────────────────────────────
//   · Ein Faden je Lead UND Empfänger (fiaon_lead_mailfaden): Justin, das Team und wer das Gespräch führt, haben je ihren eigenen —
//     eine Message-ID aus Justins Postfach hilft in Daniels Postfach nicht.
//   · Der Lead: die Firma (Cockpit-Karte), sonst die Anfrage, sonst der Termin. Gesucht wird unter ALLEN bekannten
//     Schlüsseln (eine erste Mail ohne Firma und eine spätere mit Firma bleiben im selben Faden).
//   · Der Betreff steht mit der ersten Mail fest („Lead · Name · Firma · heiß“) und bleibt — die Temperatur kommt aus
//     SEINEN Antworten und ändert sich nicht.
//   · Ein Faden von vor E-602 (Dossier-Stamm „Lead: …“, Daniels T1) wird übernommen: gleicher alter Betreff, Kopfzeilen
//     auf die alten IDs — ein laufender Lead zerfällt beim Umschalten nicht in zwei Fäden.
//   · Zwei Meldungen zum selben Lead gleichzeitig: eine Sperrzeile je Lead und Empfänger — die zweite wartet kurz und
//     hängt sich an die erste.
//   · Schalter lead_mail_karte_an (fiaon_settings, Vorgabe AN): „aus“ = der Weg vor E-602 (Text-Mails, alte Fäden).
// Schema: dieselbe DDL hier (leadFadenSchema) — nie im Buchungsweg (dort ohne Schema, eine fehlende Tabelle = ohne Faden).
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import type { EigeneMail } from "./fiaon-brevo";
import { karteMail, karteBetreff, type KartenDaten, type KartenEreignis, type KartenFuer, type KartenMail } from "./fiaon-lead-karte";

type Lauf = typeof sqlPool;

export const LEAD_MAIL_KARTE_SCHLUESSEL = "lead_mail_karte_an";
/** Ein fester Absendername — dann reicht in Gmail ein Filter „von: FIAON Leads“ für das Label „FIAON/Leads“. */
export const LEAD_MAIL_ABSENDER = "FIAON Leads";
/** Höchstens so viele Message-IDs je Faden (die erste bleibt immer). */
const IDS_MAX = 30;

export type Versand = (m: EigeneMail) => Promise<{ ok: boolean; messageId: string | null; grund?: string; ohneKopfzeilen?: boolean }>;

// ═══════════════════════════════════════════════════════════════════════════
// SCHEMA UND SCHALTER
// ═══════════════════════════════════════════════════════════════════════════
let schemaBereit: Promise<void> | null = null;
export function leadFadenSchema(lauf: Lauf = sqlPool): Promise<void> {
  if (!schemaBereit) {
    schemaBereit = (async () => {
      await lauf`
        CREATE TABLE IF NOT EXISTS fiaon_lead_mailfaden (
          lead TEXT NOT NULL,
          an TEXT NOT NULL,
          betreff TEXT NOT NULL,
          erste_id TEXT,
          ids TEXT[] NOT NULL DEFAULT '{}',
          mails INTEGER NOT NULL DEFAULT 0,
          letzte_art TEXT,
          letzte_am TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (lead, an)
        )`;
      // Alle Schlüssel, unter denen der Lead schon gemeldet wurde (Anfrage, später die Firma, der Termin) — ein Faden.
      await lauf`ALTER TABLE fiaon_lead_mailfaden ADD COLUMN IF NOT EXISTS schluessel TEXT[] NOT NULL DEFAULT '{}'`;
      await lauf`CREATE INDEX IF NOT EXISTS fiaon_lead_mailfaden_an_idx ON fiaon_lead_mailfaden (an, created_at)`;
      await lauf`CREATE INDEX IF NOT EXISTS fiaon_lead_mailfaden_schluessel_idx ON fiaon_lead_mailfaden USING GIN (schluessel)`;
      // Die Sperrzeilen teilen wir mit dem Dossier (fiaon_lead_dossier_sperre) — dieselbe DDL wie dort.
      await lauf`CREATE TABLE IF NOT EXISTS fiaon_lead_dossier_sperre (schluessel TEXT PRIMARY KEY, bis TIMESTAMPTZ NOT NULL, wer TEXT)`;
    })().catch((e) => { schemaBereit = null; throw e; });
  }
  return schemaBereit;
}

const istAus = (v: unknown) => /^(0|aus|false|nein|off)$/i.test(String(v ?? "").trim());

/** Gehen die internen Lead-Mails als Visitenkarte im Faden je Lead (Vorgabe) oder wie vor E-602? */
export async function leadMailKarteAn(lauf: Lauf = sqlPool): Promise<boolean> {
  const [r] = (await lauf`SELECT value FROM fiaon_settings WHERE key = ${LEAD_MAIL_KARTE_SCHLUESSEL}`.catch(() => [])) as any[];
  return !istAus(r?.value);
}

// ═══════════════════════════════════════════════════════════════════════════
// REIN: Schlüssel, Kopfzeilen, Zeile nach dem Versand
// ═══════════════════════════════════════════════════════════════════════════
export interface LeadBezug { firmaId?: number | null; anfrageId?: number | null; terminId?: number | null }

/** Die Schlüssel eines Leads, der beste zuerst (Firma, Anfrage, Termin). Rein. */
export function leadSchluessel(b: LeadBezug): string[] {
  const n = (x: unknown) => (Number.isInteger(Number(x)) && Number(x) > 0 ? Number(x) : null);
  return [n(b.firmaId) && `firma:${n(b.firmaId)}`, n(b.anfrageId) && `anfrage:${n(b.anfrageId)}`, n(b.terminId) && `termin:${n(b.terminId)}`].filter((x): x is string => !!x);
}

export interface FadenZeile { lead: string; an: string; betreff: string; ersteId: string | null; ids: string[]; mails: number }

const gueltigeId = (x: unknown): x is string => /^<[^<>\s]{3,250}>$/.test(String(x ?? ""));

/**
 * Die Kopfzeilen der nächsten Mail: In-Reply-To auf die ERSTE Mail des Fadens, References = die erste und die letzten
 * neun (Gmail fädelt, sobald eine davon in diesem Postfach liegt). null = erste Mail oder keine gültige ID. Rein.
 */
export function fadenKopfzeilen(z: Pick<FadenZeile, "ersteId" | "ids"> | null | undefined): Record<string, string> | null {
  if (!z) return null;
  const ids = (z.ids ?? []).filter(gueltigeId);
  const erste = gueltigeId(z.ersteId) ? z.ersteId : ids[0] ?? null;
  if (!erste) return null;
  const refs = Array.from(new Set([erste, ...ids.slice(-9)]));
  return { "In-Reply-To": erste, References: refs.join(" ") };
}

/** Die Zeile nach einer gesendeten Mail (die erste ID bleibt; höchstens IDS_MAX IDs). Rein. */
export function fadenNachVersand(z: FadenZeile | null, neu: { lead: string; an: string; betreff: string; messageId: string | null }): FadenZeile {
  const id = gueltigeId(neu.messageId) ? neu.messageId : null;
  if (!z) return { lead: neu.lead, an: neu.an, betreff: neu.betreff, ersteId: id, ids: id ? [id] : [], mails: 1 };
  const ids = [...z.ids.filter(gueltigeId), ...(id ? [id] : [])];
  const ersteId = gueltigeId(z.ersteId) ? z.ersteId : ids[0] ?? null;
  const knapp = ids.length > IDS_MAX ? [ids[0], ...ids.slice(-(IDS_MAX - 1))] : ids;
  return { ...z, ersteId, ids: knapp, mails: z.mails + 1 };
}

/** Ein alter Faden (vor E-602) aus Betreff und Kopfzeilen (References) — oder null. Rein. */
export function altFadenAus(stamm: string | null | undefined, kopfzeilen: Record<string, string> | null | undefined): { betreff: string; ids: string[] } | null {
  const betreff = String(stamm ?? "").trim();
  if (!betreff) return null;
  const ids = String(kopfzeilen?.References ?? kopfzeilen?.["In-Reply-To"] ?? "").split(/\s+/).filter(gueltigeId);
  return { betreff, ids };
}

// ═══════════════════════════════════════════════════════════════════════════
// LESEN UND SENDEN
// ═══════════════════════════════════════════════════════════════════════════
/** Der Faden eines Leads bei einem Empfänger — unter allen bekannten Schlüsseln, der älteste zuerst. */
export async function leadFadenLesen(bezug: LeadBezug, an: string, lauf: Lauf = sqlPool): Promise<FadenZeile | null> {
  const schluessel = leadSchluessel(bezug);
  if (!schluessel.length) return null;
  const [r] = (await lauf`
    SELECT lead, an, betreff, erste_id, ids, mails FROM fiaon_lead_mailfaden
     WHERE an = ${an.trim().toLowerCase()} AND (lead = ANY(${schluessel}) OR schluessel && ${schluessel}::text[])
     ORDER BY created_at ASC LIMIT 1`.catch(() => [])) as any[];
  if (!r) return null;
  return { lead: String(r.lead), an: String(r.an), betreff: String(r.betreff), ersteId: r.erste_id ? String(r.erste_id) : null, ids: Array.isArray(r.ids) ? r.ids.map(String) : [], mails: Number(r.mails) || 0 };
}

async function sperreHolen(schluessel: string, lauf: Lauf): Promise<string | null> {
  const { sperreNehmen } = await import("./fiaon-lead-dossier");
  for (let i = 0; i < 40; i++) {
    const wer = await sperreNehmen(schluessel, 60, lauf).catch(() => null);
    if (wer) return wer;
    await new Promise((r) => setTimeout(r, 500));
  }
  return null;
}

export interface KarteSenden {
  lead: LeadBezug;
  an: string;
  name: string;
  /** Antwort-an (Justins Adresse — eine Antwort auf die Meldung landet nie in Maras Postfach). */
  antwortAn: string;
  karte: KartenDaten;
  ereignis: KartenEreignis;
  fuer: KartenFuer;
  /** Der Faden vor E-602 (alter Betreff und Message-IDs) — übernommen, wenn es noch keinen neuen gibt. */
  altFaden?: { betreff: string; ids: string[] } | null;
  versand: Versand;
  lauf?: Lauf;
  jetzt?: Date;
  /** Prüfversand: eigener Betreff, kein Faden. */
  ohneFaden?: { betreff: string } | null;
  /** Buchungsweg: keine Tabellen-Anweisung (fehlt die Tabelle, geht die Mail ohne Faden). */
  ohneSchema?: boolean;
}
export interface KarteGesendet { ok: boolean; messageId: string | null; betreff: string; erste: boolean; grund?: string; ohneKopfzeilen?: boolean; mail: KartenMail }

/**
 * Eine Lead-Mail als Visitenkarte im Faden des Leads bei diesem Empfänger. Liest den Faden, rendert, sendet, merkt sich
 * die Message-ID. Wirft nie — ein Versandfehler kommt als ok:false zurück (der Aufrufer entscheidet über Wiederholungen).
 */
export async function leadKarteSenden(ein: KarteSenden): Promise<KarteGesendet> {
  const lauf = ein.lauf ?? sqlPool;
  const an = String(ein.an ?? "").trim().toLowerCase();
  const schluessel = leadSchluessel(ein.lead);
  const ohne = ein.ohneFaden ?? null;
  if (!ein.ohneSchema && !ohne) await leadFadenSchema(lauf).catch((e) => console.error("[LEAD-FADEN] Schema:", String(e?.message ?? e).slice(0, 160)));
  let sperre: { k: string; wer: string } | null = null;
  try {
    if (!ohne && schluessel.length && !ein.ohneSchema) {
      const k = `faden:${schluessel[0]}:${an}`;
      const wer = await sperreHolen(k, lauf);
      if (wer) sperre = { k, wer };
    }
    let zeile = ohne ? null : await leadFadenLesen(ein.lead, an, lauf);
    // Ein Faden von vor E-602 wird übernommen (alter Betreff, alte IDs) — sonst zerfiele ein laufender Lead.
    if (!zeile && !ohne && ein.altFaden?.betreff && schluessel.length) {
      zeile = { lead: schluessel[0], an, betreff: ein.altFaden.betreff, ersteId: ein.altFaden.ids.find(gueltigeId) ?? null, ids: ein.altFaden.ids.filter(gueltigeId), mails: 0 };
    }
    const erste = !zeile;
    const betreff = ohne ? ohne.betreff : zeile?.betreff ?? karteBetreff(ein.karte);
    const mail = karteMail(ein.karte, { ereignis: ein.ereignis, fuer: ein.fuer, erste, betreff, jetzt: ein.jetzt });
    const kopf = ohne ? null : fadenKopfzeilen(zeile);
    const v = await ein.versand({
      an, name: ein.name, betreff: mail.betreff, text: mail.text, html: mail.html, absenderName: LEAD_MAIL_ABSENDER,
      antwortAn: { email: ein.antwortAn, name: "Justin" }, ...(kopf ? { kopfzeilen: kopf } : {}),
    });
    if (!v.ok) return { ok: false, messageId: null, betreff, erste, grund: v.grund ?? "Versand fehlgeschlagen", mail };
    if (v.ohneKopfzeilen) console.warn(`[LEAD-FADEN] ${schluessel[0] ?? "ohne Lead"} → ${an}: Brevo nahm die Faden-Kopfzeilen nicht — gesendet ohne (der Betreff hält den Faden).`);
    if (!ohne && schluessel.length) {
      const nach = fadenNachVersand(zeile, { lead: zeile?.lead ?? schluessel[0], an, betreff, messageId: v.messageId });
      await lauf`
        INSERT INTO fiaon_lead_mailfaden (lead, an, betreff, erste_id, ids, mails, letzte_art, letzte_am, schluessel)
        VALUES (${nach.lead}, ${an}, ${betreff}, ${nach.ersteId}, ${nach.ids}, ${nach.mails}, ${ein.ereignis.art}, NOW(), ${schluessel})
        ON CONFLICT (lead, an) DO UPDATE SET erste_id = COALESCE(fiaon_lead_mailfaden.erste_id, EXCLUDED.erste_id), ids = EXCLUDED.ids,
               mails = EXCLUDED.mails, letzte_art = EXCLUDED.letzte_art, letzte_am = NOW(), updated_at = NOW(),
               schluessel = ARRAY(SELECT DISTINCT x FROM unnest(fiaon_lead_mailfaden.schluessel || EXCLUDED.schluessel) AS x)`
        .catch((e) => console.error(`[LEAD-FADEN] Faden ${nach.lead} → ${an} nicht gemerkt (die nächste Mail beginnt dann einen neuen):`, String(e?.message ?? e).slice(0, 160)));
    }
    return { ok: true, messageId: v.messageId ?? null, betreff, erste, ohneKopfzeilen: v.ohneKopfzeilen, mail };
  } catch (e) {
    const grund = String((e as Error)?.message ?? e).slice(0, 200);
    return { ok: false, messageId: null, betreff: karteBetreff(ein.karte), erste: true, grund, mail: { betreff: "", vorschau: "", html: "", text: "", links: [] } };
  } finally {
    if (sperre) await import("./fiaon-lead-dossier").then((m) => m.sperreFrei(sperre!.k, sperre!.wer, lauf)).catch(() => {});
  }
}
