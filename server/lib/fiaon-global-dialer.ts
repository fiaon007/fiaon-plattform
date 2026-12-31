// ═══════════════════════════════════════════════════════════════════════════
// E-611 (21.12.2026): LEADS ANRUFEN — DER SERVER HINTER /chef/s/global-anrufen (Lesen und Buchen)
//
// Justin: „Mach mir eine eigene Seite mit Dialer … von den Global Leads, aber so, dass ich genau weiß, was der ehemalige Stand ist.“
//
//   dialerListe(...)          die Reihe: ALLE Global-Karten und dazu die Angebote ohne Karte — jeder genau einmal
//   dialerLead(key, ...)      der EINE Lead mit allem, was bisher war
//   dialerAnruf(callId, ...)  ein Gespräch: Stand der Leitung, Protokoll, Vorschläge der KI, was schon gebucht ist
//   dialerErgebnis(...)       Schnellwahl nach dem Auflegen · dialerUebernehmen(...) „Übernehmen und weiter“
//   dialerLeadErgebnis(...)   dasselbe ohne Anruf über das Softphone · dialerWebsite(...) · dialerEntwurf(...)
//
// WARUM NICHT leadsLesen (fiaon-global-start.ts): Jene Liste gehört dem Vertrieb. Sie lädt „kein Interesse“ und „ungültig“ nie,
// zählt Anrufe nur 60 Tage weit (danach hieße ein Lead „noch nie angerufen“), kennt den Status der Angebote nicht und zählt das
// KI-Protokoll als Anruf. Hier zählt alles ohne Zeitfenster und ohne Protokoll. Die Einteilung selbst (Gruppe, Satz, Reihenfolge)
// steht rein in shared/fiaon-global-dialer.ts — diese Datei füllt nur die Lage.
//
// WAS NIE PASSIERT: keine Mail, keine WhatsApp an den Lead; kein anderer Zuständiger; kein fremder Rückruf gelöscht; nichts am
// offenen Angebot, das dessen updated_at bewegt (unterschreibt der Kunde gerade am Telefon, bekäme er „Bitte neu laden“).
//
// EIN GESPRÄCH, EIN ERGEBNIS: Justins Klick, die KI und die Technik wollen dasselbe Feld. Wer bucht, holt sich zuerst den Anspruch
// (UPDATE … WHERE ergebnis IS NULL RETURNING) — nur einer bekommt ihn. Justins Wahl darf danach berichtigen, was KI oder Technik
// eingetragen haben; die alte Anruf-Zeile wird dabei zur Notiz, damit nie zwei Anrufe für ein Gespräch zählen.
//
// UND EIN SPÄTERES ERGEBNIS SCHLÄGT EIN FRÜHERES: KI und Technik tragen nichts ein, wenn an der Karte seit dem Gespräch schon jemand etwas
// eingetragen hat oder ein neueres Gespräch lief (spaeterSchonEingetragen). Vorher machte eine KI, die erst nach ihrer Pause las, aus Justins
// Nein wieder ein „Interesse“.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinToday, berlinPlusTage, parseBerlinInput } from "./fiaon-time";
import { angebotKontakt, karteZuordnen, telefonSchluessel, angebotArt, ANGEBOT_ART_TEXT, KARTE_NUR_NOTIZ } from "@shared/fiaon-global-backoffice";
import { kapitalCAnfrageWartet } from "@shared/fiaon-global-angebot-kapital-c-anfrage";
import { SELBST_PRUEFUNG_WER } from "@shared/fiaon-lead-selbst-pruefung";
import { rufWunschOffen } from "@shared/fiaon-lead-ohne-anruf";
import { firmaBrauchbar, landAusTelefon, protokollOhneRahmen, PROTOKOLL_WORT } from "@shared/fiaon-global-lead";
import {
  DIALER_GRUPPEN, DIALER_ERGEBNIS_TEXT, DIALER_MAIL_LIEGT, DIALER_TAG_AB_STD, dialerEinordnen, dialerSortieren, dialerGruppenZaehlen, dialerTerminWaehlen, dialerEinstieg, dialerNachtRest, dialerRueckrufPruefen, dialerRuhetag,
  type DialerAnruf, type DialerAngebot, type DialerEreignis, type DialerErgebnis, type DialerKey, type DialerKi, type DialerKiStatus,
  type DialerLage, type DialerLead, type DialerListe, type DialerOffen, type DialerZeile,
} from "@shared/fiaon-global-dialer";
import { istFeiertag } from "@shared/fiaon-feiertage";
import { websiteKandidaten, suchLinks, websiteSauber, hostAus, type WebsiteKandidat } from "@shared/fiaon-lead-website";

type Lauf = typeof sqlPool;
/** Wer handelt — im Chefbüro Justin (chef.agentId, sonst das Gründer-Konto). */
export interface DialerWer { id: number; name: string }
export type DialerErg<T = {}> = ({ ok: true } & T) | { ok: false; status: number; error: string; feld?: string };
const nein = (status: number, error: string, feld?: string) => ({ ok: false as const, status, error, ...(feld ? { feld } : {}) });

// ── Kleine Helfer ───────────────────────────────────────────────────────────
const iso = (v: unknown): string | null => {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};
const ms = (v: unknown): number => { const i = iso(v); return i ? Date.parse(i) : 0; };
const tagText = (v: unknown): string | null => (v instanceof Date ? berlinToday(v) : /^\d{4}-\d{2}-\d{2}/.exec(String(v ?? ""))?.[0] ?? null);
const text = (v: unknown, max = 400): string => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const vorname = (v: unknown): string | null => text(v, 80).split(" ")[0] || null;
const zahl = (v: unknown): number | null => { const n = Number(v); return Number.isInteger(n) && n > 0 ? n : null; };
const zahlen = (l: unknown[]): number[] => Array.from(new Set(l.map(zahl).filter((n): n is number => n !== null)));
const objekt = (v: unknown): Record<string, any> => {
  let o: any = v;
  for (let i = 0; i < 2 && typeof o === "string"; i++) { try { o = JSON.parse(o); } catch { return {}; } }
  return o && typeof o === "object" && !Array.isArray(o) ? o : {};
};
const liste = (v: unknown): any[] => {
  let o: any = v;
  for (let i = 0; i < 2 && typeof o === "string"; i++) { try { o = JSON.parse(o); } catch { return []; } }
  return Array.isArray(o) ? o : [];
};
const tageBis = (tag: string, heute: string): number => Math.round((Date.parse(`${tag}T12:00:00Z`) - Date.parse(`${heute}T12:00:00Z`)) / 86_400_000);
const datumKurz = (tag: string | null): string => (tag ? `${tag.slice(8, 10)}.${tag.slice(5, 7)}.` : "");
const datumLang = (tag: string | null): string => (tag ? `${tag.slice(8, 10)}.${tag.slice(5, 7)}.${tag.slice(0, 4)}` : "");
/** Berliner Wandzeit aus Teilen — nie über toLocaleString (Hausregel). */
function wanduhr(d: Date, zone = "Europe/Berlin"): { tag: string; uhr: string; minuten: number } {
  const t = new Intl.DateTimeFormat("en-GB", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const w = (x: string) => t.find((p) => p.type === x)?.value ?? "00";
  return { tag: `${w("year")}-${w("month")}-${w("day")}`, uhr: `${w("hour")}:${w("minute")}`, minuten: Number(w("hour")) * 60 + Number(w("minute")) };
}

export function dialerKeyLesen(roh: unknown): { key: DialerKey; firmaId: number | null; angebotId: number | null } | null {
  const m = /^([ka])(\d{1,9})$/.exec(String(roh ?? "").trim());
  if (!m || Number(m[2]) <= 0) return null;
  const n = Number(m[2]);
  return m[1] === "k" ? { key: `k${n}`, firmaId: n, angebotId: null } : { key: `a${n}`, firmaId: null, angebotId: n };
}

// ═══════════════════════════════════════════════════════════════════════════
// SCHEMA — dieselbe Tabelle wie Migration 145, hier als Rückfall (Hausmuster: erst prüfen, höchstens 3 s auf die Sperre warten)
// ═══════════════════════════════════════════════════════════════════════════
let bereit: Promise<void> | null = null;
export function dialerBereit(): Promise<void> {
  if (!bereit) {
    bereit = (async () => {
      await sqlPool`
        CREATE TABLE IF NOT EXISTS fiaon_dialer_anruf (
          call_id INTEGER PRIMARY KEY,
          firma_id INTEGER,
          angebot_id INTEGER,
          agent_id INTEGER,
          gruppe TEXT,
          ergebnis TEXT,
          ergebnis_von TEXT,
          ergebnis_am TIMESTAMPTZ,
          ki_status TEXT NOT NULL DEFAULT 'wartet',
          ki_versuche INTEGER NOT NULL DEFAULT 0,
          ki_naechster_am TIMESTAMPTZ,
          ki_grund TEXT,
          ki JSONB,
          ki_am TIMESTAMPTZ,
          erledigt JSONB NOT NULL DEFAULT '[]'::jsonb,
          uebernommen_am TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await sqlPool.begin(async (tx: any) => {
        await tx`SET LOCAL lock_timeout = '3s'`;
        // log_id: die eine Anruf-Zeile im Firmenverlauf, die zu diesem Gespräch gehört. Nur damit lässt sich ein Ergebnis der KI
        // berichtigen, ohne dass zwei Anrufe für ein Gespräch dastehen.
        await tx`ALTER TABLE fiaon_dialer_anruf ADD COLUMN IF NOT EXISTS log_id INTEGER`;
        // Gleich Migration 146: liegt das Gespräch gerade vor Justin, hat er „Später entscheiden“ geklickt, welche Aufträge schloss sein Ergebnis.
        await tx`ALTER TABLE fiaon_dialer_anruf ADD COLUMN IF NOT EXISTS offen_bis TIMESTAMPTZ, ADD COLUMN IF NOT EXISTS spaeter_am TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS auftraege_zu JSONB NOT NULL DEFAULT '[]'::jsonb`;
        await tx`ALTER TABLE fiaon_firmen_leads
          ADD COLUMN IF NOT EXISTS rueckruf_agent_id INTEGER,
          ADD COLUMN IF NOT EXISTS website_stufe TEXT,
          ADD COLUMN IF NOT EXISTS website_quelle TEXT,
          ADD COLUMN IF NOT EXISTS website_am TIMESTAMPTZ`;
      });
      await sqlPool`CREATE INDEX IF NOT EXISTS fiaon_dialer_anruf_ki_idx ON fiaon_dialer_anruf (ki_status, ki_naechster_am)`;
      await sqlPool`CREATE INDEX IF NOT EXISTS fiaon_dialer_anruf_firma_idx ON fiaon_dialer_anruf (firma_id, created_at DESC) WHERE firma_id IS NOT NULL`;
    })().catch((e) => { bereit = null; throw e; });
  }
  return bereit;
}

/**
 * Die Zeile zu einem Dialer-Anruf anlegen — gerufen vom Telefon-Ausweis (server/routes/fiaon-telefonie.ts), sobald der Anruf eine
 * Kennung hat. Ab hier weiß jeder Teil: Dieses Gespräch gehört zu Justins Anrufseite (KI, Aufgaben, Ergebnis). Doppelt gerufen
 * ändert nichts.
 */
export async function dialerAnrufAnlegen(ein: { callId: number; firmaId: number | null; angebotId: number | null; agentId: number; gruppe?: string | null }): Promise<void> {
  const callId = zahl(ein.callId);
  if (!callId) return;
  await dialerBereit();
  const gruppe = DIALER_GRUPPEN.some((g) => g.key === ein.gruppe) ? String(ein.gruppe) : null;
  await sqlPool`
    INSERT INTO fiaon_dialer_anruf (call_id, firma_id, angebot_id, agent_id, gruppe)
    VALUES (${callId}, ${zahl(ein.firmaId)}, ${zahl(ein.angebotId)}, ${zahl(ein.agentId)}, ${gruppe})
    ON CONFLICT (call_id) DO NOTHING`;
}

/**
 * Wartet an dieser Karte noch ein Gespräch auf sein Ergebnis — oder läuft gerade eines? Dann geht keine automatische Nachfass-Mail hinaus
 * (nachfassSenden, fiaon-global-lead-post.ts). Verlangt der Lead, nicht mehr kontaktiert zu werden, wartet sie ohne Frist, bis Justin entschieden hat.
 */
export async function dialerGespraechOffen(firmaId: number, lauf: Lauf = sqlPool): Promise<boolean> {
  const [z] = (await lauf`
    SELECT 1 AS da FROM fiaon_dialer_anruf d JOIN fiaon_calls c ON c.id = d.call_id
     WHERE d.firma_id = ${firmaId} AND d.uebernommen_am IS NULL
       AND (d.ki->>'keinKontakt' = 'true'
         OR (c.status IN ('gewaehlt', 'laeuft') AND c.beginn > NOW() - INTERVAL '75 minutes')
         OR (d.ergebnis IS NULL AND c.status = 'beendet' AND d.created_at > NOW() - INTERVAL '14 days'
             AND NOT EXISTS (SELECT 1 FROM fiaon_firmen_log l WHERE l.firma_id = d.firma_id AND l.art = 'anruf' AND l.created_at >= c.beginn)))
     LIMIT 1`.catch(() => [])) as any[];
  return !!z;
}

// ═══════════════════════════════════════════════════════════════════════════
// DARF DIE KI ALLEIN EINTRAGEN? — der Schalter (fiaon_settings „dialer_ki_allein“, Vorgabe: aus)
//
// Lesen, protokollieren und vorschlagen tut die KI immer. Ein Ergebnis ohne Justins Klick bucht sie erst, wenn er den Schalter auf der Seite
// umlegt — nachdem gemessen ist, wie gut sie echte Gespräche liest.
// ═══════════════════════════════════════════════════════════════════════════
export const KI_ALLEIN_SCHLUESSEL = "dialer_ki_allein";
export async function dialerKiAlleinAn(lauf: Lauf = sqlPool): Promise<boolean> {
  const [z] = (await lauf`SELECT value FROM fiaon_settings WHERE key = ${KI_ALLEIN_SCHLUESSEL}`.catch(() => [])) as any[];
  return String(z?.value ?? "").trim() === "an";
}
export async function dialerEinstellung(body: any): Promise<DialerErg<{ kiAllein: boolean; meldung: string }>> {
  if (typeof body?.kiAllein !== "boolean") return nein(400, "Bitte „an“ oder „aus“ wählen.");
  await sqlPool`
    INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${KI_ALLEIN_SCHLUESSEL}, ${body.kiAllein ? "an" : "aus"}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
  return { ok: true, kiAllein: body.kiAllein, meldung: body.kiAllein ? "Die KI trägt Eindeutiges jetzt allein ein." : "Die KI schlägt nur noch vor." };
}

// ═══════════════════════════════════════════════════════════════════════════
// LESEN: EINE ABFRAGE JE QUELLE, NIE JE LEAD
// ═══════════════════════════════════════════════════════════════════════════
export interface AngebotRoh {
  id: number; ref: string; art: string; status: DialerAngebot["status"]; roherStatus: string; gueltigBis: string | null; erstelltAm: string | null;
  angenommenAm: string | null; personId: number | null; name: string; firma: string | null; email: string | null; telefon: string | null; englisch: boolean;
  kontakte: { am: string; ergebnis: string | null; was: string; wer: string | null; notiz: string | null; rueckrufUm: string | null }[];
  firmaId: number | null; sicher: boolean;
}
/** Eine Zeile der Reihe, bevor sie eingeordnet ist. */
export interface Roh {
  key: DialerKey; firmaId: number | null; angebotId: number | null; personId: number | null; personIds: number[];
  firma: string | null; name: string | null; telefon: string; email: string | null; land: string | null; englisch: boolean;
  temperatur: DialerZeile["temperatur"]; zustaendig: string | null; angebote: AngebotRoh[]; lage: DialerLage;
  /** Der maßgebliche Termin mit Kennung — die Ergebnis-Weiche trägt sein Ergebnis nach. */
  termin: { id: number; personId: number | null; quelle: string; beginn: string; status: string } | null;
  website: { karte: string | null; falsch: string[]; eigeneWorte: string; notizen: string; dossiers: any[]; mails: string[]; firmaRoh: string; ort: string | null };
  anfrageId: number | null;
}
export interface Bestand {
  jetzt: Date; heute: string; zeilen: Roh[]; luecken: string[]; hinweisSatz: string; frei: string; kiAllein: boolean;
  /** Angebot → Karte: Bekam ein Angebot erst nach dem Anruf eine Karte, gehört das Gespräch jetzt dorthin. */
  karteZuAngebot: Map<number, number>;
}

const RUECKRUF_IM_TEXT = "Rückruf vereinbart:";
/** So beginnt eine Anruf-Notiz an einem Angebot ohne Karte — dort gibt es kein Anruf-Protokoll, nur Notizen (siehe notizAmAngebot). */
const ANRUF_NOTIZ = /^Anruf: (Interesse|Termin vereinbart|Kein Interesse|Nicht erreicht|Mailbox|Falsche Nummer)\b/;
const ERGEBNIS_AUS_TEXT = new Map<string, DialerErgebnis>(Object.entries(DIALER_ERGEBNIS_TEXT).map(([k, v]) => [v, k as DialerErgebnis]));
/**
 * Das Ergebnis eines Kontakts am Angebot. Dort gibt es nur vier Wörter (erreicht, nicht erreicht, Rückruf, Sonstiges) — „Mailbox“, „Kein
 * Interesse“ und „Falsche Nummer“ schreibt diese Seite deshalb als „Anruf: …“ in die Notiz und liest sie hier zurück.
 */
function ergebnisAmAngebot(k: { ergebnis: string | null; notiz: string | null }): DialerErgebnis | null {
  const m = ANRUF_NOTIZ.exec(String(k.notiz ?? ""));
  if (m) return ERGEBNIS_AUS_TEXT.get(m[1]) ?? null;
  return k.ergebnis === "nicht_erreicht" ? "nicht_erreicht" : k.ergebnis === "erreicht" || k.ergebnis === "rueckruf" ? "erreicht_interesse" : null;
}
const WEBSITE_FALSCH = "Nicht seine Website: ";
const WEBSITE_JA = "Website bestätigt: ";

/**
 * Zu welcher Karte gehört ein Angebot — NUR ZUM LESEN. Erst die sichere Regel (karteZuordnen, E-554: nur sie entscheidet, wohin
 * angebotKontaktSpeichern schreibt), sonst dieselbe Person, Mail oder dieselben letzten neun Ziffern. Dieselbe Regel wie karteLesend in
 * fiaon-global-start.ts; `sicher` sagt der Ergebnis-Weiche, ob das Angebot die Karte schon mitschreibt.
 */
interface KarteKurz { id: number; personId: number | null; email: string | null; telefon: string | null; updatedAt: string | null }
function karteZumAngebot(a: { personId: number | null; email: string | null; telefon: string | null }, karten: readonly KarteKurz[]): { firmaId: number; sicher: boolean } | null {
  const sicher = karteZuordnen(a, karten);
  if (sicher) return { firmaId: sicher.firmaId, sicher: true };
  const t9 = telefonSchluessel(a.telefon);
  const k = karten.filter((x) => (a.personId != null && x.personId === a.personId) || (!!a.email && x.email === a.email) || (!!t9 && telefonSchluessel(x.telefon) === t9))
    .sort((x, y) => ms(y.updatedAt) - ms(x.updatedAt))[0];
  return k ? { firmaId: k.id, sicher: false } : null;
}

/**
 * Alles, was die Reihe braucht. `nur`: die teuren Quellen nur für diesen einen Lead — die Karten und Angebote kommen trotzdem alle,
 * weil sich nur so sagen lässt, welches Angebot zu welcher Karte gehört.
 */
export async function dialerBestand(opt: { nur?: DialerKey | null; jetzt?: Date } = {}, lauf: Lauf = sqlPool): Promise<Bestand> {
  const jetzt = opt.jetzt ?? new Date();
  const heute = berlinToday(jetzt);
  const luecken: string[] = [];
  // Fällt eine Quelle aus, steht sie beim Namen in der Antwort — eine stille Null läse sich wie „noch nie angerufen“.
  const fehlt = (was: string) => (e: unknown): any[] => {
    console.error(`[DIALER] ${was}:`, String((e as Error)?.message ?? e).slice(0, 200));
    if (!luecken.includes(was)) luecken.push(was);
    return [];
  };

  // ── Welle 1: Karten, Angebote, Sperren, Einstellungen ──
  const [karten, angeboteRoh, sperren, einst] = await Promise.all([
    // Alle Karten, ohne Status-Filter. Mit Absicht keine der neuen Spalten aus E-611: Die Reihe soll auch laden, solange die Migration
    // noch auf ihre Sperre wartet.
    lauf`
      SELECT f.id, f.firma, f.ansprechpartner, f.telefon, LOWER(TRIM(COALESCE(f.email, ''))) AS email, NULLIF(TRIM(COALESCE(f.website, '')), '') AS website,
             f.ort, f.status, f.wiedervorlage::text AS wiedervorlage, f.rueckruf_um, f.person_id, f.global_am, f.created_at, f.updated_at,
             ag.name AS zustaendig_name, p.country AS person_land
        FROM fiaon_firmen_leads f
        LEFT JOIN fiaon_agents ag ON ag.id = f.zustaendig_agent_id
        LEFT JOIN fiaon_persons p ON p.id = f.person_id
       WHERE f.global_am IS NOT NULL OR COALESCE(f.quelle, '') = 'global'
       ORDER BY f.id DESC
       LIMIT 5000` as Promise<any[]>,
    // Alle Angebote ohne Kooperation — auch die abgelaufenen (die zeigt sonst keine Liste) — mit ihren Kontakt-Ergebnissen.
    lauf`
      SELECT a.id, a.angebot_ref, a.fassung, a.status, a.gueltig_bis::text AS gueltig_bis, a.person_id, a.kunde, a.schalter, a.erstellt_von, a.sprache,
             a.created_at, a.angenommen_am, LOWER(TRIM(COALESCE(p.primary_email, ''))) AS person_email, p.primary_phone AS person_telefon,
             (SELECT jsonb_agg(e) FROM jsonb_array_elements(CASE WHEN jsonb_typeof(a.verlauf) = 'array' THEN a.verlauf ELSE '[]'::jsonb END) e WHERE e->>'art' = 'kontakt') AS kontakte,
             EXISTS (SELECT 1 FROM fiaon_global_auftraege g WHERE (g.angebot_id = a.id OR g.ref = a.auftrag_ref) AND g.ist_test_am IS NOT NULL) AS ist_test,
             EXISTS (SELECT 1 FROM fiaon_global_auftraege g WHERE (g.angebot_id = a.id OR g.ref = a.auftrag_ref) AND (g.storniert_am IS NOT NULL OR COALESCE(g.status, '') = 'storniert')) AS storniert
        FROM fiaon_global_angebote a
        LEFT JOIN fiaon_persons p ON p.id = a.person_id
       WHERE a.fassung NOT LIKE 'IA-KOOP%' AND a.status IN ('offen', 'eingereicht', 'angenommen', 'abgelaufen')
       ORDER BY a.id DESC
       LIMIT 2000`.catch(fehlt("die Angebote")) as Promise<any[]>,
    (async () => {
      const { kontaktSperrenListe } = await import("./fiaon-kontakt-sperre");
      return (await kontaktSperrenListe({ limit: 500 }, lauf)).aktiv as any[];
    })().catch(fehlt("die Kontakt-Sperren")),
    lauf`SELECT key, value FROM fiaon_settings WHERE key IN ('telefon_hinweis_satz', 'telefon_freiliste', ${KI_ALLEIN_SCHLUESSEL})`.catch(fehlt("die Einstellungen")) as Promise<any[]>,
  ]);
  const einstellung = (k: string) => String(einst.find((z) => z.key === k)?.value ?? "").trim();
  const { HINWEIS_VORGABE } = await import("./fiaon-telefon-zusage");
  const satz = einstellung("telefon_hinweis_satz");

  // ── Angebot → Karte ──
  const kurz: KarteKurz[] = karten.map((f) => ({ id: Number(f.id), personId: zahl(f.person_id), email: f.email || null, telefon: f.telefon ? String(f.telefon) : null, updatedAt: iso(f.updated_at) }));
  const angebote: AngebotRoh[] = [];
  for (const a of angeboteRoh) {
    // Test-Akten und stornierte Aufträge sind weder Angebot noch Kunde.
    if (a.ist_test || a.storniert) continue;
    const wartet = String(a.status) === "offen" && kapitalCAnfrageWartet(a.schalter);
    // E-599: die automatisch angelegte, nie gestartete Prüfungsseite ist kein Angebot, das draußen liegt (und auch keins, das ablief) — der Lead
    // bleibt, wo er sonst stünde.
    if (String(a.erstellt_von ?? "") === SELBST_PRUEFUNG_WER && !wartet && ["offen", "abgelaufen"].includes(String(a.status))) continue;
    const k = angebotKontakt(a.kunde);
    const gueltigBis = tagText(a.gueltig_bis);
    // Den Ablauf schreibt erst der Stundenlauf — bis dahin rechnen wir ihn hier (wie angebotStatusAus, E-550).
    const status: DialerAngebot["status"] = wartet || a.status === "eingereicht" ? "eingereicht" : a.status === "angenommen" ? "angenommen"
      : a.status === "abgelaufen" || (gueltigBis && gueltigBis < heute) ? "abgelaufen" : "offen";
    const kontakt = { personId: zahl(a.person_id), email: k.email ?? (String(a.person_email || "") || null), telefon: k.telefon ?? (a.person_telefon ? String(a.person_telefon) : null) };
    const karte = karteZumAngebot(kontakt, kurz);
    angebote.push({
      id: Number(a.id), ref: String(a.angebot_ref), art: ANGEBOT_ART_TEXT[angebotArt(a.fassung)] ?? "Angebot", status, roherStatus: String(a.status),
      gueltigBis, erstelltAm: iso(a.created_at), angenommenAm: iso(a.angenommen_am), ...kontakt, name: k.name === "—" ? "" : k.name, firma: k.firma, englisch: a.sprache === "en",
      kontakte: liste(a.kontakte).map((e) => ({ am: iso(e?.am) ?? "", ergebnis: e?.ergebnis ? String(e.ergebnis) : null, was: text(e?.was, 200), wer: vorname(e?.wer), notiz: e?.notiz ? String(e.notiz) : null, rueckrufUm: e?.rueckrufUm ? String(e.rueckrufUm) : null }))
        .filter((e) => e.am).sort((x, y) => y.am.localeCompare(x.am)),
      firmaId: karte?.firmaId ?? null, sicher: !!karte?.sicher,
    });
  }

  // ── Angebote ohne Karte: je Mensch EINE Zeile (dieselbe Person, Mail oder Nummer), nicht je Angebot — sonst stünde jemand mit einem
  //    abgelaufenen und einem neuen Angebot zweimal in der Reihe, und wer längst angenommen hat, würde noch angerufen.
  const gruppen: AngebotRoh[][] = [];
  for (const a of angebote.filter((x) => x.firmaId === null)) {
    const t9 = telefonSchluessel(a.telefon);
    const g = gruppen.find((l) => l.some((x) => (a.personId !== null && x.personId === a.personId) || (!!a.email && x.email === a.email) || (!!t9 && telefonSchluessel(x.telefon) === t9)));
    if (g) g.push(a); else gruppen.push([a]);
  }
  const RANG: Record<DialerAngebot["status"], number> = { eingereicht: 0, offen: 1, abgelaufen: 2, angenommen: 3 };
  const ohneKarte = gruppen
    .map((l) => [...l].sort((x, y) => RANG[x.status] - RANG[y.status] || y.id - x.id))
    // Nur angenommene (und nichts Offenes) = ein Klient mit Akte, kein Lead dieser Seite.
    .filter((l) => l[0].status !== "angenommen");

  // ── Welche Leads brauchen die zweite Welle? ──
  const karteZuAngebot = new Map(angebote.flatMap((a) => (a.firmaId !== null ? [[a.id, a.firmaId] as const] : [])));
  const roheWahl = opt.nur ? dialerKeyLesen(opt.nur) : null;
  // Ein Angebot, das inzwischen eine Karte hat, ist unter seinem alten Schlüssel (a9) nicht verschwunden — es steht jetzt an der Karte.
  const umgezogen = roheWahl?.angebotId ? karteZuAngebot.get(roheWahl.angebotId) : undefined;
  const wahl = umgezogen ? dialerKeyLesen(`k${umgezogen}`) : roheWahl;
  const kartenJetzt = wahl ? karten.filter((f) => Number(f.id) === wahl.firmaId) : karten;
  const ohneJetzt = wahl ? ohneKarte.filter((l) => l.some((a) => a.id === wahl.angebotId)) : ohneKarte;
  const ids = zahlen(kartenJetzt.map((f) => f.id));
  const angebotIds = Array.from(new Set([...ohneJetzt.flat(), ...angebote.filter((a) => a.firmaId !== null && ids.includes(a.firmaId))].map((a) => a.id)));
  const pids = zahlen([...kartenJetzt.map((f) => f.person_id), ...angebote.filter((a) => angebotIds.includes(a.id)).map((a) => a.personId)]);
  const mails = Array.from(new Set([...kartenJetzt.map((f) => String(f.email || "")), ...angebote.filter((a) => angebotIds.includes(a.id)).map((a) => a.email ?? "")].filter(Boolean)));
  const nummern = Array.from(new Set([...kartenJetzt.map((f) => telefonSchluessel(f.telefon)), ...ohneJetzt.flat().map((a) => telefonSchluessel(a.telefon))].filter((x): x is string => !!x)));
  const leer: Bestand = { jetzt, heute, zeilen: [], luecken, hinweisSatz: satz.length > 10 ? satz : HINWEIS_VORGABE, frei: einstellung("telefon_freiliste"), kiAllein: einstellung(KI_ALLEIN_SCHLUESSEL) === "an", karteZuAngebot };
  if (!ids.length && !ohneJetzt.length) return leer;

  // ── Welle 2 ──
  const [log, anfragen, dossiers, termine, wa, auftraege, worte, aufrufe, gelesen, notizen, gespraeche, laufend] = await Promise.all([
    // Anrufe OHNE Zeitfenster und OHNE Protokoll. Das Protokoll (art protokoll, im Altbestand anruf/protokoll) zählt nur als Beleg für ein
    // Gespräch — sonst hieße das letzte Ergebnis „protokoll“, und jedes Gespräch zählte doppelt.
    lauf`
      SELECT firma_id,
             COUNT(*) FILTER (WHERE ist_anruf)::int AS anrufe,
             COALESCE(BOOL_OR(ist_anruf AND ergebnis LIKE 'erreicht%'), FALSE) AS erreicht,
             COALESCE(BOOL_OR(ist_anruf AND ergebnis IN ('erreicht_interesse', 'erreicht_termin', 'erreicht_antrag')), FALSE) AS interesse,
             (ARRAY_AGG(jsonb_build_object('ergebnis', ergebnis, 'am', created_at, 'von', agent_name, 'rueckruf', COALESCE(notiz, '') LIKE ${`%${RUECKRUF_IM_TEXT}%`}) ORDER BY created_at DESC, id DESC) FILTER (WHERE ist_anruf))[1] AS letzter,
             MAX(created_at) FILTER (WHERE ist_anruf AND ergebnis = 'erreicht_kein_interesse') AS kein_interesse_am,
             COALESCE(BOOL_OR(ist_protokoll), FALSE) AS protokoll,
             MAX(created_at) FILTER (WHERE art = 'global' AND ergebnis = 'gespraech_gefuehrt') AS gefuehrt_am,
             MAX(created_at) FILTER (WHERE COALESCE(notiz, '') LIKE ${`%${RUECKRUF_IM_TEXT}%`}) AS rueckruf_am,
             MAX(created_at) FILTER (WHERE agent_id IS NOT NULL
                                        OR (art = 'global' AND ergebnis IN ('termin_gebucht', 'termin_eingetragen', 'termin_verschoben'))) AS regung_am,
             (ARRAY_AGG(notiz ORDER BY created_at DESC) FILTER (WHERE art = 'global' AND ergebnis = 'gespraechsweg'))[1] AS weg,
             -- E-692: Wann hat er zuletzt um einen Anruf gebeten (über seinen Link oder bei Mara)?
             MAX(created_at) FILTER (WHERE art = 'global' AND ergebnis = 'gespraechsweg') AS weg_am,
             MAX(created_at) FILTER (WHERE art = 'global' AND ergebnis = 'rueckruf') AS ruf_bitte_am,
             (ARRAY_AGG(notiz ORDER BY created_at DESC) FILTER (WHERE art = 'global' AND ergebnis = 'rueckruf'))[1] AS ruf_bitte,
             MAX(created_at) FILTER (WHERE art = 'global' AND ergebnis = 'selbst') AS selbst_am,
             MAX(created_at) FILTER (WHERE art IN ('anruf', 'notiz', 'protokoll') AND agent_id IS NOT NULL) AS kontakt_am,
             ARRAY_AGG(notiz) FILTER (WHERE ergebnis = 'website_falsch') AS website_falsch
        FROM (SELECT l.*, (l.art = 'anruf' AND COALESCE(l.ergebnis, '') <> 'protokoll') AS ist_anruf, (l.art = 'protokoll' OR l.ergebnis = 'protokoll') AS ist_protokoll
                FROM fiaon_firmen_log l WHERE l.firma_id = ANY(${ids}::int[])) x
       GROUP BY firma_id`.catch(fehlt("die Anrufe")) as Promise<any[]>,
    // Die jüngste Global-Anfrage je Karte: Eingang, Land, Sprache, schriftliche Absage, offene Antwort-Aufgabe, Nachfass-Mails.
    lauf`
      SELECT DISTINCT ON (x.firma_id) x.firma_id, a.id AS anfrage_id, a.land,
             COALESCE((SELECT MIN(m.erstellt_am) FROM fiaon_meta_leads m WHERE m.global_anfrage_id = a.id), a.created_at) AS eingang_am,
             (a.text ~ '(^|\\n)Sprache:\\s*Englisch') AS englisch,
             (SELECT k.abgesagt_am FROM fiaon_lead_takt k WHERE k.anfrage_id = a.id LIMIT 1) AS abgesagt_am,
             (SELECT t.created_at FROM fiaon_betreiber_todos t WHERE t.schluessel = 'global-antwort:' || a.id AND t.status <> 'erledigt' LIMIT 1) AS antwort_offen_am,
             (SELECT LEFT(p.auszug, 300) FROM fiaon_lead_post p WHERE p.anfrage_id = a.id AND p.richtung = 'ein' AND p.art = 'antwort' ORDER BY p.am DESC LIMIT 1) AS antwort_text
        FROM (SELECT firma_id, anfrage_id FROM fiaon_lead_weg WHERE firma_id = ANY(${ids}::int[])
              UNION SELECT firma_id, anfrage_id FROM fiaon_lead_takt WHERE firma_id = ANY(${ids}::int[])
              UNION SELECT firma_id, anfrage_id FROM fiaon_lead_gespraech WHERE firma_id = ANY(${ids}::int[]) AND anfrage_id IS NOT NULL) x
        JOIN fiaon_anfragen a ON a.id = x.anfrage_id
       WHERE a.art = 'global' AND NOT COALESCE(a.ist_test, FALSE) AND COALESCE(a.status, '') <> 'privat'
       ORDER BY x.firma_id, a.created_at DESC`.catch(fehlt("die Anfragen")) as Promise<any[]>,
    // ALLE Dossiers je Karte (viele Leads haben mehrere, die Belege für die Website verteilen sich) — nur die Teile, die gebraucht werden.
    lauf`
      SELECT d.firma_id, d.id, d.temperatur, d.selbst_am, d.basis->'firma'->>'anzeige' AS anzeige, d.basis->>'nachricht' AS nachricht,
             d.basis->'register' AS register, d.basis->'impressum' AS impressum, d.basis->'kontakt' AS kontakt, d.basis->'registerBestaetigt' AS register_bestaetigt,
             CASE WHEN d.ki_status IN ('fertig', 'leer') THEN jsonb_build_object('kurz', d.ki->'kurz', 'branche', d.ki->'branche', 'gegruendet', d.ki->'gegruendet', 'sitz', d.ki->'sitz',
               'mitarbeiter', d.ki->'mitarbeiter', 'usBezug', d.ki->'usBezug', 'personRolle', d.ki->'personRolle', 'hinweis', d.ki->'hinweis', 'hinweisArt', d.ki->'hinweisArt') END AS ki
        FROM fiaon_lead_dossier d
       WHERE d.firma_id = ANY(${ids}::int[]) AND d.basis IS NOT NULL
       ORDER BY d.firma_id, d.id DESC`.catch(fehlt("der Lead-Check")) as Promise<any[]>,
    // Termine über das Lead-Gespräch (Termin zu Karte) und über den Kontakt (person_id).
    lauf`
      SELECT t.id, t.beginn, t.status, t.quelle, t.person_id, t.abgesagt_am, g.firma_id
        FROM fiaon_termine t
        LEFT JOIN fiaon_lead_gespraech g ON g.termin_id = t.id
       WHERE t.status IN ('gebucht', 'erledigt', 'verpasst', 'abgesagt')
         AND (g.firma_id = ANY(${ids}::int[]) OR (t.person_id = ANY(${pids}::int[]) AND t.quelle IN ('global', 'gruender')))`.catch(fehlt("die Termine")) as Promise<any[]>,
    // WhatsApp: die letzte Nachricht VOM Lead und unsere letzte danach. Maras automatische Vorlagen sind keine Antwort.
    nummern.length ? lauf`
      SELECT RIGHT(REGEXP_REPLACE(nummer, '\\D', '', 'g'), 9) AS k9,
             MAX(created_at) FILTER (WHERE richtung = 'rein' AND typ <> 'reaction') AS rein_am,
             (ARRAY_AGG(CASE WHEN typ = 'text' THEN LEFT(text, 200) WHEN typ = 'button' THEN LEFT(COALESCE(NULLIF(knopf, ''), text), 200)
                             WHEN typ = 'audio' THEN 'Sprachnachricht' WHEN typ IN ('image', 'video', 'document') THEN 'Datei geschickt' ELSE NULL END
                        ORDER BY created_at DESC) FILTER (WHERE richtung = 'rein' AND typ <> 'reaction'))[1] AS rein_text,
             MAX(created_at) FILTER (WHERE richtung = 'raus' AND COALESCE(status, '') <> 'fehler' AND NOT COALESCE(auto_antwort, FALSE)
                                       AND NOT (typ = 'vorlage' AND COALESCE(von, '') ILIKE 'mara%')) AS raus_am
        FROM fiaon_whatsapp
       WHERE created_at > NOW() - INTERVAL '45 days' AND RIGHT(REGEXP_REPLACE(nummer, '\\D', '', 'g'), 9) = ANY(${nummern}::text[])
       GROUP BY 1`.catch(fehlt("die WhatsApp-Nachrichten")) as Promise<any[]> : Promise.resolve([] as any[]),
    // Echte Aufträge (kein Test, kein Storno) derselben Person, Mail oder desselben Angebots.
    lauf`
      SELECT g.person_id, LOWER(TRIM(COALESCE(g.email, ''))) AS email, g.angebot_id, g.status, g.bezahlt_am
        FROM fiaon_global_auftraege g
       WHERE g.ist_test_am IS NULL AND g.storniert_am IS NULL AND COALESCE(g.status, '') <> 'storniert'
         AND (g.person_id = ANY(${pids}::int[]) OR LOWER(TRIM(COALESCE(g.email, ''))) = ANY(${mails}::text[]) OR g.angebot_id = ANY(${angebotIds}::int[]))`.catch(fehlt("die Aufträge")) as Promise<any[]>,
    // Wo könnte eine Website genannt sein? Zwei Quellen, getrennt beschriftet: was der Lead selbst geschrieben hat, und was unsere Leute im
    // Gespräch mitgeschrieben haben. Eigene KI-Texte (Protokoll, System) bleiben draußen, sonst bestätigte sich die KI selbst.
    lauf`
      SELECT firma_id, STRING_AGG(t, ' ') FILTER (WHERE selbst) AS worte, STRING_AGG(t, ' ') FILTER (WHERE NOT selbst) AS notizen FROM (
        SELECT l.firma_id, LEFT(l.notiz, 2000) AS t, FALSE AS selbst FROM fiaon_firmen_log l
         WHERE l.firma_id = ANY(${ids}::int[]) AND l.agent_id IS NOT NULL AND COALESCE(l.ergebnis, '') <> 'protokoll'
           AND (l.art = 'anruf' OR (l.art = 'global' AND l.ergebnis = 'erzaehlt'))
        UNION ALL
        SELECT w.firma_id, LEFT(p.auszug, 2000), TRUE FROM fiaon_lead_weg w JOIN fiaon_lead_post p ON p.anfrage_id = w.anfrage_id
         WHERE w.firma_id = ANY(${ids}::int[]) AND p.richtung = 'ein' AND p.art = 'antwort'
        UNION ALL
        SELECT f.id, LEFT(m.text, 1000), TRUE FROM fiaon_firmen_leads f JOIN fiaon_whatsapp m ON m.richtung = 'rein' AND m.typ = 'text' AND m.text ~ '[A-Za-z0-9-]\\.[A-Za-z]{2,}'
                AND LENGTH(REGEXP_REPLACE(COALESCE(f.telefon, ''), '\\D', '', 'g')) >= 7
                AND RIGHT(REGEXP_REPLACE(m.nummer, '\\D', '', 'g'), 9) = RIGHT(REGEXP_REPLACE(f.telefon, '\\D', '', 'g'), 9)
         WHERE f.id = ANY(${ids}::int[])) x
       WHERE t ~ '[A-Za-z0-9-]\\.[A-Za-z]{2,}'
       GROUP BY firma_id`.catch(fehlt("die Website-Hinweise")) as Promise<any[]>,
    // Hat der Kunde das Angebot geöffnet? Ein Besuch = Pause von mindestens 30 Minuten (AUFRUF_PAUSE_MIN, fiaon-global-angebot-aufrufe.ts).
    angebotIds.length ? lauf`
      SELECT angebot_id, COUNT(*) FILTER (WHERE vor IS NULL OR am - vor >= INTERVAL '30 minutes')::int AS besuche, MAX(am) AS zuletzt
        FROM (SELECT angebot_id, am, LAG(am) OVER (PARTITION BY angebot_id ORDER BY am) AS vor
                FROM fiaon_global_angebot_aufrufe WHERE NOT intern AND NOT roboter AND angebot_id = ANY(${angebotIds}::int[])) z
       GROUP BY angebot_id`.catch(fehlt("die Aufrufe der Angebote")) as Promise<any[]> : Promise.resolve([] as any[]),
    angebotIds.length ? lauf`
      SELECT angebot_id, SUM(sekunden)::int AS sek FROM fiaon_global_angebot_lesen
       WHERE NOT intern AND NOT roboter AND angebot_id = ANY(${angebotIds}::int[]) GROUP BY angebot_id`.catch(fehlt("die Lesezeit der Angebote")) as Promise<any[]> : Promise.resolve([] as any[]),
    // Notizen an Angeboten OHNE Karte: dort steht, was am Telefon war (es gibt kein Anruf-Protokoll). Alte Wiedervorlagen („Angebot läuft … ab“)
    // sind kein Rückruf und bleiben draußen — gelesen wird nur, was diese Seite selbst schreibt.
    ohneJetzt.length ? lauf`
      SELECT bezug_id, text, wiedervorlage_am::text AS wiedervorlage_am, wiedervorlage_text, erledigt_am, erstellt_von, erstellt_am
        FROM fiaon_global_notizen
       WHERE bezug_art = 'angebot' AND entfernt_am IS NULL AND bezug_id = ANY(${ohneJetzt.flat().map((a) => String(a.id))}::text[])
         AND (text LIKE 'Anruf: %' OR text LIKE ${`${WEBSITE_FALSCH}%`} OR text LIKE ${`${WEBSITE_JA}%`} OR COALESCE(wiedervorlage_text, '') LIKE ${`${RUECKRUF_IM_TEXT}%`})
       ORDER BY erstellt_am DESC LIMIT 400`.catch(fehlt("die Notizen zu Angeboten")) as Promise<any[]> : Promise.resolve([] as any[]),
    // Gespräche von dieser Seite, deren Ergebnis noch fehlt: Der Verlauf kennt sie nicht, telefoniert ist trotzdem (KI-Pause, „Weiter ohne Ergebnis“).
    lauf`
      SELECT d.firma_id, d.angebot_id, c.beginn FROM fiaon_dialer_anruf d JOIN fiaon_calls c ON c.id = d.call_id
       WHERE d.ergebnis IS NULL AND d.uebernommen_am IS NULL AND c.status = 'beendet' AND d.created_at > NOW() - INTERVAL '14 days'
         AND (d.firma_id = ANY(${ids}::int[]) OR d.angebot_id = ANY(${angebotIds}::int[]))
       ORDER BY c.beginn DESC`.catch(fehlt("die Gespräche ohne Ergebnis")) as Promise<any[]>,
    // E-692 (31.12.2026): Wessen Prüfung läuft noch per E-Mail und WhatsApp? Die stehen in der ruhigen Gruppe statt in der Reihe. Fällt die Frage
    // aus, steht jeder wieder in der Reihe, und die Lücke steht beim Namen da.
    import("./fiaon-lead-ohne-anruf").then((m) => m.pruefungenMitFrist({ jetzt, lauf })).catch((e) => { fehlt("die laufenden Prüfungen")(e); return null; }),
  ]);

  // ── Zusammensetzen ──
  const je = (l: any[], feld = "firma_id") => new Map(l.map((x) => [Number(x[feld]), x]));
  const logJe = je(log), anfrageJe = je(anfragen), worteJe = je(worte);
  const dossiersJe = new Map<number, any[]>();
  for (const d of dossiers) dossiersJe.set(Number(d.firma_id), [...(dossiersJe.get(Number(d.firma_id)) ?? []), d]);
  const waJe = new Map(wa.map((x) => [String(x.k9), x]));
  const aufrufJe = new Map<number, { besuche: number; zuletzt: string | null; sek: number | null }>();
  for (const a of aufrufe) aufrufJe.set(Number(a.angebot_id), { besuche: Number(a.besuche) || 0, zuletzt: iso(a.zuletzt), sek: null });
  for (const l of gelesen) { const a = aufrufJe.get(Number(l.angebot_id)); if (a) a.sek = Number(l.sek) || null; }
  const { sperreTrifft } = await import("@shared/fiaon-kontakt-sperre");

  // Welcher Termin zählt, entscheidet dialerTerminWaehlen (der nächste vor uns, sonst der jüngste) — ein alter, nie abgehakter darf einen
  // neueren nicht verdecken.
  const terminAus = (l: any[]): Roh["termin"] =>
    dialerTerminWaehlen(l.map((t) => ({ id: Number(t.id), personId: zahl(t.person_id), quelle: String(t.quelle), beginn: iso(t.beginn) ?? "", status: String(t.status), abgesagtAm: iso(t.abgesagt_am) })), jetzt);
  const auftragAus = (e: { personIds: number[]; emails: string[]; angebotIds: number[] }) => {
    const l = auftraege.filter((g) => (zahl(g.person_id) && e.personIds.includes(Number(g.person_id))) || (g.email && e.emails.includes(String(g.email))) || (zahl(g.angebot_id) && e.angebotIds.includes(Number(g.angebot_id))));
    return { hatAuftrag: l.length > 0, zahlungOffen: l.length > 0 && l.every((g) => !g.bezahlt_am && String(g.status) === "offen") };
  };
  const angebotFuerLage = (a: AngebotRoh): DialerAngebot => {
    const o = aufrufJe.get(a.id);
    return { id: a.id, ref: a.ref, status: a.status, gueltigBis: a.gueltigBis, tage: a.gueltigBis ? tageBis(a.gueltigBis, heute) : null, link: null,
      geoeffnet: o && o.besuche > 0 ? { besuche: o.besuche, zuletzt: o.zuletzt, lesezeitSek: o.sek } : null, erstelltAm: a.erstelltAm };
  };
  const nachrichtAus = (telefon: string | null, a: any, reaktionMs: number): DialerLage["nachrichtOffen"] => {
    const w = waJe.get(String(telefonSchluessel(telefon) ?? ""));
    const waMs = ms(w?.rein_am), mailMs = ms(a?.antwort_offen_am);
    const am = Math.max(waMs, mailMs);
    if (!am || am <= Math.max(reaktionMs, ms(w?.raus_am))) return null;
    return waMs >= mailMs ? { am: iso(w.rein_am)!, kanal: "whatsapp", text: w.rein_text ? String(w.rein_text) : null } : { am: iso(a.antwort_offen_am)!, kanal: "mail", text: a.antwort_text ? String(a.antwort_text) : null };
  };

  const ohneErgebnisAus = (firmaId: number | null, ang: readonly AngebotRoh[]): DialerLage["ohneErgebnis"] => {
    const g = gespraeche.find((x) => (zahl(x.firma_id) ? Number(x.firma_id) === firmaId : ang.some((a) => a.id === Number(x.angebot_id))));
    const am = iso(g?.beginn);
    return am ? { am } : null;
  };

  const zeilen: Roh[] = [];
  for (const f of kartenJetzt) {
    const id = Number(f.id);
    const l = logJe.get(id) ?? {}, a = anfrageJe.get(id), ds = dossiersJe.get(id) ?? [];
    const eigene = angebote.filter((x) => x.firmaId === id);
    const personId = zahl(f.person_id);
    const personIds = zahlen([personId, ...eigene.map((x) => x.personId)]);
    const letzter = l.letzter ? objekt(l.letzter) : null;
    const letzterAnruf = letzter?.am ? { ergebnis: String(letzter.ergebnis ?? ""), am: iso(letzter.am)!, von: vorname(letzter.von) } : null;
    const gespraech = ohneErgebnisAus(id, eigene);
    const ohneErgebnis = gespraech && ms(gespraech.am) > ms(letzterAnruf?.am) ? gespraech : null;
    const termin = terminAus(termine.filter((t) => Number(t.firma_id) === id || (!zahl(t.firma_id) && personId !== null && Number(t.person_id) === personId)));
    const ansprech = text(f.ansprechpartner, 120), firmaRoh = text(ds.find((d) => d.anzeige)?.anzeige || f.firma, 160);
    // Ein Rückruf an einem Angebot (Seite „Offene Angebote“) gilt, solange danach niemand mehr angerufen hat.
    const angebotRueckruf = eigene.map((x) => x.kontakte[0]).find((k) => k && k.ergebnis === "rueckruf" && k.rueckrufUm && ms(k.am) + 120_000 >= ms(letzterAnruf?.am));
    const rueckruf = rueckrufTeile(angebotRueckruf?.rueckrufUm);
    const wiedervorlage = tagText(f.wiedervorlage);
    // „Rückruf vereinbart:“ steht in der Notiz des letzten Kontakts — dann ist die Wiedervorlage ein versprochener Tag und keine Vorgabe.
    const vereinbart = ms(l.rueckruf_am) > 0 && ms(l.rueckruf_am) + 60_000 >= ms(letzterAnruf?.am);
    const auftrag = auftragAus({ personIds, emails: [String(f.email || ""), ...eigene.map((x) => x.email ?? "")].filter(Boolean), angebotIds: eigene.map((x) => x.id) });
    const selbstMs = Math.max(ms(l.selbst_am), ...ds.map((d) => ms(d.selbst_am)));
    const weg = String(l.weg ?? "");
    const land = landAus({ telefon: f.telefon, anfrage: a?.land, ort: f.ort, person: f.person_land, email: f.email });
    const lage: DialerLage = {
      gesperrt: sperren.some((s) => sperreTrifft(s, { personIds, firmaId: id, email: f.email, telefon: f.telefon })),
      schriftlichAbgesagt: !!a?.abgesagt_am,
      status: String(f.status || "neu"),
      hatAuftrag: auftrag.hatAuftrag, auftragZahlungOffen: auftrag.zahlungOffen,
      angebote: eigene.map(angebotFuerLage),
      anrufe: (Number(l.anrufe) || 0) + (ohneErgebnis ? 1 : 0), jeErreicht: !!l.erreicht, jeInteresse: !!l.interesse,
      letzterAnruf, ohneErgebnis, letztesKeinInteresseAm: iso(l.kein_interesse_am),
      gespraechGefuehrt: !!l.gefuehrt_am || termin?.status === "erledigt", hatProtokoll: !!l.protokoll,
      termin: termin ? { beginn: termin.beginn, status: termin.status } : null,
      rueckrufUm: iso(f.rueckruf_um) ?? (rueckruf?.zeit ? iso(parseBerlinInput(`${rueckruf.tag}T${rueckruf.zeit}`)) : null),
      rueckrufTag: f.rueckruf_um ? null : vereinbart ? wiedervorlage : rueckruf && !rueckruf.zeit ? rueckruf.tag : null,
      wiedervorlage,
      nachrichtOffen: nachrichtAus(f.telefon, a, Math.max(ms(l.regung_am), ms(letzterAnruf?.am), ms(ohneErgebnis?.am))),
      selbstVorgemerkt: selbstMs > 0 && selbstMs > Math.max(ms(l.kontakt_am), ms(l.gefuehrt_am), ms(letzterAnruf?.am), ms(ohneErgebnis?.am)),
      // E-692: Seine Bitte um einen Anruf steht, bis sich jemand gemeldet hat oder ein Gespräch gebucht ist.
      rufWunsch: rufWunschOffen({ bitteAm: iso(l.ruf_bitte_am), bitte: l.ruf_bitte ?? null, wegAm: iso(l.weg_am), weg }, Math.max(ms(l.regung_am), ms(l.gefuehrt_am), ms(letzterAnruf?.am), ms(ohneErgebnis?.am))),
      wunschweg: /E-Mail/i.test(weg) ? "mail" : /WhatsApp/i.test(weg) ? "whatsapp" : /Telefon/i.test(weg) ? "telefon" : null,
      eingangAm: iso(a?.eingang_am) ?? iso(f.global_am) ?? iso(f.created_at) ?? jetzt.toISOString(),
      pruefung: laufend?.jeFirma.get(id) ?? eigene.map((x) => laufend?.jeAngebot.get(x.id)).find(Boolean) ?? null,
    };
    const t0 = String(ds[0]?.temperatur ?? "");
    zeilen.push({
      key: `k${id}`, firmaId: id, angebotId: null, personId, personIds,
      firma: firmaRoh && firmaRoh.toLowerCase() !== ansprech.toLowerCase() && firmaBrauchbar(firmaRoh, ansprech).brauchbar ? firmaRoh : null,
      name: ansprech || null, telefon: text(f.telefon, 60), email: f.email || null, land, englisch: !!a?.englisch || eigene.some((x) => x.englisch),
      temperatur: t0 === "heiss" || t0 === "warm" || t0 === "kalt" ? t0 : null, zustaendig: vorname(f.zustaendig_name), angebote: eigene, lage, termin, anfrageId: zahl(a?.anfrage_id),
      website: {
        karte: f.website ?? null, falsch: liste(l.website_falsch).map((x) => String(x).replace(WEBSITE_FALSCH, "").trim()),
        eigeneWorte: [worteJe.get(id)?.worte, ...ds.map((d) => d.nachricht)].filter(Boolean).join(" "), notizen: String(worteJe.get(id)?.notizen ?? ""),
        dossiers: ds.map((d) => ({ register: d.register, impressum: d.impressum, kontakt: d.kontakt, registerBestaetigt: d.register_bestaetigt === true, ki: d.ki })),
        mails: [String(f.email || ""), ...ds.map((d) => String(d.kontakt?.email ?? "").toLowerCase())].filter(Boolean),
        firmaRoh: text(f.firma, 160), ort: ds.map((d) => d.register?.ort || d.impressum?.ort).find(Boolean) ?? null,
      },
    });
  }
  for (const l of ohneJetzt) {
    const h = l[0];
    const personIds = zahlen(l.map((x) => x.personId));
    const eigeneNotizen = notizen.filter((n) => l.some((x) => String(x.id) === String(n.bezug_id)));
    // Ergebnisse am Angebot selbst (angebotKontaktSpeichern) und die Anruf-Notizen dieser Seite — zusammen die Anrufe dieses Menschen.
    const anrufe = [
      ...l.flatMap((x) => x.kontakte).flatMap((k) => { const e = ergebnisAmAngebot(k); return e ? [{ am: k.am, ergebnis: e, von: k.wer }] : []; }),
      ...eigeneNotizen.flatMap((n) => { const m = ANRUF_NOTIZ.exec(String(n.text ?? "")); return m ? [{ am: iso(n.erstellt_am)!, ergebnis: String(ERGEBNIS_AUS_TEXT.get(m[1])), von: vorname(n.erstellt_von) }] : []; }),
    ].sort((x, y) => y.am.localeCompare(x.am));
    const letzterAnruf = anrufe[0] ?? null;
    const gespraech = ohneErgebnisAus(null, l);
    const ohneErgebnis = gespraech && ms(gespraech.am) > ms(letzterAnruf?.am) ? gespraech : null;
    const amAngebot = l.map((x) => x.kontakte[0]).find((k) => k?.ergebnis === "rueckruf" && ms(k.am) + 120_000 >= ms(letzterAnruf?.am));
    const alsNotiz = eigeneNotizen.find((n) => !n.erledigt_am && String(n.wiedervorlage_text ?? "").startsWith(RUECKRUF_IM_TEXT) && ms(n.erstellt_am) + 120_000 >= ms(letzterAnruf?.am));
    const rueckruf = rueckrufTeile(amAngebot?.rueckrufUm) ?? (alsNotiz ? rueckrufTeile(`${tagText(alsNotiz.wiedervorlage_am)} ${/(\d{2}:\d{2}) Uhr/.exec(String(alsNotiz.wiedervorlage_text))?.[1] ?? ""}`) : null);
    const auftrag = auftragAus({ personIds, emails: l.map((x) => x.email ?? "").filter(Boolean), angebotIds: l.map((x) => x.id) });
    const termin = terminAus(termine.filter((t) => personIds.includes(Number(t.person_id))));
    const letztesNein = anrufe.find((x) => x.ergebnis === "erreicht_kein_interesse");
    const plusTage = letzterAnruf ? ({ nicht_erreicht: 2, mailbox: 1, erreicht_interesse: 1 } as Record<string, number>)[letzterAnruf.ergebnis] : undefined;
    zeilen.push({
      key: `a${h.id}`, firmaId: null, angebotId: h.id, personId: h.personId, personIds,
      firma: h.firma && firmaBrauchbar(h.firma, h.name).brauchbar ? h.firma : null, name: h.name || h.firma || null, telefon: text(h.telefon, 60), email: h.email,
      land: landAus({ telefon: h.telefon, email: h.email }), englisch: l.some((x) => x.englisch), temperatur: null, zustaendig: null, angebote: l, termin, anfrageId: null,
      lage: {
        gesperrt: sperren.some((s) => sperreTrifft(s, { personIds, email: h.email, telefon: h.telefon })), schriftlichAbgesagt: false,
        // Ohne Karte gibt es keinen Status — „kein Interesse“ und „falsche Nummer“ stehen nur in der letzten Anruf-Notiz.
        status: letzterAnruf?.ergebnis === "erreicht_kein_interesse" ? "kein_interesse" : letzterAnruf?.ergebnis === "nummer_falsch" ? "ungueltig" : null,
        hatAuftrag: auftrag.hatAuftrag, auftragZahlungOffen: auftrag.zahlungOffen, angebote: l.map(angebotFuerLage),
        anrufe: anrufe.length + (ohneErgebnis ? 1 : 0), jeErreicht: anrufe.some((x) => x.ergebnis.startsWith("erreicht")), jeInteresse: anrufe.some((x) => x.ergebnis === "erreicht_interesse" || x.ergebnis === "erreicht_termin"),
        letzterAnruf, ohneErgebnis, letztesKeinInteresseAm: letztesNein?.am ?? null, gespraechGefuehrt: false, hatProtokoll: false,
        termin: termin ? { beginn: termin.beginn, status: termin.status } : null,
        rueckrufUm: rueckruf?.zeit ? iso(parseBerlinInput(`${rueckruf.tag}T${rueckruf.zeit}`)) : null, rueckrufTag: rueckruf && !rueckruf.zeit ? rueckruf.tag : null,
        wiedervorlage: letzterAnruf && plusTage ? berlinPlusTage(plusTage, new Date(letzterAnruf.am)) : null,
        nachrichtOffen: nachrichtAus(h.telefon, null, Math.max(ms(letzterAnruf?.am), ms(ohneErgebnis?.am))), selbstVorgemerkt: false, wunschweg: null, eingangAm: l.map((x) => x.erstelltAm).filter(Boolean).sort()[0] ?? jetzt.toISOString(),
        pruefung: l.map((x) => laufend?.jeAngebot.get(x.id)).find(Boolean) ?? null,
      },
      website: {
        karte: eigeneNotizen.map((n) => String(n.text ?? "")).find((t) => t.startsWith(WEBSITE_JA))?.slice(WEBSITE_JA.length).trim() ?? null,
        falsch: eigeneNotizen.map((n) => String(n.text ?? "")).filter((t) => t.startsWith(WEBSITE_FALSCH)).map((t) => t.slice(WEBSITE_FALSCH.length).trim()),
        eigeneWorte: "", notizen: "", dossiers: [], mails: l.map((x) => x.email ?? "").filter(Boolean), firmaRoh: h.firma ?? "", ort: null,
      },
    });
  }
  return { ...leer, zeilen };
}

const rueckrufTeile = (roh: string | null | undefined): { tag: string; zeit: string | null } | null => {
  const m = /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?/.exec(String(roh ?? ""));
  return m ? { tag: m[1], zeit: m[2] ?? null } : null;
};

/**
 * Das Land des Leads. Eine Nummer mit Ländervorwahl entscheidet; sonst die Anfrage, das Landfeld der Karte (im Feld „ort“ steht bei
 * Global-Leads das Land), die Person, die Mail-Endung. Zuletzt die eine Form, die nur deutsch sein kann: 015/016/017 mit elf und mehr
 * Ziffern (eine Wiener Nummer mit 01 ist kürzer). Geraten wird nie — ohne Land bleibt die Nummer gesperrt und sagt warum.
 */
function landAus(e: { telefon?: unknown; anfrage?: unknown; ort?: unknown; person?: unknown; email?: unknown }): string | null {
  const t = landAusTelefon(e.telefon).land;
  if (t) return t;
  for (const l of [e.anfrage, e.ort, e.person]) { const k = String(l ?? "").trim().toUpperCase(); if (/^[A-Z]{2}$/.test(k)) return k; }
  const endung = /\.(de|at|ch)$/i.exec(String(e.email ?? "").trim())?.[1];
  if (endung) return endung.toUpperCase();
  return /^01[567]\d{8,9}$/.test(String(e.telefon ?? "").replace(/\D/g, "")) ? "DE" : null;
}

// ── Ortszeit ────────────────────────────────────────────────────────────────
// Nordamerika hat keine eine Uhrzeit: Die Vorwahl sagt, welche. Was hier nicht steht, ist die Ostküste (dort sitzen die meisten).
const US_ZONEN: readonly [string, readonly string[]][] = [
  ["America/Los_Angeles", ["206", "209", "213", "253", "279", "310", "323", "341", "360", "408", "415", "424", "425", "442", "458", "503", "509", "510", "530", "541", "559", "562", "564", "604", "619", "626", "628", "650", "657", "661", "669", "702", "707", "714", "725", "747", "760", "775", "778", "805", "818", "820", "831", "840", "858", "909", "916", "925", "935", "949", "951", "971"]],
  ["America/Denver", ["303", "307", "385", "406", "435", "505", "575", "719", "720", "801", "915", "970", "983", "403", "587", "780", "825"]],
  ["America/Phoenix", ["480", "520", "602", "623", "928"]],
  ["America/Chicago", ["205", "210", "214", "217", "218", "224", "225", "251", "254", "256", "262", "270", "281", "309", "312", "314", "316", "318", "319", "320", "325", "331", "334", "337", "346", "361", "402", "405", "409", "414", "417", "430", "432", "469", "479", "501", "504", "507", "512", "515", "531", "534", "539", "563", "573", "580", "601", "608", "612", "615", "618", "620", "630", "636", "651", "660", "662", "682", "708", "712", "713", "715", "726", "731", "737", "763", "769", "773", "779", "785", "806", "815", "816", "817", "830", "832", "847", "870", "901", "903", "913", "918", "920", "936", "940", "952", "956", "972", "979", "985", "204", "306", "431", "639"]],
  ["Pacific/Honolulu", ["808"]], ["America/Anchorage", ["907"]],
];
const LAND_ZONEN: Readonly<Record<string, string>> = {
  GB: "Europe/London", IE: "Europe/Dublin", PT: "Europe/Lisbon", GR: "Europe/Athens", RO: "Europe/Bucharest", BG: "Europe/Sofia", FI: "Europe/Helsinki", CY: "Asia/Nicosia",
  TR: "Europe/Istanbul", UA: "Europe/Kyiv", RU: "Europe/Moscow", AE: "Asia/Dubai", SA: "Asia/Riyadh", QA: "Asia/Qatar", IL: "Asia/Jerusalem", EG: "Africa/Cairo", ZA: "Africa/Johannesburg",
  IN: "Asia/Kolkata", TH: "Asia/Bangkok", SG: "Asia/Singapore", HK: "Asia/Hong_Kong", CN: "Asia/Shanghai", JP: "Asia/Tokyo", AU: "Australia/Sydney", BR: "America/Sao_Paulo", MX: "America/Mexico_City",
};
/** Seine Zeitzone — null, wenn seine Uhr geht wie unsere (oder wir sie nicht kennen). */
function zoneFuer(nummer: string | null, land: string | null, jetzt: Date): string | null {
  const us = /^\+1(\d{3})/.exec(String(nummer ?? ""))?.[1];
  const zone = us ? US_ZONEN.find(([, l]) => l.includes(us))?.[0] ?? "America/New_York" : LAND_ZONEN[String(land ?? "")] ?? null;
  return !zone || wanduhr(jetzt, zone).uhr === wanduhr(jetzt).uhr ? null : zone;
}
/** „dort 03:40“ — nur, wenn die Uhr beim Lead wirklich anders geht als hier. */
export function dialerOrtszeit(nummer: string | null, land: string | null, jetzt: Date): string | null {
  const zone = zoneFuer(nummer, land, jetzt);
  return zone ? `dort ${wanduhr(jetzt, zone).uhr}` : null;
}
/** Ist es dort Nacht? Dann der Satz, ab wann es bei uns wieder passt — sonst null. Neun Uhr morgens hier heißt in Florida drei Uhr nachts. */
export function dialerNachtruhe(nummer: string | null, land: string | null, jetzt: Date): string | null {
  const zone = zoneFuer(nummer, land, jetzt);
  const rest = zone ? dialerNachtRest(wanduhr(jetzt, zone).minuten) : null;
  if (rest === null) return null;
  const ab = wanduhr(new Date(jetzt.getTime() + rest * 60_000));
  return `Wieder dran ${ab.tag === wanduhr(jetzt).tag ? "heute" : "morgen"} ab ${ab.uhr} (dort ${String(DIALER_TAG_AB_STD).padStart(2, "0")}:00)`;
}

// ── Aus der Lage wird die Zeile ─────────────────────────────────────────────
function kandidatenFuer(r: Roh): WebsiteKandidat[] {
  const w = r.website;
  return websiteKandidaten({ karte: w.karte, status: r.lage.status, firma: w.firmaRoh || r.firma, name: r.name, mails: w.mails, eigeneWorte: w.eigeneWorte, notizen: w.notizen, dossiers: w.dossiers, ausgeschlossen: w.falsch });
}

export async function dialerZeilen(b: Bestand): Promise<DialerZeile[]> {
  const { wahlPruefen } = await import("./fiaon-softphone");
  // EINE Regel fürs Wählen (wahlPruefen, dieselbe wie im Telefon) — die Freiliste ist schon gelesen, sonst fragte jede Auslandsnummer neu.
  const ausSpeicher = (async () => [{ value: b.frei }]) as unknown as Lauf;
  const aus: DialerZeile[] = [];
  for (const r of b.zeilen) {
    const w = r.telefon ? await wahlPruefen(landAusTelefon(r.telefon).e164 ?? r.telefon, ausSpeicher, r.land) : { erlaubt: false, nummer: null, grund: "Keine Telefonnummer hinterlegt." };
    const urteil = dialerEinordnen(r.lage, b.jetzt, b.heute);
    // Eine zugesagte Uhrzeit gilt auch nachts: Die hat er selbst genannt.
    const nacht = urteil.faelligUm ? null : dialerNachtruhe(w.nummer, r.land, b.jetzt);
    aus.push({
      ...urteil, ...(nacht && urteil.dran ? { dran: false, wiederAm: nacht } : {}), nachts: nacht !== null,
      key: r.key, firmaId: r.firmaId, angebotId: r.angebotId, personId: r.personId, firma: r.firma, name: r.name, telefon: r.telefon,
      waehlbar: w.erlaubt ? w.nummer : null,
      // Der Grund der Telefon-Prüfung erklärt am Kundendatensatz; hier zählt nur, was Justin tun kann.
      nummerGrund: w.erlaubt ? null : /Ländervorwahl/.test(String(w.grund)) ? "Ländervorwahl fehlt, das Land ist nicht bekannt." : text(w.grund, 200),
      land: r.land, ortszeit: dialerOrtszeit(w.nummer, r.land, b.jetzt), englisch: r.englisch, temperatur: r.temperatur,
      website: kandidatenFuer(r)[0] ?? null, eingangAm: r.lage.eingangAm, versuche: r.lage.anrufe, letzterAnruf: r.lage.letzterAnruf, zustaendig: r.zustaendig,
    });
  }
  return aus;
}

/** Die ganze Seite in einer Antwort. */
export async function dialerListe(wer: DialerWer, opt: { jetzt?: Date } = {}, lauf: Lauf = sqlPool): Promise<DialerListe> {
  // Ein verpasstes ALTER darf die Seite nicht schließen — die Reihe liest die neuen Spalten ohnehin nachsichtig.
  await dialerBereit().catch((e) => console.error("[DIALER] Tabelle:", String(e).slice(0, 160)));
  const b = await dialerBestand({ jetzt: opt.jetzt }, lauf);
  const [zeilen, heute, offen] = await Promise.all([
    dialerZeilen(b).then(dialerSortieren),
    heuteLesen(wer, lauf).catch((e) => { console.error("[DIALER] heute:", String(e).slice(0, 160)); b.luecken.push("die Zahlen von heute"); return { angerufen: 0, erreicht: 0, interesse: 0 }; }),
    offenLesen(b, lauf).catch((e) => { console.error("[DIALER] offen:", String(e).slice(0, 160)); b.luecken.push("die wartenden Gespräche"); return [] as DialerOffen[]; }),
  ]);
  return {
    ok: true,
    gruppen: dialerGruppenZaehlen(zeilen),
    zeilen, heute, offen, hinweisSatz: b.hinweisSatz, luecken: b.luecken, kiAllein: b.kiAllein,
  };
}

/** Was Justin heute schon geschafft hat: eingetragene Ergebnisse, dazu Gespräche von hier, die noch auf ihr Ergebnis warten. */
async function heuteLesen(wer: DialerWer, lauf: Lauf): Promise<DialerListe["heute"]> {
  const ab = parseBerlinInput(berlinToday())!;
  const [z] = (await lauf`
    SELECT COUNT(*)::int AS n, COUNT(*) FILTER (WHERE e LIKE 'erreicht%')::int AS erreicht, COUNT(*) FILTER (WHERE e IN ('erreicht_interesse', 'erreicht_termin', 'erreicht_antrag'))::int AS interesse
      FROM (SELECT l.ergebnis AS e FROM fiaon_firmen_log l JOIN fiaon_firmen_leads f ON f.id = l.firma_id
             WHERE l.agent_id = ${wer.id} AND l.art = 'anruf' AND COALESCE(l.ergebnis, '') <> 'protokoll' AND l.created_at >= ${ab} AND (f.global_am IS NOT NULL OR COALESCE(f.quelle, '') = 'global')
            UNION ALL
            SELECT COALESCE(d.ergebnis, 'offen') FROM fiaon_dialer_anruf d JOIN fiaon_calls c ON c.id = d.call_id
             WHERE d.agent_id = ${wer.id} AND d.created_at >= ${ab} AND (d.ergebnis IS NULL OR d.firma_id IS NULL) AND c.status IN ('laeuft', 'beendet', 'niemand_erreicht', 'besetzt')) x`) as any[];
  return { angerufen: Number(z?.n) || 0, erreicht: Number(z?.erreicht) || 0, interesse: Number(z?.interesse) || 0 };
}

/** Damit ist der Lead fertig — was die KI sonst noch vorschlägt, zählt danach nicht mehr. */
const NEIN: readonly string[] = ["erreicht_kein_interesse", "nummer_falsch"];
/**
 * Gespräche, bei denen noch ein Klick fehlt: kein Ergebnis (auch wenn die KI noch schreibt oder Pause macht — sonst verschwände das Gespräch), oder
 * die KI hat etwas vorgeschlagen, das nur Justin auslösen darf. Was die KI oder die Technik schon ganz erledigt hat („nicht erreicht“), wartet auf
 * niemanden. `ueberholt` = an der Karte steht seit dem Gespräch schon ein neueres Ergebnis: Dann fehlt keins mehr, nur eine Mail kann noch offen sein.
 */
function brauchtKlick(z: any): boolean {
  if (z.uebernommen_am) return false;
  const ki = kiAus(z.ki);
  if (!z.ergebnis) return String(z.status) === "beendet" && (!z.ueberholt || !!ki && (ki.keinKontakt || !!ki.mail || !!ki.whatsapp));
  if (!ki) return false;
  if (ki.keinKontakt) return true;
  // Justins Nein gilt auch für die Folgen: kein Rückruf, keine Mail, kein Gespräch, das oben noch einmal auf ihn wartet.
  if (z.ergebnis_von === "justin" && NEIN.includes(String(z.ergebnis))) return false;
  const erledigt = liste(z.erledigt).map(String);
  const andere = ki.sicher && ki.ergebnis !== null && ki.ergebnis !== z.ergebnis && z.ergebnis_von !== "justin";
  const rueckrufDa = erledigt.some((s) => /^Rückruf /.test(s));
  return andere || (!!ki.mail && !erledigt.includes(DIALER_MAIL_LIEGT)) || !!ki.whatsapp || !!ki.website || (!!ki.rueckruf && !rueckrufDa)
    || ki.offen.some((s) => !(rueckrufDa && /Rückruf/.test(s)));
}
async function offenLesen(b: Bestand, lauf: Lauf): Promise<DialerOffen[]> {
  const z = (await lauf`
    SELECT d.call_id, d.firma_id, d.angebot_id, d.ergebnis, d.ergebnis_von, d.ki_status, d.ki, d.erledigt, d.uebernommen_am, c.status, c.beginn,
           (EXISTS (SELECT 1 FROM fiaon_firmen_log l WHERE l.firma_id = d.firma_id AND l.art = 'anruf' AND l.agent_id IS NOT NULL AND l.created_at >= c.beginn)
            OR EXISTS (SELECT 1 FROM fiaon_dialer_anruf d2 JOIN fiaon_calls c2 ON c2.id = d2.call_id
                        WHERE d2.ergebnis IS NOT NULL AND c2.beginn > c.beginn AND (d2.firma_id = d.firma_id OR (d.firma_id IS NULL AND d2.angebot_id = d.angebot_id)))) AS ueberholt
      FROM fiaon_dialer_anruf d JOIN fiaon_calls c ON c.id = d.call_id
     WHERE d.uebernommen_am IS NULL AND d.created_at > NOW() - INTERVAL '14 days'
       AND (d.ki_status IN ('fertig', 'entfaellt', 'fehler') OR (d.ergebnis IS NULL AND c.status = 'beendet'))
     ORDER BY c.beginn DESC LIMIT 80`) as any[];
  return z.filter(brauchtKlick).map((r) => {
    const firmaId = zahl(r.firma_id) ?? b.karteZuAngebot.get(Number(r.angebot_id)) ?? null;
    const roh = b.zeilen.find((x) => (firmaId ? x.firmaId === firmaId : x.angebote.some((a) => a.id === Number(r.angebot_id)) && x.firmaId === null));
    return { callId: Number(r.call_id), key: roh?.key ?? (firmaId ? `k${firmaId}` as DialerKey : `a${Number(r.angebot_id) || 0}` as DialerKey),
      titel: roh?.name || roh?.firma || "Gespräch", am: iso(r.beginn) ?? "", ergebnis: (r.ergebnis ?? null) as DialerErgebnis | null,
      ...(!r.ergebnis && ["wartet", "laeuft"].includes(String(r.ki_status)) ? { kiLaeuft: true } : {}) };
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// DER EINE LEAD — „was bisher war“ in lesbaren Zeilen
// ═══════════════════════════════════════════════════════════════════════════
const ANRUF_TITEL: Readonly<Record<string, string>> = {
  erreicht_interesse: "Erreicht, Interesse", erreicht_termin: "Erreicht, Termin vereinbart", erreicht_antrag: "Erreicht, will den Antrag machen", erreicht_kein_interesse: "Erreicht, kein Interesse",
  nicht_erreicht: "Nicht erreicht", mailbox: "Mailbox", nummer_falsch: "Falsche Nummer",
};
/**
 * Eine Zeile des Firmenverlaufs als Ereignis — oder null, wenn sie nur das Haus angeht (Dossier an Justin, Meldung an den Mitarbeiter,
 * Erinnerung, gestoppte Mails …). Unbekannte Zeilen der Art „global“ bleiben draußen: Neue interne Vermerke sollen die Seite nicht füllen.
 */
export function verlaufEreignis(l: { art?: unknown; ergebnis?: unknown; notiz?: unknown; agent_name?: unknown; agent_id?: unknown; created_at?: unknown }): DialerEreignis | null {
  const am = iso(l.created_at);
  if (!am) return null;
  const art = String(l.art ?? ""), e = String(l.ergebnis ?? "");
  const n = String(l.notiz ?? "").trim();
  const mensch = zahl(l.agent_id) ? vorname(l.agent_name) : null;
  const z = (a: DialerEreignis["art"], titel: string, t: string | null = null, von: string | null = mensch): DialerEreignis => ({ am, art: a, titel, text: t?.trim() || null, von });
  if (art === "protokoll" || e === "protokoll") {
    const dauer = / · ([\d:]+ (?:Min\.|Sek\.))\)\s*$/.exec(n)?.[1];
    return z("gespraech", `${PROTOKOLL_WORT}${dauer ? ` · ${dauer}` : ""}`, protokollOhneRahmen(n));
  }
  if (art === "anruf") return z("anruf", ANRUF_TITEL[e] ?? "Anruf", n || null);
  if (art === "notiz") {
    if (e === "website_falsch" || e === "website_ja") return null;
    return z("notiz", e === "folgetermin" || n.startsWith(RUECKRUF_IM_TEXT) ? "Rückruf eingetragen" : "Notiz", n.replace(/^Folgetermin nach der Prüf-Mail — /, "") || null);
  }
  if (art === "mail") return z("mail", /Prüf-Mail/i.test(n) ? "Angebot per Mail geschickt" : "Info-Mail geschickt", null);
  if (art === "sperre") return z("notiz", /aufgehoben/i.test(n) ? "Sperre aufgehoben" : "Nicht mehr kontaktieren", n.replace(/^Nicht mehr kontaktieren:\s*/, "") || null);
  if (art !== "global") return null;
  const wa = /whatsapp/i.test(String(l.agent_name ?? ""));
  switch (e) {
    case "anfrage": return z("eingang", "Hat sich gemeldet", /Meta-Sofortformular/i.test(n) ? "Über das Formular auf Instagram oder Facebook" : /über die Website|fiaon\.com/i.test(n) ? "Über die Website" : null, null);
    case "termin_gebucht": return z("termin", "Termin gebucht", ohneInterna(n), null);
    case "termin_eingetragen": return z("termin", "Termin gebucht", ohneInterna(n));
    case "termin_verschoben": return z("termin", "Termin verschoben", ohneInterna(n));
    case "termin_abgesagt": return z("termin", "Termin abgesagt", ohneInterna(n), null);
    case "gespraech_gefuehrt": return z("gespraech", "Gespräch geführt", ohneInterna(n));
    case "gespraech_nicht_zustande": return z("termin", "Gespräch kam nicht zustande", ohneInterna(n));
    // Die automatischen Erinnerungen vor einem Termin sagen nichts über den Stand — zwei je Termin würden die Zeitleiste füllen.
    case "gespraech_mail": return /Erinnerung/i.test(n) ? null : z("mail", /„nicht erreicht“/.test(n) ? "Mail „nicht erreicht“ geschickt" : "Mail zum Termin geschickt", null, null);
    case "lead_mail": return z("mail", /Nachfass/i.test(n) ? "Nachfass-Mail geschickt" : "Willkommens-Mail geschickt", null, null);
    case "ruecklaeufer": return z("mail", "Mail kam zurück", "Die Mailadresse stimmt nicht.", null);
    case "erzaehlt": return z(wa ? "whatsapp" : "gespraech", wa ? "Hat Mara auf WhatsApp erzählt" : "Hat am Telefon erzählt", n || null);
    case "gespraechsweg": return z("notiz", "Hat den Gesprächsweg gewählt", n.replace(/^Gesprächsweg gewählt:\s*/, "") || null, null);
    case "rueckruf": return z("eingang", "Bittet um einen Rückruf", null, null);
    // E-692: Aus „zuerst die Prüfung“ wurde doch ein Anruf — keine eigene Prüfungsseite, oder unsere Nachrichten kommen nicht an.
    case "anruf_noetig": { const [titel, ...rest] = n.split(": "); return rest.length ? z("notiz", titel, rest.join(": "), null) : z("notiz", "Anruf nötig", n || null, null); }
    case "selbst": return z("notiz", "Du wolltest selbst anrufen", null, null);
    case "whatsapp_ja": return z("notiz", "Ja zu WhatsApp", null);
    default: return null;
  }
}
/** Hinweise ans Team und Kennungen heraus — übrig bleibt, was wann mit wem war. */
function ohneInterna(n: string): string | null {
  return n.replace(/\s*Paketwunsch: [^.]*\.?/i, "").replace(/\s*Eine neue Zeit wählt es auf .*$/i, "").replace(/\s*Keine Mail und keine WhatsApp .*$/i, "").replace(/^Erstgespräch gebucht:\s*/i, "")
    .replace(/^Termin bei (\S+) eingetragen:\s*/i, "Bei $1: ").replace(/^Erstgespräch kam nicht zustande — /i, "").replace(/^Erstgespräch geführt \(([^)]*)\)\.?\s*/i, (_m, w) => `${w}. `).trim() || null;
}

/** „Anruf: Mailbox — hat Ansage“ → „hat Ansage“ */
const ohneAnrufKopf = (t: string | null): string | null => String(t ?? "").replace(ANRUF_NOTIZ, "").replace(/^[\s—–:.-]+/, "").trim() || null;

async function verlaufLesen(r: Roh, lauf: Lauf): Promise<{ ereignisse: DialerEreignis[]; erzaehlt: string | null }> {
  const nummer = telefonSchluessel(r.telefon);
  const angebotIds = r.angebote.map((a) => a.id);
  const still = (e: unknown) => { console.error("[DIALER] Verlauf:", String(e).slice(0, 160)); return [] as any[]; };
  const [log, post, wa, notizen, gespraeche] = await Promise.all([
    r.firmaId ? lauf`SELECT art, ergebnis, notiz, agent_name, agent_id, created_at FROM fiaon_firmen_log WHERE firma_id = ${r.firmaId} ORDER BY created_at DESC, id DESC LIMIT 200`.catch(still) as Promise<any[]> : Promise.resolve([] as any[]),
    r.firmaId ? lauf`
      SELECT p.richtung, p.art, p.betreff, p.auszug, p.am FROM fiaon_lead_post p
       WHERE p.anfrage_id IN (SELECT anfrage_id FROM fiaon_lead_weg WHERE firma_id = ${r.firmaId}) AND p.art IN ('antwort', 'von_hand')
       ORDER BY p.am DESC LIMIT 40`.catch(still) as Promise<any[]> : Promise.resolve([] as any[]),
    nummer ? lauf`
      SELECT richtung, typ, LEFT(COALESCE(NULLIF(text, ''), knopf, ''), 600) AS text, von, vorlage, created_at FROM fiaon_whatsapp
       WHERE RIGHT(REGEXP_REPLACE(nummer, '\\D', '', 'g'), 9) = ${nummer} AND typ <> 'reaction' AND COALESCE(status, '') <> 'fehler'
       ORDER BY created_at DESC LIMIT 40`.catch(still) as Promise<any[]> : Promise.resolve([] as any[]),
    angebotIds.length || r.anfrageId ? lauf`
      SELECT bezug_art, art, text, wiedervorlage_text, erstellt_von, erstellt_am FROM fiaon_global_notizen
       WHERE entfernt_am IS NULL AND COALESCE(text, '') <> ''
         AND ((bezug_art = 'angebot' AND bezug_id = ANY(${angebotIds.map(String)}::text[])) OR (bezug_art = 'anfrage' AND bezug_id = ${String(r.anfrageId ?? 0)}))
       ORDER BY erstellt_am DESC LIMIT 40`.catch(still) as Promise<any[]> : Promise.resolve([] as any[]),
    // Gespräche zu einem Angebot OHNE Karte stehen in keinem Verlauf (das Protokoll geht sonst an die Karte) — hier kommen sie direkt vom Anruf.
    angebotIds.length ? lauf`
      SELECT c.beginn, c.dauer_sek, c.zusammenfassung, d.ki->>'notiz' AS ki_notiz FROM fiaon_dialer_anruf d JOIN fiaon_calls c ON c.id = d.call_id
       WHERE d.firma_id IS NULL AND d.angebot_id = ANY(${angebotIds}::int[]) AND c.status = 'beendet' AND c.ohne_aufzeichnung_am IS NULL
         AND (COALESCE(c.zusammenfassung, '') <> '' OR COALESCE(d.ki->>'notiz', '') <> '')
       ORDER BY c.beginn DESC LIMIT 20`.catch(still) as Promise<any[]> : Promise.resolve([] as any[]),
  ]);

  const aus: DialerEreignis[] = [];
  for (const g of gespraeche) {
    const am = iso(g.beginn), sek = Number(g.dauer_sek) || 0;
    const teile = [String(g.ki_notiz ?? "").trim(), String(g.zusammenfassung ?? "").trim()].filter(Boolean);
    if (am && teile.length) aus.push({ am, art: "gespraech", titel: `${PROTOKOLL_WORT}${sek ? ` · ${sek >= 60 ? `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, "0")} Min.` : `${sek} Sek.`}` : ""}`, text: teile.join("\n\n"), von: null });
  }
  const anrufe = log.filter((l) => l.art === "anruf" && l.ergebnis !== "protokoll");
  const termine = log.filter((l) => l.ergebnis === "termin_gebucht");
  for (const l of log) {
    // Derselbe Satz steht doppelt da: Die Notiz am Anruf wird zusätzlich als „erzählt“ vermerkt, der Termin von Kalender und Mitarbeiter.
    if (l.ergebnis === "erzaehlt" && anrufe.some((a) => Math.abs(ms(a.created_at) - ms(l.created_at)) < 180_000 && String(a.notiz ?? "").slice(0, 60) === String(l.notiz ?? "").slice(0, 60))) continue;
    if (l.ergebnis === "termin_eingetragen" && termine.some((t) => Math.abs(ms(t.created_at) - ms(l.created_at)) < 180_000)) continue;
    const e = verlaufEreignis(l);
    if (e) aus.push(e);
  }
  for (const p of post) {
    const am = iso(p.am);
    if (am) aus.push({ am, art: "mail", titel: p.richtung === "ein" ? "Hat per Mail geschrieben" : "Du hast geschrieben", text: [text(p.betreff, 140), String(p.auszug ?? "").trim().slice(0, 1200)].filter(Boolean).join("\n") || null, von: null });
  }
  for (const w of wa) {
    const am = iso(w.created_at);
    if (!am) continue;
    const rein = w.richtung === "rein";
    const wer = rein ? null : /^mara/i.test(String(w.von ?? "")) || !w.von ? "Mara" : vorname(w.von);
    const inhalt = String(w.text ?? "").trim() || (w.typ === "audio" ? "Sprachnachricht" : ["image", "video", "document"].includes(String(w.typ)) ? "Datei" : null);
    if (!inhalt && w.typ !== "vorlage") continue;
    aus.push({ am, art: "whatsapp", titel: rein ? "Hat auf WhatsApp geschrieben" : w.typ === "vorlage" ? "WhatsApp-Vorlage geschickt" : "WhatsApp geschickt",
      // Vorlagen sind bei jedem Lead dieselben — der Anfang genügt, um sie zu erkennen.
      text: w.typ === "vorlage" && inhalt && inhalt.length > 160 ? `${text(inhalt, 159)}…` : inhalt, von: wer });
  }
  for (const a of r.angebote) {
    if (a.erstelltAm) aus.push({ am: a.erstelltAm, art: "angebot", titel: `${a.art} erstellt`, text: a.gueltigBis ? `Gültig bis ${datumLang(a.gueltigBis)}` : null, von: null });
    if (a.angenommenAm) aus.push({ am: a.angenommenAm, art: "angebot", titel: "Angebot angenommen", text: null, von: null });
    // Kontakte am Angebot stehen bei sicherer Zuordnung schon als Anruf an der Karte (angebotKontaktSpeichern schreibt beides).
    for (const k of a.kontakte) {
      if (anrufe.some((x) => Math.abs(ms(x.created_at) - ms(k.am)) < 180_000)) continue;
      const e = ergebnisAmAngebot(k);
      aus.push({ am: k.am, art: e ? "anruf" : "notiz", titel: e ? ANRUF_TITEL[e] : "Notiz zum Angebot", text: ohneAnrufKopf(k.notiz) || (k.rueckrufUm ? `Rückruf vereinbart: ${datumLang(k.rueckrufUm.slice(0, 10))}` : null), von: k.wer });
    }
  }
  for (const n of notizen) {
    const t = String(n.text ?? "").trim();
    const am = iso(n.erstellt_am);
    if (!am || t.startsWith(WEBSITE_FALSCH) || t.startsWith(WEBSITE_JA)) continue;
    const m = ANRUF_NOTIZ.exec(t);
    if (m) { const e = String(ERGEBNIS_AUS_TEXT.get(m[1])); aus.push({ am, art: "anruf", titel: ANRUF_TITEL[e] ?? "Anruf", text: ohneAnrufKopf(t), von: vorname(n.erstellt_von) }); continue; }
    aus.push({ am, art: n.art === "gespraech" ? "gespraech" : "notiz", titel: n.art === "gespraech" ? "Gesprächsnotiz" : "Notiz", text: t.slice(0, 2000), von: vorname(n.erstellt_von) });
  }
  // Ohne eine einzige Eingangszeile (sehr alte Karten) sagt wenigstens das Datum, seit wann der Lead da ist.
  if (r.firmaId && !aus.some((e) => e.art === "eingang")) aus.push({ am: r.lage.eingangAm, art: "eingang", titel: "Hat sich gemeldet", text: null, von: null });
  const erzaehlt = log.find((l) => l.ergebnis === "erzaehlt" && String(l.notiz ?? "").trim());
  return { ereignisse: aus.sort((a, b) => b.am.localeCompare(a.am)).slice(0, 120), erzaehlt: erzaehlt ? String(erzaehlt.notiz).trim() : null };
}

const kiText = (v: unknown): string | null => text(objekt(v).text, 400) || null;

export async function dialerLead(keyRoh: unknown, opt: { jetzt?: Date } = {}, lauf: Lauf = sqlPool): Promise<DialerLead | null> {
  const k = dialerKeyLesen(keyRoh);
  if (!k) return null;
  const b = await dialerBestand({ nur: k.key, jetzt: opt.jetzt }, lauf);
  const r = b.zeilen[0];
  if (!r) return null;
  const [zeilen, verlauf, dossierRoh, wegRoh] = await Promise.all([
    dialerZeilen(b), verlaufLesen(r, lauf),
    r.firmaId ? lauf`
      SELECT basis->'antworten' AS antworten, basis->>'wunschzeit' AS wunschzeit, basis->'register' AS register, basis->'signalLeise' AS signale, ki_status, ki->'kurz' AS kurz, ki->'branche' AS branche,
             ki->'personRolle' AS rolle, ki->'person'->'kurz' AS person, ki->'auffaelligkeiten' AS auffaellig
        FROM fiaon_lead_dossier WHERE firma_id = ${r.firmaId} AND basis IS NOT NULL ORDER BY id DESC LIMIT 6`.catch(() => []) as Promise<any[]> : Promise.resolve([] as any[]),
    r.anfrageId ? lauf`
      SELECT willkommen_am, stopp_am, abgemeldet_am, nachfass_stufe, nachfass_faellig FROM fiaon_lead_weg WHERE anfrage_id = ${r.anfrageId}`.catch(() => []) as Promise<any[]> : Promise.resolve([] as any[]),
  ]);
  const zeile = zeilen[0];
  const mitKi = dossierRoh.find((d) => d.ki_status === "fertig" || d.ki_status === "leer");
  const register = dossierRoh.map((d) => objekt(d.register)).find((x) => x.status === "eindeutig");
  const firmaCheck = kiText(mitKi?.kurz) ?? kiText(mitKi?.branche) ?? (register?.name ? [register.name, register.register, register.ort].filter(Boolean).join(" · ") : null);
  const personCheck = kiText(mitKi?.person) ?? kiText(mitKi?.rolle) ?? (register?.vertreterPasst === true && register.vertreterTreffer ? `Im Register: ${register.vertreterTreffer}` : null);
  const auffaellig = liste(mitKi?.auffaellig).map((x) => kiText(x)).filter((x): x is string => !!x).slice(0, 4);
  const antworten = liste(dossierRoh.find((d) => liste(d.antworten).length)?.antworten).map((x) => ({ frage: text(x?.frage, 160), antwort: text(x?.antwort, 240) })).filter((x) => x.frage && x.antwort);
  const w = wegRoh[0];
  const laeuft = !!w?.willkommen_am && !w.stopp_am && !w.abgemeldet_am && !!w.nachfass_faellig;
  const links = await angebotLinks(r.angebote);
  return {
    ...zeile,
    email: r.email, websites: kandidatenFuer(r), suche: suchLinks({ firma: r.website.firmaRoh || r.firma, name: r.name, ort: r.website.ort, land: landName(r.land), tel: zeile.waehlbar ?? (r.telefon || null) }),
    antworten, wunschzeit: text(dossierRoh.find((d) => d.wunschzeit)?.wunschzeit, 120) || null,
    check: firmaCheck || personCheck || auffaellig.length ? { firma: firmaCheck, person: personCheck, auffaellig } : null,
    erzaehlt: verlauf.erzaehlt,
    angebote: r.lage.angebote.map((a) => ({ ...a, link: links.get(a.id) ?? null })),
    verlauf: verlauf.ereignisse,
    einstieg: dialerEinstieg({ lage: r.lage, urteil: zeile, name: r.name, antworten, heute: b.heute }),
    nachfass: w?.willkommen_am ? { laeuft, naechsteAm: laeuft ? iso(w.nachfass_faellig) : null } : null,
    officeLink: r.firmaId ? `/agent/firmen?firma=${r.firmaId}` : r.angebote[0] ? `/agent/global-angebote?angebot=${encodeURIComponent(r.angebote[0].ref)}` : null,
  };
}
const landName = (l: string | null): string | null => (l === "DE" ? "Deutschland" : l === "AT" ? "Österreich" : l === "CH" ? "Schweiz" : l);

/**
 * Der Link zum Angebot. Justins Aufruf zählt nicht als Kundenbesuch — das erkennt die Angebotsseite an seiner Anmeldung. Eine Woche nach dem
 * Ablauf schließt sie ganz (Datensparsamkeit); ein Knopf, der dann ins Leere führt, erscheint gar nicht erst.
 */
async function angebotLinks(l: readonly AngebotRoh[]): Promise<Map<number, string>> {
  const aus = new Map<number, string>();
  if (!l.length) return aus;
  try {
    const { angebotKundenPfad, angebotTokenErzeugen, angebotLinkSpaetestens } = await import("./fiaon-global-angebot");
    for (const a of l) if (a.gueltigBis && angebotLinkSpaetestens(a.gueltigBis) > Date.now()) aus.set(a.id, angebotKundenPfad(angebotTokenErzeugen(a.ref, a.gueltigBis)));
  } catch (e) { console.error("[DIALER] Angebots-Link:", String(e).slice(0, 160)); }
  return aus;
}

// ═══════════════════════════════════════════════════════════════════════════
// BUCHEN — ein Ergebnis, eine Stelle
// ═══════════════════════════════════════════════════════════════════════════
type Von = "justin" | "ki" | "technik";
interface Buchung {
  ergebnis: DialerErgebnis; notiz: string | null; rueckruf: { tag: string; zeit: string | null } | null; temperatur?: string | null;
  /** Berichtigt gerade ein „Kein Interesse“ oder „Falsche Nummer“ — dann gilt der Stand der Karte nicht mehr. */
  nahmNeinZurueck?: boolean;
  /** Wann telefoniert wurde (ohne = jetzt) — nur ein Termin vom selben Tag bekommt dieses Ergebnis. */
  gespraechAm?: string | null;
}

/** Ein Anruf, ein Vorgang nach dem anderen: Justins Klick, die KI und der Takt laufen im selben Prozess und dürfen sich nie überholen. */
const schlange = new Map<string, Promise<unknown>>();
function nacheinander<T>(schluessel: string, fn: () => Promise<T>): Promise<T> {
  const lauf = (schlange.get(schluessel) ?? Promise.resolve()).catch(() => {}).then(fn);
  const ende: Promise<void> = lauf.then(() => {}, () => {}).then(() => { if (schlange.get(schluessel) === ende) schlange.delete(schluessel); });
  schlange.set(schluessel, ende);
  return lauf;
}

const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const mitWochentag = (tag: string) => `${WT[new Date(`${tag}T12:00:00Z`).getUTCDay()]} ${datumKurz(tag)}`;
const rueckrufWort = (r: { tag: string; zeit: string | null }) => `Rückruf ${mitWochentag(r.tag)}${r.zeit ? ` ${r.zeit}` : ""}${dialerRuhetag(r.tag) === "Feiertag" ? " (Feiertag)" : ""} eingetragen`;
const fremdSatz = (f: { tag: string; bleibt: boolean } | null | undefined): string[] => (!f ? [] : [f.bleibt ? "Der Rückruf aus dem Team bleibt stehen" : `Ersetzt den Rückruf des Teams vom ${mitWochentag(f.tag)}`]);
const seite = (key: DialerKey) => `/chef/s/global-anrufen?lead=${key}`;
const buchErgebnis = (v: unknown): DialerErgebnis | null => (Object.prototype.hasOwnProperty.call(DIALER_ERGEBNIS_TEXT, String(v ?? "")) ? (String(v) as DialerErgebnis) : null);

function rumpfLesen(body: any): DialerErg<{ ergebnis: DialerErgebnis | null; notiz: string | null; rueckruf: Buchung["rueckruf"] }> {
  const ergebnis = buchErgebnis(body?.ergebnis);
  if (body?.ergebnis && !ergebnis) return nein(400, "Dieses Ergebnis gibt es nicht.", "ergebnis");
  const notiz = String(body?.notiz ?? "").replace(/\r/g, "").trim().slice(0, 1500) || null;
  if (!body?.rueckrufTag) return { ok: true, ergebnis, notiz, rueckruf: null };
  const p = dialerRueckrufPruefen(body.rueckrufTag, body.rueckrufZeit, berlinToday(), new Date());
  if (!p.ok || !p.tag) return nein(400, p.fehler ?? "Der Tag für den Rückruf ist ungültig.", "rueckruf");
  return { ok: true, ergebnis, notiz, rueckruf: { tag: p.tag, zeit: p.zeit ?? null } };
}

/** Eine Aufgabe auf Justins eigenem Brett — nie bei einem Mitarbeiter (sein Konto steht in keiner Zuteilung, sie fiele sonst dem Team zu). */
async function aufgabeAnlegen(e: { schluessel: string; titel: string; text: string; faelligAm: string; key: DialerKey; personId: number | null }): Promise<boolean> {
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  const a = await auftragFuerKunden({
    personId: e.personId, ref: null, titel: e.titel.slice(0, 160), text: e.text, faelligAm: e.faelligAm, schluessel: e.schluessel,
    quelle: "global", bereich: "sonstiges", link: seite(e.key), anBetreiber: true, autorName: "Leads anrufen", anlageText: "Aus dem Telefonat auf der Seite „Leads anrufen“.",
  }).catch((err) => { console.error("[DIALER] Aufgabe:", String(err).slice(0, 160)); return null; });
  return !!a?.id;
}
/** Der nächste Werktag in Berlin — für Aufgaben ohne genannten Tag. */
function naechsterWerktag(ab: Date = new Date()): string {
  const d = new Date(`${berlinToday(ab)}T12:00:00Z`);
  do { d.setUTCDate(d.getUTCDate() + 1); } while (d.getUTCDay() === 0 || d.getUTCDay() === 6 || istFeiertag("DE", d.toISOString().slice(0, 10)));
  return d.toISOString().slice(0, 10);
}

/** Der volle Notiztext für die Karte: was war, dazu die Notiz. */
const anrufText = (b: Buchung) => `Anruf: ${DIALER_ERGEBNIS_TEXT[b.ergebnis]}${b.notiz ? ` — ${b.notiz}` : ""}`;

/** Ein gebuchtes Global-Gespräch, das schon angefangen hat oder vorbei ist, aber noch kein Ergebnis trägt. */
const terminWartet = (t: Roh["termin"]): boolean => !!t && t.status === "gebucht" && t.quelle === "global" && t.personId !== null && ms(t.beginn) <= Date.now();
/**
 * Gehört der Anruf zu diesem Termin? Nur am selben Tag. „Interesse“ von heute belegt nicht, dass das Gespräch von vor vierzig Tagen stattfand, und
 * „nicht erreicht“ nicht, dass er damals nicht erschien — ein älterer Termin bleibt im Kalender, wie er ist (dort steht „Ergebnis fehlt“).
 */
const vomSelbenTag = (t: NonNullable<Roh["termin"]>, gespraechAm: string | null | undefined): boolean => berlinToday(new Date(t.beginn)) === berlinToday(gespraechAm ? new Date(gespraechAm) : new Date());
/**
 * Dem Gespräch im Kalender sein Ergebnis geben — ohne Mail an den Lead. Solange es auf „gebucht“ steht, bliebe der Stand der Anfrage auf
 * „Termin“, egal was am Anruf eingetragen wird.
 */
async function terminNachtragen(t: NonNullable<Roh["termin"]>, ergebnis: DialerErgebnis, wer: DialerWer, standFolgt: boolean): Promise<string> {
  const { globalTerminErgebnis } = await import("./fiaon-global-termin");
  const gesprochen = ergebnis === "erreicht_interesse" || ergebnis === "erreicht_termin";
  await globalTerminErgebnis({
    terminId: t.id, personId: Number(t.personId), beginn: new Date(t.beginn), agent: { id: wer.id, name: wer.name },
    ergebnis: gesprochen ? "erledigt" : "verpasst", grund: gesprochen ? null : ergebnis === "erreicht_kein_interesse" ? "kein_interesse" : ergebnis === "nummer_falsch" ? "nummer_falsch" : "nicht_erschienen",
    notiz: null, ohneMail: true, vonAnrufseite: { standFolgt },
  });
  return gesprochen ? "Gespräch als geführt eingetragen" : "Termin als nicht zustande gekommen eingetragen";
}

/**
 * Ein Ergebnis eintragen — an der richtigen Stelle, genau einmal:
 *   1. Ein gebuchtes Gespräch von heute, dessen Zeit gekommen oder vorbei ist, bekommt sein Ergebnis (terminNachtragen) — nur auf Justins Klick: KI
 *      und Technik fassen den Kalender nicht an.
 *   2. Karte, die schon weiter ist (Termin steht bevor, Antrag, Klient) → nur eine Notiz; ein Anruf-Ergebnis würfe sie zurück.
 *   3. Karte mit sicher zugeordnetem, offenem Angebot → angebotKontaktSpeichern: schreibt Angebot UND Karte, sonst nichts dazu.
 *   4. Jede andere Karte → firmaAnrufSpeichern (derselbe Weg wie im Office: Status, Wiedervorlage, Lead-Stand, Auftrag).
 *   5. Angebot ohne Karte → am Angebot; ist es nicht mehr offen, als Gesprächsnotiz in der Global-Lage.
 * Nirgends geht eine Mail oder WhatsApp an den Lead, und niemand wird zum Zuständigen (Optionen aus E-611 an firmaAnrufSpeichern).
 */
interface Gebucht {
  saetze: string[]; logId: number | null;
  /** Fehlt noch der Satz, wann der Lead wieder dran ist? Er kommt erst, wenn alles steht — aus der frisch gelesenen Lage, nicht aus dem Plan. */
  standFehlt: boolean;
  /** Ab dieser Zeile im Firmenverlauf gehört alles zu dieser Buchung (null = kein Firmenverlauf). */
  abLogId: number | null;
  /** Anruf-Aufträge, die sich dadurch geschlossen haben. */
  auftraegeZu: number[];
}
async function buchen(key: DialerKey, b: Buchung, von: Von, wer: DialerWer): Promise<DialerErg<Gebucht>> {
  const bestand = await dialerBestand({ nur: key });
  const r = bestand.zeilen[0];
  if (!r) return nein(404, "Diesen Lead gibt es nicht mehr. Bitte lade die Seite neu.");
  const opts = { ohneWhatsApp: true, rueckrufAgentId: wer.id, ohneBesitz: true, notizPflicht: false };
  const jetztMs = Date.now();
  const saetze: string[] = [`${DIALER_ERGEBNIS_TEXT[b.ergebnis]} eingetragen`];
  const { firmaAnrufSpeichern, firmaNotizSpeichern } = await import("../routes/fiaon-firmen");
  const [vorher] = r.firmaId ? ((await sqlPool`SELECT COALESCE(MAX(id), 0)::int AS id, (SELECT status FROM fiaon_firmen_leads WHERE id = ${r.firmaId}) AS status FROM fiaon_firmen_log WHERE firma_id = ${r.firmaId}`) as any[]) : [];
  const kartenStatus = String(vorher?.status ?? "");
  const t = r.termin;
  const abLogId = r.firmaId ? Number(vorher?.id) || 0 : null;
  let auftraegeZu: number[] = [];
  const nurNotiz = kartenStatus === "antrag" || kartenStatus === "kunde" || (kartenStatus === "termin" && !!t && t.status === "gebucht" && ms(t.beginn) > jetztMs);

  // „Termin vereinbart“ verlangt einen Termin im Kalender. Hat Justin stattdessen einen Tag genannt, ist das sein Rückruf.
  let ergebnis = b.ergebnis;
  if (ergebnis === "erreicht_termin" && !nurNotiz) {
    const imKalender = r.firmaId ? await (await import("./fiaon-lead-takt")).terminGebuchtFuerFirma(r.firmaId).catch(() => false) : !!t && t.status === "gebucht" && ms(t.beginn) > jetztMs;
    if (!imKalender || terminWartet(t)) {
      if (!b.rueckruf) return nein(400, "Im Kalender steht noch kein Termin. Wähl „Rückruf“ mit Tag und Uhrzeit, dann erinnert dich die Plattform.", "rueckruf");
      ergebnis = "erreicht_interesse";
      saetze[0] = `${DIALER_ERGEBNIS_TEXT[ergebnis]} eingetragen`;
    }
  }

  if (von === "justin" && terminWartet(t)) {
    saetze.push(vomSelbenTag(t!, b.gespraechAm) ? await terminNachtragen(t!, ergebnis, wer, !!r.firmaId && !nurNotiz)
      : `Der Termin vom ${datumKurz(berlinToday(new Date(t!.beginn)))} bleibt ohne Ergebnis im Kalender`);
  }

  // „Nicht erreicht“ lässt den Stand der Karte stehen. Gilt der nicht mehr, muss sie zurück in die Reihe: ein Nein, das gerade berichtigt wird oder
  // über das eine neue Nachricht hinweggegangen ist, und ein Termin, der vorbei ist.
  const urteil = dialerEinordnen(r.lage, bestand.jetzt, bestand.heute);
  const wiederOeffnen = ["kein_interesse", "ungueltig"].includes(kartenStatus)
    ? !!b.nahmNeinZurueck || !["abgelehnt", "falsche_nummer"].includes(urteil.gruppe) : kartenStatus === "termin" && !nurNotiz;
  const optsKarte = { ...opts, wiederOeffnen };
  const mitRueckruf = b.rueckruf && ["erreicht_interesse", "nicht_erreicht", "mailbox"].includes(ergebnis) ? b.rueckruf : null;
  const alsAufgabe = async (rr: { tag: string; zeit: string | null }) => {
    const { rueckrufSatz } = await import("@shared/fiaon-lead-takt");
    if (await aufgabeAnlegen({ schluessel: `dialer-rueckruf:${key}:${rr.tag}`, key, personId: r.personId, faelligAm: rr.tag, titel: `Rückruf: ${r.name || r.firma || "Lead"}`,
      text: [rueckrufSatz(rr.tag, rr.zeit), r.telefon ? `Telefon: ${r.telefon}` : "", b.notiz ? `Notiz: ${b.notiz}` : ""].filter(Boolean).join("\n") })) saetze.push(rueckrufWort(rr));
  };

  if (r.firmaId) {
    const offenesAngebot = r.angebote.find((a) => a.sicher && a.roherStatus === "offen");
    if (nurNotiz) {
      const erg = await firmaNotizSpeichern(r.firmaId, anrufText({ ...b, ergebnis }), wer);
      if (!erg.ok) return nein(erg.status, erg.error, erg.feld);
      saetze[0] = `${DIALER_ERGEBNIS_TEXT[ergebnis]} als Notiz eingetragen`;
      if (mitRueckruf) await alsAufgabe(mitRueckruf);
    } else {
      const anDieKarte = async () => firmaAnrufSpeichern(r.firmaId!, {
        ergebnis, notiz: b.notiz, einschaetzung: b.temperatur ?? null, ...(mitRueckruf ? { wiedervorlage: mitRueckruf.tag, rueckrufZeit: mitRueckruf.zeit ?? "" } : {}),
      }, wer, optsKarte);
      const vonDerKarte = (erg: { fremderRueckruf?: unknown; stand?: unknown }) => {
        // An die Karte passt nur EIN Rückruf: Trägt Justin seinen ein, ersetzt er den des Teams — das soll er wissen, nicht erst der Kollege merken.
        saetze.push(...fremdSatz(erg.fremderRueckruf as { tag: string; bleibt: boolean } | undefined));
        auftraegeZu = zahlen(liste((erg.stand as { geschlossen?: unknown } | null | undefined)?.geschlossen));
      };
      const amAngebot = ergebnis === "erreicht_interesse" ? (mitRueckruf ? "rueckruf" : "erreicht") : ergebnis === "nicht_erreicht" && !mitRueckruf ? "nicht_erreicht" : null;
      // Nach dem Gesprächs-Ergebnis steht die Karte nicht mehr auf „Termin“ — sonst schriebe der Weg über das Angebot nur eine Notiz.
      const [jetzt] = (await sqlPool`SELECT status FROM fiaon_firmen_leads WHERE id = ${r.firmaId}`) as any[];
      if (offenesAngebot && amAngebot && !(KARTE_NUR_NOTIZ as readonly string[]).includes(String(jetzt?.status ?? ""))) {
        const { angebotKontaktSpeichern } = await import("./fiaon-global-backoffice");
        const erg = await angebotKontaktSpeichern(offenesAngebot.id, { ergebnis: amAngebot, notiz: b.notiz, tag: mitRueckruf?.tag, zeit: mitRueckruf?.zeit ?? "" }, wer, optsKarte);
        if (!erg.ok) return nein(erg.status, erg.error, erg.feld);
        saetze.push("Steht auch am Angebot");
        if (erg.anKarte) vonDerKarte(erg.anKarte);
        // Die Karte schreibt er mit — außer er hält den Vermerk für einen Doppelklick oder ordnet das Angebot einer anderen Karte zu. Ohne
        // Anruf an DIESER Karte bliebe der Lead „nie angerufen“ und käme sofort wieder.
        const [da] = (await sqlPool`SELECT 1 AS da FROM fiaon_firmen_log WHERE firma_id = ${r.firmaId} AND agent_id = ${wer.id} AND id > ${Number(vorher?.id) || 0} AND art = 'anruf' LIMIT 1`) as any[];
        if (!da) { const k = await anDieKarte(); if (!k.ok) return nein(k.status, k.error, k.feld); vonDerKarte(k as any); }
      } else {
        const erg = await anDieKarte();
        if (!erg.ok) return nein(erg.status, erg.error, erg.feld);
        vonDerKarte(erg as any);
      }
      if (mitRueckruf) saetze.push(rueckrufWort(mitRueckruf));
    }
    const [zeile] = (await sqlPool`
      SELECT id FROM fiaon_firmen_log WHERE firma_id = ${r.firmaId} AND agent_id = ${wer.id} AND id > ${Number(vorher?.id) || 0} AND art IN ('anruf', 'notiz')
       ORDER BY (art = 'anruf') DESC, id DESC LIMIT 1`) as any[];
    return { ok: true, saetze, logId: zahl(zeile?.id), standFehlt: !nurNotiz && !mitRueckruf, abLogId, auftraegeZu };
  }

  // ── Angebot ohne Karte ──
  const a = r.angebote[0];
  if (a.roherStatus === "offen") {
    // Das Angebot kennt nur vier Ergebnisse. Alles andere steht als „Anruf: …“ in der Notiz — von dort liest es ergebnisAmAngebot zurück.
    const wort = ergebnis === "erreicht_interesse" ? (mitRueckruf ? "rueckruf" : "erreicht") : ergebnis === "nicht_erreicht" && !mitRueckruf ? "nicht_erreicht" : mitRueckruf ? "rueckruf" : "sonstiges";
    const eigenesWort = (ergebnis === "erreicht_interesse" && (wort === "rueckruf" || wort === "erreicht")) || (ergebnis === "nicht_erreicht" && wort === "nicht_erreicht");
    const { angebotKontaktSpeichern } = await import("./fiaon-global-backoffice");
    const erg = await angebotKontaktSpeichern(a.id, { ergebnis: wort, notiz: eigenesWort ? b.notiz : anrufText({ ...b, ergebnis }), tag: mitRueckruf?.tag, zeit: mitRueckruf?.zeit ?? "" }, wer, opts);
    if (!erg.ok) return nein(erg.status, erg.error, erg.feld);
  } else {
    const { rueckrufSatz } = await import("@shared/fiaon-lead-takt");
    const { lageNotizSchreiben } = await import("./fiaon-chef-global-lage");
    const erg = await lageNotizSchreiben({ bezugArt: "angebot", bezugId: String(a.id), art: "gespraech", text: anrufText({ ...b, ergebnis }), ...(mitRueckruf ? { wiedervorlageAm: mitRueckruf.tag, wiedervorlageText: rueckrufSatz(mitRueckruf.tag, mitRueckruf.zeit) } : {}) }, wer);
    if (!erg.ok) return nein(erg.status, erg.error);
  }
  if (mitRueckruf) saetze.push(rueckrufWort(mitRueckruf));
  return { ok: true, saetze, logId: null, standFehlt: !mitRueckruf, abLogId: null, auftraegeZu };
}

/**
 * Wann ist der Lead wieder dran? Gelesen, nachdem alles eingetragen ist — vorher kam der Satz aus dem Plan und versprach „Wieder dran am Di 22.12.“,
 * während die Karte noch unter „Kein Interesse“ stand oder auf dem Rückruf eines Kollegen drei Tage später.
 */
async function wiederDranSatz(key: DialerKey, ergebnis: DialerErgebnis): Promise<string | null> {
  if (NEIN.includes(ergebnis)) return null;
  const b = await dialerBestand({ nur: key });
  const r = b.zeilen[0];
  if (!r) return null;
  const u = dialerEinordnen(r.lage, b.jetzt, b.heute);
  return u.wiederAm ?? (["abgelehnt", "falsche_nummer", "gesperrt", "pruefung"].includes(u.gruppe) ? `Bleibt unter „${DIALER_GRUPPEN.find((g) => g.key === u.gruppe)!.titel}“` : null);
}

/**
 * Justin berichtigt, was KI oder Technik eingetragen hatten: Die alte Anruf-Zeile an der Karte wird zur Notiz. Gelöscht wird nichts — aber für
 * EIN Gespräch zählt danach nur noch EIN Anruf.
 */
async function alteZeileZurNotiz(alt: { ergebnis: string; logId: number | null }, firmaId: number | null): Promise<void> {
  if (!alt.logId || !firmaId) return;
  const wort = DIALER_ERGEBNIS_TEXT[alt.ergebnis as DialerErgebnis] ?? alt.ergebnis;
  await sqlPool`
    UPDATE fiaon_firmen_log SET art = 'notiz', ergebnis = NULL, notiz = CONCAT_WS(' — ', ${`Berichtigt (vorher „${wort}“)`}::text, NULLIF(notiz, ''))
     WHERE id = ${alt.logId} AND firma_id = ${firmaId} AND art = 'anruf'`.catch((e) => console.error("[DIALER] Berichtigen:", String(e).slice(0, 160)));
}
/**
 * Dasselbe am Angebot — dort VOR dem neuen Eintrag: angebotKontaktSpeichern hält zwei gleiche Vermerke binnen einer Minute für einen Doppelklick
 * und schriebe sonst nichts. Eine Kennung je Anruf gibt es am Angebot nicht; der alte Vermerk entstand kurz nach dem alten Anspruch.
 * updated_at bleibt unberührt. Zurück kommt der Weg zurück, falls das neue Buchen scheitert.
 */
async function vermerkZuruecknehmen(ziel: { firmaId: number | null; angebotId: number | null }, am: unknown, wer: DialerWer): Promise<() => Promise<void>> {
  const seit = new Date(ms(am) - 2000), bis = new Date(seit.getTime() + 60_000);
  const notizen = ziel.firmaId || !ziel.angebotId ? [] : (await sqlPool`
    UPDATE fiaon_global_notizen SET entfernt_am = NOW(), entfernt_von = ${wer.name}
     WHERE bezug_art = 'angebot' AND bezug_id = ${String(ziel.angebotId)} AND erstellt_agent_id = ${wer.id} AND text LIKE 'Anruf: %' AND entfernt_am IS NULL AND erstellt_am >= ${seit} AND erstellt_am < ${bis}
    RETURNING id`) as any[];
  const istAlt = `x->>'art' = 'kontakt' AND x->>'agentId' = $1 AND CASE WHEN (x->>'am') ~ '^\\d{4}-\\d{2}-\\d{2}T' THEN (x->>'am')::timestamptz >= $2::timestamptz AND (x->>'am')::timestamptz < $3::timestamptz ELSE FALSE END`;
  // Mit Karte: jeder Vermerk, der zu ihr gehört (firmaId steht im Eintrag). Ohne Karte: nur dieses eine Angebot.
  const alt = (await sqlPool.unsafe(`
    SELECT a.id, jsonb_agg(x) AS alt FROM fiaon_global_angebote a, jsonb_array_elements(CASE WHEN jsonb_typeof(a.verlauf) = 'array' THEN a.verlauf ELSE '[]'::jsonb END) x
     WHERE ${istAlt} AND (CASE WHEN $4::int IS NULL THEN a.id = $5::int ELSE x->>'firmaId' = $4::int::text END) GROUP BY a.id`, [String(wer.id), seit.toISOString(), bis.toISOString(), ziel.firmaId, ziel.angebotId])) as any[];
  for (const z of alt) {
    await sqlPool.unsafe(`
      UPDATE fiaon_global_angebote SET verlauf = COALESCE((SELECT jsonb_agg(x ORDER BY o) FROM jsonb_array_elements(verlauf) WITH ORDINALITY AS q(x, o) WHERE NOT (${istAlt})), '[]'::jsonb)
       WHERE id = $4::int AND jsonb_typeof(verlauf) = 'array'`, [String(wer.id), seit.toISOString(), bis.toISOString(), Number(z.id)]);
  }
  return async () => {
    if (notizen.length) await sqlPool`UPDATE fiaon_global_notizen SET entfernt_am = NULL, entfernt_von = NULL WHERE id = ANY(${notizen.map((n) => Number(n.id))}::int[])`;
    for (const z of alt) await sqlPool`UPDATE fiaon_global_angebote SET verlauf = COALESCE(verlauf, '[]'::jsonb) || ${sqlPool.json(liste(z.alt) as any)} WHERE id = ${Number(z.id)}`;
  };
}

interface AnrufZeile {
  callId: number; key: DialerKey; firmaId: number | null; angebotId: number | null; agentId: number | null;
  status: string; beginn: string | null; ende: string | null; dauerSek: number | null; angenommen: string | null; transkriptStatus: string | null; hatTranskript: boolean; hatAufnahme: boolean;
  ohneAufzeichnung: boolean; protokoll: string | null; ergebnis: DialerErgebnis | null; ergebnisVon: Von | null; ergebnisAm: string | null; kiStatus: DialerKiStatus; kiGrund: string | null; kiVersuche: number;
  ki: DialerKi | null; erledigt: string[]; uebernommenAm: string | null;
  /** So lange liegt das Gespräch gerade vor Justin (die Seite meldet sich) · er hat „Später entscheiden“ geklickt · seine Zeile im Verlauf. */
  offenBis: string | null; spaeterAm: string | null; logId: number | null;
}
function kiAus(v: unknown): DialerKi | null {
  const o = objekt(v);
  return Object.keys(o).length ? ({ ergebnis: null, sicher: false, beleg: null, notiz: "", temperatur: null, rueckruf: null, mail: null, whatsapp: null, website: null, keinKontakt: false, ...o, aufgaben: liste(o.aufgaben), offen: liste(o.offen).map(String) } as DialerKi) : null;
}
async function anrufZeile(callId: number): Promise<AnrufZeile | null> {
  if (!Number.isInteger(callId) || callId <= 0) return null;
  const [z] = (await sqlPool`
    SELECT d.*, c.status, c.beginn, c.ende, c.dauer_sek, c.angenommen_von, c.transkript_status, c.zusammenfassung, c.ohne_aufzeichnung_am, c.agent_id AS call_agent_id,
           (c.recording_url IS NOT NULL) AS hat_aufnahme, LENGTH(COALESCE(c.transkript, '')) >= 8 AS hat_transkript
      FROM fiaon_dialer_anruf d JOIN fiaon_calls c ON c.id = d.call_id WHERE d.call_id = ${callId}`) as any[];
  if (!z) return null;
  const firmaId = zahl(z.firma_id), angebotId = zahl(z.angebot_id);
  return {
    callId, firmaId, angebotId, key: firmaId ? `k${firmaId}` : `a${angebotId ?? 0}`, agentId: zahl(z.agent_id) ?? zahl(z.call_agent_id), status: String(z.status ?? ""), beginn: iso(z.beginn), ende: iso(z.ende),
    dauerSek: z.dauer_sek == null ? null : Number(z.dauer_sek), angenommen: z.angenommen_von ?? null, transkriptStatus: z.transkript_status ?? null, hatTranskript: !!z.hat_transkript, hatAufnahme: !!z.hat_aufnahme,
    ohneAufzeichnung: !!z.ohne_aufzeichnung_am || z.transkript_status === "entfaellt", protokoll: z.ohne_aufzeichnung_am ? null : z.zusammenfassung ?? null, ergebnis: buchErgebnis(z.ergebnis), ergebnisVon: (z.ergebnis_von ?? null) as Von | null,
    ergebnisAm: iso(z.ergebnis_am), kiStatus: String(z.ki_status) as DialerKiStatus, kiGrund: z.ki_grund ?? null, kiVersuche: Number(z.ki_versuche) || 0, ki: kiAus(z.ki), erledigt: liste(z.erledigt).map(String), uebernommenAm: iso(z.uebernommen_am),
    offenBis: iso(z.offen_bis), spaeterAm: iso(z.spaeter_am), logId: zahl(z.log_id),
  };
}
/**
 * Bekam das Angebot erst nach dem Anruf eine Lead-Karte, gehört das Gespräch jetzt dorthin — samt Protokoll. Ohne das hinge es an einem Schlüssel,
 * den es in der Reihe nicht mehr gibt, und ließe sich nie abschließen.
 */
async function zurKarteNachziehen(a: AnrufZeile): Promise<AnrufZeile> {
  if (a.firmaId || !a.angebotId) return a;
  const firmaId = (await dialerBestand({ nur: a.key })).karteZuAngebot.get(a.angebotId) ?? null;
  if (!firmaId) return a;
  await sqlPool`UPDATE fiaon_dialer_anruf SET firma_id = ${firmaId}, updated_at = NOW() WHERE call_id = ${a.callId} AND firma_id IS NULL`;
  await sqlPool`UPDATE fiaon_calls SET firma_id = ${firmaId} WHERE id = ${a.callId} AND firma_id IS NULL`;
  await (await import("./fiaon-transkript")).anrufInDieAkte(a.callId).catch((e) => console.error("[DIALER] Protokoll zur Karte:", String(e).slice(0, 160)));
  return { ...a, firmaId, key: `k${firmaId}` };
}
/**
 * Steht an der Karte (oder am Angebot) seit diesem Gespräch schon ein Ergebnis, das ein Mensch eingetragen hat, oder lief ein neueres Gespräch? Dann
 * hat, was KI oder Technik zu diesem hier noch wissen, nichts mehr zu melden.
 */
async function spaeterSchonEingetragen(a: AnrufZeile): Promise<boolean> {
  if (!a.beginn) return false;
  const [neuer] = (await sqlPool`
    SELECT 1 AS da FROM fiaon_dialer_anruf d JOIN fiaon_calls c ON c.id = d.call_id
     WHERE d.call_id <> ${a.callId} AND c.beginn > ${a.beginn} AND c.status NOT IN ('abgebrochen', 'fehlgeschlagen')
       AND ((${a.firmaId}::int IS NOT NULL AND d.firma_id = ${a.firmaId}) OR (${a.firmaId}::int IS NULL AND d.angebot_id = ${a.angebotId})) LIMIT 1`) as any[];
  if (neuer) return true;
  if (a.firmaId) {
    const [z] = (await sqlPool`
      SELECT 1 AS da FROM fiaon_firmen_log
       WHERE firma_id = ${a.firmaId} AND art = 'anruf' AND COALESCE(ergebnis, '') <> 'protokoll' AND agent_id IS NOT NULL AND created_at >= ${a.beginn} LIMIT 1`) as any[];
    return !!z;
  }
  const r = (await dialerBestand({ nur: a.key })).zeilen[0];
  return !!r?.lage.letzterAnruf && ms(r.lage.letzterAnruf.am) >= ms(a.beginn);
}
/** Sätze, die nur bis zur nächsten Buchung stimmen. */
const STAND_SATZ = /^Wieder dran |^Bleibt unter |^Steht auch |^Der Rückruf aus dem Team |^Ersetzt den Rückruf |^Der Termin vom /;
const BRETT_SATZ = /Aufgaben? auf deinem Brett$/;
async function erledigtMerken(callId: number, saetze: string[], opt: { ersetzen?: boolean; ohne?: RegExp } = {}): Promise<string[]> {
  const [z] = (await sqlPool`SELECT erledigt FROM fiaon_dialer_anruf WHERE call_id = ${callId}`) as any[];
  // Nach einer Berichtigung gelten die alten Sätze nicht mehr („Nicht erreicht eingetragen“ neben „Interesse eingetragen“).
  const alt = opt.ersetzen ? liste(z?.erledigt).map(String).filter((s) => !/ eingetragen$/.test(s) && !STAND_SATZ.test(s)) : liste(z?.erledigt).map(String);
  const neu = Array.from(new Set([...alt.filter((s) => !opt.ohne?.test(s)), ...saetze])).slice(-14);
  await sqlPool`UPDATE fiaon_dialer_anruf SET erledigt = ${sqlPool.json(neu as any)}, updated_at = NOW() WHERE call_id = ${callId}`;
  return neu;
}

/**
 * Das Ergebnis EINES Gesprächs eintragen. Der Anspruch kommt zuerst: Nur wer das leere Feld bekommt, bucht. Justin darf danach überschreiben —
 * KI und Technik nie. Scheitert das Buchen, wird der Anspruch zurückgegeben, sonst wäre das Feld belegt und nichts eingetragen.
 */
async function anrufBuchen(roh: AnrufZeile, b: Buchung, von: Von, wer: DialerWer): Promise<DialerErg<{ erledigt: string[]; doppelt: boolean }>> {
  const a = await zurKarteNachziehen(roh);
  // Auch je Lead nacheinander: „Schon gesprochen? Ergebnis eintragen“ läuft ohne Anruf-Kennung und dürfte die KI sonst mitten in der Prüfung überholen.
  return nacheinander(`lead:${a.key}`, async () => {
    if (von !== "justin" && !a.ergebnis && await spaeterSchonEingetragen(a)) return { ok: true, erledigt: a.erledigt, doppelt: true };
    const [anspruch] = (await sqlPool`
      WITH alt AS (SELECT call_id, ergebnis, ergebnis_von, ergebnis_am, log_id, auftraege_zu FROM fiaon_dialer_anruf WHERE call_id = ${a.callId} FOR UPDATE)
      UPDATE fiaon_dialer_anruf d SET ergebnis = ${b.ergebnis}, ergebnis_von = ${von}, ergebnis_am = NOW(), updated_at = NOW()
        FROM alt
       WHERE d.call_id = alt.call_id AND (alt.ergebnis IS NULL OR (${von === "justin"}::boolean AND alt.ergebnis <> ${b.ergebnis}))
      RETURNING alt.ergebnis AS alt_ergebnis, alt.ergebnis_von AS alt_von, alt.ergebnis_am AS alt_am, alt.log_id AS alt_log, alt.auftraege_zu AS alt_auftraege`) as any[];
    if (!anspruch) return { ok: true, erledigt: a.erledigt, doppelt: true };
    const zurueck = () => sqlPool`
      UPDATE fiaon_dialer_anruf SET ergebnis = ${anspruch.alt_ergebnis ?? null}, ergebnis_von = ${anspruch.alt_von ?? null}, ergebnis_am = ${anspruch.alt_am ?? null}, updated_at = NOW()
       WHERE call_id = ${a.callId} AND ergebnis = ${b.ergebnis} AND ergebnis_von = ${von}`.catch((e) => console.error("[DIALER] Anspruch zurückgeben:", String(e).slice(0, 160)));
    const berichtigt = !!anspruch.alt_ergebnis;
    let wiederherstellen: (() => Promise<void>) | null = null;
    try {
      if (berichtigt) wiederherstellen = await vermerkZuruecknehmen(a, anspruch.alt_am, wer);
      const erg = await buchen(a.key, { ...b, gespraechAm: a.beginn, nahmNeinZurueck: berichtigt && NEIN.includes(String(anspruch.alt_ergebnis)) }, von, wer);
      if (!erg.ok) { await wiederherstellen?.(); await zurueck(); return erg; }
      const zuvorZu = zahlen(liste(anspruch.alt_auftraege));
      const wiederAuf = berichtigt && ["nicht_erreicht", "mailbox"].includes(b.ergebnis);
      if (wiederAuf) await auftraegeWiederAuf(zuvorZu, b.ergebnis, a.firmaId, wer);
      const auftraegeZu = Array.from(new Set([...(wiederAuf ? [] : zuvorZu), ...erg.auftraegeZu]));
      await sqlPool`UPDATE fiaon_dialer_anruf SET log_id = ${erg.logId}, auftraege_zu = ${sqlPool.json(auftraegeZu as any)} WHERE call_id = ${a.callId}`;
      if (berichtigt) await alteZeileZurNotiz({ ergebnis: String(anspruch.alt_ergebnis), logId: zahl(anspruch.alt_log) }, a.firmaId);
      await aufGespraechDatieren(a, erg.abLogId, wer);
      const stand = erg.standFehlt ? await wiederDranSatz(a.key, b.ergebnis).catch(() => null) : null;
      return { ok: true, doppelt: false, erledigt: await erledigtMerken(a.callId, [...erg.saetze, ...(stand ? [stand] : [])], { ersetzen: berichtigt }) };
    } catch (e) { await wiederherstellen?.().catch(() => {}); await zurueck(); throw e; }
  });
}

/**
 * Kommt das Ergebnis erst lange nach dem Gespräch (KI-Pause, „später entscheiden“), stehen seine Zeilen im Verlauf trotzdem dort, wo telefoniert wurde.
 * Mit der Zeit von jetzt wäre ein altes „Mailbox“ der jüngste Anruf: Es verdeckte das Gespräch danach, und die Nachfass-Mails liefen wieder an.
 */
async function aufGespraechDatieren(a: AnrufZeile, abLogId: number | null, wer: DialerWer): Promise<void> {
  if (abLogId === null || !a.firmaId || !a.beginn || Date.now() - ms(a.ende ?? a.beginn) < 10 * 60_000) return;
  await sqlPool`
    UPDATE fiaon_firmen_log SET created_at = ${a.beginn}
     WHERE firma_id = ${a.firmaId} AND agent_id = ${wer.id} AND id > ${abLogId} AND created_at > ${a.beginn}`.catch((e) => console.error("[DIALER] Zeit im Verlauf:", String(e).slice(0, 160)));
}

/** Justins Berichtigung auf „nicht erreicht“: Der Anruf-Auftrag, den das falsche Ergebnis geschlossen hat, geht still wieder auf — ohne Mail. */
async function auftraegeWiederAuf(ids: readonly number[], ergebnis: DialerErgebnis, firmaId: number | null, wer: DialerWer): Promise<void> {
  if (!ids.length) return;
  const { auftragWiederOeffnen } = await import("./fiaon-auftraege");
  const [f] = firmaId ? ((await sqlPool`SELECT wiedervorlage::text AS wv FROM fiaon_firmen_leads WHERE id = ${firmaId}`.catch(() => [])) as any[]) : [];
  for (const id of ids) {
    const auf = await auftragWiederOeffnen(id, `${vorname(wer.name) ?? "Justin"} hat das Ergebnis berichtigt: ${DIALER_ERGEBNIS_TEXT[ergebnis]}`).catch((e) => { console.error("[DIALER] Auftrag wieder öffnen:", String(e).slice(0, 160)); return false; });
    if (auf && f?.wv) await sqlPool`UPDATE fiaon_betreiber_todos SET faellig_am = ${f.wv}::date WHERE id = ${id}`.catch(() => {});
  }
}

const unbekannt = () => nein(404, "Diesen Anruf gibt es auf dieser Seite nicht.");

/** Schnellwahl nach dem Auflegen: sofort eintragen, weiter zum Nächsten. Protokoll und Vorschläge trägt die KI nach. */
export async function dialerErgebnis(callId: number, body: any, wer: DialerWer): Promise<DialerErg<{ erledigt: string[]; doppelt: boolean; meldung: string }>> {
  const p = rumpfLesen(body);
  if (!p.ok) return p;
  if (!p.ergebnis) return nein(400, "Bitte ein Ergebnis wählen.", "ergebnis");
  const ergebnis = p.ergebnis;
  return nacheinander(`call:${callId}`, async () => {
    const gelesen = await anrufZeile(callId);
    if (!gelesen) return unbekannt();
    const a = await zurKarteNachziehen(gelesen);
    const erg = await anrufBuchen(a, { ergebnis, notiz: p.notiz, rueckruf: p.rueckruf }, "justin", wer);
    if (!erg.ok) return erg;
    // Dieselbe Wahl, die KI oder Technik schon eingetragen hatten: Jetzt ist es Justins — samt seiner Notiz und seinem Rückruf.
    let erledigt = erg.doppelt ? await nachtragen(a, p, wer) : erg.erledigt;
    // Nach einem Nein hat er mit diesem Lead nichts mehr zu tun — auch nicht, was die KI aus dem Gespräch schon auf sein Brett gelegt hatte.
    if (NEIN.includes(ergebnis)) { await aufgabenVomBrett(a, new Set()); erledigt = await erledigtMerken(callId, [], { ohne: BRETT_SATZ }); }
    return { ok: true, erledigt, doppelt: erg.doppelt, meldung: erg.doppelt ? "Steht schon da." : `${erledigt.slice(-3).join(" · ")}.` };
  });
}

/** Das Ergebnis steht schon — Notiz und Rückruf kommen dazu, ohne einen zweiten Anruf zu zählen. */
async function nachtragen(roh: AnrufZeile, p: { notiz: string | null; rueckruf: Buchung["rueckruf"] }, wer: DialerWer, opt: { formularGilt?: boolean } = {}): Promise<string[]> {
  const a = await zurKarteNachziehen(roh);
  const saetze: string[] = [];
  const vonKi = a.ergebnisVon === "ki";
  const bestaetigt = (await sqlPool`UPDATE fiaon_dialer_anruf SET ergebnis_von = 'justin' WHERE call_id = ${a.callId} AND ergebnis IS NOT NULL AND ergebnis_von <> 'justin' RETURNING ergebnis`) as any[];
  if (bestaetigt.length) {
    // KI und Technik lassen den Kalender in Ruhe. Bestätigt Justin ihr Ergebnis, bekommt auch der Termin von heute seines — der Stand der Karte
    // bleibt, wie der Anruf ihn gesetzt hat (der Weg über den Termin schriebe die Wiedervorlage auf heute zurück).
    const r = (await dialerBestand({ nur: a.key })).zeilen[0];
    if (r && terminWartet(r.termin) && vomSelbenTag(r.termin!, a.beginn)) {
      const [vor] = a.firmaId ? ((await sqlPool`SELECT status, wiedervorlage::text AS wv FROM fiaon_firmen_leads WHERE id = ${a.firmaId}`) as any[]) : [];
      saetze.push(await terminNachtragen(r.termin!, bestaetigt[0].ergebnis as DialerErgebnis, wer, false));
      if (vor) await sqlPool`UPDATE fiaon_firmen_leads SET status = ${vor.status}, wiedervorlage = ${vor.wv}::date WHERE id = ${a.firmaId}`;
    }
  }
  // Hatte die KI das Ergebnis schon eingetragen und Justin ändert ihren Text, gilt SEINER — überall, wo ihrer steht. Als zweite Notiz daneben
  // stünde der falsche Betrag weiter am Anruf, an der Karte und unter „Was er uns gesagt hat“.
  const alt = vonKi ? a.ki?.notiz?.trim() ?? "" : "";
  if (alt && p.notiz !== alt && (p.notiz || opt.formularGilt)) {
    if (await notizErsetzen(a, alt, p.notiz ?? "", wer)) saetze.push("Notiz berichtigt");
  }
  // Doppelklick-sicher: Derselbe Text landet nur einmal im Verlauf (auch nicht noch einmal, wenn er schon am Anruf steht). Der Anruf-Weg fasst
  // Leerraum zusammen, deshalb vergleicht auch die Suche ohne ihn.
  if (p.notiz) {
    const suche = text(p.notiz, 400);
    const [da] = a.firmaId ? (await sqlPool`
      SELECT 1 AS da FROM fiaon_firmen_log
       WHERE firma_id = ${a.firmaId} AND created_at > NOW() - INTERVAL '14 days' AND POSITION(${suche}::text IN REGEXP_REPLACE(COALESCE(notiz, ''), '\\s+', ' ', 'g')) > 0 LIMIT 1`) as any[]
      : (await sqlPool`
      SELECT 1 AS da FROM fiaon_global_notizen
       WHERE bezug_art = 'angebot' AND bezug_id = ${String(a.angebotId)} AND entfernt_am IS NULL AND POSITION(${suche}::text IN REGEXP_REPLACE(COALESCE(text, ''), '\\s+', ' ', 'g')) > 0
      UNION ALL
      SELECT 1 FROM fiaon_global_angebote g, jsonb_array_elements(CASE WHEN jsonb_typeof(g.verlauf) = 'array' THEN g.verlauf ELSE '[]'::jsonb END) x
       WHERE g.id = ${a.angebotId} AND POSITION(${suche}::text IN REGEXP_REPLACE(COALESCE(x->>'notiz', ''), '\\s+', ' ', 'g')) > 0 LIMIT 1`) as any[];
    if (!da && a.firmaId) {
      const { firmaNotizSpeichern } = await import("../routes/fiaon-firmen");
      const n = await firmaNotizSpeichern(a.firmaId, p.notiz, wer);
      if (n.ok) saetze.push("Notiz eingetragen");
    } else if (!da && a.angebotId) {
      // Ein Angebot ohne Karte hat keinen Firmenverlauf. Die Notiz steht am Angebot — direkt in der Notiz-Tabelle, denn der Weg über die Global-Lage
      // bewegte updated_at, und der Kunde könnte gerade unterschreiben.
      await sqlPool`
        INSERT INTO fiaon_global_notizen (bezug_art, bezug_id, art, text, erstellt_von, erstellt_agent_id)
        VALUES ('angebot', ${String(a.angebotId)}, 'notiz', ${p.notiz.slice(0, 2000)}, ${wer.name}, ${wer.id})`;
      saetze.push("Notiz eingetragen");
    }
  }
  const da = a.erledigt.find((s) => /^Rückruf .* eingetragen$/.test(s)) ?? null;
  const satzWeg = (satz: string) => sqlPool`UPDATE fiaon_dialer_anruf SET erledigt = COALESCE((SELECT jsonb_agg(x) FROM jsonb_array_elements(erledigt) x WHERE x <> to_jsonb(${satz}::text)), '[]'::jsonb) WHERE call_id = ${a.callId}`;
  let standWeg = false;
  if (p.rueckruf && a.ergebnis && ["erreicht_interesse", "nicht_erreicht", "mailbox"].includes(a.ergebnis)) {
    if (rueckrufWort(p.rueckruf) !== da) {
      const gesetzt = await rueckrufSetzen(a, p.rueckruf, wer);
      if (gesetzt.ok) {
        if (da) await satzWeg(da);
        // „Wieder dran am …“ und „Der Rückruf aus dem Team bleibt stehen“ stimmten bis eben.
        standWeg = true;
        saetze.push(...fremdSatz(gesetzt.fremd ? { tag: gesetzt.fremd.tag, bleibt: false } : null), rueckrufWort(p.rueckruf));
      }
    }
  } else if (opt.formularGilt && !p.rueckruf && da && a.firmaId) {
    // Justin hat das Datum der KI weggeklickt — dann darf es nicht heimlich stehen bleiben. Nur der eigene Rückruf, nie einer aus dem Team.
    const weg = (await sqlPool`UPDATE fiaon_firmen_leads SET rueckruf_um = NULL, rueckruf_agent_id = NULL, wiedervorlage = ${berlinPlusTage(1)}::date, updated_at = NOW() WHERE id = ${a.firmaId} AND rueckruf_agent_id = ${wer.id} RETURNING id`) as any[];
    if (weg.length) await satzWeg(da);
  }
  return erledigtMerken(a.callId, saetze, standWeg ? { ohne: STAND_SATZ } : {});
}

/**
 * Den Text der KI durch Justins ersetzen: an der Anruf-Zeile, unter „Was er selbst erzählt hat“, in der Notiz der Karte und am Vermerk des Angebots.
 * Der Anruf-Weg fasst Leerraum zusammen, deshalb wird in beiden Schreibweisen gesucht. updated_at des Angebots bleibt unberührt.
 */
async function notizErsetzen(a: AnrufZeile, alt: string, neu: string, wer: DialerWer): Promise<boolean> {
  if (alt.length < 8) return false;
  let n = 0;
  const kurz140 = (t: string) => (t.length > 140 ? `${t.slice(0, 139)}…` : t);
  for (const v of Array.from(new Set([alt, alt.replace(/\s+/g, " ").trim()]))) {
    if (a.firmaId) {
      n += ((await sqlPool`
        UPDATE fiaon_firmen_log SET notiz = REPLACE(notiz, ${v}, ${neu})
         WHERE firma_id = ${a.firmaId} AND POSITION(${v}::text IN COALESCE(notiz, '')) > 0
           AND (id = ${a.logId ?? 0} OR (art = 'global' AND ergebnis = 'erzaehlt' AND agent_id = ${wer.id} AND notiz = ${v})) RETURNING id`) as any[]).length;
      if (!neu) await sqlPool`DELETE FROM fiaon_firmen_log WHERE firma_id = ${a.firmaId} AND art = 'global' AND ergebnis = 'erzaehlt' AND agent_id = ${wer.id} AND COALESCE(notiz, '') = ''`;
      // In der Notiz der Karte hängen alle Anrufe aneinander — ersetzt wird nur die jüngste Stelle.
      const [f] = (await sqlPool`SELECT notiz FROM fiaon_firmen_leads WHERE id = ${a.firmaId}`) as any[];
      const roh = String(f?.notiz ?? ""), i = roh.lastIndexOf(v);
      if (i >= 0) await sqlPool`UPDATE fiaon_firmen_leads SET notiz = ${`${roh.slice(0, i)}${neu}${roh.slice(i + v.length)}`} WHERE id = ${a.firmaId} AND notiz = ${roh}`;
    }
    const v1000 = v.slice(0, 1000), neu1 = neu.replace(/\s+/g, " ").trim().slice(0, 1000);
    n += ((await sqlPool.unsafe(`
      UPDATE fiaon_global_angebote g SET verlauf = (
        SELECT jsonb_agg(CASE WHEN x->>'art' = 'kontakt' AND x->>'agentId' = $1 AND x->>'notiz' LIKE '%' || $6 || '%'
                              THEN x || jsonb_build_object('notiz', REPLACE(x->>'notiz', $2, $3), 'was', REPLACE(COALESCE(x->>'was', ''), $4, $5)) ELSE x END ORDER BY o)
          FROM jsonb_array_elements(g.verlauf) WITH ORDINALITY AS q(x, o))
       WHERE jsonb_typeof(g.verlauf) = 'array' AND ($7::int IS NOT NULL AND g.id = $7::int OR $8::int IS NOT NULL AND EXISTS (SELECT 1 FROM jsonb_array_elements(g.verlauf) y WHERE y->>'firmaId' = $8::int::text))
         AND EXISTS (SELECT 1 FROM jsonb_array_elements(g.verlauf) y WHERE y->>'art' = 'kontakt' AND y->>'agentId' = $1 AND y->>'notiz' LIKE '%' || $6 || '%')
      RETURNING g.id`, [String(wer.id), v1000, neu1, kurz140(v1000), kurz140(neu1), v1000.replace(/[\\%_]/g, "\\$&"), a.angebotId, a.firmaId])) as any[]).length;
    if (!a.firmaId && a.angebotId) {
      n += ((await sqlPool`UPDATE fiaon_global_notizen SET text = REPLACE(text, ${v}, ${neu}) WHERE bezug_art = 'angebot' AND bezug_id = ${String(a.angebotId)} AND erstellt_agent_id = ${wer.id}
        AND entfernt_am IS NULL AND text LIKE 'Anruf: %' AND POSITION(${v}::text IN text) > 0 RETURNING id`) as any[]).length;
    }
  }
  return n > 0;
}

/** Einen Rückruf eintragen, wenn das Ergebnis schon steht. Er gehört Justin — die Erinnerung kommt zu ihm. `fremd` = den hat er dabei ersetzt. */
async function rueckrufSetzen(z: { key: DialerKey; firmaId: number | null; angebotId: number | null }, rr: { tag: string; zeit: string | null }, wer: DialerWer): Promise<{ ok: boolean; fremd: { tag: string } | null }> {
  const { rueckrufSatz } = await import("@shared/fiaon-lead-takt");
  const satz = rueckrufSatz(rr.tag, rr.zeit);
  if (!z.firmaId) {
    const { lageNotizSchreiben } = await import("./fiaon-chef-global-lage");
    const [a] = (await sqlPool`SELECT status FROM fiaon_global_angebote WHERE id = ${z.angebotId}`) as any[];
    // Am offenen Angebot nie über die Global-Lage: Sie bewegt updated_at, und der Kunde könnte gerade unterschreiben.
    if (a && a.status !== "offen") return { ok: (await lageNotizSchreiben({ bezugArt: "angebot", bezugId: String(z.angebotId), text: "", wiedervorlageAm: rr.tag, wiedervorlageText: satz }, wer)).ok, fremd: null };
    const { angebotKontaktSpeichern } = await import("./fiaon-global-backoffice");
    return { ok: (await angebotKontaktSpeichern(Number(z.angebotId), { ergebnis: "rueckruf", notiz: "", tag: rr.tag, zeit: rr.zeit ?? "" }, wer, { ohneWhatsApp: true, rueckrufAgentId: wer.id, ohneBesitz: true, notizPflicht: false })).ok, fremd: null };
  }
  const fremd = await fremderRueckrufAn(z.firmaId, wer);
  const ge = (await sqlPool.unsafe(`
    UPDATE fiaon_firmen_leads SET
      status = CASE WHEN status IN ('neu', 'in_arbeit', 'wiedervorlage') THEN 'wiedervorlage' ELSE status END,
      wiedervorlage = $2::date,
      rueckruf_um = CASE WHEN $3::text IS NULL THEN NULL ELSE (($2::date + $3::time) AT TIME ZONE 'Europe/Berlin') END,
      rueckruf_agent_id = $4::int, rueckruf_erinnert_am = NULL, updated_at = NOW()
    WHERE id = $1 RETURNING id`, [z.firmaId, rr.tag, rr.zeit, wer.id])) as any[];
  if (!ge.length) return { ok: false, fremd: null };
  await sqlPool`INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, notiz) VALUES (${z.firmaId}, ${wer.id}, ${wer.name}, 'notiz', ${satz})`;
  if (fremd) await (await import("../routes/fiaon-firmen")).rueckrufErsetztVermerken(z.firmaId, fremd, rr, wer);
  return { ok: true, fremd };
}
/** Steht an der Karte ein künftiger Rückruf, der jemand anderem gehört? */
async function fremderRueckrufAn(firmaId: number, wer: DialerWer) {
  const { fremderRueckrufLesen } = await import("../routes/fiaon-firmen");
  const [firma] = (await sqlPool`SELECT * FROM fiaon_firmen_leads WHERE id = ${firmaId}`) as any[];
  return firma ? fremderRueckrufLesen(firma, wer.id, true) : null;
}

/** „Übernehmen und weiter“: Ergebnis, Notiz, Rückruf, Aufgaben, Nachfass — ein Klick, ein Vorgang. Ein zweiter Klick ändert nichts. */
export async function dialerUebernehmen(callId: number, body: any, wer: DialerWer): Promise<DialerErg<{ erledigt: string[]; doppelt: boolean; meldung: string }>> {
  const p = rumpfLesen(body);
  if (!p.ok) return p;
  return nacheinander(`call:${callId}`, async () => {
    const gelesen = await anrufZeile(callId);
    if (!gelesen) return unbekannt();
    const a = await zurKarteNachziehen(gelesen);
    if (a.uebernommenAm) return { ok: true, erledigt: a.erledigt, doppelt: true, meldung: "Schon übernommen." };
    const ergebnis = p.ergebnis ?? a.ergebnis ?? a.ki?.ergebnis ?? null;
    if (!ergebnis) return nein(400, "Bitte ein Ergebnis wählen.", "ergebnis");
    // Schickt die Seite gar nichts mit, gilt der Vorschlag der KI; schickt sie ein Ergebnis, gilt genau, was dabei steht.
    const ausKi = !p.ergebnis;
    const notiz = p.notiz ?? (ausKi ? a.ki?.notiz || null : null);
    const rueckruf = p.rueckruf ?? (ausKi && a.ki?.rueckruf ? { tag: a.ki.rueckruf.tag, zeit: a.ki.rueckruf.zeit } : null);
    const erg = await anrufBuchen(a, { ergebnis, notiz, rueckruf, temperatur: a.ki?.temperatur ?? null }, "justin", wer);
    if (!erg.ok) return erg;
    let erledigt = erg.doppelt ? await nachtragen({ ...a, ergebnis }, { notiz, rueckruf }, wer, { formularGilt: !ausKi }) : erg.erledigt;
    const saetze: string[] = [];
    if (a.ki && Array.isArray(body?.aufgaben)) {
      const wahl = new Set<number>(body.aufgaben.map(Number).filter((n: number) => Number.isInteger(n) && n >= 0));
      await aufgabenAusKi(a, wahl);
      await aufgabenVomBrett(a, wahl);
      const n = Array.from(wahl).filter((i) => i < a.ki!.aufgaben.length).length;
      if (n !== a.ki.aufgaben.length) erledigt = erledigt.filter((s) => !BRETT_SATZ.test(s));
      if (n) saetze.push(n === 1 ? "1 Aufgabe auf deinem Brett" : `${n} Aufgaben auf deinem Brett`);
    }
    if (body?.nachfassStoppen === true) saetze.push(...await nachfassBeenden(a, wer));
    erledigt = Array.from(new Set([...erledigt, ...saetze])).slice(-14);
    await sqlPool`UPDATE fiaon_dialer_anruf SET uebernommen_am = NOW(), erledigt = ${sqlPool.json(erledigt as any)}, updated_at = NOW() WHERE call_id = ${callId}`;
    return { ok: true, erledigt, doppelt: false, meldung: "Eingetragen." };
  });
}

/**
 * Keine Lead-Mails mehr. Hat er am Telefon ausdrücklich verlangt, dass wir ihn nicht mehr kontaktieren (belegter Satz), gilt das für alle: Dann
 * steht auch die Kontakt-Sperre — sonst riefe morgen das Team an, und Mara schriebe weiter.
 */
async function nachfassBeenden(a: AnrufZeile, wer: DialerWer): Promise<string[]> {
  const saetze: string[] = [];
  if (a.firmaId) {
    const { anfrageZurFirma } = await import("./fiaon-lead-takt");
    const { leadMailsBeenden } = await import("./fiaon-global-lead-post");
    const anfrageId = await anfrageZurFirma(a.firmaId).catch(() => null);
    if (anfrageId) { await leadMailsBeenden(anfrageId, `${wer.name.split(" ")[0]} hat sie nach dem Telefonat gestoppt`); saetze.push("Nachfass-Mails gestoppt"); }
  }
  if (a.ki?.keinKontakt) {
    const { kontaktSperreSetzen } = await import("./fiaon-kontakt-sperre");
    const s = await kontaktSperreSetzen({ firmaId: a.firmaId, angebotId: a.angebotId, quelle: "chef", grundArt: "will_keinen_kontakt", grundText: "Hat am Telefon verlangt, nicht mehr kontaktiert zu werden." }, wer).catch((e) => { console.error("[DIALER] Kontakt-Sperre:", String(e).slice(0, 160)); return null; });
    if (s?.ok) saetze.push("Kontakt gesperrt: Er will nicht mehr angerufen oder angeschrieben werden");
  }
  return saetze;
}

/** Was Justin nicht will, verschwindet von seinem Brett — die KI hatte es schon angelegt. `behalten` = Nummern in ki.aufgaben. */
async function aufgabenVomBrett(a: AnrufZeile, behalten: Set<number>): Promise<void> {
  const { auftragErledigen } = await import("./fiaon-auftraege");
  for (let i = 0; i < (a.ki?.aufgaben.length ?? 0); i++) {
    if (behalten.has(i)) continue;
    const [t] = (await sqlPool`SELECT id FROM fiaon_betreiber_todos WHERE schluessel = ${`dialer:${a.callId}:${i + 1}`} AND status <> 'erledigt'`.catch(() => [])) as any[];
    if (t?.id) await auftragErledigen(Number(t.id), { art: "auto", von: "Leads anrufen", autorArt: "system", ergebnis: "Nach dem Gespräch abgewählt.", ereignis: "Leads anrufen" }).catch(() => false);
  }
}
/** Die Aufgaben der KI auf Justins Brett — je Gespräch und Aufgabe genau einmal (Schlüssel), auch bei einem zweiten Lauf. */
async function aufgabenAusKi(a: AnrufZeile, wahl?: Set<number>): Promise<number> {
  if (!a.ki?.aufgaben.length) return 0;
  const [f] = a.firmaId ? ((await sqlPool`SELECT ansprechpartner, firma, person_id FROM fiaon_firmen_leads WHERE id = ${a.firmaId}`.catch(() => [])) as any[]) : [];
  const wen = text(f?.ansprechpartner || f?.firma, 60);
  let n = 0;
  for (let i = 0; i < a.ki.aufgaben.length; i++) {
    if (wahl && !wahl.has(i)) continue;
    const x = a.ki.aufgaben[i];
    if (await aufgabeAnlegen({ schluessel: `dialer:${a.callId}:${i + 1}`, key: a.key, personId: zahl(f?.person_id), faelligAm: x.faellig ?? naechsterWerktag(), titel: `${wen ? `${wen}: ` : ""}${x.titel}`,
      text: [`Aus dem Telefonat vom ${datumLang(a.beginn ? berlinToday(new Date(a.beginn)) : null)}.`, `Im Gespräch: „${x.beleg}“`, a.ki.notiz].filter(Boolean).join("\n\n") })) n++;
  }
  return n;
}

// ═══════════════════════════════════════════════════════════════════════════
// WAS DIE KI UND DIE TECHNIK ALLEIN DÜRFEN — nur Internes
// ═══════════════════════════════════════════════════════════════════════════
const KI_ALLEIN: readonly DialerErgebnis[] = ["erreicht_interesse", "mailbox", "nicht_erreicht"];
/** So lange hat Justin nach dem Auflegen das erste Wort. */
const VORRANG_MS = 90_000;

async function werZum(a: AnrufZeile): Promise<DialerWer> {
  const [g] = a.agentId ? ((await sqlPool`SELECT id, name FROM fiaon_agents WHERE id = ${a.agentId}`.catch(() => [])) as any[]) : [];
  if (g) return { id: Number(g.id), name: String(g.name || "Justin") };
  return dialerHandelnder(null);
}

/** Je Gespräch höchstens EIN Wecker — das Nachsehen und der Takt rufen beide hier herein. */
const wecker = new Map<number, ReturnType<typeof setTimeout>>();
function spaeterNochmal(callId: number, nachMs: number): void {
  if (wecker.has(callId)) return;
  const uhr = setTimeout(() => { wecker.delete(callId); void dialerKiHandeln(callId).catch((e) => console.error("[DIALER] Nachtrag:", String(e).slice(0, 160))); }, nachMs);
  (uhr as { unref?: () => void }).unref?.();
  wecker.set(callId, uhr);
}

/**
 * Die KI ist fertig: Aufgaben auf Justins Brett, seine Notiz an die Karte. Das Ergebnis trägt sie nur ein, wenn ALLES davon stimmt:
 *   · Der Schalter „KI trägt allein ein“ ist an (Vorgabe: aus).
 *   · Es ist eindeutig, und nichts ist unterwegs weggefallen (ki.offen): Interesse, Mailbox oder nicht erreicht. „Kein Interesse“, „falsche Nummer“,
 *     ein Termin und alles nach außen warten auf seinen Klick.
 *   · Justin sitzt nicht mehr davor: 90 Sekunden seit dem Ende UND seit er das Gespräch zuletzt offen hatte; „Später entscheiden“ heißt nie.
 *   · Sie ersetzt keinen Rückruf, den ein Kollege zugesagt hat, und an der Karte steht seither kein neueres Ergebnis (anrufBuchen).
 * Mehrfach gerufen ändert nichts.
 */
export async function dialerKiHandeln(callId: number): Promise<void> {
  await nacheinander(`call:${callId}`, async () => {
    const roh = await anrufZeile(callId);
    if (!roh?.ki || roh.kiStatus !== "fertig" || roh.uebernommenAm) return;
    const a: AnrufZeile & { ki: DialerKi } = { ...(await zurKarteNachziehen(roh)), ki: roh.ki };
    const wer = await werZum(a);
    const nachNein = a.ergebnisVon === "justin" && NEIN.includes(String(a.ergebnis));
    if (a.ki.aufgaben.length && !nachNein && !a.erledigt.some((s) => BRETT_SATZ.test(s))) {
      const n = await aufgabenAusKi(a);
      if (n) a.erledigt = await erledigtMerken(callId, [n === 1 ? "1 Aufgabe auf deinem Brett" : `${n} Aufgaben auf deinem Brett`]);
    }
    if (!a.ergebnis) {
      if (a.spaeterAm || !a.ki.sicher || !a.ki.ergebnis || !KI_ALLEIN.includes(a.ki.ergebnis) || a.ki.keinKontakt || a.ki.offen.length) return;
      if (!(await dialerKiAlleinAn())) return;
      const rest = Math.max(ms(a.ende) || Date.now(), ms(a.offenBis)) + VORRANG_MS - Date.now();
      // Der Takt findet es auch — so steht es aber schon da, wenn Justin zwei Leads weiter ist.
      if (rest > 0) return spaeterNochmal(callId, rest + 500);
      if (a.ki.rueckruf && a.firmaId && await fremderRueckrufAn(a.firmaId, wer)) return;
      const erg = await anrufBuchen(a, { ergebnis: a.ki.ergebnis, notiz: a.ki.notiz || null, rueckruf: a.ki.rueckruf ? { tag: a.ki.rueckruf.tag, zeit: a.ki.rueckruf.zeit } : null, temperatur: a.ki.temperatur }, "ki", wer);
      if (!erg.ok) console.error(`[DIALER] Anruf ${callId}: KI-Ergebnis nicht eingetragen —`, erg.error.slice(0, 160));
      return;
    }
    // Justin war schneller. Seine Wahl gilt — was der Lead erzählt hat, kommt trotzdem an die Karte.
    const { ERZAEHLT_MIN } = await import("@shared/fiaon-lead-weg");
    if (a.firmaId && a.ergebnis.startsWith("erreicht") && a.ki.ergebnis?.startsWith("erreicht") && a.ki.notiz.length >= ERZAEHLT_MIN && !a.erledigt.includes("Notiz der KI steht am Lead")) {
      const { erzaehltVermerken } = await import("./fiaon-lead-weg");
      await erzaehltVermerken(a.firmaId, a.ki.notiz, wer);
      await erledigtMerken(callId, ["Notiz der KI steht am Lead"]);
    }
  });
}

/**
 * Die Seite sagt, ob das Gespräch gerade vor Justin liegt (alle 20 Sekunden, und beim Verlassen). Solange es offen ist, trägt die KI nichts ein — er
 * liest vielleicht gerade ihren Text und berichtigt ihn. „Später entscheiden“ heißt: Dieses Gespräch entscheidet nur er.
 */
export async function dialerOffenMelden(callId: number, body: any): Promise<DialerErg> {
  await dialerBereit();
  const ge = (await sqlPool`
    UPDATE fiaon_dialer_anruf SET offen_bis = CASE WHEN ${body?.offen === true}::boolean THEN NOW() + INTERVAL '45 seconds' ELSE LEAST(offen_bis, NOW()) END,
           spaeter_am = CASE WHEN ${body?.spaeter === true}::boolean THEN COALESCE(spaeter_am, NOW()) ELSE spaeter_am END
     WHERE call_id = ${zahl(callId) ?? 0} RETURNING call_id`) as any[];
  return ge.length ? { ok: true } : unbekannt();
}

const SATZ = {
  pause: "Die KI macht gerade Pause und liest das Gespräch danach. Du kannst das Ergebnis auch gleich selbst eintragen.",
  ohne: "Ohne Aufzeichnung — trag das Ergebnis bitte selbst ein.",
  widerspruch: "Er wollte keine Aufzeichnung — trag das Ergebnis bitte selbst ein.",
  abschrift: "Die Abschrift hat nicht geklappt — trag das Ergebnis bitte selbst ein.",
  abgebrochen: "Du hast aufgelegt, bevor jemand abnahm. Das zählt nicht als Versuch.",
  fehler: "Die Verbindung kam nicht zustande. Das zählt nicht als Versuch.",
  kurz: "Es hat kaum geklingelt. Trag das Ergebnis bitte selbst ein.",
  haengt: "Zu diesem Anruf kam keine Rückmeldung der Leitung — trag das Ergebnis bitte selbst ein.",
} as const;

/**
 * Entscheidet, ob es hier etwas zu lesen gibt. „lesen“ = Abschrift da, die KI ist dran · „wartet“ = kommt noch · „zu“ = ohne KI erledigt.
 * Hat es wenigstens acht Sekunden geklingelt und niemand abgenommen, trägt die Technik „nicht erreicht“ ein. Hat Justin selbst aufgelegt, war
 * es kein Versuch — dann wird nichts gebucht.
 */
export async function dialerOhneKiAbschliessen(callId: number): Promise<"lesen" | "wartet" | "zu"> {
  return nacheinander(`call:${callId}`, async () => {
    const a = await anrufZeile(callId);
    if (!a) return "zu";
    if (a.kiStatus === "entfaellt") {
      // Kam die Aufnahme später als erwartet (oder hat jemand die Abschrift von Hand nachgeholt), ist es doch etwas zum Lesen.
      if (a.status !== "beendet" || a.ohneAufzeichnung || a.transkriptStatus !== "fertig" || !a.hatTranskript || a.kiVersuche > 0) return "zu";
      await sqlPool`UPDATE fiaon_dialer_anruf SET ki_status = 'wartet', ki_grund = NULL, updated_at = NOW() WHERE call_id = ${callId} AND ki_status = 'entfaellt'`;
      return "lesen";
    }
    // Ein Widerspruch gilt auch rückwirkend: Was die KI schon herausgelesen hatte, verschwindet mit.
    const zu = async (grund: string) => { await sqlPool`UPDATE fiaon_dialer_anruf SET ki_status = 'entfaellt', ki = NULL, ki_grund = ${grund}, ki_naechster_am = NULL, updated_at = NOW() WHERE call_id = ${callId}`; return "zu" as const; };
    if (a.ohneAufzeichnung) return zu(SATZ.widerspruch);
    if (a.kiStatus === "fertig") return "zu";
    const seitEnde = a.ende ? Date.now() - ms(a.ende) : 0;
    switch (a.status) {
      case "niemand_erreicht": case "besetzt": {
        const geklingelt = a.beginn && a.ende ? ms(a.ende) - ms(a.beginn) : 0;
        if (geklingelt < 8000) return zu(SATZ.kurz);
        if (!a.ergebnis) await anrufBuchen(a, { ergebnis: "nicht_erreicht", notiz: a.status === "besetzt" ? "Besetzt." : null, rueckruf: null }, "technik", await werZum(a));
        return zu(a.status === "besetzt" ? "Es war besetzt." : "Niemand hat abgenommen.");
      }
      case "abgebrochen": return zu(SATZ.abgebrochen);
      case "fehlgeschlagen": return zu(SATZ.fehler);
      case "beendet":
        if (a.transkriptStatus === "fertig" || (a.transkriptStatus === "fehlgeschlagen" && a.hatTranskript)) return a.hatTranskript ? "lesen" : zu(SATZ.abschrift);
        if (a.transkriptStatus === "fehlgeschlagen") return zu(a.hatAufnahme ? SATZ.abschrift : SATZ.ohne);
        return !a.hatAufnahme && seitEnde > 3 * 60_000 ? zu(SATZ.ohne) : "wartet";
      // Kein Ende gemeldet (Browser zu, Leitung weg): Nach der längsten möglichen Gesprächsdauer kommt nichts mehr.
      default: return a.beginn && Date.now() - ms(a.beginn) > 75 * 60_000 ? zu(SATZ.haengt) : "wartet";
    }
  });
}

/** Was die KI über den Lead wissen muss, um das Gespräch zu verstehen — ohne Nummer und Mailadresse. */
export async function dialerKontextFuerKi(callId: number): Promise<{ transkript: string; beginn: Date; lead: string; land: string | null; angenommen: string | null; dauerSek: number | null } | null> {
  const a = await anrufZeile(callId);
  const [c] = (await sqlPool`SELECT transkript FROM fiaon_calls WHERE id = ${callId} AND ohne_aufzeichnung_am IS NULL`) as any[];
  if (!a || !c?.transkript) return null;
  // Der Stand VOR dem Gespräch — sonst läse die KI Justins eben gewähltes Ergebnis und plapperte es nach.
  const beginn = new Date(a.beginn ?? Date.now());
  const lead = await dialerLead(a.key).catch(() => null);
  const zeilen = [
    `Name: ${lead?.name ?? "unbekannt"}`, lead?.firma ? `Firma: ${lead.firma}` : null,
    ...(lead?.antworten ?? []).slice(0, 5).map((x) => `Formular: ${x.frage} ${x.antwort}`),
    ...(lead?.angebote ?? []).slice(0, 2).map((x) => `Angebot: ${x.status}${x.gueltigBis ? `, gültig bis ${datumLang(x.gueltigBis)}` : ""}`),
    ...(lead?.verlauf ?? []).filter((e) => ms(e.am) < beginn.getTime() - 60_000 && ["anruf", "gespraech", "termin"].includes(e.art)).slice(0, 4).map((e) => `Vorher (${datumLang(berlinToday(new Date(e.am)))}): ${e.titel}${e.text ? ` — ${text(e.text, 220)}` : ""}`),
  ].filter(Boolean);
  return { transkript: String(c.transkript), beginn, lead: zeilen.join("\n"), land: lead?.land ?? null, angenommen: a.angenommen, dauerSek: a.dauerSek };
}

// ═══════════════════════════════════════════════════════════════════════════
// EIN GESPRÄCH ANSEHEN
// ═══════════════════════════════════════════════════════════════════════════
export async function dialerAnruf(callId: number): Promise<DialerAnruf | null> {
  await dialerBereit();
  let a = await anrufZeile(callId);
  if (!a) return null;
  // Beim Nachsehen gleich abschließen, was ohne KI entschieden ist — sonst stünde „die KI schreibt mit“, bis der Takt vorbeikommt.
  if (a.kiStatus === "wartet" || a.kiStatus === "fehler" || (a.ohneAufzeichnung && a.kiStatus !== "entfaellt")) {
    const lage = await dialerOhneKiAbschliessen(callId).catch((e) => { console.error("[DIALER] Abschließen:", String(e).slice(0, 160)); return "wartet" as const; });
    if (lage === "zu") a = (await anrufZeile(callId)) ?? a;
    // Ging der Anstoß aus der Nachbereitung verloren (Neustart), holt ihn das Nachsehen nach. Der Anspruch dort ist atomar.
    else if (lage === "lesen" && a.kiStatus === "wartet" && a.kiVersuche === 0) void import("./fiaon-global-dialer-ki").then((m) => m.firmenAnrufAuswerten(callId)).catch(() => {});
  }
  const angenommen = ["mensch", "mailbox", "fax", "unklar"].includes(String(a.angenommen)) ? (a.angenommen as DialerAnruf["angenommen"]) : null;
  const kiStatus: DialerKiStatus = a.kiStatus === "wartet" && a.transkriptStatus === "laeuft" ? "laeuft" : a.kiStatus;
  // Macht die KI Pause, bleibt schon die Abschrift liegen. „Die KI schreibt mit …“ stünde dann stundenlang da.
  const pause = kiStatus === "wartet" && a.status === "beendet" && !a.kiGrund && await import("./fiaon-ki-pause").then((m) => m.kiPausiert()).catch(() => false);
  return {
    ok: true, callId, key: a.key, status: a.status, dauerSek: a.dauerSek, angenommen, transkriptStatus: a.transkriptStatus, protokoll: a.protokoll, kiStatus,
    kiHinweis: a.kiStatus === "entfaellt" || a.kiStatus === "fehler" || a.kiGrund ? a.kiGrund : pause ? SATZ.pause : null, ki: a.kiStatus === "fertig" ? a.ki : null,
    ergebnis: a.ergebnis && a.ergebnisVon && a.ergebnisAm ? { wert: a.ergebnis, von: a.ergebnisVon, am: a.ergebnisAm } : null, erledigt: a.erledigt, uebernommenAm: a.uebernommenAm,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// OHNE ANRUF ÜBER DIESE SEITE (Justins eigenes Handy) · WEBSITE · MAIL-ENTWURF
// ═══════════════════════════════════════════════════════════════════════════
const zuletztGebucht = new Map<string, { ergebnis: string; am: number; erledigt: string[]; logId: number | null }>();
export async function dialerLeadErgebnis(keyRoh: unknown, body: any, wer: DialerWer): Promise<DialerErg<{ erledigt: string[]; doppelt: boolean; meldung: string }>> {
  const k = dialerKeyLesen(keyRoh);
  if (!k) return nein(404, "Diesen Lead gibt es nicht.");
  const p = rumpfLesen(body);
  if (!p.ok) return p;
  if (!p.ergebnis) return nein(400, "Bitte ein Ergebnis wählen.", "ergebnis");
  const ergebnis = p.ergebnis;
  await dialerBereit();
  // Wartet noch ein Gespräch von eben auf sein Ergebnis („Weiter ohne Ergebnis“, dann doch), gehört Justins Eintrag dorthin — sonst zählte dasselbe
  // Gespräch zweimal, und die KI trüge später ihr eigenes Ergebnis daneben.
  const [wartend] = (await sqlPool`
    SELECT d.call_id FROM fiaon_dialer_anruf d JOIN fiaon_calls c ON c.id = d.call_id
     WHERE d.ergebnis IS NULL AND d.uebernommen_am IS NULL AND d.agent_id = ${wer.id} AND c.status = 'beendet' AND c.beginn > NOW() - INTERVAL '2 hours'
       AND ((${k.firmaId}::int IS NOT NULL AND d.firma_id = ${k.firmaId}) OR (d.firma_id IS NULL AND ${k.angebotId}::int IS NOT NULL AND d.angebot_id = ${k.angebotId}))
     ORDER BY c.beginn DESC LIMIT 1`) as any[];
  if (wartend) return dialerErgebnis(Number(wartend.call_id), body, wer);
  return nacheinander(`lead:${k.key}`, async () => {
    // Ohne Anruf-Kennung gibt es keinen Anspruch in der Datenbank — ein zweiter Klick binnen einer Minute ist derselbe Klick.
    const alt = zuletztGebucht.get(k.key);
    if (alt && alt.ergebnis === ergebnis && Date.now() - alt.am < 60_000) return { ok: true, erledigt: alt.erledigt, doppelt: true, meldung: "Steht schon da." };
    if (k.firmaId) {
      const [da] = (await sqlPool`SELECT 1 AS da FROM fiaon_firmen_log WHERE firma_id = ${k.firmaId} AND agent_id = ${wer.id} AND art = 'anruf' AND ergebnis = ${ergebnis} AND created_at > NOW() - INTERVAL '60 seconds' LIMIT 1`) as any[];
      if (da) return { ok: true, erledigt: [`${DIALER_ERGEBNIS_TEXT[ergebnis]} eingetragen`], doppelt: true, meldung: "Steht schon da." };
    }
    // Kurz nach einem versehentlichen „Kein Interesse“ das Richtige getippt: Dann gilt das Nein nicht mehr, und seine Zeile wird zur Notiz.
    const nahmNeinZurueck = !!alt && Date.now() - alt.am < 10 * 60_000 && NEIN.includes(alt.ergebnis);
    const erg = await buchen(k.key, { ergebnis, notiz: p.notiz, rueckruf: p.rueckruf, nahmNeinZurueck }, "justin", wer);
    if (!erg.ok) return erg;
    if (nahmNeinZurueck) await alteZeileZurNotiz({ ergebnis: alt!.ergebnis, logId: alt!.logId }, k.firmaId);
    const stand = erg.standFehlt ? await wiederDranSatz(k.key, ergebnis).catch(() => null) : null;
    const saetze = [...erg.saetze, ...(stand ? [stand] : [])];
    if (zuletztGebucht.size > 200) zuletztGebucht.clear();
    zuletztGebucht.set(k.key, { ergebnis, am: Date.now(), erledigt: saetze, logId: erg.logId });
    return { ok: true, erledigt: saetze, doppelt: false, meldung: `${saetze.join(" · ")}.` };
  });
}

/**
 * „Stimmt“, „Falsch“ oder „Eintragen“. Nur eine bestätigte Adresse kommt an die Karte: Das Office zeigt das Feld als festen Link, und die
 * KI-Vorbereitung liest die Seite als Firmeninhalt. Der Vermerk trägt keine Konto-Nummer — ein Klick auf die Website ist keine Antwort
 * auf eine Nachricht des Leads und darf in der Vertriebsliste nicht so aussehen.
 */
export async function dialerWebsite(keyRoh: unknown, body: any, wer: DialerWer): Promise<DialerErg<{ meldung: string; website: WebsiteKandidat | null }>> {
  const k = dialerKeyLesen(keyRoh);
  const aktion = String(body?.aktion ?? "");
  if (!k) return nein(404, "Diesen Lead gibt es nicht.");
  if (!["stimmt", "falsch", "eintragen"].includes(aktion)) return nein(400, "Bitte „Stimmt“, „Falsch“ oder „Eintragen“ wählen.");
  await dialerBereit();
  return nacheinander(`website:${k.key}`, async () => {
    const r = (await dialerBestand({ nur: k.key })).zeilen[0];
    if (!r) return nein(404, "Diesen Lead gibt es nicht mehr. Bitte lade die Seite neu.");
    const roh = String(body?.url ?? "").trim() || (aktion === "eintragen" ? "" : kandidatenFuer(r)[0]?.url ?? "");
    const url = websiteSauber(roh);
    const host = hostAus(url ?? roh);
    if (!host || (aktion !== "falsch" && !url)) return nein(400, "Das ist keine Website-Adresse, die sich öffnen lässt. Beispiel: musterbau.de", "url");
    const vermerk = aktion === "falsch" ? `${WEBSITE_FALSCH}${host}` : `${WEBSITE_JA}${host}`;
    if (r.firmaId) {
      if (aktion === "falsch") {
        const [f] = (await sqlPool`SELECT website FROM fiaon_firmen_leads WHERE id = ${r.firmaId}`) as any[];
        if (f?.website && hostAus(f.website) === host) await sqlPool`UPDATE fiaon_firmen_leads SET website = NULL, website_stufe = NULL, website_quelle = ${`abgelehnt von ${wer.name}`}, website_am = NOW() WHERE id = ${r.firmaId}`;
      } else {
        await sqlPool`UPDATE fiaon_firmen_leads SET website = ${url}, website_stufe = 'bestaetigt', website_quelle = ${`${aktion === "stimmt" ? "bestätigt" : "eingetragen"} von ${wer.name}`}, website_am = NOW() WHERE id = ${r.firmaId}`;
        // Früher abgelehnt, jetzt doch richtig: Die alte Ablehnung darf die Adresse nicht weiter verstecken.
        await sqlPool`DELETE FROM fiaon_firmen_log WHERE firma_id = ${r.firmaId} AND ergebnis = 'website_falsch' AND notiz = ${`${WEBSITE_FALSCH}${host}`}`;
      }
      await sqlPool`
        INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
        SELECT ${r.firmaId}, NULL, ${wer.name}, 'notiz', ${aktion === "falsch" ? "website_falsch" : "website_ja"}, ${vermerk}
         WHERE NOT EXISTS (SELECT 1 FROM fiaon_firmen_log WHERE firma_id = ${r.firmaId} AND notiz = ${vermerk} AND ergebnis IN ('website_falsch', 'website_ja') AND created_at > NOW() - INTERVAL '1 hour')`;
    } else {
      // Ein Angebot ohne Karte hat kein Website-Feld. Der Vermerk steht als Notiz am Angebot — die Angebotszeile selbst bleibt unberührt.
      if (aktion !== "falsch") await sqlPool`UPDATE fiaon_global_notizen SET entfernt_am = NOW(), entfernt_von = ${wer.name} WHERE bezug_art = 'angebot' AND bezug_id = ANY(${r.angebote.map((a) => String(a.id))}::text[]) AND text = ${`${WEBSITE_FALSCH}${host}`} AND entfernt_am IS NULL`;
      await sqlPool`
        INSERT INTO fiaon_global_notizen (bezug_art, bezug_id, art, text, erstellt_von, erstellt_agent_id)
        SELECT 'angebot', ${String(r.angebotId)}, 'notiz', ${vermerk}, ${wer.name}, ${wer.id}
         WHERE NOT EXISTS (SELECT 1 FROM fiaon_global_notizen WHERE bezug_art = 'angebot' AND bezug_id = ${String(r.angebotId)} AND text = ${vermerk} AND entfernt_am IS NULL)`;
    }
    const frisch = (await dialerBestand({ nur: k.key })).zeilen[0];
    return { ok: true, website: frisch ? kandidatenFuer(frisch)[0] ?? null : null, meldung: aktion === "falsch" ? `${host} kommt nicht wieder.` : `${host} steht jetzt fest am Lead.` };
  });
}

const POSTFACH = "js@fiaon.com";
/** Legt einen Entwurf ab und gibt seine Kennung zurück — übergebbar, damit der Prüfstand ohne Gmail läuft. */
export type DialerEntwurfAblegen = (m: { an: string; betreff: string; text: string; html: string; fadenNachricht: string | null }) => Promise<string>;

/**
 * Der Mail-Vorschlag als ENTWURF in js@ — gesendet wird hier nie. Steht der Lead schon im Mail-Kontakt, kommt der Entwurf in denselben Faden;
 * sonst ist es eine neue Mail. Der Empfänger kommt immer aus der Karte, nie aus dem Gespräch oder von der Seite.
 */
export async function dialerEntwurf(callId: number, body: any, wer: DialerWer, opt: { ablegen?: DialerEntwurfAblegen } = {}): Promise<DialerErg<{ erledigt: string[]; doppelt: boolean; meldung: string }>> {
  const betreff = text(body?.betreff, 160);
  const roh = String(body?.text ?? "").replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim();
  if (betreff.length < 3) return nein(400, "Der Betreff fehlt.", "betreff");
  if (roh.length < 20) return nein(400, "Der Text ist zu kurz.", "text");
  if (roh.length > 6000) return nein(400, "Der Text ist zu lang für eine Mail.", "text");
  return nacheinander(`call:${callId}`, async () => {
    const gelesen = await anrufZeile(callId);
    if (!gelesen) return unbekannt();
    const a = await zurKarteNachziehen(gelesen);
    if (a.erledigt.includes(DIALER_MAIL_LIEGT)) return { ok: true, erledigt: a.erledigt, doppelt: true, meldung: "Der Entwurf liegt schon in js@ unter „Entwürfe“." };
    const r = (await dialerBestand({ nur: a.key })).zeilen[0];
    if (!r) return nein(404, "Diesen Lead gibt es nicht mehr.");
    if (r.lage.gesperrt || r.lage.schriftlichAbgesagt) return nein(409, "Dieser Kontakt ist gesperrt — es gibt keinen Entwurf.");
    const an = String(r.email ?? "").trim();
    if (!/^[^@\s<>,;]+@[^@\s<>,;]+\.[^@\s<>,;]+$/.test(an)) return nein(409, "Am Lead steht keine gültige Mailadresse.");

    // Dieselbe Wand wie für den Vorschlag der KI — auch, wenn Justin den Text geändert hat. Ein Betrag, der im Gespräch nicht fiel: Hat ER ihn
    // hineingeschrieben, weiß er, was er tut, und die Meldung sagt es ihm noch einmal. Stammt er von der KI, geht der Text so nicht hinaus.
    const [c] = (await sqlPool`SELECT transkript FROM fiaon_calls WHERE id = ${callId}`) as any[];
    const { leadTextFunde, fremdeBetraege, istEnglisch, mailTeile } = await import("./fiaon-global-dialer-ki");
    const transkript = String(c?.transkript ?? "");
    const vonDerKi = new Set(a.ki?.mail ? fremdeBetraege(`${a.ki.mail.betreff}\n${a.ki.mail.text}`, transkript) : []);
    const betraege = fremdeBetraege(`${betreff}\n${roh}`, transkript);
    const funde = leadTextFunde(`${betreff}\n${roh}`, transkript, { mitRueckruf: true, ohneBetraege: true }).filter((f) => !/Meeting-Vorschlag/.test(f));
    for (const b of betraege) if (vonDerKi.has(b)) funde.push(`„${b}“: Betrag, der im Gespräch nicht fiel`);
    if (funde.length) return nein(422, `So geht der Text nicht: ${funde.slice(0, 3).join(" · ")}`, "text");

    // Anrede, Absätze, Gruß — der Name darunter kommt aus der echten Signatur.
    const { anrede, absaetze: teile, gruss } = mailTeile(roh, istEnglisch(roh));
    if (!teile.length) return nein(400, "Zwischen Anrede und Gruß steht kein Text.", "text");

    let entwurfId = "";
    try {
      const [weg] = r.anfrageId ? ((await sqlPool`SELECT gmail_erste_id FROM fiaon_lead_weg WHERE anfrage_id = ${r.anfrageId}`.catch(() => [])) as any[]) : [];
      const erste = weg?.gmail_erste_id ? String(weg.gmail_erste_id) : null;
      if (opt.ablegen) {
        entwurfId = await opt.ablegen({ an, betreff, text: [anrede, ...teile, gruss].join("\n\n"), html: "", fadenNachricht: erste });
      } else {
        const { gmailBereit, neueMailEntwurf, nachrichtLesen, entwurfAnlegen } = await import("./fiaon-gmail");
        if (!gmailBereit()) return nein(503, "Gmail ist auf diesem Server nicht eingerichtet. Kopier den Text bitte.");
        const { radarAbsenderFuer } = await import("./fiaon-radar");
        const absender = await radarAbsenderFuer(POSTFACH).catch(() => null);
        if (!absender) return nein(503, "Die Signatur aus Gmail ließ sich nicht lesen. Kopier den Text bitte.");
        const { persoenlicheMailHtml, persoenlicheMailText } = await import("./fiaon-signatur");
        const m = { anrede, absaetze: teile, frage: "", gruss, signatur: { html: absender.signaturHtml, text: absender.signaturText } };
        const htmlFertig = persoenlicheMailHtml(m).replace(/\n/g, "<br>"), textFertig = persoenlicheMailText(m);
        const original = erste ? await nachrichtLesen(POSTFACH, erste).catch(() => null) : null;
        entwurfId = original ? await entwurfAnlegen(POSTFACH, original, textFertig, htmlFertig, null, { an }) : await neueMailEntwurf(POSTFACH, { vonName: absender.name, an, betreff, text: textFertig, html: htmlFertig });
      }
    } catch (e) {
      console.error("[DIALER] Mail-Entwurf:", String((e as Error)?.message ?? e).slice(0, 200));
      return nein(502, "Der Entwurf ließ sich nicht anlegen. Kopier den Text bitte.");
    }
    if (!entwurfId) return nein(502, "Gmail hat keinen Entwurf zurückgemeldet. Bitte im Postfach nachsehen.");
    if (r.firmaId) await sqlPool`INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, notiz) VALUES (${r.firmaId}, ${wer.id}, ${wer.name}, 'notiz', ${`Mail als Entwurf in js@ abgelegt: ${betreff}`})`.catch(() => {});
    return { ok: true, doppelt: false, erledigt: await erledigtMerken(callId, [DIALER_MAIL_LIEGT]), meldung: `Der Entwurf an ${an} liegt in js@ unter „Entwürfe“. ${betraege.length ? `Achtung: ${betraege.map((b) => `„${b}“`).join(", ")} fiel im Gespräch nicht. ` : ""}Lies ihn kurz und schick ihn selbst.` };
  });
}

/** Wer im Chefbüro handelt. Mit der alten Inhaber-Anmeldung fehlt die Kontonummer — dann ist es das Gründer-Konto, sonst stünde der Anruf ohne Person da. */
export async function dialerHandelnder(agentId: number | null | undefined): Promise<DialerWer> {
  const id = zahl(agentId) ?? (await (await import("../routes/fiaon-gruender-termin")).gruenderAgentId());
  const [a] = (await sqlPool`SELECT id, name FROM fiaon_agents WHERE id = ${id}`) as any[];
  return { id, name: String(a?.name || "Justin") };
}
