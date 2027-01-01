// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DAS REGISTER DER UNTERSEITEN (19.09.2026, E-191)
// Eine Liste, aus der Seite, Menü, SEO-Tabelle, FAQ und Prüfstände lesen.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalBlock, GlobalSeite, VerzeichnisEintrag } from "./typen";
import { GLOBAL_SEITE_WORTE, alsVerweis, eintragSicht, normPfad } from "./kern";
import { globalEnPfad } from "../fiaon-global-pfade";
import { zellenKlartext } from "../fiaon-zellen-link";
import { LEISTUNGEN } from "./leistungen";
import { PREISE_UND_ABLAUF } from "./preise";
import { KOSTEN } from "./kosten";
import { ZIELGRUPPEN } from "./zielgruppen";
import { CHECKLISTEN_KARTEN } from "../fiaon-global-checklisten-karte";
import { STAATEN } from "./staaten";
import { WISSEN } from "./wissen";
import { WISSEN_GRUENDUNG } from "./wissen-gruendung";
import { WISSEN_KONTO_KARTEN } from "./wissen-konto-karten";
import { WISSEN_FINANZIERUNG } from "./wissen-finanzierung";
import { WISSEN_E439, AUS_OESTERREICH_SEITE, WAS_IST_FIAON_GLOBAL_SEITE } from "./wissen-e439";
// 23.12.2026 (E-629): vier neue Ratgeber.
import { WISSEN_E629 } from "./wissen-e629";
import { WISSEN_E629_EN } from "./en/wissen-e629";
// 01.01.2027 (E-698): vier Ratgeber zum neuen Jahr (FG · 75 bis FG · 78).
import { WISSEN_E698 } from "./wissen-e698";
import { WISSEN_E698_EN } from "./en/wissen-e698";
import { WISSEN_E700 } from "./wissen-e700";
import { WISSEN_E700_EN } from "./en/wissen-e700";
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
// 23.12.2026 (E-629): alle 51 US-Staaten — hier nur die Übersicht und die kurze Liste; die 48 Staatsseiten kommen über ./alle dazu.
import { staatenUebersicht } from "./us-staaten/uebersicht";
import { STAATEN_KURZ, fuenfJahre, laufendText, staatKurzname, staatPfad, staatVerweis, usd, type SeitenVerweis } from "./us-staaten/liste";
import { EINBETTEN_BILD, EINBETTEN_CSV, EINBETTEN_WORTE, einbettenZitat } from "./us-staaten/einbetten";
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
const OHNE_FRAGEN: GlobalSeite[] = [...LEISTUNGEN, WAS_IST_FIAON_GLOBAL_SEITE, ...KOSTEN, ...PREISE_UND_ABLAUF, ...ZIELGRUPPEN, AUS_OESTERREICH_SEITE, PRIVAT_SEITE, staatenUebersicht("de"), ...STAATEN, ...WISSEN, ...WISSEN_GRUENDUNG, ...WISSEN_KONTO_KARTEN, ...WISSEN_FINANZIERUNG, ...WISSEN_E439, ...WISSEN_E530, ...E530_A2_WERKZEUGE, ...WISSEN_E629, ...WISSEN_E698, ...WISSEN_E700, PARTNER_SEITE, ...VERTRAUEN_E532];

/**
 * E-635 (23.12.2026): Drei Adressen zeigen jetzt die neuen Leistungsseiten der Unternehmensberatung (shared/fiaon-felder, Art „feld“):
 * Gründung, Finanzierung, US-Pflichten. Ihre früheren Registereinträge bleiben im Quelltext (leistungen.ts, en/leistungen.ts) und
 * speisen weiter die Seite „Fragen“; im Register selbst stehen an diesen Adressen die neuen Einträge (alle.ts hängt sie ein).
 */
export const FELD_ERSETZT = ["/business/us-firmengruendung", "/business/firmenkarten-kapital", "/business/us-pflichten"];
const FELD_ERSETZT_EN = FELD_ERSETZT.map((p) => globalEnPfad(p));
export const GLOBAL_SEITEN: GlobalSeite[] = [...OHNE_FRAGEN.filter((s) => !FELD_ERSETZT.includes(s.pfad)), fragenSeite(OHNE_FRAGEN)];
export { LANDINGPAGES, globalLandingpage };

/**
 * Die englischen Unterseiten (24.09.2026, E-234) — eine EIGENE Liste, in derselben Reihenfolge wie die
 * deutsche. GLOBAL_SEITEN bleibt deutsch: die deutsche Wortwand, das Menü, der Firmen-Radar und die
 * deutsche Fragen-Seite lesen es. Nur die Adresssuche (globalSeite) und der Server kennen beide.
 */
const OHNE_FRAGEN_EN: GlobalSeite[] = [...LEISTUNGEN_EN, WAS_IST_FIAON_GLOBAL_SEITE_EN, ...KOSTEN_EN, ...PREISE_UND_ABLAUF_EN, ...ZIELGRUPPEN_EN, AUS_OESTERREICH_SEITE_EN, PRIVAT_SEITE_EN, staatenUebersicht("en"), ...STAATEN_EN, ...WISSEN_EN, ...WISSEN_GRUENDUNG_EN, ...WISSEN_KONTO_KARTEN_EN, ...WISSEN_FINANZIERUNG_EN, ...WISSEN_E439_EN, ...WISSEN_E530_EN, ...E530_A2_WERKZEUGE_EN, ...WISSEN_E629_EN, ...WISSEN_E698_EN, ...WISSEN_E700_EN, PARTNER_SEITE_EN, ...VERTRAUEN_E532_EN]
  .filter((s): s is GlobalSeite => !!s);
export const GLOBAL_SEITEN_EN: GlobalSeite[] = OHNE_FRAGEN_EN.length ? [...OHNE_FRAGEN_EN.filter((s) => !FELD_ERSETZT_EN.includes(s.pfad)), fragenSeiteEn(OHNE_FRAGEN_EN)] : [];

const NACH_PFAD = new Map([...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN].map((s) => [s.pfad, s]));

export function globalSeite(pfad: string): GlobalSeite | null {
  return NACH_PFAD.get(normPfad(pfad)) ?? null;
}
/**
 * E-629: Die 48 Staatsseiten kommen erst auf dem Server dazu (shared/fiaon-global-seiten/alle.ts) — dieselben Listen, dieselbe Suche.
 * Die Fragen-Seite steht immer am Ende; doppelte Aufrufe fügen nichts doppelt ein.
 */
export function globalSeitenErgaenzen(de: GlobalSeite[], en: GlobalSeite[]): void {
  for (const [liste, neu] of [[GLOBAL_SEITEN, de], [GLOBAL_SEITEN_EN, en]] as const) {
    const fehlt = neu.filter((s) => !NACH_PFAD.has(s.pfad));
    liste.splice(Math.max(0, liste.length - 1), 0, ...fehlt);
    for (const s of fehlt) NACH_PFAD.set(s.pfad, s);
  }
}
/** Was Kacheln und Verzeichnisse von einer Seite brauchen — auch für Staatsseiten, deren Text der Browser nicht geladen hat. */
export function globalVerweis(pfad: string): SeitenVerweis | null {
  const s = globalSeite(pfad);
  return s ? alsVerweis(s) : staatVerweis(pfad);
}
export type { SeitenVerweis } from "./us-staaten/liste";

export { globalMenue, GLOBAL_MENUE_GRUPPEN, globalMenuePunkt } from "../fiaon-global-menue";

/** Ein Eintrag des Bausteins „verzeichnis“, wie der Besucher ihn sieht (Regel in ./kern). */
export const verzeichnisEintragSicht = (e: VerzeichnisEintrag) => eintragSicht(e, globalVerweis);

// Sprache, feste Wörter, Brotkrumen, Inhaltsverzeichnis: ./kern (auch der Browser liest sie dort).
export { globalSprache, GLOBAL_SEITE_WORTE, globalKrumen, globalInhalt } from "./kern";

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
    case "tabelle": return { h2: b.h2, text: (b.lead ?? "").trim(), punkte: b.zeilen.map((z) => z.map((zelle, i) => (b.kopf[i] ? `${b.kopf[i]}: ${zellenKlartext(zelle)}` : zellenKlartext(zelle))).join(" · ")), tabelle: { kopf: b.kopf, zeilen: b.zeilen, fuss: b.fuss } };
    case "karten": return { h2: b.h2, text: b.lead ?? "", punkte: b.karten.map((k) => `${k.tag ? `${k.tag} — ` : ""}${k.titel}: ${k.text}`), ...(b.karten.some((k) => k.pfad) ? { links: b.karten.filter((k) => k.pfad).map((k) => ({ pfad: k.pfad!, text: k.titel })) } : {}) };
    case "hinweis": return { h2: b.h2, text: b.lead ?? "", punkte: b.punkte };
    case "fragen": return { h2: b.h2, text: b.lead ?? "", punkte: b.fragen.map((f) => `${f.f} ${f.a}`) };
    // E-530: Ein eigener Titel des Eintrags (Personenseite) gilt auch hier — der Korpus sagt, was der Besucher sieht.
    case "verzeichnis": return { h2: b.h2, text: b.lead ?? "", punkte: b.eintraege.map((e) => e.titel ?? seitenTitel(e.pfad)), links: b.eintraege.map((e) => { const zusatz = verzeichnisEintragSicht(e)?.text; return { pfad: e.pfad, text: e.titel ?? seitenTitel(e.pfad), ...(zusatz ? { zusatz } : {}) }; }) };
    // E-629: Vor- und Nachteile — zwei Listen, im Korpus mit ihrer Marke davor.
    case "fuerwider": return { h2: b.h2, text: b.lead ?? "", punkte: [...b.plus.punkte.map((x) => `${b.plus.titel}: ${x}`), ...b.minus.punkte.map((x) => `${b.minus.titel}: ${x}`)] };
    // E-629: Karte, Filter und Tabelle aller 51 Staaten — im Korpus die ganze Tabelle, jeder Staat mit seinem Link.
    case "staaten": {
      const en = sprache === "en"; const alle = [...STAATEN_KURZ].sort((x, y) => x[sprache].localeCompare(y[sprache], sprache));
      return {
        h2: b.h2, text: b.lead ?? "",
        tabelle: {
          kopf: en ? ["State", "Formation", "To the state each year", "Formation plus five years", "Corporate income tax", "Personal income tax", "Sales tax", "Advantage", "Disadvantage"] : ["Bundesstaat", "Gründung", "Laufend an den Staat", "Gründung und fünf Jahre", "Körperschaftsteuer", "Einkommensteuer", "Sales Tax", "Vorteil", "Nachteil"],
          zeilen: alle.map((x) => [x[sprache], usd(x.gruendung, sprache), laufendText(x, sprache), usd(fuenfJahre(x), sprache), ...[x.kst, x.est, x.ust].map((t) => (t ? t[sprache] : en ? "none" : "keine")), x.plus[sprache], x.minus[sprache]]),
        },
        links: alle.map((x) => ({ pfad: staatPfad(x, sprache), text: `LLC ${en ? "in" : "in"} ${staatKurzname(x, sprache)}` })),
      };
    }
    // E-629: die PDF-Checkliste — Text, Inhalt und der Link zur Datei.
    case "checkliste": { const k = CHECKLISTEN_KARTEN[sprache][b.welche]; return { h2: b.h2, text: [b.lead, k.text].filter(Boolean).join(" "), punkte: k.vorschau, links: [{ pfad: k.pfad, text: `${k.titel} (PDF)` }] }; }
    // E-634: Karte und Tabelle zum Verwenden — Inhalt, Zitat und die beiden Dateien.
    case "einbetten": {
      const w = EINBETTEN_WORTE[sprache];
      return { h2: b.h2, text: [b.lead, w.text, `${w.zitat}: ${einbettenZitat(sprache)}`].filter(Boolean).join(" "), punkte: [...w.inhalt], links: [{ pfad: EINBETTEN_BILD[sprache], text: `${w.name} (PNG)` }, { pfad: EINBETTEN_CSV, text: `${w.name} (CSV)` }] };
    }
    case "zitat": return null;
    case "html": return { h2: b.h2, text: b.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() };
    case "paket": case "pakete": case "standorte": case "finder": return b.h2 ? { h2: b.h2, text: b.lead ?? "" } : null;
    // E-530: Überschrift, Lead, die Angaben des Beispiels und sein Ergebnis als Tabelle — genau das, was der Browser beim Laden zeigt.
    case "werkzeug": return werkzeugAlsText(b, sprache);
  }
}
