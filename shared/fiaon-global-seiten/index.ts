// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DAS REGISTER DER UNTERSEITEN (19.09.2026, E-191)
// Eine Liste, aus der Seite, Menü, SEO-Tabelle, FAQ und Prüfstände lesen.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalBlock, GlobalSeite, VerzeichnisEintrag } from "./typen";
import { globalMenuePunkt } from "../fiaon-global-menue";
import { LEISTUNGEN } from "./leistungen";
import { PREISE_UND_ABLAUF } from "./preise";
import { KOSTEN } from "./kosten";
import { ZIELGRUPPEN } from "./zielgruppen";
import { STAATEN } from "./staaten";
import { WISSEN } from "./wissen";
import { WISSEN_GRUENDUNG } from "./wissen-gruendung";
import { WISSEN_KONTO_KARTEN } from "./wissen-konto-karten";
import { WISSEN_FINANZIERUNG } from "./wissen-finanzierung";
import { WISSEN_E439, AUS_OESTERREICH_SEITE, WAS_IST_FIAON_GLOBAL_SEITE } from "./wissen-e439";
// 25.11.2026 (E-530): zehn Ratgeber mit Werkzeug (FG · 57 bis FG · 66; FG · 54–56 sind die Vertrauens-Seiten aus E-532).
import { WISSEN_E530 } from "./wissen-e530";
// 25.11.2026 (E-530 Korb A2, A8): Übersicht aller Werkzeuge (FG · 67) und die Datenseite Gebühren und Fristen 2027 (FG · 68).
import { E530_A2_WERKZEUGE } from "./e530-a2-werkzeuge";
import { PARTNER_SEITE } from "./partner";
// 25.11.2026 (E-532): Erfahrungen, Mandate und Referenzen, Presse — die Vertrauens-Seiten neben /ist-fiaon-serioes.
import { VERTRAUEN_E532 } from "./vertrauen-e532";
import { PRIVAT_SEITE } from "./privat";
import { LANDINGPAGES, globalLandingpage } from "./landingpages";
import { fragenSeite, fragenSeiteEn } from "./fragen";
// E-530 (25.11.2026): der Baustein „werkzeug“ — Klartext des Beispiel-Ergebnisses für Vorrenderer und /llms-full.txt.
import { werkzeugAlsText } from "./werkzeuge";
// 24.09.2026 (E-234): die englischen Schwestern — eine Datei je deutscher Datei, Adressen aus shared/fiaon-global-pfade.ts.
import { LEISTUNGEN_EN } from "./en/leistungen";
import { KOSTEN_EN } from "./en/kosten";
import { PREISE_UND_ABLAUF_EN } from "./en/preise";
import { ZIELGRUPPEN_EN } from "./en/zielgruppen";
import { STAATEN_EN } from "./en/staaten";
import { WISSEN_EN } from "./en/wissen";
import { WISSEN_GRUENDUNG_EN } from "./en/wissen-gruendung";
import { WISSEN_KONTO_KARTEN_EN } from "./en/wissen-konto-karten";
import { WISSEN_FINANZIERUNG_EN } from "./en/wissen-finanzierung";
import { WISSEN_E439_EN, AUS_OESTERREICH_SEITE_EN, WAS_IST_FIAON_GLOBAL_SEITE_EN } from "./en/wissen-e439";
import { WISSEN_E530_EN } from "./en/wissen-e530";
import { E530_A2_WERKZEUGE_EN } from "./en/e530-a2-werkzeuge";
import { PARTNER_SEITE_EN } from "./en/partner";
import { VERTRAUEN_E532_EN } from "./en/vertrauen-e532";
import { PRIVAT_SEITE_EN } from "./en/privat";

export * from "./typen";

/** Alle Unterseiten ohne die Fragen-Seite (die sammelt aus allen anderen). */
const OHNE_FRAGEN: GlobalSeite[] = [...LEISTUNGEN, WAS_IST_FIAON_GLOBAL_SEITE, ...KOSTEN, ...PREISE_UND_ABLAUF, ...ZIELGRUPPEN, AUS_OESTERREICH_SEITE, PRIVAT_SEITE, ...STAATEN, ...WISSEN, ...WISSEN_GRUENDUNG, ...WISSEN_KONTO_KARTEN, ...WISSEN_FINANZIERUNG, ...WISSEN_E439, ...WISSEN_E530, ...E530_A2_WERKZEUGE, PARTNER_SEITE, ...VERTRAUEN_E532];

export const GLOBAL_SEITEN: GlobalSeite[] = [...OHNE_FRAGEN, fragenSeite(OHNE_FRAGEN)];
export { LANDINGPAGES, globalLandingpage };

/**
 * Die englischen Unterseiten (24.09.2026, E-234) — eine EIGENE Liste, in derselben Reihenfolge wie die
 * deutsche. GLOBAL_SEITEN bleibt deutsch: die deutsche Wortwand, das Menü, der Firmen-Radar und die
 * deutsche Fragen-Seite lesen es. Nur die Adresssuche (globalSeite) und der Server kennen beide.
 */
const OHNE_FRAGEN_EN: GlobalSeite[] = [...LEISTUNGEN_EN, WAS_IST_FIAON_GLOBAL_SEITE_EN, ...KOSTEN_EN, ...PREISE_UND_ABLAUF_EN, ...ZIELGRUPPEN_EN, AUS_OESTERREICH_SEITE_EN, PRIVAT_SEITE_EN, ...STAATEN_EN, ...WISSEN_EN, ...WISSEN_GRUENDUNG_EN, ...WISSEN_KONTO_KARTEN_EN, ...WISSEN_FINANZIERUNG_EN, ...WISSEN_E439_EN, ...WISSEN_E530_EN, ...E530_A2_WERKZEUGE_EN, PARTNER_SEITE_EN, ...VERTRAUEN_E532_EN]
  .filter((s): s is GlobalSeite => !!s);
export const GLOBAL_SEITEN_EN: GlobalSeite[] = OHNE_FRAGEN_EN.length ? [...OHNE_FRAGEN_EN, fragenSeiteEn(OHNE_FRAGEN_EN)] : [];

const NACH_PFAD = new Map([...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN].map((s) => [s.pfad, s]));

const norm = (pfad: string) => (pfad.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/").toLowerCase();

export function globalSeite(pfad: string): GlobalSeite | null {
  return NACH_PFAD.get(norm(pfad)) ?? null;
}

export { globalMenue, GLOBAL_MENUE_GRUPPEN, globalMenuePunkt } from "../fiaon-global-menue";

/**
 * Ein Eintrag des Bausteins „verzeichnis“, wie der Besucher ihn sieht — EINE Ansicht für Browser (global-seite.tsx),
 * Vorab-HTML (blockAlsText) und Prüfstände: Kopfzeile, Titel, Text. Ohne eigene Angaben die der Zielseite (auge, h1 + h1b,
 * seo.beschreibung); `text: null` = keine Textzeile. null, wenn das Ziel keine Registerseite ist (dann zeigt ihn niemand).
 */
export function verzeichnisEintragSicht(e: VerzeichnisEintrag): { pfad: string; tag: string; titel: string; text: string | null } | null {
  const z = globalSeite(e.pfad);
  if (!z) return null;
  return { pfad: e.pfad, tag: e.tag ?? z.auge, titel: e.titel ?? `${z.h1}${z.h1b ? ` ${z.h1b}` : ""}`, text: e.text === undefined ? z.seo.beschreibung : e.text };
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

/** Ein Baustein als Klartext — für den Korpus der Suchmaschinen (derselbe Inhalt wie sichtbar). */
export function blockAlsText(b: GlobalBlock, seitenTitel: (pfad: string) => string, sprache: "de" | "en" = "de"): {
  h2: string; text: string; punkte?: string[];
  // E-530 Korb A2 (A8): `zusatz` = die Textzeile, die der Besucher unter dem Link sieht (verzeichnisEintragSicht) — der
  // Vorrenderer kann sie hinter den Link schreiben (<li><a>Name</a> – Zusatz</li>), der Linktext bleibt der Name.
  tabelle?: { kopf: string[]; zeilen: string[][]; fuss?: string[] }; links?: { pfad: string; text: string; zusatz?: string }[];
  /** Fester Anker des Abschnitts (Werkzeug: #werkzeug / #tool, aus werkzeugAlsText). */
  anker?: string;
} | null {
  const [rFiaon, rPartner, rSie] = GLOBAL_SEITE_WORTE[sprache].rollen;
  switch (b.typ) {
    case "text": return { h2: b.h2, text: [...b.absaetze, ...(b.nach ? [b.nach] : [])].join(" "), punkte: b.punkte };
    case "etappen": return { h2: b.h2, text: b.lead ?? "", punkte: b.etappen.map((e, i) => `${i + 1}. ${e.titel}${e.dauer ? ` (${e.dauer})` : ""}: ${e.text}`) };
    case "rollen": return { h2: b.h2, text: b.lead ?? "", punkte: [`${rFiaon}: ${b.fiaon.join("; ")}`, `${rPartner}: ${b.partner.join("; ")}`, `${rSie}: ${b.sie.join("; ")}`] };
    // E-439: die Tabelle bleibt eine Tabelle (punkte für Leser ohne Tabellen, z. B. llms.txt).
    case "tabelle": return { h2: b.h2, text: (b.lead ?? "").trim(), punkte: b.zeilen.map((z) => z.map((zelle, i) => (b.kopf[i] ? `${b.kopf[i]}: ${zelle}` : zelle)).join(" · ")), tabelle: { kopf: b.kopf, zeilen: b.zeilen, fuss: b.fuss } };
    case "karten": return { h2: b.h2, text: b.lead ?? "", punkte: b.karten.map((k) => `${k.tag ? `${k.tag} — ` : ""}${k.titel}: ${k.text}`), ...(b.karten.some((k) => k.pfad) ? { links: b.karten.filter((k) => k.pfad).map((k) => ({ pfad: k.pfad!, text: k.titel })) } : {}) };
    case "hinweis": return { h2: b.h2, text: b.lead ?? "", punkte: b.punkte };
    case "fragen": return { h2: b.h2, text: b.lead ?? "", punkte: b.fragen.map((f) => `${f.f} ${f.a}`) };
    // E-530: Ein eigener Titel des Eintrags (Personenseite) gilt auch hier — der Korpus sagt, was der Besucher sieht.
    case "verzeichnis": return { h2: b.h2, text: b.lead ?? "", punkte: b.eintraege.map((e) => e.titel ?? seitenTitel(e.pfad)), links: b.eintraege.map((e) => { const zusatz = verzeichnisEintragSicht(e)?.text; return { pfad: e.pfad, text: e.titel ?? seitenTitel(e.pfad), ...(zusatz ? { zusatz } : {}) }; }) };
    case "zitat": return null;
    case "html": return { h2: b.h2, text: b.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() };
    case "paket": case "pakete": case "standorte": case "finder": return b.h2 ? { h2: b.h2, text: b.lead ?? "" } : null;
    // E-530: Überschrift, Lead, die Angaben des Beispiels und sein Ergebnis als Tabelle — genau das, was der Browser beim Laden zeigt.
    case "werkzeug": return werkzeugAlsText(b, sprache);
  }
}
