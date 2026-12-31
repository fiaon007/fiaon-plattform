// ═══════════════════════════════════════════════════════════════════════════
// E-667 (Justin 30.12.2026): DIE TÄGLICHE ERINNERUNG AN DIE OFFENE PRÜFUNG — Aufnahme, Versand, Stopp (Regeln und Texte: shared/fiaon-pruef-erinnerung.ts)
//
// EINE Stelle für alle Prüfungsseiten: die automatische aus dem Meta-Formular (Prüf-Mail aus js@) und die aus dem Office (welcome@). Der Lauf
// nimmt sie selbst auf, sobald ihre Prüf-Mail im Protokoll steht; die alten Erinnerungen N1–N3 enden für diese Leads (kein doppelter Text).
// Schalter: fiaon_settings.pruef_erinnerung_an (Vorgabe AUS). Aufgenommen wird nur, was NACH dem ersten Einschalten verschickt wurde — von Hand
// geführte Kunden und der Bestand bekommen nie von selbst eine Mail.
// STOPP: Prüfung gestartet, Antwort in js@ oder welcome@, Abmeldung, Kontakt-Sperre, kein Interesse, Kunde geworden, unzustellbar.
// PAUSE: ein kommender Termin, ein Gespräch von heute, eine andere Mail von heute.
// ═══════════════════════════════════════════════════════════════════════════
import { createHmac, timingSafeEqual } from "crypto";
import { sqlPool } from "./db-pool";
import { absoluteUrl } from "../fiaon-base-url";
import {
  ERINNERUNG_AB, ERINNERUNG_EVENT, ERINNERUNG_SCHALTER, ERINNERUNG_TAGE, ERINNERUNG_VORGABE as V, berlinTagStunde, erinnerungMail, erinnerungSchritt, erinnerungWahl,
  type ErinnerungArt, type ErinnerungSchritt,
} from "@shared/fiaon-pruef-erinnerung";
import { SELBST_PRUEFUNG_EVENT, type SelbstMail } from "@shared/fiaon-lead-selbst-pruefung";

type Lauf = typeof sqlPool;
export const OFFICE_EVENT = "global_pruefmail_office";
export const JS = "js@fiaon.com", WELCOME = "welcome@fiaon.com";

let schema: Promise<void> | null = null;
export function erinnerungSchema(): Promise<void> {
  if (!schema) schema = (async () => {
    // Die Aufnahme liest Spalten, die der Lead-Weg und die Selbst-Prüfung erst beim ersten Gebrauch anlegen: hier sicherstellen, sonst scheitert der erste Lauf.
    await (await import("./fiaon-lead-weg")).leadWegSchema(); await (await import("./fiaon-lead-selbst-pruefung")).selbstSchema();
    await sqlPool`
      CREATE TABLE IF NOT EXISTS fiaon_pruef_erinnerung (
        angebot_id    INTEGER PRIMARY KEY,
        angebot_ref   TEXT NOT NULL,
        anfrage_id    INTEGER,
        firma_id      INTEGER,
        postfach      TEXT NOT NULL,
        absender_name TEXT,
        absender_agent INTEGER,
        an            TEXT NOT NULL,
        start_am      TIMESTAMPTZ NOT NULL,
        stunde        INTEGER NOT NULL DEFAULT 10,
        gesendet      JSONB NOT NULL DEFAULT '[]'::jsonb,
        klicks        JSONB NOT NULL DEFAULT '{}'::jsonb,
        laeuft        TIMESTAMPTZ,
        laeuft_art    TEXT,
        fehler        INTEGER NOT NULL DEFAULT 0,
        verlaengert_am TIMESTAMPTZ,
        stopp_am      TIMESTAMPTZ,
        stopp_grund   TEXT,
        stand         TEXT,
        updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
    // E-683: derselbe Plan auf WhatsApp (server/lib/fiaon-pruef-whatsapp.ts).
    await sqlPool`ALTER TABLE fiaon_pruef_erinnerung ADD COLUMN IF NOT EXISTS wa_gesendet JSONB NOT NULL DEFAULT '[]'::jsonb, ADD COLUMN IF NOT EXISTS wa_laeuft TIMESTAMPTZ, ADD COLUMN IF NOT EXISTS wa_stand TEXT`;
    await sqlPool`CREATE INDEX IF NOT EXISTS fiaon_pruef_erinnerung_offen ON fiaon_pruef_erinnerung (start_am) WHERE stopp_am IS NULL`;
  })().catch((e) => { schema = null; throw e; });
  return schema;
}

export const einst = async (key: string, lauf: Lauf = sqlPool): Promise<string> => String(((await lauf`SELECT value FROM fiaon_settings WHERE key = ${key} LIMIT 1`.catch(() => [])) as any[])[0]?.value ?? "").trim();
export async function erinnerungAn(lauf: Lauf = sqlPool): Promise<boolean> { return ["1", "an", "true", "ja"].includes((await einst(ERINNERUNG_SCHALTER, lauf)).toLowerCase()); }
export async function erinnerungSchalten(an: boolean): Promise<{ an: boolean; ab: string }> {
  await erinnerungSchema();
  if (an) await sqlPool`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${ERINNERUNG_AB}, ${new Date().toISOString()}, NOW()) ON CONFLICT (key) DO NOTHING`;
  await sqlPool`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${ERINNERUNG_SCHALTER}, ${an ? "1" : "0"}, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
  return { an: await erinnerungAn(), ab: await einst(ERINNERUNG_AB) };
}

/**
 * E-669: Aus Versehen „kein Interesse“ — danach aber eine Prüfungsseite und ein gutes Gespräch? Öffnet die Karte wieder und nimmt ihn in den
 * Erinnerungsplan zurück. Nur wenn die Seite jünger ist als das „kein Interesse“; abgemeldet, geantwortet oder gestartet bleibt gestoppt.
 */
export async function karteWiederOeffnen(angebotId: number, wer: string, wiedervorlage: string | null = null): Promise<{ ok: boolean; grund: string | null }> {
  await erinnerungSchema();
  const [z] = (await sqlPool`
    SELECT e.firma_id, e.stopp_grund, f.status, g.status AS seite, g.created_at,
           (SELECT MAX(l.created_at) FROM fiaon_firmen_log l WHERE l.firma_id = e.firma_id AND l.ergebnis = 'erreicht_kein_interesse') AS nein_am
      FROM fiaon_pruef_erinnerung e JOIN fiaon_firmen_leads f ON f.id = e.firma_id JOIN fiaon_global_angebote g ON g.id = e.angebot_id
     WHERE e.angebot_id = ${angebotId}`) as any[];
  if (!z) return { ok: false, grund: "steht nicht im Erinnerungsplan" };
  if (String(z.status) !== "kein_interesse") return { ok: false, grund: `Karte steht auf „${z.status}“` };
  if (String(z.seite) !== "offen") return { ok: false, grund: "die Seite ist nicht mehr offen" };
  if (z.nein_am && new Date(z.nein_am) > new Date(z.created_at)) return { ok: false, grund: "„kein Interesse“ kam nach der Seite" };
  await sqlPool`UPDATE fiaon_firmen_leads SET status = ${wiedervorlage ? "wiedervorlage" : "in_arbeit"}, wiedervorlage = COALESCE(${wiedervorlage}::date, wiedervorlage), updated_at = NOW() WHERE id = ${z.firma_id} AND status = 'kein_interesse'`;
  await sqlPool`INSERT INTO fiaon_firmen_log (firma_id, agent_name, art, ergebnis, notiz) VALUES (${z.firma_id}, ${wer}, 'global', 'erzaehlt', 'Karte wieder geöffnet: „kein Interesse“ war älter als seine Prüfungsseite und das letzte gute Gespräch.')`;
  await sqlPool`UPDATE fiaon_pruef_erinnerung SET stopp_am = NULL, stopp_grund = NULL, updated_at = NOW() WHERE angebot_id = ${angebotId} AND stopp_grund = 'Karte: kein_interesse'`;
  return { ok: true, grund: null };
}

// ── Der Abmelde-Link (ohne Ablauf: Abmelden darf nie scheitern) ─────────────
const signatur = (id: number) => createHmac("sha256", process.env.SESSION_SECRET || process.env.PORTAL_SESSION_SECRET || "fiaon-dev-abmelden-secret").update(`pruef-erinnerung.${id}`).digest("hex").slice(0, 32);
export const erinnerungAusLink = (id: number): string => absoluteUrl(`/api/fiaon/global/pruef-erinnerung/aus/${id}.${signatur(id)}`);
export function erinnerungAusLesen(roh: unknown): number | null {
  const m = /^(\d{1,9})\.([0-9a-f]{32})$/.exec(String(roh ?? "")); if (!m) return null;
  const soll = Buffer.from(signatur(Number(m[1]))), ist = Buffer.from(m[2]);
  return soll.length === ist.length && timingSafeEqual(soll, ist) ? Number(m[1]) : null;
}
export async function erinnerungStoppen(id: number, grund: string): Promise<boolean> {
  await erinnerungSchema();
  const r = (await sqlPool`UPDATE fiaon_pruef_erinnerung SET stopp_am = COALESCE(stopp_am, NOW()), stopp_grund = COALESCE(stopp_grund, ${grund}), laeuft = NULL, laeuft_art = NULL, updated_at = NOW() WHERE angebot_id = ${id} RETURNING angebot_id`) as any[];
  return r.length > 0;
}
/** Klick aus einer Erinnerung (?e=<art>) — der erste je Mail zählt, für die Auswertung. Wirft nie. */
export async function erinnerungKlick(ref: string, art: unknown): Promise<void> {
  const a = String(art ?? ""); if (!/^(pruefmail|[a-z]+[a-z0-9_]{0,20})$/.test(a)) return;
  await sqlPool`UPDATE fiaon_pruef_erinnerung SET klicks = klicks || jsonb_build_object(${a}::text, NOW()) WHERE angebot_ref = ${ref} AND NOT klicks ? ${a}`.catch(() => {});
}

// ── 1. Aufnahme ─────────────────────────────────────────────────────────────
export async function erinnerungAufnehmen(ab: string, lauf: Lauf = sqlPool): Promise<number> {
  if (!Date.parse(ab)) return 0;
  // Der automatische Weg: Prüf-Mail aus js@ an einen Lead mit eigener Prüfungsseite.
  const auto = (await lauf`
    INSERT INTO fiaon_pruef_erinnerung (angebot_id, angebot_ref, anfrage_id, firma_id, postfach, an, start_am, stunde)
    SELECT DISTINCT ON (g.id) g.id, g.angebot_ref, w.anfrage_id, w.firma_id, ${JS}, pm.an, pm.am, EXTRACT(HOUR FROM a.created_at AT TIME ZONE 'Europe/Berlin')::int
      FROM fiaon_lead_weg w JOIN fiaon_anfragen a ON a.id = w.anfrage_id JOIN fiaon_global_angebote g ON g.id = w.selbst_angebot_id
      -- E-669: Der Plan zählt ab der Prüf-Mail, nicht ab dem Willkommen — sonst fehlten Leads, die ihre Prüf-Mail erst später bekamen.
      JOIN LATERAL (SELECT LOWER(TRIM(ml.empfaenger)) AS an, MAX(ml.created_at) AS am FROM fiaon_mail_log ml
                     WHERE ml.event = ${SELBST_PRUEFUNG_EVENT} AND ml.status = 'versandt' AND ml.created_at >= ${ab}::timestamptz
                       AND LOWER(TRIM(ml.empfaenger)) IN (LOWER(TRIM(a.email)), LOWER(TRIM(COALESCE(CASE WHEN jsonb_typeof(g.kunde) = 'object' THEN g.kunde->>'email' END, ''))))
                     GROUP BY 1 ORDER BY 2 DESC LIMIT 1) pm ON TRUE
     WHERE w.willkommen_status = 'gesendet' AND g.status = 'offen' AND NOT COALESCE(a.ist_test, FALSE) AND COALESCE(a.email, '') <> ''
     ORDER BY g.id, pm.am
    ON CONFLICT (angebot_id) DO NOTHING RETURNING angebot_id, anfrage_id`) as any[];
  // Aus dem Office: die Prüf-Mail aus welcome@ mit dem Namen der Gesprächsperson.
  const office = (await lauf`
    INSERT INTO fiaon_pruef_erinnerung (angebot_id, angebot_ref, firma_id, postfach, absender_name, absender_agent, an, start_am, stunde)
    SELECT DISTINCT ON (g.id) g.id, g.angebot_ref, NULLIF(nl.p->>'firma_id', '')::int, ${WELCOME}, ml.ausgeloest_von, ml.ausgeloest_agent_id, LOWER(TRIM(ml.empfaenger)), ml.created_at, EXTRACT(HOUR FROM ml.created_at AT TIME ZONE 'Europe/Berlin')::int
      FROM fiaon_mail_log ml
      -- E-669: Das Protokoll speichert die Nutzlast als JSON-Text in der jsonb-Spalte (E-460); ohne Auspacken fand der Plan keine Office-Mail.
      CROSS JOIN LATERAL (SELECT CASE WHEN jsonb_typeof(ml.payload) = 'string' THEN (ml.payload #>> '{}')::jsonb ELSE ml.payload END AS p) nl
      JOIN fiaon_global_angebote g ON g.angebot_ref = nl.p->>'angebot'
     WHERE ml.event = ${OFFICE_EVENT} AND ml.status = 'versandt' AND ml.created_at >= ${ab}::timestamptz AND g.status = 'offen' AND COALESCE(ml.empfaenger, '') <> ''
     ORDER BY g.id, ml.created_at
    ON CONFLICT (angebot_id) DO NOTHING RETURNING angebot_id`) as any[];
  // EIN Plan je Lead: Ab hier erinnert nur noch dieser. Ohne Fälligkeit schickt der alte Nachfass nichts, und sein Wächter schweigt.
  await lauf`
    UPDATE fiaon_lead_weg w SET nachfass_faellig = NULL, updated_at = NOW()
      FROM fiaon_pruef_erinnerung p WHERE p.anfrage_id = w.anfrage_id AND p.stopp_am IS NULL AND w.nachfass_faellig IS NOT NULL AND w.nachfass_laeuft IS NULL`;
  return auto.length + office.length;
}

/**
 * E-683 (Justin 31.12.2026): Der Plan läuft 28 Tage, also bleibt auch die Seite so lange offen. Gleicht offene Seiten im laufenden Plan an — einmal,
 * nur das Datum: kein Preis, kein Text, keine Mail. Nie eine Seite, die Justin selbst führt (pruef_abbruch_nicht), nie eine schon verlängerte, nie eine
 * alte Vertragsform, und nie, während der Kunde gerade auf der Seite ist. `updated_at` bleibt stehen: Das ist die Zeit SEINER letzten Angabe.
 */
export async function reservierungAngleichen(jetzt: Date = new Date(), lauf: Lauf = sqlPool): Promise<number> {
  const heute = berlinTagStunde(jetzt).tag;
  const selbst = (await einst("pruef_abbruch_nicht", lauf)).split(",").map((x) => Number(x.trim())).filter((n) => n > 0);
  const r = (await lauf`
    UPDATE fiaon_global_angebote g SET gueltig_bis = (p.start_am AT TIME ZONE 'Europe/Berlin')::date + ${ERINNERUNG_TAGE}::int,
           verlauf = COALESCE(g.verlauf, '[]'::jsonb) || jsonb_build_array(jsonb_build_object('am', ${jetzt.toISOString()}::text, 'wer', 'Prüf-Erinnerung', 'was',
             'Prüfungsseite bleibt so lange offen, wie die Erinnerung läuft: reserviert bis ' || to_char((p.start_am AT TIME ZONE 'Europe/Berlin')::date + ${ERINNERUNG_TAGE}::int, 'DD.MM.YYYY') || ' (28 Tage, E-683).'))
      FROM fiaon_pruef_erinnerung p
     WHERE p.angebot_id = g.id AND p.stopp_am IS NULL AND p.verlaengert_am IS NULL AND g.status = 'offen' AND g.fassung LIKE 'IA-KAPITAL-%-C'
       AND (CASE WHEN jsonb_typeof(g.parameter) = 'string' THEN (g.parameter #>> '{}')::jsonb ELSE g.parameter END)->>'pruefVorbehalt' = 'true'
       AND g.gueltig_bis >= ${heute}::date AND g.gueltig_bis < (p.start_am AT TIME ZONE 'Europe/Berlin')::date + ${ERINNERUNG_TAGE}::int
       AND NOT (g.id = ANY(${selbst.length ? selbst : [0]}::int[]))
       AND NOT EXISTS (SELECT 1 FROM fiaon_global_angebot_aufrufe b WHERE b.angebot_id = g.id AND NOT b.intern AND NOT b.roboter AND b.am > ${jetzt}::timestamptz - INTERVAL '2 hours')
    RETURNING g.id`) as any[];
  return r.length;
}

// ── 2. Was spricht dagegen? ─────────────────────────────────────────────────
export type Zeile = {
  angebot_id: number; angebot_ref: string; anfrage_id: number | null; firma_id: number | null; postfach: string; absender_name: string | null; absender_agent: number | null;
  an: string; start_am: Date; stunde: number; gesendet: { art: string; tag: string; am?: string }[]; laeuft: Date | null; laeuft_art: string | null; fehler: number; verlaengert_am: Date | null; stopp_am?: Date | null; stopp_grund?: string | null;
};
/** `nurMail`: Die Pause gilt nur dem Weg E-Mail, auf WhatsApp spricht nichts dagegen (E-683). */
export async function hindernis(z: Zeile, status: string, jetzt: Date, lauf: Lauf): Promise<{ stopp: string } | { pause: string; nurMail?: boolean } | null> {
  if (status === "eingereicht" || status === "angenommen") return { stopp: "Prüfung gestartet" };
  if (status !== "offen" && status !== "abgelaufen") return { stopp: `Prüfungsseite ${status}` };
  const heute = berlinTagStunde(jetzt).tag;
  const [f] = (await lauf`
    SELECT
      EXISTS (SELECT 1 FROM fiaon_global_angebote g WHERE g.id <> ${z.angebot_id} AND LOWER(COALESCE(CASE WHEN jsonb_typeof(g.kunde) = 'object' THEN g.kunde->>'email' END, '')) = ${z.an}
               AND (LOWER(COALESCE(g.status, '')) IN ('angenommen', 'eingereicht') OR (g.status = 'offen' AND g.id > ${z.angebot_id}))) AS andere_seite,
      EXISTS (SELECT 1 FROM fiaon_termine t JOIN fiaon_persons p ON p.id = t.person_id WHERE LOWER(COALESCE(p.primary_email, '')) = ${z.an}
               AND t.abgesagt_am IS NULL AND t.erledigt_am IS NULL AND t.beginn > ${jetzt}::timestamptz - INTERVAL '2 hours') AS termin,
      EXISTS (SELECT 1 FROM fiaon_mail_log ml WHERE LOWER(TRIM(COALESCE(ml.empfaenger, ''))) = ${z.an} AND ml.status = 'versandt' AND COALESCE(ml.art, 'echt') = 'echt'
               AND ml.event LIKE 'global%' AND ml.event <> ${ERINNERUNG_EVENT} AND ml.created_at > ${z.start_am}::timestamptz + INTERVAL '5 minutes'
               AND (ml.created_at AT TIME ZONE 'Europe/Berlin')::date = ${heute}::date) AS mail_heute,
      (SELECT status FROM fiaon_firmen_leads WHERE id = ${z.firma_id}) AS firma_status,
      (SELECT ergebnis FROM fiaon_firmen_log WHERE firma_id = ${z.firma_id} AND art = 'anruf' AND created_at > ${z.start_am} ORDER BY created_at DESC LIMIT 1) AS anruf,
      EXISTS (SELECT 1 FROM fiaon_firmen_log WHERE firma_id = ${z.firma_id} AND art = 'anruf' AND ergebnis LIKE 'erreicht%' AND (created_at AT TIME ZONE 'Europe/Berlin')::date = ${heute}::date) AS heute_gesprochen,
      (SELECT antwort_am FROM fiaon_lead_weg WHERE anfrage_id = ${z.anfrage_id}) AS antwort_am,
      (SELECT abgemeldet_am FROM fiaon_lead_weg WHERE anfrage_id = ${z.anfrage_id}) AS abgemeldet_am`) as any[];
  if (f.andere_seite) return { stopp: "hat eine neuere oder angenommene Prüfungsseite" };
  if (f.abgemeldet_am) return { stopp: "abgemeldet" };
  if (f.antwort_am && new Date(f.antwort_am) > new Date(z.start_am)) return { stopp: "hat geantwortet" };
  if (["kein_interesse", "ungueltig", "kunde"].includes(String(f.firma_status ?? ""))) return { stopp: `Karte: ${f.firma_status}` };
  if (f.anruf === "erreicht_kein_interesse") return { stopp: "Anruf: kein Interesse" };
  if (f.termin) return { pause: "ein Termin steht an" };
  if (f.heute_gesprochen) return { pause: "heute schon gesprochen" };
  
  if (z.firma_id && await (await import("./fiaon-global-dialer")).dialerGespraechOffen(z.firma_id, lauf)) return { pause: "Ergebnis eines Gesprächs fehlt noch" };
  if (f.mail_heute) return { pause: "heute ging schon eine andere Mail hinaus", nurMail: true };
  const { darfAnEmpfaenger } = await import("./fiaon-mail-frequenz");
  const tuer = await darfAnEmpfaenger(z.an, ERINNERUNG_EVENT);
  if (!tuer.ok) return /werbesperre|unzustellbar|kontakt-sperre/i.test(String(tuer.grund)) ? { stopp: String(tuer.grund) } : { pause: `Tür: ${tuer.grund}`, nurMail: true };
  return null;
}
/** Hat er seit der Prüf-Mail (oder seit `ab`) geschrieben? Fragt beide Postfächer direkt — eine Störung heißt warten, nie senden. */
export async function hatGeantwortet(z: Pick<Zeile, "an" | "start_am">, ab: Date = new Date(z.start_am)): Promise<boolean> {
  const { leadGmail } = await import("./fiaon-global-lead-post");
  const q = `from:${z.an} after:${Math.floor(ab.getTime() / 1000)} -in:trash -subject:(abwesenheit OR abwesend OR "automatische antwort" OR "out of office")`;
  const treffer = await Promise.all([JS, WELCOME].map((p) => leadGmail().suchen(p, q, 1)));
  return treffer.some((t) => t.length > 0);
}

/** Die Reservierung einmal verlängern: Seite wieder offen, dieselben Bedingungen, `tage` länger. Rückgabe: neuer letzter Tag. */
export async function pruefungWiederOeffnen(id: number, tage: number, wer: string, jetzt = new Date()): Promise<string | null> {
  const bis = new Date(Date.parse(`${berlinTagStunde(jetzt).tag}T12:00:00Z`) + tage * 86_400_000).toISOString().slice(0, 10);
  const [r] = (await sqlPool`
    UPDATE fiaon_global_angebote SET status = 'offen', gueltig_bis = ${bis}::date, updated_at = NOW()
     WHERE id = ${id} AND status IN ('offen', 'abgelaufen') AND fassung LIKE 'IA-KAPITAL-%-C' AND gueltig_bis < ${berlinTagStunde(jetzt).tag}::date RETURNING id`) as any[];
  if (!r) return null;
  const { verlaufAngebot } = await import("./fiaon-global-angebot");
  await verlaufAngebot(id, wer, `Prüfungsseite einmal wieder geöffnet, reserviert bis ${bis} (E-667).`).catch(() => {});
  return bis;
}

/**
 * E-692 (31.12.2026), vorher → nachher: Der Verlauf forderte bei jeder Erinnerung zum Anruf auf („jetzt anrufen lohnt sich“) → im neuen Ablauf
 * führen E-Mail und WhatsApp, der Verlauf sagt nur, was ist. Mit dem Schalter „Anruf-Aufgabe bei jedem neuen Lead“ wie bisher. Wirft nie.
 */
const anrufSatz = async (alt: string, neu: string, lauf: Lauf = sqlPool): Promise<string> =>
  (await import("./fiaon-lead-ohne-anruf").then((m) => m.anrufNeuAn(lauf)).catch(() => false)) ? alt : neu;

// ── 2b. Der Kunde öffnet seine abgelaufene Prüfung selbst (einmal) ───────────
const WIEDER_WER = "Kunde (wieder geöffnet)";
/** Geht nur, wenn der Schalter an ist, die Seite einfach abgelaufen ist (nicht abgelehnt oder zurückgezogen) und noch nie verlängert wurde. */
export async function selbstWiederMoeglich(z: any): Promise<boolean> {
  if (!(await erinnerungAn())) return false;
  const verlauf = typeof z.verlauf === "string" ? JSON.parse(z.verlauf) : z.verlauf;
  if (Array.isArray(verlauf) && verlauf.some((x: any) => /einmal wieder geöffnet/.test(String(x?.was ?? "")))) return false;
  return Date.now() - new Date(z.gueltig_bis).getTime() < 90 * 86_400_000;
}
export async function selbstWiederOeffnen(token: string): Promise<{ status: number; body: Record<string, unknown> }> {
  const A = await import("./fiaon-global-angebot");
  const t = A.angebotTokenPruefen(token), z = t ? await A.angebotLesen({ ref: t.ref }) : null;
  const nein = { status: 409, body: { ok: false, error: "Diese Prüfung lässt sich nicht noch einmal öffnen. Schreiben Sie uns kurz an welcome@fiaon.com, dann richten wir sie neu für Sie ein." } };
  if (!t || !z || A.angebotStatusAus(z) !== "abgelaufen" || !(await selbstWiederMoeglich(z))) return nein;
  const bis = await pruefungWiederOeffnen(Number((z as any).id), V.wiederTage, WIEDER_WER);
  if (!bis) return nein;
  await erinnerungSchema();
  // Ein Kunde, der selbst wieder öffnet, ist heiß: Die Reservierung gilt als die eine Verlängerung, und das Team sieht es sofort.
  await sqlPool`UPDATE fiaon_pruef_erinnerung SET verlaengert_am = NOW(), updated_at = NOW() WHERE angebot_id = ${Number((z as any).id)}`.catch(() => {});
  const [karte] = (await sqlPool`SELECT firma_id FROM fiaon_firmen_log WHERE art = 'global' AND notiz LIKE ${`%${t.ref}%`} AND firma_id IS NOT NULL ORDER BY created_at DESC LIMIT 1`.catch(() => [])) as any[];
  const { leadCockpitZeile } = await import("./fiaon-global-lead-post");
  await leadCockpitZeile(karte?.firma_id ? Number(karte.firma_id) : null, "angebot", `Der Kunde hat seine abgelaufene Prüfung ${t.ref} eben selbst wieder geöffnet, reserviert bis ${bis}. ${await anrufSatz("Jetzt anrufen.", "Er ist gerade auf seiner Seite.")}`, sqlPool);
  return { status: 200, body: { ok: true, pfad: A.angebotKundenPfad(A.angebotTokenErzeugen(t.ref, bis)), bis } };
}

// ── 3. Eine Mail ────────────────────────────────────────────────────────────
export async function schrittVon(a: any): Promise<ErinnerungSchritt> {
  // E-672: Mit den neuen Texten nennt auch die tägliche Mail den genauen Schritt; ohne bleibt sie Wort für Wort die freigegebene.
  const ST = await import("./fiaon-pruef-stand");
  if (await ST.abbruchAn()) return (await ST.standDerSeite(a)).schritt;
  const { kapitalCDatenAus } = await import("./fiaon-global-angebot-kapital-c");
  const { pruefDatenDerZeile } = await import("./fiaon-pruef-daten");
  const k = kapitalCDatenAus(a).kunde as { geburtsdatum?: string; strasse?: string; ort?: string }, p = pruefDatenDerZeile(a);
  return erinnerungSchritt({ person: !!(k.geburtsdatum && k.strasse && k.ort), handy: !!p?.handy, vorhaben: !!p?.vorhaben, zahlen: !!p?.zahlen });
}
export type ErinnerungErgebnis = { ergebnis: "gesendet" | "wartet" | "gestoppt" | "fehler"; grund: string; art?: ErinnerungArt };
export async function erinnerungPruefen(z: Zeile, jetzt: Date, opt: { lauf?: Lauf; nurSchauen?: boolean } = {}): Promise<ErinnerungErgebnis> {
  const lauf = opt.lauf ?? sqlPool;
  const { angebotLesen, angebotStatusAus } = await import("./fiaon-global-angebot");
  const a = await angebotLesen({ ref: z.angebot_ref });
  const stopp = async (grund: string): Promise<ErinnerungErgebnis> => { if (!opt.nurSchauen) await erinnerungStoppen(z.angebot_id, grund); return { ergebnis: "gestoppt", grund }; };
  if (!a) return stopp("Prüfungsseite gibt es nicht mehr");
  const [besuch] = (await lauf`SELECT MAX(am) AS am FROM fiaon_global_angebot_aufrufe WHERE angebot_id = ${z.angebot_id} AND NOT intern AND NOT roboter AND art IN ('seite', 'auswahl')`.catch(() => [])) as any[];
  const geaendert = new Date((a as any).updated_at ?? 0), schritt = await schrittVon(a);
  const zuletztDa = [besuch?.am ? new Date(besuch.am) : null, schritt !== "start" && geaendert > new Date(z.start_am) ? geaendert : null].filter(Boolean).sort((x, y) => +y! - +x!)[0] ?? null;
  let bis = (a as any).gueltig_bis instanceof Date ? berlinTagStunde((a as any).gueltig_bis).tag : String((a as any).gueltig_bis).slice(0, 10);
  const wahl = erinnerungWahl({ jetzt, startTag: berlinTagStunde(new Date(z.start_am)).tag, stunde: z.stunde, gesendet: z.gesendet, gueltigBis: bis, verlaengert: !!z.verlaengert_am, schritt, zuletztDa, start: new Date(z.start_am) });
  const h = await hindernis(z, String(angebotStatusAus(a)), jetzt, lauf);
  if (h && "stopp" in h) return stopp(h.stopp);
  if ("ende" in wahl) return stopp(wahl.ende);
  if ("warten" in wahl) return { ergebnis: "wartet", grund: wahl.warten };
  if (h) return { ergebnis: "wartet", grund: h.pause, art: wahl.art };
  if (opt.nurSchauen) return { ergebnis: "wartet", grund: "wäre jetzt dran", art: wahl.art };
  if (await hatGeantwortet(z)) return stopp("hat geantwortet");

  const absender = await absenderLesen(z);
  if (!absender) return { ergebnis: "wartet", grund: "Unterschrift gerade nicht lesbar", art: wahl.art };
  // Beansprucht, bevor etwas geschieht: Zwei Läufe schicken nie dieselbe Mail.
  if (!(await beanspruchen(z.angebot_id, wahl.art, lauf))) return { ergebnis: "wartet", grund: "ein anderer Lauf sendet gerade", art: wahl.art };
  if (wahl.art === "wieder_offen") {
    const neu = await pruefungWiederOeffnen(z.angebot_id, V.wiederTage, "Prüf-Erinnerung", jetzt);
    if (!neu) { await loslassen(z.angebot_id, false, lauf); return stopp("Seite ließ sich nicht wieder öffnen"); }
    bis = neu; await lauf`UPDATE fiaon_pruef_erinnerung SET verlaengert_am = NOW() WHERE angebot_id = ${z.angebot_id}`;
  }
  const angefangen = schritt === "start" ? "" : ` ${await anrufSatz("Er hat schon angefangen, jetzt anrufen lohnt sich.", "Er hat schon angefangen.", lauf)}`;
  const r = await pruefMailSenden(z, a, {
    art: wahl.art, schritt, bis, jetzt, lauf, absender, von: "Prüf-Erinnerung", satz: "Sie bekommen diese Erinnerung, weil Sie Ihre Prüfung bei FIAON Global angefragt haben.",
    mail: (e) => erinnerungMail(wahl.art, { ...e, schritt }),
    zeile: (betreff) => `Erinnerung an die offene Prüfung ${z.angebot_ref}: „${betreff}“ (E-667).${angefangen}`,
  });
  return { ...r, art: wahl.art };
}

// ── 3b. Der eine Versand: tägliche Erinnerung und „genau hier weitermachen“ (E-672) ──────────
type Unterschrift = { name?: string; signaturHtml: string; signaturText: string };
export type Absender = { justin: Unterschrift | null };
/** Aus js@ unterschreibt Justin mit der Signatur seines Postfachs — ist sie gerade nicht lesbar, wartet die Mail. */
export async function absenderLesen(z: Pick<Zeile, "postfach">): Promise<Absender | null> {
  if (z.postfach !== JS) return { justin: null };
  const justin = await (await import("./fiaon-global-lead-post")).leadGmail().absender();
  return justin ? { justin } : null;
}
export async function beanspruchen(id: number, art: string, lauf: Lauf = sqlPool, auchGestoppt = false): Promise<boolean> {
  const r = (await lauf`UPDATE fiaon_pruef_erinnerung SET laeuft = NOW(), laeuft_art = ${art}, updated_at = NOW() WHERE angebot_id = ${id} AND laeuft IS NULL AND (${auchGestoppt} OR stopp_am IS NULL) RETURNING angebot_id`) as any[];
  return r.length > 0;
}
export const loslassen = (id: number, mitFehler: boolean, lauf: Lauf = sqlPool) => lauf`UPDATE fiaon_pruef_erinnerung SET laeuft = NULL, laeuft_art = NULL, fehler = fehler + ${mitFehler ? 1 : 0}, updated_at = NOW() WHERE angebot_id = ${id}`;
export interface PruefMailBasis { jetzt: Date; anredeName: string; link: string; bisText: string; terminLink: string | null; vorgang: string; ansprechperson: string | null }
export async function pruefMailBauen(z: Zeile, a: any, o: { art: string; bis: string; jetzt: Date; lauf: Lauf; mail: (e: PruefMailBasis) => SelbstMail }): Promise<{ mail: SelbstMail; funde: string[] }> {
  const LP = await import("./fiaon-global-lead-post"), SP = await import("./fiaon-lead-selbst-pruefung");
  const { angebotTokenErzeugen, angebotKundenPfad } = await import("./fiaon-global-angebot");
  const { kapitalCDatenAus } = await import("./fiaon-global-angebot-kapital-c");
  const { leadAnredeZeile } = await import("@shared/fiaon-global-lead-texte");
  const ausJs = z.postfach === JS;
  const k = kapitalCDatenAus(a).kunde as { anrede?: string; vorname?: string; nachname?: string };
  const anredeName = leadAnredeZeile([k.anrede === "Herr" || k.anrede === "Frau" ? k.anrede : "", k.vorname ?? "", k.nachname ?? ""].filter(Boolean).join(" "), "de").replace(/^Guten Tag\s*/, "").replace(/,\s*$/, "").trim();
  const token = angebotTokenErzeugen(z.angebot_ref, o.bis);
  const link = absoluteUrl(`${ausJs ? SP.selbstSeitenPfad(token) : angebotKundenPfad(token)}?weiter=1&e=${o.art}`);
  let terminLink: string | null = null;
  if (z.anfrage_id) terminLink = (await (await import("./fiaon-lead-weg")).leadCodeSichern(z.anfrage_id, { firmaId: z.firma_id, lauf: o.lauf }).catch(() => null))?.url ?? null;
  const gl = await LP.gespraechsLageLesen();
  const mail = o.mail({ jetzt: o.jetzt, anredeName, link, bisText: SP.tagLang(o.bis), terminLink, vorgang: z.angebot_ref, ansprechperson: ausJs ? (gl.justin ? null : gl.name) : z.absender_name });
  return { mail, funde: await LP.leadMailPruefen(SP.selbstMailAlsLeadMail(mail)) };
}
/** Baut, prüft (Wortwand), sendet, bucht und protokolliert. Der Anspruch (beanspruchen) liegt beim Aufrufer. */
export async function pruefMailSenden(z: Zeile, a: any, o: {
  art: string; schritt: string; bis: string; jetzt: Date; lauf: Lauf; absender: Absender; von: string; satz: string;
  mail: (e: PruefMailBasis) => SelbstMail; zeile: (betreff: string) => string;
}): Promise<{ ergebnis: "gesendet" | "fehler"; grund: string }> {
  const { lauf } = o; const { justin } = o.absender;
  const LP = await import("./fiaon-global-lead-post"), SP = await import("./fiaon-lead-selbst-pruefung");
  const { mail, funde } = await pruefMailBauen(z, a, o);
  if (funde.length) {
    await loslassen(z.angebot_id, true, lauf); await erinnerungStoppen(z.angebot_id, `Wand: ${funde.join("; ").slice(0, 200)}`);
    const { alarmMelden } = await import("./fiaon-system-alarme");
    await alarmMelden("pruef-erinnerung:wand", { quelle: "pruef-erinnerung", stufe: "rot", link: "/chef/s/lead-motor", anhaengen: true, titel: "Prüf-Erinnerung an der Wortwand", text: `${z.angebot_ref}, ${o.art}: ${funde.join("; ").slice(0, 300)}` }, lauf).catch(() => null);
    return { ergebnis: "fehler", grund: `Wand: ${funde.join("; ")}` };
  }
  const { visitenkarteFuerAgent } = await import("@shared/fiaon-visitenkarte");
  const karte = !justin && z.absender_agent ? visitenkarteFuerAgent(z.absender_agent) : null;
  const name = justin?.name ?? `${karte?.name ?? z.absender_name ?? "Ihr Team"} · FIAON Global`;
  const unterschrift = justin ?? { signaturHtml: `<p style="margin:0;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#25364f;"><b>${karte?.name ?? z.absender_name ?? "Ihr Team"}</b><br><span style="font-size:14px;color:#56657f;">${karte?.rolle.de ? `${karte.rolle.de}, ` : ""}FIAON Global</span></p>`, signaturText: `${karte?.name ?? z.absender_name ?? "Ihr Team"}\nFIAON Global` };
  const aus = erinnerungAusLink(z.angebot_id);
  const { html, text } = await SP.selbstMailHtml(mail, unterschrift, o.satz, aus);
  try {
    const g = await LP.leadGmail().senden(z.postfach, { vonName: name, an: z.an, betreff: mail.betreff, text, html, abmeldenUrl: aus, ...(karte?.email ? { antwortAn: { email: karte.email, name: karte.name } } : {}) });
    await buchen(z, o.art, o.jetzt, lauf);
    if (z.anfrage_id) await LP.leadPostMerken(z.anfrage_id, { richtung: "aus", art: "pruef_erinnerung", gmailId: g.id, threadId: g.threadId || g.id, betreff: mail.betreff, auszug: text }, lauf);
    await LP.leadCockpitZeile(z.firma_id, "lead_mail", o.zeile(mail.betreff), lauf);
    const { mailProtokoll } = await import("./fiaon-mail-log");
    await mailProtokoll({ event: ERINNERUNG_EVENT, empfaenger: z.an, status: "versandt", ausgeloestVon: o.von, payload: { versandweg: "google", postfach: z.postfach, angebot: z.angebot_ref, anfrage_id: z.anfrage_id, firma_id: z.firma_id, art: o.art, schritt: o.schritt, betreff: mail.betreff, gmail_id: g.id } }, lauf).catch(() => {});
    return { ergebnis: "gesendet", grund: mail.betreff };
  } catch (e: any) {
    const wie = (await import("./fiaon-radar")).radarSendeFehlerArt(e), grund = String(e?.message ?? e).slice(0, 200);
    console.error(`[PRUEF-ERINNERUNG] ${z.angebot_ref} ${o.art} (${wie}):`, grund);
    // „unklar“ (Netz riss ab): Die Mail kann hinausgegangen sein. Der Anspruch bleibt stehen, der nächste Lauf bucht sie als gesendet — lieber eine zu wenig als zweimal dieselbe.
    if (wie !== "unklar") { await loslassen(z.angebot_id, wie === "mail", lauf); if (wie === "mail" && z.fehler >= 2) await erinnerungStoppen(z.angebot_id, `dreimal nicht gesendet: ${grund.slice(0, 120)}`); }
    return { ergebnis: "fehler", grund };
  }
}
export async function buchen(z: Pick<Zeile, "angebot_id">, art: string, jetzt: Date, lauf: Lauf): Promise<void> {
  await lauf`UPDATE fiaon_pruef_erinnerung SET gesendet = gesendet || ${lauf.json([{ art, tag: berlinTagStunde(jetzt).tag, am: jetzt.toISOString() }] as any)}, laeuft = NULL, laeuft_art = NULL, fehler = 0, stand = ${`gesendet: ${art}`}, updated_at = NOW() WHERE angebot_id = ${z.angebot_id}`;
}

// ── 4. Der Lauf (alle zehn Minuten) ─────────────────────────────────────────
export async function erinnerungLauf(jetzt: Date = new Date()): Promise<{ aus: boolean; aufgenommen: number; versandt: number; gestoppt: number; fehler: number }> {
  const nichts = { aus: true, aufgenommen: 0, versandt: 0, gestoppt: 0, fehler: 0 };
  const { leadVersandErlaubt } = await import("./fiaon-global-lead-post");
  if (!leadVersandErlaubt() || !(await erinnerungAn())) return nichts;
  await erinnerungSchema();
  const erg = { ...nichts, aus: false };
  erg.aufgenommen = await erinnerungAufnehmen(await einst(ERINNERUNG_AB));
  await reservierungAngleichen(jetzt).catch((e) => console.error("[PRUEF-ERINNERUNG] Reservierung angleichen:", String((e as Error)?.message ?? e).slice(0, 200)));
  // Hängende Versuche (Neustart, Netz): gelten als gesendet.
  for (const h of (await sqlPool`SELECT angebot_id, laeuft, laeuft_art FROM fiaon_pruef_erinnerung WHERE laeuft < NOW() - INTERVAL '30 minutes'`) as any[]) await buchen(h, String(h.laeuft_art ?? "unklar"), new Date(h.laeuft), sqlPool);
  const { stunde, tag } = berlinTagStunde(jetzt);
  if (stunde < V.stundeVon || stunde >= V.stundeBis) return erg;
  const [z] = (await sqlPool`SELECT COUNT(*)::int AS n FROM fiaon_mail_log WHERE event = ${ERINNERUNG_EVENT} AND status = 'versandt' AND (created_at AT TIME ZONE 'Europe/Berlin')::date = ${tag}::date`) as any[];
  let frei = Math.min(V.proLauf, V.proTag - Number(z?.n ?? 0));
  const zeilen = (await sqlPool`SELECT * FROM fiaon_pruef_erinnerung WHERE stopp_am IS NULL AND laeuft IS NULL AND NOT (gesendet @> ${sqlPool.json([{ tag }] as any)}) ORDER BY start_am DESC LIMIT 400`) as any as Zeile[];
  for (const zeile of zeilen) {
    if (frei <= 0) break;
    try {
      const r = await erinnerungPruefen(zeile, jetzt);
      if (r.ergebnis === "gesendet") { erg.versandt++; frei--; } else if (r.ergebnis === "gestoppt") erg.gestoppt++; else if (r.ergebnis === "fehler") erg.fehler++;
      if (r.ergebnis === "wartet") await sqlPool`UPDATE fiaon_pruef_erinnerung SET stand = ${r.grund.slice(0, 200)} WHERE angebot_id = ${zeile.angebot_id} AND stand IS DISTINCT FROM ${r.grund.slice(0, 200)}`;
    } catch (e) { erg.fehler++; console.error(`[PRUEF-ERINNERUNG] ${zeile.angebot_ref}:`, String((e as Error)?.message ?? e).slice(0, 300)); }
  }
  return erg;
}
