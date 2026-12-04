// ═══════════════════════════════════════════════════════════════════════════
// DIE TERMINE DES PFLICHTENRINGS (E-542 Bau-3, A3, 03.12.2026)
//
// Hier steht kein einziger getippter Termin: Datum, Name und Zusatz kommen aus shared/fiaon-global-seiten/fakten.ts und
// fakten-en.ts, die Kurzform je Staat aus shared/fiaon-global-bundesstaaten.ts (liest selbst aus den Fakten). Ändert ein Staat
// seine Frist, wandert der Lichtpunkt mit. Strafen, Beträge und Verzug bleiben im Text der Seite.
// ═══════════════════════════════════════════════════════════════════════════
import { FRISTEN, IRS, STAAT } from "@shared/fiaon-global-seiten/fakten";
import { FRISTEN_EN, IRS_EN, STAAT_EN } from "@shared/fiaon-global-seiten/fakten-en";
import { BUNDESSTAATEN, type AngebotenerStaat } from "@shared/fiaon-global-bundesstaaten";
import type { AuftaktSprache } from "../../typen";

const MONATE: Record<AuftaktSprache, readonly string[]> = {
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

/** Alle Tage im Text („15. April“, „15 April“) als Monate seit Jahresbeginn: 15. April = 3,47. */
export function tageImText(text: string, sp: AuftaktSprache): number[] {
  const aus: number[] = [];
  const muster = new RegExp(`(\\d{1,2})\\.?\\s(${MONATE[sp].join("|")})`, "g");
  for (let m = muster.exec(text); m; m = muster.exec(text)) aus.push(MONATE[sp].indexOf(m[2]) + (Number(m[1]) - 1) / 30);
  return aus;
}
/** Tag und Monat bleiben auf einer Zeile (geschütztes Leerzeichen). */
const fest = (text: string, sp: AuftaktSprache): string => text.replace(new RegExp(`(\\d{1,2}\\.?) (${MONATE[sp].join("|")})`, "g"), "$1\u00a0$2");
/** A6: Der erste Buchstabe groß, wie die Platte es mit gross() macht — englisch standen „month of formation“ und „required“ klein neben „1 June“. */
const gross = (text: string): string => text.charAt(0).toLocaleUpperCase() + text.slice(1);
/** Vor dem ersten Komma der Termin, danach der Zusatz. */
const teile = (text: string): [string, string] => { const i = text.indexOf(", "); return i < 0 ? [text, ""] : [text.slice(0, i), text.slice(i + 2)]; };

/** `kurz` = derselbe Termin in der Kurzform der Staaten-Quelle (für schmale Ringe). */
export interface Pflicht { was: string; wann: string; kurz: string; zusatz: string; tage: number[] }
export interface Pflichtenjahr {
  /** Die Meldung an die IRS. */
  irs: Pflicht;
  /** Ein Staat: seine Jahrespflicht. Alle: eine Zeile je Staat (Name, Termin kurz). Ohne festen Tag (Gründungsmonat) ist `tage` leer. */
  staaten: (Pflicht & { staat: string; schluessel: AngebotenerStaat })[];
  /** Der Registered Agent, z. B. „Pflicht, mit Anschrift in Florida“. */
  agent: string;
}

export function pflichtenjahr(staat: AngebotenerStaat | "alle", sp: AuftaktSprache): Pflichtenjahr {
  const S = sp === "en" ? STAAT_EN : STAAT, I = sp === "en" ? IRS_EN : IRS;
  const [wann, zusatz] = teile(I.frist5472);
  const welche: readonly AngebotenerStaat[] = staat === "alle" ? ["delaware", "florida", "wyoming"] : [staat];
  return {
    irs: { was: "Form 5472", wann: fest(wann, sp), kurz: fest(wann, sp), zusatz: fest(zusatz, sp), tage: tageImText(I.frist5472, sp) },
    staaten: welche.map((k) => {
      const frist: string = S[k].jahrFrist, kurz = BUNDESSTAATEN[k].jahr.frist[sp], tage = tageImText(frist, sp);
      // Ein einzelner Staat zeigt den Wortlaut der Fakten; nur der Nachsatz nach dem Komma („erstmals im Jahr …“) bleibt im Text der Seite.
      return { schluessel: k, staat: BUNDESSTAATEN[k].name, was: S[k].jahrName, wann: gross(fest(staat === "alle" ? kurz : tage.length ? teile(frist)[0] : frist, sp)), kurz: gross(fest(kurz, sp)), zusatz: "", tage };
    }),
    agent: gross(staat === "alle" ? teile(S.delaware.agent)[0] : S[staat].agent),
  };
}

/** Eine Zeile des Rings „nach Struktur“: wer, welches Formular, wann. */
export interface StrukturZeile { wer: string; form: string; wann: string; tage: number[] }

/**
 * Die Formulare nach Struktur (/business/wissen/llc-steuererklaerung): Termine nur aus den Fakten (IRS.frist5472 für 5472 und 1120,
 * FRISTEN.f1065), die Namen der Strukturen und Formulare aus den Wörtern des Rings.
 */
export function strukturJahr(sp: AuftaktSprache, w: { einer: string; mehrere: string; corporation: string; f5472: string; f1065: string; f1120: string }): StrukturZeile[] {
  const I = sp === "en" ? IRS_EN : IRS, F = sp === "en" ? FRISTEN_EN : FRISTEN;
  const april = teile(I.frist5472)[0];
  return [
    { wer: w.einer, form: w.f5472, wann: fest(april, sp), tage: tageImText(april, sp) },
    { wer: w.mehrere, form: w.f1065, wann: fest(F.f1065, sp), tage: tageImText(F.f1065, sp) },
    { wer: w.corporation, form: w.f1120, wann: fest(april, sp), tage: tageImText(april, sp) },
  ];
}
