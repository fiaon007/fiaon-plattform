// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KAPITAL-ANGEBOT FASSUNG C: PRÜFUNG VOR DEM AUFTRAG (Register E-550, Justin 07.12.2026)
//
// Justin (07.12.2026): „erstelle ihm eine Angebotsseite wo er frei wählen kann von mind. 50.000$ bis maximal 250.000$ … und er schließt
// den Vertrag nicht ab sondern reicht diesen ein zur Prüfung, nachdem wir seine Daten erhalten haben (die er dort angibt) prüfen wir dies
// intern und melden uns in 1-3 Werktagen mit einer Entscheidung“ — und zum Knopf: „doch sowas wie: zur Prüfung einreichen. Nicht
// Zahlungspflichtig bestellen“.
//
// ── ZWEISTUFIG (rechtliche Leitplanke) ─────────────────────────────────────
//   Fassung C ist ein Verbrauchervertrag: Ein Klick, der verbindlich bestellt, braucht „zahlungspflichtig“ auf dem Knopf (§ 312j Abs. 3
//   BGB, sonst kein Vertrag, Abs. 4). Darum zwei Stufen, beide nur mit parameter.pruefAnfrage:
//   · STUFE 1 „Zur Prüfung einreichen“: KEINE Bestellung und KEIN Angebot des Kunden — keine Bindung, keine Zahlungspflicht, keine
//     Unterschrift, kein Vertragstext wird angenommen. Übermittelt werden nur Auswahl (Laufzeit, Namen, Fast-Track, Rahmen) und die schon
//     gespeicherten Angaben. Kein Satz dieser Stufe klingt nach Verbindlichkeit (Prüfstand scripts/pruef-kapital-e550.ts, Teil E).
//   · STUFE 2 nach unserer Freigabe im Chefbüro: der normale Abschluss der Fassung C OHNE Prüfvorbehalt — Übersicht (§ 312j Abs. 2),
//     Unterschrift, Einwilligung „sofort beginnen“ und der unveränderte Knopf KAPITAL_KNOPF; der Klick schließt den Vertrag sofort.
//     Vertrag, Prüfsumme, Informationen und Widerruf sind byte-gleich zu einem normalen C-Angebot (die Vorprüfung steht nicht im Vertrag).
//
// ── WO WAS STEHT ──────────────────────────────────────────────────────────
//   Die Anfrage: fiaon_global_angebote.schalter.pruefAnfrage (kein neues Schema; immer echtes jsonb, gelesen auch als JSON-Text, E-238).
//   Status des Angebots bleibt „offen“ (Stufe 1 und 2); abgelehnt = „zurueckgezogen“ (wie E-540). Solange eine Anfrage wartet, läuft das
//   Angebot nicht ab (angebotStatusAus, angebotLinkAbgelaufen, Stundenlauf). Ablauf: server/lib/fiaon-global-angebot-kapital-c-anfrage.ts.
//   Hier steht alles, was rein ist: Texte (Kunde gesiezt, intern geduzt), Werktage und Fälligkeit, die Auswahl, die Ergänzung der
//   Kundensicht, der Block der Chefbüro-Liste, die Prüfung des Einreichens. Das Repo ist öffentlich — hier stehen nur Musterdaten.
// ═══════════════════════════════════════════════════════════════════════════
import { istFeiertag, ostersonntag } from "./fiaon-feiertage";
import { werktagPlus } from "./fiaon-global-lead-texte";
import { zahlwort, plusTageIso } from "./fiaon-global-angebot-firma";
import { llcStamm, llcVollname, llcWahlPruefen, type BegleitLlcWahl } from "./fiaon-global-angebot-begleit";
import { KAPITAL_KNOPF, kapitalTag } from "./fiaon-global-angebot-kapital";
import {
  KAPITAL_C_ANNAHME, KAPITAL_C_LAUFZEIT_LABEL,
  kapitalCAnrede, kapitalCGruss, kapitalCName, kapitalCEur, kapitalCEurCent, kapitalCUsd, kapitalCUngefaehr, kapitalCInUsd, kapitalCProzent,
  kapitalCPlan, kapitalCLaufzeitGueltig, kapitalCHeuteCents, kapitalCRahmenGueltig, kapitalCRahmenEuroCents, kapitalCStaffelHonorarCents,
  kapitalCBerlinTag, kapitalCBerlinZeit, kapitalCBerlinDatum, kapitalCTagLang, kapitalCPflichtFehlen, kapitalCBestellUebersicht,
  kapitalCBestandTexte, kapitalCTeil1TitelFuer, kapitalCHonorarBeiAuszahlung, kapitalCHonorarBeiBuergschaft,
  type KapitalCDaten, type KapitalCParameter, type KapitalCKonditionen, type KapitalCRahmenWahl, type KapitalCKundenSicht, type KapitalCKunde,
} from "./fiaon-global-angebot-kapital-c";

// E-584 (17.12.2026): neue Fassung der Stufe-1-Texte („Prüfung starten“) — Anfragen ab jetzt tragen „E-584“, ältere bleiben „E-550“.
export const KAPITAL_C_ANFRAGE_FASSUNG = "E-584";
/**
 * Der Knopf der Stufe 1. Justin 07.12.2026: „zur Prüfung einreichen. Nicht Zahlungspflichtig bestellen“; Justin 17.12.2026 (E-584): „Prüfung
 * starten oder so, nicht verbindlich bezahlen — das schreckt ab“. Vorher „Zur Prüfung einreichen“ → nachher „Prüfung starten“.
 */
export const KAPITAL_C_ANFRAGE_KNOPF = "Prüfung starten";
/** Fehlt antwortWerktage, melden wir uns innerhalb von ein bis drei Werktagen. */
export const KAPITAL_C_ANFRAGE_WERKTAGE = 3;

// ═══════════════════════════════════════════════════════════════════════════
// WERKTAGE UND FÄLLIGKEIT (rein)
// ═══════════════════════════════════════════════════════════════════════════
/** Die zugesagten Werktage eines Angebots: antwortWerktage (1 bis 7) — fehlt er, drei. */
export function kapitalCAntwortWerktage(par: Pick<KapitalCParameter, "pruefAnfrage" | "antwortWerktage">): number {
  const n = par.antwortWerktage;
  return par.pruefAnfrage === true && typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 7 ? n : KAPITAL_C_ANFRAGE_WERKTAGE;
}
const werktageGueltig = (n: unknown): number => (typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 7 ? n : KAPITAL_C_ANFRAGE_WERKTAGE);
/** Für den Kunden: „innerhalb eines Werktags“ / „innerhalb von ein bis drei Werktagen“ (Zahlwort — die Wortwand duldet keine Ziffernfrist). */
export function kapitalCWerktageSatz(n: number): string {
  const w = werktageGueltig(n);
  return w === 1 ? "innerhalb eines Werktags" : `innerhalb von ein bis ${zahlwort(w)} Werktagen`;
}
/** Intern: „binnen eines Werktags“ / „binnen drei Werktagen“. */
export function kapitalCWerktageBinnen(n: number): string {
  const w = werktageGueltig(n);
  return w === 1 ? "binnen eines Werktags" : `binnen ${zahlwort(w)} Werktagen`;
}
const WOCHENTAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
/** „Mittwoch, 9. Dezember 2026“ — der Wochentag am Berliner Kalendertag (Mittag UTC, ohne Zeitzone). */
export function kapitalCWochentagLang(iso: string): string {
  const m = String(iso ?? "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return "—";
  const tag = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12)).getUTCDay();
  return `${WOCHENTAGE[tag]}, ${kapitalCTagLang(iso)}`;
}
/**
 * Bundesweite gesetzliche Feiertage in Deutschland — der bestehende Kalender (shared/fiaon-feiertage.ts, „großzügig“ für ARAS) ohne die
 * nur regionalen Tage (Heilige Drei Könige, Fronleichnam, Mariä Himmelfahrt, Reformationstag, Allerheiligen). Begründung: Die Zusage an den
 * Kunden gilt überall — ein regionaler Feiertag darf die Antwort nie um einen Tag verschieben (früher antworten ist nie falsch).
 */
export function kapitalCFeiertagBundesweit(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso)) || !istFeiertag("DE", iso)) return false;
  if (["01-06", "08-15", "10-31", "11-01"].includes(iso.slice(5))) return false;
  return iso !== plusTageIso(ostersonntag(Number(iso.slice(0, 4))), 60);
}
/**
 * Die Fristen einer Anfrage: Eingangstag (Berliner Kalendertag über formatToParts), der zugesagte Werktag (Mo–Fr ohne bundesweite
 * Feiertage, gezählt ab dem Tag nach dem Eingang — werktagPlus aus shared/fiaon-global-lead-texte.ts) und der Tag der Erinnerung (der
 * Werktag danach). Am Freitagabend eingereicht zählt der Freitag als Eingangstag: drei Werktage = der Mittwoch.
 */
export function kapitalCAnfrageFristen(amIso: string, werktage: number): { eingangsTag: string; faelligAm: string; erinnerungAm: string } {
  const eingangsTag = kapitalCBerlinTag(amIso);
  const faelligAm = werktagPlus(eingangsTag, werktageGueltig(werktage), kapitalCFeiertagBundesweit);
  return { eingangsTag, faelligAm, erinnerungAm: werktagPlus(faelligAm, 1, kapitalCFeiertagBundesweit) };
}
/** Wie viele Werktage bis zum zugesagten Tag (0 = heute fällig, negativ = überfällig, gezählt in Kalendertagen nach dem Tag). */
export function kapitalCAnfrageRest(heute: string, faelligAm: string): { werktage: number; ueberfaellig: boolean } {
  if (heute > faelligAm) return { werktage: -1, ueberfaellig: true };
  let n = 0; let t = heute;
  while (t < faelligAm && n < 30) { t = werktagPlus(t, 1, kapitalCFeiertagBundesweit); n++; }
  return { werktage: n, ueberfaellig: false };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE ANFRAGE (schalter.pruefAnfrage) — Typ, Lesen, Stand
// ═══════════════════════════════════════════════════════════════════════════
export interface KapitalCAnfrageWahl { laufzeitJahre: number; llc: BegleitLlcWahl; fastTrack?: boolean }
export interface KapitalCAnfrage {
  fassung: string;
  /** ISO-Zeit des Einreichens */
  am: string;
  /** Die Auswahl des Kunden (Vollnamen „… LLC“, wie llcWahlPruefen sie bereinigt); fastTrack nur bei fastTrackWahl */
  wahl: KapitalCAnfrageWahl;
  /** Der Rahmen in US-Dollar (nur mit rahmenWahl, sonst null) — im Stufe-2-Abschluss auf genau diesen Wert gesperrt */
  rahmenUsd: number | null;
  /** Die Beträge dieser Wahl beim Einreichen (Cent, Endpreise) — für Chefbüro und Verlauf */
  betragCents: number; erfolgCents: number; heuteCents: number;
  ip: string; userAgent: string;
  /** Zugesagt: Entscheidung binnen so vieler Werktage, spätestens am faelligAm (Berliner Tag); Erinnerung ab erinnerungAm */
  werktage: number; faelligAm: string; erinnerungAm: string;
  /** gueltig_bis vor dem Einreichen (nur, wenn das Einreichen sie bis zum zugesagten Tag verlängert hat) */
  gueltigBisVorher?: string | null;
  /** Marken (je genau einmal, atomar gesetzt) */
  eingangMailAm?: string; eingangVersuche?: number; eingangFehler?: string;
  aufgabeAm?: string; pruefMailAm?: string; pruefMailVersuche?: number; erinnertAm?: string;
  /** Die Entscheidung im Chefbüro — entwurf = „angelegt“ oder „nicht angelegt: <Grund>“ (der Entwurf in js@) */
  freigegeben?: { am: string; von: string; gueltigBis: string; entwurf?: string };
  abgelehnt?: { am: string; von: string; grund?: string; entwurf?: string };
}
const ISO_TAG = /^\d{4}-\d{2}-\d{2}$/;
const ISO_ZEIT = /^\d{4}-\d{2}-\d{2}T/;
/** jsonb als Objekt — auch wenn die Zeile es als JSON-Text trägt (E-238). */
function objekt(v: unknown): Record<string, unknown> | null {
  let x = v;
  for (let i = 0; i < 2 && typeof x === "string"; i++) { try { x = JSON.parse(x); } catch { return null; } }
  return x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : null;
}
const text = (v: unknown, max = 300) => (typeof v === "string" ? v.slice(0, max) : "");
/** Die Anfrage aus schalter (Objekt oder JSON-Text) — oder null. Ohne lesbare Zeit des Einreichens gibt es keine Anfrage. */
export function kapitalCAnfrageAus(schalter: unknown): KapitalCAnfrage | null {
  const p = objekt(objekt(schalter)?.pruefAnfrage);
  if (!p) return null;
  const am = text(p.am, 40);
  if (!ISO_ZEIT.test(am) || !Number.isFinite(Date.parse(am))) return null;
  const w = objekt(p.wahl) ?? {};
  const llc = objekt(w.llc) ?? {};
  const werktage = werktageGueltig(p.werktage);
  const f = kapitalCAnfrageFristen(am, werktage);
  const faelligAm = ISO_TAG.test(text(p.faelligAm, 10)) ? text(p.faelligAm, 10) : f.faelligAm;
  const erinnerungAm = ISO_TAG.test(text(p.erinnerungAm, 10)) ? text(p.erinnerungAm, 10) : f.erinnerungAm;
  const zahl = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : 0);
  const fg = objekt(p.freigegeben); const ab = objekt(p.abgelehnt);
  return {
    ...(p as object),
    fassung: text(p.fassung, 20) || KAPITAL_C_ANFRAGE_FASSUNG, am,
    wahl: {
      laufzeitJahre: zahl(w.laufzeitJahre),
      llc: { wunsch: text(llc.wunsch, 120), alternative1: text(llc.alternative1, 120), alternative2: text(llc.alternative2, 120) },
      ...(typeof w.fastTrack === "boolean" ? { fastTrack: w.fastTrack } : {}),
    },
    rahmenUsd: typeof p.rahmenUsd === "number" && Number.isInteger(p.rahmenUsd) ? p.rahmenUsd : null,
    betragCents: zahl(p.betragCents), erfolgCents: zahl(p.erfolgCents), heuteCents: zahl(p.heuteCents),
    ip: text(p.ip, 80), userAgent: text(p.userAgent, 500), werktage, faelligAm, erinnerungAm,
    freigegeben: fg && ISO_ZEIT.test(text(fg.am, 40)) ? { am: text(fg.am, 40), von: text(fg.von, 120), gueltigBis: text(fg.gueltigBis, 10), ...(fg.entwurf ? { entwurf: text(fg.entwurf, 260) } : {}) } : undefined,
    abgelehnt: ab && ISO_ZEIT.test(text(ab.am, 40)) ? { am: text(ab.am, 40), von: text(ab.von, 120), ...(ab.grund ? { grund: text(ab.grund, 500) } : {}), ...(ab.entwurf ? { entwurf: text(ab.entwurf, 260) } : {}) } : undefined,
  } as KapitalCAnfrage;
}
/** Wartet eine eingereichte Anfrage auf die Entscheidung? Dann läuft das Angebot nicht ab (Status, Link, Stundenlauf). */
export function kapitalCAnfrageWartet(schalter: unknown): boolean {
  const a = kapitalCAnfrageAus(schalter);
  return !!a && !a.freigegeben && !a.abgelehnt;
}
export type KapitalCAnfrageStand = "offen" | "eingereicht" | "freigegeben" | "abgelehnt";
/** offen = Stufe 1 vor dem Einreichen · eingereicht = wartet · freigegeben = Stufe 2 · abgelehnt — null ohne Schalter und ohne Anfrage. */
export function kapitalCAnfrageStand(par: Pick<KapitalCParameter, "pruefAnfrage">, a: KapitalCAnfrage | null): KapitalCAnfrageStand | null {
  if (a?.abgelehnt) return "abgelehnt";
  if (a?.freigegeben) return "freigegeben";
  if (a) return "eingereicht";
  return par.pruefAnfrage === true ? "offen" : null;
}
/**
 * Angaben und Rahmen nach dem Einreichen: gesperrt (Routen kapital-angaben/-rahmen antworten 409 mit diesem Satz) — eingereicht: es liegt
 * uns zur Prüfung vor; freigegeben: geprüft bzw. für diesen Rahmen freigegeben. null = frei (Stufe 1 vor dem Einreichen, ohne Schalter).
 */
export function kapitalCAnfrageAenderSperre(par: Pick<KapitalCParameter, "rahmenWahl">, a: KapitalCAnfrage | null, was: "angaben" | "rahmen"): string | null {
  if (!a || a.abgelehnt) return null;
  const M = KAPITAL_C_ANFRAGE.meldung;
  if (!a.freigegeben) return was === "angaben" ? M.angabenEingereicht : M.rahmenEingereicht;
  return was === "angaben" ? M.angabenFreigegeben : M.rahmenFreigegeben;
}
/** Stufe 2: Rahmen auf dem freigegebenen Wert? — null = ja (oder ohne Regler), sonst der Grund. */
export function kapitalCAnfrageAnnahmeSperre(par: Pick<KapitalCParameter, "pruefAnfrage" | "rahmenWahl">, a: KapitalCAnfrage | null): "nichtFreigegeben" | "rahmen" | null {
  if (par.pruefAnfrage !== true && !a) return null;
  if (!a?.freigegeben || a.abgelehnt) return "nichtFreigegeben";
  if (par.rahmenWahl && a.rahmenUsd != null && par.rahmenWahl.gewaehltUsd !== a.rahmenUsd) return "rahmen";
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE AUSWAHL — eine reine Zusammenfassung für Seite (live), Eingangsansicht, Mail, Aufgabe und Chefbüro
// ═══════════════════════════════════════════════════════════════════════════
/** Was die Seite braucht, um „Ihre Auswahl“ mit denselben Zahlen wie der Server zu rechnen (steht in der Kundensicht). */
export interface KapitalCAuswahlBasis extends KapitalCKonditionen {
  gruendungCents: number; fastTrackCents: number; erfolgCents: number; fastTrackWahl: boolean;
  rahmenWahl: KapitalCRahmenWahl | null;
  /** Bei einer bestehenden Gesellschaft (E-506) ihr Name — dann gibt es keinen Namen zu wählen. */
  bestandName: string | null;
  /** „Mit der Eintragung Ihrer Gesellschaft“ (bzw. der Zeitpunkt der Übernahme aus dem Vertrag) */
  erfolgLabel: string;
  /** Titel von Teil 1 mit und ohne Fast-Track (kapitalCTeil1TitelFuer) */
  teil1: { mit: string; ohne: string };
  /** E-584: Seiten-Ton „Zusage“ (E-575) — dann heißt die Rate „nach Ziffer 4“ wie überall auf der Seite, nicht „Rechenbeispiel“. */
  tonZusage?: boolean;
}
export function kapitalCAuswahlBasis(d: Pick<KapitalCDaten, "parameter">): KapitalCAuswahlBasis {
  const par = d.parameter; const BT = kapitalCBestandTexte(d);
  return {
    betragCents: par.betragCents, ratenfreiMonate: par.ratenfreiMonate, zinsfreiMonate: par.zinsfreiMonate, zinsStartBp: par.zinsStartBp,
    zinsSchrittBp: par.zinsSchrittBp, laufzeitMinJahre: par.laufzeitMinJahre, laufzeitMaxJahre: par.laufzeitMaxJahre, kursUsdJeEur: par.kursUsdJeEur,
    gruendungCents: par.gruendungCents, fastTrackCents: par.fastTrackCents, erfolgCents: par.erfolgCents, fastTrackWahl: par.fastTrackWahl,
    rahmenWahl: par.rahmenWahl ?? null, bestandName: par.bestand?.name ?? null,
    erfolgLabel: BT ? BT.uebErfolgLabel : kapitalCHonorarBeiAuszahlung(par) ? "Mit dem Eingang Ihrer Finanzierung" : kapitalCHonorarBeiBuergschaft(par) ? "Mit der Ausstellung Ihrer Bürgschaft" : "Mit der Eintragung Ihrer Gesellschaft",
    teil1: { mit: kapitalCTeil1TitelFuer(par, true), ohne: kapitalCTeil1TitelFuer(par, false) },
    ...(par.tonZusage === true ? { tonZusage: true } : {}),
  };
}
export interface KapitalCAuswahlWahl { usd?: number | null; laufzeitJahre: number | null; llc?: BegleitLlcWahl | null; fastTrack?: boolean | null }
export const KAPITAL_C_AUSWAHL_TITEL = "Ihre Auswahl";
/** E-584: die Zeile „Ihre Konditionen“ in „Ihre Auswahl“ — ratenfrei, zinsfrei, Startzins und Schritt (Ziffer 4), wie die Kacheln der Seite. */
export const KAPITAL_C_KONDITIONEN_LABEL = "Ihre Konditionen";
export function kapitalCKonditionenZeile(k: Pick<KapitalCKonditionen, "ratenfreiMonate" | "zinsfreiMonate" | "zinsStartBp" | "zinsSchrittBp">): string {
  const schritt = (k.zinsSchrittBp / 100).toLocaleString("de-DE", { maximumFractionDigits: 2 });
  return `${k.ratenfreiMonate} Monate ratenfrei · ${k.zinsfreiMonate} Monate zinsfrei · ab Monat ${k.zinsfreiMonate + 1}: ${kapitalCProzent(k.zinsStartBp)} im Jahr, danach jährlich ${schritt} Prozentpunkte mehr`;
}
/** „Ihre Auswahl“: Rahmen, Laufzeit, Gesellschaft, Fast-Track ja/nein und die Beträge dieser Wahl (Endpreise). */
export function kapitalCAnfrageAuswahl(b: KapitalCAuswahlBasis, w: KapitalCAuswahlWahl): { titel: string; zeilen: { label: string; wert: string }[] } {
  const R = b.rahmenWahl;
  const usd = R ? (w.usd != null && kapitalCRahmenGueltig(R, w.usd) ? w.usd : R.gewaehltUsd) : null;
  const betragCents = R && usd != null ? kapitalCRahmenEuroCents(usd, b.kursUsdJeEur) : b.betragCents;
  // E-583: nach der Staffel DIESES Angebots (rahmenWahl.staffel) — dieselbe Zahl wie Regler, Vertrag und Server.
  const erfolgCents = R && usd != null ? kapitalCStaffelHonorarCents(usd, b.kursUsdJeEur, R.staffel) : b.erfolgCents;
  const j = w.laufzeitJahre;
  const plan = j != null && kapitalCLaufzeitGueltig(j, b) ? kapitalCPlan({ ...b, betragCents }, j) : null;
  const llc = w.llc ?? null;
  const namen = llc ? [llc.wunsch, llc.alternative1, llc.alternative2].map(llcVollname).filter(Boolean) : [];
  const ft = b.fastTrackWahl ? (w.fastTrack ?? null) : true;
  const heute = (mit: boolean) => kapitalCEur(kapitalCHeuteCents(b, mit));
  return {
    titel: KAPITAL_C_AUSWAHL_TITEL,
    zeilen: [
      R && usd != null
        ? { label: "Ihr Kapitalrahmen", wert: `${kapitalCUsd(usd)} · ${kapitalCEur(betragCents)}` }
        : { label: "Ihre Finanzierung", wert: `${kapitalCEur(betragCents)} · ${kapitalCUngefaehr(kapitalCUsd(kapitalCInUsd(betragCents, b.kursUsdJeEur)))}` },
      { label: KAPITAL_C_LAUFZEIT_LABEL, wert: plan ? `${zahlwort(plan.jahre)} Jahre · Monatsrate ${kapitalCEurCent(plan.monatsrateCents)} (${b.tonZusage ? "nach Ziffer 4" : "Rechenbeispiel"})` : "bitte oben wählen" },
      // E-584 (Justin 17.12.2026: „die Zinsen und so“ im Angebot): die Konditionen nach Ziffer 4 direkt in der Zusammenfassung über dem Knopf.
      { label: KAPITAL_C_KONDITIONEN_LABEL, wert: kapitalCKonditionenZeile(b) },
      { label: "Ihre Gesellschaft", wert: b.bestandName ?? (namen.length ? `${namen[0]}${namen.length > 1 ? ` · Ausweichnamen: ${namen.slice(1).join(", ")}` : ""}` : "bitte oben eintragen") },
      // Nachbesserung (Gegenprüfung Recht): „gewählt“ statt „dazugebucht“ — vor dem Auftrag ist nichts gebucht.
      ...(b.fastTrackWahl ? [{ label: "Fast-Track", wert: ft === true ? `gewählt — einmalig ${kapitalCEur(b.fastTrackCents)}` : ft === false ? "nicht gewählt" : "bitte wählen" }] : []),
      { label: "Fällig erst mit Ihrem Auftrag", wert: ft == null ? `${heute(false)} ohne oder ${heute(true)} mit Fast-Track` : `${heute(ft)} (${ft ? b.teil1.mit : b.teil1.ohne})` },
      { label: b.erfolgLabel, wert: `${kapitalCEur(erfolgCents)} Erfolgshonorar einschließlich Bürgschaft` },
    ],
  };
}
/** Die Angaben des Kunden als Zeilen (Chefbüro und Aufgabe — intern; nie in einer Kundenmail). */
export function kapitalCAnfrageAngaben(k: Pick<KapitalCKunde, "anrede" | "vorname" | "nachname" | "geburtsdatum" | "geburtsort" | "staatsangehoerigkeit" | "strasse" | "plz" | "ort" | "land" | "email">): { label: string; wert: string }[] {
  const land: Record<string, string> = { DE: "Deutschland", AT: "Österreich", CH: "Schweiz" };
  return [
    { label: "Name", wert: `${k.anrede ? `${k.anrede} ` : ""}${kapitalCName(k)}` },
    { label: "Geboren", wert: k.geburtsdatum ? `${kapitalTag(k.geburtsdatum)}${k.geburtsort ? ` in ${k.geburtsort}` : ""}` : "—" },
    { label: "Staatsangehörigkeit", wert: k.staatsangehoerigkeit || "—" },
    { label: "Anschrift", wert: k.strasse ? `${k.strasse}, ${k.plz} ${k.ort}, ${land[k.land] ?? k.land}` : "—" },
    { label: "E-Mail", wert: k.email || "—" },
  ];
}

// ═══════════════════════════════════════════════════════════════════════════
// TEXTE — Kunden gesiezt (edel, ruhig, wenig Text), intern geduzt. Prüftexte nie an Ort und Stelle ändern, wenn sie schon draußen sind:
// eine neue Fassung bekommt einen eigenen Wert (KAPITAL_C_ANFRAGE_FASSUNG).
// ═══════════════════════════════════════════════════════════════════════════
/** Der Satz nach dem Einreichen — Eingangsansicht und Eingangsmail (eine Quelle). Kein „Bis dahin“: verpflichtet ist der Kunde nie durch das Einreichen. */
const eingangText = (satz: string) => `Wir prüfen Ihre Angaben jetzt persönlich und melden uns ${satz} mit unserer Entscheidung. Sie sind zu nichts verpflichtet und zahlen nichts — erst Ihre Unterschrift nach unserer Freigabe macht daraus einen Auftrag.`;
export const KAPITAL_C_ANFRAGE = {
  fassung: KAPITAL_C_ANFRAGE_FASSUNG,
  // ── Stufe 1: der Bereich „Prüfung starten“ (statt „Auftrag erteilen“) ──
  // E-584 (17.12.2026), vorher → nachher: „Zur Prüfung einreichen“/„Mit dem Einreichen …“/„intern“ → „Prüfung starten“/„Die Prüfung
  // ist für Sie kostenfrei …“/„persönlich“. Die Aussage bleibt: keine Bestellung, keine Bindung, keine Zahlung (§ 312j BGB, Prüfstand E-550 Teil E).
  stufe1: {
    auge: "Ihr nächster Schritt",
    titel: "Prüfung starten",
    // Nachbesserung (wenig Text): die Frist steht EINMAL — im Satz am Knopf, wo sie zählt.
    sub: "Ihre Angaben und Ihre Auswahl — wir prüfen alles persönlich und vertraulich.",
    auswahlTitel: KAPITAL_C_AUSWAHL_TITEL,
    // Nachbesserung (Gegenprüfung Recht): Freigegeben wird die AUSWAHL — einen Auftrag gibt es erst mit der Unterschrift in Stufe 2.
    satz: (satz: string) => `Die Prüfung ist für Sie kostenfrei, und Sie gehen damit keine Verpflichtung ein. Wir prüfen Ihre Angaben persönlich und melden uns ${satz} mit unserer Entscheidung. Geben wir Ihre Auswahl frei, erteilen Sie Ihren Auftrag hier mit Ihrer Unterschrift — alles ist dann schon eingetragen.`,
    knopf: KAPITAL_C_ANFRAGE_KNOPF,
    knopfSendet: "Ihre Prüfung wird gestartet …",
    // Der Sprung am Ende des Vertragslesers — nie der Knopf selbst (der steht unten im Bereich).
    leserKnopf: "Weiter zur Prüfung",
    leserSatz: "Ihre Prüfung starten Sie unten auf der Seite — mit Ihren Angaben und Ihrer Auswahl. Der Knopf bringt Sie direkt dorthin.",
    leserSatzEingereicht: "Ihre Auswahl liegt uns zur Prüfung vor — wie es weitergeht, sehen Sie unten auf der Seite.",
    fehltAngaben: "Bitte tragen Sie zuerst oben Ihre Angaben ein — dann können Sie die Prüfung starten.",
    fehltRahmen: "Ihr gewählter Rahmen wird gerade übernommen — bitte einen Moment.",
    gesperrt: "Dieses Angebot wird gerade vervollständigt. Ihr Ansprechpartner gibt Ihnen Bescheid, sobald Sie die Prüfung starten können.",
    // gesperrtGrund der Unterschrift in Stufe 1 (falls eine Seite den Bereich „Auftrag erteilen“ zeigt): der Weg, kein „vervollständigt“.
    unterschriftSpaeter: "Ihren Auftrag erteilen Sie nach unserer Prüfung — starten Sie dafür zuerst unten die Prüfung.",
    vorschau: "Vorschau der Leitung — die Prüfung starten kann nur der Kunde.",
    // E-584 (17.12.2026, Sichtprüfung): vor der Prüfung ist nichts gebucht — „wählen“ statt „dazubuchen“ (wie „gewählt“ in „Ihre Auswahl“).
    fastTrackAlt: "Fast-Track dazubuchen", fastTrackNeu: "Fast-Track wählen",
  },
  // E-584 (Sichtprüfung): Vor dem Auftrag heißt es nie „Annahme“ — die Seite sagt „Auftrag“ wie der Knopf in Stufe 2 (wie E-540).
  seite: {
    ansprechAlt: "vor der Annahme bei jeder Frage", ansprechNeu: "vor Ihrem Auftrag bei jeder Frage",
    llcFussAlt: "nach Ihrer Annahme ein.", llcFussNeu: "nach Ihrem Auftrag ein.",
  },
  // ── Meldungen der Route „Prüfung starten“ (Code bleibt, der Satz ist ruhig) ──
  meldung: {
    neuLaden: "Ihre Auswahl hat sich inzwischen geändert — bitte laden Sie die Seite neu und prüfen Sie sie noch einmal.",
    nichtMoeglich: "Ihre Prüfung lässt sich gerade nicht starten. Bitte laden Sie die Seite neu.",
    roboter: "Diese Anfrage können wir nicht entgegennehmen. Bitte öffnen Sie die Seite in Ihrem Browser und starten Sie die Prüfung dort.",
    entschieden: "Über Ihre Auswahl haben wir schon entschieden — bitte laden Sie die Seite neu.",
    nichtVorgesehen: "Bei diesem Angebot erteilen Sie Ihren Auftrag direkt — bitte laden Sie die Seite neu.",
    falle: "Ihre Auswahl konnte nicht verarbeitet werden. Bitte laden Sie die Seite neu.",
    // Angaben und Rahmen nach dem Einreichen (Routen kapital-angaben/-rahmen, 409)
    angabenEingereicht: "Ihre Angaben liegen uns zur Prüfung vor — hier lassen sie sich nicht mehr ändern. Hat sich etwas geändert, schreiben Sie uns bitte kurz.",
    rahmenEingereicht: "Ihre Auswahl liegt uns zur Prüfung vor — der Rahmen lässt sich hier nicht mehr ändern. Schreiben Sie uns bitte kurz, wenn Sie ihn anpassen möchten.",
    angabenFreigegeben: "Ihre Angaben haben wir geprüft — hier lassen sie sich nicht mehr ändern. Hat sich etwas geändert, schreiben Sie uns bitte kurz.",
    // Nie „Ihr Rahmen ist freigegeben“ (Wortwand: über den Rahmen entscheidet die Bank) — freigegeben ist seine AUSWAHL, wie eingereicht.
    rahmenFreigegeben: "Ihre Auswahl ist freigegeben, so wie Sie sie eingereicht haben — für eine Änderung schreiben Sie uns bitte kurz.",
    // Der Link nach der Ablehnung (410) — ruhig, ohne Grund.
    abgelehnt: "Vielen Dank für Ihr Interesse. Wir haben Ihre Angaben geprüft und können Ihnen dieses Angebot leider nicht machen. Es ist kein Vertrag entstanden, und es entstehen Ihnen keine Kosten. Bei Fragen erreichen Sie uns unter support@fiaon.com.",
  },
  // ── Nach dem Einreichen: die Eingangsansicht der Stufe 1 ──
  eingang: {
    titel: (gruss: string) => `Danke, ${gruss}. Ihre Angaben sind bei uns.`,
    // Nachbesserung (Gegenprüfung Recht): kein „Bis dahin …“ — auch nach unserer Entscheidung entsteht eine Pflicht erst mit SEINER
    // Unterschrift in Stufe 2. Derselbe Satz steht in der Eingangsmail (eine Quelle).
    text: (satz: string) => eingangText(satz),
    labelEingegangen: "Eingegangen am",
    schritteTitel: "So geht es weiter",
    // Nachbesserung (wenig Text): die Frist steht schon im Text darüber — Schritt 1 sagt nur noch, wie wir prüfen.
    schritte: (_satz: string) => [
      { titel: "Wir prüfen Ihre Angaben", text: "Persönlich und vertraulich." },
      { titel: "Unsere Freigabe", text: "Geben wir Ihre Auswahl frei, ist auf Ihrer Angebotsseite schon alles eingetragen." },
      { titel: "Ihr Auftrag", text: "Mit Ihrer Unterschrift erteilen Sie ihn — dann erhalten Sie Ihren Vertrag als PDF und die Rechnung." },
    ],
    hinweis: "Eine Bestätigung des Eingangs schicken wir Ihnen per E-Mail.",
    rahmen: "Ihre Auswahl liegt uns zur Prüfung vor — für eine Änderung des Rahmens schreiben Sie uns bitte kurz.",
    angaben: "Ihre Angaben liegen uns zur Prüfung vor — für eine Änderung schreiben Sie uns bitte kurz.",
    // Nachbesserung (Gegenprüfung Aussehen): Was nach dem Einreichen fest steht, lädt nicht mehr zum „Wählen“ ein.
    rahmenTitel: "Ihr Rahmen.",
    rahmenMarke: "Zur Prüfung eingereicht",
    name: "Ihr Name liegt uns zur Prüfung vor — für eine Änderung schreiben Sie uns bitte kurz.",
    rechner: (jahre: string) => `Zum Durchrechnen — eingereicht haben Sie ${jahre} Jahre.`,
    rechnerTitel: "Ihre Laufzeit.",
    heroKnopf: "So geht es weiter",
    rateKnopf: "Durchrechnen",
  },
  // ── Stufe 2 (freigegeben): kleine Hinweise; sonst der normale Abschluss der Fassung C ──
  stufe2: {
    // Nachbesserung (Gegenprüfung Recht): freigegeben ist seine Auswahl — den Auftrag erteilt er jetzt selbst.
    kopfHinweis: "Ihre Auswahl ist freigegeben. Bitte prüfen Sie sie und erteilen Sie Ihren Auftrag mit Ihrer Unterschrift.",
    kopfKnopf: "Zu Ihrem Auftrag",
    rahmenTitel: "Ihr Rahmen.",
    // Am festen Regler: kein „Freigegeben für …“ neben dem Betrag (läse sich wie ein zugesagter Rahmen) — freigegeben ist die Auswahl.
    rahmenHinweis: "Ihre Auswahl ist freigegeben, so wie Sie sie eingereicht haben — für eine Änderung schreiben Sie uns bitte kurz.",
    rahmenMarke: "Wie eingereicht",
    heroKnopf: "Laufzeit wählen",
    angabenHinweis: "Ihre Angaben haben wir geprüft — für eine Änderung schreiben Sie uns bitte kurz.",
    // E-584 (Sichtprüfung): über der Unterschrift ein warmer Satz statt der Liste „Ihre Angaben, Laufzeit, Name …“ — alles ist schon eingetragen.
    annahmeSub: "Ihre Auswahl ist freigegeben und schon eingetragen — ein Haken und Ihre Unterschrift, dann ist alles auf dem Weg.",
    // Derselbe Knopf heißt „Auftrag …“ — der Satz unter „sofort beginnen“ sagt es genauso (wie E-540).
    sofortAlt: "können Sie das Angebot deshalb nicht annehmen.", sofortNeu: "können Sie den Auftrag deshalb nicht erteilen.",
  },
  // ── Angaben vor der Freigabe (Stufe 1 und eingereicht): noch kein Vertrag — Zweck „Prüfung“ (Art. 13 DSGVO) ──
  angaben: {
    titel: "Ihre Angaben",
    sub: "Für unsere Prüfung — und nach unserer Freigabe für Ihren Vertrag. Ihren Reisepass laden Sie erst nach Ihrem Auftrag hoch.",
    fertig: "Gespeichert",
    gespeichert: "Danke — Ihre Angaben sind gespeichert.",
    datenschutz: "Wir nutzen Ihre Angaben für unsere Prüfung — auch mit Sanktionslisten und öffentlichen Registern — und nach unserer Freigabe für Ihren Vertrag. Sie liegen nur in Ihrer Akte bei uns, nie öffentlich.",
    frage: "Wofür brauchen Sie meine Angaben?",
    antwort: "Für unsere Prüfung — auch mit Sanktionslisten und öffentlichen Registern — und nach unserer Freigabe für Ihren Vertrag und die gesetzlich vorgeschriebene Identifizierung. Geburtsdatum und Anschrift tragen Sie ein, bevor Sie die Prüfung starten; Ihren Reisepass laden Sie erst nach Ihrem Auftrag hoch. Ihre Angaben liegen nur in Ihrer Akte bei uns.",
  },
  // ── Die automatische Mail an den Kunden nach dem Einreichen (welcome@) ──
  eingangMail: {
    betreff: (ref: string) => `Ihre Angaben sind bei uns (${ref})`,
    preheader: (satz: string) => `Wir prüfen Ihre Angaben und melden uns ${satz} mit unserer Entscheidung.`,
    titel: "Ihre Angaben sind bei uns",
    // Nachbesserung: „Ihre Angaben sind am …“ (nicht „Sie sind am …“ — das läse sich wie die Anrede); Absatz 2 = Eingangsansicht.
    absaetze: (e: { anrede: string; eingegangen: string; satz: string }) => [
      `${e.anrede}, vielen Dank. Ihre Angaben sind am ${e.eingegangen} bei uns eingegangen.`,
      eingangText(e.satz),
      "Geben wir Ihre Auswahl frei, ist auf Ihrer Angebotsseite schon alles eingetragen.",
    ],
    knopf: "Ihr Angebot ansehen",
  },
  // ── Entwürfe in js@ (Justin sendet selbst — keine automatische Kundenmail) ──
  entwurf: {
    freigabeBetreff: (ref: string) => `Ihre Auswahl ist freigegeben (${ref})`,
    freigabe: (e: { anrede: string; offenBis: string; link: string }) => ({
      anrede: `${e.anrede},`,
      absaetze: [
        "gute Nachricht: Wir haben Ihre Angaben geprüft und geben Ihre Auswahl gern frei.",
        "Auf Ihrer Angebotsseite ist schon alles eingetragen. Mit Ihrer Unterschrift erteilen Sie dort den Auftrag — mit Ihrem Auftrag kommt Ihr Vertrag zustande, und Sie erhalten ihn als PDF mit der Rechnung.",
        `Ihre Angebotsseite ist bis einschließlich ${e.offenBis} für Sie geöffnet.`,
      ],
      link: { text: "Zu Ihrer Angebotsseite", url: e.link },
      gruss: "Viele Grüße",
    }),
    ablehnungBetreff: (ref: string) => `Ihr Angebot bei FIAON Global (${ref})`,
    ablehnung: (e: { anrede: string }) => ({
      anrede: `${e.anrede},`,
      absaetze: [
        "vielen Dank für Ihr Interesse und Ihre Angaben.",
        "Wir haben alles sorgfältig geprüft und können Ihnen dieses Angebot leider nicht machen. Es ist kein Vertrag entstanden, und es entstehen Ihnen keine Kosten.",
      ],
      schluss: "Ich wünsche Ihnen alles Gute.",
      gruss: "Viele Grüße",
    }),
  },
  // ── Intern an Justin (Aufgabe, Mail, Erinnerung — du) ──
  intern: {
    link: (ref: string) => `/chef/s/global-auftraege?reiter=angebote&angebot=${encodeURIComponent(ref)}`,
    aufgabeTitel: (e: { ref: string; name: string; bisKurz: string }) => `Kapital-Angebot ${e.ref}: ${e.name} (privat) hat zur Prüfung eingereicht — entscheiden bis ${e.bisKurz}`,
    aufgabeText: (e: { ref: string; name: string; zeit: string; auswahl: string; angaben: string; binnen: string; spaetestens: string; link: string }) => [
      `${e.name} hat das Kapital-Angebot ${e.ref} am ${e.zeit} zur Prüfung eingereicht (Knopf „${KAPITAL_C_ANFRAGE_KNOPF}“). Das ist KEIN Auftrag und kein Vertrag — der Kunde ist zu nichts verpflichtet und zahlt nichts.`,
      `AUSWAHL: ${e.auswahl}.`,
      `ANGABEN: ${e.angaben}.`,
      "PRÜFEN: Sanktionslisten (Name, Geburtsdatum), Register und Impressum (passen Name und Anschrift, gibt es Auffälligkeiten?), Plausibilität des Rahmens (passt der gewählte Rahmen zu dieser Person?).",
      `ZUGESAGT: Entscheidung an den Kunden ${e.binnen} — spätestens ${e.spaetestens}.`,
      `ENTSCHEIDEN: Chefbüro › Global-Aufträge › Individualangebote › „Freigeben“ oder „Ablehnen“ — ${e.link}`,
      `FREIGEBEN öffnet die Unterschrift auf der Kundenseite (die Auswahl ist eingetragen) und legt einen Entwurf an den Kunden in js@ an — den sendest du selbst. Erst der Klick „${KAPITAL_KNOPF}“ auf der Kundenseite schließt den Vertrag.`,
      "ABLEHNEN braucht einen sachlichen Grund (bleibt intern), schließt das Angebot (der Link zeigt einen ruhigen Satz) und legt einen höflichen Entwurf ohne Grund in js@ an — den sendest du selbst.",
      "Nach deiner Entscheidung erinnert dich eine eigene Aufgabe, den Entwurf zu senden. Solange du nicht entscheidest, läuft das Angebot nicht ab.",
    ],
    mailBetreff: (e: { name: string; ref: string }) => `Zur Prüfung (vor dem Auftrag): ${e.name} — Kapital-Angebot ${e.ref}`,
    mailSatz: (e: { name: string; ref: string; spaetestens: string }) => `${e.name} (privat) hat das Kapital-Angebot ${e.ref} soeben zur Prüfung eingereicht — noch kein Auftrag, kein Vertrag. Zugesagt ist deine Entscheidung bis spätestens ${e.spaetestens}.`,
    eingangDreimal: "Die Eingangsmail an den Kunden ging dreimal nicht raus — bitte kurz persönlich Bescheid geben: Angaben sind da, Entscheidung folgt.",
    erinnerungBetreff: (e: { ref: string; name: string }) => `Erinnerung: ${e.name} wartet auf deine Entscheidung (Kapital-Angebot ${e.ref})`,
    erinnerungText: (e: { spaetestens: string; link: string }) => `Zugesagt war die Entscheidung bis ${e.spaetestens}. Bitte jetzt im Chefbüro „Freigeben“ oder „Ablehnen“: ${e.link} — solange läuft das Angebot nicht ab.`,
    erinnerungAufgabe: (betreff: string) => `ERINNERUNG: ${betreff}.`,
    // Nachbesserung (Gegenprüfung Recht/Code): Nach „Freigeben“/„Ablehnen“ hört der Kunde nur über den Entwurf in js@ von der Entscheidung —
    // darum eine eigene Aufgabe „Entscheidung senden“ (fällig am zugesagten Tag, sonst heute), die du nach dem Senden erledigst. Klappt der
    // Entwurf nicht, steht der Text zum Kopieren gleich mit darin.
    mitteilenTitel: (e: { ref: string; name: string; freigegeben: boolean; bisKurz: string }) => `Kapital-Angebot ${e.ref}: Entscheidung an ${e.name} senden (${e.freigegeben ? "freigegeben" : "abgelehnt"}) — zugesagt bis ${e.bisKurz}`,
    mitteilenText: (e: { freigegeben: boolean; betreff: string; entwurfDa: boolean; grund: string | null; kopie: string | null; spaetestens: string; link: string }) => [
      `Du hast die Anfrage ${e.freigegeben ? "freigegeben" : "abgelehnt"}. Der Kunde erfährt es erst mit deiner Mail — zugesagt ist die Entscheidung bis ${e.spaetestens}.`,
      e.entwurfDa
        ? `Der Entwurf „${e.betreff}“ liegt in js@ unter „Entwürfe“ — lesen, wenn nötig anpassen, selbst senden. Danach diese Aufgabe erledigen.`
        : `Der Entwurf ließ sich NICHT anlegen (${e.grund ?? "unbekannt"}) — bitte den Text unten in js@ einfügen und heute selbst senden. Danach diese Aufgabe erledigen.`,
      `Chefbüro: ${e.link}`,
      ...(e.kopie ? ["", e.kopie] : []),
    ],
    markeAn: "Prüfung vor dem Auftrag eingetragen (E-550) — der Kunde reicht zur Prüfung ein, ihr gebt im Chefbüro frei oder lehnt ab.",
    markeAus: "Prüfung vor dem Auftrag ausdrücklich entfernt (E-550) — der Auftrag wird wieder direkt erteilt.",
    verlorenFehlt: "Prüfung vor dem Auftrag ging verloren (laut Verlauf an, in den Parametern nicht — vermutlich ein älteres Skript): mit dem Skript aus dem Deploy-Stand neu setzen oder ausdrücklich wegnehmen",
    verlorenTitel: (ref: string) => `Kapital-Angebot ${ref}: Prüfung vor dem Auftrag ging verloren — Unterschrift gesperrt`,
    verlorenText: [
      "Laut Verlauf trägt das Angebot die Prüfung vor dem Auftrag (E-550), die gespeicherten Parameter aber nicht mehr — vermutlich hat ein älterer Arbeitsstand des Skripts sie ohne den Schalter geschrieben.",
      "Damit niemand ohne eure Prüfung abschließt, ist die Unterschrift gesperrt; die Kundenseite sagt „wird gerade vervollständigt“.",
      "1. Skript NUR aus dem Deploy-Arbeitsstand (main mit E-550) starten, in der Datei „pruefAnfrage“: true — das setzt ihn neu. 2. Soll das Angebot ohne Prüfung gelten: „pruefAnfrage“: false.",
    ],
    pflichtFreigabe: "Freigabe nach der Prüfung (E-550) — im Chefbüro „Freigeben“, sobald der Kunde eingereicht hat",
    gueltigVerlaengert: (vorher: string, neu: string) => `gültig bis ${neu} (vorher ${vorher}) — die Anfrage wartet auf die Entscheidung, das Angebot läuft bis dahin nicht ab`,
    // Nachbesserung (Gegenprüfung Recht): eine Korrektur der Angaben nach dem Einreichen (Skript --angaben-berichtigen) — nur die Angaben.
    berichtigt: (felder: string) => `Angaben berichtigt nach dem Einreichen (${felder}) — Rahmen, Auswahl und Bedingungen bleiben, wie eingereicht.`,
  },
  // ── Chefbüro (Knöpfe, Hinweise, Meldungen — du) ──
  chef: {
    // Nachbesserung: ohne doppelten Vorsatz (der Block heißt schon „Prüfung vor dem Auftrag“) und je Stand des Angebots ehrlich.
    statusOffen: "an — wartet darauf, dass der Kunde einreicht",
    statusOffenZu: (wie: string) => `an — nicht eingereicht, das Angebot ist ${wie}`,
    statusEingereicht: "Zur Prüfung eingereicht — bitte entscheiden",
    statusEingereichtZu: (wie: string) => `Zur Prüfung eingereicht — das Angebot ist ${wie}`,
    statusFreigegeben: "Freigegeben — der Kunde kann jetzt unterschreiben",
    statusFreigegebenZu: (wie: string) => `Freigegeben — nicht unterschrieben, das Angebot ist ${wie}`,
    statusAbgelehnt: "Abgelehnt nach der Prüfung",
    statusAngenommen: "Freigegeben und vom Kunden angenommen",
    zeile: (e: { am: string; spaetestens: string; rest: string }) => `Prüfung angefragt am ${e.am} · Entscheidung zugesagt bis ${e.spaetestens} (${e.rest})`,
    rest: (r: { werktage: number; ueberfaellig: boolean }) => (r.ueberfaellig ? "überfällig" : r.werktage === 0 ? "heute fällig" : r.werktage === 1 ? "noch ein Werktag" : `noch ${zahlwort(Math.min(r.werktage, 30))} Werktage`),
    restZu: "das Angebot ist nicht mehr offen",
    // Die Prüfliste der Aufgabe als eine Zeile über den Knöpfen — am Handy entscheidest du, ohne in die Aufgabe zu wechseln.
    pruefListe: "Prüfen: Sanktionslisten (Name, Geburtsdatum) · Register und Impressum · passt der Rahmen zur Person?",
    knopfFreigeben: "Freigeben", knopfAblehnen: "Ablehnen",
    freigebenHinweis: `Öffnet die Unterschrift auf der Kundenseite (die Auswahl ist eingetragen), hält das Angebot mindestens sieben Tage offen und legt einen Entwurf an den Kunden in js@ an — den sendest du selbst, eine Aufgabe erinnert dich daran. Erst der Klick „${KAPITAL_KNOPF}“ auf der Kundenseite schließt den Vertrag.`,
    freigebenJa: "Ja, freigeben",
    ablehnenHinweis: "Schließt das Angebot — der Link zeigt einen ruhigen Satz (kein Vertrag, keine Kosten). Ein höflicher Entwurf ohne Grund liegt danach in js@; den sendest du selbst, eine Aufgabe erinnert dich daran. Der Grund bleibt intern.",
    ablehnenJa: "Ja, ablehnen", abbrechen: "Abbrechen",
    // Nachbesserung (Gegenprüfung Recht, § 19/§ 22 AGG): wie bei E-540 nur mit dokumentiertem sachlichem Grund — als Auswahl, nur intern.
    grundLabel: "Sachlicher Grund (intern)",
    grundWaehlen: "Bitte wählen …",
    notizLabel: "Notiz (intern — bei „Sonstiges“ Pflicht)",
    ablehnGruende: ["Treffer auf einer Sanktionsliste", "Angaben ließen sich nicht bestätigen", "Auffälligkeit in Register oder Impressum", "Rahmen passt nicht zur Person", "Sonstiges"],
    grundFehlt: "Bitte einen sachlichen Grund wählen — er bleibt intern.",
    sonstigesFehlt: "Bei „Sonstiges“ bitte kurz notieren, warum (mindestens fünf Zeichen).",
    nurEingereicht: "Entscheiden lässt sich nur eine eingereichte Anfrage.",
    nichtOffen: "Das Angebot ist nicht mehr offen.",
    freigegeben: (e: { bis: string; entwurf: string }) => `Freigegeben — der Kunde kann jetzt unterschreiben (Angebot offen bis ${e.bis}). ${e.entwurf}`,
    abgelehnt: (entwurf: string) => `Abgelehnt — das Angebot ist geschlossen, der Link zeigt einen ruhigen Satz. ${entwurf}`,
    schonFreigegeben: (am: string) => `Schon freigegeben am ${am} — nichts doppelt.`,
    schonAbgelehnt: (am: string) => `Schon abgelehnt am ${am} — nichts doppelt.`,
    geaendert: "Das Angebot hat sich gerade geändert — bitte die Seite neu laden und den Stand prüfen.",
    entwurfDa: "Ein Entwurf an den Kunden liegt in js@ unter „Entwürfe“ — lesen, wenn nötig anpassen, selbst senden. Eine Aufgabe erinnert dich daran.",
    entwurfNicht: (grund: string) => `Der Entwurf an den Kunden ließ sich NICHT anlegen (${grund}) — den Text zum Kopieren findest du hier am Angebot und in der Aufgabe.`,
    freigegebenZeile: (e: { am: string; von: string; bis: string }) => `Freigegeben am ${e.am} von ${e.von} — offen bis ${e.bis}`,
    abgelehntZeile: (e: { am: string; von: string; grund: string }) => `Abgelehnt am ${e.am} von ${e.von}${e.grund ? `: ${e.grund}` : ""}`,
    zurueckziehenNicht: "Diese Anfrage wartet auf die Entscheidung — bitte im Block „Prüfung vor dem Auftrag“ freigeben oder ablehnen (nur so bekommt der Kunde den ruhigen Satz und den Entwurf).",
  },
} as const;
/** Der Grund beim „Ablehnen“ (Body { grundArt, notiz } aus dem Chefbüro; über die API auch { grund } mit mindestens fünf Zeichen). */
export function kapitalCAnfrageAblehnGrund(ein: { grundArt?: unknown; notiz?: unknown; grund?: unknown } | null | undefined): { ok: true; grund: string } | { ok: false; error: string } {
  const C = KAPITAL_C_ANFRAGE.chef; const glatt = (v: unknown) => String(v ?? "").replace(/\s+/g, " ").trim();
  const art = glatt(ein?.grundArt); const notiz = glatt(ein?.notiz).slice(0, 400);
  if (art) {
    if (!(C.ablehnGruende as readonly string[]).includes(art)) return { ok: false, error: C.grundFehlt };
    if (art === "Sonstiges" && notiz.length < 5) return { ok: false, error: C.sonstigesFehlt };
    return { ok: true, grund: notiz ? `${art}: ${notiz}` : art };
  }
  const frei = glatt(ein?.grund).slice(0, 500);
  return frei.length >= 5 ? { ok: true, grund: frei } : { ok: false, error: C.grundFehlt };
}

/** Die Texte der Stufe 1 für die Seite — mit den zugesagten Werktagen eingesetzt (eine Quelle für Seite und Prüfstand). */
export interface KapitalCAnfrageTexte {
  auge: string; titel: string; sub: string; auswahlTitel: string; satz: string; knopf: string; knopfSendet: string;
  leserKnopf: string; leserSatz: string; fehltAngaben: string; fehltRahmen: string; fehltFastTrack: string; gesperrt: string; vorschau: string;
}
export function kapitalCAnfrageTexte(werktage: number): KapitalCAnfrageTexte {
  const S = KAPITAL_C_ANFRAGE.stufe1; const satz = kapitalCWerktageSatz(werktage);
  return {
    auge: S.auge, titel: S.titel, sub: S.sub, auswahlTitel: S.auswahlTitel, satz: S.satz(satz), knopf: S.knopf, knopfSendet: S.knopfSendet,
    leserKnopf: S.leserKnopf, leserSatz: S.leserSatz, fehltAngaben: S.fehltAngaben, fehltRahmen: S.fehltRahmen, fehltFastTrack: KAPITAL_C_ANNAHME.fehltFastTrack,
    gesperrt: S.gesperrt, vorschau: S.vorschau,
  };
}
/** Die Eingangsansicht nach dem Einreichen (Form wie KapitalCEingangSicht, dazu Titel und Text). */
export interface KapitalCAnfrageEingangSicht {
  titel: string; text: string; daten: { label: string; wert: string }[];
  schritteTitel: string; schritte: { titel: string; text: string }[]; hinweis: string;
}
export function kapitalCAnfrageEingangSicht(d: Pick<KapitalCDaten, "kunde" | "parameter">, a: KapitalCAnfrage): KapitalCAnfrageEingangSicht {
  const E = KAPITAL_C_ANFRAGE.eingang; const satz = kapitalCWerktageSatz(a.werktage);
  const auswahl = kapitalCAnfrageAuswahl(kapitalCAuswahlBasis(d), { usd: a.rahmenUsd, laufzeitJahre: a.wahl.laufzeitJahre, llc: a.wahl.llc, fastTrack: a.wahl.fastTrack ?? null });
  return {
    titel: E.titel(kapitalCGruss(d.kunde)), text: E.text(satz),
    daten: [{ label: E.labelEingegangen, wert: kapitalCBerlinZeit(a.am) }, ...auswahl.zeilen],
    schritteTitel: E.schritteTitel, schritte: E.schritte(satz), hinweis: E.hinweis,
  };
}
/** Die Eingangsmail (welcome@) — rein, der Server versendet sie (Weg und Protokoll wie die Eingangsbestätigung E-540). */
export function kapitalCAnfrageEingangMail(e: {
  ref: string; kunde: Pick<KapitalCKunde, "anrede" | "vorname" | "nachname">; parameter: KapitalCParameter; anfrage: KapitalCAnfrage;
  ansprech: { name: string; telefon: string; email: string } | null;
}): { betreff: string; preheader: string; titel: string; absaetze: string[]; daten: { label: string; wert: string }[]; knopf: string; fussnote: string } {
  const M = KAPITAL_C_ANFRAGE.eingangMail; const satz = kapitalCWerktageSatz(e.anfrage.werktage); const eingegangen = kapitalCBerlinZeit(e.anfrage.am);
  const auswahl = kapitalCAnfrageAuswahl(kapitalCAuswahlBasis({ parameter: e.parameter }), { usd: e.anfrage.rahmenUsd, laufzeitJahre: e.anfrage.wahl.laufzeitJahre, llc: e.anfrage.wahl.llc, fastTrack: e.anfrage.wahl.fastTrack ?? null });
  return {
    betreff: M.betreff(e.ref), preheader: M.preheader(satz), titel: M.titel,
    absaetze: M.absaetze({ anrede: kapitalCAnrede(e.kunde), eingegangen, satz }),
    daten: [{ label: "Angebot", wert: e.ref }, { label: KAPITAL_C_ANFRAGE.eingang.labelEingegangen, wert: eingegangen }, ...auswahl.zeilen],
    knopf: M.knopf,
    fussnote: e.ansprech ? KAPITAL_C_ANNAHME.fertigFussMit(e.ansprech) : KAPITAL_C_ANNAHME.fertigFuss,
  };
}
/**
 * Der Link nach der Ablehnung: die ruhige Seite (Etappe 2, client KapitalCSchluss) — Auge, Titel (der erste Satz) und Text (der Rest) aus
 * GENAU dem Satz meldung.abgelehnt (eine Quelle für die 410-Meldung und die Seite).
 */
export const KAPITAL_C_ANFRAGE_SCHLUSS_AUGE = "FIAON Global · Ihr Angebot";
export function kapitalCAnfrageSchlussSicht(ref: string): { ref: string; auge: string; titel: string; text: string } {
  const satz: string = KAPITAL_C_ANFRAGE.meldung.abgelehnt; const i = satz.indexOf(". ");
  return { ref, auge: KAPITAL_C_ANFRAGE_SCHLUSS_AUGE, titel: satz.slice(0, i + 1), text: satz.slice(i + 2) };
}
/** Die Teile des Entwurfs nach der Freigabe (persoenlicheMailText/Html im Server) und der Text zum Kopieren ohne Signatur. */
export function kapitalCAnfrageFreigabeEntwurf(e: { ref: string; kunde: Pick<KapitalCKunde, "anrede" | "vorname" | "nachname">; gueltigBis: string; link: string }) {
  const E = KAPITAL_C_ANFRAGE.entwurf;
  const teile = E.freigabe({ anrede: kapitalCAnrede(e.kunde), offenBis: kapitalCTagLang(e.gueltigBis), link: e.link });
  const betreff = E.freigabeBetreff(e.ref);
  // Nachbesserung: Der Text zum Kopieren beginnt mit dem Betreff — Justin muss keinen erfinden.
  return { betreff, teile, text: [`Betreff: ${betreff}`, teile.anrede, ...teile.absaetze, `${teile.link.text}: ${teile.link.url}`, teile.gruss].join("\n\n") };
}
/** Die Teile des höflichen Entwurfs nach der Ablehnung (ohne Grund) und der Text zum Kopieren. */
export function kapitalCAnfrageAblehnungEntwurf(e: { ref: string; kunde: Pick<KapitalCKunde, "anrede" | "vorname" | "nachname"> }) {
  const E = KAPITAL_C_ANFRAGE.entwurf;
  const teile = E.ablehnung({ anrede: kapitalCAnrede(e.kunde) });
  const betreff = E.ablehnungBetreff(e.ref);
  return { betreff, teile, text: [`Betreff: ${betreff}`, teile.anrede, ...teile.absaetze, teile.schluss, teile.gruss].join("\n\n") };
}
/** Die Aufgabe an Justin nach dem Einreichen — fällig GENAU am zugesagten Werktag. */
export function kapitalCAnfrageAufgabe(e: { ref: string; d: Pick<KapitalCDaten, "kunde" | "parameter">; anfrage: KapitalCAnfrage; link: string }): { titel: string; text: string; faelligAm: string } {
  const I = KAPITAL_C_ANFRAGE.intern; const a = e.anfrage;
  const name = kapitalCName(e.d.kunde) || e.ref;
  const auswahl = kapitalCAnfrageAuswahl(kapitalCAuswahlBasis(e.d), { usd: a.rahmenUsd, laufzeitJahre: a.wahl.laufzeitJahre, llc: a.wahl.llc, fastTrack: a.wahl.fastTrack ?? null });
  return {
    titel: I.aufgabeTitel({ ref: e.ref, name, bisKurz: kapitalTag(a.faelligAm) }),
    text: I.aufgabeText({
      ref: e.ref, name, zeit: kapitalCBerlinZeit(a.am),
      auswahl: auswahl.zeilen.map((z) => `${z.label} ${z.wert}`).join(" · "),
      angaben: kapitalCAnfrageAngaben(e.d.kunde).map((z) => `${z.label} ${z.wert}`).join(" · "),
      binnen: kapitalCWerktageBinnen(a.werktage), spaetestens: kapitalCWochentagLang(a.faelligAm), link: e.link,
    }).join("\n"),
    faelligAm: a.faelligAm,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// STUFE 1: DAS EINREICHEN PRÜFEN (rein — die Route macht Link, Bremse, Roboter-Wand und Schreiben)
// ═══════════════════════════════════════════════════════════════════════════
/** Was für das Einreichen fehlt: wie die Annahme, nur ohne die Freigabe zur Unterschrift (die gibt erst die Prüfung). */
export function kapitalCAnfragePflichtFehlen(d: Pick<KapitalCDaten, "kunde" | "parameter" | "buergin">): string[] {
  return kapitalCPflichtFehlen({ ...d, parameter: { ...d.parameter, unterschriftFrei: true } });
}
export type KapitalCAnfrageEinreichenErgebnis =
  | { ok: true; wahl: KapitalCAnfrageWahl; rahmenUsd: number | null }
  | { ok: false; status: number; error: string; code: string; feld?: string; schon?: true };
/**
 * Die Eingabe des Einreichens (Body der Route): { laufzeitJahre, llc: { wunsch, alternative1, alternative2 }, fastTrack (nur bei
 * fastTrackWahl, true/false), rahmenUsd (mit Regler: muss dem gespeicherten Stand entsprechen), textHash (freiwillig: der Fingerabdruck
 * der Seite — weicht er ab, „neu laden“) }. KEINE Unterschrift, KEIN „gelesen“, KEIN „sofort beginnen“ — nichts davon gehört zu Stufe 1.
 * `hashGleich`: null = kein textHash geschickt.
 */
export function kapitalCAnfrageEinreichenPruefen(e: { d: Pick<KapitalCDaten, "kunde" | "parameter" | "buergin">; anfrage: KapitalCAnfrage | null; body: any; hashGleich: boolean | null }): KapitalCAnfrageEinreichenErgebnis {
  const par = e.d.parameter; const M = KAPITAL_C_ANFRAGE.meldung;
  if (par.pruefAnfrage !== true) return { ok: false, status: 409, error: M.nichtVorgesehen, code: "NICHT_VORGESEHEN" };
  if (e.anfrage) {
    if (!e.anfrage.freigegeben && !e.anfrage.abgelehnt) return { ok: false, status: 200, error: "", code: "SCHON", schon: true };
    return { ok: false, status: 409, error: M.entschieden, code: "ENTSCHIEDEN" };
  }
  const fehlt = kapitalCAnfragePflichtFehlen(e.d);
  if (fehlt.length) {
    const nurAngaben = fehlt.length === 1 && fehlt[0].startsWith("Auftraggeber:") && par.datenVomKunden;
    return nurAngaben ? { ok: false, status: 409, error: KAPITAL_C_ANFRAGE.stufe1.fehltAngaben, code: "ANGABEN" } : { ok: false, status: 409, error: KAPITAL_C_ANFRAGE.stufe1.gesperrt, code: "PFLICHTFELDER" };
  }
  const b = e.body ?? {};
  const jahre = Number(b.laufzeitJahre);
  if (!kapitalCLaufzeitGueltig(jahre, par)) return { ok: false, status: 400, error: KAPITAL_C_ANNAHME.fehltLaufzeit, code: "LAUFZEIT" };
  // E-506: bei einer bestehenden Gesellschaft steht der Name im Angebot — gleich, was der Browser schickt.
  const llc: ReturnType<typeof llcWahlPruefen> = par.bestand ? { ok: true, wahl: { wunsch: par.bestand.name, alternative1: "", alternative2: "" } } : llcWahlPruefen(b.llc);
  if (!llc.ok) return { ok: false, status: 400, error: llc.error, code: "LLC", feld: llc.feld };
  const ft: unknown = par.fastTrackWahl ? b.fastTrack : undefined;
  if (par.fastTrackWahl && ft !== true && ft !== false) return { ok: false, status: 400, error: KAPITAL_C_ANNAHME.fehltFastTrack, code: "FASTTRACK" };
  if (par.rahmenWahl && b.rahmenUsd !== undefined && b.rahmenUsd !== par.rahmenWahl.gewaehltUsd) return { ok: false, status: 409, error: M.neuLaden, code: "GEAENDERT" };
  if (e.hashGleich === false) return { ok: false, status: 409, error: M.neuLaden, code: "GEAENDERT" };
  return {
    ok: true,
    wahl: { laufzeitJahre: jahre, llc: llc.wahl, ...(par.fastTrackWahl ? { fastTrack: ft as boolean } : {}) },
    rahmenUsd: par.rahmenWahl ? par.rahmenWahl.gewaehltUsd : null,
  };
}
/** Die Anfrage, wie sie gespeichert wird (schalter.pruefAnfrage) — rein, damit der Prüfstand sie ohne Datenbank sieht. */
export function kapitalCAnfrageNeu(e: { d: Pick<KapitalCDaten, "parameter">; wahl: KapitalCAnfrageWahl; rahmenUsd: number | null; am: string; ip: string; userAgent: string; gueltigBis: string }): KapitalCAnfrage {
  const par = e.d.parameter; const werktage = kapitalCAntwortWerktage(par);
  const f = kapitalCAnfrageFristen(e.am, werktage);
  const ft = par.fastTrackWahl ? e.wahl.fastTrack === true : true;
  return {
    fassung: KAPITAL_C_ANFRAGE_FASSUNG, am: e.am, wahl: e.wahl, rahmenUsd: e.rahmenUsd,
    betragCents: par.betragCents, erfolgCents: par.erfolgCents, heuteCents: kapitalCHeuteCents(par, ft),
    ip: String(e.ip ?? "").slice(0, 80), userAgent: String(e.userAgent ?? "").slice(0, 500),
    werktage, faelligAm: f.faelligAm, erinnerungAm: f.erinnerungAm,
    ...(e.gueltigBis < f.faelligAm ? { gueltigBisVorher: e.gueltigBis } : {}),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE KUNDENSICHT ERGÄNZEN (GET /global/angebot/:token, kapitalCKundenSicht) — nur mit dem Schalter
// ═══════════════════════════════════════════════════════════════════════════
/**
 * Was die Seite für E-550 bekommt (Schlüssel `pruefAnfrage` der Kundensicht; ohne Schalter fehlt er):
 *   stand          „offen“ (Stufe 1 vor dem Einreichen) · „eingereicht“ (wartet, nur lesen) · „freigegeben“ (Stufe 2: normaler Abschluss)
 *   werktage/werktageSatz  die Zusage („innerhalb von ein bis drei Werktagen“)
 *   texte          der Bereich „Zur Prüfung einreichen“ (Stufe 1)
 *   einreichen     POST-Ziel der Stufe 1 (leer in den anderen Ständen)
 *   einreichenBereit / einreichenGesperrt   ob der Knopf frei ist — sonst der ruhige Satz
 *   basis          für „Ihre Auswahl“ live auf der Seite: kapitalCAnfrageAuswahl(basis, { usd, laufzeitJahre, llc, fastTrack })
 *   auswahl        die eingereichte Auswahl (eingereicht/freigegeben), fertig vom Server
 *   eingang        die Eingangsansicht (nur eingereicht)
 *   vorbelegung    Laufzeit, Namen (ohne „LLC“) und Fast-Track aus der Anfrage (eingereicht/freigegeben)
 *   kopfHinweis    Stufe 2: „Ihre Auswahl ist freigegeben …“ — kopfKnopf der Sprung dazu („Zu Ihrem Auftrag“)
 *   rahmenHinweis / angabenHinweis   die kurze Marke am festen Regler bzw. der Satz an den festen Angaben (eingereicht/freigegeben)
 *   nameHinweis / rechnerHinweis      eingereicht: warum der Name fest ist; der Rechner rechnet nur noch durch (eingereichte Laufzeit)
 *   eingereichtAm  ISO-Zeit des Einreichens (eingereicht/freigegeben)
 * Nachbesserung (Gegenprüfung): Dazu tauscht die Ergänzung Texte, die nach dem Einreichen bzw. vor dem Vertrag nicht mehr stimmen —
 * Angaben („Ihre Angaben“, Zweck „Prüfung“), die Frage „Wofür brauchen Sie meine Angaben?“, Hero-Knopf, Regler-Titel, Sprung des
 * Vertragslesers. Vertrag, Informationen, Widerruf, Übersicht und Annahme-Texte bleiben unberührt.
 */
export interface KapitalCAnfrageSicht {
  stand: "offen" | "eingereicht" | "freigegeben";
  werktage: number; werktageSatz: string;
  texte: KapitalCAnfrageTexte;
  einreichen: string;
  einreichenBereit: boolean; einreichenGesperrt: string | null;
  basis: KapitalCAuswahlBasis;
  auswahl: { titel: string; zeilen: { label: string; wert: string }[] } | null;
  eingang: KapitalCAnfrageEingangSicht | null;
  vorbelegung: { laufzeitJahre: number; llc: BegleitLlcWahl; fastTrack?: boolean } | null;
  kopfHinweis: string | null; kopfKnopf: string | null; rahmenHinweis: string | null; angabenHinweis: string | null;
  nameHinweis: string | null; rechnerHinweis: string | null;
  eingereichtAm: string | null;
}
/** Angaben-Texte vor der Freigabe (Stufe 1 und eingereicht): noch kein Vertrag — „Ihre Angaben“, Zweck „Prüfung“ (Art. 13 DSGVO). */
function angabenVorDemVertrag(body: KapitalCKundenSicht): Pick<KapitalCKundenSicht, "angaben"> | Record<string, never> {
  if (!body.angaben) return {};
  const N = KAPITAL_C_ANFRAGE.angaben;
  return { angaben: { ...body.angaben, texte: { ...body.angaben.texte, titel: N.titel, sub: N.sub, fertig: N.fertig, gespeichert: N.gespeichert, datenschutz: N.datenschutz } } };
}
/** Die Seite je Stand: die Frage „Wofür brauchen Sie meine Angaben?“ (vor der Freigabe), Hero-Knopf und Regler-Titel (nach dem Einreichen). */
function seiteJeStand(seite0: KapitalCKundenSicht["seite"], stand: "offen" | "eingereicht" | "freigegeben", mitRahmen: boolean): KapitalCKundenSicht["seite"] {
  const N = KAPITAL_C_ANFRAGE.angaben; const E = KAPITAL_C_ANFRAGE.eingang; const S2 = KAPITAL_C_ANFRAGE.stufe2; const SE = KAPITAL_C_ANFRAGE.seite;
  const tausch = (t: string, alt: string, neu: string) => String(t ?? "").split(alt).join(neu);
  // E-584 (Sichtprüfung): „vor Ihrem Auftrag“ statt „vor der Annahme“, „nach Ihrem Auftrag ein“ unter der Vorschau des Namens — in jedem Stand.
  const seite: KapitalCKundenSicht["seite"] = {
    ...seite0,
    ansprechpartner: { ...seite0.ansprechpartner, sub: tausch(seite0.ansprechpartner.sub, SE.ansprechAlt, SE.ansprechNeu) },
    llc: { ...seite0.llc, vorschauFuss: tausch(seite0.llc.vorschauFuss, SE.llcFussAlt, SE.llcFussNeu) },
  };
  const fragen = stand === "freigegeben" ? seite.fragen
    : { ...seite.fragen, liste: seite.fragen.liste.map((f) => (f.frage === N.frage ? { ...f, antwort: [N.antwort] } : f)) };
  if (stand === "offen") {
    // Stufe 1: „Fast-Track wählen“ — gebucht wird erst mit dem Auftrag in Stufe 2.
    const ft = seite.fastTrack;
    const fastTrack = ft && ft.kaestchen ? { ...ft, kaestchen: { ...ft.kaestchen, text: tausch(ft.kaestchen.text, KAPITAL_C_ANFRAGE.stufe1.fastTrackAlt, KAPITAL_C_ANFRAGE.stufe1.fastTrackNeu) } } : ft;
    return { ...seite, fragen, fastTrack };
  }
  const eingereicht = stand === "eingereicht";
  return {
    ...seite, fragen,
    hero: { ...seite.hero, knopf: eingereicht ? E.heroKnopf : mitRahmen ? S2.heroKnopf : seite.hero.knopf, ...(eingereicht ? { rateKnopf: E.rateKnopf } : {}) },
    // Eingereicht: der Rechner rechnet nur noch durch — kein „Wählen Sie …“ (die feine Zeile darunter nennt die eingereichte Laufzeit).
    ...(eingereicht ? { rechner: { ...seite.rechner, titel: E.rechnerTitel } } : {}),
    ...(seite.rahmen ? { rahmen: { ...seite.rahmen, titel: eingereicht ? E.rahmenTitel : S2.rahmenTitel, sub: eingereicht ? E.rahmen : S2.rahmenHinweis } } : {}),
  };
}
/**
 * Ergänzt die fertige Kundensicht der Fassung C (Muster „Nachbearbeitung“ wie E-540): Der heutige Code bleibt unberührt, nur das Ergebnis
 * bekommt den Schlüssel `pruefAnfrage` und — je nach Stand — die vorbelegte Laufzeit (konditionen.laufzeitVorschlagJahre), die Namen
 * (llcVorschlag), die Übersicht für diese Laufzeit, gesperrte Angaben (angaben.gesperrt) und in Stufe 1 den Sprung des Vertragslesers.
 * `fehlt` = kapitalCPflichtFehlen des Servers (mit „verloren“). Stand „abgelehnt“ kommt hier nie an (Link 410).
 */
export function kapitalCAnfrageSichtErgaenzen(body: KapitalCKundenSicht, e: { d: KapitalCDaten; anfrage: KapitalCAnfrage | null; token: string; leitung: boolean; fehlt: string[] }): KapitalCKundenSicht {
  const d = e.d; const par = d.parameter; const a = e.anfrage;
  const stand0 = kapitalCAnfrageStand(par, a);
  if (!stand0 || stand0 === "abgelehnt") return body;
  const stand = stand0;
  const werktage = a ? a.werktage : kapitalCAntwortWerktage(par);
  const T = kapitalCAnfrageTexte(werktage);
  const basis = kapitalCAuswahlBasis(d);
  const t = encodeURIComponent(e.token);
  const fehltAnfrage = kapitalCAnfragePflichtFehlen(d);
  const nurAngaben = fehltAnfrage.length === 1 && fehltAnfrage[0].startsWith("Auftraggeber:");
  // Interne Liste (Vorschau der Leitung): Die Freigabe zur Unterschrift gibt hier die Prüfung, nicht die Datei.
  const fehltIntern = stand === "freigegeben" ? e.fehlt : e.fehlt.map((x) => (x.startsWith("Freigabe zur Unterschrift") ? KAPITAL_C_ANFRAGE.intern.pflichtFreigabe : x));
  const sicht: KapitalCAnfrageSicht = {
    stand, werktage, werktageSatz: kapitalCWerktageSatz(werktage), texte: T,
    einreichen: stand === "offen" ? `/api/fiaon/global/angebot/${t}/kapital-pruefung` : "",
    einreichenBereit: stand === "offen" && fehltAnfrage.length === 0 && !e.leitung,
    einreichenGesperrt: stand !== "offen" ? null : e.leitung ? T.vorschau : fehltAnfrage.length ? (nurAngaben ? T.fehltAngaben : T.gesperrt) : null,
    basis, auswahl: null, eingang: null, vorbelegung: null, kopfHinweis: null, kopfKnopf: null, rahmenHinweis: null, angabenHinweis: null,
    nameHinweis: null, rechnerHinweis: null, eingereichtAm: null,
  };
  if (stand === "offen") {
    return {
      ...body,
      seite: seiteJeStand(body.seite, stand, !!par.rahmenWahl),
      ...angabenVorDemVertrag(body),
      annahme: { ...body.annahme, leserKnopf: T.leserKnopf, leserSatz: T.leserSatz },
      // Stufe 1 hat keine Unterschrift — auch wenn unterschriftFrei je true wäre (die Annahme sperrt dann ebenfalls, kapitalCAnfrageAnnahmeSperre).
      annahmeBereit: false,
      gesperrtGrund: KAPITAL_C_ANFRAGE.stufe1.unterschriftSpaeter,
      ...(body.fehlt ? { fehlt: fehltIntern } : {}),
      pruefAnfrage: sicht,
    };
  }
  // eingereicht / freigegeben: die Auswahl aus der Anfrage vorbelegen (Laufzeit, Namen, Fast-Track), Angaben und Rahmen gesperrt.
  const A = a!;
  const jahre = kapitalCLaufzeitGueltig(A.wahl.laufzeitJahre, par) ? A.wahl.laufzeitJahre : par.laufzeitVorschlagJahre;
  const llcStaemme = { wunsch: llcStamm(A.wahl.llc.wunsch), alternative1: llcStamm(A.wahl.llc.alternative1), alternative2: llcStamm(A.wahl.llc.alternative2) };
  const eingereicht = stand === "eingereicht";
  sicht.auswahl = kapitalCAnfrageAuswahl(basis, { usd: A.rahmenUsd, laufzeitJahre: jahre, llc: A.wahl.llc, fastTrack: A.wahl.fastTrack ?? null });
  sicht.vorbelegung = { laufzeitJahre: jahre, llc: llcStaemme, ...(typeof A.wahl.fastTrack === "boolean" ? { fastTrack: A.wahl.fastTrack } : {}) };
  sicht.eingereichtAm = A.am;
  sicht.eingang = eingereicht ? kapitalCAnfrageEingangSicht(d, A) : null;
  sicht.kopfHinweis = eingereicht ? null : KAPITAL_C_ANFRAGE.stufe2.kopfHinweis;
  sicht.kopfKnopf = eingereicht ? null : KAPITAL_C_ANFRAGE.stufe2.kopfKnopf;
  // Die kurze Marke direkt am festen Regler; den ganzen Satz trägt der Untertitel des Reglers (seiteJeStand).
  sicht.rahmenHinweis = par.rahmenWahl ? (eingereicht ? KAPITAL_C_ANFRAGE.eingang.rahmenMarke : KAPITAL_C_ANFRAGE.stufe2.rahmenMarke) : null;
  sicht.angabenHinweis = par.datenVomKunden ? (eingereicht ? KAPITAL_C_ANFRAGE.eingang.angaben : KAPITAL_C_ANFRAGE.stufe2.angabenHinweis) : null;
  sicht.nameHinweis = eingereicht && !par.bestand ? KAPITAL_C_ANFRAGE.eingang.name : null;
  sicht.rechnerHinweis = eingereicht ? KAPITAL_C_ANFRAGE.eingang.rechner(zahlwort(jahre)) : null;
  // Vor der Freigabe (eingereicht) die Angaben-Texte ohne „Vertrag“, danach (Stufe 2) wie bei jedem C-Angebot — nur fest.
  const angaben0 = eingereicht ? angabenVorDemVertrag(body).angaben ?? body.angaben : body.angaben;
  return {
    ...body,
    seite: seiteJeStand(body.seite, stand, !!par.rahmenWahl),
    konditionen: { ...body.konditionen, laufzeitVorschlagJahre: jahre },
    uebersicht: kapitalCBestellUebersicht(d, jahre),
    ...(body.uebersichtJe ? { uebersichtJe: { mit: kapitalCBestellUebersicht(d, jahre, true), ohne: kapitalCBestellUebersicht(d, jahre, false) } } : {}),
    ...(par.bestand ? {} : { llcVorschlag: llcStaemme }),
    ...(angaben0 ? { angaben: { ...angaben0, gesperrt: sicht.angabenHinweis ?? undefined } } : {}),
    // Eingereicht: der Sprung am Ende des Vertragslesers heißt „So geht es weiter“ (nicht „Weiter zur Prüfung“ — eingereicht ist schon).
    // E-584 (Sichtprüfung): Stufe 2 — ein warmer Satz über der Unterschrift, „Auftrag“ statt „Angebot annehmen“ unter „sofort beginnen“.
    ...(!eingereicht ? { annahme: { ...body.annahme, sub: KAPITAL_C_ANFRAGE.stufe2.annahmeSub, sofortUnter: String(body.annahme.sofortUnter ?? "").split(KAPITAL_C_ANFRAGE.stufe2.sofortAlt).join(KAPITAL_C_ANFRAGE.stufe2.sofortNeu) } } : {}),
    ...(eingereicht ? { annahme: { ...body.annahme, leserKnopf: KAPITAL_C_ANFRAGE.eingang.schritteTitel, leserSatz: KAPITAL_C_ANFRAGE.stufe1.leserSatzEingereicht }, annahmeBereit: false, gesperrtGrund: KAPITAL_C_ANFRAGE.eingang.text(kapitalCWerktageSatz(werktage)) } : {}),
    ...(body.fehlt ? { fehlt: fehltIntern } : {}),
    pruefAnfrage: sicht,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// DAS CHEFBÜRO (Liste „Individualangebote“, kapitalCListenEintrag) — rein
// ═══════════════════════════════════════════════════════════════════════════
/** Darf das Chefbüro freigeben oder ablehnen? null = frei, sonst der Grund (eine Quelle für Liste, Routen und Prüfstand). */
export function kapitalCAnfrageEntscheidungPruefen(e: { status: string; anfrage: KapitalCAnfrage | null }): { freigeben: string | null; ablehnen: string | null } {
  const C = KAPITAL_C_ANFRAGE.chef;
  if (e.status !== "offen") return { freigeben: C.nichtOffen, ablehnen: C.nichtOffen };
  if (!e.anfrage) return { freigeben: C.nurEingereicht, ablehnen: C.nurEingereicht };
  if (e.anfrage.freigegeben) return { freigeben: C.schonFreigegeben(kapitalCBerlinDatum(e.anfrage.freigegeben.am)), ablehnen: C.nurEingereicht };
  if (e.anfrage.abgelehnt) return { freigeben: C.nurEingereicht, ablehnen: C.schonAbgelehnt(kapitalCBerlinDatum(e.anfrage.abgelehnt.am)) };
  return { freigeben: null, ablehnen: null };
}
/**
 * Der Block der Liste (nur mit Schalter oder gespeicherter Anfrage; sonst null — die Liste bleibt byte-gleich). Felder für Etappe 2:
 * stand, statusText, werktage, zeile („Prüfung angefragt am … · Entscheidung zugesagt bis …“), am, faelligAm, spaetestens, auswahl, angaben,
 * ip, userAgent, Marken (eingangMailAm, eingangVersuche, eingangFehler, aufgabeAm, pruefMailAm, erinnertAm), freigegeben/abgelehnt mit
 * Zeile und Entwurf, entwurfText (Text zum Kopieren, wenn der Entwurf in js@ nicht angelegt werden konnte), Hinweise der Knöpfe.
 */
export function kapitalCAnfrageListe(e: { d: KapitalCDaten; anfrage: KapitalCAnfrage | null; status: string; heute: string; link: string | null }): { anfrage: Record<string, unknown>; knoepfe: { anfrageFreigeben: string | null; anfrageAblehnen: string | null } } | null {
  const d = e.d; const par = d.parameter; const a = e.anfrage; const C = KAPITAL_C_ANFRAGE.chef;
  if (par.pruefAnfrage !== true && !a) return null;
  const stand = e.status === "angenommen" && a?.freigegeben ? "angenommen" : kapitalCAnfrageStand(par, a) ?? "offen";
  const werktage = a ? a.werktage : kapitalCAntwortWerktage(par);
  const ent = kapitalCAnfrageEntscheidungPruefen({ status: e.status, anfrage: a });
  const auswahl = a ? kapitalCAnfrageAuswahl(kapitalCAuswahlBasis(d), { usd: a.rahmenUsd, laufzeitJahre: a.wahl.laufzeitJahre, llc: a.wahl.llc, fastTrack: a.wahl.fastTrack ?? null }) : null;
  // Nachbesserung (Gegenprüfung Code): Text und Zeile mit dem AKTUELLEN „gültig bis“ — nach einer Verlängerung stimmt sonst das Datum nicht.
  const entwurfText = a?.freigegeben?.entwurf?.startsWith("nicht angelegt") && e.link
    ? kapitalCAnfrageFreigabeEntwurf({ ref: d.ref, kunde: d.kunde, gueltigBis: d.gueltigBis, link: e.link }).text
    : a?.abgelehnt?.entwurf?.startsWith("nicht angelegt") ? kapitalCAnfrageAblehnungEntwurf({ ref: d.ref, kunde: d.kunde }).text : null;
  // Nachbesserung (Gegenprüfung Code): Abgelaufen oder zurückgezogen sagt der Block das — nie „kann jetzt unterschreiben“.
  const zu = e.status === "abgelaufen" ? "abgelaufen" : e.status === "zurueckgezogen" ? "zurückgezogen" : null;
  const statusText = stand === "angenommen" ? C.statusAngenommen : stand === "abgelehnt" ? C.statusAbgelehnt
    : stand === "freigegeben" ? (zu ? C.statusFreigegebenZu(zu) : C.statusFreigegeben)
    : stand === "eingereicht" ? (zu ? C.statusEingereichtZu(zu) : C.statusEingereicht)
    : zu ? C.statusOffenZu(zu) : C.statusOffen;
  return {
    anfrage: {
      stand, werktage, werktageSatz: kapitalCWerktageSatz(werktage), statusText,
      am: a?.am ?? null, faelligAm: a?.faelligAm ?? null, spaetestens: a ? kapitalCWochentagLang(a.faelligAm) : null,
      zeile: a ? C.zeile({ am: kapitalCBerlinZeit(a.am), spaetestens: kapitalCWochentagLang(a.faelligAm), rest: a.freigegeben || a.abgelehnt ? "entschieden" : e.status !== "offen" ? C.restZu : C.rest(kapitalCAnfrageRest(e.heute, a.faelligAm)) }) : null,
      auswahl, angaben: a ? kapitalCAnfrageAngaben(d.kunde) : null,
      ip: a?.ip ?? null, userAgent: a?.userAgent ?? null,
      eingangMailAm: a?.eingangMailAm ?? null, eingangVersuche: Number(a?.eingangVersuche ?? 0), eingangFehler: a?.eingangFehler ?? null,
      aufgabeAm: a?.aufgabeAm ?? null, pruefMailAm: a?.pruefMailAm ?? null, pruefMailVersuche: Number(a?.pruefMailVersuche ?? 0), erinnertAm: a?.erinnertAm ?? null,
      freigegeben: a?.freigegeben ? { ...a.freigegeben, zeile: C.freigegebenZeile({ am: kapitalCBerlinZeit(a.freigegeben.am), von: a.freigegeben.von || "—", bis: kapitalTag(d.gueltigBis) }) } : null,
      abgelehnt: a?.abgelehnt ? { ...a.abgelehnt, zeile: C.abgelehntZeile({ am: kapitalCBerlinZeit(a.abgelehnt.am), von: a.abgelehnt.von || "—", grund: a.abgelehnt.grund ?? "" }) } : null,
      entwurfText,
      freigebenHinweis: C.freigebenHinweis, ablehnenHinweis: C.ablehnenHinweis,
      // Nachbesserung: die Prüfliste über den Knöpfen und die sachlichen Gründe fürs Ablehnen (eine Quelle für Seite und Server).
      pruefListe: C.pruefListe, ablehnGruende: [...C.ablehnGruende],
    },
    knoepfe: { anfrageFreigeben: ent.freigeben, anfrageAblehnen: ent.ablehnen },
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// SCHUTZ GEGEN EINEN ÄLTEREN SKRIPTSTAND (wie E-540 Kritik #1) — rein
// ═══════════════════════════════════════════════════════════════════════════
/** Die letzte Marke der Prüfung vor dem Auftrag im Verlauf — true/false, oder null, wenn sie nie jemand gesetzt hat. */
export function kapitalCAnfrageMarkeImVerlauf(verlauf: unknown): boolean | null {
  let v = verlauf;
  for (let i = 0; i < 2 && typeof v === "string"; i++) { try { v = JSON.parse(v); } catch { return null; } }
  if (!Array.isArray(v)) return null;
  for (let i = v.length - 1; i >= 0; i--) {
    const x = v[i] as { pruefAnfrage?: unknown } | null;
    if (x && typeof x === "object" && typeof x.pruefAnfrage === "boolean") return x.pruefAnfrage;
  }
  return null;
}
/** Offenes Angebot, laut Verlauf mit Prüfung vor dem Auftrag, in den Parametern ohne (und ohne Anfrage) — dann ist die Unterschrift gesperrt. */
export function kapitalCAnfrageVerloren(z: { status?: unknown; verlauf?: unknown }, par: Pick<KapitalCParameter, "pruefAnfrage">): boolean {
  return String(z.status) === "offen" && par.pruefAnfrage !== true && kapitalCAnfrageMarkeImVerlauf(z.verlauf) === true;
}
/** Hilfe für Skript und Prüfstand: der Satz der Laufzusammenfassung. */
export function kapitalCAnfrageLaufZeile(par: Pick<KapitalCParameter, "pruefAnfrage" | "antwortWerktage">): string {
  return par.pruefAnfrage === true
    ? `Prüfung vor dem Auftrag (E-550): an — der Kunde reicht zur Prüfung ein (keine Bestellung), ihr gebt im Chefbüro frei oder lehnt ab; Antwort zugesagt ${kapitalCWerktageSatz(kapitalCAntwortWerktage(par))}. Die Unterschrift öffnet erst „Freigeben“.`
    : "Prüfung vor dem Auftrag (E-550): aus.";
}
