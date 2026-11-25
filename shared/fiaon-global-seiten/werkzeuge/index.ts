// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DAS VERZEICHNIS DER WERKZEUGE (25.11.2026, E-530)
//
// Ein Eintrag je Werkzeug-Modul (werkzeuge/<key>.ts, Export `WERKZEUG`). Der Baustein im Register nennt das Werkzeug
// mit `rechner: "<key>"` — tsc lässt nur Schlüssel aus dieser Liste zu. Die zehn Schlüssel der Runde E-530 stehen schon
// hier (Gerüste aus werkzeugEntwurf): Ein Autor füllt seine Datei und fasst diese Liste nicht an.
// Gerüst und Anleitung: ./kern.ts · Muster: ./delaware-franchise-tax.ts
// Diese Datei rechnet beim Import NICHTS (sie steht im Browser-Bündel jeder Global-Seite und im Vorrenderer): Ein
// Fehler in einem Werkzeug darf nie den Import von shared/fiaon-global-seiten reißen. Die Texte aller Beispiele für die
// Wortwand des Leitfadens stehen in ./ergebnisse.ts, die nur Prüfstände laden.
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
// E-530 Korb A2 (A8, 25.11.2026): Zitier-Kasten, fester Anker und Heimat-Seite je Werkzeug.
import { WERKZEUG_ANKER, WERKZEUG_DATENSEITE, WERKZEUG_HEIMAT, WERKZEUG_ZITAT_WORTE, WERKZEUGE_UEBERSICHT, zitatFuer, type WerkzeugZitat } from "./zitieren";

export * from "./kern";
export * from "./zitieren";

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
// E-530 Korb A2: jede Heimat-Seite gehört zu genau einem Schlüssel des Verzeichnisses (tsc meldet fehlende und fremde).
WERKZEUG_HEIMAT satisfies Record<WerkzeugKey, string>;

/** Das Werkzeug zu einem Schlüssel — oder null (unbekannter Schlüssel aus fremder Quelle). */
export function werkzeug(key: string): Werkzeug | null {
  return Object.prototype.hasOwnProperty.call(ALLE, key) ? ALLE[key as WerkzeugKey] : null;
}

type WerkzeugBlock = Extract<GlobalBlock, { typ: "werkzeug" }>;

/**
 * E-530 Korb A2 (A8): der Kasten „Dieses Werkzeug zitieren“ für einen Baustein — Name aus dem Baustein, Adresse der
 * Heimat-Seite mit festem Anker, Stand aus den Zahlen des Moduls. null für unbekannte Werkzeuge und Gerüste.
 */
export function werkzeugZitat(b: Pick<WerkzeugBlock, "rechner" | "name">, sp: WerkzeugSprache): WerkzeugZitat | null {
  const w = werkzeug(b.rechner);
  return w && !w.entwurf ? zitatFuer(w, b.name, sp) : null;
}

/** Das Ergebnis der festen Beispiel-Eingabe — genau das zeigt der Browser beim Laden (Regel 1). */
export function werkzeugBeispiel(b: WerkzeugBlock | WerkzeugKey, sp: WerkzeugSprache): WerkzeugErgebnis | null {
  const w = werkzeug(typeof b === "string" ? b : b.rechner);
  return w ? w.rechne(w.vorgabe, sp) : null;
}

/**
 * Jedes Wort, das ein Werkzeug je zeigen kann: Felder, Optionen und die Ergebnisse von Vorgabe und allen Beispielen
 * (für die Prüfstände). Wirft rechne bei einem Beispiel, fehlen nur dessen Texte — den Fehler meldet pruef-werkzeuge
 * (auch über pruef-global-seiten §15) mit Werkzeug, Beispiel und Sprache.
 */
export function werkzeugTexte(key: string, sp: WerkzeugSprache): string[] {
  const w = werkzeug(key);
  if (!w) return [];
  const aus = [...feldTexte(w, sp)];
  for (const e of [w.vorgabe, ...w.beispiele]) { try { aus.push(...ergebnisTexte(w.rechne(e, sp), sp)); } catch { /* pruef-werkzeuge meldet es */ } }
  // E-530 Korb A2: der Zitier-Kasten gehört zum Werkzeug — Grundlage, Hinweis und die Knöpfe (der Name steht im Register).
  const Z = WERKZEUG_ZITAT_WORTE[sp];
  const zitat = w.entwurf ? null : zitatFuer(w, Z.herausgeber, sp);
  aus.push(Z.titel, Z.kopieren, Z.kopiert, Z.markiert, Z.alle, ...(zitat ? [zitat.grundlage, zitat.hinweis] : []));
  if (werkzeugMitDaten(key)) aus.push(WERKZEUG_DATENSEITE.titel[sp]);
  return Array.from(new Set(aus));
}

/** Trägt die Datenseite „US-Gebühren und Fristen“ Zahlen dieses Werkzeugs? Dann verlinkt sein Kasten sie. */
export const werkzeugMitDaten = (key: string): boolean => (WERKZEUG_DATENSEITE.werkzeuge as readonly string[]).includes(key);

/**
 * E-530 Korb A2 (A8): die Wege aus dem Zitier-Kasten — die Übersicht aller Werkzeuge, bei den Werkzeugen der Datenseite
 * auch diese. Browser (Werkzeug.tsx) und Vorab-HTML (werkzeugAlsText → `links`) lesen dieselbe Liste.
 */
export function werkzeugWege(key: string, sp: WerkzeugSprache): { pfad: string; text: string }[] {
  return [
    { pfad: WERKZEUGE_UEBERSICHT[sp], text: WERKZEUG_ZITAT_WORTE[sp].alle },
    ...(werkzeugMitDaten(key) ? [{ pfad: WERKZEUG_DATENSEITE.pfad[sp], text: WERKZEUG_DATENSEITE.titel[sp] }] : []),
  ];
}

/**
 * Der Baustein als Klartext für Vorrenderer und /llms-full.txt (blockAlsText): Überschrift, Lead mit Einschätzung,
 * die Angaben des Beispiels, das Beispiel-Ergebnis als Tabelle — der Rest (Zeilen, Hinweise, Termine) darunter.
 * E-530 Korb A2 (A8): zuletzt der Kasten „Dieses Werkzeug zitieren“ als ein Satz — derselbe Text wie im Browser. Dazu
 * `anker` (#werkzeug / #tool): der feste Anker, den der Vorrenderer an den Abschnitt schreiben kann (im Browser trägt ihn
 * der Kasten des Werkzeugs), und `links`: die Wege aus dem Kasten (Übersicht, Datenseite). `links` gibt es nur neben einer
 * Tabelle — der Vorrenderer zeigt sonst Links statt der Punkte, und die Punkte tragen Ergebnis und Kasten.
 */
export function werkzeugAlsText(b: WerkzeugBlock, sp: WerkzeugSprache): {
  h2: string; text: string; punkte: string[]; tabelle?: { kopf: string[]; zeilen: string[][]; fuss?: string[] }; anker?: string;
  links?: { pfad: string; text: string }[];
} {
  const w = werkzeug(b.rechner);
  const W = WERKZEUG_WORTE[sp];
  if (!w) return { h2: b.h2, text: b.lead ?? "", punkte: [] };
  const r = w.rechne(w.vorgabe, sp);
  const angaben = w.felder.filter((f) => feldSichtbar(f, w.vorgabe, w.felder)).map((f) => `${f.label[sp]}: ${feldWertText(f, w.vorgabe[f.key], sp)}`);
  const angabenSatz = `${W.beispiel}: ${angaben.join(" · ")}.`;
  const zeilenText = (r.zeilen ?? []).map((z) => `${z.label}: ${z.wert}${z.hinweis ? ` (${z.hinweis})` : ""}`);
  const termineText = (r.termine ?? []).map((t) => `${t.titel}: ${datumText(t.datum, sp)} — ${t.text}`);
  const text = [b.lead, r.ampel ? `${W.einschaetzung} (${W.stufe[r.ampel.stufe]}): ${r.ampel.text}` : ""].filter(Boolean).join(" ");
  const tabellenPunkte = r.tabelle ? r.tabelle.zeilen.map((z) => z.map((c, i) => (r.tabelle!.kopf[i] ? `${r.tabelle!.kopf[i]}: ${c}` : c)).join(" · ")) : [];
  const zitat = w.entwurf ? null : zitatFuer(w, b.name, sp);
  const zitatSatz = zitat ? [zitat.satz] : [];
  const punkte = [angabenSatz, ...zeilenText, ...tabellenPunkte, ...(r.hinweise ?? []), ...termineText, ...zitatSatz];
  // Eine Tabelle je Abschnitt: die Ergebnistabelle des Werkzeugs, sonst die Ergebniszeilen.
  const tabelle = r.tabelle
    ? { kopf: r.tabelle.kopf, zeilen: r.tabelle.zeilen, fuss: [angabenSatz, ...zeilenText, ...(r.hinweise ?? []), ...termineText, ...zitatSatz] }
    : r.zeilen?.length
      ? { kopf: [W.bezeichnung, W.wert], zeilen: r.zeilen.map((z) => [z.label, z.hinweis ? `${z.wert} (${z.hinweis})` : z.wert]), fuss: [angabenSatz, ...(r.hinweise ?? []), ...termineText, ...zitatSatz] }
      : undefined;
  return { h2: b.h2, text, punkte, ...(tabelle ? { tabelle, ...(zitat ? { links: werkzeugWege(b.rechner, sp) } : {}) } : {}), anker: WERKZEUG_ANKER[sp] };
}
