// ═══════════════════════════════════════════════════════════════════════════
// E-672 (Justin 30.12.2026): ABGEBROCHEN UND GENAU DORT WEITERMACHEN — Speicher, Anzeige, Meldung ans Team, Mail (Regeln: shared/fiaon-pruef-stand.ts)
//
// SPEICHER: fiaon_pruef_stand, eine Zeile je Prüfungsseite. Die Kundenseite schickt jede Eingabe und jeden Schritt, der Server merkt nach jeder
// bestandenen Phase den nächsten. Bewusst NICHT am Angebot: Vertrag, Prüfsumme und updated_at (Sperre der Annahme) bleiben unberührt.
// Nie gespeichert: SMS-Code, Unterschrift, „sofort beginnen“. Gelöscht wird der Entwurf, sobald die Prüfung gestartet ist, sonst nach 90 Tagen.
// EINE STELLE rechnet den Wiedereinstieg (standDerSeite → pruefStelle): Kundenseite, Mail, Office und Chefbüro zeigen denselben Schritt.
// DER LAUF (alle zwei Minuten): Wer die Seite verlässt, bekommt die Mail zu genau seinem
// Schritt (Schalter pruef_abbruch_an, Vorgabe AUS). E-692 (31.12.2026), vorher → nachher: dazu eine dringende Aufgabe ans Team („Jetzt anrufen“)
// → keine Aufgabe und keine Mail ans Team mehr; E-Mail und WhatsApp führen den Kunden zurück. Nur mit dem Schalter lead_anruf_neu_an (Chefbüro ›
// Lead-Motor, Vorgabe AUS) entsteht die Aufgabe wie vorher. Prüfungen in pruef_abbruch_nicht bekommen nie von selbst eine Mail.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { absoluteUrl } from "../fiaon-base-url";
import { berlinToday } from "./fiaon-time";
import { angebotLesen, angebotStatusAus, angebotTokenErzeugen, angebotTokenPruefen, angebotKundenPfad, type AngebotZeile } from "./fiaon-global-angebot";
import { kapitalCDatenAus } from "./fiaon-global-angebot-kapital-c";
import { kapitalCAngabenFehlen } from "@shared/fiaon-global-angebot-kapital-c";
import {
  ABBRUCH_NICHT, ABBRUCH_SCHALTER, ABBRUCH_VORGABE as V, PRUEF_WEG, abbruchMail, abbruchWahl, istAbbruch, istMeldung, istPruefSchritt, pruefEntwurfAus, pruefFehlt, pruefSchrittText, pruefStelle,
  type AbbruchArt, type PruefEntwurf, type PruefFortschritt, type PruefLage, type PruefSchritt, type PruefStandArt, type PruefStandSicht,
} from "@shared/fiaon-pruef-stand";
import { berlinTagStunde } from "@shared/fiaon-pruef-erinnerung";
import { telefonText } from "@shared/fiaon-angaben-aendern";
import { pruefStaat } from "@shared/fiaon-pruef-phasen";
import { pruefDatenDerZeile, pruefDatenText } from "./fiaon-pruef-daten";
import { istRoboterUnterschrift } from "./fiaon-vertrieb-zusage";
import type { AufrufKontext } from "./fiaon-global-angebot-aufrufe";

type Lauf = typeof sqlPool;
type Roh = Record<string, any>;
const jsonAus = (x: unknown): Roh => { let v = x; for (let i = 0; i < 2 && typeof v === "string"; i++) { try { v = JSON.parse(v); } catch { return {}; } } return v && typeof v === "object" && !Array.isArray(v) ? (v as Roh) : {}; };

let schema: Promise<void> | null = null;
export function standSchema(): Promise<void> {
  if (!schema) schema = (async () => {
    await sqlPool`
      CREATE TABLE IF NOT EXISTS fiaon_pruef_stand (
        angebot_id    INTEGER PRIMARY KEY,
        angebot_ref   TEXT NOT NULL,
        art           TEXT NOT NULL DEFAULT 'phasen',
        schritt       TEXT,
        entwurf       JSONB NOT NULL DEFAULT '{}'::jsonb,
        fertig        JSONB NOT NULL DEFAULT '{}'::jsonb,
        tab           TEXT,
        nr            BIGINT NOT NULL DEFAULT 0,
        begonnen_am   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        zuletzt_am    TIMESTAMPTZ,
        verlassen_am  TIMESTAMPTZ,
        code_am       TIMESTAMPTZ,
        meldung_schritt TEXT,
        meldung_am    TIMESTAMPTZ,
        mail_stand    TEXT,
        updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
    // Der Lauf und die Anzeige lesen die Lesemessung mit — auf einer frischen Datenbank legt sie sonst erst der erste Besuch an.
    await (await import("./fiaon-global-angebot-lesen")).ensureLeseTabelle();
  })().catch((e) => { schema = null; throw e; });
  return schema;
}
interface StandZeile { angebot_id: number; angebot_ref: string; art: string; schritt: string | null; entwurf: unknown; fertig: unknown; zuletzt_am: Date | null; verlassen_am: Date | null; code_am: Date | null; meldung_schritt: string | null; meldung_am: Date | null; updated_at: Date }

const einst = async (key: string): Promise<string> => String(((await sqlPool`SELECT value FROM fiaon_settings WHERE key = ${key} LIMIT 1`.catch(() => [])) as any[])[0]?.value ?? "").trim();
export async function abbruchAn(): Promise<boolean> { return ["1", "an", "true", "ja"].includes((await einst(ABBRUCH_SCHALTER)).toLowerCase()); }
export async function abbruchSchalten(an: boolean): Promise<boolean> {
  await sqlPool`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${ABBRUCH_SCHALTER}, ${an ? "1" : "0"}, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
  return abbruchAn();
}
export async function abbruchNichtSetzen(ids: number[]): Promise<string> {
  const wert = Array.from(new Set(ids.filter((n) => Number.isInteger(n) && n > 0))).sort((a, b) => a - b).join(",");
  await sqlPool`INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${ABBRUCH_NICHT}, ${wert}, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
  return wert;
}

// ── 1. Speichern ────────────────────────────────────────────────────────────
type Kontext = AufrufKontext & { leitung: boolean };
type Antwort = { ok: boolean; grund?: string };
const MAX_ZEICHEN = 8_000;
/**
 * Ein Stand aus der Kundenseite: { tab, nr, schritt, entwurf?, ende? }. Je Abschnitt gewinnt der neueste, eine verspätete Meldung desselben
 * Fensters nie. Die Leitung speichert nie; im Office darf das Team für den Kunden mitschreiben, zählt aber nie als sein Besuch.
 */
export async function standSpeichern(token: string, roh: unknown, k: Kontext): Promise<Antwort> {
  const t = angebotTokenPruefen(token), b = jsonAus(roh);
  if (!t || t.urteil === "abgelaufen" || k.leitung || String(b.falle ?? "").trim()) return { ok: false, grund: "nicht vorgesehen" };
  const { gebremst } = await import("./fiaon-global-angebot-kapital-c");
  if (gebremst(`stand-ip:${k.ip}`, 500, 15 * 60_000)) return { ok: false, grund: "bremse" };
  const tab = String(b.tab ?? "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 40), nr = Number(b.nr);
  if (!tab || !Number.isSafeInteger(nr) || nr < 0) return { ok: false, grund: "unlesbar" };
  if (istRoboterUnterschrift(k.ip || null, k.userAgent || null).roboter) return { ok: false, grund: "automatisch" };
  await standSchema();
  const [z] = (await sqlPool`SELECT id, angebot_ref, status, gueltig_bis, schalter, fassung FROM fiaon_global_angebote WHERE angebot_ref = ${t.ref} LIMIT 1`) as any[];
  if (!z || !/^IA-KAPITAL-.*-C$/.test(String(z.fassung)) || angebotStatusAus(z) !== "offen") return { ok: false, grund: "nicht offen" };
  const intern = await (await import("./fiaon-global-angebot-aufrufe")).aufrufIntern(k);
  const entwurf = pruefEntwurfAus(b.entwurf), schritt = istPruefSchritt(b.schritt) ? b.schritt : null;
  if (JSON.stringify(entwurf).length > MAX_ZEICHEN) return { ok: false, grund: "zu groß" };
  const inhalt = Object.keys(entwurf).length > 0, kunde = !intern, ende = b.ende === true;
  if (ende && !inhalt && !schritt) {
    // Nur „weg“: Ein altes, still offenes Fenster meldet nicht das Verlassen des Geräts, auf dem er gerade weitermacht.
    if (kunde) await sqlPool`UPDATE fiaon_pruef_stand SET verlassen_am = NOW(), updated_at = NOW() WHERE angebot_id = ${z.id} AND (tab = ${tab} OR zuletzt_am IS NULL OR zuletzt_am < NOW() - INTERVAL '2 minutes')`;
    return { ok: true };
  }
  if (!inhalt && !schritt) return { ok: false, grund: "leer" };
  const art: PruefStandArt = b.art === "seite" ? "seite" : "phasen";
  await sqlPool`
    INSERT INTO fiaon_pruef_stand AS s (angebot_id, angebot_ref, art, schritt, entwurf, tab, nr, zuletzt_am, verlassen_am)
    VALUES (${z.id}, ${z.angebot_ref}, ${art}, ${schritt}, ${sqlPool.json(entwurf as any)}, ${tab}, ${nr}, ${kunde ? new Date() : null}, ${kunde && ende ? new Date() : null})
    ON CONFLICT (angebot_id) DO UPDATE SET
      art = EXCLUDED.art, schritt = COALESCE(EXCLUDED.schritt, s.schritt), entwurf = s.entwurf || EXCLUDED.entwurf, tab = EXCLUDED.tab, nr = EXCLUDED.nr,
      zuletzt_am = COALESCE(EXCLUDED.zuletzt_am, s.zuletzt_am), verlassen_am = CASE WHEN ${kunde} THEN EXCLUDED.verlassen_am ELSE s.verlassen_am END, updated_at = NOW()
    WHERE s.tab IS DISTINCT FROM EXCLUDED.tab OR s.nr < EXCLUDED.nr`;
  return { ok: true };
}

/** Was nach einer bestandenen Phase im Entwurf überflüssig ist (steht jetzt am Vertrag) und wohin es weitergeht. */
const NACH: Record<string, { weiter: PruefSchritt | null; weg: string[] }> = {
  person: { weiter: "handy", weg: ["person"] }, "handy-code": { weiter: "handy", weg: ["handy"] }, "handy-pruefen": { weiter: "vorhaben", weg: ["handy"] }, "handy-ohne": { weiter: "vorhaben", weg: ["handy"] },
  vorhaben: { weiter: "zahlen", weg: ["vorhaben"] }, zahlen: { weiter: "gesellschaft", weg: ["zahlen"] }, gesellschaft: { weiter: "leistungen", weg: ["bestand"] }, leistungen: { weiter: "kapital", weg: ["karte"] }, gesamt: { weiter: "unterschrift", weg: ["usd"] },
};
/** Eine Phase hat bestanden: Der Server merkt es selbst, unabhängig davon, ob die Seite danach noch etwas schickt. Wirft nie. */
export async function standPhaseFertig(token: string, phase: string, body: unknown, handyFertig: boolean): Promise<void> {
  const n = NACH[phase], t = angebotTokenPruefen(token);
  if (!n || !t) return;
  try {
    await standSchema();
    const b = jsonAus(body);
    // Name und Bundesstaat bleiben im Entwurf: Der Vertrag kennt den Wunschnamen erst mit der Unterschrift.
    const dazu: PruefEntwurf = phase === "gesellschaft" ? pruefEntwurfAus(b.art === "bestand" ? { art: "bestand" } : { art: "neu", llc: b.llc, staat: b.bundesstaat }) : phase === "gesamt" ? pruefEntwurfAus({ jahre: Number(b.laufzeitJahre) }) : {};
    const weiter = phase === "person" && handyFertig ? "vorhaben" : n.weiter, jetzt = new Date().toISOString();
    const fertig = sqlPool.json({ [phase]: jetzt } as any), code = phase === "handy-code" ? new Date() : null;
    await sqlPool`
      INSERT INTO fiaon_pruef_stand AS s (angebot_id, angebot_ref, art, schritt, entwurf, fertig, code_am)
      SELECT g.id, g.angebot_ref, 'phasen', ${weiter}, ${sqlPool.json(dazu as any)}, ${fertig}, ${code} FROM fiaon_global_angebote g WHERE g.angebot_ref = ${t.ref} AND g.status = 'offen'
      ON CONFLICT (angebot_id) DO UPDATE SET schritt = EXCLUDED.schritt, entwurf = (s.entwurf - ${n.weg}::text[]) || EXCLUDED.entwurf,
        fertig = (CASE WHEN ${phase === "gesellschaft"} THEN s.fertig - 'gesamt' ELSE s.fertig END) || EXCLUDED.fertig, code_am = COALESCE(EXCLUDED.code_am, s.code_am), updated_at = NOW()`;
  } catch (e) { console.error(`[PRUEF-STAND] ${t.ref} ${phase}:`, String((e as Error)?.message ?? e).slice(0, 200)); }
}
/** Die Angaben zur Person stehen jetzt am Vertrag; auf der älteren Seite kommt danach der Name. Wirft nie. */
export async function standAngabenFertig(token: string): Promise<void> {
  const t = angebotTokenPruefen(token); if (!t) return;
  await standSchema().then(() => sqlPool`UPDATE fiaon_pruef_stand SET entwurf = entwurf - 'person', schritt = CASE WHEN art = 'seite' THEN 'name' ELSE schritt END, updated_at = NOW() WHERE angebot_ref = ${t.ref}`)
    .catch((e) => console.error(`[PRUEF-STAND] ${t.ref} Angaben:`, String((e as Error)?.message ?? e).slice(0, 200)));
}

// ── 2. Lesen: wo steht er? ──────────────────────────────────────────────────
const zeitVon = (x: unknown): number => { const n = x ? new Date(x as string).getTime() : NaN; return Number.isFinite(n) ? n : 0; };
interface LeseStand { zuletzt: number; sekunden: number; abschnitte: Record<string, number> }
async function standZeilen(ids: number[]): Promise<Map<number, StandZeile>> {
  return new Map(((await sqlPool`SELECT * FROM fiaon_pruef_stand WHERE angebot_id = ANY(${ids}::int[])`) as any[]).map((r) => [Number(r.angebot_id), r as StandZeile]));
}
async function leseStaende(ids: number[]): Promise<Map<number, LeseStand>> {
  const aus = new Map<number, LeseStand>();
  for (const r of (await sqlPool`SELECT angebot_id, zuletzt, sekunden, abschnitte FROM fiaon_global_angebot_lesen WHERE angebot_id = ANY(${ids}::int[]) AND NOT intern AND NOT roboter AND sekunden > 0`) as any[]) {
    const v = aus.get(Number(r.angebot_id)) ?? { zuletzt: 0, sekunden: 0, abschnitte: {} };
    v.zuletzt = Math.max(v.zuletzt, zeitVon(r.zuletzt)); v.sekunden += Number(r.sekunden) || 0;
    for (const [k, a] of Object.entries(jsonAus(r.abschnitte))) v.abschnitte[k] = (v.abschnitte[k] ?? 0) + (Number((a as Roh)?.s) || 0);
    aus.set(Number(r.angebot_id), v);
  }
  return aus;
}
function lageAus(z: any, s: StandZeile | null, art: PruefStandArt): { lage: PruefLage; entwurf: PruefEntwurf } {
  const d = kapitalCDatenAus(z), p = pruefDatenDerZeile(z), entwurf = pruefEntwurfAus(jsonAus(s?.entwurf)), fertig = jsonAus(s?.fertig), par = d.parameter as Roh;
  const namen = !!(entwurf.llc?.wunsch ?? "").trim();
  return { entwurf, lage: {
    art, person: !kapitalCAngabenFehlen(d) && (art === "seite" || par.ohneWiderruf === true),
    handy: !!p?.handy && (!!p.handy.bestaetigtAm || (!!p.handy.offen && p.handy.offen !== "gesendet")), vorhaben: !!p?.vorhaben, zahlen: !!p?.zahlen,
    gesellschaft: !!par.bestand || (art === "seite" ? !!par.llcVorschlag?.wunsch : !!fertig.gesellschaft && namen), leistungen: !!p?.leistungen, gesamt: !!fertig.gesamt,
    ...(fertig.gesellschaft || par.bestand ? { vertrag: { art: par.bestand ? "bestand" as const : "neu" as const, staat: par.bestand ? null : pruefStaat(String(par.bundesstaat ?? ""))?.schluessel ?? null } } : {}),
  } };
}
/** Ohne gespeicherten Stand (Besuch vor E-672) sagt die Lesemessung, wie weit er gekommen ist. */
function ausLesemessung(l: LeseStand | undefined): PruefSchritt | null {
  if (!l) return null;
  return [...PRUEF_WEG.phasen].reverse().find((x) => (l.abschnitte[`phase-${x}`] ?? 0) >= 2) ?? null;
}
export interface SeitenStand {
  art: PruefStandArt; lage: PruefLage; entwurf: PruefEntwurf; gespeichert: PruefSchritt | null; da: boolean;
  /** Der Schritt für Team und Mail; „start“ = noch nichts begonnen. */
  schritt: PruefSchritt; stelle: PruefSchritt | null; zuletzt: Date | null; verlassen: boolean; codeOffen: boolean; angesehen: number;
}
async function artDerSeite(z: any, phasen?: boolean): Promise<PruefStandArt> {
  const { pruefPhasenFuer, pruefPhasenPasst } = await import("./fiaon-pruef-phasen");
  return pruefPhasenPasst(kapitalCDatenAus(z).parameter, z.parameter) && (phasen || (await pruefPhasenFuer(Number(z.id)))) ? "phasen" : "seite";
}
function rechnen(z: any, s: StandZeile | null, l: LeseStand | undefined, art: PruefStandArt): SeitenStand {
  const { lage, entwurf } = lageAus(z, s, art), gespeichert = istPruefSchritt(s?.schritt) ? s!.schritt as PruefSchritt : null;
  const stelle = pruefStelle(gespeichert, lage, entwurf);
  const gelesen = !gespeichert && art === "phasen" ? ausLesemessung(l) : null;
  const zuletzt = Math.max(zeitVon(s?.zuletzt_am), l?.zuletzt ?? 0), weg = zeitVon(s?.verlassen_am);
  // Vor E-672 weggegangen: Er war weiter, als der Vertrag weiß (Wunschname nur in seinem Browser). Team und Mail nennen den echten Schritt.
  const schritt = gelesen && PRUEF_WEG.phasen.indexOf(gelesen) > PRUEF_WEG.phasen.indexOf(stelle ?? "person") ? gelesen : stelle ?? (art === "seite" && lage.person && zuletzt ? pruefStelle("person", lage, entwurf) : null) ?? "start";
  return { art, lage, entwurf, gespeichert, da: !!s, schritt, stelle, zuletzt: zuletzt ? new Date(zuletzt) : null, verlassen: !!weg && zuletzt - weg < 20_000, codeOffen: !!s?.code_am && Date.now() - zeitVon(s.code_am) < 10 * 60_000 && pruefDatenDerZeile(z)?.handy?.offen === "gesendet" && !pruefDatenDerZeile(z)?.handy?.bestaetigtAm, angesehen: l?.sekunden ?? 0 };
}
export async function standDerSeite(z: any, opt: { phasen?: boolean } = {}): Promise<SeitenStand> {
  await standSchema();
  const id = Number(z.id), art = await artDerSeite(z, opt.phasen);
  const [s, l] = await Promise.all([standZeilen([id]), leseStaende([id])]);
  return rechnen(z, s.get(id) ?? null, l.get(id), art);
}
/** Was die Kundenseite bekommt: genau die Stelle und alles, was er schon getippt hat. Fällt das Lesen aus, startet die Seite wie bisher. */
export async function standFuerSicht(z: any, opt: { phasen?: boolean } = {}): Promise<PruefStandSicht | null> {
  if (!(Number(z?.id) > 0)) return null;
  try { const s = await standDerSeite(z, opt); return { da: s.da, stelle: s.stelle, schritt: s.gespeichert, lage: s.lage, entwurf: s.entwurf, codeOffen: s.codeOffen }; }
  catch (e) { console.error(`[PRUEF-STAND] ${z?.angebot_ref}: Sicht ohne Stand:`, String((e as Error)?.message ?? e).slice(0, 200)); return null; }
}

/** Der Link, der genau dort öffnet — für Aufgabe, Office und Chefbüro derselbe. */
export const standLink = (ref: string, gueltigBis: string): string => absoluteUrl(`${angebotKundenPfad(angebotTokenErzeugen(ref, gueltigBis))}?weiter=1`);
const isoTag = (v: unknown): string => (v instanceof Date ? berlinToday(v) : String(v ?? "").slice(0, 10));
const istPruefung = (z: any): boolean => { if (!/^IA-KAPITAL-.*-C$/.test(String(z.fassung))) return false; const p = jsonAus(z.parameter); return p.pruefVorbehalt === true && p.pruefAnfrage !== true; };

/** Für die Listen im Office und Chefbüro: je offener Prüfung, wie weit der Kunde ist. Wirft nie (dann steht dort nichts). */
export async function fortschrittFuer(ids: number[]): Promise<Map<number, PruefFortschritt>> {
  const aus = new Map<number, PruefFortschritt>();
  try {
    const eindeutig = Array.from(new Set(ids.filter((n) => Number.isInteger(n) && n > 0)));
    if (!eindeutig.length) return aus;
    await standSchema();
    await (await import("./fiaon-pruef-erinnerung")).erinnerungSchema();
    const zeilen = ((await sqlPool`SELECT id, angebot_ref, fassung, status, kunde, parameter, schalter, gueltig_bis FROM fiaon_global_angebote WHERE id = ANY(${eindeutig}::int[]) AND status = 'offen'`) as any[]).filter(istPruefung);
    const da = zeilen.map((z) => Number(z.id));
    const [s, l, m] = await Promise.all([standZeilen(da), leseStaende(da), sqlPool`SELECT angebot_id, gesendet FROM fiaon_pruef_erinnerung WHERE angebot_id = ANY(${da}::int[])` as any as Promise<any[]>]);
    const mails = new Map(m.map((r) => [Number(r.angebot_id), (Array.isArray(r.gesendet) ? r.gesendet : []) as { art: string; am?: string }[]]));
    for (const z of zeilen) {
      const id = Number(z.id), st = rechnen(z, s.get(id) ?? null, l.get(id), await artDerSeite(z)), weg = PRUEF_WEG[st.art], bis = isoTag(z.gueltig_bis);
      const letzte = (mails.get(id) ?? []).filter((g) => istAbbruch(g.art) && g.am).map((g) => String(g.am)).sort().pop() ?? null;
      const gerade = !!st.zuletzt && Date.now() - st.zuletzt.getTime() < 90_000 && !st.verlassen;
      aus.set(id, {
        schritt: st.schritt, schrittText: pruefSchrittText(st.schritt, st.art), nr: st.schritt === "start" ? 0 : weg.indexOf(st.schritt) + 1, von: weg.length, art: st.art, begonnen: st.schritt !== "start",
        fehlt: pruefFehlt(st.schritt, st.art), zuletztAm: st.zuletzt?.toISOString() ?? null, gerade, verlassen: !!st.zuletzt && !gerade, mailAm: letzte, link: bis >= berlinToday() ? standLink(String(z.angebot_ref), bis) : null,
      });
    }
  } catch (e) { console.error("[PRUEF-STAND] Fortschritt für die Liste:", String((e as Error)?.message ?? e).slice(0, 200)); }
  return aus;
}

// ── 3. Die Meldung ans Team ─────────────────────────────────────────────────
export const meldungSchluessel = (ref: string): string => `global:${ref}:abbruch`;
const uhr = (d: Date) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(d);
type Karte = { id: number; agent: number | null; status: string | null };
/** Die Cockpit-Karte zum Angebot: aus dem Lead-Weg, dem Erinnerungsplan oder über Person, E-Mail, Telefon (dieselbe Regel wie „Offene Angebote“). */
async function karteZu(z: any, firmaId: number | null): Promise<Karte | null> {
  const k = kapitalCDatenAus(z).kunde;
  let id = firmaId;
  if (!id) {
    const { karteZuordnen, telefonSchluessel } = await import("@shared/fiaon-global-backoffice");
    const mail = String(k.email ?? "").trim().toLowerCase(), t9 = telefonSchluessel(k.telefon), pid = z.person_id != null ? Number(z.person_id) : null;
    const treffer = (await sqlPool`SELECT id, person_id, email, telefon, updated_at FROM fiaon_firmen_leads WHERE person_id = ${pid ?? 0} OR LOWER(COALESCE(email, '')) = ${mail || "-"} OR RIGHT(REGEXP_REPLACE(COALESCE(telefon, ''), '\\D', '', 'g'), 9) = ${t9 || "-"} ORDER BY updated_at DESC LIMIT 50`.catch(() => [])) as any[];
    id = karteZuordnen({ personId: pid, email: mail, telefon: k.telefon }, treffer.map((r) => ({ id: Number(r.id), personId: r.person_id != null ? Number(r.person_id) : null, email: r.email, telefon: r.telefon, updatedAt: r.updated_at })))?.firmaId ?? null;
  }
  if (!id) return null;
  const [f] = (await sqlPool`SELECT id, zustaendig_agent_id, status FROM fiaon_firmen_leads WHERE id = ${id}`.catch(() => [])) as any[];
  return f ? { id: Number(f.id), agent: f.zustaendig_agent_id != null ? Number(f.zustaendig_agent_id) : null, status: f.status ? String(f.status) : null } : null;
}
async function zustaendig(karte: Karte | null): Promise<number | null> {
  const { visitenkarteFuerAgent } = await import("@shared/fiaon-visitenkarte");
  const { empfaengerNachId } = await import("../routes/fiaon-betreiber-todo");
  if (karte?.agent && visitenkarteFuerAgent(karte.agent)?.kuerzel !== "justin" && (await empfaengerNachId(karte.agent))) return karte.agent;
  const kp = await (await import("./fiaon-lead-weg")).globalKalenderPerson(sqlPool).catch(() => null);
  return kp?.person && kp.modus !== "justin" ? Number(kp.person.id) : null;
}
export function meldungTextBauen(e: { name: string; ref: string; st: Pick<SeitenStand, "schritt" | "art">; zuletzt: Date; verlassen: boolean; telefon: string; daten: string[]; link: string; mailKommt: boolean }): { titel: string; text: string } {
  const weg = PRUEF_WEG[e.st.art], schritt = pruefSchrittText(e.st.schritt, e.st.art), fehlt = pruefFehlt(e.st.schritt, e.st.art);
  const titel = e.st.schritt === "unterschrift" ? `Nur noch die Unterschrift fehlt: ${e.name}` : `Prüfung unterbrochen bei „${schritt}“: ${e.name}`;
  return { titel, text: [
    `${e.name} war bis ${uhr(e.zuletzt)} Uhr in der Prüfung ${e.ref}${e.verlassen ? " und hat die Seite verlassen" : ", seitdem bewegt sich nichts"}. Jetzt anrufen, der Moment ist warm.`,
    `Stand: Schritt ${weg.indexOf(e.st.schritt) + 1} von ${weg.length}, ${schritt}.`,
    fehlt.length > 1 ? `Es fehlt noch: ${fehlt.join(", ")}.` : "Alles andere ist ausgefüllt und gespeichert.",
    `Telefon: ${telefonText(e.telefon) || e.telefon || "keine Nummer"}`,
    ...e.daten,
    `So geht es: anrufen und beide denselben Link öffnen. Er springt genau an diese Stelle, alles Eingetragene ist da. Unterschreiben muss der Kunde selbst.`,
    `Link: ${e.link}`,
    e.mailKommt ? "Der Kunde bekommt dazu automatisch eine E-Mail mit demselben Link." : "",
  ].filter(Boolean).join("\n") };
}
async function melden(z: any, st: SeitenStand, s: StandZeile | null, karte: Karte | null, jetzt: Date, mailKommt: boolean): Promise<boolean> {
  const { tag, stunde } = berlinTagStunde(jetzt), id = Number(z.id), ref = String(z.angebot_ref);
  // Eine Aufgabe je Prüfung: neu nur bei einem anderen Schritt oder an einem anderen Tag — nie für denselben Besuch zweimal.
  if (s?.meldung_am && ((s.meldung_schritt === st.schritt && berlinTagStunde(new Date(s.meldung_am)).tag === tag) || new Date(s.meldung_am) >= st.zuletzt!)) return false;
  const [frei] = (await sqlPool`
    INSERT INTO fiaon_pruef_stand AS s (angebot_id, angebot_ref, art, meldung_schritt, meldung_am) VALUES (${id}, ${ref}, ${st.art}, ${st.schritt}, NOW())
    ON CONFLICT (angebot_id) DO UPDATE SET meldung_schritt = EXCLUDED.meldung_schritt, meldung_am = NOW() WHERE s.meldung_am IS NOT DISTINCT FROM ${s?.meldung_am ?? null} RETURNING angebot_id`) as any[];
  if (!frei) return false;
  const d = kapitalCDatenAus(z), name = `${d.kunde.vorname} ${d.kunde.nachname}`.trim() || ref, telefon = pruefDatenDerZeile(z)?.handy?.nummer ?? String(d.kunde.telefon ?? "");
  const m = meldungTextBauen({ name, ref, st, zuletzt: st.zuletzt!, verlassen: st.verlassen, telefon, daten: pruefDatenText(z).filter((x) => !x.startsWith("Handynummer:")), link: standLink(ref, isoTag(z.gueltig_bis)), mailKommt });
  const faellig = stunde >= 19 ? new Date(Date.parse(`${tag}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10) : tag;
  const agentId = await zustaendig(karte), { visitenkarteFuerAgent } = await import("@shared/fiaon-visitenkarte"), an = visitenkarteFuerAgent(agentId)?.email ?? null;
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo"), schluessel = meldungSchluessel(ref);
  await auftragFuerKunden({
    personId: z.person_id != null ? Number(z.person_id) : null, ref: null, titel: m.titel, text: m.text, faelligAm: faellig, dringend: true, schluessel, bereich: "konten", quelle: "global", autorName: "FIAON Global",
    link: `/agent/global-angebote?angebot=${encodeURIComponent(ref)}`, ...(agentId ? { agentId, ...(an ? { meldung: { an, fuerAgentId: agentId } } : {}) } : { anBetreiber: true }),
  });
  // Titel, Frist und Text zeigen immer den neuesten Stand; was vorher war, steht im Verlauf der Aufgabe.
  await sqlPool`UPDATE fiaon_betreiber_todos SET titel = ${m.titel}, text = ${m.text}, faellig_am = ${faellig}::date, updated_at = NOW() WHERE schluessel = ${schluessel} AND status <> 'erledigt'`;
  return true;
}
/** Gestartet oder beendet: Die Aufgabe schließt sich selbst, der Entwurf ist weg. */
async function aufraeumen(): Promise<{ zu: number; leer: number }> {
  const zu = (await sqlPool`
    UPDATE fiaon_betreiber_todos t SET status = 'erledigt', erledigt_am = COALESCE(erledigt_am, NOW()), updated_at = NOW(),
           ergebnis = COALESCE(ergebnis, CASE WHEN g.status IN ('eingereicht', 'angenommen') THEN 'Der Kunde hat die Prüfung gestartet.' ELSE 'Die Prüfungsseite ist geschlossen.' END)
      FROM fiaon_global_angebote g WHERE t.schluessel = 'global:' || g.angebot_ref || ':abbruch' AND t.status <> 'erledigt' AND g.status NOT IN ('offen', 'abgelaufen') RETURNING t.id`) as any[];
  const leer = (await sqlPool`
    UPDATE fiaon_pruef_stand s SET entwurf = '{}'::jsonb, code_am = NULL, updated_at = NOW()
      FROM fiaon_global_angebote g WHERE g.id = s.angebot_id AND g.status NOT IN ('offen', 'abgelaufen') AND s.entwurf <> '{}'::jsonb RETURNING s.angebot_id`) as any[];
  return { zu: zu.length, leer: leer.length };
}
/** Einmal am Tag: dieselbe 90-Tage-Regel wie Aufrufe und Lesemessung. */
export async function standAufraeumen(): Promise<number> {
  await standSchema();
  const weg = await (await import("./fiaon-global-angebot-aufrufe")).loeschfaelligeAngebote(null);
  const r = await sqlPool`DELETE FROM fiaon_pruef_stand s WHERE s.angebot_id = ANY(${weg.map((x) => x.id)}::int[]) OR NOT EXISTS (SELECT 1 FROM fiaon_global_angebote a WHERE a.id = s.angebot_id)`;
  return Number((r as any).count ?? 0);
}

// ── 4. Die Mail zu genau diesem Schritt ─────────────────────────────────────
/** Endgültige Gründe im Erinnerungsplan. „hat geantwortet“ und „Reservierung vorbei“ halten die Mail nach einem NEUEN Besuch nicht auf. */
const ENDGUELTIG = /abgemeldet|werbesperre|kontakt-?sperre|unzustellbar|kein.?interesse|Karte:|Wand|gestartet|dreimal|neuere oder angenommene/i;
type PlanZeile = import("./fiaon-pruef-erinnerung").Zeile;
/** Der Plan je Prüfung. Eine von Hand verschickte Seite bekommt eine Zeile, die für die tägliche Erinnerung gestoppt ist: nur die Mail zum Schritt. */
async function planFuer(z: any, karte: Karte | null, jetzt: Date, schreiben: boolean): Promise<PlanZeile | null> {
  const E = await import("./fiaon-pruef-erinnerung"); await E.erinnerungSchema();
  const lesen = async () => ((await sqlPool`SELECT * FROM fiaon_pruef_erinnerung WHERE angebot_id = ${Number(z.id)}`) as any[])[0] as PlanZeile | undefined;
  const da = await lesen(); if (da) return da;
  const d = kapitalCDatenAus(z), an = String(d.kunde.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(an)) return null;
  const [w] = (await sqlPool`SELECT anfrage_id, firma_id FROM fiaon_lead_weg WHERE selbst_angebot_id = ${Number(z.id)} LIMIT 1`.catch(() => [])) as any[];
  const vk = !w && karte?.agent ? (await import("@shared/fiaon-visitenkarte")).visitenkarteFuerAgent(karte.agent) : null, team = vk && vk.kuerzel !== "justin" ? vk : null;
  const neu = { angebot_id: Number(z.id), angebot_ref: String(z.angebot_ref), anfrage_id: w?.anfrage_id ?? null, firma_id: w?.firma_id ?? karte?.id ?? null, postfach: team ? E.WELCOME : E.JS, absender_name: team?.name ?? null, absender_agent: team?.agentId ?? null, an };
  if (!schreiben) return { ...neu, start_am: jetzt, stunde: 10, gesendet: [], laeuft: null, laeuft_art: null, fehler: 0, verlaengert_am: null, stopp_am: null, stopp_grund: null };
  await sqlPool`
    INSERT INTO fiaon_pruef_erinnerung (angebot_id, angebot_ref, anfrage_id, firma_id, postfach, absender_name, absender_agent, an, start_am, stunde, stopp_am, stopp_grund)
    VALUES (${neu.angebot_id}, ${neu.angebot_ref}, ${neu.anfrage_id}, ${neu.firma_id}, ${neu.postfach}, ${neu.absender_name}, ${neu.absender_agent}, ${an}, NOW(), ${berlinTagStunde(jetzt).stunde}, NOW(), 'nur die Mail zum Schritt')
    ON CONFLICT (angebot_id) DO NOTHING`;
  return (await lesen()) ?? null;
}
async function hindernis(z: any, p: PlanZeile, st: SeitenStand, jetzt: Date): Promise<string | null> {
  if (p.stopp_am && ENDGUELTIG.test(String(p.stopp_grund ?? ""))) return `gestoppt: ${p.stopp_grund}`;
  const E = await import("./fiaon-pruef-erinnerung"), { SELBST_PRUEFUNG_EVENT } = await import("@shared/fiaon-lead-selbst-pruefung"), { ERINNERUNG_EVENT } = await import("@shared/fiaon-pruef-erinnerung");
  const [f] = (await sqlPool`
    SELECT
      EXISTS (SELECT 1 FROM fiaon_global_angebote g WHERE g.id <> ${Number(z.id)} AND LOWER(COALESCE(CASE WHEN jsonb_typeof(g.kunde) = 'object' THEN g.kunde->>'email' END, '')) = ${p.an}
               AND (LOWER(COALESCE(g.status, '')) IN ('angenommen', 'eingereicht') OR (g.status = 'offen' AND g.id > ${Number(z.id)}))) AS andere_seite,
      EXISTS (SELECT 1 FROM fiaon_termine t JOIN fiaon_persons q ON q.id = t.person_id WHERE LOWER(COALESCE(q.primary_email, '')) = ${p.an} AND t.abgesagt_am IS NULL AND t.erledigt_am IS NULL
               AND t.beginn > ${jetzt}::timestamptz - INTERVAL '1 hour' AND t.beginn < ${jetzt}::timestamptz + make_interval(hours => ${V.terminVorStd})) AS termin,
      EXISTS (SELECT 1 FROM fiaon_mail_log ml WHERE LOWER(TRIM(COALESCE(ml.empfaenger, ''))) = ${p.an} AND ml.status = 'versandt' AND COALESCE(ml.art, 'echt') = 'echt'
               AND ml.event NOT IN (${ERINNERUNG_EVENT}, ${SELBST_PRUEFUNG_EVENT}, ${E.OFFICE_EVENT}) AND ml.created_at > ${jetzt}::timestamptz - make_interval(mins => ${V.nachMailMin})) AS mail,
      (SELECT status FROM fiaon_firmen_leads WHERE id = ${p.firma_id}) AS firma_status,
      EXISTS (SELECT 1 FROM fiaon_firmen_log WHERE firma_id = ${p.firma_id} AND art = 'anruf' AND ergebnis LIKE 'erreicht%' AND created_at > ${jetzt}::timestamptz - make_interval(mins => ${V.nachGespraechMin})) AS gespraech,
      (SELECT abgemeldet_am FROM fiaon_lead_weg WHERE anfrage_id = ${p.anfrage_id}) AS abgemeldet_am`) as any[];
  if (f.andere_seite) return "hat eine neuere oder angenommene Prüfungsseite";
  if (f.abgemeldet_am) return "abgemeldet";
  if (["kein_interesse", "ungueltig", "kunde"].includes(String(f.firma_status ?? ""))) return `Karte: ${f.firma_status}`;
  if (f.termin) return "ein Termin ist gerade oder gleich";
  if (f.gespraech) return "eben gesprochen";
  if (f.mail) return "eben ging eine andere Mail hinaus";
  if (p.firma_id && await (await import("./fiaon-global-dialer")).dialerGespraechOffen(p.firma_id)) return "Ergebnis eines Gesprächs fehlt noch";
  const tuer = await (await import("./fiaon-mail-frequenz")).darfAnEmpfaenger(p.an, ERINNERUNG_EVENT);
  if (!tuer.ok) return `Tür: ${tuer.grund}`;
  // Hat er nach dem Verlassen geschrieben, antwortet ihm ein Mensch.
  if (await E.hatGeantwortet(p, st.zuletzt!)) return "hat danach geschrieben";
  return null;
}
export type AbbruchErgebnis = { ergebnis: "gesendet" | "wartet" | "fehler"; grund: string; art?: AbbruchArt };
async function mailen(z: any, st: SeitenStand, karte: Karte | null, jetzt: Date): Promise<AbbruchErgebnis> {
  const E = await import("./fiaon-pruef-erinnerung");
  const p = await planFuer(z, karte, jetzt, true); if (!p) return { ergebnis: "wartet", grund: "keine E-Mail-Adresse" };
  const { tag, stunde } = berlinTagStunde(jetzt);
  const wahl = abbruchWahl({ jetzt, schritt: st.schritt, zuletzt: st.zuletzt, verlassen: st.verlassen, stunde, tag, gesendet: Array.isArray(p.gesendet) ? p.gesendet : [] });
  if ("warten" in wahl) return { ergebnis: "wartet", grund: wahl.warten };
  const h = await hindernis(z, p, st, jetzt); if (h) return { ergebnis: "wartet", grund: h, art: wahl.art };
  const absender = await E.absenderLesen(p); if (!absender) return { ergebnis: "wartet", grund: "Unterschrift gerade nicht lesbar", art: wahl.art };
  if (!(await E.beanspruchen(p.angebot_id, wahl.art, sqlPool, true))) return { ergebnis: "wartet", grund: "ein anderer Lauf sendet gerade", art: wahl.art };
  const r = await E.pruefMailSenden(p, z, {
    art: wahl.art, schritt: st.schritt, bis: isoTag(z.gueltig_bis), jetzt, lauf: sqlPool, absender, von: "Prüfung: genau dort weitermachen",
    satz: "Sie bekommen diese Nachricht, weil Sie Ihre Prüfung bei FIAON Global geöffnet haben.",
    mail: (e) => abbruchMail({ ...e, schritt: st.schritt, art: st.art }),
    zeile: (betreff) => `Prüfung ${z.angebot_ref} unterbrochen bei „${pruefSchrittText(st.schritt, st.art)}“, Mail „${betreff}“ ist raus (E-672).`,
  });
  return { ...r, art: wahl.art };
}

// ── 5. Der Lauf (alle zwei Minuten) ─────────────────────────────────────────
export async function abbruchLauf(jetzt: Date = new Date()): Promise<{ mail: boolean; geprueft: number; gemeldet: number; versandt: number; fehler: number; geschlossen: number }> {
  await standSchema();
  const an = await abbruchAn() && (await import("./fiaon-global-lead-post")).leadVersandErlaubt();
  const nicht = (await einst(ABBRUCH_NICHT)).split(",").map((x) => Number(x.trim())).filter((n) => n > 0);
  const auf = await aufraeumen(), erg = { mail: an, geprueft: 0, gemeldet: 0, versandt: 0, fehler: 0, geschlossen: auf.zu };
  if (an) {
    // Hängende Versuche (Neustart, Netz) gelten als gesendet, wie im Erinnerungslauf.
    const E = await import("./fiaon-pruef-erinnerung"); await E.erinnerungSchema();
    for (const h of (await sqlPool`SELECT angebot_id, laeuft, laeuft_art FROM fiaon_pruef_erinnerung WHERE laeuft < NOW() - INTERVAL '30 minutes'`) as any[]) await E.buchen(h, String(h.laeuft_art ?? "unklar"), new Date(h.laeuft), sqlPool);
  }
  // E-692: Die Aufgabe ans Team gibt es nur noch im alten Ablauf. Nicht lesbar = der neue Ablauf, also keine.
  const mitAufgabe = await import("./fiaon-lead-ohne-anruf").then((m) => m.anrufNeuAn()).catch(() => false);
  const ids = ((await sqlPool`
    SELECT g.id FROM fiaon_global_angebote g
     WHERE g.status = 'offen' AND g.fassung LIKE 'IA-KAPITAL-%-C' AND g.gueltig_bis >= ${berlinTagStunde(jetzt).tag}::date
       AND (EXISTS (SELECT 1 FROM fiaon_global_angebot_lesen l WHERE l.angebot_id = g.id AND NOT l.intern AND NOT l.roboter AND l.sekunden >= 5 AND l.zuletzt > ${jetzt}::timestamptz - make_interval(hours => ${V.spaetestensStd}))
         OR EXISTS (SELECT 1 FROM fiaon_pruef_stand s WHERE s.angebot_id = g.id AND s.zuletzt_am > ${jetzt}::timestamptz - make_interval(hours => ${V.spaetestensStd})))
     ORDER BY g.id DESC LIMIT 200`) as any[]).map((r) => Number(r.id));
  for (const id of ids) {
    try {
      const z = await angebotLesen({ id }) as (AngebotZeile & Roh) | null;
      if (!z || !istPruefung(z) || angebotStatusAus(z) !== "offen") continue;
      erg.geprueft++;
      const st = await standDerSeite(z), lage = { jetzt, schritt: st.schritt, zuletzt: st.zuletzt, verlassen: st.verlassen };
      const [w] = (await sqlPool`SELECT firma_id FROM fiaon_lead_weg WHERE selbst_angebot_id = ${id} LIMIT 1`.catch(() => [])) as any[];
      const karte = await karteZu(z, w?.firma_id ? Number(w.firma_id) : null), darf = an && !nicht.includes(id);
      if (mitAufgabe && istMeldung(lage)) {
        const gesperrt = !(await (await import("./fiaon-mail-frequenz")).darfAnEmpfaenger(String(kapitalCDatenAus(z).kunde.email ?? ""), "global_pruef_erinnerung").then((t) => t.ok || !/kontakt-?sperre/i.test(String(t.grund)), () => true));
        if (!gesperrt && await melden(z, st, (await standZeilen([id])).get(id) ?? null, karte, jetzt, darf)) erg.gemeldet++;
      }
      if (!darf) continue;
      const r = await mailen(z, st, karte, jetzt);
      if (r.ergebnis === "gesendet") erg.versandt++; else if (r.ergebnis === "fehler") erg.fehler++;
      await sqlPool`UPDATE fiaon_pruef_stand SET mail_stand = ${`${st.schritt}: ${r.grund}`.slice(0, 200)} WHERE angebot_id = ${id} AND mail_stand IS DISTINCT FROM ${`${st.schritt}: ${r.grund}`.slice(0, 200)}`;
    } catch (e) { erg.fehler++; console.error(`[PRUEF-STAND] Lauf ${id}:`, String((e as Error)?.message ?? e).slice(0, 300)); }
  }
  return erg;
}
