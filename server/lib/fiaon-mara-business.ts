// ═══════════════════════════════════════════════════════════════════════════
// MARA BUSINESS AUF WHATSAPP — DER SERVER (E-481, 05.11.2026)
//
// Regeln, Stimme und Wand: shared/fiaon-mara-business.ts. Hier: wer ein Business-Kontakt ist, was Mara ihm antwortet,
// und der Takt (Begrüßung, Termin, Erinnerung, „nicht erreicht“, eine Nachfrage).
//
// ── DER BEFUND (05.11.2026, Produktion nur gelesen) ───────────────────────
// Schrieb ein Business-Lead Mara auf WhatsApp, wurde seine Nummer ein PRIVAT-Lead (leadAusEingang → processIntake), und
// Mara pitchte ihm die Kreditkarte. Jetzt: Eine Nummer mit offener Global-Anfrage (60 Tage, nicht Privat-Weg), eine
// Nachricht mit Anfrage-Kennung oder mit „FIAON Global“ wird nie ein Privat-Lead (businessEingang) und bekommt Mara
// Business (maraBusinessAntwortet, Haken in fiaon-whatsapp-mara.ts nach STOPP/Fenster, vor allem Privaten).
//
// ── WER NICHT ─────────────────────────────────────────────────────────────
// · Global-Kunden mit Vertrag: E-272 bleibt (Mara schweigt, Karte an Justin) — der Haken sitzt NACH dieser Regel.
// · Zahlende Privatkunden: Privat-Mara wie bisher (dieselbe Regel wie die Mara-Weiche 0c, E-476).
// · Lead-Mails: schreibt Justin aus js@ (E-476). Mara schreibt nie Mails an Leads.
//
// Vorlagen gehen erst raus, wenn Meta sie freigegeben hat (vorlageNutzbar). Alles über waSenden (Bremse, Sperren).
//
// ── E-487 (09.11.2026, Justin: „ALLES … WhatsApp — nichts darf still hängen“) ──
// · Nummern aus Formularen mit dem Land (anfrageNummer → formularNummer): „15…“ ist nie eine +1-Nummer.
// · Das Ja findet seine Anfrage: Website-Ja mit anfrage_id, der Takt verknüpft offene Ja-Zeilen über die letzten neun
//   Ziffern (falsch gelesene ziehen um), das Ja am Telefon aus dem Cockpit (telefonOptinMerken: wer, wann, welcher Satz).
// · Ja + Termin → die Terminnachricht (fiaon_gl_termin) und am Vortag die Erinnerung (fiaon_gl_erinnerung) — Bedingung
//   optin_am statt nur Weg „whatsapp“. Die Begrüßung prüft nur Anfragen MIT Ja und OHNE Begrüßung, die neuesten zuerst.
// · Nachbesserung (Gutachten, 09.11.2026): waAuslassGrund — EINE Prüfung „bewusst nicht“ für Takt und Wächter (STOPP,
//   kein WhatsApp laut Meta, Werbung abbestellt …); hält die Bremse an, wartet die Begrüßung bzw. Terminnachricht (kein
//   „fehler“ für immer); Schritte 2–5 laden nur Zeilen mit anstehender Arbeit; „macht den Antrag“ ist kein WhatsApp-Ja.
//
// ── E-556 (08.12.2026): DIE GESPRÄCHSPERSON ──────────────────────────────────
// Seit 08.12. führt die „Gesprächsperson“ die Erstgespräche (Chefbüro „Gespräche führt“). Je Bearbeitung (Antwort, Takt,
// „Mara testen“) liest der Server EINMAL gespraechsLageLesen() — dieselbe Quelle wie Kalender, Terminlink und Willkommens-Mail —
// und reicht gp an die festen Sätze, die Verlaufszeile und den Auftrag an die KI (dazu das Land aus der WhatsApp-Nummer).
// Vorher → nachher: „Herr Schwarzott hat frei / ruft Sie an / Ihr Gespräch mit Herrn Schwarzott“ immer → mit der
// Gesprächsperson (ohne brauchbaren Namen „wir“); führt Justin, byte-gleich wie vorher. Vorlagen: führt Justin → die
// freigegebenen fiaon_gl_termin/_erinnerung wie bisher; führt jemand anderes → fiaon_gl_termin_v2/_erinnerung_v2 (mit der
// Person), sobald Meta sie freigibt — vorher KEINE Vorlage mit Justins Namen (freier Text im 24-Stunden-Fenster geht).
//
// ── E-556 RUNDE 2 (08.12.2026 abends, nach der Gegenprüfung) ─────────────────
// · T3: Zu einem GEBUCHTEN Termin nennt Mara dessen Gastgeber (fiaon_termine.agent_id über kommenderTerminFuerKontakt) — nicht
//   die heutige Einstellung. Vorher → nachher: nach der Umstellung Justin → Team bekam ein Lead mit Termin in Justins Kalender
//   „Ihr Erstgespräch mit <Teammitglied> …“ → jetzt Justins Sätze und Vorlagen (und umgekehrt). Das heutige gp gilt nur noch für
//   Sätze ohne Termin (Zeiten, Auftrag, Begrüßung, Nachfrage).
// · T1: Auch „die Zeit ist nicht frei“ (satzNichtFrei) bekommt gp — vorher „ist bei Herrn Schwarzott leider nicht frei“ immer.
// · K9/T8: Begrüßung und Nachfrage über dieselbe Weiche (fiaon_gl_willkommen_v2/_nachfrage_v2) — bis Meta sie freigibt, gehen
//   im Team-Modus keine (die alten nennen Justin als den, der das Gespräch führt).
// · T2: Wartet eine Vorlage im Team-Modus auf Metas Freigabe, trägt die Zeile das ein (Begrüßung: willkommen_status „wartet: …“,
//   Terminnachricht: termin_wartet_id) — der Wächter „Lead-Kette“ führt den Fall gelb statt rot mit Mail an Justin.
//
// ── E-556 RUNDE 3 (09.12.2026, nach der Gegenprüfung 2) ──────────────────────
// · T2-4/K2-13: Steht schon ein Termin, bekommen auch der Auftrag an die KI und die Wand dessen Gastgeber (terminGp) — vorher
//   die heutige Einstellung: Mara konnte ihrem eigenen festen Satz widersprechen, und die Wand hielt die richtige Antwort an.
// · T2-5: „wartet“ steht nur an der Zeile, solange die neue Vorlage (…_v2) bei Meta in Prüfung oder noch nicht eingereicht ist
//   (v2MetaUrteil, Metas Stand EINMAL je Lauf gelesen). Hat Meta sie abgelehnt oder pausiert, setzt der Takt keinen Vermerk und
//   nimmt einen gesetzten zurück — der Wächter „Lead-Kette“ meldet dann rot, mit Mail an Justin. Vorher: dauerhaft gelb, ohne Mail.
// · K2-14: Das Land für Maras Länderregeln kommt zuerst aus seiner Anfrage (fiaon_anfragen.land über leadLand), dann aus der
//   WhatsApp-Nummer — wie in den Lead-Mails und der Info-Mail. Vorher nur aus der Nummer.
// · K2-11: Die Übergabe-Sätze nennen mit Gesprächsperson „Justin Schwarzott“ (satzUebergabe, satzAntwortHier, satzWunschWeitergegeben
//   und die Übergabe-Fassung von satzNichtFrei — je mit gp; ohne gp byte-gleich).
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { waSenden, fensterOffen, freigegebeneVorlagen, waKonfig } from "./fiaon-whatsapp";
import { waKanonisch, formularNummer, waJaNummer, nummerKey9, GLOBAL_WA_TELEFON_SATZ, TELEFON_JA_ERGEBNISSE } from "@shared/fiaon-whatsapp-erlaubnis";
import { WA_CODE_UNZUSTELLBAR, WA_CODE_MARKETING_GRENZE, WA_MARKETING_PAUSE_TAGE, WA_CODE_WERBUNG_ABBESTELLT } from "./fiaon-wa-unzustellbar";
import { vorlageNutzbar } from "@shared/fiaon-lead-texte";
import {
  MB_DIENST, MB_VON, MB_SCHEMA, businessAuftrag, businessWand, knopfAktion, kennungAusText, istGlobalEinstieg, istGeschaeftsfrage, vorstellungVoran,
  satzWegMail, satzWegWhatsapp, satzTelefon, satzSpaeter, satzPasst, satzGebucht, satzErinnerung, satzUebergabe, satzAntwortHier, istGespraechsweg,
  wegText, mbGp, mbLandAusNummer, maraLand, mbVorlagePerson, waGlobalLink, type Gespraechsweg, type MbGp, type MbLand,
} from "@shared/fiaon-mara-business";
import { PRUEF_ALLGEMEIN, PRUEF_MB_SCHEMA, pruefAuftrag, pruefLinkEinsetzen, pruefMaraWand, satzErstPruefung, satzPruefRueckfall } from "@shared/fiaon-mara-pruefung";
import { globalStartPfad } from "@shared/fiaon-global-wege";
import { absoluteUrl } from "../fiaon-base-url";
import { PRUEF_WA_VORLAGEN, PRUEF_WA_WILLKOMMEN, PRUEF_WA_WILLKOMMEN_ALLGEMEIN } from "@shared/fiaon-pruef-whatsapp";
import { gespraechspersonFuerText, leadLand } from "@shared/fiaon-global-lead-texte";
// E-556 Runde 5: das Land einer Anfrage mit derselben Regel wie W/N, Info-Mail und Cockpit (Österreich gewinnt immer).
import { landWieLeadLage } from "@shared/fiaon-global-vertrieb";
import { antwortZeile, type LeadAntwort } from "@shared/fiaon-global-lead";
import { imVersandfenster, berlinMinuten } from "@shared/fiaon-nicht-erreicht-nachfass";
import { berlinHeuteIso } from "@shared/fiaon-geburtsdatum";
// 16.11.2026: EINE Regel für „frei?“, das Lesen seines Wunsches und die Absage-Sätze (Befund: fünfmal „vergeben“ ohne Grund).
import {
  waZeitText, waZeitAngebot, waTerminEntscheiden, zweiAlternativen, waAbsageArt, waAbsageForm, satzNichtFrei,
  satzRueckfrage, satzWunschWeitergegeben, kontaktErgaenzen, type WaFreieZeit, type WaWunsch,
} from "@shared/fiaon-mara-wa-termin";
import { plusWerktage } from "@shared/fiaon-wiedervorlage";

type Lauf = typeof sqlPool;

// ── Einstellungen (fiaon_settings) — Justin 05.11.2026: „alles an“ ─────────
export const MB_SCHLUESSEL = {
  /** Mara Business antwortet Business-Leads auf WhatsApp. */
  an: "mara_business_an",
  /** Der Takt (Begrüßung, Termin, Erinnerung, nicht erreicht, Nachfrage). */
  taktAn: "wa_global_takt_an",
  /** Zählbeginn: Begrüßung nur für Anfragen danach (beim ersten Lauf gesetzt — Alt-Leads bekommen nichts). */
  ab: "wa_global_ab",
  /** Hausanweisung für Mara Business (Steuerpult). */
  anweisung: "mara_business_anweisung",
  /** Die Nummer für den wa.me-Link (leer = WHATSAPP_NUMMER) — für die eigene Nummer „FIAON Global“ (Entscheidung 4). */
  nummer: "wa_global_nummer",
} as const;

const istAn = (v: unknown, vorgabe = true) => {
  const s = String(v ?? "").trim().toLowerCase();
  if (!s) return vorgabe;
  return /^(1|an|true|ja|on)$/.test(s);
};

async function einstellung(key: string, lauf: Lauf = sqlPool): Promise<string | null> {
  const [r] = (await lauf`SELECT value FROM fiaon_settings WHERE key = ${key} LIMIT 1`.catch(() => [])) as any[];
  return r ? String(r.value ?? "") : null;
}
async function einstellungSetzen(key: string, wert: string, lauf: Lauf = sqlPool): Promise<void> {
  await lauf`
    INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${key}, ${wert}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
}
export async function mbAn(lauf: Lauf = sqlPool): Promise<boolean> { return istAn(await einstellung(MB_SCHLUESSEL.an, lauf)); }
/** E-487: Ist der WhatsApp-Takt an (Begrüßung, Termin, Erinnerung …)? Für den Lead-Wächter „Lead-Kette“. */
export async function mbTaktAn(lauf: Lauf = sqlPool): Promise<boolean> { return istAn(await einstellung(MB_SCHLUESSEL.taktAn, lauf)); }
/** E-487: der Zählbeginn der Begrüßung (wa_global_ab) — null, solange der Takt nie lief. */
export async function mbTaktAb(lauf: Lauf = sqlPool): Promise<Date | null> {
  const ab = String((await einstellung(MB_SCHLUESSEL.ab, lauf)) ?? "").trim();
  return ab && Number.isFinite(Date.parse(ab)) ? new Date(ab) : null;
}

/** Die Mara-Nummer für den wa.me-Link (Lead-Mail, Website). */
export async function mbNummer(lauf: Lauf = sqlPool): Promise<string | null> {
  const eigen = String((await einstellung(MB_SCHLUESSEL.nummer, lauf)) ?? "").trim();
  return eigen || waKonfig().nummer || null;
}
/** Der WhatsApp-Link mit Kennung für eine Anfrage — null ohne Nummer. */
export async function mbWaLink(code: string | null, sprache: "de" | "en" = "de", lauf: Lauf = sqlPool): Promise<string | null> {
  return waGlobalLink(await mbNummer(lauf), code, sprache);
}

/**
 * E-556 (08.12.2026): Wer führt das Erstgespräch? EINMAL je Bearbeitung gelesen — über gespraechsLageLesen(), dieselbe Quelle
 * wie Kalender, Terminlink und Willkommens-Mail (globalKalenderPerson). null = Justin führt (alle Sätze wie vorher),
 * { name } = jemand aus dem Team (name null = ohne brauchbaren Namen → neutrale „wir“-Sätze, nie Justin). Eine Störung =
 * Justin (so liest es auch gespraechsLageLesen selbst). Wirft nie.
 */
export async function mbGespraechspersonLesen(): Promise<MbGp> {
  try {
    const { gespraechsLageLesen } = await import("./fiaon-global-lead-post");
    return mbGp(await gespraechsLageLesen());
  } catch (e) {
    console.error("[MARA-BUSINESS] Gesprächsperson:", String((e as Error)?.message || e).slice(0, 160));
    return null;
  }
}

// ── Speicher: eine Zeile je Nummer ─────────────────────────────────────────
let schema: Promise<void> | null = null;
export function mbSchema(lauf: Lauf = sqlPool): Promise<void> {
  if (!schema) {
    schema = (async () => {
      await lauf`
        CREATE TABLE IF NOT EXISTS fiaon_wa_global (
          nummer TEXT PRIMARY KEY,
          anfrage_id INTEGER,
          firma_id INTEGER,
          weg TEXT,
          weg_am TIMESTAMPTZ,
          weg_quelle TEXT,
          optin_am TIMESTAMPTZ,
          optin_quelle TEXT,
          willkommen_am TIMESTAMPTZ,
          willkommen_status TEXT,
          termin_gemeldet_id INTEGER,
          erinnert_id INTEGER,
          nicht_erreicht_id INTEGER,
          nachfrage_am TIMESTAMPTZ,
          spaeter_am TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await lauf`CREATE INDEX IF NOT EXISTS fiaon_wa_global_anfrage_idx ON fiaon_wa_global (anfrage_id)`;
      // E-487 (09.11.2026): der Satz, zu dem er Ja gesagt hat (Website-Hinweis oder der am Telefon vorgelesene Satz) —
      // zusammen mit optin_am (wann) und optin_quelle (wo, „telefon:<Name>“ = wer) der Nachweis des Jas. Scheitert die Spalte
      // (Sperre), läuft alles andere weiter — die DDL-Wache holt sie nach, zeileMerken schreibt so lange ohne den Satz.
      await lauf`ALTER TABLE fiaon_wa_global ADD COLUMN IF NOT EXISTS optin_text TEXT`
        .catch((e: unknown) => console.error("[MARA-BUSINESS] Spalte optin_text:", String((e as Error)?.message ?? e).slice(0, 160)));
      // E-556 Runde 2 (T2): der Termin, dessen Terminnachricht im Team-Modus auf Metas Freigabe von fiaon_gl_termin_v2 wartet —
      // der Wächter „Lead-Kette“ führt ihn gelb statt rot. Wie optin_text: scheitert die Spalte, läuft alles andere weiter (der Takt
      // vermerkt dann nichts, der Wächter liest sie in einer eigenen Abfrage — es bleibt beim alten Rot, nie stumm).
      await lauf`ALTER TABLE fiaon_wa_global ADD COLUMN IF NOT EXISTS termin_wartet_id INTEGER`
        .catch((e: unknown) => console.error("[MARA-BUSINESS] Spalte termin_wartet_id:", String((e as Error)?.message ?? e).slice(0, 160)));
      // E-580 Punkt 3 (17.12.2026, Migration 140): wann diese Nummer zuletzt die „nicht erreicht“-WhatsApp nach einem Anruf bekam —
      // atomar beansprucht (höchstens einmal in 24 Stunden). Scheitert die Spalte, schickt dieser Weg nichts (waNachAnrufNichtErreicht).
      await lauf`ALTER TABLE fiaon_wa_global ADD COLUMN IF NOT EXISTS anruf_ne_am TIMESTAMPTZ`
        .catch((e: unknown) => console.error("[MARA-BUSINESS] Spalte anruf_ne_am:", String((e as Error)?.message ?? e).slice(0, 160)));
    })().catch((e) => { schema = null; throw e; });
  }
  return schema;
}

/**
 * Zeile anlegen oder ergänzen (nur leere Felder werden gefüllt — das erste Ja bleibt stehen). E-487: `optinAm` übernimmt die
 * Zeit eines früheren Jas (Verknüpfen einer falsch gelesenen Zeile), `optinText` den Satz, zu dem er Ja gesagt hat.
 */
async function zeileMerken(nummer: string, w: {
  anfrageId?: number | null; firmaId?: number | null; optinQuelle?: string | null; optinAm?: Date | null; optinText?: string | null;
}, lauf: Lauf = sqlPool): Promise<void> {
  await mbSchema(lauf);
  const optinAm = w.optinQuelle ? (w.optinAm ?? new Date()) : null;
  const optinText = w.optinQuelle ? (w.optinText ?? null) : null;
  try {
    await lauf`
      INSERT INTO fiaon_wa_global (nummer, anfrage_id, firma_id, optin_am, optin_quelle, optin_text)
      VALUES (${nummer}, ${w.anfrageId ?? null}, ${w.firmaId ?? null}, ${optinAm}, ${w.optinQuelle ?? null}, ${optinText})
      ON CONFLICT (nummer) DO UPDATE SET
        anfrage_id = COALESCE(fiaon_wa_global.anfrage_id, EXCLUDED.anfrage_id),
        firma_id = COALESCE(fiaon_wa_global.firma_id, EXCLUDED.firma_id),
        optin_text = CASE WHEN fiaon_wa_global.optin_am IS NULL THEN EXCLUDED.optin_text ELSE fiaon_wa_global.optin_text END,
        optin_am = COALESCE(fiaon_wa_global.optin_am, EXCLUDED.optin_am),
        optin_quelle = COALESCE(fiaon_wa_global.optin_quelle, EXCLUDED.optin_quelle),
        updated_at = NOW()`;
  } catch (e: any) {
    if (String(e?.code) !== "42703") throw e;
    // Die Spalte optin_text fehlt noch (die DDL-Wache holt sie nach) — das Ja zählt trotzdem.
    await lauf`
      INSERT INTO fiaon_wa_global (nummer, anfrage_id, firma_id, optin_am, optin_quelle)
      VALUES (${nummer}, ${w.anfrageId ?? null}, ${w.firmaId ?? null}, ${optinAm}, ${w.optinQuelle ?? null})
      ON CONFLICT (nummer) DO UPDATE SET
        anfrage_id = COALESCE(fiaon_wa_global.anfrage_id, EXCLUDED.anfrage_id),
        firma_id = COALESCE(fiaon_wa_global.firma_id, EXCLUDED.firma_id),
        optin_am = COALESCE(fiaon_wa_global.optin_am, EXCLUDED.optin_am),
        optin_quelle = COALESCE(fiaon_wa_global.optin_quelle, EXCLUDED.optin_quelle),
        updated_at = NOW()`;
  }
}

/**
 * Die WhatsApp-Nummer einer Anfrage (Handy, WhatsApp-fähig) — null bei Festnetz oder Unsinn. E-487 (09.11.2026): Die Nummer
 * kommt aus einem FORMULAR und wird mit dem Land gelesen (formularNummer): „15…“ ohne 0 und ohne +49 ist eine deutsche
 * Handynummer, nie eine +1-Nummer (Befund 09.11.: die Ja-Zeile einer Buchung). Nur eine Anfrage, die aus WhatsApp kam
 * (`ausWhatsapp`), trägt schon die fertige WhatsApp-Nummer — die bleibt, wie sie ist (waKanonisch).
 */
export function anfrageNummer(telefon: unknown, land?: string | null, opt: { ausWhatsapp?: boolean } = {}): string | null {
  const n = opt.ausWhatsapp ? waKanonisch(telefon) : formularNummer(telefon, land);
  if (!n) return null;
  // Festnetz kann kein WhatsApp (DE 1x, AT 6x, CH 7x sind Handys; andere Länder lassen wir durch — Meta lehnt sonst ab).
  if (n.startsWith("49")) return /^491[5-7]/.test(n) ? n : null;
  if (n.startsWith("43")) return /^436/.test(n) ? n : null;
  if (n.startsWith("41")) return /^417[5-9]/.test(n) ? n : null;
  return n;
}

// ── Wer ist ein Business-Kontakt? ──────────────────────────────────────────
export interface BusinessKontakt {
  nummer: string;
  anfrageId: number | null;
  firmaId: number | null;
  anrede: string | null;
  name: string;
  firma: string;
  email: string;
  telefon: string;
  code: string | null;
  link: string | null;
  weg: Gespraechsweg | null;
  englisch: boolean;
  optin: boolean;
  antworten: string[];
  /**
   * E-556 Runde 3 (09.12.2026, K2-14): das Land SEINER Anfrage (Spalte fiaon_anfragen.land über leadLand: DE, AT, CH, jedes andere
   * Kürzel = ANDERES) — null, wenn dort nichts Brauchbares steht oder die Anfrage aus WhatsApp kam (dann gilt die Nummer).
   */
  land: MbLand | null;
}

/**
 * E-556 Runde 3 (09.12.2026, K2-14): das Land einer Anfrage für Maras Länderregeln — dieselbe Spalte und dieselbe Regel wie die
 * Lead-Mails und die Info-Mail (leadLand). Eine Anfrage, die AUS WhatsApp kam (ip „whatsapp“), zählt nicht: Ihr Land ist nur aus
 * der Nummer geraten, mit der Vorgabe „DE“ (anfrageAusWhatsapp) — dort entscheidet weiter die Nummer selbst (eine fremde Vorwahl
 * bliebe sonst nicht mehr „unbekannt = so vorsichtig wie Österreich“). Rein.
 */
export function anfrageLandFuerMara(a: { land?: unknown; telefon?: unknown; email?: unknown; ip?: unknown } | null | undefined): MbLand | null {
  if (!a || String(a.ip ?? "") === "whatsapp") return null;
  // E-556 Runde 5 (09.12.2026, Gegenprüfung 4, Fund 1 beider Prüfer — FMA/E-488), vorher → nachher: Vorher nur die Spalte der Anfrage
  // (leadLand(a.land)). Telefon und Mail-Endung der Anfrage zählten bei Mara nicht — W/N, Terminbestätigung, Info-Mail und Cockpit
  // nehmen sie seit Runde 4 (landRohWieLeadLage). Folge: „Telefon +49, Mail .at“ hieß überall Österreich, nur Mara sprach nach den
  // Regeln für Deutschland. Nachher dieselbe Regel (landWieLeadLage), Österreich gewinnt; dazu die WhatsApp-Vorwahl (maraLand).
  return landWieLeadLage(a);
}

async function zahlenderPrivatkunde(nummer: string, personId: number | null, lauf: Lauf): Promise<boolean> {
  const k9 = nummer.slice(-9);
  const { produktkategorieSql } = await import("./fiaon-produktkategorie");
  const [z] = (await lauf.unsafe(`
    SELECT 1 AS ja FROM fiaon_applications a
      LEFT JOIN fiaon_persons p ON p.id = a.person_id
     WHERE a.merged_into IS NULL AND a.payment_status = 'paid' AND ${produktkategorieSql("a")} <> 'global'
       AND ((p.id IS NOT NULL AND (p.phone_key9 = $1 OR RIGHT(REGEXP_REPLACE(COALESCE(p.primary_phone, ''), '\\D', '', 'g'), 9) = $1))
         OR ($2::int IS NOT NULL AND a.person_id = $2::int))
     LIMIT 1`, [k9, personId])) as any[];
  return !!z;
}

/**
 * Ist diese Nummer ein Business-Kontakt (offene Global-Anfrage oder schon als Business gemerkt)? null = nein (dann gilt
 * alles wie bisher). Global-Kunden mit Vertrag erreichen diese Stelle nicht (E-272 sitzt davor). Wirft nie.
 */
export async function businessKontakt(nummerRoh: string, personId: number | null, lauf: Lauf = sqlPool): Promise<BusinessKontakt | null> {
  try {
    const nummer = waKanonisch(nummerRoh);
    if (!nummer) return null;
    await mbSchema(lauf);
    const [z] = (await lauf`SELECT * FROM fiaon_wa_global WHERE nummer = ${nummer}`) as any[];
    const { offeneAnfrageFuer, leadCodeSichern } = await import("./fiaon-lead-weg");
    let anfrageId: number | null = z?.anfrage_id ? Number(z.anfrage_id) : null;
    if (anfrageId) {
      const [ok] = (await lauf`SELECT 1 AS ja FROM fiaon_anfragen WHERE id = ${anfrageId} AND art = 'global' AND COALESCE(status, '') <> 'privat' AND NOT COALESCE(ist_test, FALSE)`) as any[];
      if (!ok) anfrageId = null;
    }
    if (!anfrageId) anfrageId = (await offeneAnfrageFuer(null, nummer, lauf))?.anfrageId ?? null;
    if (!anfrageId && !z) return null;
    if (await zahlenderPrivatkunde(nummer, personId, lauf)) return null;
    let a: any = null;
    // E-556 Runde 3 (K2-14): dazu land und ip — das Land seiner Anfrage geht vor der Vorwahl seiner WhatsApp-Nummer (anfrageLandFuerMara).
    if (anfrageId) [a] = (await lauf`SELECT id, name, firma, email, telefon, text, land, ip FROM fiaon_anfragen WHERE id = ${anfrageId}`) as any[];
    const link = anfrageId ? await leadCodeSichern(anfrageId, { lauf }).catch(() => null) : null;
    const [d] = anfrageId ? (await lauf`SELECT antworten, firma_id FROM fiaon_lead_dossier WHERE anfrage_id = ${anfrageId} ORDER BY id DESC LIMIT 1`.catch(() => [])) as any[] : [];
    const roh = Array.isArray(d?.antworten) ? d.antworten : (typeof d?.antworten === "string" ? (() => { try { return JSON.parse(d.antworten); } catch { return []; } })() : []);
    const antworten = (roh as LeadAntwort[]).filter((x) => x && x.frage && x.antwort).map((x) => antwortZeile(x));
    // 16.11.2026 (Befund 10.11.: fünfmal „vergeben“): Eine Anfrage aus WhatsApp trägt weder Name noch Firma noch E-Mail. Eine
    // zweite Global-Anfrage desselben Anschlusses (z. B. das Meta-Formular Sekunden später) füllt die LEEREN Felder — die
    // neueste zuerst. Gibt es keine, bucht Mara trotzdem (buchen: ohne E-Mail, die Bestätigung kommt über WhatsApp).
    let weitere: any[] = [];
    const k9 = nummerKey9(nummer);
    if (k9 && (!String(a?.name ?? "").trim() || !String(a?.firma ?? "").trim() || !String(a?.email ?? "").trim())) {
      weitere = (await lauf`
        SELECT name, firma, email FROM fiaon_anfragen
         WHERE art = 'global' AND id <> ${anfrageId ?? 0} AND NOT COALESCE(ist_test, FALSE) AND COALESCE(status, '') <> 'privat'
           AND created_at > NOW() - INTERVAL '60 days'
           AND RIGHT(REGEXP_REPLACE(COALESCE(telefon, ''), '\\D', '', 'g'), 9) = ${k9}
         ORDER BY created_at DESC LIMIT 5`.catch(() => [])) as any[];
    }
    const daten = kontaktErgaenzen(a, weitere);
    // Die Anrede nur aus SEINER Anfrage (wie bisher) — ein Formularname wie „Firma XY Restaurant“ gehört in keine Anrede.
    const name = String(a?.name ?? "").trim();
    const { leadAnredeZeile } = await import("@shared/fiaon-global-lead-texte");
    const anredeZeile = name ? leadAnredeZeile(name, "de") : "";
    const anrede = anredeZeile ? anredeZeile.replace(/^Guten Tag\s*/i, "").replace(/,\s*$/, "").trim() || null : null;
    if (anfrageId && !z) await zeileMerken(nummer, { anfrageId, firmaId: d?.firma_id ? Number(d.firma_id) : null }, lauf).catch(() => {});
    return {
      nummer, anfrageId, firmaId: z?.firma_id ? Number(z.firma_id) : (d?.firma_id ? Number(d.firma_id) : null),
      anrede, name: daten.name, firma: daten.firma, email: daten.email, telefon: String(a?.telefon ?? "").trim(),
      code: link?.code ?? null, link: link?.url ?? null,
      weg: istGespraechsweg(z?.weg) ? z.weg : null,
      englisch: /^Sprache:\s*Englisch/m.test(String(a?.text ?? "")),
      optin: !!z?.optin_am,
      antworten,
      land: anfrageLandFuerMara(a),
    };
  } catch (e) {
    console.error("[MARA-BUSINESS] businessKontakt:", String((e as Error)?.message || e).slice(0, 200));
    return null;
  }
}

/**
 * Eingang einer UNBEKANNTEN Nummer (waEingang, verwaisteNachziehen): Ist es ein Business-Kontakt, wird die Nummer gemerkt
 * und KEIN Privat-Lead angelegt. true = Business. Wirft nie (im Zweifel false = der alte Weg).
 */
export async function businessEingang(nummerRoh: string, text: string, lauf: Lauf = sqlPool): Promise<boolean> {
  try {
    const nummer = waKanonisch(nummerRoh);
    if (!nummer) return false;
    await mbSchema(lauf);
    const { leadCodeLesen, offeneAnfrageFuer } = await import("./fiaon-lead-weg");
    const code = kennungAusText(text);
    const ausCode = code ? await leadCodeLesen(code, { lauf }).catch(() => null) : null;
    if (ausCode) {
      await zeileMerken(nummer, { anfrageId: ausCode.anfrageId, firmaId: ausCode.firmaId, optinQuelle: "whatsapp_selbst" }, lauf);
      await wegSetzen(nummer, "whatsapp", "whatsapp_link", lauf).catch(() => {});
      return true;
    }
    const offen = await offeneAnfrageFuer(null, nummer, lauf);
    if (offen) {
      await zeileMerken(nummer, { anfrageId: offen.anfrageId, firmaId: offen.firmaId, optinQuelle: "whatsapp_selbst" }, lauf);
      return true;
    }
    const [schon] = (await lauf`SELECT 1 AS ja FROM fiaon_wa_global WHERE nummer = ${nummer}`) as any[];
    if (schon) return true;
    if (istGlobalEinstieg(text)) {
      // Website-Knopf ohne Kennung: eine neue Global-Anfrage (Daniel, Dossier, Justin) — nie die Privat-Strecke.
      const anfrageId = await anfrageAusWhatsapp(nummer, text, lauf).catch((e) => {
        console.error("[MARA-BUSINESS] Anfrage aus WhatsApp:", String(e?.message ?? e).slice(0, 160)); return null;
      });
      await zeileMerken(nummer, { anfrageId, optinQuelle: "whatsapp_selbst" }, lauf);
      await wegSetzen(nummer, "whatsapp", "whatsapp_link", lauf).catch(() => {});
      return true;
    }
    return false;
  } catch (e) {
    console.error("[MARA-BUSINESS] businessEingang:", String((e as Error)?.message || e).slice(0, 200));
    return false;
  }
}

async function anfrageAusWhatsapp(nummer: string, text: string, lauf: Lauf): Promise<number | null> {
  const { globalAnfrageAnnehmen } = await import("./fiaon-global-termin");
  const erg = await globalAnfrageAnnehmen({
    kontakt: {
      name: "", vorname: null, nachname: null, firma: "", email: "", telefon: `+${nummer}`,
      // E-556 Runde 4 (Gegenprüfung 3, Technik-Fund 5): nur 49/43/41 als Land, sonst leer — vorher bekam JEDE fremde Vorwahl die
      // Vorgabe „DE“; W, N, Info-Mail und Cockpit hielten so einen Lead dann für Deutschland statt für ein anderes Land.
      paket: null, paketText: null, land: mbLandAusNummer(nummer), sprache: "de",
    },
    wunschzeit: null,
    text: `Über WhatsApp an Mara (FIAON Global): „${String(text).slice(0, 400)}“`,
    ip: "whatsapp",
    herkunft: { wo: "WhatsApp (Mara Business)", quelle: "whatsapp", autor: "Mara" },
  });
  void lauf;
  return erg?.anfrageId ?? null;
}

/**
 * E-683 (Justin 31.12.2026: „wirklich vollständig auf unser Business-Konzept trainieren“): Ein alter Kontakt aus dem Privatbereich fragt nach dem
 * Geschäft — dann antwortet Mara Business statt des Satzes „Wir beantworten Ihr Anliegen schriftlich per E-Mail“. Nie bei zahlenden Privatkunden;
 * heikle Wörter (Kündigung, Widerruf, Anwalt …) prüft der Aufrufer vorher. true = ab jetzt Business-Kontakt. Wirft nie.
 */
export async function businessAusAltkontakt(nummerRoh: string, personId: number | null, text: string, lauf: Lauf = sqlPool): Promise<boolean> {
  try {
    const nummer = waKanonisch(nummerRoh);
    if (!nummer || !istGeschaeftsfrage(text) || await zahlenderPrivatkunde(nummer, personId, lauf)) return false;
    await mbSchema(lauf);
    const anfrageId = await anfrageAusWhatsapp(nummer, text, lauf).catch((e) => { console.error("[MARA-BUSINESS] Anfrage aus Altkontakt:", String(e?.message ?? e).slice(0, 160)); return null; });
    await zeileMerken(nummer, { anfrageId, optinQuelle: "whatsapp_selbst" }, lauf);
    await wegSetzen(nummer, "whatsapp", "whatsapp_link", lauf).catch(() => {});
    return true;
  } catch (e) { console.error("[MARA-BUSINESS] businessAusAltkontakt:", String((e as Error)?.message || e).slice(0, 200)); return false; }
}

// ── Der gewählte Weg ───────────────────────────────────────────────────────
/**
 * Merkt den Weg (telefon | mail | whatsapp). Wählt er E-Mail, schließt sich Daniels Anruf-Auftrag mit Vermerk
 * (leadStandSetzen), und Justin bekommt eine kurze Mail, dass er schreiben soll. 16.11.2026: Wählt er WhatsApp, bleibt der
 * Anruf-Auftrag OFFEN, bis ein Termin steht (dann schließt ihn die Buchung) — mit Vermerk und Wiedervorlage am nächsten
 * Werktag. Vorher schloss er sich sofort mit „bitte nicht anrufen“; scheiterte das Gespräch mit Mara, rief niemand an.
 * E-556 (08.12.2026): `gp` = wer das Erstgespräch führt (für die Verlaufszeile „Telefonat mit …“). Nicht übergeben = beim
 * Weg „telefon“ selbst lesen. Wirft nie.
 */
export async function wegSetzen(nummer: string, weg: Gespraechsweg, quelle: string, lauf: Lauf = sqlPool, gp?: MbGp): Promise<void> {
  try {
    await mbSchema(lauf);
    const [alt] = (await lauf`SELECT weg, anfrage_id, firma_id FROM fiaon_wa_global WHERE nummer = ${nummer}`) as any[];
    await lauf`
      INSERT INTO fiaon_wa_global (nummer, weg, weg_am, weg_quelle) VALUES (${nummer}, ${weg}, NOW(), ${quelle})
      ON CONFLICT (nummer) DO UPDATE SET weg = EXCLUDED.weg, weg_am = NOW(), weg_quelle = EXCLUDED.weg_quelle, updated_at = NOW()`;
    if (alt?.weg === weg) return;
    const anfrageId = alt?.anfrage_id ? Number(alt.anfrage_id) : null;
    if (!anfrageId) return;
    const firmaId = alt?.firma_id ? Number(alt.firma_id) : null;
    // Cockpit-Verlauf: was er gewählt hat. E-556: vorher immer „Telefonat mit Justin Schwarzott“ → mit der Gesprächsperson.
    if (firmaId) {
      const gpZeile = weg === "telefon" ? (gp !== undefined ? gp : await mbGespraechspersonLesen()) : null;
      await lauf`
        INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
        VALUES (${firmaId}, NULL, 'Mara (WhatsApp)', 'global', 'gespraechsweg', ${`Gesprächsweg gewählt: ${wegText(weg, gpZeile)}`})`.catch(() => {});
    }
    // E-692 (31.12.2026): Er möchte telefonieren — jetzt will er wirklich Hilfe. Begann er ohne Anruf-Aufgabe (zuerst die Prüfung), bekommt die
    // zuständige Person sie jetzt; bucht Mara danach ein Gespräch, schließt die Buchung sie. Steht schon ein Gespräch, braucht es keine.
    if (weg === "telefon") await import("./fiaon-lead-ohne-anruf").then((m) => m.telefonWunsch(anfrageId, firmaId, lauf)).catch(() => false);
    if (weg === "mail" || weg === "whatsapp") {
      const { leadStandSetzen } = await import("./fiaon-lead-takt");
      await leadStandSetzen({
        anfrageId, ereignis: weg === "mail" ? "weg_mail" : "weg_whatsapp", wer: { id: null, name: "Mara (WhatsApp)" },
        // WhatsApp: der Auftrag bleibt offen (auftragNachEreignis → offen_lassen) — Daniel ruft am nächsten Werktag an, falls bis
        // dahin kein Termin steht; bucht Mara vorher, schließt die Buchung ihn („termin_gebucht“).
        ...(weg === "whatsapp" ? { wiedervorlage: plusWerktage(berlinHeuteIso(), 1) } : {}),
      }, lauf).catch(() => {});
    }
    if (weg === "whatsapp") {
      // Er spricht jetzt auf WhatsApp mit Mara — die Nachfass-Mails aus js@ hören auf (Stopp „hat geantwortet“, E-476).
      // E-683: nicht, solange sein täglicher Prüf-Plan läuft (sonst endeten mit einem Tipp auf „WhatsApp“ auch die Erinnerungen).
      if (!(await (await import("./fiaon-pruef-whatsapp")).pruefPlanAktiv(anfrageId, lauf))) await lauf`UPDATE fiaon_lead_weg SET antwort_am = COALESCE(antwort_am, NOW()), updated_at = NOW() WHERE anfrage_id = ${anfrageId}`.catch(() => {});
    }
    if (weg === "mail") await anJustin(anfrageId, "wünscht das Gespräch per E-Mail", "Er hat auf WhatsApp „Per E-Mail“ gewählt — bitte schreib ihm aus js@ (Daniel ruft nicht an).", lauf);
  } catch (e) {
    console.error("[MARA-BUSINESS] wegSetzen:", String((e as Error)?.message || e).slice(0, 200));
  }
}

/** Eine kurze Mail an Justin (js@) zu einem Business-Lead. Wirft nie. */
async function anJustin(anfrageId: number | null, kurz: string, text: string, lauf: Lauf = sqlPool): Promise<void> {
  try {
    const [a] = anfrageId ? (await lauf`SELECT name, firma, email, telefon FROM fiaon_anfragen WHERE id = ${anfrageId}`) as any[] : [];
    const wer = [String(a?.name ?? "").trim(), String(a?.firma ?? "").trim()].filter(Boolean).join(" · ") || "Business-Lead";
    const { CRONS_AN } = await import("./fiaon-crons");
    if (!CRONS_AN) return;
    const { eigeneMailSenden } = await import("./fiaon-brevo");
    await eigeneMailSenden({
      an: "js@fiaon.com", name: "Justin Schwarzott",
      betreff: `WhatsApp: ${wer} ${kurz}`,
      text: [`Hallo Justin,`, ``, `${wer}${anfrageId ? ` (Anfrage #${anfrageId})` : ""}: ${text}`,
        a?.email ? `E-Mail: ${a.email}` : "", a?.telefon ? `Telefon: ${a.telefon}` : "", ``,
        `Den Chat siehst du im Chefbüro › WhatsApp-Raum.`].filter((z) => z !== "").join("\n"),
    });
  } catch (e) {
    console.error("[MARA-BUSINESS] Mail an Justin:", String((e as Error)?.message || e).slice(0, 160));
  }
}

// ── Freie Zeiten fürs Erstgespräch ─────────────────────────────────────────
/** „Donnerstag, 12.11., 14:00 Uhr“ aus Tag (JJJJ-MM-TT, Berlin) und Zeit. Rein. (Seit 16.11.2026 in shared/fiaon-mara-wa-termin.ts.) */
export const zeitText = waZeitText;
type FreiZeile = { tag: string; zeit: string; text: string; beginn?: string };
/**
 * Die freien Zeiten fürs Erstgespräch (E-556: im Kalender der Gesprächsperson — globalAngebotLaden liest globalKalenderPerson,
 * vorher „bei Justin“) — DIESELBE Quelle wie die Annahme (globalAngebotLaden → ergebnis.frei, mit Arbeitszeit,
 * Sperrzeiten E-498, Vorlauf, beiden Tagesdeckeln). `frei` = alle (für die Vorprüfung mit freieZeitFinden), `alle` = die
 * ersten 24 als Text für Mara, `angebot` = bis zu drei an verschiedenen Tagen (die frühesten).
 */
export async function freieZeiten(): Promise<{ angebot: FreiZeile[]; alle: FreiZeile[]; frei: FreiZeile[] }> {
  try {
    const { globalAngebotLaden } = await import("./fiaon-global-termin");
    const st = await globalAngebotLaden();
    const frei: FreiZeile[] = [...(st.ergebnis?.frei ?? [])]
      .sort((a: any, b: any) => `${a.tag} ${a.zeit}`.localeCompare(`${b.tag} ${b.zeit}`))
      .map((f: any) => ({ tag: String(f.tag), zeit: String(f.zeit), beginn: f.beginn ? String(f.beginn) : undefined, text: zeitText(String(f.tag), String(f.zeit)) }));
    return { angebot: waZeitAngebot(frei, 3), alle: frei.slice(0, 24), frei };
  } catch (e) {
    console.error("[MARA-BUSINESS] freie Zeiten:", String((e as Error)?.message || e).slice(0, 160));
    return { angebot: [], alle: [], frei: [] };
  }
}

// ── E-556 Runde 2 (T3): Wer führt einen GEBUCHTEN Termin? ───────────────────
/**
 * Der Gastgeber eines gebuchten Termins, so wie Maras Sätze ihn brauchen (MbGp): ein Termin über /justin (Quelle „gruender“)
 * oder im Kalender des Gründers → null (Justins Sätze und Vorlagen, byte-gleich wie vor E-556); ein anderes Konto → sein Name
 * (gespraechspersonFuerText — ohne brauchbaren Namen { name: null } = „wir“). undefined = nicht bestimmbar (kein Gastgeber, Konto
 * des Gründers nicht lesbar) — dann gilt die heutige Einstellung, wie vor Runde 2. Rein.
 */
export function terminGastgeber(t: { quelle?: string | null; agentId?: number | null; agentName?: string | null }, gruenderId: number | null): MbGp | undefined {
  if (t.quelle === "gruender") return null;
  const id = Number(t.agentId);
  if (t.agentId == null || !Number.isFinite(id) || id <= 0 || gruenderId == null) return undefined;
  if (id === gruenderId) return null;
  return { name: gespraechspersonFuerText(t.agentName) };
}
/** Die Person für einen Satz zu DIESEM Termin: sein Gastgeber — ohne Termin oder unbekannt die heutige Einstellung (`heute`). Rein. */
export function terminGp(termin: { wer?: MbGp } | null | undefined, heute: MbGp): MbGp {
  return termin && termin.wer !== undefined ? termin.wer : heute;
}
/** Das Konto des Gründers (dieselbe Quelle wie „Gespräche führt“: gruenderAgentId) — eine Minute gemerkt. Wirft nie (Störung = null). */
let gruenderMerker: { id: number | null; bis: number } | null = null;
async function gruenderKonto(): Promise<number | null> {
  if (gruenderMerker && gruenderMerker.bis > Date.now()) return gruenderMerker.id;
  let id: number | null = null;
  try { id = await (await import("../routes/fiaon-gruender-termin")).gruenderAgentId(); } catch { id = null; }
  gruenderMerker = { id: Number.isFinite(Number(id)) && Number(id) > 0 ? Number(id) : null, bis: Date.now() + 60_000 };
  return gruenderMerker.id;
}

/** Ein kommendes Lead-Gespräch dieses Kontakts (Text + Id + E-556 Runde 2: wer es führt, `wer`), sonst null. */
async function kommendesGespraech(k: BusinessKontakt, lauf: Lauf): Promise<{ id: number; text: string; beginn: Date; wer: MbGp | undefined } | null> {
  const { kommenderTerminFuerKontakt } = await import("./fiaon-lead-weg");
  const t = await kommenderTerminFuerKontakt(k.email || null, k.telefon || `+${k.nummer}`, lauf).catch(() => null);
  if (!t) return null;
  const b = new Date(t.beginn);
  const tag = berlinHeuteIso(b);
  const zeit = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(b);
  // E-556 Runde 2 (T3): der Gastgeber DIESES Termins — vorher galt für jeden Termin die heutige Einstellung „Gespräche führt“.
  const wer = terminGastgeber({ quelle: t.quelle, agentId: t.agentId, agentName: t.agentName }, t.quelle === "gruender" ? null : await gruenderKonto());
  return { id: t.terminId, text: zeitText(tag, zeit), beginn: b, wer };
}

/** Warum eine Buchung nicht stand — „nicht_frei“ ist die EINZIGE Art, die Mara als „nicht frei“ sagen darf. */
export type BuchenGrund = "nicht_frei" | "schon_gebucht" | "kontakt" | "fehler";
/** Diese Gründe aus globalTerminBuchen heißen: die Zeit ist (jetzt) nicht frei — alles andere ist kein „vergeben“. */
const NICHT_FREI_GRUENDE = ["nicht_angeboten", "belegt", "tag_voll", "zu_frueh", "zu_spaet", "kein_slot", "vergangenheit"];

/**
 * Bucht eine von Mara angebotene Zeit fürs Erstgespräch (E-556: im Kalender der Gesprächsperson, vorher „bei Justin“) über den
 * persönlichen Link der Anfrage. 16.11.2026: Der Kontakt wird OHNE
 * E-Mail-Pflicht gelesen (eine Anfrage aus WhatsApp hat keine — vorher scheiterte hier jede Buchung still), und das
 * Ergebnis sagt WARUM es nicht ging; bei „nicht frei“ kommen die frischen freien Zeiten mit (für zwei Alternativen).
 */
async function buchen(k: BusinessKontakt, tag: string, zeit: string): Promise<
  { ok: true; text: string; terminId: number | null } | { ok: false; grund: BuchenGrund; detail: string; frei: WaFreieZeit[] | null }
> {
  try {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tag) || !/^\d{2}:\d{2}$/.test(zeit)) return { ok: false, grund: "fehler", detail: "Zeit unlesbar", frei: null };
    const { globalTerminBuchen, globalKontaktLesen } = await import("./fiaon-global-termin");
    const kontakt = globalKontaktLesen(
      { name: k.name || "Business-Lead", firma: k.firma, email: k.email, telefon: k.telefon || `+${k.nummer}`, sprache: k.englisch ? "en" : "de" },
      { ohneMail: true },
    );
    if ("error" in kontakt) {
      console.error(`[MARA-BUSINESS] buchen …${k.nummer.slice(-4)}: Kontakt unvollständig (${kontakt.feld}) — an Justin.`);
      return { ok: false, grund: "kontakt", detail: `Kontakt unvollständig (${kontakt.feld})`, frei: null };
    }
    const erg: any = await globalTerminBuchen({ kontakt, tag, zeit, thema: "Über WhatsApp mit Mara (FIAON Global)", code: k.code });
    if (!erg?.ok) {
      const g = String(erg?.grund ?? "");
      const frei = Array.isArray(erg?.angebot?.ergebnis?.frei) ? (erg.angebot.ergebnis.frei as WaFreieZeit[]) : null;
      if (NICHT_FREI_GRUENDE.includes(g)) return { ok: false, grund: "nicht_frei", detail: g, frei };
      if (g === "schon_gebucht") return { ok: false, grund: "schon_gebucht", detail: g, frei: null };
      console.error(`[MARA-BUSINESS] buchen …${k.nummer.slice(-4)}: ${g || "unbekannt"} — ${String(erg?.error ?? "").slice(0, 120)}`);
      return { ok: false, grund: "fehler", detail: g || "unbekannt", frei: null };
    }
    const terminId = Number(erg.terminId ?? erg.termin?.id ?? 0) || null;
    if (terminId) await sqlPool`UPDATE fiaon_wa_global SET termin_gemeldet_id = ${terminId}, updated_at = NOW() WHERE nummer = ${k.nummer}`.catch(() => {});
    return { ok: true, text: zeitText(tag, zeit), terminId };
  } catch (e) {
    console.error("[MARA-BUSINESS] buchen:", String((e as Error)?.message || e).slice(0, 200));
    return { ok: false, grund: "fehler", detail: String((e as Error)?.message || e).slice(0, 120), frei: null };
  }
}

// ── Die Antwort ────────────────────────────────────────────────────────────
export interface MbEin {
  nummer: string;
  kontakt: BusinessKontakt;
  /** Verlauf (neueste zuerst), wie maraAntwortet ihn liest. */
  verlauf: any[];
  /** Die offenen Kundennachrichten (neueste zuerst). */
  offeneRein: any[];
  neuesteRein: any;
  /** Aus fiaon-whatsapp-mara.ts: Antwort vorbereiten (Versandtakt schickt nach 6–18 s). */
  vorbereiten: (nummer: string, antwort: string, aufId: number, frage: string, meta: { kunde?: string; handlung?: string }) => Promise<void>;
  /** Aus fiaon-whatsapp-mara.ts: eine Aufgabe für Justin (Klasse global, Betreiber-Brett). */
  anJustinUebergeben: (grund: string) => Promise<boolean>;
}

const istMaraVon = (v: unknown) => /^mara/i.test(String(v ?? ""));

/** Wer hat sich in diesem Gespräch schon als digitale Assistentin vorgestellt (frei oder per Vorlage)? */
function schonVorgestellt(verlauf: any[]): boolean {
  return verlauf.some((v) => v.richtung === "raus" && /digitale Assistentin|digital assistant/i.test(String(v.text ?? "")));
}

/** Chatverlauf fürs Modell (älteste zuerst, höchstens 16 Zeilen). */
function fuerModell(verlauf: any[]): { role: "user" | "assistant"; content: string }[] {
  return verlauf.slice(0, 16).slice().reverse()
    .filter((v) => String(v.text || v.knopf || "").trim())
    .map((v) => ({ role: v.richtung === "rein" ? "user" as const : "assistant" as const, content: String(v.text || v.knopf).slice(0, 1500) }));
}

export async function maraBusinessAntwortet(ein: MbEin): Promise<{ gesendet: boolean; grund: string }> {
  const { nummer, kontakt: k } = ein;
  const aufId = Number(ein.neuesteRein.id);
  const seinText = ein.offeneRein.slice().reverse().map((v) => String(v.text || v.knopf || "")).join(" · ").replace(/\s+/g, " ").trim();
  const ersteAntwort = !schonVorgestellt(ein.verlauf);
  const fertig = async (text: string, handlung: string) => {
    const t = ersteAntwort ? vorstellungVoran(text, k.englisch) : text;
    await ein.vorbereiten(nummer, t, aufId, seinText, { kunde: seinText, handlung: `Mara Business: ${handlung}` });
    return { gesendet: false, grund: `Mara Business: ${handlung} (liegt bereit)` };
  };

  if (!(await mbAn())) {
    await ein.anJustinUebergeben(`FIAON Global — Business-Lead schreibt auf WhatsApp: „${seinText.slice(0, 300)}“. Mara Business ist aus — bitte selbst antworten (WhatsApp-Raum).`);
    return { gesendet: false, grund: "Mara Business ist aus — Aufgabe für Justin." };
  }
  // Ein Lead, der auf WhatsApp schreibt, ist im Gespräch — die Nachfass-Mails aus js@ hören auf (E-476 Stopp „antwort“).
  // E-683 (31.12.2026): nur, wenn für ihn kein täglicher Prüf-Plan läuft. Vorher beendete eine einzige WhatsApp die Erinnerungen an seine
  // offene Prüfung; jetzt ist an diesem Tag Ruhe (er ist im Chat), und morgen geht der Plan weiter.
  const PW = await import("./fiaon-pruef-whatsapp");
  if (k.anfrageId && !(await PW.pruefPlanAktiv(k.anfrageId))) await sqlPool`UPDATE fiaon_lead_weg SET antwort_am = COALESCE(antwort_am, NOW()), updated_at = NOW() WHERE anfrage_id = ${k.anfrageId}`.catch(() => {});
  // Seine Prüfung, genau so weit, wie er sie ausgefüllt hat. Gibt es eine, führt Mara dorthin (shared/fiaon-mara-pruefung.ts).
  const eigenePruefung = (await PW.pruefungFuerMara({ anfrageId: k.anfrageId, nummer }))?.lage ?? null;
  // E-556 (08.12.2026): wer das Erstgespräch führt — EINMAL je Bearbeitung (gespraechsLageLesen) — und das Land aus seiner
  // WhatsApp-Nummer (49/43/41, sonst unbekannt = so vorsichtig wie Österreich). Beides geht an Sätze, Auftrag und Wand.
  // E-556 Runde 3 (K2-14): das Land zuerst aus SEINER Anfrage (k.land), dann aus der Nummer. Vorher nur die Nummer — ein Lead mit
  // „AT“ in der Anfrage und deutscher Handynummer bekam von Mara das Wissen für Deutschland (W, N und Info-Mail: Österreich).
  // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 2 — FMA/E-488): Österreich gewinnt immer. Sagt die Anfrage ODER die Vorwahl
  // seiner WhatsApp-Nummer Österreich, spricht Mara nach der Österreich-Regel (vorher hob ein „DE“ in der Anfrage die Wand für
  // eine +43-Nummer auf — lockerer als vor Runde 3, wo allein die Nummer zählte).
  const gp = await mbGespraechspersonLesen();
  // Runde 5: dieselbe Regel als reine Funktion (maraLand, mit Fällen geprüft).
  const land = maraLand(k.land, nummer);
  // E-683: Ohne eigene Seite führt sie zum Anfang der Prüfung (Deutschland, Österreich, Schweiz). Andere Länder: wie bisher das Gespräch.
  const pruefung = eigenePruefung ?? (land === "DE" || land === "AT" || land === "CH" ? { ...PRUEF_ALLGEMEIN, link: absoluteUrl(globalStartPfad(undefined, k.englisch ? "en" : "de")) } : null);

  // 1. Ein Knopf einer Business-Vorlage — feste Sätze, ohne KI (auch in der KI-Pause).
  const knopf = knopfAktion(ein.neuesteRein.text, ein.neuesteRein.knopf);
  if (knopf && ein.offeneRein.length === 1) {
    const termin = await kommendesGespraech(k, sqlPool).catch(() => null);
    // E-683: Ein alter Termin-Knopf, aber die Prüfung ist noch offen → erst die Prüfung, Hilfe gleich hier (kein neuer Termin von selbst).
    if (!termin && pruefung?.stand === "offen" && (knopf.art === "termin_ja" || (knopf.art === "weg" && knopf.weg === "telefon"))) {
      return fertig(satzErstPruefung(pruefung, k.englisch), "Termin gewünscht — zuerst in die Prüfung geführt");
    }
    if (knopf.art === "weg") {
      await wegSetzen(nummer, knopf.weg, "knopf", sqlPool, gp);
      // E-556 Runde 4 (Gegenprüfung 3, Fund 5): mit der Person des Falls — im Team-Modus „Justin Schwarzott schreibt Ihnen …“.
      if (knopf.weg === "mail") return fertig(satzWegMail(k.email || null, k.englisch, terminGp(termin, gp)), "Weg E-Mail gewählt — Justin informiert");
      if (knopf.weg === "whatsapp") return fertig(satzWegWhatsapp(k.englisch), "Weg WhatsApp gewählt");
      // E-556 Runde 2 (T3): Steht schon ein Termin, spricht Mara von SEINEM Gastgeber (terminGp) — die heutige Einstellung nur ohne Termin.
      if (termin) return fertig(satzPasst(termin.text, k.englisch, terminGp(termin, gp)), "Telefon gewählt — Gespräch steht schon");
      const z = await freieZeiten();
      return fertig(satzTelefon(z.angebot.map((x) => x.text), k.link, k.englisch, gp), "Telefon gewählt — Zeiten angeboten");
    }
    if (knopf.art === "termin_ja" || knopf.art === "verschieben") {
      const z = await freieZeiten();
      return fertig(satzTelefon(z.angebot.map((x) => x.text), k.link, k.englisch, gp), knopf.art === "verschieben" ? "will verschieben — neue Zeiten angeboten" : "Zeiten angeboten");
    }
    if (knopf.art === "spaeter") {
      await sqlPool`UPDATE fiaon_wa_global SET spaeter_am = NOW(), updated_at = NOW() WHERE nummer = ${nummer}`.catch(() => {});
      return fertig(satzSpaeter(k.englisch), "„Später“ — keine Nachfrage mehr");
    }
    if (knopf.art === "passt") return fertig(satzPasst(termin?.text ?? null, k.englisch, terminGp(termin, gp)), "Termin bestätigt");
    if (knopf.art === "antwort_lesen") {
      await ein.anJustinUebergeben(`FIAON Global — ${k.name || "der Lead"} möchte deine Antwort auf WhatsApp lesen (Knopf „Ja, bitte“). Das Fenster ist jetzt offen: bitte im WhatsApp-Raum senden.`);
      // E-556 Runde 3 (K2-11): vorher hier getippt („Herr Schwarzott schickt …“) → satzAntwortHier; mit Gesprächsperson „Justin Schwarzott“.
      return fertig(satzAntwortHier(k.englisch, terminGp(termin, gp)), "Antwort-Wunsch an Justin");
    }
  }

  // 2. Das Modell — mit Business-Gehirn, Wand und genau einem zweiten Versuch.
  const termin = await kommendesGespraech(k, sqlPool).catch(() => null);
  const zeiten = termin ? { angebot: [], alle: [], frei: [] } : await freieZeiten();
  const { erzaehltLesen } = await import("./fiaon-lead-weg");
  const erzaehlt = k.firmaId ? (await erzaehltLesen(k.firmaId).catch(() => [])).slice(0, 4).map((x) => x.text) : [];
  const anweisung = String((await einstellung(MB_SCHLUESSEL.anweisung)) ?? "").trim() || null;
  // E-556 Runde 3 (T2-4/K2-13): Steht schon ein Termin, gilt für Auftrag, Wand und Übergabe-Satz dessen Gastgeber (terminGp) — mit
  // Termin stehen keine freien Zeiten im Auftrag, die Person des Termins passt also für den ganzen Auftrag. Vorher → nachher: die
  // heutige Einstellung („Sein Erstgespräch mit <heutige Person> steht“, auch bei einem Termin in Justins Kalender; die Wand hielt
  // dann den richtigen Satz „Gespräch mit Herrn Schwarzott“ an) → der Gastgeber, wie in satzPasst, Terminnachricht und Erinnerung.
  // Ohne Termin bleibt es die heutige Einstellung.
  const gpFall = terminGp(termin, gp);
  const auftrag = pruefung ? pruefAuftrag({
    pruefung, anrede: k.anrede, firma: k.firma || null, antworten: k.antworten, erzaehlt, termin: termin?.text ?? null,
    freieZeiten: zeiten.alle.slice(0, 6).map((x) => `${x.text} [${x.tag} ${x.zeit}]`), ersteAntwort, englisch: k.englisch, anweisung, gespraechsperson: gpFall,
  }) : businessAuftrag({
    anrede: k.anrede, firma: k.firma || null, email: k.email || null, antworten: k.antworten, weg: k.weg, termin: termin?.text ?? null,
    freieZeiten: zeiten.alle.slice(0, 8).map((x) => `${x.text} [${x.tag} ${x.zeit}]`), link: k.link, ersteAntwort,
    englisch: k.englisch, erzaehlt, anweisung, gespraechsperson: gpFall, land,
  });
  const { kiAufruf, antwortLesen } = await import("./fiaon-postmeister-agent");
  const { kiModell } = await import("./fiaon-ki-kasse");
  const { sendePruefung } = await import("./fiaon-whatsapp");
  const nachrichten: any[] = [{ role: "system", content: auftrag }, ...fuerModell(ein.verlauf)];
  let obj: any = null;
  let funde: string[] = [];
  for (let versuch = 0; versuch < 2; versuch++) {
    try {
      const j = await kiAufruf({
        dienst: MB_DIENST, modell: kiModell("whatsapp"), schema: pruefung ? PRUEF_MB_SCHEMA : MB_SCHEMA, aufwand: "low", maxTokens: 3000, person: null,
        nachrichten: versuch === 0 ? nachrichten : [...nachrichten, { role: "user", content: `INTERN (nicht vom Kunden): Deine letzte Fassung verletzt diese Regeln — ${funde.join(" · ")}. Schreib die Nachricht neu, gleiche Aufgabe.` }],
      });
      obj = antwortLesen(j, "Mara Business");
    } catch (e: any) {
      const pausiert = /pausiert|KiPausiert|kasse/i.test(String(e?.name ?? "") + String(e?.message ?? ""));
      console.warn(`[MARA-BUSINESS] ${nummer.slice(-4)}: KI ${pausiert ? "pausiert" : "Fehler"}:`, String(e?.message ?? e).slice(0, 160));
      if (pausiert) return { gesendet: false, grund: "KI pausiert — Mara Business antwortet, sobald sie wieder da ist." };
      obj = null;
    }
    const text = String(obj?.antwort ?? "").trim();
    // E-556: die Wand kennt jetzt auch Gesprächsperson und Land (nur strenger). Runde 3 (T2-4): die Person des Falls (gpFall).
    // Runde 4 (Gegenprüfung 3, Fund 9c): dazu die Sprache — eine englische Antwort mit „Fast-Track“ hält die Wand an.
    funde = obj ? [...sendePruefung(text), ...(pruefung ? pruefMaraWand(text, { ersteAntwort, gp: gpFall, englisch: k.englisch, stand: pruefung.stand }) : businessWand(text, { ersteAntwort, gp: gpFall, land, englisch: k.englisch }))] : ["keine Antwort der KI"];
    if (!funde.length) break;
  }
  if (!obj || funde.length) {
    await ein.anJustinUebergeben(`FIAON Global — Mara Business konnte nicht sicher antworten (${funde.join(" · ").slice(0, 200)}). Er schreibt: „${seinText.slice(0, 300)}“ — bitte selbst antworten (WhatsApp-Raum).`);
    // E-556 Runde 3 (K2-11): mit Gesprächsperson „… an Justin Schwarzott weiter“ (ohne: byte-gleich „an Herrn Schwarzott“).
    return fertig(pruefung ? satzPruefRueckfall(pruefung, k.englisch) : satzUebergabe(k.englisch, gpFall), "Wand zweimal getroffen — an Justin übergeben");
  }

  // 3. Handeln: Weg, Termin, Notiz, Übergabe.
  let text = pruefung ? pruefLinkEinsetzen(String(obj.antwort), pruefung.link) : String(obj.antwort).trim();
  const handlungen: string[] = [];
  if (pruefung && obj.absage === true) {
    // Er möchte nicht mehr: Der ganze Plan endet, auch die E-Mails.
    await PW.pruefPlanBeenden({ anfrageId: k.anfrageId, nummer }, "WhatsApp: kein Interesse mehr");
    handlungen.push("kein Interesse mehr — alle Erinnerungen beendet");
  }
  if (istGespraechsweg(obj.weg) && obj.weg !== k.weg) { await wegSetzen(nummer, obj.weg, "chat", sqlPool, gp); handlungen.push(`Weg ${obj.weg}`); }
  if (obj.termin && !termin) {
    // 16.11.2026 (Befund 10.11.: fünfmal wörtlich „Diese Zeit ist leider gerade vergeben“, auch für Maras eigene Zeit — die
    // Anfrage aus WhatsApp hatte keine E-Mail, und JEDES Scheitern hieß „vergeben“). Jetzt: dieselbe Liste wie die Annahme,
    // EINE Regel (freieZeitFinden), seine eigenen Worte als Gegenprobe; „nicht frei“ nur, wenn die Zeit wirklich nicht frei
    // ist — dann sofort zwei konkrete freie Zeiten, und nie zweimal hintereinander dieselbe Absage.
    const letzteMara = String(ein.verlauf.find((v) => v.richtung === "raus" && String(v.text ?? "").trim())?.text ?? "") || null;
    const frei: WaFreieZeit[] = zeiten.frei.length ? zeiten.frei : (await freieZeiten()).frei;
    const e = waTerminEntscheiden({ modell: obj.termin, kunde: seinText, kontext: letzteMara, jetzt: new Date(), frei });
    const wunschText = (w: WaWunsch) => (w.tag && w.zeit ? zeitText(w.tag, w.zeit) : null);
    const wer = `${k.name || "Business-Lead"}${k.firma ? ` (${k.firma})` : ""}`;
    const nichtFrei = async (w: WaWunsch, alternativen: WaFreieZeit[]) => {
      const art = waAbsageArt(letzteMara, alternativen.length);
      // E-556 Runde 2 (T1): mit gp — die freien Zeiten sind die der heutigen Gesprächsperson. Vorher → nachher: „… ist bei Herrn
      // Schwarzott leider nicht frei“ immer → mit der Gesprächsperson (führt Justin: byte-gleich). Die Übergabe bleibt bei Justin.
      text = satzNichtFrei({ wunsch: wunschText(w), alternativen: alternativen.map((x) => zeitText(x.tag, x.zeit)), link: k.link, englisch: k.englisch, art, gp });
      if (art === "uebergabe") {
        // E-556: führt jemand aus dem Team, ist es kein „Gespräch mit dir“, sondern das Erstgespräch (der Knopf bucht bei der Gesprächsperson).
        await ein.anJustinUebergeben(`FIAON Global — ${wer} möchte auf WhatsApp ${gp ? `ein Erstgespräch${gp.name ? ` mit ${gp.name}` : ""}` : "ein Gespräch mit dir"}, aber ${wunschText(w) ?? "seine Wunschzeit"} ist nicht frei${alternativen.length ? " (zum zweiten Mal in Folge)" : ", und gerade ist keine Zeit frei"}. Bitte eine Zeit mit ihm festmachen und im Firmen-Cockpit „Termin bei Justin eintragen“ — er schrieb: „${seinText.slice(0, 200)}“`);
        handlungen.push("Zeit nicht frei — an Justin übergeben");
      } else {
        handlungen.push(`Zeit nicht frei — zwei freie Zeiten genannt (${alternativen.map((x) => `${x.tag} ${x.zeit}`).join(", ")})`);
      }
    };
    if (e.art === "buchen") {
      const b = await buchen(k, e.slot.tag, e.slot.zeit);
      if (b.ok) {
        // E-556 Runde 2 (T3): Hier bleibt das heutige gp richtig — Maras eigene Buchung landet im Kalender der heutigen
        // Gesprächsperson (globalTerminBuchen liest dieselbe Einstellung „Gespräche führt“), der Gastgeber ist also genau sie.
        text = satzGebucht(b.text, k.englisch, gp);
        handlungen.push(`Gespräch gebucht ${b.text}${e.quelle === "kunde" ? " (aus seinen eigenen Worten)" : ""}`);
      } else if (b.grund === "nicht_frei") {
        // In der Zwischenzeit vergeben (oder Vorlauf überschritten): die FRISCHEN freien Zeiten aus der Annahme.
        const frisch = b.frei ?? (await freieZeiten()).frei;
        await nichtFrei({ tag: e.slot.tag, zeit: e.slot.zeit }, zweiAlternativen(frisch, { tag: e.slot.tag, zeit: e.slot.zeit }));
      } else if (b.grund === "schon_gebucht") {
        const steht = await kommendesGespraech(k, sqlPool).catch(() => null);
        if (steht) text = satzPasst(steht.text, k.englisch, terminGp(steht, gp));
        else {
          // E-556 Runde 3 (K2-11): mit Gesprächsperson „… an Justin Schwarzott weiter“ (ohne: byte-gleich wie vorher).
          text = satzWunschWeitergegeben(zeitText(e.slot.tag, e.slot.zeit), k.englisch, gp);
          await ein.anJustinUebergeben(`FIAON Global — ${wer} möchte ${zeitText(e.slot.tag, e.slot.zeit)} (auf WhatsApp mit Mara), laut Kalender steht schon ein Gespräch, Mara findet es aber nicht. Bitte prüfen und ihm auf WhatsApp bestätigen.`);
        }
        handlungen.push("Gespräch stand schon");
      } else {
        // Ein technischer Fehler ist nie „vergeben“ — der Wunsch geht an Justin, der Kunde erfährt die Wahrheit.
        text = satzWunschWeitergegeben(zeitText(e.slot.tag, e.slot.zeit), k.englisch, gp);
        await ein.anJustinUebergeben(`FIAON Global — ${wer} möchte ${zeitText(e.slot.tag, e.slot.zeit)} (auf WhatsApp mit Mara vereinbart, die Zeit ist frei), aber Mara konnte nicht eintragen (${b.detail}). Bitte im Firmen-Cockpit „Termin bei Justin eintragen“ und ihm auf WhatsApp bestätigen.`);
        handlungen.push(`Eintragen ging nicht (${b.detail}) — an Justin übergeben`);
      }
    } else if (e.art === "rueckfrage") {
      text = satzRueckfrage(e.kandidaten.map((x) => zeitText(x.tag, x.zeit)), k.link, k.englisch);
      handlungen.push("Zeit nicht eindeutig — nachgefragt");
    } else {
      await nichtFrei(e.wunsch, e.alternativen);
    }
    // Wache: nie wörtlich dieselbe Absage wie eben (der Befund: fünfmal derselbe Satz). Hier steht kein Termin — gp ist die heutige Einstellung.
    if (letzteMara && waAbsageForm(text) && text.trim() === letzteMara.trim()) text = satzUebergabe(k.englisch, gp);
  }
  if (obj.notiz && k.firmaId) {
    const { erzaehltVermerken } = await import("./fiaon-lead-weg");
    await erzaehltVermerken(k.firmaId, `WhatsApp: ${String(obj.notiz).slice(0, 500)}`, { id: null, name: "Mara (WhatsApp)" }).catch(() => {});
    handlungen.push("Notiz fürs Dossier");
  }
  if (obj.uebergabe) {
    await ein.anJustinUebergeben(`FIAON Global — ${k.name || "Business-Lead"}${k.firma ? ` (${k.firma})` : ""} auf WhatsApp: ${String(obj.uebergabe).slice(0, 300)} — er schrieb: „${seinText.slice(0, 200)}“`);
    handlungen.push("an Justin übergeben");
  }
  return fertig(text, handlungen.join(", ") || "Antwort");
}

// ═══════════════════════════════════════════════════════════════════════════
// DER TAKT (alle 5 Minuten): Ja verknüpfen, Begrüßung, Termin, Erinnerung, nicht erreicht, eine Nachfrage
// ═══════════════════════════════════════════════════════════════════════════
const VORLAGE = {
  willkommen: "fiaon_gl_willkommen", termin: "fiaon_gl_termin", erinnerung: "fiaon_gl_erinnerung",
  nichtErreicht: "fiaon_gl_nicht_erreicht", nachfrage: "fiaon_gl_nachfrage",
} as const;
/**
 * E-556: die neuen Fassungen mit der Gesprächsperson als {{2}} (die alten nennen Justin und bleiben, wie Meta sie freigab).
 * Runde 2 (K9/T8): dazu Begrüßung und Nachfrage — vorher gingen sie auch im Team-Modus mit „Herr Schwarzott legt den Weg fest“
 * bzw. „ein persönliches Gespräch mit Herrn Schwarzott“ hinaus.
 */
const VORLAGE_V2 = {
  termin: "fiaon_gl_termin_v2", erinnerung: "fiaon_gl_erinnerung_v2", willkommen: "fiaon_gl_willkommen_v2", nachfrage: "fiaon_gl_nachfrage_v2",
} as const;
export type GespraechsVorlageArt = "termin" | "erinnerung" | "willkommen" | "nachfrage";

/**
 * E-556 Runde 2 (K9/T8): {{2}} der neuen Begrüßung und Nachfrage („Ihr Erstgespräch führt {{2}} aus unserem Team“) — der volle
 * Name; ohne brauchbaren Namen „jemand“ (nie Justin, nie „Herr/Frau“ geraten). Termin und Erinnerung sagen „mit {{2}}“ und nehmen
 * mbVorlagePerson („unserem Team“). Rein.
 */
export function vorlagePersonFuehrt(gp: { name: string | null }): string {
  return gp.name ?? "jemand";
}

/**
 * E-556 (08.12.2026): DIE VORLAGEN-WEICHE. Führt Justin (gp null): die alte Vorlage wie bisher ({{1}} Anrede, bei Termin und
 * Erinnerung {{2}} Zeit), sobald nutzbar. Führt jemand aus dem Team: die neue Fassung (…_v2: {{1}} Anrede, {{2}} Gesprächsperson,
 * bei Termin und Erinnerung {{3}} Zeit), sobald Meta sie freigibt; bis dahin KEINE Vorlage (die alte nennt Justin) — die Meldung
 * wartet wie vor jeder Freigabe, die Bestätigung per Mail läuft ohnehin, und im offenen 24-Stunden-Fenster geht der freie Satz.
 * Runde 2 (K9/T8): auch für Begrüßung und Nachfrage (vorher an der Weiche vorbei). null = keine Vorlage. Rein.
 */
export function gespraechsVorlage(
  art: GespraechsVorlageArt,
  ein: { gp: MbGp | undefined; anrede: string; zeit?: string; nutzbar: (name: string) => boolean },
): { vorlage: string; werte: string[] } | null {
  const mitZeit = art === "termin" || art === "erinnerung";
  const zeit = String(ein.zeit ?? "").trim();
  if (mitZeit && !zeit) return null;
  if (!ein.gp) return ein.nutzbar(VORLAGE[art]) ? { vorlage: VORLAGE[art], werte: mitZeit ? [ein.anrede, zeit] : [ein.anrede] } : null;
  if (!ein.nutzbar(VORLAGE_V2[art])) return null;
  return mitZeit
    ? { vorlage: VORLAGE_V2[art], werte: [ein.anrede, mbVorlagePerson(ein.gp), zeit] }
    : { vorlage: VORLAGE_V2[art], werte: [ein.anrede, vorlagePersonFuehrt(ein.gp)] };
}

/** E-683 (Justin 31.12.2026: „genau jeder soll zuerst die Prüfung machen“): Deutsch und DE/AT/CH → die Prüfung, sonst weiter das Gespräch. Rein. */
export function pruefWegFuer(k: { land?: MbLand | null; englisch: boolean }, nummer: string): boolean {
  return !k.englisch && ["DE", "AT", "CH"].includes(String(maraLand(k.land, nummer)));
}

/** E-556 Runde 2 (T2): der Stand an der Zeile, solange die neue Begrüßung im Team-Modus auf Metas Freigabe wartet (Muster „wartet: …“). */
export const BEGRUESSUNG_WARTET_V2 = `wartet: ${VORLAGE_V2.willkommen} noch nicht von Meta freigegeben, das Erstgespräch führt die Gesprächsperson`;

// ── E-556 Runde 3 (09.12.2026, T2-5): „WARTET“ NUR, SOLANGE META WIRKLICH NOCH PRÜFT ──────────────────────────────
// Befund (Gegenprüfung 2): Der Vermerk „wartet“ fragte nur, ob die neue Vorlage NICHT nutzbar ist — „Meta prüft noch“ und „Meta hat
// abgelehnt“ sahen gleich aus. Lehnte Meta fiaon_gl_willkommen_v2 oder fiaon_gl_termin_v2 ab, bekäme im Team-Modus kein Lead mehr
// seine Begrüßung bzw. Terminnachricht, und der Wächter „Lead-Kette“ zeigte dauerhaft nur gelb, ohne Mail (vor Runde 2: rot mit Mail).
// Jetzt liest der Takt Metas Stand (vorlagenStand, EINMAL je Lauf und nur, wenn eine Meldung wartet) und vermerkt „wartet“ nur, solange
// die Vorlage in Prüfung oder noch nicht eingereicht ist. Bei jedem anderen Stand (abgelehnt, pausiert, abgeschaltet …) setzt er
// keinen Vermerk und nimmt einen gesetzten zurück — der Wächter meldet dann rot, mit Mail an Justin.
/** Metas Stände, in denen eine eingereichte Vorlage noch auf dem Weg zur Freigabe ist (APPROVED: eben freigegeben, der Freigabe-Speicher zieht binnen fünf Minuten nach). */
const META_WARTE_STAENDE: readonly string[] = ["PENDING", "IN_APPEAL", "APPROVED"];
/**
 * Wartet die Vorlage `name` bei Meta noch — oder hat Meta entschieden? `stand` = Metas Liste (Name + Stand), null = nicht lesbar.
 *   „wartet“     in Prüfung (PENDING, IN_APPEAL), eben freigegeben — oder noch nicht eingereicht (steht nicht in Metas Liste; der Lauf
 *                wa_vorlagen_einreichen reicht sie von selbst ein)
 *   „abgelehnt“  REJECTED, PAUSED, DISABLED und jeder andere Stand — kein Vermerk „wartet“: der Wächter meldet rot, mit Mail an Justin
 *   „unbekannt“  Metas Liste war nicht lesbar — der Takt lässt die Zeile, wie sie ist (kein neuer Vermerk; es bleibt beim Rot)
 * Rein.
 */
export function v2MetaUrteil(stand: readonly { name: string; status: string }[] | null | undefined, name: string): "wartet" | "abgelehnt" | "unbekannt" {
  if (!stand) return "unbekannt";
  const st = stand.filter((t) => t.name === name).map((t) => String(t.status ?? "").trim().toUpperCase());
  if (!st.length) return "wartet";
  return st.some((s) => META_WARTE_STAENDE.includes(s)) ? "wartet" : "abgelehnt";
}
/**
 * E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Technik-Fund 6 — Rest von T2-5): Scheitert schon das EINREICHEN einer Vorlage (Meta
 * lehnt das Anlegen ab, oder die Hauswand hält ihren Text an), steht sie nie in Metas Liste — sie zählte dann ohne Ende als „wartet“
 * (gelb, ohne Mail). Nachher hängt der Takt die Fehler des letzten Einreich-Laufs an: jede dort genannte Vorlage, die NICHT in Metas
 * Liste steht, bekommt den Stand „EINREICHEN_GESCHEITERT“ — v2MetaUrteil macht daraus von selbst „abgelehnt“ (rot, mit Mail). Rein.
 */
export function einreichFehlerAnhaengen(
  stand: readonly { name: string; status: string }[], fehler: readonly { name?: unknown }[] | null | undefined,
): { name: string; status: string }[] {
  const da = new Set(stand.map((t) => t.name));
  const gescheitert = (fehler ?? []).map((f) => String(f?.name ?? "").trim()).filter((n) => n && n !== "—" && !da.has(n));
  return [...stand, ...Array.from(new Set(gescheitert)).map((name) => ({ name, status: "EINREICHEN_GESCHEITERT" }))];
}
/** Metas Stand unserer Vorlagen (Name + Stand) für v2MetaUrteil — null, wenn Meta gerade nicht lesbar ist. Wirft nie. */
async function metaVorlagenLesen(): Promise<{ name: string; status: string }[] | null> {
  try {
    const { vorlagenStand } = await import("./fiaon-whatsapp");
    const stand = (await vorlagenStand()).map((t) => ({ name: t.name, status: t.status }));
    // Die Fehler des letzten Einreich-Laufs (im Arbeitsspeicher; nach einem Neustart leer, bis der Lauf wieder lief — dann gilt „wartet“).
    const fehler = await import("../routes/fiaon-chef-auskunft").then((m) => m.einreichenStand().fehler).catch(() => []);
    return einreichFehlerAnhaengen(stand, fehler);
  } catch (e) {
    console.error("[MARA-BUSINESS] Stand der Vorlagen bei Meta:", String((e as Error)?.message ?? e).slice(0, 160));
    return null;
  }
}
const WILLKOMMEN_MAX_TAG = 40;
/** E-487 (09.11.2026): so viele Anfragen prüft die Begrüßung je Takt — die neuesten zuerst (vorher 30, die ältesten zuerst). */
export const WA_KANDIDATEN = 60;

/**
 * Die Formular-Namen mit WhatsApp-Satz: die Formular-Fassung 2 (E-476 Danke-Knopf + E-481 WhatsApp-Satz, Namen aus
 * META_FASSUNG2_NAMEN) und jede spätere Fassung mit „WhatsApp“ im Namen (das prüft die Abfrage mit ILIKE).
 */
export async function waFormularNamen(): Promise<string[]> {
  const { META_FASSUNG2_NAMEN } = await import("@shared/fiaon-lead-weg");
  return Object.values(META_FASSUNG2_NAMEN) as string[];
}

/** Die WhatsApp-Nummer einer Anfrage-Zeile (telefon, land, ip): Formular mit Land; aus WhatsApp so, wie sie kam. Rein. */
export function nummerDerAnfrage(a: { telefon?: unknown; land?: unknown; ip?: unknown } | null | undefined): string | null {
  if (!a) return null;
  return anfrageNummer(a.telefon, a.land ? String(a.land) : null, { ausWhatsapp: String(a.ip ?? "") === "whatsapp" });
}

export interface WaJaZeile { nummer: string; anfrageId: number | null; optinAm: Date | null; optinQuelle: string | null; optinText: string | null }

/**
 * E-487 (09.11.2026): An welche Nummer geht die Nachricht zu einer Anfrage, und auf welches Ja stützt sie sich? Rein.
 *   1. Ein Ja am selben Anschluss (gleiche letzte neun Ziffern — auch eine früher als „+1“ gelesene Zeile) → die Nummer der Anfrage.
 *   2. Ein Ja an DIESER Anfrage für einen anderen Anschluss (z. B. im Buchungsformular eine zweite Nummer) → genau diese Nummer.
 *   3. Das Meta-Formular mit WhatsApp-Satz (Fassung 2) → die Nummer der Anfrage.
 * Sonst null: ohne Ja schreibt Mara nie zuerst.
 */
export function waZielFuerAnfrage(ein: { anfrageId: number; nummer: string | null; ja: readonly WaJaZeile[]; formular: boolean }): { nummer: string; quelle: string; am: Date | null; text: string | null } | null {
  const k9 = ein.nummer ? nummerKey9(ein.nummer) : "";
  const amAnschluss = ein.nummer ? ein.ja.find((z) => !!z.optinAm && (z.nummer === ein.nummer || (!!k9 && nummerKey9(z.nummer) === k9))) : undefined;
  if (ein.nummer && amAnschluss) return { nummer: ein.nummer, quelle: amAnschluss.optinQuelle || "website", am: amAnschluss.optinAm, text: amAnschluss.optinText };
  const anAnfrage = ein.ja.find((z) => !!z.optinAm && z.anfrageId === ein.anfrageId && /^\d{8,15}$/.test(z.nummer));
  if (anAnfrage) return { nummer: anAnfrage.nummer, quelle: anAnfrage.optinQuelle || "website", am: anAnfrage.optinAm, text: anAnfrage.optinText };
  if (ein.formular && ein.nummer) return { nummer: ein.nummer, quelle: "formular", am: null, text: null };
  return null;
}

function jaZeile(z: any): WaJaZeile {
  return {
    nummer: String(z.nummer), anfrageId: z.anfrage_id ? Number(z.anfrage_id) : null, optinAm: z.optin_am ? new Date(z.optin_am) : null,
    optinQuelle: z.optin_quelle ? String(z.optin_quelle) : null, optinText: z.optin_text ? String(z.optin_text) : null,
  };
}

/** Alle Ja-Zeilen, die zu einer Anfrage gehören können (Nummer, Anfrage, gleicher Anschluss). */
async function jaZeilenFuer(anfrageId: number, nummer: string | null, lauf: Lauf): Promise<WaJaZeile[]> {
  const k9 = nummer ? nummerKey9(nummer) : "";
  const zeilen = (await lauf`
    SELECT * FROM fiaon_wa_global
     WHERE optin_am IS NOT NULL
       AND (anfrage_id = ${anfrageId} OR (${nummer ?? ""} <> '' AND nummer = ${nummer ?? ""}) OR (${k9} <> '' AND RIGHT(nummer, 9) = ${k9}))
     ORDER BY optin_am`.catch(() => [])) as any[];
  return zeilen.map(jaZeile);
}

/**
 * E-487 (09.11.2026): Ja-Zeilen ohne Anfrage verknüpfen — „der Takt findet das Ja per anfrage_id oder letzten 9 Ziffern“.
 * Befund (Produktion nur gelesen): Die Website-Ja der Buchungen vom 05.–07.11. trugen anfrage_id NULL, eine davon eine als
 * +1 gelesene Nummer — die Terminnachricht auf WhatsApp erreichte keinen. Gesucht wird die jüngste Global-Anfrage (60 Tage,
 * kein Test, kein Privat-Weg) am selben Anschluss. Gleiche Nummer → verknüpfen. Falsch gelesene Nummer → die Zeile zieht
 * auf die richtige Nummer um; steht die richtige schon da, übernimmt sie das Ja, und die falsche fällt weg (nur ohne eigenen
 * Verlauf). Nur Formular- und Telefon-Jas — nie eine Nummer, die uns selbst auf WhatsApp geschrieben hat. Wirft nie.
 */
async function jaVerknuepfen(lauf: Lauf): Promise<number> {
  const offen = (await lauf`
    SELECT * FROM fiaon_wa_global
     WHERE optin_am IS NOT NULL AND anfrage_id IS NULL AND created_at > NOW() - INTERVAL '60 days'
       AND COALESCE(optin_quelle, '') NOT LIKE 'whatsapp%' AND nummer ~ '^[0-9]{8,15}$'
     ORDER BY created_at DESC LIMIT 50`.catch(() => [])) as any[];
  let n = 0;
  for (const g of offen) {
    try {
      const alt = String(g.nummer);
      const k9 = nummerKey9(alt);
      if (!k9) continue;
      const [a] = (await lauf`
        SELECT id, telefon, land, ip FROM fiaon_anfragen
         WHERE art = 'global' AND NOT COALESCE(ist_test, FALSE) AND COALESCE(status, '') <> 'privat'
           AND created_at > NOW() - INTERVAL '60 days'
           AND RIGHT(REGEXP_REPLACE(COALESCE(telefon, ''), '\\D', '', 'g'), 9) = ${k9}
         ORDER BY created_at DESC LIMIT 1`.catch(() => [])) as any[];
      if (!a) continue;
      const richtig = nummerDerAnfrage(a);
      if (!richtig || nummerKey9(richtig) !== k9) continue;
      const anfrageId = Number(a.id);
      if (richtig === alt) {
        await lauf`UPDATE fiaon_wa_global SET anfrage_id = ${anfrageId}, updated_at = NOW() WHERE nummer = ${alt} AND anfrage_id IS NULL`;
        n++;
        continue;
      }
      const [umgezogen] = (await lauf`
        UPDATE fiaon_wa_global SET nummer = ${richtig}, anfrage_id = ${anfrageId}, updated_at = NOW()
         WHERE nummer = ${alt} AND anfrage_id IS NULL AND NOT EXISTS (SELECT 1 FROM fiaon_wa_global x WHERE x.nummer = ${richtig})
        RETURNING nummer`.catch(() => [])) as any[];
      if (!umgezogen) {
        await zeileMerken(richtig, { anfrageId, optinQuelle: g.optin_quelle ? String(g.optin_quelle) : "website", optinAm: new Date(g.optin_am), optinText: g.optin_text ? String(g.optin_text) : null }, lauf);
        await lauf`
          DELETE FROM fiaon_wa_global
           WHERE nummer = ${alt} AND anfrage_id IS NULL AND willkommen_am IS NULL AND weg IS NULL AND termin_gemeldet_id IS NULL
             AND erinnert_id IS NULL AND nicht_erreicht_id IS NULL AND nachfrage_am IS NULL`.catch(() => {});
      }
      console.log(`[MARA-BUSINESS] Ja zu WhatsApp verknüpft: Anfrage #${anfrageId} (Nummer …${alt.slice(-4)}${richtig !== alt ? ", falsch gelesen — umgezogen" : ""}).`);
      n++;
    } catch (e) {
      console.error("[MARA-BUSINESS] Ja verknüpfen:", String((e as Error)?.message || e).slice(0, 160));
    }
  }
  return n;
}

/** Ein STOPP von dieser Nummer, jemals? (Werbesperre und Sperren prüft waSenden zusätzlich.) */
async function hatStopp(nummer: string, lauf: Lauf): Promise<boolean> {
  const { istStopp } = await import("./fiaon-whatsapp-mara");
  const zeilen = (await lauf`SELECT text, knopf FROM fiaon_whatsapp WHERE nummer = ${nummer} AND richtung = 'rein' ORDER BY id DESC LIMIT 60`.catch(() => [])) as any[];
  return zeilen.some((z) => istStopp(z.text, z.knopf));
}

/**
 * E-487 Nachbesserung (Gutachten, 09.11.2026): WARUM MARA AN DIESE NUMMER BEWUSST NICHTS ZUERST SCHICKT — EINE Prüfung für
 * den Takt (Schritt 1 Begrüßung, Schritte 2–5) und den Wächter „Lead-Kette“. Vorher kannte nur der Takt die Gründe; der
 * Wächter meldete solche Leads rot — bis zu drei Tage lang, alle 4 Stunden eine Mail an Justin, für Fälle, die nie lösbar
 * sind. Die Gründe:
 *   · STOPP von dieser Nummer — jemals (hatStopp);
 *   · auf WhatsApp nicht erreichbar: Meta 131026 („undeliverable“: kein WhatsApp, alte App), seitdem weder eine Nachricht von
 *     ihm noch eine zugestellte von uns — dieselbe Regel wie WA_GESPERRTE_NUMMERN_SQL (E-244), auch wenn Meta die Begrüßung
 *     erst annahm und der Status-Webhook sie danach auf „fehler“ setzte;
 *   · nur vor der Begrüßung (Werbe-Vorlage): Werbung abbestellt (131050), Metas Werbegrenze je Empfänger (131049, 7 Tage),
 *     schon ein WhatsApp-Verlauf in den letzten 30 Tagen (ohne Maras eigene gescheiterte Business-Vorlage — die ist ein
 *     Fehlschlag, kein Gespräch) und ein zahlender Privatkunde (Mara Privat ist zuständig; businessKontakt gäbe null).
 *     Für Terminnachricht und Co. („folge“) zählen nur STOPP und 131026: ein Text im offenen 24-Stunden-Fenster darf auch
 *     nach 131050 hinaus, eine Vorlage hält waSenden dann selbst an (waVorlagenSperre).
 * null = nichts davon. Wirft nie (ein Lesefehler = null: der Takt versucht es, waSenden prüft seine Sperren ohnehin).
 */
export async function waAuslassGrund(nummer: string, art: "begruessung" | "folge" | "pruefung", lauf: Lauf = sqlPool): Promise<string | null> {
  try {
    if (await hatStopp(nummer, lauf)) return "er hat STOPP geschrieben";
    const [s] = (await lauf`
      SELECT
        EXISTS (SELECT 1 FROM fiaon_whatsapp wu
                 WHERE wu.nummer = ${nummer} AND wu.richtung = 'raus' AND wu.status = 'fehler'
                   AND (wu.fehler LIKE ${`(#${WA_CODE_UNZUSTELLBAR})%`} OR wu.fehler ILIKE '%undeliverable%')
                   AND NOT EXISTS (SELECT 1 FROM fiaon_whatsapp wl WHERE wl.nummer = wu.nummer
                                    AND ((wl.richtung = 'rein' AND wl.created_at > wu.created_at)
                                      OR (wl.richtung = 'raus' AND GREATEST(wl.zugestellt_am, wl.gelesen_am) > wu.created_at)))) AS unzustellbar,
        EXISTS (SELECT 1 FROM fiaon_whatsapp wa
                 WHERE wa.nummer = ${nummer} AND wa.richtung = 'raus' AND wa.status = 'fehler'
                   AND wa.fehler LIKE ${`(#${WA_CODE_WERBUNG_ABBESTELLT})%`}) AS abbestellt,
        EXISTS (SELECT 1 FROM fiaon_whatsapp wm
                 WHERE wm.nummer = ${nummer} AND wm.richtung = 'raus' AND wm.status = 'fehler'
                   AND wm.fehler LIKE ${`(#${WA_CODE_MARKETING_GRENZE})%`}
                   AND wm.created_at > NOW() - ${WA_MARKETING_PAUSE_TAGE}::int * INTERVAL '1 day') AS werbegrenze,
        EXISTS (SELECT 1 FROM fiaon_whatsapp wv
                 WHERE wv.nummer = ${nummer} AND wv.created_at > NOW() - INTERVAL '30 days'
                   AND NOT (COALESCE(wv.vorlage, '') LIKE 'fiaon_gl_%' AND COALESCE(wv.status, '') = 'fehler')) AS verlauf`) as any[];
    if (s?.unzustellbar) return "auf WhatsApp nicht erreichbar (Meta: kein WhatsApp)";
    // 21.12.2026 (Alarm „WhatsApp hängt #159“): Auch Terminnachricht und Erinnerung gehen nie an einen zahlenden Privatkunden — businessKontakt gibt
    // dem Takt dort null. Nur diese Prüfung wusste es nicht: Der Wächter „Lead-Kette“ meldete den Fall rot, alle vier Stunden mit Mail an Justin.
    if (art === "folge") return (await zahlenderPrivatkunde(nummer, null, lauf)) ? "zahlender Privatkunde (Mara Privat ist zuständig)" : null;
    if (s?.abbestellt) return "hat Werbung auf WhatsApp abbestellt (Meta)";
    if (s?.werbegrenze) return "Metas Werbegrenze für diese Nummer (7 Tage Pause)";
    if (s?.verlauf && art === "begruessung") return "schon ein WhatsApp-Verlauf (30 Tage)";
    if (await zahlenderPrivatkunde(nummer, null, lauf)) return "zahlender Privatkunde (Mara Privat ist zuständig)";
    return null;
  } catch (e) {
    console.error("[MARA-BUSINESS] Auslass-Grund:", String((e as Error)?.message || e).slice(0, 160));
    return null;
  }
}

/** E-487 Nachbesserung: dazu gebremst (die Bremse hielt an — nichts ging an Meta) und Metas Code (Meta lehnte synchron ab). */
async function vorlageSenden(nummer: string, vorlage: string, werte: string[], knopfWert?: string): Promise<{ ok: boolean; grund?: string; gebremst: boolean; code: number | null }> {
  // E-556 Runde 2: die neue Begrüßung (…_v2) ist genauso der erste Kontakt eines frischen Leads wie die alte (Bremse, E-487).
  const erg: any = await waSenden(nummer, { vorlage, werte, ...(knopfWert ? { knopfWert } : {}) }, { personId: null, leadId: null, von: "Mara", frischerLead: vorlage === VORLAGE.willkommen || vorlage === VORLAGE_V2.willkommen || vorlage === PRUEF_WA_WILLKOMMEN || vorlage === PRUEF_WA_WILLKOMMEN_ALLGEMEIN });
  return { ok: !!erg?.ok, grund: erg?.grund, gebremst: !!erg?.gebremst, code: erg?.code ? Number(erg.code) : null };
}
async function textSenden(nummer: string, text: string): Promise<{ ok: boolean }> {
  const erg: any = await waSenden(nummer, { text }, { personId: null, leadId: null, von: MB_VON });
  return { ok: !!erg?.ok };
}

// ═══════════════════════════════════════════════════════════════════════════
// E-580 PUNKT 3 (17.12.2026, Meeting 16.12., Entscheidung): WHATSAPP NACH EINEM NICHT ERREICHTEN ANRUF
//
// Die Regel steht rein in shared/fiaon-wa-anruf-nicht-erreicht.ts (waAnrufNePlan). Hier: die Lage lesen, die Nummer ATOMAR
// beanspruchen (anruf_ne_am — Ergebnis-Knopf und Telefon-Rückmeldung können gleichzeitig kommen), senden, im Verlauf der Karte
// festhalten. Gerufen aus Raum Firmen (firmaAnrufSpeichern), offenen Angeboten (angebotKontaktSpeichern) und der Telefonie
// (Twilio-Status no-answer/busy). Wirft nie. Der Prüfstand gibt Sender, Uhr und Freigaben hinein (nichts geht an Meta).
// ═══════════════════════════════════════════════════════════════════════════
export interface WaAnrufNeErgebnis { gesendet: boolean; grund: string | null; nummer: string | null; art?: "vorlage" | "text" }
export interface WaAnrufNeOptionen {
  lauf?: Lauf; jetzt?: Date;
  /** Prüfstand: statt waSenden. */
  senden?: { vorlage: (nummer: string, vorlage: string, werte: string[], knopfWert?: string) => Promise<{ ok: boolean; grund?: string; gebremst?: boolean }>; text: (nummer: string, text: string) => Promise<{ ok: boolean }> };
  /** Prüfstand: die bei Meta freigegebenen Vorlagen (sonst freigegebeneVorlagen()). */
  vorlagenFrei?: Set<string>;
  /** Prüfstand: WhatsApp eingerichtet? (sonst waKonfig().bereit) */
  waBereit?: boolean;
}

export async function waNachAnrufNichtErreicht(
  ein: { telefon?: string | null; firmaId?: number | null; personId?: number | null; anlass: "firmen" | "angebot" | "telefon"; wer: string },
  opt: WaAnrufNeOptionen = {},
): Promise<WaAnrufNeErgebnis> {
  const lauf = opt.lauf ?? sqlPool;
  const jetzt = opt.jetzt ?? new Date();
  const ne = await import("@shared/fiaon-wa-anruf-nicht-erreicht");
  let firmaId = Number.isInteger(Number(ein.firmaId)) && Number(ein.firmaId) > 0 ? Number(ein.firmaId) : null;
  const vermerken = async (text: string, ergebnis: string) => {
    if (!firmaId) return;
    await lauf`INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
               VALUES (${firmaId}, NULL, 'Mara', 'global', ${ergebnis}, ${text.slice(0, 2000)})`
      .catch((e: unknown) => console.error("[MARA-BUSINESS] Verlauf „nicht erreicht“-WhatsApp:", String((e as Error)?.message ?? e).slice(0, 160)));
  };
  try {
    // Der Schalter zuerst — aus = nichts lesen, nichts vermerken (Standard).
    if (!ne.waAnrufNeSchalterAn(await einstellung(ne.WA_ANRUF_NE_SCHALTER, lauf))) return { gesendet: false, grund: "Schalter aus", nummer: null };
    await mbSchema(lauf);
    // Die Nummer: mitgegeben, sonst von der Karte, sonst von der Person.
    let telefon = String(ein.telefon ?? "").trim();
    let personId = Number.isInteger(Number(ein.personId)) && Number(ein.personId) > 0 ? Number(ein.personId) : null;
    if (firmaId && (!telefon || !personId)) {
      const [f] = (await lauf`SELECT telefon, person_id FROM fiaon_firmen_leads WHERE id = ${firmaId}`.catch(() => [])) as any[];
      telefon = telefon || String(f?.telefon ?? "").trim(); personId = personId ?? (f?.person_id ? Number(f.person_id) : null);
    }
    if (!telefon && personId) {
      const [p] = (await lauf`SELECT primary_phone FROM fiaon_persons WHERE id = ${personId}`.catch(() => [])) as any[];
      telefon = String(p?.primary_phone ?? "").trim();
    }
    const k9 = nummerKey9(telefon);
    const [z] = k9 ? ((await lauf`
      SELECT nummer, optin_am, weg, anruf_ne_am FROM fiaon_wa_global WHERE RIGHT(nummer, 9) = ${k9}
       ORDER BY (optin_am IS NOT NULL) DESC, updated_at DESC LIMIT 1`) as any[]) : [];
    const nummer = z?.nummer ? String(z.nummer) : null;
    const k = nummer ? await businessKontakt(nummer, null, lauf) : null;
    if (k?.firmaId && !firmaId) firmaId = k.firmaId;

    // Kontakt-Sperre (E-580 Punkt 1): lässt sie sich nicht lesen, geht nichts raus.
    let gesperrt: string | null = null;
    if (nummer) {
      try {
        const { kontaktSperreFinden } = await import("./fiaon-kontakt-sperre");
        gesperrt = (await kontaktSperreFinden({ telefon: nummer, personId, firmaId, email: k?.email ?? null }, lauf))?.grundWort ?? null;
      } catch { gesperrt = "Sperre gerade nicht lesbar"; }
    }
    // 24 Stunden: dieser Weg (anruf_ne_am) ODER Takt Schritt 4 (Vorlage oder derselbe Text) — die jüngere zählt.
    let stunden: number | null = z?.anruf_ne_am ? (jetzt.getTime() - new Date(z.anruf_ne_am).getTime()) / 3_600_000 : null;
    if (nummer) {
      const [w] = (await lauf`
        SELECT MAX(created_at) AS am FROM fiaon_whatsapp
         WHERE nummer = ${nummer} AND richtung = 'raus' AND COALESCE(status, '') <> 'fehler'
           AND (vorlage = ${ne.WA_ANRUF_NE_VORLAGE} OR text LIKE ${`${ne.WA_ANRUF_NE_TEXT_ANFAENGE[0]}%`} OR text LIKE ${`${ne.WA_ANRUF_NE_TEXT_ANFAENGE[1]}%`})`.catch(() => [])) as any[];
      if (w?.am) { const h = (jetzt.getTime() - new Date(w.am).getTime()) / 3_600_000; stunden = stunden == null ? h : Math.min(stunden, h); }
    }
    const frei = opt.vorlagenFrei ?? await freigegebeneVorlagen().catch(() => new Set<string>());
    const plan = ne.waAnrufNePlan({
      schalterAn: true,
      waBereit: opt.waBereit ?? waKonfig().bereit,
      businessNummer: !!(nummer && k),
      optin: !!(z?.optin_am) || !!k?.optin,
      weg: z?.weg ? String(z.weg) : (k?.weg ?? null),
      gesperrt,
      auslass: nummer ? await waAuslassGrund(nummer, "folge", lauf) : null,
      jetzt,
      stundenSeitLetzter: stunden,
      termin: k ? !!(await kommendesGespraech(k, lauf).catch(() => null)) : false,
      fensterOffen: nummer ? await fensterOffen(nummer, lauf).catch(() => false) : false,
      vorlageNutzbar: vorlageNutzbar(ne.WA_ANRUF_NE_VORLAGE, frei),
      code: k?.code ?? null,
    });
    if (!plan.senden) {
      // Nur echte Business-Leads bekommen eine Zeile (eine kalte Firmenliste ohne Ja zu WhatsApp wäre nur Rauschen).
      if (nummer) await vermerken(`Keine WhatsApp „nicht erreicht“: ${plan.grund}.`, "wa_nicht_erreicht_nein");
      return { gesendet: false, grund: plan.grund, nummer };
    }
    // Atomar beanspruchen — nur wer die Marke bekommt, sendet.
    const [frisch] = (await lauf`
      UPDATE fiaon_wa_global SET anruf_ne_am = ${jetzt}, updated_at = NOW()
       WHERE nummer = ${nummer} AND (anruf_ne_am IS NULL OR anruf_ne_am < ${jetzt}::timestamptz - ${ne.WA_ANRUF_NE_ABSTAND_STUNDEN}::int * INTERVAL '1 hour')
      RETURNING nummer`) as any[];
    if (!frisch) return { gesendet: false, grund: "schon in den letzten 24 Stunden geschrieben", nummer };
    const sender = opt.senden ?? { vorlage: vorlageSenden, text: textSenden };
    let ok = false; let gebremst = false; let fehler: string | null = null;
    if (plan.art === "text") ok = (await sender.text(nummer!, ne.waAnrufNeText(!!k?.englisch, k?.link ?? null))).ok;
    else {
      const r = await sender.vorlage(nummer!, ne.WA_ANRUF_NE_VORLAGE, [k?.anrede || "und willkommen"], k?.code ?? undefined);
      ok = r.ok; gebremst = !!r.gebremst; fehler = r.grund ?? null;
    }
    if (!ok && gebremst) {
      // Die Bremse hielt an (WhatsApp pausiert) — nichts ging an Meta: die Marke zurück, ein späterer Anruf darf wieder.
      await lauf`UPDATE fiaon_wa_global SET anruf_ne_am = NULL WHERE nummer = ${nummer} AND anruf_ne_am = ${jetzt}`.catch(() => {});
    }
    const wie = plan.art === "text" ? "als Text (er hatte gerade selbst geschrieben)" : `Vorlage ${ne.WA_ANRUF_NE_VORLAGE} mit seinem Link für eine neue Zeit`;
    await vermerken(ok
      ? `WhatsApp „nicht erreicht“ gesendet — ${wie} (nach „nicht erreicht“, ${ein.wer}).`
      : `WhatsApp „nicht erreicht“ NICHT gesendet (${fehler ?? (gebremst ? "WhatsApp gebremst" : "Fehler beim Senden")}).`, ok ? "wa_nicht_erreicht" : "wa_nicht_erreicht_fehler");
    console.log(`[MARA-BUSINESS] „nicht erreicht“ nach Anruf (${ein.anlass}): ${ok ? "gesendet" : "nicht gesendet"} an …${String(nummer).slice(-4)}`);
    return ok ? { gesendet: true, grund: null, nummer, art: plan.art } : { gesendet: false, grund: fehler ?? (gebremst ? "WhatsApp gebremst" : "Fehler beim Senden"), nummer };
  } catch (e) {
    console.error("[MARA-BUSINESS] „nicht erreicht“ nach Anruf:", String((e as Error)?.message ?? e).slice(0, 200));
    return { gesendet: false, grund: "technischer Fehler", nummer: null };
  }
}

/** Für die Ergebnis-Knöpfe: dieselbe Funktion mit einer Obergrenze (die Seite wartet höchstens so lange; danach läuft sie weiter). */
export async function waNachAnrufNichtErreichtKurz(ein: Parameters<typeof waNachAnrufNichtErreicht>[0], ms = 8000): Promise<WaAnrufNeErgebnis> {
  return Promise.race([
    waNachAnrufNichtErreicht(ein),
    new Promise<WaAnrufNeErgebnis>((r) => setTimeout(() => r({ gesendet: false, grund: "läuft noch im Hintergrund", nummer: null }), ms)),
  ]);
}

// ═══════════════════════════════════════════════════════════════════════════
// E-490 NACHBESSERUNG (Gutachten 09.11.2026): „NICHT ERREICHT“ AUF WHATSAPP — UND DER HAKEN „SCHON PERSÖNLICH ANGESCHRIEBEN“
//
// Schritt 4 des Takts schickt Kunden mit Weg „whatsapp“ die Nachricht „Wir haben eben versucht, Sie telefonisch zu erreichen …“,
// sobald ihr Global-Gespräch der letzten 24 Stunden auf „verpasst“ steht. Der Haken „Kunde schon persönlich angeschrieben“ beim
// Knopf „Nicht erreicht“ (E-490 F6) ließ bisher nur die MAIL weg — wer WhatsApp gewählt hatte, bekam doch eine zweite
// automatische Nachricht. Jetzt setzt globalTerminErgebnis mit dem Haken die Marke nicht_erreicht_id = dieses Gespräch an jeder
// WhatsApp-Zeile des Kontakts (waNichtErreichtSperren) — genau die Marke, an der Schritt 4 „schon gemeldet“ erkennt.
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Steht für diese Nummer die WhatsApp „nicht erreicht“ an? Das jüngste Global-Gespräch der letzten 24 Stunden auf „verpasst“
 * (gefunden über die letzten neun Ziffern der Person oder ihre Mail) — außer zu genau diesem Gespräch steht schon die Marke
 * nicht_erreicht_id (die Nachricht ging raus, oder jemand hat „schon persönlich angeschrieben“ angehakt). Gibt das Gespräch
 * zurück, sonst null. Wirft nie (Lesefehler = null).
 * Mitgefunden bei der Nachbesserung: nur mit dem Grund „nicht erreicht“ oder „Nummer falsch“ (oder ohne Grund) — dieselbe Regel
 * wie die Mail (nichtErreichtMailGrund). Vorher bekam auch, wer „abgesagt“ oder „kein Interesse“ eingetragen bekam, die WhatsApp
 * „Wir haben eben versucht, Sie telefonisch zu erreichen“.
 */
export async function waNichtErreichtFaellig(
  ein: { nummer: string; email: string | null; nichtErreichtId: number | string | null }, lauf: Lauf = sqlPool, jetzt: Date = new Date(),
): Promise<number | null> {
  const email = String(ein.email ?? "").trim();
  const [v] = (await lauf`
    SELECT t.id FROM fiaon_termine t JOIN fiaon_persons p ON p.id = t.person_id
     WHERE t.quelle = 'global' AND t.status = 'verpasst' AND t.beginn > ${jetzt}::timestamptz - INTERVAL '24 hours' AND t.beginn < ${jetzt}::timestamptz
       AND COALESCE(t.verpasst_grund, 'nicht_erschienen') IN ('nicht_erschienen', 'nummer_falsch')
       AND (RIGHT(REGEXP_REPLACE(COALESCE(p.primary_phone, ''), '\\D', '', 'g'), 9) = ${String(ein.nummer).slice(-9)}
         OR (${email} <> '' AND LOWER(COALESCE(p.primary_email, '')) = LOWER(${email})))
     ORDER BY t.beginn DESC LIMIT 1`.catch(() => [])) as any[];
  if (!v) return null;
  return Number(ein.nichtErreichtId ?? 0) === Number(v.id) ? null : Number(v.id);
}

/**
 * Der Haken „Kunde schon persönlich angeschrieben“: Für dieses Gespräch geht auch auf WhatsApp kein „nicht erreicht“ — die Marke
 * nicht_erreicht_id an jeder Zeile des Kontakts (letzte neun Ziffern der Person, oder eine Anfrage mit ihrer Mail). Gibt die Zahl
 * der markierten Zeilen zurück (0 = er hat keine WhatsApp-Zeile — dann schickt der Takt ihm ohnehin nichts). Wirft nie.
 */
export async function waNichtErreichtSperren(terminId: number, lauf: Lauf = sqlPool): Promise<number> {
  try {
    await mbSchema(lauf);
    const r = (await lauf`
      UPDATE fiaon_wa_global g SET nicht_erreicht_id = t.id, updated_at = NOW()
        FROM fiaon_termine t JOIN fiaon_persons p ON p.id = t.person_id
       WHERE t.id = ${terminId}
         AND ((LENGTH(REGEXP_REPLACE(COALESCE(p.primary_phone, ''), '\\D', '', 'g')) >= 9
               AND RIGHT(g.nummer, 9) = RIGHT(REGEXP_REPLACE(COALESCE(p.primary_phone, ''), '\\D', '', 'g'), 9))
           OR (TRIM(COALESCE(p.primary_email, '')) <> '' AND g.anfrage_id IN (
                SELECT a.id FROM fiaon_anfragen a WHERE LOWER(TRIM(COALESCE(a.email, ''))) = LOWER(TRIM(p.primary_email)))))
       RETURNING g.nummer`) as any[];
    return r.length;
  } catch (e) {
    console.error(`[MARA-BUSINESS] „nicht erreicht“ auf WhatsApp für Gespräch ${terminId} nicht gesperrt:`, String((e as Error)?.message || e).slice(0, 200));
    return 0;
  }
}

export async function waGlobalTakt(lauf: Lauf = sqlPool): Promise<Record<string, number>> {
  const zahl = { verknuepft: 0, willkommen: 0, termin: 0, erinnerung: 0, nichtErreicht: 0, nachfrage: 0 };
  try {
    if (!istAn(await einstellung(MB_SCHLUESSEL.taktAn, lauf)) || !(await mbAn(lauf))) return zahl;
    const { CRONS_AN } = await import("./fiaon-crons");
    if (!CRONS_AN) return zahl;
    await mbSchema(lauf);
    // Zählbeginn: der erste Lauf setzt ihn — Anfragen davor bekommen nie eine Begrüßung (Alt-Leads, E-481 Entscheidung 2).
    // E-487: Ein frisches Ja (Telefon, Website, in den letzten drei Tagen) gilt auch für eine ältere Anfrage — es ist neu.
    let ab = String((await einstellung(MB_SCHLUESSEL.ab, lauf)) ?? "").trim();
    if (!ab || !Number.isFinite(Date.parse(ab))) { ab = new Date().toISOString(); await einstellungSetzen(MB_SCHLUESSEL.ab, ab, lauf); }
    const frei = await freigegebeneVorlagen().catch(() => new Set<string>());
    const nutzbar = (n: string) => vorlageNutzbar(n, frei);
    const fenster = imVersandfenster(new Date());
    // E-556: wer HEUTE das Erstgespräch führt (gespraechsLageLesen) — EINMAL je Lauf. Runde 2: erst gelesen, wenn es gebraucht wird
    // (Begrüßung, Nachfrage, Termin ohne bekannten Gastgeber); zu einem gebuchten Termin gilt dessen Gastgeber (terminGp, T3).
    let gpLauf: MbGp | undefined;
    const gpHeute = async (): Promise<MbGp> => (gpLauf !== undefined ? gpLauf : (gpLauf = await mbGespraechspersonLesen()));
    // E-556 Runde 3 (T2-5): Metas Stand der neuen Vorlagen (…_v2) — EINMAL je Lauf und erst gelesen, wenn im Team-Modus eine Meldung wartet.
    let metaStand: { name: string; status: string }[] | null | undefined;
    const v2Urteil = async (name: string) => v2MetaUrteil(metaStand !== undefined ? metaStand : (metaStand = await metaVorlagenLesen()), name);

    // 0. E-487: Ja-Zeilen ohne Anfrage verknüpfen (letzte neun Ziffern) — falsch gelesene Nummern ziehen um.
    zahl.verknuepft += await jaVerknuepfen(lauf);

    // 1. E-487 (09.11.2026): Anfragen MIT Ja zu WhatsApp und OHNE Begrüßung — verknüpfen, dann die Begrüßung (einmal,
    //    8–20 Uhr, ≥ 10 Minuten nach der Anfrage, ohne Termin). Vorher kamen die ältesten 30 Anfragen dran, Ja und Begrüßung
    //    erst in der Schleife geprüft — ab 30 Anfragen in drei Tagen verhungerten die neuesten. Jetzt: LEFT JOIN
    //    fiaon_wa_global (nur ohne willkommen_am, das Ja gleich im SQL), die neuesten zuerst, bis zu WA_KANDIDATEN. Eine
    //    Anfrage mit Termin wird nur verknüpft: Schritt 2 schickt ihr die Terminnachricht (fiaon_gl_termin).
    const namen = await waFormularNamen();
    const [heute] = (await lauf`SELECT COUNT(*)::int AS n FROM fiaon_wa_global WHERE willkommen_am > NOW() - INTERVAL '20 hours' AND willkommen_status = 'gesendet'`) as any[];
    let rest = Math.max(0, WILLKOMMEN_MAX_TAG - Number(heute?.n ?? 0));
    const selbstPruefungAn = await (await import("./fiaon-lead-selbst-pruefung")).selbstPruefungAn(lauf).catch(() => false);
    const kandidaten = (await lauf`
      SELECT a.id, a.created_at, a.telefon, a.email, a.land, a.ip, COALESCE(a.status, '') AS status, COALESCE(f.ja, FALSE) AS formular
        FROM fiaon_anfragen a
        LEFT JOIN LATERAL (
          SELECT BOOL_OR(w.willkommen_am IS NOT NULL) AS begruesst, BOOL_OR(w.optin_am IS NOT NULL) AS ja,
                 BOOL_OR(w.optin_am > NOW() - INTERVAL '3 days') AS ja_frisch
            FROM fiaon_wa_global w
           WHERE w.anfrage_id = a.id OR RIGHT(w.nummer, 9) = RIGHT(REGEXP_REPLACE(COALESCE(a.telefon, ''), '\\D', '', 'g'), 9)) g ON TRUE
        LEFT JOIN LATERAL (
          SELECT TRUE AS ja FROM fiaon_meta_leads m JOIN fiaon_meta_formulare mf ON mf.id = m.formular_id
           WHERE m.global_anfrage_id = a.id AND (mf.name ILIKE '%WhatsApp%' OR mf.name = ANY(${namen})) LIMIT 1) f ON TRUE
        -- E-490 Nachbesserung (Gutachten): der ECHTE Eingang bei Meta. Die Anfrage entsteht erst beim Einspielen (created_at = jetzt);
        -- ein Lead aus „Rückstand nachholen“ oder einem spät gefundenen Formular ist aber Wochen alt — er bekommt keine Begrüßung.
        LEFT JOIN LATERAL (SELECT MIN(m.erstellt_am) AS erstellt FROM fiaon_meta_leads m WHERE m.global_anfrage_id = a.id) me ON TRUE
       WHERE a.art = 'global' AND NOT COALESCE(a.ist_test, FALSE)
         AND COALESCE(a.status, '') NOT IN ('privat', 'kein_interesse', 'ungueltig', 'kunde', 'antrag')
         AND a.created_at < NOW() - INTERVAL '10 minutes' AND a.created_at > NOW() - INTERVAL '60 days'
         AND ((a.created_at > ${new Date(ab)} AND LEAST(a.created_at, COALESCE(me.erstellt, a.created_at)) > NOW() - INTERVAL '3 days') OR COALESCE(g.ja_frisch, FALSE))
         AND COALESCE(a.telefon, '') <> ''
         AND NOT COALESCE(g.begruesst, FALSE) AND (COALESCE(g.ja, FALSE) OR COALESCE(f.ja, FALSE))
       ORDER BY a.created_at DESC LIMIT ${WA_KANDIDATEN}`.catch((e: unknown) => {
      console.error("[MARA-BUSINESS] Kandidaten der Begrüßung:", String((e as Error)?.message ?? e).slice(0, 200));
      return [];
    })) as any[];
    for (const a of kandidaten) {
      const anfrageId = Number(a.id);
      const nummerA = nummerDerAnfrage(a);
      const ziel = waZielFuerAnfrage({ anfrageId, nummer: nummerA, ja: await jaZeilenFuer(anfrageId, nummerA, lauf), formular: !!a.formular });
      if (!ziel) continue;
      // Verknüpfen — auch mit Termin und außerhalb 8–20 Uhr (Schritt 2 braucht die Zeile mit Anfrage und Ja).
      await zeileMerken(ziel.nummer, { anfrageId, optinQuelle: ziel.quelle, optinAm: ziel.am, optinText: ziel.text }, lauf);
      if (!fenster || rest <= 0 || a.status === "termin") continue;
      // E-556 Runde 2 (K9/T8): DIE WEICHE der Begrüßung (gespraechsVorlage). Führt Justin: fiaon_gl_willkommen wie bisher — nicht
      // nutzbar → nichts (wie vorher; der Wächter meldet das rot). Führt jemand aus dem Team: fiaon_gl_willkommen_v2 mit der Person.
      const gpB = await gpHeute();
      if (!gpB && !nutzbar(VORLAGE.willkommen)) continue;
      const [z] = (await lauf`SELECT willkommen_am FROM fiaon_wa_global WHERE nummer = ${ziel.nummer}`) as any[];
      if (z?.willkommen_am) continue;
      // E-487 Nachbesserung (Gutachten): die Gründe für „bewusst nicht“ (STOPP, kein WhatsApp, Werbung abbestellt, schon ein
      // Verlauf, zahlender Privatkunde) aus EINER Prüfung — derselben, die der Wächter „Lead-Kette“ liest.
      if (await waAuslassGrund(ziel.nummer, "begruessung", lauf)) continue;
      if (gpB && !nutzbar(VORLAGE_V2.willkommen)) {
        // E-556 Runde 2 (T2): Team-Modus, und Meta hat die neue Begrüßung noch nicht freigegeben — KEINE Begrüßung (die alte sagt
        // „Herr Schwarzott legt den Weg fest“). Die Zeile trägt „wartet: …“ (wie bei der Bremse): Der Wächter „Lead-Kette“ führt den
        // Fall gelb ohne Mail an Justin; gibt Meta frei, schickt der nächste Takt sie (in den drei Tagen der Begrüßung).
        // E-556 Runde 3 (T2-5): der Vermerk nur, solange Meta die Vorlage prüft oder sie noch nicht eingereicht ist (v2MetaUrteil).
        // Hat Meta abgelehnt oder pausiert: kein Vermerk, ein gesetzter fällt weg — der Wächter meldet rot, mit Mail an Justin
        // (vorher dauerhaft gelb). Ist Metas Liste gerade nicht lesbar, bleibt die Zeile, wie sie ist.
        const urteil = await v2Urteil(VORLAGE_V2.willkommen);
        if (urteil === "wartet") {
          await lauf`UPDATE fiaon_wa_global SET willkommen_status = ${BEGRUESSUNG_WARTET_V2}, updated_at = NOW()
                      WHERE nummer = ${ziel.nummer} AND willkommen_am IS NULL AND willkommen_status IS DISTINCT FROM ${BEGRUESSUNG_WARTET_V2}`
            .catch((e: unknown) => console.error("[MARA-BUSINESS] Begrüßung wartet:", String((e as Error)?.message ?? e).slice(0, 160)));
        } else if (urteil === "abgelehnt") {
          await lauf`UPDATE fiaon_wa_global SET willkommen_status = NULL, updated_at = NOW()
                      WHERE nummer = ${ziel.nummer} AND willkommen_am IS NULL AND willkommen_status = ${BEGRUESSUNG_WARTET_V2}`
            .catch((e: unknown) => console.error("[MARA-BUSINESS] Begrüßung wartet nicht mehr:", String((e as Error)?.message ?? e).slice(0, 160)));
        }
        continue;
      }
      const k = await businessKontakt(ziel.nummer, null, lauf);
      if (!k || !k.anfrageId) continue;
      if (await kommendesGespraech(k, lauf).catch(() => null)) continue;
      // E-683: Steht seine Prüfungsseite, begrüßt Mara ihn mit dem Knopf „Prüfung starten“ statt mit der Wahl des Gesprächswegs.
      const pr = nutzbar(PRUEF_WA_WILLKOMMEN) && k.code ? await (await import("./fiaon-pruef-whatsapp")).pruefungFuerMara({ anfrageId: k.anfrageId, nummer: ziel.nummer }, lauf) : null;
      const mitPruefung = pr?.lage.stand === "offen";
      // Seine Seite entsteht rund zwölf Minuten nach der Anfrage, der Gruß wäre nach dreizehn dran: bis 45 Minuten auf die Seite warten.
      if (!pr && selbstPruefungAn && nutzbar(PRUEF_WA_WILLKOMMEN) && Date.now() - new Date(a.created_at).getTime() < 45 * 60_000) continue;
      // Ohne eigene Seite (Deutsch, DE/AT/CH) führt der Knopf an den Anfang der Prüfung; sonst wie bisher die Wahl des Gesprächswegs.
      const mitKnopf = mitPruefung || (!!k.code && pruefWegFuer(k, ziel.nummer) && nutzbar(PRUEF_WA_WILLKOMMEN_ALLGEMEIN));
      const wv = mitKnopf ? { vorlage: (mitPruefung ? PRUEF_WA_WILLKOMMEN : PRUEF_WA_WILLKOMMEN_ALLGEMEIN) as string, werte: [k.anrede || "und willkommen"] }
        : gespraechsVorlage("willkommen", { gp: gpB, anrede: k.anrede || "und willkommen", nutzbar });
      if (!wv) continue;
      const erg = await vorlageSenden(ziel.nummer, wv.vorlage, wv.werte, mitKnopf ? k.code ?? undefined : undefined);
      if (erg.gebremst) {
        // E-487 Nachbesserung: Die Bremse hielt an (WhatsApp pausiert) — nichts ging an Meta. Nicht als begrüßt verbuchen
        // (vorher „fehler“ für immer), sondern „wartet“: der nächste Takt versucht es wieder, sobald die Pause vorbei ist.
        await lauf`UPDATE fiaon_wa_global SET willkommen_status = ${`wartet: ${String(erg.grund ?? "WhatsApp gebremst").slice(0, 120)}`}, updated_at = NOW() WHERE nummer = ${ziel.nummer} AND willkommen_am IS NULL`;
        continue;
      }
      await lauf`UPDATE fiaon_wa_global SET willkommen_am = NOW(), willkommen_status = ${erg.ok ? "gesendet" : `fehler: ${String(erg.grund ?? "").slice(0, 120)}`}, updated_at = NOW() WHERE nummer = ${ziel.nummer}`;
      if (erg.ok) { zahl.willkommen++; rest--; }
    }

    // 2.–5. Für alle Business-Nummern mit Weg WhatsApp, Ja zu WhatsApp (E-487) oder WhatsApp-Verlauf: Termin, Erinnerung,
    //       nicht erreicht, Nachfrage. E-487: auch ein Website-Ja aus einer Buchung ohne Anfrage (Direktbucher) — nur eine
    //       DACH-Handynummer (49/43/41), nie eine falsch gelesene.
    //       E-487 Nachbesserung (Gutachten): nur Zeilen, bei denen Arbeit ansteht — ein kommendes Gespräch (Terminnachricht,
    //       Erinnerung) oder eines, das in den letzten 24 Stunden verpasst wurde („nicht erreicht“; gesucht wie
    //       kommenderTerminFuerKontakt: Mail oder letzte neun Ziffern der Anfrage bzw. der Nummer), oder eine mögliche Nachfrage
    //       (schon im Gespräch mit Mara, letzte Nachricht 2–10 Tage alt). Zeilen ohne gültige Anfrage prüft der Takt immer
    //       (selten). Vorher kamen alle Zeilen mit Ja (60 Tage) nach updated_at, höchstens 200 — ab etwa 200 Leads mit Ja
    //       fielen ältere still heraus und bekamen bei einer späten Buchung weder Terminnachricht noch Erinnerung.
    const zeilen = (await lauf`
      SELECT g.*, EXISTS (SELECT 1 FROM fiaon_whatsapp w WHERE w.nummer = g.nummer AND w.richtung = 'rein') AS eingang
        FROM fiaon_wa_global g
        LEFT JOIN fiaon_anfragen an ON an.id = g.anfrage_id
       WHERE g.created_at > NOW() - INTERVAL '60 days' AND g.nummer ~ '^[0-9]{8,15}$'
         AND (g.anfrage_id IS NOT NULL OR (g.optin_am IS NOT NULL AND g.optin_quelle = 'website' AND g.nummer ~ '^(49|43|41)'))
         AND (g.weg = 'whatsapp' OR g.optin_am IS NOT NULL OR g.willkommen_status = 'gesendet'
              OR EXISTS (SELECT 1 FROM fiaon_whatsapp w WHERE w.nummer = g.nummer AND w.richtung = 'rein'))
         AND (an.id IS NULL OR an.art IS DISTINCT FROM 'global' OR COALESCE(an.status, '') = 'privat' OR COALESCE(an.ist_test, FALSE)
              OR EXISTS (SELECT 1 FROM fiaon_termine t JOIN fiaon_persons p ON p.id = t.person_id
                          WHERE t.quelle IN ('global', 'gruender')
                            AND ((t.status = 'gebucht' AND t.beginn > NOW()) OR (t.status = 'verpasst' AND t.beginn > NOW() - INTERVAL '24 hours'))
                            AND (RIGHT(REGEXP_REPLACE(COALESCE(p.primary_phone, ''), '\\D', '', 'g'), 9)
                                   IN (RIGHT(g.nummer, 9), NULLIF(RIGHT(REGEXP_REPLACE(COALESCE(an.telefon, ''), '\\D', '', 'g'), 9), ''))
                              OR (TRIM(COALESCE(an.email, '')) <> '' AND LOWER(COALESCE(p.primary_email, '')) = LOWER(TRIM(an.email)))))
              OR (g.nachfrage_am IS NULL AND g.spaeter_am IS NULL
                  AND (g.weg = 'whatsapp' OR g.willkommen_status = 'gesendet'
                       OR EXISTS (SELECT 1 FROM fiaon_whatsapp w WHERE w.nummer = g.nummer AND w.richtung = 'rein'))
                  AND (SELECT MAX(w.created_at) FROM fiaon_whatsapp w WHERE w.nummer = g.nummer)
                      BETWEEN NOW() - INTERVAL '10 days' AND NOW() - INTERVAL '2 days'))
       ORDER BY g.updated_at DESC LIMIT 200`) as any[];
    for (const z of zeilen) {
      const nummer = String(z.nummer);
      // E-487 Nachbesserung: STOPP oder auf WhatsApp nicht erreichbar (131026) — dieselbe Prüfung wie die Begrüßung und der
      // Wächter (vorher nur STOPP; die Terminnachricht ging an eine Nummer ohne WhatsApp und scheiterte erneut).
      if (await waAuslassGrund(nummer, "folge", lauf)) continue;
      const k = await businessKontakt(nummer, null, lauf);
      if (!k) continue;
      const offen = await fensterOffen(nummer, lauf).catch(() => false);
      const termin = await kommendesGespraech(k, lauf).catch(() => null);
      // E-556: wer das Erstgespräch führt — für Terminnachricht, Erinnerung und Nachfrage. Runde 2 (T3): zu einem gebuchten Termin
      // dessen Gastgeber (ein Termin aus Justins Kalender bekommt Justins Sätze und Vorlagen, auch wenn heute das Team führt — und
      // umgekehrt); ohne Termin die heutige Einstellung. Vorher galt für jede Zeile die heutige Einstellung.
      const gp = terminGp(termin, await gpHeute());
      // Ist er schon im Gespräch mit Mara (Weg WhatsApp, Begrüßung, eigene Nachricht)? Nur dann gibt es die Nachfrage (5.).
      const imGespraech = z.weg === "whatsapp" || z.willkommen_status === "gesendet" || !!z.eingang;

      // 2. Termin bestätigt (nur einmal je Termin; Maras eigene Buchung ist schon bestätigt). E-487: auch für ein Ja zu
      //    WhatsApp ohne gewählten Weg (Justin 09.11.: „ALLES … WhatsApp“). Die Vorlage nur 8–20 Uhr und erst nach Metas
      //    Freigabe — bis dahin wartet die Meldung (vorher galt sie außerhalb des Fensters als erledigt und kam nie).
      // Kommt die Bestätigung erst kurz vor dem Gespräch (unter 30 Stunden), ersetzt sie die Erinnerung am Vortag — nie zwei
      // Nachrichten zum selben Termin innerhalb von Minuten.
      let erinnerungErsetzt = false;
      if (termin && Number(z.termin_gemeldet_id ?? 0) !== termin.id) {
        const bald = termin.beginn.getTime() - Date.now() < 30 * 3_600_000;
        // E-556: die Vorlage aus der Weiche — führt Justin fiaon_gl_termin wie bisher, sonst fiaon_gl_termin_v2 mit der
        // Gesprächsperson, sobald Meta sie freigibt (vorher: keine Vorlage, die Meldung wartet). Der freie Satz nennt sie ebenso.
        const tv = offen || !fenster ? null : gespraechsVorlage("termin", { gp, anrede: k.anrede || "und willkommen", zeit: termin.text, nutzbar });
        if (offen) {
          const ok = (await textSenden(nummer, satzGebucht(termin.text, k.englisch, gp))).ok;
          if (ok) {
            zahl.termin++; erinnerungErsetzt = bald;
            await lauf`UPDATE fiaon_wa_global SET termin_gemeldet_id = ${termin.id}, erinnert_id = CASE WHEN ${bald} THEN ${termin.id}::int ELSE erinnert_id END, updated_at = NOW() WHERE nummer = ${nummer}`;
          }
        } else if (fenster && tv) {
          const erg = await vorlageSenden(nummer, tv.vorlage, tv.werte);
          const ok = erg.ok;
          // Ein Versuch je Termin — ein Fehler wird nicht alle fünf Minuten wiederholt. E-487 Nachbesserung (Gutachten): hielt
          // die Bremse an (WhatsApp pausiert, nichts ging an Meta), ist das kein Versuch — der nächste Takt schickt sie.
          if (!erg.gebremst) {
            erinnerungErsetzt = ok && bald;
            await lauf`UPDATE fiaon_wa_global SET termin_gemeldet_id = ${termin.id}, erinnert_id = CASE WHEN ${erinnerungErsetzt} THEN ${termin.id}::int ELSE erinnert_id END, updated_at = NOW() WHERE nummer = ${nummer}`;
          }
          if (ok) zahl.termin++;
        } else if (fenster && gp) {
          // E-556 Runde 2 (T2): Den Termin führt jemand aus dem Team, und Meta hat fiaon_gl_termin_v2 noch nicht freigegeben — KEINE
          // Vorlage (die alte nennt Justin). Die Zeile trägt den Termin als „wartet“ (termin_wartet_id): Der Wächter „Lead-Kette“ führt
          // den Fall gelb ohne Mail an Justin (vorher nach 30 Fensterminuten rot, eine Mail je Termin). Gibt Meta frei, schickt der
          // nächste Takt sie (termin_gemeldet_id wie immer). Scheitert der Vermerk (Spalte fehlt noch), bleibt es beim alten Rot.
          // E-556 Runde 3 (T2-5): der Vermerk nur, solange Meta fiaon_gl_termin_v2 prüft oder sie noch nicht eingereicht ist; hat Meta
          // abgelehnt oder pausiert, fällt er weg — der Wächter meldet rot, mit Mail an Justin (vorher dauerhaft gelb).
          const urteil = await v2Urteil(VORLAGE_V2.termin);
          if (urteil === "wartet") {
            await lauf`UPDATE fiaon_wa_global SET termin_wartet_id = ${termin.id}::int, updated_at = NOW()
                        WHERE nummer = ${nummer} AND termin_wartet_id IS DISTINCT FROM ${termin.id}::int`
              .catch((e: unknown) => console.error("[MARA-BUSINESS] Terminnachricht wartet:", String((e as Error)?.message ?? e).slice(0, 160)));
          } else if (urteil === "abgelehnt") {
            await lauf`UPDATE fiaon_wa_global SET termin_wartet_id = NULL, updated_at = NOW()
                        WHERE nummer = ${nummer} AND termin_wartet_id = ${termin.id}::int`
              .catch((e: unknown) => console.error("[MARA-BUSINESS] Terminnachricht wartet nicht mehr:", String((e as Error)?.message ?? e).slice(0, 160)));
          }
        }
      }

      // 3. Erinnerung am Vortag (17–20 Uhr) — wer WhatsApp gewählt hat oder (E-487) Ja zu WhatsApp gesagt hat und nicht
      //    „Per E-Mail“ wählte (die Mail-Erinnerung läuft ohnehin, E-458). Die Berliner Stunde über berlinMinuten.
      if (termin && !erinnerungErsetzt && (z.weg === "whatsapp" || (!!z.optin_am && z.weg !== "mail")) && Number(z.erinnert_id ?? 0) !== termin.id) {
        const morgen = berlinHeuteIso(new Date(Date.now() + 24 * 3_600_000));
        const minuten = berlinMinuten(new Date());
        if (berlinHeuteIso(termin.beginn) === morgen && minuten >= 17 * 60 && minuten < 20 * 60) {
          // E-556: Vorher stand der freie Satz hier getippt („Ihr Gespräch mit Herrn Schwarzott ist morgen …“) → satzErinnerung mit
          // gp (führt Justin: byte-gleich); die Vorlage aus der Weiche (fiaon_gl_erinnerung bzw. _v2, sonst keine).
          const ev = offen ? null : gespraechsVorlage("erinnerung", { gp, anrede: k.anrede || "und willkommen", zeit: termin.text, nutzbar });
          const ok = offen
            ? (await textSenden(nummer, satzErinnerung(termin.text, k.englisch, gp))).ok
            : (ev ? (await vorlageSenden(nummer, ev.vorlage, ev.werte)).ok : false);
          if (ok) { zahl.erinnerung++; await lauf`UPDATE fiaon_wa_global SET erinnert_id = ${termin.id}, updated_at = NOW() WHERE nummer = ${nummer}`; }
        }
      }

      // 4. Nicht erreicht (Gespräch der letzten 24 h auf „verpasst“) — mit seinem persönlichen Link. E-490 Nachbesserung
      //    (Gutachten): die Prüfung steht in waNichtErreichtFaellig — dort zählt auch der Haken „schon persönlich angeschrieben“.
      if (fenster && z.weg === "whatsapp" && k.code) {
        const vId = await waNichtErreichtFaellig({ nummer, email: k.email, nichtErreichtId: z.nicht_erreicht_id ?? null }, lauf);
        if (vId) {
          const ok = offen
            ? (await textSenden(nummer, k.englisch ? `We tried to reach you by phone just now, unfortunately without success. You can choose a new time here: ${k.link}` : `Wir haben eben versucht, Sie telefonisch zu erreichen – leider ohne Erfolg. Eine neue Zeit wählen Sie hier: ${k.link}`)).ok
            : (nutzbar(VORLAGE.nichtErreicht) ? (await vorlageSenden(nummer, VORLAGE.nichtErreicht, [k.anrede || "und willkommen"], k.code)).ok : false);
          if (ok) { zahl.nichtErreicht++; await lauf`UPDATE fiaon_wa_global SET nicht_erreicht_id = ${vId}, updated_at = NOW() WHERE nummer = ${nummer}`; }
        }
      }

      // 5. Eine Nachfrage — einmal, wenn der Chat zwei Tage still ist, kein Termin steht und er nicht „Später“ sagte.
      //    E-487: nur, wenn er schon mit Mara im Gespräch war (ein Ja allein, z. B. nur mit Terminnachricht, reicht nicht).
      //    E-556 Runde 2 (K9/T8): über die Weiche — führt Justin fiaon_gl_nachfrage wie bisher, sonst fiaon_gl_nachfrage_v2 mit der
      //    Gesprächsperson; bis Meta sie freigibt, KEINE Nachfrage im Team-Modus (die alte fragt nach „einem persönlichen Gespräch
      //    mit Herrn Schwarzott“). Ohne nachfrage_am — gibt Meta in den zehn Tagen frei, kommt sie noch.
      //    E-683: Läuft sein täglicher Prüf-Plan, übernimmt der (shared/fiaon-pruef-whatsapp.ts) — nie zwei Nachfragen nebeneinander.
      const nv = fenster && imGespraech && !termin && !offen && !z.nachfrage_am && !z.spaeter_am && !(await (await import("./fiaon-pruef-whatsapp")).pruefPlanAktiv(k.anfrageId, lauf))
        ? (k.code && pruefWegFuer(k, nummer) && nutzbar(PRUEF_WA_VORLAGEN.zuhause)
          ? { vorlage: PRUEF_WA_VORLAGEN.zuhause as string, werte: [k.anrede || "und willkommen"], knopf: k.code as string | undefined }
          : { ...gespraechsVorlage("nachfrage", { gp, anrede: k.anrede || "und willkommen", nutzbar }), knopf: undefined as string | undefined }) : null;
      if (nv?.vorlage && nv.werte) {
        const [letzte] = (await lauf`SELECT MAX(created_at) AS am FROM fiaon_whatsapp WHERE nummer = ${nummer}`) as any[];
        const still = letzte?.am ? Date.now() - new Date(letzte.am).getTime() : 0;
        if (still > 2 * 24 * 3_600_000 && still < 10 * 24 * 3_600_000) {
          const ok = (await vorlageSenden(nummer, nv.vorlage, nv.werte, nv.knopf)).ok;
          await lauf`UPDATE fiaon_wa_global SET nachfrage_am = NOW(), updated_at = NOW() WHERE nummer = ${nummer}`;
          if (ok) zahl.nachfrage++;
        }
      }
    }
    const summe = Object.values(zahl).reduce((s, n) => s + n, 0);
    if (summe) console.log(`[MARA-BUSINESS] Takt: ${JSON.stringify(zahl)}`);
  } catch (e) {
    console.error("[MARA-BUSINESS] Takt:", String((e as Error)?.message || e).slice(0, 200));
  }
  return zahl;
}

let letzterPuls = 0;
/** Der Lauf für fiaon-crons (nurMitErgebnis): Historienzeile bei Arbeit und einmal je Stunde (Puls für den Wächter). */
export async function waGlobalTaktLauf(): Promise<boolean> {
  const z = await waGlobalTakt();
  const arbeit = Object.values(z).some((n) => n > 0);
  if (arbeit || Date.now() - letzterPuls > 60 * 60_000) { letzterPuls = Date.now(); return true; }
  return false;
}

/**
 * Die Website (Seite hinter dem persönlichen Link): er wählt „Per E-Mail“ oder tippt auf „Auf WhatsApp mit Mara“. Merkt den
 * Weg an der Anfrage des Links (Schlüssel = seine WhatsApp-Nummer, ohne Handynummer „anfrage-<id>“). Wirft nie.
 */
export async function wegAusWebsite(code: string, weg: Gespraechsweg, lauf: Lauf = sqlPool): Promise<{ ok: boolean; email: string | null }> {
  try {
    const { leadCodeLesen } = await import("./fiaon-lead-weg");
    const v = await leadCodeLesen(code, { lauf }).catch(() => null);
    if (!v) return { ok: false, email: null };
    // E-487: die Nummer der Anfrage mit ihrem Land (nie eine als +1 gelesene deutsche Handynummer).
    const [a] = (await lauf`SELECT telefon, land, ip FROM fiaon_anfragen WHERE id = ${v.anfrageId}`.catch(() => [])) as any[];
    const schluessel = nummerDerAnfrage(a ?? { telefon: v.telefon }) ?? `anfrage-${v.anfrageId}`;
    await zeileMerken(schluessel, { anfrageId: v.anfrageId, firmaId: v.firmaId, optinQuelle: weg === "whatsapp" ? "website_whatsapp" : null }, lauf);
    await wegSetzen(schluessel, weg, "website", lauf);
    return { ok: true, email: v.email || null };
  } catch (e) {
    console.error("[MARA-BUSINESS] Weg von der Website:", String((e as Error)?.message || e).slice(0, 160));
    return { ok: false, email: null };
  }
}

/**
 * Die Welten getrennt halten (waSenden, vor jeder Vorlage): Business-Vorlagen (fiaon_gl_*) nur an Business-Kontakte,
 * Privat-Vorlagen (fiaon_kk_*, fiaon_kkb_*) nie an einen Business-Kontakt. null = darf. Kann es nicht geprüft werden, gilt
 * für Business-Vorlagen „nein“ und für Privat-Vorlagen der alte Weg.
 */
export async function vorlageWeltSperre(vorlage: string, nummer: string, personId: number | null, lauf: Lauf = sqlPool): Promise<string | null> {
  const global = /^fiaon_gl_/.test(vorlage);
  const privat = /^fiaon_kkb?_/.test(vorlage);
  if (!global && !privat) return null;
  const k = await businessKontakt(nummer, personId, lauf);
  // E-688: Nach der Annahme ist die Anfrage erledigt und oft kein „Business-Kontakt“ mehr da. Glückwunsch und Rechnung dürfen trotzdem zum Kunden — aber nur, wenn
  // zu dieser Person wirklich ein laufender Global-Auftrag gehört.
  if (global && !k && vorlage === "fiaon_gl_annahme_verpasst" && personId) {
    const [auftrag] = (await lauf`
      SELECT 1 FROM fiaon_global_auftraege g LEFT JOIN fiaon_applications b ON b.ref = g.ref
       WHERE COALESCE(b.person_id, g.person_id) = ${personId} AND g.storniert_am IS NULL LIMIT 1`) as any[];
    if (auftrag) return null;
  }
  if (global && !k) return "Business-Vorlage nur an Business-Kontakte (E-481).";
  if (privat && k) return "Privat-Vorlage nie an einen Business-Kontakt (E-481) — Mara Business übernimmt.";
  return null;
}

/**
 * Website-Formular mit WhatsApp-Satz: das Ja zu WhatsApp an der Nummer merken (Begrüßung bzw. Terminnachricht darf dann raus).
 * E-487 (09.11.2026): MIT der Anfrage (Buchung über den Link oder eine offene Anfrage, „lieber ein Anruf“) — vorher immer
 * NULL, die Terminnachricht erreichte keinen. Die Nummer wird mit dem Land gelesen; ist es derselbe Anschluss wie die Nummer
 * der Anfrage, gilt die Nummer der Anfrage („deren Meta-Nummer nehmen“). Gibt die gemerkte Nummer zurück. Wirft nie.
 */
export async function websiteOptinMerken(ein: { anfrageId: number | null; telefon: string; land?: string | null; satz?: string | null }, lauf: Lauf = sqlPool): Promise<string | null> {
  try {
    const eingabe = anfrageNummer(ein.telefon, ein.land ?? null);
    let anfrage: string | null = null;
    if (ein.anfrageId) {
      const [a] = (await lauf`SELECT telefon, land, ip FROM fiaon_anfragen WHERE id = ${ein.anfrageId} AND art = 'global'`.catch(() => [])) as any[];
      anfrage = nummerDerAnfrage(a);
    }
    const nummer = waJaNummer({ anfrage, eingabe });
    if (!nummer) return null;
    await zeileMerken(nummer, { anfrageId: ein.anfrageId, optinQuelle: "website", optinText: ein.satz ?? null }, lauf);
    return nummer;
  } catch (e) {
    console.error("[MARA-BUSINESS] Website-Ja:", String((e as Error)?.message || e).slice(0, 160));
    return null;
  }
}

/**
 * E-487: Ergebnisse, nach denen ein Ja am Telefon zählt — EINE Liste mit dem Cockpit (shared/fiaon-whatsapp-erlaubnis.ts).
 * Nachbesserung (Gutachten): ohne „macht den Antrag“ — dort schreibt Mara nicht (Stand „Antrag läuft“), das Cockpit versprach es.
 */
export { TELEFON_JA_ERGEBNISSE };

/**
 * E-487 (09.11.2026): DAS JA AM TELEFON — im Firmen-Cockpit hakt die anrufende Person „Möchte auch per WhatsApp (am Telefon
 * gefragt)“, nachdem sie GLOBAL_WA_TELEFON_SATZ vorgelesen hat. Gemerkt an der Nummer der Anfrage (die angerufene Nummer,
 * wenn es ein anderer Anschluss ist) mit Quelle „telefon:<Name>“ (wer), Zeit (wann) und dem vorgelesenen Satz (was). Die
 * Begrüßung schickt der Takt (8–20 Uhr, alle Sperren wie immer); mit Termin die Terminnachricht. Wirft nie.
 */
export async function telefonOptinMerken(ein: { anfrageId: number; firmaId: number | null; telefon: string | null; wer: string; englisch?: boolean }, lauf: Lauf = sqlPool): Promise<{ ok: boolean; nummer: string | null; grund: string | null }> {
  try {
    const [a] = (await lauf`SELECT telefon, land, ip FROM fiaon_anfragen WHERE id = ${ein.anfrageId} AND art = 'global'`.catch(() => [])) as any[];
    if (!a) return { ok: false, nummer: null, grund: "Zu dieser Firma gibt es keine Global-Anfrage." };
    const eingabe = ein.telefon ? anfrageNummer(ein.telefon, a.land ? String(a.land) : null) : null;
    const nummer = waJaNummer({ anfrage: nummerDerAnfrage(a), eingabe });
    if (!nummer) return { ok: false, nummer: null, grund: "Keine Handynummer — auf ein Festnetz geht kein WhatsApp." };
    const wer = String(ein.wer || "Team").replace(/\s+/g, " ").trim().slice(0, 80) || "Team";
    await zeileMerken(nummer, {
      anfrageId: ein.anfrageId, firmaId: ein.firmaId, optinQuelle: `telefon:${wer}`,
      optinText: ein.englisch ? GLOBAL_WA_TELEFON_SATZ.en : GLOBAL_WA_TELEFON_SATZ.de,
    }, lauf);
    return { ok: true, nummer, grund: null };
  } catch (e) {
    console.error("[MARA-BUSINESS] Ja am Telefon:", String((e as Error)?.message || e).slice(0, 160));
    return { ok: false, nummer: null, grund: "Das Ja konnte gerade nicht gespeichert werden — bitte noch einmal." };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DAS STEUERPULT (Chefbüro › Lead-Motor, Karte „Mara Business“) — kein neuer Raum
// ═══════════════════════════════════════════════════════════════════════════
export interface MbStand {
  an: boolean; taktAn: boolean; nummer: string | null; ab: string | null;
  /** E-580 Punkt 3: „nicht erreicht“ nach einem Anruf → WhatsApp (Standard aus), der Meta-Stand der Vorlage, gesendet in 7 Tagen. */
  anrufNe: { an: boolean; vorlage: string; status: string; gesendet7: number };
  vorlagen: { name: string; kategorie: string; status: string }[];
  zahlen: { kontakte: number; willkommen7: number; mail: number; whatsapp: number; telefon: number; antworten7: number };
}
// E-556 (08.12.2026): dazu die neuen Fassungen mit der Gesprächsperson — das Steuerpult zeigt, ob Meta sie schon freigab.
// Runde 2 (K9/T8): dazu die neue Begrüßung und Nachfrage.
const MB_VORLAGEN_NAMEN = ["fiaon_gl_willkommen", "fiaon_gl_termin", "fiaon_gl_erinnerung", "fiaon_gl_nicht_erreicht", "fiaon_gl_nachfrage", "fiaon_gl_antwort", VORLAGE_V2.willkommen, VORLAGE_V2.nachfrage, VORLAGE_V2.termin, VORLAGE_V2.erinnerung];

export async function mbStand(lauf: Lauf = sqlPool): Promise<MbStand> {
  await mbSchema(lauf);
  const { vorlagenStand } = await import("./fiaon-whatsapp");
  const { WA_VORLAGEN } = await import("@shared/fiaon-lead-texte");
  const meta = await vorlagenStand().catch(() => [] as { name: string; status: string; kategorie: string }[]);
  const vorlagen = MB_VORLAGEN_NAMEN.map((n) => {
    const m = meta.find((x) => x.name === n);
    const v = WA_VORLAGEN.find((x) => x.name === n);
    return { name: n, kategorie: m?.kategorie || v?.kategorie || "", status: m?.status || "noch nicht eingereicht" };
  });
  const [z] = (await lauf`
    SELECT COUNT(*)::int AS kontakte,
           COUNT(*) FILTER (WHERE willkommen_status = 'gesendet' AND willkommen_am > NOW() - INTERVAL '7 days')::int AS willkommen7,
           COUNT(*) FILTER (WHERE weg = 'mail')::int AS mail, COUNT(*) FILTER (WHERE weg = 'whatsapp')::int AS whatsapp,
           COUNT(*) FILTER (WHERE weg = 'telefon')::int AS telefon
      FROM fiaon_wa_global`.catch(() => [{}])) as any[];
  const [a] = (await lauf`
    SELECT COUNT(*)::int AS n FROM fiaon_ki_nutzung WHERE dienst = ${MB_DIENST} AND created_at > NOW() - INTERVAL '7 days'`.catch(() => [{ n: 0 }])) as any[];
  const ne = await import("@shared/fiaon-wa-anruf-nicht-erreicht");
  const [n7] = (await lauf`SELECT COUNT(*)::int AS n FROM fiaon_wa_global WHERE anruf_ne_am > NOW() - INTERVAL '7 days'`.catch(() => [{ n: 0 }])) as any[];
  const neStatus = vorlagen.find((v) => v.name === ne.WA_ANRUF_NE_VORLAGE)?.status ?? "noch nicht eingereicht";
  return {
    anrufNe: { an: ne.waAnrufNeSchalterAn(await einstellung(ne.WA_ANRUF_NE_SCHALTER, lauf)), vorlage: ne.WA_ANRUF_NE_VORLAGE, status: neStatus, gesendet7: Number(n7?.n ?? 0) },
    an: await mbAn(lauf), taktAn: istAn(await einstellung(MB_SCHLUESSEL.taktAn, lauf)), nummer: await mbNummer(lauf),
    ab: (await einstellung(MB_SCHLUESSEL.ab, lauf)) || null, vorlagen,
    zahlen: { kontakte: Number(z?.kontakte ?? 0), willkommen7: Number(z?.willkommen7 ?? 0), mail: Number(z?.mail ?? 0), whatsapp: Number(z?.whatsapp ?? 0), telefon: Number(z?.telefon ?? 0), antworten7: Number(a?.n ?? 0) },
  };
}

export async function mbSchalten(welcher: "an" | "takt" | "anruf_ne", an: boolean, lauf: Lauf = sqlPool): Promise<MbStand> {
  // E-580 Punkt 3: der dritte Schalter — „nicht erreicht“ nach einem Anruf (Standard aus, gespeichert als „an“/„aus“).
  if (welcher === "anruf_ne") {
    const { WA_ANRUF_NE_SCHALTER } = await import("@shared/fiaon-wa-anruf-nicht-erreicht");
    await einstellungSetzen(WA_ANRUF_NE_SCHALTER, an ? "an" : "aus", lauf);
    return mbStand(lauf);
  }
  await einstellungSetzen(welcher === "an" ? MB_SCHLUESSEL.an : MB_SCHLUESSEL.taktAn, an ? "1" : "0", lauf);
  return mbStand(lauf);
}

/** „Mara testen“: Maras Antwort auf eine Frage — mit einem erfundenen Musterlead (aus Deutschland), ohne Versand. */
export async function mbTrockenlauf(frage: string): Promise<{ antwort: string; funde: string[]; weg: string | null; uebergabe: string | null }> {
  const { kiAufruf, antwortLesen } = await import("./fiaon-postmeister-agent");
  const { kiModell } = await import("./fiaon-ki-kasse");
  const { sendePruefung } = await import("./fiaon-whatsapp");
  const z = await freieZeiten();
  // E-556 (08.12.2026): mit der echten Gesprächsperson (wie im Betrieb) und dem Land des Musterleads.
  const gp = await mbGespraechspersonLesen();
  const land = "DE" as const;
  // E-556 Runde 5 (Gegenprüfung 4, Technik-Fund 8): die Sprache EINMAL — Auftrag UND Wand (vorher prüfte „Mara testen“ eine englische
  // Antwort ohne die Englisch-Regel; „Fast-Track“ blieb im Test ohne Fund, obwohl der Betrieb anhielte).
  const englisch = /^\s*(hello|hi|dear|good)\b/i.test(frage);
  const auftrag = businessAuftrag({
    anrede: "Herr Muster", firma: "Muster GmbH", email: "max@muster.example", antworten: ["Was planen Sie mit Ihrer US-Gesellschaft? — Beides"],
    weg: null, termin: null, freieZeiten: z.alle.slice(0, 8).map((x) => `${x.text} [${x.tag} ${x.zeit}]`), link: "https://fiaon.com/g/Ab3dEf7hJk",
    ersteAntwort: true, englisch, erzaehlt: [],
    anweisung: String((await einstellung(MB_SCHLUESSEL.anweisung)) ?? "").trim() || null, gespraechsperson: gp, land,
  });
  const j = await kiAufruf({ dienst: MB_DIENST, modell: kiModell("whatsapp"), schema: MB_SCHEMA, aufwand: "low", maxTokens: 3000, person: null,
    nachrichten: [{ role: "system", content: auftrag }, { role: "user", content: String(frage).slice(0, 1500) }] });
  const obj = antwortLesen(j, "Mara Business (Test)");
  const antwort = String(obj?.antwort ?? "").trim();
  return { antwort, funde: [...sendePruefung(antwort), ...businessWand(antwort, { ersteAntwort: true, gp, land, englisch })], weg: obj?.weg ?? null, uebergabe: obj?.uebergabe ?? null };
}
