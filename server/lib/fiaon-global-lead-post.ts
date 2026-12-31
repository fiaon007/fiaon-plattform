// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — LEAD-MAILS AUS EINEM GUSS (E-476 Scheibe 4, 05.11.2026)
//
// Justin (05.11.2026, Entscheidung 2A): Dem Lead schreibt JUSTIN — aus js@ mit seiner echten Unterschrift (wie der Mail-Motor
// E-458 aus js@ sendet: radarAbsenderLesen, Gmail, Gesendet-Abgleich). Willkommen sofort (auch nachts), Nachfass N1–N3, die
// Antworten in js@ landen im Cockpit und stoppen das Nachfassen. Mara schreibt Leads nicht.
//
// ── DER BEFUND (Plan Lead-Weg 2.0, 04.11.) ────────────────────────────────────
// Nach dem Formular bekam ein Business-Lead KEINE Mail, obwohl der Danke-Bildschirm „Termin wählen“ versprach. Einzelne
// Leads bekamen eine Handmail, die anderen hörten bis zum ersten Anruf nichts. Antworten an welcome@ hätte Mara wie
// Privatkunden behandelt; Privat-Anliegen über das Global-Formular landeten in der Lead-Liste.
//
// ── DER WEG (jetzt) ─────────────────────────────────────────────────────────
//   Lauf lead_post (2 Minuten, rund um die Uhr, nurMitErgebnis + Stundenpuls):
//     · W Willkommen: neue Global-Anfrage ab dem Zählbeginn, nach 10 Minuten Ruhe, ohne Termin → EINE Mail aus js@ mit
//       seinen Antworten (Sie-Form, ohne Betrag) und dem persönlichen Link (Scheibe 3).
//     · Antworten in js@ (alle 6 Minuten, NUR wenn das Willkommen an ist, nur Anfragen ab dem Zählbeginn, eigener Not-Aus):
//       Cockpit-Zeile, Nachfass-Stopp, EIN Rückruf-Auftrag je Anfrage an die zuständige Person (mit erkannter Wunschzeit) —
//       keiner bei Termin, Kunde, Angebot, offenem Anruf-Auftrag, „bitte nicht anrufen“ oder wenn Justin im Faden selbst
//       schreibt; die Meldung an Justin nur bei der ersten Antwort. „keine Mails“ → Sperre, „kein Interesse“ → auch kein
//       Anruf mehr (schriftliche Absage). Rückläufer → Stopp; schreibt Justin selbst im Faden → Stopp, der Rückruf entfällt.
//     · Gesendet-Abgleich: hängt ein Versand (Netz, Neustart), entscheidet der Gesendet-Ordner — nie ein blinder 2. Versuch.
//   Lauf lead_nachfass (10 Minuten, Mo–Fr 9–18 Uhr): N1 +1, N2 +3, N3 +7 Werktage im selben Faden.
//
// ── DIE REGELN ─────────────────────────────────────────────────────────────
//   · Schalter AUS als Vorgabe (lead_global_willkommen_an, lead_global_nachfass_an); Einschalten setzt den Zählbeginn —
//     KEINE Flut alter Leads. Alte, nie kontaktierte Leads: nur scripts/lead-willkommen-entwuerfe.ts (Gmail-ENTWÜRFE).
//   · Nur im Betrieb (CRONS_AN) oder über die Prüfstand-Attrappe. Kein ARAS, nie.
//   · Vor jeder Mail: Stopp-Regeln (shared/fiaon-global-lead-texte.ts), Mail-Budget (1 am Tag, 5 gesamt), die Tür
//     darfAnEmpfaenger (Werbesperre, unzustellbar, Frequenzbremse), die Wand für Firmenangebots-Kundinnen (E-301), die
//     Platzhalter-Wache und die Wortwand (kein Bank-Satz, keine Zahl, kein „Geschenk“, kein Partnername, Sie-Form).
//   · Jede Lead-Mail steht im Versandprotokoll (fiaon_mail_log, versandweg google) und in fiaon_lead_post.
//   · E-487 (09.11.2026, Befund: vom 05.11. bis 09.11. ging kein Willkommen hinaus, ohne Alarm): Ein Fund der Wand zählt
//     einen Versuch und meldet sofort; eine Zeile mit „fehler“ macht 30 Minuten Pause, dran ist, wer am längsten nicht
//     angefasst wurde (nie mehr „ORDER BY a.id LIMIT 5“); Anfragen mit Termin bleiben nicht als „fehler“ stehen; N1–N3
//     tragen Maras WhatsApp-Link wie W. Ob beim Lead etwas ankommt, misst der Wächter „Lead-Kette“ (fiaon-lead-takt.ts).
//   · Schema: Migration 130 + dieselbe DDL hier (leadPostSchema) — nie im Eingang.
// Repo öffentlich: keine Kundendaten im Code.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { CRONS_AN } from "./fiaon-crons";
import { absoluteUrl } from "../fiaon-base-url";
import { berlinZeitpunkt } from "./fiaon-time";
import { istFeiertag } from "@shared/fiaon-feiertage";
import {
  LEAD_POST_SCHLUESSEL as S, LEAD_POST_VORGABE as V, LEAD_POST_EVENT as EV, willkommenText, nachfassText, leadMailKlartext,
  platzhalterWache, leadStoppGrund, leadMailBudget, werktagPlus, istWerktag, imSendefenster, leadAntwortArt,
  wunschzeitErkennen, linkAnzeige, STOPP_TEXT, tagText, fremdeAdressen, gespraechspersonFuerText, leadLand,
  type LeadMailText, type LeadStoppGrund, type LeadStoppLage, type RufLage, type LeadSprache, type LeadAntwortArt,
} from "@shared/fiaon-global-lead-texte";
import { schalterLesen } from "@shared/fiaon-lead-takt";
import type { SatzLand } from "@shared/fiaon-global-saetze";
import { landRohWieLeadLage } from "@shared/fiaon-global-vertrieb";
import {
  firmaBrauchbar, antwortenAusText, antwortenSortieren, metaBlockAusText, paketwunschAus, berlinZeit, mailDomainAus,
  istWegwerf, linksEntschaerfen, leadAnzeigeName, fadenAntwortBetreff, ANRUF_ERGEBNIS_TEXT, type LeadAntwort, type MetaFrageDef,
} from "@shared/fiaon-global-lead";
import { leadWegSchema, leadCodeSichern } from "./fiaon-lead-weg";
import type { GmailNachricht } from "./fiaon-gmail";
import type { EigeneMail } from "./fiaon-brevo";
// E-487 (09.11.2026): Empfehlung eines Partners als Lead (Willkommens-Mail „Empfehlung“, keine Flut-Regel).
import { KOOP_EMPFEHLUNG_IP } from "@shared/fiaon-koop-empfehlung";
// E-599 (18.12.2026): Leads starten ihre Prüfung selbst — Prüf-Mail mit fertiger Prüfungsseite statt des Termin-Links.
import { SELBST_PRUEFUNG_WER, SELBST_PRUEFUNG_EVENT } from "@shared/fiaon-lead-selbst-pruefung";

type Lauf = typeof sqlPool;
export const LEAD_POSTFACH = "js@fiaon.com";

const key9 = (tel: unknown) => { const d = String(tel ?? "").replace(/\D/g, ""); return d.length >= 7 ? d.slice(-9) : ""; };
const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const jsonObjekt = (v: unknown): any => {
  let o: any = v;
  if (typeof o === "string") { try { o = JSON.parse(o); } catch { o = null; } }
  return o && typeof o === "object" ? o : null;
};

// ═══════════════════════════════════════════════════════════════════════════
// SCHEMA (gleich Migration 130) — nie im Eingangs-Pfad
// ═══════════════════════════════════════════════════════════════════════════
let schemaBereit: Promise<void> | null = null;
export function leadPostSchema(lauf: Lauf = sqlPool): Promise<void> {
  if (!schemaBereit) {
    schemaBereit = (async () => {
      await leadWegSchema(lauf);
      await lauf`
        ALTER TABLE fiaon_lead_weg
          ADD COLUMN IF NOT EXISTS willkommen_am TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS willkommen_status TEXT,
          ADD COLUMN IF NOT EXISTS willkommen_grund TEXT,
          ADD COLUMN IF NOT EXISTS willkommen_versuche INTEGER NOT NULL DEFAULT 0,
          ADD COLUMN IF NOT EXISTS willkommen_laeuft TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS gmail_faden TEXT,
          ADD COLUMN IF NOT EXISTS gmail_erste_id TEXT,
          ADD COLUMN IF NOT EXISTS nachfass_stufe INTEGER NOT NULL DEFAULT 0,
          ADD COLUMN IF NOT EXISTS nachfass_am TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS nachfass_faellig TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS nachfass_laeuft TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS stopp_am TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS stopp_grund TEXT,
          ADD COLUMN IF NOT EXISTS abgemeldet_am TIMESTAMPTZ,
          ADD COLUMN IF NOT EXISTS nachfass_verschoben_am TIMESTAMPTZ`;
      await lauf`CREATE INDEX IF NOT EXISTS fiaon_lead_weg_nachfass_idx ON fiaon_lead_weg (nachfass_faellig) WHERE nachfass_faellig IS NOT NULL AND stopp_am IS NULL`;
      await lauf`CREATE INDEX IF NOT EXISTS fiaon_lead_weg_faden_idx ON fiaon_lead_weg (gmail_faden) WHERE gmail_faden IS NOT NULL`;
      await lauf`
        CREATE TABLE IF NOT EXISTS fiaon_lead_post (
          id BIGSERIAL PRIMARY KEY,
          anfrage_id INTEGER NOT NULL,
          richtung TEXT NOT NULL,
          art TEXT NOT NULL,
          gmail_id TEXT UNIQUE,
          thread_id TEXT,
          betreff TEXT,
          auszug TEXT,
          am TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await lauf`CREATE INDEX IF NOT EXISTS fiaon_lead_post_anfrage_idx ON fiaon_lead_post (anfrage_id, am DESC)`;
    })().catch((e) => { schemaBereit = null; throw e; });
  }
  return schemaBereit;
}

// ═══════════════════════════════════════════════════════════════════════════
// EINSTELLUNGEN — Vorgabe AUS; Einschalten = Zählbeginn JETZT (Altbestand-Schutz)
// ═══════════════════════════════════════════════════════════════════════════
export interface LeadPostEinstellungen {
  willkommenAn: boolean; nachfassAn: boolean; ab: string | null; ruheMin: number;
  /** Nachbesserung E-476: Not-Aus des Antwort-Lesers (Vorgabe AN — er läuft ohnehin nur mit Willkommen und Zählbeginn). */
  antwortenAn: boolean;
  /** Nachbesserung E-476: Tagesdeckel der Willkommens-Mails (Formular-Flut). */
  willkommenMaxTag: number;
}
const istAn = (v: unknown) => /^(1|an|true|ja|on)$/i.test(String(v ?? "").trim());

export async function leadPostEinstellungen(lauf: Lauf = sqlPool): Promise<LeadPostEinstellungen> {
  const zeilen = (await lauf`SELECT key, value FROM fiaon_settings WHERE key = ANY(${[S.willkommenAn, S.nachfassAn, S.ab, S.ruheMin, S.antwortenAn, S.willkommenMaxTag] as unknown as string[]})`.catch(() => [])) as any[];
  const w = new Map<string, string>(zeilen.map((z) => [String(z.key), String(z.value ?? "")]));
  const ruhe = Math.round(Number(w.get(S.ruheMin)));
  const max = Math.round(Number(w.get(S.willkommenMaxTag)));
  const ab = String(w.get(S.ab) ?? "").trim();
  return {
    willkommenAn: istAn(w.get(S.willkommenAn)), nachfassAn: istAn(w.get(S.nachfassAn)),
    ab: ab && Number.isFinite(Date.parse(ab)) ? ab : null,
    ruheMin: w.has(S.ruheMin) && Number.isFinite(ruhe) && ruhe >= 5 && ruhe <= 120 ? ruhe : V.ruheMin,
    antwortenAn: schalterLesen(w.get(S.antwortenAn), true),
    willkommenMaxTag: w.has(S.willkommenMaxTag) && Number.isFinite(max) && max >= 1 && max <= 200 ? max : V.willkommenMaxTag,
  };
}

async function einstellungSetzen(key: string, wert: string, lauf: Lauf): Promise<void> {
  await lauf`
    INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${key}, ${wert}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
}

/** Schalter setzen. Willkommen EIN setzt den Zählbeginn auf jetzt — Anfragen aus der Aus-Zeit bekommen nie eine automatische Mail. */
export async function leadPostSchalten(welcher: "willkommen" | "nachfass" | "antworten", an: boolean, lauf: Lauf = sqlPool): Promise<LeadPostEinstellungen> {
  await einstellungSetzen(welcher === "willkommen" ? S.willkommenAn : welcher === "nachfass" ? S.nachfassAn : S.antwortenAn, an ? "1" : "0", lauf);
  if (welcher === "willkommen" && an) await einstellungSetzen(S.ab, new Date().toISOString(), lauf);
  return leadPostEinstellungen(lauf);
}

/** Eine Zahl im Lead-Motor (Nachbesserung E-476, Gutachten Betreiber Mangel 9 d): Ruhe in Minuten (5–120), Tagesdeckel (1–200). */
export async function leadPostZahlSetzen(welche: "ruhe" | "max_tag", wert: number, lauf: Lauf = sqlPool): Promise<LeadPostEinstellungen> {
  const n = Math.round(Number(wert));
  const [min, max] = welche === "ruhe" ? [5, 120] : [1, 200];
  if (!Number.isFinite(n) || n < min || n > max) throw new Error(`Bitte eine Zahl von ${min} bis ${max}.`);
  await einstellungSetzen(welche === "ruhe" ? S.ruheMin : S.willkommenMaxTag, String(n), lauf);
  return leadPostEinstellungen(lauf);
}

// ═══════════════════════════════════════════════════════════════════════════
// DER VERSANDWEG — Gmail aus js@ (Prüfstand: Attrappe)
// ═══════════════════════════════════════════════════════════════════════════
export interface LeadAbsender { name: string; signaturHtml: string; signaturText: string; quelle?: string }
export interface LeadGmail {
  senden(postfach: string, inhalt: { vonName: string; an: string; betreff: string; text: string; html: string; abmeldenUrl?: string | null; antwortAn?: { email: string; name?: string | null } | null }): Promise<{ id: string; threadId: string }>;
  antworten(postfach: string, ziel: { id: string; threadId: string; an: string }, inhalt: { vonName: string; text: string; html: string }): Promise<{ id: string; threadId: string }>;
  /** Eine Mail an diese Adresse im Gesendet-Ordner seit `ab` (der Abgleich nach einem unklaren Versand). */
  gesendetSuchen(postfach: string, an: string, ab: Date): Promise<{ id: string; threadId: string } | null>;
  /** Ging in `tage` Tagen schon eine Mail aus js@ oder welcome@ an diese Adresse (Justins Handmail)? */
  schonGeschrieben(an: string, tage: number): Promise<boolean>;
  suchen(postfach: string, q: string, max: number): Promise<{ id: string; threadId: string }[]>;
  lesen(postfach: string, id: string): Promise<GmailNachricht>;
  /** Justins echte Unterschrift — null = Gmail gerade gestört (dann wartet die Mail, nie eine fremde Karte). */
  absender(): Promise<LeadAbsender | null>;
}

let attrappe: Partial<LeadGmail> | null = null;
/** Prüfstand: den Gmail-Weg ersetzen (null = echtes Gmail). */
export function leadPostGmailSetzen(f: Partial<LeadGmail> | null): void { attrappe = f; }

type Meldung = (m: EigeneMail) => Promise<{ ok: boolean; messageId: string | null; grund?: string }>;
let meldungAttrappe: Meldung | null = null;
/** Prüfstand: die Mails an Justin (Brevo) ersetzen. */
export function leadPostMeldungSetzen(f: Meldung | null): void { meldungAttrappe = f; }
async function anJustinSenden(m: EigeneMail): Promise<{ ok: boolean; messageId: string | null; grund?: string }> {
  if (meldungAttrappe) return meldungAttrappe(m);
  const { eigeneMailSenden } = await import("./fiaon-brevo");
  return eigeneMailSenden(m);
}

/** Darf hier überhaupt etwas hinausgehen? Nur im Betrieb — oder über die Attrappe des Prüfstands. */
function versandErlaubt(): boolean { return CRONS_AN || !!attrappe; }

const echtesGmail: LeadGmail = {
  async senden(postfach, inhalt) {
    const { neueMailSendenMitFaden } = await import("./fiaon-gmail");
    // Nachbesserung (Gutachten Sicherheit, Mangel 13): der „Abmelden“-Knopf des Mailprogramms (List-Unsubscribe → js@, Betreff
    // „Stopp“) — wer genervt ist, meldet sich ab statt „Spam“ zu drücken. Der Antwort-Leser erkennt die Abmelde-Mail.
    return neueMailSendenMitFaden(postfach, { ...inhalt, abmelden: postfach });
  },
  async antworten(postfach, ziel, inhalt) {
    const g = await import("./fiaon-gmail");
    const original = await g.nachrichtLesen(postfach, ziel.id);
    const id = await g.antwortSenden(postfach, original, inhalt.text, inhalt.html, null, { vonName: inhalt.vonName, an: ziel.an, abmelden: postfach });
    return { id, threadId: ziel.threadId };
  },
  async gesendetSuchen(postfach, an, ab) {
    const { nachrichtenMitFaden } = await import("./fiaon-gmail");
    const q = `in:sent to:${an.replace(/[\s"()]/g, "")} after:${Math.floor(ab.getTime() / 1000) - 60}`;
    return (await nachrichtenMitFaden(postfach, q, 5)).nachrichten[0] ?? null;
  },
  async schonGeschrieben(an, tage) {
    const { nachrichtenSuchen } = await import("./fiaon-gmail");
    const adr = an.replace(/[\s"()]/g, "");
    for (const p of [LEAD_POSTFACH, "welcome@fiaon.com"]) {
      if ((await nachrichtenSuchen(p, `in:sent to:${adr} newer_than:${tage}d`, 1)).ids.length) return true;
    }
    return false;
  },
  async suchen(postfach, q, max) {
    const { nachrichtenMitFaden } = await import("./fiaon-gmail");
    return (await nachrichtenMitFaden(postfach, q, max)).nachrichten;
  },
  async lesen(postfach, id) {
    const { nachrichtLesen } = await import("./fiaon-gmail");
    return nachrichtLesen(postfach, id);
  },
  async absender() {
    const { radarAbsenderLesen } = await import("./fiaon-radar");
    const r = await radarAbsenderLesen(LEAD_POSTFACH);
    if (r.gestoert || !r.absender) return null;
    return { name: r.absender.name, signaturHtml: r.absender.signaturHtml, signaturText: r.absender.signaturText, quelle: r.absender.quelle };
  },
};
function gmail(): LeadGmail {
  return { ...echtesGmail, ...(attrappe ?? {}) } as LeadGmail;
}
// E-667: dieselben Werkzeuge für die tägliche Prüf-Erinnerung (server/lib/fiaon-pruef-erinnerung.ts) — ein Gmail-Weg, eine Attrappe, ein Protokoll.
export { gmail as leadGmail, versandErlaubt as leadVersandErlaubt, postMerken as leadPostMerken, cockpitZeile as leadCockpitZeile };
async function gmailBereit(): Promise<boolean> {
  if (attrappe) return true;
  return (await import("./fiaon-gmail")).gmailBereit();
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE MAIL — wie von Hand in Gmail geschrieben (E-458), mit Abmelde-Satz und Pflichtangaben
// ═══════════════════════════════════════════════════════════════════════════
export async function leadMailHtml(m: LeadMailText, signaturHtml: string): Promise<string> {
  const { impressumZeileHtml } = await import("./fiaon-signatur");
  const zeile = (t: string) => `<div>${esc(t)}</div>`;
  const leer = "<div><br></div>";
  const teile: string[] = [zeile(m.anrede), leer];
  for (const b of m.bloecke) {
    if (b.art === "absatz") teile.push(zeile(b.text), leer);
    else if (b.art === "zeilen") teile.push(b.zeilen.map(zeile).join(""), leer);
    else if (b.art === "link") teile.push(zeile(b.text), `<div><a href="${esc(b.url)}">${esc(b.anzeige)}</a></div>`, leer);
    else teile.push(`<div>${esc(b.vor)}<a href="${esc(b.url)}">${esc(b.anzeige)}</a>${esc(b.nach)}</div>`, leer);
  }
  teile.push(zeile(m.gruss));
  return `<div dir="ltr">${teile.join("")}<div><br clear="all"></div><div><br></div><span class="gmail_signature_prefix">-- </span><br>`
    + `<div dir="ltr" class="gmail_signature" data-smartmail="gmail_signature">${signaturHtml}</div>`
    + `<div style="margin-top:14px;font-size:11px;line-height:1.5;color:#9aa0a6;">${esc(m.fussSatz)}</div>${impressumZeileHtml(m.sprache)}</div>`;
}

export async function leadMailText(m: LeadMailText, signaturText: string): Promise<string> {
  const { impressumZeileText } = await import("./fiaon-signatur");
  return [leadMailKlartext(m), "", "-- ", signaturText, "", m.fussSatz, impressumZeileText(m.sprache)].join("\n");
}

/**
 * Die Wand vor JEDER Lead-Mail: Platzhalter-Wache, Wortwand (verboten + Zusage ohne Auftrag), die schärferen Global-Regeln
 * (kein „bis zu“, kein Bankname, keine Frist mit Ziffer …), kein Bank-Satz (E-468), kein Betrag, keine Prozentzahl, kein
 * „Geschenk“, kein Partnername, Sie-Form. Leer = sendbar.
 */
export async function leadMailPruefen(m: LeadMailText, opt: { maraNummer?: string | null } = {}): Promise<string[]> {
  const [{ wandPruefen }, { globalWortPruefen }, { radarBankVorbehalt }, { eigenerWaSatz }] = await Promise.all([
    import("@shared/fiaon-wortverbote"), import("@shared/fiaon-global-wortregeln"), import("@shared/fiaon-radar"), import("@shared/fiaon-mara-business"),
  ]);
  const klar = leadMailKlartext(m);
  // Fix 09.11.2026 (E-481): Maras eigener WhatsApp-Link ist keine fremde Adresse — geprüft wird statt der URL der feste Satz
  // darin. Vorher hielt die Wand JEDE Willkommens-Mail an („%20“ = Prozentzahl, wa.me = fremde Adresse). Die Nummer wird nur
  // gelesen, wenn überhaupt ein wa.me-Link in der Mail steht (der reine Prüfstand braucht keine Datenbank).
  const waLinks = m.bloecke.flatMap((b) => (b.art === "link" && /^https:\/\/wa\.me\//.test(b.url) ? [b.url] : []));
  const nummer = !waLinks.length ? null : opt.maraNummer !== undefined ? opt.maraNummer
    : await import("./fiaon-mara-business").then((mb) => mb.mbNummer()).catch(() => null);
  let pruefKlar = klar;
  for (const url of waLinks) {
    const satz = eigenerWaSatz(url, nummer);
    if (satz) pruefKlar = pruefKlar.split(url).join(satz);
  }
  const text = `${m.betreff}\n${pruefKlar}\n${m.fussSatz}`;
  const funde: string[] = platzhalterWache(klar).map((w) => `Platzhalter-Wache: ${w}`);
  // Die Zusage „ruft Sie an“/„meldet sich“ deckt der Auftrag an die zuständige Person (er entsteht mit der Anfrage; E-692: ging der Lead zuerst in
  // die Prüfung und kommt nun doch diese Mail, entsteht er unmittelbar vor dem Versand — willkommenStattPruefung).
  for (const f of wandPruefen(text, ["aufgabe_an_betreuer", "notiz_an_betreuer"])) if (f.art !== "floskel") funde.push(`Wortwand: „${f.treffer}“`);
  for (const g of globalWortPruefen(text)) if (g.quelle === "global") funde.push(`Global-Regel: „${g.treffer}“`);
  const bank = radarBankVorbehalt(text);
  if (bank) funde.push(`Bank-Satz: „${bank}“`);
  if (/geschenk|gift\b/i.test(text)) funde.push("„Geschenk“");
  if (/\bnorthwest\b/i.test(text)) funde.push("Partnername");
  if (/\d[\d.,]*\s?(?:\$|€|eur\b|euro\b|usd\b|tsd\b|mio\b)|[$€]\s?\d/i.test(text)) funde.push("Betrag");
  if (/\d+(?:[.,]\d+)?\s?%/.test(text)) funde.push("Prozentzahl");
  if (/\b(?:zins|interest rate)\w*/i.test(text)) funde.push("Zins");
  if (m.sprache === "de" && /\b(du|dich|dir|dein\w*)\b/i.test(text)) funde.push("Du-Form");
  // Die englische Wand (pruef-global-querschnitt): „up to“ ist ein Spitzenwert-Versprechen — auch in „up to the signature“.
  if (m.sprache === "en" && /\bup to\b/i.test(text)) funde.push("„up to“");
  // Nachbesserung (Gutachten Sicherheit, Mangel 4): die Link-Wand — was der Lead tippt (Name, Firma, Wunschzeit), darf nie als
  // fremde Adresse in einer Mail mit Justins Unterschrift stehen. Jede Adresse außer fiaon.com ist ein Fund.
  for (const a of fremdeAdressen(text).slice(0, 3)) funde.push(`fremde Adresse „${a.slice(0, 60)}“`);
  return funde;
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE LAGE EINES LEADS — ein Lesen für Willkommen, Nachfass, Info-Mail, Vorschau
// ═══════════════════════════════════════════════════════════════════════════
export type LeadAnrufer = { ich: true } | { ich: false; name: string; weiblich: boolean };
export interface LeadLage {
  anfrageId: number; firmaId: number | null; name: string; email: string; telefon: string; firmaRoh: string; firmaBrauchbar: boolean;
  sprache: LeadSprache; kanal: "meta" | "website"; antworten: LeadAntwort[]; mitNachricht: boolean; paketName: string | null;
  eingangAm: Date; echterEingang: Date | null; metaWeg: string | null; istTest: boolean; status: string; land: string | null;
  oesterreich: boolean; bestandskunde: boolean;
  /** Nachbesserung E-476: der Anschluss der Anfrage (Website; Flut-Regel) und „Wann erreichen wir Sie am besten?“ (Rückruf). */
  ip: string | null; wunschzeit: string | null;
  weg: {
    code: string | null; codeBis: Date | null; willkommenAm: Date | null; willkommenStatus: string | null; willkommenVersuche: number;
    willkommenLaeuft: Date | null; gmailFaden: string | null; gmailErsteId: string | null; nachfassStufe: number; nachfassAm: Date | null;
    nachfassFaellig: Date | null; nachfassLaeuft: Date | null; stoppAm: Date | null; stoppGrund: string | null; abgemeldetAm: Date | null; antwortAm: Date | null;
  } | null;
  stopp: LeadStoppLage;
  zustaendig: { id: number; name: string; weiblich: boolean } | null;
  /**
   * `anrufer` (E-611): wer diesen Anruf wirklich geführt hat — „ich“ = das Konto des Inhabers (die Mails kommen aus js@). null = ohne Person im
   * Verlauf, dann behauptet die Mail keinen Versuch. Fehlt das Feld (alte Aufrufer), gilt die zuständige Person wie bisher.
   */
  letzterAnruf: { ergebnis: string; am: Date; wer: string | null; anrufer?: LeadAnrufer | null } | null;
  budget: { letzte24h: number; gesamt: number };
  /** E-599: die automatisch angelegte Prüfungsseite dieses Leads (fiaon_lead_weg.selbst_angebot_id) — oder null. */
  selbst?: { id: number; ref: string; status: string; gueltigBis: string } | null;
  /** E-487: Empfehlung eines Partners (ip KOOP_EMPFEHLUNG_IP) — wer empfohlen hat; sonst null. */
  empfehler?: { name: string; nachname: string | null; anrede: "Herr" | "Frau" | null } | null;
}

const d = (v: unknown): Date | null => (v ? new Date(v as any) : null);

/**
 * SEINE Antworten zu einer Anfrage — leicht, ohne Tabellen-Anweisung (die Buchung ruft das): aus dem Dossier, sonst aus dem
 * Meta-Block des Anfrage-Texts mit der gespeicherten Formular-Definition. Website-Anfragen haben keine. Wirft nie.
 */
export async function antwortenDerAnfrage(anfrageId: number | null | undefined, lauf: Lauf = sqlPool): Promise<LeadAntwort[]> {
  if (!anfrageId) return [];
  const [dd] = (await lauf`SELECT antworten FROM fiaon_lead_dossier WHERE anlass = 'anfrage' AND anlass_id = ${anfrageId} LIMIT 1`.catch(() => [])) as any[];
  const gespeichert = jsonObjekt(dd?.antworten);
  if (Array.isArray(gespeichert) && gespeichert.length) return gespeichert as LeadAntwort[];
  const [a] = (await lauf`
    SELECT a.text, a.ip, f.fragen FROM fiaon_anfragen a
      LEFT JOIN LATERAL (SELECT formular_id FROM fiaon_meta_leads WHERE global_anfrage_id = a.id ORDER BY gesehen_am LIMIT 1) m ON TRUE
      LEFT JOIN fiaon_meta_formulare f ON f.id = m.formular_id
     WHERE a.id = ${anfrageId} AND a.art = 'global'`.catch(() => [])) as any[];
  const text = String(a?.text ?? "");
  if (!a || (a.ip !== "meta-sofortformular" && !text.includes("Über das Meta-Sofortformular"))) return [];
  const defs = jsonObjekt(a.fragen);
  return antwortenAusText(metaBlockAusText(text), Array.isArray(defs) ? (defs as MetaFrageDef[]) : null);
}

/** SEINE Antworten zu einem Lead-Gespräch (über die Anfrage am Termin) — für die Vortag-Mail. Wirft nie. */
export async function antwortenZumTermin(terminId: number, lauf: Lauf = sqlPool): Promise<LeadAntwort[]> {
  const [g] = (await lauf`SELECT anfrage_id FROM fiaon_lead_gespraech WHERE termin_id = ${terminId} AND anfrage_id IS NOT NULL`.catch(() => [])) as any[];
  return g?.anfrage_id ? antwortenDerAnfrage(Number(g.anfrage_id), lauf) : [];
}

/**
 * E-611 (21.12.2026): Wer hat diesen Anruf geführt? Seit Justin von seiner Anrufseite selbst anruft, ist das nicht mehr von allein die zuständige
 * Person: Nach seiner Mailbox stand in seiner eigenen Mail „mein Kollege Daniel hat gestern versucht, Sie anzurufen“.
 */
async function anruferLesen(anruf: { agent_id?: unknown; agent_name?: unknown }, lauf: Lauf): Promise<LeadAnrufer | null> {
  const id = Number(anruf.agent_id) || 0;
  if (!id) return null;
  if (id === (await gruenderId()) || (await (await import("./fiaon-inhaber-konto")).istInhaberKonto(id, lauf))) return { ich: true };
  const [a] = (await lauf`SELECT name, anrede FROM fiaon_agents WHERE id = ${id}`.catch(() => [])) as any[];
  const name = String(a?.name || anruf.agent_name || "").trim();
  return name ? { ich: false, name, weiblich: String(a?.anrede ?? "") === "Frau" } : null;
}

async function gruenderId(): Promise<number> {
  try { return await (await import("../routes/fiaon-gruender-termin")).gruenderAgentId(); } catch { return 0; }
}

/**
 * Alles, was die Lead-Mails über eine Anfrage wissen müssen — nur Lesen. null = keine Global-Anfrage. `jetzt` bestimmt den
 * Berliner Kalendertag des Mail-Budgets („höchstens eine am Tag“ — ein Willkommen um 23 Uhr hält N1 um 10 Uhr nicht auf).
 */
export async function leadLageLesen(anfrageId: number, lauf: Lauf = sqlPool, jetzt: Date = new Date()): Promise<LeadLage | null> {
  await leadPostSchema(lauf);
  const tagBeginn = berlinZeitpunkt(berlinZeit(jetzt).iso, 0);
  const [a] = (await lauf`
    SELECT a.id, a.name, a.email, a.firma, a.telefon, a.land, a.text, a.ip, a.created_at, COALESCE(a.ist_test, FALSE) AS ist_test,
           COALESCE(a.status, 'neu') AS status,
           m.erstellt_am AS meta_erstellt, m.weg AS meta_weg, m.meta_lead_id, f.fragen AS formular_fragen,
           (SELECT antworten FROM fiaon_lead_dossier dd WHERE dd.anlass = 'anfrage' AND dd.anlass_id = a.id LIMIT 1) AS dossier_antworten
      FROM fiaon_anfragen a
      LEFT JOIN LATERAL (SELECT meta_lead_id, formular_id, erstellt_am, weg FROM fiaon_meta_leads WHERE global_anfrage_id = a.id ORDER BY gesehen_am LIMIT 1) m ON TRUE
      LEFT JOIN fiaon_meta_formulare f ON f.id = m.formular_id
     WHERE a.id = ${anfrageId} AND a.art = 'global'`.catch(async () => (await lauf`
    SELECT a.id, a.name, a.email, a.firma, a.telefon, a.land, a.text, a.ip, a.created_at, COALESCE(a.ist_test, FALSE) AS ist_test,
           COALESCE(a.status, 'neu') AS status, NULL AS meta_erstellt, NULL AS meta_weg, NULL AS meta_lead_id, NULL AS formular_fragen, NULL AS dossier_antworten
      FROM fiaon_anfragen a WHERE a.id = ${anfrageId} AND a.art = 'global'`))) as any[];
  if (!a) return null;
  const email = String(a.email ?? "").trim().toLowerCase();
  const telefon = String(a.telefon ?? "").trim();
  const name = String(a.name ?? "").trim();
  const firmaRoh = String(a.firma ?? "").trim();
  const text = String(a.text ?? "");
  const meta = a.ip === "meta-sofortformular" || !!a.meta_lead_id;
  // E-487 (09.11.2026): Empfehlung eines Partners — der Text der Anfrage ist die Notiz des Partners (keine Nachricht des Leads),
  // der erste Satz der Willkommens-Mail nennt den Empfehlenden.
  const empfehlung = a.ip === KOOP_EMPFEHLUNG_IP;
  // E-487 Nachbesserung: undefined = gerade nicht lesbar (willkommenSenden wartet), null = keine Empfehlung dahinter.
  const empfehler = empfehlung ? await import("./fiaon-koop-empfehlung").then((m) => m.koopEmpfehlerFuerAnfrage(anfrageId, lauf)).catch(() => undefined) : null;
  const defsRoh = jsonObjekt(a.formular_fragen);
  const defs: MetaFrageDef[] | null = Array.isArray(defsRoh) ? defsRoh : null;
  const gespeichert = jsonObjekt(a.dossier_antworten);
  const antworten: LeadAntwort[] = meta
    ? (Array.isArray(gespeichert) && gespeichert.length ? antwortenSortieren(gespeichert as LeadAntwort[], defs) : antwortenAusText(metaBlockAusText(text), defs))
    : [];
  const leer = text.indexOf("\n\n");
  const kopf = leer >= 0 ? text.slice(0, leer) : text;
  const rumpf = leer >= 0 ? text.slice(leer + 2).trim() : "";
  const sprache: LeadSprache = /^Sprache:\s*Englisch/m.test(text) ? "en" : "de";
  // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 2 und Technik-Fund 5): EINE Reihenfolge mit der Terminbestätigung, der Info-Mail
  // und dem Cockpit (landRohWieLeadLage: Spalte — auch ausgeschrieben — → Vorwahl → Mail-Endung), und Österreich gewinnt immer.
  // Vorher stand dieselbe Reihenfolge hier getippt, las nur zwei Buchstaben, und ein „DE“ in der Spalte schlug eine +43-Nummer.
  const land = landRohWieLeadLage({ land: a.land, telefon, email });
  const fb = firmaBrauchbar(firmaRoh, name).brauchbar;

  const [w] = (await lauf`SELECT * FROM fiaon_lead_weg WHERE anfrage_id = ${anfrageId}`.catch(() => [])) as any[];
  // E-487 Nachtrag (16.11.2026): die EINE Zuordnung (karteZurAnfrage, server/lib/fiaon-lead-zuordnung.ts) — Lead-Weg, Takt,
  // Gespräch, dann Person, Mail oder Nummer (vorher hier eine eigene Fassung: Lead-Weg, dann nur die Mail).
  const kartenId = await import("./fiaon-lead-zuordnung").then((m) => m.karteZurAnfrage(anfrageId, lauf)).catch(() => null);
  const [fl] = kartenId ? ((await lauf`SELECT f.id, f.status FROM fiaon_firmen_leads f WHERE f.id = ${kartenId}`.catch(() => [])) as any[]) : [];
  const firmaId = fl ? Number(fl.id) : w?.firma_id ? Number(w.firma_id) : null;
  const k9 = key9(telefon);
  const eingang = new Date(a.created_at);

  // ── Die Stopp-Fakten (shared/fiaon-global-lead-texte.ts entscheidet) ──
  const [f] = (await lauf`
    SELECT
      EXISTS (SELECT 1 FROM fiaon_lead_gespraech g WHERE g.anfrage_id = ${anfrageId}) AS lead_termin,
      EXISTS (SELECT 1 FROM fiaon_termine t JOIN fiaon_persons p ON p.id = t.person_id
               WHERE t.quelle IN ('global', 'gruender') AND t.created_at > ${eingang}::timestamptz - INTERVAL '1 day'
                 AND ((${email} <> '' AND LOWER(COALESCE(p.primary_email, '')) = ${email})
                   OR (${k9} <> '' AND RIGHT(REGEXP_REPLACE(COALESCE(p.primary_phone, ''), '\\D', '', 'g'), 9) = ${k9}))) AS person_termin,
      EXISTS (SELECT 1 FROM fiaon_lead_post lp WHERE lp.anfrage_id = ${anfrageId} AND lp.art = 'ruecklaeufer') AS ruecklaeufer,
      EXISTS (SELECT 1 FROM fiaon_lead_post lp WHERE lp.anfrage_id = ${anfrageId} AND lp.art = 'von_hand') AS von_hand,
      EXISTS (SELECT 1 FROM fiaon_mail_log ml WHERE LOWER(TRIM(ml.empfaenger)) = ${email} AND ${email} <> '' AND ml.status = 'versandt'
               AND COALESCE(ml.art, 'echt') = 'echt' AND ml.zustellung IN ('gebounct', 'spam') AND ml.created_at > NOW() - INTERVAL '30 days') AS hart,
      EXISTS (SELECT 1 FROM fiaon_anfragen b WHERE b.art = 'global' AND b.id > ${anfrageId} AND NOT COALESCE(b.ist_test, FALSE)
               AND ${email} <> '' AND LOWER(COALESCE(b.email, '')) = ${email}) AS neuere
    `.catch(() => [{}])) as any[];
  const { produktkategorieSql } = await import("@shared/fiaon-produktkategorie");
  const [k] = (await lauf.unsafe(`
    SELECT
      BOOL_OR(${produktkategorieSql("x")} = 'global') AS global_bestellung,
      BOOL_OR(x.payment_status = 'paid' AND x.created_at > $2::timestamptz) AS bezahlt_danach,
      BOOL_OR(${produktkategorieSql("x")} <> 'global') AS privat_bestand
      FROM fiaon_applications x
     WHERE x.merged_into IS NULL AND NOT COALESCE(x.ist_entwurf, FALSE)
       AND (($1 <> '' AND LOWER(COALESCE(x.email, '')) = $1) OR ($3 <> '' AND RIGHT(REGEXP_REPLACE(COALESCE(x.phone, ''), '\\D', '', 'g'), 9) = $3))`,
    [email, eingang.toISOString(), k9]).catch(() => [{}])) as any[];
  const [ang] = (await lauf`
    SELECT
      BOOL_OR(LOWER(COALESCE(status, '')) IN ('angenommen', 'bezahlt')) AS angenommen,
      -- E-599: Die eigene Prüfungsseite des Leads (automatisch, noch nicht gestartet) stoppt Willkommen und Nachfass nicht — die
      -- Mails führen ja zu ihr. Hat er „Prüfung starten“ geklickt (eingereicht), stoppt sie wie jedes Angebot.
      BOOL_OR(LOWER(COALESCE(status, '')) NOT IN ('angenommen', 'bezahlt', 'abgelehnt', 'abgelaufen', 'storniert')
              AND NOT (COALESCE(erstellt_von, '') = ${SELBST_PRUEFUNG_WER} AND LOWER(COALESCE(status, '')) = 'offen')) AS offen
      FROM fiaon_global_angebote
     WHERE ${email} <> '' AND LOWER(COALESCE(CASE WHEN jsonb_typeof(kunde) = 'object' THEN kunde->>'email' END, '')) = ${email}`.catch(() => [{}])) as any[];
  const [anruf] = firmaId ? ((await lauf`
    SELECT ergebnis, agent_id, agent_name, created_at FROM fiaon_firmen_log
     WHERE firma_id = ${firmaId} AND art = 'anruf' AND created_at > ${eingang}::timestamptz
     ORDER BY created_at DESC LIMIT 1`.catch(() => [])) as any[]) : [];
  const anrufer = anruf ? await anruferLesen(anruf, lauf) : null;
  const [info] = firmaId ? ((await lauf`
    SELECT 1 AS ja FROM fiaon_firmen_log
     WHERE firma_id = ${firmaId} AND art = 'mail' AND created_at > COALESCE(${d(w?.willkommen_am)}::timestamptz, ${eingang}::timestamptz) LIMIT 1`.catch(() => [])) as any[]) : [];
  let werbesperre = false;
  try { werbesperre = email ? await (await import("./fiaon-mail-frequenz")).werbesperreAnAdresse(email) : false; } catch { werbesperre = false; }
  const [b] = (await lauf`
    SELECT COUNT(*) FILTER (WHERE created_at >= ${tagBeginn}::timestamptz AND created_at <= ${jetzt}::timestamptz + INTERVAL '1 minute')::int AS tag,
           COUNT(*) FILTER (WHERE created_at >= ${eingang}::timestamptz)::int AS gesamt
      FROM fiaon_mail_log
     WHERE ${email} <> '' AND LOWER(TRIM(COALESCE(empfaenger, ''))) = ${email} AND status = 'versandt' AND COALESCE(art, 'echt') = 'echt'
       AND event = ANY(${[EV.willkommen, EV.nachfass, EV.info, "global_nicht_erreicht", SELBST_PRUEFUNG_EVENT]})`.catch(() => [{ tag: 0, gesamt: 0 }])) as any[];

  // Die zuständige Person (heute Daniel) — nie Justin selbst als „mein Kollege“.
  let zustaendig: LeadLage["zustaendig"] = null;
  try {
    const z = await (await import("./fiaon-global-termin")).globalZustaendig();
    if (z && z.id !== (await gruenderId())) {
      const [ag] = (await lauf`SELECT anrede FROM fiaon_agents WHERE id = ${z.id}`.catch(() => [])) as any[];
      zustaendig = { id: z.id, name: z.name || z.vorname, weiblich: String(ag?.anrede ?? "") === "Frau" };
    }
  } catch { zustaendig = null; }

  return {
    anfrageId, firmaId, name, email, telefon, firmaRoh, firmaBrauchbar: fb, sprache, kanal: meta ? "meta" : "website", antworten,
    mitNachricht: !meta && !empfehlung && rumpf.length >= 3, paketName: paketwunschAus(kopf), empfehler,
    eingangAm: eingang, echterEingang: d(a.meta_erstellt), metaWeg: a.meta_weg ?? null, istTest: !!a.ist_test, status: String(a.status),
    land, oesterreich: land === "AT", bestandskunde: !!k?.privat_bestand,
    ip: a.ip ? String(a.ip) : null, wunschzeit: (/^Wunschzeit:\s*(.+)$/m.exec(kopf)?.[1] ?? "").trim() || null,
    weg: w ? {
      code: w.code ?? null, codeBis: d(w.code_bis), willkommenAm: d(w.willkommen_am), willkommenStatus: w.willkommen_status ?? null,
      willkommenVersuche: Number(w.willkommen_versuche) || 0, willkommenLaeuft: d(w.willkommen_laeuft), gmailFaden: w.gmail_faden ?? null,
      gmailErsteId: w.gmail_erste_id ?? null, nachfassStufe: Number(w.nachfass_stufe) || 0, nachfassAm: d(w.nachfass_am),
      nachfassFaellig: d(w.nachfass_faellig), nachfassLaeuft: d(w.nachfass_laeuft), stoppAm: d(w.stopp_am), stoppGrund: w.stopp_grund ?? null,
      abgemeldetAm: d(w.abgemeldet_am), antwortAm: d(w.antwort_am),
    } : null,
    stopp: {
      privat: String(a.status) === "privat",
      kunde: !!k?.global_bestellung || !!k?.bezahlt_danach || !!ang?.angenommen,
      abgemeldet: !!w?.abgemeldet_am || werbesperre,
      unzustellbar: !!f?.ruecklaeufer || !!f?.hart,
      termin: !!f?.lead_termin || !!f?.person_termin || String(a.status) === "termin",
      antwort: !!w?.antwort_am,
      vonHand: !!f?.von_hand,
      anrufErgebnis: anruf ? String(anruf.ergebnis ?? "") : null,
      firmaStatus: fl?.status ? String(fl.status) : null,
      infoMail: !!info,
      angebot: !!ang?.offen,
      neuere: !!f?.neuere,
    },
    zustaendig,
    letzterAnruf: anruf ? { ergebnis: String(anruf.ergebnis ?? ""), am: new Date(anruf.created_at), wer: anruf.agent_name ?? null, anrufer } : null,
    budget: { letzte24h: Number(b?.tag) || 0, gesamt: Number(b?.gesamt) || 0 },
    selbst: await (async () => {
      if (!w?.selbst_angebot_id) return null;
      const [sa] = (await lauf`SELECT id, angebot_ref, status, gueltig_bis FROM fiaon_global_angebote WHERE id = ${Number(w.selbst_angebot_id)}`.catch(() => [])) as any[];
      return sa ? { id: Number(sa.id), ref: String(sa.angebot_ref), status: String(sa.status ?? ""), gueltigBis: sa.gueltig_bis ? new Date(sa.gueltig_bis).toISOString().slice(0, 10) : "" } : null;
    })(),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// ZEIT: Feiertage, Nachfass-Fälligkeit, wer wann anruft
// ═══════════════════════════════════════════════════════════════════════════
/** Feiertage: Deutschland immer (der Absender sitzt hier), dazu das Land des Leads. */
export function feiertagFuer(land: string | null): (iso: string) => boolean {
  return (iso) => istFeiertag("DE", iso) || (land === "AT" && istFeiertag("AT", iso)) || (land === "CH" && istFeiertag("CH", iso));
}

/**
 * Wann N1/N2/N3 fällig ist: +1/+3/+7 Werktage nach dem Willkommen, um 10 Uhr Berliner Zeit. Nachbesserung (Gutachten
 * Lead-Sicht, Mangel 5): N1 frühestens 24 Stunden nach W UND frühestens am Werktag NACH dem Tag, an dem W den Anruf
 * angekündigt hat (W nachts → Anruf am nächsten Werktag → N1 am Werktag danach) — nie eine zweite Mail vor dem Anruf. Rein.
 */
export function nachfassFaelligAm(willkommenAm: Date, stufe: 1 | 2 | 3, land: string | null = null): Date {
  const feiertag = feiertagFuer(land);
  if (stufe === 1) {
    const b = berlinZeit(willkommenAm);
    const imDienstTag = istWerktag(b.iso, feiertag) && b.stunde < V.fensterBis - 1;
    const anrufTag = imDienstTag ? b.iso : werktagPlus(b.iso, 1, feiertag);
    const n1 = berlinZeitpunkt(werktagPlus(anrufTag, 1, feiertag), V.nachfassStunde * 60);
    return new Date(Math.max(n1.getTime(), willkommenAm.getTime() + 24 * 3_600_000));
  }
  const tag = werktagPlus(berlinZeit(willkommenAm).iso, V.nachfassWerktage[stufe - 1], feiertag);
  return berlinZeitpunkt(tag, V.nachfassStunde * 60);
}

/** Der letzte Anruf blieb ohne Gespräch: wann, und wer war es? Genannt wird der Anrufer selbst, nie die Zuständigkeit (E-611). Rein. */
function anrufVersuchVon(lage: Pick<LeadLage, "zustaendig" | "letzterAnruf">): { am: Date; selbst: true } | { am: Date; selbst: false; kollege: string; weiblich: boolean } | null {
  const l = lage.letzterAnruf;
  if (!l || !["nicht_erreicht", "mailbox"].includes(l.ergebnis)) return null;
  const wer = l.anrufer === undefined ? (lage.zustaendig ? { ich: false as const, name: lage.zustaendig.name, weiblich: lage.zustaendig.weiblich } : null) : l.anrufer;
  return !wer ? null : wer.ich ? { am: l.am, selbst: true } : { am: l.am, selbst: false, kollege: wer.name, weiblich: wer.weiblich };
}

/** Wer ruft an, und wann — nur im Dienst eine Uhrzeit (Gutachten 1, Mangel 3). */
export async function rufLageFuer(lage: Pick<LeadLage, "zustaendig" | "letzterAnruf" | "land">, jetzt: Date): Promise<RufLage> {
  const z = lage.zustaendig;
  const versuch = anrufVersuchVon(lage);
  if (versuch?.selbst) return { kollege: null, art: "versucht", selbst: true };
  if (!z) return { kollege: null, art: "persoenlich" };
  if (versuch) return { kollege: versuch.kollege, weiblich: versuch.weiblich, art: "versucht" };
  const feiertag = feiertagFuer(lage.land);
  const b = berlinZeit(jetzt);
  const heuteDienst = istWerktag(b.iso, feiertag) && b.stunde >= V.fensterVon && b.stunde < V.fensterBis - 1;
  const abIso = heuteDienst ? b.iso : istWerktag(b.iso, feiertag) && b.stunde < V.fensterVon ? b.iso : werktagPlus(b.iso, 1, feiertag);
  const abZeit = heuteDienst ? jetzt : berlinZeitpunkt(abIso, 10 * 60);
  try {
    const abw = await import("./fiaon-abwesenheit");
    if (abw.istAbwesend(await abw.abwesenheitJetzt(sqlPool, jetzt), z.id, abZeit)) {
      // Nachbesserung (Gutachten Lead-Sicht, Mangel 16): Ist die zuständige Person nicht da, nennt die Mail die Vertretung —
      // ohne Vertretung niemanden („melden wir uns persönlich“), nie einen Namen, der nicht anruft.
      const v = await import("./fiaon-global-gespraech").then((m) => m.globalVertretung()).catch(() => null);
      if (v && v.id !== z.id) {
        const [ag] = (await sqlPool`SELECT anrede FROM fiaon_agents WHERE id = ${v.id}`.catch(() => [])) as any[];
        return { kollege: v.name, weiblich: String(ag?.anrede ?? "") === "Frau", art: "persoenlich" };
      }
      return { kollege: null, art: "persoenlich" };
    }
  } catch { /* ohne Abwesenheits-Stand: die Regel ohne Abwesenheit */ }
  return heuteDienst ? { kollege: z.name, weiblich: z.weiblich, art: "heute" } : { kollege: z.name, weiblich: z.weiblich, art: "ab", abTag: abZeit };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE TEXTE EINES LEADS (rein aus der Lage)
// ═══════════════════════════════════════════════════════════════════════════
function linkTeil(link: { url: string; bis?: Date | null }): { url: string; anzeige: string; bis: Date | null } {
  return { url: link.url, anzeige: linkAnzeige(link.url), bis: link.bis ?? null };
}
/** E-683 (Justin 31.12.2026: „genau jeder soll zuerst die Prüfung machen“): Deutsche Leads aus DE/AT/CH ohne eigene Seite → fiaon.com/p/<Code>. */
function pruefWegLink(lage: LeadLage, link: { url: string }): string | null {
  return lage.sprache === "de" && leadLand(lage.land) !== "ANDERES" && /\/g\/[^/?#]+$/.test(link.url) ? link.url.replace(/\/g\/([^/?#]+)$/, "/p/$1") : null;
}

export async function willkommenFuer(lage: LeadLage, link: { url: string; bis?: Date | null }, jetzt: Date, opt: { kalenderLeer?: boolean; gespraechsperson?: string | null } = {}): Promise<LeadMailText> {
  return willkommenText({
    pruefLink: pruefWegLink(lage, link),
    sprache: lage.sprache, name: lage.name, kanal: lage.kanal, antworten: lage.antworten, mitNachricht: lage.mitNachricht,
    paketName: lage.paketName, oesterreich: lage.oesterreich, bestandskunde: lage.bestandskunde,
    // E-556 Runde 2 (08.12.2026, Fund K3): das Land der Lead-Lage (Spalte der Anfrage → Vorwahl → Mail-Endung, wie die Feiertage) —
    // vorher kannte W nur `oesterreich` (nur der Partner-Satz änderte sich). Unbekannt (null) = so vorsichtig wie Österreich.
    land: leadLand(lage.land),
    link: linkTeil(link), eingangAm: lage.echterEingang && lage.echterEingang < lage.eingangAm ? lage.echterEingang : lage.eingangAm,
    jetzt, ruf: await rufLageFuer(lage, jetzt), wunschzeit: lage.wunschzeit, kalenderLeer: !!opt.kalenderLeer,
    whatsapp: await maraWhatsappLink(link.url, lage.sprache), empfehler: lage.empfehler ?? null,
    // E-554: nur, wenn nicht Justin das Erstgespräch führt — sonst fehlt das Feld (Text byte-gleich wie vor E-554).
    ...(opt.gespraechsperson ? { gespraechsperson: opt.gespraechsperson } : {}),
  });
}

/**
 * E-481 (Mara Business): der WhatsApp-Link zu Mara mit der Kennung aus dem persönlichen Link — nur, wenn Mara Business an ist
 * und eine Nummer hinterlegt ist. Eine Störung = keine Zeile (die Mail geht trotzdem).
 */
async function maraWhatsappLink(leadUrl: string, sprache: LeadSprache): Promise<{ url: string } | null> {
  try {
    const code = /\/g\/([A-Za-z0-9]{10})(?:[/?#]|$)/.exec(String(leadUrl ?? ""))?.[1] ?? null;
    const mb = await import("./fiaon-mara-business");
    if (!(await mb.mbAn())) return null;
    const url = await mb.mbWaLink(code, sprache);
    return url ? { url } : null;
  } catch { return null; }
}

/** Zeigt der Kalender gerade freie Zeiten (Gutachten Lead-Sicht, Mangel 8)? Eine Störung = „ja“ (der bisherige Text). */
async function kalenderLeer(): Promise<boolean> {
  try { return (await (await import("./fiaon-global-termin")).globalAngebotLaden()).rueckfall; } catch { return false; }
}

/**
 * Wer führt die Erstgespräche? (Gutachten Lead-Sicht, Mangel 9; E-554 vom 08.12.2026)
 *   justin = Justins Konto führt sie — W/N sprechen wie immer vom „Termin mit mir“. Das gilt auch, wenn die Person über den
 *            Rückweg (Konto aus „Gespräche führt“ inaktiv/gesperrt, oder Vorgabe „zuständige Person“) Justins Konto ist —
 *            nie „Ihr Erstgespräch führt Justin … aus unserem Team“ in Justins eigener Mail.
 *   sonst  = der Name der Person, deren Kalender der persönliche Link bucht (globalKalenderPerson, dieselbe Quelle wie die
 *            Terminbestätigung). Ist das gewählte Konto inaktiv oder gesperrt, ist das wie im Kalender die zuständige Person —
 *            dann nennt die Mail sie. W/N bleiben in Justins Stimme aus js@. name null = keine Person oder ein Name, der nicht
 *            in eine Mail taugt: dann geht keine Mail mit Gesprächsperson (W wartet, N endet wie vor E-554).
 * Eine Störung beim Lesen = „Justin führt“ (das Verhalten vor E-554).
 */
export type GespraechsLage = { justin: true; name: null } | { justin: false; name: string | null };
export async function gespraechsLageLesen(): Promise<GespraechsLage> {
  try {
    const k = await (await import("./fiaon-lead-weg")).globalKalenderPerson();
    if (k.modus === "justin" || (k.person && k.person.id === k.gruenderId)) return { justin: true, name: null };
    return { justin: false, name: gespraechspersonFuerText(k.person?.name) };
  } catch { return { justin: true, name: null }; }
}
/**
 * Der Grund, wenn keine Gesprächsperson mit brauchbarem Namen da ist (höchstens 100 Zeichen: Dossier-Satz und Lead-Wächter schneiden
 * ab). Seit der Nachbesserung WARTET W damit (lead_post holt es innerhalb der drei Tage selbst nach, sobald ein Name da ist; der
 * Lead-Wächter meldet nach 90 Minuten die Lücke). Der Teil „führt gerade nicht Justin“ ist das Merkmal der alten Auslassung.
 */
const OHNE_GESPRAECHSPERSON = "Die Gespräche führt gerade nicht Justin, Gesprächsperson ohne brauchbaren Namen — die Mail wartet";
const NACHHOL_MERKMAL = "führt gerade nicht Justin";

export function nachfassFuer(stufe: 1 | 2 | 3, lage: LeadLage, link: { url: string; bis?: Date | null }, jetzt: Date, opt: { kalenderLeer?: boolean; whatsapp?: { url: string } | null; gespraechsperson?: string | null } = {}): LeadMailText {
  const v = anrufVersuchVon(lage);
  const versuch = v && (!lage.weg?.willkommenAm || v.am > lage.weg.willkommenAm) ? v : null;
  return nachfassText(stufe, {
    pruefLink: pruefWegLink(lage, link),
    sprache: lage.sprache, name: lage.name, link: linkTeil(link), willkommenAm: lage.weg?.willkommenAm ?? lage.eingangAm, jetzt,
    anrufVersuch: stufe === 1 ? versuch : null,
    angaben: lage.antworten.length ? "antworten" : lage.mitNachricht ? "nachricht" : null,
    firma: lage.firmaBrauchbar ? lage.firmaRoh : null, kalenderLeer: !!opt.kalenderLeer,
    // E-487 (09.11.2026): Maras WhatsApp-Link wie in W — die Wand prüft ihn über eigenerWaSatz (Ausnahme aus d395d8cf).
    whatsapp: opt.whatsapp ?? null,
    // E-487 Nachbesserung (Mangel 12): Empfehlung — N3 spricht nicht von „Ihrer Anfrage“ (die Person hat nie angefragt).
    empfehlung: lage.ip === KOOP_EMPFEHLUNG_IP,
    // E-556 Runde 2 (08.12.2026, Fund K3): das Land wie in W — es ändert N2 Zeile 3 (Österreich/unbekannt ohne Bank, Schweiz ohne Bank-Wort).
    land: leadLand(lage.land),
    // E-554: wie in W — nur, wenn nicht Justin das Erstgespräch führt.
    ...(opt.gespraechsperson ? { gespraechsperson: opt.gespraechsperson } : {}),
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// PROTOKOLL UND COCKPIT
// ═══════════════════════════════════════════════════════════════════════════
async function cockpitZeile(firmaId: number | null, ergebnis: string, notiz: string, lauf: Lauf): Promise<void> {
  if (!firmaId) return;
  await lauf`
    INSERT INTO fiaon_firmen_log (firma_id, agent_id, agent_name, art, ergebnis, notiz)
    VALUES (${firmaId}, NULL, 'System', 'global', ${ergebnis}, ${notiz.slice(0, 2000)})`.catch(() => {});
}

async function postMerken(anfrageId: number, e: { richtung: "aus" | "ein"; art: string; gmailId: string | null; threadId: string | null; betreff: string; auszug: string; am?: Date }, lauf: Lauf): Promise<boolean> {
  const [r] = (await lauf`
    INSERT INTO fiaon_lead_post (anfrage_id, richtung, art, gmail_id, thread_id, betreff, auszug, am)
    VALUES (${anfrageId}, ${e.richtung}, ${e.art}, ${e.gmailId}, ${e.threadId}, ${e.betreff.slice(0, 300)}, ${e.auszug.slice(0, 1500)}, ${e.am ?? new Date()})
    ON CONFLICT (gmail_id) DO NOTHING RETURNING id`.catch(() => [])) as any[];
  return !!r;
}

async function protokollieren(event: string, an: string, art: string, anfrageId: number, betreff: string, lauf: Lauf, status: "versandt" | "fehlgeschlagen" = "versandt", grund: string | null = null): Promise<void> {
  const { mailProtokoll } = await import("./fiaon-mail-log");
  // versandweg google: Brevo kennt diese Mail nicht — der Zustell-Abgleich lässt sie aus (Muster E-441).
  await mailProtokoll({
    event, empfaenger: an, status, grund, ausgeloestVon: "Lead-Weg (js@, Justin)",
    payload: { versandweg: "google", postfach: LEAD_POSTFACH, anfrage_id: anfrageId, art, betreff },
  }, lauf);
}

/**
 * E-487 Nachbesserung (Gutachten Partner-Empfehlung, Mangel 12): Lead-Mails von außen beenden — z. B. wenn die Leitung eine
 * Partner-Empfehlung entfernt. Stopp „von_hand“ (ein Mensch hat übernommen), kein Nachfass mehr, eine Zeile im Cockpit mit dem
 * Grund. Eine Willkommens-Mail, die noch nicht hinaus ist, hält willkommenSenden selbst an (Empfehlung ohne Partner). Wirft nie.
 */
export async function leadMailsBeenden(anfrageId: number, warum: string, lauf: Lauf = sqlPool): Promise<boolean> {
  try {
    const [r] = (await lauf`
      UPDATE fiaon_lead_weg SET stopp_am = NOW(), stopp_grund = 'von_hand', nachfass_faellig = NULL, updated_at = NOW()
       WHERE anfrage_id = ${anfrageId} AND stopp_am IS NULL RETURNING firma_id`) as any[];
    if (r?.firma_id) await cockpitZeile(Number(r.firma_id), "lead_stopp", `Keine weiteren Lead-Mails von Justin: ${warum}.`, lauf);
    return !!r;
  } catch (e) {
    console.error(`[LEAD-POST] Anfrage #${anfrageId}: Lead-Mails nicht beendet:`, e instanceof Error ? e.message : e);
    return false;
  }
}

/** Stopp merken (einmal) — mit einer Zeile im Cockpit. */
async function stoppSetzen(lage: LeadLage, grund: LeadStoppGrund, lauf: Lauf): Promise<void> {
  const [r] = (await lauf`
    UPDATE fiaon_lead_weg SET stopp_am = NOW(), stopp_grund = ${grund}, nachfass_faellig = NULL, updated_at = NOW()
     WHERE anfrage_id = ${lage.anfrageId} AND stopp_am IS NULL RETURNING anfrage_id`.catch(() => [])) as any[];
  if (r && lage.weg?.willkommenAm) await cockpitZeile(lage.firmaId, "lead_stopp", `Keine weiteren Lead-Mails von Justin: ${STOPP_TEXT[grund]}.`, lauf);
}

// ═══════════════════════════════════════════════════════════════════════════
// W — WILLKOMMEN
// ═══════════════════════════════════════════════════════════════════════════
export type LeadPostErgebnis = "gesendet" | "ausgelassen" | "wartet" | "fehler" | "unklar" | "aus";

async function willkommenAuslassen(anfrageId: number, grund: string, lauf: Lauf): Promise<LeadPostErgebnis> {
  await lauf`
    UPDATE fiaon_lead_weg SET willkommen_status = 'ausgelassen', willkommen_grund = ${grund.slice(0, 300)}, willkommen_laeuft = NULL, updated_at = NOW()
     WHERE anfrage_id = ${anfrageId} AND willkommen_am IS NULL`.catch(() => {});
  return "ausgelassen";
}

/**
 * Ein Willkommen ist gescheitert. `art`: „fehler“ (Versand oder Störung), „unklar“ (der Gesendet-Abgleich entscheidet) oder
 * „wand“ — E-487 (09.11.2026): Ein Fund der Wand ZÄHLT jetzt einen Versuch und meldet SOFORT (wie beim Nachfass). Vorher kam
 * die Wand vor dem Zählen: Die Zeile stand mit 0 Versuchen auf „fehler“, der Alarm (erst ab drei Versuchen) kam nie, und
 * vom 05.11. bis 09.11. ging keine einzige Willkommens-Mail hinaus. Nach drei Funden ist Schluss (der Lead-Wächter
 * „Lead-Kette“ hält die Lücke rot, bis sie gelöst ist).
 */
async function willkommenFehler(anfrageId: number, grund: string, lauf: Lauf, art: "fehler" | "unklar" | "wand" = "fehler"): Promise<LeadPostErgebnis> {
  const unklar = art === "unklar";
  const wand = art === "wand";
  const [z] = (await lauf`
    UPDATE fiaon_lead_weg SET willkommen_status = ${unklar ? "unklar" : "fehler"}, willkommen_grund = ${grund.slice(0, 300)},
           willkommen_laeuft = CASE WHEN ${unklar} THEN willkommen_laeuft ELSE NULL END,
           willkommen_versuche = willkommen_versuche + CASE WHEN ${wand} THEN 1 ELSE 0 END, updated_at = NOW()
     WHERE anfrage_id = ${anfrageId} AND willkommen_am IS NULL
    RETURNING willkommen_versuche`.catch(() => [])) as any[];
  if (!unklar) {
    const versuche = Number(z?.willkommen_versuche) || 0;
    if (wand || versuche >= 3) {
      // E-476 Scheibe 5: EIN Alarm für alle Lead-Mails (statt einer Zeile je Anfrage) — der Lead-Wächter (fiaon-lead-takt.ts)
      // schreibt ihn fort und schaltet ihn aus, wenn 24 Stunden lang keine Lead-Mail mehr scheitert.
      const { alarmMelden } = await import("./fiaon-system-alarme");
      // E-692 (31.12.2026): Nicht jeder Lead hat eine Anruf-Aufgabe — der Alarm sagt, was hier gilt.
      const aufgabe = await import("./fiaon-lead-ohne-anruf").then((m) => m.aufgabenSatz(anfrageId, lauf)).catch(() => "");
      await alarmMelden("lead-takt:lead-mail", {
        quelle: "lead-takt", stufe: "rot", link: "/chef/s/lead-motor", anhaengen: true,
        titel: "Lead-Wächter: eine Lead-Mail gescheitert oder nicht zugestellt",
        text: wand
          ? `Anfrage #${anfrageId}: Justins Willkommen hielt an der Wand an (Versuch ${versuche} von 3${versuche < 3 ? ", nächster in 30 Minuten" : ""}) — ${grund.slice(0, 200)}. ${aufgabe}`
          : `Anfrage #${anfrageId}: Justins Willkommen ging nach drei Versuchen nicht hinaus (${grund.slice(0, 200)}). ${aufgabe}`,
      }, lauf).catch(() => ({ neu: false }));
    }
  }
  return unklar ? "unklar" : "fehler";
}

/** Bucht ein hinausgegangenes Willkommen (Versand oder Gesendet-Abgleich). */
async function willkommenBuchen(lage: LeadLage, gesendet: { id: string; threadId: string }, m: LeadMailText, text: string, lauf: Lauf, gespraechsperson: string | null = null, selbstRef: string | null = null): Promise<void> {
  const jetzt = new Date();
  const faellig = nachfassFaelligAm(jetzt, 1, lage.land);
  await lauf`
    UPDATE fiaon_lead_weg SET willkommen_am = COALESCE(willkommen_am, NOW()), willkommen_status = 'gesendet', willkommen_grund = NULL,
           willkommen_laeuft = NULL, gmail_faden = ${gesendet.threadId || gesendet.id}, gmail_erste_id = ${gesendet.id},
           nachfass_stufe = 0, nachfass_faellig = ${faellig}, updated_at = NOW()
     WHERE anfrage_id = ${lage.anfrageId}`;
  await postMerken(lage.anfrageId, { richtung: "aus", art: "willkommen", gmailId: gesendet.id, threadId: gesendet.threadId || gesendet.id, betreff: m.betreff, auszug: text }, lauf);
  await protokollieren(selbstRef ? SELBST_PRUEFUNG_EVENT : EV.willkommen, lage.email, "willkommen", lage.anfrageId, m.betreff, lauf);
  // E-599: die Prüf-Mail mit der Prüfungsseite statt des Willkommens.
  if (selbstRef) {
    await cockpitZeile(lage.firmaId, "lead_mail", `Prüf-Mail von Justin (js@) mit der persönlichen Prüfungsseite ${selbstRef} (E-599) — der Lead kann seine Prüfung selbst starten; der Termin-Link steht als zweite Wahl darin${gespraechsperson ? `, das Ergebnis teilt ${gespraechsperson} mit` : ""}.`, lauf);
    return;
  }
  await cockpitZeile(lage.firmaId, "lead_mail", `Willkommens-Mail von Justin (js@) mit seinem persönlichen Terminlink — ${m.sprache === "en" ? "auf Englisch" : "deutsch"}${lage.empfehler ? ", Fassung „Empfehlung“" : lage.bestandskunde ? ", Fassung „Bestandskunde“" : ""}${gespraechsperson ? ` — das Erstgespräch führt ${gespraechsperson}` : ""}.`, lauf);
}

/**
 * Das Willkommen einer Anfrage — alle Regeln, dann EIN Versuch (atomar beansprucht). `erzwingen` nur für den Prüfstand
 * (ohne Schalter/Zählbeginn); jede andere Regel gilt immer. Wirft nie.
 */
export async function willkommenSenden(anfrageId: number, opt: { jetzt?: Date; lauf?: Lauf; erzwingen?: boolean } = {}): Promise<{ ergebnis: LeadPostErgebnis; grund: string | null }> {
  const lauf = opt.lauf ?? sqlPool;
  const jetzt = opt.jetzt ?? new Date();
  try {
    if (!versandErlaubt()) return { ergebnis: "aus", grund: "kein Betrieb (CRONS aus)" };
    const einst = await leadPostEinstellungen(lauf);
    if (!opt.erzwingen && (!einst.willkommenAn || !einst.ab)) return { ergebnis: "aus", grund: "Willkommen ist ausgeschaltet" };
    const lage = await leadLageLesen(anfrageId, lauf, jetzt);
    if (!lage) return { ergebnis: "ausgelassen", grund: "keine Global-Anfrage" };
    // Der Link legt die Zeile an (fiaon_lead_weg) — ohne Link kein Willkommen.
    const link = await leadCodeSichern(anfrageId, { firmaId: lage.firmaId, lauf });
    if (!link) return { ergebnis: "fehler", grund: "kein persönlicher Link" };
    const weg = (await leadLageLesen(anfrageId, lauf, jetzt))!.weg;
    if (weg?.willkommenAm || weg?.willkommenStatus === "gesendet") return { ergebnis: "ausgelassen", grund: "schon gesendet" };
    if (weg?.willkommenStatus === "ausgelassen") return { ergebnis: "ausgelassen", grund: "schon ausgelassen" };
    if ((weg?.willkommenVersuche ?? 0) >= 3) return { ergebnis: "fehler", grund: "drei Versuche" };
    // Hängt ein früherer Versuch? Dann entscheidet der Gesendet-Ordner (nie ein blinder zweiter Versand).
    if (weg?.willkommenLaeuft) return { ergebnis: "wartet", grund: "ein Versuch läuft oder wird abgeglichen" };

    // ── Die Regeln (Plan 4.2 + Gutachten-Pflichten) ──
    if (lage.istTest) return { ergebnis: await willkommenAuslassen(anfrageId, "Test-Anfrage", lauf), grund: "Test-Anfrage" };
    if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(lage.email)) return { ergebnis: await willkommenAuslassen(anfrageId, "keine gültige Mail-Adresse", lauf), grund: "keine gültige Mail-Adresse" };
    if (istWegwerf(mailDomainAus(lage.email))) return { ergebnis: await willkommenAuslassen(anfrageId, "Wegwerf-Adresse", lauf), grund: "Wegwerf-Adresse" };
    if (!opt.erzwingen && einst.ab && lage.eingangAm.getTime() < Date.parse(einst.ab)) return { ergebnis: await willkommenAuslassen(anfrageId, "vor dem Zählbeginn (Altbestand)", lauf), grund: "Altbestand" };
    if (lage.metaWeg === "meta_rueckstand") return { ergebnis: await willkommenAuslassen(anfrageId, "Meta-Rückstand (alter Lead)", lauf), grund: "Altbestand" };
    const echt = lage.echterEingang && lage.echterEingang < lage.eingangAm ? lage.echterEingang : lage.eingangAm;
    if (jetzt.getTime() - echt.getTime() > V.hoechstensTage * 86_400_000) return { ergebnis: await willkommenAuslassen(anfrageId, `älter als ${V.hoechstensTage} Tage`, lauf), grund: "zu alt" };
    if (jetzt.getTime() - lage.eingangAm.getTime() < einst.ruheMin * 60_000) return { ergebnis: "wartet", grund: `${einst.ruheMin} Minuten Ruhe nach dem Eingang` };
    // Nachbesserung (Gutachten Lead-Sicht, Mangel 9): W spricht in Justins Stimme vom „Termin mit mir“. E-554 (08.12.2026):
    // Führt gerade jemand anderes die Gespräche, geht W trotzdem — aus js@ in Justins Stimme, mit dem Namen der Gesprächsperson
    // („Ihr Erstgespräch führt … aus unserem Team“); der persönliche Link bucht in IHREM Kalender (globalAngebotLaden). Nur ohne
    // ermittelbare Person bleibt es beim Auslassen von vorher. Der Anruf-Auftrag steht in jedem Fall.
    // Nachbesserung: ohne brauchbaren Namen WARTET W (statt für immer ausgelassen) — lead_post versucht es bei jedem Lauf wieder,
    // höchstens drei Tage nach dem Eingang; der Lead-Wächter meldet die Lücke nach 90 Minuten.
    const gl = await gespraechsLageLesen();
    if (!opt.erzwingen && !gl.justin && !gl.name) {
      await lauf`
        UPDATE fiaon_lead_weg SET willkommen_status = 'wartet', willkommen_grund = ${OHNE_GESPRAECHSPERSON}, updated_at = NOW()
         WHERE anfrage_id = ${anfrageId} AND willkommen_am IS NULL AND willkommen_laeuft IS NULL
           AND COALESCE(willkommen_status, '') NOT IN ('gesendet', 'ausgelassen', 'laeuft')`.catch(() => {});
      return { ergebnis: "wartet", grund: "gespraechsperson" };
    }
    const gespraechsperson = gl.justin ? null : gl.name;
    // E-487 Nachbesserung (Gutachten Partner-Empfehlung, Mangel 7 + 12): Die Kennung einer Empfehlung ohne eine (nicht entfernte)
    // Empfehlung dahinter — entfernt, nie verknüpft oder von außen gefälscht — bekommt KEINE Willkommens-Mail: Die Person hat selbst
    // nichts angefragt („vielen Dank für Ihre Anfrage“ wäre falsch), und eine gefälschte Kennung darf nie an der Flut-Regel vorbei.
    // Gilt auch beim Erzwingen. Der Anruf-Auftrag steht trotzdem.
    if (lage.ip === KOOP_EMPFEHLUNG_IP && !lage.empfehler) {
      if (lage.empfehler === undefined) return { ergebnis: "wartet", grund: "die Empfehlung ist gerade nicht lesbar" };
      return { ergebnis: await willkommenAuslassen(anfrageId, "Empfehlung ohne Partner dahinter (entfernt oder nicht verknüpft) — keine Mail an eine Person, die selbst nicht angefragt hat", lauf), grund: "empfehlung ohne Partner" };
    }
    // Nachbesserung (Gutachten Sicherheit, Mangel 2): ein Website-Anschluss, der in 24 Stunden mehr als zwei Anfragen schickt,
    // bekommt kein Willkommen aus js@ (sonst würde unser Postfach zum Spam-Relais). Der Anruf-Auftrag steht trotzdem.
    // E-487: Eine Empfehlung kommt über den signierten Link des Partners, nicht über das offene Formular — keine Flut-Regel.
    // E-487 Nachbesserung (Mangel 7): die Ausnahme nur, wenn wirklich eine Empfehlung mit der Anfrage verknüpft ist (empfehler aus
    // koopEmpfehlerFuerAnfrage) — nie wegen der Kennung allein. Den Deckel je Partner setzt koopEmpfehlungEintragen.
    if (lage.kanal === "website" && lage.ip && !/^meta/.test(lage.ip) && !lage.empfehler) {
      const [fl] = (await lauf`
        SELECT COUNT(*)::int AS n FROM fiaon_anfragen
         WHERE art = 'global' AND ip = ${lage.ip}
           AND created_at > ${lage.eingangAm}::timestamptz - INTERVAL '24 hours' AND created_at <= ${lage.eingangAm}::timestamptz + INTERVAL '24 hours'`.catch(() => [{ n: 0 }])) as any[];
      if (Number(fl?.n) > V.flutJeAnschluss) return { ergebnis: await willkommenAuslassen(anfrageId, `Verdacht Flut: ${fl.n} Anfragen vom selben Anschluss in 24 Stunden`, lauf), grund: "flut" };
    }
    const stopp = leadStoppGrund(lage.stopp);
    if (stopp) {
      await stoppSetzen(lage, stopp, lauf);
      return { ergebnis: await willkommenAuslassen(anfrageId, STOPP_TEXT[stopp], lauf), grund: STOPP_TEXT[stopp] };
    }
    const budget = leadMailBudget(lage.budget);
    if (!budget.ok) return { ergebnis: await willkommenAuslassen(anfrageId, budget.grund!, lauf), grund: budget.grund };
    // Justins Handmail (oder eine andere Mail) in 14 Tagen? Dann kein zweites „Willkommen“ (Plan 4.2).
    const [ml] = (await lauf`
      SELECT 1 AS ja FROM fiaon_mail_log
       WHERE LOWER(TRIM(COALESCE(empfaenger, ''))) = ${lage.email} AND status = 'versandt' AND COALESCE(art, 'echt') = 'echt'
         AND created_at > NOW() - ${V.ruheTage}::int * INTERVAL '1 day' LIMIT 1`.catch(() => [])) as any[];
    if (ml) return { ergebnis: await willkommenAuslassen(anfrageId, `in ${V.ruheTage} Tagen schon eine Mail an diese Adresse`, lauf), grund: "schon angeschrieben" };
    if (!(await gmailBereit())) return { ergebnis: "wartet", grund: "Gmail-Anbindung fehlt" };
    let hand = false;
    try { hand = await gmail().schonGeschrieben(lage.email, V.ruheTage); }
    catch (e) { return { ergebnis: "wartet", grund: `Gesendet-Ordner nicht lesbar: ${String((e as Error)?.message ?? e).slice(0, 120)}` }; }
    if (hand) return { ergebnis: await willkommenAuslassen(anfrageId, `Justin (oder Mara) schrieb in ${V.ruheTage} Tagen schon an diese Adresse`, lauf), grund: "Handmail" };
    const { darfAnEmpfaenger } = await import("./fiaon-mail-frequenz");
    const tuer = await darfAnEmpfaenger(lage.email, EV.willkommen);
    if (!tuer.ok) return { ergebnis: await willkommenAuslassen(anfrageId, `Tür: ${tuer.grund ?? "abgelehnt"}`, lauf), grund: tuer.grund ?? "Tür" };
    const { firmaKundinAdresse } = await import("./fiaon-global-firma-post");
    // E-695: Seine eigene, noch offene Prüfungsseite (sofort auf „Prüfung starten“ getippt) hält die Mail nicht mehr auf.
    const { eigeneOffeneSeiten } = await import("./fiaon-lead-selbst-pruefung");
    if (await firmaKundinAdresse(lage.email, await eigeneOffeneSeiten(lage.email, lauf)).catch(() => false)) return { ergebnis: await willkommenAuslassen(anfrageId, "Firmenangebots-Kundin (E-301): keine automatische Mail", lauf), grund: "E-301" };

    // ── Der Tagesdeckel (Gutachten Sicherheit, Mangel 2): darüber wartet der Rest bis morgen, der Lauf meldet die Flut ──
    if (!opt.erzwingen) {
      const tagBeginn = berlinZeitpunkt(berlinZeit(jetzt).iso, 0);
      const [heute] = (await lauf`SELECT COUNT(*)::int AS n FROM fiaon_lead_weg WHERE willkommen_am >= ${tagBeginn}`.catch(() => [{ n: 0 }])) as any[];
      if (Number(heute?.n) >= einst.willkommenMaxTag) return { ergebnis: "wartet", grund: `Tagesdeckel erreicht (${einst.willkommenMaxTag} Willkommens-Mails heute)` };
    }

    // ── Die Mail ──
    const absender = await gmail().absender();
    if (!absender) return { ergebnis: "wartet", grund: "Justins Unterschrift gerade nicht lesbar (Gmail gestört)" };
    // E-599 (18.12.2026): Passt der Lead, geht statt des Willkommens die Prüf-Mail mit seiner fertigen Prüfungsseite (gleicher
    // Faden, gleiche Regeln, gleiche Buchung) — Not-Aus lead_selbst_pruefung_an (Vorgabe aus). Sonst die Willkommens-Mail wie bisher.
    const sp = await import("./fiaon-lead-selbst-pruefung");
    const selbst = await sp.selbstWeg(lage, jetzt, { lauf, terminLink: link.url, ansprechperson: gespraechsperson });
    if (selbst.art === "warten") return { ergebnis: "wartet", grund: selbst.grund };
    const m = selbst.art === "pruefung" ? sp.selbstMailAlsLeadMail(selbst.mail) : await willkommenFuer(lage, link, jetzt, { kalenderLeer: await kalenderLeer(), gespraechsperson });
    const selbstRef = selbst.art === "pruefung" ? selbst.seite.ref : null;
    const funde = await leadMailPruefen(m);
    // E-487: ein Fund der Wand zählt einen Versuch und meldet sofort (willkommenFehler „wand“).
    if (funde.length) return { ergebnis: await willkommenFehler(anfrageId, `Wand: ${funde.join("; ")}`, lauf, "wand"), grund: funde.join("; ") };
    const gebaut = selbst.art === "pruefung" ? await sp.selbstMailHtml(selbst.mail, absender, m.fussSatz) : null;
    const html = gebaut ? gebaut.html : await leadMailHtml(m, absender.signaturHtml);
    const text = gebaut ? gebaut.text : await leadMailText(m, absender.signaturText);

    // ── Atomar beanspruchen, dann senden ──
    const [frei] = (await lauf`
      UPDATE fiaon_lead_weg SET willkommen_laeuft = NOW(), willkommen_status = 'laeuft', willkommen_versuche = willkommen_versuche + 1, updated_at = NOW()
       WHERE anfrage_id = ${anfrageId} AND willkommen_am IS NULL AND willkommen_laeuft IS NULL AND willkommen_versuche < 3
         AND COALESCE(willkommen_status, '') NOT IN ('gesendet', 'ausgelassen')
      RETURNING anfrage_id`) as any[];
    if (!frei) return { ergebnis: "wartet", grund: "ein anderer Lauf sendet gerade" };
    // E-692 (31.12.2026): Es geht doch die Willkommens-Mail hinaus, nicht die Prüf-Mail (Tagesgrenze, Störung, Angaben passen nicht). Dann gibt
    // es die Anruf-Aufgabe wie bisher — und sie steht, bevor die Mail geht, denn die Mail kann einen Anruf ankündigen. Gibt es sie schon, bleibt alles.
    if (!selbstRef) {
      await import("./fiaon-lead-ohne-anruf").then((o) => o.willkommenStattPruefung({
        anfrageId, firmaId: lage.firmaId, firma: lage.firmaRoh, name: lage.name, telefon: lage.telefon, email: lage.email,
        versprichtAnruf: !!lage.wunschzeit || !pruefWegLink(lage, link),
      }, selbst.art === "willkommen" ? selbst.grund : null, lauf)).catch((e) => console.error(`[LEAD-POST] Anruf-Aufgabe zu #${anfrageId}:`, String((e as Error)?.message ?? e).slice(0, 160)));
    }
    let gesendet: { id: string; threadId: string };
    try {
      gesendet = await gmail().senden(LEAD_POSTFACH, { vonName: absender.name, an: lage.email, betreff: m.betreff, text, html });
    } catch (e: any) {
      const { radarSendeFehlerArt } = await import("./fiaon-radar");
      const art = radarSendeFehlerArt(e);
      const grund = String(e?.message ?? e).slice(0, 200);
      if (art === "postfach") {
        // Postfach gestört (Token, 401/403/429) — sicher NICHT gesendet und nicht die Schuld des Leads: kein Versuch verbraucht,
        // der nächste Lauf versucht es wieder (sonst wären drei Versuche in sechs Minuten weg und das Willkommen verloren).
        await lauf`
          UPDATE fiaon_lead_weg SET willkommen_laeuft = NULL, willkommen_status = 'wartet', willkommen_grund = ${`Postfach gestört: ${grund}`.slice(0, 300)},
                 willkommen_versuche = GREATEST(willkommen_versuche - 1, 0), updated_at = NOW()
           WHERE anfrage_id = ${anfrageId} AND willkommen_am IS NULL`.catch(() => {});
        return { ergebnis: "wartet", grund: `Postfach gestört: ${grund}` };
      }
      return { ergebnis: await willkommenFehler(anfrageId, grund, lauf, art === "unklar" ? "unklar" : "fehler"), grund };
    }
    await willkommenBuchen(lage, gesendet, m, text, lauf, gespraechsperson, selbstRef);
    console.log(`[LEAD-POST] Anfrage #${anfrageId}: ${selbstRef ? `Prüf-Mail mit Prüfungsseite ${selbstRef}` : "Willkommen"} aus js@ gesendet (${m.sprache}${gespraechsperson ? ", mit Gesprächsperson" : ""})`);
    return { ergebnis: "gesendet", grund: null };
  } catch (err) {
    const grund = String((err as Error)?.message ?? err).slice(0, 200);
    console.error(`[LEAD-POST] Willkommen #${anfrageId}:`, grund);
    return { ergebnis: await willkommenFehler(anfrageId, grund, lauf).catch(() => "fehler" as const), grund };
  }
}

/** Ein hängendes Willkommen (Netz, Neustart): der Gesendet-Ordner entscheidet — gefunden = buchen, sonst neu versuchen. */
async function willkommenAbgleichen(lauf: Lauf): Promise<number> {
  const offen = (await lauf`
    SELECT anfrage_id, willkommen_laeuft FROM fiaon_lead_weg
     WHERE willkommen_am IS NULL AND willkommen_laeuft IS NOT NULL AND willkommen_laeuft < NOW() - INTERVAL '15 minutes'
     ORDER BY willkommen_laeuft LIMIT 5`.catch(() => [])) as any[];
  let n = 0;
  for (const o of offen) {
    const lage = await leadLageLesen(Number(o.anfrage_id), lauf);
    if (!lage) continue;
    let fund: { id: string; threadId: string } | null = null;
    try { fund = await gmail().gesendetSuchen(LEAD_POSTFACH, lage.email, new Date(o.willkommen_laeuft)); }
    catch (e) { console.error(`[LEAD-POST] Abgleich #${o.anfrage_id}:`, String((e as Error)?.message ?? e).slice(0, 160)); continue; }
    if (fund) {
      const link = await leadCodeSichern(lage.anfrageId, { lauf }).catch(() => null);
      // E-554 Nachbesserung: die Cockpit-Zeile nennt die Gesprächsperson auch beim Nachbuchen (wer jetzt führt).
      const gl = await gespraechsLageLesen();
      const gp = gl.justin ? null : gl.name;
      const m = await willkommenFuer(lage, link ?? { url: "https://fiaon.com/" }, new Date(o.willkommen_laeuft), { gespraechsperson: gp });
      await willkommenBuchen(lage, fund, m, "(nachgebucht aus dem Gesendet-Ordner)", lauf, gp);
      console.log(`[LEAD-POST] Anfrage #${o.anfrage_id}: Willkommen im Gesendet-Ordner gefunden — nachgebucht, kein zweiter Versand.`);
    } else {
      await lauf`UPDATE fiaon_lead_weg SET willkommen_laeuft = NULL, willkommen_status = 'fehler', willkommen_grund = 'unklar — nicht im Gesendet-Ordner, neuer Versuch' WHERE anfrage_id = ${o.anfrage_id} AND willkommen_am IS NULL`.catch(() => {});
    }
    n++;
  }
  return n;
}

// ═══════════════════════════════════════════════════════════════════════════
// E-554 — NACHHOLEN: Leads, die NUR wegen „Gespräche führt nicht Justin“ keine Willkommens-Mail bekamen oder deren
// Nachfass deshalb gestoppt wurde (Stopp „gespraechsperson“)
// ═══════════════════════════════════════════════════════════════════════════
export interface NachholFall {
  anfrageId: number;
  eingangAm: Date | null;
  /** willkommen = W ausgelassen mit dem alten Grund · nachfass = N1–N3 gestoppt mit „gespraechsperson“. */
  art: "willkommen" | "nachfass";
  /**
   * Trockenlauf: „wuerde_senden“ (Vorprüfung grün), „wuerde_auslassen“, „wuerde_warten“ (Tagesdeckel), „wuerde_freigeben“ (N);
   * mit `schreiben`: das Ergebnis von willkommenSenden bzw. „freigegeben“ (N wieder fällig); „uebersprungen“ bei einem Abbruch.
   */
  ergebnis: LeadPostErgebnis | "wuerde_senden" | "wuerde_auslassen" | "wuerde_warten" | "wuerde_freigeben" | "freigegeben" | "uebersprungen";
  grund: string | null;
}
export interface NachholErgebnis {
  schreiben: boolean;
  seitStunden: number;
  /** Wer die Gespräche gerade führt: Justin (dann ohne Namen) oder der Name der Gesprächsperson (null = kein brauchbarer Name). */
  justin: boolean;
  gespraechsperson: string | null;
  /** Gefundene W-Fälle (ausgelassen mit dem alten Grund) und davon gesendet. */
  gefunden: number;
  gesendet: number;
  /** Gefundene N-Fälle (Stopp „gespraechsperson“) und davon wieder freigegeben. */
  nachfassGefunden: number;
  nachfassFrei: number;
  /** So viele Willkommens-Mails dürfen heute noch hinaus (Tagesdeckel minus heute gesendet). */
  tagesRest: number;
  /** Gesetzt, wenn nichts angefasst wurde (kein Betrieb, kein brauchbarer Name, Lesefehler). */
  abbruch: string | null;
  faelle: NachholFall[];
}

/**
 * Einmalig nach dem Livegang von E-554 (Knopf im Lead-Motor, Karte „Lead-Mails“): Fälle der letzten `seitStunden` (Vorgabe 24,
 * höchstens 168; gezählt ab dem EINGANG der Anfrage — ein späterer Klick oder Firmen-Nachtrag zieht keinen älteren Fall herein).
 *   W: das Willkommen wurde NUR wegen der alten Sperre „Die Gespräche führt gerade nicht Justin“ ausgelassen → über willkommenSenden
 *      mit ALLEN Regeln (Schalter, Zählbeginn, Ruhe, Test, Wegwerf, Altbestand, höchstens drei Tage, Flut, Stopp, Budget, 14 Tage
 *      Ruhe je Adresse, Handmail, Tür, E-301, Tagesdeckel, Wand), nie mit `erzwingen`. Nur so viele Versuche, wie der Tagesdeckel
 *      heute noch erlaubt; der Rest steht danach auf „wartet“, und lead_post sendet ihn von selbst (mit der Flut-Meldung).
 *   N: der Nachfass wurde mit „gespraechsperson“ gestoppt → der Stopp wird gelöst und die Stufe ist wieder fällig; lead_nachfass
 *      prüft danach jede Regel neu (Stopp, Budget, Sendefenster, Tür, Wand).
 * Trockenlauf (Vorgabe — nur `schreiben: true` schreibt): nur lesen. Er nennt die Fälle, wer als Gesprächsperson in der Mail
 * stünde, und je W-Fall eine Vorprüfung (Test, Wegwerf, Altbestand, Alter, Stopp, Budget, 14 Tage, Tagesdeckel, Wand); Handmail,
 * Tür und Flut prüft erst der echte Versuch. Mit `schreiben: true`: je Fall die Markierung atomar lösen (nur, wenn sie noch
 * steht — nie ein zweites Willkommen). Ohne Betrieb (CRONS) oder ohne brauchbaren Namen der Gesprächsperson wird nichts
 * angefasst; bei ausgeschaltetem Willkommen bleiben die W-Fälle liegen. Wirft nie.
 */
export async function willkommenNachholenGespraechsperson(opt: { seitStunden?: number; schreiben?: boolean; lauf?: Lauf; jetzt?: Date } = {}): Promise<NachholErgebnis> {
  const lauf = opt.lauf ?? sqlPool;
  const jetzt = opt.jetzt ?? new Date();
  const seitStunden = Math.min(Math.max(Math.round(Number(opt.seitStunden) || 24), 1), 24 * 7);
  const schreiben = opt.schreiben === true;
  const erg: NachholErgebnis = {
    schreiben, seitStunden, justin: false, gespraechsperson: null, gefunden: 0, gesendet: 0, nachfassGefunden: 0, nachfassFrei: 0,
    tagesRest: 0, abbruch: null, faelle: [],
  };
  try {
    await leadPostSchema(lauf);
    const gl = await gespraechsLageLesen();
    erg.justin = gl.justin;
    erg.gespraechsperson = gl.justin ? null : gl.name;
    const seit = new Date(jetzt.getTime() - seitStunden * 3_600_000);
    const wZeilen = (await lauf`
      SELECT w.anfrage_id, a.created_at AS eingang
        FROM fiaon_lead_weg w JOIN fiaon_anfragen a ON a.id = w.anfrage_id
       WHERE a.art = 'global' AND w.willkommen_am IS NULL AND w.willkommen_status = 'ausgelassen'
         AND POSITION(${NACHHOL_MERKMAL} IN COALESCE(w.willkommen_grund, '')) > 0
         AND a.created_at >= ${seit}
       ORDER BY a.created_at ASC, w.anfrage_id ASC LIMIT 200`) as any[];
    const nZeilen = (await lauf`
      SELECT w.anfrage_id, a.created_at AS eingang, w.nachfass_stufe
        FROM fiaon_lead_weg w JOIN fiaon_anfragen a ON a.id = w.anfrage_id
       WHERE a.art = 'global' AND w.stopp_grund = 'gespraechsperson' AND w.willkommen_status = 'gesendet'
         AND w.nachfass_stufe < 3 AND w.nachfass_laeuft IS NULL AND w.stopp_am >= ${seit}
       ORDER BY w.stopp_am ASC, w.anfrage_id ASC LIMIT 200`) as any[];
    erg.gefunden = wZeilen.length;
    erg.nachfassGefunden = nZeilen.length;
    const einst = await leadPostEinstellungen(lauf);
    const tagBeginn = berlinZeitpunkt(berlinZeit(jetzt).iso, 0);
    const [heute] = (await lauf`SELECT COUNT(*)::int AS n FROM fiaon_lead_weg WHERE willkommen_am >= ${tagBeginn}`.catch(() => [{ n: 0 }])) as any[];
    erg.tagesRest = Math.max(0, einst.willkommenMaxTag - (Number(heute?.n) || 0));
    if (!gl.justin && !gl.name) erg.abbruch = "Die Gesprächsperson hat keinen Namen, der in eine Mail taugt („Gespräche führt“) — nichts nachgeholt";
    else if (schreiben && !versandErlaubt()) erg.abbruch = "kein Betrieb (CRONS aus) — nichts nachgeholt";
    const wAus = !einst.willkommenAn || !einst.ab ? "Willkommen ist ausgeschaltet (Lead-Motor) — nicht nachgeholt" : null;

    let rest = erg.tagesRest;
    let deckel = false;
    for (const z of wZeilen) {
      const anfrageId = Number(z.anfrage_id);
      const fall: NachholFall = { anfrageId, eingangAm: z.eingang ? new Date(z.eingang) : null, art: "willkommen", ergebnis: "uebersprungen", grund: erg.abbruch ?? wAus };
      erg.faelle.push(fall);
      if (erg.abbruch || wAus) continue;
      if (!schreiben) {
        const v = await nachholVorpruefung(anfrageId, einst, erg.gespraechsperson, jetzt, lauf);
        if (v) { fall.ergebnis = "wuerde_auslassen"; fall.grund = v; continue; }
        if (rest <= 0) { fall.ergebnis = "wuerde_warten"; fall.grund = "Tagesdeckel — lead_post sendet sie, sobald wieder Platz ist (höchstens drei Tage nach dem Eingang)"; continue; }
        rest--;
        fall.ergebnis = "wuerde_senden"; fall.grund = null;
        continue;
      }
      const [frei] = (await lauf`
        UPDATE fiaon_lead_weg SET willkommen_status = 'wartet', willkommen_grund = 'Nachholen (E-554): die Gesprächsperson steht jetzt in der Mail', updated_at = NOW()
         WHERE anfrage_id = ${anfrageId} AND willkommen_am IS NULL AND willkommen_status = 'ausgelassen' AND willkommen_laeuft IS NULL
           AND POSITION(${NACHHOL_MERKMAL} IN COALESCE(willkommen_grund, '')) > 0
        RETURNING anfrage_id`) as any[];
      if (!frei) { fall.grund = "inzwischen geändert (kein zweites Willkommen)"; continue; }
      // Nur so viele Versuche, wie der Tagesdeckel heute erlaubt — der Rest wartet (lead_post sendet ihn und meldet die Flut).
      if (deckel || rest <= 0) { fall.ergebnis = "wartet"; fall.grund = "Tagesdeckel — lead_post sendet sie, sobald wieder Platz ist (höchstens drei Tage nach dem Eingang)"; continue; }
      const r = await willkommenSenden(anfrageId, { jetzt, lauf });
      fall.ergebnis = r.ergebnis;
      fall.grund = r.grund;
      if (r.ergebnis === "gesendet") { erg.gesendet++; rest--; }
      if (r.ergebnis === "wartet" && /^Tagesdeckel/.test(String(r.grund))) deckel = true;
    }

    for (const z of nZeilen) {
      const anfrageId = Number(z.anfrage_id);
      const stufe = Math.min(3, (Number(z.nachfass_stufe) || 0) + 1);
      const fall: NachholFall = { anfrageId, eingangAm: z.eingang ? new Date(z.eingang) : null, art: "nachfass", ergebnis: "uebersprungen", grund: erg.abbruch };
      erg.faelle.push(fall);
      if (erg.abbruch) continue;
      if (!schreiben) { fall.ergebnis = "wuerde_freigeben"; fall.grund = `N${stufe} wieder fällig — lead_nachfass prüft dann alle Regeln neu`; continue; }
      const [frei] = (await lauf`
        UPDATE fiaon_lead_weg SET stopp_am = NULL, stopp_grund = NULL, nachfass_faellig = NOW(), updated_at = NOW()
         WHERE anfrage_id = ${anfrageId} AND stopp_grund = 'gespraechsperson' AND willkommen_status = 'gesendet'
           AND nachfass_stufe < 3 AND nachfass_laeuft IS NULL AND stopp_am >= ${seit}
        RETURNING anfrage_id`) as any[];
      if (!frei) { fall.grund = "inzwischen geändert"; continue; }
      fall.ergebnis = "freigegeben";
      fall.grund = `N${stufe} wieder fällig — lead_nachfass prüft alle Regeln neu (Mo–Fr 9–18 Uhr)`;
      erg.nachfassFrei++;
    }
    console.log(`[LEAD-POST] Nachholen E-554 (${schreiben ? "schreibt" : "Trockenlauf"}, ${seitStunden} h): W ${erg.gefunden} Fälle, ${erg.gesendet} gesendet; N ${erg.nachfassGefunden} Fälle, ${erg.nachfassFrei} freigegeben${erg.abbruch ? ` — ${erg.abbruch}` : ""}`);
  } catch (e) {
    erg.abbruch = `Störung: ${String((e as Error)?.message ?? e).slice(0, 200)}`;
    console.error("[LEAD-POST] Nachholen E-554:", erg.abbruch);
  }
  return erg;
}

/** Trockenlauf des Nachholens: die Regeln, die sich ohne Schreiben und ohne Gmail prüfen lassen — null = sähe sendbar aus. */
async function nachholVorpruefung(anfrageId: number, einst: LeadPostEinstellungen, gespraechsperson: string | null, jetzt: Date, lauf: Lauf): Promise<string | null> {
  const lage = await leadLageLesen(anfrageId, lauf, jetzt);
  if (!lage) return "keine Global-Anfrage";
  if (lage.istTest) return "Test-Anfrage";
  if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(lage.email)) return "keine gültige Mail-Adresse";
  if (istWegwerf(mailDomainAus(lage.email))) return "Wegwerf-Adresse";
  if (einst.ab && lage.eingangAm.getTime() < Date.parse(einst.ab)) return "vor dem Zählbeginn (Altbestand)";
  if (lage.metaWeg === "meta_rueckstand") return "Meta-Rückstand (alter Lead)";
  const echt = lage.echterEingang && lage.echterEingang < lage.eingangAm ? lage.echterEingang : lage.eingangAm;
  if (jetzt.getTime() - echt.getTime() > V.hoechstensTage * 86_400_000) return `älter als ${V.hoechstensTage} Tage`;
  if (lage.ip === KOOP_EMPFEHLUNG_IP && !lage.empfehler) return "Empfehlung ohne Partner dahinter";
  const stopp = leadStoppGrund(lage.stopp);
  if (stopp) return STOPP_TEXT[stopp];
  const budget = leadMailBudget(lage.budget);
  if (!budget.ok) return budget.grund ?? "Mail-Budget";
  // Wie willkommenSenden: eine (andere) Mail an diese Adresse in 14 Tagen → kein Willkommen.
  const [ml] = (await lauf`
    SELECT 1 AS ja FROM fiaon_mail_log
     WHERE LOWER(TRIM(COALESCE(empfaenger, ''))) = ${lage.email} AND status = 'versandt' AND COALESCE(art, 'echt') = 'echt'
       AND created_at > NOW() - ${V.ruheTage}::int * INTERVAL '1 day' LIMIT 1`.catch(() => [])) as any[];
  if (ml) return `in ${V.ruheTage} Tagen schon eine Mail an diese Adresse`;
  if (!lage.weg?.code) return null;
  const m = await willkommenFuer(lage, { url: `https://fiaon.com/g/${lage.weg.code}`, bis: lage.weg.codeBis }, jetzt, { kalenderLeer: await kalenderLeer(), gespraechsperson });
  const funde = await leadMailPruefen(m);
  return funde.length ? `Wand: ${funde.join("; ")}` : null;
}

// ═══════════════════════════════════════════════════════════════════════════
// N1–N3 — NACHFASS IM SELBEN FADEN
// ═══════════════════════════════════════════════════════════════════════════
/** Ein fälliger Nachfass — Stopp, Budget, Tür, Wand, dann EIN Versuch (atomar). Wirft nie. */
export async function nachfassSenden(anfrageId: number, opt: { jetzt?: Date; lauf?: Lauf; erzwingen?: boolean } = {}): Promise<{ ergebnis: LeadPostErgebnis; grund: string | null; stufe?: number }> {
  const lauf = opt.lauf ?? sqlPool;
  const jetzt = opt.jetzt ?? new Date();
  try {
    if (!versandErlaubt()) return { ergebnis: "aus", grund: "kein Betrieb (CRONS aus)" };
    const einst = await leadPostEinstellungen(lauf);
    if (!opt.erzwingen && !einst.nachfassAn) return { ergebnis: "aus", grund: "Nachfass ist ausgeschaltet" };
    const lage = await leadLageLesen(anfrageId, lauf, jetzt);
    const w = lage?.weg;
    if (!lage || !w || w.willkommenStatus !== "gesendet" || !w.gmailErsteId) return { ergebnis: "ausgelassen", grund: "kein Willkommen aus js@" };
    if (w.stoppAm) return { ergebnis: "ausgelassen", grund: `gestoppt: ${w.stoppGrund}` };
    if (w.nachfassStufe >= 3) return { ergebnis: "ausgelassen", grund: "alle drei gesendet" };
    if (w.nachfassLaeuft) return { ergebnis: "wartet", grund: "ein Versuch läuft oder wird abgeglichen" };
    const stufe = (w.nachfassStufe + 1) as 1 | 2 | 3;
    if (!w.nachfassFaellig || w.nachfassFaellig.getTime() > jetzt.getTime()) return { ergebnis: "wartet", grund: "noch nicht fällig", stufe };
    if (!imSendefenster(jetzt, feiertagFuer(lage.land))) return { ergebnis: "wartet", grund: "außerhalb Mo–Fr 9–18 Uhr", stufe };
    const stopp = leadStoppGrund(lage.stopp);
    if (stopp) { await stoppSetzen(lage, stopp, lauf); return { ergebnis: "ausgelassen", grund: STOPP_TEXT[stopp], stufe }; }
    // E-611: Justin hat mit ihm gesprochen, das Ergebnis fehlt noch (oder der Lead hat verlangt, nicht mehr kontaktiert zu werden, und Justin hat noch
    // nicht entschieden). Bis dahin geht keine Mail hinaus — sie könnte dem Gespräch von eben widersprechen. Einen Werktag später fragt er wieder
    // (nicht alle zehn Minuten: Sonst hielte der Wächter der Verkaufsläufe die wartende Mail für eine, die nicht hinausgeht).
    if (lage.firmaId && await (await import("./fiaon-global-dialer")).dialerGespraechOffen(lage.firmaId, lauf)) {
      const morgen = berlinZeitpunkt(werktagPlus(berlinZeit(jetzt).iso, 1, feiertagFuer(lage.land)), V.nachfassStunde * 60);
      await lauf`UPDATE fiaon_lead_weg SET nachfass_faellig = ${morgen}, updated_at = NOW() WHERE anfrage_id = ${anfrageId} AND stopp_am IS NULL`.catch(() => {});
      return { ergebnis: "wartet", grund: "Gespräch von der Anrufseite, das Ergebnis fehlt noch", stufe };
    }
    // Nachbesserung (Gutachten Lead-Sicht, Mangel 9): N spricht in Justins Stimme. E-554 (08.12.2026): Führt gerade jemand
    // anderes die Gespräche, geht N mit dem Namen der Gesprächsperson (wie W); nur ohne ermittelbare Person endet der Nachfass
    // wie vorher (der Anruf-Auftrag bleibt).
    const gl = await gespraechsLageLesen();
    if (!opt.erzwingen && !gl.justin && !gl.name) { await stoppSetzen(lage, "gespraechsperson", lauf); return { ergebnis: "ausgelassen", grund: STOPP_TEXT.gespraechsperson, stufe }; }
    const gespraechsperson = gl.justin ? null : gl.name;
    // Nachbesserung (Gutachten Lead-Sicht, Mangel 5): W hat einen Anruf angekündigt, im Cockpit steht aber noch keiner — dann
    // N1 einmal um einen Werktag schieben (die Erinnerung an Daniel macht der Takt), nie eine zweite Zusage vor dem Anruf.
    // E-599: Die Prüf-Mail kündigt keinen Anruf an — mit eigener Prüfungsseite gilt diese Regel nicht.
    if (stufe === 1 && !opt.erzwingen && lage.zustaendig && !lage.letzterAnruf && !lage.selbst) {
      const [verschoben] = (await lauf`SELECT nachfass_verschoben_am FROM fiaon_lead_weg WHERE anfrage_id = ${anfrageId}`.catch(() => [])) as any[];
      if (!verschoben?.nachfass_verschoben_am) {
        const spaeter = berlinZeitpunkt(werktagPlus(berlinZeit(jetzt).iso, 1, feiertagFuer(lage.land)), V.nachfassStunde * 60);
        await lauf`UPDATE fiaon_lead_weg SET nachfass_faellig = ${spaeter}, nachfass_verschoben_am = NOW(), updated_at = NOW() WHERE anfrage_id = ${anfrageId} AND stopp_am IS NULL`.catch(() => {});
        await cockpitZeile(lage.firmaId, "lead_mail", "Justins Nachfass (N1) wartet einen Werktag — der angekündigte Anruf ist noch nicht eingetragen.", lauf);
        return { ergebnis: "wartet", grund: "der angekündigte Anruf fehlt noch — N1 einen Werktag später", stufe };
      }
    }
    const budget = leadMailBudget(lage.budget);
    if (!budget.ok) {
      // Budget heute erschöpft: einen Werktag später, nie verloren.
      const morgen = berlinZeitpunkt(werktagPlus(berlinZeit(jetzt).iso, 1, feiertagFuer(lage.land)), V.nachfassStunde * 60);
      await lauf`UPDATE fiaon_lead_weg SET nachfass_faellig = ${morgen}, updated_at = NOW() WHERE anfrage_id = ${anfrageId} AND stopp_am IS NULL`.catch(() => {});
      return { ergebnis: "wartet", grund: budget.grund, stufe };
    }
    const { darfAnEmpfaenger } = await import("./fiaon-mail-frequenz");
    const tuer = await darfAnEmpfaenger(lage.email, EV.nachfass);
    if (!tuer.ok) {
      if (/werbesperre|unzustellbar/i.test(String(tuer.grund))) { await stoppSetzen(lage, /werbesperre/i.test(String(tuer.grund)) ? "abgemeldet" : "unzustellbar", lauf); return { ergebnis: "ausgelassen", grund: tuer.grund, stufe }; }
      // E-580: „Nicht mehr kontaktieren“ — kein täglicher neuer Versuch, der Nachfass endet (die Sperre hebt nur die Leitung auf).
      if (/kontakt-sperre/i.test(String(tuer.grund))) { await stoppSetzen(lage, "kontakt_sperre", lauf); return { ergebnis: "ausgelassen", grund: tuer.grund, stufe }; }
      const morgen = berlinZeitpunkt(werktagPlus(berlinZeit(jetzt).iso, 1, feiertagFuer(lage.land)), V.nachfassStunde * 60);
      await lauf`UPDATE fiaon_lead_weg SET nachfass_faellig = ${morgen}, updated_at = NOW() WHERE anfrage_id = ${anfrageId} AND stopp_am IS NULL`.catch(() => {});
      return { ergebnis: "wartet", grund: `Tür: ${tuer.grund}`, stufe };
    }
    const absender = await gmail().absender();
    if (!absender) return { ergebnis: "wartet", grund: "Justins Unterschrift gerade nicht lesbar (Gmail gestört)", stufe };
    const link = await leadCodeSichern(anfrageId, { firmaId: lage.firmaId, lauf });
    if (!link) return { ergebnis: "fehler", grund: "kein persönlicher Link", stufe };
    // E-487 (09.11.2026): Maras WhatsApp-Link auch in N1–N3 (wie in W) — eine Störung = keine Zeile, die Mail geht trotzdem.
    // E-599: Offene, noch reservierte Prüfungsseite → N1/N2 erinnern an sie (N3 nach dem Ende der Reservierung wie bisher).
    const selbstN = stufe <= 2 ? await (await import("./fiaon-lead-selbst-pruefung")).selbstNachfass(stufe as 1 | 2, lage, link.url, jetzt, gespraechsperson).catch(() => null) : null;
    const m = selbstN ?? nachfassFuer(stufe, lage, link, jetzt, { kalenderLeer: await kalenderLeer(), whatsapp: await maraWhatsappLink(link.url, lage.sprache), gespraechsperson });
    const funde = await leadMailPruefen(m);
    if (funde.length) {
      // Ein fester Text, der an der Wand hängt, ist ein Fehler im Code — kein Versand, kein zweiter Versuch, ein Alarm.
      await lauf`UPDATE fiaon_lead_weg SET stopp_am = NOW(), stopp_grund = 'wand', nachfass_faellig = NULL, updated_at = NOW() WHERE anfrage_id = ${anfrageId} AND stopp_am IS NULL`.catch(() => {});
      // E-476 Scheibe 5: derselbe EINE Alarm wie alle Lead-Mails (Lead-Wächter, fiaon-lead-takt.ts).
      const { alarmMelden } = await import("./fiaon-system-alarme");
      await alarmMelden("lead-takt:lead-mail", {
        quelle: "lead-takt", stufe: "rot", link: "/chef/s/lead-motor", anhaengen: true,
        titel: "Lead-Wächter: eine Lead-Mail gescheitert oder nicht zugestellt", text: `Anfrage #${anfrageId}: ein Nachfass (N${stufe}) hielt an der Wortwand an — ${funde.join("; ").slice(0, 300)}`,
      }, lauf).catch(() => ({ neu: false }));
      console.error(`[LEAD-POST] N${stufe} zu #${anfrageId} hält die Wand an: ${funde.join("; ")}`);
      return { ergebnis: "fehler", grund: `Wand: ${funde.join("; ")}`, stufe };
    }
    const html = await leadMailHtml(m, absender.signaturHtml);
    const text = await leadMailText(m, absender.signaturText);
    const [frei] = (await lauf`
      UPDATE fiaon_lead_weg SET nachfass_laeuft = NOW(), updated_at = NOW()
       WHERE anfrage_id = ${anfrageId} AND nachfass_stufe = ${stufe - 1} AND nachfass_laeuft IS NULL AND stopp_am IS NULL
      RETURNING anfrage_id`) as any[];
    if (!frei) return { ergebnis: "wartet", grund: "ein anderer Lauf sendet gerade", stufe };
    let gesendet: { id: string; threadId: string };
    try {
      gesendet = await gmail().antworten(LEAD_POSTFACH, { id: w.gmailErsteId, threadId: w.gmailFaden ?? w.gmailErsteId, an: lage.email }, { vonName: absender.name, text, html });
    } catch (e: any) {
      const { radarSendeFehlerArt } = await import("./fiaon-radar");
      const art = radarSendeFehlerArt(e);
      // unklar: nachfass_laeuft bleibt — der Gesendet-Abgleich entscheidet (nie ein blinder zweiter Versand).
      // postfach (Token, 429): der nächste Lauf versucht es wieder. mail (4xx, die Mail selbst): erst am nächsten Werktag
      // wieder — sonst stünde alle zehn Minuten derselbe Fehler im Protokoll.
      if (art === "postfach") await lauf`UPDATE fiaon_lead_weg SET nachfass_laeuft = NULL WHERE anfrage_id = ${anfrageId}`.catch(() => {});
      if (art === "mail") {
        const morgen = berlinZeitpunkt(werktagPlus(berlinZeit(jetzt).iso, 1, feiertagFuer(lage.land)), V.nachfassStunde * 60);
        await lauf`UPDATE fiaon_lead_weg SET nachfass_laeuft = NULL, nachfass_faellig = ${morgen}, updated_at = NOW() WHERE anfrage_id = ${anfrageId} AND stopp_am IS NULL`.catch(() => {});
      }
      console.error(`[LEAD-POST] N${stufe} zu #${anfrageId}:`, String(e?.message ?? e).slice(0, 200));
      return { ergebnis: art === "unklar" ? "unklar" : "fehler", grund: String(e?.message ?? e).slice(0, 200), stufe };
    }
    await nachfassBuchen(lage, stufe, gesendet, m, text, lauf);
    console.log(`[LEAD-POST] Anfrage #${anfrageId}: N${stufe} aus js@ gesendet`);
    return { ergebnis: "gesendet", grund: null, stufe };
  } catch (err) {
    const grund = String((err as Error)?.message ?? err).slice(0, 200);
    console.error(`[LEAD-POST] Nachfass #${anfrageId}:`, grund);
    return { ergebnis: "fehler", grund };
  }
}

async function nachfassBuchen(lage: LeadLage, stufe: 1 | 2 | 3, gesendet: { id: string; threadId: string }, m: LeadMailText, text: string, lauf: Lauf): Promise<void> {
  const wAm = lage.weg?.willkommenAm ?? new Date();
  // Nach einem späten N1 (Mangel 5) kommt die nächste Mail frühestens zwei Werktage später — nie an zwei Tagen hintereinander.
  const mindestens = berlinZeitpunkt(werktagPlus(berlinZeit(new Date()).iso, 2, feiertagFuer(lage.land)), V.nachfassStunde * 60);
  const plan = stufe < 3 ? nachfassFaelligAm(wAm, (stufe + 1) as 2 | 3, lage.land) : null;
  const naechste = plan ? new Date(Math.max(plan.getTime(), mindestens.getTime())) : null;
  await lauf`
    UPDATE fiaon_lead_weg SET nachfass_stufe = ${stufe}, nachfass_am = NOW(), nachfass_laeuft = NULL, nachfass_faellig = ${naechste}, updated_at = NOW()
     WHERE anfrage_id = ${lage.anfrageId}`;
  await postMerken(lage.anfrageId, { richtung: "aus", art: `n${stufe}`, gmailId: gesendet.id || null, threadId: gesendet.threadId, betreff: m.betreff, auszug: text }, lauf);
  await protokollieren(EV.nachfass, lage.email, `n${stufe}`, lage.anfrageId, m.betreff, lauf);
  await cockpitZeile(lage.firmaId, "lead_mail", stufe === 3
    ? "Letzte Nachfass-Mail von Justin (N3) — danach keine automatische Mail mehr."
    : `Nachfass-Mail N${stufe} von Justin (js@, im selben Faden) mit dem Terminlink.`, lauf);
}

async function nachfassAbgleichen(lauf: Lauf): Promise<number> {
  const offen = (await lauf`
    SELECT anfrage_id, nachfass_laeuft, nachfass_stufe FROM fiaon_lead_weg
     WHERE nachfass_laeuft IS NOT NULL AND nachfass_laeuft < NOW() - INTERVAL '15 minutes'
     ORDER BY nachfass_laeuft LIMIT 5`.catch(() => [])) as any[];
  let n = 0;
  for (const o of offen) {
    const lage = await leadLageLesen(Number(o.anfrage_id), lauf);
    if (!lage) continue;
    let fund: { id: string; threadId: string } | null = null;
    try { fund = await gmail().gesendetSuchen(LEAD_POSTFACH, lage.email, new Date(o.nachfass_laeuft)); }
    catch { continue; }
    const stufe = (Number(o.nachfass_stufe) + 1) as 1 | 2 | 3;
    if (fund && stufe <= 3) {
      const m = nachfassFuer(stufe, lage, { url: "https://fiaon.com/" }, new Date(o.nachfass_laeuft));
      await nachfassBuchen(lage, stufe, fund, m, "(nachgebucht aus dem Gesendet-Ordner)", lauf);
    } else {
      await lauf`UPDATE fiaon_lead_weg SET nachfass_laeuft = NULL WHERE anfrage_id = ${o.anfrage_id}`.catch(() => {});
    }
    n++;
  }
  return n;
}

// ═══════════════════════════════════════════════════════════════════════════
// ANTWORTEN IN js@ — Cockpit-Zeile, Nachfass-Stopp, Meldung an Justin, Auftrag an die zuständige Person
//
// Nachbesserung 05.11.2026 (Gutachten Technik Mangel 1, Lead-Sicht Mangel 1/18, Sicherheit Mangel 6/13):
//   · Der Leser läuft nur, wenn das Willkommen an ist (mit Zählbeginn), und nur für Anfragen ab dem Zählbeginn oder mit einem
//     Willkommen aus js@ — der Altbestand bleibt still; dazu ein eigener Not-Aus (lead_global_antworten_an).
//   · EIN Rückruf-Auftrag je Anfrage (global-antwort:<Anfrage>) — jede weitere Mail hängt sich als Beitrag daran. Keiner bei
//     Termin, Kunde, offenem Angebot, offenem Anruf-Auftrag (dann ein Beitrag dort), „bitte nicht anrufen“, ohne Lead-Mail im
//     Faden oder wenn Justin im Faden in den letzten Tagen selbst schrieb. Schreibt Justin danach selbst, schließt er sich.
//   · Die Meldung an Justin nur bei der ersten Antwort — danach eine Cockpit-Zeile (die Mails liegen ohnehin in js@).
//   · „kein Interesse“ (schriftliche Absage) → keine Mail UND kein Anruf; „keine Mails“ → keine Mail, anrufen bleibt erlaubt.
//     Die Abmelde-Mail des Mailprogramms (List-Unsubscribe, Betreff „Stopp“) zählt als „keine Mails“.
//   · Dieselbe Regel für Antworten an Maras Postfächer (Postmeister-Weiche 0c, leadAntwortBehandeln).
// ═══════════════════════════════════════════════════════════════════════════
export interface AntwortErgebnis { gelesen: number; antworten: number; abmeldungen: number; ruecklaeufer: number; vonHand: number; automatisch: number; fehler: number }

/** Die Meldung an Justin im Faden des Leads (Dossier-Faden) — kurz, keine Aufgabe. */
async function justinMelden(lage: LeadLage, kopf: string, saetze: string[], lauf: Lauf): Promise<void> {
  try {
    const { fadenLesen, dossierEinstellungen } = await import("./fiaon-lead-dossier");
    const faden = await fadenLesen(lage.firmaId, lauf);
    const an = (await dossierEinstellungen(lauf)).anAdresse;
    const anzeige = linksEntschaerfen(leadAnzeigeName(lage.firmaRoh, lage.name));
    const cockpit = absoluteUrl(lage.firmaId ? `/agent/firmen?firma=${lage.firmaId}` : "/agent/firmen");
    let v: { ok: boolean; messageId: string | null; grund?: string };
    const { leadMailKarteAn, leadKarteSenden, altFadenAus } = await import("./fiaon-lead-faden");
    if (await leadMailKarteAn(lauf)) {
      // E-602: die Antwort des Leads als Folgemail im Faden — oben „NEU · HH:MM“, darunter die ganze Karte.
      const { leadKarteLesen } = await import("./fiaon-lead-dossier");
      const { karteBauen, textZuAnlass } = await import("./fiaon-lead-karte");
      const lk = await leadKarteLesen({ anfrageId: lage.anfrageId, firmaId: lage.firmaId, roh: { name: lage.name, firma: lage.firmaRoh, email: lage.email, telefon: lage.telefon } }, lauf);
      const anl = textZuAnlass(saetze.join("\n\n"));
      v = await leadKarteSenden({
        lead: { firmaId: lage.firmaId, anfrageId: lage.anfrageId }, an, name: "Justin", antwortAn: an, karte: karteBauen({ ...lk }),
        ereignis: { art: "lead_schreibt", am: new Date(), titel: linksEntschaerfen(kopf), abschnitte: anl.abschnitte },
        fuer: { rolle: "justin", vorname: "Justin", satz: "Nur zur Info — keine Aufgabe für dich." },
        altFaden: altFadenAus(faden.stamm, faden.kopfzeilen), versand: anJustinSenden, lauf,
      });
    } else {
      v = await anJustinSenden({
        an, name: "Justin", betreff: faden.stamm ? fadenAntwortBetreff(faden.stamm) : `Lead: ${anzeige}`,
        text: [kopf, "", "Hallo Justin,", "", ...saetze].join("\n"),
        knoepfe: [{ text: "Im Firmen-Cockpit öffnen", url: cockpit }], kopfzeilen: faden.kopfzeilen ?? undefined,
        antwortAn: { email: an, name: "Justin" }, verlinken: [cockpit], abschnitteFett: true,
      });
    }
    if (!v.ok) console.error(`[LEAD-POST] Meldung an Justin (#${lage.anfrageId}) nicht gesendet: ${v.grund}`);
  } catch (e) {
    console.error(`[LEAD-POST] Meldung an Justin (#${lage.anfrageId}):`, String((e as Error)?.message ?? e).slice(0, 160));
  }
}

/** „keine Mails“: nie wieder eine Lead-Mail, Werbesperre an jeder Person hinter der Adresse (Gutachten 0, Mangel 5). */
export async function leadAbmelden(lage: LeadLage, quelle: string, lauf: Lauf = sqlPool): Promise<void> {
  await lauf`UPDATE fiaon_lead_weg SET abgemeldet_am = COALESCE(abgemeldet_am, NOW()), updated_at = NOW() WHERE anfrage_id = ${lage.anfrageId}`.catch(() => {});
  await stoppSetzen(lage, "abgemeldet", lauf);
  try {
    const { personenAnAdresse } = await import("./fiaon-mail-frequenz");
    const { werbesperreSetzen } = await import("../routes/fiaon-abmelden");
    for (const id of await personenAnAdresse(lage.email)) await werbesperreSetzen(id, `Werbesperre: Antwort „keine Mails“ auf Justins Lead-Mail (${quelle}).`).catch(() => false);
  } catch { /* die Sperre am Lead hält trotzdem */ }
  await cockpitZeile(lage.firmaId, "abgemeldet", "Der Lead möchte keine Mails mehr — keine Lead-Mail mehr (Anrufen bleibt erlaubt).", lauf);
}

/**
 * Die schriftliche Absage (Gutachten Sicherheit, Mangel 6): „kein Interesse“ heißt auch kein Anruf mehr — der EINE Stand
 * schließt den Anruf-Auftrag (und den Rückruf der Vertretung), die Firma steht auf „kein Interesse“, die Erinnerungsleiter
 * schweigt, und im Cockpit steht „Nicht anrufen — schriftlich abgesagt“. Wirft nie.
 */
export async function leadSchriftlichAbgesagt(lage: LeadLage, quelle: string, lauf: Lauf = sqlPool): Promise<void> {
  try {
    if (lage.firmaId) {
      await lauf`UPDATE fiaon_firmen_leads SET status = 'kein_interesse', wiedervorlage = NULL, updated_at = NOW()
                  WHERE id = ${lage.firmaId} AND COALESCE(status, '') NOT IN ('kunde', 'antrag')`.catch(() => {});
    }
    await lauf`UPDATE fiaon_lead_takt SET abgesagt_am = COALESCE(abgesagt_am, NOW()), updated_at = NOW() WHERE anfrage_id = ${lage.anfrageId}`.catch(() => {});
    const { leadStandSetzen } = await import("./fiaon-lead-takt");
    await leadStandSetzen({ anfrageId: lage.anfrageId, firmaId: lage.firmaId, ereignis: "schriftlich_abgesagt", wer: { id: null, name: "System" } }, lauf);
    await cockpitZeile(lage.firmaId, "abgesagt", `Nicht anrufen — schriftlich abgesagt (Antwort an ${quelle}). Der Anruf-Auftrag ist geschlossen.`, lauf);
  } catch (e) {
    console.error(`[LEAD-POST] Absage zu #${lage.anfrageId}:`, String((e as Error)?.message ?? e).slice(0, 160));
  }
}

/** Ein offener Anruf-Auftrag zu dieser Anfrage (Daniels „bitte anrufen“ oder der Rückruf der Vertretung)? */
async function offenerAnrufAuftrag(anfrageId: number, lauf: Lauf): Promise<{ id: number } | null> {
  const [t] = (await lauf`
    SELECT id FROM fiaon_betreiber_todos
     WHERE schluessel = ANY(${[`global-anfrage:${anfrageId}`, `global-rueckruf:${anfrageId}`]}) AND status <> 'erledigt'
     ORDER BY id LIMIT 1`.catch(() => [])) as any[];
  return t ? { id: Number(t.id) } : null;
}

/** Schrieb Justin in diesem Faden in den letzten Tagen selbst (von Hand)? */
async function handImFaden(anfrageId: number, lauf: Lauf): Promise<boolean> {
  const [h] = (await lauf`
    SELECT 1 AS ja FROM fiaon_lead_post
     WHERE anfrage_id = ${anfrageId} AND art = 'von_hand' AND am > NOW() - ${V.handFadenTage}::int * INTERVAL '1 day' LIMIT 1`.catch(() => [])) as any[];
  return !!h;
}

/**
 * Wann eine Antwort KEINEN Rückruf-Auftrag bekommt — die erste zutreffende Regel, sonst null (Gutachten Technik Mangel 1,
 * Lead-Sicht Mangel 1). Rein.
 */
export function rueckrufGrund(f: { termin: boolean; kunde: boolean; angebot: boolean; keineAnrufe: boolean; hand: boolean; ohneFaden: boolean; offen: boolean }): string | null {
  if (f.termin) return "termin";
  if (f.kunde) return "kunde";
  if (f.angebot) return "angebot";
  if (f.keineAnrufe) return "keine_anrufe";
  if (f.hand) return "hand";
  if (f.ohneFaden) return "ohne_faden";
  if (f.offen) return "offen";
  return null;
}

export interface LeadAntwortEin {
  /** „js@“ oder das Mara-Postfach (welcome@, support@). */
  quelle: string;
  gmailId: string | null; threadId: string | null; betreff: string; kern: string; datum: Date; art: LeadAntwortArt;
}

/** Der Rückruf-Auftrag an die zuständige Person — EINER je Anfrage; weitere Mails hängen sich als Beitrag an. */
async function rueckrufAuftrag(lage: LeadLage, ein: LeadAntwortEin, zurPruefung: boolean, lauf: Lauf): Promise<string | null> {
  const wunsch = wunschzeitErkennen(ein.kern, ein.datum);
  let frei: boolean | null = null;
  if (wunsch) {
    try {
      const { globalAngebotLaden } = await import("./fiaon-global-termin");
      const a = await globalAngebotLaden();
      frei = a.ergebnis.frei.some((x) => x.tag === wunsch.tag && x.zeit === wunsch.zeit);
    } catch { frei = null; }
  }
  const wunschText = wunsch ? `${tagText(berlinZeitpunkt(wunsch.tag, 12 * 60), "de")} ${wunsch.zeit} Uhr` : null;
  const heute = berlinZeit(new Date()).iso;
  const wo = ein.quelle === "js@" ? "auf Justins Mail (js@)" : `an ${ein.quelle}`;
  try {
    const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
    await auftragFuerKunden({
      personId: null, ref: null,
      titel: `FIAON Global: ${leadAnzeigeName(lage.firmaRoh, lage.name)} hat geschrieben${wunschText ? ` — Wunschzeit ${wunschText}` : ""}`,
      text: [
        `Der Lead hat ${wo} geschrieben: „${linksEntschaerfen(ein.betreff || "(ohne Betreff)")}“.`,
        `Auszug: „${linksEntschaerfen(ein.kern.replace(/\s+/g, " ").slice(0, 400))}“`,
        // E-692 (31.12.2026): Ist seine Prüfung noch offen, hilft der Anruf genau dabei — vorher hieß es immer „Termin bei Justin eintragen“.
        zurPruefung ? `${wunschText ? `Er nennt ${wunschText}: bitte dann` : "Bitte heute"} anrufen und ihm durch seine Prüfung helfen.`
          : wunschText ? (frei ? `Er nennt ${wunschText} — die Zeit ist bei Justin frei: bitte im Cockpit „Termin bei Justin eintragen“ (mit seiner Notiz).`
            : `Er nennt ${wunschText} — bei Justin ist diese Zeit nicht frei: bitte zu seiner Zeit anrufen und eine passende vereinbaren.`)
          : "Bitte anrufen und, wenn er möchte, im Cockpit „Termin bei Justin eintragen“.",
        `Telefon: ${lage.telefon || "—"} · E-Mail: ${lage.email}`,
        "Justin hat die Mail in seinem Postfach — die Plattform antwortet nie selbst.",
      ].join("\n"),
      // Zur Wunschzeit fällig (Gutachten Lead-Sicht, Mangel 2) — sonst heute.
      faelligAm: wunsch && wunsch.tag >= heute ? wunsch.tag : heute, dringend: true,
      schluessel: `global-antwort:${lage.anfrageId}`, bereich: "sonstiges", quelle: "global", autorName: "FIAON Global",
      link: lage.firmaId ? `/agent/firmen?firma=${lage.firmaId}` : "/agent/firmen",
      agentId: lage.zustaendig?.id ?? null,
      anlageText: "Antwort eines Business-Leads.",
      // E-476 Scheibe 5 (Entscheidung 3A): die Meldung an „Lead-Meldungen an“, nie an die private Login-Adresse.
      meldung: await import("./fiaon-lead-takt").then((m) => m.leadAuftragMeldung(lauf)).catch(() => null),
    });
  } catch (e) {
    console.error(`[LEAD-POST] Rückruf-Auftrag zu #${lage.anfrageId}:`, String((e as Error)?.message ?? e).slice(0, 160));
  }
  return wunschText ? `${wunschText}${frei === true ? " (bei Justin frei)" : frei === false ? " (bei Justin belegt)" : ""}` : null;
}

/** E-692: Ist das offene Angebot dieses Leads seine Prüfung (noch nicht unterschrieben)? Im alten Ablauf und bei einer Störung: nein. Wirft nie. */
async function offenePruefungImNeuenAblauf(lage: LeadLage, lauf: Lauf): Promise<boolean> {
  try {
    const m = await import("./fiaon-lead-ohne-anruf");
    if (await m.anrufNeuAn(lauf)) return false;
    return (await m.pruefungZuLead({ anfrageId: lage.anfrageId, email: lage.email, telefon: lage.telefon }, { lauf }))?.status === "offen";
  } catch (e) { console.error(`[LEAD-POST] Prüfung zu #${lage.anfrageId}:`, String((e as Error)?.message ?? e).slice(0, 160)); return false; }
}

/**
 * EINE Antwort eines Business-Leads behandeln — aus js@ (Antwort-Leser) oder aus einem Mara-Postfach (Postmeister-Weiche 0c).
 * Gibt die Zähl-Art zurück oder null (schon gesehen). Wirft nie die Antwort weg: jede Störung steht im Log.
 */
export async function leadAntwortBehandeln(lage: LeadLage, ein: LeadAntwortEin, lauf: Lauf = sqlPool): Promise<keyof AntwortErgebnis | null> {
  const betreff = linksEntschaerfen(ein.betreff || "(ohne Betreff)").slice(0, 140);
  const auszug = linksEntschaerfen(ein.kern.replace(/\s+/g, " ").slice(0, 600));
  if (ein.art.art === "absage" || ein.art.art === "keine_mails") {
    const art = ein.art.art === "absage" ? "absage" : "abmeldung";
    const [frueher] = (await lauf`SELECT 1 AS ja FROM fiaon_lead_post WHERE anfrage_id = ${lage.anfrageId} AND art = ${art} LIMIT 1`.catch(() => [])) as any[];
    if (!(await postMerken(lage.anfrageId, { richtung: "ein", art, gmailId: ein.gmailId, threadId: ein.threadId, betreff: ein.betreff, auszug: ein.kern, am: ein.datum }, lauf)) && ein.gmailId) return null;
    await lauf`UPDATE fiaon_lead_weg SET antwort_am = COALESCE(antwort_am, ${ein.datum}), updated_at = NOW() WHERE anfrage_id = ${lage.anfrageId}`.catch(() => {});
    await leadAbmelden(lage, ein.quelle, lauf);
    if (ein.art.art === "absage") await leadSchriftlichAbgesagt(lage, ein.quelle, lauf);
    if (!frueher) {
      await justinMelden(lage, ein.art.art === "absage" ? `ABSAGE: „${betreff}“` : `ABMELDUNG: „${betreff}“`, [
        ein.art.art === "absage"
          ? `${linksEntschaerfen(lage.name || "Der Lead")} hat schriftlich abgesagt (${ein.quelle}) — es geht keine Lead-Mail mehr hinaus, und niemand ruft an: der Anruf-Auftrag ist geschlossen.`
          : `${linksEntschaerfen(lage.name || "Der Lead")} möchte keine Mails mehr (${ein.quelle}) — es geht keine Lead-Mail mehr hinaus. Anrufen bleibt erlaubt.`,
        "", "AUSZUG", `„${auszug}“`,
      ], lauf);
    }
    return "abmeldungen";
  }
  const [frueher] = (await lauf`SELECT 1 AS ja FROM fiaon_lead_post WHERE anfrage_id = ${lage.anfrageId} AND art = 'antwort' LIMIT 1`.catch(() => [])) as any[];
  if (!(await postMerken(lage.anfrageId, { richtung: "ein", art: "antwort", gmailId: ein.gmailId, threadId: ein.threadId, betreff: ein.betreff, auszug: ein.kern, am: ein.datum }, lauf)) && ein.gmailId) return null;
  await lauf`UPDATE fiaon_lead_weg SET antwort_am = COALESCE(antwort_am, ${ein.datum}), updated_at = NOW() WHERE anfrage_id = ${lage.anfrageId}`.catch(() => {});
  await stoppSetzen(lage, "antwort", lauf);
  const offen = await offenerAnrufAuftrag(lage.anfrageId, lauf);
  // E-692 (31.12.2026), vorher → nachher: Schrieb ein Lead zu seiner offenen Prüfung und kam die Seite aus dem Office, hieß es „hat ein offenes
  // Angebot“, und niemand bekam eine Aufgabe → jede Antwort zur offenen Prüfung ist eine Aufgabe. Die Erinnerungen sagen genau das zu
  // („Antworten Sie mit ‚Hilfe‘ und Ihrer besten Uhrzeit. Dann rufen wir Sie an“). Ein anderes Angebot führt weiter Justin.
  const zurPruefung = await offenePruefungImNeuenAblauf(lage, lauf);
  const grund = rueckrufGrund({
    termin: lage.stopp.termin, kunde: lage.stopp.kunde, angebot: lage.stopp.angebot && !zurPruefung, keineAnrufe: ein.art.keineAnrufe,
    hand: ein.quelle === "js@" && (await handImFaden(lage.anfrageId, lauf)),
    ohneFaden: ein.quelle === "js@" && !lage.weg?.gmailFaden, offen: !!offen,
  });
  let wunsch: string | null = null;
  if (!grund) {
    wunsch = await rueckrufAuftrag(lage, ein, zurPruefung, lauf);
    // E-692: Begann der Lead ohne Aufgabe, hat seine Karte noch keinen Tag — jetzt rückt sie nach vorn.
    await import("./fiaon-lead-ohne-anruf").then((m) => m.karteNachVorn(lage.firmaId, { nurOhneTag: true, lauf })).catch(() => {});
  } else if (grund === "offen" && offen) {
    // Der offene Anruf-Auftrag bekommt die Antwort als Beitrag — mit seiner Wunschzeit (dann ist er zu dieser Zeit fällig).
    const w = wunschzeitErkennen(ein.kern, ein.datum);
    if (w) wunsch = `${tagText(berlinZeitpunkt(w.tag, 12 * 60), "de")} ${w.zeit} Uhr`;
    const { auftragBeitrag } = await import("./fiaon-auftraege");
    await auftragBeitrag(offen.id, { autorArt: "system", autorName: "FIAON Global", art: "kommentar",
      text: `Der Lead hat geschrieben (${ein.quelle}): „${betreff}“${wunsch ? ` — Wunschzeit ${wunsch}` : ""} — Auszug: „${auszug.slice(0, 400)}“` }, lauf).catch(() => false);
    if (w && w.tag >= berlinZeit(new Date()).iso) await lauf`UPDATE fiaon_betreiber_todos SET faellig_am = ${w.tag}::date, agent_gelesen_am = NULL, updated_at = NOW() WHERE id = ${offen.id} AND status <> 'erledigt'`.catch(() => {});
  }
  const zeile: Record<string, string> = {
    termin: "er hat schon ein Gespräch — kein Anruf-Auftrag", kunde: "er ist schon Kunde — kein Anruf-Auftrag",
    angebot: "er hat ein offenes Angebot — kein Anruf-Auftrag", keine_anrufe: "er möchte nicht angerufen werden — kein Anruf-Auftrag",
    hand: "Justin schreibt im Faden selbst — kein Anruf-Auftrag", ohne_faden: "kein Faden einer Lead-Mail — kein Anruf-Auftrag",
    offen: "hängt am offenen Anruf-Auftrag",
  };
  await cockpitZeile(lage.firmaId, "antwort", `Der Lead hat geschrieben (${ein.quelle}): „${betreff}“${wunsch ? ` — Wunschzeit ${wunsch}` : ""}. ${grund ? zeile[grund] : "Rückruf-Auftrag an die zuständige Person"}; keine weitere Lead-Mail.`, lauf);
  // Die Meldung an Justin nur bei der ersten Antwort — danach reicht die Cockpit-Zeile (die Mails liegen ohnehin bei ihm).
  if (!frueher) {
    const wer = lage.zustaendig ? lage.zustaendig.name : "Das Team";
    const was = grund === "termin" ? "Er hat schon ein Gespräch bei dir — die Antwort betrifft vermutlich Verschieben oder die Nummer. Kein Anruf-Auftrag an das Team."
      : grund === "keine_anrufe" ? "Er möchte nicht angerufen werden — deshalb kein Anruf-Auftrag; die Mail liegt in deinem Postfach."
        : grund === "hand" || grund === "ohne_faden" ? "Du schreibst mit ihm selbst — deshalb kein Anruf-Auftrag an das Team."
          : grund === "kunde" || grund === "angebot" ? "Er ist schon Kunde bzw. hat ein offenes Angebot — kein Anruf-Auftrag an das Team."
            : grund === "offen" ? `${wer} hat schon einen offenen Anruf-Auftrag — die Antwort hängt dort dran. Keine Aufgabe für dich.`
              : `${wer} hat einen Auftrag: anrufen${wunsch ? ` (Wunschzeit ${wunsch})` : ""} und ${zurPruefung ? "ihm durch seine Prüfung helfen" : "den Termin bei dir eintragen"} — keine Aufgabe für dich.`;
    await justinMelden(lage, `ANTWORT DES LEADS (${ein.quelle}): „${betreff}“`, [
      `${linksEntschaerfen(lage.name || "Der Lead")} hat geschrieben — die Mail liegt ${ein.quelle === "js@" ? `in deinem Postfach js@ im Faden „${betreff.slice(0, 80)}“` : `ungelesen im Ordner „FIAON/Global-Lead“ von ${ein.quelle} (Mara antwortet Business-Leads nicht)`}.`,
      `Das Nachfassen ist gestoppt. ${was}`,
      "", "AUSZUG", `„${auszug}“`,
    ], lauf);
  }
  return "antworten";
}

/** Justin hat im Faden selbst geschrieben — ein offener Rückruf-Auftrag aus einer Antwort entfällt (Lead-Sicht, Mangel 1 Nr. 5). */
async function rueckrufSchliessen(anfrageId: number, lauf: Lauf): Promise<void> {
  const [t] = (await lauf`SELECT id FROM fiaon_betreiber_todos WHERE schluessel = ${`global-antwort:${anfrageId}`} AND status <> 'erledigt'`.catch(() => [])) as any[];
  if (!t) return;
  const { auftragErledigen } = await import("./fiaon-auftraege");
  await auftragErledigen(Number(t.id), {
    art: "auto", von: "System", autorArt: "system",
    ergebnis: "Justin hat dem Lead selbst geantwortet (js@) — der Rückruf entfällt.", ereignis: "Justin antwortet selbst",
  }, lauf).catch(() => false);
}

let letzteAntwortRunde = 0;
/** Gmail-Nachrichten, die keinen Lead betreffen (fremde Rückläufer, fremde Mails im Posteingang) — nicht alle 6 Minuten neu lesen. */
const fremdGelesen = new Map<string, number>();
function fremdMerken(id: string): void {
  fremdGelesen.set(id, Date.now() + 5 * 86_400_000);
  if (fremdGelesen.size > 5000) {
    const jetzt = Date.now();
    for (const [k, bis] of Array.from(fremdGelesen.entries())) if (bis < jetzt || fremdGelesen.size > 4000) fremdGelesen.delete(k);
  }
}
/** Prüfstand: die Merkliste leeren. */
export function leadPostFremdVergessen(): void { fremdGelesen.clear(); }

/**
 * Liest js@ — NUR Mails von Adressen offener Global-Leads (ab dem Zählbeginn oder mit Willkommen aus js@), Mails in UNSEREN
 * Fäden (auch von einer anderen Adresse), Rückläufer und eigene Mails in unseren Fäden. Antwortet nie. Jede Gmail-Nachricht
 * genau einmal (fiaon_lead_post.gmail_id). Läuft nur mit Willkommen AN + Zählbeginn + Not-Aus AN (`erzwingen` = Prüfstand).
 */
export async function leadAntwortenLesen(opt: { lauf?: Lauf; tage?: number; erzwingen?: boolean } = {}): Promise<AntwortErgebnis> {
  const lauf = opt.lauf ?? sqlPool;
  const erg: AntwortErgebnis = { gelesen: 0, antworten: 0, abmeldungen: 0, ruecklaeufer: 0, vonHand: 0, automatisch: 0, fehler: 0 };
  const einst = await leadPostEinstellungen(lauf);
  if (!opt.erzwingen && (!einst.willkommenAn || !einst.ab || !einst.antwortenAn)) return erg;
  if (!(await gmailBereit())) return erg;
  await leadPostSchema(lauf);
  const ab = einst.ab ?? new Date(0).toISOString();
  const offene = (await lauf`
    SELECT a.id, LOWER(COALESCE(a.email, '')) AS email, w.gmail_faden, w.gmail_erste_id
      FROM fiaon_anfragen a LEFT JOIN fiaon_lead_weg w ON w.anfrage_id = a.id
     WHERE a.art = 'global' AND NOT COALESCE(a.ist_test, FALSE) AND COALESCE(a.status, '') <> 'privat'
       AND a.created_at > NOW() - ${V.antwortTage}::int * INTERVAL '1 day' AND COALESCE(a.email, '') <> ''
       AND (a.created_at >= ${ab}::timestamptz OR w.willkommen_am IS NOT NULL)
     ORDER BY a.created_at DESC LIMIT 400`.catch(() => [])) as any[];
  if (!offene.length) return erg;
  const jeAdresse = new Map<string, number>();
  const jeFaden = new Map<string, number>();
  const eigene = new Set<string>();
  for (const o of offene) {
    if (!jeAdresse.has(o.email)) jeAdresse.set(String(o.email), Number(o.id));
    if (o.gmail_faden) jeFaden.set(String(o.gmail_faden), Number(o.id));
  }
  const bekannt = new Set(((await lauf`SELECT gmail_id FROM fiaon_lead_post WHERE gmail_id IS NOT NULL AND am > NOW() - INTERVAL '60 days'`.catch(() => [])) as any[]).map((r) => String(r.gmail_id)));
  for (const id of Array.from(bekannt)) eigene.add(id);
  const tage = opt.tage ?? 4;
  const adressen = Array.from(jeAdresse.keys()).filter((x) => /^[^\s@()"]+@[^\s@()"]+$/.test(x));
  const abfragen: { q: string; art: "ein" | "dsn" | "aus" | "faden" }[] = [
    { q: `newer_than:${tage}d (from:mailer-daemon OR from:postmaster)`, art: "dsn" },
    { q: `newer_than:${tage}d in:sent`, art: "aus" },
  ];
  for (let i = 0; i < adressen.length; i += 20) abfragen.push({ q: `newer_than:${tage}d -in:sent -in:drafts -in:chats from:(${adressen.slice(i, i + 20).join(" OR ")})`, art: "ein" });
  // Nachbesserung (Gutachten Technik, Mangel 12 b): Antwortet der Lead im Faden von einer anderen Adresse, findet ihn die
  // Adress-Suche nicht — der Posteingang wird deshalb auf unsere Fäden gefiltert (nur die Kennungen, gelesen wird nur ein Treffer).
  if (jeFaden.size) abfragen.push({ q: `newer_than:${tage}d -in:sent -in:drafts -in:chats -from:mailer-daemon -from:postmaster`, art: "faden" });
  const g = gmail();
  const gesehen = new Set<string>();
  const jetztMs = Date.now();
  for (const abf of abfragen) {
    let liste: { id: string; threadId: string }[] = [];
    try { liste = await g.suchen(LEAD_POSTFACH, abf.q, 100); }
    catch (e) { erg.fehler++; console.error("[LEAD-POST] js@ suchen:", String((e as Error)?.message ?? e).slice(0, 160)); continue; }
    for (const m of liste) {
      if (gesehen.has(m.id) || eigene.has(m.id)) continue;
      if ((fremdGelesen.get(m.id) ?? 0) > jetztMs) continue;
      gesehen.add(m.id);
      // „aus“ und „faden“: nur Mails in UNSEREN Fäden — der Rest von js@ (Investoren, Radar) bleibt unberührt und ungelesen.
      if ((abf.art === "aus" || abf.art === "faden") && !jeFaden.has(m.threadId)) continue;
      try {
        const n = await g.lesen(LEAD_POSTFACH, m.id);
        erg.gelesen++;
        const r = await nachrichtVerarbeiten(n, abf.art === "faden" ? "ein" : abf.art, { jeAdresse, jeFaden }, lauf);
        if (r) (erg as any)[r]++;
        else if (abf.art === "dsn" || abf.art === "faden") fremdMerken(m.id);
      } catch (e) {
        erg.fehler++;
        console.error(`[LEAD-POST] js@ ${m.id}:`, String((e as Error)?.message ?? e).slice(0, 160));
      }
    }
  }
  return erg;
}

async function nachrichtVerarbeiten(
  n: GmailNachricht, art: "ein" | "dsn" | "aus", karte: { jeAdresse: Map<string, number>; jeFaden: Map<string, number> }, lauf: Lauf,
): Promise<keyof AntwortErgebnis | null> {
  const { antwortVorab, antwortKern } = await import("./fiaon-radar-faden");
  if (art === "aus") {
    const anfrageId = karte.jeFaden.get(n.threadId);
    if (!anfrageId || n.vonAdresse !== LEAD_POSTFACH) return null;
    if (!(await postMerken(anfrageId, { richtung: "aus", art: "von_hand", gmailId: n.id, threadId: n.threadId, betreff: n.betreff, auszug: antwortKern(n.text), am: n.datum }, lauf))) return null;
    const lage = await leadLageLesen(anfrageId, lauf);
    if (lage) await stoppSetzen(lage, "von_hand", lauf);
    await rueckrufSchliessen(anfrageId, lauf);
    return "vonHand";
  }
  if (art === "dsn") {
    // Ein Rückläufer gehört zu uns, wenn er in einem unserer Fäden steht oder eine Lead-Adresse nennt.
    let anfrageId = karte.jeFaden.get(n.threadId) ?? null;
    if (!anfrageId) {
      const text = `${n.betreff}\n${n.text}`.toLowerCase();
      karte.jeAdresse.forEach((id, adr) => { if (!anfrageId && text.includes(adr)) anfrageId = id; });
    }
    if (!anfrageId) return null;
    const vorab = antwortVorab({ vonAdresse: n.vonAdresse, betreff: n.betreff, text: n.text });
    if (vorab !== "unzustellbar") {
      await postMerken(anfrageId, { richtung: "ein", art: "automatisch", gmailId: n.id, threadId: n.threadId, betreff: n.betreff, auszug: n.snippet || "", am: n.datum }, lauf);
      return "automatisch";
    }
    if (!(await postMerken(anfrageId, { richtung: "ein", art: "ruecklaeufer", gmailId: n.id, threadId: n.threadId, betreff: n.betreff, auszug: n.snippet || "", am: n.datum }, lauf))) return null;
    const lage = await leadLageLesen(anfrageId, lauf);
    if (lage) {
      await stoppSetzen(lage, "unzustellbar", lauf);
      // E-692 (31.12.2026): Steht eine Anruf-Aufgabe, erfragt die Person die Adresse dort; sonst legt das Sicherheitsnetz (Lauf lead_takt) sie an.
      const mitAufgabe = !!(await offenerAnrufAuftrag(anfrageId, lauf));
      await cockpitZeile(lage.firmaId, "ruecklaeufer", mitAufgabe
        ? "Justins Lead-Mail kam unzustellbar zurück — die Adresse stimmt nicht. Bitte im Anruf die richtige Adresse erfragen."
        : "Justins Lead-Mail kam unzustellbar zurück — die Adresse stimmt nicht. Erreichen wir ihn auch über WhatsApp nicht, entsteht von selbst eine Aufgabe zum Anrufen.", lauf);
      await justinMelden(lage, "RÜCKLÄUFER: deine Mail an den Lead kam unzustellbar zurück", [
        `Die Mail an ${lage.email} kam unzustellbar zurück. Es geht keine weitere Lead-Mail an diese Adresse.`,
        mitAufgabe ? `${lage.zustaendig ? `${lage.zustaendig.name} ruft` : "Das Team ruft"} wie geplant an und fragt die richtige Adresse ab.`
          : "Erreichen wir ihn auch über WhatsApp nicht, bekommt die zuständige Person von selbst eine Aufgabe zum Anrufen.",
      ], lauf);
    }
    return "ruecklaeufer";
  }
  // art === "ein": eine Mail von einer Lead-Adresse an js@ (oder in einem unserer Fäden von einer anderen Adresse).
  const anfrageId = karte.jeFaden.get(n.threadId) ?? karte.jeAdresse.get(n.vonAdresse) ?? (n.antwortAn ? karte.jeAdresse.get(String(n.antwortAn).replace(/^.*<([^>]+)>.*$/, "$1").trim().toLowerCase()) : undefined) ?? null;
  if (!anfrageId) return null;
  const kern = antwortKern(n.text);
  const vorab = antwortVorab({ vonAdresse: n.vonAdresse, betreff: n.betreff, text: kern });
  const artAntwort = leadAntwortArt({ kern, betreff: n.betreff, vorab });
  // Die Abmelde-Mail des Mailprogramms trägt oft eine Automatik-Kennung — sie zählt trotzdem (Gutachten Sicherheit, Mangel 13).
  if ((n.autoHinweis || vorab === "abwesend" || vorab === "automatisch") && artAntwort.art !== "keine_mails") {
    await postMerken(anfrageId, { richtung: "ein", art: "automatisch", gmailId: n.id, threadId: n.threadId, betreff: n.betreff, auszug: kern, am: n.datum }, lauf);
    return "automatisch";
  }
  const lage = await leadLageLesen(anfrageId, lauf);
  if (!lage) return null;
  return leadAntwortBehandeln(lage, { quelle: "js@", gmailId: n.id, threadId: n.threadId, betreff: n.betreff, kern, datum: n.datum, art: artAntwort }, lauf);
}

// ═══════════════════════════════════════════════════════════════════════════
// RÜCKRUF-BITTE ÜBER DIE SEITE MIT DEM PERSÖNLICHEN LINK (Nachbesserung E-476, Gutachten Lead-Sicht Mangel 8)
// ═══════════════════════════════════════════════════════════════════════════
/**
 * Der Lead kommt über seinen Link, findet keine passende Zeit und schickt „Rückruf anfragen“: KEINE zweite Anfrage (zweiter
 * Auftrag, zweite Lead-Meldung, zweites Dossier), sondern DIESE Anfrage bekommt seine Wunschzeit — der Anruf-Auftrag hängt sie
 * an (oder geht wieder auf), Justins Nachfass endet. Eingang: keine Tabellen-Anweisung, jede Störung nur im Log. Wirft nie.
 */
export async function leadRueckrufWunsch(anfrageId: number, ein: { wunschzeit: string | null; text: string | null; firma: string; name: string; telefon: string; email: string }, lauf: Lauf = sqlPool): Promise<{ ok: boolean; zustaendigName: string | null }> {
  try {
    const wz = String(ein.wunschzeit ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
    const nachricht = String(ein.text ?? "").trim().slice(0, 1500);
    const heute = berlinZeit(new Date());
    const zusatz = [`Rückruf-Bitte über die Seite (${heute.datum}${heute.iso.slice(0, 4)})`, wz ? `Wunschzeit: ${wz}` : null, nachricht ? `Nachricht: ${nachricht}` : null].filter(Boolean).join(" · ");
    await lauf`UPDATE fiaon_anfragen SET text = CONCAT_WS(E'\n\n', NULLIF(text, ''), ${zusatz}::text) WHERE id = ${anfrageId} AND art = 'global'`.catch(() => {});
    await lauf`UPDATE fiaon_lead_weg SET stopp_am = COALESCE(stopp_am, NOW()), stopp_grund = COALESCE(stopp_grund, 'rueckruf'), nachfass_faellig = NULL, updated_at = NOW()
                WHERE anfrage_id = ${anfrageId}`.catch(() => {});
    const z = await import("./fiaon-global-termin").then((m) => m.globalZustaendig()).catch(() => null);
    const [fl] = (await lauf`SELECT firma_id FROM fiaon_lead_weg WHERE anfrage_id = ${anfrageId}`.catch(() => [])) as any[];
    const firmaId = fl?.firma_id ? Number(fl.firma_id) : null;
    const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
    const erg = await auftragFuerKunden({
      personId: null, ref: null,
      titel: `FIAON Global: ${leadAnzeigeName(ein.firma, ein.name)} bittet um einen Rückruf${wz ? ` — ${wz.slice(0, 60)}` : ""}`,
      text: [
        `Rückruf-Bitte über seinen persönlichen Link (Anfrage #${anfrageId}) — keine passende Zeit im Kalender.`,
        wz ? `Wunschzeit: ${linksEntschaerfen(wz)} — bitte dann anrufen.` : "Bitte heute anrufen.",
        nachricht ? `Nachricht: „${linksEntschaerfen(nachricht.replace(/\s+/g, " ").slice(0, 400))}“` : null,
        `Telefon: ${ein.telefon || "—"} · E-Mail: ${ein.email || "—"}`,
      ].filter(Boolean).join("\n"),
      faelligAm: heute.iso, dringend: true, schluessel: `global-anfrage:${anfrageId}`, bereich: "sonstiges", quelle: "website",
      autorName: "Website", link: firmaId ? `/agent/firmen?firma=${firmaId}` : "/agent/firmen", agentId: z?.id ?? null,
      anlageText: "Rückruf-Bitte eines Business-Leads über seinen persönlichen Link.",
      meldung: await import("./fiaon-lead-takt").then((m) => m.leadAuftragMeldung(lauf)).catch(() => null),
    });
    // E-692: Begann er ohne Anruf-Aufgabe (zuerst die Prüfung), zählen die Erinnerungen ab jetzt — oder ab seiner Wunschzeit.
    const zeit = wz ? wunschzeitErkennen(wz, new Date()) : null;
    const [std, min] = zeit ? zeit.zeit.split(":").map(Number) : [0, 0];
    await import("./fiaon-lead-ohne-anruf").then(async (m) => {
      await m.anrufUhrStarten(anfrageId, "auftrag", { ab: zeit ? berlinZeitpunkt(zeit.tag, std * 60 + min) : null, lauf });
      await m.karteNachVorn(firmaId, { lauf });
    }).catch(() => false);
    await cockpitZeile(firmaId, "rueckruf", `Bittet über seinen Link um einen Rückruf${wz ? ` (Wunschzeit: ${linksEntschaerfen(wz).slice(0, 80)})` : ""} — keine weitere Lead-Mail von Justin.`, lauf);
    return { ok: true, zustaendigName: erg?.agentName ?? z?.name ?? null };
  } catch (e) {
    console.error(`[LEAD-POST] Rückruf-Bitte zu #${anfrageId}:`, String((e as Error)?.message ?? e).slice(0, 200));
    return { ok: false, zustaendigName: null };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE LÄUFE
// ═══════════════════════════════════════════════════════════════════════════
/** E-487 (09.11.2026): Eine Zeile mit „fehler“ wartet so lange, bis sie wieder dran ist (statt alle 2 Minuten vorn zu stehen). */
export const WILLKOMMEN_PAUSE_MIN = 30;
/** E-487: so viele Kandidaten je Lauf (vorher 5 — fünf kaputte Zeilen sperrten alle neuen Leads). */
export const WILLKOMMEN_KANDIDATEN = 20;

/**
 * E-487 (09.11.2026): Eine Anfrage mit Termin bekommt kein Willkommen (die Bestätigung hat er). Stand ihre Zeile noch auf
 * „fehler“ oder „wartet“ (vor der Buchung gescheitert), blieb sie bisher für immer rot — die Kandidaten lassen „termin“ aus.
 * Jetzt wird sie „ausgelassen“ mit dem Grund „hat ein Gespräch (Termin)“. Wirft nie.
 */
async function willkommenMitTerminAuslassen(lauf: Lauf): Promise<number> {
  const r = (await lauf`
    UPDATE fiaon_lead_weg w SET willkommen_status = 'ausgelassen', willkommen_grund = ${STOPP_TEXT.termin}, willkommen_laeuft = NULL, updated_at = NOW()
      FROM fiaon_anfragen a
     WHERE a.id = w.anfrage_id AND a.art = 'global' AND w.willkommen_am IS NULL AND w.willkommen_laeuft IS NULL
       AND COALESCE(w.willkommen_status, '') IN ('', 'fehler', 'wartet')
       AND (COALESCE(a.status, '') = 'termin' OR EXISTS (SELECT 1 FROM fiaon_lead_gespraech g WHERE g.anfrage_id = a.id))
    RETURNING w.anfrage_id`.catch(() => [])) as any[];
  if (r.length) console.log(`[LEAD-POST] Willkommen ausgelassen (Termin): ${r.map((x) => `#${x.anfrage_id}`).join(", ")}`);
  return r.length;
}

// ═══════════════════════════════════════════════════════════════════════════
// E-669 (30.12.2026) — DIE PRÜF-MAIL NACHHOLEN: Leads, die vor der Selbst-Prüfung kamen (das Willkommen lässt sie aus, „älter als drei
// Tage“), und Seiten aus dem Office, zu denen nie eine Mail ging. Die Leitung wählt die Liste (pruefNachholAuftrag), lead_post arbeitet
// sie ab: dieselbe Mail, dieselben Sperren (Kunde, abgemeldet, unzustellbar, kein Interesse, Kontakt-Sperre, Tür, Wand), höchstens eine
// Lead-Mail am Tag. Nur das Gesamt-Budget und das Alter gelten hier nicht. Danach erinnert der Plan aus E-667.
// ═══════════════════════════════════════════════════════════════════════════
let nachholBereit: Promise<void> | null = null;
export function pruefNachholSchema(lauf: Lauf = sqlPool): Promise<void> {
  if (!nachholBereit) nachholBereit = (async () => {
    await leadPostSchema(lauf);
    await lauf`
      CREATE TABLE IF NOT EXISTS fiaon_pruef_nachholen (
        anfrage_id INTEGER PRIMARY KEY, angebot_id INTEGER, wer TEXT, stand TEXT NOT NULL DEFAULT 'offen', grund TEXT, versuche INTEGER NOT NULL DEFAULT 0,
        laeuft TIMESTAMPTZ, gmail_id TEXT, gesendet_am TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
  })().catch((e) => { nachholBereit = null; throw e; });
  return nachholBereit;
}
/** Setzt Leads auf die Liste — `angebotId`, wenn es schon eine Seite aus dem Office gibt. Wer schon draufsteht, bleibt, wie er ist. */
export async function pruefNachholAuftrag(liste: { anfrageId: number; angebotId?: number | null }[], wer: string, lauf: Lauf = sqlPool): Promise<number> {
  await pruefNachholSchema(lauf);
  let n = 0;
  for (const x of liste) n += ((await lauf`
    INSERT INTO fiaon_pruef_nachholen (anfrage_id, angebot_id, wer) VALUES (${x.anfrageId}, ${x.angebotId ?? null}, ${wer})
    ON CONFLICT (anfrage_id) DO UPDATE SET stand = 'offen', grund = NULL, versuche = 0, wer = EXCLUDED.wer, angebot_id = EXCLUDED.angebot_id, updated_at = NOW()
      WHERE fiaon_pruef_nachholen.stand = 'ausgelassen' RETURNING anfrage_id`) as any[]).length;
  return n;
}
export type NachholUrteil = { art: "senden"; an: string } | { art: "wartet" | "ausgelassen"; grund: string };
/** Alle Regeln ohne Versand und ohne neue Seite — auch die Vorschau der Leitung fragt genau diese Funktion. */
export async function pruefNachholPruefen(anfrageId: number, angebotId: number | null, jetzt: Date = new Date(), lauf: Lauf = sqlPool): Promise<{ urteil: NachholUrteil; lage: LeadLage | null }> {
  const lage = await leadLageLesen(anfrageId, lauf, jetzt);
  const aus = (grund: string) => ({ urteil: { art: "ausgelassen" as const, grund }, lage });
  const warte = (grund: string) => ({ urteil: { art: "wartet" as const, grund }, lage });
  if (!lage) return aus("keine Global-Anfrage");
  if (lage.istTest) return aus("Test-Anfrage");
  let an = lage.email;
  if (angebotId) {
    const [g] = (await lauf`SELECT LOWER(TRIM(CASE WHEN jsonb_typeof(kunde) = 'object' THEN kunde->>'email' END)) AS email FROM fiaon_global_angebote WHERE id = ${angebotId}`) as any[];
    if (g?.email) an = String(g.email);
  }
  if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(an)) return aus("keine gültige Mail-Adresse");
  if (istWegwerf(mailDomainAus(an))) return aus("Wegwerf-Adresse");
  const s = lage.stopp;
  for (const [ja, grund] of [[s.privat, "privat"], [s.kunde, "kunde"], [s.abgemeldet, "abgemeldet"], [s.unzustellbar, "unzustellbar"], [s.neuere, "neuere_anfrage"]] as const) if (ja) return aus(STOPP_TEXT[grund]);
  // Eine Karte „kein Interesse“ sperrt — außer die Leitung hat genau diese Seite ausgewählt (der Kunde hat danach wieder gesprochen).
  if (!angebotId && ["kein_interesse", "ungueltig", "kunde"].includes(String(s.firmaStatus ?? ""))) return aus(STOPP_TEXT.kein_interesse);
  if (!angebotId && s.angebot) return aus(STOPP_TEXT.angebot);
  if (!angebotId) {
    const [t] = (await lauf`
      SELECT 1 AS ja FROM fiaon_termine t LEFT JOIN fiaon_persons p ON p.id = t.person_id
       WHERE t.quelle IN ('global', 'gruender') AND t.status = 'gebucht' AND t.beginn > ${jetzt} AND LOWER(TRIM(COALESCE(p.primary_email, ''))) = ${an} LIMIT 1`) as any[];
    if (t) return aus(STOPP_TEXT.termin);
  }
  const [schon] = (await lauf`SELECT 1 AS ja FROM fiaon_mail_log WHERE status = 'versandt' AND LOWER(TRIM(empfaenger)) = ${an}
     AND (event = ${SELBST_PRUEFUNG_EVENT} OR (event = 'global_pruefmail_office' AND created_at > NOW() - INTERVAL '7 days')) LIMIT 1`) as any[];
  if (schon) return aus("hat die Prüf-Mail schon"); // auch aus dem Office oder der Anrufliste (E-670)
  if (!leadMailBudget({ letzte24h: lage.budget.letzte24h, gesamt: 0 }).ok) return warte("heute ging schon eine Lead-Mail an ihn");
  if (lage.firmaId && await (await import("./fiaon-global-dialer")).dialerGespraechOffen(lage.firmaId, lauf)) return warte("Gespräch eben, das Ergebnis fehlt noch");
  const tuer = await (await import("./fiaon-mail-frequenz")).darfAnEmpfaenger(an, SELBST_PRUEFUNG_EVENT);
  if (!tuer.ok) return /werbesperre|unzustellbar|kontakt-sperre/i.test(String(tuer.grund)) ? aus(`Tür: ${tuer.grund}`) : warte(`Tür: ${tuer.grund}`);
  if (angebotId) {
    // E-301 schützt Kunden mit einem Angebot vor Automatik-Mails. Hier hat die Leitung genau diese offene Seite ausgewählt — geschützt bleibt,
    // wer schon gestartet hat, einen Vertrag hat oder in einer Akte steht.
    const [v] = (await lauf`
      SELECT 1 AS ja FROM fiaon_global_angebote WHERE status IN ('eingereicht', 'angenommen')
         AND LOWER(TRIM(COALESCE(CASE WHEN jsonb_typeof(kunde) = 'object' THEN kunde->>'email' WHEN jsonb_typeof(kunde) = 'string' THEN (kunde #>> '{}')::jsonb->>'email' END, ''))) = ${an}
      UNION ALL SELECT 1 FROM fiaon_global_auftraege WHERE LOWER(TRIM(COALESCE(email, ''))) = ${an} LIMIT 1`) as any[];
    if (v) return aus("hat schon eine Prüfung gestartet oder einen Vertrag");
  } else if (await (await import("./fiaon-global-firma-post")).firmaKundinAdresse(an, await (await import("./fiaon-lead-selbst-pruefung")).eigeneOffeneSeiten(an, lauf)).catch(() => true)) return aus("Firmenangebots-Kundin (E-301): keine automatische Mail");
  if (!angebotId) {
    const { selbstPruefungEignung } = await import("@shared/fiaon-lead-selbst-pruefung");
    const eig = selbstPruefungEignung({ kanal: lage.kanal, sprache: lage.sprache, land: lage.land, name: lage.name, email: an, antworten: lage.antworten, istTest: lage.istTest });
    if (!eig.ja) return aus(eig.grund);
  }
  return { urteil: { art: "senden", an }, lage };
}
async function pruefNachholStand(anfrageId: number, stand: "offen" | "ausgelassen" | "gesendet", grund: string | null, lauf: Lauf, gmailId: string | null = null): Promise<void> {
  await lauf`
    UPDATE fiaon_pruef_nachholen SET stand = ${stand}, grund = ${grund?.slice(0, 300) ?? null}, laeuft = NULL, gmail_id = COALESCE(${gmailId}, gmail_id),
           gesendet_am = CASE WHEN ${stand} = 'gesendet' THEN COALESCE(gesendet_am, NOW()) ELSE gesendet_am END, updated_at = NOW()
     WHERE anfrage_id = ${anfrageId}`;
}
/** Ein Eintrag der Liste: Regeln, Seite, Mail — EIN Versuch (atomar beansprucht). Wirft nie. */
export async function pruefNachholSenden(anfrageId: number, opt: { jetzt?: Date; lauf?: Lauf } = {}): Promise<{ ergebnis: "gesendet" | "wartet" | "ausgelassen" | "fehler" | "aus"; grund: string | null }> {
  const lauf = opt.lauf ?? sqlPool; const jetzt = opt.jetzt ?? new Date();
  try {
    if (!versandErlaubt()) return { ergebnis: "aus", grund: "kein Betrieb (CRONS aus)" };
    await pruefNachholSchema(lauf);
    const sp = await import("./fiaon-lead-selbst-pruefung");
    if (!(await sp.selbstPruefungAn(lauf))) return { ergebnis: "aus", grund: "Selbst-Prüfung ist ausgeschaltet" };
    const [z] = (await lauf`SELECT * FROM fiaon_pruef_nachholen WHERE anfrage_id = ${anfrageId} AND stand = 'offen' AND laeuft IS NULL`) as any[];
    if (!z) return { ergebnis: "ausgelassen", grund: "steht nicht (mehr) offen auf der Liste" };
    const angebotId = z.angebot_id ? Number(z.angebot_id) : null;
    const ende = async (e: "wartet" | "ausgelassen", grund: string) => { await pruefNachholStand(anfrageId, e === "wartet" ? "offen" : "ausgelassen", grund, lauf); return { ergebnis: e, grund }; };
    const p = await pruefNachholPruefen(anfrageId, angebotId, jetzt, lauf);
    if (p.urteil.art !== "senden") return ende(p.urteil.art, p.urteil.grund);
    // Nach dem Eintrag auf die Liste geantwortet? Dann spricht schon jemand mit ihm.
    if (p.lage!.weg?.antwortAm && p.lage!.weg.antwortAm > new Date(z.created_at)) return ende("ausgelassen", STOPP_TEXT.antwort);
    const lage: LeadLage = { ...p.lage!, email: p.urteil.an };
    if (!(await gmailBereit())) return ende("wartet", "Gmail-Anbindung fehlt");
    const absender = await gmail().absender();
    if (!absender) return ende("wartet", "Justins Unterschrift gerade nicht lesbar (Gmail gestört)");
    // Hat ihm heute schon jemand aus js@ geschrieben (auch von Hand)? Dann morgen.
    if (await gmail().schonGeschrieben(lage.email, 1)) return ende("wartet", "aus js@ ging in den letzten 24 Stunden schon eine Mail an ihn");
    const link = await leadCodeSichern(anfrageId, { firmaId: lage.firmaId, lauf });
    if (!link) return ende("wartet", "kein persönlicher Link");
    const gl = await gespraechsLageLesen();
    const gespraechsperson = gl.justin ? null : gl.name;
    // E-671: Haben wir schon telefoniert, dankt die Mail für das Telefonat statt für die Anfrage.
    const { letztesTelefonat } = await import("./fiaon-pruef-telefonat");
    const { telefonatTag } = await import("@shared/fiaon-lead-selbst-pruefung");
    const selbst = await sp.selbstWeg(lage, jetzt, { lauf, terminLink: link.url, ansprechperson: gespraechsperson, ohneTagesgrenze: true, angebotId, telefonat: telefonatTag(await letztesTelefonat(lage.firmaId, lauf), jetzt) });
    if (selbst.art === "warten") return ende("wartet", selbst.grund);
    if (selbst.art !== "pruefung") return ende("ausgelassen", selbst.grund ?? "keine Prüfungsseite");
    if (angebotId) await lauf`UPDATE fiaon_lead_weg SET selbst_angebot_id = ${angebotId}, selbst_angebot_ref = ${selbst.seite.ref}, selbst_am = COALESCE(selbst_am, NOW()), selbst_grund = NULL, updated_at = NOW() WHERE anfrage_id = ${anfrageId}`;
    const m = sp.selbstMailAlsLeadMail(selbst.mail);
    const { html, text } = await sp.selbstMailHtml(selbst.mail, absender, m.fussSatz);
    const [frei] = (await lauf`
      UPDATE fiaon_pruef_nachholen SET laeuft = NOW(), versuche = versuche + 1, updated_at = NOW()
       WHERE anfrage_id = ${anfrageId} AND stand = 'offen' AND laeuft IS NULL AND versuche < 3 RETURNING anfrage_id`) as any[];
    if (!frei) return { ergebnis: "wartet", grund: "ein anderer Lauf sendet gerade" };
    let gesendet: { id: string; threadId: string };
    try { gesendet = await gmail().senden(LEAD_POSTFACH, { vonName: absender.name, an: lage.email, betreff: m.betreff, text, html }); }
    catch (e) {
      const grund = String((e as Error)?.message ?? e).slice(0, 200);
      // „unklar“ (die Mail könnte draußen sein) bleibt beansprucht — der Abgleich im Gesendet-Ordner entscheidet, nie ein blinder zweiter Versand.
      if ((await import("./fiaon-radar")).radarSendeFehlerArt(e as any) !== "unklar") await pruefNachholStand(anfrageId, "offen", `Versand: ${grund}`, lauf);
      return { ergebnis: "fehler", grund };
    }
    await willkommenBuchen(lage, gesendet, m, text, lauf, gespraechsperson, selbst.seite.ref);
    await pruefNachholStand(anfrageId, "gesendet", null, lauf, gesendet.id);
    console.log(`[LEAD-POST] Anfrage #${anfrageId}: Prüf-Mail nachgeholt (${selbst.seite.ref})`);
    return { ergebnis: "gesendet", grund: null };
  } catch (e) {
    const grund = String((e as Error)?.message ?? e).slice(0, 200);
    console.error(`[LEAD-POST] Prüf-Mail nachholen #${anfrageId}:`, grund);
    return { ergebnis: "fehler", grund };
  }
}
/** Der Takt: hängende Versuche im Gesendet-Ordner klären, dann Mo–Fr 9 bis 18 Uhr bis zu fünf Mails je Lauf. Wirft nie. */
export async function pruefNachholLauf(jetzt: Date = new Date(), lauf: Lauf = sqlPool): Promise<number> {
  try {
    await pruefNachholSchema(lauf);
    for (const h of (await lauf`SELECT anfrage_id, angebot_id, laeuft FROM fiaon_pruef_nachholen WHERE stand = 'offen' AND laeuft < NOW() - INTERVAL '15 minutes' LIMIT 5`) as any[]) {
      const p = await pruefNachholPruefen(Number(h.anfrage_id), h.angebot_id ? Number(h.angebot_id) : null, jetzt, lauf);
      const an = p.urteil.art === "senden" ? p.urteil.an : p.lage?.email ?? "";
      const fund = an ? await gmail().gesendetSuchen(LEAD_POSTFACH, an, new Date(h.laeuft)) : null;
      if (fund && p.lage) {
        const [w] = (await lauf`SELECT selbst_angebot_ref FROM fiaon_lead_weg WHERE anfrage_id = ${Number(h.anfrage_id)}`) as any[];
        await willkommenBuchen({ ...p.lage, email: an }, fund, { betreff: "Ihre Prüfung liegt bereit" } as LeadMailText, "(nachgebucht aus dem Gesendet-Ordner)", lauf, null, String(w?.selbst_angebot_ref ?? ""));
        await pruefNachholStand(Number(h.anfrage_id), "gesendet", "nachgebucht aus dem Gesendet-Ordner", lauf, fund.id);
      } else await pruefNachholStand(Number(h.anfrage_id), "offen", "unklar, nicht im Gesendet-Ordner, neuer Versuch", lauf);
    }
    if (!imSendefenster(jetzt, feiertagFuer(null))) return 0;
    const zeilen = (await lauf`SELECT anfrage_id FROM fiaon_pruef_nachholen WHERE stand = 'offen' AND laeuft IS NULL AND versuche < 3 ORDER BY updated_at, anfrage_id LIMIT 12`) as any[];
    let n = 0;
    for (const z of zeilen) { if (n >= 5) break; if ((await pruefNachholSenden(Number(z.anfrage_id), { jetzt, lauf })).ergebnis === "gesendet") n++; }
    return n;
  } catch (e) { console.error("[LEAD-POST] Prüf-Mail nachholen:", String((e as Error)?.message ?? e).slice(0, 200)); return 0; }
}

let letzterPuls = 0;
/**
 * lead_post (2 Minuten, rund um die Uhr): Willkommen, Gesendet-Abgleich, Antworten in js@ (alle 6 Minuten — nur mit Willkommen
 * AN, Zählbeginn und Not-Aus AN). `true` = eine Historienzeile (gearbeitet oder Stundenpuls).
 */
export async function leadPostLauf(jetzt: Date = new Date(), lauf: Lauf = sqlPool): Promise<boolean> {
  if (!versandErlaubt()) return false;
  await leadPostSchema(lauf);
  const einst = await leadPostEinstellungen(lauf);
  let gearbeitet = 0;
  gearbeitet += await willkommenAbgleichen(lauf);
  gearbeitet += await nachfassAbgleichen(lauf);
  if (einst.willkommenAn && einst.ab) {
    gearbeitet += await willkommenMitTerminAuslassen(lauf);
    // E-487 (09.11.2026): Kandidaten mit Pause statt fester Reihenfolge. Vorher „ORDER BY a.id LIMIT 5“ — fünf dauerhaft
    // scheiternde Zeilen sperrten alle neueren Leads (vom 05.11. bis 09.11. kam keiner dran). Jetzt: eine Zeile mit
    // „fehler“ wartet 30 Minuten, dran ist, wer am längsten nicht angefasst wurde (COALESCE(updated_at, Eingang)), bis zu 20.
    const kandidaten = (await lauf`
      SELECT a.id FROM fiaon_anfragen a
        LEFT JOIN fiaon_lead_weg w ON w.anfrage_id = a.id
       WHERE a.art = 'global' AND NOT COALESCE(a.ist_test, FALSE) AND COALESCE(a.status, 'neu') NOT IN ('privat', 'termin')
         AND a.created_at >= ${einst.ab}::timestamptz AND a.created_at > NOW() - ${V.hoechstensTage}::int * INTERVAL '1 day'
         AND a.created_at <= ${jetzt}::timestamptz - ${einst.ruheMin}::int * INTERVAL '1 minute'
         AND COALESCE(a.email, '') <> ''
         AND (w.anfrage_id IS NULL OR (w.willkommen_am IS NULL AND COALESCE(w.willkommen_status, '') NOT IN ('gesendet', 'ausgelassen')
              AND w.willkommen_laeuft IS NULL AND w.willkommen_versuche < 3
              AND NOT (w.willkommen_status = 'fehler' AND w.updated_at > ${jetzt}::timestamptz - ${WILLKOMMEN_PAUSE_MIN}::int * INTERVAL '1 minute')))
       ORDER BY COALESCE(w.updated_at, a.created_at) ASC, a.id ASC LIMIT ${WILLKOMMEN_KANDIDATEN}`.catch(() => [])) as any[];
    let deckel = false;
    for (const k of kandidaten) {
      const r = await willkommenSenden(Number(k.id), { jetzt, lauf });
      if (r.ergebnis !== "wartet" && r.ergebnis !== "aus") gearbeitet++;
      if (r.ergebnis === "wartet" && /^Tagesdeckel/.test(String(r.grund))) { deckel = true; break; }
    }
    // Nachbesserung (Gutachten Sicherheit, Mangel 2): der Tagesdeckel ist erreicht — der Rest wartet bis morgen, das Lagezimmer weiß es.
    if (deckel) {
      const { alarmMelden } = await import("./fiaon-system-alarme");
      await alarmMelden("lead-takt:flut", {
        quelle: "lead-takt", stufe: "rot", link: "/chef/s/lead-motor", endetNachStunden: 24,
        titel: "Lead-Wächter: ungewöhnlich viele neue Leads — Willkommens-Mails angehalten",
        text: `Heute gingen schon ${einst.willkommenMaxTag} Willkommens-Mails aus js@ hinaus (Tagesdeckel). Weitere warten bis morgen. Bitte im Lead-Motor prüfen, ob die Anfragen echt sind (Formular-Flut?). Wen in drei Stunden keine Nachricht von uns erreicht, für den entsteht von selbst eine Aufgabe zum Anrufen (Mo–Fr 9–18 Uhr).`,
      }, lauf).catch(() => ({ neu: false }));
    }
  }
  if (einst.willkommenAn && einst.ab) gearbeitet += await pruefNachholLauf(jetzt, lauf);
  if (einst.willkommenAn && einst.ab && einst.antwortenAn && Date.now() - letzteAntwortRunde >= 6 * 60_000) {
    letzteAntwortRunde = Date.now();
    const a = await leadAntwortenLesen({ lauf });
    gearbeitet += a.antworten + a.abmeldungen + a.ruecklaeufer + a.vonHand;
  }
  if (gearbeitet > 0) { letzterPuls = Date.now(); return true; }
  if (Date.now() - letzterPuls >= 60 * 60_000) { letzterPuls = Date.now(); return true; }
  return false;
}

/**
 * lead_nachfass (10 Minuten): N1–N3 im Sendefenster. Die Meldung trägt „versandt“ und „faellig“ — der Wächter der
 * Verkaufsläufe schlägt an, wenn fällige Nachfass-Mails 24 Stunden lang nicht hinausgehen (Gutachten 0, Mangel 11).
 */
export async function leadNachfassLauf(jetzt: Date = new Date(), lauf: Lauf = sqlPool): Promise<{ versandt: number; faellig: number; aus: boolean; grund?: string }> {
  if (!versandErlaubt()) return { versandt: 0, faellig: 0, aus: true, grund: "aus" };
  await leadPostSchema(lauf);
  const einst = await leadPostEinstellungen(lauf);
  if (!einst.nachfassAn) return { versandt: 0, faellig: 0, aus: true, grund: "Nachfass ist ausgeschaltet" };
  const faellige = (await lauf`
    SELECT anfrage_id FROM fiaon_lead_weg
     WHERE willkommen_status = 'gesendet' AND stopp_am IS NULL AND nachfass_stufe < 3 AND nachfass_laeuft IS NULL
       AND nachfass_faellig IS NOT NULL AND nachfass_faellig <= ${jetzt}
     ORDER BY nachfass_faellig LIMIT 10`.catch(() => [])) as any[];
  if (!faellige.length) return { versandt: 0, faellig: 0, aus: false };
  // Außerhalb des Fensters wartet alles — das zählt nicht als „stumm“.
  if (!imSendefenster(jetzt, feiertagFuer(null))) return { versandt: 0, faellig: 0, aus: false, grund: "außerhalb Mo–Fr 9–18 Uhr" };
  let versandt = 0;
  for (const f of faellige) if ((await nachfassSenden(Number(f.anfrage_id), { jetzt, lauf })).ergebnis === "gesendet") versandt++;
  return { versandt, faellig: faellige.length, aus: false };
}

// ═══════════════════════════════════════════════════════════════════════════
// INFO-MAIL NACH DEM ANRUF (Firmen-Cockpit) — die Regeln für Global-Leads
// ═══════════════════════════════════════════════════════════════════════════
export interface InfoMailUrteil {
  lead: boolean; anfrageId: number | null; sperre: string | null; link: string | null; art: "erreicht" | "nicht_erreicht" | "neutral";
  /**
   * E-556 Runde 2 (08.12.2026, Fund T7): das Land der Anfrage aus derselben Lead-Lage wie W/N und die Feiertage (Spalte der Anfrage
   * → Vorwahl → Mail-Endung, über leadLand) — DE, AT, CH, ANDERES oder null (keine Anfrage bzw. nichts erkennbar). Die Info-Mail-
   * Route nimmt es für einen Lead VOR Vorwahl und Mail-Endung der Karte (sonst bekäme ein Lead mit „AT“ in der Anfrage und deutscher
   * Handynummer die Deutschland-Fassung mit Beträgen).
   */
  land: SatzLand | null;
}

/**
 * Darf die Info-Mail an diese Firma? Ein Global-Lead (offene Anfrage, 60 Tage): nie bei einem Termin (die Bestätigung hat er,
 * Gutachten 0, Mangel 6); nach „nicht erreicht“ übernimmt Justins N1, wenn das Nachfassen läuft (Gutachten 1, Mangel 9);
 * das Mail-Budget gilt. Ohne Anfrage (Kaltakquise) bleibt alles wie bisher.
 */
export async function infoMailUrteil(firma: { id?: number | null; email: string | null; telefon: string | null }, letztesErgebnis: string | null, lauf: Lauf = sqlPool): Promise<InfoMailUrteil> {
  // Der Einstieg „danke für das Gespräch eben“ nur nach einem erreichten Anruf (Plan 4.6) — ohne Anruf ein neutraler.
  const art: InfoMailUrteil["art"] = letztesErgebnis && /^erreicht_/.test(letztesErgebnis) ? "erreicht"
    : letztesErgebnis && ["nicht_erreicht", "mailbox"].includes(letztesErgebnis) ? "nicht_erreicht" : "neutral";
  // E-556 Runde 5 (09.12.2026, Gegenprüfung 4, Technik-Fund 5), vorher → nachher: Vorher nur die offene Anfrage mit derselben Mail
  // oder Nummer wie die Karte (offeneAnfrageFuer). Das Cockpit nimmt aber die Anfrage, die an der KARTE hängt (anfrageZurFirma: erst
  // die Verknüpfung über firma_id, dann dieselbe Suche über Mail und Nummer — dieselben 60 Tage, kein Test, kein Privat-Weg). Hing eine
  // Anfrage nur über die Verknüpfung an der Karte, sagte das Cockpit „Fassung Österreich“, die Route schickte die Kaltakquise-Fassung,
  // ohne Lead-Regeln und ohne Vermerk (Justins Nachfass lief weiter). Nachher mit der Kennung der Karte dieselbe Anfrage wie das Cockpit;
  // ohne Kennung (alte Aufrufer, Prüfstände) wie bisher.
  const a = firma.id
    ? await import("./fiaon-lead-takt").then(async (m) => { const id = await m.anfrageZurFirma(Number(firma.id), lauf); return id ? { anfrageId: id } : null; }).catch(() => null)
    : await import("./fiaon-lead-weg").then((m) => m.offeneAnfrageFuer(firma.email, firma.telefon, lauf)).catch(() => null);
  if (!a) return { lead: false, anfrageId: null, sperre: null, link: null, art, land: null };
  const lage = await leadLageLesen(a.anfrageId, lauf).catch(() => null);
  if (!lage) return { lead: false, anfrageId: null, sperre: null, link: null, art, land: null };
  // E-556 Runde 2: das Land aus derselben Lage (für die Info-Mail-Route, Fund T7).
  const land = leadLand(lage.land);
  if (lage.stopp.privat) return { lead: false, anfrageId: lage.anfrageId, sperre: "Diese Anfrage läuft über den Privat-Weg (Beschwerde oder Privatkunde) — keine Business-Info-Mail.", link: null, art, land };
  if (lage.stopp.termin) return { lead: true, anfrageId: lage.anfrageId, sperre: "Er hat schon ein Gespräch (Termin) — keine Info-Mail vor dem Gespräch, die Bestätigung hat er.", link: null, art, land };
  if (lage.stopp.abgemeldet) return { lead: true, anfrageId: lage.anfrageId, sperre: "Er möchte keine Mails mehr.", link: null, art, land };
  const einst = await leadPostEinstellungen(lauf);
  if (art === "nicht_erreicht" && lage.weg?.willkommenStatus === "gesendet" && !lage.weg.stoppAm && einst.nachfassAn) {
    return { lead: true, anfrageId: lage.anfrageId, sperre: "Justins Nachfass-Mail übernimmt „nicht erreicht“ (am nächsten Werktag um 10 Uhr) — keine zweite Mail.", link: null, art, land };
  }
  // Nach einem ERREICHTEN Anruf hat er um die Unterlagen gebeten — dann zählt der Tagesdeckel nicht (das Willkommen von heute
  // hielte sonst die versprochene Info-Mail auf); die Grenze von fünf Mails bis zum Gespräch gilt immer.
  const budget = leadMailBudget({ letzte24h: art === "erreicht" ? 0 : lage.budget.letzte24h, gesamt: lage.budget.gesamt });
  if (!budget.ok) return { lead: true, anfrageId: lage.anfrageId, sperre: `Mail-Budget: ${budget.grund}.`, link: null, art, land };
  const link = await leadCodeSichern(lage.anfrageId, { firmaId: lage.firmaId, lauf }).catch(() => null);
  return { lead: true, anfrageId: lage.anfrageId, sperre: null, link: link?.url ?? null, art, land };
}

/** Nach der Info-Mail an einen Global-Lead: der Nachfass endet (Gutachten 0, Mangel 6 — sonst zwei Mails, zwei Stimmen). */
export async function infoMailVermerken(anfrageId: number, an: string, betreff: string, lauf: Lauf = sqlPool): Promise<void> {
  await leadPostSchema(lauf).catch(() => {});
  await protokollieren(EV.info, an, "info", anfrageId, betreff, lauf);
  const lage = await leadLageLesen(anfrageId, lauf).catch(() => null);
  if (lage?.weg) await stoppSetzen(lage, "info_mail", lauf);
}

// ═══════════════════════════════════════════════════════════════════════════
// FÜR DAS DOSSIER (D1) — ein Satz: was der Lead von Justin bekommt
// ═══════════════════════════════════════════════════════════════════════════
export async function leadMailHinweis(anfrageId: number | null, lauf: Lauf = sqlPool): Promise<string | null> {
  if (!anfrageId) return null;
  try {
    const einst = await leadPostEinstellungen(lauf);
    const [a] = (await lauf`SELECT COALESCE(status, '') AS status FROM fiaon_anfragen WHERE id = ${anfrageId}`.catch(() => [])) as any[];
    if (a?.status === "privat") return "Privat-Weg (Beschwerde oder Privatkunde): keine Mail von dir, Daniel ruft nicht an — der Auftrag liegt bei der Leitung bzw. der Betreuung.";
    const [w] = (await lauf`SELECT willkommen_am, willkommen_status, willkommen_grund FROM fiaon_lead_weg WHERE anfrage_id = ${anfrageId}`.catch(() => [])) as any[];
    if (w?.willkommen_am) return `Willkommens-Mail von dir (js@) mit Terminlink ist raus (${berlinZeit(new Date(w.willkommen_am)).datum} ${String(berlinZeit(new Date(w.willkommen_am)).stunde).padStart(2, "0")}:${String(berlinZeit(new Date(w.willkommen_am)).minute).padStart(2, "0")}).`;
    if (w?.willkommen_status === "ausgelassen") return `Keine Willkommens-Mail: ${String(w.willkommen_grund ?? "").slice(0, 120)}.`;
    if (!einst.willkommenAn) return "Lead-Mails von dir sind aus (Lead-Motor) — der Lead bekommt keine Willkommens-Mail.";
    const gl = await gespraechsLageLesen();
    if (!gl.justin && !gl.name) return "Die Gespräche führt gerade nicht du, und die Gesprächsperson hat keinen Namen, der in eine Mail taugt — deine Willkommens-Mail wartet, bis das im Konto berichtigt ist.";
    if (!gl.justin) return `Deine Willkommens-Mail (js@, mit Terminlink) geht nach ${einst.ruheMin} Minuten Ruhe hinaus, wenn er bis dahin nicht gebucht hat — sie nennt ${gl.name} als Gesprächsperson fürs Erstgespräch.`;
    return `Deine Willkommens-Mail (js@, mit Terminlink) geht nach ${einst.ruheMin} Minuten Ruhe hinaus, wenn er bis dahin nicht gebucht hat.`;
  } catch { return null; }
}

// ═══════════════════════════════════════════════════════════════════════════
// LEAD-MOTOR: Stand, Vorschau, Prüfversand
// ═══════════════════════════════════════════════════════════════════════════
export async function leadPostStand(lauf: Lauf = sqlPool): Promise<any> {
  await leadPostSchema(lauf);
  const einstellungen = await leadPostEinstellungen(lauf);
  const gl = await gespraechsLageLesen();
  const [z] = (await lauf`
    SELECT COUNT(*) FILTER (WHERE willkommen_am > NOW() - INTERVAL '7 days')::int AS willkommen,
           COUNT(*) FILTER (WHERE nachfass_am > NOW() - INTERVAL '7 days')::int AS nachfass,
           COUNT(*) FILTER (WHERE antwort_am > NOW() - INTERVAL '7 days')::int AS antworten,
           COUNT(*) FILTER (WHERE stopp_am > NOW() - INTERVAL '7 days')::int AS stopps,
           COUNT(*) FILTER (WHERE willkommen_status = 'fehler')::int AS fehler,
           COUNT(*) FILTER (WHERE nachfass_faellig IS NOT NULL AND stopp_am IS NULL)::int AS offen
      FROM fiaon_lead_weg`.catch(() => [{}])) as any[];
  const letzte = (await lauf`
    SELECT w.anfrage_id, a.name, a.firma, w.willkommen_am, w.willkommen_status, w.willkommen_grund, w.nachfass_stufe, w.nachfass_faellig,
           w.stopp_grund, w.antwort_am, w.abgemeldet_am, w.updated_at
      FROM fiaon_lead_weg w JOIN fiaon_anfragen a ON a.id = w.anfrage_id
     WHERE w.willkommen_status IS NOT NULL
     ORDER BY w.updated_at DESC LIMIT 12`.catch(() => [])) as any[];
  // E-599: Leads starten ihre Prüfung selbst — Schalter und die Zahlen der letzten sieben Tage.
  const sp = await import("./fiaon-lead-selbst-pruefung");
  const selbst = { an: await sp.selbstPruefungAn(lauf).catch(() => false), zahlen: await sp.selbstZahlen(7, lauf).catch(() => null) };
  return {
    einstellungen, zahlen: z ?? {}, justinFuehrt: gl.justin, gespraechsperson: gl.justin ? null : gl.name, selbst,
    letzte: letzte.map((r) => ({
      anfrageId: Number(r.anfrage_id), name: leadAnzeigeName(r.firma, r.name), willkommenAm: r.willkommen_am, willkommenStatus: r.willkommen_status,
      willkommenGrund: r.willkommen_grund, nachfassStufe: Number(r.nachfass_stufe) || 0, nachfassFaellig: r.nachfass_faellig,
      stopp: r.stopp_grund ? STOPP_TEXT[r.stopp_grund as LeadStoppGrund] ?? r.stopp_grund : null, antwortAm: r.antwort_am, abgemeldetAm: r.abgemeldet_am,
    })),
  };
}

/** Ein erfundener Musterlead für Vorschau und Prüfversand (Repo öffentlich: nur example.com). */
export function musterLage(sprache: LeadSprache, variante: "meta" | "website" | "bestandskunde" | "oesterreich" = "meta"): LeadLage {
  const jetzt = new Date();
  const antworten: LeadAntwort[] = variante === "website" ? [] : [
    { schluessel: "vorhaben", frage: "Was planen Sie mit Ihrer US-Gesellschaft?", antwort: "Beides", code: "vorhaben_3" },
    { schluessel: "kapitalrahmen_ziel", frage: "Welchen Kapitalrahmen planen Sie als Ziel?", antwort: "100.000 $ – 250.000 $", code: "kapitalrahmen_ziel_2" },
    { schluessel: "wann_starten", frage: "Wann möchten Sie starten?", antwort: "So bald wie möglich", code: "wann_starten_1" },
  ];
  return {
    anfrageId: 0, firmaId: null, name: "Max Mustermann", email: "max@muster-logistik.example", telefon: "+49 151 00000000",
    firmaRoh: "Muster Logistik GmbH", firmaBrauchbar: true, sprache, kanal: variante === "website" ? "website" : "meta", antworten,
    mitNachricht: variante === "website", paketName: null, eingangAm: new Date(jetzt.getTime() - 12 * 60_000), echterEingang: null, metaWeg: null,
    istTest: false, status: "neu", land: variante === "oesterreich" ? "AT" : "DE", oesterreich: variante === "oesterreich", bestandskunde: variante === "bestandskunde",
    ip: null, wunschzeit: null,
    weg: null,
    stopp: { privat: false, kunde: false, abgemeldet: false, unzustellbar: false, termin: false, antwort: false, vonHand: false, anrufErgebnis: null, firmaStatus: null, infoMail: false, angebot: false },
    zustaendig: { id: 0, name: "Daniel Beispiel", weiblich: false }, letzterAnruf: null, budget: { letzte24h: 0, gesamt: 0 },
  };
}

const MUSTER_LINK = { url: "https://fiaon.com/g/AbCdEfGh23", bis: new Date(Date.now() + 30 * 86_400_000) };

/** Vorschau einer Lead-Mail — zu einer echten Anfrage (nur lesen, kein Code angelegt) oder zum Musterlead. Sendet nie. */
export async function leadMailVorschau(ein: { anfrageId?: number | null; art: "willkommen" | "n1" | "n2" | "n3"; sprache?: LeadSprache; variante?: "meta" | "website" | "bestandskunde" | "oesterreich" }, lauf: Lauf = sqlPool): Promise<{ betreff: string; html: string; text: string; funde: string[] }> {
  const jetzt = new Date();
  let lage: LeadLage; let link: { url: string; bis?: Date | null } = MUSTER_LINK;
  if (ein.anfrageId) {
    const l = await leadLageLesen(ein.anfrageId, lauf);
    if (!l) throw new Error(`Anfrage #${ein.anfrageId} ist keine Global-Anfrage.`);
    lage = l;
    if (l.weg?.code) link = { url: `https://fiaon.com/g/${l.weg.code}`, bis: l.weg.codeBis };
  } else lage = musterLage(ein.sprache ?? "de", ein.variante ?? "meta");
  // E-554: die Vorschau zeigt, was der Lead heute bekäme — mit der Gesprächsperson, wenn nicht Justin führt.
  const gl = await gespraechsLageLesen();
  const gespraechsperson = gl.justin ? null : gl.name;
  const m = ein.art === "willkommen" ? await willkommenFuer(lage, link, jetzt, { gespraechsperson })
    : nachfassFuer(ein.art === "n1" ? 1 : ein.art === "n2" ? 2 : 3, { ...lage, weg: lage.weg ?? { ...leereWeg(), willkommenAm: new Date(jetzt.getTime() - 86_400_000) } }, link, jetzt,
      { whatsapp: await maraWhatsappLink(link.url, lage.sprache), gespraechsperson });
  const absender = await gmail().absender().catch(() => null);
  const { radarKarteAbsender } = await import("./fiaon-radar");
  const sig = absender ?? (() => { const k = radarKarteAbsender(null); return { name: k.name, signaturHtml: k.signaturHtml, signaturText: k.signaturText }; })();
  return { betreff: m.betreff, html: await leadMailHtml(m, sig.signaturHtml), text: await leadMailText(m, sig.signaturText), funde: await leadMailPruefen(m) };
}

/** E-599: Justins Unterschrift für eine Vorschau — echt, sonst die Karte des Radars (wie leadMailVorschau). */
export async function gmailAbsenderFuerVorschau(): Promise<{ name: string; signaturHtml: string; signaturText: string }> {
  const absender = await gmail().absender().catch(() => null);
  if (absender) return absender;
  const { radarKarteAbsender } = await import("./fiaon-radar");
  const k = radarKarteAbsender(null);
  return { name: k.name, signaturHtml: k.signaturHtml, signaturText: k.signaturText };
}

function leereWeg(): NonNullable<LeadLage["weg"]> {
  return {
    code: null, codeBis: null, willkommenAm: null, willkommenStatus: null, willkommenVersuche: 0, willkommenLaeuft: null, gmailFaden: null,
    gmailErsteId: null, nachfassStufe: 0, nachfassAm: null, nachfassFaellig: null, nachfassLaeuft: null, stoppAm: null, stoppGrund: null,
    abgemeldetAm: null, antwortAm: null,
  };
}

/**
 * Prüfversand: W (deutsch und englisch), N1, N2, N3 mit dem Musterlead aus js@ an `an` (eine fiaon.com-Adresse) — genau so,
 * wie der Lead sie bekommt (echte Unterschrift, Betreff mit „Prüfversand:“). Protokoll art = test. Nur auf Knopf.
 */
export async function leadMailsPruefversand(anRoh: string, wer: string): Promise<{ ok: boolean; gesendet: string[]; fehler: string[] }> {
  const an = String(anRoh || "").trim().toLowerCase();
  if (!/^[a-z0-9._%+-]+@fiaon\.com$/.test(an)) return { ok: false, gesendet: [], fehler: ["Prüfversand nur an eine fiaon.com-Adresse"] };
  if (!(await gmailBereit())) return { ok: false, gesendet: [], fehler: ["Gmail-Anbindung fehlt"] };
  const absender = await gmail().absender();
  if (!absender) return { ok: false, gesendet: [], fehler: ["Justins Unterschrift ist gerade nicht lesbar (Gmail)"] };
  const jetzt = new Date();
  const gesendet: string[] = []; const fehler: string[] = [];
  // E-487: der Prüfversand zeigt N1–N3 wie der Lead sie bekommt — mit Maras WhatsApp-Zeile, wenn Mara Business an ist.
  const wa = await maraWhatsappLink(MUSTER_LINK.url, "de");
  // E-554: der Prüfversand zeigt die Fassung, die Leads heute bekommen (mit Gesprächsperson, wenn nicht Justin führt).
  const gl = await gespraechsLageLesen();
  const gp = gl.justin ? null : gl.name;
  const faelle: { name: string; m: LeadMailText }[] = [
    { name: "W deutsch", m: await willkommenFuer(musterLage("de"), MUSTER_LINK, jetzt, { gespraechsperson: gp }) },
    { name: "W englisch", m: await willkommenFuer(musterLage("en"), MUSTER_LINK, jetzt, { gespraechsperson: gp }) },
    { name: "W Website", m: await willkommenFuer(musterLage("de", "website"), MUSTER_LINK, jetzt, { gespraechsperson: gp }) },
    { name: "N1", m: nachfassFuer(1, { ...musterLage("de"), weg: { ...leereWeg(), willkommenAm: new Date(jetzt.getTime() - 86_400_000) } }, MUSTER_LINK, jetzt, { whatsapp: wa, gespraechsperson: gp }) },
    { name: "N2", m: nachfassFuer(2, { ...musterLage("de"), weg: { ...leereWeg(), willkommenAm: new Date(jetzt.getTime() - 3 * 86_400_000) } }, MUSTER_LINK, jetzt, { whatsapp: wa, gespraechsperson: gp }) },
    { name: "N3", m: nachfassFuer(3, { ...musterLage("de"), weg: { ...leereWeg(), willkommenAm: new Date(jetzt.getTime() - 9 * 86_400_000) } }, MUSTER_LINK, jetzt, { whatsapp: wa, gespraechsperson: gp }) },
  ];
  const { mailProtokoll } = await import("./fiaon-mail-log");
  for (const f of faelle) {
    const funde = await leadMailPruefen(f.m);
    if (funde.length) { fehler.push(`${f.name}: ${funde.join("; ")}`); continue; }
    try {
      const html = await leadMailHtml(f.m, absender.signaturHtml);
      const text = await leadMailText(f.m, absender.signaturText);
      const betreff = `Prüfversand: ${f.m.betreff.replace(/^Re:\s*/, "")} (${f.name})`;
      await gmail().senden(LEAD_POSTFACH, { vonName: absender.name, an, betreff, text, html });
      await mailProtokoll({ event: f.m.art === "willkommen" ? EV.willkommen : EV.nachfass, empfaenger: an, status: "versandt", ausgeloestVon: `Prüfversand Lead-Mails (${wer})`, payload: { versandweg: "google", art: f.m.art, betreff } }).catch(() => {});
      await sqlPool`UPDATE fiaon_mail_log SET art = 'test' WHERE id = (SELECT MAX(id) FROM fiaon_mail_log WHERE empfaenger = ${an} AND event = ${f.m.art === "willkommen" ? EV.willkommen : EV.nachfass})`.catch(() => {});
      gesendet.push(f.name);
    } catch (e) {
      fehler.push(`${f.name}: ${String((e as Error)?.message ?? e).slice(0, 160)}`);
    }
  }
  return { ok: fehler.length === 0, gesendet, fehler };
}

export { ANRUF_ERGEBNIS_TEXT };
