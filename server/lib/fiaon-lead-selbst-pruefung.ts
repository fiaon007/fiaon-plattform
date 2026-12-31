// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — LEADS STARTEN IHRE PRÜFUNG SELBST: DER MOTOR (Register E-599, 18.12.2026)
//
// Regeln und Texte: shared/fiaon-lead-selbst-pruefung.ts (rein). Diese Datei tut drei Dinge, wenn die Willkommens-Mail eines
// Meta-Leads fällig ist (willkommenSenden in fiaon-global-lead-post.ts ruft selbstWeg):
//   1. Prüfungsseite sichern — kapitalCAnlegen mit denselben Parametern wie der Honorarrechner (verkaufAngebotParameter:
//      Prüfvorbehalt E-540, Unternehmer E-584, Bürgin mit Annahme), Regler auf der oberen Grenze seines Wunsches, verknüpft mit
//      Person, Firmen-Karte (Verlauf) und Anfrage (fiaon_lead_weg.selbst_*). Eine zweite Seite entsteht nie (verkaufAdresseLage).
//   2. Der Firmen-Fund — nur Belegtes aus dem Lead-Dossier (Register eindeutig, Impressum gelesen) und der persönliche Satz der
//      KI aus den Fakten des Hintergrund-Checks (mit Quelle), geprüft von selbstSatzPruefen. Läuft der Check noch, wartet die
//      Mail höchstens kiWarteMin Minuten ab Eingang; danach geht sie ohne Firmen-Satz.
//   3. Die Prüf-Mail statt des Willkommens — im Gerüst der FIAON-Global-Mails (wie die Office-Prüf-Mail E-597), mit Justins
//      echter Unterschrift aus js@. Versand, Sperren, Budget und Buchung bleiben die der Willkommens-Mail (ein Weg, ein Faden:
//      N1–N3 antworten im selben Faden).
// Not-Aus: fiaon_settings.lead_selbst_pruefung_an (Vorgabe AUS). Aus = alles wie vor E-599.
// ═══════════════════════════════════════════════════════════════════════════
import { createHmac, timingSafeEqual } from "node:crypto";
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import { absoluteUrl } from "../fiaon-base-url";
import {
  SELBST_PRUEFUNG_WER, SELBST_PRUEFUNG_SCHALTER, SELBST_PRUEFUNG_KI_DIENST, SELBST_PRUEFUNG_VORGABE as V, SELBST_KI_ANWEISUNG,
  selbstPruefungEignung, selbstPruefMail, selbstSatzPruefen, selbstKiEingabe,
  type SelbstEignung, type SelbstFirmenFund, type SelbstMail,
} from "@shared/fiaon-lead-selbst-pruefung";
import type { LeadMailText } from "@shared/fiaon-global-lead-texte";
import type { LeadAntwort } from "@shared/fiaon-global-lead";
import type { LeadLage } from "./fiaon-global-lead-post";

type Lauf = typeof sqlPool;
const jsonObjekt = (v: unknown): any => {
  let o: any = v;
  for (let i = 0; i < 2 && typeof o === "string"; i++) { try { o = JSON.parse(o); } catch { return null; } }
  return o && typeof o === "object" ? o : null;
};

// ═══════════════════════════════════════════════════════════════════════════
// SCHEMA UND SCHALTER
// ═══════════════════════════════════════════════════════════════════════════
let schemaBereit: Promise<void> | null = null;
export function selbstSchema(lauf: Lauf = sqlPool): Promise<void> {
  if (!schemaBereit) {
    schemaBereit = (async () => {
      await lauf`
        ALTER TABLE fiaon_lead_weg
          ADD COLUMN IF NOT EXISTS selbst_angebot_id INTEGER,
          ADD COLUMN IF NOT EXISTS selbst_angebot_ref TEXT,
          ADD COLUMN IF NOT EXISTS selbst_am TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS selbst_grund TEXT,
          ADD COLUMN IF NOT EXISTS selbst_fund JSONB`;
    })().catch((e) => { schemaBereit = null; throw e; });
  }
  return schemaBereit;
}

export async function selbstPruefungAn(lauf: Lauf = sqlPool): Promise<boolean> {
  const [r] = (await lauf`SELECT value FROM fiaon_settings WHERE key = ${SELBST_PRUEFUNG_SCHALTER} LIMIT 1`.catch(() => [])) as any[];
  return ["1", "an", "true", "ja"].includes(String(r?.value ?? "").trim().toLowerCase());
}
export async function selbstPruefungSchalten(an: boolean, lauf: Lauf = sqlPool): Promise<boolean> {
  await lauf`
    INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${SELBST_PRUEFUNG_SCHALTER}, ${an ? "1" : "0"}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
  return selbstPruefungAn(lauf);
}

/**
 * Der Pfad der Prüfungsseite eines Leads: „Ihr Prüfungsraum“ (client/src/pages/business-pruefung.tsx) — derselbe Token wie jede
 * Seite der Fassung C; von dort ein Klick weiter in die Vertragsseite (/business/angebot/<token>) zu Angaben, Unterschrift und Start.
 */
export function selbstSeitenPfad(token: string): string {
  return `/business/pruefung/${encodeURIComponent(token)}`;
}

// ═══════════════════════════════════════════════════════════════════════════
// 1. DIE PRÜFUNGSSEITE SICHERN
// ═══════════════════════════════════════════════════════════════════════════
export type SelbstSeite = { id: number; ref: string; link: string; gueltigBis: string; neu: boolean };
export type SelbstSichern = { ok: true; seite: SelbstSeite } | { ok: false; grund: string };

async function heuteAngelegt(lauf: Lauf): Promise<number> {
  const [r] = (await lauf`
    SELECT COUNT(*)::int AS n FROM fiaon_global_angebote
     WHERE erstellt_von = ${SELBST_PRUEFUNG_WER} AND (created_at AT TIME ZONE 'Europe/Berlin')::date = ${berlinToday()}::date`.catch(() => [{ n: 0 }])) as any[];
  return Number(r?.n ?? 0);
}

/**
 * Was spricht gegen eine NEUE Seite: der Schalter GLOBAL_VERKAUF, die fehlende Bürgin, die Tagesgrenze — null = nichts. Eine Regel für das
 * Anlegen (selbstSeiteSichern) und für die Weiche am Eingang (selbstSeiteMoeglich, E-692).
 */
async function neueSeiteHindernis(startUsd: number, lauf: Lauf, opt: { ohneTagesgrenze?: boolean } = {}): Promise<string | null> {
  const { verkaufEinstellung, verkaufSperrGrund } = await import("./fiaon-global-verkauf");
  const est = verkaufEinstellung();
  const sperre = verkaufSperrGrund(est, false, startUsd);
  if (sperre) return `Einstellung GLOBAL_VERKAUF: ${sperre}`;
  if (!est.buergin) return "Einstellung GLOBAL_VERKAUF: Bürgin fehlt";
  // E-669: Die Tagesgrenze schützt vor einer Formular-Flut. Eine von der Leitung ausgewählte Liste (Nachholen) zählt nicht dazu.
  if (!opt.ohneTagesgrenze && (await heuteAngelegt(lauf)) >= V.tagesGrenze) return `Tagesgrenze ${V.tagesGrenze} erreicht`;
  return null;
}

async function grundMerken(anfrageId: number, grund: string, lauf: Lauf): Promise<void> {
  await lauf`UPDATE fiaon_lead_weg SET selbst_grund = ${grund.slice(0, 300)}, updated_at = NOW() WHERE anfrage_id = ${anfrageId}`.catch(() => {});
}

/**
 * E-695 (31.12.2026): Wer im Formular sofort auf „Prüfung starten“ tippt, hat seine Seite, bevor unsere erste Mail geht. Diese offenen Seiten sind
 * sein Weg und kein Grund, ihm nicht zu schreiben. Vorher hielt ihn die Wand E-301 für einen Bestandskunden: keine Prüf-Mail, kein Plan, keine
 * Erinnerung. Nur Seiten aus diesem Weg und nur, solange sie offen sind. Eine Störung heißt „keine“, dann hält die Wand wie bisher.
 */
export async function eigeneOffeneSeiten(email: string, lauf: Lauf = sqlPool): Promise<number[]> {
  const a = String(email ?? "").trim().toLowerCase();
  if (!a) return [];
  const r = (await lauf`
    SELECT id FROM fiaon_global_angebote WHERE status = 'offen' AND erstellt_von = ${SELBST_PRUEFUNG_WER} AND fassung LIKE 'IA-KAPITAL-%-C'
       AND LOWER(TRIM(COALESCE(CASE WHEN jsonb_typeof(kunde) = 'object' THEN kunde->>'email' WHEN jsonb_typeof(kunde) = 'string' THEN (kunde #>> '{}')::jsonb->>'email' END, ''))) = ${a}`.catch(() => [])) as any[];
  return r.map((x) => Number(x.id));
}

/**
 * Die Prüfungsseite dieses Leads — vorhanden (dieselbe aus einem früheren Lauf) oder neu angelegt. Wirft nie: Jeder Grund
 * dagegen heißt „Willkommens-Mail wie bisher“ und steht an der Anfrage (fiaon_lead_weg.selbst_grund).
 */
export async function selbstSeiteSichern(lage: LeadLage, eig: Extract<SelbstEignung, { ja: true }>, lauf: Lauf = sqlPool, opt: { ohneTagesgrenze?: boolean } = {}): Promise<SelbstSichern> {
  await selbstSchema(lauf);
  const nein = async (grund: string): Promise<SelbstSichern> => { await grundMerken(lage.anfrageId, grund, lauf); return { ok: false, grund }; };
  const { angebotTokenErzeugen, verlaufAngebot } = await import("./fiaon-global-angebot");
  // Schon eine Seite aus einem früheren Lauf (z. B. die Mail wartete auf die KI)? Dann genau diese.
  const [w] = (await lauf`SELECT selbst_angebot_id FROM fiaon_lead_weg WHERE anfrage_id = ${lage.anfrageId}`.catch(() => [])) as any[];
  if (w?.selbst_angebot_id) {
    const [a] = (await lauf`SELECT id, angebot_ref, gueltig_bis, status FROM fiaon_global_angebote WHERE id = ${Number(w.selbst_angebot_id)}`.catch(() => [])) as any[];
    const bis = a?.gueltig_bis ? new Date(a.gueltig_bis).toISOString().slice(0, 10) : "";
    if (a && String(a.status) === "offen" && bis >= berlinToday()) {
      return { ok: true, seite: { id: Number(a.id), ref: String(a.angebot_ref), link: absoluteUrl(selbstSeitenPfad(angebotTokenErzeugen(String(a.angebot_ref), bis))), gueltigBis: bis, neu: false } };
    }
    return nein(`Die Prüfungsseite ${a?.angebot_ref ?? ""} ist ${a ? String(a.status) : "nicht mehr da"}`.trim());
  }
  // Die Zeile im Lead-Weg muss es geben, damit die Seite an der Anfrage hängt (der Danke-Knopf kommt oft vor der ersten Mail).
  const { leadCodeSichern } = await import("./fiaon-lead-weg");
  await leadCodeSichern(lage.anfrageId, { firmaId: lage.firmaId, lauf }).catch(() => null);
  // Was zu dieser Adresse schon besteht (Honorarrechner und Office lesen dieselbe Funktion): dann keine zweite Seite. Ausnahme: die
  // eigene, noch offene Seite aus diesem Weg (z. B. vom Danke-Knopf angelegt, bevor die Mail ging) — die wird verknüpft und genutzt.
  const { verkaufAdresseLage, verkaufEinstellung } = await import("./fiaon-global-verkauf");
  const vorhanden = await verkaufAdresseLage(lage.email).catch(() => undefined);
  if (vorhanden === undefined) return nein("Bestand zur Adresse gerade nicht lesbar");
  if (vorhanden?.art === "offen") {
    const [e] = (await lauf`SELECT id, angebot_ref, gueltig_bis, erstellt_von FROM fiaon_global_angebote WHERE id = ${Number(vorhanden.zeile.id)}`.catch(() => [])) as any[];
    if (e && String(e.erstellt_von ?? "") === SELBST_PRUEFUNG_WER) {
      const bis = new Date(e.gueltig_bis).toISOString().slice(0, 10);
      await lauf`UPDATE fiaon_lead_weg SET selbst_angebot_id = ${Number(e.id)}, selbst_angebot_ref = ${String(e.angebot_ref)}, selbst_am = COALESCE(selbst_am, NOW()), selbst_grund = NULL, updated_at = NOW()
                  WHERE anfrage_id = ${lage.anfrageId} AND selbst_angebot_id IS NULL`.catch(() => {});
      return { ok: true, seite: { id: Number(e.id), ref: String(e.angebot_ref), link: absoluteUrl(selbstSeitenPfad(angebotTokenErzeugen(String(e.angebot_ref), bis))), gueltigBis: bis, neu: false } };
    }
  }
  if (vorhanden) return nein(`Zur Adresse besteht schon etwas (${vorhanden.art} ${vorhanden.ref})`);
  const est = verkaufEinstellung();
  const dagegen = await neueSeiteHindernis(eig.startUsd, lauf, opt);
  if (dagegen || !est.buergin) return nein(dagegen ?? "Einstellung GLOBAL_VERKAUF: Bürgin fehlt");
  // Die Person der Karte (wie der Office-Knopf) — damit Akte, Sperren und Office dieselbe Person sehen.
  let personId: number | null = null;
  if (lage.firmaId) {
    const [f] = (await lauf`SELECT person_id FROM fiaon_firmen_leads WHERE id = ${lage.firmaId}`.catch(() => [])) as any[];
    personId = f?.person_id ? Number(f.person_id) : null;
  }
  const { verkaufAngebotParameter, VERKAUF_GUELTIG_TAGE } = await import("@shared/fiaon-global-verkauf");
  const heute = berlinToday();
  const gueltigBis = new Date(Date.parse(`${heute}T12:00:00Z`) + VERKAUF_GUELTIG_TAGE * 864e5).toISOString().slice(0, 10);
  const { kapitalCAnlegen } = await import("./fiaon-global-angebot-kapital-c");
  // Die Ansprechperson der Seite = die Person, die das Ergebnis mitteilt (dieselbe wie in der Prüf-Mail): „Gespräche führt“,
  // wenn sie im Team der Angebotsseiten steht — dazu Justin. Sonst wie der Honorarrechner nur Justin.
  const parameter = verkaufAngebotParameter(eig.startUsd, est);
  try {
    const { gespraechsLageLesen } = await import("./fiaon-global-lead-post");
    const { ANGEBOT_ANSPRECHPARTNER } = await import("@shared/fiaon-global-angebot");
    const gl = await gespraechsLageLesen();
    const kz = !gl.justin && gl.name ? ANGEBOT_ANSPRECHPARTNER.find((p) => p.name === gl.name)?.kuerzel ?? null : null;
    if (kz && kz !== "justin") parameter.ansprechpartner = [kz, "justin"];
  } catch { /* wie der Honorarrechner: Justin */ }
  const erg = await kapitalCAnlegen({
    kunde: { art: "privat", anrede: "", vorname: eig.vorname, nachname: eig.nachname, email: lage.email, telefon: lage.telefon, land: eig.land },
    buergin: est.buergin, parameter, gueltigBis, personId,
  }, SELBST_PRUEFUNG_WER);
  if (!erg.ok) return nein(`Anlegen gescheitert: ${erg.error}`);
  const usdText = `${eig.startUsd.toLocaleString("de-DE")} US-$`;
  await verlaufAngebot(erg.id, SELBST_PRUEFUNG_WER, `Automatisch aus Anfrage #${lage.anfrageId} (Meta-Formular) angelegt — Regler auf ${usdText} (E-599).`, { anfrageId: lage.anfrageId, firmaId: lage.firmaId }).catch(() => {});
  const verknuepft = (await lauf`
    UPDATE fiaon_lead_weg SET selbst_angebot_id = ${erg.id}, selbst_angebot_ref = ${erg.ref}, selbst_am = NOW(), selbst_grund = NULL, updated_at = NOW()
     WHERE anfrage_id = ${lage.anfrageId} RETURNING anfrage_id`) as any[];
  if (!verknuepft.length) console.error(`[SELBST-PRUEFUNG] Anfrage #${lage.anfrageId}: ${erg.ref} angelegt, aber keine Zeile im Lead-Weg — die Mail findet sie über die Adresse.`);
  if (lage.firmaId) {
    await lauf`
      INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
      VALUES (${lage.firmaId}, NULL, ${SELBST_PRUEFUNG_WER}, 'global', 'angebot',
              ${`Persönliche Prüfungsseite ${erg.ref} automatisch angelegt (E-599) — Regler auf ${usdText}. Die Prüf-Mail geht aus js@.`})`.catch((x) => console.error(`[SELBST-PRUEFUNG] Karte ${lage.firmaId}: Verlauf:`, x));
  }
  const token = angebotTokenErzeugen(erg.ref, gueltigBis);
  return { ok: true, seite: { id: erg.id, ref: erg.ref, link: absoluteUrl(selbstSeitenPfad(token)), gueltigBis, neu: true } };
}

/**
 * E-692 (31.12.2026): Bekommt dieser neue Meta-Lead gleich seine eigene Prüfungsseite? Die Weiche am Eingang
 * (server/lib/fiaon-lead-ohne-anruf.ts) fragt das, bevor aus der Anfrage eine Anruf-Aufgabe wird. Nur Lesen, und dieselben Regeln, nach
 * denen willkommenSenden und selbstSeiteSichern Minuten später entscheiden — „nein“ heißt: Er bekommt die Willkommens-Mail (sie kündigt
 * unseren Anruf an) oder gar keine Mail, also gibt es die Aufgabe wie bisher. Entscheidet sich danach doch noch etwas anders (Tagesgrenze
 * gerade erreicht, Störung), legt willkommenSenden die Aufgabe nach. Wirft bei einer Störung: Dann gilt der Ablauf mit Aufgabe.
 */
export async function selbstSeiteMoeglich(e: {
  name: string; email: string; telefon: string; land: string | null; sprache: "de" | "en"; antworten: readonly LeadAntwort[];
  /** fiaon_meta_leads.weg — ein alter Lead aus „Rückstand nachholen“ bekommt keine automatische Mail. */
  metaWeg?: string | null; metaErstellt?: Date | string | null; jetzt?: Date;
}, lauf: Lauf = sqlPool): Promise<{ ja: true } | { ja: false; grund: string }> {
  const nein = (grund: string) => ({ ja: false as const, grund });
  const jetzt = e.jetzt ?? new Date();
  if (!(await selbstPruefungAn(lauf))) return nein("„Leads starten ihre Prüfung selbst“ ist aus");
  const { leadPostEinstellungen } = await import("./fiaon-global-lead-post");
  const post = await leadPostEinstellungen(lauf);
  if (!post.willkommenAn || !post.ab) return nein("Die Lead-Mails sind aus");
  if (e.metaWeg === "meta_rueckstand") return nein("alter Lead aus dem Meta-Rückstand");
  const { LEAD_POST_VORGABE, LEAD_POST_EVENT } = await import("@shared/fiaon-global-lead-texte");
  const echt = e.metaErstellt ? new Date(e.metaErstellt).getTime() : NaN;
  if (Number.isFinite(echt) && jetzt.getTime() - echt > LEAD_POST_VORGABE.hoechstensTage * 86_400_000) return nein(`bei Meta älter als ${LEAD_POST_VORGABE.hoechstensTage} Tage`);
  const email = String(e.email ?? "").trim().toLowerCase();
  const { landRohWieLeadLage } = await import("@shared/fiaon-global-vertrieb");
  const eig = selbstPruefungEignung({
    kanal: "meta", sprache: e.sprache, land: landRohWieLeadLage({ land: e.land, telefon: e.telefon, email }), name: e.name, email, antworten: e.antworten, istTest: false,
  });
  if (!eig.ja) return eig;
  const { istWegwerf, mailDomainAus } = await import("@shared/fiaon-global-lead");
  if (istWegwerf(mailDomainAus(email))) return nein("Wegwerf-Adresse");
  // Ging in den letzten Tagen schon eine Mail an diese Adresse, schickt willkommenSenden keine zweite — auch keine Prüf-Mail.
  const [ml] = (await lauf`
    SELECT 1 AS ja FROM fiaon_mail_log
     WHERE LOWER(TRIM(COALESCE(empfaenger, ''))) = ${email} AND status = 'versandt' AND COALESCE(art, 'echt') = 'echt'
       AND created_at > NOW() - ${LEAD_POST_VORGABE.ruheTage}::int * INTERVAL '1 day' LIMIT 1`) as any[];
  if (ml) return nein(`in ${LEAD_POST_VORGABE.ruheTage} Tagen schon eine Mail an diese Adresse`);
  const { darfAnEmpfaenger } = await import("./fiaon-mail-frequenz");
  const tuer = await darfAnEmpfaenger(email, LEAD_POST_EVENT.willkommen);
  if (!tuer.ok) return nein(`Tür: ${tuer.grund ?? "abgelehnt"}`);
  // Was zu dieser Adresse schon besteht. Frei ist sie nur ganz ohne Vorgang oder mit der eigenen, noch offenen Seite aus diesem Weg.
  const { verkaufAdresseLage } = await import("./fiaon-global-verkauf");
  const da = await verkaufAdresseLage(email);
  if (da?.art === "offen") {
    const [z] = (await lauf`SELECT erstellt_von FROM fiaon_global_angebote WHERE id = ${Number(da.zeile.id)}`) as any[];
    if (String(z?.erstellt_von ?? "") === SELBST_PRUEFUNG_WER) return { ja: true };
  }
  if (da) return nein(`Zur Adresse besteht schon etwas (${da.art} ${da.ref})`);
  const dagegen = await neueSeiteHindernis(eig.startUsd, lauf);
  return dagegen ? nein(dagegen) : { ja: true };
}

// ═══════════════════════════════════════════════════════════════════════════
// 1b. E-665 (30.12.2026): DER DANKE-KNOPF OHNE KENNUNG — Meta reicht die Lead-Kennung im Danke-Link nicht durch. Dann nennt der Lead seine
//     Handynummer, bekommt einen Code und öffnet damit genau seine eigene Anfrage. Der Nachweis ist die SMS: Ohne Code gibt es keine
//     Auskunft, auch nicht, ob es zu einer Nummer etwas gibt. Das Cookie danach ist gestempelt und gilt dreißig Minuten.
// ═══════════════════════════════════════════════════════════════════════════
export const SELBST_NR_COOKIE = "fiaon_nr";
export const SELBST_NR_MINUTEN = 30;
const nrStempel = (nr: string, bis: number) => createHmac("sha256", process.env.SESSION_SECRET || process.env.PORTAL_SESSION_SECRET || "fiaon-dev-lead-nr").update(`lead-nr.${nr}.${bis}`).digest("base64url").slice(0, 32);
export function nrCookieWert(e164: string, jetzt: number = Date.now()): string {
  const nr = e164.replace(/\D/g, ""); const bis = Math.floor(jetzt / 1000) + SELBST_NR_MINUTEN * 60;
  return `${nr}.${bis}.${nrStempel(nr, bis)}`;
}
/** Die bestätigte Nummer (E.164) aus dem gestempelten Cookie — sonst null. */
export function nrCookieLesen(wert: unknown, jetzt: number = Date.now()): string | null {
  const m = /^(\d{8,15})\.(\d{9,11})\.([A-Za-z0-9_-]{32})$/.exec(String(wert ?? "").trim());
  if (!m || Number(m[2]) * 1000 < jetzt) return null;
  const soll = Buffer.from(nrStempel(m[1], Number(m[2]))), ist = Buffer.from(m[3]);
  return soll.length === ist.length && timingSafeEqual(soll, ist) ? `+${m[1]}` : null;
}
/** Die jüngste Global-Anfrage aus einem Meta-Formular mit genau dieser Nummer (14 Tage). Nur nach bestätigtem Code rufen. */
export async function selbstAnfrageZurNummer(e164: string, lauf: Lauf = sqlPool): Promise<number | null> {
  const { nummerGleich } = await import("@shared/fiaon-angaben-aendern");
  const liste = (await lauf`
    SELECT a.id, a.telefon FROM fiaon_anfragen a
     WHERE a.art = 'global' AND NOT COALESCE(a.ist_test, FALSE) AND a.created_at > NOW() - INTERVAL '14 days'
       AND RIGHT(REGEXP_REPLACE(COALESCE(a.telefon, ''), '\\D', '', 'g'), 9) = ${e164.replace(/\D/g, "").slice(-9)}
       AND (a.ip = 'meta-sofortformular' OR EXISTS (SELECT 1 FROM fiaon_meta_leads m WHERE m.global_anfrage_id = a.id))
     ORDER BY a.id DESC LIMIT 5`.catch(() => [])) as any[];
  const t = liste.find((x) => nummerGleich(String(x.telefon ?? ""), e164));
  return t ? Number(t.id) : null;
}

// ═══════════════════════════════════════════════════════════════════════════
// 2. DER FIRMEN-FUND (Dossier) UND DER PERSÖNLICHE SATZ (KI)
// ═══════════════════════════════════════════════════════════════════════════
/** Eine Antwort der KI als Text — übergebbar, damit der Prüfstand ohne Netz läuft. */
export type SelbstKiFrage = (system: string, nutzer: string) => Promise<{ ok: true; text: string } | { ok: false; grund: string }>;

const kiNetz: SelbstKiFrage = async (system, nutzer) => {
  const modell = process.env.LEAD_PRUEFMAIL_MODELL || "gpt-4.1-mini";
  const t0 = Date.now();
  try {
    const { kostenHeute, nutzungMerken } = await import("./fiaon-postmeister-schema");
    if ((await kostenHeute(SELBST_PRUEFUNG_KI_DIENST).catch(() => 0)) >= V.kiDeckelUsd) return { ok: false, grund: `Tagesdeckel ${V.kiDeckelUsd} $ erreicht` };
    const { openaiFetch } = await import("./fiaon-ki-pause");
    const res = await openaiFetch(SELBST_PRUEFUNG_KI_DIENST, "/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY ?? ""}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: modell, temperature: 0.4, max_tokens: 160, response_format: { type: "json_object" }, messages: [{ role: "system", content: system }, { role: "user", content: nutzer }] }),
      signal: AbortSignal.timeout(30_000),
    });
    const roh: any = await res.json().catch(() => null);
    const text = String(roh?.choices?.[0]?.message?.content ?? "").trim();
    await nutzungMerken({ dienst: SELBST_PRUEFUNG_KI_DIENST, modell, usage: roh?.usage, dauerMs: Date.now() - t0, ok: res.ok && !!text, fehler: res.ok ? null : JSON.stringify(roh?.error ?? "").slice(0, 200) })
      .catch((e) => console.error("[SELBST-PRUEFUNG] Nutzung nicht gemerkt:", e instanceof Error ? e.message : e));
    if (!res.ok) return { ok: false, grund: `HTTP ${res.status}` };
    return text ? { ok: true, text } : { ok: false, grund: "leere Antwort" };
  } catch (e: any) {
    return { ok: false, grund: e?.name === "TimeoutError" || e?.name === "AbortError" ? "Zeit überschritten" : String(e?.message ?? e).slice(0, 120) };
  }
};

/** Die Fakten des Hintergrund-Checks (nur Aussagen mit Quelle) für die KI. Rein. */
export function faktenAusKi(ki: any): { art: string; text: string }[] {
  if (!ki || typeof ki !== "object") return [];
  const eins = (art: string, a: any) => (a && typeof a.text === "string" && typeof a.url === "string" && a.url ? [{ art, text: a.text }] : []);
  return [...eins("Kurz", ki.kurz), ...eins("Branche", ki.branche), ...eins("Gegründet", ki.gegruendet), ...eins("Sitz", ki.sitz), ...eins("US-Bezug", ki.usBezug)];
}

/** Firma und Ort — nur aus Belegtem: Register eindeutig, sonst ein gelesenes Impressum mit Firmennamen. Rein. */
export function firmaAusBasis(basis: any): { firma: string; ort: string | null } | null {
  const b = basis && typeof basis === "object" ? basis : null;
  if (!b) return null;
  const sauber = (s: unknown) => String(s ?? "").replace(/\s+/g, " ").trim();
  const r = b.register ?? {};
  if (r.status === "eindeutig" && sauber(r.name).length >= 2 && !/^(privatperson|selbst(ä|ae)ndig)/i.test(sauber(r.name))) {
    return { firma: sauber(r.name).slice(0, 120), ort: sauber(r.ort) || null };
  }
  const i = b.impressum ?? {};
  if (i.status === "gelesen" && sauber(i.firmaName).length >= 2) return { firma: sauber(i.firmaName).slice(0, 120), ort: sauber(i.ort) || null };
  return null;
}

/** Ein Ort taugt für „die Muster GmbH in München“ — keine PLZ, keine Straße. Rein. */
function ortKurz(ort: string | null): string | null {
  const o = String(ort ?? "").replace(/^\d{4,5}\s+/, "").replace(/,.*$/, "").trim();
  return o && o.length <= 40 && !/\d/.test(o) ? o : null;
}

export type SelbstFundAusgang = { art: "fertig"; fund: SelbstFirmenFund } | { art: "warten"; grund: string };

/**
 * Der Firmen-Fund zu einer Anfrage. Ein einmal gebildeter Fund steht an der Anfrage (selbst_fund) — ein zweiter Lauf fragt die
 * KI nie erneut. `frage` nur für den Prüfstand. Wirft nie.
 */
export async function selbstFirmenFund(lage: LeadLage, jetzt: Date, opt: { lauf?: Lauf; frage?: SelbstKiFrage } = {}): Promise<SelbstFundAusgang> {
  const lauf = opt.lauf ?? sqlPool;
  await selbstSchema(lauf).catch(() => {});
  const [w] = (await lauf`SELECT selbst_fund FROM fiaon_lead_weg WHERE anfrage_id = ${lage.anfrageId}`.catch(() => [])) as any[];
  const gemerkt = jsonObjekt(w?.selbst_fund);
  if (gemerkt && "firma" in gemerkt) return { art: "fertig", fund: { firma: gemerkt.firma ?? null, ort: gemerkt.ort ?? null, satz: gemerkt.satz ?? null } };
  const [d] = (await lauf`
    SELECT basis, ki, ki_status FROM fiaon_lead_dossier WHERE anlass = 'anfrage' AND anlass_id = ${lage.anfrageId} ORDER BY id DESC LIMIT 1`.catch(() => [])) as any[];
  const seitEingang = (jetzt.getTime() - lage.eingangAm.getTime()) / 60_000;
  const kiStatus = String(d?.ki_status ?? "");
  // Der Check läuft noch (oder das Dossier ist noch nicht da)? Dann höchstens kiWarteMin ab Eingang warten.
  // Endstände des Dossier-Checks (fiaon-lead-dossier.ts verarbeiten/kiNachholen) — alles andere (folgt, laeuft, pausiert, deckel,
  // frist, fehler, anbieter …) kann noch ein Ergebnis bringen.
  const ENDE = ["fertig", "leer", "keine_firma", "aus", "entfallen", "gebremst"];
  const laeuft = !d || !d.basis || !ENDE.includes(kiStatus);
  if (laeuft && seitEingang < V.kiWarteMin) return { art: "warten", grund: `Firmen-Recherche läuft noch (${Math.round(seitEingang)} von ${V.kiWarteMin} Minuten)` };
  const basis = jsonObjekt(d?.basis);
  const f = firmaAusBasis(basis);
  let fund: SelbstFirmenFund = { firma: f?.firma ?? null, ort: ortKurz(f?.ort ?? null), satz: null };
  if (f && kiStatus === "fertig") {
    const fakten = faktenAusKi(jsonObjekt(d?.ki));
    if (fakten.length) {
      const a = await (opt.frage ?? kiNetz)(SELBST_KI_ANWEISUNG, selbstKiEingabe({ firma: f.firma, ort: fund.ort, fakten }));
      if (a.ok) {
        const satz = selbstSatzPruefen(jsonObjekt(a.text)?.satz);
        fund = { ...fund, satz };
        if (!satz) console.log(`[SELBST-PRUEFUNG] Anfrage #${lage.anfrageId}: KI-Satz verworfen (Prüfregeln) — Mail ohne ihn.`);
      } else {
        console.log(`[SELBST-PRUEFUNG] Anfrage #${lage.anfrageId}: kein KI-Satz (${a.grund}) — Mail ohne ihn.`);
      }
    }
  }
  await lauf`UPDATE fiaon_lead_weg SET selbst_fund = ${JSON.stringify({ ...fund, kiStatus, am: jetzt.toISOString() })}::jsonb, updated_at = NOW() WHERE anfrage_id = ${lage.anfrageId}`.catch(() => {});
  return { art: "fertig", fund };
}

// ═══════════════════════════════════════════════════════════════════════════
// 3. DIE PRÜF-MAIL (Text, Wand-Form, HTML)
// ═══════════════════════════════════════════════════════════════════════════
const WT = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
/** „Freitag, 25. Dezember“ aus einem Kalendertag (JJJJ-MM-TT, als Mittag UTC gelesen). Rein. */
export function tagLang(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return `${WT[d.getUTCDay()]}, ${d.getUTCDate()}. ${MON[d.getUTCMonth()]}`;
}

/** Die Prüf-Mail in der Form der Lead-Mails — für die Wand (leadMailPruefen) und den Klartext. Rein. */
export function selbstMailAlsLeadMail(m: SelbstMail): LeadMailText {
  return {
    art: "willkommen", sprache: "de", betreff: m.betreff, anrede: m.anrede,
    bloecke: [
      ...m.absaetze.map((t) => ({ art: "absatz" as const, text: t })),
      { art: "zeilen" as const, zeilen: m.daten.map((d) => `${d.label}: ${d.wert}`) },
      { art: "link" as const, text: `${m.knopf.text}:`, url: m.knopf.url, anzeige: m.knopf.url.replace(/^https?:\/\//, "") },
      { art: "absatz" as const, text: m.fussnote },
    ],
    gruss: "Herzliche Grüße",
    fussSatz: "Sie möchten keine weiteren Mails von mir? Eine kurze Antwort mit „keine Mails“ genügt.",
  };
}

/**
 * E-665 (Justin 30.12.2026: „eine super schöne E-Mail“): das eigene Gesicht der Prüf-Mail — Kopfband mit Vorgangsnummer, drei Stationen,
 * ein Knopf, Justins echte Unterschrift. Nur Tabellen und Farben im Tag (Gmail, Outlook, Apple Mail, dunkle Ansicht), keine Bilder: Nichts
 * muss nachgeladen werden, die Mail steht sofort.
 */
export async function selbstMailHtml(m: SelbstMail, absender: { signaturHtml: string; signaturText: string }, fussSatz: string, abmeldeLink: string | null = null): Promise<{ html: string; text: string }> {
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const { GLOBAL_ROLLEN } = await import("@shared/fiaon-global");
  const F = "font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;";
  const url = esc(m.knopf.url);
  const punkt = (z: "da" | "jetzt" | "offen") => z === "da"
    ? `<td width="28" height="28" align="center" valign="middle" bgcolor="#1d4ed8" style="width:28px;height:28px;border-radius:14px;background:#1d4ed8;color:#ffffff;${F}font-size:15px;line-height:28px;">&#10003;</td>`
    : `<td width="28" height="28" align="center" valign="middle" bgcolor="${z === "jetzt" ? "#e4efff" : "#ffffff"}" style="width:28px;height:28px;border-radius:14px;background:${z === "jetzt" ? "#e4efff" : "#ffffff"};border:1px solid ${z === "jetzt" ? "#288dfa" : "#cdd7e6"};box-sizing:border-box;${F}font-size:16px;line-height:26px;color:${z === "jetzt" ? "#1d4ed8" : "#cdd7e6"};">&#9679;</td>`;
  const stationen = m.stand.map((s, i) => `<tr>${punkt(s.zustand)}<td style="padding:${i ? "9px" : "2px"} 0 9px 14px;${F}font-size:16px;line-height:1.35;color:${s.zustand === "offen" ? "#56657f" : "#0b1c36"};"><span style="font-weight:${s.zustand === "jetzt" ? 600 : 500};">${esc(s.text)}</span><br><span style="font-size:14px;color:#56657f;">${esc(s.zusatz)}</span></td></tr>`).join("");
  const termin = /^(Lieber erst sprechen\?.*?: )(\S+)$/.exec(m.fussnote);
  const fussnote = termin ? `${esc(termin[1])}<a href="https://${esc(termin[2])}" style="color:#1d4ed8;text-decoration:underline;">${esc(termin[2])}</a>` : esc(m.fussnote);
  const absatz = (t: string) => `<p style="margin:0 0 16px;${F}font-size:16px;line-height:1.62;color:#25364f;">${esc(t)}</p>`;
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(m.betreff)}</title>
<style>@media (max-width:520px){.pm-innen{padding-left:22px!important;padding-right:22px!important}.pm-titel{font-size:29px!important}.pm-aussen{padding:0!important}.pm-karte{border-radius:0!important}}</style></head>
<body style="margin:0;padding:0;background:#eef3fb;-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#eef3fb;">${esc(m.preheader)}${"&#847;&zwnj;&nbsp;".repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef3fb" style="background:#eef3fb;"><tr><td class="pm-aussen" align="center" style="padding:32px 14px;">
<table role="presentation" class="pm-karte" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:600px;background:#ffffff;border-radius:22px;overflow:hidden;border-collapse:separate;">
<tr><td class="pm-innen" bgcolor="#12326e" style="padding:22px 40px 34px;background:#12326e;background-image:linear-gradient(150deg,#288dfa 0%,#1d4ed8 46%,#0b1c36 100%);">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="${F}font-size:16px;font-weight:600;color:#ffffff;">FIAON <span style="font-weight:300;">Global</span></td>${m.vorgang ? `<td align="right" style="${F}font-size:13px;color:#dbe8ff;">Vorgang ${esc(m.vorgang)}</td>` : ""}</tr></table>
<h1 class="pm-titel" style="margin:44px 0 0;${F}font-size:35px;line-height:1.14;font-weight:300;letter-spacing:-0.6px;color:#ffffff;">${esc(m.titel)}</h1></td></tr>
<tr><td class="pm-innen" style="padding:32px 40px 6px;">${absatz(m.anrede)}${m.absaetze.map(absatz).join("")}</td></tr>
<tr><td class="pm-innen" style="padding:6px 40px 4px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f5f9ff" style="background:#f5f9ff;border-radius:16px;"><tr><td style="padding:20px 22px 12px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0">${stationen}</table></td></tr></table></td></tr>
<tr><td class="pm-innen" align="center" style="padding:24px 40px 10px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#1d4ed8" style="border-radius:30px;background:#1d4ed8;background-image:linear-gradient(165deg,#2f86f6,#1d4ed8);"><a href="${url}" target="_blank" style="display:block;padding:19px 28px;${F}font-size:18px;line-height:1.2;font-weight:600;color:#ffffff;text-decoration:none;border-radius:30px;">${esc(m.knopf.text)}</a></td></tr></table></td></tr>
<tr><td class="pm-innen" style="padding:10px 40px 0;"><p style="margin:0;${F}font-size:14.5px;line-height:1.6;color:#56657f;">${fussnote}</p></td></tr>
<tr><td class="pm-innen" style="padding:28px 40px 34px;"><p style="margin:0 0 8px;${F}font-size:16px;line-height:1.6;color:#25364f;">Herzliche Grüße</p>${absender.signaturHtml}</td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;"><tr><td class="pm-innen" style="padding:20px 40px 30px;${F}font-size:12.5px;line-height:1.6;color:#64728a;">${esc(GLOBAL_ROLLEN.de.fiaon)}<br>${esc(fussSatz)}${abmeldeLink ? ` <a href="${esc(abmeldeLink)}" style="color:#64728a;text-decoration:underline;">Keine Erinnerungen mehr</a>` : ""}</td></tr></table>
</td></tr></table></body></html>`;
  const text = `${m.text}\n\nHerzliche Grüße\n${absender.signaturText}\n\n${fussSatz}${abmeldeLink ? `\nKeine Erinnerungen mehr: ${abmeldeLink}` : ""}`;
  return { html, text };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE WEICHE IN willkommenSenden
// ═══════════════════════════════════════════════════════════════════════════
export type SelbstWeg =
  | { art: "willkommen"; grund: string | null }
  | { art: "warten"; grund: string }
  | { art: "pruefung"; seite: SelbstSeite; mail: SelbstMail; fund: SelbstFirmenFund };

/** E-669: eine offene, noch reservierte Seite der Fassung C mit ihrem Kundenlink — sonst null. */
async function seiteZumAngebot(id: number, lauf: Lauf): Promise<(SelbstSeite & { name: string }) | null> {
  const { angebotTokenErzeugen } = await import("./fiaon-global-angebot");
  const [a] = (await lauf`SELECT id, angebot_ref, gueltig_bis, status, kunde FROM fiaon_global_angebote WHERE id = ${id} AND fassung LIKE 'IA-KAPITAL-%-C'`) as any[];
  const bis = a?.gueltig_bis ? new Date(a.gueltig_bis).toISOString().slice(0, 10) : "";
  if (!a || String(a.status) !== "offen" || bis < berlinToday()) return null;
  const k = typeof a.kunde === "string" ? JSON.parse(a.kunde) : a.kunde;
  return { id: Number(a.id), ref: String(a.angebot_ref), link: absoluteUrl(selbstSeitenPfad(angebotTokenErzeugen(String(a.angebot_ref), bis))), gueltigBis: bis, neu: false, name: [k?.vorname, k?.nachname].map((x) => String(x ?? "").trim()).filter(Boolean).join(" ") };
}

/**
 * Prüf-Mail statt Willkommen? Ruft willkommenSenden NACH allen Regeln (Stopp, Budget, Handmail, Tür) und VOR dem Versand.
 * „willkommen“ = die Willkommens-Mail wie bisher (Schalter aus, Lead passt nicht, Grund steht an der Anfrage). Wirft nie.
 */
export async function selbstWeg(lage: LeadLage, jetzt: Date, opt: { lauf?: Lauf; terminLink: string | null; ansprechperson: string | null; frage?: SelbstKiFrage; erzwingen?: boolean; ohneTagesgrenze?: boolean; angebotId?: number | null; telefonat?: string | null }): Promise<SelbstWeg> {
  const lauf = opt.lauf ?? sqlPool;
  try {
    if (!opt.erzwingen && !(await selbstPruefungAn(lauf))) return { art: "willkommen", grund: null };
    // E-669: Zu dieser Anfrage gibt es schon eine Seite aus dem Office — dieselbe Prüf-Mail, nur mit genau diesem Link.
    const vorhandene = opt.angebotId ? await seiteZumAngebot(opt.angebotId, lauf) : null;
    if (opt.angebotId && !vorhandene) return { art: "willkommen", grund: "Die Prüfungsseite ist nicht mehr offen" };
    const eig = vorhandene ? null : selbstPruefungEignung({ kanal: lage.kanal, sprache: lage.sprache, land: lage.land, name: lage.name, email: lage.email, antworten: lage.antworten, istTest: lage.istTest });
    if (eig && !eig.ja) { await selbstSchema(lauf).catch(() => {}); await grundMerken(lage.anfrageId, eig.grund, lauf); return { art: "willkommen", grund: eig.grund }; }
    // Erst der Fund (er kann warten lassen), dann die Seite — so entsteht keine Seite für eine Mail, die noch nicht gehen darf.
    const f = await selbstFirmenFund(lage, jetzt, { lauf, frage: opt.frage });
    if (f.art === "warten") return f;
    const s: SelbstSichern = eig?.ja ? await selbstSeiteSichern(lage, eig, lauf, { ohneTagesgrenze: opt.ohneTagesgrenze }) : { ok: true, seite: vorhandene! };
    if (!s.ok) return { art: "willkommen", grund: s.grund };
    const { leadAnredeZeile, vorhabenSatz, leadLand } = await import("@shared/fiaon-global-lead-texte");
    // Auf einer Seite aus dem Office steht der volle Name (im Formular oft nur der Nachname).
    const anredeName = leadAnredeZeile(vorhandene?.name || lage.name, "de").replace(/^Guten Tag\s*/, "").replace(/,\s*$/, "").trim();
    const bauen = (fund: SelbstFirmenFund) => selbstPruefMail({
      jetzt, anredeName, vorhabenSatz: vorhabenSatz(lage.antworten, "de", leadLand(lage.land)).satz, fund,
      link: s.seite.link, reserviertBisText: tagLang(s.seite.gueltigBis), terminLink: opt.terminLink, ansprechperson: opt.ansprechperson, vorgang: s.seite.ref,
      telefonat: opt.telefonat ?? null,
    });
    // Die Lead-Mail-Wand vorab: Hält sie den Satz der KI an, geht die Mail ohne ihn; hält sie die Mail selbst an, das Willkommen.
    const { leadMailPruefen } = await import("./fiaon-global-lead-post");
    let fund = f.fund;
    let mail = bauen(fund);
    let funde = await leadMailPruefen(selbstMailAlsLeadMail(mail));
    if (funde.length && fund.satz) {
      console.log(`[SELBST-PRUEFUNG] Anfrage #${lage.anfrageId}: Wand hält den KI-Satz an (${funde.join("; ")}) — ohne ihn.`);
      fund = { ...fund, satz: null };
      mail = bauen(fund);
      funde = await leadMailPruefen(selbstMailAlsLeadMail(mail));
    }
    // E-669: Heißt die Firma wie eine Internetadresse („….com“), hält die Wand sie für einen fremden Link — dann geht die Mail ohne den Firmennamen.
    if (funde.length && fund.firma) {
      console.log(`[SELBST-PRUEFUNG] Anfrage #${lage.anfrageId}: Wand hält den Firmennamen an (${funde.join("; ")}) — ohne ihn.`);
      fund = { firma: null, ort: null, satz: null } as SelbstFirmenFund;
      mail = bauen(fund);
      funde = await leadMailPruefen(selbstMailAlsLeadMail(mail));
    }
    if (funde.length) { await grundMerken(lage.anfrageId, `Wand: ${funde.join("; ")}`, lauf); return { art: "willkommen", grund: `Wand: ${funde.join("; ")}` }; }
    return { art: "pruefung", seite: s.seite, mail, fund };
  } catch (e) {
    const grund = `Störung im Selbst-Prüfungs-Weg: ${String((e as Error)?.message ?? e).slice(0, 160)}`;
    console.error(`[SELBST-PRUEFUNG] Anfrage #${lage.anfrageId}:`, grund);
    return { art: "willkommen", grund };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// N1/N2 MIT OFFENER PRÜFUNGSSEITE
// ═══════════════════════════════════════════════════════════════════════════
/** Die Erinnerung an die reservierte Prüfungsseite — oder null (dann der bisherige Nachfass). Wirft nie. */
export async function selbstNachfass(stufe: 1 | 2, lage: LeadLage, terminLink: string | null, jetzt: Date, ansprechperson: string | null): Promise<LeadMailText | null> {
  try {
    const s = lage.selbst;
    if (!s || s.status !== "offen" || !s.gueltigBis || s.gueltigBis < berlinToday()) return null;
    const { angebotTokenErzeugen } = await import("./fiaon-global-angebot");
    const { leadAnredeZeile } = await import("@shared/fiaon-global-lead-texte");
    const { selbstNachfassText } = await import("@shared/fiaon-lead-selbst-pruefung");
    const anredeName = leadAnredeZeile(lage.name, "de").replace(/^Guten Tag\s*/, "").replace(/,\s*$/, "").trim();
    return selbstNachfassText(stufe, {
      jetzt, anredeName, link: absoluteUrl(selbstSeitenPfad(angebotTokenErzeugen(s.ref, s.gueltigBis))),
      reserviertBisText: tagLang(s.gueltigBis), terminLink, ansprechperson,
    });
  } catch { return null; }
}

// ═══════════════════════════════════════════════════════════════════════════
// VORSCHAU (Chefbüro › Lead-Motor › Lead-Mails) — ein erfundener Musterlead, legt nichts an, sendet nichts
// ═══════════════════════════════════════════════════════════════════════════
export const SELBST_VORSCHAU_ARTEN = ["pruefmail", "pruefmail_ohne", "pruefmail_telefonat", "p1", "p2"] as const;
export type SelbstVorschauArt = (typeof SELBST_VORSCHAU_ARTEN)[number];
const MUSTER_LINK = "https://fiaon.com/business/angebot/FIAON-IA-CMUSTER.0.vorschau";
const MUSTER_TERMIN = "https://fiaon.com/g/Muster0001";
const MUSTER_FUND: SelbstFirmenFund = {
  firma: "Muster Maschinenbau GmbH", ort: "Augsburg",
  satz: "Mit Ihrem Schwerpunkt auf Präzisionsteilen für den Maschinenbau sind Sie genau die Art Unternehmen, mit der wir gern arbeiten.",
};

export async function selbstMailVorschau(art: SelbstVorschauArt, ansprechperson: string | null): Promise<{ betreff: string; html: string; text: string; funde: string[] }> {
  const jetzt = new Date();
  const bis = new Date(Date.parse(`${berlinToday()}T12:00:00Z`) + 7 * 864e5).toISOString().slice(0, 10);
  const { leadMailPruefen, leadMailHtml, leadMailText, gmailAbsenderFuerVorschau } = await import("./fiaon-global-lead-post");
  const sig = await gmailAbsenderFuerVorschau();
  if (art === "p1" || art === "p2") {
    const { selbstNachfassText } = await import("@shared/fiaon-lead-selbst-pruefung");
    const m = selbstNachfassText(art === "p1" ? 1 : 2, { jetzt, anredeName: "Herr Mustermann", link: MUSTER_LINK, reserviertBisText: tagLang(bis), terminLink: MUSTER_TERMIN, ansprechperson });
    return { betreff: m.betreff, html: await leadMailHtml(m, sig.signaturHtml), text: await leadMailText(m, sig.signaturText), funde: await leadMailPruefen(m) };
  }
  const mail = selbstPruefMail({
    jetzt, anredeName: "Herr Mustermann",
    vorhabenSatz: "Sie möchten so bald wie möglich den Weg zum Kapital gehen, auch für Ihr Unternehmen hier.",
    fund: art === "pruefmail" ? MUSTER_FUND : { firma: null, ort: null, satz: null },
    link: MUSTER_LINK, reserviertBisText: tagLang(bis), terminLink: MUSTER_TERMIN, ansprechperson, vorgang: "FIAON-IA-MUSTER",
    telefonat: art === "pruefmail_telefonat" ? "am 10. Dezember" : null,
  });
  const lm = selbstMailAlsLeadMail(mail);
  const r = await selbstMailHtml(mail, sig, lm.fussSatz);
  return { betreff: mail.betreff, html: r.html, text: r.text, funde: await leadMailPruefen(lm) };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE ZAHLEN (Chefbüro › Lead-Motor) — Leads → Seite bereit → geöffnet → gestartet → angenommen, je Zeitraum
// „gestartet“ = der Kunde hat „Prüfung starten“ geklickt (text_hash wird genau dann gesetzt, kapitalCEinreichen).
// „geöffnet“ = mindestens ein Aufruf, der weder intern noch ein Roboter war (fiaon_global_angebot_aufrufe).
// ═══════════════════════════════════════════════════════════════════════════
export interface SelbstZahlen { tage: number; leads: number; bereit: number; geoeffnet: number; gestartet: number; angenommen: number; ohne: { grund: string; anzahl: number }[] }
export async function selbstZahlen(tage: number = 7, lauf: Lauf = sqlPool): Promise<SelbstZahlen> {
  await selbstSchema(lauf).catch(() => {});
  const t = Math.max(1, Math.min(90, Math.round(tage)));
  const [z] = (await lauf`
    SELECT
      (SELECT COUNT(*)::int FROM fiaon_anfragen a WHERE a.art = 'global' AND NOT COALESCE(a.ist_test, FALSE) AND a.ip = 'meta-sofortformular'
          AND a.created_at > NOW() - ${t}::int * INTERVAL '1 day') AS leads,
      COUNT(*)::int AS bereit,
      COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM fiaon_global_angebot_aufrufe u WHERE u.angebot_id = g.id
          AND NOT COALESCE(u.intern, FALSE) AND NOT COALESCE(u.roboter, FALSE)))::int AS geoeffnet,
      COUNT(*) FILTER (WHERE g.text_hash IS NOT NULL)::int AS gestartet,
      COUNT(*) FILTER (WHERE g.status = 'angenommen')::int AS angenommen
      FROM fiaon_global_angebote g
     WHERE g.erstellt_von = ${SELBST_PRUEFUNG_WER} AND g.created_at > NOW() - ${t}::int * INTERVAL '1 day'`.catch(() => [{}])) as any[];
  const ohne = (await lauf`
    SELECT LEFT(selbst_grund, 80) AS grund, COUNT(*)::int AS anzahl FROM fiaon_lead_weg
     WHERE selbst_grund IS NOT NULL AND selbst_angebot_id IS NULL AND updated_at > NOW() - ${t}::int * INTERVAL '1 day'
     GROUP BY 1 ORDER BY 2 DESC LIMIT 6`.catch(() => [])) as any[];
  return {
    tage: t, leads: Number(z?.leads) || 0, bereit: Number(z?.bereit) || 0, geoeffnet: Number(z?.geoeffnet) || 0,
    gestartet: Number(z?.gestartet) || 0, angenommen: Number(z?.angenommen) || 0,
    ohne: ohne.map((r) => ({ grund: String(r.grund), anzahl: Number(r.anzahl) || 0 })),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// NACH „PRÜFUNG STARTEN“: FLORENTINES VORRANG-ANRUF (Justin 18.12.: „Florentine mit Vorrang“)
// kapitalCEingangNacharbeit ruft das bei jedem Eingang (und beim stündlichen Nachholen) — der Schlüssel der Aufgabe verhindert
// Doppelte. Nur für Seiten aus diesem Weg; Justins Prüf-Aufgabe und die Mail „Zur Prüfung“ bleiben, wie sie sind.
// ═══════════════════════════════════════════════════════════════════════════
export async function selbstNachEingang(angebotId: number, lauf: Lauf = sqlPool): Promise<{ aufgabe: boolean; grund: string | null }> {
  try {
    const [a] = (await lauf`SELECT id, angebot_ref, erstellt_von, person_id, kunde, status, schalter FROM fiaon_global_angebote WHERE id = ${angebotId}`.catch(() => [])) as any[];
    if (!a || String(a.erstellt_von ?? "") !== SELBST_PRUEFUNG_WER) return { aufgabe: false, grund: "keine Seite aus dem Lead-Weg" };
    if (String(a.status) !== "eingereicht") return { aufgabe: false, grund: `Status ${a.status}` };
    const ref = String(a.angebot_ref);
    const k = jsonObjekt(a.kunde) ?? {};
    const name = [k.vorname, k.nachname].map((x: unknown) => String(x ?? "").trim()).filter(Boolean).join(" ") || ref;
    await selbstSchema(lauf).catch(() => {});
    const [w] = (await lauf`SELECT anfrage_id, firma_id FROM fiaon_lead_weg WHERE selbst_angebot_id = ${angebotId} LIMIT 1`.catch(() => [])) as any[];
    const firmaId = w?.firma_id ? Number(w.firma_id) : null;
    const { globalKalenderPerson } = await import("./fiaon-lead-weg");
    const kp = await globalKalenderPerson(lauf).catch(() => null);
    const agentId = kp?.person && kp.modus !== "justin" ? Number(kp.person.id) : null;
    const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
    const heute = berlinToday();
    const erg = await auftragFuerKunden({
      personId: a.person_id != null ? Number(a.person_id) : null, ref: null,
      titel: `Vorrang-Anruf: ${name} hat die Prüfung selbst gestartet (${ref})`,
      text: [
        `${name} hat seine Prüfungsseite ${ref} selbst ausgefüllt, unterschrieben und „Prüfung starten“ geklickt (E-599, ohne vorheriges Gespräch).`,
        "Bitte heute mit Vorrang anrufen — bevor Justin annimmt: „Ihr Vorhaben ist bei uns in der Prüfung, ich habe noch zwei kurze Fragen.“",
        "Danach Ergebnis im Cockpit eintragen; Justin entscheidet im Chefbüro › Global-Aufträge (Annahme oder Ablehnung, binnen sieben Tagen).",
        k.telefon ? `Telefon: ${String(k.telefon)}` : "",
        `E-Mail: ${String(k.email ?? "")}`,
        ...(await import("./fiaon-pruef-daten")).pruefDatenText(a),
      ].filter(Boolean).join("\n"),
      faelligAm: heute, dringend: true, schluessel: `global:${ref}:vorrang-anruf`, bereich: "konten", quelle: "global", autorName: "FIAON Global",
      link: firmaId ? `/agent/firmen?firma=${firmaId}` : null,
      ...(agentId ? { agentId } : { anBetreiber: true }),
      anlageText: `Prüfung selbst gestartet — Vorrang-Anruf (E-599).`,
    });
    if (firmaId) {
      await lauf`
        INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
        SELECT ${firmaId}, NULL, ${SELBST_PRUEFUNG_WER}, 'global', 'pruefung_gestartet', ${`Prüfung selbst gestartet: ${ref} — Vorrang-Anruf ${kp?.person?.name ? `an ${kp.person.name}` : "angelegt"}.`}
         WHERE NOT EXISTS (SELECT 1 FROM fiaon_firmen_log WHERE firma_id = ${firmaId} AND ergebnis = 'pruefung_gestartet' AND notiz LIKE ${`%${ref}%`})`
        .catch((x) => console.error(`[SELBST-PRUEFUNG] Karte ${firmaId}: Verlauf:`, x));
    }
    return { aufgabe: !!erg?.id, grund: null };
  } catch (e) {
    console.error(`[SELBST-PRUEFUNG] Vorrang-Anruf zu Angebot ${angebotId}:`, e);
    return { aufgabe: false, grund: String((e as Error)?.message ?? e).slice(0, 160) };
  }
}
