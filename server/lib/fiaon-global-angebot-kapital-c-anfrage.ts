// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KAPITAL-ANGEBOT FASSUNG C: PRÜFUNG VOR DEM AUFTRAG — DER ABLAUF (Register E-550, Justin 07.12.2026)
//
// Texte, Typen und reine Regeln: shared/fiaon-global-angebot-kapital-c-anfrage.ts. Hier: Einreichen (Stufe 1), Eingangsmail an den Kunden,
// Aufgabe und Mail an Justin, Freigeben und Ablehnen im Chefbüro (mit Entwurf in js@, nie eine automatische Kundenmail), der Stundenlauf
// (Nachholen, Erinnerung nach der Zusage, Ablauf freigegebener Angebote) und die Meldung „Schalter verloren“.
//
// ── DER WEG ───────────────────────────────────────────────────────────────
//   POST /global/angebot/:token/kapital-pruefung (kapitalCAnfrageEinreichen) — dieselben Schutzmechanismen wie die Annahme: signierter
//   Link, Roboter-Wand, Bremse, Angebot offen und nicht abgelaufen, Honigtopf, nie aus der Vorschau der Leitung. Geprüft werden Angaben
//   (vollständig wie bei der Annahme), Laufzeit, Namen (llcWahlPruefen) und Fast-Track (true/false bei fastTrackWahl). Gespeichert wird die
//   Anfrage in schalter.pruefAnfrage (kein neues Schema), der Status bleibt „offen“; gueltig_bis reicht danach mindestens bis zum zugesagten
//   Werktag. Danach (kapitalCAnfrageNacharbeit, Marken je genau einmal): Eingangsmail (welcome@, Weg und Protokoll wie die Eingangs-
//   bestätigung E-540 — freitextSenden direkt, also auch für Adressen, die die Sperre für Firmenkundinnen träfe), Aufgabe an Justin
//   (fällig GENAU am zugesagten Werktag), Mail „Zur Prüfung (vor dem Auftrag)“ an js@.
//   Chefbüro (nur Inhaber, wie E-540): „Freigeben“ (unterschriftFrei true, gueltig_bis ≥ Freigabetag + 7, Entwurf in js@) bzw. „Ablehnen“
//   (nur mit sachlichem Grund aus der Auswahl — intern; Status „zurueckgezogen“, der Link zeigt den ruhigen Satz, höflicher Entwurf ohne
//   Grund in js@). Nach beiden: die Aufgabe der Entscheidung ist erledigt, eine Aufgabe „Entscheidung senden“ erinnert Justin bis zum
//   zugesagten Tag (mit dem Text zum Kopieren, wenn der Entwurf nicht anging). Stufe 2 ist der normale Abschluss.
// ═══════════════════════════════════════════════════════════════════════════
import { timingSafeEqual } from "node:crypto";
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import { absoluteUrl } from "../fiaon-base-url";
import { angebotLesen, angebotStatusAus, angebotTokenErzeugen, angebotKundenPfad, angebotTokenPruefen, verlaufAngebot, type AngebotZeile, type AnnahmeKontext } from "./fiaon-global-angebot";
import { pruefDatenDerZeile } from "./fiaon-pruef-daten";
import { pruefDatenZeilen } from "@shared/fiaon-pruef-phasen";
import { GLOBAL_ROLLEN } from "@shared/fiaon-global";
import { istKapitalCFassung, kapitalTag } from "@shared/fiaon-global-angebot-kapital";
import { plusTageIso } from "@shared/fiaon-global-angebot-firma";
import { kapitalCName, kapitalCBerlinMinuten, kapitalCBerlinStempel, kapitalCRahmenUsd, kapitalCLaufzeitGueltig, kapitalCLaufzeitSatz, type KapitalCDaten } from "@shared/fiaon-global-angebot-kapital-c";
import {
  KAPITAL_C_ANFRAGE, KAPITAL_C_ANFRAGE_KNOPF, kapitalCAnfrageAus, kapitalCAnfrageEinreichenPruefen, kapitalCAnfrageNeu, kapitalCAnfrageEingangMail,
  kapitalCAnfrageAufgabe, kapitalCAnfrageFreigabeEntwurf, kapitalCAnfrageAblehnungEntwurf, kapitalCAnfrageEntscheidungPruefen, kapitalCWochentagLang,
  kapitalCAnfrageWartet, kapitalCAnfrageAblehnGrund, type KapitalCAnfrage,
} from "@shared/fiaon-global-angebot-kapital-c-anfrage";
import {
  kapitalCDatenAus, kapitalCKundenSicht, kapitalCSichtHash, kapitalCZeileFuerToken, kapitalCAnsprechpartnerSicht, kapitalCSchlussMeldung, gebremst, ZU_VIEL,
  type Antwort,
} from "./fiaon-global-angebot-kapital-c";

type Ergebnis<T = Record<string, unknown>> = ({ ok: true } & T) | { ok: false; status: number; error: string };
const nein = (error: string, status = 400) => ({ ok: false as const, status, error });
const antwortFehler = (status: number, error: string, extra: Record<string, unknown> = {}): Antwort => ({ status, body: { ok: false, error, ...extra } });
const SYSTEM = "System (FIAON Global, Prüfung vor dem Auftrag)";
const fehlerText = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 300);
const jsonb = (v: unknown) => sqlPool.json(v as any);
function json<T>(v: unknown, leer: T): T {
  if (v && typeof v === "object" && !Buffer.isBuffer(v)) return v as T;
  try { const x = JSON.parse(String(v ?? "")); return (typeof x === "string" ? JSON.parse(x) : x) as T; } catch { return leer; }
}
const isoTag = (v: unknown): string | null => {
  if (!v) return null;
  if (v instanceof Date) return berlinToday(v);
  const s = String(v); return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null;
};
function gleich(a: string, b: string): boolean {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}
function escape(s: string): string { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
/** schalter bzw. parameter als echtes Objekt — auch wenn die Zeile ihn als JSON-Text im jsonb trägt (E-238); nur in Abfragen je Zeile. */
const SCHALTER_OBJ_SQL = "(CASE WHEN jsonb_typeof(schalter) = 'string' THEN (schalter #>> '{}')::jsonb ELSE COALESCE(schalter, '{}'::jsonb) END)";
const PARAMETER_OBJ_SQL = "(CASE WHEN jsonb_typeof(parameter) = 'string' THEN (parameter #>> '{}')::jsonb ELSE COALESCE(parameter, '{}'::jsonb) END)";
const sch = () => sqlPool.unsafe(SCHALTER_OBJ_SQL);
/**
 * Nachbesserung (Gegenprüfung Code): „die Anfrage ist noch nicht entschieden“ schon in der Auswahl der Läufe — ohne Umwandlung von Text in
 * jsonb (eine einzige kaputte Zeile bräche sonst die ganze Abfrage): schalter als Objekt wird geprüft, ein schalter als JSON-Text (E-238,
 * nie von E-550 geschrieben) geht durch und wird in JS genau geprüft (kapitalCAnfrageWartet).
 */
const UNENTSCHIEDEN_SQL = "(jsonb_typeof(schalter) IS DISTINCT FROM 'object' OR (jsonb_typeof(schalter->'pruefAnfrage') = 'object' AND schalter->'pruefAnfrage'->'freigegeben' IS NULL AND schalter->'pruefAnfrage'->'abgelehnt' IS NULL))";
const unentschiedenSql = () => sqlPool.unsafe(UNENTSCHIEDEN_SQL);
const parSql = () => sqlPool.unsafe(PARAMETER_OBJ_SQL);
const schluesselAufgabe = (ref: string) => `global:${ref}:kapital-anfrage`;

/** Eine Marke in schalter.pruefAnfrage setzen — nur wenn sie fehlt, die Anfrage wartet und das Angebot offen ist (atomar). */
async function anfrageMarke(id: number, feld: string, wert: unknown): Promise<boolean> {
  const [r] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET schalter = jsonb_set(${sch()}, '{pruefAnfrage}', (${sch()})->'pruefAnfrage' || ${jsonb({ [feld]: wert })}, true)
     WHERE id = ${id} AND status = 'offen' AND jsonb_typeof((${sch()})->'pruefAnfrage') = 'object'
       AND ((${sch()})->'pruefAnfrage'->>(${feld}::text)) IS NULL
       AND (${sch()})->'pruefAnfrage'->'freigegeben' IS NULL AND (${sch()})->'pruefAnfrage'->'abgelehnt' IS NULL
     RETURNING id`.catch((e) => { console.error(`[FIAON-KAPITAL-C] ${id}: Marke ${feld} nicht gesetzt:`, e); return []; })) as any[];
  return !!r;
}
/** Die eigene Marke zurücknehmen (Versand gescheitert) — nur wenn sie noch genau unsere ist; dazu weitere Felder (Fehler, Versuche). */
async function anfrageMarkeZurueck(id: number, feld: string, marke: string, dazu: Record<string, unknown> = {}): Promise<void> {
  await sqlPool`
    UPDATE fiaon_global_angebote
       SET schalter = jsonb_set(${sch()}, '{pruefAnfrage}', (${sch()})->'pruefAnfrage' || ${jsonb({ ...dazu, [feld]: null })}, true)
     WHERE id = ${id} AND jsonb_typeof((${sch()})->'pruefAnfrage') = 'object' AND ((${sch()})->'pruefAnfrage'->>(${feld}::text)) = ${marke}`
    .catch((e) => console.error(`[FIAON-KAPITAL-C] ${id}: Marke ${feld} nicht zurückgenommen:`, e));
}
/** Den Stand des Entwurfs an die Entscheidung schreiben (freigegeben.entwurf / abgelehnt.entwurf) — wirft nie. */
async function entwurfStandSetzen(id: number, art: "freigegeben" | "abgelehnt", stand: string): Promise<void> {
  await sqlPool`
    UPDATE fiaon_global_angebote
       SET schalter = jsonb_set(${sch()}, ${sqlPool.unsafe(`'{pruefAnfrage,${art},entwurf}'`)}, to_jsonb(${stand}::text), true)
     WHERE id = ${id} AND jsonb_typeof((${sch()})->'pruefAnfrage'->${art}) = 'object'`
    .catch((e) => console.error(`[FIAON-KAPITAL-C] ${id}: Stand des Entwurfs nicht geschrieben:`, e));
}
async function aufgabeErledigen(ref: string, ergebnis: string): Promise<void> {
  await sqlPool`
    UPDATE fiaon_betreiber_todos SET status = 'erledigt', erledigt_am = COALESCE(erledigt_am, NOW()), ergebnis = COALESCE(ergebnis, ${ergebnis}), updated_at = NOW()
     WHERE schluessel = ${schluesselAufgabe(ref)} AND status <> 'erledigt'`
    .catch((e) => console.error(`[FIAON-KAPITAL-C] ${ref}: Aufgabe der Anfrage nicht erledigt:`, e));
}
/**
 * Nachbesserung (Gegenprüfung Recht/Code): Nach „Freigeben“/„Ablehnen“ erfährt der Kunde die Entscheidung nur über Justins Mail — darum
 * EINE eigene Aufgabe „Entscheidung an … senden“ (fällig am zugesagten Werktag, ist der vorbei: heute). Ging der Entwurf nicht an, steht der
 * Text zum Kopieren mit Betreff darin. Justin erledigt sie nach dem Senden. Wirft nie.
 */
async function mitteilenAufgabe(z: AngebotZeile, a: KapitalCAnfrage, freigegeben: boolean, ent: { ok: boolean; grund: string | null }, E: { betreff: string; text: string }): Promise<void> {
  const d = kapitalCDatenAus(z); const I = KAPITAL_C_ANFRAGE.intern;
  const heute = berlinToday(); const faellig = a.faelligAm >= heute ? a.faelligAm : heute;
  try {
    const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
    await auftragFuerKunden({
      personId: z.person_id != null ? Number(z.person_id) : null, ref: null,
      titel: I.mitteilenTitel({ ref: d.ref, name: kapitalCName(d.kunde) || d.ref, freigegeben, bisKurz: kapitalTag(faellig) }),
      text: I.mitteilenText({ freigegeben, betreff: E.betreff, entwurfDa: ent.ok, grund: ent.grund, kopie: ent.ok ? null : E.text, spaetestens: kapitalCWochentagLang(a.faelligAm), link: absoluteUrl(I.link(d.ref)) }).join("\n"),
      faelligAm: faellig, anBetreiber: true, dringend: true, schluessel: `global:${d.ref}:kapital-anfrage-mitteilen`, bereich: "konten", quelle: "global",
      autorName: "FIAON Global", link: I.link(d.ref),
    });
  } catch (e) { console.error(`[FIAON-KAPITAL-C] ${d.ref}: Aufgabe „Entscheidung senden“:`, e); }
}
/** Mail an Justin (js@) mit Knopf ins Chefbüro — wirft nie. */
async function justinMail(betreff: string, zeilen: string[], ref: string): Promise<{ ok: boolean; grund: string | null }> {
  try {
    const { eigeneMailSenden } = await import("./fiaon-brevo");
    const v = await eigeneMailSenden({
      an: "js@fiaon.com", name: "Justin", betreff, text: zeilen.map((x) => String(x ?? "").trim()).filter(Boolean).join("\n\n"),
      knoepfe: [{ text: "Im Chefbüro ansehen", url: absoluteUrl(KAPITAL_C_ANFRAGE.intern.link(ref)) }],
    });
    return { ok: v.ok, grund: v.ok ? null : String(v.grund || "unbekannt").slice(0, 200) };
  } catch (e) { return { ok: false, grund: fehlerText(e) }; }
}
/**
 * E-584 (17.12.2026): Die Einschätzung aus dem Vorgespräch (E-570) auch für die Prüfung VOR dem Auftrag — Formular-Antworten und Notizen der
 * Cockpit-Karte, dazu die KI (oder die Regel, wenn die KI pausiert). Die Zeilen gehen in die Mail an js@, in den Verlauf und an die
 * Aufgabe der Anfrage. Vorher bekam nur der Prüfvorbehalt (E-540) die Einschätzung. Wirft nie.
 */
async function anfrageVorgespraech(z: AngebotZeile, d: KapitalCDaten, a: KapitalCAnfrage): Promise<string[]> {
  try {
    const V = await import("./fiaon-global-pruef-vorgespraech");
    const S = await import("@shared/fiaon-global-pruef-vorgespraech");
    const { whatsappLesen } = await import("./fiaon-global-pruef-whatsapp");
    const pd = pruefDatenDerZeile(z);
    // E-681: dazu Chat, Bildunterschriften und PDFs aus WhatsApp und seine Angaben aus der Prüfung.
    const [vg, wa] = await Promise.all([
      V.vorgespraechLesen(d.kunde.email),
      whatsappLesen({ telefon: d.kunde.telefon, land: d.kunde.land, handy: pd?.handy?.bestaetigtAm ? pd.handy.nummer : null }),
    ]);
    const par = d.parameter;
    const jahre = a.wahl.laufzeitJahre;
    const e = await V.pruefEinschaetzung({
      name: kapitalCName(d.kunde) || d.ref, land: String((d.kunde as { land?: unknown }).land ?? ""),
      rahmenUsd: a.rahmenUsd ?? kapitalCRahmenUsd(par),
      laufzeit: jahre && kapitalCLaufzeitGueltig(jahre, par) ? kapitalCLaufzeitSatz(par, jahre) : "",
      gesellschaft: a.wahl.llc.wunsch ?? "", vorgespraech: vg, whatsapp: wa,
      angaben: pd ? pruefDatenZeilen({ vorhaben: pd.vorhaben, zahlen: pd.zahlen, leistungen: pd.leistungen }) : [],
    });
    const zeilen = S.pruefZeilen(vg, e, wa);
    await verlaufAngebot(Number(z.id), SYSTEM, `Einschätzung vor der Prüfung (${e.quelle === "ki" ? "KI" : "Regel, ohne KI"}): ${e.ampel.toUpperCase()} — ${e.satz} · Vorgespräch: ${vg.notizen.length} Notiz(en)${vg.firmaId ? ` (Karte ${vg.firmaId})` : ""} · ${S.pruefVerlaufZusatz(e, wa)}.`).catch(() => {});
    const [t] = (await sqlPool`SELECT id FROM fiaon_betreiber_todos WHERE schluessel = ${schluesselAufgabe(d.ref)} LIMIT 1`.catch(() => [])) as any[];
    if (t) {
      const { auftragBeitrag } = await import("./fiaon-auftraege");
      await auftragBeitrag(Number(t.id), { autorArt: "system", autorName: "FIAON Global", art: "kommentar", text: zeilen.join("\n\n").slice(0, 3900) }).catch(() => false);
    }
    return zeilen;
  } catch (e) {
    console.error(`[FIAON-KAPITAL-C] ${d.ref}: Einschätzung vor der Prüfung (Anfrage):`, e);
    return [];
  }
}
/** E-584: dieselbe Mail an js@ zur Info an die Gesprächsperson (nicht an Justin selbst) — sie meldet nach der Entscheidung das Ergebnis (E-570). Wirft nie. */
async function anfrageMitleser(betreff: string, zeilen: string[], ref: string): Promise<void> {
  try {
    const gp = await (await import("./fiaon-global-pruef-vorgespraech")).gespraechsperson();
    if (!gp || gp.istGruender || !gp.email) return;
    const vorname = gp.name.split(" ")[0] || gp.name;
    const { eigeneMailSenden } = await import("./fiaon-brevo");
    const v = await eigeneMailSenden({
      an: gp.email, name: vorname, betreff: `Zur Info: ${betreff}`,
      text: [`Hallo ${vorname}, zur Info: Der Kunde hat „${KAPITAL_C_ANFRAGE_KNOPF}“ geklickt — das ist noch kein Auftrag. Seine Angaben liegen jetzt zur Prüfung bei Justin. Sobald er entschieden hat, bekommst du im Office automatisch den Auftrag „Ergebnis melden“ — dann rufst du den Kunden an. Vorher bitte keine Zusage und kein Ergebnis nennen.`, ...zeilen]
        .map((x) => String(x ?? "").trim()).filter(Boolean).join("\n\n"),
      knoepfe: [],
    } as any);
    console.log(`[FIAON-KAPITAL-C] ${ref}: Anfrage — Mail zur Info an ${vorname} ${v.ok ? "gesendet" : `nicht gesendet (${v.grund})`}`);
  } catch (e) { console.error(`[FIAON-KAPITAL-C] ${ref}: Anfrage — Mail an die Gesprächsperson:`, e); }
}
/** E-584: Nach „Freigeben“/„Ablehnen“ bekommt die Gesprächsperson den Auftrag „Ergebnis melden“ (wie E-570). Wirft nie. */
function anfrageErgebnisMelden(z: AngebotZeile, d: KapitalCDaten, freigegeben: boolean): void {
  void import("./fiaon-global-pruef-vorgespraech").then((m) => m.ergebnisMeldenAuftrag({
    angebotRef: d.ref, name: kapitalCName(d.kunde) || d.ref, personId: z.person_id != null ? Number(z.person_id) : null,
    angenommen: freigegeben, mailRaus: false, stufe: "anfrage",
  })).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Anfrage — Ergebnis melden:`, e));
}
/** Die Aufgabe an Justin (fällig GENAU am zugesagten Werktag) — mit `zusatz` hängt ein Satz an dieselbe Aufgabe (Schlüssel je Angebot). */
async function anfrageAufgabe(z: AngebotZeile, a: KapitalCAnfrage, zusatz?: string): Promise<boolean> {
  const d = kapitalCDatenAus(z);
  const auf = kapitalCAnfrageAufgabe({ ref: d.ref, d, anfrage: a, link: absoluteUrl(KAPITAL_C_ANFRAGE.intern.link(d.ref)) });
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  const erg = await auftragFuerKunden({
    personId: z.person_id != null ? Number(z.person_id) : null, ref: null, titel: auf.titel, text: zusatz ?? auf.text, faelligAm: auf.faelligAm,
    anBetreiber: true, dringend: true, schluessel: schluesselAufgabe(d.ref), bereich: "konten", quelle: "global", autorName: "FIAON Global",
    link: KAPITAL_C_ANFRAGE.intern.link(d.ref), anlageText: `Kapital-Angebot ${d.ref} zur Prüfung eingereicht — Entscheidung vor dem Auftrag (E-550).`,
  });
  return !!erg?.id;
}
/** Ein Entwurf in js@ mit der echten Signatur (Weg wie der Verfall-Entwurf E-540) — sendet nie. Scheitert er: der Grund (Text bleibt im Chefbüro). */
async function entwurfAnlegen(an: string, betreff: string, teile: { anrede: string; absaetze: string[]; link?: { text: string; url: string }; schluss?: string; gruss: string }): Promise<{ ok: boolean; grund: string | null }> {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(an ?? "").trim())) return { ok: false, grund: "keine gültige E-Mail-Adresse am Angebot" };
  try {
    const { gmailBereit, neueMailEntwurf } = await import("./fiaon-gmail");
    if (!gmailBereit()) return { ok: false, grund: "Gmail ist auf diesem Server nicht eingerichtet" };
    const { radarAbsenderFuer } = await import("./fiaon-radar");
    const absender = await radarAbsenderFuer("js@fiaon.com").catch(() => null);
    if (!absender) return { ok: false, grund: "die Signatur aus Gmail ließ sich nicht lesen" };
    const { persoenlicheMailHtml, persoenlicheMailText } = await import("./fiaon-signatur");
    const m = { ...teile, signatur: { html: absender.signaturHtml, text: absender.signaturText } };
    const entwurfId = await neueMailEntwurf("js@fiaon.com", { vonName: absender.name, an: String(an).trim(), betreff, text: persoenlicheMailText(m), html: persoenlicheMailHtml(m) });
    return entwurfId ? { ok: true, grund: null } : { ok: false, grund: "Gmail hat keinen Entwurf zurückgemeldet" };
  } catch (e) { return { ok: false, grund: fehlerText(e) }; }
}

// ═══════════════════════════════════════════════════════════════════════════
// STUFE 1 — ZUR PRÜFUNG EINREICHEN (POST /global/angebot/:token/kapital-pruefung)
// ═══════════════════════════════════════════════════════════════════════════
/** Zwei gleichzeitige Klicks warten aufeinander — der zweite bekommt die Antwort des ersten (wie die Annahme). */
const laufend = new Map<string, Promise<Antwort>>();
export async function kapitalCAnfrageEinreichen(token: string, body: any, kontext: AnnahmeKontext): Promise<Antwort> {
  const t = angebotTokenPruefen(token);
  if (!t) return antwortFehler(403, "Dieser Link ist ungültig. Bitte öffnen Sie den Link aus unserer Nachricht.");
  const schon = laufend.get(t.ref);
  if (schon) return schon;
  const lauf = einreichen(token, t.ref, body, kontext).finally(() => laufend.delete(t.ref));
  laufend.set(t.ref, lauf);
  return lauf;
}
async function einreichen(token: string, ref: string, body: any, kontext: AnnahmeKontext): Promise<Antwort> {
  const M = KAPITAL_C_ANFRAGE.meldung;
  if (gebremst(`anfrage-ip:${kontext.ip}`, 8, 15 * 60_000) || gebremst(`anfrage-ref:${ref}`, 12, 60 * 60_000)) return antwortFehler(429, ZU_VIEL);
  const l = await kapitalCZeileFuerToken(token);
  if ("fehler" in l) return l.fehler;
  const z = l.z;
  const status = angebotStatusAus(z);
  if (status !== "offen") {
    return status === "abgelaufen" ? antwortFehler(410, "Dieses Angebot ist abgelaufen. Schreiben Sie uns an support@fiaon.com.", { code: "NICHT_OFFEN" })
      : status === "zurueckgezogen" ? antwortFehler(410, kapitalCSchlussMeldung(z) ?? "Dieses Angebot gilt nicht mehr. Bei Fragen erreichen Sie uns unter support@fiaon.com.", { code: "NICHT_OFFEN" })
      : antwortFehler(409, M.nichtMoeglich, { code: "NICHT_OFFEN" });
  }
  if (kontext.leitung) return antwortFehler(403, KAPITAL_C_ANFRAGE.stufe1.vorschau, { code: "VORSCHAU" });
  if (String(body?.falle ?? "").trim()) return antwortFehler(400, M.falle);
  const { istRoboterUnterschrift } = await import("./fiaon-vertrieb-zusage");
  if (istRoboterUnterschrift(kontext.ip, kontext.userAgent).roboter) return antwortFehler(403, M.roboter);
  const d = kapitalCDatenAus(z);
  const anfrage = kapitalCAnfrageAus(json<Record<string, unknown>>(z.schalter, {}));
  const hashGleich = typeof body?.textHash === "string" && body.textHash ? gleich(body.textHash, kapitalCSichtHash(d)) : null;
  const p = kapitalCAnfrageEinreichenPruefen({ d, anfrage, body, hashGleich });
  if (!p.ok) {
    // Doppelklick oder zweiter Tab: Die Anfrage ist schon da — dieselbe Antwort, nichts doppelt.
    if (p.schon) return { status: 200, body: { ...(await kapitalCKundenSicht(token, z)).body, ok: true, schon: true, eingereicht: true } };
    return antwortFehler(p.status, p.error, { code: p.code, ...(p.feld ? { feld: p.feld } : {}) });
  }
  const neu = kapitalCAnfrageNeu({ d, wahl: p.wahl, rahmenUsd: p.rahmenUsd, am: new Date().toISOString(), ip: kontext.ip, userAgent: kontext.userAgent, gueltigBis: d.gueltigBis });
  // Gegenprüfung wie die Annahme: updated_at als Sperre — hat sich zwischen Lesen und Schreiben etwas geändert (Rahmen, Angaben, Skript),
  // gewinnt nicht die Anfrage mit dem alten Stand. gueltig_bis reicht danach mindestens bis zum zugesagten Werktag.
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET schalter = jsonb_set(${sch()}, '{pruefAnfrage}', ${jsonb(neu)}, true), gueltig_bis = GREATEST(gueltig_bis, ${neu.faelligAm}::date), updated_at = NOW()
     WHERE id = ${z.id} AND status = 'offen' AND gueltig_bis >= ${berlinToday()}::date AND updated_at::text = ${String(z.updated_at_txt)}
       AND (${sch()})->'pruefAnfrage' IS NULL
     RETURNING id`) as any[];
  if (!frei) {
    const z2 = await angebotLesen({ id: Number(z.id) });
    const a2 = z2 ? kapitalCAnfrageAus(json<Record<string, unknown>>(z2.schalter, {})) : null;
    if (z2 && String(z2.status) === "offen" && a2 && !a2.freigegeben && !a2.abgelehnt) return { status: 200, body: { ...(await kapitalCKundenSicht(token, z2)).body, ok: true, schon: true, eingereicht: true } };
    if (z2 && String(z2.status) === "offen") return antwortFehler(409, M.neuLaden, { code: "GEAENDERT" });
    return antwortFehler(409, M.nichtMoeglich);
  }
  const ft = d.parameter.fastTrackWahl ? (neu.wahl.fastTrack ? "mit Fast-Track" : "ohne Fast-Track") : null;
  await verlaufAngebot(Number(z.id), kapitalCName(d.kunde) || "Kunde (Angebotsseite)",
    `Zur Prüfung eingereicht (Knopf „${KAPITAL_C_ANFRAGE_KNOPF}“ — keine Bestellung, keine Bindung): Laufzeit ${neu.wahl.laufzeitJahre} Jahre, LLC „${neu.wahl.llc.wunsch}“${neu.wahl.llc.alternative1 ? ` (Ausweich: ${[neu.wahl.llc.alternative1, neu.wahl.llc.alternative2].filter(Boolean).join(", ")})` : ""}${neu.rahmenUsd != null ? `, Rahmen ${neu.rahmenUsd.toLocaleString("de-DE")} US-$` : ""}${ft ? `, ${ft}` : ""}; Entscheidung zugesagt bis ${kapitalCWochentagLang(neu.faelligAm)}${neu.gueltigBisVorher ? `; ${KAPITAL_C_ANFRAGE.intern.gueltigVerlaengert(kapitalTag(neu.gueltigBisVorher), kapitalTag(neu.faelligAm))}` : ""}.`,
    { ip: kontext.ip });
  void kapitalCAnfrageNacharbeit(Number(z.id)).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Nacharbeit der Anfrage:`, e));
  const z3 = await angebotLesen({ id: Number(z.id) });
  return { status: 200, body: { ...(await kapitalCKundenSicht(token, z3 ?? z)).body, ok: true, eingereicht: true } };
}

/**
 * Nach dem Einreichen (und als Nachholen aus dem Stundenlauf): Eingangsmail an den Kunden (höchstens drei Versuche), die Aufgabe an Justin
 * (einmal) und die Mail „Zur Prüfung (vor dem Auftrag)“ an js@ (einmal, höchstens drei Versuche). Jeder Teil prüft seine Marke — ein zweiter
 * Aufruf schickt nichts doppelt. Nur, solange die Anfrage auf die Entscheidung wartet.
 */
export async function kapitalCAnfrageNacharbeit(id: number, ausgeloestVon = SYSTEM): Promise<{ eingang: { ok: boolean; grund: string | null; schon?: true } | null; aufgabe: boolean; mail: boolean }> {
  const leer = { eingang: null, aufgabe: false, mail: false };
  const z = await angebotLesen({ id });
  if (!z || !istKapitalCFassung(z.fassung) || String(z.status) !== "offen") return leer;
  const a = kapitalCAnfrageAus(json<Record<string, unknown>>(z.schalter, {}));
  if (!a || a.freigegeben || a.abgelehnt) return leer;
  const d = kapitalCDatenAus(z); const I = KAPITAL_C_ANFRAGE.intern;
  // 1. Die Eingangsmail an den Kunden.
  const eingang = !a.eingangMailAm && Number(a.eingangVersuche ?? 0) < 3
    ? await kapitalCAnfrageEingangsmail(id, ausgeloestVon).catch((e) => ({ ok: false, grund: fehlerText(e) } as { ok: boolean; grund: string | null }))
    : null;
  // 2. Die Aufgabe an Justin — erst anlegen (der Schlüssel verhindert Doppelte), dann die Marke.
  let aufgabe = false;
  if (!a.aufgabeAm) {
    aufgabe = await anfrageAufgabe(z, a).catch((e) => { console.error(`[FIAON-KAPITAL-C] ${d.ref}: Aufgabe der Anfrage:`, e); return false; });
    if (aufgabe) await anfrageMarke(id, "aufgabeAm", new Date().toISOString());
  }
  // 3. Die Mail an js@ — erst die Marke beanspruchen, dann senden; scheitert sie, zurück (höchstens drei Versuche).
  let mail = false;
  if (!a.pruefMailAm && Number(a.pruefMailVersuche ?? 0) < 3) {
    const marke = new Date().toISOString();
    if (await anfrageMarke(id, "pruefMailAm", marke)) {
      const name = kapitalCName(d.kunde) || d.ref;
      const auf = kapitalCAnfrageAufgabe({ ref: d.ref, d, anfrage: a, link: absoluteUrl(I.link(d.ref)) });
      const lese = await import("./fiaon-global-angebot-aufrufe").then((A) => A.annahmeLeseweg(d.ref)).catch(() => [] as string[]);
      // E-584: wie E-570 — die Einschätzung aus dem Vorgespräch steht in der Mail, die Gesprächsperson liest mit.
      const vorgespraech = await anfrageVorgespraech(z, d, a);
      const betreff = I.mailBetreff({ name, ref: d.ref });
      const satz = I.mailSatz({ name, ref: d.ref, spaetestens: kapitalCWochentagLang(a.faelligAm) });
      const v = await justinMail(betreff, [satz, ...vorgespraech, ...auf.text.split("\n").slice(1), ...lese], d.ref);
      mail = v.ok;
      if (v.ok) void anfrageMitleser(betreff, [satz, ...vorgespraech], d.ref);
      if (!v.ok) await anfrageMarkeZurueck(id, "pruefMailAm", marke, { pruefMailVersuche: Number(a.pruefMailVersuche ?? 0) + 1 });
      console.log(`[FIAON-KAPITAL-C] ${d.ref}: Anfrage — Mail an js@ ${v.ok ? "gesendet" : `nicht gesendet (${v.grund})`}`);
    }
  }
  return { eingang, aufgabe, mail };
}

/**
 * Die Eingangsmail an den Kunden (welcome@): „Ihre Angaben sind bei uns“, Werktage-Satz, „zu nichts verpflichtet und zahlen nichts“, Knopf
 * „Ihr Angebot ansehen“. Weg und Protokoll wie die Eingangsbestätigung E-540: genau einmal (erst die Marke, dann senden; scheitert es, Marke
 * zurück, Versuch zählen — nach drei Fehlschlägen ein Satz in der Aufgabe), Brevo-Sperre vorher aufheben (der Kunde hat eben eingereicht),
 * freitextSenden direkt (nicht über die Automatik-Sperre). Mailprotokoll global_kapital_c_anfrage_eingang (mit Betreff). Ohne
 * BREVO_API_KEY (Prüfstand) geht nichts raus — das Protokoll sagt dann „fehlgeschlagen“.
 */
export async function kapitalCAnfrageEingangsmail(id: number, ausgeloestVon = SYSTEM): Promise<{ ok: boolean; grund: string | null; schon?: true }> {
  const z = await angebotLesen({ id });
  if (!z || !istKapitalCFassung(z.fassung) || String(z.status) !== "offen") return { ok: false, grund: "Das Angebot ist nicht offen." };
  const a = kapitalCAnfrageAus(json<Record<string, unknown>>(z.schalter, {}));
  if (!a || a.freigegeben || a.abgelehnt) return { ok: false, grund: "Es wartet keine Anfrage." };
  if (a.eingangMailAm) return { ok: true, grund: null, schon: true };
  const marke = new Date().toISOString();
  if (!(await anfrageMarke(id, "eingangMailAm", marke))) return { ok: true, grund: null, schon: true };
  const d = kapitalCDatenAus(z); const k = d.kunde;
  const M = kapitalCAnfrageEingangMail({ ref: d.ref, kunde: k, parameter: d.parameter, anfrage: a, ansprech: kapitalCAnsprechpartnerSicht(d.parameter)[0] ?? null });
  const link = absoluteUrl(angebotKundenPfad(angebotTokenErzeugen(d.ref, d.gueltigBis)));
  let erg: { ok: boolean; grund: string | null; messageId: string | null };
  try {
    if (process.env.BREVO_API_KEY) {
      const { brevoSperreAufhebenBefund } = await import("./fiaon-brevo");
      const sperre = await brevoSperreAufhebenBefund(k.email).catch(() => null);
      if (sperre?.ergebnis === "aufgehoben" && sperre.status !== 404) await verlaufAngebot(id, ausgeloestVon, "Brevo-Sperre der Kundenadresse vor der Eingangsmail aufgehoben (der Kunde hat eben zur Prüfung eingereicht).").catch(() => {});
    }
    const { freitextSenden } = await import("../mail/motor");
    const r = await freitextSenden({
      an: k.email, betreff: M.betreff, absender: "welcome",
      text: [...M.absaetze, M.daten.map((x) => `${x.label}: ${x.wert}`).join("\n"), M.fussnote].join("\n\n"),
      baustein: {
        betreff: M.betreff, preheader: M.preheader, titel: M.titel, persoenlich: true,
        bereich: "business", kopfSatz: "FIAON Global", rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
        absaetze: M.absaetze.map(escape), daten: M.daten.map((x) => ({ label: escape(x.label), wert: escape(x.wert) })),
        knopf: { text: M.knopf, url: link },
        fussnote: escape(M.fussnote),
      },
    });
    erg = { ok: r.ok, grund: r.ok ? null : (r.grund ?? "unbekannt"), messageId: r.messageId ?? null };
  } catch (e) { erg = { ok: false, grund: fehlerText(e), messageId: null }; }
  if (erg.ok) {
    await verlaufAngebot(id, ausgeloestVon, `Eingangsmail an ${k.email} — „Ihre Angaben sind bei uns“ (keine Bestellung, Entscheidung zugesagt bis ${kapitalCWochentagLang(a.faelligAm)}).`).catch(() => {});
  } else {
    const versuche = Number(a.eingangVersuche ?? 0) + 1;
    await anfrageMarkeZurueck(id, "eingangMailAm", marke, { eingangVersuche: versuche, eingangFehler: String(erg.grund).slice(0, 300) });
    await verlaufAngebot(id, ausgeloestVon, `Eingangsmail ging NICHT raus (${erg.grund}) — Versuch ${versuche} von drei.`).catch(() => {});
    if (versuche >= 3) await anfrageAufgabe(z, a, KAPITAL_C_ANFRAGE.intern.eingangDreimal).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Satz in der Aufgabe:`, e));
  }
  try {
    const { mailProtokoll } = await import("./fiaon-mail-log");
    await mailProtokoll({
      event: "global_kapital_c_anfrage_eingang", personId: z.person_id != null ? Number(z.person_id) : null, empfaenger: k.email || null,
      status: erg.ok ? "versandt" : "fehlgeschlagen", grund: erg.grund, payload: { angebot: d.ref, betreff: M.betreff },
      ausgeloestVon, brevoMessageId: erg.messageId,
    });
  } catch (e) { console.error(`[FIAON-KAPITAL-C] ${d.ref}: Mailprotokoll Eingangsmail:`, e); }
  return { ok: erg.ok, grund: erg.grund };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE ENTSCHEIDUNG IM CHEFBÜRO (Routen …/kapital-anfrage-freigeben und …/kapital-anfrage-ablehnen, nur Inhaber wie E-540)
// ═══════════════════════════════════════════════════════════════════════════
type Entwurf = { ok: boolean; grund: string | null; text: string | null };
/**
 * „Freigeben“: Marke freigegeben {am, von, gueltigBis}; öffnet Stufe 2 (parameter.unterschriftFrei = true); hält das Angebot mindestens bis
 * Freigabetag + 7 Tage offen (Verlauf); legt einen ENTWURF in js@ an (Justin sendet — keine automatische Kundenmail). Klappt der Entwurf
 * nicht, kommt der Text zum Kopieren in der Antwort (und steht in der Liste: anfrage.entwurfText).
 */
export async function kapitalCAnfrageFreigeben(id: number, wer: string): Promise<Ergebnis<{ meldung: string; schon?: true; entwurf: Entwurf; gueltigBis: string }>> {
  const C = KAPITAL_C_ANFRAGE.chef;
  const z = await angebotLesen({ id });
  if (!z || !istKapitalCFassung(z.fassung)) return nein("Dieses Kapital-Angebot gibt es nicht.", 404);
  const a = kapitalCAnfrageAus(json<Record<string, unknown>>(z.schalter, {}));
  if (a?.freigegeben) return { ok: true, schon: true, meldung: C.schonFreigegeben(kapitalCBerlinStempel(a.freigegeben.am)), entwurf: { ok: a.freigegeben.entwurf === "angelegt", grund: null, text: null }, gueltigBis: a.freigegeben.gueltigBis };
  const e = kapitalCAnfrageEntscheidungPruefen({ status: String(z.status), anfrage: a });
  if (e.freigeben) return nein(e.freigeben, 409);
  const d = kapitalCDatenAus(z);
  const mindestens = plusTageIso(berlinToday(), 7);
  const gueltigNeu = d.gueltigBis > mindestens ? d.gueltigBis : mindestens;
  const jetzt = new Date().toISOString();
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET parameter = jsonb_set(${parSql()}, '{unterschriftFrei}', 'true'::jsonb, true),
           schalter = jsonb_set(${sch()}, '{pruefAnfrage}', (${sch()})->'pruefAnfrage' || ${jsonb({ freigegeben: { am: jetzt, von: wer, gueltigBis: gueltigNeu } })}, true),
           gueltig_bis = GREATEST(gueltig_bis, ${mindestens}::date), updated_at = NOW()
     WHERE id = ${id} AND status = 'offen' AND jsonb_typeof((${sch()})->'pruefAnfrage') = 'object'
       AND (${sch()})->'pruefAnfrage'->'freigegeben' IS NULL AND (${sch()})->'pruefAnfrage'->'abgelehnt' IS NULL
     RETURNING id`) as any[];
  if (!frei) {
    const z2 = await angebotLesen({ id }); const a2 = z2 ? kapitalCAnfrageAus(json<Record<string, unknown>>(z2.schalter, {})) : null;
    if (a2?.freigegeben) return { ok: true, schon: true, meldung: C.schonFreigegeben(kapitalCBerlinStempel(a2.freigegeben.am)), entwurf: { ok: a2.freigegeben.entwurf === "angelegt", grund: null, text: null }, gueltigBis: a2.freigegeben.gueltigBis };
    return nein(C.geaendert, 409);
  }
  await verlaufAngebot(id, wer, `Anfrage freigegeben durch ${wer} (Prüfung vor dem Auftrag, E-550) — die Unterschrift ist offen; gültig bis ${kapitalTag(gueltigNeu)}${gueltigNeu !== d.gueltigBis ? ` (vorher ${kapitalTag(d.gueltigBis)})` : ""}. Erst der Klick des Kunden schließt den Vertrag.`);
  await aufgabeErledigen(d.ref, `Freigegeben im Chefbüro (${wer}) — die Mail an den Kunden steht in der Aufgabe „Entscheidung senden“.`);
  const link = absoluteUrl(angebotKundenPfad(angebotTokenErzeugen(d.ref, gueltigNeu)));
  const E = kapitalCAnfrageFreigabeEntwurf({ ref: d.ref, kunde: d.kunde, gueltigBis: gueltigNeu, link });
  const ent = await entwurfAnlegen(d.kunde.email, E.betreff, E.teile);
  await entwurfStandSetzen(id, "freigegeben", ent.ok ? "angelegt" : `nicht angelegt: ${String(ent.grund ?? "unbekannt").slice(0, 200)}`);
  await verlaufAngebot(id, wer, ent.ok ? `Entwurf „${E.betreff}“ in js@ angelegt — Justin sendet selbst.` : `Entwurf in js@ NICHT angelegt (${ent.grund}) — Text zum Kopieren im Chefbüro und in der Aufgabe.`).catch(() => {});
  if (a) await mitteilenAufgabe(z, a, true, ent, E);
  anfrageErgebnisMelden(z, d, true);
  return { ok: true, meldung: C.freigegeben({ bis: kapitalTag(gueltigNeu), entwurf: ent.ok ? C.entwurfDa : C.entwurfNicht(ent.grund ?? "unbekannt") }), entwurf: { ok: ent.ok, grund: ent.grund, text: ent.ok ? null : E.text }, gueltigBis: gueltigNeu };
}

/**
 * „Ablehnen“ (Body { grundArt, notiz } — intern, Pflicht: ein sachlicher Grund aus der Auswahl, bei „Sonstiges“ mit Notiz; über die API auch
 * { grund } mit mindestens fünf Zeichen): Marke abgelehnt {am, von, grund}; Status „zurueckgezogen“ — der Link zeigt den ruhigen
 * Satz (kapitalCSchlussMeldung). gueltig_bis mindestens heute, damit der Link den Satz noch die Nachlauf-Tage zeigt. Höflicher ENTWURF ohne
 * Grund in js@ (Justin sendet — keine automatische Kundenmail). Nichts zu stornieren: Vor Stufe 2 gibt es keine Bestellung und keine Rechnung.
 */
export async function kapitalCAnfrageAblehnen(id: number, ein: { grund?: unknown; grundArt?: unknown; notiz?: unknown } | null | undefined, wer: string): Promise<Ergebnis<{ meldung: string; schon?: true; entwurf: Entwurf }>> {
  const C = KAPITAL_C_ANFRAGE.chef;
  const z = await angebotLesen({ id });
  if (!z || !istKapitalCFassung(z.fassung)) return nein("Dieses Kapital-Angebot gibt es nicht.", 404);
  const a = kapitalCAnfrageAus(json<Record<string, unknown>>(z.schalter, {}));
  if (a?.abgelehnt) return { ok: true, schon: true, meldung: C.schonAbgelehnt(kapitalCBerlinStempel(a.abgelehnt.am)), entwurf: { ok: a.abgelehnt.entwurf === "angelegt", grund: null, text: null } };
  const e = kapitalCAnfrageEntscheidungPruefen({ status: String(z.status), anfrage: a });
  if (e.ablehnen) return nein(e.ablehnen, 409);
  // Nachbesserung (Gegenprüfung Recht, § 19/§ 22 AGG): nur mit dokumentiertem sachlichem Grund — wie „Ablehnen“ bei E-540. Bleibt intern.
  const g = kapitalCAnfrageAblehnGrund(ein);
  if (!g.ok) return nein(g.error, 400);
  const grund = g.grund;
  const jetzt = new Date();
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET status = 'zurueckgezogen', zurueckgezogen_am = ${jetzt}, zurueckgezogen_von = ${wer},
           zurueckgezogen_grund = ${`Abgelehnt nach der Prüfung vor dem Auftrag (E-550): ${grund}`},
           schalter = jsonb_set(${sch()}, '{pruefAnfrage}', (${sch()})->'pruefAnfrage' || ${jsonb({ abgelehnt: { am: jetzt.toISOString(), von: wer, grund } })}, true),
           gueltig_bis = GREATEST(gueltig_bis, ${berlinToday()}::date), updated_at = NOW()
     WHERE id = ${id} AND status = 'offen' AND auftrag_ref IS NULL AND jsonb_typeof((${sch()})->'pruefAnfrage') = 'object'
       AND (${sch()})->'pruefAnfrage'->'freigegeben' IS NULL AND (${sch()})->'pruefAnfrage'->'abgelehnt' IS NULL
     RETURNING id`) as any[];
  if (!frei) {
    const z2 = await angebotLesen({ id }); const a2 = z2 ? kapitalCAnfrageAus(json<Record<string, unknown>>(z2.schalter, {})) : null;
    if (a2?.abgelehnt) return { ok: true, schon: true, meldung: C.schonAbgelehnt(kapitalCBerlinStempel(a2.abgelehnt.am)), entwurf: { ok: a2.abgelehnt.entwurf === "angelegt", grund: null, text: null } };
    return nein(C.geaendert, 409);
  }
  const d = kapitalCDatenAus(z);
  await verlaufAngebot(id, wer, `Anfrage abgelehnt durch ${wer} (Prüfung vor dem Auftrag, E-550) — Grund (intern): ${grund}. Kein Vertrag, keine Kosten für den Kunden; der Link zeigt einen ruhigen Satz.`);
  await aufgabeErledigen(d.ref, `Abgelehnt im Chefbüro (${wer}) — die Mail an den Kunden steht in der Aufgabe „Entscheidung senden“.`);
  const E = kapitalCAnfrageAblehnungEntwurf({ ref: d.ref, kunde: d.kunde });
  const ent = await entwurfAnlegen(d.kunde.email, E.betreff, E.teile);
  await entwurfStandSetzen(id, "abgelehnt", ent.ok ? "angelegt" : `nicht angelegt: ${String(ent.grund ?? "unbekannt").slice(0, 200)}`);
  await verlaufAngebot(id, wer, ent.ok ? "Höflicher Entwurf (ohne Grund) in js@ angelegt — Justin sendet selbst." : `Entwurf in js@ NICHT angelegt (${ent.grund}) — Text zum Kopieren im Chefbüro und in der Aufgabe.`).catch(() => {});
  if (a) await mitteilenAufgabe(z, a, false, ent, E);
  anfrageErgebnisMelden(z, d, false);
  return { ok: true, meldung: C.abgelehnt(ent.ok ? C.entwurfDa : C.entwurfNicht(ent.grund ?? "unbekannt")), entwurf: { ok: ent.ok, grund: ent.grund, text: ent.ok ? null : E.text } };
}

// ═══════════════════════════════════════════════════════════════════════════
// DER STUNDENLAUF (aus kapitalFristLauf, server/lib/fiaon-global-angebot-kapital.ts)
//   Je offenem E-550-Angebot mit wartender Anfrage: Nacharbeit nachholen (frühestens 15 Minuten nach dem Einreichen), eine verlorene Marke
//   der Eingangsmail zurücknehmen, ab dem Werktag nach der Zusage EINE Erinnerung an Justin (Mail an js@ + Satz in der Aufgabe, ab 08:00 Uhr
//   Berlin, Muster E-540). Dass eine wartende Anfrage nie abläuft, regelt kapitalCAnfrageGueltigHalten VOR dem allgemeinen Ablauf
//   (globalAngebotLauf); eine freigegebene läuft mit gueltig_bis ab wie jedes Angebot. Dem Kunden schreibt der Lauf nur die Eingangsmail nach.
// ═══════════════════════════════════════════════════════════════════════════
export async function kapitalCAnfrageLauf(jetzt: Date = new Date()): Promise<{ geprueft: number; nachgeholt: number; erinnert: number }> {
  const heute = berlinToday(jetzt); const minuten = kapitalCBerlinMinuten(jetzt);
  const aus = { geprueft: 0, nachgeholt: 0, erinnert: 0 };
  const zeilen = (await sqlPool`
    SELECT id FROM fiaon_global_angebote
     WHERE status = 'offen' AND fassung LIKE 'IA-KAPITAL-%-C' AND strpos(COALESCE(schalter::text, ''), 'pruefAnfrage') > 0 AND ${unentschiedenSql()}
     ORDER BY id LIMIT 50`) as any[];
  for (const r of zeilen) {
    try {
      const z = await angebotLesen({ id: Number(r.id) });
      if (!z || !istKapitalCFassung(z.fassung) || String(z.status) !== "offen") continue;
      const a = kapitalCAnfrageAus(json<Record<string, unknown>>(z.schalter, {}));
      if (!a || a.abgelehnt) continue;
      aus.geprueft++;
      const id = Number(z.id);
      // Freigegeben, aber nicht angenommen: läuft wie jedes Angebot mit gueltig_bis ab (der allgemeine Ablauf in globalAngebotLauf).
      if (a.freigegeben) continue;
      // Verlorene Marke: beansprucht, aber nie versucht (Prozess starb) — nach zwei Stunden ohne Eintrag im Mailprotokoll zurück.
      if (a.eingangMailAm && jetzt.getTime() - Date.parse(a.eingangMailAm) > 2 * 3600_000) {
        const [m] = (await sqlPool`
          SELECT 1 AS da FROM fiaon_mail_log WHERE event = 'global_kapital_c_anfrage_eingang' AND strpos(payload::text, ${String(z.angebot_ref)}) > 0
             AND created_at >= ${new Date(Date.parse(a.eingangMailAm) - 10 * 60_000)} LIMIT 1`.catch(() => [{ da: 1 }])) as any[];
        if (!m) { await anfrageMarkeZurueck(id, "eingangMailAm", a.eingangMailAm, { eingangFehler: "kein Versand im Mailprotokoll — neuer Versuch" }); a.eingangMailAm = undefined; }
      }
      const fehlt = (!a.eingangMailAm && Number(a.eingangVersuche ?? 0) < 3) || !a.aufgabeAm || (!a.pruefMailAm && Number(a.pruefMailVersuche ?? 0) < 3);
      if (fehlt && jetzt.getTime() - Date.parse(a.am) > 15 * 60_000) {
        await kapitalCAnfrageNacharbeit(id, "System (Stundenlauf, Prüfung vor dem Auftrag)");
        aus.nachgeholt++;
      }
      // EINE Erinnerung ab dem Werktag nach der Zusage, ab 08:00 Uhr (Marke statt genauer Tag — fällt ein Lauf aus, kommt sie beim nächsten).
      if (heute >= a.erinnerungAm && minuten >= 8 * 60 && !a.erinnertAm && (await anfrageMarke(id, "erinnertAm", jetzt.toISOString()))) {
        const I = KAPITAL_C_ANFRAGE.intern; const d = kapitalCDatenAus(z); const name = kapitalCName(d.kunde) || d.ref;
        const betreff = I.erinnerungBetreff({ ref: d.ref, name });
        await justinMail(betreff, [I.erinnerungText({ spaetestens: kapitalCWochentagLang(a.faelligAm), link: absoluteUrl(I.link(d.ref)) })], d.ref);
        await anfrageAufgabe(z, a, I.erinnerungAufgabe(betreff)).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Erinnerung in der Aufgabe:`, e));
        await verlaufAngebot(id, "System", `Erinnerung an Justin — zugesagt war die Entscheidung bis ${kapitalCWochentagLang(a.faelligAm)}.`).catch(() => {});
        aus.erinnert++;
      }
    } catch (e) { console.error(`[FIAON-KAPITAL-C] ${r.id}: Lauf der Anfrage:`, e); }
  }
  return aus;
}

/** E-550: eine dringende Aufgabe „Prüfung vor dem Auftrag ging verloren“ (einmal je Angebot über den Schlüssel). Wirft nie. */
export async function kapitalCAnfrageVerlorenMelden(z: AngebotZeile): Promise<void> {
  const I = KAPITAL_C_ANFRAGE.intern; const ref = String(z.angebot_ref);
  try {
    const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
    await auftragFuerKunden({
      personId: z.person_id != null ? Number(z.person_id) : null, ref: null, titel: I.verlorenTitel(ref), text: I.verlorenText.join("\n"),
      dringend: true, anBetreiber: true, schluessel: `global:${ref}:kapital-anfrage-verloren`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link: I.link(ref),
    });
  } catch (e) { console.error(`[FIAON-KAPITAL-C] ${ref}: Aufgabe „Prüfung vor dem Auftrag verloren“:`, e); }
}

/**
 * E-550: VOR dem allgemeinen Ablauf (globalAngebotLauf, stündlich) — wartet eine Anfrage über gueltig_bis hinaus auf unsere Entscheidung
 * (Justin entscheidet nach dem zugesagten Werktag), hält dieser Schritt gueltig_bis auf heute: Das Angebot läuft nicht ab, bis entschieden
 * ist; „Freigeben“ setzt danach mindestens Freigabetag + 7 Tage. Genaue Prüfung je Zeile (kapitalCAnfrageWartet); beim ersten Mal ein Satz
 * im Verlauf (Marke gueltigGehaltenAb). Der Ablauf selbst bleibt unverändert.
 */
export async function kapitalCAnfrageGueltigHalten(heute: string): Promise<number> {
  // Auch „abgelaufen“: Fehlte dieser Schritt je einmal (Fehler beim Laden), heilt der nächste Lauf eine wartende Anfrage wieder auf „offen“.
  // Nachbesserung (Gegenprüfung Code): (1) Schon in SQL nur UNENTSCHIEDENE Anfragen — freigegebene, nie unterschriebene Angebote bleiben
  // „abgelaufen“ und trügen sonst für immer „pruefAnfrage“: ab hundert solcher Zeilen stünde eine neue wartende Anfrage nicht mehr im LIMIT.
  // (2) „gültig bis“ = MORGEN (gewählt wird ab „gültig bis“ ≤ heute): So ist eine wartende Anfrage auch zwischen Mitternacht und dem
  // nächsten Lauf nie „abgelaufen“ — kein Leser mit „gültig_bis >= heute“ (Konfigurator) hält sie in dieser Stunde für vorbei.
  const morgen = plusTageIso(heute, 1);
  const zeilen = (await sqlPool`
    SELECT id, schalter, gueltig_bis, status FROM fiaon_global_angebote
     WHERE status IN ('offen', 'abgelaufen') AND fassung LIKE 'IA-KAPITAL-%-C' AND gueltig_bis <= ${heute}::date AND strpos(COALESCE(schalter::text, ''), 'pruefAnfrage') > 0
       AND ${unentschiedenSql()}
     ORDER BY id LIMIT 100`) as any[];
  let n = 0;
  for (const r of zeilen) {
    try {
      if (!kapitalCAnfrageWartet(r.schalter)) continue;
      const [x] = (await sqlPool`UPDATE fiaon_global_angebote SET status = 'offen', gueltig_bis = ${morgen}::date, updated_at = NOW() WHERE id = ${r.id} AND status IN ('offen', 'abgelaufen') AND gueltig_bis <= ${heute}::date RETURNING id`) as any[];
      if (!x) continue;
      n++;
      if (String(r.status) === "abgelaufen") await verlaufAngebot(Number(r.id), "System", "Wieder offen — die Anfrage wartet noch auf die Entscheidung (der Ablauf hatte sie zu früh geschlossen).").catch(() => {});
      if (await anfrageMarke(Number(r.id), "gueltigGehaltenAb", heute)) {
        await verlaufAngebot(Number(r.id), "System", `„Gültig bis“ (${kapitalTag(isoTag(r.gueltig_bis))}) wird gehalten, solange die Anfrage auf die Entscheidung wartet — das Angebot läuft bis dahin nicht ab.`).catch(() => {});
      }
    } catch (e) { console.error(`[FIAON-KAPITAL-C] ${r.id}: gültig halten:`, e); }
  }
  return n;
}
