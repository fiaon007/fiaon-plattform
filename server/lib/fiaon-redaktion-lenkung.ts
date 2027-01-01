/**
 * DIE LENKUNG DER REDAKTION (E-629, 23.12.2026) — reine Regeln, keine Datenbank, kein Netz.
 *
 * Ausfall: An 5 von 60 Tagen kam kein Business-Beitrag („Kein neues Thema gefunden“), andere Themen kamen dreimal (1099-NEC).
 * Ursache: Die Anlass-Sperre verglich jedes Wort des Titels. „zählt“, „prüfen“ oder „einplanen“ sperrten fremde Themen, und nach
 * 14 Tagen war dasselbe Formular wieder frei. Feste Ratgeber-Seiten kannte die Sperre gar nicht.
 * Jetzt: Allgemeine Verben sperren nicht mehr. Dasselbe KERNZEICHEN (Formular- oder Regelnummer) bzw. derselbe Suchbegriff ist
 * 90 Tage gesperrt. Themen, zu denen es eine feste Seite gibt, sind tabu. Ist nichts Neues da, greift der Themenplan.
 */
export const KERN_TAGE = 90;
/** „DACH“ steht höchstens in jedem vierten Titel (vorher in 26 von 55). */
export const DACH_ABSTAND = 3;
/** Jeder dritte Tag gehört dem Themenplan — Suchthemen, die dauerhaft gefragt sind, statt der Meldung des Tages. */
export const PLAN_TAKT = 3;

/** Wörter, die in fast jedem Titel stehen und deshalb keinen Anlass bezeichnen (Verben, Füllwörter, Rollen). */
export const ALLTAGSWORTE = ("zaehlt zaehlen einplanen einplant planen plant beim pruefen prueft pruefung vorbereiten bereiten klaeren lernen "
  + "form formular formulare frist fristen seit einrichten sauber setzen angaben pflichtenkalender kalender gehoert gehoeren gehoerten "
  + "termine ihrer ihren ihrem ihres us-firma update aendern aenderung eintragen eintraegt festlegen entscheidend entscheiden wichtig "
  + "nachweis nachweise richtig stellen stellt sichern belegen trennen trennt statt zwischen ersten erste erster startet start neuer "
  + "bringt brauchen braucht zeigt eigene eigener eigenes zahlen zahlung zahlungen vorschlag "
  + "inhaber eigentuemer importe exporte dollar grenze schwelle lohnt wechsel ablauf "
  + "unterlagen antrag antraege pflicht pflichten steuer steuern "
  // 23.12.2026: „Corporation“ ist wie „LLC“ das Feld, nicht der Anlass; „Schedule“ und „Section“ sagen ohne ihre Nummer nichts.
  + "corporation corporations schedule section gebuehr gebuehren status aktiver niederlassung").split(/\s+/);

/**
 * Monate: Bei Privatkunden bezeichnen sie den Anlass („Regeln ab November“, E-385) und sperren weiter. Bei FIAON Global sind sie nur
 * Datum („Stand Dezember 2026“) und sperrten jedes andere Thema — anlassDoppelt lässt sie dort weg.
 */
export const MONATE = new Set("januar februar maerz april mai juni juli august september oktober november dezember".split(" "));

const glatt = (s: string) => String(s || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");

/** Die Kennzeichen eines Themas: Formular- und Regelnummern („1099“, „5472“, „w-8ben-e“, „ss-4“, „cp575“, „be-13“). Beträge, Jahre und Daten zählen nicht. */
export function kernZeichen(s: string): string[] {
  const t = glatt(s).replace(/\d{1,3}(?:[.\s]\d{3})+/g, " ").replace(/\b\d+(?:[.,]\d+)?\s?(?:us-)?(?:dollar|euro|usd|eur|%|\$|€|prozent|tage|tagen|wochen|monate|monaten|jahre|jahren|uhr)/g, " ").replace(/\b\d{1,2}\.\s/g, " ");
  const nummern = (t.match(/\b\d{3,4}(?=\b|-)/g) ?? []).filter((n) => !/^(19|20)\d\d$/.test(n));
  const kuerzel = (t.match(/\b[a-z]{1,2}-?\d{1,3}[a-z]*(?:-[a-z])?\b/g) ?? []).filter((k) => !/^(ab|am|im|um|zu|q|kw|t)-?\d/.test(k)).map((k) => k.replace(/-/g, ""));
  return Array.from(new Set([...nummern, ...kuerzel]));
}

export interface LenkThema { titel: string; keyword: string; slug: string; am?: string | null }

/** Dasselbe Kernthema (Formularnummer oder gleicher Suchbegriff) in den letzten 90 Tagen? null = frei. Rein. */
export function kernDoppelt(k: { titel: string; keyword: string }, kuerzlich: LenkThema[], jetztMs: number, woerter: (s: string) => string[]): string | null {
  const zeichen = kernZeichen(`${k.titel} ${k.keyword}`);
  const kw = woerter(k.keyword);
  for (const v of kuerzlich) {
    const am = v.am ? Date.parse(v.am) : NaN;
    if (!Number.isFinite(am) || jetztMs - am > KERN_TAGE * 86_400_000) continue;
    const alt = new Set(kernZeichen(`${v.titel} ${v.keyword}`));
    const gleich = zeichen.filter((z) => alt.has(z));
    if (gleich.length) return `dasselbe Formular wie „${v.titel}“ (${gleich.join(", ")}) — ${KERN_TAGE} Tage Pause`;
    const vkw = woerter(v.keyword);
    const schnitt = kw.filter((w) => vkw.includes(w));
    if (kw.length && vkw.length && schnitt.length / Math.min(kw.length, vkw.length) >= 0.75 && (schnitt.length >= 2 || Math.min(kw.length, vkw.length) === 1)) return `derselbe Suchbegriff wie „${v.titel}“ (${schnitt.join(", ")}) — ${KERN_TAGE} Tage Pause`;
  }
  return null;
}

/** E-698 (01.01.2027): Suchbegriffe, die eine feste Seite beantwortet, obwohl sie nicht so in ihrer Adresse stehen — sonst schriebe die
 *  Tagesautomatik am nächsten Morgen denselben Beitrag noch einmal. Die Reihenfolge der Wörter ist egal. */
export const SEITEN_SUCHBEGRIFFE: Readonly<Record<string, readonly string[]>> = {
  "/business/wissen/us-firma-fahrplan": ["us firma gründen 2027", "us firma 2027", "llc gründen 2027", "us gesellschaft gründen 2027", "us firma gründen januar", "llc gründen januar", "us firma gründen ablauf"],
  "/business/wissen/us-llc-jahresunterlagen": ["us llc jahresabschluss", "llc jahresabschluss", "jahresunterlagen us firma", "us llc unterlagen steuerberater", "buchhaltung us llc", "us llc buchhaltung", "llc belege aufbewahren"],
  "/business/wissen/e-rechnung-us-firma": ["e-rechnung 2027", "e-rechnung", "e-rechnung pflicht", "e-rechnung pflicht 2027", "e-rechnungspflicht 2027", "e-rechnung us llc", "e-rechnung llc", "e-rechnung ausland", "xrechnung us firma"],
  "/business/wissen/us-bundesstaaten-2027": ["us bundesstaaten änderungen 2027", "llc gebühren 2027", "us bundesstaaten steuern 2027", "llc bundesstaat 2027", "california franchise tax 2027", "missouri llc gebühr 2027", "colorado steuer 2027"],
  // E-700 (01.01.2027)
  "/business/wissen/handelsregister-usa": ["handelsregister usa", "amerikanisches handelsregister", "us handelsregister", "handelsregisterauszug usa", "firmenregister usa", "firmenauskunft usa", "firma usa suchen", "us firma prüfen", "secretary of state business search", "certificate of good standing", "how to look up an llc"],
  "/business/wissen/geschaeft-in-den-usa-eroeffnen": ["geschäft in den usa eröffnen", "geschäft usa eröffnen", "business in den usa starten", "business usa eröffnen", "laden in den usa eröffnen", "laden usa eröffnen", "café in den usa eröffnen", "restaurant usa eröffnen", "gewerbe usa anmelden", "gewerbe in den usa anmelden", "business in usa"],
};

/** Gibt es zu diesem Suchbegriff schon eine feste Seite? Dann schwächen sich beide gegenseitig. null = frei. Rein. */
export function festeSeiteDoppelt(k: { titel: string; keyword: string }, seiten: { pfad: string; titel: string }[], woerter: (s: string) => string[]): string | null {
  // „s corporation“ ist eine eigene Form: Der einzelne Buchstabe fiele sonst weg, und die Seite „LLC oder Corporation“ sperrte das Thema.
  const kw = woerter(k.keyword.replace(/\b([a-z])[- ](?=corp)/gi, "$1")).slice().sort().join(" ");
  if (!kw) return null;
  for (const s of seiten) {
    const slug = s.pfad.split("/").pop() ?? "";
    const begriffe = [slug.replace(/-/g, " "), ...(SEITEN_SUCHBEGRIFFE[s.pfad] ?? [])];
    if (begriffe.some((b) => woerter(b).slice().sort().join(" ") === kw)) return `dazu gibt es die feste Seite „${s.titel}“ (${s.pfad})`;
  }
  return null;
}

/** Steht „DACH“ schon in einem der letzten drei Titel? Dann bleibt es im nächsten draußen. Rein. */
export const dachGesperrt = (letzteTitel: string[]): boolean => letzteTitel.slice(0, DACH_ABSTAND).some((t) => /\bDACH\b/.test(t));
/** „Was DACH-Gründer prüfen“ → „Was Gründer prüfen“. Die Beugung bleibt, weil nur der erste Wortteil wegfällt. Rein. */
export const ohneDach = (s: string): string => s.replace(/\bDACH-(?=[A-ZÄÖÜ])/g, "").replace(/\s{2,}/g, " ").trim();

/** Adresse am ganzen Wort kürzen („…ihrer-us-g“ → „…ihrer“), ohne ein Füllwort am Ende. Rein. */
export function adresseKuerzen(slug: string, max = 72): string {
  let s = slug;
  if (s.length > max) { s = s.slice(0, max + 1); s = s.slice(0, Math.max(s.lastIndexOf("-"), 1)); }
  const FUELL = /-(?:der|die|das|den|dem|des|ein|eine|einer|einen|und|oder|fuer|von|vom|zu|zum|zur|im|in|an|am|auf|aus|bei|mit|nach|vor|ueber|unter|was|wie|wann|warum|ihre|ihrer|ihren|ihr|sie|ist|us|bis|ab|the|of|a|to|for|and)$/;
  for (let i = 0; i < 4 && FUELL.test(s); i++) s = s.replace(FUELL, "");
  return s.replace(/^-+|-+$/g, "");
}

export interface PlanThema { slug: string; titel: string; keyword: string }
/**
 * DER THEMENPLAN für FIAON Global: dauerhaft gesuchte Fragen, zu denen es keine feste Seite gibt (Abgleich 23.12.2026).
 * Entsendung, Operating Agreement, Namensprüfung, bestehende LLC und Sales Tax fehlen hier, weil sie feste Ratgeber sind.
 */
export const BUSINESS_THEMENPLAN: readonly PlanThema[] = [
  { slug: "importer-of-record", titel: "Importer of Record: Wer bei Lieferungen in die USA als Importeur auftritt", keyword: "importer of record" },
  { slug: "s-corporation", titel: "S-Corporation: Warum sie für Gesellschafter aus Europa in der Regel nicht infrage kommt", keyword: "s corporation" },
  { slug: "form-8832", titel: "Check-the-box: Wann eine LLC mit Form 8832 als Corporation besteuert wird", keyword: "check the box election" },
  { slug: "registered-agent-wechseln", titel: "Registered Agent wechseln: Ablauf, Formular und Kosten je Bundesstaat", keyword: "registered agent wechseln" },
  { slug: "llc-umziehen", titel: "LLC in einen anderen Bundesstaat umziehen: Domestication, Verschmelzung oder Neugründung", keyword: "llc umziehen bundesstaat" },
  { slug: "good-standing", titel: "Certificate of Good Standing: Wozu es dient und wo man es bestellt", keyword: "certificate of good standing" },
  { slug: "foreign-qualification", titel: "Foreign Qualification: Wann eine LLC in einem zweiten Bundesstaat angemeldet sein muss", keyword: "foreign qualification" },
  { slug: "resale-certificate", titel: "Resale Certificate: Einkaufen für den Wiederverkauf ohne Sales Tax auf der Rechnung", keyword: "resale certificate" },
  { slug: "fictitious-name", titel: "Fictitious Name (DBA): Unter einem Zweitnamen in den USA auftreten", keyword: "fictitious name" },
  { slug: "apostille", titel: "Apostille für US-Urkunden: So erkennt ein Amt in Europa die LLC-Papiere an", keyword: "apostille usa" },
  { slug: "form-1065-zwei-gesellschafter", titel: "Zweite Person in der LLC: Was sich mit Form 1065 und Schedule K-1 ändert", keyword: "form 1065" },
  { slug: "us-rechnung-reverse-charge", titel: "Rechnung der US-Firma an Kunden in der EU: Pflichtangaben und Reverse Charge", keyword: "reverse charge us firma" },
  { slug: "us-produkthaftung", titel: "Produkthaftung in den USA: Welche Versicherungen Händler und Plattformen verlangen", keyword: "produkthaftung usa versicherung" },
  { slug: "form-1042-s", titel: "Form 1042-S: Wenn die US-Firma Lizenzen oder Zinsen nach Europa zahlt", keyword: "form 1042-s" },
  { slug: "fulfillment-lager-nexus", titel: "Lager in den USA: Warum Ware im Regal eine Steuerpflicht im Bundesstaat auslöst", keyword: "fulfillment lager usa" },
  { slug: "us-telefonnummer-llc", titel: "US-Telefonnummer für die LLC: Was Banken, Karten und Verzeichnisse abgleichen", keyword: "us telefonnummer firma" },
  { slug: "holding-llc", titel: "GmbH hält die LLC: Was bei einer Tochtergesellschaft in den Unterlagen anders ist", keyword: "gmbh gesellschafter einer llc" },
];

/** Tag im Themenplan-Takt? (jeder dritte Kalendertag, gezählt ab 1970 — unabhängig von Monatsgrenzen) Rein. */
export const planTag = (isoTag: string): boolean => Math.floor(Date.parse(`${isoTag}T12:00:00Z`) / 86_400_000) % PLAN_TAKT === 0;
/** Die noch offenen Planthemen: nicht als Beitrag erschienen (Kernzeichen/Suchbegriff) und nicht als feste Seite vorhanden. Rein. */
export function offenerPlan(vorhandene: LenkThema[], seiten: { pfad: string; titel: string }[], woerter: (s: string) => string[]): PlanThema[] {
  const immer = vorhandene.map((v) => ({ ...v, am: new Date(0).toISOString() }));
  return BUSINESS_THEMENPLAN.filter((t) => !kernDoppelt(t, immer, 0, woerter) && !festeSeiteDoppelt(t, seiten, woerter));
}
