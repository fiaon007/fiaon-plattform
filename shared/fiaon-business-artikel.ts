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
// kein Beitrag über Konto, Karte, Kredit oder Finanzierung. „DACH“ zählt dabei bewusst NICHT als Länder-Merkmal: Fast jeder
// Global-Beitrag nennt „DACH-Gründer“ im Titel — zählte es, verlöre jede Konto- und Finanzierungsseite ihre Beiträge (A6). Die
// Wortregel 9.1-8 gilt für Titel, Beschreibung, H1, Datenblock und /llms.txt, nicht für die Linklisten im Text.
// Nachprüfung 25.11.2026 (zwei Prüfer): genaue Treffer je Seite vor dem Oberthema (SEITEN_SCHLUESSEL), auf Staaten-Seiten
// kein anderer Staat, gemeinsame Kürzel (BOI, 1099, Form-Nummer, Bundesstaat) zählen bei den verwandten Beiträgen, der Kasten
// „Verantwortlich“ verspricht „mit Quelle“ nur, wo die Seite Quellen hat, und Beiträge der Redaktion tragen „Aktualisiert am“
// statt „Zuletzt geprüft am“ (die Faktenprobe aus B5 läuft noch nicht).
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
  // „Visa“ als Kartenmarke („Visa Business Card“, „Visa-Karte“) ist kein Visum (Prüfer 25.11.).
  ["visum", [/\b(visum|esta)\b/i, /\bvisa\b(?![\s-]*(?:business[\s-]*)?(?:card|karte|kredit|credit|debit))/i, /\bE-?2\b/]],
  ["markt", [/zoll|zölle|tariff|section (232|301)|importer of record|made in usa|kennzeichnung|cbam|polysilizium|solar|uspto|trademark|madrid|markteintritt|market entry|sales tax|lieferkette|supply chain|export|\bmarken?\b|markenanmeldung/i]],
  ["pflichten", [/1099|\bform (5472|7004|941|1120|6166|8802)\b|annual report|jahressteuer|franchise tax|pflichtenkalender|pflichten|\bfrist|deadline|compliance|steuererklärung|tax return|good standing|payroll|steuerzahlung|tax pro account|ansässigkeit|beneficial owner/i, /\bBOI\b|\bIRIS\b|\bFIRE\b|\bBE-13\b|\bBEA\b|\bIRS\b|\bW-[89]/]],
  ["steuernummer", [/responsible party|steuernummer|tax id|acceptance agent|form ss-4|form w-7/i, /\bEIN\b|\bITIN\b|\bSSN\b|\bCP ?575\b/]],
  ["finanzierung", [/kredit|finanzierung|financing|business credit|firmenkarte|kreditkarte|credit card|kapitalaufbau|regulation b|funding|bonität|creditworthiness/i, /\bSBA\b|iCAP/]],
  ["konto", [/geschäftskonto|us-konto|bankkonto|business (bank )?account|bank account|wirtschaftlich berechtigte|crypto|stablecoin|travel rule|payment/i, /\bCDD\b|\bKYC\b/]],
  // Ohne das bloße „LLC“: Es steht in fast jedem Titel („… für US-LLC“) und sagt nichts über das Thema.
  ["gruendung", [/corporation|delaware|florida|wyoming|series llc|protected series|effective date|registered agent|operating agreement|gründung|formation|tochter|subsidiary/i]],
];
/** Schlagworte, die fast jeder Beitrag trägt — sie sagen nichts über das Thema. */
// Nachprüfung 25.11.: dazu „US-Pflichten“, „US-Firmengründung“ und „Pflichtenkalender“ — sie standen bei fast jedem Pflichten-
// Beitrag und zogen den eigentlich verwandten Beitrag nach hinten.
const ALLGEMEIN = /^(us[- ]llc|us-gesellschaft|us-firma|us-unternehmen|us company|fiaon global|us-pflichten|us-firmengr(ü|ue)ndung|pflichtenkalender|dach-[a-zäöüß-]+)$/i;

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
  pflichten: ["/business/us-pflichten", "/business/wissen/us-llc-fristen", "/business/wissen/form-5472", "/business/wissen/us-gebuehren-fristen-2027",
    "/business/wissen/boi-meldung", "/business/wissen/bestehende-llc-pruefen", "/business/wissen/us-llc-jahresunterlagen", "/business/wissen/us-bundesstaaten-2027",
    "/business/wissen/e-rechnung-us-firma",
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
  gruendung: ["/business/us-firmengruendung", "/business/bundesstaaten", "/business/wissen/us-llc-laufende-kosten", "/business/wissen/delaware-franchise-tax",
    "/business/wissen/llc-gruenden", "/business/wissen/us-firma-fahrplan", "/business/wissen/bundesstaat-waehlen", "/business/wissen/llc-name-pruefen", "/business/wissen/operating-agreement",
    "/business/wissen/handelsregister-usa", "/business/wissen/geschaeft-in-den-usa-eroeffnen",
    "/business/was-ist-fiaon-global", "/business/kosten", "/business/ablauf", "/business/vergleich", "/business/florida", "/business/delaware", "/business/wyoming",
    "/business/wissen/registered-agent-adresse", "/business/wissen/llc-oder-corporation", "/business/wissen/llc-oder-gmbh",
    "/business/wissen/anbieter-pruefen", "/business/wissen/nachteile-us-llc", "/business/privatpersonen", "/business/agenturen-software",
    "/business/tochtergesellschaft-usa", "/business/wissen/tochter-oder-zweigniederlassung", "/business/aus-deutschland", "/business/aus-der-schweiz", "/business/aus-oesterreich"],
  markt: ["/business/wissen/markteintritt-usa", "/business/wissen/sales-tax-usa", "/business/wissen/markteintritt-usa-kosten", "/business/tochtergesellschaft-usa",
    "/business/wissen/geschaeft-in-den-usa-eroeffnen",
    "/business/onlinehandel", "/business/agenturen-software", "/business/bau-immobilien", "/business/wissen/tochter-oder-zweigniederlassung"],
  visum: ["/business/wissen/e2-visum", "/business/wissen/esta-geschaeftsreise-usa", "/business/wissen/e2-visum-investitionssumme", "/business/businessplan-e2-visum", "/business/wissen/mitarbeiter-usa-entsenden",
    "/business/miami"],
  // Die Beiträge zur Firmenbonität verweisen auf die US-Bonität — „Aktuell zum Thema“ zeigt sie nicht (sie sind nicht aktuell).
  // E-700 (01.01.2027): vierter Platz die Seite für Handwerksbetriebe statt der Übersicht „Wissen“ — die Übersicht steht in jedem
  // Beitrag schon in den Brotkrumen, und die Beiträge handeln von Liquidität, Zahlungszielen und Bankgesprächen deutscher Betriebe.
  firmenbonitaet: ["/business/wissen/us-bonitaet-aufbauen", "/business/wissen/business-credit-usa", "/business/aus-deutschland", "/business/handwerk"],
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
  // E-629: Nennt der Titel einen Bundesstaat, führt der erste Verweis auf dessen Seite mit Vor- und Nachteilen.
  const ziele = Array.from(new Set([...(t === "firmenbonitaet" ? [] : staatenImTitel(a.titel)), ...(THEMEN_SEITEN[t] ?? WEITER_STANDARD)]));
  return inSprache(ziele.slice(0, 4), sprache);
}

/** Die deutsche Adresse einer Register-Seite (die englische über ihre Schwester), klein und ohne Schrägstrich am Ende. */
const deAdresse = (pfad: string): string => { const p = pfadNorm(pfad); return p.startsWith("/en/") ? pfadNorm(globalDePfad(p) ?? "") : p; };

/** Die Themen einer Register-Seite (deutsche oder englische Adresse). Leer = kein Thema (dann die neuesten Beiträge). */
export function seitenThemen(pfad: string): RedaktionsThema[] {
  const de = deAdresse(pfad);
  return (Object.keys(THEMEN_SEITEN) as RedaktionsThema[]).filter((t) => t !== "firmenbonitaet" && THEMEN_SEITEN[t].some((x) => pfadNorm(x) === de));
}

/**
 * Genaue Treffer je Seite (Nachprüfung 25.11.2026): Nennt der Titel eines Beitrags das Stichwort der Seite, steht er in
 * „Aktuell zum Thema“ VOR allen Beiträgen, die nur das Oberthema teilen. Vorher schlug „Oberthema + neueste zuerst“ den genauen
 * Treffer — /business/wissen/boi-meldung zeigte 1099 und Form 7004, aber keinen BOI-Beitrag. Kürzel (EIN, BOI …) nur groß
 * geschrieben, sonst träfe „ein“ jeden deutschen Satz. Deutsche Adressen; die englischen erben über ihre Schwester.
 */
export const SEITEN_SCHLUESSEL: Readonly<Record<string, RegExp>> = {
  "/business/wissen/boi-meldung": /\bBOI\b|[Ww]irtschaftlich [Bb]erechtigt|[Bb]eneficial [Oo]wner/,
  "/business/wissen/delaware-franchise-tax": /Delaware/i,
  "/business/delaware": /Delaware/i,
  "/business/florida": /Florida/i,
  "/business/wyoming": /Wyoming/i,
  "/business/wissen/form-5472": /\b(5472|7004)\b/,
  "/business/wissen/llc-steuererklaerung": /\b(5472|7004|1120)\b|[Ss]teuererklärung|[Tt]ax [Rr]eturn/,
  "/business/wissen/us-llc-fristen": /\b(1099|7004|941|5472)\b|\bFrist|[Dd]eadline/,
  "/business/wissen/us-llc-wohnsitz-deutschland": /\b6166\b|[Aa]nsässig|[Rr]esiden/,
  "/business/wissen/us-llc-steuern": /\bIRS\b|[Ss]teuer/,
  "/business/wissen/w-8ben-e-formular": /\bW-8/,
  "/business/ein-itin": /\b(EIN|ITIN)\b/,
  "/business/wissen/us-steuernummer": /\b(EIN|ITIN|SSN)\b|[Ss]teuernummer|[Tt]ax ID/,
  "/business/wissen/ein-beantragen": /\bEIN\b|\bCP ?575\b|[Rr]esponsible [Pp]arty/,
  "/business/wissen/itin-beantragen": /\bITIN\b/,
  "/business/wissen/registered-agent-adresse": /[Rr]egistered [Aa]gent/,
  "/business/us-geschaeftskonto": /\b[Kk]onto|[Gg]eschäftskonto|[Bb]ankkonto|\b[Aa]ccount|\bCDD\b|\bKYC\b/,
  "/business/wissen/us-bankkonto-unterlagen": /\b[Kk]onto|[Gg]eschäftskonto|[Bb]ankkonto|\b[Aa]ccount|\bCDD\b|\bKYC\b/,
  "/business/wissen/sba-kredit-auslaender": /\bSBA\b/,
  "/business/wissen/us-firmenkarte-beantragen": /[Ff]irmenkarte|[Kk]reditkarte|[Cc]redit [Cc]ard/,
  "/business/wissen/sales-tax-usa": /[Ss]ales [Tt]ax/,
  "/business/wissen/e2-visum": /\bE-?2\b|[Vv]isum/,
  "/business/wissen/e2-visum-investitionssumme": /\bE-?2\b|[Vv]isum/,
  "/business/wissen/esta-geschaeftsreise-usa": /\bESTA\b/,
  "/business/wissen/mitarbeiter-usa-entsenden": /\b[EL]-?[12]\b|[Vv]isum|\bI-129\b|[Ee]ntsend/,
  "/business/wissen/operating-agreement": /[Oo]perating [Aa]greement/,
  "/business/wissen/llc-name-pruefen": /\b[Mm]arken?\b|USPTO|[Tt]rademark|[Ff]irmenname/,
  "/business/wissen/handelsregister-usa": /[Hh]andelsregister|[Ff]irmenregister|[Gg]ood [Ss]tanding|[Cc]ompany [Rr]egist/,
  "/business/wissen/geschaeft-in-den-usa-eroeffnen": /\b[Ll]aden|[Mm]ietvertrag|[Ss]tandort|[Ee]röffn|\b[Ll]ease\b|[Rr]etail/,
  "/business/wissen/us-llc-jahresunterlagen": /\b(5472|7004|1099)\b|\bFrist|[Dd]eadline/,
  "/business/wissen/us-bundesstaaten-2027": /[Aa]nnual [Rr]eport|[Jj]ahressteuer|[Ff]ranchise [Tt]ax|[Ss]tate [Tt]ax/,
  "/business/wissen/e-rechnung-us-firma": /E-Rechnung|[Ee]-[Ii]nvoic|[Uu]msatzsteuer|\bVAT\b/,
  "/business/wissen/us-gebuehren-fristen-2027": /\bFrist|[Dd]eadline|[Aa]nnual [Rr]eport|[Jj]ahressteuer|[Ff]ranchise [Tt]ax/,
};
/**
 * Die 51 Bundesstaaten mit Seite (E-629, 23.12.2026): Adresse und Name im Titel. Bewusst hier und kurz, damit der Privat-Ratgeber die
 * Staatenliste (us-staaten/liste.ts) nicht mitlädt; scripts/pruef-e530-a2-redaktion.ts hält beide gleich. „Washington“ allein meint in
 * Titeln fast immer die Hauptstadt als Regierungssitz — als Staat zählt nur die ausgeschriebene Form.
 */
export const STAATEN_IM_TITEL: readonly (readonly [string, RegExp])[] = ([
  ...("alabama alaska arizona arkansas colorado connecticut delaware florida georgia hawaii idaho illinois indiana iowa kansas kentucky louisiana maine "
    + "maryland massachusetts michigan minnesota mississippi missouri montana nebraska nevada new-hampshire new-jersey new-mexico new-york north-carolina "
    + "north-dakota ohio oklahoma oregon pennsylvania rhode-island south-carolina south-dakota tennessee texas utah vermont virginia west-virginia wisconsin wyoming")
    .split(" ").map((k) => [k, k === "virginia" ? "(?:^|(?:^|\\s)(?!West\\b)\\S+\\s+)Virginia\\b" : `\\b${k.replace("-", " ")}\\b`]),
  ["kalifornien", "\\b(?:Kalifornien|California)\\b"], ["washington", "Bundesstaat Washington|Washington State"], ["washington-dc", "Washington,? D\\.? ?C\\b"],
] as [string, string][]).map(([k, muster]) => [`/business/${k}`, new RegExp(muster, "i")] as const);
const STAAT_REGEL: ReadonlyMap<string, RegExp> = new Map([...STAATEN_IM_TITEL, ["/business/wissen/delaware-franchise-tax", /Delaware/i] as const]);
/** Die Seiten der Staaten, die ein Titel nennt (deutsche Adressen) — höchstens zwei. */
export const staatenImTitel = (titel: string): string[] => STAATEN_IM_TITEL.filter(([, x]) => x.test(titel)).map(([p]) => p).slice(0, 2);

/** Feste Streuzahl aus zwei Wörtern (FNV-1a): gleicher Beitrag und gleiche Seite ergeben überall dieselbe Zahl. */
function streuzahl(a: string, b: string): number {
  let h = 0x811c9dc5;
  for (const z of `${a}|${b}`) { h ^= z.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13;
  return h >>> 0;
}

const neuesteZuerst = <T extends RedaktionsEintrag>(a: T, b: T) => (b.erschienen > a.erschienen ? 1 : b.erschienen < a.erschienen ? -1 : a.slug.localeCompare(b.slug));

/**
 * „Aktuell zum Thema“ auf einer Register-Seite: die drei neuesten passenden Beiträge in der Sprache der Seite — zuerst die, deren
 * Titel das Stichwort der Seite nennt (SEITEN_SCHLUESSEL), dann die mit dem Thema der Seite als HAUPTthema, dann die, deren
 * Titel es nennt, dann die aus den Schlagworten. Auf Staaten-Seiten nie ein Beitrag über einen anderen Bundesstaat.
 * Seiten ohne Thema — oder ohne passenden Beitrag — zeigen die drei neuesten Beiträge („redaktion“: „Aktuell aus der
 * Redaktion“), damit jede Seite verlinkt.
 * Nie die Firmenbonität (eigene Gruppe). `land`: AT/CH für die Länderseiten (satzLand) — dort kein Beitrag über Konto, Karte,
 * Kredit oder Finanzierung und keine Selbstbezeichnung „Unternehmensberatung“. null = gar kein Beitrag in dieser Sprache.
 */
export function aktuellZumThema<T extends RedaktionsEintrag>(liste: readonly T[], seite: { pfad: string; sprache: ArtikelSprache; land?: "DE" | "AT" | "CH" | string }, anzahl = 3):
  { art: "thema" | "redaktion"; beitraege: T[] } | null {
  const themen = seitenThemen(seite.pfad);
  const geldSeite = themen.includes("konto") || themen.includes("finanzierung");
  const landSeite = seite.land === "AT" || seite.land === "CH";
  const de = deAdresse(seite.pfad);
  const staat = STAAT_REGEL.get(de);
  const schluessel = SEITEN_SCHLUESSEL[de];
  const kandidaten = liste.filter((a) => a.sprache === seite.sprache && !istFirmenbonitaet(a)
    && !(istLaenderBeitrag(a) && (geldSeite || istGeldBeitrag(a)))
    && !(landSeite && (istGeldBeitrag(a) || AT_SELBSTBEZEICHNUNG.test(a.titel)))
    && !(staat && !staat.test(a.titel) && staatenImTitel(a.titel).length > 0)).slice().sort(neuesteZuerst);
  // E-629 (23.12.2026): Die 48 Staaten-Seiten ohne eigenes Thema zeigen nicht alle dieselben drei neuesten Beiträge, sondern jede ihre
  // eigenen drei — fest gestreut nach Adresse und Beitrag. So bekommt jeder Beitrag mehrere Links, die auch beim nächsten Beitrag stehen
  // bleiben (vorher hatte Google 52 Beiträge nie abgeholt). Ein Beitrag über den Staat selbst steht immer vorn.
  if (staat && !themen.length) {
    const eigene = kandidaten.filter((a) => staat.test(a.titel));
    const rest = kandidaten.filter((a) => !eigene.includes(a)).map((a) => ({ a, z: streuzahl(a.slug, de) })).sort((x, y) => x.z - y.z || neuesteZuerst(x.a, y.a)).map((x) => x.a);
    const auswahl = [...eigene, ...rest].slice(0, anzahl);
    return auswahl.length ? { art: "redaktion", beitraege: auswahl } : null;
  }
  // Reihenfolge: genauer Treffer (Stichwort der Seite im Titel), dann Hauptthema, dann Titel-Thema, dann Schlagwort-Thema.
  const genau: T[] = schluessel ? kandidaten.filter((a) => schluessel.test(a.titel)) : [];
  const haupt = kandidaten.filter((a) => !genau.includes(a) && themen.includes(redaktionsThema(a).thema));
  const stark = kandidaten.filter((a) => !genau.includes(a) && !haupt.includes(a) && redaktionsThema(a).stark.some((t) => themen.includes(t)));
  const schwach = kandidaten.filter((a) => !genau.includes(a) && !haupt.includes(a) && !stark.includes(a) && redaktionsThema(a).schwach.some((t) => themen.includes(t)));
  const beitraege = [...genau, ...haupt, ...stark, ...schwach].slice(0, anzahl);
  if (beitraege.length) return { art: "thema", beitraege };
  const neu = kandidaten.slice(0, anzahl);
  return neu.length ? { art: "redaktion", beitraege: neu } : null;
}

const wortNorm = (s: string) => String(s).trim().toLowerCase().replace(/\s+/g, " ");

/** Kürzel im Titel, die zwei Beiträge eng verbinden: BOI, 1099, eine Formular-Nummer, EIN/ITIN, ein Bundesstaat (Nachprüfung 25.11.). */
const KUERZEL = /\bBOI\b|\b1099\b|\b(?:5472|7004|941|1120|6166|8802)\b|\bW-[789]\w*|\bSS-4\b|\bEIN\b|\bITIN\b|\bCP ?575\b|\bSBA\b|\bCDD\b|\bBE-13\b|\bIRIS\b|\bCBAM\b|Delaware|Florida|Wyoming|Series LLC/g;
const kuerzelVon = (titel: string): string[] => Array.from(new Set(Array.from(String(titel).matchAll(KUERZEL)).map((m) => m[0].toLowerCase().replace(/\s+/g, ""))));

/**
 * Länderregel für ein Paar auf EINER Seite: Österreich/Schweiz nie neben Konto, Karte oder Finanzierung. Ist der Beitrag selbst
 * schon beides (Titel nennt ein Land UND Geld), kommt kein weiterer Geld-Titel dazu; sonst darf das Paar die beiden nicht
 * zusammenbringen (in beide Richtungen — vorher schützte die Regel nur die eine).
 */
function paarErlaubt(a: Pick<RedaktionsEintrag, "titel" | "land">, b: Pick<RedaktionsEintrag, "titel" | "land">): boolean {
  const la = istLaenderBeitrag(a), ga = istGeldBeitrag(a), lb = istLaenderBeitrag(b), gb = istGeldBeitrag(b);
  if (la && ga) return !gb;
  return !((la || lb) && (ga || gb));
}

/**
 * Drei „Verwandte Beiträge“ zu einem Beitrag — gleiche Sprache, gleiche Gruppe (Firmenbonität bleibt unter sich). Gewicht:
 * gleiches Hauptthema, gemeinsame Kürzel im Titel (BOI, 1099, Form-Nummer, Bundesstaat), gemeinsame Titel-Themen, gemeinsame
 * Themen, gemeinsame Schlagworte; bei Gleichstand der zeitlich nähere, dann der neuere. Der dritte Platz ist der Vorgänger im
 * selben Thema (Kette — jeder ältere Beitrag bekommt so einen Link). Reicht das nicht, füllen die neuesten der Gruppe auf.
 * Länderregel in beide Richtungen (paarErlaubt).
 * E-700 (01.01.2027): Ab drei Plätzen ist jedes Thema ein Ring in beide Richtungen — Platz zwei gehört dem Nachfolger (der
 * nächstjüngere Beitrag; beim neuesten der älteste), Platz drei dem Vorgänger (der nächstältere; beim ältesten der neueste).
 * Vorher bekam der neueste Beitrag eines Themas von keinem anderen Beitrag einen Link, und von den Beiträgen eines Tages
 * (Firmenbonität, 09.09.2026) hatten mehrere nur zwei Links im Inhalt (Übersicht und Nachfolger). Platz eins bleibt der beste Treffer.
 */
export function verwandteBeitraege<T extends RedaktionsEintrag>(a: RedaktionsEintrag, liste: readonly T[], anzahl = 3): T[] {
  const ta = redaktionsThema(a);
  const alleA = new Set([...ta.stark, ...ta.schwach]);
  const worteA = new Set((a.schlagworte ?? []).filter((s) => !ALLGEMEIN.test(String(s).trim())).map(wortNorm));
  const fb = istFirmenbonitaet(a);
  const kuerzelA = kuerzelVon(a.titel);
  const kandidaten = liste.filter((b) => b.slug !== a.slug && b.sprache === a.sprache && istFirmenbonitaet(b) === fb && paarErlaubt(a, b));
  const gewicht = (b: T) => {
    const tb = redaktionsThema(b);
    const alleB = [...tb.stark, ...tb.schwach];
    return (tb.thema === ta.thema ? 6 : 0) + 4 * kuerzelVon(b.titel).filter((k) => kuerzelA.includes(k)).length
      + 3 * tb.stark.filter((t) => ta.stark.includes(t)).length + alleB.filter((t) => alleA.has(t)).length
      + 2 * (b.schlagworte ?? []).filter((s) => worteA.has(wortNorm(String(s)))).length;
  };
  const tag = (iso: string) => Date.parse(`${String(iso).slice(0, 10)}T12:00:00Z`) || 0;
  const abstand = (b: T) => Math.abs(tag(b.erschienen) - tag(a.erschienen));
  const bewertet = kandidaten.map((b) => ({ b, g: gewicht(b), d: abstand(b) })).sort((x, y) => y.g - x.g || x.d - y.d || neuesteZuerst(x.b, y.b));
  // Der letzte Platz gehört dem Vorgänger im selben Thema (der nächstältere Beitrag): So bildet jedes Thema eine Kette, und jeder
  // Beitrag bekommt mindestens einen Link von seinem Nachfolger — auch die älteren, die sonst nie oben stünden.
  const aelter = (b: T) => b.erschienen < a.erschienen || (b.erschienen === a.erschienen && b.slug > a.slug);
  // E-700: der Ring — ohne älteren Beitrag ist der Vorgänger der neueste des Themas, ohne jüngeren der Nachfolger der älteste.
  const imThema = kandidaten.filter((b) => redaktionsThema(b).thema === ta.thema).sort(neuesteZuerst);
  const aeltere = imThema.filter(aelter), juengere = imThema.filter((b) => !aelter(b));
  const vorgaenger = aeltere[0] ?? juengere[0];
  const nachfolger = juengere[juengere.length - 1] ?? aeltere[aeltere.length - 1];
  // Feste Plätze: unter drei Plätzen nur der Vorgänger (wie bisher), ab drei auch der Nachfolger. In einem Thema mit zwei Beiträgen sind beide derselbe.
  const kette = [vorgaenger, nachfolger].filter((x, i, l): x is T => !!x && l.indexOf(x) === i);
  const fest = kette.slice(0, anzahl >= 3 ? 2 : anzahl > 0 ? 1 : 0);
  const treffer = bewertet.filter((x) => x.g > 0 && !fest.includes(x.b)).slice(0, anzahl - fest.length).map((x) => x.b);
  treffer.push(...[...fest].reverse()); // Reihenfolge: beste Treffer, Nachfolger, Vorgänger
  // Ist der beste Treffer selbst Nachbar im Ring, steht er trotzdem vorn (Prüfstand: der BOI-Ausnahme-Beitrag beim BOI Report).
  const bester = bewertet[0];
  if (bester && bester.g > 0 && treffer.indexOf(bester.b) > 0) { treffer.splice(treffer.indexOf(bester.b), 1); treffer.unshift(bester.b); }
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
  /** Über Register-Ratgebern: Ihr Stand ist gegengelesen (E-510, E-530-Schlussprüfung). */
  geprueft: (datum: string) => string;
  /** Über Beiträgen der Redaktion: nur das Datum der letzten Änderung — eine Faktenprobe gibt es erst mit B5 (dann „geprüft“ mit deren Datum). */
  aktualisiert: (datum: string) => string;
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
    aktualisiert: (datum: string) => `Aktualisiert am ${datum}`,
  },
  en: {
    aktuellThema: "Latest on this topic",
    aktuellRedaktion: "Latest from the editorial team",
    verwandt: "Related articles",
    firmenbonitaet: "Business credit",
    firmenbonitaetLead: "Earlier articles on the creditworthiness of companies.",
    // „Responsible“ allein als Überschrift liest sich im britischen Englisch holprig (Prüfer 25.11.) — der Satz darunter bleibt.
    verantwortlich: "Editorial responsibility",
    geprueft: (datum: string) => `Last reviewed on ${datum}`,
    aktualisiert: (datum: string) => `Updated on ${datum}`,
  },
};

/**
 * Der Kasten „Verantwortlich“ (Gesamtprüfung 25.11.2026, Anhang 5.1.3, Inhalt-Prüfer [OK]) — in Teilen, damit der Name auf die
 * Personenseite verlinkt. Datum = Stand der Seite. Ohne den Halbsatz zu Korrekturen: Den Baustein dafür gibt es noch nicht.
 * `mitQuellen` (Nachprüfung 25.11.): Nur eine Seite mit Quellen sagt „Zahlen, Fristen und Gebühren mit Quelle“ — die 20 Beiträge
 * zur Firmenbonität vom 09.09.2026 haben keine (nur ankündigen, was stimmt). Ohne Quellen bleibt der Satz ohne diese Behauptung.
 */
export function verantwortlichTeile(sprache: ArtikelSprache, datumIso: string, mitQuellen = true): { vor: string; name: string; nach: string; pfad: string } {
  const datum = redaktionDatum(datumIso, sprache);
  return sprache === "en"
    ? { vor: "Responsible for this page: ", name: FIAON_FIRMA.director, nach: `, founder and director of ${FIAON_FIRMA.name}. ${mitQuellen ? `Figures, deadlines and fees with sources, as of ${datum}.` : `As of ${datum}.`} This page explains the fundamentals. Independently licensed tax advisers and lawyers handle your individual case.`, pfad: GRUENDER_PFAD.en }
    : { vor: "Verantwortlich für diese Seite: ", name: FIAON_FIRMA.director, nach: `, Gründer und Director der ${FIAON_FIRMA.name}. ${mitQuellen ? `Zahlen, Fristen und Gebühren mit Quelle, Stand ${datum}.` : `Stand ${datum}.`} Diese Seite erklärt die Grundlagen. Ihren Einzelfall klären Steuerberater und Anwälte mit eigener Zulassung.`, pfad: GRUENDER_PFAD.de };
}
export const verantwortlichText = (sprache: ArtikelSprache, datumIso: string, mitQuellen = true): string => { const t = verantwortlichTeile(sprache, datumIso, mitQuellen); return `${t.vor}${t.name}${t.nach}`; };

/**
 * Die Quellen eines Redaktionsbeitrags: die https-Links im Abschnitt „## Quellen“ / „## Sources“ seines Markdowns. Eine Regel für
 * Browser (Quellenliste im Fuß, global-seite.tsx) und Vorrenderer (ob der Kasten „mit Quelle“ sagen darf, fiaon-ratgeber-seo.ts).
 */
export function redaktionQuellen(inhalt: string | null | undefined): { titel: string; url: string }[] {
  const teil = String(inhalt ?? "").split(/^## +/m).slice(1).find((t) => /^(Quellen|Sources)\s*$/i.test(t.split("\n")[0].trim()));
  return teil ? Array.from(teil.matchAll(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g)).map((m) => ({ titel: m[1], url: m[2] })) : [];
}

/**
 * Wie viele Beiträge JE SPRACHE Server (Speicher, fiaon-business-artikel-liste.ts) und Browser (Liste über die API, global-seite.tsx)
 * höchstens kennen — eine Grenze für beide, damit sie mit denselben Zeilen dasselbe rechnen (Nachprüfung 25.11.: vorher 400 für
 * beide Sprachen zusammen auf dem Server, 200 je Sprache im Browser). 2000 wie die Grenze des Technik-Baus (A6 d, „Schutz gegen
 * Ausreißer“) — bei einem Beitrag am Tag kappt nichts still.
 */
export const REDAKTION_LISTE_GRENZE = 2000;
