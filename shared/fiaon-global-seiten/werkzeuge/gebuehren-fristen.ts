// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DATEN: US-GEBÜHREN UND FRISTEN 2027 JE BUNDESSTAAT (25.11.2026, E-530 Korb A2, Punkt A8)
//
// Die Zeilen der Datenseite /business/wissen/us-gebuehren-fristen-2027 (EN /en/business/knowledge/us-state-fees-deadlines-2027),
// der CSV-Datei client/public/daten/us-gebuehren-fristen-2027.csv und des Datenblocks „Dataset“. Zuerst Delaware, Florida,
// Wyoming, dann die Fristen des Bundes (IRS, FinCEN).
//
// KEINE NEUE ZAHL: Jeder Betrag und jede Frist kommt aus den Werkzeug-Modulen — Fristen-Planer (fristen-planer.ts, auch
// seine Rechnung fristenPlan), Delaware Franchise Tax (delaware-franchise-tax.ts, auch die Vorauszahlungstermine aus seiner
// Rechnung) und Jahreskosten (llc-jahreskosten.ts, die Gründungsgebühren) —, jede Quelle ist die Adresse, die dort an der
// Zahl steht (`quelle`), der Stand der Tag der Prüfung (`stand`). Ändert sich eine Zahl im Modul, ändert sich die Zeile mit;
// die CSV-Datei schreibt scripts/pruef-e530-a2-werkzeuge.ts --csv-schreiben neu (der Prüfstand meldet eine alte Datei).
// Wortregeln: Dauern als Zahlwort, kein „bis zu“, kein „Zins“, keine Zusage — Gebühren setzen die Staaten fest.
// Rechnet beim Import, aber nie mit Wurf: Ein Fehler steht in GF_FEHLER (der Prüfstand meldet ihn), die Seite lädt weiter.
// ═══════════════════════════════════════════════════════════════════════════
import { datumText, prozentText, usdText, type Werkzeug, type WerkzeugSprache, type WerkzeugZahl, type Zweisprachig } from "./kern";
import { WERKZEUG as FRISTEN, fristenPlan, floridaBericht, delawareLlcSteuer, wochentag, type Frist } from "./fristen-planer";
import { WERKZEUG as DELAWARE } from "./delaware-franchise-tax";
import { WERKZEUG as JAHRESKOSTEN } from "./llc-jahreskosten";
import { WERKZEUG_BASIS, WERKZEUG_DATENSEITE, werkzeugStand } from "./zitieren";

/** Das Jahr der Tabelle — Fälligkeiten 2027, meist für das Steuerjahr 2026. */
export const GF_JAHR = WERKZEUG_DATENSEITE.jahr;
/** Die Adressen der Datenseite und der CSV-Datei (eine Datei für beide Sprachen, Spalten zweisprachig). */
export const GF_PFAD = WERKZEUG_DATENSEITE.pfad;
/** Der Name, unter dem die Tabelle zitiert wird — Titel der Seite, Zitierzeile und Name im Datenblock „Dataset“. */
export const GF_TITEL = WERKZEUG_DATENSEITE.titel;
export const GF_CSV_PFAD = "/daten/us-gebuehren-fristen-2027.csv";
export const GF_CSV_URL = `${WERKZEUG_BASIS}${GF_CSV_PFAD}`;

export type GfStaat = "delaware" | "florida" | "wyoming" | "bund";
export type GfForm = "llc" | "llc-einzel" | "corp" | "beide";
/** Was der Betrag ist: Gebühr des Staats, Steuer, Strafe — oder nur eine Frist ohne eigenen Betrag. */
export type GfArt = "gebuehr" | "steuer" | "strafe" | "frist";

export interface GfZeile {
  /** Maschinenwert, fest (CSV-Spalte id). */
  id: string;
  staat: GfStaat;
  form: GfForm;
  art: GfArt;
  posten: Zweisprachig;
  /** Betrag als Text; „—“, wenn die Zeile keinen Betrag hat. */
  betrag: Zweisprachig;
  /** Betrag in US-Dollar (Spanne: kleinster und größter Wert); null = kein fester Betrag. */
  min: number | null;
  max: number | null;
  faellig: Zweisprachig;
  /** Das eine Datum im Jahr 2027 (ISO), wenn es eines gibt. */
  datum: string | null;
  /** Amtliche Quellen der Zeile (https), aus den Modulen. */
  quellen: string[];
  /** Tag der Prüfung (jüngster Stand der verwendeten Zahlen). */
  stand: string;
}

/** Fehler beim Aufbau (leer = alles da) — der Prüfstand meldet jeden. */
export const GF_FEHLER: string[] = [];

const STAATEN_WORT: Record<GfStaat, Zweisprachig> = {
  delaware: { de: "Delaware", en: "Delaware" },
  florida: { de: "Florida", en: "Florida" },
  wyoming: { de: "Wyoming", en: "Wyoming" },
  bund: { de: "Bund (IRS, FinCEN)", en: "Federal (IRS, FinCEN)" },
};
const FORM_WORT: Record<GfForm, Zweisprachig> = {
  llc: { de: "LLC", en: "LLC" },
  "llc-einzel": { de: "LLC mit einem Eigentümer aus dem Ausland", en: "LLC with one foreign owner" },
  corp: { de: "Corporation", en: "Corporation" },
  beide: { de: "LLC und Corporation", en: "LLC and corporation" },
};
export const gfStaatWort = (s: GfStaat, sp: WerkzeugSprache): string => STAATEN_WORT[s][sp];
export const gfFormWort = (f: GfForm, sp: WerkzeugSprache): string => FORM_WORT[f][sp];

/** Die festen Wörter der Tabellen (Kopf, Fußnoten) — Seite, CSV und Datenblock lesen dieselben. */
export const GF_WORTE = {
  de: {
    kopf: ["Posten", "Rechtsform", "Betrag", `Fällig ${GF_JAHR}`, "Quelle"],
    ohne: "—",
    stand: (d: string) => `Stand: ${d}, abgeglichen mit den genannten amtlichen Quellen. Die Staaten und die IRS können Beträge und Fristen ändern.`,
  },
  en: {
    kopf: ["Item", "Legal form", "Amount", `Due in ${GF_JAHR}`, "Source"],
    ohne: "—",
    stand: (d: string) => `As of ${d}, checked against the official sources named. The states and the IRS may change amounts and deadlines.`,
  },
} as const;

// ── Zahlen aus den Modulen ──────────────────────────────────────────────────
const FEHLT: WerkzeugZahl = { wert: Number.NaN, quelle: "", stand: "" };
/** Eine Zahl eines Moduls — fehlt sie, steht der Fehler in GF_FEHLER und die Zeile zeigt NaN (der Prüfstand fällt). */
function zahl(w: Werkzeug, key: string): WerkzeugZahl {
  const z = w.zahlen[key];
  if (!z) GF_FEHLER.push(`${w.key}: Zahl „${key}“ fehlt`);
  return z ?? FEHLT;
}
/** Eine Quelle eines Moduls über einen eindeutigen Teil ihrer Adresse (für Fristen ohne eigene Zahl). */
function quelle(w: Werkzeug, teil: string): string {
  const q = w.quellen.find((x) => x.url.includes(teil));
  if (!q) GF_FEHLER.push(`${w.key}: Quelle „${teil}“ fehlt`);
  return q?.url ?? "";
}
const F = (k: string) => zahl(FRISTEN, k);
const D = (k: string) => zahl(DELAWARE, k);
const J = (k: string) => zahl(JAHRESKOSTEN, k);

const u = (n: number, sp: WerkzeugSprache) => usdText(n, sp);
const p = (n: number, sp: WerkzeugSprache) => prozentText(n, sp);
const d = (iso: string, sp: WerkzeugSprache) => datumText(iso, sp);
const iso = (j: number, m: number, t: number) => `${j}-${String(m).padStart(2, "0")}-${String(t).padStart(2, "0")}`;
/** Beide Sprachen aus einer Formel. */
const zw = (f: (sp: WerkzeugSprache) => string): Zweisprachig => ({ de: f("de"), en: f("en") });
const OHNE: Zweisprachig = { de: GF_WORTE.de.ohne, en: GF_WORTE.en.ohne };
/** Dauern als Zahlwort (Sprachleitfaden) — die Zahl kommt aus dem Modul, das Wort von hier. */
const ZAHLWORT: Record<number, Zweisprachig> = { 6: { de: "sechs", en: "six" }, 60: { de: "sechzig", en: "sixty" } };
const zahlwort = (n: number, sp: WerkzeugSprache) => ZAHLWORT[n]?.[sp] ?? String(n);
/** Dasselbe Zahlwort für die Seitentexte (../e530-a2-werkzeuge.ts). */
export const gfZahlwort = zahlwort;
const WOCHENENDE: Record<number, Zweisprachig> = { 0: { de: "Sonntag", en: "Sunday" }, 6: { de: "Samstag", en: "Saturday" } };
/** Ein Datum der IRS; fällt es auf ein Wochenende, sagt die Zeile, dass der nächste Werktag gilt (wie der Fristen-Planer). */
function irsDatum(datum: string, sp: WerkzeugSprache): string {
  const w = WOCHENENDE[wochentag(datum)];
  if (!w) return d(datum, sp);
  return sp === "en" ? `${d(datum, sp)} (a ${w.en}: the next working day applies)` : `${d(datum, sp)} (ein ${w.de}: es gilt der nächste Werktag)`;
}
const standVon = (zahlen: WerkzeugZahl[]): string => zahlen.map((z) => z.stand).filter(Boolean).sort().pop() ?? "";
const einmal = (liste: string[]): string[] => Array.from(new Set(liste.filter(Boolean)));

/** Die Fristen 2027 aus der Rechnung des Fristen-Planers — Gründung im März des Vorjahres, Konten und Zahlungen angekreuzt. */
function plan(staat: string, art: string): Frist[] {
  return fristenPlan({ staat, art, gruendung: `${GF_JAHR - 1}-03-15`, start: GF_JAHR, konten: true, "us-geschaeft": false, zahlungen: true, mitarbeiter: false })
    .filter((f) => f.datum.startsWith(`${GF_JAHR}-`));
}
function frist(liste: Frist[], typ: Frist["typ"]): string {
  const f = liste.find((x) => x.typ === typ);
  if (!f) GF_FEHLER.push(`fristen-planer: keine Frist „${typ}“ im Jahr ${GF_JAHR}`);
  return f?.datum ?? "";
}

/** Die Kennzahlen der Seite (Kopf, Kurz, Fragen) — dieselben Werte wie in den Zeilen, aus denselben Modulen. */
export interface GfKennzahlen {
  deLlcNeu: number; deLlcAlt: number; deLlcNeuAb: number; deLlcDatum: string; deLlcAltDatum: string;
  deCorpDatum: string; deBericht: number;
  flLlc: number; flCorp: number; flZuschlag: number; flBeginn: string; flEnde: string;
  wyMindest: number; wyProzent: number; wyAufloesungTage: number;
  irs5472Datum: string;
}
/** Die Quellen der Zahlen hinter den Kennzahlen — gfQuellen() nimmt sie mit, auch wenn eine Kennzahl in keiner Zeile steht. */
export const GF_KENNZAHLEN_QUELLEN: string[] = [];
export const GF_KENNZAHLEN: GfKennzahlen = {
  deLlcNeu: Number.NaN, deLlcAlt: Number.NaN, deLlcNeuAb: Number.NaN, deLlcDatum: "", deLlcAltDatum: "", deCorpDatum: "", deBericht: Number.NaN,
  flLlc: Number.NaN, flCorp: Number.NaN, flZuschlag: Number.NaN, flBeginn: "", flEnde: "", wyMindest: Number.NaN, wyProzent: Number.NaN, wyAufloesungTage: Number.NaN, irs5472Datum: "",
};

function baue(): GfZeile[] {
  const zeilen: GfZeile[] = [];
  const neu = (z: Omit<GfZeile, "stand" | "quellen"> & { zahlen: WerkzeugZahl[]; extra?: string[] }) => {
    const { zahlen, extra, ...rest } = z;
    // Eine Zeile ohne eigene Zahl (nur Frist und Quelle des Fristen-Planers) trägt den Stand dieses Moduls.
    zeilen.push({ ...rest, quellen: einmal([...zahlen.map((x) => x.quelle), ...(extra ?? [])]), stand: standVon(zahlen) || werkzeugStand(FRISTEN) });
  };
  const steuerjahr = GF_JAHR - 1;
  const deLlc = plan("delaware", "llc-einzel");
  const deCorp = plan("delaware", "corp");
  const flLlc = plan("florida", "llc-einzel");
  const flCorp = plan("florida", "corp");
  const wy = plan("wyoming", "llc-einzel");

  // ── Delaware ──────────────────────────────────────────────────────────────
  const deLlcFaellig = frist(deLlc, "de-llc");
  const deCorpFaellig = frist(deCorp, "de-corp");
  neu({ id: "de-llc-gruendung", staat: "delaware", form: "llc", art: "gebuehr",
    posten: { de: "Gründung beim Staat (Certificate of Formation)", en: "Formation with the state (certificate of formation)" },
    betrag: zw((sp) => u(J("deGruendung").wert, sp)), min: J("deGruendung").wert, max: J("deGruendung").wert,
    faellig: { de: "mit der Gründung", en: "on formation" }, datum: null, zahlen: [J("deGruendung")] });
  neu({ id: "de-llc-jahressteuer", staat: "delaware", form: "llc", art: "steuer",
    posten: zw((sp) => (sp === "en" ? `Annual tax for tax year ${steuerjahr}; no annual report` : `Jahressteuer (Annual Tax) für das Steuerjahr ${steuerjahr}; kein Jahresbericht`)),
    betrag: zw((sp) => u(delawareLlcSteuer(steuerjahr), sp)), min: delawareLlcSteuer(steuerjahr), max: delawareLlcSteuer(steuerjahr),
    // deLlcAlt und deLlcNeuAb: das Gesetz (House Bill 400), das die Steuer anhob — Fußnote und Frage der Seite nennen es.
    faellig: zw((sp) => d(deLlcFaellig, sp)), datum: deLlcFaellig, zahlen: [F("deLlcNeu"), F("deLlcMonat"), F("deLlcTag"), F("deLlcAlt"), F("deLlcNeuAb")] });
  neu({ id: "de-llc-verzug", staat: "delaware", form: "llc", art: "strafe",
    posten: { de: "Verzug bei der Jahressteuer", en: "Late payment of the annual tax" },
    betrag: zw((sp) => (sp === "en" ? `${u(J("deVerzug").wert, sp)} penalty plus ${p(J("deVerzugProzent").wert, sp)} a month on tax and penalty` : `${u(J("deVerzug").wert, sp)} Strafe plus ${p(J("deVerzugProzent").wert, sp)} je Monat auf Steuer und Strafe`)),
    min: J("deVerzug").wert, max: null,
    faellig: zw((sp) => (sp === "en" ? `after ${d(deLlcFaellig, sp)}` : `nach dem ${d(deLlcFaellig, sp)}`)), datum: null, zahlen: [J("deVerzug"), J("deVerzugProzent")] });
  neu({ id: "de-corp-bericht", staat: "delaware", form: "corp", art: "gebuehr",
    posten: zw((sp) => (sp === "en" ? `Annual report for ${steuerjahr}` : `Annual Report (Jahresbericht) für ${steuerjahr}`)),
    betrag: zw((sp) => u(F("deBericht").wert, sp)), min: F("deBericht").wert, max: F("deBericht").wert,
    faellig: zw((sp) => d(deCorpFaellig, sp)), datum: deCorpFaellig, zahlen: [F("deBericht"), F("deCorpMonat"), F("deCorpTag")] });
  neu({ id: "de-corp-mindest", staat: "delaware", form: "corp", art: "steuer",
    posten: zw((sp) => (sp === "en" ? `Franchise tax for tax year ${steuerjahr}: minimum` : `Franchise Tax für das Steuerjahr ${steuerjahr}: Mindestbetrag`)),
    betrag: zw((sp) => (sp === "en" ? `${u(D("aktienMindest").wert, sp)} (authorised shares method) or ${u(D("kapitalMindest").wert, sp)} (assumed par value capital method)` : `${u(D("aktienMindest").wert, sp)} nach genehmigten Aktien oder ${u(D("kapitalMindest").wert, sp)} nach angenommenem Nennwert-Kapital`)),
    min: D("aktienMindest").wert, max: D("kapitalMindest").wert,
    faellig: zw((sp) => d(deCorpFaellig, sp)), datum: deCorpFaellig, zahlen: [D("aktienMindest"), D("kapitalMindest")] });
  neu({ id: "de-corp-hoechst", staat: "delaware", form: "corp", art: "steuer",
    posten: zw((sp) => (sp === "en" ? `Franchise tax for tax year ${steuerjahr}: maximum` : `Franchise Tax für das Steuerjahr ${steuerjahr}: Höchstbetrag`)),
    betrag: zw((sp) => (sp === "en" ? `${u(D("hoechst").wert, sp)}; large corporate filers ${u(D("grossFiler").wert, sp)}` : `${u(D("hoechst").wert, sp)}; Large Corporate Filer ${u(D("grossFiler").wert, sp)}`)),
    min: D("hoechst").wert, max: D("grossFiler").wert,
    faellig: zw((sp) => d(deCorpFaellig, sp)), datum: deCorpFaellig, zahlen: [D("hoechst"), D("grossFiler")] });
  // Vorauszahlungen: die Termine aus der Rechnung des Delaware-Werkzeugs (Corporation mit hoher Steuer, Steuerjahr 2027).
  const voraus = DELAWARE.rechne({ art: "corporation", steuerjahr: String(GF_JAHR), aktien: 20_000_000, "ohne-nennwert": false, nennwert: 0.001, ausgegeben: 15_000_000, vermoegen: 60_000_000, grossfiler: false }, "de").termine ?? [];
  const vTermin = (k: string) => { const t = voraus.find((x) => x.schluessel === k); if (!t) GF_FEHLER.push(`delaware-franchise-tax: kein Termin „${k}“`); return t?.datum ?? ""; };
  const [v1, v2, v3, vRest] = ["voraus-1", "voraus-2", "voraus-3", "rest"].map(vTermin);
  neu({ id: "de-corp-voraus", staat: "delaware", form: "corp", art: "frist",
    posten: zw((sp) => (sp === "en" ? `Estimated payments for tax year ${GF_JAHR} where the tax is ${u(D("vorauszahlungAb").wert, sp)} or more` : `Vorauszahlungen für das Steuerjahr ${GF_JAHR}, wenn die Steuer ${u(D("vorauszahlungAb").wert, sp)} oder mehr beträgt`)),
    betrag: zw((sp) => (sp === "en" ? `${p(D("vorausErste").wert, sp)}, ${p(D("vorausZweite").wert, sp)} and ${p(D("vorausDritte").wert, sp)} of the tax` : `${p(D("vorausErste").wert, sp)}, ${p(D("vorausZweite").wert, sp)} und ${p(D("vorausDritte").wert, sp)} der Steuer`)),
    min: null, max: null,
    faellig: zw((sp) => (sp === "en" ? `${d(v1, sp)}, ${d(v2, sp)} and ${d(v3, sp)}; the balance on ${d(vRest, sp)}` : `${d(v1, sp)}, ${d(v2, sp)} und ${d(v3, sp)}; der Rest am ${d(vRest, sp)}`)),
    datum: null, zahlen: [D("vorauszahlungAb"), D("vorausErste"), D("vorausZweite"), D("vorausDritte")] });
  neu({ id: "de-corp-verzug", staat: "delaware", form: "corp", art: "strafe",
    posten: { de: "Verzug bei Jahresbericht und Franchise Tax", en: "Late filing of the annual report and franchise tax" },
    betrag: zw((sp) => (sp === "en" ? `${u(D("verzugStrafe").wert, sp)} penalty plus ${p(D("verzugProzentMonat").wert, sp)} a month on tax and penalty` : `${u(D("verzugStrafe").wert, sp)} Strafe plus ${p(D("verzugProzentMonat").wert, sp)} je Monat auf Steuer und Strafe`)),
    min: D("verzugStrafe").wert, max: null,
    faellig: zw((sp) => (sp === "en" ? `after ${d(deCorpFaellig, sp)}` : `nach dem ${d(deCorpFaellig, sp)}`)), datum: null, zahlen: [D("verzugStrafe"), D("verzugProzentMonat")] });

  // ── Florida ───────────────────────────────────────────────────────────────
  const flFaellig = frist(flLlc, "fl-bericht");
  const flFenster = (sp: WerkzeugSprache) => (sp === "en"
    ? `${d(iso(GF_JAHR, 1, 1), sp)} to ${d(flFaellig, sp)}; first in the year after formation`
    : `${d(iso(GF_JAHR, 1, 1), sp)} bis ${d(flFaellig, sp)}; erstmals im Jahr nach der Gründung`);
  neu({ id: "fl-llc-gruendung", staat: "florida", form: "llc", art: "gebuehr",
    posten: { de: "Gründung: Articles of Organization und Benennung des Registered Agent", en: "Formation: articles of organization and designation of the registered agent" },
    betrag: zw((sp) => (sp === "en" ? `${u(J("flArticles").wert + J("flAgent").wert, sp)} (${u(J("flArticles").wert, sp)} and ${u(J("flAgent").wert, sp)})` : `${u(J("flArticles").wert + J("flAgent").wert, sp)} (${u(J("flArticles").wert, sp)} und ${u(J("flAgent").wert, sp)})`)),
    min: J("flArticles").wert + J("flAgent").wert, max: J("flArticles").wert + J("flAgent").wert,
    faellig: { de: "mit der Gründung", en: "on formation" }, datum: null, zahlen: [J("flArticles"), J("flAgent")] });
  neu({ id: "fl-llc-bericht", staat: "florida", form: "llc", art: "gebuehr",
    posten: zw(() => `Annual Report ${GF_JAHR}`),
    betrag: zw((sp) => (sp === "en" ? `${u(floridaBericht(false), sp)} (${u(F("flBerichtLlc").wert, sp)} fee and ${u(F("flZusatz").wert, sp)} supplemental fee)` : `${u(floridaBericht(false), sp)} (${u(F("flBerichtLlc").wert, sp)} Gebühr und ${u(F("flZusatz").wert, sp)} Zusatzgebühr)`)),
    min: floridaBericht(false), max: floridaBericht(false),
    faellig: zw(flFenster), datum: flFaellig, zahlen: [F("flBerichtLlc"), F("flZusatz"), F("flMonat"), F("flTag")] });
  neu({ id: "fl-corp-bericht", staat: "florida", form: "corp", art: "gebuehr",
    posten: zw(() => `Annual Report ${GF_JAHR}`),
    betrag: zw((sp) => (sp === "en" ? `${u(floridaBericht(true), sp)} (${u(F("flBerichtCorp").wert, sp)} fee and ${u(F("flZusatz").wert, sp)} supplemental fee)` : `${u(floridaBericht(true), sp)} (${u(F("flBerichtCorp").wert, sp)} Gebühr und ${u(F("flZusatz").wert, sp)} Zusatzgebühr)`)),
    min: floridaBericht(true), max: floridaBericht(true),
    faellig: zw(flFenster), datum: frist(flCorp, "fl-bericht"), zahlen: [F("flBerichtCorp"), F("flZusatz")], extra: [quelle(FRISTEN, "607.1622")] });
  neu({ id: "fl-zuschlag", staat: "florida", form: "beide", art: "strafe",
    posten: zw((sp) => (sp === "en" ? `Late fee if the annual report is filed after ${d(flFaellig, sp)}` : `Zuschlag, wenn der Annual Report nach dem ${d(flFaellig, sp)} eingeht`)),
    betrag: zw((sp) => u(F("flZuschlag").wert, sp)), min: F("flZuschlag").wert, max: F("flZuschlag").wert,
    faellig: zw((sp) => (sp === "en" ? `after ${d(flFaellig, sp)}` : `nach dem ${d(flFaellig, sp)}`)), datum: null, zahlen: [F("flZuschlag")] });
  neu({ id: "fl-aufloesung", staat: "florida", form: "beide", art: "frist",
    posten: { de: "Auflösung, wenn der Annual Report fehlt", en: "Dissolution if the annual report is missing" },
    betrag: OHNE, min: null, max: null,
    faellig: { de: `24. September ${GF_JAHR} (vierter Freitag), wenn der Bericht am 17. September ${GF_JAHR} (dritter Freitag) noch fehlt`, en: `24 September ${GF_JAHR} (fourth Friday) if the report is still missing on 17 September ${GF_JAHR} (third Friday)` },
    datum: null, zahlen: [], extra: [quelle(FRISTEN, "605.0714"), quelle(FRISTEN, "607.1420")] });
  const flF1120 = frist(flCorp, "fl-f1120");
  neu({ id: "fl-corp-f1120", staat: "florida", form: "corp", art: "frist",
    posten: zw((sp) => (sp === "en" ? `Florida corporate income tax return F-1120 (tax year ${steuerjahr}), also when no tax is due` : `Steuererklärung F-1120 (Steuerjahr ${steuerjahr}), auch ohne Steuer`)),
    betrag: OHNE, min: null, max: null,
    faellig: zw((sp) => irsDatum(flF1120, sp)), datum: flF1120, zahlen: [F("flF1120Monat"), F("flF1120Tag")] });

  // ── Wyoming ───────────────────────────────────────────────────────────────
  const wyBeispiel = frist(wy, "wy-bericht");
  neu({ id: "wy-llc-gruendung", staat: "wyoming", form: "llc", art: "gebuehr",
    posten: { de: "Gründung (Articles of Organization)", en: "Formation (articles of organization)" },
    betrag: zw((sp) => u(J("wyGruendung").wert, sp)), min: J("wyGruendung").wert, max: J("wyGruendung").wert,
    faellig: { de: "mit der Gründung", en: "on formation" }, datum: null, zahlen: [J("wyGruendung")] });
  neu({ id: "wy-bericht", staat: "wyoming", form: "beide", art: "steuer",
    posten: { de: "Annual Report mit License Tax", en: "Annual report with licence tax" },
    betrag: zw((sp) => (sp === "en" ? `${u(F("wyMindest").wert, sp)} or ${p(F("wyAnteil").wert * 100, sp)} of the assets located in Wyoming, whichever is higher` : `${u(F("wyMindest").wert, sp)} oder ${p(F("wyAnteil").wert * 100, sp)} des Vermögens in Wyoming, der höhere Betrag`)),
    min: F("wyMindest").wert, max: null,
    faellig: zw((sp) => (sp === "en" ? `on the first day of the month of formation, first in the year after formation (formed in March ${GF_JAHR - 1}: ${d(wyBeispiel, sp)})` : `am ersten Tag des Gründungsmonats, erstmals im Jahr nach der Gründung (Gründung im März ${GF_JAHR - 1}: ${d(wyBeispiel, sp)})`)),
    datum: null, zahlen: [F("wyTag"), F("wyMindest"), F("wyAnteil")] });
  neu({ id: "wy-aufloesung", staat: "wyoming", form: "beide", art: "frist",
    posten: zw((sp) => (sp === "en" ? `Dissolution if the annual report is more than ${zahlwort(F("wyAufloesungTage").wert, sp)} days late` : `Auflösung, wenn der Annual Report länger als ${zahlwort(F("wyAufloesungTage").wert, sp)} Tage ausbleibt`)),
    betrag: OHNE, min: null, max: null,
    faellig: zw((sp) => (sp === "en" ? `${zahlwort(F("wyAufloesungTage").wert, sp)} days after the due date` : `${zahlwort(F("wyAufloesungTage").wert, sp)} Tage nach der Fälligkeit`)),
    datum: null, zahlen: [F("wyAufloesungTage")] });

  // ── Bund: IRS und FinCEN (Steuerjahr = Kalenderjahr) ───────────────────────
  const f5472 = frist(deLlc, "f5472");
  const f1120 = frist(deCorp, "f1120");
  const fbar = frist(deLlc, "fbar");
  const nec = frist(deLlc, "nec");
  const verlaengert = iso(GF_JAHR, F("f1120Monat").wert + F("verlaengerungMonate").wert, F("bundTag").wert);
  const fbarVerl = iso(GF_JAHR, F("fbarVerlMonat").wert, F("fbarVerlTag").wert);
  const vorausBund = deCorp.filter((f) => f.typ === "voraus").map((f) => f.datum);
  if (vorausBund.length !== 4) GF_FEHLER.push(`fristen-planer: ${vorausBund.length} Vorauszahlungen der Corporation statt vier`);
  const liste = (daten: string[], sp: WerkzeugSprache) => (daten.length > 1 ? `${daten.slice(0, -1).map((x) => irsDatum(x, sp)).join(", ")} ${sp === "en" ? "and" : "und"} ${irsDatum(daten[daten.length - 1], sp)}` : daten.map((x) => irsDatum(x, sp)).join(""));
  neu({ id: "irs-5472", staat: "bund", form: "llc-einzel", art: "frist",
    posten: zw((sp) => (sp === "en" ? `Form 5472 with pro forma Form 1120 (tax year ${steuerjahr}), by fax or post` : `Form 5472 mit Pro-forma-Form 1120 (Steuerjahr ${steuerjahr}), per Fax oder Post`)),
    betrag: zw((sp) => (sp === "en" ? `${u(F("strafe5472").wert, sp)} penalty per form if it is missing` : `${u(F("strafe5472").wert, sp)} Strafe je Formular, wenn es fehlt`)),
    min: null, max: null,
    faellig: zw((sp) => irsDatum(f5472, sp)), datum: f5472, zahlen: [F("f1120Monat"), F("bundTag"), F("strafe5472")] });
  neu({ id: "irs-1120", staat: "bund", form: "corp", art: "frist",
    posten: zw((sp) => (sp === "en" ? `Form 1120 with Form 5472 (tax year ${steuerjahr}); the tax is due on the same date` : `Form 1120 mit Form 5472 (Steuerjahr ${steuerjahr}); die Steuer ist zur selben Frist fällig`)),
    betrag: zw((sp) => (sp === "en" ? `${u(F("strafe5472").wert, sp)} penalty per missing Form 5472` : `${u(F("strafe5472").wert, sp)} Strafe je fehlender Form 5472`)),
    min: null, max: null,
    faellig: zw((sp) => irsDatum(f1120, sp)), datum: f1120, zahlen: [F("f1120Monat"), F("bundTag"), F("strafe5472")] });
  neu({ id: "irs-7004", staat: "bund", form: "beide", art: "frist",
    posten: zw((sp) => (sp === "en" ? `Extension with Form 7004, filed by the regular deadline: ${zahlwort(F("verlaengerungMonate").wert, sp)} more months for the return, not for payment` : `Verlängerung mit Form 7004, beantragt bis zur regulären Frist: ${zahlwort(F("verlaengerungMonate").wert, sp)} Monate mehr für die Erklärung, nicht für die Zahlung`)),
    betrag: OHNE, min: null, max: null,
    faellig: zw((sp) => (sp === "en" ? `return by ${d(verlaengert, sp)}` : `Erklärung bis ${d(verlaengert, sp)}`)), datum: verlaengert, zahlen: [F("verlaengerungMonate"), F("f1120Monat"), F("bundTag")] });
  neu({ id: "irs-voraus", staat: "bund", form: "corp", art: "frist",
    posten: zw((sp) => (sp === "en" ? `Estimated tax payments where the expected tax is ${u(F("vorausSchwelle").wert, sp)} or more` : `Vorauszahlungen, wenn die erwartete Steuer ${u(F("vorausSchwelle").wert, sp)} oder mehr beträgt`)),
    betrag: OHNE, min: null, max: null,
    faellig: zw((sp) => liste(vorausBund, sp)), datum: null, zahlen: [F("vorausSchwelle"), F("voraus1"), F("voraus2"), F("voraus3"), F("voraus4"), F("bundTag")] });
  neu({ id: "fincen-fbar", staat: "bund", form: "beide", art: "frist",
    posten: zw((sp) => (sp === "en" ? `FBAR (FinCEN Form 114) for calendar year ${steuerjahr} if accounts outside the United States together exceeded ${u(F("fbarSchwelle").wert, sp)}` : `FBAR (FinCEN Form 114) für das Kalenderjahr ${steuerjahr}, wenn Konten außerhalb der USA zusammen ${u(F("fbarSchwelle").wert, sp)} überstiegen`)),
    betrag: OHNE, min: null, max: null,
    faellig: zw((sp) => (sp === "en" ? `${d(fbar, sp)}, automatically extended to ${d(fbarVerl, sp)}` : `${d(fbar, sp)}, automatisch verlängert bis ${d(fbarVerl, sp)}`)), datum: fbar,
    zahlen: [F("fbarSchwelle"), F("fbarMonat"), F("fbarTag"), F("fbarVerlMonat"), F("fbarVerlTag")] });
  neu({ id: "irs-1099-nec", staat: "bund", form: "beide", art: "frist",
    posten: zw((sp) => (sp === "en" ? `Form 1099-NEC for payments in ${steuerjahr} of ${u(F("necSchwelle").wert, sp)} or more to a US contractor` : `Form 1099-NEC für Zahlungen ${steuerjahr} von ${u(F("necSchwelle").wert, sp)} oder mehr an einen US-Auftragnehmer`)),
    betrag: OHNE, min: null, max: null,
    faellig: zw((sp) => irsDatum(nec, sp)), datum: nec, zahlen: [F("necSchwelle"), F("necMonat"), F("necTag")] });

  const ab = F("deLlcNeuAb").wert;
  Object.assign(GF_KENNZAHLEN, {
    deLlcNeu: delawareLlcSteuer(steuerjahr), deLlcAlt: delawareLlcSteuer(ab - 1), deLlcNeuAb: ab, deLlcDatum: deLlcFaellig,
    deLlcAltDatum: iso(ab, F("deLlcMonat").wert, F("deLlcTag").wert), deCorpDatum: deCorpFaellig, deBericht: F("deBericht").wert,
    flLlc: floridaBericht(false), flCorp: floridaBericht(true), flZuschlag: F("flZuschlag").wert, flBeginn: iso(GF_JAHR, 1, 1), flEnde: flFaellig,
    wyMindest: F("wyMindest").wert, wyProzent: F("wyAnteil").wert * 100, wyAufloesungTage: F("wyAufloesungTage").wert, irs5472Datum: f5472,
  } satisfies GfKennzahlen);
  // Je Kennzahl die Zahlen des Moduls, aus denen sie besteht (Reihenfolge wie oben).
  GF_KENNZAHLEN_QUELLEN.push(...einmal([
    F("deLlcNeu"), F("deLlcAlt"), F("deLlcNeuAb"), F("deLlcMonat"), F("deLlcTag"), F("deCorpMonat"), F("deCorpTag"), F("deBericht"),
    F("flBerichtLlc"), F("flBerichtCorp"), F("flZusatz"), F("flZuschlag"), F("flMonat"), F("flTag"),
    F("wyMindest"), F("wyAnteil"), F("wyAufloesungTage"), F("f1120Monat"), F("bundTag"),
  ].map((z) => z.quelle)));
  return zeilen;
}

/** Alle Zeilen: Delaware, Florida, Wyoming, dann der Bund. Leer, wenn der Aufbau scheitert (Fehler in GF_FEHLER). */
export const GEBUEHREN_FRISTEN: GfZeile[] = (() => {
  try { return baue(); } catch (e) { GF_FEHLER.push(`Aufbau: ${String(e).slice(0, 200)}`); return []; }
})();

/** Die Reihenfolge der Tabellen auf der Seite. */
export const GF_STAATEN: readonly GfStaat[] = ["delaware", "florida", "wyoming", "bund"];

/**
 * Alle amtlichen Quellen der Tabelle mit ihrem Titel aus dem Modul — in der Reihenfolge ihres ersten Auftretens, danach die
 * Quellen der Kennzahlen (Kopf, Kurz, Fragen, Fußnoten), die in keiner Zeile stehen. Trägt eine Adresse in zwei Modulen
 * verschiedene Titel, gilt der des Fristen-Planers (er nennt den Stand des Formulars und die Rechtsform): er wird zuletzt
 * eingelesen.
 */
export function gfQuellen(): { titel: string; url: string }[] {
  const titel = new Map([...JAHRESKOSTEN.quellen, ...DELAWARE.quellen, ...FRISTEN.quellen].map((q) => [q.url, q.titel] as const));
  return einmal([...GEBUEHREN_FRISTEN.flatMap((z) => z.quellen), ...GF_KENNZAHLEN_QUELLEN]).map((url) => ({ url, titel: titel.get(url) ?? url }));
}
const titelVon = (url: string): string => gfQuellen().find((q) => q.url === url)?.titel ?? url;

/** Der jüngste Stand aller Zeilen. */
export const gfStand = (): string => GEBUEHREN_FRISTEN.map((z) => z.stand).filter(Boolean).sort().pop() ?? "";

/** Eine Tabelle der Seite (Baustein „tabelle“): je Zeile Posten, Rechtsform, Betrag, Fälligkeit, Quelle (Titel). */
export function gfTabelle(staat: GfStaat, sp: WerkzeugSprache): { kopf: string[]; zeilen: string[][] } {
  return {
    kopf: [...GF_WORTE[sp].kopf],
    zeilen: GEBUEHREN_FRISTEN.filter((z) => z.staat === staat).map((z) => [z.posten[sp], gfFormWort(z.form, sp), z.betrag[sp], z.faellig[sp], z.quellen.map(titelVon).join("; ")]),
  };
}

/** Die Fußzeile „Stand“ einer Tabelle. */
export function gfStandSatz(staat: GfStaat, sp: WerkzeugSprache): string {
  const stand = GEBUEHREN_FRISTEN.filter((z) => z.staat === staat).map((z) => z.stand).filter(Boolean).sort().pop() ?? gfStand();
  return GF_WORTE[sp].stand(d(stand, sp));
}

/** Die Fußnoten einer Tabelle: ein Satz zur Einordnung (aus den Hinweisen der Werkzeuge), dann der Stand. */
export function gfFuss(staat: GfStaat, sp: WerkzeugSprache): string[] {
  const K = GF_KENNZAHLEN;
  const satz: Record<GfStaat, Zweisprachig> = {
    delaware: {
      de: `Delaware hob die Jahressteuer der LLC mit House Bill 400 ab dem Steuerjahr ${K.deLlcNeuAb} von ${u(K.deLlcAlt, "de")} auf ${u(K.deLlcNeu, "de")} an; für das Steuerjahr ${K.deLlcNeuAb - 1} waren am ${d(K.deLlcAltDatum, "de")} noch ${u(K.deLlcAlt, "de")} fällig.`,
      en: `With House Bill 400, Delaware raised the LLC annual tax from ${u(K.deLlcAlt, "en")} to ${u(K.deLlcNeu, "en")} from tax year ${K.deLlcNeuAb}; for tax year ${K.deLlcNeuAb - 1}, ${u(K.deLlcAlt, "en")} was still due on ${d(K.deLlcAltDatum, "en")}.`,
    },
    florida: {
      de: "Gehört eine LLC einer Kapitalgesellschaft, etwa einer GmbH, reicht diese in Florida jedes Jahr Form F-1120 ein, auch ohne Steuer.",
      en: "If an LLC is owned by a corporation, such as a German GmbH, that corporation files Form F-1120 in Florida every year, even when no tax is due.",
    },
    wyoming: {
      de: `Die License Tax richtet sich nach dem Vermögen, das in Wyoming liegt und dort eingesetzt wird; ohne Büro, Lager oder Anlagen dort bleibt es bei ${u(K.wyMindest, "de")}.`,
      en: `The licence tax depends on the assets located and employed in Wyoming; without an office, warehouse or equipment there, it stays at ${u(K.wyMindest, "en")}.`,
    },
    bund: {
      de: "Gerechnet für ein Steuerjahr, das dem Kalenderjahr entspricht. Fällt eine Frist der IRS auf einen Samstag, Sonntag oder Feiertag in Washington, D.C., gilt der nächste Werktag.",
      en: "Calculated for a tax year that matches the calendar year. If an IRS deadline falls on a Saturday, Sunday or public holiday in Washington, D.C., the next working day applies.",
    },
  };
  return [satz[staat][sp], gfStandSatz(staat, sp)];
}

// ── CSV (RFC 4180: Komma, Anführungszeichen, CRLF; UTF-8 mit BOM, damit Tabellenprogramme Umlaute erkennen) ──
const CSV_SPALTEN = ["id", "state", "legal_form", "item_de", "item_en", "amount_de", "amount_en", "amount_min_usd", "amount_max_usd", "kind", "due_date", "due_de", "due_en", "source_url", "source_title", "checked_on"] as const;
const csvFeld = (v: string | number | null): string => {
  const t = v === null ? "" : String(v);
  return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};
/** Maschinenwerte der CSV auf Englisch (die Datei ist für Redaktionen in beiden Sprachen). */
const CSV_FORM: Record<GfForm, string> = { llc: "llc", "llc-einzel": "llc-single-foreign-owner", corp: "corporation", beide: "llc-and-corporation" };
const CSV_ART: Record<GfArt, string> = { gebuehr: "fee", steuer: "tax", strafe: "penalty", frist: "deadline" };
/** Die CSV-Datei als Text — eine Zeile je Posten, Quellen mit „ | “ getrennt. */
export function gfCsv(): string {
  const zeilen = GEBUEHREN_FRISTEN.map((z) => [
    z.id, gfStaatWort(z.staat, "en"), CSV_FORM[z.form], z.posten.de, z.posten.en, z.betrag.de, z.betrag.en, z.min, z.max, CSV_ART[z.art], z.datum,
    z.faellig.de, z.faellig.en, z.quellen.join(" | "), z.quellen.map(titelVon).join(" | "), z.stand,
  ].map(csvFeld).join(","));
  return `﻿${[CSV_SPALTEN.join(","), ...zeilen].join("\r\n")}\r\n`;
}

/**
 * Der Datenblock „Dataset“ der Datenseite (schema.org, Google Dataset Search) — ohne Angebot, ohne Preis, ohne „free“.
 * Eingebaut wird er vom Vorrenderer (server/lib/fiaon-seiten-seo.ts) für GF_PFAD.de und GF_PFAD.en:
 *   ld.push(gfDatensatz(sp, { beschreibung: s.beschreibung, erschienen: <erschienen der Registerseite> }))
 * Name = GF_TITEL (der Name, unter dem die Tabelle zitiert wird); usageInfo zeigt auf den Abschnitt „Diese Daten zitieren
 * und herunterladen“ (#zitieren) — dort steht, wie die Tabelle mit Quelle verwendet wird.
 */
export function gfDatensatz(sp: WerkzeugSprache, kopf: { beschreibung: string; erschienen: string }): Record<string, unknown> {
  const url = `${WERKZEUG_BASIS}${GF_PFAD[sp]}`;
  const stand = gfStand();
  return {
    "@context": "https://schema.org", "@type": "Dataset", "@id": `${url}#daten`, url,
    name: GF_TITEL[sp], description: kopf.beschreibung, inLanguage: sp, usageInfo: `${url}#zitieren`,
    dateModified: stand, datePublished: kopf.erschienen, temporalCoverage: String(GF_JAHR),
    creator: { "@id": `${WERKZEUG_BASIS}/#fiaon-global` }, publisher: { "@id": `${WERKZEUG_BASIS}/#fiaon-global` },
    isPartOf: { "@id": `${url}#seite` },
    spatialCoverage: (["delaware", "florida", "wyoming"] as const).map((s) => ({ "@type": "State", name: gfStaatWort(s, "en") })),
    variableMeasured: [...GF_WORTE[sp].kopf.slice(2, 4)],
    isBasedOn: gfQuellen().map((q) => q.url),
    distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: GF_CSV_URL }],
  };
}
