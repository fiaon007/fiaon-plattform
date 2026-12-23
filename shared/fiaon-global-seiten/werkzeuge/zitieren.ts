// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WERKZEUGE ZITIEREN (25.11.2026, E-530 Korb A2, Punkt A8)
//
// Plan: GESAMTPRUEFUNG_2026-11-25.md, A8 und Anhang 5.1.11 (Wortlaut des Kastens). Jedes Werkzeug hat EINE Heimat-Seite
// (die Ratgeberseite, auf der es steht) und darauf einen festen Anker: #werkzeug (deutsch) / #tool (englisch). Der Kasten
// „Dieses Werkzeug zitieren“ nennt Herausgeber (FIAON Global), Name, Stand und diese Adresse — im Browser
// (client/src/components/site/global-seite/Werkzeug.tsx) und im Vorab-HTML (werkzeugAlsText in ./index.ts) derselbe Text.
//
// Der Stand ist der jüngste Tag der Prüfung unter den Zahlen Dritter des Moduls (`zahlen[].stand`) — derselbe Wert, den
// der Stand-Wächter (B6) liest. Die Grundlage sind die amtlichen Quellen aus den Quellentiteln des Moduls (Teil vor „ — “,
// Gesetzessammlungen unter ihrem Namen), ohne die veröffentlichten Gebühren von Anbietern (Titel mit „published“); die nennt
// der Kasten als eigenen Halbsatz.
// Diese Datei rechnet beim Import nichts (sie steht im Browser-Bündel jeder Global-Seite).
// ═══════════════════════════════════════════════════════════════════════════
import { GLOBAL_EN_PFADE } from "../../fiaon-global-pfade";
import { datumText, type Werkzeug, type WerkzeugSprache } from "./kern";

/** Adresse von fiaon.com — dieselbe wie SEO_BASIS in shared/fiaon-seo-seiten.ts (der Prüfstand hält beide gleich). */
export const WERKZEUG_BASIS = "https://fiaon.com";

/** Der feste Anker des Werkzeugs auf seiner Seite. */
export const WERKZEUG_ANKER = { de: "werkzeug", en: "tool" } as const;

/** Die Übersicht aller Werkzeuge von FIAON Global (Register: ../e530-a2-werkzeuge.ts). */
export const WERKZEUGE_UEBERSICHT = { de: "/business/werkzeuge", en: "/en/business/tools" } as const;

/**
 * Die Datenseite „US-Gebühren und Fristen 2027 je Bundesstaat“ (Zeilen: ./gebuehren-fristen.ts, Register:
 * ../e530-a2-werkzeuge.ts). Adresse, Jahr und Name stehen hier, damit der Kasten der Werkzeuge, deren Zahlen die Tabelle
 * trägt, auf sie zeigen kann, ohne die Rechnung der Tabelle ins Browser-Bündel zu ziehen. Der Name ist zugleich der Name,
 * unter dem die Tabelle zitiert wird (Zitierzeile, Datenblock „Dataset“).
 */
export const WERKZEUG_DATENSEITE = {
  jahr: 2027,
  pfad: { de: "/business/wissen/us-gebuehren-fristen-2027", en: "/en/business/knowledge/us-state-fees-deadlines-2027" },
  titel: { de: "US-Gebühren und Fristen 2027 je Bundesstaat", en: "US state fees and deadlines 2027" },
  /** Die Werkzeuge, aus deren Zahlen die Tabelle besteht — ihr Kasten verlinkt die Datenseite. */
  werkzeuge: ["fristen-planer", "delaware-franchise-tax", "llc-jahreskosten"],
} as const;

/**
 * Die Heimat-Seite jedes Werkzeugs (deutscher Pfad; der englische kommt aus shared/fiaon-global-pfade.ts). Steht ein
 * Werkzeug auf einer anderen Seite, zitiert der Kasten trotzdem die Heimat — eine Adresse je Werkzeug.
 * Vollständig für jeden Schlüssel des Verzeichnisses: ./index.ts prüft das mit `satisfies` (tsc), der Prüfstand
 * scripts/pruef-e530-a2-werkzeuge.ts zusätzlich gegen das Register.
 */
export const WERKZEUG_HEIMAT = {
  "fristen-planer": "/business/wissen/us-llc-fristen",
  "delaware-franchise-tax": "/business/wissen/delaware-franchise-tax",
  "boi-meldung": "/business/wissen/boi-meldung",
  "us-steuernummer": "/business/wissen/us-steuernummer",
  "w8-w9-formular": "/business/wissen/w-8ben-e-formular",
  "sales-tax-nexus": "/business/wissen/sales-tax-usa",
  "esta-b1-e2": "/business/wissen/esta-geschaeftsreise-usa",
  "kapitalbedarf-usa": "/business/wissen/markteintritt-usa-kosten",
  "llc-jahreskosten": "/business/wissen/us-llc-laufende-kosten",
  "e2-investition": "/business/wissen/e2-visum-investitionssumme",
} as const;

/** Kleine Zahlen als Zahlwort (Sprachleitfaden) — größere bleiben Ziffern. */
const ZAHLWORTE = {
  de: ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"],
  en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"],
} as const;
export const werkzeugZahlwort = (n: number, sp: WerkzeugSprache): string => ZAHLWORTE[sp][n] ?? String(n);
/** Wie viele Werkzeuge es gibt, als Zahlwort — Übersicht und Gründer-Seite zählen nie von Hand. Hier, damit die Gründer-Seite
 *  dafür nicht die Texte aller Ratgeber lädt (E-629). */
export const WERKZEUGE_ZAHL = { de: werkzeugZahlwort(Object.keys(WERKZEUG_HEIMAT).length, "de"), en: werkzeugZahlwort(Object.keys(WERKZEUG_HEIMAT).length, "en") };

/** Die festen Wörter des Kastens (Anhang 5.1.11) — Browser und Vorab-HTML lesen dieselben. */
export const WERKZEUG_ZITAT_WORTE = {
  de: {
    titel: "Dieses Werkzeug zitieren",
    herausgeber: "FIAON Global",
    stand: "Stand",
    grundlage: "Grundlage",
    und: "und",
    weitere: (n: number) => `und ${werkzeugZahlwort(n, "de")} weitere amtliche Quellen`,
    anbieter: "dazu veröffentlichte Gebühren von Anbietern",
    hinweis: "Das Ergebnis folgt den eingegebenen Angaben. Steuerfragen stimmen Sie mit Ihrem Steuerberater ab.",
    kopieren: "Zitat kopieren",
    kopiert: "Zitat kopiert",
    markiert: "Zeile markiert – bitte von Hand kopieren",
    alle: "Alle Werkzeuge im Überblick",
  },
  en: {
    titel: "Cite this tool",
    herausgeber: "FIAON Global",
    stand: "as of",
    grundlage: "Based on",
    und: "and",
    weitere: (n: number) => `and ${werkzeugZahlwort(n, "en")} other official sources`,
    anbieter: "plus fees published by providers",
    hinweis: "The result follows the details entered. Please discuss tax questions with your tax adviser.",
    kopieren: "Copy citation",
    kopiert: "Citation copied",
    markiert: "Line selected – please copy it manually",
    alle: "All tools at a glance",
  },
} as const;

/** Die Zitierangaben eines Werkzeugs in einer Sprache. */
export interface WerkzeugZitat {
  /** „Dieses Werkzeug zitieren“ / „Cite this tool“. */
  titel: string;
  /** Adresse mit festem Anker, z. B. https://fiaon.com/business/wissen/delaware-franchise-tax#werkzeug. */
  url: string;
  /** Tag der Prüfung als ISO-Datum (jüngster `stand` der Zahlen Dritter). */
  stand: string;
  /** „25.11.2026“ / „25 November 2026“. */
  standText: string;
  /** Die Zeile zum Kopieren: „FIAON Global, „Name“, Stand 25.11.2026, https://…#werkzeug“. */
  zitat: string;
  /** „Grundlage: IRS, FinCEN … .“ */
  grundlage: string;
  /** Der feste Hinweis (Orientierung, Behörde, Steuerberater). */
  hinweis: string;
  /** Alles in einem Satz — so steht der Kasten im Vorab-HTML und in /llms-full.txt. */
  satz: string;
}

/** Der jüngste Tag der Prüfung unter den Zahlen Dritter — leer, wenn das Modul keine Zahlen trägt. */
export function werkzeugStand(w: Pick<Werkzeug, "zahlen">): string {
  return Object.values(w.zahlen).map((z) => z.stand).filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s)).sort().pop() ?? "";
}

/** „2026-11-25“ → „25.11.2026“ (wie im Anhang 5.1.11, TT.MM.JJJJ) bzw. „25 November 2026“. */
export function zitatDatum(iso: string, sp: WerkzeugSprache): string {
  if (sp === "en") return datumText(iso, "en");
  const [j, m, t] = iso.split("-");
  return `${t}.${m}.${j}`;
}

/**
 * Die Stelle hinter einem Quellentitel: der Teil vor „ — “, Gesetzessammlungen ohne Titel, Kapitel und Paragraf
 * („Florida Statutes 2026, § 605.0212“ → „Florida Statutes“), Bundesrecht unter einem Namen (U.S. Code, Code of Federal
 * Regulations, Federal Register).
 */
export function quelleStelle(titel: string): string {
  const vor = titel.split(" — ")[0].trim();
  if (/^\d+\s+(U\.S\.\s?Code|U\.S\.C\.)/.test(vor)) return "U.S. Code";
  if (/^(\d+\s+CFR\b|eCFR$)/.test(vor)) return "Code of Federal Regulations";
  if (/^Federal Register\b/.test(vor)) return "Federal Register";
  if (vor === "SSA") return "Social Security Administration";
  return vor.replace(/,\s*(?:Title\b|Chapter\b|Section\b|§).*$/, "").replace(/\s+\d{4}$/, "").trim();
}

/** Veröffentlichte Gebühren von Anbietern (keine amtliche Quelle) — erkannt am Titel. */
export const istAnbieterQuelle = (titel: string): boolean => /\(published\b/i.test(titel);

/** Die amtlichen Stellen eines Werkzeugs in der Reihenfolge seiner Quellen, jede einmal. */
export function werkzeugStellen(w: Pick<Werkzeug, "quellen">): string[] {
  return Array.from(new Set(w.quellen.filter((q) => !istAnbieterQuelle(q.titel)).map((q) => quelleStelle(q.titel)).filter(Boolean)));
}

/**
 * Höchstens so viele Quellen stehen mit Namen im Kasten; der Rest als Zahlwort (alle stehen unter „Quellen“ der Seite).
 * Bliebe genau eine übrig, steht sie mit Namen da („und eine weitere“ läse sich schlecht).
 */
const STELLEN_MIT_NAMEN = 4;

/**
 * Der Kasten „Dieses Werkzeug zitieren“ für ein Werkzeug und seinen Namen (Feld `name` des Bausteins) — null, wenn das
 * Werkzeug keine Heimat-Seite oder keinen Stand hat (der Prüfstand meldet beides).
 */
export function zitatFuer(w: Werkzeug, name: string, sp: WerkzeugSprache): WerkzeugZitat | null {
  const heimat = (WERKZEUG_HEIMAT as Record<string, string>)[w.key];
  const pfad = heimat ? (sp === "en" ? GLOBAL_EN_PFADE[heimat] : heimat) : undefined;
  const stand = werkzeugStand(w);
  if (!pfad || !stand || !name.trim()) return null;
  const T = WERKZEUG_ZITAT_WORTE[sp];
  const url = `${WERKZEUG_BASIS}${pfad}#${WERKZEUG_ANKER[sp]}`;
  const standText = zitatDatum(stand, sp);
  const zitat = sp === "en" ? `${T.herausgeber}, “${name}”, ${T.stand} ${standText}, ${url}` : `${T.herausgeber}, „${name}“, ${T.stand} ${standText}, ${url}`;
  const stellen = werkzeugStellen(w);
  const genannt = stellen.length <= STELLEN_MIT_NAMEN + 1 ? stellen : stellen.slice(0, STELLEN_MIT_NAMEN);
  const rest = stellen.length - genannt.length;
  const liste = rest > 0 ? `${genannt.join(", ")} ${T.weitere(rest)}`
    : genannt.length > 1 ? `${genannt.slice(0, -1).join(", ")} ${T.und} ${genannt[genannt.length - 1]}` : genannt.join("");
  const anbieter = w.quellen.some((q) => istAnbieterQuelle(q.titel)) ? `, ${T.anbieter}` : "";
  const grundlage = `${T.grundlage}: ${liste}${anbieter}.`;
  return { titel: T.titel, url, stand, standText, zitat, grundlage, hinweis: T.hinweis, satz: `${T.titel}: ${zitat}. ${grundlage} ${T.hinweis}` };
}
