// ═══════════════════════════════════════════════════════════════════════════
// E-561 (09.12.2026): DIE GLOBAL-STARTANSICHT IM OFFICE — DATENBANK-TEIL
//
// Die reinen Regeln (wer sieht was, wo steht ein Lead, die Körbe, die Sätze) stehen in shared/fiaon-global-start.ts.
// Hier wird nur GELESEN — aus den Orten, an denen die Global-Arbeit schon liegt:
//
//   Raum Firmen        fiaon_firmen_leads + fiaon_firmen_log        Leads, Anrufe, Wiedervorlage, Rückruf
//   Kalender           fiaon_termine + fiaon_lead_gespraech         Erstgespräche, was der Lead erzählt hat
//   Lead-Mappe         fiaon_lead_dossier                           Formular-Antworten, Check, Hintergrund
//   WhatsApp           fiaon_whatsapp                               hat der Lead geschrieben, ohne Antwort?
//   Angebote           fiaon_global_angebote (+ Auftrag)            offen, unterschrieben, angenommen/unbezahlt
//   Back Office        backofficeListe() (E-554) + Dokumente        Stationen, fehlende Unterlagen, Unterschriften
//   Aufgaben           fiaon_betreiber_todos                        nur FIAON Global, ohne Doppel zur Liste
//
// EINE Schreibstelle: die Wahl „Alte Ansicht“ je Konto (Merker START_ALT_FLAG in fiaon_agent_flags). Sonst schreibt hier nichts —
// jedes Ergebnis nimmt den Weg, den es schon gibt (Cockpit-Karte, POST /agent/termine/:id/ergebnis,
// POST /agent/global/angebote/:id/kontakt, Reiter „Gründung bestellen“).
//
// Zugriff: Jede Ansicht prüft der Aufrufer (server/routes/fiaon-global-start.ts) mit startAnsichten(); die Angebots-
// Blöcke zusätzlich mit derselben Regel wie die Seite „Offene Angebote“ (globalAngeboteZugriff, E-554), die Liste des
// Back Office mit globalBackofficeSeite. Keine Beträge in dieser Ansicht.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import {
  START_ALT_FLAG, START_ZEILEN_HOECHSTENS, VERTRIEB_BLOCK, GESPRAECHE_BLOCK, BACKOFFICE_BLOCK, AUFGABEN_BLOCK, VERTRIEB_ARBEIT,
  GESPRAECH_LAEUFT_MIN, START_TEAM_PDF,
  startAnsichten, startBerlinTag, startUhr, startTagWort, startTagKurz, startZeitWort, startTagPlus,
  startTageZwischen, startSatz, startZielSicher, zeileLeer, leadEinordnen, leadAchtung, leadZusatz, angebotKorb, backofficeKorb,
  backofficeTun, backofficeLaeuftSatz, aufgabeIstGlobal, aufgabeIstDoppelt, aufgabenOrdnen,
  type StartAnsicht, type StartRollen, type StartBlock, type StartZeile, type StartMappe, type LeadLage, type LeadUrteil, type LeadBlock,
  type BackofficeEin, type StartTon,
} from "../../shared/fiaon-global-start";
import { angebotKontakt, karteZuordnen, telefonSchluessel, kontaktErgebnisLesen, rueckrufLage, KONTAKT_TEXT, ANGEBOT_ART_TEXT, angebotArt } from "../../shared/fiaon-global-backoffice";
import { kapitalCAnfrageWartet } from "../../shared/fiaon-global-angebot-kapital-c-anfrage";
import { istRuhig, rufWunschOffen } from "../../shared/fiaon-lead-ohne-anruf";
import { SELBST_PRUEFUNG_WER } from "../../shared/fiaon-lead-selbst-pruefung";
import { firmaBrauchbar } from "../../shared/fiaon-global-lead";
import { globalUnterlagenStand } from "../../shared/fiaon-global-bereich";
import { istAngebotsPaket } from "../../shared/fiaon-pakete";
import { globalOfficeSiehtAlle, globalAngeboteZugriff, globalBackofficeSeite, globalBackofficeDarfDokumentArt } from "./fiaon-global-bereich-regeln";

type Lauf = typeof sqlPool;

// ── kleine Helfer ────────────────────────────────────────────────────────────
const iso = (d: unknown): string | null => {
  if (!d) return null;
  const x = d instanceof Date ? d : new Date(String(d));
  return Number.isNaN(x.getTime()) ? null : x.toISOString();
};
function alsObjekt(roh: unknown): Record<string, any> {
  let v: unknown = roh;
  for (let i = 0; i < 2 && typeof v === "string"; i++) { try { v = JSON.parse(v); } catch { return {}; } }
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, any>) : {};
}
function alsListe(roh: unknown): any[] {
  let v: unknown = roh;
  for (let i = 0; i < 2 && typeof v === "string"; i++) { try { v = JSON.parse(v); } catch { return []; } }
  return Array.isArray(v) ? v : [];
}
const sauber = (roh: unknown, max: number): string => {
  const s = String(roh ?? "").replace(/\s+/g, " ").trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
};
const vorname = (name: unknown): string => String(name ?? "").trim().split(/\s+/)[0] || "";
/** Ein Satzende — genau ein Punkt, auch wenn das letzte Wort schon mit einem endet („Mo., 14.12.“). */
const ende = (s: string): string => (/[.!?…]$/.test(s.trim()) ? s.trim() : `${s.trim()}.`);
const k9 = (roh: unknown): string | null => telefonSchluessel(roh);
const ints = (liste: Iterable<unknown>): number[] => Array.from(new Set(Array.from(liste, (x) => Number(x)).filter((n) => Number.isInteger(n) && n > 0)));

// ═══════════════════════════════════════════════════════════════════════════
// WER IST DAS? — die Rollen aus den Chefbüro-Einstellungen (60 Sekunden gemerkt)
// ═══════════════════════════════════════════════════════════════════════════
interface RollenStand {
  am: number;
  /** Wer die neuen Leads und Aufträge wirklich bekommt (Einstellung, sonst die Vorgabe des Hauses — globalZustaendig). */
  zustaendig: number | null;
  /** Nur die ausdrückliche Einstellung „Zuständige Person“ — der Maßstab der Seite „Offene Angebote“ (E-554). */
  zustaendigEingestellt: number | null;
  gespraeche: { id: number; name: string; vorname: string } | null;
  vertretung: number | null;
  backoffice: number[];
}
const ROLLEN_MERKER_MS = 60_000;
let rollenMerker: RollenStand | null = null;
/** Nur für Prüfstände: den Merker leeren. */
export function startRollenMerkerLeeren(): void { rollenMerker = null; }

async function rollenStand(): Promise<RollenStand> {
  if (rollenMerker && Date.now() - rollenMerker.am < ROLLEN_MERKER_MS) return rollenMerker;
  const [{ globalEinstellungen }, { globalKalenderPerson }, { globalVertretung }, { backofficeAgentIds }, { globalZustaendig }] = await Promise.all([
    import("./fiaon-global-auftrag"), import("./fiaon-lead-weg"), import("./fiaon-global-gespraech"), import("./fiaon-global-backoffice"),
    import("./fiaon-global-termin"),
  ]);
  const [e, k, v, bo, z] = await Promise.all([
    globalEinstellungen().catch(() => null),
    globalKalenderPerson().catch(() => null),
    globalVertretung().catch(() => null),
    backofficeAgentIds().catch(() => [] as number[]),
    globalZustaendig().catch(() => null),
  ]);
  const p = k?.person ?? null;
  rollenMerker = {
    am: Date.now(),
    zustaendig: z?.id != null ? Number(z.id) : (e?.zustaendigAgentId ?? null),
    zustaendigEingestellt: e?.zustaendigAgentId ?? null,
    gespraeche: p ? { id: Number(p.id), name: String(p.name || ""), vorname: String((p as any).vorname || vorname(p.name)) } : null,
    vertretung: v?.id ?? null,
    backoffice: bo,
  };
  return rollenMerker;
}

export interface StartWer { agentId: number; rolle: string | null | undefined; chef?: boolean; adminCode?: boolean }
export interface StartIch {
  rollen: StartRollen;
  ansichten: StartAnsicht[];
  vorgabe: StartAnsicht | null;
  /** Wer die Erstgespräche führt — der Vorname steht in Sätzen wie „Gespräch heute, 10:00 Uhr bei …“. */
  gespraechsperson: { id: number; vorname: string } | null;
  /** Dieselbe Regel wie die Seite „Offene Angebote“ (E-554): Leitung oder die zuständige Person. */
  darfAngebote: boolean;
  darfBackoffice: boolean;
}

export async function startIch(wer: StartWer): Promise<StartIch> {
  const s = await rollenStand();
  const id = Number(wer.agentId);
  const officeWer = { agentId: id, rolle: wer.rolle, chef: wer.chef === true, adminCode: wer.adminCode === true, backoffice: s.backoffice.includes(id) };
  const leitung = !!globalOfficeSiehtAlle(officeWer);
  const rollen: StartRollen = {
    leitung,
    gespraeche: !!s.gespraeche && s.gespraeche.id === id,
    vertretung: s.vertretung === id,
    zustaendig: s.zustaendig === id,
    backoffice: s.backoffice.includes(id),
  };
  const a = startAnsichten(rollen);
  return {
    rollen, ansichten: a.ansichten, vorgabe: a.vorgabe,
    gespraechsperson: s.gespraeche ? { id: s.gespraeche.id, vorname: s.gespraeche.vorname } : null,
    darfAngebote: globalAngeboteZugriff(officeWer, { istEingestellt: s.zustaendigEingestellt === id }),
    darfBackoffice: globalBackofficeSeite(officeWer),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE WAHL „ALTE ANSICHT“ — je Konto, nicht je Gerät
//
// Ein Merker in fiaon_agent_flags — der allgemeinen Tabelle für Merker je Konto (dort stehen schon die gesehenen
// Rundgänge; angelegt in server/routes/fiaon-office-einfuehrung.ts). Lesen fasst keine Tabelle an.
// ═══════════════════════════════════════════════════════════════════════════
export async function startAltLesen(agentId: number, lauf: Lauf = sqlPool): Promise<boolean> {
  const [z] = (await lauf`SELECT wert FROM fiaon_agent_flags WHERE agent_id = ${Number(agentId)} AND flag = ${START_ALT_FLAG} LIMIT 1`.catch(() => [])) as any[];
  return String(z?.wert ?? "") === "ja";
}
let flagsGeprueft = false;
/** Setzt die Wahl für EIN Konto (eine Zeile je Konto, kein Wettlauf). Gibt den gespeicherten Stand zurück. */
export async function startAltSetzen(agentId: number, alt: boolean): Promise<boolean> {
  const id = Number(agentId);
  if (!Number.isInteger(id) || id <= 0) throw new Error("Konto fehlt.");
  if (!flagsGeprueft) {
    // Dieselbe Anweisung wie in fiaon-office-einfuehrung.ts — auf der Produktion gibt es die Tabelle seit dem 23.08.2026;
    // die DDL-Wache sieht das im Katalog und führt dann nichts aus.
    await sqlPool`
      CREATE TABLE IF NOT EXISTS fiaon_agent_flags (
        agent_id INTEGER NOT NULL,
        flag VARCHAR NOT NULL,
        wert VARCHAR NOT NULL DEFAULT 'ja',
        zeit TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (agent_id, flag)
      )`;
    flagsGeprueft = true;
  }
  await sqlPool`
    INSERT INTO fiaon_agent_flags (agent_id, flag, wert) VALUES (${id}, ${START_ALT_FLAG}, ${alt ? "ja" : "nein"})
    ON CONFLICT (agent_id, flag) DO UPDATE SET wert = EXCLUDED.wert, zeit = NOW()`;
  return alt;
}

// ═══════════════════════════════════════════════════════════════════════════
// LEADS — alle offenen Business-Leads im Raum Firmen, eingeordnet
// ═══════════════════════════════════════════════════════════════════════════
export interface LeadKarte {
  firmaId: number;
  titel: string;
  telefon: string | null;
  email: string | null;
  personId: number | null;
  zustaendigId: number | null;
  zustaendigVorname: string | null;
  land: string | null;
  englisch: boolean;
  antworten: { schluessel: string | null; frage: string; antwort: string }[];
  wunschzeit: string | null;
  temperatur: string | null;
  lage: LeadLage;
  urteil: LeadUrteil;
  /** Wer das Gespräch führt bzw. geführt hat (Konto-Nummer) — für „meine Gespräche ohne Angebot“. */
  terminAgentId: number | null;
  nachrichtOffen: boolean;
  /** E-692: Das Sicherheitsnetz hat gegriffen, und seither hat niemand angerufen — der Grund in einem Satz. */
  kontaktKlaeren: string | null;
}

/** Der Name der Zeile: die Firma — steht dort nur ein Platzhalter („Selbständig“, der eigene Name), der Mensch. */
function kartenTitel(firmaRoh: unknown, werRoh: unknown): string {
  const firma = String(firmaRoh ?? "").replace(/\s+/g, " ").trim();
  const wer = String(werRoh ?? "").replace(/\s+/g, " ").trim();
  if (!wer) return firma || "ohne Namen";
  if (!firma || firma.toLowerCase() === wer.toLowerCase()) return wer;
  return firmaBrauchbar(firma, wer).brauchbar ? `${firma} · ${wer}` : wer;
}

/**
 * Alle offenen Business-Lead-Karten mit ihrer Lage. Höchstens 600 — gemessen am 09.12.2026: unter hundert.
 * `luecken`: Lässt sich ein Teil nicht lesen (Anrufe, Anfragen, Mappe, Termine, WhatsApp, Angebote, Aufträge), steht er dort
 * beim Namen — die Seite sagt es dann, statt still eine halbe Einordnung zu zeigen. Die Karten selbst kommen trotzdem.
 */
export async function leadsLesen(jetzt: Date = new Date(), lauf: Lauf = sqlPool, luecken: string[] = []): Promise<LeadKarte[]> {
  const heute = berlinToday(jetzt);
  const fehlt = (was: string) => (e: unknown): any[] => {
    console.error(`[GLOBAL-START] Leads · ${was}:`, String((e as Error)?.message ?? e).slice(0, 200));
    if (!luecken.includes(was)) luecken.push(was);
    return [];
  };
  const karten = (await lauf`
    SELECT f.id, f.firma, f.ansprechpartner, f.telefon, LOWER(COALESCE(f.email, '')) AS email, f.ort, f.status, f.zustaendig_agent_id,
           f.wiedervorlage::text AS wiedervorlage, f.rueckruf_um, f.person_id, f.created_at, f.global_am, f.updated_at, ag.name AS zustaendig_name,
           rr.name AS rueckruf_name
      FROM fiaon_firmen_leads f
      LEFT JOIN fiaon_agents ag ON ag.id = f.zustaendig_agent_id
      -- E-611: wem der Rückruf gehört (nur gesetzt, wenn Justin ihn von seiner Anrufseite einträgt). Über to_jsonb, damit die
      -- Liste auch ohne die neue Spalte (Migration 145) lädt.
      LEFT JOIN fiaon_agents rr ON rr.id = NULLIF(to_jsonb(f)->>'rueckruf_agent_id', '')::int
     WHERE (f.global_am IS NOT NULL OR COALESCE(f.quelle, '') = 'global')
       AND f.status IN ('neu', 'in_arbeit', 'wiedervorlage', 'termin')
     ORDER BY f.id DESC
     LIMIT 600`) as any[];
  if (!karten.length) return [];
  const ids = ints(karten.map((f) => f.id));
  const pids = ints(karten.map((f) => f.person_id));
  const mails = Array.from(new Set(karten.map((f) => String(f.email || "")).filter(Boolean)));
  const nummern = Array.from(new Set(karten.map((f) => k9(f.telefon)).filter((x): x is string => !!x)));

  const [log, anfragen, dossiers, termine, wa, angebote, auftraege, laufend] = await Promise.all([
    // Anrufe (60 Tage), die letzte Regung eines Menschen, der gewählte Gesprächsweg, „Justin ruft selbst an“.
    lauf`
      SELECT firma_id,
             COUNT(*) FILTER (WHERE art = 'anruf')::int AS anrufe,
             COALESCE(BOOL_OR(art = 'anruf' AND ergebnis LIKE 'erreicht%'), FALSE) AS erreicht,
             (ARRAY_AGG(ergebnis ORDER BY created_at DESC) FILTER (WHERE art = 'anruf'))[1] AS letztes,
             MAX(created_at) FILTER (WHERE art = 'anruf') AS letzter_am,
             -- E-611: Das Gesprächsprotokoll ist kein Anruf-Ergebnis (art 'protokoll', Zeit = Beginn des Gesprächs).
             MAX(created_at) FILTER (WHERE art = 'protokoll') AS protokoll_am,
             MAX(created_at) FILTER (WHERE agent_id IS NOT NULL
                                        OR (art = 'global' AND ergebnis IN ('termin_gebucht', 'termin_eingetragen', 'termin_verschoben'))) AS regung_am,
             (ARRAY_AGG(notiz ORDER BY created_at DESC) FILTER (WHERE art = 'global' AND ergebnis = 'gespraechsweg'))[1] AS weg,
             -- E-692: Wann hat er zuletzt um einen Anruf gebeten (über seinen Link oder bei Mara)?
             MAX(created_at) FILTER (WHERE art = 'global' AND ergebnis = 'gespraechsweg') AS weg_am,
             MAX(created_at) FILTER (WHERE art = 'global' AND ergebnis = 'rueckruf') AS ruf_bitte_am,
             (ARRAY_AGG(notiz ORDER BY created_at DESC) FILTER (WHERE art = 'global' AND ergebnis = 'rueckruf'))[1] AS ruf_bitte,
             COALESCE(BOOL_OR(art = 'global' AND ergebnis = 'selbst'), FALSE) AS selbst
        FROM fiaon_firmen_log
       WHERE firma_id = ANY(${ids}::int[]) AND created_at > NOW() - INTERVAL '60 days'
       GROUP BY firma_id`.catch(fehlt("die Anrufe")) as Promise<any[]>,
    // Die jüngste Global-Anfrage je Karte (Eingang, Land, Sprache, schriftliche Absage, offene Antwort-Aufgabe).
    lauf`
      SELECT DISTINCT ON (x.firma_id) x.firma_id, a.id AS anfrage_id, a.land,
             COALESCE((SELECT MIN(m.erstellt_am) FROM fiaon_meta_leads m WHERE m.global_anfrage_id = a.id), a.created_at) AS eingang_am,
             (a.text ~ '(^|\\n)Sprache:\\s*Englisch') AS englisch,
             (SELECT k.abgesagt_am FROM fiaon_lead_takt k WHERE k.anfrage_id = a.id LIMIT 1) AS abgesagt_am,
             -- E-692: der Grund aus dem Sicherheitsnetz. Über to_jsonb, damit die Liste auch ohne die neuen Spalten (Migration 149) lädt.
             (SELECT jsonb_build_object('am', to_jsonb(k)->>'netz_am', 'grund', to_jsonb(k)->>'netz_grund') FROM fiaon_lead_takt k WHERE k.anfrage_id = a.id LIMIT 1) AS netz,
             (SELECT t.created_at FROM fiaon_betreiber_todos t
               WHERE t.schluessel = 'global-antwort:' || a.id AND t.status <> 'erledigt' LIMIT 1) AS antwort_offen_am
        FROM (SELECT firma_id, anfrage_id FROM fiaon_lead_weg WHERE firma_id = ANY(${ids}::int[])
              UNION SELECT firma_id, anfrage_id FROM fiaon_lead_takt WHERE firma_id = ANY(${ids}::int[])
              UNION SELECT firma_id, anfrage_id FROM fiaon_lead_gespraech WHERE firma_id = ANY(${ids}::int[]) AND anfrage_id IS NOT NULL) x
        JOIN fiaon_anfragen a ON a.id = x.anfrage_id
       WHERE a.art = 'global' AND NOT COALESCE(a.ist_test, FALSE) AND COALESCE(a.status, '') <> 'privat'
       ORDER BY x.firma_id, a.created_at DESC`.catch(fehlt("die Anfragen")) as Promise<any[]>,
    lauf`
      SELECT DISTINCT ON (firma_id) firma_id, temperatur, basis->'antworten' AS antworten, basis->>'wunschzeit' AS wunschzeit,
             basis->'firma'->>'anzeige' AS anzeige, selbst_am
        FROM fiaon_lead_dossier WHERE firma_id = ANY(${ids}::int[])
       ORDER BY firma_id, id DESC`.catch(fehlt("die Formular-Antworten")) as Promise<any[]>,
    // Termine der Karte: über das Lead-Gespräch (Termin ↔ Firma) und über den Firmenkontakt (person_id).
    lauf`
      SELECT x.firma_id, t.id, t.beginn, t.status, t.agent_id, ag.name AS bei
        FROM (SELECT g.firma_id, g.termin_id AS id FROM fiaon_lead_gespraech g WHERE g.firma_id = ANY(${ids}::int[])
              UNION
              SELECT f.id AS firma_id, t2.id FROM fiaon_firmen_leads f
                JOIN fiaon_termine t2 ON t2.person_id = f.person_id AND t2.quelle IN ('global', 'gruender')
               WHERE f.id = ANY(${ids}::int[]) AND f.person_id IS NOT NULL AND t2.created_at > NOW() - INTERVAL '90 days') x
        JOIN fiaon_termine t ON t.id = x.id
        LEFT JOIN fiaon_agents ag ON ag.id = t.agent_id
       WHERE t.status IN ('gebucht', 'erledigt', 'verpasst', 'abgesagt')`.catch(fehlt("die Termine")) as Promise<any[]>,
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
       WHERE created_at > NOW() - INTERVAL '45 days'
         AND RIGHT(REGEXP_REPLACE(nummer, '\\D', '', 'g'), 9) = ANY(${nummern})
       GROUP BY 1`.catch(fehlt("die WhatsApp-Nachrichten")) as Promise<any[]> : Promise.resolve([] as any[]),
    // Angebote, die zu einer Karte gehören könnten (ohne Kooperationen, ohne zurückgezogene).
    lauf`
      SELECT a.id, a.person_id, a.kunde, a.status, a.gueltig_bis::text AS gueltig_bis, a.schalter, a.erstellt_von, p.primary_phone, p.primary_email
        FROM fiaon_global_angebote a
        LEFT JOIN fiaon_persons p ON p.id = a.person_id
       WHERE a.fassung NOT LIKE 'IA-KOOP%' AND a.status IN ('offen', 'eingereicht', 'angenommen', 'abgelaufen')
         AND a.created_at > NOW() - INTERVAL '365 days'
       ORDER BY a.id DESC LIMIT 600`.catch(fehlt("die Angebote")) as Promise<any[]>,
    // Aufträge (nicht Test, nicht storniert) derselben Person oder Mail.
    (pids.length || mails.length) ? lauf`
      SELECT g.person_id, LOWER(COALESCE(g.email, '')) AS email FROM fiaon_global_auftraege g
       WHERE g.ist_test_am IS NULL AND COALESCE(g.status, '') <> 'storniert' AND g.storniert_am IS NULL
         AND (g.person_id = ANY(${pids.length ? pids : [0]}::int[]) OR LOWER(COALESCE(g.email, '')) = ANY(${mails.length ? mails : ["-"]}))`.catch(fehlt("die Aufträge")) as Promise<any[]>
      : Promise.resolve([] as any[]),
    // E-692 (31.12.2026): Wessen Prüfung läuft noch per E-Mail und WhatsApp? Fällt die Frage aus, steht jeder in der Arbeit wie vorher.
    import("./fiaon-lead-ohne-anruf").then((m) => m.pruefungenMitFrist({ jetzt, lauf })).catch((e) => { fehlt("die laufenden Prüfungen")(e); return null; }),
  ]);

  const logJe = new Map(log.map((x) => [Number(x.firma_id), x]));
  const anfrageJe = new Map(anfragen.map((x) => [Number(x.firma_id), x]));
  const dossierJe = new Map(dossiers.map((x) => [Number(x.firma_id), x]));
  const waJe = new Map(wa.map((x) => [String(x.k9), x]));
  const termineJe = new Map<number, any[]>();
  for (const t of termine) termineJe.set(Number(t.firma_id), [...(termineJe.get(Number(t.firma_id)) ?? []), t]);

  // Angebot → Karte: dieselbe Zuordnung wie die Seite „Offene Angebote“ (karteZuordnen, E-554).
  const zuordnen = karten.map((f) => ({ id: Number(f.id), personId: f.person_id != null ? Number(f.person_id) : null, email: f.email || null, telefon: f.telefon ? String(f.telefon) : null, updatedAt: iso(f.updated_at) }));
  const mitAngebot = new Set<number>();
  // E-599: die automatisch angelegte, noch nicht gestartete Prüfungsseite eines Leads — der Lead bleibt in der Anrufliste.
  const mitPruefungsseite = new Set<number>();
  // E-692: Lief sie ungestartet ab, ist das kein abgelaufenes Angebot — vorher verschwand der Lead damit aus jeder Liste, jetzt steht er wieder da.
  const mitVorbei = new Set<number>();
  const pruefungJe = new Map<number, LeadLage["pruefung"]>(laufend?.jeFirma ?? []);
  for (const a of angebote) {
    const k = angebotKontakt(a.kunde);
    const mailP = String(a.primary_email ?? "").trim().toLowerCase();
    const treffer = karteLesend({ personId: a.person_id != null ? Number(a.person_id) : null, email: k.email ?? (mailP || null), telefon: k.telefon ?? (a.primary_phone ? String(a.primary_phone) : null) }, zuordnen);
    if (!treffer) continue;
    const p = laufend?.jeAngebot.get(Number(a.id));
    if (p && !pruefungJe.has(treffer.firmaId)) pruefungJe.set(treffer.firmaId, p);
    const ungestartet = String(a.erstellt_von ?? "") === SELBST_PRUEFUNG_WER && ["offen", "abgelaufen"].includes(String(a.status)) && !kapitalCAnfrageWartet(a.schalter);
    const vorbei = String(a.status) === "abgelaufen" || (/^\d{4}-\d{2}-\d{2}/.test(String(a.gueltig_bis ?? "")) && String(a.gueltig_bis).slice(0, 10) < heute);
    (!ungestartet ? mitAngebot : vorbei ? mitVorbei : mitPruefungsseite).add(treffer.firmaId);
  }
  const auftragPid = new Set(auftraege.map((g) => Number(g.person_id)).filter((n) => n > 0));
  const auftragMail = new Set(auftraege.map((g) => String(g.email || "")).filter(Boolean));

  const jetztMs = jetzt.getTime();
  return karten.map((f): LeadKarte => {
    const id = Number(f.id);
    const l = logJe.get(id);
    const a = anfrageJe.get(id);
    const d = dossierJe.get(id);
    const w = waJe.get(String(k9(f.telefon) ?? ""));
    // Der maßgebliche Termin: ein gebuchter, der noch vor uns liegt; sonst ein gebuchter ohne Ergebnis; sonst der jüngste.
    const tl = [...(termineJe.get(id) ?? [])].sort((x, y) => new Date(y.beginn).getTime() - new Date(x.beginn).getTime());
    const kommend = tl.filter((t) => t.status === "gebucht" && new Date(t.beginn).getTime() > jetztMs - GESPRAECH_LAEUFT_MIN * 60_000).sort((x, y) => new Date(x.beginn).getTime() - new Date(y.beginn).getTime())[0];
    const termin = kommend ?? tl.find((t) => t.status === "gebucht") ?? tl[0] ?? null;

    // Die letzte Nachricht vom Lead: WhatsApp oder eine Mail, zu der die Antwort-Aufgabe noch offen ist.
    const waAm = iso(w?.rein_am);
    const mailAm = iso(a?.antwort_offen_am);
    const nachricht: LeadLage["nachricht"] = waAm && (!mailAm || waAm >= mailAm)
      ? { am: waAm, kanal: "whatsapp", text: w?.rein_text ? String(w.rein_text) : null }
      : mailAm ? { am: mailAm, kanal: "mail", text: null } : null;
    const reaktion = [iso(l?.regung_am), iso(l?.letzter_am), iso(w?.raus_am)].filter((x): x is string => !!x).sort().pop() ?? null;

    const wegText = String(l?.weg ?? "");
    const wunsch: LeadLage["wunsch"] = /E-Mail/i.test(wegText) ? "mail" : /WhatsApp/i.test(wegText) ? "whatsapp" : /Telefon/i.test(wegText) ? "telefon" : null;
    const pid = f.person_id != null ? Number(f.person_id) : null;
    // E-611: Es gibt ein Gesprächsprotokoll, aber noch gar kein eingetragenes Ergebnis → einmal telefoniert, nicht „noch nie
    // angerufen“ (sonst ruft das Team jemanden an, mit dem gerade gesprochen wurde). Sobald ein Ergebnis steht, zählt nur das.
    const nurProtokoll = !(Number(l?.anrufe) > 0) && !!l?.protokoll_am;
    // E-692: Seine Bitte um einen Anruf steht, bis sich ein Mensch gemeldet hat (Maras Antwort auf WhatsApp zählt nicht) oder ein Gespräch gebucht ist.
    const seither = Math.max(0, ...[l?.regung_am, l?.letzter_am, l?.protokoll_am].map((x) => (x ? new Date(x).getTime() : 0)));
    const netz = alsObjekt(a?.netz);
    const lage: LeadLage = {
      firmaId: id, status: String(f.status || "neu"),
      anrufe: nurProtokoll ? 1 : Number(l?.anrufe) || 0, erreicht: !!l?.erreicht,
      letzterAnruf: l?.letzter_am ? { ergebnis: String(l.letztes ?? ""), am: iso(l.letzter_am)! }
        : nurProtokoll ? { ergebnis: "protokoll", am: iso(l!.protokoll_am)! } : null,
      wiedervorlage: /^\d{4}-\d{2}-\d{2}/.test(String(f.wiedervorlage ?? "")) ? String(f.wiedervorlage).slice(0, 10) : null,
      rueckrufUm: iso(f.rueckruf_um), rueckrufVon: vorname(f.rueckruf_name) || null,
      nachricht, reaktionAm: reaktion,
      termin: termin ? { id: Number(termin.id), beginn: iso(termin.beginn)!, status: String(termin.status), bei: vorname(termin.bei) || null } : null,
      hatAngebot: mitAngebot.has(id),
      pruefungsseite: !mitAngebot.has(id) && mitPruefungsseite.has(id),
      pruefungVorbei: !mitAngebot.has(id) && !mitPruefungsseite.has(id) && mitVorbei.has(id),
      pruefung: pruefungJe.get(id) ?? null,
      rufWunsch: rufWunschOffen({ bitteAm: iso(l?.ruf_bitte_am), bitte: l?.ruf_bitte ?? null, wegAm: iso(l?.weg_am), weg: wegText }, seither),
      hatAuftrag: (pid != null && auftragPid.has(pid)) || (!!f.email && auftragMail.has(String(f.email))),
      wunsch, abgesagt: !!a?.abgesagt_am, selbst: !!l?.selbst || !!d?.selbst_am,
      eingangAm: iso(a?.eingang_am) ?? iso(f.global_am) ?? iso(f.created_at) ?? jetzt.toISOString(),
    };
    const urteil = leadEinordnen(lage, jetzt, heute);
    return {
      firmaId: id,
      titel: kartenTitel(d?.anzeige || f.firma, f.ansprechpartner),
      telefon: f.telefon ? String(f.telefon) : null, email: f.email || null, personId: pid,
      zustaendigId: f.zustaendig_agent_id != null ? Number(f.zustaendig_agent_id) : null, zustaendigVorname: vorname(f.zustaendig_name) || null,
      land: a?.land ? String(a.land) : (f.ort ? String(f.ort) : null), englisch: !!a?.englisch,
      antworten: alsListe(d?.antworten).map((x) => ({ schluessel: x?.schluessel ? String(x.schluessel) : null, frage: sauber(x?.frage, 120), antwort: sauber(x?.antwort, 160) })).filter((x) => x.frage && x.antwort),
      wunschzeit: d?.wunschzeit ? sauber(d.wunschzeit, 80) : null,
      temperatur: d?.temperatur ? String(d.temperatur) : null,
      lage, urteil,
      terminAgentId: termin?.agent_id != null ? Number(termin.agent_id) : null,
      nachrichtOffen: !!nachricht && new Date(nachricht.am).getTime() > (reaktion ? new Date(reaktion).getTime() : 0),
      kontaktKlaeren: netz.am && netz.grund && new Date(String(netz.am)).getTime() > seither ? sauber(netz.grund, 220) : null,
    };
  });
}

const karteZiel = (firmaId: number) => `/agent/firmen?firma=${firmaId}`;

/**
 * Zu welcher Karte gehört ein Angebot — NUR ZUM LESEN (wer hat schon ein Angebot? welcher Link steht in der Zeile?).
 * Zuerst die sichere Regel der Seite „Offene Angebote“ (karteZuordnen, E-554: sie entscheidet, wohin ein Ergebnis GESCHRIEBEN
 * wird). Findet sie nichts, zählt hier auch: dieselbe Person, dieselbe E-Mail oder dieselben letzten neun Ziffern — auch wenn
 * die Karte schon einen Firmenkontakt trägt und das Angebot keinen. Gemessen am 09.12.2026: Ein großer Teil der Angebote hing sonst an
 * keiner Karte, und ihre Leads standen als „noch kein Angebot“ in der Liste. Geschrieben wird über diese Zuordnung nie.
 */
interface KarteKurz { id: number; personId: number | null; email: string | null; telefon: string | null; updatedAt: string | null }
function karteLesend(angebot: { personId: number | null; email: string | null; telefon: string | null }, karten: ReadonlyArray<KarteKurz>): { firmaId: number; sicher: boolean } | null {
  const sicher = karteZuordnen(angebot, karten);
  if (sicher) return { firmaId: sicher.firmaId, sicher: true };
  const mail = String(angebot.email ?? "").trim().toLowerCase();
  const t9 = k9(angebot.telefon);
  const zeit = (k: KarteKurz) => { const t = new Date(String(k.updatedAt ?? "")).getTime(); return Number.isFinite(t) ? t : 0; };
  const treffer = karten.filter((k) => (angebot.personId != null && k.personId === angebot.personId)
    || (!!mail && String(k.email ?? "").trim().toLowerCase() === mail) || (!!t9 && k9(k.telefon) === t9)).sort((a, b) => zeit(b) - zeit(a))[0];
  return treffer ? { firmaId: treffer.id, sicher: false } : null;
}

function leadZeile(k: LeadKarte, ichId: number): StartZeile {
  const fremd = k.zustaendigId != null && k.zustaendigId !== ichId && k.zustaendigVorname ? `liegt bei ${k.zustaendigVorname}` : null;
  const zusatz = [leadZusatz(k.antworten, k.wunschzeit), fremd].filter(Boolean).join(" · ") || null;
  return {
    ...zeileLeer(`f${k.firmaId}`),
    marke: k.urteil.marke, markeTon: k.urteil.markeTon, titel: k.titel, text: k.urteil.grund, zusatz,
    // E-692: Die Aufgabe „Kontaktweg klären“ steht hier als Zeile (aufgabeIstDoppelt) — also gehört ihr Grund dazu.
    achtung: [leadAchtung({ land: k.land, telefon: k.telefon, email: k.email, englisch: k.englisch }), k.kontaktKlaeren && `Kontaktweg klären: ${k.kontaktKlaeren}`].filter(Boolean).join(" ") || null,
    telefon: k.telefon,
    knopf: { text: "Karte öffnen", ziel: karteZiel(k.firmaId) },
    zweit: k.urteil.block === "wartet" && k.lage.nachricht?.kanal === "whatsapp" ? { text: "WhatsApp", ziel: "/agent/whatsapp" } : null,
    // E-567: In der Akte (neue Ansicht) steht vor dem Anruf, was der Lead im Formular gewählt hat — dieselben Daten wie „zusatz“.
    mappe: k.antworten.length || k.wunschzeit ? {
      temperatur: k.temperatur, antworten: k.antworten.map((a) => ({ frage: a.frage, antwort: a.antwort })), wunschzeit: k.wunschzeit,
      erzaehlt: null, einschaetzung: null, eingetragenVon: null, nachricht: null, check: null, firma: null, kurzbild: null, punkte: [], auffaellig: [], hinweis: null,
    } : null,
  };
}

function block(def: { titel: string; hinweis: string; leer: string }, key: string, ton: StartBlock["ton"], zeilen: StartZeile[], mehr: StartBlock["mehr"] = null, hoechstens = START_ZEILEN_HOECHSTENS): StartBlock {
  // Mehr als `hoechstens`? Die Liste bleibt kurz — die nächsten rücken nach, sobald oben etwas erledigt ist. Wie viele noch
  // warten, steht dabei (die Zahl rechts im Kopf nennt alle).
  const rest = zeilen.length - hoechstens;
  return { key, titel: def.titel, hinweis: def.hinweis, ton, zeilen: zeilen.slice(0, hoechstens), mehr: rest > 0 && mehr ? { ...mehr, text: `Noch ${rest} weitere · ${mehr.text}` } : null, leer: def.leer, anzahl: zeilen.length };
}

// ═══════════════════════════════════════════════════════════════════════════
// ANGEBOTE — in den Körben der Gesprächs-Ansicht
// ═══════════════════════════════════════════════════════════════════════════
interface AngebotZeile {
  id: number; ref: string; art: string; kunde: string; firma: string | null; telefon: string | null;
  gueltigBis: string | null; status: string; korb: NonNullable<ReturnType<typeof angebotKorb>>;
  auftragRef: string | null; angenommenAm: string | null; eingereichtAm: string | null; zurPruefung: boolean;
  letzter: { am: string; text: string; wer: string } | null; rueckruf: "heute" | "ueberfaellig" | null;
  /** Die Karte im Raum Firmen (zum Lesen zugeordnet) — und ob auch ein Ergebnis sicher dorthin geht (karteZuordnen). */
  firmaId: number | null; karteSicher: boolean;
  /** E-692: Diese Prüfung erinnern E-Mail und WhatsApp noch selbst, und niemand wartet auf uns — dann gehört sie nicht zum Nachfassen. */
  ruhig: boolean;
}

async function angeboteLesen(karten: LeadKarte[], heute: string, lauf: Lauf = sqlPool): Promise<AngebotZeile[]> {
  // E-692: dieselbe Frage wie bei den Leads. Eine Störung meldet dort schon die Lücke; hier heißt sie „keine läuft“, dann steht jedes da wie vorher.
  const laufend = await import("./fiaon-lead-ohne-anruf").then((m) => m.pruefungenMitFrist({ lauf })).catch(() => null);
  const rows = (await lauf`
    SELECT DISTINCT ON (a.id) a.id, a.angebot_ref, a.fassung, a.status, a.kunde, a.gueltig_bis::text AS gueltig_bis, a.person_id, a.schalter,
           a.angenommen_am, a.updated_at, a.auftrag_ref, p.primary_phone, p.primary_email,
           (SELECT e FROM jsonb_array_elements(CASE WHEN jsonb_typeof(a.verlauf) = 'array' THEN a.verlauf ELSE '[]'::jsonb END) e
             WHERE e->>'art' = 'kontakt' ORDER BY e->>'am' DESC LIMIT 1) AS letzter_kontakt,
           g.ref AS g_ref, g.status AS g_status, g.ist_test_am, g.storniert_am
      FROM fiaon_global_angebote a
      LEFT JOIN fiaon_persons p ON p.id = a.person_id
      LEFT JOIN fiaon_global_auftraege g ON g.angebot_id = a.id OR (a.auftrag_ref IS NOT NULL AND g.ref = a.auftrag_ref)
     WHERE a.fassung NOT LIKE 'IA-KOOP%' AND a.status IN ('offen', 'eingereicht', 'angenommen')
       AND a.created_at > NOW() - INTERVAL '365 days'
     ORDER BY a.id DESC, g.created_at DESC NULLS LAST
     LIMIT 400`) as any[];
  const zuordnen = karten.map((k) => ({ id: k.firmaId, personId: k.personId, email: k.email, telefon: k.telefon, updatedAt: null }));
  const karteJe = new Map(karten.map((k) => [k.firmaId, k]));
  const aus: AngebotZeile[] = [];
  for (const a of rows) {
    if (a.ist_test_am) continue;
    const zurPruefung = String(a.status) === "offen" && kapitalCAnfrageWartet(a.schalter);
    const auftragStatus = a.g_ref && !a.storniert_am ? String(a.g_status ?? "") : null;
    const gueltigBis = /^\d{4}-\d{2}-\d{2}/.test(String(a.gueltig_bis ?? "")) ? String(a.gueltig_bis).slice(0, 10) : null;
    const korb = angebotKorb({ status: String(a.status), gueltigBis, auftragStatus, zurPruefung }, heute);
    if (!korb) continue;
    const k = angebotKontakt(a.kunde);
    const mailP = String(a.primary_email ?? "").trim().toLowerCase();
    const telefon = k.telefon ?? (a.primary_phone ? String(a.primary_phone) : null);
    const lk = alsObjekt(a.letzter_kontakt);
    const ergebnis = kontaktErgebnisLesen(lk.ergebnis);
    const rueckrufUm = lk.am && ergebnis === "rueckruf" && lk.rueckrufUm ? String(lk.rueckrufUm) : null;
    const sch = alsObjekt(a.schalter);
    const karte = karteLesend({ personId: a.person_id != null ? Number(a.person_id) : null, email: k.email ?? (mailP || null), telefon }, zuordnen);
    const anKarte = karte ? karteJe.get(karte.firmaId) : undefined;
    const rueckruf = rueckrufLage(rueckrufUm, heute);
    aus.push({
      id: Number(a.id), ref: String(a.angebot_ref), art: ANGEBOT_ART_TEXT[angebotArt(a.fassung)] ?? "Angebot",
      kunde: k.name, firma: k.firma, telefon, gueltigBis, status: String(a.status), korb,
      auftragRef: a.g_ref ? String(a.g_ref) : null,
      angenommenAm: iso(a.angenommen_am),
      eingereichtAm: iso(alsObjekt(sch.pruefung).eingereichtAm) ?? iso(alsObjekt(sch.pruefAnfrage).am) ?? iso(a.updated_at),
      zurPruefung,
      letzter: lk.am ? { am: String(lk.am), text: ergebnis ? KONTAKT_TEXT[ergebnis] : sauber(lk.was, 60), wer: vorname(lk.wer) } : null,
      rueckruf,
      firmaId: karte?.firmaId ?? null, karteSicher: !!karte?.sicher,
      ruhig: istRuhig(laufend?.jeAngebot.get(Number(a.id))) && !rueckruf && !anKarte?.nachrichtOffen && !anKarte?.lage.rufWunsch,
    });
  }
  return aus;
}

const angebotTitel = (a: AngebotZeile) => (a.firma && a.firma !== a.kunde ? `${a.kunde} · ${a.firma}` : a.kunde);

function angebotZeile(a: AngebotZeile, heute: string, karteJe: Map<number, LeadKarte>): StartZeile {
  const karte = a.firmaId ? karteJe.get(a.firmaId) : undefined;
  const basis = { ...zeileLeer(`a${a.id}`), titel: angebotTitel(a), telefon: a.telefon };
  const geschrieben = karte?.nachrichtOffen && karte.lage.nachricht
    ? `Hat geschrieben (${karte.lage.nachricht.kanal === "whatsapp" ? "WhatsApp" : "E-Mail"}, ${startZeitWort(karte.lage.nachricht.am, heute)}) – bitte antworten.`
    // E-692: Er bittet ausdrücklich um einen Anruf.
    : karte?.lage.rufWunsch ? `Möchte angerufen werden (${startZeitWort(karte.lage.rufWunsch.am, heute)}).` : null;
  const zurKarte = a.firmaId ? { text: "Karte", ziel: karteZiel(a.firmaId) } : null;
  if (a.korb === "zahlung_offen") {
    return {
      ...basis, marke: "Anruf 2", markeTon: "warn",
      text: `Angenommen${a.angenommenAm ? ` ${startTagWort(startBerlinTag(a.angenommenAm), heute)}` : ""} – die Rechnung über die Gründungskosten ist noch offen.`,
      achtung: geschrieben,
      knopf: a.auftragRef ? { text: "Akte öffnen", ziel: `/agent/global/${encodeURIComponent(a.auftragRef)}` } : zurKarte,
      zweit: a.auftragRef ? zurKarte : null,
    };
  }
  if (a.korb === "bei_justin") {
    return {
      ...basis, marke: "Justin", markeTon: "blau",
      text: a.zurPruefung
        ? `Zur Prüfung eingereicht${a.eingereichtAm ? ` ${startTagWort(startBerlinTag(a.eingereichtAm), heute)}` : ""} – Justin entscheidet.`
        : `Hat unterschrieben${a.eingereichtAm ? ` ${startTagWort(startBerlinTag(a.eingereichtAm), heute)}` : ""} – Justin nimmt an. Danach rufst du an.`,
      achtung: geschrieben, knopf: zurKarte,
    };
  }
  const rest = a.gueltigBis ? startTageZwischen(heute, a.gueltigBis) : null;
  const gilt = a.gueltigBis ? `Gilt bis ${startTagWort(a.gueltigBis, heute)}` : "Ohne Ablaufdatum";
  const zuletzt = a.letzter ? `zuletzt: ${a.letzter.text} (${startTagWort(startBerlinTag(a.letzter.am), heute)}${a.letzter.wer ? `, ${a.letzter.wer}` : ""})` : "noch kein Anruf eingetragen";
  return {
    ...basis,
    marke: a.rueckruf ? "Rückruf" : a.gueltigBis ? startTagKurz(a.gueltigBis) : "offen",
    markeTon: a.rueckruf === "ueberfaellig" ? "rot" : a.rueckruf === "heute" ? "warn" : rest != null && rest <= 2 ? "warn" : "still",
    text: `${gilt} · ${zuletzt}`,
    achtung: [a.rueckruf === "ueberfaellig" ? "Der vereinbarte Rückruf ist überfällig." : a.rueckruf === "heute" ? "Rückruf ist für heute vereinbart." : null, geschrieben].filter(Boolean).join(" ") || null,
    aktion: { art: "angebot_kontakt", angebotId: a.id, mitKarte: a.karteSicher },
    zweit: zurKarte,
  };
}

const angebotRang = (a: AngebotZeile) => (a.rueckruf === "ueberfaellig" ? 0 : a.rueckruf === "heute" ? 1 : 2);
// E-692 (31.12.2026), vorher → nachher: jede offene Prüfung stand hier zum Nachfassen → nur noch die, die E-Mail und WhatsApp nicht mehr erinnern,
// und die, bei denen jemand auf uns wartet (Rückruf, Nachricht, Bitte um einen Anruf, offene Aufgabe).
const angeboteNachfassen = (liste: AngebotZeile[]) => liste.filter((a) => a.korb === "nachfassen" && !a.ruhig)
  .sort((x, y) => angebotRang(x) - angebotRang(y) || String(x.gueltigBis ?? "9999").localeCompare(String(y.gueltigBis ?? "9999")) || y.id - x.id);

// ═══════════════════════════════════════════════════════════════════════════
// AUFGABEN — nur FIAON Global, ohne Doppel zur Liste
// ═══════════════════════════════════════════════════════════════════════════
async function aufgabenBlock(agentId: number, ansicht: StartAnsicht, heute: string, schonGezeigt: ReadonlySet<number> = new Set(), lauf: Lauf = sqlPool): Promise<{ block: StartBlock; faellig: number }> {
  const rows = (await lauf`
    SELECT id, schluessel, titel, faellig_am::text AS faellig_am, link, quelle, bereich, prioritaet, status, ref
      FROM fiaon_betreiber_todos
     WHERE zustaendig_art = 'agent' AND zustaendig_agent_id = ${agentId} AND status NOT IN ('erledigt', 'wartet')
     ORDER BY faellig_am ASC NULLS LAST, id ASC
     LIMIT 800`) as any[];
  const alle = rows.map((r) => ({
    id: Number(r.id), schluessel: r.schluessel ? String(r.schluessel) : null, quelle: r.quelle ? String(r.quelle) : null, bereich: r.bereich ? String(r.bereich) : null,
    titel: sauber(r.titel, 160) || "Aufgabe", faelligAm: /^\d{4}-\d{2}-\d{2}/.test(String(r.faellig_am ?? "")) ? String(r.faellig_am).slice(0, 10) : null,
    link: r.link ? String(r.link) : null, prioritaet: Number(r.prioritaet || 2),
  }));
  const global = alle.filter((a) => aufgabeIstGlobal(a));
  // `schonGezeigt`: Aufgaben, die oben schon unter ihrem Auftrag stehen (Back Office) — dort, nicht doppelt hier.
  const zeigen = aufgabenOrdnen(global.filter((a) => !aufgabeIstDoppelt(a, ansicht) && !schonGezeigt.has(a.id)));
  const andere = alle.length - global.length;
  const zeilen = zeigen.map((a): StartZeile => {
    const pdf = !!a.link && START_TEAM_PDF.test(a.link);
    const tage = a.faelligAm ? startTageZwischen(a.faelligAm, heute) : null;
    return {
      ...zeileLeer(`t${a.id}`),
      marke: a.faelligAm ? (tage === 0 ? "heute" : startTagKurz(a.faelligAm)) : "offen",
      markeTon: tage != null && tage > 0 ? "rot" : tage === 0 ? "warn" : "still",
      titel: a.titel,
      text: a.faelligAm ? ende(tage != null && tage > 0 ? `Fällig seit ${startTagWort(a.faelligAm, heute)}` : `Fällig ${startTagWort(a.faelligAm, heute)}`) : "Ohne Fälligkeit.",
      knopf: pdf ? { text: "PDF öffnen", ziel: a.link!, neuesFenster: true } : { text: "Aufgabe öffnen", ziel: `/agent/aufgaben?auftrag=${a.id}` },
      zweit: pdf ? { text: "Aufgabe", ziel: `/agent/aufgaben?auftrag=${a.id}` } : null,
    };
  });
  const b = block(AUFGABEN_BLOCK, "aufgaben", "normal", zeilen, { text: `Alle ${zeilen.length} Aufgaben ansehen`, ziel: "/agent/aufgaben?reiter=auftraege" });
  // Die Privat-Aufgaben verschwinden nicht still: eine Zeile sagt, wie viele unter Tasks liegen.
  if (andere > 0 && !b.mehr) b.mehr = { text: `Dazu ${andere === 1 ? "eine ältere Aufgabe" : `${andere} ältere Aufgaben`} aus dem Privatkunden-Geschäft – unter Tasks`, ziel: "/agent/aufgaben?reiter=auftraege" };
  else if (andere > 0 && b.mehr) b.mehr = { text: `${b.mehr.text} (dazu ${andere} aus dem Privatkunden-Geschäft)`, ziel: b.mehr.ziel };
  return { block: b, faellig: zeigen.filter((a) => a.faelligAm != null && a.faelligAm <= heute).length };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE DREI ANSICHTEN
// ═══════════════════════════════════════════════════════════════════════════
export interface StartDaten { satz: string; bloecke: StartBlock[]; luecken: string[] }

/** E-670/E-680: die Anrufliste der Person ganz oben (Glückwunsch-Anrufe, offene Rechnungen, offene Prüfungen) — in jeder Ansicht gleich. */
async function anruflisteOben(agentId: number, heute: string, bloecke: StartBlock[], luecken: string[]): Promise<{ ids: ReadonlySet<number>; dran: number; glueckwunsch: number }> {
  const { anruflisteLesen } = await import("./fiaon-anrufliste");
  const a = await anruflisteLesen(agentId, heute, true).catch((e) => { console.error("[GLOBAL-START] Anrufliste:", String(e).slice(0, 200)); luecken.push("die Anrufliste"); return null; });
  if (a) bloecke.unshift(...a.bloecke);
  return { ids: new Set(a?.ids ?? []), dran: a?.dran ?? 0, glueckwunsch: a?.bloecke.find((b) => b.key === "anruf_annahme")?.zeilen.length ?? 0 };
}

/** VERTRIEB: Leads anrufen, Erstgespräche buchen. */
export async function startVertrieb(agentId: number, ich: StartIch, jetzt: Date = new Date()): Promise<StartDaten> {
  const heute = berlinToday(jetzt);
  const luecken: string[] = [];
  const karten = await leadsLesen(jetzt, sqlPool, luecken).catch((e) => { console.error("[GLOBAL-START] Leads:", String(e).slice(0, 200)); luecken.push("die Leads"); return [] as LeadKarte[]; });
  const je = (b: LeadBlock) => karten.filter((k) => k.urteil.block === b).sort((x, y) => x.urteil.rang - y.urteil.rang);
  const cockpit = { text: "Alle im Raum Firmen ansehen", ziel: "/agent/firmen" };

  const wartet = [...je("wartet"), ...je("rueckruf")];
  const neu = je("neu"), geplatzt = je("geplatzt"), nachfassen = je("nachfassen");
  const termine = je("termin_steht");
  // Die jüngsten zuerst: Ein Gespräch von gestern ohne Ergebnis lässt sich noch klären, eines von vor vier Wochen kaum.
  const ohneErgebnis = je("ergebnis_fehlt").sort((x, y) => y.urteil.rang - x.urteil.rang);
  // E-692: Sie führt ihre Prüfung per E-Mail und WhatsApp — eine Zeile mit der Zahl, kein Anruf.
  const inPruefung = je("pruefung").length;
  const spaeter = je("spaeter").length, ruhen = je("ruhen").length, nicht = je("nicht_anrufen").length, ohneAngebot = je("ohne_angebot").length;

  const bloecke: StartBlock[] = [
    block(VERTRIEB_BLOCK.wartet, "wartet", "jetzt", wartet.map((k) => leadZeile(k, agentId)), cockpit),
    block(VERTRIEB_BLOCK.neu, "neu", "normal", neu.map((k) => leadZeile(k, agentId)), cockpit),
    block(VERTRIEB_BLOCK.geplatzt, "geplatzt", "normal", geplatzt.map((k) => leadZeile(k, agentId)), cockpit),
    block(VERTRIEB_BLOCK.nachfassen, "nachfassen", "normal", nachfassen.map((k) => leadZeile(k, agentId)), cockpit),
    block(VERTRIEB_BLOCK.termine, "termine", "info", termine.map((k) => leadZeile(k, agentId)), { text: "Alle Termine im Kalender", ziel: "/agent/kalender" }),
  ];
  if (ohneErgebnis.length) bloecke.push(block(VERTRIEB_BLOCK.ohne_ergebnis, "ohne_ergebnis", "info", ohneErgebnis.map((k) => leadZeile(k, agentId)), cockpit));

  const ruhe = ([
    inPruefung ? { ...zeileLeer("r-pruefung"), marke: String(inPruefung), markeTon: "gut" as StartTon, titel: inPruefung === 1 ? "Ein Lead ist in der Prüfung" : "Leads sind in der Prüfung", text: "E-Mail und WhatsApp führen sie. Möchte jemand Hilfe, steht er oben unter „Warten auf dich“." } : null,
    spaeter ? { ...zeileLeer("r-spaeter"), marke: String(spaeter), titel: spaeter === 1 ? "Ein Lead mit Wiedervorlage an einem späteren Tag" : "Leads mit Wiedervorlage an einem späteren Tag", text: "Kommen an ihrem Tag von selbst wieder nach oben." } : null,
    ruhen ? { ...zeileLeer("r-ruhen"), marke: String(ruhen), titel: "Nie erreicht – ruhen", text: "Sieben und mehr Versuche. Nicht weiter anrufen." } : null,
    nicht ? { ...zeileLeer("r-nicht"), marke: String(nicht), titel: "Möchten keinen Anruf", text: "Wünschen es schriftlich, haben abgesagt – oder Justin ruft selbst an." } : null,
    ohneAngebot ? { ...zeileLeer("r-gespraech"), marke: String(ohneAngebot), titel: "Gespräch geführt", text: "Das Angebot kommt von Justin." } : null,
  ] as (StartZeile | null)[]).filter((z): z is StartZeile => !!z);
  if (ruhe.length) bloecke.push(block(VERTRIEB_BLOCK.ruhe, "ruhe", "info", ruhe));

  if (ich.darfAngebote) {
    const angebote = await angeboteLesen(karten, heute).catch((e) => { console.error("[GLOBAL-START] Angebote:", String(e).slice(0, 200)); luecken.push("die Angebote"); return [] as AngebotZeile[]; });
    const n = (k: string) => angebote.filter((a) => a.korb === k).length;
    const zeilen = ([
      n("nachfassen") ? { ...zeileLeer("o-offen"), marke: String(n("nachfassen")), markeTon: "blau" as StartTon, titel: n("nachfassen") === 1 ? "Angebot offen" : "Angebote offen", text: "Warten auf die Unterschrift." } : null,
      n("bei_justin") ? { ...zeileLeer("o-justin"), marke: String(n("bei_justin")), markeTon: "blau" as StartTon, titel: "Unterschrieben", text: "Liegt bei Justin zur Annahme." } : null,
      n("zahlung_offen") ? { ...zeileLeer("o-zahlung"), marke: String(n("zahlung_offen")), markeTon: "warn" as StartTon, titel: "Angenommen", text: "Warten auf die Zahlung der Gründungskosten." } : null,
      n("abgelaufen") ? { ...zeileLeer("o-alt"), marke: String(n("abgelaufen")), titel: n("abgelaufen") === 1 ? "Angebot abgelaufen" : "Angebote abgelaufen", text: "Verlängert Justin, wenn der Kunde noch möchte." } : null,
    ] as (StartZeile | null)[]).filter((z): z is StartZeile => !!z);
    const b = block(VERTRIEB_BLOCK.angebote, "angebote", "info", zeilen);
    if (zeilen.length) b.mehr = { text: "Offene Angebote ansehen", ziel: "/agent/global-angebote" };
    bloecke.push(b);
  }

  const anrufe = await anruflisteOben(agentId, heute, bloecke, luecken);
  const auf = await aufgabenBlock(agentId, "vertrieb", heute, anrufe.ids).catch((e) => { console.error("[GLOBAL-START] Aufgaben:", String(e).slice(0, 200)); luecken.push("die Aufgaben"); return null; });
  if (auf) bloecke.push(auf.block);

  return {
    satz: startSatz([
      [anrufe.glueckwunsch, "Glückwunsch-Anruf", "Glückwunsch-Anrufe"],
      [wartet.length, "wartet auf dich", "warten auf dich"],
      [neu.length, "neuer Lead", "neue Leads"],
      [geplatzt.length, "geplatzter Termin", "geplatzte Termine"],
      [nachfassen.length, "Lead zum Nachfassen", "Leads zum Nachfassen"],
    ], inPruefung ? `Niemand wartet auf einen Anruf. ${inPruefung === 1 ? "Ein Lead ist" : `${inPruefung} Leads sind`} gerade in der Prüfung.` : "Alles angerufen. Stark."),
    bloecke, luecken,
  };
}

/** Die Lead-Mappe zu einem Gespräch — aus dem Dossier (Formular, Check, Hintergrund) und dem, was der Lead erzählt hat. */
function mappeAus(d: any | null, g: { erzaehlt?: unknown; einschaetzung?: unknown; eingetragen_von?: unknown } | null): StartMappe | null {
  const basis = alsObjekt(d?.basis);
  const ki = alsObjekt(d?.ki);
  const antworten = alsListe(basis.antworten).map((a) => ({ frage: sauber(a?.frage, 120), antwort: sauber(a?.antwort, 160) })).filter((a) => a.frage && a.antwort);
  const temp = String(alsObjekt(basis.temperatur).wert ?? d?.temperatur ?? "");
  const TEMP: Record<string, string> = { heiss: "heiß", warm: "warm", kalt: "kalt" };
  const fakten = alsObjekt(basis.fakten);
  const check = [fakten.firmaText, fakten.mailText, fakten.telefonText].map((x) => sauber(x, 140)).filter(Boolean).join(" · ") || null;
  const reg = alsObjekt(basis.register);
  const firma = reg.status === "eindeutig"
    ? [[reg.name, reg.rechtsform, reg.ort].map((x) => sauber(x, 80)).filter(Boolean).join(", "), reg.zweck ? sauber(reg.zweck, 200) : null].filter(Boolean).join(" — ") || null
    : null;
  const aussage = (x: unknown): string | null => { const t = sauber(alsObjekt(x).text, 220); return t || null; };
  const punkte = ([["Branche", ki.branche], ["Sitz", ki.sitz], ["Gegründet", ki.gegruendet], ["Mitarbeiter", ki.mitarbeiter], ["Umsatz", ki.umsatz], ["US-Bezug", ki.usBezug], ["Rolle", ki.personRolle]] as [string, unknown][])
    .map(([k, v]) => (aussage(v) ? `${k}: ${aussage(v)}` : null)).filter((x): x is string => !!x);
  const auffaellig = alsListe(ki.auffaelligkeiten).map((a) => (aussage(a) ? `${aussage(a)}${alsObjekt(a).unbestaetigt ? " (unbestätigt – bitte selbst prüfen)" : ""}` : null)).filter((x): x is string => !!x).slice(0, 4);
  const hinweisArt = String(alsObjekt(basis.hinweis).art ?? "");
  const erzaehlt = sauber(g?.erzaehlt, 900) || null;
  const EINSCH: Record<string, string> = { heiss: "heiß", warm: "warm", kalt: "kalt" };
  const m: StartMappe = {
    temperatur: TEMP[temp] ?? null, antworten, erzaehlt,
    einschaetzung: EINSCH[String(g?.einschaetzung ?? "")] ?? null,
    eingetragenVon: vorname(g?.eingetragen_von) || null,
    nachricht: basis.nachricht ? sauber(basis.nachricht, 400) : null,
    wunschzeit: basis.wunschzeit ? sauber(basis.wunschzeit, 80) : null,
    check, firma, kurzbild: aussage(ki.kurz), punkte, auffaellig,
    hinweis: hinweisArt === "beschwerde" ? "Die Nachricht klingt nach einer Beschwerde – bitte vorsichtig." : hinweisArt === "privat" ? "Klingt nach einem Privatkunden – bitte im Gespräch klären." : null,
  };
  const leer = !m.antworten.length && !m.erzaehlt && !m.nachricht && !m.check && !m.firma && !m.kurzbild && !m.punkte.length && !m.auffaellig.length && !m.hinweis;
  return leer ? null : m;
}

const HERKUNFT_WORT: Readonly<Record<string, string>> = {
  agent_global: "vom Team eingetragen", global_link: "über den persönlichen Link gebucht", global_seite: "auf fiaon.com gebucht",
  gruender_global: "über die Gründer-Seite gebucht", individualangebot: "Startgespräch nach dem Auftrag",
};

/** GESPRÄCHE: Erstgespräche führen, Angebote schließen. */
export async function startGespraeche(agentId: number, ich: StartIch, jetzt: Date = new Date()): Promise<StartDaten> {
  const heute = berlinToday(jetzt);
  const morgen = startTagPlus(heute, 1);
  const luecken: string[] = [];
  // Wessen Gespräche? Die eigenen — und für Leitung und Vertretung dazu die der Gesprächsperson.
  const wessen = ints([agentId, (ich.rollen.leitung || ich.rollen.vertretung) && ich.gespraechsperson ? ich.gespraechsperson.id : null]);

  const [termineRoh, karten] = await Promise.all([
    sqlPool`
      SELECT t.id, t.person_id, t.beginn, COALESCE(t.dauer_min, 20) AS dauer_min, t.status, t.agent_id, ag.name AS bei,
             (to_jsonb(t) ->> 'herkunft') AS herkunft,
             COALESCE(NULLIF(TRIM(p.company_name), ''), NULLIF(TRIM(CONCAT_WS(' ', p.first_name, p.last_name)), ''), NULLIF(TRIM(p.contact_name), ''), 'ohne Namen') AS name,
             NULLIF(TRIM(CONCAT_WS(' ', p.first_name, p.last_name)), '') AS mensch, p.primary_phone,
             g.firma_id, g.anfrage_id, g.erzaehlt, g.einschaetzung, g.eingetragen_von,
             (SELECT f.id FROM fiaon_firmen_leads f WHERE f.person_id = t.person_id ORDER BY f.updated_at DESC LIMIT 1) AS firma_zu_person
        FROM fiaon_termine t
        JOIN fiaon_persons p ON p.id = t.person_id
        LEFT JOIN fiaon_agents ag ON ag.id = t.agent_id
        LEFT JOIN fiaon_lead_gespraech g ON g.termin_id = t.id
       WHERE t.agent_id = ANY(${wessen}::int[]) AND t.quelle = 'global' AND t.status = 'gebucht' AND p.merged_into_person_id IS NULL
         AND t.beginn > NOW() - INTERVAL '30 days' AND t.beginn < NOW() + INTERVAL '21 days'
       ORDER BY t.beginn ASC
       LIMIT 200`.catch((e) => { console.error("[GLOBAL-START] Gespräche:", String(e).slice(0, 200)); luecken.push("deine Gespräche"); return [] as any[]; }) as Promise<any[]>,
    leadsLesen(jetzt, sqlPool, luecken).catch((e) => { console.error("[GLOBAL-START] Leads:", String(e).slice(0, 200)); luecken.push("die Leads"); return [] as LeadKarte[]; }),
  ]);
  const karteJe = new Map(karten.map((k) => [k.firmaId, k]));

  // Die Mappen zu den Gesprächen — eine Abfrage für alle.
  const firmaIds = ints(termineRoh.map((t) => t.firma_id ?? t.firma_zu_person));
  const anfrageIds = ints(termineRoh.map((t) => t.anfrage_id));
  const terminIds = ints(termineRoh.map((t) => t.id));
  const dossiers = terminIds.length ? (await sqlPool`
    SELECT id, anlass, anlass_id, anfrage_id, termin_id, firma_id, temperatur, basis, ki FROM fiaon_lead_dossier
     WHERE firma_id = ANY(${firmaIds.length ? firmaIds : [0]}::int[]) OR anfrage_id = ANY(${anfrageIds.length ? anfrageIds : [0]}::int[])
        OR termin_id = ANY(${terminIds}::int[])
     ORDER BY id DESC LIMIT 600`.catch(() => [])) as any[] : [];
  const dossierZu = (t: any) => {
    const f = Number(t.firma_id ?? t.firma_zu_person) || 0;
    // Die Anfrage trägt die Formular-Antworten und den Hintergrund; das Termin-Dossier ist der Rückfall.
    return dossiers.find((d) => t.anfrage_id && d.anlass === "anfrage" && Number(d.anlass_id) === Number(t.anfrage_id))
      ?? dossiers.find((d) => f && Number(d.firma_id) === f && d.anlass === "anfrage")
      ?? dossiers.find((d) => Number(d.termin_id) === Number(t.id) || (f && Number(d.firma_id) === f)) ?? null;
  };

  const jetztMs = jetzt.getTime();
  const gespraechZeile = (t: any, mitErgebnis: boolean): StartZeile => {
    const tag = startBerlinTag(t.beginn);
    const f = Number(t.firma_id ?? t.firma_zu_person) || 0;
    const k = f ? karteJe.get(f) : undefined;
    const d = dossierZu(t);
    const mappe = mappeAus(d, t);
    const fremd = Number(t.agent_id) !== agentId && t.bei ? `bei ${vorname(t.bei)}` : null;
    const art = String(t.herkunft ?? "") === "individualangebot" ? "Startgespräch" : "Erstgespräch";
    const teile = [art, HERKUNFT_WORT[String(t.herkunft ?? "")] && art === "Erstgespräch" ? HERKUNFT_WORT[String(t.herkunft)] : null,
      t.eingetragen_von && String(t.herkunft) === "agent_global" ? `von ${vorname(t.eingetragen_von)}` : null,
      mappe?.einschaetzung ? `Einschätzung: ${mappe.einschaetzung}` : mappe?.temperatur ? `Formular: ${mappe.temperatur}` : null, fremd].filter(Boolean);
    const mensch = t.mensch && String(t.mensch).toLowerCase() !== String(t.name).toLowerCase() ? ` · ${sauber(t.mensch, 60)}` : "";
    const telefon = t.primary_phone ? String(t.primary_phone) : (k?.telefon ?? null);
    const ziel = f ? karteZiel(f) : `/agent/firmen?person=${Number(t.person_id)}`;
    return {
      ...zeileLeer(`g${t.id}`),
      marke: tag === heute ? startUhr(t.beginn) : `${startTagKurz(tag)} ${startUhr(t.beginn)}`,
      markeTon: mitErgebnis ? "rot" : tag === heute ? "blau" : "still",
      titel: k?.titel ?? `${sauber(t.name, 80)}${mensch}`,
      text: mitErgebnis ? `Gespräch war ${startZeitWort(t.beginn, heute)} Uhr – wie war es?` : ende(teile.join(" · ")),
      zusatz: k ? leadZusatz(k.antworten, k.wunschzeit) : (mappe ? leadZusatz(mappe.antworten.map((a) => ({ frage: a.frage, antwort: a.antwort })), mappe.wunschzeit) : null),
      achtung: [leadAchtung({ land: k?.land ?? null, telefon, email: k?.email ?? null, englisch: k?.englisch }), k?.nachrichtOffen && k.lage.nachricht ? `Hat geschrieben (${k.lage.nachricht.kanal === "whatsapp" ? "WhatsApp" : "E-Mail"}, ${startZeitWort(k.lage.nachricht.am, heute)}) – bitte kurz antworten.` : null].filter(Boolean).join(" ") || null,
      telefon,
      knopf: mitErgebnis ? null : { text: "Karte öffnen", ziel },
      zweit: mitErgebnis ? { text: "Karte", ziel } : null,
      aktion: mitErgebnis || new Date(t.beginn).getTime() <= jetztMs ? { art: "termin_ergebnis", terminId: Number(t.id) } : null,
      mappe,
    };
  };
  const vorbei = (t: any) => new Date(t.beginn).getTime() + Math.max(Number(t.dauer_min) || 20, GESPRAECH_LAEUFT_MIN) * 60_000 <= jetztMs;
  const ergebnisFehlt = termineRoh.filter(vorbei);
  const offen = termineRoh.filter((t) => !vorbei(t));
  const amTag = (tag: string) => offen.filter((t) => startBerlinTag(t.beginn) === tag);
  const danach = offen.filter((t) => startBerlinTag(t.beginn) > morgen);

  const bloecke: StartBlock[] = [];
  if (ergebnisFehlt.length) bloecke.push(block(GESPRAECHE_BLOCK.ergebnis, "ergebnis", "jetzt", ergebnisFehlt.map((t) => gespraechZeile(t, true)), { text: "Alle im Kalender", ziel: "/agent/kalender" }, 12));
  bloecke.push(block(GESPRAECHE_BLOCK.heute, "heute", "jetzt", amTag(heute).map((t) => gespraechZeile(t, false)), null, 20));
  bloecke.push(block(GESPRAECHE_BLOCK.morgen, "morgen", "normal", amTag(morgen).map((t) => gespraechZeile(t, false)), null, 20));
  if (danach.length) bloecke.push(block(GESPRAECHE_BLOCK.danach, "danach", "info", danach.map((t) => gespraechZeile(t, false)), { text: "Alle im Kalender", ziel: "/agent/kalender" }));

  let nachfassenZahl = 0, zahlungZahl = 0;
  if (ich.darfAngebote) {
    const angebote = await angeboteLesen(karten, heute).catch((e) => { console.error("[GLOBAL-START] Angebote:", String(e).slice(0, 200)); luecken.push("die Angebote"); return [] as AngebotZeile[]; });
    // E-680: Wer schon als Glückwunsch-Anruf bei jemandem liegt, steht hier nicht noch einmal.
    const schonDran = new Set(((await sqlPool`SELECT schluessel FROM fiaon_betreiber_todos WHERE schluessel LIKE 'global:anrufliste:annahme:%' AND status <> 'erledigt' LIMIT 200`.catch(() => [])) as any[]).map((t) => String(t.schluessel).split(":").pop()));
    const zahlung = angebote.filter((a) => a.korb === "zahlung_offen" && !(a.auftragRef && schonDran.has(a.auftragRef)));
    const justin = angebote.filter((a) => a.korb === "bei_justin");
    const nach = angeboteNachfassen(angebote);
    const abgelaufen = angebote.filter((a) => a.korb === "abgelaufen").length;
    const vonSelbst = angebote.filter((a) => a.korb === "nachfassen" && a.ruhig).length;
    nachfassenZahl = nach.length; zahlungZahl = zahlung.length;
    bloecke.push(block(GESPRAECHE_BLOCK.zahlung, "zahlung", "jetzt", zahlung.map((a) => angebotZeile(a, heute, karteJe)), { text: "Alle Aufträge im Raum Global", ziel: "/agent/global" }));
    bloecke.push(block(GESPRAECHE_BLOCK.justin, "justin", "info", justin.map((a) => angebotZeile(a, heute, karteJe))));
    // E-692: Was von selbst läuft, steht nicht in der Liste, aber mit seiner Zahl dabei.
    const nachBlock = vonSelbst ? {
      ...GESPRAECHE_BLOCK.nachfassen, leer: "Kein Angebot braucht gerade deinen Anruf.",
      hinweis: `Anrufen, dann das Ergebnis eintragen. ${vonSelbst === 1 ? "Eine Prüfung läuft" : `${vonSelbst} Prüfungen laufen`} per E-Mail und WhatsApp von selbst.`,
    } : GESPRAECHE_BLOCK.nachfassen;
    const b = block(nachBlock, "nachfassen", "normal", nach.map((a) => angebotZeile(a, heute, karteJe)), { text: `Alle ${nach.length + vonSelbst} offenen Angebote ansehen`, ziel: "/agent/global-angebote" }, 12);
    if (vonSelbst && !abgelaufen && !b.mehr) b.mehr = { text: `Alle ${nach.length + vonSelbst} offenen Angebote ansehen`, ziel: "/agent/global-angebote" };
    if (abgelaufen && !b.mehr) b.mehr = { text: `Dazu ${abgelaufen === 1 ? "ein abgelaufenes Angebot" : `${abgelaufen} abgelaufene Angebote`} – unter „Offene Angebote“`, ziel: "/agent/global-angebote" };
    bloecke.push(b);
  }

  // Gespräch geführt, noch kein Angebot — die eigenen; die Leitung sieht alle.
  const ohneAngebot = karten.filter((k) => k.urteil.block === "ohne_angebot" && (ich.rollen.leitung || k.terminAgentId === agentId)).sort((x, y) => x.urteil.rang - y.urteil.rang);
  bloecke.push(block(GESPRAECHE_BLOCK.ohne_angebot, "ohne_angebot", "normal", ohneAngebot.map((k) => leadZeile(k, agentId)), { text: "Alle im Raum Firmen ansehen", ziel: "/agent/firmen" }));

  // Für die Vertretung und die Leitung: wie es im Vertrieb steht (der Weg in die andere Ansicht).
  if (ich.ansichten.includes("vertrieb")) {
    const n = (b: LeadBlock) => karten.filter((k) => k.urteil.block === b).length;
    const wartet = n("wartet") + n("rueckruf");
    const zeilen = ([
      wartet ? { ...zeileLeer("l-wartet"), marke: String(wartet), markeTon: "rot" as StartTon, titel: wartet === 1 ? "Lead wartet auf einen Anruf" : "Leads warten auf einen Anruf", text: "Haben geschrieben oder möchten einen Rückruf." } : null,
      n("neu") ? { ...zeileLeer("l-neu"), marke: String(n("neu")), markeTon: "warn" as StartTon, titel: n("neu") === 1 ? "Neuer Lead, noch nie angerufen" : "Neue Leads, noch nie angerufen", text: "Bitte noch am selben Tag anrufen." } : null,
      // E-692 (31.12.2026), vorher → nachher: „Jeder neue Lead soll am selben Tag einen Anruf bekommen.“ → nur noch, wer keine eigene Prüfung hat oder Hilfe braucht.
      n("pruefung") ? { ...zeileLeer("l-pruefung"), marke: String(n("pruefung")), markeTon: "gut" as StartTon, titel: n("pruefung") === 1 ? "Lead ist in der Prüfung" : "Leads sind in der Prüfung", text: "E-Mail und WhatsApp führen sie, kein Anruf nötig." } : null,
    ] as (StartZeile | null)[]).filter((z): z is StartZeile => !!z);
    if (zeilen.length) { const b = block(GESPRAECHE_BLOCK.leads, "leads", "info", zeilen); b.mehr = { text: "Zur Ansicht Vertrieb", ziel: "?ansicht=vertrieb" }; bloecke.push(b); }
  }

  const anrufe = await anruflisteOben(agentId, heute, bloecke, luecken);
  const auf = await aufgabenBlock(agentId, "gespraeche", heute, anrufe.ids).catch((e) => { console.error("[GLOBAL-START] Aufgaben:", String(e).slice(0, 200)); luecken.push("die Aufgaben"); return null; });
  if (auf) bloecke.push(auf.block);

  return {
    satz: startSatz([
      [anrufe.glueckwunsch, "Glückwunsch-Anruf", "Glückwunsch-Anrufe"],
      [ergebnisFehlt.length, "Ergebnis fehlt", "Ergebnisse fehlen"],
      [amTag(heute).length, "Gespräch", "Gespräche"],
      [zahlungZahl, "Anruf nach der Annahme", "Anrufe nach der Annahme"],
      [nachfassenZahl, "Angebot zum Nachfassen", "Angebote zum Nachfassen"],
    ], "Heute steht kein Gespräch an. Zeit für die offenen Angebote."),
    bloecke, luecken,
  };
}

/** BACK OFFICE: Gründungen bestellen, Stationen pflegen — „Das ist heute dran“. */
export async function startBackoffice(agentId: number, _ich: StartIch, jetzt: Date = new Date()): Promise<StartDaten> {
  const heute = berlinToday(jetzt);
  const luecken: string[] = [];
  const { backofficeListe } = await import("./fiaon-global-backoffice");
  const liste = await backofficeListe(agentId).catch((e) => { console.error("[GLOBAL-START] Back Office:", String(e).slice(0, 200)); luecken.push("die laufenden Aufträge"); return []; });
  const refs = liste.map((z) => String(z.ref));

  // Was der Kunde noch schuldet: Unterlagen (dieselbe Liste wie Portal und Akte) und offene Unterschriften.
  const [doks, akten, bestellAufgaben] = refs.length ? await Promise.all([
    sqlPool`
      SELECT ref, art, COALESCE(NULLIF(titel, ''), dateiname) AS titel, von,
             (unterschrift_gefordert AND unterschrieben_am IS NULL) AS wartet_unterschrift
        FROM fiaon_global_dokumente
       WHERE ref = ANY(${refs}) AND geloescht_am IS NULL AND abgelehnt_am IS NULL`.catch(() => { luecken.push("die Unterlagen"); return []; }) as Promise<any[]>,
    sqlPool`
      SELECT g.ref, g.firma, g.paket_key, g.gesellschaft, a.schalter
        FROM fiaon_global_auftraege g
        LEFT JOIN fiaon_global_angebote a ON a.id = g.angebot_id
       WHERE g.ref = ANY(${refs})`.catch(() => []) as Promise<any[]>,
    // Die Aufgabe „Gründung bestellen“ (E-520) sagt dasselbe wie die Zeile im ersten Block — sie steht dort nicht noch einmal darunter.
    sqlPool`SELECT id FROM fiaon_betreiber_todos WHERE ref = ANY(${refs}) AND schluessel LIKE 'global:%:gruendung-bestellen'`.catch(() => []) as Promise<any[]>,
  ]) : [[], [], []];
  const bestellIds = new Set((bestellAufgaben as any[]).map((x) => Number(x.id)));
  const akteJe = new Map((akten as any[]).map((a) => [String(a.ref), a]));
  const zeilen: BackofficeEin[] = liste.map((z) => {
    const ref = String(z.ref);
    const eigene = (doks as any[]).filter((d) => String(d.ref) === ref);
    const akte = akteJe.get(ref);
    const stand = globalUnterlagenStand(eigene.map((d) => String(d.art)), "de", alsObjekt(akte?.firma).art === "privat", istAngebotsPaket(akte?.paket_key));
    // Das Back Office arbeitet mit dem Namen der US-Gesellschaft („… LLC“) — er steht in der Akte oder als Wunsch im Angebot.
    const llc = sauber(alsObjekt(akte?.gesellschaft).name || alsObjekt(alsObjekt(akte?.schalter).llc).wunsch, 90);
    return {
      ...z,
      meineAufgaben: z.meineAufgaben.filter((a) => !bestellIds.has(a.id)),
      firma: llc || z.firma,
      kunde: llc && z.kunde === "—" && z.firma !== "—" ? z.firma : z.kunde,
      // Nur Arten, die die beschränkte Sicht des Back Office auch sehen darf (E-554).
      fehlendeUnterlagen: akte ? stand.filter((u) => !u.vorhanden && globalBackofficeDarfDokumentArt(u.art)).map((u) => u.titel) : [],
      wartetAufUnterschrift: eigene.filter((d) => d.wartet_unterschrift && globalBackofficeDarfDokumentArt(d.art)).map((d) => sauber(d.titel, 80)).filter(Boolean),
    };
  });

  const kopf = (z: BackofficeEin) => [z.kunde !== "—" && z.kunde !== z.firma ? z.kunde : null, z.bezahltAm ? `bezahlt ${startTagWort(startBerlinTag(z.bezahltAm), heute)}` : null].filter(Boolean).join(" · ") || "Laufender Auftrag";
  const basis = (z: BackofficeEin): StartZeile => ({ ...zeileLeer(`b${z.ref}`), titel: z.firma });
  const aufgabenPunkte = (z: BackofficeEin) => z.meineAufgaben.slice(0, 3).map((a) => ({ text: `Aufgabe: ${sauber(a.titel, 110)}${a.faelligAm ? ` · fällig ${startTagWort(a.faelligAm, heute)}` : ""}`, ton: (a.faelligAm && a.faelligAm <= heute ? "warn" : "still") as StartTon }));

  const bestellen = zeilen.filter((z) => backofficeKorb(z) === "bestellen").map((z): StartZeile => {
    const tage = z.bezahltAm ? startTageZwischen(startBerlinTag(z.bezahltAm), heute) : 0;
    return {
      ...basis(z), marke: tage <= 0 ? "heute" : tage === 1 ? "1 Tag" : `${tage} Tage`, markeTon: tage >= 1 ? "rot" : "warn",
      text: `${kopf(z)} – die Gründung ist noch nicht bestellt.`,
      zusatz: "Vorher prüfen: Zahlung bestätigt, US-Nummer da, Name frei. Alles steht in der Anleitung.",
      punkte: aufgabenPunkte(z),
      knopf: { text: "Gründung bestellen", ziel: z.gruendungLink }, zweit: { text: "Akte", ziel: z.aktenLink },
    };
  });
  const beiMir = zeilen.filter((z) => backofficeKorb(z) === "bei_mir").map((z): StartZeile => ({
    ...basis(z), marke: z.offenBeiUns.some((o) => o.nachhalten) ? "prüfen" : "zu tun", markeTon: z.offenBeiUns.some((o) => o.nachhalten) ? "rot" : "warn",
    text: ende(kopf(z)),
    punkte: [
      ...z.offenBeiUns.map((o) => ({ text: backofficeTun(o.k, o.nachhalten), ton: (o.nachhalten ? "rot" : "warn") as StartTon })),
      ...aufgabenPunkte(z),
      ...z.fehlendeUnterlagen.slice(0, 2).map((t) => ({ text: `Vom Kunden fehlt: ${t}`, ton: "still" as StartTon })),
      ...z.wartetAufUnterschrift.slice(0, 2).map((t) => ({ text: `Wartet auf die Unterschrift des Kunden: ${t}`, ton: "still" as StartTon })),
    ],
    achtung: z.uebernahme ? "Übernahme einer bestehenden Firma – hier wird nichts gegründet." : null,
    knopf: { text: "Akte öffnen", ziel: z.aktenLink },
  }));
  const kunde = zeilen.filter((z) => backofficeKorb(z) === "kunde").map((z): StartZeile => ({
    ...basis(z), marke: "Kunde", markeTon: "blau", text: ende(kopf(z)),
    punkte: [
      ...z.fehlendeUnterlagen.map((t) => ({ text: `Fehlt: ${t}`, ton: "warn" as StartTon })),
      ...z.wartetAufUnterschrift.map((t) => ({ text: `Wartet auf die Unterschrift des Kunden: ${t}`, ton: "warn" as StartTon })),
    ],
    knopf: { text: "Akte öffnen", ziel: z.aktenLink },
  }));
  const laeuft = zeilen.filter((z) => backofficeKorb(z) === "laeuft").map((z): StartZeile => ({
    ...basis(z), marke: z.startAb ? "wartet" : "läuft", markeTon: z.startAb ? "warn" : "gut",
    text: backofficeLaeuftSatz(z, heute),
    zusatz: z.naechsteFrist ? `Nächste Frist: ${sauber(z.naechsteFrist.titel, 80)} · ${startTagWort(z.naechsteFrist.faelligAm, heute)}` : null,
    knopf: { text: "Akte", ziel: z.aktenLink },
  }));

  const alleAuftraege = { text: "Alle laufenden Aufträge im Raum Back Office", ziel: "/agent/backoffice" };
  const bloecke: StartBlock[] = [
    block(BACKOFFICE_BLOCK.bestellen, "bestellen", "jetzt", bestellen, alleAuftraege, 12),
    block(BACKOFFICE_BLOCK.bei_mir, "bei_mir", "jetzt", beiMir, alleAuftraege, 12),
    block(BACKOFFICE_BLOCK.kunde, "kunde", "normal", kunde, alleAuftraege, 12),
  ];
  // Aufgaben zu einer Akte stehen in „Gründung bestellen“ und „Das wartet auf dich“ unter ihrer Firma (höchstens drei je Akte).
  const unterAkte = new Set(zeilen.filter((z) => ["bestellen", "bei_mir"].includes(backofficeKorb(z))).flatMap((z) => z.meineAufgaben.slice(0, 3).map((a) => a.id)));
  // E-670: die Anrufliste (offene Rechnungen, offene Prüfungen) steht ganz oben — ihre Aufgaben dann nicht noch einmal unten.
  const anrufe = await anruflisteOben(agentId, heute, bloecke, luecken);
  anrufe.ids.forEach((id) => unterAkte.add(id));
  const auf = await aufgabenBlock(agentId, "backoffice", heute, unterAkte).catch((e) => { console.error("[GLOBAL-START] Aufgaben:", String(e).slice(0, 200)); luecken.push("die Aufgaben"); return null; });
  if (auf) bloecke.push(auf.block);
  if (laeuft.length) bloecke.push(block(BACKOFFICE_BLOCK.laeuft, "laeuft", "info", laeuft, alleAuftraege, 12));

  const dran = anrufe.dran + bestellen.length + beiMir.length + (auf?.faellig ?? 0);
  return {
    satz: dran === 0 ? "Heute ist nichts dran. Alles läuft." : dran === 1 ? "Heute ist eine Sache dran." : `Heute sind ${dran} Dinge dran.`,
    bloecke, luecken,
  };
}

export async function startAnsichtDaten(ansicht: StartAnsicht, agentId: number, ich: StartIch, jetzt: Date = new Date()): Promise<StartDaten> {
  if (ansicht === "backoffice") return startBackoffice(agentId, ich, jetzt);
  if (ansicht === "gespraeche") return startGespraeche(agentId, ich, jetzt);
  return startVertrieb(agentId, ich, jetzt);
}

/** Für die Vertriebs-Ansicht: Die Blöcke, die als „Arbeit“ zählen (Prüfstand). */
export const START_VERTRIEB_ARBEIT = VERTRIEB_ARBEIT;
/** Nur für den Prüfstand: sicherer Link. */
export const startLinkSicher = startZielSicher;
