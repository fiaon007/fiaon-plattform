// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE KLEINEN WERKZEUGE DES REGISTERS, OHNE EINE EINZIGE SEITE (23.12.2026, E-629)
//
// Der Browser braucht Sprache, feste Wörter, Brotkrumen und Inhaltsverzeichnis auf jeder Seite — aber nie den Text der anderen 140.
// Bis heute lagen diese Funktionen in ./index neben allen Seitentexten: Wer eine Seite öffnete, lud 635 KB (gepackt) Text mit.
// Jetzt: ./kern für beide Seiten, ./index für Server und Prüfstände, im Browser client/src/lib/global-register.ts.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalBlock, GlobalSeite, VerzeichnisEintrag } from "./typen";
import { globalMenuePunkt } from "../fiaon-global-menue";
import type { SeitenVerweis } from "./us-staaten/liste";

/** Adresse ohne Suchteil, Anker und Schrägstrich am Ende. */
export const normPfad = (pfad: string) => (pfad.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/").toLowerCase();

/** Was Kacheln und Verzeichnisse von einer Seite brauchen. */
export const alsVerweis = (s: GlobalSeite): SeitenVerweis => ({ pfad: s.pfad, auge: s.auge, h1: s.h1, h1b: s.h1b, beschreibung: s.seo.beschreibung });

/**
 * Ein Eintrag des Bausteins „verzeichnis“, wie der Besucher ihn sieht — EINE Ansicht für Browser (global-seite.tsx),
 * Vorab-HTML (blockAlsText) und Prüfstände: Kopfzeile, Titel, Text. Ohne eigene Angaben die der Zielseite (auge, h1 + h1b,
 * seo.beschreibung); `text: null` = keine Textzeile. null, wenn das Ziel keine Registerseite ist (dann zeigt ihn niemand).
 */
export function eintragSicht(e: VerzeichnisEintrag, verweis: (pfad: string) => SeitenVerweis | null): { pfad: string; tag: string; titel: string; text: string | null } | null {
  const z = verweis(e.pfad);
  if (!z) return null;
  return { pfad: e.pfad, tag: e.tag ?? z.auge, titel: e.titel ?? `${z.h1}${z.h1b ? ` ${z.h1b}` : ""}`, text: e.text === undefined ? z.beschreibung : e.text };
}

/** Die Sprache einer Registerseite — aus dem Feld, zur Sicherheit auch aus der Adresse. */
export const globalSprache = (s: GlobalSeite): "de" | "en" => (s.sprache === "en" || s.pfad.startsWith("/en/") ? "en" : "de");

/**
 * Die festen Wörter der Vorlage, die auch im Korpus für Suchmaschinen stehen — EINE Quelle für
 * Seite (global-seite.tsx), Inhaltsverzeichnis und Server (fiaon-global-seo.ts). Regel 1 der SEO-Tabelle:
 * Der Korpus sagt, was der Besucher sieht.
 */
// 29.10.2026 (E-461): Die Wurzel von FIAON Global ist die Startseite von fiaon.com (/ und /en) — vorher /business.
export const GLOBAL_SEITE_WORTE = {
  de: { kurz: "Kurz beantwortet", fragen: "Häufige Fragen", wurzel: "/", wissen: "Wissen", wissenPfad: "/business/wissen", rollen: ["FIAON", "Partner", "Sie"] },
  en: { kurz: "In brief", fragen: "Frequently asked questions", wurzel: "/en", wissen: "Knowledge", wissenPfad: "/en/business/knowledge", rollen: ["FIAON", "Partners", "You"] },
} as const;

/** Die Brotkrumen unterhalb der Startseite: Business → Gruppe → Seite (deutsch oder englisch). */
export function globalKrumen(s: GlobalSeite): { name: string; pfad: string }[] {
  const w = GLOBAL_SEITE_WORTE[globalSprache(s)];
  const k: { name: string; pfad: string }[] = [{ name: "FIAON Global", pfad: w.wurzel }];
  if (s.pfad.startsWith(`${w.wissenPfad}/`)) k.push({ name: w.wissen, pfad: w.wissenPfad });
  // E-439: auch der Doppelpunkt am Ende (Redaktionsartikel „Frist für Form 941: …“) gehört nicht in die Brotkrumen.
  k.push({ name: globalMenuePunkt(s.pfad)?.titel ?? s.h1.replace(/[.?!:]$/, ""), pfad: s.pfad });
  return k;
}

/** Das Inhaltsverzeichnis einer Seite: jeder Baustein mit Überschrift. */
export function globalInhalt(s: GlobalSeite): { id: string; titel: string }[] {
  const w = GLOBAL_SEITE_WORTE[globalSprache(s)];
  const mitTitel = s.bloecke.filter((b): b is Extract<GlobalBlock, { h2: string }> => "h2" in b && !!b.h2);
  const liste: { id: string; titel: string }[] = [{ id: "kurz", titel: w.kurz }, ...mitTitel.map((b) => ({ id: b.id, titel: b.h2 }))];
  if (s.fragen.length) liste.push({ id: "fragen", titel: w.fragen });
  return liste;
}
