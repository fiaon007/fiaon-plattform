// ═══════════════════════════════════════════════════════════════════════════
// E-579 (17.12.2026): DER KOPF DER KUNDENAKTE (Cockpit-Karte im Raum Firmen) — DATENBANK-TEIL
//
// Team-Treffen 14.12./16.12.2026: „In den Akten sind Angebote und Gesprächsdetails schwer auffindbar.“ Die Karte ist die Akte,
// in die alles führt (Startansicht „Karte“, Offene Angebote „Zur Cockpit-Karte“, Kalender ?person=). Oben stehen jetzt drei Dinge:
//   Angebot          Status · gültig bis … · Link (nur für die Leitung und die zuständige Person, wie die Seite „Offene Angebote“)
//   Nächster Rückruf Tag, Uhrzeit, wer ihn vereinbart hat — dazu der nächste gebuchte Termin
//   Letztes Gespräch Ergebnis, wann, wer und die Notiz
//
// Hier wird NUR GELESEN — aus den Orten, an denen das schon steht: fiaon_global_angebote (Status, Gültig-bis, Ergebnisse am
// Angebot, E-554), fiaon_firmen_leads + fiaon_firmen_log (Rückruf, Anrufe der Karte), fiaon_termine (über das Lead-Gespräch oder
// die Person). Nichts wird erfunden oder geschätzt. Die Regeln (welches Angebot, welcher Rückruf, welche Zeile) stehen rein in
// shared/fiaon-angebotsliste.ts. Hakt ein Teil, fehlt nur dieser Teil (luecken) — die Karte öffnet sich immer.
//
// Zuordnung Angebot → Karte (nur zum Lesen, wie die Startansicht, karteLesend): dieselbe Person, dieselbe E-Mail oder dieselben
// letzten neun Ziffern der Nummer — bei der Nummer nur, wenn sich die E-Mail-Adressen nicht widersprechen. Kooperationen nie.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import { angebotKontakt, telefonSchluessel, kontaktErgebnisLesen, KONTAKT_TEXT, ANGEBOT_ART_TEXT, angebotArt } from "../../shared/fiaon-global-backoffice";
import { kapitalCAnfrageAus, kapitalCAnfrageWartet } from "../../shared/fiaon-global-angebot-kapital-c-anfrage";
import { ANRUF_ERGEBNIS_TEXT, PROTOKOLL_WORT, protokollOhneRahmen } from "../../shared/fiaon-global-lead";
import { globalOfficeAuftragPfad } from "../../shared/fiaon-global-wege";
import {
  angebotGruppe, kopfAngebotWaehlen, kopfAngebotZeile, naechsterRueckruf, letztesGespraech, vornameAus, tagWort,
  type AkteKopf, type KopfAngebotEin, type KopfRueckrufEin, type KopfGespraechEin,
} from "../../shared/fiaon-angebotsliste";

export type { AkteKopf };

export interface KopfKarte {
  id: number; person_id?: unknown; email?: unknown; telefon?: unknown; status?: unknown;
  wiedervorlage?: unknown; rueckruf_um?: unknown;
  /** E-611: wem der Rückruf gehört (Justins Anrufseite) — leer = der zuständigen Person wie bisher. */
  rueckruf_agent_id?: unknown;
}

// ── kleine Helfer ────────────────────────────────────────────────────────────
function alsObjekt(roh: unknown): Record<string, any> {
  let v: unknown = roh;
  for (let i = 0; i < 2 && typeof v === "string"; i++) { try { v = JSON.parse(v); } catch { return {}; } }
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, any>) : {};
}
const isoTag = (v: unknown): string | null => {
  if (!v) return null;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : berlinToday(v);
  const s = String(v);
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null;
};
const iso = (v: unknown): string | null => {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};
/** „HH:MM“ in Berliner Zeit — über formatToParts (nie Number(format()), Zeit-Falle 01.09.2026). */
function berlinUhr(d: Date): string | null {
  if (Number.isNaN(d.getTime())) return null;
  const t: Record<string, string> = {};
  for (const p of new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d)) t[p.type] = p.value;
  return t.hour && t.minute ? `${t.hour.padStart(2, "0")}:${t.minute}` : null;
}
const berlinTagVon = (isoText: string): string | null => { const d = new Date(isoText); return Number.isNaN(d.getTime()) ? null : berlinToday(d); };
/** Der „Rückruf vereinbart: …“-Satz (rueckrufSatz) in einer Notiz der Karte — dann war es ein vereinbarter Rückruf, keine Wiedervorlage. */
const RUECKRUF_IM_TEXT = /Rückruf vereinbart:/;
/** Statusse der Karte, in denen die Wiedervorlage noch etwas bedeutet (wie die Arbeitsliste im Raum Firmen). */
const KARTE_LAEUFT = new Set(["neu", "in_arbeit", "wiedervorlage", "termin"]);
/**
 * E-611: „kein Interesse“ und „Nummer falsch“ — dort steht kein Rückruf mehr im Kopf. Nötig, weil der Rückruf einer ANDEREN Person
 * seither in der Datenbank stehen bleibt (firmaAnrufSpeichern); vorher löschte ihn jedes Ergebnis.
 */
const KARTE_ZU = new Set(["kein_interesse", "ungueltig"]);

/** Gehört das Angebot (Kontakt) zu dieser Karte? Nur zum Lesen. */
export function angebotGehoertZurKarte(
  angebot: { personId: number | null; email: string | null; telefon: string | null },
  karte: { personId: number | null; email: string | null; telefon: string | null },
): boolean {
  if (angebot.personId != null && karte.personId != null && angebot.personId === karte.personId) return true;
  const am = String(angebot.email ?? "").trim().toLowerCase(), km = String(karte.email ?? "").trim().toLowerCase();
  if (am && km && am === km) return true;
  const a9 = telefonSchluessel(angebot.telefon), k9 = telefonSchluessel(karte.telefon);
  return !!a9 && a9 === k9 && (!am || !km || am === km);
}

/**
 * Der Kopf für EINE Karte. `darfAngebote`: Leitung oder zuständige Person (globalAngeboteZugriff, E-554) — nur dann steht ein Link
 * zum Angebot dabei (zur Seite „Offene Angebote“ bzw. zur Global-Akte). Wirft nie.
 */
export async function akteKopfFuerKarte(karte: KopfKarte, opts: { darfAngebote: boolean; jetzt?: Date }): Promise<AkteKopf> {
  const jetzt = opts.jetzt ?? new Date();
  const heute = berlinToday(jetzt);
  const luecken: string[] = [];
  const firmaId = Number(karte.id);
  const kPerson = Number(karte.person_id);
  const k = {
    personId: Number.isInteger(kPerson) && kPerson > 0 ? kPerson : null,
    email: String(karte.email ?? "").trim().toLowerCase() || null,
    telefon: karte.telefon ? String(karte.telefon) : null,
  };
  const t9 = telefonSchluessel(k.telefon);
  const fehlt = (teil: string) => (e: unknown) => { console.error(`[AKTE-KOPF] ${teil}:`, String(e).slice(0, 200)); luecken.push(teil); return [] as any[]; };

  const [angeboteRoh, log, termine] = await Promise.all([
    // Vorauswahl in SQL (Person, E-Mail oder Ziffern im Kundenobjekt), die genaue Prüfung danach mit angebotKontakt.
    (k.personId || k.email || t9) ? sqlPool`
      SELECT a.id, a.angebot_ref, a.fassung, a.status, a.kunde, a.gueltig_bis::text AS gueltig_bis, a.person_id, a.schalter,
             a.angenommen_am, a.auftrag_ref, p.primary_phone, p.primary_email,
             (SELECT e FROM jsonb_array_elements(CASE WHEN jsonb_typeof(a.verlauf) = 'array' THEN a.verlauf ELSE '[]'::jsonb END) e
               WHERE e->>'art' = 'kontakt' ORDER BY e->>'am' DESC LIMIT 1) AS letzter_kontakt,
             (SELECT g.ref FROM fiaon_global_auftraege g WHERE g.angebot_id = a.id ORDER BY g.created_at DESC LIMIT 1) AS g_ref
        FROM fiaon_global_angebote a
        LEFT JOIN fiaon_persons p ON p.id = a.person_id
       WHERE a.fassung NOT LIKE 'IA-KOOP%'
         AND (a.person_id = ${k.personId ?? 0}
              OR (${k.email ?? ""} <> '' AND (LOWER(COALESCE(p.primary_email, '')) = ${k.email ?? ""} OR LOWER(a.kunde::text) LIKE ${`%${(k.email ?? "").replace(/[\\%_]/g, (c) => `\\${c}`)}%`}))
              OR (${t9 ?? ""} <> '' AND (RIGHT(REGEXP_REPLACE(COALESCE(p.primary_phone, ''), '\\D', '', 'g'), 9) = ${t9 ?? ""}
                                       OR REGEXP_REPLACE(a.kunde::text, '\\D', '', 'g') LIKE ${`%${t9 ?? "-"}%`})))
       ORDER BY a.id DESC
       LIMIT 20`.catch(fehlt("die Angebote")) as Promise<any[]> : Promise.resolve([] as any[]),
    // Die Anrufe der Karte (die letzten 10) — Ergebnis, Notiz, wer. E-611: dazu die Gesprächsprotokolle (eigene Art) — sie sind nur
    // zu sehen, wenn sie das jüngste Gespräch sind; Ergebnis und Rückruf kommen immer aus dem jüngsten Anruf.
    sqlPool`
      SELECT art, ergebnis, notiz, agent_name, created_at FROM fiaon_firmen_log
       WHERE firma_id = ${firmaId} AND art IN ('anruf', 'protokoll')
       ORDER BY created_at DESC LIMIT 20`.catch(fehlt("die Anrufe")) as Promise<any[]>,
    // Der nächste gebuchte Termin: über das Lead-Gespräch (Termin ↔ Firma) oder über die Person (Global, Gründer).
    sqlPool`
      SELECT t.id, t.beginn, ag.name AS bei
        FROM fiaon_termine t
        LEFT JOIN fiaon_agents ag ON ag.id = t.agent_id
       WHERE t.status = 'gebucht' AND t.beginn > NOW() - INTERVAL '2 hours'
         AND (t.id IN (SELECT g.termin_id FROM fiaon_lead_gespraech g WHERE g.firma_id = ${firmaId})
              OR (${k.personId ?? 0}::int > 0 AND t.person_id = ${k.personId ?? 0} AND t.quelle IN ('global', 'gruender')))
       ORDER BY t.beginn ASC LIMIT 1`.catch(fehlt("die Termine")) as Promise<any[]>,
  ]);

  // ── Angebote dieser Karte ──
  const angebote: (KopfAngebotEin & { kontakt: Record<string, any> })[] = [];
  for (const a of angeboteRoh) {
    const kk = angebotKontakt(a.kunde);
    const mailP = String(a.primary_email ?? "").trim().toLowerCase();
    const kontakt = { personId: a.person_id != null ? Number(a.person_id) : null, email: kk.email ?? (mailP || null), telefon: kk.telefon ?? (a.primary_phone ? String(a.primary_phone) : null) };
    if (!angebotGehoertZurKarte(kontakt, k)) continue;
    const sch = alsObjekt(a.schalter);
    const gueltigBis = isoTag(a.gueltig_bis);
    const roh = String(a.status ?? "");
    const zurPruefung = roh === "offen" && kapitalCAnfrageWartet(sch);
    // Wie angebotStatusAus: offen + Gültig-bis vorbei = abgelaufen — außer eine Prüfung wartet auf uns (E-550).
    const status = roh === "offen" && !zurPruefung && gueltigBis && gueltigBis < heute ? "abgelaufen" : roh;
    const gruppe = angebotGruppe({ status, zurPruefung });
    const frist = gruppe !== "eingereicht" ? null
      : roh === "eingereicht" ? isoTag(alsObjekt(sch.pruefung).bindungBis) : (kapitalCAnfrageAus(sch)?.faelligAm ?? null);
    angebote.push({
      id: Number(a.id), ref: String(a.angebot_ref), art: ANGEBOT_ART_TEXT[angebotArt(a.fassung)] ?? "Angebot", status, gruppe,
      gueltigBis, angenommenAm: iso(a.angenommen_am), auftragRef: a.auftrag_ref ? String(a.auftrag_ref) : a.g_ref ? String(a.g_ref) : null, frist,
      kontakt: alsObjekt(a.letzter_kontakt),
    });
  }
  const wahl = kopfAngebotWaehlen(angebote);
  let angebot: AkteKopf["angebot"] = null;
  if (wahl.haupt) {
    const h = angebote.find((x) => x.id === wahl.haupt!.id)!;
    const { kontakt: _k, ...rein } = h;
    const z = kopfAngebotZeile(rein, heute);
    // Der Link: zur Global-Akte, sobald es einen Auftrag gibt; sonst zur Seite „Offene Angebote“ (sie zeigt offen,
    // eingereicht und abgelaufen ohne Akte). Ohne Zugriff kein Link — der Status steht trotzdem da.
    const link = !opts.darfAngebote ? null
      : rein.auftragRef ? globalOfficeAuftragPfad(rein.auftragRef)
        : rein.gruppe === "offen" || rein.gruppe === "eingereicht" || rein.status === "abgelaufen" ? `/agent/global-angebote?angebot=${encodeURIComponent(rein.ref)}` : null;
    angebot = { ...rein, zeile: `${rein.art}: ${z.zeile}`, ton: z.ton, link, linkText: link ? (rein.auftragRef ? "Akte öffnen" : "Zum Angebot") : null };
  }

  // ── Gespräche: Anrufe der Karte und Ergebnisse an den Angeboten ──
  const gespraeche: KopfGespraechEin[] = [];
  for (const l of log) {
    const am = iso(l.created_at);
    if (!am) continue;
    if (l.art === "protokoll") {
      gespraeche.push({ am, ergebnis: PROTOKOLL_WORT, wer: vornameAus(l.agent_name), notiz: protokollOhneRahmen(l.notiz) || null, quelle: "karte" });
      continue;
    }
    const e = String(l.ergebnis ?? "");
    gespraeche.push({ am, ergebnis: `Anruf: ${ANRUF_ERGEBNIS_TEXT[e] ?? (e || "ohne Ergebnis")}`, wer: vornameAus(l.agent_name), notiz: l.notiz ? String(l.notiz) : null, quelle: "karte" });
  }
  for (const a of angebote) {
    const lk = a.kontakt;
    const am = iso(lk.am);
    if (!am) continue;
    const e = kontaktErgebnisLesen(lk.ergebnis);
    gespraeche.push({ am, ergebnis: `Anruf zum Angebot: ${e ? KONTAKT_TEXT[e] : String(lk.was ?? "Kontakt").slice(0, 60)}`, wer: vornameAus(lk.wer), notiz: lk.notiz ? String(lk.notiz) : null, quelle: "angebot" });
  }
  const gespraech = letztesGespraech(gespraeche, heute, berlinTagVon);

  // ── Rückrufe: an der Karte (mit Uhrzeit oder ohne), an einem offenen Angebot, sonst die Wiedervorlage ──
  const rueckrufe: KopfRueckrufEin[] = [];
  const letzterAnruf = log.find((l) => l.art !== "protokoll") ?? null;
  const vereinbartVon = letzterAnruf && RUECKRUF_IM_TEXT.test(String(letzterAnruf.notiz ?? "")) ? vornameAus(letzterAnruf.agent_name) : null;
  const rUm = karte.rueckruf_um ? new Date(String(karte.rueckruf_um instanceof Date ? karte.rueckruf_um.toISOString() : karte.rueckruf_um)) : null;
  const kStatus = String(karte.status ?? "");
  if (rUm && !Number.isNaN(rUm.getTime()) && !KARTE_ZU.has(kStatus)) {
    // E-611: Gehört der Rückruf einer bestimmten Person, steht IHR Name da — ein späterer Anruf eines Kollegen ändert das nicht.
    const rVon = Number(karte.rueckruf_agent_id) || 0;
    const [ra] = rVon > 0 ? ((await sqlPool`SELECT name FROM fiaon_agents WHERE id = ${rVon}`.catch(() => [])) as any[]) : [];
    rueckrufe.push({ tag: berlinToday(rUm), zeit: berlinUhr(rUm), wer: vornameAus(ra?.name) ?? vereinbartVon ?? vornameAus(letzterAnruf?.agent_name), quelle: "karte" });
  } else if (KARTE_LAEUFT.has(kStatus) && isoTag(karte.wiedervorlage)) {
    rueckrufe.push({ tag: isoTag(karte.wiedervorlage)!, zeit: null, wer: vereinbartVon, quelle: vereinbartVon ? "karte" : "wiedervorlage" });
  }
  const juengstesGespraech = gespraech ? Date.parse(gespraech.am) : 0;
  for (const a of angebote) {
    if (a.gruppe !== "offen" && a.gruppe !== "eingereicht") continue;
    const lk = a.kontakt;
    if (kontaktErgebnisLesen(lk.ergebnis) !== "rueckruf" || !lk.rueckrufUm) continue;
    // Ein späterer Anruf (an der Karte oder am Angebot) hat den Rückruf erledigt.
    // Zwei Minuten Spielraum: Ein Ergebnis am Angebot schreibt die Karte direkt danach mit (E-554) — das ist derselbe Anruf.
    if (Date.parse(String(lk.am)) + 120_000 < juengstesGespraech) continue;
    const m = /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?/.exec(String(lk.rueckrufUm));
    if (m) rueckrufe.push({ tag: m[1], zeit: m[2] ?? null, wer: vornameAus(lk.wer), quelle: "angebot" });
  }
  const rueckruf = naechsterRueckruf(rueckrufe, heute);

  // ── Der nächste Termin ──
  let termin: AkteKopf["termin"] = null;
  const t = termine[0];
  if (t?.beginn) {
    const b = new Date(t.beginn instanceof Date ? t.beginn.toISOString() : String(t.beginn));
    const tag = berlinToday(b), uhr = berlinUhr(b);
    if (!Number.isNaN(b.getTime())) termin = { zeile: `Gespräch ${tagWort(tag, heute)}${uhr ? `, ${uhr} Uhr` : ""}${t.bei ? ` (${vornameAus(t.bei)})` : ""}`, ton: tag === heute ? "warn" : "still" };
  }

  return { angebot, weitereAngebote: wahl.weitere, rueckruf, termin, gespraech, luecken };
}
