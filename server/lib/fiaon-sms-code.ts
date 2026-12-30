// ═══════════════════════════════════════════════════════════════════════════
// E-665 (Justin 30.12.2026): DER CODE AUS DER SMS — Handynummer bestätigen über Twilio Verify (v2)
//
// Twilio erzeugt den Code, sendet ihn, zählt die Versuche und lässt ihn nach zehn Minuten verfallen. Bei uns liegt nie ein Code.
//   smsCodeSenden({ nummer, ip, schluessel }) → gesendet · sonst Grund: „nummer“ (kein Handy aus DE/AT/CH), „bremse“, „ausfall“
//   smsCodePruefen({ nummer, code, … })       → bestätigt · sonst „falsch“, „abgelaufen“, „bremse“, „ausfall“
// „ausfall“ hält den Kunden nie auf: Die Seite lässt ihn weitergehen, die Nummer bestätigen wir am Telefon.
// Bremsen gegen Missbrauch (jede SMS kostet Geld): je Nummer, je Vorgang, je Anschluss und für alle zusammen am Tag.
// ENVs: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN (vorhanden), TWILIO_VERIFY_SERVICE_SID (freiwillig; sonst wird der Dienst einmal
// gesucht oder angelegt und in fiaon_settings.twilio_verify_dienst gemerkt).
// Prüfstand: FIAON_SMS_PRUEFSTAND=1 und nicht Produktion → nichts geht raus, der Code ist 246810.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { gebremst } from "./fiaon-global-angebot-kapital-c";
import { istMobilnummer } from "@shared/fiaon-pruef-phasen";

const BASIS = "https://verify.twilio.com/v2";
const DIENST_NAME = "FIAON Global";
const DIENST_MERKER = "twilio_verify_dienst";
const STUNDE = 3_600_000, TAG = 86_400_000;
export const SMS_GRENZEN = { jeNummerStunde: 4, jeNummerTag: 6, jeVorgangTag: 8, jeIpStunde: 12, alleTag: 250, pruefenJeNummer: 12 } as const;

export type SmsSenden = { ok: true } | { ok: false; art: "nummer" | "bremse" | "ausfall"; error: string };
export type SmsPruefen = { ok: true } | { ok: false; art: "falsch" | "abgelaufen" | "bremse" | "ausfall"; error: string };
export const SMS_TEXTE = {
  nummer: "Das ist keine Handynummer aus Deutschland, Österreich oder der Schweiz. Bitte prüfen Sie die Nummer.",
  bremse: "Zu dieser Nummer gingen gerade mehrere Codes. Bitte warten Sie einen Moment oder gehen Sie ohne Code weiter.",
  ausfall: "Die SMS lässt sich gerade nicht zustellen. Wir bestätigen Ihre Nummer später am Telefon.",
  falsch: "Dieser Code stimmt nicht. Bitte prüfen Sie die sechs Ziffern.",
  abgelaufen: "Dieser Code gilt nicht mehr. Bitte fordern Sie einen neuen an.",
} as const;

const pruefstand = () => process.env.FIAON_SMS_PRUEFSTAND === "1" && process.env.NODE_ENV !== "production";
type Ruf = (pfad: string, form?: Record<string, string>) => Promise<{ status: number; body: any }>;
const rufNetz: Ruf = async (pfad, form) => {
  const sid = String(process.env.TWILIO_ACCOUNT_SID ?? "").trim(), tok = String(process.env.TWILIO_AUTH_TOKEN ?? "").trim();
  if (!sid || !tok) throw new Error("Twilio ist nicht eingerichtet");
  const r = await fetch(`${BASIS}${pfad}`, {
    method: form ? "POST" : "GET", signal: AbortSignal.timeout(12_000),
    headers: { Authorization: `Basic ${Buffer.from(`${sid}:${tok}`).toString("base64")}`, ...(form ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) },
    ...(form ? { body: new URLSearchParams(form).toString() } : {}),
  });
  return { status: r.status, body: await r.json().catch(() => null) };
};
let ruf: Ruf = rufNetz;
/** Nur Prüfstände: Twilio nachstellen (null = wieder echt). In Produktion wirkungslos. */
export function smsRufSetzen(r: Ruf | null): void { if (process.env.NODE_ENV !== "production") { ruf = r ?? rufNetz; dienst = null; } }

let dienst: string | null = null;
let dienstLauf: Promise<string> | null = null;
const istDienst = (x: unknown): x is string => /^VA[0-9a-f]{32}$/i.test(String(x ?? ""));
/** Der Verify-Dienst: ENV → gemerkt → gleicher Name bei Twilio → einmal anlegen (sechs Ziffern, keine SMS an Festnetz). */
async function dienstHolen(): Promise<string> {
  if (dienst) return dienst;
  if (istDienst(process.env.TWILIO_VERIFY_SERVICE_SID)) return (dienst = String(process.env.TWILIO_VERIFY_SERVICE_SID));
  dienstLauf ??= (async () => {
    const [m] = (await sqlPool`SELECT value FROM fiaon_settings WHERE key = ${DIENST_MERKER} LIMIT 1`.catch(() => [])) as any[];
    if (istDienst(m?.value)) return String(m.value);
    const l = await ruf("/Services?PageSize=50");
    let sid = (Array.isArray(l.body?.services) ? l.body.services : []).find((x: any) => x?.friendly_name === DIENST_NAME)?.sid;
    if (!istDienst(sid)) {
      const n = await ruf("/Services", { FriendlyName: DIENST_NAME, CodeLength: "6", SkipSmsToLandlines: "true", DoNotShareWarningEnabled: "true" });
      sid = n.body?.sid;
      if (!istDienst(sid)) throw new Error(`Verify-Dienst nicht angelegt (${n.status}, Code ${n.body?.code ?? "?"})`);
      console.log("[SMS-CODE] Verify-Dienst bei Twilio angelegt.");
    }
    await sqlPool`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${DIENST_MERKER}, ${sid}, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`.catch(() => {});
    return String(sid);
  })().finally(() => { dienstLauf = null; });
  return (dienst = await dienstLauf);
}

export async function smsCodeSenden(e: { nummer: string; ip: string; schluessel: string }): Promise<SmsSenden> {
  if (!istMobilnummer(e.nummer)) return { ok: false, art: "nummer", error: SMS_TEXTE.nummer };
  const G = SMS_GRENZEN;
  if (gebremst(`sms-nr-h:${e.nummer}`, G.jeNummerStunde, STUNDE) || gebremst(`sms-nr-t:${e.nummer}`, G.jeNummerTag, TAG)
    || gebremst(`sms-vg:${e.schluessel}`, G.jeVorgangTag, TAG) || gebremst(`sms-ip:${e.ip}`, G.jeIpStunde, STUNDE)) return { ok: false, art: "bremse", error: SMS_TEXTE.bremse };
  if (gebremst("sms-alle", G.alleTag, TAG)) { console.error("[SMS-CODE] Tagesgrenze für alle erreicht — kein Versand."); return { ok: false, art: "ausfall", error: SMS_TEXTE.ausfall }; }
  if (pruefstand()) return { ok: true };
  try {
    const r = await ruf(`/Services/${await dienstHolen()}/Verifications`, { To: e.nummer, Channel: "sms", Locale: "de" });
    if (r.status >= 200 && r.status < 300 && r.body?.status === "pending") return { ok: true };
    // Nur Land und Twilio-Code ins Protokoll — nie die Nummer.
    console.error(`[SMS-CODE] nicht gesendet: HTTP ${r.status}, Twilio ${r.body?.code ?? "?"} ${String(r.body?.message ?? "").replace(/\+?\d[\d\s]{6,}/g, "…").slice(0, 140)} (${e.nummer.slice(0, 3)})`);
    if (r.status === 429) return { ok: false, art: "bremse", error: SMS_TEXTE.bremse };
    if (r.status === 404) dienst = null; // der gemerkte Dienst ist weg — beim nächsten Mal neu suchen
    return { ok: false, art: "ausfall", error: SMS_TEXTE.ausfall };
  } catch (x) {
    console.error("[SMS-CODE] senden:", String((x as Error)?.message ?? x).slice(0, 160));
    return { ok: false, art: "ausfall", error: SMS_TEXTE.ausfall };
  }
}

export async function smsCodePruefen(e: { nummer: string; code: unknown; ip: string }): Promise<SmsPruefen> {
  const code = String(e.code ?? "").replace(/\D/g, "");
  if (code.length !== 6 || !istMobilnummer(e.nummer)) return { ok: false, art: "falsch", error: SMS_TEXTE.falsch };
  if (gebremst(`sms-pr:${e.nummer}`, SMS_GRENZEN.pruefenJeNummer, STUNDE) || gebremst(`sms-pr-ip:${e.ip}`, 40, STUNDE)) return { ok: false, art: "bremse", error: SMS_TEXTE.bremse };
  if (pruefstand()) return code === "246810" ? { ok: true } : { ok: false, art: "falsch", error: SMS_TEXTE.falsch };
  try {
    const r = await ruf(`/Services/${await dienstHolen()}/VerificationCheck`, { To: e.nummer, Code: code });
    if (r.status >= 200 && r.status < 300) return r.body?.status === "approved" && r.body?.valid === true ? { ok: true } : { ok: false, art: "falsch", error: SMS_TEXTE.falsch };
    // 404: abgelaufen, schon bestätigt oder zu oft falsch — ein neuer Code hilft in jedem Fall. 429: zu viele Prüfungen.
    if (r.status === 404 || r.status === 429) return { ok: false, art: "abgelaufen", error: SMS_TEXTE.abgelaufen };
    console.error(`[SMS-CODE] nicht geprüft: HTTP ${r.status}, Twilio ${r.body?.code ?? "?"}`);
    return { ok: false, art: "ausfall", error: SMS_TEXTE.ausfall };
  } catch (x) {
    console.error("[SMS-CODE] prüfen:", String((x as Error)?.message ?? x).slice(0, 160));
    return { ok: false, art: "ausfall", error: SMS_TEXTE.ausfall };
  }
}
