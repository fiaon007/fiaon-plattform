// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE 51 US-STAATEN ALS KURZE LISTE (23.12.2026, E-629)
// Adressen, Namen im Satz, Titel, Beschreibungen, Beträge als Text und Ränge. Klein genug für den Browser: Die Übersicht
// (/business/bundesstaaten), „Weiterlesen“ und jedes Verzeichnis lesen von hier, ohne die 48 Seitentexte zu laden.
// Kein Wert ist hier getippt — alle Zahlen kommen aus liste-daten.ts (GENERIERT aus daten/<code>.json).
// ═══════════════════════════════════════════════════════════════════════════
import { STAATEN_KURZ } from "./liste-daten";
import { beschreibungPixel, titelPixel, BESCHREIBUNG_MAX_PX, TITEL_MAX_PX } from "../../fiaon-pixel";
import type { StaatKurz, StaatSprache, Turnus } from "./typen";

export { STAATEN_KURZ };
export type { StaatKurz, StaatSprache } from "./typen";

/** Der Tag, an dem die Beträge an den amtlichen Quellen geprüft wurden. */
export const STAATEN_GEPRUEFT = { iso: "2026-12-23", de: "Dezember 2026", en: "December 2026" } as const;

/** Die drei Staaten, in denen FIAON gründet — sie haben eigene Seiten (staaten.ts). */
export const STAATEN_EIGENE: readonly string[] = ["DE", "FL", "WY"];
export const STAATEN_NACH_CODE: ReadonlyMap<string, StaatKurz> = new Map(STAATEN_KURZ.map((s) => [s.code, s]));
/** Die 48 Staaten mit einer Seite aus seite.ts. */
export const STAATEN_MIT_SEITE: readonly StaatKurz[] = STAATEN_KURZ.filter((s) => !STAATEN_EIGENE.includes(s.code));

export const STAATEN_UEBERSICHT = { de: "/business/bundesstaaten", en: "/en/business/us-states" } as const;

/** Der englische Teil der Adresse — nur Kalifornien heißt anders. */
export const staatSlug = (s: Pick<StaatKurz, "slug">, sp: StaatSprache): string => (sp === "en" && s.slug === "kalifornien" ? "california" : s.slug);
export const staatPfad = (s: Pick<StaatKurz, "slug">, sp: StaatSprache): string => `${sp === "en" ? "/en" : ""}/business/${staatSlug(s, sp)}`;

const NACH_ADRESSE = new Map<string, { staat: StaatKurz; sprache: StaatSprache }>(
  STAATEN_MIT_SEITE.flatMap((s) => (["de", "en"] as const).map((sp) => [staatPfad(s, sp), { staat: s, sprache: sp }] as const)),
);
/** Der Staat zu einer Adresse — nur für die 48 Seiten aus seite.ts, sonst null. */
export function staatAusPfad(pfad: string): { staat: StaatKurz; sprache: StaatSprache } | null {
  return NACH_ADRESSE.get((pfad.split(/[?#]/)[0].replace(/\/+$/, "") || "/").toLowerCase()) ?? null;
}

// ── Namen im Satz ───────────────────────────────────────────────────────────
/** Der Name allein: „Texas“, „Washington (Bundesstaat)“, „Washington, D.C.“. */
export const staatName = (s: StaatKurz, sp: StaatSprache): string => s[sp];
/** Kurzer Name für Spalten und Kärtchen (höchstens 14 Zeichen). */
export const staatKurzname = (s: StaatKurz, sp: StaatSprache): string => (s.code === "DC" ? "D.C." : s.code === "WA" ? "Washington" : s[sp]);
/** „in Texas“, „im Bundesstaat Washington“ — „in Texas“, “in Washington State”. */
export const staatIn = (s: StaatKurz, sp: StaatSprache): string =>
  (s.code === "WA" ? (sp === "en" ? "in Washington State" : "im Bundesstaat Washington") : `in ${s[sp]}`);

// ── Beträge ─────────────────────────────────────────────────────────────────
/** „1.250 $“ / „138,75 $“ — „$1,250“ / “$138.75”. Eigene Schreibweise: Server und Browser liefern denselben Text. */
export function usd(betrag: number, sp: StaatSprache): string {
  const [ganz, rest] = (Math.round(betrag * 100) / 100).toFixed(2).split(".");
  const mitTrenner = ganz.replace(/\B(?=(\d{3})+(?!\d))/g, sp === "en" ? "," : ".");
  const zahl = rest === "00" ? mitTrenner : `${mitTrenner}${sp === "en" ? "." : ","}${rest}`;
  return sp === "en" ? `$${zahl}` : `${zahl} $`;
}
const JAHRE: Record<Turnus, number> = { jaehrlich: 1, alle_zwei_jahre: 2, alle_zehn_jahre: 10, keine: 1 };
/** Was im Durchschnitt je Jahr an den Staat geht. */
export const jahresSchnitt = (s: StaatKurz): number => s.laufend / JAHRE[s.turnus];
/** Gründung und fünf Jahre im Staat. */
export const fuenfJahre = (s: StaatKurz): number => s.gruendung + 5 * jahresSchnitt(s);

/** „50 $ im Jahr“, „25 $ alle zwei Jahre“, „keine Jahresgebühr“. */
export function laufendText(s: StaatKurz, sp: StaatSprache): string {
  const en = sp === "en";
  if (s.laufend === 0) return en ? "no annual fee" : "keine Jahresgebühr";
  const b = usd(s.laufend, sp);
  if (s.turnus === "alle_zwei_jahre") return en ? `${b} every two years` : `${b} alle zwei Jahre`;
  if (s.turnus === "alle_zehn_jahre") return en ? `${b} every ten years` : `${b} alle zehn Jahre`;
  return en ? `${b} a year` : `${b} im Jahr`;
}

// ── Ränge (1 = am wenigsten) ────────────────────────────────────────────────
const nachKosten = [...STAATEN_KURZ].sort((a, b) => jahresSchnitt(a) - jahresSchnitt(b) || a.gruendung - b.gruendung || a.en.localeCompare(b.en, "en"));
export const STAATEN_NACH_KOSTEN: readonly StaatKurz[] = nachKosten;
/** Wie viele Staaten im Unterhalt weniger verlangen — und wie viele gleich viel. */
export function kostenRang(s: StaatKurz): { rang: number; gleich: number; von: number } {
  const j = jahresSchnitt(s);
  return { rang: STAATEN_KURZ.filter((x) => jahresSchnitt(x) < j).length + 1, gleich: STAATEN_KURZ.filter((x) => jahresSchnitt(x) === j).length, von: STAATEN_KURZ.length };
}

// ── Kopf der Seiten: Titel, Beschreibung, Überschrift ───────────────────────
const MARKE = " — FIAON Global";
const passtTitel = (t: string) => t.length <= 60 && titelPixel(t) <= TITEL_MAX_PX;
const passtText = (t: string) => t.length >= 115 && t.length <= 155 && beschreibungPixel(t) <= BESCHREIBUNG_MAX_PX;

/** <title>: das Suchwort vorn („LLC in Texas gründen“), so viel dahinter, wie Google zeigt. */
export function staatTitel(s: StaatKurz, sp: StaatSprache): string {
  const wo = s.code === "WA" ? (sp === "en" ? "in Washington State" : "in Washington (Staat)") : staatIn(s, sp);
  const wahl = sp === "en"
    ? [`Form an LLC ${wo}: costs, pros and cons`, `LLC ${wo}: costs, pros and cons`, `LLC ${wo}: costs and pros and cons`, `LLC ${wo}: costs`]
    : [`LLC ${wo} gründen: Kosten, Vor- und Nachteile`, `LLC ${wo} gründen: Kosten, Vorteile`, `LLC ${wo} gründen: Kosten`, `LLC ${wo}: Kosten`];
  return (wahl.map((w) => w + MARKE).find(passtTitel)) ?? wahl[wahl.length - 1] + MARKE;
}

export function staatBeschreibung(s: StaatKurz, sp: StaatSprache): string {
  const g = usd(s.gruendung, sp); const l = laufendText(s, sp);
  const wahl = sp === "en"
    ? [
        `LLC ${staatIn(s, sp)}: ${g} to form, ${l}. Pros and cons, state taxes, deadlines and a comparison with Delaware — for founders from abroad, with sources.`,
        `LLC ${staatIn(s, sp)}: ${g} to form, ${l}. Pros and cons, state taxes, deadlines and a comparison with Delaware, with sources and date.`,
        `LLC ${staatIn(s, sp)}: ${g} to form, ${l}. Pros, cons, taxes and deadlines, compared with Delaware and with sources.`,
      ]
    : [
        `LLC ${staatIn(s, sp)}: ${g} zur Gründung, ${l}. Vorteile, Nachteile, Steuern, Fristen und der Vergleich mit Delaware — mit Quellen und Stand.`,
        `LLC ${staatIn(s, sp)}: ${g} zur Gründung, ${l}. Vorteile, Nachteile, Steuern und der Vergleich mit Delaware — mit Quellen und Stand.`,
        `LLC ${staatIn(s, sp)}: ${g} zur Gründung, ${l}. Vorteile, Nachteile, Steuern, Fristen — mit Quellen und Stand.`,
      ];
  return wahl.find(passtText) ?? wahl[wahl.length - 1];
}

export const staatH1 = (s: StaatKurz, sp: StaatSprache): { h1: string; h1b: string } => (sp === "en"
  ? { h1: `Forming an LLC ${staatIn(s, sp)}.`.replace("..", "."), h1b: "Costs, pros and cons." }
  : { h1: `LLC ${staatIn(s, sp)} gründen.`, h1b: "Kosten, Vorteile und Nachteile." });

export const staatAuge = (s: StaatKurz, sp: StaatSprache): string => `${s.code === "DC" ? (sp === "en" ? "Federal district" : "Bundesbezirk") : sp === "en" ? "US state" : "Bundesstaat"} · ${staatKurzname(s, sp)}`;

/** Was Kacheln und Verzeichnisse über eine Seite brauchen — ohne ihren Text. */
export interface SeitenVerweis { pfad: string; auge: string; h1: string; h1b?: string; beschreibung: string }
export function staatVerweis(pfad: string): SeitenVerweis | null {
  const t = staatAusPfad(pfad);
  if (!t) return null;
  return { pfad: staatPfad(t.staat, t.sprache), auge: staatAuge(t.staat, t.sprache), ...staatH1(t.staat, t.sprache), beschreibung: staatBeschreibung(t.staat, t.sprache) };
}
