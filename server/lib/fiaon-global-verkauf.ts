// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DER VERKAUFSMOTOR: ANGEBOT AUS DEM KONFIGURATOR (Register E-509, 12.11.2026)
//
// Regeln, Preise und Texte: shared/fiaon-global-verkauf.ts. Der Vertrag selbst bleibt der bestehende Vertragsmotor
// (Kapital-Angebot Fassung C): Diese Datei ruft kapitalCAnlegen mit denselben Parametern, mit denen seit E-505 jedes
// Angebot von Hand entstand — nur ohne Hand.
//
// ── DER WEG ───────────────────────────────────────────────────────────────
//   GET  /api/fiaon/global/verkauf        → Einstellung für die Seite (an/aus FÜR DIESEN AUFRUFER, Kurs) + Zeit-Siegel
//   POST /api/fiaon/global/verkauf/start  → geprüfte Eingabe → Weiche (verkaufWeg):
//        abschluss  Angebot anlegen → signierter Link (die Seite öffnet ihn sofort) + Mail mit dem Link an den Kunden
//                   + Mail und Aufgabe an Justin
//        sonst      Anfrage über den bestehenden Weg (globalAnfrageAnnehmen: Cockpit, Lead-Dossier, Aufgabe)
//        E-700 (01.01.2027): Schickt der Browser die Klick-Kennung einer Anzeige mit (Feld „kampagne“), hängt sie danach am
//        Angebot (Art „angebot“, Bezug = Angebotsnummer) oder an der Anfrage (Art „anfrage“) — dieselbe Tabelle und dieselbe
//        Prüfung wie beim gebuchten Gespräch (server/lib/fiaon-werbung.ts). Das läuft nebenher und hält den Start nie auf.
//
// ── SCHUTZ ────────────────────────────────────────────────────────────────
//   · Honigtopf („falle“): Wer das unsichtbare Feld füllt, bekommt ein freundliches Ja und nichts geschieht.
//   · Zeit-Siegel: Die Seite holt beim Laden ein signiertes Siegel; ein Absenden früher als vier Sekunden danach oder mit
//     einem fremden oder alten Siegel wird abgewiesen.
//   · Mengen: je Anschluss vier Versuche in fünfzehn Minuten und zwölf am Tag, je Adresse einer in der Minute; am Tag
//     höchstens `tagesGrenze` neue Angebote — darüber nimmt der Konfigurator Anfragen an.
//   · Eine Adresse, ein offenes Angebot: Gibt es zu einer E-Mail-Adresse schon ein offenes Angebot, geht der Link NUR per
//     E-Mail an diese Adresse — nie auf den Bildschirm dessen, der die Adresse eintippt (sonst läse ein Fremder Name und
//     Anschrift eines anderen).
//   · Notschalter: Ohne vollständige Einstellung (GLOBAL_VERKAUF) entsteht kein Angebot.
//   · Probebetrieb („nurLeitung“: true): Nur ein angemeldeter Chefbüro-Browser schließt selbst ab. Jeder andere Besucher
//     schickt eine Anfrage über den persönlichen Weg — mit demselben freundlichen Schlusstext wie beim Notschalter; die
//     Seite bekommt für ihn „an“: false und verspricht nirgends ein Angebot, das sich sofort öffnet. Justin liest in der
//     Meldung Rahmen und Schwerpunkte. Ohne den Schlüssel gilt alles wie zuvor.
//
// ── EINSTELLUNG (Umgebung, nie im öffentlichen Repo) ──────────────────────
//   GLOBAL_VERKAUF = JSON { "an": true, "buerginRegister": "…", "buerginAktiv": false, "buerginStandAm": "JJJJ-MM-TT",
//                           "kursUsdJeEur": 1.1165, "kursDatum": "JJJJ-MM-TT", "team": [ … ], "tagesGrenze": 25,
//                           "selbstMaxUsd": 950000, "nurLeitung": true }   („nurLeitung“ ist freiwillig, Vorgabe false)
//   Name, Anschrift und Vertretung der Bürgin stehen wie bei jedem Angebot in BUERGIN_VORGABE; die Registernummer kommt
//   aus der Einstellung. Ein Registerstand, der älter als sieben Tage ist, steht nicht mit Datum im Vertrag (der Satz
//   „derzeit als inaktiv geführt“ bleibt, bis buerginAktiv auf true steht).
//
// ── LEITPLANKE (12.11.2026) ───────────────────────────────────────────────
//   Nichts, was diese Datei ÖFFENTLICH ausgibt (Antwort an die Seite, Mail mit dem Link VOR dem Öffnen des Angebots),
//   nennt die Bürgschaft oder den Registerstand der Bürgin — beides steht nur im Angebot selbst (Vertrag der Fassung C).
//   Den öffentlichen Mustervertrag im Wortlaut gibt es deshalb nicht mehr; /business/mustervertrag zeigt den Aufbau des
//   Vertrags in Stichpunkten (VERKAUF_TEXTE.vertrag).
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { berlinToday } from "./fiaon-time";
import { absoluteUrl } from "../fiaon-base-url";
import { kampagneLesen, kampagneSpeichern, type Kampagne } from "./fiaon-werbung";
import { angebotGeheimFingerabdruck, angebotTokenErzeugen, angebotKundenPfad, verlaufAngebot, ensureAngebotTabellen } from "./fiaon-global-angebot";
import { BUERGIN_VORGABE } from "@shared/fiaon-global-angebot";
import { kapitalTeamAus, type KapitalBuergin } from "@shared/fiaon-global-angebot-kapital";
import {
  kapitalCEur, kapitalCUsd,
  // E-540: Prüfvorbehalt — ein eingereichter Auftrag zählt in der Doppelsuche, ein abgelehnter oder verfallener sperrt den Selbstabschluss.
  kapitalCPruefungAus, kapitalCBerlinTag, kapitalCBerlinZeit, kapitalCTagLang, kapitalCAnrede, kapitalCName, KAPITAL_C_PRUEFUNG, KAPITAL_C_BINDUNG_TAGE, type KapitalCPruefung,
} from "@shared/fiaon-global-angebot-kapital-c";
import { privatpersonPlatzhalter } from "@shared/fiaon-global-lead";
// E-550 (07.12.2026): nach einer abgelehnten Anfrage (Prüfung vor dem Auftrag) kein Selbstabschluss — wie nach E-540.
import { kapitalCAnfrageAus } from "@shared/fiaon-global-angebot-kapital-c-anfrage";
import {
  VERKAUF_KURS_VORGABE, VERKAUF_RAHMEN, VERKAUF_GUELTIG_TAGE, VERKAUF_TEXTE, VERKAUF_PREISE,
  verkaufEingabeLesen, verkaufWeg, verkaufAngebotParameter, verkaufMeldungZeilen, verkaufPreis, verkaufUsd, verkaufEur,
  type VerkaufEinstellung, type VerkaufEingabe, type VerkaufWeg,
} from "@shared/fiaon-global-verkauf";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
export const VERKAUF_WER = "Konfigurator (Selbstabschluss)";
const CHEF_LINK = "/chef/s/global-auftraege?reiter=angebote";

// ═══════════════════════════════════════════════════════════════════════════
// EINSTELLUNG
// ═══════════════════════════════════════════════════════════════════════════
export interface VerkaufEinstellungServer extends VerkaufEinstellung { buergin: KapitalBuergin | null; grundAus: string | null }

/** Die Einstellung aus der Umgebung — rein (der Prüfstand gibt den Text und das Datum hinein). */
export function verkaufEinstellungAus(roh: string | undefined | null, heute: string = berlinToday()): VerkaufEinstellungServer {
  let o: Record<string, unknown> = {};
  try { const x = JSON.parse(String(roh ?? "")); if (x && typeof x === "object") o = x as Record<string, unknown>; } catch { /* leer = aus */ }
  const kurs = Number(o.kursUsdJeEur);
  const kursUsdJeEur = Number.isFinite(kurs) && kurs >= 0.5 && kurs <= 2.5 ? kurs : VERKAUF_KURS_VORGABE.kursUsdJeEur;
  const kursDatum = ISO.test(String(o.kursDatum ?? "")) && Number.isFinite(kurs) ? String(o.kursDatum) : VERKAUF_KURS_VORGABE.kursDatum;
  const register = String(o.buerginRegister ?? "").replace(/[^A-Za-z0-9 .\-/]/g, "").trim().slice(0, 40);
  const standRoh = ISO.test(String(o.buerginStandAm ?? "")) ? String(o.buerginStandAm) : "";
  // Ein alter Stand wäre im Vertrag eine falsche Zeitangabe — dann lieber der Satz ohne Datum.
  const alterTage = standRoh ? Math.round((Date.parse(`${heute}T12:00:00Z`) - Date.parse(`${standRoh}T12:00:00Z`)) / 864e5) : Infinity;
  const buerginStandAm = alterTage >= 0 && alterTage <= 7 ? standRoh : "";
  const grenze = Math.round(Number(o.tagesGrenze));
  const max = Math.round(Number(o.selbstMaxUsd));
  const buergin: KapitalBuergin | null = register ? {
    name: BUERGIN_VORGABE.name, bundesstaat: String(BUERGIN_VORGABE.bundesstaat ?? ""), anschrift: String(BUERGIN_VORGABE.anschrift ?? ""),
    registernummer: register, vertreter: String(BUERGIN_VORGABE.vertreter ?? ""), funktion: String(BUERGIN_VORGABE.funktion ?? ""),
  } : null;
  const grundAus = o.an !== true ? "Schalter aus" : !buergin ? "Registernummer der Bürgin fehlt" : null;
  return {
    an: grundAus === null,
    // Nur das echte true zählt (wie bei „an“): Ein Tippfehler darf den Probebetrieb nicht still einschalten oder aufheben.
    nurLeitung: o.nurLeitung === true,
    kursUsdJeEur, kursDatum,
    buerginAktiv: o.buerginAktiv === true,
    buerginStandAm,
    team: kapitalTeamAus(o.team, []),
    tagesGrenze: Number.isFinite(grenze) && grenze >= 1 && grenze <= 500 ? grenze : 25,
    selbstMaxUsd: Number.isFinite(max) && max >= VERKAUF_RAHMEN.minUsd + VERKAUF_RAHMEN.schrittUsd && max <= VERKAUF_RAHMEN.selbstMaxUsd ? max : VERKAUF_RAHMEN.selbstMaxUsd,
    buergin, grundAus,
  };
}
export function verkaufEinstellung(): VerkaufEinstellungServer {
  return verkaufEinstellungAus(process.env.GLOBAL_VERKAUF);
}

/** Der Grund in der Meldung an Justin, wenn ein Besucher im Probebetrieb den Konfigurator abschickt — nie Kundentext. */
export const VERKAUF_GRUND_PROBE = "Probebetrieb: Selbstabschluss noch nicht für alle freigegeben";
/**
 * Entstünde für DIESEN Aufrufer ein Angebot? null = ja; sonst der Grund (für die Meldung an Justin). Rein — Seite, Weiche und
 * Prüfstand lesen dieselbe Funktion: Schalter und Einstellung, dann der Probebetrieb (nur die Leitung), dann — wenn ein
 * Rahmen genannt ist — der Deckel. Die Tagesgrenze braucht die Datenbank und steht deshalb in verkaufStarten.
 */
export function verkaufSperrGrund(est: Pick<VerkaufEinstellungServer, "grundAus" | "nurLeitung" | "selbstMaxUsd">, leitung: boolean, usd?: number): string | null {
  if (est.grundAus) return est.grundAus;
  if (est.nurLeitung && !leitung) return VERKAUF_GRUND_PROBE;
  if (usd !== undefined && usd > est.selbstMaxUsd) return "Rahmen über dem Deckel des Selbstabschlusses";
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════
// ZEIT-SIEGEL UND BREMSEN
// ═══════════════════════════════════════════════════════════════════════════
export const SIEGEL_MIN_MS = 4_000;
export const SIEGEL_MAX_MS = 6 * 3_600_000;
export function verkaufSiegel(jetzt: number = Date.now()): string {
  return `${jetzt}.${angebotGeheimFingerabdruck("verkauf-siegel", String(jetzt)).slice(0, 32)}`;
}
export function verkaufSiegelPruefen(siegel: unknown, jetzt: number = Date.now()): "gut" | "ungueltig" | "zu_schnell" | "alt" {
  const m = String(siegel ?? "").match(/^(\d{10,16})\.([0-9a-f]{32})$/);
  if (!m) return "ungueltig";
  if (angebotGeheimFingerabdruck("verkauf-siegel", m[1]).slice(0, 32) !== m[2]) return "ungueltig";
  const alter = jetzt - Number(m[1]);
  if (alter < SIEGEL_MIN_MS) return "zu_schnell";
  if (alter > SIEGEL_MAX_MS) return "alt";
  return "gut";
}

const jeIp = new Map<string, number[]>();
const jeMail = new Map<string, number>();
/** Je Anschluss vier Versuche in fünfzehn Minuten und zwölf am Tag; je Adresse einer in der Minute. */
export function verkaufZuViel(ip: string, email: string, jetzt: number = Date.now()): boolean {
  const liste = (jeIp.get(ip) ?? []).filter((z) => jetzt - z < 86_400_000);
  if (liste.filter((z) => jetzt - z < 15 * 60_000).length >= 4 || liste.length >= 12) { jeIp.set(ip, liste); return true; }
  if (jetzt - (jeMail.get(email) ?? 0) < 60_000) return true;
  liste.push(jetzt); jeIp.set(ip, liste); jeMail.set(email, jetzt);
  if (jeIp.size > 5000) for (const [k, v] of Array.from(jeIp.entries())) if (!v.some((z) => jetzt - z < 86_400_000)) jeIp.delete(k);
  if (jeMail.size > 5000) for (const [k, v] of Array.from(jeMail.entries())) if (jetzt - v > 60_000) jeMail.delete(k);
  return false;
}
/** Nur für den Prüfstand: die Bremsen leeren. */
export function verkaufBremsenLeeren(): void { jeIp.clear(); jeMail.clear(); }

// ═══════════════════════════════════════════════════════════════════════════
// WAS DIE SEITE BEIM LADEN BEKOMMT
// ═══════════════════════════════════════════════════════════════════════════
export function verkaufSeitenSicht(leitung: boolean = false, e: VerkaufEinstellungServer = verkaufEinstellung()): Record<string, unknown> {
  return {
    ok: true,
    // Die Seite zeigt den Konfigurator immer; „an“ sagt nur, ob für DIESEN Aufrufer am Ende ein Angebot entsteht (true) oder
    // eine Anfrage (false: Notschalter — oder Probebetrieb und der Aufruf kommt nicht aus einem Chefbüro-Browser). Die Seite
    // wählt danach ihre Sätze; mehr erfährt sie nicht (kein „nurLeitung“, kein Grund, nichts zur Bürgin).
    an: verkaufSperrGrund(e, leitung) === null,
    kursUsdJeEur: e.kursUsdJeEur, kursDatum: e.kursDatum,
    selbstMaxUsd: e.selbstMaxUsd,
    siegel: verkaufSiegel(),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// STARTEN
// ═══════════════════════════════════════════════════════════════════════════
/** `kampagne` (E-700): die Klick-Kennung der Anzeige — setzt nur verkaufStarten, geprüft und gekürzt (verkaufKampagneLesen). */
export interface VerkaufKontext { ip: string; userAgent: string; leitung?: boolean; kampagne?: Kampagne | null }
export type Antwort = { status: number; body: Record<string, unknown> };
const fehler = (status: number, error: string, extra: Record<string, unknown> = {}): Antwort => ({ status, body: { ok: false, error, ...extra } });

// ── E-700 (01.01.2027): DIE KLICK-KENNUNG DER ANZEIGE AM HONORARRECHNER ─────────────────────────────────────────────────────
// Der Rechner schickt sie seit E-191 mit (Feld „kampagne“), gelesen hat sie hier niemand: Jede Prüfung aus einer Anzeige stand
// ohne Herkunft da. Gespeichert wird nur, was der Browser nach seiner eigenen Regel mitschickt (client/src/lib/werbung.ts,
// „kampagne()“: mit Einwilligung in Marketing aus dem Speicher des Tabs, sonst nur aus dem Arbeitsspeicher der Seite, auf der
// der Klick ankam). Hier kommt keine Regel dazu und keine weg.
/**
 * Was der Rechner als „kampagne“ mitschickt — geprüft und gekürzt mit derselben Funktion wie beim gebuchten Gespräch
 * (kampagneLesen: nur die bekannten Felder, Steuer- und Sonderzeichen weg, feste Längen). Nichts dabei oder nicht lesbar → null.
 * Wirft nie: Ein kaputtes Feld darf den Start der Prüfung nicht abbrechen.
 */
export function verkaufKampagneLesen(roh: unknown): Kampagne | null {
  try { return kampagneLesen(roh); }
  catch (x) { console.error("[FIAON-VERKAUF] Klick-Kennung nicht lesbar:", String(x).slice(0, 200)); return null; }
}
/**
 * Hängt die Klick-Kennung an das Angebot (Bezug = Angebotsnummer) oder an die Anfrage (Bezug = Nummer der Anfrage, wie beim
 * Rückruf-Wunsch). Läuft nebenher: nichts wartet darauf, und ein Fehler steht nur im Protokoll. `speichern` tauscht nur der Prüfstand.
 */
export function verkaufZuordnungMerken(art: "angebot" | "anfrage", bezug: string | number | null | undefined, kontext: VerkaufKontext, speichern: typeof kampagneSpeichern = kampagneSpeichern): void {
  if (!kontext.kampagne || bezug == null || bezug === "") return;
  try {
    void speichern(art, bezug, kontext.kampagne).catch((x) => console.error(`[FIAON-VERKAUF] Klick-Kennung zu ${art} ${bezug} nicht gespeichert:`, String(x).slice(0, 200)));
  } catch (x) { console.error(`[FIAON-VERKAUF] Klick-Kennung zu ${art} ${bezug} nicht gespeichert:`, String(x).slice(0, 200)); }
}

/** Wie viele Angebote hat der Konfigurator heute (Berliner Tag) schon angelegt? */
async function heuteAngelegt(): Promise<number> {
  const [r] = (await sqlPool`
    SELECT COUNT(*)::int AS n FROM fiaon_global_angebote
     WHERE erstellt_von = ${VERKAUF_WER} AND (created_at AT TIME ZONE 'Europe/Berlin')::date = ${berlinToday()}::date`) as any[];
  return Number(r?.n ?? 0);
}

/** Was verkaufStarten nach der Weiche ruft — als Werkbank, damit der Prüfstand die Weiche ohne Datenbank und Mail durchspielt. */
export interface VerkaufWerk {
  einstellung: () => VerkaufEinstellungServer;
  /** Wie viele Angebote der Konfigurator heute schon angelegt hat (legt die Tabellen an, falls sie fehlen). */
  heuteAngelegt: () => Promise<number>;
  /**
   * E-553 (Gegenprüfung): Besteht zu dieser Adresse schon etwas — offenes Angebot, eingereichter, angenommener oder abgelehnter/verfallener
   * Auftrag, eine Global-Akte? Dann die fertige Antwort (Link per Mail, „Auftrag liegt vor“ oder persönlicher Weg mit dem Grund für Justin),
   * sonst null. Läuft VOR Notschalter, Probebetrieb, Deckel und Tagesgrenze — sonst bekäme Justin bei erreichter Grenze „bitte von Hand
   * anlegen“, ohne vom laufenden oder abgelehnten Auftrag zu erfahren.
   */
  vorhanden: (e: VerkaufEingabe, est: VerkaufEinstellungServer, kontext: VerkaufKontext) => Promise<Antwort | null>;
  angebot: (e: VerkaufEingabe, est: VerkaufEinstellungServer & { buergin: KapitalBuergin }, kontext: VerkaufKontext) => Promise<Antwort>;
  anfrage: (e: VerkaufEingabe, weg: VerkaufWeg, est: VerkaufEinstellungServer, kontext: VerkaufKontext, grundAus: string | null) => Promise<Antwort>;
  /**
   * E-580 (17.12.2026): Steht zu Adresse oder Nummer „Nicht mehr kontaktieren“? Dann die Sperre (für den Hinweis an Justin), sonst null.
   * Freiwillig in der Werkbank (ältere Prüfstände kennen sie nicht) — WERK hat sie immer.
   */
  gesperrt?: (e: VerkaufEingabe) => Promise<{ id: number; satz: string } | null>;
  /** E-580: der Hinweis an Justin statt eines Angebots (Aufgabe im Chefbüro + kurze Mail). Wirft nie in die Antwort. */
  gesperrtMelden?: (e: VerkaufEingabe, sperre: { id: number; satz: string }, kontext: VerkaufKontext) => Promise<void>;
}
const WERK: VerkaufWerk = {
  einstellung: verkaufEinstellung,
  heuteAngelegt: async () => { await ensureAngebotTabellen(); return heuteAngelegt(); },
  vorhanden: async (e, est, kontext) => { await ensureAngebotTabellen(); return verkaufVorhanden(e, est, kontext); },
  angebot: (e, est, kontext) => verkaufAngebot(e, est, kontext),
  anfrage: (e, weg, est, kontext, grundAus) => verkaufAnfrage(e, weg, est, kontext, grundAus),
  gesperrt: async (e) => {
    const { kontaktSperreFinden } = await import("./fiaon-kontakt-sperre");
    return kontaktSperreFinden({ email: e.email, telefon: e.telefon });
  },
  gesperrtMelden: (e, sperre, kontext) => verkaufGesperrtMelden(e, sperre, kontext),
};

export async function verkaufStarten(body: any, kontext: VerkaufKontext, werk: VerkaufWerk = WERK): Promise<Antwort> {
  const en = String(body?.sprache ?? "").toLowerCase().startsWith("en");
  const T = VERKAUF_TEXTE[en ? "en" : "de"].konfig;
  // Honigtopf: freundliches Ja, nichts geschieht.
  if (String(body?.falle ?? "").trim()) return { status: 200, body: { ok: true, art: "anfrage", weg: "vorhaben", danke: T.wege.vorhaben.danke } };
  const p = verkaufEingabeLesen(body);
  if (!p.ok) return fehler(400, en ? p.errorEn : p.error, { feld: p.feld });
  const e = p.eingabe;
  const siegel = verkaufSiegelPruefen(body?.siegel);
  if (siegel !== "gut") return fehler(siegel === "alt" ? 409 : 400, T.fehler.netz, { code: siegel === "alt" ? "SIEGEL_ALT" : "SIEGEL" });
  if (verkaufZuViel(kontext.ip, e.email)) return fehler(429, T.fehler.zuViel);

  // ── E-580 (17.12.2026): „NICHT MEHR KONTAKTIEREN“ ZU DIESER ADRESSE ODER NUMMER ─────────────────────────────────────────
  // Kein Angebot und auch keine Anfrage (die brächte ihn zurück ins Cockpit, in den Lead-Takt und zu Mara) — stattdessen ein
  // Hinweis an Justin (Aufgabe + kurze Mail). Der Besucher liest nur einen neutralen Dank, nichts über die Sperre und kein
  // Versprechen („Ihr Angebot erhalten Sie per E-Mail“ wäre hier unwahr). Lässt sich die Sperre nicht lesen, läuft alles wie
  // bisher — jedes Angebot aus dem Rechner trägt ohnehin den Prüfvorbehalt (Justin nimmt an oder lehnt ab).
  const sperre = werk.gesperrt ? await werk.gesperrt(e).catch((x) => { console.error("[FIAON-VERKAUF] Kontakt-Sperre nicht lesbar:", x); return null; }) : null;
  if (sperre) {
    if (werk.gesperrtMelden) void werk.gesperrtMelden(e, sperre, kontext).catch((x) => console.error("[FIAON-VERKAUF] Hinweis zur Kontakt-Sperre:", x));
    const { HONORARRECHNER_DANKE_NEUTRAL } = await import("@shared/fiaon-kontakt-sperre");
    return { status: 200, body: { ok: true, art: "anfrage", weg: verkaufWeg(e), titel: T.persoenlich.titel, danke: HONORARRECHNER_DANKE_NEUTRAL[e.sprache], aus: true } };
  }
  // Die Leitung darf den Motor selbst durchspielen (Justin will jeden Klickweg selbst gehen) — das Angebot trägt dann den Vermerk
  // „aus einem Chefbüro-Browser“ im Verlauf und in der Meldung, damit ein Probelauf als solcher erkennbar bleibt. Im
  // Probebetrieb („nurLeitung“) ist sie die Einzige, für die ein Angebot entsteht (verkaufSperrGrund).

  // E-700: Die Klick-Kennung der Anzeige reist ab hier im Kontext mit — zu jeder Stelle, an der ein Angebot oder eine Anfrage entsteht
  // (verkaufAngebot, verkaufAnfrage; auch über verkaufVorhanden). Honigtopf, Bremsen und Kontakt-Sperre oben bekommen sie nicht.
  const mit: VerkaufKontext = { ...kontext, kampagne: verkaufKampagneLesen(body?.kampagne) };
  const est = werk.einstellung();
  const weg = verkaufWeg(e);
  if (weg === "abschluss") {
    // E-553 (Gegenprüfung): zuerst, was zu dieser Adresse schon besteht — dann erst Sperrgründe und Tagesgrenze.
    const schon = await werk.vorhanden(e, est, mit);
    if (schon) return schon;
    let grundAus = verkaufSperrGrund(est, kontext.leitung === true, e.usd);
    if (!grundAus && (await werk.heuteAngelegt()) >= est.tagesGrenze) grundAus = `Tagesgrenze ${est.tagesGrenze} erreicht`;
    if (!grundAus && est.buergin) return werk.angebot(e, est as VerkaufEinstellungServer & { buergin: KapitalBuergin }, mit);
    // Notschalter, Probebetrieb oder Grenze: die Anfrage kommt an, das Angebot erstellen wir persönlich.
    const r = await werk.anfrage(e, weg, est, mit, grundAus ?? "aus");
    return { status: 200, body: { ...r.body, titel: T.persoenlich.titel, danke: T.fehler.aus, aus: true } };
  }
  return werk.anfrage(e, weg, est, mit, null);
}

/**
 * Was zu dieser Adresse schon besteht (E-553: aus verkaufAngebot vorgezogen, läuft vor allen Sperrgründen). Reihenfolge: eingereichter
 * Auftrag → offenes Angebot → angenommener Auftrag oder Global-Akte → abgelehnter/verfallener Prüf-Auftrag. null = nichts davon.
 */
async function verkaufVorhanden(e: VerkaufEingabe, est: VerkaufEinstellungServer, kontext: VerkaufKontext): Promise<Antwort | null> {
  const T = VERKAUF_TEXTE[e.sprache].konfig;
  // E-578 (17.12.2026): Die Suche selbst steht in verkaufAdresseLage (darunter) — dieselben Sperren gelten für den Knopf „Persönliches
  // Angebot erstellen“ im Office (server/lib/fiaon-global-angebot-office.ts). Vorher → nachher: vier Abfragen hier → eine reine Lesung
  // dort; was der Honorarrechner danach tut (Mail, Verlauf, persönlicher Weg mit Grund), ist unverändert.
  const lage = await verkaufAdresseLage(e.email);
  if (!lage) return null;
  // E-540: Ein Auftrag zur Prüfung (eingereicht, Prüfvorbehalt) zählt wie ein offenes Angebot — es entsteht nie ein zweites; er geht vor.
  const offen = lage.art === "eingereicht" || lage.art === "offen" ? lage.zeile : null;
  if (offen && String(offen.status) === "eingereicht") return verkaufAuftragLiegtVor(e, offen, kontext);
  if (offen) {
    // Nie auf den Bildschirm: Wer die Adresse eintippt, ist vielleicht nicht ihr Inhaber. Der Link geht per E-Mail an sie.
    const bis = offen.gueltig_bis instanceof Date ? berlinToday(offen.gueltig_bis) : String(offen.gueltig_bis).slice(0, 10);
    const link = absoluteUrl(angebotKundenPfad(angebotTokenErzeugen(String(offen.angebot_ref), bis)));
    // E-553: Die Mail beschreibt den Weg des BESTEHENDEN Angebots — mit oder ohne Prüfvorbehalt (ältere Angebote von Hand tragen ihn nicht).
    const pruefOffen = alsObjekt(offen.parameter).pruefVorbehalt === true;
    void verkaufKundenMail(e, String(offen.angebot_ref), link, bis, true, pruefOffen).catch((x) => console.error(`[FIAON-VERKAUF] ${offen.angebot_ref}: Mail mit Link:`, x));
    await verlaufAngebot(Number(offen.id), VERKAUF_WER, `Konfigurator erneut abgeschickt (${verkaufUsd(e.usd)}) — Link per E-Mail an die Adresse des Angebots`, { ip: kontext.ip });
    return { status: 200, body: { ok: true, art: "mail", titel: T.mailGesendet.titel, text: T.mailGesendet.text } };
  }
  // E-553 (Gegenprüfung): Zu dieser Adresse besteht schon ein angenommener Auftrag (jede Fassung) oder eine Global-Akte — kein zweites
  // Angebot auf den Bildschirm (sonst zweite Akte, zweite Bestellung, zweite Rechnung), sondern der persönliche Weg mit dem Grund für Justin.
  // Nicht verkaufAuftragLiegtVor: dessen Satz „wir prüfen ihn persönlich“ passt nicht zu einem angenommenen Auftrag.
  if (lage.art === "angenommen" || lage.art === "akte") {
    const was = lage.art === "angenommen" ? `der angenommene Auftrag ${lage.ref}` : `die Global-Akte ${lage.ref}`;
    const r = await verkaufAnfrage(e, "abschluss", est, kontext, `zu dieser Adresse besteht schon ${was} — erst klären, ob es ein zweites Angebot geben soll`);
    return { status: 200, body: { ...r.body, titel: T.persoenlich.titel, danke: T.fehler.aus, aus: true } };
  }
  // E-540/E-550: abgelehnt, verfallen oder nach der Prüfung vor dem Auftrag geschlossen — der persönliche Weg mit dem Grund für Justin.
  if (lage.art !== "geprueft") return null;
  const r = await verkaufAnfrage(e, "abschluss", est, kontext, `zu dieser Adresse ${verkaufGeprueftSatz(lage)} — erst entscheiden, ob es ein neues Angebot gibt`);
  return { status: 200, body: { ...r.body, titel: T.persoenlich.titel, danke: T.fehler.aus, aus: true } };
}

/**
 * E-578 (17.12.2026): Was zu einer E-Mail-Adresse schon besteht — NUR Lesen (keine Mail, kein Verlauf), damit Honorarrechner
 * (verkaufVorhanden) und der Office-Knopf (fiaon-global-angebot-office.ts) dieselben Sperren haben. Reihenfolge wie seit E-553:
 * eingereichter Auftrag → offenes Angebot (gültig) → angenommener Auftrag (jede Fassung) → Global-Akte → abgelehnter, verfallener oder
 * nach der Prüfung vor dem Auftrag geschlossener Kapital-Auftrag. null = nichts davon. `email` klein geschrieben.
 */
export interface VerkaufAdresseZeile { id: unknown; angebot_ref: unknown; gueltig_bis: unknown; status: unknown; kunde: unknown; schalter: unknown; parameter: unknown }
export type VerkaufAdresseLage =
  | { art: "eingereicht"; zeile: VerkaufAdresseZeile; ref: string; gueltigBis: string }
  | { art: "offen"; zeile: VerkaufAdresseZeile; ref: string; gueltigBis: string }
  | { art: "angenommen"; ref: string }
  | { art: "akte"; ref: string }
  | { art: "geprueft"; ref: string; verfallen: boolean; anfrage: { abgelehnt: boolean } | null };
export async function verkaufAdresseLage(emailRoh: string, heute: string = berlinToday()): Promise<VerkaufAdresseLage | null> {
  const email = String(emailRoh ?? "").trim().toLowerCase();
  if (!email) return null;
  const [offen] = (await sqlPool`
    SELECT id, angebot_ref, gueltig_bis, status, kunde, schalter, parameter FROM fiaon_global_angebote
     WHERE ((status = 'offen' AND gueltig_bis >= ${heute}::date) OR status = 'eingereicht') AND fassung LIKE 'IA-KAPITAL-%-C' AND lower(kunde->>'email') = ${email}
     ORDER BY (status = 'eingereicht') DESC, id DESC LIMIT 1`) as any[];
  if (offen) {
    const gueltigBis = offen.gueltig_bis instanceof Date ? berlinToday(offen.gueltig_bis) : String(offen.gueltig_bis).slice(0, 10);
    return { art: String(offen.status) === "eingereicht" ? "eingereicht" : "offen", zeile: offen, ref: String(offen.angebot_ref), gueltigBis };
  }
  const [angenommen] = (await sqlPool`
    SELECT angebot_ref FROM fiaon_global_angebote
     WHERE status = 'angenommen' AND lower(kunde->>'email') = ${email}
     ORDER BY id DESC LIMIT 1`) as any[];
  if (angenommen) return { art: "angenommen", ref: String(angenommen.angebot_ref) };
  try {
    const [a] = (await sqlPool`
      SELECT ref FROM fiaon_global_auftraege
       WHERE status <> 'storniert' AND lower(COALESCE(email, ansprechpartner->>'email', '')) = ${email}
       ORDER BY id DESC LIMIT 1`) as any[];
    if (a) return { art: "akte", ref: String(a.ref) };
  } catch (x) { console.error("[FIAON-VERKAUF] Suche nach einer Global-Akte zur Adresse:", x); }
  // E-540 (Kritik): Wurde zu dieser Adresse ein Prüf-Auftrag abgelehnt oder ist er verfallen, gibt es keinen Selbstabschluss — der
  // persönliche Weg mit dem Grund für Justin. Der Bildschirm sagt dasselbe wie beim Notschalter (nichts über die Prüfung).
  // E-550 (Justin 07.12.2026): ebenso nach einer Anfrage (Prüfung vor dem Auftrag), deren Angebot geschlossen ist — sonst umginge ein
  // abgelehnter Kunde die Prüfung über den Konfigurator (ein neues Angebot ohne Prüfung).
  const [geprueft] = (await sqlPool`
    SELECT angebot_ref, schalter FROM fiaon_global_angebote
     WHERE status = 'zurueckgezogen' AND fassung LIKE 'IA-KAPITAL-%-C' AND lower(kunde->>'email') = ${email} AND (strpos(schalter::text, 'pruefung') > 0 OR strpos(schalter::text, 'pruefAnfrage') > 0)
     ORDER BY id DESC LIMIT 1`) as any[];
  if (geprueft) {
    const verfallen = kapitalCPruefungAus(alsObjekt(geprueft.schalter))?.ergebnis === "verfallen";
    const anfrage = !kapitalCPruefungAus(alsObjekt(geprueft.schalter)) ? kapitalCAnfrageAus(geprueft.schalter) : null;
    return { art: "geprueft", ref: String(geprueft.angebot_ref), verfallen, anfrage: anfrage ? { abgelehnt: !!anfrage.abgelehnt } : null };
  }
  return null;
}
/** E-578: der Grund für Justin nach einer Prüfung (Wortlaut wie seit E-540/E-550) — Honorarrechner und Office lesen denselben Satz. */
export function verkaufGeprueftSatz(l: { ref: string; verfallen: boolean; anfrage: { abgelehnt: boolean } | null }): string {
  return l.verfallen ? `ist der Kapital-Auftrag ${l.ref} verfallen (nicht rechtzeitig angenommen)`
    : l.anfrage ? `wurde die Anfrage zum Kapital-Angebot ${l.ref} nach der Prüfung vor dem Auftrag ${l.anfrage.abgelehnt ? "abgelehnt" : "geschlossen"}`
      : `wurde der Kapital-Auftrag ${l.ref} nach Prüfung abgelehnt`;
}

/**
 * E-580: der Hinweis an Justin, wenn jemand mit „Nicht mehr kontaktieren“ den Honorarrechner abschickt — eine Aufgabe im Chefbüro
 * (ein Schlüssel je Sperre und Tag, kein Doppel) und eine kurze Mail an die Meldungs-Adresse. Keine Mail an den Besucher.
 */
async function verkaufGesperrtMelden(e: VerkaufEingabe, sperre: { id: number; satz: string }, kontext: VerkaufKontext): Promise<void> {
  const name = `${e.vorname} ${e.nachname}`.trim();
  const titel = `Honorarrechner: ${name} — „Nicht mehr kontaktieren“, kein Angebot erstellt`.slice(0, 160);
  const text = [
    `${name} hat den Honorarrechner abgeschickt (${e.interessen.includes("kapital") ? `Kapitalrahmen ${verkaufUsd(e.usd)}` : "ohne Kapital"}).`,
    `Zu dieser Adresse oder Nummer steht „Nicht mehr kontaktieren“: ${sperre.satz}.`,
    "Es ist KEIN Angebot entstanden und keine Anfrage (kein Cockpit, kein Lead-Takt, keine Mail an ihn). Er las nur einen neutralen Dank.",
    "Soll es doch ein Angebot geben: erst die Sperre aufheben (Chefbüro › Global-Aufträge › Kontakt-Sperren, mit Grund), dann das Angebot von Hand anlegen.",
    kontext.leitung ? "Abgeschickt aus einem Chefbüro-Browser." : "",
  ].filter(Boolean).join("\n");
  // Höchstens ein Hinweis je Sperre und Tag: Steht die Aufgabe schon, keine zweite Mail (wer zehnmal abschickt, ist EIN Hinweis).
  const schluessel = `kontaktsperre:honorarrechner:${sperre.id}:${berlinToday()}`;
  const [schon] = (await sqlPool`SELECT 1 AS da FROM fiaon_betreiber_todos WHERE schluessel = ${schluessel} LIMIT 1`.catch(() => [])) as any[];
  if (schon) return;
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  await auftragFuerKunden({
    personId: null, ref: null, titel, text, anBetreiber: true, schluessel,
    bereich: "konten", quelle: "global", autorName: "FIAON Global", link: CHEF_LINK,
  }).catch((x) => console.error("[FIAON-VERKAUF] Aufgabe zur Kontakt-Sperre:", x));
  const { eigeneMailSenden } = await import("./fiaon-brevo");
  const { AUFRUF_MELDUNG_AN, AUFRUF_CHEF_PFAD } = await import("./fiaon-global-angebot-aufrufe");
  const v = await eigeneMailSenden({ an: AUFRUF_MELDUNG_AN, name: "Justin", betreff: titel, text, knoepfe: [{ text: "Chefbüro", url: absoluteUrl(AUFRUF_CHEF_PFAD) }] });
  if (!v.ok) console.warn(`[FIAON-VERKAUF] Hinweis zur Kontakt-Sperre nicht gemailt (${String(v.grund || "unbekannt").slice(0, 160)})`);
}

/** Selbstabschluss: Angebot anlegen (verkaufVorhanden ist vorher gelaufen und hat nichts gefunden). */
async function verkaufAngebot(e: VerkaufEingabe, est: VerkaufEinstellungServer & { buergin: KapitalBuergin }, kontext: VerkaufKontext): Promise<Antwort> {
  const T = VERKAUF_TEXTE[e.sprache].konfig;
  const heute = berlinToday();
  const gueltigBis = new Date(Date.parse(`${heute}T12:00:00Z`) + VERKAUF_GUELTIG_TAGE * 864e5).toISOString().slice(0, 10);
  const { kapitalCAnlegen } = await import("./fiaon-global-angebot-kapital-c");
  // E-553: Die Parameter tragen den Prüfvorbehalt (verkaufAngebotParameter) — kapitalCAnlegen schreibt Parameter und Verlauf-Marke in EINEM INSERT.
  const parameter = verkaufAngebotParameter(e.usd, est);
  const pruef = parameter.pruefVorbehalt === true;
  const erg = await kapitalCAnlegen({
    kunde: { art: "privat", anrede: e.anrede, vorname: e.vorname, nachname: e.nachname, email: e.email, telefon: e.telefon, land: e.land },
    buergin: est.buergin,
    parameter,
    gueltigBis,
  }, VERKAUF_WER);
  if (!erg.ok) {
    console.error(`[FIAON-VERKAUF] Angebot nicht angelegt: ${erg.error}`);
    // Der Kunde soll nie an einer Störung hängen bleiben: Die Anfrage kommt an, das Angebot folgt persönlich.
    const r = await verkaufAnfrage(e, "abschluss", est, kontext, `Anlegen gescheitert: ${erg.error}`);
    return { status: 200, body: { ...r.body, titel: T.persoenlich.titel, danke: T.fehler.aus, aus: true } };
  }
  // E-700: Kam die Prüfung aus einer Anzeige? Die Kennung hängt am Angebot — es trägt später Unterschrift, Rechnung und Zahlung.
  verkaufZuordnungMerken("angebot", erg.ref, kontext);
  const zeilen = verkaufMeldungZeilen(e, "abschluss", est.kursUsdJeEur, pruef);
  await verlaufAngebot(erg.id, VERKAUF_WER, `${kontext.leitung ? "Im Konfigurator aus einem Chefbüro-Browser zusammengestellt (Probelauf?)" : "Vom Kunden im Konfigurator zusammengestellt"}: ${zeilen[1]} ${zeilen[2]}`, { ip: kontext.ip, interessen: e.interessen, sprache: e.sprache, nachricht: e.nachricht || undefined });
  void verkaufKundenMail(e, erg.ref, erg.link, gueltigBis, false, pruef).catch((x) => console.error(`[FIAON-VERKAUF] ${erg.ref}: Mail mit Link:`, x));
  void verkaufMelden(e, "abschluss", est, { ref: erg.ref, link: erg.link, gueltigBis, pruef }, kontext.leitung ? "HINWEIS: aus einem Chefbüro-Browser abgeschickt — vermutlich ein Probelauf." : null).catch((x) => console.error(`[FIAON-VERKAUF] ${erg.ref}: Meldung an Justin:`, x));
  // Der Pfad ist relativ: Die Seite bleibt auf ihrer Adresse (auch lokal und in der Vorschau).
  const pfad = new URL(erg.link).pathname;
  return { status: 200, body: { ok: true, art: "angebot", url: pfad, titel: T.fertig.titel, text: T.fertig.text, knopf: T.fertig.knopf } };
}

/** E-540: jsonb als Objekt — auch wenn die Zeile es als JSON-Text trägt (Falle E-238). */
function alsObjekt(v: unknown): Record<string, unknown> {
  let x = v;
  for (let i = 0; i < 2 && typeof x === "string"; i++) { try { x = JSON.parse(x); } catch { return {}; } }
  return x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {};
}

/**
 * E-540 (Kritik): Zu dieser Adresse liegt ein unterschriebener Auftrag zur Prüfung vor — kein zweites Angebot und kein Link
 * „unterschreiben“. Der Bildschirm sagt dasselbe wie bei einem offenen Angebot (nie den Stand eines Auftrags: wer tippt, ist vielleicht
 * nicht der Inhaber). Die Mail an die Adresse des Auftrags sagt, dass er geprüft wird; Justin bekommt einen Satz in die Prüf-Aufgabe.
 */
async function verkaufAuftragLiegtVor(e: VerkaufEingabe, a: { id: unknown; angebot_ref: unknown; gueltig_bis: unknown; kunde: unknown; schalter: unknown }, kontext: VerkaufKontext): Promise<Antwort> {
  const T = VERKAUF_TEXTE[e.sprache].konfig;
  const ref = String(a.angebot_ref);
  const pr = kapitalCPruefungAus(alsObjekt(a.schalter));
  const kunde = alsObjekt(a.kunde) as { anrede?: "Herr" | "Frau" | ""; vorname?: string; nachname?: string };
  const gueltig = a.gueltig_bis instanceof Date ? berlinToday(a.gueltig_bis) : String(a.gueltig_bis).slice(0, 10);
  const link = absoluteUrl(angebotKundenPfad(angebotTokenErzeugen(ref, gueltig)));
  void verkaufAuftragVorhandenMail(e, kunde, ref, link, pr).catch((x) => console.error(`[FIAON-VERKAUF] ${ref}: Mail „Auftrag liegt vor“:`, x));
  await verlaufAngebot(Number(a.id), VERKAUF_WER, `Konfigurator erneut abgeschickt (${verkaufUsd(e.usd)}) — der Auftrag liegt zur Prüfung vor: kein neues Angebot, Hinweis per E-Mail an die Adresse des Auftrags`, { ip: kontext.ip });
  void verkaufPruefNotiz(e, kunde, ref, pr, kontext).catch((x) => console.error(`[FIAON-VERKAUF] ${ref}: Satz in der Prüf-Aufgabe:`, x));
  return { status: 200, body: { ok: true, art: "mail", titel: T.mailGesendet.titel, text: T.mailGesendet.text } };
}
/** E-540: ein Satz in die Aufgabe „Kapital-Auftrag … prüfen“ (derselbe Schlüssel — hängt an, legt nie eine zweite an). */
async function verkaufPruefNotiz(e: VerkaufEingabe, kunde: { vorname?: string; nachname?: string }, ref: string, pr: KapitalCPruefung | null, kontext: VerkaufKontext): Promise<void> {
  const PI = KAPITAL_C_PRUEFUNG.intern;
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  await auftragFuerKunden({
    personId: null, ref: null,
    titel: PI.aufgabeTitel({ ref, name: kapitalCName({ vorname: kunde.vorname ?? "", nachname: kunde.nachname ?? "" }) || ref, bisKurz: pr ? tagDe(pr.bindungBis).slice(0, 6) : "—" }),
    text: `HONORARRECHNER: Mit der Adresse dieses Auftrags wurde der Honorarrechner am ${kapitalCBerlinZeit(new Date())} erneut abgeschickt (Name im Formular: ${`${e.vorname} ${e.nachname}`.trim()}, Kapitalrahmen ${verkaufUsd(e.usd)}${kontext.leitung ? ", aus einem Chefbüro-Browser" : ""}). Es ist KEIN neues Angebot entstanden; an die Adresse ging der Hinweis, dass der Auftrag geprüft wird. Ein anderer Rahmen geht nur über ein neues Angebot — bitte persönlich klären.`,
    anBetreiber: true, dringend: true, schluessel: `global:${ref}:kapital-pruefen`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link: PI.link(ref),
  });
}

/** Persönlicher Weg: die Anfrage über den bestehenden Eingang (Cockpit, Lead-Dossier, Aufgabe an die zuständige Person). */
async function verkaufAnfrage(e: VerkaufEingabe, weg: VerkaufWeg, est: VerkaufEinstellungServer, kontext: VerkaufKontext, grundAus: string | null): Promise<Antwort> {
  const T = VERKAUF_TEXTE[e.sprache].konfig;
  const zeilen = verkaufMeldungZeilen(e, weg, est.kursUsdJeEur);
  // E-553: Auf dem Weg „abschluss“ ohne Angebot ersetzt der Grund die Zeile „Selbstabschluss … angelegt“ (sie stimmte hier nie).
  if (grundAus) { if (weg === "abschluss") zeilen.shift(); zeilen.unshift(`Selbstabschluss war nicht möglich (${grundAus}) — bitte das Angebot von Hand anlegen.`); }
  const name = `${e.vorname} ${e.nachname}`.trim();
  const produkt = VERKAUF_TEXTE.de.produkt.kurz;
  const { globalAnfrageAnnehmen } = await import("./fiaon-global-termin");
  const erg = await globalAnfrageAnnehmen({
    kontakt: {
      name, vorname: e.vorname, nachname: e.nachname, firma: privatpersonPlatzhalter(name, e.sprache), email: e.email, telefon: e.telefon,
      paket: null, paketText: e.interessen.includes("kapital") ? `${produkt} · Kapitalrahmen ${verkaufUsd(e.usd)}` : `${produkt} · ohne Kapital`,
      land: e.land === "ANDERES" ? null : e.land, sprache: e.sprache,
    },
    wunschzeit: null,
    text: ["Aus dem Konfigurator (Verkaufsmotor):", ...zeilen].join("\n"),
    ip: kontext.ip,
    herkunft: { wo: "fiaon.com (Konfigurator)", quelle: "konfigurator", autor: "FIAON Global" },
  });
  // E-700: dieselbe Art und derselbe Bezug wie beim Rückruf-Wunsch (server/routes/fiaon-global-termin.ts).
  verkaufZuordnungMerken("anfrage", erg.anfrageId, kontext);
  void verkaufMelden(e, weg, est, null, grundAus).catch((x) => console.error(`[FIAON-VERKAUF] Anfrage ${erg.anfrageId}: Meldung an Justin:`, x));
  const w = weg === "abschluss" ? "vorhaben" : weg;
  return { status: 200, body: { ok: true, art: "anfrage", weg, danke: T.wege[w].danke, messRef: `global-anfrage-${erg.anfrageId}` } };
}

// ═══════════════════════════════════════════════════════════════════════════
// MAILS
// ═══════════════════════════════════════════════════════════════════════════
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tagDe = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

/**
 * Die Mail an den Kunden mit dem Link zu seinem Angebot — reine Funktion (Prüfstand, Wortwand).
 * E-553 (08.12.2026): `pruef` = das Angebot trägt den Prüfvorbehalt (E-540). Dann sagt ein Absatz, wie der Vertrag zustande kommt
 * („Mit unserer Auftragsbestätigung kommt Ihr Vertrag zustande. Vorher zahlen Sie nichts.“), und der erste Betrag heißt wie auf der
 * Angebotsseite „Mit unserer Auftragsbestätigung“ (nie „Mit Ihrem Auftrag“ neben „vorher zahlen Sie nichts“). Ohne `pruef` wortgleich wie bisher.
 */
export function verkaufKundenMailTexte(e: Pick<VerkaufEingabe, "anrede" | "vorname" | "nachname" | "usd" | "sprache">, ref: string, gueltigBis: string, erneut: boolean, kursUsdJeEur: number, pruef = false) {
  const p = verkaufPreis(e.usd, kursUsdJeEur);
  const en = e.sprache === "en";
  const gruss = en
    ? `Dear ${e.anrede === "Herr" ? "Mr" : e.anrede === "Frau" ? "Ms" : e.vorname} ${e.nachname}`.trim()
    : e.anrede === "Herr" ? `Sehr geehrter Herr ${e.nachname}` : e.anrede === "Frau" ? `Sehr geehrte Frau ${e.nachname}` : `Guten Tag ${e.vorname} ${e.nachname}`;
  if (en) {
    return {
      betreff: `Your assessment with FIAON Global (${ref})`,
      preheader: "Your US company, actively managed: open your assessment and sign online.",
      titel: erneut ? "Your assessment is waiting for you" : "Your assessment is ready",
      absaetze: [
        `${gruss},`,
        erneut ? "you asked for the link to your assessment again. Here it is." : "thank you for your details. Your personal assessment is ready for you.",
        "On your assessment page you enter your details and we check them with you step by step. You adjust your capital range, choose the term and the name of your company, and sign online. Your agreement is in German, the language of the contract; your contact will take you through it in English.",
        ...(pruef ? ["By signing, you instruct us; we review your instruction personally. Your agreement is concluded when we confirm your instruction. You pay nothing before then."] : []),
      ],
      daten: [
        { label: "Capital range", wert: verkaufUsd(e.usd, "en") },
        { label: pruef ? "On our confirmation" : "With your order", wert: verkaufEur(p.gruendungCents, "en") },
        { label: "On provision of security for your financing", wert: verkaufEur(p.erfolgCents, "en") },
        { label: "Valid until", wert: tagDe(gueltigBis) },
      ],
      knopf: "Open my assessment",
      fussnote: "This link is personal. Please do not forward it.",
    };
  }
  return {
    betreff: `Ihre Prüfung bei FIAON Global (${ref})`,
    preheader: "Ihre US-Gesellschaft mit aktiver Betreuung: Prüfung öffnen und online unterschreiben.",
    titel: erneut ? "Ihre Prüfung wartet auf Sie" : "Ihre Prüfung liegt bereit",
    absaetze: [
      `${gruss},`,
      erneut ? "Sie haben den Link zu Ihrer Prüfung noch einmal angefordert. Hier ist er." : "vielen Dank für Ihre Angaben. Ihre persönliche Prüfung liegt für Sie bereit.",
      "Sie machen Ihre Angaben, wir prüfen Schritt für Schritt mit. Sie stellen Ihren Kapitalrahmen nach, wählen Laufzeit und Namen Ihrer Gesellschaft und unterschreiben online.",
      ...(pruef ? ["Mit Ihrer Unterschrift erteilen Sie uns Ihren Auftrag; wir prüfen ihn persönlich. Mit unserer Auftragsbestätigung kommt Ihr Vertrag zustande. Vorher zahlen Sie nichts."] : []),
    ],
    daten: [
      { label: "Kapitalrahmen", wert: kapitalCUsd(e.usd) },
      { label: pruef ? KAPITAL_C_PRUEFUNG.seite.mitNeu : "Mit Ihrem Auftrag", wert: kapitalCEur(p.gruendungCents) },
      { label: "Mit der Absicherung Ihrer Finanzierung", wert: kapitalCEur(p.erfolgCents) },
      { label: "Gültig bis", wert: tagDe(gueltigBis) },
    ],
    knopf: "Meine Prüfung öffnen",
    fussnote: "Dieser Link ist persönlich. Bitte leiten Sie ihn nicht weiter.",
  };
}

async function verkaufKundenMail(e: VerkaufEingabe, ref: string, link: string, gueltigBis: string, erneut: boolean, pruef: boolean): Promise<void> {
  const est = verkaufEinstellung();
  const T = verkaufKundenMailTexte(e, ref, gueltigBis, erneut, est.kursUsdJeEur, pruef);
  const { GLOBAL_ROLLEN } = await import("@shared/fiaon-global");
  const { freitextSenden } = await import("../mail/motor");
  const r = await freitextSenden({
    an: e.email, betreff: T.betreff, absender: "welcome",
    text: [...T.absaetze, T.daten.map((x) => `${x.label}: ${x.wert}`).join("\n"), `${T.knopf}: ${link}`, T.fussnote].join("\n\n"),
    antwortAn: { email: "js@fiaon.com", name: "Justin Schwarzott" },
    baustein: {
      betreff: T.betreff, preheader: T.preheader, titel: T.titel, persoenlich: true,
      bereich: "business", kopfSatz: "FIAON Global", rechtsSatz: GLOBAL_ROLLEN[e.sprache].fiaon,
      absaetze: T.absaetze.map(escape), daten: T.daten.map((x) => ({ label: escape(x.label), wert: escape(x.wert) })),
      knopf: { text: T.knopf, url: link },
      fussnote: escape(T.fussnote),
    },
  });
  try {
    const { mailProtokoll } = await import("./fiaon-mail-log");
    await mailProtokoll({
      event: "global_verkauf_angebot_link", personId: null, empfaenger: e.email,
      status: r.ok ? "versandt" : "fehlgeschlagen", grund: r.ok ? null : (r.grund ?? "unbekannt"), payload: { angebot: ref, erneut, pruefVorbehalt: pruef },
      ausgeloestVon: VERKAUF_WER, brevoMessageId: r.messageId ?? null,
    });
  } catch (x) { console.error(`[FIAON-VERKAUF] ${ref}: Mailprotokoll:`, x); }
  if (!r.ok) console.warn(`[FIAON-VERKAUF] ${ref}: Mail mit Link nicht gesendet (${r.grund})`);
}

const MONATE_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/**
 * E-540: die Mail „Ihr Auftrag liegt uns vor“ (Konfigurator erneut abgeschickt, Auftrag in Prüfung) — reine Funktion (Prüfstand,
 * Wortwand). Anrede aus dem Auftrag, Tage aus dem Prüfvermerk (Berliner Tage); ohne Vermerk ohne Datum.
 */
export function verkaufAuftragVorhandenTexte(sprache: VerkaufEingabe["sprache"], kunde: { anrede?: "Herr" | "Frau" | ""; vorname?: string; nachname?: string }, ref: string, pr: Pick<KapitalCPruefung, "eingereichtAm" | "bindungBis"> | null) {
  const k = { anrede: kunde.anrede ?? "", vorname: String(kunde.vorname ?? ""), nachname: String(kunde.nachname ?? "") } as const;
  if (sprache === "en") {
    const tag = (iso: string) => `${Number(iso.slice(8, 10))} ${MONATE_EN[Number(iso.slice(5, 7)) - 1] ?? ""} ${iso.slice(0, 4)}`;
    const gruss = `Dear ${k.anrede === "Herr" ? "Mr" : k.anrede === "Frau" ? "Ms" : k.vorname} ${k.nachname}`.replace(/\s+/g, " ").trim();
    return {
      betreff: `Your order is with us (${ref})`,
      preheader: "We are reviewing your order personally and will reply to you by email.",
      titel: "Your order is with us",
      absaetze: [
        `${gruss},`,
        // E-540 (Gegenlese D8): kein Antwort-Datum zusagen — die Folge (ohne Vermerk wie bisher).
        pr
          ? `thank you for your enquiry. Your order of ${tag(kapitalCBerlinTag(pr.eingereichtAm))} is already with us — we are reviewing it personally. If we accept it by ${tag(pr.bindungBis)}, you will receive our order confirmation by email; otherwise you are free, and you will incur no costs.`
          : "thank you for your enquiry. Your order is already with us — we are reviewing it personally and will reply to you by email.",
        "A new assessment is therefore not needed. If you would like to change anything, simply reply to this email.",
      ],
      knopf: "View your order",
      fussnote: "This link is personal. Please do not forward it.",
    };
  }
  return {
    betreff: `Ihr Auftrag liegt uns vor (${ref})`,
    preheader: "Wir prüfen Ihren Auftrag persönlich und antworten Ihnen per E-Mail.",
    titel: "Ihr Auftrag liegt uns vor",
    absaetze: [
      `${kapitalCAnrede(k)},`,
      // E-540 (Gegenlese D8): kein Antwort-Datum zusagen — die Folge (ohne Vermerk wie bisher).
      pr
        ? `vielen Dank für Ihre Anfrage. Ihr Auftrag vom ${tagDe(kapitalCBerlinTag(pr.eingereichtAm))} liegt uns bereits vor — wir prüfen ihn persönlich. Nehmen wir ihn bis zum ${kapitalCTagLang(pr.bindungBis)} an, erhalten Sie unsere Auftragsbestätigung per E-Mail; sonst sind Sie frei, und es entstehen Ihnen keine Kosten.`
        : "vielen Dank für Ihre Anfrage. Ihr Auftrag liegt uns bereits vor — wir prüfen ihn persönlich und antworten Ihnen per E-Mail.",
      "Eine neue Prüfung ist deshalb nicht nötig. Möchten Sie etwas ändern, antworten Sie einfach auf diese E-Mail.",
    ],
    knopf: "Ihren Auftrag ansehen",
    fussnote: "Dieser Link ist persönlich. Bitte leiten Sie ihn nicht weiter.",
  };
}
async function verkaufAuftragVorhandenMail(e: VerkaufEingabe, kunde: Parameters<typeof verkaufAuftragVorhandenTexte>[1], ref: string, link: string, pr: KapitalCPruefung | null): Promise<void> {
  const T = verkaufAuftragVorhandenTexte(e.sprache, kunde, ref, pr);
  const { GLOBAL_ROLLEN } = await import("@shared/fiaon-global");
  const { freitextSenden } = await import("../mail/motor");
  const r = await freitextSenden({
    an: e.email, betreff: T.betreff, absender: "welcome",
    text: [...T.absaetze, `${T.knopf}: ${link}`, T.fussnote].join("\n\n"),
    antwortAn: { email: "js@fiaon.com", name: "Justin Schwarzott" },
    baustein: {
      betreff: T.betreff, preheader: T.preheader, titel: T.titel, persoenlich: true,
      bereich: "business", kopfSatz: "FIAON Global", rechtsSatz: GLOBAL_ROLLEN[e.sprache].fiaon,
      absaetze: T.absaetze.map(escape),
      knopf: { text: T.knopf, url: link },
      fussnote: escape(T.fussnote),
    },
  });
  try {
    const { mailProtokoll } = await import("./fiaon-mail-log");
    await mailProtokoll({
      event: "global_verkauf_auftrag_liegt_vor", personId: null, empfaenger: e.email,
      status: r.ok ? "versandt" : "fehlgeschlagen", grund: r.ok ? null : (r.grund ?? "unbekannt"), payload: { angebot: ref },
      ausgeloestVon: VERKAUF_WER, brevoMessageId: r.messageId ?? null,
    });
  } catch (x) { console.error(`[FIAON-VERKAUF] ${ref}: Mailprotokoll:`, x); }
  if (!r.ok) console.warn(`[FIAON-VERKAUF] ${ref}: Mail „Auftrag liegt vor“ nicht gesendet (${r.grund})`);
}

/** Was in einer Meldung an Justin über ein neues Selbst-Angebot steht (E-553: mit `pruef` = Prüfvorbehalt E-540). */
export interface VerkaufMeldungAngebot { ref: string; link: string; gueltigBis: string; pruef: boolean }
/**
 * Titel und Text der Meldung an Justin (Mail und Aufgabe) — reine Funktion (Prüfstand). Intern, du.
 * E-553 (08.12.2026): Mit Prüfvorbehalt sagt sie, dass der Kunde nach seiner Unterschrift auf Justins Annahme wartet — binnen sieben
 * Tagen im Chefbüro › Global-Aufträge › Individualangebote, sonst Verfall.
 */
export function verkaufMeldungTexte(e: VerkaufEingabe, weg: VerkaufWeg, kursUsdJeEur: number, angebot: VerkaufMeldungAngebot | null, grundAus: string | null = null): { titel: string; text: string } {
  const name = `${e.vorname} ${e.nachname}`.trim();
  const zeilen = verkaufMeldungZeilen(e, weg, kursUsdJeEur, angebot?.pruef === true);
  if (grundAus) {
    // Ohne Angebot ersetzt der Grund die Zeile „Selbstabschluss … angelegt“ (sie stimmte hier nie); mit Angebot steht der Hinweis davor.
    if (!angebot && weg === "abschluss") zeilen.shift();
    zeilen.unshift(angebot ? grundAus : `Selbstabschluss war nicht möglich (${grundAus}) — bitte das Angebot von Hand anlegen.`);
  }
  const titel = angebot
    ? `Neues Selbst-Angebot ${angebot.ref}${angebot.pruef ? " (Prüfvorbehalt)" : ""}: ${name} · ${verkaufUsd(e.usd)}`
    : `Konfigurator-Anfrage: ${name}${e.interessen.includes("kapital") ? ` · ${verkaufUsd(e.usd)}` : " · ohne Kapital"}`;
  const text = [
    angebot ? `${name} hat sich im Konfigurator ein Angebot zusammengestellt. Es ist angelegt und bis ${tagDe(angebot.gueltigBis)} gültig; die Unterschrift ist frei.` : `${name} hat den Konfigurator abgeschickt.`,
    angebot?.pruef ? `PRÜFVORBEHALT (E-540): Unterschreibt ${name}, ist der Vertrag NOCH NICHT geschlossen — der Auftrag steht auf „eingereicht“, ohne Rechnung und ohne Akte, und wartet auf deine Annahme. Du nimmst binnen ${KAPITAL_C_BINDUNG_TAGE} Tagen ab der Unterschrift an (das genaue Datum steht dann in der Aufgabe „Kapital-Auftrag … prüfen“): Chefbüro › Global-Aufträge › Individualangebote › „Auftrag annehmen“ — erst dann gehen Auftragsbestätigung und Rechnung automatisch raus. Ohne Entscheidung verfällt der Auftrag, und der Kunde bekommt eine höfliche Mail.` : "",
    ...zeilen,
    angebot ? (angebot.pruef
      ? `Nach deiner Annahme: Rechnung über ${verkaufEur(VERKAUF_PREISE.gruendungCents)} (Fast-Track wählbar), Erfolgshonorar mit der Eintragung.`
      : `Mit dem Auftrag ${verkaufEur(VERKAUF_PREISE.gruendungCents)} (Fast-Track wählbar), Erfolgshonorar mit der Eintragung.`) : "",
  ].filter(Boolean).join("\n\n");
  return { titel, text };
}

/** Mail und Aufgabe an Justin — bei jedem neuen Selbst-Angebot und bei jeder Anfrage aus dem Konfigurator. */
async function verkaufMelden(e: VerkaufEingabe, weg: VerkaufWeg, est: VerkaufEinstellungServer, angebot: VerkaufMeldungAngebot | null, grundAus: string | null = null): Promise<void> {
  const { titel, text } = verkaufMeldungTexte(e, weg, est.kursUsdJeEur, angebot, grundAus);
  // E-553 (Gegenprüfung): Mit Prüfvorbehalt nur die Mail — handeln muss Justin erst bei „Kapital-Auftrag … prüfen“ (legt die Unterschrift
  // an). Eine Aufgabe je Selbst-Angebot bliebe sonst offen, ohne dass es etwas zu tun gibt (bis zu tagesGrenze am Tag).
  if (angebot && !angebot.pruef) {
    // Bei einer Anfrage legt der bestehende Eingang (globalAnfrageAnnehmen) schon Aufgabe und Dossier an — hier nur beim Angebot.
    const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
    await auftragFuerKunden({
      personId: null, ref: null, titel, text, anBetreiber: true, schluessel: `global:${angebot.ref}:verkauf-neu`,
      bereich: "konten", quelle: "global", autorName: "FIAON Global", link: CHEF_LINK,
    }).catch((x) => console.error(`[FIAON-VERKAUF] ${angebot.ref}: Aufgabe:`, x));
  }
  await verkaufMeldungMailen(titel, text);
}

/**
 * Die Mail an Justin mit dem Knopf „Angebote im Chefbüro“ — EIN Weg für die Meldungen des Honorarrechners und (E-578) des
 * Office-Knopfs „Persönliches Angebot erstellen“. Ein abgelehnter Versand ist eine ehrliche Warnung im Protokoll; die Aufrufer rufen
 * „feuern und vergessen“ mit .catch.
 */
export async function verkaufMeldungMailen(titel: string, text: string): Promise<{ ok: boolean }> {
  const { eigeneMailSenden } = await import("./fiaon-brevo");
  const { AUFRUF_MELDUNG_AN, AUFRUF_CHEF_PFAD } = await import("./fiaon-global-angebot-aufrufe");
  const v = await eigeneMailSenden({
    an: AUFRUF_MELDUNG_AN, name: "Justin", betreff: titel, text,
    knoepfe: [{ text: "Angebote im Chefbüro", url: absoluteUrl(AUFRUF_CHEF_PFAD) }],
  });
  if (!v.ok) console.warn(`[FIAON-VERKAUF] Meldung an ${AUFRUF_MELDUNG_AN} nicht gesendet (${String(v.grund || "unbekannt").slice(0, 160)})`);
  return { ok: v.ok };
}
