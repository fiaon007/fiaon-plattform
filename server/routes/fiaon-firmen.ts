// ═══════════════════════════════════════════════════════════════════════════
// FIRMENKUNDEN — die B2B-Jagdstrecke (02.09.2026, Justins Nachtauftrag)
//
// DER AUFTRAG: Nikita ist seit heute fest an Bord (2.000 € + Provision) und
// setzt täglich ~50 Anrufe auf Unternehmen an. Jedes Unternehmen braucht
// Liquidität — Liquidität hängt an der Firmen-Bonität (Creditreform, SCHUFA
// B2B, KSV). Diese Strecke macht aus einer Firmenliste einen Selbstläufer:
// Liste rein → Tagesliste → Anruf mit Leitfaden → Ergebnis in einem Klick →
// Info-Mail/Antragslink → Wiedervorlage → Abschluss (bis 17.09.2026 über
// /business-antrag, seither über /business/start — siehe unten).
//
// BEWUSSTE GRENZEN:
//  · ADDITIV: Firmen-Leads sind KEINE fiaon_persons und KEINE fiaon_leads —
//    eigener Topf (fiaon_firmen_leads), damit die Privat-Maschine (Tier,
//    Verteilung, Mahnwesen) garantiert unberührt bleibt. Erst mit dem
//    Business-Antrag betritt die Firma den normalen Kundenweg.
//  · EHRLICH: Der Leitfaden (Client) behauptet KEINE Exklusiv-Verträge mit
//    Auskunfteien — die sind in Verhandlung, nicht unterschrieben.
//  · Info-Mail: höchstens EINE je Firma je 7 Tage, Versand über das
//    Dienstkonto (welcome@), Antwortweg = der anrufende Mitarbeiter.
//
// ── SEIT DEM 17.09.2026 VERKAUFT DIESE STRECKE FIAON GLOBAL (E-188) ────────
// Die vier Business-Abos sind eingestellt (shared/fiaon-pakete.ts). Das
// Cockpit bleibt, wie es ist — Liste, Ring, Ergebnis-Knöpfe —, aber was es
// SAGT und was es VERKAUFT, ist neu:
//   · Abschluss: die Pakete kommen aus verkaufbarePakete("global"), nicht mehr
//     aus einer harten Liste. Ein eingestelltes Paket ist nicht wählbar.
//     Global-Pakete sind EINMALPREISE — keine „erste Rate".
//   · Info-Mail und KI-Vorbereitung: Texte aus shared/fiaon-global-vertrieb.ts
//     (eine Stelle, von scripts/pruef-pakete.ts durch die Wortwand geschickt).
//     Keine Zusage zu Karte, Rahmen, Zins, Frist oder Bank; Steuer und Recht
//     nur über Steuerberater und Anwälte auf eigenes Mandat.
//   · Der Antragslink zeigt auf /business/start (shared/fiaon-global-wege.ts),
//     nicht mehr auf /business-antrag.
//
// ── 17.09.2026 (E-188): DER TOPF HAT EINEN EINGANG VON DER WEBSITE ─────────
// Bis heute kam eine Firma nur über „Liste einkleben" hierher. Wer auf
// /business ein Erstgespräch zu FIAON Global bucht oder um einen Anruf bittet,
// landet jetzt als Lead mit quelle „global" in DIESEM Topf — ganz oben in der
// Tagesliste der zuständigen Person (`globalLeadAufnehmen`). Was aus dem
// Gespräch wird, schreibt `globalLeadFortschreiben` in denselben Verlauf.
// Neu dafür: die Spalten person_id (der Firmenkontakt in fiaon_persons, an dem
// der Termin hängt), paketwunsch und global_am (wann sich das Unternehmen
// zuletzt SELBST gemeldet hat — die Liste zeigt es als Zusatz „FIAON Global"
// und ordnet es vor die Kaltakquise; `quelle` bleibt, was sie war).
//
// ── E-556 (08.12.2026): EIN PRODUKT STATT VIER PAKETE — VORHER → NACHHER ───
//   · „Abschluss am Telefon“ (POST /agent/firmen/:id/abschluss: Paket aus verkaufbarePakete("global"), Bestellung über
//     /api/fiaon/application, Auftragslink je Paket) → 410. Das Angebot fordert der Kunde im Honorarrechner an
//     (fiaon.com/business/start, Deutschland und Schweiz mit Kapital) oder Justin legt es persönlich an.
//   · Info-Mail: das Land aus Vorwahl und Mail-Endung (infoMailLand), die Gesprächsperson aus gespraechsLageLesen()
//     (infoMailGespraechMit) — vorher globalKalenderPerson()…name || „Justin Schwarzott“. Sperren, Bremsen, Absender,
//     Antwort-an und Protokoll wie vorher.
//   · KI-Vorbereitung: Feld „weg“ statt „paket“; ein Zwischenspeicher aus der Paket-Zeit wird neu gerechnet.
//   · Steuer und Recht (oben, E-188: „über Steuerberater und Anwälte auf eigenes Mandat“): Info-Mail und KI-Anweisung nennen
//     keine Partner-Fachleute mehr, bis Justin bestätigt, welche Partner unter Vertrag sind — zu Steuern nur S10.
//
// ── E-556 RUNDE 2 (08.12.2026 abends, nach der Gegenprüfung): VORHER → NACHHER ───
//   · Info-Mail, Land (T7): vorher nur Vorwahl und Mail-Endung der Karte → bei einem Lead zuerst das Land seiner Anfrage
//     (infoMailUrteil(...).land, dieselbe Lead-Lage wie W/N und die Feiertage), sonst infoMailLand(...).
//   · Info-Mail, Terminlink (T12): vorher ging an einen Lead ohne Terminlink still die Kaltakquise-Fassung mit Beträgen (Protokoll
//     und Meldung sagten „mit seinem Terminlink“) → 502, nichts gesendet.
//   · Info-Mail, Fassung (K6): die Antwort nennt sie (fassung), das Cockpit zeigt sie; nach „macht den Antrag“ (K20) bekommt ein
//     Lead aus Deutschland oder der Schweiz den Weg zum Angebot im Honorarrechner.
//   · KI-Vorbereitung (T4/K21, K5): vorher ohne Land und ohne „Lead oder Kaltakquise“ → eine Zeile mit beidem (vorbereitungKarteZeile).
//   · WhatsApp-Ja (K4): die Verlaufszeile sagt ehrlich, dass Mara erst schreibt, wenn die passende Vorlage bei Meta freigegeben ist.
//
// ── E-556 RUNDE 3 (09.12.2026, nach der zweiten Gegenprüfung): VORHER → NACHHER ───
//   · Info-Mail, Österreich (K2-1): vorher ging an eine Firma aus Österreich ohne Anfrage auch nach „nicht erreicht“ oder ganz ohne
//     Anruf die Kaltakquise-Fassung → 409, nichts gesendet (infoMailAtKalt). Nach einem erreichten Gespräch und an einen Lead bleibt
//     die Österreich-Fassung.
//   · Info-Mail, Weg zum Angebot (K2-8): vorher nach „macht den Antrag“ für jeden Lead aus Deutschland oder der Schweiz → nur, wenn
//     seine Formular-Antworten Kapital zeigen und weder ein Rahmen ab 1 Mio. US-$ noch eine bestehende US-Gesellschaft dagegen spricht.
//   · Land einer Anfrage (T2-8, K2-16): anfrageLand liest es genau wie die Lead-Lage (landWieLeadLage) und ist exportiert — die
//     Terminbestätigung, die Mail am Vortag und der Gründer-Termin nehmen es für den Satz über sein Vorhaben.
//
// ── E-578 (17.12.2026, Meeting 16.12.): DAS PERSÖNLICHE ANGEBOT AN DER KARTE — VORHER → NACHHER ───
//   · Vorher gab es an der Karte nur den Honorarrechner-Link (der Kunde fordert selbst an). Nachher legt die zuständige Person für
//     FIAON Global (oder die Leitung) mit POST /agent/firmen/:id/angebot ein persönliches Kapital-Angebot mit Prüfvorbehalt an und
//     bekommt den Link zurück — ohne Mail an den Kunden. Arbeit und Sperren: server/lib/fiaon-global-angebot-office.ts.
// ═══════════════════════════════════════════════════════════════════════════

import { Router, type Response } from "express";
import { sqlPool } from "../lib/db-pool";
import { requireAgent, type AgentRequest } from "./fiaon-agent";
import { gmailBereit } from "../lib/fiaon-gmail";
import {
  globalInfoMail, globalVorbereitungSystem, honorarrechnerUrl, infoMailGespraechMit, infoMailLand, infoMailKartenLand, infoMailNachJa,
  // E-556 Runde 5: die Österreich-Sperre als eine reine Funktion (wie im Cockpit), der Hinweis-Satz der KI-Vorbereitung.
  infoMailAtSperre, karteSelbstGemeldet, VB_AT_KALT,
  infoMailFassung, INFO_MAIL_FASSUNG_WORT, vorbereitungKarteZeile,
  // E-556 Runde 3: keine Kaltakquise-Mail nach Österreich (K2-1), der Weg zum Angebot nur mit Kapital (K2-8), das Land wie die Lead-Lage (T2-8).
  INFO_MAIL_AT_KALT, leadAngebotImHonorarrechner, landWieLeadLage,
} from "@shared/fiaon-global-vertrieb";
import type { SatzLand } from "@shared/fiaon-global-saetze";
import { leadLand } from "@shared/fiaon-global-lead-texte";
import { berlinToday, berlinPlusTage } from "../lib/fiaon-time";
import { firmenSucheLesen } from "@shared/fiaon-firmen-suche";
import { openaiFetch, istKiPause } from "../lib/fiaon-ki-pause";
// E-578: Raster, Vorschlag und Staaten für den Knopf „Persönliches Angebot erstellen“ (rein, dieselbe Quelle wie Server und Seite).
import { OFFICE_ANGEBOT_GUELTIG_TAGE, OFFICE_ANGEBOT_STAATEN, officeAngebotMaxUsd, officeAngebotStopps, officeAngebotVorschlag } from "@shared/fiaon-global-angebot-office";

const router = Router();

export const FIRMEN_TAGESZIEL = 50;

const ERGEBNISSE = new Set([
  "erreicht_interesse", "erreicht_termin", "erreicht_antrag",
  "erreicht_kein_interesse", "nicht_erreicht", "mailbox", "nummer_falsch",
]);

let bereit: Promise<void> | null = null;
function ensureFirmen(): Promise<void> {
  if (!bereit) {
    bereit = (async () => {
      await sqlPool`
        CREATE TABLE IF NOT EXISTS fiaon_firmen_leads (
          id SERIAL PRIMARY KEY,
          firma TEXT NOT NULL,
          ansprechpartner TEXT, telefon TEXT, email TEXT, website TEXT,
          ort TEXT, branche TEXT, notiz TEXT, quelle TEXT,
          status TEXT NOT NULL DEFAULT 'neu',
          zustaendig_agent_id INTEGER,
          wiedervorlage DATE,
          letzter_kontakt TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await sqlPool`CREATE INDEX IF NOT EXISTS fiaon_firmen_status_idx ON fiaon_firmen_leads (status, wiedervorlage)`;
      await sqlPool`
        CREATE TABLE IF NOT EXISTS fiaon_firmen_log (
          id SERIAL PRIMARY KEY,
          firma_id INTEGER NOT NULL,
          agent_id INTEGER, agent_name TEXT,
          art TEXT NOT NULL,
          ergebnis TEXT, notiz TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await sqlPool`CREATE INDEX IF NOT EXISTS fiaon_firmen_log_idx ON fiaon_firmen_log (firma_id, created_at DESC)`;
      await sqlPool`CREATE INDEX IF NOT EXISTS fiaon_firmen_log_tag_idx ON fiaon_firmen_log (agent_id, art, created_at DESC)`;
      // E-188: CREATE TABLE IF NOT EXISTS ergänzt keine Spalte — deshalb ALTER,
      // mit lock_timeout (Muster ensureAnfragenSpalten): Lieber nach 3 s
      // aufgeben und beim nächsten Aufruf neu versuchen, als sich hinter eine
      // lange Transaktion zu stellen und das Cockpit anzuhalten.
      await sqlPool.begin(async (tx: any) => {
        await tx`SET LOCAL lock_timeout = '3s'`;
        await tx`ALTER TABLE fiaon_firmen_leads
          ADD COLUMN IF NOT EXISTS person_id INTEGER,
          ADD COLUMN IF NOT EXISTS paketwunsch TEXT,
          ADD COLUMN IF NOT EXISTS global_am TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS rueckruf_um TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS rueckruf_erinnert_am TIMESTAMPTZ,
          -- E-611 (gleich Migration 145): wem der Rückruf gehört, und die geprüfte Website (Justins Anrufseite).
          ADD COLUMN IF NOT EXISTS rueckruf_agent_id INTEGER,
          ADD COLUMN IF NOT EXISTS website_stufe TEXT,
          ADD COLUMN IF NOT EXISTS website_quelle TEXT,
          ADD COLUMN IF NOT EXISTS website_am TIMESTAMPTZ`;
      });
      // E-611 (gleich Migration 145): Protokolle, die während des Umstiegs noch in der alten Schreibweise dazukamen.
      await sqlPool`UPDATE fiaon_firmen_log SET art = 'protokoll', ergebnis = NULL WHERE art = 'anruf' AND ergebnis = 'protokoll'`.catch(() => {});
      await sqlPool`CREATE INDEX IF NOT EXISTS fiaon_firmen_person_idx ON fiaon_firmen_leads (person_id) WHERE person_id IS NOT NULL`;
    })().catch((e) => { bereit = null; throw e; });
  }
  return bereit;
}

// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DER EINGANG VON DER WEBSITE (17.09.2026, E-188)
//
// Zwei Funktionen, beide von server/lib/fiaon-global-termin.ts gerufen:
//
//   globalLeadAufnehmen       Buchung oder Anfrage von /business: Lead finden
//                             (Person, E-Mail oder Firmenname) oder anlegen,
//                             nach oben in die Tagesliste, Zeile im Verlauf.
//   globalLeadFortschreiben   Gespräch geführt, nicht zustande gekommen,
//                             abgesagt: Status und Wiedervorlage nachziehen.
//
// „OBEN" HEISST HIER: Die Liste (GET /agent/firmen/liste) ordnet fällige
// Wiedervorlagen zuerst — und unter den fälligen die Unternehmen, die sich
// SELBST gemeldet haben (global_am), vor allem anderen. Ein Lead mit
// Wiedervorlage HEUTE steht deshalb ganz vorn — bis die zuständige Person ein
// Ergebnis klickt. Eine Wiedervorlage am Gesprächstag würde ihn bis dahin aus
// „Jetzt dran" ausblenden; genau das soll nicht passieren.
//
// Verlaufszeilen tragen art „global" und zählen NICHT auf den Anruf-Ring (der
// zählt art „anruf") — ein gebuchtes Gespräch ist kein geführter Anruf.
// ═══════════════════════════════════════════════════════════════════════════

export type GlobalLeadStatus = "termin" | "wiedervorlage" | "in_arbeit" | "kein_interesse";
export type GlobalLeadEreignis =
  | "termin_gebucht" | "anfrage" | "termin_abgesagt" | "gespraech_gefuehrt" | "gespraech_nicht_zustande"
  // E-458 Nr. 11 (29.10.2026): das verschobene Gespräch und die Mails davor/danach (fiaon-global-gespraech.ts).
  | "termin_verschoben" | "gespraech_mail";

function wiedervorlageTag(wann: "heute" | "morgen" | null): string | null {
  return wann === "heute" ? berlinToday() : wann === "morgen" ? berlinPlusTage(1) : null;
}

export async function globalLeadAufnehmen(ein: {
  firma: string; ansprechpartner: string; telefon: string; email: string;
  land?: string | null;
  /** Klartext, z. B. „Global Banking (4.999 €)". */
  paketwunsch?: string | null;
  personId?: number | null;
  zustaendigAgentId: number | null;
  status: GlobalLeadStatus;
  ereignis: GlobalLeadEreignis;
  /** Die Zeile für den Verlauf — was gebucht oder gewünscht wurde. */
  verlauf: string;
  /**
   * E-476 Scheibe 3: Die Firma ist schon bekannt (persönlicher Link, Zuordnung zur Anfrage, Cockpit-Knopf) — dann diese,
   * auch wenn der Lead beim Buchen eine andere Mail oder einen anderen Firmennamen tippt (sonst entstünde eine zweite Firma).
   */
  firmaId?: number | null;
  /**
   * E-692 (31.12.2026): Der Lead bekommt zuerst seine Prüfung per E-Mail oder WhatsApp, niemand muss anrufen. Eine neue Karte steht dann auf
   * „in Arbeit“ ohne Wiedervorlage; eine bekannte Karte behält Stand und Wiedervorlage (ein zugesagter Rückruf bleibt stehen) — nur ein
   * früheres „kein Interesse“ oder „Nummer falsch“ geht wieder auf, denn er hat sich eben selbst gemeldet.
   */
  ruhig?: boolean;
}): Promise<{ firmaId: number; neu: boolean }> {
  await ensureFirmen();
  const ruhig = ein.ruhig === true;
  const firma = ein.firma.trim().slice(0, 200);
  const email = ein.email.trim().toLowerCase();
  const personId = ein.personId ?? null;
  const heute = berlinToday();
  // Eine kurze Zeile für das Notizfeld der Anruf-Karte — dort liest die
  // zuständige Person zuerst. Das Ausführliche steht im Verlauf.
  const notizZeile = `FIAON Global (${heute.split("-").reverse().join(".")}): ${ein.verlauf}`.slice(0, 600);

  // Dubletten vermeiden: erst die bekannte Firma (E-476), dann die Person, dann die E-Mail, dann der Firmenname.
  // E-487 (09.11.2026): Der Firmenname zählt nur, wenn er wirklich einer ist (firmaBrauchbar, shared/fiaon-global-lead.ts).
  // Vorher landeten drei verschiedene Menschen mit „Selbständig“ im Firmenfeld auf EINER Karte — mit den Notizen des
  // ersten („Justin führt selbst — bitte nicht anrufen“) bei allen. Platzhalter („Selbständig“, „GmbH“, „privat“, der
  // eigene Name …) verbinden jetzt nur noch über Person oder E-Mail.
  // Dieselbe Mobilnummer (letzte 9 Ziffern) ist dieselbe Person — auch mit neuer Mail (vorher: zweite Karte).
  // E-487 Nachtrag (16.11.2026): Die Regel steht EINMAL — leadMerkmale (shared/fiaon-global-lead.ts) und karteZuMerkmalen
  // (server/lib/fiaon-lead-zuordnung.ts); dieselbe Abfrage nutzt die „Karte zur Anfrage“ (Lead-Weg, Takt, Dossier). Neu dabei:
  // eine Fantasienummer („0123456789“) und eine Mail ohne „@“ verbinden nie.
  const { leadMerkmale } = await import("@shared/fiaon-global-lead");
  const { karteZuMerkmalen } = await import("../lib/fiaon-lead-zuordnung");
  const merkmale = leadMerkmale({ personId, email: ein.email, telefon: ein.telefon, firma, name: ein.ansprechpartner });
  const [bekannt] = ein.firmaId ? ((await sqlPool`SELECT id FROM fiaon_firmen_leads WHERE id = ${ein.firmaId}`) as any[]) : [];
  const gefunden = bekannt ? Number(bekannt.id) : await karteZuMerkmalen(merkmale);
  const da = gefunden ? { id: gefunden } : null;

  let firmaId: number;
  if (da) {
    firmaId = Number(da.id);
    // Nur leere Felder füllen — was die zuständige Person am Telefon
    // nachgetragen hat, überschreibt kein Formular. Den Besitz behält, wer ihn
    // hat und arbeiten kann; ein inaktives oder gesperrtes Konto gibt ihn ab.
    await sqlPool`
      UPDATE fiaon_firmen_leads SET
        ansprechpartner = COALESCE(NULLIF(ansprechpartner, ''), ${ein.ansprechpartner || null}),
        telefon = COALESCE(NULLIF(telefon, ''), ${ein.telefon || null}),
        email = COALESCE(NULLIF(email, ''), ${email || null}),
        ort = COALESCE(NULLIF(ort, ''), ${ein.land || null}),
        person_id = COALESCE(person_id, ${personId}::int),
        paketwunsch = COALESCE(${ein.paketwunsch || null}, paketwunsch),
        quelle = CASE WHEN COALESCE(quelle, '') = '' THEN 'global' ELSE quelle END,
        global_am = NOW(),
        wiedervorlage = CASE WHEN NOT ${ruhig} THEN ${heute}::date WHEN status IN ('kein_interesse', 'ungueltig') THEN NULL ELSE wiedervorlage END,
        status = CASE WHEN NOT ${ruhig} OR status IS NULL OR status IN ('kein_interesse', 'ungueltig') THEN ${ein.status} ELSE status END,
        zustaendig_agent_id = CASE
          WHEN zustaendig_agent_id IS NULL THEN ${ein.zustaendigAgentId}::int
          WHEN EXISTS (SELECT 1 FROM fiaon_agents a
                        WHERE a.id = fiaon_firmen_leads.zustaendig_agent_id
                          AND a.active AND a.zugang_gesperrt_am IS NULL) THEN zustaendig_agent_id
          ELSE COALESCE(${ein.zustaendigAgentId}::int, zustaendig_agent_id) END,
        notiz = CONCAT_WS(E'\n', NULLIF(notiz, ''), ${notizZeile}::text),
        updated_at = NOW()
      WHERE id = ${firmaId}
    `;
  } else {
    const [neu] = (await sqlPool`
      INSERT INTO fiaon_firmen_leads
        (firma, ansprechpartner, telefon, email, ort, notiz, quelle, status,
         zustaendig_agent_id, wiedervorlage, person_id, paketwunsch, global_am)
      VALUES (${firma}, ${ein.ansprechpartner || null}, ${ein.telefon || null}, ${email || null},
              ${ein.land || null}, ${notizZeile}, 'global', ${ein.status},
              ${ein.zustaendigAgentId}::int, ${ruhig ? null : heute}::date, ${personId}::int, ${ein.paketwunsch || null}, NOW())
      RETURNING id
    `) as any[];
    firmaId = Number(neu.id);
  }

  await sqlPool`
    INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
    VALUES (${firmaId}, NULL, 'Website', 'global', ${ein.ereignis}, ${ein.verlauf.slice(0, 2000)})
  `;
  return { firmaId, neu: !da };
}

/**
 * Den Lead zu einem Firmenkontakt fortschreiben — nach dem Gespräch, nach
 * einer Absage. Findet nichts (der Lead wurde nie angelegt), passiert nichts:
 * Ein Termin darf nicht daran hängen bleiben, dass sein Lead fehlt.
 */
export async function globalLeadFortschreiben(ein: {
  personId: number;
  status: GlobalLeadStatus;
  wiedervorlage: "heute" | "morgen" | null;
  ereignis: GlobalLeadEreignis;
  verlauf: string;
  agent?: { id: number; name: string } | null;
  /** Hat ein Mensch mit dem Unternehmen gesprochen? Dann zählt es als Kontakt. */
  kontakt?: boolean;
}): Promise<{ firmaId: number | null }> {
  await ensureFirmen();
  const [lead] = (await sqlPool`
    SELECT id FROM fiaon_firmen_leads WHERE person_id = ${ein.personId} ORDER BY updated_at DESC LIMIT 1
  `) as any[];
  if (!lead) return { firmaId: null };
  const firmaId = Number(lead.id);
  await sqlPool`
    UPDATE fiaon_firmen_leads SET
      status = ${ein.status},
      wiedervorlage = ${wiedervorlageTag(ein.wiedervorlage)}::date,
      letzter_kontakt = CASE WHEN ${ein.kontakt === true} THEN NOW() ELSE letzter_kontakt END,
      updated_at = NOW()
    WHERE id = ${firmaId}
  `;
  await sqlPool`
    INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
    VALUES (${firmaId}, ${ein.agent?.id ?? null}, ${ein.agent?.name ?? "System"}, 'global',
            ${ein.ereignis}, ${ein.verlauf.slice(0, 2000)})
  `;
  return { firmaId };
}

// ═══════════════════════════════════════════════════════════════════════════
// E-476 Scheibe 5 (05.11.2026): EIN STAND JE LEAD
//
// VORHER (04.11.): Anfragen auf „neu“, Aufträge auf „offen“, eine Firma auf „termin“ ohne Termin — drei Wahrheiten.
// NACHHER: Der Stand steht im Firmen-Cockpit. Nach jedem Ereignis — Anruf-Ergebnis, Buchung, Cockpit-Knopf,
// Gesprächsergebnis, Absage — zieht globalLeadStandSetzen die Anfrage nach (abgeleitet aus Cockpit, Kalender und
// Anrufen: „termin“ nur mit Termin), und der Anruf-Auftrag schließt sich (erreicht, Termin, Abschluss), bleibt offen
// (nicht erreicht: Fälligkeit = Wiedervorlage) oder geht wieder auf (abgesagt, Justin hat ihn nicht erreicht).
// Die Regeln: shared/fiaon-lead-takt.ts, die Arbeit: server/lib/fiaon-lead-takt.ts. Nur für Business-Leads (eine offene
// Global-Anfrage) — Kaltakquise-Listen bleiben, wie sie sind (Gutachten 0, Mangel 9). Wirft nie.
// ═══════════════════════════════════════════════════════════════════════════
export async function globalLeadStandSetzen(ein: {
  firmaId?: number | null; anfrageId?: number | null; ereignis: import("@shared/fiaon-lead-takt").LeadStandEreignis;
  wer?: { id: number | null; name: string } | null; wiedervorlage?: string | null;
}): Promise<{ anfrageId: number | null; anfrageStatus: string | null; auftrag: string | null; geschlossen?: number[] }> {
  try {
    const { leadStandSetzen } = await import("../lib/fiaon-lead-takt");
    return await leadStandSetzen(ein);
  } catch (e) {
    console.error("[FIRMEN] Stand:", String(e).slice(0, 160));
    return { anfrageId: null, anfrageStatus: null, auftrag: null };
  }
}

// E-516: Gibt es die Lead-Mappe (fiaon_lead_gespraech + fiaon_lead_dossier)? Beide Tabellen entstehen erst mit dem
// Lead-Weg — fehlen sie (frische DB), sucht die Liste wie vorher ohne Mappe. „Da" wird gemerkt, „nicht da" nicht.
let mappeDaGemerkt = false;
async function leadMappeDa(): Promise<boolean> {
  if (mappeDaGemerkt) return true;
  try {
    const [r] = (await sqlPool`SELECT to_regclass('public.fiaon_lead_gespraech') IS NOT NULL AND to_regclass('public.fiaon_lead_dossier') IS NOT NULL AS da`) as any[];
    mappeDaGemerkt = !!r?.da;
  } catch { /* ohne Mappe */ }
  return mappeDaGemerkt;
}

/** E-516: der echte Firmenname aus der Anfrage (Lead-Mappe) für die Anruf-Karte — null ohne Mappe; wirft nie. */
async function mappeFirmaFuer(firmaId: number): Promise<string | null> {
  if (!(await leadMappeDa())) return null;
  const [m] = (await sqlPool`
    SELECT d.basis->'firma'->>'anzeige' AS anzeige
      FROM fiaon_lead_gespraech g
      JOIN fiaon_lead_dossier d ON (d.anlass = 'anfrage' AND d.anlass_id = g.anfrage_id) OR (d.anlass = 'termin' AND d.anlass_id = g.termin_id)
     WHERE g.firma_id = ${firmaId} AND COALESCE(d.basis->'firma'->>'anzeige', '') <> ''
     ORDER BY d.id DESC LIMIT 1`.catch(() => [])) as any[];
  return m?.anzeige ? String(m.anzeige) : null;
}

/** E-611: der Vorname der Person, der der eingetragene Rückruf gehört (Justins Anrufseite) — null = der zuständigen wie bisher; wirft nie. */
async function rueckrufVon(firma: { rueckruf_agent_id?: unknown }): Promise<string | null> {
  const id = Number(firma.rueckruf_agent_id) || 0;
  if (id <= 0) return null;
  const [a] = (await sqlPool`SELECT split_part(name, ' ', 1) AS vorname FROM fiaon_agents WHERE id = ${id}`.catch(() => [])) as any[];
  return a?.vorname ? String(a.vorname) : null;
}

const HEUTE_BERLIN = `(NOW() AT TIME ZONE 'Europe/Berlin')::date`;

// ── Die Tagesliste + Zähler ─────────────────────────────────────────────────
router.get("/agent/firmen/liste", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    await ensureFirmen();
    const me = req.agent!.id;
    const suche = firmenSucheLesen(req.query.q);
    const filter = String(req.query.filter || "arbeit");
    // E-516: Die Lead-Mappe kennt oft den echten Firmennamen (Karte „GmbH" → Mappe „Sonnenhof Muster GmbH").
    const mappe = await leadMappeDa();
    // E-580 (17.12.2026): Kontakt-Sperre „Nicht mehr kontaktieren“ — raus aus „Jetzt dran“, in den anderen Sichten mit Marke.
    // Fehlt die Tabelle und lässt sie sich nicht anlegen, läuft die Liste wie vorher (ohne Marke) — nie leer wegen der Sperre.
    const { kontaktSperreBereit, kontaktSperreSql } = await import("../lib/fiaon-kontakt-sperre");
    const sperreDa = await kontaktSperreBereit().then(() => true).catch((e) => { console.error("[FIRMEN] Kontakt-Sperre nicht lesbar:", String(e).slice(0, 160)); return false; });
    const gesperrtSql = sperreDa ? kontaktSperreSql({ firma: "f.id", person: "f.person_id", email: "f.email", telefon: "f.telefon" }) : "FALSE";
    // E-692 (31.12.2026), vorher → nachher: jeder neue Lead stand sofort in „Jetzt dran“ → zuerst die Prüfung: Wen E-Mail und WhatsApp gerade führen,
    // der steht nur unter „Meine“ und „Alle“ (Marke „Prüfung läuft“). Ein fälliger Rückruf und ein gebuchtes Gespräch gehen vor.
    const ruhig = await (await import("../lib/fiaon-lead-ohne-anruf")).ruhigeFirmen();
    const rueckrufFaellig = `(f.rueckruf_um IS NOT NULL AND (f.rueckruf_um AT TIME ZONE 'Europe/Berlin')::date <= ${HEUTE_BERLIN})`;

    // Arbeit = was JETZT dran ist: fällige Wiedervorlagen zuerst, dann Neues.
    // „Kein Interesse"/ungültig/Antrag sind raus; fremd zugeteilte auch.
    // E-188 (17.09.2026): Unter den Fälligen steht vorn, wer sich über
    // fiaon.com/business SELBST gemeldet hat (global_am) — ein Unternehmen, das
    // um ein Gespräch zu FIAON Global bittet, wartet nicht hinter der
    // Kaltakquise von letzter Woche.
    const zeilen = await sqlPool.unsafe(`
      SELECT f.*, x.mappe_firma, ${gesperrtSql} AS kontakt_gesperrt,
             (SELECT split_part(ra.name, ' ', 1) FROM fiaon_agents ra WHERE ra.id = f.rueckruf_agent_id) AS rueckruf_von,
             (SELECT COUNT(*)::int FROM fiaon_firmen_log l WHERE l.firma_id = f.id AND l.art = 'anruf') AS anrufe,
             (SELECT MAX(l.created_at) FROM fiaon_firmen_log l WHERE l.firma_id = f.id) AS letzte_bewegung,
             (f.id = ANY($5::int[])) AS pruefung_laeuft
      FROM fiaon_firmen_leads f
      LEFT JOIN fiaon_persons p ON p.id = f.person_id
      ${mappe ? `LEFT JOIN LATERAL (
        SELECT d.basis->'firma'->>'anzeige' AS mappe_firma
          FROM fiaon_lead_gespraech g
          JOIN fiaon_lead_dossier d ON (d.anlass = 'anfrage' AND d.anlass_id = g.anfrage_id) OR (d.anlass = 'termin' AND d.anlass_id = g.termin_id)
         WHERE g.firma_id = f.id AND COALESCE(d.basis->'firma'->>'anzeige', '') <> ''
         ORDER BY d.id DESC LIMIT 1) x ON TRUE` : `LEFT JOIN LATERAL (SELECT NULL::text AS mappe_firma) x ON TRUE`}
      -- ══════════════════════════════════════════════════════════════════════
      -- E-516 (16.11.2026, Florentine): DIE SUCHE FINDET AUCH NAMEN
      -- Hier stand die Nummer als Bedingung OHNE Mindestlänge: Bei „Muster"
      -- blieb keine Ziffer übrig → LIKE '%%' → JEDE Zeile passte, die
      -- Namenssuche filterte nichts. Jetzt: $4 (die Ziffern) ist '' unter drei
      -- Ziffern und wird dann gar nicht geprüft. Gesucht wird in Karte,
      -- verknüpfter Person und Lead-Mappe ($2 ist entschärft, shared/fiaon-firmen-suche.ts).
      -- ══════════════════════════════════════════════════════════════════════
      WHERE ($2 = '' OR f.firma ILIKE '%' || $2 || '%' OR COALESCE(f.ort,'') ILIKE '%' || $2 || '%'
             OR COALESCE(f.ansprechpartner,'') ILIKE '%' || $2 || '%'
             OR COALESCE(f.email,'') ILIKE '%' || $2 || '%'
             OR COALESCE(f.website,'') ILIKE '%' || $2 || '%'
             OR COALESCE(f.branche,'') ILIKE '%' || $2 || '%'
             OR TRIM(COALESCE(p.first_name,'') || ' ' || COALESCE(p.last_name,'')) ILIKE '%' || $2 || '%'
             OR COALESCE(p.company_name,'') ILIKE '%' || $2 || '%'
             OR COALESCE(p.contact_name,'') ILIKE '%' || $2 || '%'
             OR COALESCE(p.primary_email,'') ILIKE '%' || $2 || '%'
             OR COALESCE(x.mappe_firma,'') ILIKE '%' || $2 || '%'
             OR ($4 <> '' AND (
                  regexp_replace(COALESCE(f.telefon,''), '[^0-9]', '', 'g') LIKE '%' || $4 || '%'
               OR regexp_replace(COALESCE(p.primary_phone,''), '[^0-9]', '', 'g') LIKE '%' || $4 || '%')))
        -- E-516: Wer sucht, sucht in ALLEN Firmen — der Reiter gilt nur ohne Suchtext.
        AND CASE
          WHEN $2 <> '' THEN TRUE
          WHEN $3 = 'alle' THEN TRUE
          WHEN $3 = 'meine' THEN f.zustaendig_agent_id = $1
          ELSE ( -- arbeit
            f.status IN ('neu', 'in_arbeit', 'wiedervorlage', 'termin')
            AND (f.zustaendig_agent_id IS NULL OR f.zustaendig_agent_id = $1)
            AND (f.wiedervorlage IS NULL OR f.wiedervorlage <= ${HEUTE_BERLIN})
            AND NOT (f.id = ANY($5::int[]) AND f.status <> 'termin' AND NOT ${rueckrufFaellig})
            AND NOT ${gesperrtSql}
          )
        END
      ORDER BY (f.wiedervorlage IS NOT NULL AND f.wiedervorlage <= ${HEUTE_BERLIN}) DESC,
               -- E-487: eingetragene Rückrufe des Tages in ihrer Reihenfolge (die nächste Uhrzeit zuerst).
               (f.rueckruf_um IS NOT NULL AND (f.rueckruf_um AT TIME ZONE 'Europe/Berlin')::date <= ${HEUTE_BERLIN}) DESC,
               f.rueckruf_um ASC NULLS LAST,
               (f.global_am IS NOT NULL AND f.status IN ('termin', 'wiedervorlage')) DESC,
               f.status = 'termin' DESC, f.status = 'in_arbeit' DESC,
               f.created_at ASC
      LIMIT 80
    `, [me, suche.text, filter, suche.ziffern, ruhig]);

    const [z] = (await sqlPool`
      SELECT
        (SELECT COUNT(*)::int FROM fiaon_firmen_log
          WHERE agent_id = ${me} AND art = 'anruf'
            AND (created_at AT TIME ZONE 'Europe/Berlin')::date = (NOW() AT TIME ZONE 'Europe/Berlin')::date) AS anrufe_heute,
        (SELECT COUNT(*)::int FROM fiaon_firmen_log
          WHERE agent_id = ${me} AND ergebnis IN ('erreicht_antrag', 'erreicht_termin')
            AND created_at > date_trunc('week', NOW() AT TIME ZONE 'Europe/Berlin')) AS treffer_woche,
        (SELECT COUNT(*)::int FROM fiaon_firmen_leads WHERE status = 'neu') AS vorrat_neu,
        (SELECT COUNT(*)::int FROM fiaon_firmen_leads
          WHERE wiedervorlage IS NOT NULL AND wiedervorlage <= (NOW() AT TIME ZONE 'Europe/Berlin')::date
            AND status NOT IN ('kein_interesse', 'ungueltig', 'antrag')
            -- E-692: Wessen Prüfung läuft, der ist nicht fällig (außer ein zugesagter Rückruf) — dieselbe Regel wie in der Liste.
            AND NOT (id = ANY(${ruhig}::int[]) AND status <> 'termin'
                     AND NOT (rueckruf_um IS NOT NULL AND (rueckruf_um AT TIME ZONE 'Europe/Berlin')::date <= (NOW() AT TIME ZONE 'Europe/Berlin')::date))) AS faellig
    `) as any[];

    res.json({ ok: true, firmen: zeilen, zahlen: { ...z, ziel: FIRMEN_TAGESZIEL, in_pruefung: ruhig.length }, sucheAlle: suche.aktiv });
  } catch (err) {
    console.error("[FIRMEN] liste:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// ── Import: Liste einkleben (CSV/Tab/Semikolon, kopfzeilen-tolerant) ────────
router.post("/agent/firmen/import", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    await ensureFirmen();
    const text = String(req.body?.text || "").slice(0, 400_000);
    if (!text.trim()) return res.status(400).json({ ok: false, error: "Nichts zum Einlesen." });
    const quelle = String(req.body?.quelle || "").slice(0, 120) || `Import ${req.agent!.name}`;

    let neu = 0, doppelt = 0, leer = 0;
    for (const roh of text.split(/\r?\n/)) {
      const zeile = roh.trim();
      if (!zeile) continue;
      const teile = zeile.split(/\t|;|,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((t) => t.replace(/^"|"$/g, "").trim());
      const [firma, ansprechpartner, telefon, email, website, ort, branche] = teile;
      if (!firma || /^firma$/i.test(firma)) { leer += 1; continue; }
      const telNorm = (telefon || "").replace(/[^0-9+]/g, "");
      const [da] = (await sqlPool`
        SELECT id FROM fiaon_firmen_leads
        WHERE LOWER(firma) = ${firma.toLowerCase()}
          AND (regexp_replace(COALESCE(telefon, ''), '[^0-9+]', '', 'g') = ${telNorm}
               OR (COALESCE(email,'') <> '' AND LOWER(COALESCE(email,'')) = ${(email || "").toLowerCase()}))
        LIMIT 1
      `) as any[];
      if (da) { doppelt += 1; continue; }
      await sqlPool`
        INSERT INTO fiaon_firmen_leads (firma, ansprechpartner, telefon, email, website, ort, branche, quelle)
        VALUES (${firma.slice(0, 200)}, ${ansprechpartner || null}, ${telefon || null}, ${email || null},
                ${website || null}, ${ort || null}, ${branche || null}, ${quelle})
      `;
      neu += 1;
    }
    res.json({ ok: true, neu, doppelt, uebersprungen: leer });
  } catch (err) {
    console.error("[FIRMEN] import:", err);
    res.status(500).json({ ok: false, error: "Serverfehler beim Einlesen" });
  }
});

// ── E-487 (09.11.2026): DAS JA ZU WHATSAPP AM TELEFON ─────────────────────────
// Justin: „ALLES, sodass jeder neue Lead auch ne Mail, WhatsApp und co bekommt“. Die anrufende Person liest im Gespräch den
// Satz vor (GLOBAL_WA_TELEFON_SATZ) und hakt „Möchte auch per WhatsApp (am Telefon gefragt)“ — das Häkchen geht mit dem
// Ergebnis (felder.whatsapp_ja) bzw. mit „Termin bei Justin eintragen“ mit. Der Server merkt das Ja an der Nummer der Anfrage
// (Quelle „telefon:<Name>“, Zeit, Satz — telefonOptinMerken); die Begrüßung bzw. mit Termin die Terminnachricht schickt Maras
// Takt (8–20 Uhr, alle Sperren). Nur bei einem Business-Lead mit Anfrage und nur nach „Erreicht — Interesse“ oder „Termin
// vereinbart“ (TELEFON_JA_ERGEBNISSE, Nachbesserung: nicht nach „macht den Antrag“).
function whatsappJaGewaehlt(felder: unknown): boolean {
  const w = (felder && typeof felder === "object" ? (felder as Record<string, unknown>).whatsapp_ja : null);
  return w === true || w === "ja";
}

// E-487 Nachbesserung (Gutachten, 09.11.2026): `telefon` = die Nummer, die gerade gilt — bei „Termin bei Justin eintragen“ die
// im Dialog eingetragene (mit ihr ist gebucht, ggf. korrigiert), sonst die angerufene Nummer der Firma. „Macht den Antrag“
// zählt nicht (TELEFON_JA_ERGEBNISSE): dort schreibt Mara nicht, das Cockpit versprach es aber.
async function telefonJaMerken(ein: { firma: any; anfrageId: number | null; ergebnis: string; agent: { id: number; name: string }; telefon?: string | null }): Promise<{ gemerkt: boolean; grund: string | null }> {
  try {
    const mb = await import("../lib/fiaon-mara-business");
    if (!ein.anfrageId) return { gemerkt: false, grund: "Das WhatsApp-Ja gibt es nur bei einem Business-Lead mit Anfrage." };
    if (!(mb.TELEFON_JA_ERGEBNISSE as readonly string[]).includes(ein.ergebnis)) {
      return {
        gemerkt: false,
        grund: ein.ergebnis === "erreicht_antrag"
          ? "Bei „macht den Antrag“ schreibt Mara nicht auf WhatsApp — ihn führt die Info-Mail mit dem Link."
          : "Das WhatsApp-Ja zählt nur nach „Erreicht — Interesse“ oder „Termin vereinbart“.",
      };
    }
    const [sp] = (await sqlPool`SELECT text FROM fiaon_anfragen WHERE id = ${ein.anfrageId}`.catch(() => [])) as any[];
    const telefon = String(ein.telefon ?? "").trim() || (ein.firma.telefon ? String(ein.firma.telefon) : "");
    const r = await mb.telefonOptinMerken({
      anfrageId: ein.anfrageId, firmaId: Number(ein.firma.id), telefon: telefon || null, wer: ein.agent.name,
      englisch: /^Sprache:\s*Englisch/m.test(String(sp?.text ?? "")),
    });
    if (r.ok) {
      // E-556 Runde 2 (Fund K4), vorher → nachher: „Mara schreibt ihm auf WhatsApp (8–20 Uhr).“ → mit der Bedingung, die der Takt
      // wirklich hat: Begrüßung und Terminbestätigung sind feste Vorlagen — führt die Gesprächsperson, gehen sie erst mit den neuen
      // …_v2-Vorlagen, sobald Meta sie freigibt (server/lib/fiaon-mara-business.ts, gespraechsVorlage).
      await sqlPool`
        INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
        VALUES (${Number(ein.firma.id)}, ${ein.agent.id}, ${ein.agent.name}, 'global', 'whatsapp_ja',
                ${`Ja zu WhatsApp — am Telefon gefragt von ${ein.agent.name} (Satz vorgelesen). Mara schreibt ihm auf WhatsApp (8–20 Uhr), sobald Mara Business und ihr Takt an sind und Meta die passende Vorlage freigegeben hat.`})`.catch(() => {});
    }
    return { gemerkt: r.ok, grund: r.grund };
  } catch (e) {
    console.error("[FIRMEN] WhatsApp-Ja am Telefon:", String((e as Error)?.message ?? e).slice(0, 160));
    return { gemerkt: false, grund: "Das Ja konnte gerade nicht gespeichert werden — bitte noch einmal." };
  }
}

// ── Anruf-Ergebnis: EIN Klick hält alles fest ───────────────────────────────
// E-554 (08.12.2026): Der Rumpf steht in firmaAnrufSpeichern — so nimmt auch das Ergebnis an einem offenen Angebot
// (/agent/global-angebote, server/lib/fiaon-global-backoffice.ts) GENAU diesen Weg, wenn das Angebot einer Karte
// zugeordnet ist. Dann zählt der Anruf (art='anruf'), und die Karte taucht nicht als „nie angerufen“ wieder auf.
export type FirmaSpeichernErg = { ok: true; [k: string]: unknown } | { ok: false; status: number; error: string; feld?: string; [k: string]: unknown };
/**
 * E-611 (21.12.2026): Optionen für Justins Anrufseite (/chef/s/global-anrufen). Ohne Optionen gilt Wort für Wort der Weg der
 * Mitarbeiter — der Raum Firmen und die Seite „Offene Angebote“ rufen die Funktion ohne sie auf.
 */
export interface FirmaAnrufOptionen {
  /** Keine „nicht erreicht“-WhatsApp auslösen (auch wenn der Schalter an ist) — Justin entscheidet selbst, wann geschrieben wird. */
  ohneWhatsApp?: boolean;
  /** Wem ein neu eingetragener Rückruf gehört: Diese Person bekommt die Erinnerung (rueckrufErinnern). Ohne = die zuständige. */
  rueckrufAgentId?: number | null;
  /** Einen Lead ohne Zuständigen nicht dem Anrufer zuschreiben. */
  ohneBesitz?: boolean;
  /** false = keine Pflicht-Notiz ab 40 Zeichen: Die Schnellwahl geht sofort, das Protokoll trägt die KI nach. */
  notizPflicht?: boolean;
  /**
   * „Nicht erreicht“ und „Mailbox“ lassen den Stand der Karte sonst stehen. Gilt der nicht mehr — ein Nein oder „falsche Nummer“, das gerade berichtigt
   * wird oder über das eine neue Nachricht hinweggegangen ist, ein Termin, der längst vorbei ist —, geht die Karte zurück auf Wiedervorlage. Sonst
   * stünde der Lead weiter unter „Kein Interesse“ und käme nie wieder dran.
   */
  wiederOeffnen?: boolean;
}
/**
 * E-611: Steht an der Karte ein KÜNFTIGER Rückruf, der einer anderen Person gehört? Mit Uhrzeit (rueckruf_um) oder nur mit Tag — dann
 * ist die Wiedervorlage selbst der Rückruf; das ist sie nur, wenn der jüngste Anruf ihn vereinbart hat („Rückruf vereinbart: …“).
 */
export interface FremderRueckruf { tag: string; um: string | null; agentId: number }
export async function fremderRueckrufLesen(firma: any, agentId: number, vonAnrufseite: boolean): Promise<FremderRueckruf | null> {
  const eingetragen = Number(firma.rueckruf_agent_id) || 0;
  const um = firma.rueckruf_um ? new Date(firma.rueckruf_um) : null;
  let tag: string;
  let gehoert = eingetragen;
  if (um) {
    if (um.getTime() <= Date.now()) return null;
    tag = berlinToday(um);
    if (!gehoert && vonAnrufseite) gehoert = Number(firma.zustaendig_agent_id) || 0;
  } else {
    if (firma.status !== "wiedervorlage" || !firma.wiedervorlage || (!eingetragen && !vonAnrufseite)) return null;
    // DATE kommt als Mitternacht UTC — in Berlin derselbe Tag.
    tag = berlinToday(new Date(firma.wiedervorlage));
    if (tag <= berlinToday()) return null;
    if (!gehoert) {
      const [l] = (await sqlPool`
        SELECT agent_id, notiz FROM fiaon_firmen_log WHERE firma_id = ${firma.id} AND art = 'anruf' ORDER BY created_at DESC, id DESC LIMIT 1`.catch(() => [])) as any[];
      if (/Rückruf vereinbart:/.test(String(l?.notiz ?? ""))) gehoert = Number(l.agent_id) || 0;
    }
  }
  return gehoert > 0 && gehoert !== Number(agentId) ? { tag, um: um ? um.toISOString() : null, agentId: gehoert } : null;
}

/**
 * E-611: An die Karte passt nur EIN Rückruf. Ersetzt Justin den eines Kollegen, bekommt der keine Erinnerung mehr — deshalb steht es im Verlauf der
 * Karte, mit dem alten und dem neuen Tag. Wirft nie: Die Zeile ist ein Hinweis, der Rückruf selbst steht schon.
 */
export async function rueckrufErsetztVermerken(firmaId: number, alt: FremderRueckruf, neu: { tag: string; zeit: string | null }, agent: { id: number; name: string }): Promise<void> {
  const [k] = (await sqlPool`SELECT name FROM fiaon_agents WHERE id = ${alt.agentId}`.catch(() => [])) as any[];
  const vor = (n: unknown) => String(n ?? "").trim().split(/\s+/)[0] || "das Team";
  const wann = (tag: string, uhr: string | null) => `am ${tag.slice(8, 10)}.${tag.slice(5, 7)}.${uhr ? ` um ${uhr} Uhr` : ""}`;
  const altUhr = alt.um ? new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(alt.um)).filter((p) => p.type === "hour" || p.type === "minute").map((p) => p.value).join(":") : null;
  await sqlPool`
    INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, notiz)
    VALUES (${firmaId}, ${agent.id}, ${agent.name}, 'notiz', ${`Rückruf übernommen. Vorher: ${vor(k?.name)} ${wann(alt.tag, altUhr)}. Jetzt: ${vor(agent.name)} ${wann(neu.tag, neu.zeit)}.`})`
    .catch((e) => console.error("[FIRMEN] Rückruf übernommen:", String((e as Error)?.message ?? e).slice(0, 160)));
}

export async function firmaAnrufSpeichern(id: number, body: Record<string, any>, agent: { id: number; name: string }, opts?: FirmaAnrufOptionen): Promise<FirmaSpeichernErg> {
  await ensureFirmen();
  const ergebnis = String(body?.ergebnis || "");
  if (!ERGEBNISSE.has(ergebnis)) return { ok: false, status: 400, error: "Unbekanntes Ergebnis" };
  let notiz = String(body?.notiz || "").slice(0, 2000) || null;
  const [firma] = (await sqlPool`SELECT * FROM fiaon_firmen_leads WHERE id = ${id}`) as any[];
  if (!firma) return { ok: false, status: 404, error: "Firma nicht gefunden" };

  // ── E-476 Scheibe 5: Business-Lead? Dann Pflicht-Notiz bei „erreicht“ und „Termin“ nur mit Termin ───────────────
  // Nur für Firmen mit offener Global-Anfrage oder Quelle „global“ (Gutachten 0, Mangel 9) — Kaltakquise wie bisher.
  const takt = await import("../lib/fiaon-lead-takt");
  await takt.leadTaktBereit();
  const lead = await takt.istBusinessLead(firma).catch(() => ({ lead: false, anfrageId: null }));
  let erzaehlt: string | null = null;
  if (lead.lead) {
    const { anrufNotizPruefen, TERMIN_OHNE_KALENDER } = await import("@shared/fiaon-lead-takt");
    const { ERZAEHLT_MIN } = await import("@shared/fiaon-lead-weg");
    const ohnePflicht = opts?.notizPflicht === false;
    const p = anrufNotizPruefen({ ergebnis, istLead: !ohnePflicht, text: body?.notiz, felder: body?.felder, einschaetzung: body?.einschaetzung });
    if (!p.ok) return { ok: false, status: 400, error: p.error, feld: p.feld };
    if (ergebnis === "erreicht_termin" && !(await takt.terminGebuchtFuerFirma(id))) {
      return { ok: false, status: 400, error: TERMIN_OHNE_KALENDER, feld: "termin", ohneTermin: true };
    }
    notiz = p.text;
    // E-611: Ohne Pflicht-Notiz ist ein kurzer Vermerk („ruft Freitag zurück“) nicht „was er selbst erzählt hat“ — erst ab der Länge,
    // die sonst Pflicht wäre.
    erzaehlt = ohnePflicht ? (/^erreicht_/.test(ergebnis) && (p.text?.length ?? 0) >= ERZAEHLT_MIN ? p.text : null) : p.erzaehlt;
  }

  // E-487 (09.11.2026): Rückruf selbst eintragen — Tag (heute bis 120 Tage) und auf Wunsch Uhrzeit, nur bei „Erreicht —
  // Interesse“, „Nicht erreicht“, „Mailbox“ (shared/fiaon-lead-takt.ts). Vorher nahm die Route jeden Text als Datum.
  const { rueckrufLesen, rueckrufSatz, RUECKRUF_ERGEBNISSE } = await import("@shared/fiaon-lead-takt");
  const rr = rueckrufLesen(body?.wiedervorlage, body?.rueckrufZeit, berlinToday());
  if (rr.fehler) return { ok: false, status: 400, error: rr.fehler, feld: "rueckruf" };
  const eigenerRueckruf = rr.tag && (RUECKRUF_ERGEBNISSE as readonly string[]).includes(ergebnis) ? { tag: rr.tag, zeit: rr.zeit } : null;
  if (eigenerRueckruf) notiz = [notiz, rueckrufSatz(eigenerRueckruf.tag, eigenerRueckruf.zeit)].filter(Boolean).join(" — ").slice(0, 2000);

  // ── E-611: DER RÜCKRUF EINER ANDEREN PERSON BLEIBT ─────────────────────────────────────────────────────────────
  // Vorher löschte JEDES Ergebnis ohne neuen Rückruf den eingetragenen: Justins „nicht erreicht“ wischte die Zusage „Daniel ruft
  // Freitag um zehn an“ weg — und umgekehrt. Ein künftiger Rückruf bleibt jetzt stehen, wenn er jemand anderem gehört. Wem er
  // gehört, steht in rueckruf_agent_id. Ist das leer (alle Rückrufe der Mitarbeiter), gehört er der zuständigen Person — das zählt nur
  // gegenüber Justins Anrufseite (opts); unter den Mitarbeitern bleibt es, wie es war: das nächste Ergebnis räumt ihn auf.
  const fremd = await fremderRueckrufLesen(firma, agent.id, !!opts);
  const rueckrufBleibt = !!fremd && !eigenerRueckruf;
  // Bleibt er und ist der Lead noch offen, bleibt auch sein Tag die Wiedervorlage — sonst stünde der Lead schon morgen wieder oben.
  const bleibtTag = rueckrufBleibt && (RUECKRUF_ERGEBNISSE as readonly string[]).includes(ergebnis) ? fremd!.tag : null;

  // Wiedervorlage: Termin/Interesse → morgen; nicht erreicht → +2 Tage
  // (Staffel per Anrufzahl wäre die nächste Scheibe); Mailbox → +1. Ein eingetragener Rückruf geht vor.
  const wv = eigenerRueckruf ? eigenerRueckruf.tag
    : bleibtTag ? bleibtTag
    : ergebnis === "nicht_erreicht" ? "+2"
    : ergebnis === "mailbox" ? "+1"
    : ergebnis === "erreicht_interesse" ? "+1"
    : null;
  const status =
    ergebnis === "erreicht_antrag" ? "antrag"
    : ergebnis === "erreicht_termin" ? "termin"
    : ergebnis === "erreicht_kein_interesse" ? "kein_interesse"
    : ergebnis === "nummer_falsch" ? "ungueltig"
    : eigenerRueckruf || (bleibtTag && ["neu", "in_arbeit", "wiedervorlage"].includes(String(firma.status))) || (opts?.wiederOeffnen && (ergebnis === "nicht_erreicht" || ergebnis === "mailbox")) ? "wiedervorlage"
    : ergebnis === "erreicht_interesse" ? "in_arbeit"
    : firma.status === "neu" ? "in_arbeit" : firma.status;

  await sqlPool.unsafe(`
    UPDATE fiaon_firmen_leads SET
      status = $2,
      zustaendig_agent_id = COALESCE(zustaendig_agent_id, $3::int),
      letzter_kontakt = NOW(),
      wiedervorlage = CASE
        WHEN $4::text IS NULL THEN NULL
        WHEN $4 = '+1' THEN ${HEUTE_BERLIN} + 1
        WHEN $4 = '+2' THEN ${HEUTE_BERLIN} + 2
        ELSE $4::date END,
      notiz = CASE WHEN $5::text IS NULL THEN notiz ELSE CONCAT_WS(E'\n', NULLIF(notiz, ''), $5) END,
      rueckruf_um = CASE WHEN $8::boolean THEN rueckruf_um
                         WHEN $6::text IS NULL OR $7::text IS NULL THEN NULL
                         ELSE (($6::date + $7::time) AT TIME ZONE 'Europe/Berlin') END,
      rueckruf_agent_id = CASE WHEN $8::boolean THEN COALESCE(rueckruf_agent_id, $9::int) ELSE $9::int END,
      rueckruf_erinnert_am = CASE WHEN $8::boolean THEN rueckruf_erinnert_am ELSE NULL END,
      updated_at = NOW()
    WHERE id = $1
  `, [id, status, opts?.ohneBesitz ? null : agent.id, wv, notiz, eigenerRueckruf?.tag ?? null, eigenerRueckruf?.zeit ?? null,
    rueckrufBleibt,
    // Bleibt ein Rückruf nur mit Tag stehen, wird vermerkt, wem er gehört — der jüngste Anruf (gleich dieser hier) sagt es dann nicht mehr.
    rueckrufBleibt ? (fremd!.um ? null : fremd!.agentId) : eigenerRueckruf ? (Number(opts?.rueckrufAgentId) || null) : null]);
  const [logZeile] = (await sqlPool`
    INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
    VALUES (${id}, ${agent.id}, ${agent.name}, 'anruf', ${ergebnis}, ${notiz})
    RETURNING id
  `) as any[];
  // E-611: Justin ersetzt den Rückruf eines Kollegen — das steht im Verlauf, sonst wartet der Kollege auf eine Erinnerung, die nicht mehr kommt.
  if (opts && fremd && eigenerRueckruf) await rueckrufErsetztVermerken(id, fremd, eigenerRueckruf, agent);
  // E-476 Scheibe 5: Was er selbst erzählt hat, steht in „Termin steht“ und in der Anruf-Karte an Justin — und der EINE
  // Stand zieht nach (Anfrage, Anruf-Auftrag, Rückruf der Vertretung).
  let stand: { anfrageStatus: string | null; auftrag: string | null; geschlossen?: number[] } | null = null;
  if (lead.lead) {
    if (erzaehlt) {
      const { erzaehltVermerken } = await import("../lib/fiaon-lead-weg");
      await erzaehltVermerken(id, erzaehlt, { id: agent.id, name: agent.name });
    }
    const wvTag = wv === "+1" ? berlinPlusTage(1) : wv === "+2" ? berlinPlusTage(2) : wv && /^\d{4}-\d{2}-\d{2}$/.test(wv) ? wv : null;
    stand = await globalLeadStandSetzen({ firmaId: id, anfrageId: lead.anfrageId, ereignis: `anruf:${ergebnis}` as any, wer: { id: agent.id, name: agent.name }, wiedervorlage: wvTag });
  }

  // E-487 (09.11.2026, Justin: „ALLES … WhatsApp“): das Ja am Telefon (felder.whatsapp_ja) — nur bei einem Business-Lead mit
  // Anfrage und nur nach einem erreichten Gespräch (telefonJaMerken).
  const whatsapp = whatsappJaGewaehlt(body?.felder)
    ? await telefonJaMerken({ firma, anfrageId: lead.lead ? lead.anfrageId : null, ergebnis, agent: { id: agent.id, name: agent.name } })
    : null;
  // E-580 Punkt 3 (17.12.2026, Meeting 16.12.): „Nicht erreicht“/„Mailbox“ → einmal die freigegebene WhatsApp „nicht erreicht“ mit seinem
  // Link für eine neue Zeit — nur mit Schalter (Standard aus), Ja zu WhatsApp, 8–20 Uhr, höchstens 1× in 24 h, nie bei Kontakt-Sperre
  // (Regel: shared/fiaon-wa-anruf-nicht-erreicht.ts). Wirft nie; die Seite wartet höchstens 8 Sekunden.
  const { WA_ANRUF_NE_ERGEBNISSE } = await import("@shared/fiaon-wa-anruf-nicht-erreicht");
  const waNichtErreicht = !opts?.ohneWhatsApp && (WA_ANRUF_NE_ERGEBNISSE as readonly string[]).includes(ergebnis)
    ? await import("../lib/fiaon-mara-business")
      .then((m) => m.waNachAnrufNichtErreichtKurz({ firmaId: id, telefon: firma.telefon ?? null, personId: firma.person_id ?? null, anlass: "firmen", wer: agent.name }))
      .catch(() => null)
    : null;
  // E-611: Die Anrufseite bekommt dazu die Kennung der Anruf-Zeile (sie hängt ihr Gespräch daran — nie zwei Anrufe für eines) und was
  // mit dem künftigen Rückruf einer anderen Person geschah (`bleibt: false` = durch den neuen ersetzt).
  if (opts) {
    return {
      ok: true, status, lead: lead.lead, stand, whatsapp, waNichtErreicht, logId: logZeile?.id != null ? Number(logZeile.id) : null,
      ...(fremd ? { fremderRueckruf: { ...fremd, bleibt: rueckrufBleibt } } : {}),
    };
  }
  return { ok: true, status, lead: lead.lead, stand, whatsapp, waNichtErreicht };
}

router.post("/agent/firmen/:id/anruf", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const erg = await firmaAnrufSpeichern(Number(req.params.id), req.body ?? {}, { id: req.agent!.id, name: req.agent!.name });
    if (!erg.ok) { const { ok: _o, status: code, ...rest } = erg; return res.status(code).json({ ok: false, ...rest }); }
    res.json(erg);
  } catch (err) {
    console.error("[FIRMEN] anruf:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// ── Die Info-Mail nach dem Gespräch — persönlich, ehrlich, mit Antragsweg ──
router.post("/agent/firmen/:id/mail", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    await ensureFirmen();
    const id = Number(req.params.id);
    const [firma] = (await sqlPool`SELECT * FROM fiaon_firmen_leads WHERE id = ${id}`) as any[];
    if (!firma) return res.status(404).json({ ok: false, error: "Firma nicht gefunden" });
    if (!firma.email || !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(String(firma.email).trim())) {
      return res.status(400).json({ ok: false, error: "Keine gültige E-Mail-Adresse an der Firma." });
    }
    if (!gmailBereit()) return res.status(502).json({ ok: false, error: "Mail-Anbindung nicht bereit." });
    // E-580: „Nicht mehr kontaktieren“ — keine Info-Mail (die Karte zeigt die Marke mit dem Grund).
    const { kontaktSperreZurKarte } = await import("../lib/fiaon-kontakt-sperre");
    const sperre = await kontaktSperreZurKarte(id).catch(() => null);
    if (sperre) return res.status(409).json({ ok: false, error: `Nicht mehr kontaktieren: ${sperre.satz}. Keine Info-Mail.` });
    // Frequenzbremse (02.09.): auch B2B zählt ins Empfänger-Budget.
    const { darfAnEmpfaenger } = await import("../lib/fiaon-mail-frequenz");
    const frequenz = await darfAnEmpfaenger(String(firma.email).trim(), "firmen_info");
    if (!frequenz.ok) return res.status(429).json({ ok: false, error: `Frequenzbremse: ${frequenz.grund || "Empfänger-Budget erschöpft"}` });
    const [schon] = (await sqlPool`
      SELECT id FROM fiaon_firmen_log
      WHERE firma_id = ${id} AND art = 'mail' AND created_at > NOW() - INTERVAL '7 days' LIMIT 1
    `) as any[];
    if (schon) return res.status(409).json({ ok: false, error: "Diese Firma hat in den letzten 7 Tagen schon eine Info-Mail bekommen." });

    // ── E-476 Scheibe 4 (05.11.2026): die Regeln für Business-Leads und die Fassung nach dem letzten Anruf ──────────
    // Ein Global-Lead (offene Anfrage): nie bei einem Termin (die Bestätigung hat er), nach „nicht erreicht“ übernimmt
    // Justins Nachfass (N1), das Mail-Budget gilt; vor dem Erstgespräch (E-556, vorher „vor Justins Gespräch“ — es führt die
    // Gesprächsperson) ohne Preisliste, mit seinem persönlichen Link.
    // Kaltakquise ohne Anfrage: wie bisher, nur ohne Institut-Satz und mit dem Einstieg passend zum Anruf.
    const [letzter] = (await sqlPool`
      SELECT ergebnis FROM fiaon_firmen_log WHERE firma_id = ${id} AND art = 'anruf' ORDER BY created_at DESC LIMIT 1`) as any[];
    const lp = await import("../lib/fiaon-global-lead-post");
    // E-556 Runde 5 (Gegenprüfung 4, Technik-Fund 5): mit der Kennung der Karte — dieselbe Anfrage wie die Stand-Leiste im Cockpit.
    const urteil = await lp.infoMailUrteil({ id, email: firma.email ?? null, telefon: firma.telefon ?? null }, letzter?.ergebnis ? String(letzter.ergebnis) : null);
    if (urteil.sperre) return res.status(409).json({ ok: false, error: urteil.sperre });
    // E-556 Runde 2 (Fund T12), vorher → nachher: Ein Lead ohne Terminlink (leadCodeSichern gescheitert) bekam still die
    // Kaltakquise-Fassung mit Beträgen, Protokoll und Cockpit sagten „mit seinem Terminlink“. Nachher: nichts senden, 502.
    if (urteil.lead && !urteil.link) return res.status(502).json({ ok: false, error: "Der Terminlink konnte nicht erzeugt werden — bitte noch einmal versuchen." });

    // E-188: Der Text steht in shared/fiaon-global-vertrieb.ts — durch die Wortwand geprüft (scripts/pruef-pakete.ts).
    // E-556 (08.12.2026), vorher → nachher: vorher Pakete mit Katalogpreis und gespraechMit = globalKalenderPerson()…name
    // || „Justin Schwarzott“ (bei einer Störung stand Justin in der Mail, auch wenn er nicht führt). Nachher das eine Produkt
    // mit festen Sätzen; wer das Erstgespräch führt, kommt aus gespraechsLageLesen() — dieselbe Quelle wie Kalender,
    // Terminlink und Willkommens-Mail: „unser Gründer Justin Schwarzott“ | „<Name> aus unserem Team“ | „ein Mitglied unseres
    // Teams“. Unbekanntes Land = die vorsichtige Fassung wie für Österreich.
    // Runde 2 (Fund T7), vorher → nachher: das Land nur aus Vorwahl und Mail-Endung der Karte → bei einem Lead zuerst das Land
    // seiner Anfrage (urteil.land: Spalte der Anfrage → Vorwahl → Mail-Endung, wie W/N und die Feiertage), sonst die Karte.
    // Runde 2 (Fund K20): war sein letzter Anruf „macht den Antrag“, nennt die Lead-Fassung (Deutschland, Schweiz) den Weg zum Angebot.
    const istLeadFassung = urteil.lead && !!urteil.link;
    // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 2): Österreich gewinnt immer — sagt es die Anfrage ODER die Karte (Vorwahl,
    // Mail-Endung), gilt Österreich (infoMailKartenLand; vorher „urteil.land ?? infoMailLand(…)“: ein „DE“ der Anfrage schlug +43).
    const land = infoMailKartenLand(urteil.land, firma.telefon, firma.email);
    // E-556 Runde 3 (Fund K2-1), vorher → nachher: Eine Firma aus Österreich OHNE Anfrage bekam nach „nicht erreicht“ oder ganz ohne
    // Anruf die Kaltakquise-Fassung — eine kalte Werbe-Mail nach Österreich (Justin 29.10.2026, E-458: Österreich nicht kalt). Nachher
    // geht dann nichts hinaus (409). Nach einem Gespräch mit seinem Ja und an einen Lead bleibt die Österreich-Fassung.
    // Runde 4 (Gegenprüfung 3, Fund 3 und Technik-Fund 3), vorher → nachher: (a) „erreicht“ war JEDES „Erreicht — …“, auch „kein
    // Interesse“ → nur noch sein Ja (infoMailNachJa). (b) „Lead“ war hier nur die offene Anfrage zu Mail oder Nummer (60 Tage),
    // während Stand-Leiste und KI-Vorbereitung auch die Verknüpfung der Karte und die Quelle „global“ zählen — dieselbe Firma hieß
    // dort „Business-Lead“ und bekam hier 409 → jetzt dieselbe Regel (istBusinessLead), nur für die Sperre; die Fassung bleibt.
    // Runde 5 (Gegenprüfung 4, Technik-Funde 3 und 5), vorher → nachher: Vorher ein eigener Schritt mit istBusinessLead und
    // `.catch(() => false)`. Nachher EINE reine Funktion mit denselben Eingaben wie das Cockpit: Lead = die Anfrage zur Karte
    // (urteil.lead, über anfrageZurFirma) oder die Karte ist selbst als Global-Lead markiert — ohne Datenbank-Abzweig.
    if (infoMailAtSperre({ land, anfrageLead: urteil.lead, selbstGemeldet: karteSelbstGemeldet(firma), ergebnis: letzter?.ergebnis })) {
      return res.status(409).json({ ok: false, error: INFO_MAIL_AT_KALT });
    }
    const gespraechMit = istLeadFassung ? infoMailGespraechMit(await lp.gespraechsLageLesen()) : "";
    const fassung = infoMailFassung(land);
    // E-556 Runde 3 (Fund K2-8), vorher → nachher: `angebot` galt nach „macht den Antrag“ für JEDEN Lead aus Deutschland oder der
    // Schweiz — auch ohne Kapital, ab 1 Mio. US-$ oder mit bestehender US-Gesellschaft (dort gilt der persönliche Weg). Nachher nur,
    // wenn seine Formular-Antworten dazu passen (dieselben Antworten wie in der Terminbestätigung, nur Lesen); sonst bleibt
    // „Ihr Honorar sehen Sie vorab …“, und den Weg legt die Gesprächsperson im Erstgespräch fest.
    const angebot = istLeadFassung && String(letzter?.ergebnis ?? "") === "erreicht_antrag" && (land === "DE" || land === "CH")
      ? leadAngebotImHonorarrechner(await lp.antwortenDerAnfrage(urteil.anfrageId).catch(() => []))
      : false;
    const { betreff, text } = globalInfoMail({
      ansprechpartner: firma.ansprechpartner, firma: String(firma.firma), agentName: req.agent!.name,
      art: urteil.art, land, lead: istLeadFassung ? { link: urteil.link!, gespraechMit, angebot } : null,
    });
    // E-476 Nachbesserung (Gutachten Sicherheit, Mangel 5): die Lead-Fassung geht nie mit einem Bank-Satz hinaus (E-468) —
    // die Wand prüft den fertigen Text; ein Fund ist ein Fehler im Code, kein Versand.
    if (istLeadFassung) {
      const { radarBankVorbehalt } = await import("@shared/fiaon-radar");
      const bank = radarBankVorbehalt(text);
      if (bank) return res.status(409).json({ ok: false, error: `Die Info-Mail enthält einen Bank-Satz („${bank.slice(0, 80)}“) — sie geht so nicht hinaus. Bitte melden.` });
    }

    // E-476 Scheibe 4 (Entscheidung 2A): im Business-Rahmen — Absendername „FIAON Global“. Nachbesserung (Gutachten Betreiber,
    // Mangel 11): Antworten an Justin (js@) nur bei einem Business-Lead (dort liest sie der Antwort-Leser); bei Kaltakquise an
    // die Firmenadresse der sendenden Person (Visitenkarte), sonst welcome@ wie bisher.
    const an = String(firma.email).trim();
    const { visitenkarteFuerAgent } = await import("@shared/fiaon-visitenkarte");
    const karte = visitenkarteFuerAgent(req.agent!.id);
    const antwortAn = urteil.lead ? { email: "js@fiaon.com", name: "Justin Schwarzott" }
      : karte?.email && /^[a-z0-9._%+-]+@fiaon\.com$/i.test(karte.email) ? { email: karte.email.toLowerCase(), name: karte.name }
        : { email: "welcome@fiaon.com", name: "FIAON Global" };
    // Nachbesserung (Gutachten Sicherheit, Mangel 4): jedes Zeichen unschädlich (auch „"“), klickbar nur fiaon.com-Adressen.
    const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const html = `<div dir="ltr">${text.split("\n").map((z) => `<div>${esc(z)
      .replace(/(https:\/\/(?:www\.)?fiaon\.com(?:\/[^\s<&]*)?)/g, (u) => `<a href="${u}">${u}</a>`) || "<br>"}</div>`).join("")}</div>`;
    const { neueMailSendenMitFaden } = await import("../lib/fiaon-gmail");
    await neueMailSendenMitFaden("welcome@fiaon.com", { vonName: "FIAON Global", an, betreff, text, html, antwortAn });
    await sqlPool`
      INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, notiz)
      VALUES (${id}, ${req.agent!.id}, ${req.agent!.name}, 'mail',
              ${`Info-Mail ${urteil.art === "erreicht" ? "nach dem Gespräch" : urteil.art === "nicht_erreicht" ? "nach „nicht erreicht“" : ""} (FIAON Global, ${INFO_MAIL_FASSUNG_WORT[fassung]}, Antworten an ${urteil.lead ? "Justin" : antwortAn.email})${urteil.lead ? " — ohne Preisliste, mit seinem Terminlink" : ""} versendet`})
    `;
    await sqlPool`UPDATE fiaon_firmen_leads SET updated_at = NOW(), zustaendig_agent_id = COALESCE(zustaendig_agent_id, ${req.agent!.id}) WHERE id = ${id}`;
    // Im Versandprotokoll (Budget, Frequenzbremse) — und beim Global-Lead endet Justins Nachfass (eine Stimme, kein Doppel).
    if (urteil.anfrageId) await lp.infoMailVermerken(urteil.anfrageId, an, betreff).catch(() => {});
    else {
      const { mailProtokoll } = await import("../lib/fiaon-mail-log");
      await mailProtokoll({ event: "global_info", empfaenger: an, status: "versandt", ausgeloestVon: req.agent!.name, ausgeloestAgentId: req.agent!.id, payload: { versandweg: "google", postfach: "welcome@fiaon.com", firma_id: id } });
    }
    // E-556: antwortAn nur zur Anzeige — das Cockpit sagte bei Kaltakquise „Antworten gehen an Justin“, die Route setzt aber
    // die Firmenadresse der sendenden Person (sonst welcome@). An der Antwort-an-Regel selbst ändert sich nichts.
    // Runde 2 (Fund K6): dazu die Fassung (DE, CH, AT, ANDERES oder „vorsichtig“) — das Cockpit nennt sie in der Meldung.
    res.json({ ok: true, lead: urteil.lead, antwortAn: antwortAn.email, fassung });
  } catch (err: any) {
    console.error("[FIRMEN] mail:", err);
    res.status(502).json({ ok: false, error: String(err?.message || err).slice(0, 200) });
  }
});

// ── E-188: Vom Termin zur Firma ─────────────────────────────────────────────
// Ein Erstgespräch zu FIAON Global hängt im Kalender an einer PERSON (dem
// Firmenkontakt). Die Arbeit dazu liegt aber hier, im Firmen-Cockpit. Kalender
// und Startseite springen deshalb auf /agent/firmen?person=… — und diese Route
// findet die Firma dazu. Sie MUSS vor „/agent/firmen/:id" stehen, sonst liest
// Express „zu-person" als Kennung.
router.get("/agent/firmen/zu-person/:personId", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    await ensureFirmen();
    const personId = Number(req.params.personId);
    if (!Number.isInteger(personId) || personId <= 0) return res.status(400).json({ ok: false, error: "Ungültige Kennung" });
    const [firma] = (await sqlPool`
      SELECT * FROM fiaon_firmen_leads WHERE person_id = ${personId} ORDER BY updated_at DESC LIMIT 1
    `) as any[];
    if (!firma) return res.status(404).json({ ok: false, error: "Zu diesem Kontakt gibt es keine Firma im Cockpit." });
    const verlauf = (await sqlPool`
      SELECT art, ergebnis, notiz, agent_name, created_at
      FROM fiaon_firmen_log WHERE firma_id = ${firma.id}
      ORDER BY created_at DESC LIMIT 40
    `) as any[];
    // E-579: dazu der Kopf der Akte (Angebot, nächster Rückruf, letztes Gespräch) — parallel zur Stand-Leiste, wirft nie.
    const [lead, kopf] = await Promise.all([leadStandFuerKarte(Number(firma.id), req), akteKopfFuer(firma, req)]);
    res.json({ ok: true, firma: { ...firma, mappe_firma: await mappeFirmaFuer(Number(firma.id)), rueckruf_von: await rueckrufVon(firma) }, verlauf, lead, kopf });
  } catch (err) {
    console.error("[FIRMEN] zu-person:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// ── Details + Verlauf ───────────────────────────────────────────────────────
router.get("/agent/firmen/:id", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    await ensureFirmen();
    const [firma] = (await sqlPool`SELECT * FROM fiaon_firmen_leads WHERE id = ${Number(req.params.id)}`) as any[];
    if (!firma) return res.status(404).json({ ok: false, error: "Firma nicht gefunden" });
    const verlauf = (await sqlPool`
      SELECT art, ergebnis, notiz, agent_name, created_at
      FROM fiaon_firmen_log WHERE firma_id = ${firma.id}
      ORDER BY created_at DESC LIMIT 40
    `) as any[];
    // E-579: dazu der Kopf der Akte (Angebot, nächster Rückruf, letztes Gespräch) — parallel zur Stand-Leiste, wirft nie.
    const [lead, kopf] = await Promise.all([leadStandFuerKarte(Number(firma.id), req), akteKopfFuer(firma, req)]);
    res.json({ ok: true, firma: { ...firma, mappe_firma: await mappeFirmaFuer(Number(firma.id)), rueckruf_von: await rueckrufVon(firma) }, verlauf, lead, kopf });
  } catch (err) {
    console.error("[FIRMEN] detail:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * E-579 (17.12.2026, Team-Treffen 14./16.12.): der Kopf der Akte — Angebot (Status, gültig bis, Link), nächster Rückruf (wann,
 * wer) und letztes Gespräch (Ergebnis, Notiz). Nur Lesen (server/lib/fiaon-akte-kopf.ts). Den Link zum Angebot gibt es nur für die
 * Leitung und die zuständige Person (dieselbe Regel wie die Seite „Offene Angebote“, startIch → darfAngebote). Wirft nie.
 */
async function akteKopfFuer(firma: any, req: AgentRequest): Promise<unknown> {
  try {
    const [{ akteKopfFuerKarte }, { startIch }, { readChef }, { hasAdminCode }] = await Promise.all([
      import("../lib/fiaon-akte-kopf"), import("../lib/fiaon-global-start"), import("./fiaon-chef-zugang"), import("./fiaon-admin-zugang"),
    ]);
    // Wie die Office-Routen von FIAON Global: In der Ansichts-Sitzung zählen Chef-Token und Verwaltungs-Code nicht.
    const ansicht = !!req.agent?.ansicht;
    const ich = await startIch({ agentId: Number(req.agent!.id), rolle: req.agent?.rolle, chef: !ansicht && !!readChef(req), adminCode: !ansicht && hasAdminCode(req) })
      .catch(() => ({ darfAngebote: false }));
    return await akteKopfFuerKarte(firma, { darfAngebote: ich.darfAngebote });
  } catch (err) {
    console.error("[FIRMEN] Kopf der Akte:", String(err).slice(0, 200));
    return null;
  }
}

/**
 * E-476 Scheibe 5: die Stand-Leiste eines Business-Leads (null = Kaltakquise) — und „geöffnet“ für Daniels Takt (zählt als
 * Reaktion wie ein geöffneter Auftrag; nicht Justin, nicht die Nur-Ansicht). Wirft nie.
 */
async function leadStandFuerKarte(firmaId: number, req: AgentRequest): Promise<unknown> {
  try {
    const takt = await import("../lib/fiaon-lead-takt");
    await takt.leadTaktBereit();
    void takt.geoeffnetMerken(firmaId, req.agent ? { id: req.agent.id, name: req.agent.name, ansicht: !!req.agent.ansicht } : null);
    const stand = await takt.leadStandAnsicht(firmaId);
    // E-556 Runde 2 (Fund T7): dazu das Land seiner Anfrage — das Cockpit zeigt den Länder-Hinweis („Angebot gemeinsam öffnen“,
    // „Honorarrechner-Link kopieren“) damit nach demselben Land wie die Info-Mail (vorher nur Vorwahl und Mail-Endung der Karte).
    return stand ? { ...stand, land: await anfrageLand(stand.anfrageId) } : stand;
  } catch { return null; }
}

/**
 * E-556 Runde 2 (Fund T7): das Land einer Anfrage in derselben Reihenfolge wie die Lead-Lage (leadLageLesen: Spalte der Anfrage mit
 * zwei Buchstaben → Vorwahl → Mail-Endung), als DE, AT, CH, ANDERES oder null (nichts erkennbar). EINE Abfrage über die Kennung
 * statt der ganzen Lead-Lage — die Karte öffnet sich bei jedem Anruf. Nur Lesen, wirft nie.
 * E-556 Runde 3 (09.12.2026, Funde T2-8 und K2-16), vorher → nachher: Vorher „Spalte, sonst infoMailLand“ — eine Nummer mit
 * unbekannter Auslandsvorwahl ergab „ANDERES“, während die Lead-Lage (und damit W, N und die Info-Mail) dann die Mail-Endung nimmt.
 * Nachher rechnet landWieLeadLage genau wie die Lead-Lage. Exportiert: Die Terminbestätigung (globalTerminBuchen), die Bestätigung
 * nach dem Verschieben und die Mail am Vortag (fiaon-global-gespraech.ts) und der Gründer-Termin nehmen dasselbe Land für den Satz
 * über sein Vorhaben — ohne Tabellen-Anweisung (die Buchung wartet auf nichts Neues), null = unbekannt = so vorsichtig wie Österreich.
 */
export async function anfrageLand(anfrageId: number): Promise<SatzLand | null> {
  try {
    const [a] = (await sqlPool`SELECT land, telefon, email FROM fiaon_anfragen WHERE id = ${anfrageId}`) as any[];
    return a ? landWieLeadLage(a) : null;
  } catch { return null; }
}

/**
 * E-556 Runde 3 (Fund T2-8): das Land zu einem Global-Gespräch — hängt eine Anfrage am Termin (fiaon_lead_gespraech), deren Land
 * (anfrageLand, wie die Lead-Lage); sonst Vorwahl und Mail-Endung des Kontakts in derselben Reihenfolge. null = nichts erkennbar =
 * so vorsichtig wie Österreich (Bauplan Regel 3). Für die Bestätigung nach dem Verschieben und die Mail am Vortag. Nur Lesen, wirft nie.
 */
export async function gespraechLand(terminId: number, kontakt: { telefon?: unknown; email?: unknown } | null | undefined): Promise<SatzLand | null> {
  try {
    const [g] = (await sqlPool`SELECT anfrage_id FROM fiaon_lead_gespraech WHERE termin_id = ${terminId} AND anfrage_id IS NOT NULL`) as any[];
    if (g?.anfrage_id) return await anfrageLand(Number(g.anfrage_id));
  } catch { /* ohne die Tabelle (alter Prüfstand): der Kontakt */ }
  return landWieLeadLage({ telefon: kontakt?.telefon, email: kontakt?.email });
}

// ═══════════════════════════════════════════════════════════════════════════
// E-476 Scheibe 3 (05.11.2026, Entscheidung 1A): „TERMIN BEI JUSTIN EINTRAGEN“
// Daniel ruft den Lead sofort an und trägt ihn im Gespräch bei Justin ein — mit einem Klick, in Justins freien Zeiten
// (dieselben Regeln wie der Kalender auf fiaon.com: Lead-Deckel, Gesamtdeckel, Überschneidung). Pflicht ist, was der
// Lead selbst erzählt hat (zwei, drei Sätze) und die Einschätzung heiß/warm/kalt — Justin liest es in „Termin steht“
// und in der Anruf-Karte. Danach: Bestätigung an den Lead (FIAON-Global-Rahmen, Sie-Form), Daniels Auftrag zu, D2 an
// Justin. Der persönliche Terminlink des Leads (falls er angefragt hat) steht zum Kopieren dabei (z. B. für WhatsApp).
// E-556 (08.12.2026): Name und Routen bleiben (Team-Leitfaden, Server-Erinnerungen), aber seit 08.12. führt die
// Gesprächsperson (Chefbüro „Gespräche führt“) das Erstgespräch: globalAngebotLaden liest ihre freien Zeiten
// (globalKalenderPerson). Führt Justin selbst, bekommt er „Termin steht“ (D2); sonst bekommt sie das Erstgespräch als
// Aufgabe mit Mail (globalTerminBuchen).
// ═══════════════════════════════════════════════════════════════════════════
router.get("/agent/firmen/:id/justin-zeiten", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    await ensureFirmen();
    res.setHeader("Cache-Control", "private, no-store");
    const [firma] = (await sqlPool`SELECT id, email, telefon FROM fiaon_firmen_leads WHERE id = ${Number(req.params.id)}`) as any[];
    if (!firma) return res.status(404).json({ ok: false, error: "Firma nicht gefunden" });
    const { globalAngebotLaden } = await import("../lib/fiaon-global-termin");
    const a = await globalAngebotLaden();
    // ALLE freien Zeiten (nicht die gestreute Auswahl der Website) — Daniel nimmt die, die dem Lead passt.
    const jeTag = new Map<string, string[]>();
    for (const f of a.ergebnis.frei) { if (!jeTag.has(f.tag)) jeTag.set(f.tag, []); jeTag.get(f.tag)!.push(f.zeit); }
    const lw = await import("../lib/fiaon-lead-weg");
    const anfrage = await lw.offeneAnfrageFuer(firma.email, firma.telefon).catch(() => null);
    const link = anfrage ? await lw.leadLinkFuerAnfrage(anfrage.anfrageId).catch(() => null) : null;
    res.json({
      ok: true,
      person: a.person ? { id: a.person.id, vorname: a.person.vorname, name: a.person.name } : null,
      modus: a.kalender?.modus ?? "alt",
      tage: Array.from(jeTag.entries()).sort(([x], [y]) => x.localeCompare(y)).map(([tag, zeiten]) => ({ tag, zeiten, rest: a.ergebnis.restJeTag[tag] ?? 0 })),
      grund: a.grund, anfrageId: anfrage?.anfrageId ?? null, link,
    });
  } catch (err) {
    console.error("[FIRMEN] justin-zeiten:", err);
    res.status(500).json({ ok: false, error: "Die freien Zeiten konnten nicht geladen werden." });
  }
});

router.post("/agent/firmen/:id/justin-termin", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    await ensureFirmen();
    const [firma] = (await sqlPool`SELECT * FROM fiaon_firmen_leads WHERE id = ${Number(req.params.id)}`) as any[];
    if (!firma) return res.status(404).json({ ok: false, error: "Firma nicht gefunden" });
    const b = req.body || {};
    const { erzaehltPruefen } = await import("@shared/fiaon-lead-weg");
    const pruef = erzaehltPruefen({ text: b.erzaehlt, felder: b.felder, einschaetzung: b.einschaetzung });
    if (!pruef.ok) return res.status(400).json({ ok: false, error: pruef.error, feld: pruef.feld });
    const tag = String(b.tag ?? "").trim();
    const zeit = String(b.zeit ?? "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tag) || !/^\d{2}:\d{2}$/.test(zeit)) return res.status(400).json({ ok: false, error: "Bitte eine freie Zeit wählen.", feld: "zeit" });
    // Mail und Nummer aus dem Cockpit — im Gespräch ergänzbar (eine Firma aus einer Liste hat oft keine Mail).
    const { globalKontaktLesen, globalTerminBuchen } = await import("../lib/fiaon-global-termin");
    const kontakt = globalKontaktLesen({
      name: String(b.name ?? firma.ansprechpartner ?? "").trim() || String(firma.firma),
      firma: String(firma.firma ?? ""),
      email: String(b.email ?? firma.email ?? ""),
      telefon: String(b.telefon ?? firma.telefon ?? ""),
      land: firma.ort ?? null,
    });
    if ("error" in kontakt) {
      // E-556 (08.12.2026): Vorher „— Justin ruft an.“ → nachher die Gesprächsperson (sie führt das Erstgespräch).
      const satz = kontakt.feld === "email" ? "Für die Bestätigung braucht es eine E-Mail-Adresse — bitte im Gespräch erfragen und eintragen."
        : kontakt.feld === "telefon" ? "Bitte eine Telefonnummer eintragen — die Gesprächsperson ruft an." : "Bitte den Namen des Ansprechpartners eintragen.";
      return res.status(400).json({ ok: false, error: satz, feld: kontakt.feld });
    }
    // Hat der Lead angefragt? Dann hängt der Termin an SEINER Anfrage (über seinen Link), egal welche Mail Daniel tippt.
    const lw = await import("../lib/fiaon-lead-weg");
    const anfrage = await lw.offeneAnfrageFuer(firma.email, firma.telefon).catch(() => null)
      ?? await lw.offeneAnfrageFuer(kontakt.email, kontakt.telefon).catch(() => null);
    const link = anfrage ? await lw.leadCodeSichern(anfrage.anfrageId, { firmaId: Number(firma.id) }).catch(() => null) : null;
    const erg = await globalTerminBuchen({
      kontakt, tag, zeit, thema: null, code: link?.code ?? null,
      durch: { agentId: req.agent!.id, name: req.agent!.name, erzaehlt: pruef.text, einschaetzung: pruef.einschaetzung, firmaId: Number(firma.id) },
    });
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error, grund: erg.grund, feld: erg.feld });
    await sqlPool`
      INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
      VALUES (${Number(firma.id)}, ${req.agent!.id}, ${req.agent!.name}, 'global', 'termin_eingetragen',
              ${`Termin bei ${erg.ansprechpartner.vorname} eingetragen: ${erg.datumText} um ${erg.uhrzeit} Uhr.`})`.catch(() => {});
    // E-476 Nachbesserung (Gutachten Betreiber, Mangel 4): Wer im Gespräch einträgt, HAT angerufen und erreicht — das zählt als
    // Anruf „erreicht — Termin vereinbart“ (Tempo-Zahl, Übersicht, Stand-Leiste), ohne zweiten Klick und ohne zweite Notiz.
    // „Was er selbst erzählt hat“ steht schon einmal (globalTerminBuchen) — hier nicht noch einmal.
    await sqlPool`
      INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
      VALUES (${Number(firma.id)}, ${req.agent!.id}, ${req.agent!.name}, 'anruf', 'erreicht_termin', ${pruef.text.slice(0, 2000)})`.catch(() => {});
    await sqlPool`UPDATE fiaon_firmen_leads SET status = 'termin', letzter_kontakt = NOW(), updated_at = NOW() WHERE id = ${Number(firma.id)}`.catch(() => {});
    // E-487: das Häkchen „Möchte auch per WhatsApp“ fährt auch hier mit — dann kommt die Terminbestätigung auch auf WhatsApp.
    // Nachbesserung (Gutachten): an der Nummer aus dem Dialog (kontakt.telefon — mit ihr ist gebucht), nicht an der alten der Firma.
    const whatsapp = whatsappJaGewaehlt(b.felder)
      ? await telefonJaMerken({ firma, anfrageId: erg.anfrageId ?? anfrage?.anfrageId ?? null, ergebnis: "erreicht_termin", agent: { id: req.agent!.id, name: req.agent!.name }, telefon: kontakt.telefon })
      : null;
    res.json({ ok: true, terminId: erg.terminId, datumText: erg.datumText, uhrzeit: erg.uhrzeit, bei: erg.ansprechpartner.vorname, anrufEingetragen: true, whatsapp });
  } catch (err) {
    console.error("[FIRMEN] justin-termin:", err);
    res.status(500).json({ ok: false, error: "Serverfehler — der Termin ist NICHT eingetragen. Bitte noch einmal versuchen." });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// E-578 (17.12.2026, Meeting 16.12.): „PERSÖNLICHES ANGEBOT ERSTELLEN“ — Daniel legt an der Karte mit einem Klick ein persönliches
// Kapital-Angebot (Fassung C, Prüfvorbehalt) nach seinen Angaben an und bekommt den Link zurück; statt des Honorarrechner-Links.
// Vorher → nachher: nur „Honorarrechner-Link kopieren“ (der Kunde fordert selbst an; Österreich und andere Länder persönlich bei
// Justin) → dazu dieser Weg (der Honorarrechner bleibt als Zweitweg). Wer darf: dieselbe Wand wie die offenen Angebote
// (/agent/global/angebote: Leitung und die in global_zustaendig_agent_id eingestellte Person — angeboteDarf); nie in der Ansicht.
// Die Arbeit: server/lib/fiaon-global-angebot-office.ts (dieselben Sperren wie der Honorarrechner, keine Mail an den Kunden).
// GET …/angebot/einstellung sagt der Seite, ob sie den Knopf zeigt (200 mit darf:false = ausblenden), dazu Raster, Kurs, Staaten.
// ═══════════════════════════════════════════════════════════════════════════
router.get("/agent/firmen/angebot/einstellung", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    res.setHeader("Cache-Control", "private, no-store");
    const { angeboteDarf } = await import("./fiaon-global-bereich");
    if (!(await angeboteDarf(req))) return res.json({ ok: true, darf: false });
    const { verkaufEinstellung } = await import("../lib/fiaon-global-verkauf");
    const { officeAngebotSperrGrund } = await import("../lib/fiaon-global-angebot-office");
    const est = verkaufEinstellung();
    const maxUsd = officeAngebotMaxUsd(est.selbstMaxUsd);
    res.json({
      ok: true, darf: true, ansicht: !!req.agent?.ansicht, gesperrt: officeAngebotSperrGrund(est),
      maxUsd, stopps: officeAngebotStopps(maxUsd), vorschlag: officeAngebotVorschlag(maxUsd),
      kursUsdJeEur: est.kursUsdJeEur, kursDatum: est.kursDatum, staaten: OFFICE_ANGEBOT_STAATEN, gueltigTage: OFFICE_ANGEBOT_GUELTIG_TAGE,
    });
  } catch (err) {
    console.error("[FIRMEN] angebot einstellung:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// E-672 (30.12.2026): „So weit ist der Kunde“ auf der Firmenkarte — dieselbe Zuordnung und derselbe Stand wie in „Offene Angebote“.
router.get("/agent/firmen/:id/pruefung", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    res.setHeader("Cache-Control", "private, no-store");
    const { angeboteDarf } = await import("./fiaon-global-bereich"), id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0 || !(await angeboteDarf(req))) return res.json({ ok: true, pruefungen: [] });
    const { angeboteOffen } = await import("../lib/fiaon-global-backoffice");
    const da = (await angeboteOffen()).filter((z) => z.firmaId === id && z.gruppe === "offen" && z.fortschritt);
    res.json({ ok: true, pruefungen: da.map((z) => ({ ref: z.angebotRef, kunde: z.kunde, fortschritt: z.fortschritt })) });
  } catch (err) {
    console.error("[FIRMEN] pruefung:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

router.post("/agent/firmen/:id/angebot", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    await ensureFirmen();
    const { angeboteDarf } = await import("./fiaon-global-bereich");
    if (!(await angeboteDarf(req))) return res.status(403).json({ ok: false, error: "Persönliche Angebote legt die zuständige Person für FIAON Global oder die Leitung an." });
    if (req.agent?.ansicht) return res.status(403).json({ ok: false, error: "In der Ansicht lässt sich nichts anlegen." });
    const { officeAngebotAnlegen } = await import("../lib/fiaon-global-angebot-office");
    const erg = await officeAngebotAnlegen(req.params.id, req.body ?? {}, { id: req.agent!.id, name: req.agent!.name });
    res.setHeader("Cache-Control", "private, no-store");
    if (!erg.ok) { const { ok: _o, status: code, ...rest } = erg; return res.status(code).json({ ok: false, ...rest }); }
    res.json(erg);
  } catch (err) {
    console.error("[FIRMEN] angebot:", err);
    res.status(500).json({ ok: false, error: "Serverfehler — das Angebot ist NICHT angelegt. Bitte noch einmal versuchen." });
  }
});

// E-597 (Meeting 18.12.2026): die Prüf-Mail mit einem Knopf und der Folgetermin danach — dieselben Rechte wie „Persönliches Angebot erstellen“.
router.post("/agent/firmen/:id/angebot/mail", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    await ensureFirmen();
    const { angeboteDarf } = await import("./fiaon-global-bereich");
    if (!(await angeboteDarf(req))) return res.status(403).json({ ok: false, error: "Die Prüf-Mail schickt die zuständige Person für FIAON Global oder die Leitung." });
    if (req.agent?.ansicht) return res.status(403).json({ ok: false, error: "In der Ansicht lässt sich nichts senden." });
    const { officeAngebotMailSenden } = await import("../lib/fiaon-global-angebot-office");
    const erg = await officeAngebotMailSenden(req.params.id, req.body?.ref, { id: req.agent!.id, name: req.agent!.name });
    res.setHeader("Cache-Control", "private, no-store");
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json(erg);
  } catch (err) {
    console.error("[FIRMEN] angebot/mail:", err);
    res.status(500).json({ ok: false, error: "Serverfehler — die Prüf-Mail ging NICHT raus. Bitte noch einmal versuchen." });
  }
});
router.post("/agent/firmen/:id/angebot/folgetermin", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    await ensureFirmen();
    if (req.agent?.ansicht) return res.status(403).json({ ok: false, error: "In der Ansicht lässt sich nichts eintragen." });
    const { officeAngebotFolgetermin } = await import("../lib/fiaon-global-angebot-office");
    const erg = await officeAngebotFolgetermin(req.params.id, req.body?.tag, req.body?.zeit, { id: req.agent!.id, name: req.agent!.name });
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json(erg);
  } catch (err) {
    console.error("[FIRMEN] angebot/folgetermin:", err);
    res.status(500).json({ ok: false, error: "Serverfehler — der Folgetermin ist NICHT eingetragen." });
  }
});

/** E-554: die Notiz an einer Karte — von der Route unten und vom Ergebnis „sonstiges“ an einem offenen Angebot. */
export async function firmaNotizSpeichern(id: number, textRoh: unknown, agent: { id: number; name: string }): Promise<FirmaSpeichernErg> {
  await ensureFirmen();
  const text = String(textRoh || "").trim().slice(0, 2000);
  if (text.length < 2) return { ok: false, status: 400, error: "Notiz zu kurz", feld: "notiz" };
  await sqlPool`
    INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, notiz)
    VALUES (${id}, ${agent.id}, ${agent.name}, 'notiz', ${text})
  `;
  await sqlPool`UPDATE fiaon_firmen_leads SET updated_at = NOW() WHERE id = ${id}`;
  return { ok: true };
}

router.post("/agent/firmen/:id/notiz", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    const erg = await firmaNotizSpeichern(Number(req.params.id), req.body?.text, { id: req.agent!.id, name: req.agent!.name });
    if (!erg.ok) return res.status(erg.status).json({ ok: false, error: erg.error });
    res.json({ ok: true });
  } catch (err) {
    console.error("[FIRMEN] notiz:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// DIE KI-VORBEREITUNG — ein Klick, und Nikita weiß alles (02.09.2026 früh)
//
// Liest, wenn vorhanden, die WEBSITE der Firma (öffentlich, 6 s Deckel) und
// baut daraus mit dem Firmenwissen des Hauses eine Gesprächsvorbereitung:
// Kurzlage, drei Anknüpfungspunkte, Einstiegssatz, Fragen, Einwand-Tipp,
// passender Weg zum Angebot (E-556; vorher: passendes Paket). Ergebnis wird
// 7 Tage im Verlauf gecacht (art='analyse').
// Seit E-188 für FIAON Global — eine Vorbereitung aus der Bonitäts-Zeit wird
// nicht mehr aus dem Cache gereicht, seit E-556 auch keine aus der Paket-Zeit (siehe unten).
// EHRLICH: Ohne Website sagt die Vorbereitung, dass sie nur aus Branche/Ort
// schätzt — sie erfindet keine Fakten über die Firma.
// ═══════════════════════════════════════════════════════════════════════════

// E-476 (05.11.2026, Gutachten 0, Mangel 14): Die Website kommt aus Listen und Formularen — der Abruf läuft deshalb über
// den Netzschutz der Firmensuche (nur http/https auf 80/443, keine private oder interne Adresse, jede Weiterleitung neu
// geprüft, 6 s, 600 KB, nur Textformate) statt über ein rohes fetch mit „redirect: follow“ (das wäre ein Fernrohr ins
// eigene Netz, SSRF). Ergebnis und Kürzung bleiben wie vorher.
async function websiteText(roh: string | null): Promise<string | null> {
  if (!roh) return null;
  const url = /^https?:\/\//.test(roh) ? roh : `https://${roh}`;
  try {
    const { sicherAbrufen } = await import("../lib/firmensuche/netzschutz");
    const seite = await sicherAbrufen(url, { fristMs: 6000, maxBytes: 300_000 });
    if (seite.status < 200 || seite.status >= 300) return null;
    return seite.text
      .replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 7000) || null;
  } catch { return null; }
}

/**
 * Woran eine gespeicherte KI-Vorbereitung als veraltet erkannt wird (neu rechnen statt ausliefern): E-188 die Business-Abos,
 * E-556 (08.12.2026) die Paket-Zeit von FIAON Global — das Feld „paket“ oder ein Global-Paket (Schlüssel oder Name).
 */
const VORBEREITUNG_VERALTET = /business_(starter|pro|ultra|enterprise)|"paket"\s*:|global[_ ](struktur|banking|kapital|vip)\b/i;

/**
 * E-556 Runde 2 (08.12.2026, Funde T4/K21 und K5): was die KI-Vorbereitung über die Karte wissen muss — Business-Lead oder
 * Kaltakquise (istBusinessLead, dieselbe Regel wie Pflicht-Notiz und Stand-Leiste) und das Land: bei einem Lead zuerst das Land
 * seiner Anfrage (leadLageLesen → leadLand, dieselbe Lead-Lage wie W/N, die Feiertage und infoMailUrteil), sonst Vorwahl und
 * Mail-Endung der Karte (infoMailLand); null = unbekannt. Vorher bekam die KI weder Telefon noch Mail noch Land und riet.
 * Nur Lesen — anders als infoMailUrteil legt es keinen Terminlink an. Wirft nie.
 */
async function karteFuerVorbereitung(firma: any): Promise<{ lead: boolean; land: SatzLand | null }> {
  let lead = String(firma?.quelle ?? "") === "global" || !!firma?.global_am;
  let land: SatzLand | null = null;
  try {
    const takt = await import("../lib/fiaon-lead-takt");
    await takt.leadTaktBereit();
    const bl = await takt.istBusinessLead(firma);
    lead = bl.lead;
    if (bl.anfrageId) {
      const { leadLageLesen } = await import("../lib/fiaon-global-lead-post");
      const lage = await leadLageLesen(bl.anfrageId).catch(() => null);
      land = lage ? leadLand(lage.land) : null;
    }
  } catch { /* ohne Lead-Lage: Vorwahl und Mail-Endung der Karte */ }
  // E-556 Runde 4 (Gegenprüfung 3, Fund 2): Österreich gewinnt immer (infoMailKartenLand), wie Info-Mail-Route und Cockpit.
  return { lead, land: infoMailKartenLand(land, firma?.telefon, firma?.email) };
}

router.post("/agent/firmen/:id/vorbereitung", requireAgent, async (req: AgentRequest, res: Response) => {
  try {
    await ensureFirmen();
    const id = Number(req.params.id);
    const [firma] = (await sqlPool`SELECT * FROM fiaon_firmen_leads WHERE id = ${id}`) as any[];
    if (!firma) return res.status(404).json({ ok: false, error: "Firma nicht gefunden" });

    // Cache: die letzte Analyse binnen 7 Tagen genügt (erzwingen überstimmt).
    let karteVorabGelesen: Awaited<ReturnType<typeof karteFuerVorbereitung>> | null = null;
    if (req.body?.erzwingen !== true) {
      const [cache] = (await sqlPool`
        SELECT notiz FROM fiaon_firmen_log
        WHERE firma_id = ${id} AND art = 'analyse' AND created_at > NOW() - INTERVAL '7 days'
        ORDER BY created_at DESC LIMIT 1
      `) as any[];
      // E-188: Eine Vorbereitung aus der Zeit der Business-Abos nennt ein
      // eingestelltes Paket und spricht von Firmen-Bonität — sie wird nicht mehr
      // ausgeliefert, sondern neu gerechnet. Erkannt am Paketschlüssel, nicht
      // am Datum: So stimmt es unabhängig vom Tag des Deploys.
      // E-556 (08.12.2026): dasselbe Muster für die Paket-Zeit von FIAON Global — ein Zwischenspeicher mit dem Feld „paket“
      // oder einem Global-Paket (global_struktur/_banking/_kapital/_vip, auch als „Global Banking“ geschrieben) ist veraltet
      // (Pakete, Einmalpreis, „Team vor Ort“) und wird neu gerechnet; die neue Vorbereitung trägt „weg“.
      // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 4): Eine Karte aus Österreich OHNE Anfrage bekommt keine gespeicherte
      // Vorbereitung mehr, die noch einen Einstieg fürs Telefon zeigt (Österreich wird nicht kalt angerufen).
      // Runde 5 (Gegenprüfung 4, Technik-Fund 9), vorher → nachher: Vorher NIE den Zwischenspeicher — auch nicht die schon neu
      // gerechnete Fassung mit dem Hinweis; jeder Klick kostete einen KI-Aufruf, in der KI-Pause kam ein Fehler statt des Hinweises,
      // und die Karte wurde zweimal gelesen. Nachher: die Karte EINMAL lesen (unten wiederverwendet); für Österreich ohne Anfrage gilt
      // eine gespeicherte Vorbereitung, die den Hinweis schon trägt.
      const karteVorab = await karteFuerVorbereitung(firma);
      karteVorabGelesen = karteVorab;
      const atKalt = karteVorab.land === "AT" && !karteVorab.lead;
      const mitHinweis = !!cache?.notiz && String(cache.notiz).includes(VB_AT_KALT);
      if ((!atKalt || mitHinweis) && cache?.notiz && !VORBEREITUNG_VERALTET.test(String(cache.notiz))) {
        try { return res.json({ ok: true, vorbereitung: JSON.parse(cache.notiz), quelle: "gespeichert" }); } catch { /* neu rechnen */ }
      }
    }

    const key = process.env.OPENAI_API_KEY;
    if (!key) return res.status(502).json({ ok: false, error: "KI nicht eingerichtet." });
    const seite = await websiteText(firma.website);
    // E-188: Die Anweisung kommt aus shared/fiaon-global-vertrieb.ts (FIAON Global statt Firmen-Bonität).
    // E-556 (08.12.2026): vorher Paketschlüssel und Preise aus dem Katalog → nachher das eine Produkt, die Weiche aus dem
    // Team-Leitfaden und die Länderregeln; das Modell antwortet mit „weg“ statt „paket“.
    const system = globalVorbereitungSystem();
    // E-556 Runde 2 (Funde T4/K21 und K5): dazu EINE Zeile „· Kontakt: Business-Lead | Kaltakquise · Land laut Anfrage/Vorwahl/
    // Mail-Endung: …“ (vorbereitungKarteZeile) — die Anweisung macht Länderregeln und Weiche daran fest. Der Zwischenspeicher
    // bleibt gültig (er wird nur bei „neu“ oder nach sieben Tagen neu gerechnet).
    // Runde 5: die Karte ist oben schon gelesen, wenn der Zwischenspeicher geprüft wurde — sonst jetzt (mit „neu“ übersprungen).
    const karte = karteVorabGelesen ?? await karteFuerVorbereitung(firma);
    const nutzer = `FIRMA: ${firma.firma}${firma.branche ? ` · Branche: ${firma.branche}` : ""}${firma.ort ? ` · Ort: ${firma.ort}` : ""}${firma.ansprechpartner ? ` · Ansprechpartner: ${firma.ansprechpartner}` : ""} ${vorbereitungKarteZeile(karte)}${firma.notiz ? `\nNOTIZEN: ${String(firma.notiz).slice(0, 800)}` : ""}
${seite ? `WEBSITE-INHALT (${firma.website}):\n${seite}` : "KEINE Website erreichbar — arbeite mit Branche/Ort und sage das ehrlich."}`;
    const r = await openaiFetch("firmen", "/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.FIAON_ANALYSE_MODELL || "gpt-4.1-mini", temperature: 0.4, max_tokens: 700,
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: system }, { role: "user", content: nutzer }],
      }),
    });
    const j: any = await r.json().catch(() => null);
    if (!r.ok) return res.status(502).json({ ok: false, error: "KI-Vorbereitung gerade nicht möglich." });
    let v: any = null;
    try { v = JSON.parse(String(j?.choices?.[0]?.message?.content || "{}")); } catch { v = null; }
    if (!v?.kurzlage) return res.status(502).json({ ok: false, error: "KI-Antwort unbrauchbar — nochmal versuchen." });
    // E-556: Ein Paket nennt die Vorbereitung nie mehr — schreibt das Modell trotzdem „paket“, fällt es weg (das Cockpit
    // zeigt nur „Passender Weg“, und der Zwischenspeicher bleibt so gültig).
    delete v.paket;
    v.mit_website = !!seite;
    await sqlPool`
      INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, notiz)
      VALUES (${id}, ${req.agent!.id}, ${req.agent!.name}, 'analyse', ${JSON.stringify(v).slice(0, 8000)})
    `;
    res.json({ ok: true, vorbereitung: v, quelle: seite ? "website" : "branche" });
  } catch (err: any) {
    if (istKiPause(err)) return res.status(503).json({ ok: false, error: String(err.message) }); // E-246
    console.error("[FIRMEN] vorbereitung:", err);
    res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// „ABSCHLUSS AM TELEFON“ — GIBT ES SEIT DEM EINEN PRODUKT NICHT MEHR (E-556, 08.12.2026)
//
// VORHER (02.09.2026, seit E-188 für die Global-Pakete): Der Mitarbeiter wählte im Cockpit ein Paket aus
// verkaufbarePakete("global"), die Route legte über einen Loopback auf POST /api/fiaon/application eine Bestellung mit dem
// Katalogpreis an (ohne Zustimmungen) und gab Zahlungsreferenz, Zahlungslink und den Auftragslink je Paket zurück.
// NACHHER: FIAON Global verkauft seit E-509/E-510 EIN Produkt. Das Angebot fordert der Kunde im Honorarrechner an
// (Deutschland und Schweiz mit Kapital, am besten gemeinsam im Erstgespräch — Klappe „Angebot gemeinsam öffnen“) oder
// Justin legt es persönlich an. Die Route bleibt nur, damit ein alter Aufruf eine klare Antwort bekommt: 410, kein Antrag,
// keine Bestellung, kein Datenbankzugriff.
// ═══════════════════════════════════════════════════════════════════════════
router.post("/agent/firmen/:id/abschluss", requireAgent, (_req: AgentRequest, res: Response) => {
  const rechner = honorarrechnerUrl("de").replace(/^https:\/\//, "");
  res.status(410).json({
    ok: false,
    error: `„Abschluss am Telefon“ gibt es seit dem einen Produkt (E-509) nicht mehr: Das Angebot fordert der Kunde im Honorarrechner an (${rechner}) — am besten gemeinsam im Erstgespräch.`,
  });
});

export default router;
