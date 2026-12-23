// ═══════════════════════════════════════════════════════════════════════════
// DAS REGISTER DER UNTERSEITEN IM BROWSER (23.12.2026, E-629)
//
// Der Browser kennt von jeder Unterseite nur die Kachel (Titel, Zeile, Text) und holt den Inhalt der EINEN Seite, die offen ist.
// Zerlegt wird das Register beim Bau: shared/fiaon-global-seiten/vite-teile.ts. Staatsseiten: lib/us-staat-laden.ts.
// App.tsx stößt das Laden zusammen mit der Vorlage an — ist beides da, steht die Seite beim ersten Bild vollständig.
// ═══════════════════════════════════════════════════════════════════════════
import { LADER, VERWEISE } from "virtual:fiaon-global-register";
import type { GlobalSeite, VerzeichnisEintrag } from "@shared/fiaon-global-seiten/typen";
import { eintragSicht, normPfad } from "@shared/fiaon-global-seiten/kern";
import { staatVerweis, type SeitenVerweis } from "@shared/fiaon-global-seiten/us-staaten/liste";
import { staatSeiteLaden } from "@/lib/us-staat-laden";
// E-635: Die Leistungsseiten der Unternehmensberatung stehen nicht in diesem Register (eigene Bauteile) — Kacheln und
// „Weiterlesen“ zeigen ihren Kopf aus der kleinen, erzeugten Liste shared/fiaon-felder/koepfe.ts.
import { FELD_KOEPFE } from "@shared/fiaon-felder/koepfe";
import { feldNormPfad } from "@shared/fiaon-felder/pfade";

const fertig = new Map<string, GlobalSeite>();
const unterwegs = new Map<string, Promise<GlobalSeite>>();

/** Steht die Adresse im Register (ohne die 48 Staatsseiten)? */
export const gibtSeite = (pfad: string): boolean => normPfad(pfad) in VERWEISE;
const feldVerweis = (pfad: string): SeitenVerweis | null => { const p = feldNormPfad(pfad); const k = FELD_KOEPFE[p]; return k ? { pfad: p, ...k } : null; };
export const globalVerweis = (pfad: string): SeitenVerweis | null => VERWEISE[normPfad(pfad)] ?? staatVerweis(pfad) ?? feldVerweis(pfad);
export const verzeichnisEintragSicht = (e: VerzeichnisEintrag) => eintragSicht(e, globalVerweis);

/** Der Inhalt, wenn er schon geladen ist. */
export const seiteFertig = (pfad: string): GlobalSeite | null => fertig.get(normPfad(pfad)) ?? null;

/** Holt den Inhalt einer Unterseite oder Staatsseite — null, wenn es sie nicht gibt. Ein Fehlschlag wird nicht gemerkt. */
export function seiteLaden(pfad: string): Promise<GlobalSeite> | null {
  const p = normPfad(pfad);
  const laeuft = unterwegs.get(p);
  if (laeuft) return laeuft;
  const holen = LADER[p] ? LADER[p]().then((m) => m.default) : staatSeiteLaden(p);
  if (!holen) return null;
  const v = holen.then((s) => { fertig.set(p, s); return s; });
  unterwegs.set(p, v);
  v.catch(() => unterwegs.delete(p));
  return v;
}
