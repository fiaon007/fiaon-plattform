// ═══════════════════════════════════════════════════════════════════════════
// E-683 (Justin 31.12.2026): DIE OFFENE PRÜFUNG AUF WHATSAPP — Kurzlink, tägliche Nachricht, Lage für Mara (Regeln: shared/fiaon-pruef-whatsapp.ts)
//
// EIN Plan, zwei Wege: Die Zeile in fiaon_pruef_erinnerung (E-667) trägt jetzt auch die WhatsApp-Nachrichten (wa_gesendet). Endet der Plan
// (gestartet, abgemeldet, kein Interesse, geantwortet per Mail), endet auch WhatsApp. Gesendet wird nur mit seinem Ja zu WhatsApp, nie nach
// STOPP, nie an eine Nummer, die Meta sperrt oder bremst (waAuslassGrund, waSenden), höchstens eine am Tag.
// Schalter: fiaon_settings.pruef_whatsapp_an (Vorgabe AN, „0“ hält an). Vorlagen gehen erst nach Metas Freigabe hinaus.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { absoluteUrl } from "../fiaon-base-url";
import { angebotKundenPfad, angebotLesen, angebotStatusAus, angebotTokenErzeugen, angebotTokenPruefen } from "./fiaon-global-angebot";
import { berlinTagStunde, ERINNERUNG_OFFEN, type ErinnerungSchritt } from "@shared/fiaon-pruef-erinnerung";
import { PRUEF_WA_SCHALTER, PRUEF_WA_VORGABE as V, PRUEF_WA_VORLAGEN, pruefWaWahl, pruefWaWerte, type PruefWaArt } from "@shared/fiaon-pruef-whatsapp";
import { leadCodeForm } from "@shared/fiaon-lead-weg";
import { vorlageNutzbar, WA_VORLAGEN_GLOBAL } from "@shared/fiaon-lead-texte";
import type { MbPruefung } from "@shared/fiaon-mara-pruefung";

type Lauf = typeof sqlPool;
type Roh = Record<string, unknown>;
const obj = (x: unknown): Roh => { try { const v = typeof x === "string" ? JSON.parse(x) : x; return v && typeof v === "object" && !Array.isArray(v) ? v as Roh : {}; } catch { return {}; } };
const isoTag = (v: unknown): string => (v instanceof Date ? berlinTagStunde(v).tag : String(v ?? "").slice(0, 10));
const istPruefung = (z: any): boolean => /^IA-KAPITAL-.*-C$/.test(String(z?.fassung)) && obj(z.parameter).pruefVorbehalt === true && obj(z.parameter).pruefAnfrage !== true;
const einst = async (key: string, lauf: Lauf): Promise<string> => String(((await lauf`SELECT value FROM fiaon_settings WHERE key = ${key} LIMIT 1`.catch(() => [])) as any[])[0]?.value ?? "").trim();
export async function pruefWaAn(lauf: Lauf = sqlPool): Promise<boolean> { return !["0", "aus", "false", "nein"].includes((await einst(PRUEF_WA_SCHALTER, lauf)).toLowerCase()); }
/** Prüfungen, die Justin selbst führt (pruef_abbruch_nicht): keine Automatik, auch nicht auf WhatsApp. */
async function selbstGefuehrt(lauf: Lauf): Promise<number[]> { return (await einst("pruef_abbruch_nicht", lauf)).split(",").map((x) => Number(x.trim())).filter((n) => n > 0); }

// ── 1. Der Kurzlink fiaon.com/p/<Kennung> ───────────────────────────────────
/** Kennung = der persönliche Lead-Code (10 Zeichen) oder, ohne Anfrage, der Schlüssel der Prüfungsseite selbst. */
export async function pruefKurzlinkWert(z: { angebot_ref: string; anfrage_id: number | null; firma_id?: number | null; gueltigBis: string }, lauf: Lauf = sqlPool): Promise<string> {
  if (z.anfrage_id) {
    const c = await (await import("./fiaon-lead-weg")).leadCodeSichern(z.anfrage_id, { firmaId: z.firma_id ?? null, lauf }).catch(() => null);
    if (c?.code) return c.code;
  }
  return angebotTokenErzeugen(z.angebot_ref, z.gueltigBis);
}
export const pruefKurzlink = (wert: string): string => absoluteUrl(`/p/${encodeURIComponent(wert)}`);
/** Wohin der Kurzlink führt: genau an die Stelle, an der der Kunde steht. Unbekannt oder zu alt → die allgemeine Prüfung. Wirft nie. */
export async function pruefKurzlinkZiel(kennung: unknown, art = "whatsapp"): Promise<string> {
  const k = String(kennung ?? "").trim(), allgemein = "/business/start";
  try {
    const t = k.includes(".") ? angebotTokenPruefen(k) : null;
    if (t) {
      const z = await angebotLesen({ ref: t.ref }) as any;
      return z ? await zielFuer(z, art) : allgemein;
    }
    if (!leadCodeForm(k)) return allgemein;
    const v = await (await import("./fiaon-lead-weg")).leadCodeLesen(k, { klick: true });
    const z = v ? await seiteZu({ anfrageId: v.anfrageId }, sqlPool) : null;
    return z ? await zielFuer(z, art) : allgemein;
  } catch (e) { console.error("[PRUEF-WHATSAPP] Kurzlink:", String((e as Error)?.message ?? e).slice(0, 160)); return allgemein; }
}
async function zielFuer(z: any, art: string): Promise<string> {
  const token = angebotTokenErzeugen(String(z.angebot_ref), isoTag(z.gueltig_bis));
  const [p] = (await sqlPool`SELECT postfach FROM fiaon_pruef_erinnerung WHERE angebot_id = ${Number(z.id)}`.catch(() => [])) as any[];
  const ausJs = p ? p.postfach === "js@fiaon.com" : /Selbst-Prüfung/.test(String(z.erstellt_von ?? ""));
  const pfad = ausJs ? (await import("./fiaon-lead-selbst-pruefung")).selbstSeitenPfad(token) : angebotKundenPfad(token);
  return `${pfad}?weiter=1&e=${art.replace(/[^a-z0-9_]/g, "").slice(0, 20) || "whatsapp"}`;
}

// ── 2. Welche Prüfung gehört zu diesem Menschen? ────────────────────────────
/** Die neueste offene oder eingereichte Prüfung zu Anfrage, Person oder Nummer. Abgelaufene nur, wenn es keine andere gibt. */
async function seiteZu(e: { anfrageId?: number | null; personId?: number | null; nummer?: string | null }, lauf: Lauf): Promise<any | null> {
  const k9 = String(e.nummer ?? "").replace(/\D/g, "").slice(-9), tel = k9.length === 9 ? k9 : null;
  if (!e.anfrageId && !e.personId && !tel) return null;
  await (await import("./fiaon-pruef-erinnerung")).erinnerungSchema();
  const zeilen = (await lauf`
    SELECT g.* FROM fiaon_global_angebote g
     WHERE g.fassung LIKE 'IA-KAPITAL-%-C' AND g.status IN ('offen', 'eingereicht', 'abgelaufen')
       AND (g.id IN (SELECT w.selbst_angebot_id FROM fiaon_lead_weg w WHERE w.anfrage_id = ${e.anfrageId ?? null}::int AND w.selbst_angebot_id IS NOT NULL)
         OR g.id IN (SELECT p.angebot_id FROM fiaon_pruef_erinnerung p WHERE p.anfrage_id = ${e.anfrageId ?? null}::int)
         OR g.person_id = ${e.personId ?? null}::int
         OR (${tel}::text IS NOT NULL AND RIGHT(REGEXP_REPLACE(COALESCE(CASE WHEN jsonb_typeof(g.kunde) = 'object' THEN g.kunde->>'telefon' END, ''), '\\D', '', 'g'), 9) = ${tel}::text))
     ORDER BY (g.status = 'eingereicht') DESC, (g.status = 'offen' AND g.gueltig_bis >= CURRENT_DATE) DESC, g.id DESC LIMIT 5`) as any[];
  return zeilen.find(istPruefung) ?? null;
}
/** Die Lage für Maras Antwort. null = es gibt keine Prüfungsseite (dann spricht sie wie bisher). Wirft nie. */
export async function pruefungFuerMara(e: { anfrageId: number | null; personId?: number | null; nummer: string }, lauf: Lauf = sqlPool): Promise<{ lage: MbPruefung; angebotId: number } | null> {
  try {
    const z = await seiteZu(e, lauf);
    if (!z) return null;
    const status = String(angebotStatusAus(z));
    if (status !== "offen" && status !== "eingereicht") return null;
    const bis = isoTag(z.gueltig_bis), schritt: ErinnerungSchritt = status === "offen" ? await (await import("./fiaon-pruef-erinnerung")).schrittVon(z) : "start";
    const offen = ERINNERUNG_OFFEN[schritt];
    const link = pruefKurzlink(await pruefKurzlinkWert({ angebot_ref: z.angebot_ref, anfrage_id: e.anfrageId, gueltigBis: bis }, lauf));
    return { angebotId: Number(z.id), lage: { stand: status, begonnen: schritt !== "start", schritt: offen.text, rest: offen.rest, bis: (await import("./fiaon-lead-selbst-pruefung")).tagLang(bis), link } };
  } catch (err) { console.error("[PRUEF-WHATSAPP] Lage für Mara:", String((err as Error)?.message ?? err).slice(0, 200)); return null; }
}
/**
 * Hat dieser Mensch bei uns NUR eine offene Prüfung — keinen Auftrag, nichts unterschrieben? Dann ist er noch ein Lead, und Mara antwortet ihm.
 * Vorher machte schon die Prüfungsseite aus ihm einen Global-Kunden (E-272), und Mara schwieg genau dann, wenn er eine Frage zur Prüfung hatte.
 */
export async function nurOffenePruefung(personId: number, lauf: Lauf = sqlPool): Promise<boolean> {
  const { produktkategorieSql } = await import("./fiaon-produktkategorie");
  const [z] = (await lauf.unsafe(`
    WITH ids AS (SELECT id FROM fiaon_persons WHERE id = $1::int OR merged_into_person_id = $1::int)
    SELECT EXISTS (SELECT 1 FROM fiaon_applications a WHERE a.person_id IN (SELECT id FROM ids) AND NOT a.ist_entwurf AND a.merged_into IS NULL AND ${produktkategorieSql("a")} = 'global') AS auftrag,
           (SELECT COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT('id', g.id, 'status', g.status, 'fassung', g.fassung, 'parameter', g.parameter)), '[]'::jsonb)
              FROM fiaon_global_angebote g WHERE g.person_id IN (SELECT id FROM ids)) AS seiten`, [personId])) as any[];
  const seiten = (typeof z?.seiten === "string" ? JSON.parse(z.seiten) : z?.seiten ?? []) as any[];
  if (z?.auftrag || !seiten.length) return false;
  const selbst = await selbstGefuehrt(lauf);
  return seiten.some((s) => s.status === "offen") && seiten.every((s) => istPruefung(s) && ["offen", "abgelaufen", "zurueckgezogen"].includes(String(s.status)) && !selbst.includes(Number(s.id)));
}
/** Läuft für diese Anfrage schon der tägliche Plan? Dann schickt der Takt keine zweite Nachfrage. */
export async function pruefPlanAktiv(anfrageId: number | null, lauf: Lauf = sqlPool): Promise<boolean> {
  if (!anfrageId || !(await pruefWaAn(lauf))) return false;
  return ((await lauf`SELECT 1 FROM fiaon_pruef_erinnerung WHERE anfrage_id = ${anfrageId} AND stopp_am IS NULL`.catch(() => [])) as any[]).length > 0;
}
/** Er sagt im Chat ab oder schreibt STOPP: Der ganze Plan endet, auch die E-Mails. Wirft nie. */
export async function pruefPlanBeenden(e: { anfrageId?: number | null; nummer: string }, grund: string, lauf: Lauf = sqlPool): Promise<void> {
  try {
    const { erinnerungSchema } = await import("./fiaon-pruef-erinnerung"); await erinnerungSchema();
    await lauf`UPDATE fiaon_pruef_erinnerung SET stopp_am = NOW(), stopp_grund = ${grund.slice(0, 200)}, updated_at = NOW()
      WHERE stopp_am IS NULL AND anfrage_id IN (SELECT ${e.anfrageId ?? null}::int UNION SELECT anfrage_id FROM fiaon_wa_global WHERE nummer = ${e.nummer} AND anfrage_id IS NOT NULL)`;
  } catch (err) { console.error("[PRUEF-WHATSAPP] Plan beenden:", String((err as Error)?.message ?? err).slice(0, 160)); }
}

// ── 3. Eine Nachricht ───────────────────────────────────────────────────────
export type PruefWaErgebnis = { ergebnis: "gesendet" | "wartet" | "fehler"; grund: string; art?: PruefWaArt };
export interface PruefWaOptionen { lauf?: Lauf; nurSchauen?: boolean; vorlagenFrei?: Set<string>; senden?: (nummer: string, vorlage: string, werte: string[], knopf: string, text: string, offen: boolean) => Promise<{ ok: boolean; grund?: string; gebremst?: unknown }> }
const textDer = (vorlage: string, werte: string[], link: string): string => {
  const v = WA_VORLAGEN_GLOBAL.find((x) => x.name === vorlage)!, knopf = v.knoepfe.find((k) => k.typ === "URL")?.text ?? "Zu meiner Prüfung";
  return `${v.text.replace(/\{\{(\d)\}\}/g, (_m, n) => werte[Number(n) - 1] ?? "")}\n\n${knopf}: ${link}`;
};
export async function pruefWaPruefen(z: any, jetzt: Date, opt: PruefWaOptionen = {}): Promise<PruefWaErgebnis> {
  const lauf = opt.lauf ?? sqlPool, E = await import("./fiaon-pruef-erinnerung"), MB = await import("./fiaon-mara-business");
  const a = await angebotLesen({ ref: z.angebot_ref }) as any;
  if (!a || angebotStatusAus(a) !== "offen") return { ergebnis: "wartet", grund: "Prüfung nicht offen" };
  const nummer = String(z.nummer), tag = berlinTagStunde(jetzt).tag, bis = isoTag(a.gueltig_bis), schritt = await E.schrittVon(a);
  const [c] = (await lauf`
    SELECT EXISTS (SELECT 1 FROM fiaon_whatsapp w WHERE w.nummer = ${nummer} AND COALESCE(w.status, '') <> 'fehler' AND (w.created_at AT TIME ZONE 'Europe/Berlin')::date = ${tag}::date) AS chat,
           (SELECT MAX(am) FROM fiaon_global_angebot_aufrufe WHERE angebot_id = ${z.angebot_id} AND NOT intern AND NOT roboter AND art IN ('seite', 'auswahl')) AS besuch,
           (SELECT zuletzt_am FROM fiaon_pruef_stand WHERE angebot_id = ${z.angebot_id}) AS getippt,
           (SELECT COUNT(*)::int FROM fiaon_whatsapp w WHERE w.nummer = ${nummer} AND w.richtung = 'raus' AND w.vorlage LIKE 'fiaon_gl_pruefung_%' AND w.gelesen_am IS NULL AND COALESCE(w.status, '') <> 'fehler'
              AND w.created_at > COALESCE((SELECT MAX(x.created_at) FROM fiaon_whatsapp x WHERE x.nummer = ${nummer} AND (x.richtung = 'rein' OR x.gelesen_am IS NOT NULL)), '2000-01-01')) AS ungelesen`) as any[];
  const zuletzt = Math.max(0, ...[c?.besuch, c?.getippt].filter(Boolean).map((x: any) => new Date(x).getTime()));
  const wahl = pruefWaWahl({
    jetzt, startTag: berlinTagStunde(new Date(z.start_am)).tag, stunde: Number(z.stunde), gueltigBis: bis, schritt, zuletztDa: zuletzt ? new Date(zuletzt) : null,
    gesendet: Array.isArray(z.wa_gesendet) ? z.wa_gesendet : [], heuteImChat: !!c?.chat, ungelesen: Number(c?.ungelesen ?? 0),
  });
  if ("warten" in wahl) return { ergebnis: "wartet", grund: wahl.warten };
  const h = await E.hindernis(z, "offen", jetzt, lauf);
  if (h && "stopp" in h) return { ergebnis: "wartet", grund: h.stopp };
  if (h && !h.nurMail) return { ergebnis: "wartet", grund: h.pause, art: wahl.art };
  const aus = await MB.waAuslassGrund(nummer, "pruefung", lauf);
  if (aus) return { ergebnis: "wartet", grund: aus, art: wahl.art };
  const k = await MB.businessKontakt(nummer, a.person_id ? Number(a.person_id) : null, lauf);
  if (!k) return { ergebnis: "wartet", grund: "kein Business-Kontakt", art: wahl.art };
  const WA = await import("./fiaon-whatsapp");
  const vorlage = PRUEF_WA_VORLAGEN[wahl.art], offen = await WA.fensterOffen(nummer, lauf).catch(() => false);
  if (!offen && !vorlageNutzbar(vorlage, opt.vorlagenFrei ?? await WA.freigegebeneVorlagen().catch(() => new Set<string>()))) return { ergebnis: "wartet", grund: `${vorlage} wartet auf Metas Freigabe`, art: wahl.art };
  if (opt.nurSchauen) return { ergebnis: "wartet", grund: "wäre jetzt dran", art: wahl.art };
  const werte = pruefWaWerte(wahl.art, { anrede: k.anrede || "und willkommen", schritt, bisText: (await import("./fiaon-lead-selbst-pruefung")).tagLang(bis), endetHeute: bis === tag });
  const knopf = await pruefKurzlinkWert({ angebot_ref: z.angebot_ref, anfrage_id: z.anfrage_id, firma_id: z.firma_id, gueltigBis: bis }, lauf);
  // Beansprucht, bevor etwas geschieht: Zwei Läufe schicken nie dieselbe Nachricht. Der Tag gilt damit als belegt, auch wenn Meta ablehnt.
  const da = (await lauf`UPDATE fiaon_pruef_erinnerung SET wa_gesendet = wa_gesendet || ${lauf.json([{ art: wahl.art, tag, am: jetzt.toISOString() }] as any)}, wa_laeuft = NOW() WHERE angebot_id = ${z.angebot_id} AND stopp_am IS NULL AND NOT (wa_gesendet @> ${lauf.json([{ tag }] as any)}) RETURNING angebot_id`) as any[];
  if (!da.length) return { ergebnis: "wartet", grund: "ein anderer Lauf sendet gerade", art: wahl.art };
  const text = textDer(vorlage, werte, pruefKurzlink(knopf));
  const r = opt.senden ? await opt.senden(nummer, vorlage, werte, knopf, text, offen)
    : await WA.waSenden(nummer, offen ? { text } : { vorlage, werte, knopfWert: knopf }, { personId: null, leadId: null, von: "Mara" }) as { ok: boolean; grund?: string; gebremst?: unknown };
  if (!r.ok) {
    // Nichts ging hinaus: gebremst (WhatsApp pausiert) → heute noch einmal versuchen; abgelehnt → bleibt für heute gebucht, aber nicht als dieser Text.
    if (r.gebremst) await lauf`UPDATE fiaon_pruef_erinnerung SET wa_gesendet = ${lauf.json((Array.isArray(z.wa_gesendet) ? z.wa_gesendet : []) as any)}, wa_laeuft = NULL WHERE angebot_id = ${z.angebot_id}`;
    else await lauf`UPDATE fiaon_pruef_erinnerung SET wa_gesendet = ${lauf.json([...(Array.isArray(z.wa_gesendet) ? z.wa_gesendet : []), { art: "fehler", tag, am: jetzt.toISOString() }] as any)}, wa_laeuft = NULL WHERE angebot_id = ${z.angebot_id}`;
    return { ergebnis: "fehler", grund: String(r.grund ?? "nicht gesendet").slice(0, 200), art: wahl.art };
  }
  await lauf`UPDATE fiaon_pruef_erinnerung SET wa_laeuft = NULL WHERE angebot_id = ${z.angebot_id}`;
  if (!opt.senden) await (await import("./fiaon-global-lead-post")).leadCockpitZeile(z.firma_id ? Number(z.firma_id) : null, "lead_mail", `WhatsApp zur offenen Prüfung ${z.angebot_ref} ist raus (${wahl.art === "weiter" ? `weiter bei „${ERINNERUNG_OFFEN[schritt].text}“` : wahl.art}, E-683).`, lauf).catch(() => {});
  return { ergebnis: "gesendet", grund: vorlage, art: wahl.art };
}

// ── 4. Der Lauf (alle zehn Minuten) ─────────────────────────────────────────
export async function pruefWaLauf(jetzt: Date = new Date(), opt: PruefWaOptionen = {}): Promise<{ aus: boolean; geprueft: number; versandt: number; fehler: number }> {
  const erg = { aus: true, geprueft: 0, versandt: 0, fehler: 0 }, lauf = opt.lauf ?? sqlPool;
  const E = await import("./fiaon-pruef-erinnerung"), MB = await import("./fiaon-mara-business");
  if (!(await pruefWaAn(lauf)) || !(await E.erinnerungAn(lauf)) || !(await MB.mbAn(lauf))) return erg;
  if (!opt.senden && !opt.nurSchauen && !(await import("./fiaon-crons")).CRONS_AN) return erg;
  erg.aus = false;
  const { stunde, tag } = berlinTagStunde(jetzt);
  if (stunde < V.stundeVon || stunde >= V.stundeBis) return erg;
  await E.erinnerungSchema(); await (await import("./fiaon-pruef-stand")).standSchema();
  const selbst = await selbstGefuehrt(lauf);
  // Nur mit seinem Ja zu WhatsApp (optin_am) und nur die Nummer, mit der er zu dieser Anfrage gehört.
  const zeilen = (await lauf`
    SELECT DISTINCT ON (p.angebot_id) p.*, w.nummer FROM fiaon_pruef_erinnerung p
      JOIN fiaon_global_angebote g ON g.id = p.angebot_id AND g.status = 'offen' AND g.gueltig_bis >= ${tag}::date
      JOIN fiaon_wa_global w ON w.optin_am IS NOT NULL AND w.nummer ~ '^[0-9]{8,15}$' AND w.spaeter_am IS NULL
       AND (w.anfrage_id = p.anfrage_id OR (p.anfrage_id IS NULL AND RIGHT(w.nummer, 9) = RIGHT(REGEXP_REPLACE(COALESCE(CASE WHEN jsonb_typeof(g.kunde) = 'object' THEN g.kunde->>'telefon' END, ''), '\\D', '', 'g'), 9)))
     WHERE p.stopp_am IS NULL AND NOT (p.wa_gesendet @> ${lauf.json([{ tag }] as any)}) AND NOT (p.angebot_id = ANY(${selbst.length ? selbst : [0]}::int[]))
     ORDER BY p.angebot_id DESC, w.optin_am DESC LIMIT 400`) as any[];
  const [n] = (await lauf`SELECT COUNT(*)::int AS n FROM fiaon_whatsapp WHERE richtung = 'raus' AND vorlage LIKE 'fiaon_gl_pruefung_%' AND (created_at AT TIME ZONE 'Europe/Berlin')::date = ${tag}::date`) as any[];
  let frei = Math.min(V.proLauf, V.proTag - Number(n?.n ?? 0));
  for (const z of zeilen) {
    if (frei <= 0) break;
    erg.geprueft++;
    try {
      const r = await pruefWaPruefen(z, jetzt, opt);
      if (r.ergebnis === "gesendet") { erg.versandt++; frei--; } else if (r.ergebnis === "fehler") { erg.fehler++; console.warn(`[PRUEF-WHATSAPP] ${z.angebot_ref}: ${r.grund}`); }
      if (!opt.nurSchauen) await lauf`UPDATE fiaon_pruef_erinnerung SET wa_stand = ${`${r.art ? `${r.art}: ` : ""}${r.grund}`.slice(0, 200)} WHERE angebot_id = ${z.angebot_id} AND wa_stand IS DISTINCT FROM ${`${r.art ? `${r.art}: ` : ""}${r.grund}`.slice(0, 200)}`;
    } catch (e) { erg.fehler++; console.error(`[PRUEF-WHATSAPP] ${z.angebot_ref}:`, String((e as Error)?.message ?? e).slice(0, 300)); }
  }
  return erg;
}
