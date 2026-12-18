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
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import { absoluteUrl } from "../fiaon-base-url";
import {
  SELBST_PRUEFUNG_WER, SELBST_PRUEFUNG_SCHALTER, SELBST_PRUEFUNG_KI_DIENST, SELBST_PRUEFUNG_VORGABE as V, SELBST_KI_ANWEISUNG,
  selbstPruefungEignung, selbstPruefMail, selbstSatzPruefen, selbstKiEingabe,
  type SelbstEignung, type SelbstFirmenFund, type SelbstMail,
} from "@shared/fiaon-lead-selbst-pruefung";
import type { LeadMailText } from "@shared/fiaon-global-lead-texte";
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

async function grundMerken(anfrageId: number, grund: string, lauf: Lauf): Promise<void> {
  await lauf`UPDATE fiaon_lead_weg SET selbst_grund = ${grund.slice(0, 300)}, updated_at = NOW() WHERE anfrage_id = ${anfrageId}`.catch(() => {});
}

/**
 * Die Prüfungsseite dieses Leads — vorhanden (dieselbe aus einem früheren Lauf) oder neu angelegt. Wirft nie: Jeder Grund
 * dagegen heißt „Willkommens-Mail wie bisher“ und steht an der Anfrage (fiaon_lead_weg.selbst_grund).
 */
export async function selbstSeiteSichern(lage: LeadLage, eig: Extract<SelbstEignung, { ja: true }>, lauf: Lauf = sqlPool): Promise<SelbstSichern> {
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
  const { verkaufAdresseLage, verkaufEinstellung, verkaufSperrGrund } = await import("./fiaon-global-verkauf");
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
  const sperre = verkaufSperrGrund(est, false, eig.startUsd);
  if (sperre) return nein(`Einstellung GLOBAL_VERKAUF: ${sperre}`);
  if (!est.buergin) return nein("Einstellung GLOBAL_VERKAUF: Bürgin fehlt");
  if ((await heuteAngelegt(lauf)) >= V.tagesGrenze) return nein(`Tagesgrenze ${V.tagesGrenze} erreicht`);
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

/** Das HTML im Gerüst der FIAON-Global-Mails (wie die Office-Prüf-Mail), mit Justins echter Unterschrift. */
export async function selbstMailHtml(m: SelbstMail, absender: { signaturHtml: string; signaturText: string }, fussSatz: string): Promise<{ html: string; text: string }> {
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const { freitextRendern } = await import("../mail/motor");
  const { GLOBAL_ROLLEN } = await import("@shared/fiaon-global");
  const r = freitextRendern({
    betreff: m.betreff, text: m.text, absender: "welcome",
    baustein: {
      betreff: m.betreff, preheader: m.preheader, titel: m.titel, persoenlich: true,
      bereich: "business", kopfSatz: "FIAON Global", rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
      absaetze: [esc(m.anrede), ...m.absaetze.map(esc)],
      daten: m.daten.map((x) => ({ label: esc(x.label), wert: esc(x.wert) })),
      knopf: m.knopf,
      fussnote: `${esc(m.fussnote)}<br><br>${esc(fussSatz)}`,
      signaturText: `Herzliche Grüße\n${absender.signaturText}`,
      signaturUnten: true,
      signatur: `<p style="margin:26px 0 8px;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#1f2937;">Herzliche Grüße</p>${absender.signaturHtml}`,
    },
  });
  const text = `${m.text}\n\nHerzliche Grüße\n${absender.signaturText}\n\n${fussSatz}`;
  return { html: r.html, text };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE WEICHE IN willkommenSenden
// ═══════════════════════════════════════════════════════════════════════════
export type SelbstWeg =
  | { art: "willkommen"; grund: string | null }
  | { art: "warten"; grund: string }
  | { art: "pruefung"; seite: SelbstSeite; mail: SelbstMail; fund: SelbstFirmenFund };

/**
 * Prüf-Mail statt Willkommen? Ruft willkommenSenden NACH allen Regeln (Stopp, Budget, Handmail, Tür) und VOR dem Versand.
 * „willkommen“ = die Willkommens-Mail wie bisher (Schalter aus, Lead passt nicht, Grund steht an der Anfrage). Wirft nie.
 */
export async function selbstWeg(lage: LeadLage, jetzt: Date, opt: { lauf?: Lauf; terminLink: string | null; ansprechperson: string | null; frage?: SelbstKiFrage; erzwingen?: boolean }): Promise<SelbstWeg> {
  const lauf = opt.lauf ?? sqlPool;
  try {
    if (!opt.erzwingen && !(await selbstPruefungAn(lauf))) return { art: "willkommen", grund: null };
    const eig = selbstPruefungEignung({ kanal: lage.kanal, sprache: lage.sprache, land: lage.land, name: lage.name, email: lage.email, antworten: lage.antworten, istTest: lage.istTest });
    if (!eig.ja) { await selbstSchema(lauf).catch(() => {}); await grundMerken(lage.anfrageId, eig.grund, lauf); return { art: "willkommen", grund: eig.grund }; }
    // Erst der Fund (er kann warten lassen), dann die Seite — so entsteht keine Seite für eine Mail, die noch nicht gehen darf.
    const f = await selbstFirmenFund(lage, jetzt, { lauf, frage: opt.frage });
    if (f.art === "warten") return f;
    const s = await selbstSeiteSichern(lage, eig, lauf);
    if (!s.ok) return { art: "willkommen", grund: s.grund };
    const { leadAnredeZeile, vorhabenSatz, leadLand } = await import("@shared/fiaon-global-lead-texte");
    const anredeName = leadAnredeZeile(lage.name, "de").replace(/^Guten Tag\s*/, "").replace(/,\s*$/, "").trim();
    const bauen = (fund: SelbstFirmenFund) => selbstPruefMail({
      jetzt, anredeName, vorhabenSatz: vorhabenSatz(lage.antworten, "de", leadLand(lage.land)).satz, fund,
      link: s.seite.link, reserviertBisText: tagLang(s.seite.gueltigBis), terminLink: opt.terminLink, ansprechperson: opt.ansprechperson,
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
export const SELBST_VORSCHAU_ARTEN = ["pruefmail", "pruefmail_ohne", "p1", "p2"] as const;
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
    link: MUSTER_LINK, reserviertBisText: tagLang(bis), terminLink: MUSTER_TERMIN, ansprechperson,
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
    const [a] = (await lauf`SELECT id, angebot_ref, erstellt_von, person_id, kunde, status FROM fiaon_global_angebote WHERE id = ${angebotId}`.catch(() => [])) as any[];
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
