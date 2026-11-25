// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DAS VERZEICHNIS DER WERKZEUGE (25.11.2026, E-530)
//
// Ein Eintrag je Werkzeug-Modul (werkzeuge/<key>.ts, Export `WERKZEUG`). Der Baustein im Register nennt das Werkzeug
// mit `rechner: "<key>"` — tsc lässt nur Schlüssel aus dieser Liste zu. Die zehn Schlüssel der Runde E-530 stehen schon
// hier (Gerüste aus werkzeugEntwurf): Ein Autor füllt seine Datei und fasst diese Liste nicht an.
// Gerüst und Anleitung: ./kern.ts · Muster: ./delaware-franchise-tax.ts
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalBlock } from "../typen";
import { WERKZEUG_WORTE, datumText, ergebnisTexte, feldSichtbar, feldTexte, feldWertText, type Werkzeug, type WerkzeugErgebnis, type WerkzeugSprache } from "./kern";
import { WERKZEUG as FRISTEN_PLANER } from "./fristen-planer";
import { WERKZEUG as DELAWARE_FRANCHISE_TAX } from "./delaware-franchise-tax";
import { WERKZEUG as BOI_MELDUNG } from "./boi-meldung";
import { WERKZEUG as US_STEUERNUMMER } from "./us-steuernummer";
import { WERKZEUG as W8_W9_FORMULAR } from "./w8-w9-formular";
import { WERKZEUG as SALES_TAX_NEXUS } from "./sales-tax-nexus";
import { WERKZEUG as ESTA_B1_E2 } from "./esta-b1-e2";
import { WERKZEUG as KAPITALBEDARF_USA } from "./kapitalbedarf-usa";
import { WERKZEUG as LLC_JAHRESKOSTEN } from "./llc-jahreskosten";
import { WERKZEUG as E2_INVESTITION } from "./e2-investition";

export * from "./kern";

// Nicht als `export const`: Die Wortwand des Leitfadens liest jedes Modul in seiner eigenen Datei — hier nur weitergereicht.
const ALLE = {
  "fristen-planer": FRISTEN_PLANER,
  "delaware-franchise-tax": DELAWARE_FRANCHISE_TAX,
  "boi-meldung": BOI_MELDUNG,
  "us-steuernummer": US_STEUERNUMMER,
  "w8-w9-formular": W8_W9_FORMULAR,
  "sales-tax-nexus": SALES_TAX_NEXUS,
  "esta-b1-e2": ESTA_B1_E2,
  "kapitalbedarf-usa": KAPITALBEDARF_USA,
  "llc-jahreskosten": LLC_JAHRESKOSTEN,
  "e2-investition": E2_INVESTITION,
} satisfies Record<string, Werkzeug>;

/** Der Schlüssel eines Werkzeugs — Feld `rechner` im Baustein „werkzeug“. */
export type WerkzeugKey = keyof typeof ALLE;
const WERKZEUGE_LISTE: Record<WerkzeugKey, Werkzeug> = ALLE;
export { WERKZEUGE_LISTE as WERKZEUGE };
export const werkzeugKeys = (): WerkzeugKey[] => Object.keys(ALLE) as WerkzeugKey[];

/** Das Werkzeug zu einem Schlüssel — oder null (unbekannter Schlüssel aus fremder Quelle). */
export function werkzeug(key: string): Werkzeug | null {
  return Object.prototype.hasOwnProperty.call(ALLE, key) ? ALLE[key as WerkzeugKey] : null;
}

type WerkzeugBlock = Extract<GlobalBlock, { typ: "werkzeug" }>;

/** Das Ergebnis der festen Beispiel-Eingabe — genau das zeigt der Browser beim Laden (Regel 1). */
export function werkzeugBeispiel(b: WerkzeugBlock | WerkzeugKey, sp: WerkzeugSprache): WerkzeugErgebnis | null {
  const w = werkzeug(typeof b === "string" ? b : b.rechner);
  return w ? w.rechne(w.vorgabe, sp) : null;
}

/** Jedes Wort, das ein Werkzeug je zeigen kann: Felder, Optionen und die Ergebnisse von Vorgabe und allen Beispielen. */
export function werkzeugTexte(key: string, sp: WerkzeugSprache): string[] {
  const w = werkzeug(key);
  if (!w) return [];
  const aus = [...feldTexte(w, sp)];
  for (const e of [w.vorgabe, ...w.beispiele]) aus.push(...ergebnisTexte(w.rechne(e, sp), sp));
  return Array.from(new Set(aus));
}

/**
 * Die Ergebnistexte aller Werkzeuge in beiden Sprachen — für die Wortwand des Leitfadens (pruef-global-leitfaden liest
 * die Exporte jeder Datei in shared/fiaon-global-seiten; Felder liest sie in den Modulen selbst).
 */
export const WERKZEUG_ERGEBNISSE: Record<string, { de: string[]; en: string[] }> = Object.fromEntries(
  (Object.keys(ALLE) as WerkzeugKey[]).map((k) => {
    const w = ALLE[k];
    const je = (sp: WerkzeugSprache) => Array.from(new Set([w.vorgabe, ...w.beispiele].flatMap((e) => ergebnisTexte(w.rechne(e, sp), sp))));
    return [k, { de: je("de"), en: je("en") }];
  }),
);

/**
 * Der Baustein als Klartext für Vorrenderer und /llms-full.txt (blockAlsText): Überschrift, Lead mit Einschätzung,
 * die Angaben des Beispiels, das Beispiel-Ergebnis als Tabelle — der Rest (Zeilen, Hinweise, Termine) darunter.
 */
export function werkzeugAlsText(b: WerkzeugBlock, sp: WerkzeugSprache): {
  h2: string; text: string; punkte: string[]; tabelle?: { kopf: string[]; zeilen: string[][]; fuss?: string[] };
} {
  const w = werkzeug(b.rechner);
  const W = WERKZEUG_WORTE[sp];
  if (!w) return { h2: b.h2, text: b.lead ?? "", punkte: [] };
  const r = w.rechne(w.vorgabe, sp);
  const angaben = w.felder.filter((f) => feldSichtbar(f, w.vorgabe)).map((f) => `${f.label[sp]}: ${feldWertText(f, w.vorgabe[f.key], sp)}`);
  const angabenSatz = `${W.beispiel}: ${angaben.join(" · ")}.`;
  const zeilenText = (r.zeilen ?? []).map((z) => `${z.label}: ${z.wert}${z.hinweis ? ` (${z.hinweis})` : ""}`);
  const termineText = (r.termine ?? []).map((t) => `${t.titel}: ${datumText(t.datum, sp)} — ${t.text}`);
  const text = [b.lead, r.ampel ? `${W.einschaetzung} (${W.stufe[r.ampel.stufe]}): ${r.ampel.text}` : ""].filter(Boolean).join(" ");
  const tabellenPunkte = r.tabelle ? r.tabelle.zeilen.map((z) => z.map((c, i) => (r.tabelle!.kopf[i] ? `${r.tabelle!.kopf[i]}: ${c}` : c)).join(" · ")) : [];
  const punkte = [angabenSatz, ...zeilenText, ...tabellenPunkte, ...(r.hinweise ?? []), ...termineText];
  // Eine Tabelle je Abschnitt: die Ergebnistabelle des Werkzeugs, sonst die Ergebniszeilen.
  const tabelle = r.tabelle
    ? { kopf: r.tabelle.kopf, zeilen: r.tabelle.zeilen, fuss: [angabenSatz, ...zeilenText, ...(r.hinweise ?? []), ...termineText] }
    : r.zeilen?.length
      ? { kopf: [W.bezeichnung, W.wert], zeilen: r.zeilen.map((z) => [z.label, z.hinweis ? `${z.wert} (${z.hinweis})` : z.wert]), fuss: [angabenSatz, ...(r.hinweise ?? []), ...termineText] }
      : undefined;
  return { h2: b.h2, text, punkte, ...(tabelle ? { tabelle } : {}) };
}
