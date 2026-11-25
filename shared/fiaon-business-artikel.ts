// ═══════════════════════════════════════════════════════════════════════════
// DIE ADRESSE EINES REDAKTIONSARTIKELS DER BUSINESS-WELT (27.10.2026, E-439)
//
// Die Tagesartikel der Redaktion (fiaon_ratgeber, bereich = business) standen unter
// /ratgeber/<slug> — im Rahmen der Privatkunden, mit dem Bonitäts-Bild und ohne
// Sprache. Seit E-439 wohnen sie in der Business-Welt: deutsch unter
// /business/wissen/<slug>, englisch unter /en/business/knowledge/<slug>.
// /ratgeber/<slug> leitet für Business-Artikel dauerhaft (301) dorthin.
// Server (Vorrenderer, Sitemap, llms.txt) und Client (Links, Weiterleitung) rechnen
// den Pfad hier — an EINER Stelle.
// ═══════════════════════════════════════════════════════════════════════════
import { globalEnPfad, globalDePfad } from "./fiaon-global-pfade";
import { GRUENDER_PFAD } from "./fiaon-gruender";
import { FIAON_FIRMA } from "./fiaon-firma";

export type ArtikelSprache = "de" | "en";

export function businessArtikelPfad(slug: string, sprache: ArtikelSprache | string | null | undefined): string {
  return sprache === "en" ? `/en/business/knowledge/${slug}` : `/business/wissen/${slug}`;
}

/** Aus einer Adresse unter /business/wissen/<slug> oder /en/business/knowledge/<slug> → Slug und Sprache (sonst null). */
export function businessArtikelAusPfad(pfad: string): { slug: string; sprache: ArtikelSprache } | null {
  const m = /^\/(?:(en)\/business\/knowledge|business\/wissen)\/([a-z0-9][a-z0-9-]*)\/?$/.exec(pfad.split(/[?#]/)[0]);
  return m ? { slug: m[2], sprache: m[1] ? "en" : "de" } : null;
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE BEITRÄGE VERNETZEN UND DIE VERANTWORTUNG ZEIGEN (25.11.2026, E-530 Korb A2 — Prüfung A6 und A9)
//
// Befund (Gesamtprüfung 25.11.2026, A6): Jeder der 49 Redaktionsbeiträge hatte genau EINEN eingehenden Link (die Übersicht
// /business/wissen), 48 davon hat Google nie abgeholt. Jeder Beitrag zeigte dieselben vier „Weiterlesen“-Seiten.
// Jetzt, an EINER Stelle für Vorrenderer (Server) und Browser:
//   · Thema eines Beitrags aus Titel und Schlagworten (redaktionsThema) — alle Beiträge tragen die Kategorie „firmen“,
//     die Kategorie allein trennt also nichts;
//   · „Aktuell zum Thema“ auf jeder Register-Seite: die drei neuesten passenden Beiträge (aktuellZumThema);
//   · „Verwandte Beiträge“: drei je Beitrag (verwandteBeitraege);
//   · „Weiterlesen“ nach Thema: vier passende Register-Seiten (weiterlesenFuer);
//   · die 20 Beiträge zur Firmenbonität vom 09.09.2026 (Deutschland, ohne Quellen) als eigene Gruppe (redaktionGruppen) —
//     nur Darstellung, kein noindex (darüber entscheidet Justin, D11);
//   · der Kasten „Verantwortlich“ und „Zuletzt geprüft am“ (A9, Text aus dem Anhang 5.1.3 der Gesamtprüfung).
// Rein und ohne Datenbank: Server und Browser rechnen mit denselben Zeilen dasselbe Ergebnis.
// Länderregel (hub-global): Österreich und die Schweiz stehen nie neben Konto, Karte oder Finanzierung — Beiträge über die
// beiden Länder erscheinen darum nicht in Blöcken zu Konto- oder Finanzierungsseiten, und auf den Länderseiten AT/CH steht
// kein Beitrag über Konto, Karte, Kredit oder Finanzierung.
// ═══════════════════════════════════════════════════════════════════════════

/** Ein Redaktionsbeitrag, so schmal wie Vorrenderer und Browser ihn brauchen. `erschienen` = JJJJ-MM-TT (UTC). */
export interface RedaktionsEintrag {
  slug: string;
  titel: string;
  sprache: ArtikelSprache;
  erschienen: string;
  schlagworte?: readonly string[];
  land?: string | null;
}

export type RedaktionsThema = "visum" | "markt" | "pflichten" | "steuernummer" | "finanzierung" | "konto" | "gruendung" | "firmenbonitaet";

/** Die Beiträge zur Firmenbonität (Deutschland) erschienen am 09.09.2026 — vor dem Start der Global-Redaktion am 15.10.2026. */
export const FIRMENBONITAET_BIS = "2026-10-01";
export const istFirmenbonitaet = (a: Pick<RedaktionsEintrag, "erschienen">): boolean => !!a.erschienen && a.erschienen < FIRMENBONITAET_BIS;

const LAENDER = /österreich|oesterreich|schweiz|austria|austrian|switzerland|swiss/i;
const GELD = /konto|karte|kredit|finanzier|bank|bonität|bonitaet|kapital|funding|credit|\bcards?\b|loan|account|financ|\bSBA\b/i;
/** Wie OESTERREICH_REGEL.muster (shared/fiaon-global-wortregeln.ts) — hier nachgebaut, damit der Privat-Ratgeber die Wortwand nicht lädt; der Prüfstand hält beide gleich. */
export const AT_SELBSTBEZEICHNUNG = /unternehmensberat\w*|\bconsult(?:ancy|ancies|ant|ants|ing)\b/i;

/** Ein Beitrag über Österreich oder die Schweiz (Feld land oder Titel). */
export const istLaenderBeitrag = (a: Pick<RedaktionsEintrag, "titel" | "land">): boolean => /^(AT|CH)$/i.test(String(a.land ?? "").trim()) || LAENDER.test(a.titel);
/** Ein Beitrag, dessen Titel Konto, Karte, Kredit, Bonität oder Finanzierung nennt. */
export const istGeldBeitrag = (a: Pick<RedaktionsEintrag, "titel">): boolean => GELD.test(a.titel);

// Reihenfolge = Vorrang für das Hauptthema. Großgeschriebene Kürzel (EIN, BOI …) nur mit großen Buchstaben — sonst träfe „ein“ jeden Satz.
const THEMEN_REGELN: readonly (readonly [RedaktionsThema, readonly RegExp[]])[] = [
  ["visum", [/\b(visum|visa|esta)\b/i, /\bE-?2\b/]],
  ["markt", [/zoll|zölle|tariff|section (232|301)|importer of record|made in usa|kennzeichnung|cbam|polysilizium|solar|uspto|trademark|madrid|markteintritt|market entry|sales tax|lieferkette|supply chain|export|\bmarken?\b|markenanmeldung/i]],
  ["pflichten", [/1099|\bform (5472|7004|941|1120|6166|8802)\b|annual report|jahressteuer|franchise tax|pflichtenkalender|pflichten|\bfrist|deadline|compliance|steuererklärung|tax return|good standing|payroll|steuerzahlung|tax pro account|ansässigkeit|beneficial owner/i, /\bBOI\b|\bIRIS\b|\bFIRE\b|\bBE-13\b|\bBEA\b|\bIRS\b|\bW-[89]/]],
  ["steuernummer", [/responsible party|steuernummer|tax id|acceptance agent|form ss-4|form w-7/i, /\bEIN\b|\bITIN\b|\bSSN\b|\bCP ?575\b/]],
  ["finanzierung", [/kredit|finanzierung|financing|business credit|firmenkarte|kreditkarte|credit card|kapitalaufbau|regulation b|funding|bonität|creditworthiness/i, /\bSBA\b|iCAP/]],
  ["konto", [/geschäftskonto|us-konto|bankkonto|business (bank )?account|bank account|wirtschaftlich berechtigte|crypto|stablecoin|travel rule|payment/i, /\bCDD\b|\bKYC\b/]],
  // Ohne das bloße „LLC“: Es steht in fast jedem Titel („… für US-LLC“) und sagt nichts über das Thema.
  ["gruendung", [/corporation|delaware|florida|wyoming|series llc|protected series|effective date|registered agent|operating agreement|gründung|formation|tochter|subsidiary/i]],
];
/** Schlagworte, die fast jeder Beitrag trägt — sie sagen nichts über das Thema. */
const ALLGEMEIN = /^(us[- ]llc|us-gesellschaft|us-firma|us-unternehmen|us company|fiaon global|dach-[a-zäöüß-]+)$/i;

const themenVon = (text: string): RedaktionsThema[] => THEMEN_REGELN.filter(([, r]) => r.some((x) => x.test(text))).map(([t]) => t);

export interface RedaktionsThemen {
  /** Das Hauptthema — bestimmt „Weiterlesen“. */
  thema: RedaktionsThema;
  /** Themen aus dem Titel (stark). */
  stark: RedaktionsThema[];
  /** Weitere Themen aus den Schlagworten (schwach). */
  schwach: RedaktionsThema[];
}
const THEMEN_SPEICHER = new WeakMap<object, RedaktionsThemen>();

/** Das Thema eines Beitrags: aus dem Titel (stark), sonst aus den Schlagworten (schwach); die Firmenbonität nach dem Datum. */
export function redaktionsThema(a: RedaktionsEintrag): RedaktionsThemen {
  const da = THEMEN_SPEICHER.get(a);
  if (da) return da;
  let r: RedaktionsThemen;
  if (istFirmenbonitaet(a)) r = { thema: "firmenbonitaet", stark: ["firmenbonitaet"], schwach: [] };
  else {
    const stark = themenVon(a.titel);
    const schwach = Array.from(new Set((a.schlagworte ?? []).filter((s) => !ALLGEMEIN.test(String(s).trim())).flatMap((s) => themenVon(String(s))))).filter((t) => !stark.includes(t));
    r = { thema: stark[0] ?? schwach[0] ?? "gruendung", stark, schwach };
  }
  THEMEN_SPEICHER.set(a, r);
  return r;
}

/**
 * Welche Register-Seiten (deutsche Adresse) zu welchem Thema gehören. Die ersten vier Seiten sind „Weiterlesen“ unter einem
 * Beitrag dieses Themas; ALLE Seiten zeigen „Aktuell zum Thema“ mit Beiträgen dieses Themas. Seiten ohne Thema zeigen die
 * neuesten Beiträge („Aktuell aus der Redaktion“). Englische Adressen kommen aus shared/fiaon-global-pfade.ts.
 */
export const THEMEN_SEITEN: Readonly<Record<RedaktionsThema, readonly string[]>> = {
  pflichten: ["/business/us-pflichten", "/business/wissen/us-llc-fristen", "/business/wissen/form-5472", "/business/wissen/boi-meldung",
    "/business/wissen/llc-steuererklaerung", "/business/wissen/delaware-franchise-tax", "/business/wissen/w-8ben-e-formular", "/business/wissen/us-llc-steuern",
    "/business/wissen/us-llc-wohnsitz-deutschland", "/business/wissen/llc-retten-oder-aufloesen", "/business/wissen/us-llc-laufende-kosten", "/business/delaware",
    "/business/aus-deutschland", "/business/aus-der-schweiz", "/business/aus-oesterreich"],
  steuernummer: ["/business/ein-itin", "/business/wissen/us-steuernummer", "/business/wissen/ein-beantragen", "/business/wissen/w-8ben-e-formular",
    "/business/wissen/itin-beantragen", "/business/privatpersonen"],
  konto: ["/business/us-geschaeftskonto", "/business/wissen/us-bankkonto-unterlagen", "/business/wissen/boi-meldung", "/business/wissen/us-adresse-und-telefon",
    "/business/wissen/amazon-stripe-paypal-llc", "/business/onlinehandel"],
  finanzierung: ["/business/firmenkarten-kapital", "/business/wissen/business-credit-usa", "/business/wissen/finanzierungswege-usa", "/business/wissen/sba-kredit-auslaender",
    "/business/wissen/us-bonitaet-aufbauen", "/business/wissen/us-firmenkarte-beantragen", "/business/wissen/us-funding", "/business/wissen/kreditkarten-stacking",
    "/business/wissen/us-immobilie-finanzieren", "/business/miami", "/business/bau-immobilien"],
  gruendung: ["/business/us-firmengruendung", "/business/wissen/bundesstaat-waehlen", "/business/wissen/us-llc-laufende-kosten", "/business/wissen/delaware-franchise-tax",
    "/business/was-ist-fiaon-global", "/business/kosten", "/business/ablauf", "/business/vergleich", "/business/florida", "/business/delaware", "/business/wyoming",
    "/business/wissen/llc-gruenden", "/business/wissen/registered-agent-adresse", "/business/wissen/llc-oder-corporation", "/business/wissen/llc-oder-gmbh",
    "/business/wissen/anbieter-pruefen", "/business/wissen/nachteile-us-llc", "/business/privatpersonen", "/business/agenturen-software",
    "/business/tochtergesellschaft-usa", "/business/wissen/tochter-oder-zweigniederlassung", "/business/aus-deutschland", "/business/aus-der-schweiz", "/business/aus-oesterreich"],
  markt: ["/business/wissen/markteintritt-usa", "/business/wissen/sales-tax-usa", "/business/wissen/markteintritt-usa-kosten", "/business/tochtergesellschaft-usa",
    "/business/onlinehandel", "/business/agenturen-software", "/business/bau-immobilien", "/business/wissen/tochter-oder-zweigniederlassung"],
  visum: ["/business/wissen/e2-visum", "/business/wissen/esta-geschaeftsreise-usa", "/business/wissen/e2-visum-investitionssumme", "/business/miami"],
  // Die Beiträge zur Firmenbonität verweisen auf die US-Bonität — „Aktuell zum Thema“ zeigt sie nicht (sie sind nicht aktuell).
  firmenbonitaet: ["/business/wissen/us-bonitaet-aufbauen", "/business/wissen/business-credit-usa", "/business/aus-deutschland", "/business/wissen"],
};
/** „Weiterlesen“, wenn kein Thema passt — die vier Seiten, die bis E-530 unter jedem Beitrag standen. */
export const WEITER_STANDARD: readonly string[] = ["/business/wissen", "/business/us-firmengruendung", "/business/firmenkarten-kapital", "/business/kosten"];
/** „Weiterlesen“ unter Beiträgen über Österreich oder die Schweiz: die Länderseite, nie Konto, Karte oder Finanzierung. */
const WEITER_LAND = { AT: "/business/aus-oesterreich", CH: "/business/aus-der-schweiz" } as const;

const pfadNorm = (p: string) => (String(p ?? "").split(/[?#]/)[0].replace(/\/+$/, "") || "/").toLowerCase();
const inSprache = (pfade: readonly string[], sprache: ArtikelSprache) => pfade.map((p) => (sprache === "en" ? globalEnPfad(p) : p));

/** Vier Register-Seiten „Weiterlesen“ unter einem Beitrag — nach seinem Thema, in seiner Sprache. */
export function weiterlesenFuer(a: RedaktionsEintrag, sprache: ArtikelSprache = a.sprache): string[] {
  if (istLaenderBeitrag(a)) {
    const at = /^AT$/i.test(String(a.land ?? "")) || /österreich|oesterreich|austria/i.test(a.titel);
    const ch = /^CH$/i.test(String(a.land ?? "")) || /schweiz|switzerland|swiss/i.test(a.titel);
    const laender = [...(at ? [WEITER_LAND.AT] : []), ...(ch ? [WEITER_LAND.CH] : [])];
    return inSprache([...laender, "/business/us-firmengruendung", "/business/us-pflichten", "/business/wissen"].slice(0, 4), sprache);
  }
  const t = redaktionsThema(a).thema;
  return inSprache((THEMEN_SEITEN[t] ?? WEITER_STANDARD).slice(0, 4), sprache);
}

/** Die Themen einer Register-Seite (deutsche oder englische Adresse). Leer = kein Thema (dann die neuesten Beiträge). */
export function seitenThemen(pfad: string): RedaktionsThema[] {
  const p = pfadNorm(pfad);
  const de = p.startsWith("/en/") ? pfadNorm(globalDePfad(p) ?? "") : p;
  return (Object.keys(THEMEN_SEITEN) as RedaktionsThema[]).filter((t) => t !== "firmenbonitaet" && THEMEN_SEITEN[t].some((x) => pfadNorm(x) === de));
}

const neuesteZuerst = <T extends RedaktionsEintrag>(a: T, b: T) => (b.erschienen > a.erschienen ? 1 : b.erschienen < a.erschienen ? -1 : a.slug.localeCompare(b.slug));

/**
 * „Aktuell zum Thema“ auf einer Register-Seite: die drei neuesten passenden Beiträge in der Sprache der Seite — zuerst die mit dem
 * Thema der Seite als HAUPTthema, dann die, deren Titel es nennt, dann die aus den Schlagworten. Seiten ohne Thema — oder ohne
 * passenden Beitrag — zeigen die drei neuesten Beiträge („redaktion“: „Aktuell aus der Redaktion“), damit jede Seite verlinkt.
 * Nie die Firmenbonität (eigene Gruppe). `land`: AT/CH für die Länderseiten (satzLand) — dort kein Beitrag über Konto, Karte,
 * Kredit oder Finanzierung und keine Selbstbezeichnung „Unternehmensberatung“. null = gar kein Beitrag in dieser Sprache.
 */
export function aktuellZumThema<T extends RedaktionsEintrag>(liste: readonly T[], seite: { pfad: string; sprache: ArtikelSprache; land?: "DE" | "AT" | "CH" | string }, anzahl = 3):
  { art: "thema" | "redaktion"; beitraege: T[] } | null {
  const themen = seitenThemen(seite.pfad);
  const geldSeite = themen.includes("konto") || themen.includes("finanzierung");
  const landSeite = seite.land === "AT" || seite.land === "CH";
  const kandidaten = liste.filter((a) => a.sprache === seite.sprache && !istFirmenbonitaet(a)
    && !(istLaenderBeitrag(a) && (geldSeite || istGeldBeitrag(a)))
    && !(landSeite && (istGeldBeitrag(a) || AT_SELBSTBEZEICHNUNG.test(a.titel)))).slice().sort(neuesteZuerst);
  const haupt = kandidaten.filter((a) => themen.includes(redaktionsThema(a).thema));
  const stark = kandidaten.filter((a) => !haupt.includes(a) && redaktionsThema(a).stark.some((t) => themen.includes(t)));
  const schwach = kandidaten.filter((a) => !haupt.includes(a) && !stark.includes(a) && redaktionsThema(a).schwach.some((t) => themen.includes(t)));
  const beitraege = [...haupt, ...stark, ...schwach].slice(0, anzahl);
  if (beitraege.length) return { art: "thema", beitraege };
  const neu = kandidaten.slice(0, anzahl);
  return neu.length ? { art: "redaktion", beitraege: neu } : null;
}

const wortNorm = (s: string) => String(s).trim().toLowerCase().replace(/\s+/g, " ");

/**
 * Drei „Verwandte Beiträge“ zu einem Beitrag — gleiche Sprache, gleiche Gruppe (Firmenbonität bleibt unter sich). Gewicht:
 * gleiches Hauptthema, gemeinsame Titel-Themen, gemeinsame Themen, gemeinsame Schlagworte; bei Gleichstand der zeitlich nähere,
 * dann der neuere. Der dritte Platz ist der Vorgänger im selben Thema (Kette — jeder ältere Beitrag bekommt so einen Link).
 * Reicht das nicht, füllen die neuesten der Gruppe auf. Beiträge über Österreich/die Schweiz mit Geld-Titel nur neben ihresgleichen.
 */
export function verwandteBeitraege<T extends RedaktionsEintrag>(a: RedaktionsEintrag, liste: readonly T[], anzahl = 3): T[] {
  const ta = redaktionsThema(a);
  const alleA = new Set([...ta.stark, ...ta.schwach]);
  const worteA = new Set((a.schlagworte ?? []).filter((s) => !ALLGEMEIN.test(String(s).trim())).map(wortNorm));
  const fb = istFirmenbonitaet(a);
  const laenderA = istLaenderBeitrag(a);
  const kandidaten = liste.filter((b) => b.slug !== a.slug && b.sprache === a.sprache && istFirmenbonitaet(b) === fb
    && !(istLaenderBeitrag(b) && istGeldBeitrag(b) && !laenderA));
  const gewicht = (b: T) => {
    const tb = redaktionsThema(b);
    const alleB = [...tb.stark, ...tb.schwach];
    return (tb.thema === ta.thema ? 6 : 0) + 3 * tb.stark.filter((t) => ta.stark.includes(t)).length + alleB.filter((t) => alleA.has(t)).length
      + 2 * (b.schlagworte ?? []).filter((s) => worteA.has(wortNorm(String(s)))).length;
  };
  const tag = (iso: string) => Date.parse(`${String(iso).slice(0, 10)}T12:00:00Z`) || 0;
  const abstand = (b: T) => Math.abs(tag(b.erschienen) - tag(a.erschienen));
  const bewertet = kandidaten.map((b) => ({ b, g: gewicht(b), d: abstand(b) })).sort((x, y) => y.g - x.g || x.d - y.d || neuesteZuerst(x.b, y.b));
  // Der letzte Platz gehört dem Vorgänger im selben Thema (der nächstältere Beitrag): So bildet jedes Thema eine Kette, und jeder
  // Beitrag bekommt mindestens einen Link von seinem Nachfolger — auch die älteren, die sonst nie oben stünden.
  const aelter = (b: T) => b.erschienen < a.erschienen || (b.erschienen === a.erschienen && b.slug > a.slug);
  const vorgaenger = kandidaten.filter((b) => aelter(b) && redaktionsThema(b).thema === ta.thema).sort(neuesteZuerst)[0];
  const treffer = bewertet.filter((x) => x.g > 0 && x.b !== vorgaenger).slice(0, vorgaenger ? anzahl - 1 : anzahl).map((x) => x.b);
  if (vorgaenger && anzahl > 0) treffer.push(vorgaenger);
  for (const x of bewertet) { if (treffer.length >= anzahl) break; if (!treffer.includes(x.b)) treffer.push(x.b); }
  return treffer.slice(0, anzahl);
}

/** Die Übersicht in zwei Gruppen: „Aktuell aus der Redaktion“ und die Beiträge zur Firmenbonität (neueste zuerst, wie geliefert). */
export function redaktionGruppen<T extends RedaktionsEintrag>(liste: readonly T[]): { aktuell: T[]; firmenbonitaet: T[] } {
  return { aktuell: liste.filter((a) => !istFirmenbonitaet(a)), firmenbonitaet: liste.filter((a) => istFirmenbonitaet(a)) };
}

/** JSONB-Schlagworte lesen — als Liste oder (alt, doppelt verpackt) als Text; dieselbe Regel wie jsonLesen (fiaon-ratgeber-redaktion.ts). */
export function schlagworteLesen(v: unknown): string[] {
  let x: unknown = v;
  for (let i = 0; i < 2 && typeof x === "string"; i++) { try { x = JSON.parse(x); } catch { return []; } }
  return Array.isArray(x) ? x.map((s) => String(s)) : [];
}

/** Ein Datum JJJJ-MM-TT lang geschrieben: „25. November 2026“ / “25 November 2026”. Ohne Zeitzonen-Sprung (12:00 UTC). */
export function redaktionDatum(iso: string, sprache: ArtikelSprache): string {
  const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString(sprache === "en" ? "en-GB" : "de-DE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Die festen Wörter der Blöcke — Vorrenderer und Browser lesen sie hier (eine Quelle; der Browser über client/src/i18n/global-seite.ts). */
export interface RedaktionWorte {
  aktuellThema: string; aktuellRedaktion: string; verwandt: string; firmenbonitaet: string; firmenbonitaetLead: string; verantwortlich: string;
  geprueft: (datum: string) => string;
}
export const REDAKTION_WORTE: Readonly<Record<ArtikelSprache, RedaktionWorte>> = {
  de: {
    aktuellThema: "Aktuell zum Thema",
    aktuellRedaktion: "Aktuell aus der Redaktion",
    verwandt: "Verwandte Beiträge",
    firmenbonitaet: "Firmenbonität",
    firmenbonitaetLead: "Frühere Beiträge zur Bonität von Unternehmen.",
    verantwortlich: "Verantwortlich",
    geprueft: (datum: string) => `Zuletzt geprüft am ${datum}`,
  },
  en: {
    aktuellThema: "Latest on this topic",
    aktuellRedaktion: "Latest from the editorial team",
    verwandt: "Related articles",
    firmenbonitaet: "Business credit",
    firmenbonitaetLead: "Earlier articles on the creditworthiness of companies.",
    verantwortlich: "Responsible",
    geprueft: (datum: string) => `Last reviewed on ${datum}`,
  },
};

/**
 * Der Kasten „Verantwortlich“ (Gesamtprüfung 25.11.2026, Anhang 5.1.3, Inhalt-Prüfer [OK]) — in Teilen, damit der Name auf die
 * Personenseite verlinkt. Datum = Stand der Seite. Ohne den Halbsatz zu Korrekturen: Den Baustein dafür gibt es noch nicht.
 */
export function verantwortlichTeile(sprache: ArtikelSprache, datumIso: string): { vor: string; name: string; nach: string; pfad: string } {
  const datum = redaktionDatum(datumIso, sprache);
  return sprache === "en"
    ? { vor: "Responsible for this page: ", name: FIAON_FIRMA.director, nach: `, founder and director of ${FIAON_FIRMA.name}. Figures, deadlines and fees with sources, as of ${datum}. This page explains the basics and does not replace a tax or legal review of your situation.`, pfad: GRUENDER_PFAD.en }
    : { vor: "Verantwortlich für diese Seite: ", name: FIAON_FIRMA.director, nach: `, Gründer und Director der ${FIAON_FIRMA.name}. Zahlen, Fristen und Gebühren mit Quelle, Stand ${datum}. Diese Seite erklärt Grundlagen und ersetzt keine steuerliche oder rechtliche Prüfung Ihres Falls.`, pfad: GRUENDER_PFAD.de };
}
export const verantwortlichText = (sprache: ArtikelSprache, datumIso: string): string => { const t = verantwortlichTeile(sprache, datumIso); return `${t.vor}${t.name}${t.nach}`; };
