// ═══════════════════════════════════════════════════════════════════════════
// KONTO UND KREDITKARTE ÜBER UNSERE PARTNER (E-606, 19.12.2026)
//
// Justin: „speichere den Link gleich fest ab — vielleicht haben wir in der Akte
//          bei den Klienten einen Button mit ‚Konto eröffnung‘ und wenn man drauf
//          klickt bekommt der Klient eine PERFEKT formatierte Mail von uns?“
//          „MErcury Kreditkarte Airwallex Konto — zumindest im Office muss das gut
//          hinterlegt sein und für den Kunden klar kommuniziert.“
//          „das sollst ja du oder ne KI im Hintergrund machen, niemand von uns wird
//          da was tippen“ (englische Tätigkeitsbeschreibung, 19.12.2026, 17:05).
//
// EINE Stelle für beide Seiten (Server und Office/Chefbüro):
//   · die festen Partner-Links (Airwallex: seit 22.12.2026 nur noch der Standard-Link
//     …/fyhj2po6ysq8; der frühere US-Link ist entfernt);
//   · was im Office auf den Knöpfen steht (Airwallex = KONTO, Mercury = KREDITKARTE);
//   · die reinen Regeln, die der Server vor dem Senden prüft und der Prüfstand
//     scripts/pruef-e606-konto-mail.ts festhält:
//       1. Offenlegung der Vergütung VOR dem ersten Partner-Link,
//       2. eine Airwallex-Mail nennt Mercury nie und umgekehrt (Airwallex-Vertrag 3.5),
//       3. Mercury erst nach Freigabe (fiaon_settings.konto_mail_mercury_frei),
//       4. Tätigkeitsbeschreibung (englisch) für Airwallex mindestens 80 Zeichen —
//          sie schreibt die KI (Rückfall: feste Vorlage), nie ein Mensch,
//       5. nie ein Ausweis im Anhang.
// Rein — keine Datenbank, kein Netz.
// ═══════════════════════════════════════════════════════════════════════════

export type KontoAnbieter = "airwallex" | "mercury";
export const KONTO_ANBIETER: readonly KontoAnbieter[] = ["airwallex", "mercury"];

/** Airwallex: der Standard-Partnerlink. Er öffnet die britische Seite; „United States“ wählt der Klient bei der Anmeldung. */
export const AIRWALLEX_PARTNER_LINK = "https://partners.airwallex.com/fyhj2po6ysq8";
/** Mercury: Partnerseite für die Mercury IO (die Karte läuft auf einem Mercury-Konto). */
export const MERCURY_PARTNER_LINK = "https://mercury.com/partner/fiaonglobal";

/** fiaon_settings: Mercury-Mails erst nach Freigabe durch Mercurys Compliance (Vorgabe: aus). */
export const KONTO_MAIL_MERCURY_FREI = "konto_mail_mercury_frei";
/** Airwallex verlangt für die Beschreibung der Tätigkeit mindestens 80 Zeichen. */
export const KONTO_TAETIGKEIT_MIN = 80;
export const KONTO_TAETIGKEIT_MAX = 300;
/** Ziel für die KI: 110–220 Zeichen (Luft nach oben und unten bis zu den harten Grenzen). */
export const KONTO_TAETIGKEIT_ZIEL = { min: 110, max: 220 } as const;
/** Alle Anhänge zusammen — größere Mails verlor Brevo am 01.10.2026 still (fiaon-finanzauswertung.ts). */
export const KONTO_MAIL_ANHANG_MAX_BYTES = 8 * 1024 * 1024;
/** Zweimal dieselbe Mail binnen dieser Zeit = Doppelklick, nicht Absicht. */
export const KONTO_MAIL_SPERRE_MINUTEN = 3;

export interface KontoUnterlage {
  /** Dokumentart im Tresor (fiaon_global_dokumente.art). */
  art: "gruendungsurkunde" | "ein_brief" | "operating_agreement";
  titel: string;
  /** Zusatz in der Mail („PDF“, „PDF, falls Airwallex danach fragt“). */
  zusatz: string;
  /** Ohne diese Unterlage geht die Mail nicht raus. */
  pflicht: boolean;
}

export interface KontoPartner {
  anbieter: KontoAnbieter;
  name: string;
  /** Die Marke in der Mail und im Office: was der Kunde bekommt. */
  art: "KONTO" | "KREDITKARTE";
  /** Der Knopf im Office/Chefbüro. */
  knopf: string;
  /** Ein Satz im Office: was diese Mail ist. */
  wasIstEs: string;
  link: string;
  linkText: string;
  /** Die Station im Fahrplan, die nach dem Senden „in Arbeit“ geht. */
  station: "konto" | "karte_1";
  stationTitel: string;
  /** Die Offenlegung der Vergütung — steht in der Mail VOR dem ersten Link. */
  offenlegung: string;
  /** fiaon_global_verlauf.art der internen Zeile nach dem Senden (daraus der Status „gesendet am … von …“). */
  verlaufArt: string;
  /** Mindestlänge der englischen Tätigkeitsbeschreibung (Airwallex 80; Mercury nennt keine — dieselbe Regel schadet nicht). */
  taetigkeitMin: number;
  unterlagen: KontoUnterlage[];
  /** Ein anderer Anbieter, der in DIESER Mail nie vorkommen darf. */
  nieErwaehnen: RegExp;
}

export const KONTO_PARTNER: Readonly<Record<KontoAnbieter, KontoPartner>> = {
  airwallex: {
    anbieter: "airwallex", name: "Airwallex", art: "KONTO",
    knopf: "Konto eröffnen · Airwallex",
    wasIstEs: "US-Geschäftskonto der Gesellschaft (Airwallex)",
    link: AIRWALLEX_PARTNER_LINK, linkText: "partners.airwallex.com/fyhj2po6ysq8",
    station: "konto", stationTitel: "US-Geschäftskonto",
    offenlegung: "Für Sie ist der Zugang kostenfrei; FIAON kann von Airwallex für die Eröffnung eine einmalige Vergütung erhalten, an unserem Honorar ändert das nichts.",
    verlaufArt: "konto_mail_airwallex",
    taetigkeitMin: KONTO_TAETIGKEIT_MIN,
    unterlagen: [
      { art: "gruendungsurkunde", titel: "Certificate of Formation", zusatz: "PDF", pflicht: true },
      { art: "ein_brief", titel: "EIN-Bestätigung des IRS", zusatz: "PDF", pflicht: true },
      { art: "operating_agreement", titel: "Operating Agreement", zusatz: "PDF, falls Airwallex danach fragt", pflicht: false },
    ],
    nieErwaehnen: /mercury/i,
  },
  mercury: {
    anbieter: "mercury", name: "Mercury", art: "KREDITKARTE",
    knopf: "Kreditkarte beantragen · Mercury",
    wasIstEs: "Firmenkreditkarte Mercury IO (läuft auf einem Mercury-Konto)",
    link: MERCURY_PARTNER_LINK, linkText: "mercury.com/partner/fiaonglobal",
    station: "karte_1", stationTitel: "Erste Firmenkarte",
    offenlegung: "Für Sie ist der Zugang kostenfrei; FIAON kann von Mercury für die Eröffnung eine Vergütung erhalten, an unserem Honorar ändert das nichts.",
    verlaufArt: "konto_mail_mercury",
    taetigkeitMin: KONTO_TAETIGKEIT_MIN,
    unterlagen: [
      { art: "gruendungsurkunde", titel: "Certificate of Formation", zusatz: "PDF", pflicht: true },
      { art: "ein_brief", titel: "EIN-Bestätigung des IRS", zusatz: "PDF", pflicht: true },
      { art: "operating_agreement", titel: "Operating Agreement", zusatz: "PDF", pflicht: true },
    ],
    nieErwaehnen: /airwallex/i,
  },
};

export function kontoAnbieter(roh: unknown): KontoAnbieter | null {
  const s = String(roh ?? "").trim().toLowerCase();
  return (KONTO_ANBIETER as readonly string[]).includes(s) ? (s as KontoAnbieter) : null;
}

/** fiaon_settings-Wert → an/aus. Nur ein ausdrückliches Ja schaltet frei. */
export function kontoFreigabeAn(wert: unknown): boolean {
  return ["1", "true", "an", "ja", "on"].includes(String(wert ?? "").trim().toLowerCase());
}

// ── REGEL 1 + 2: OFFENLEGUNG VOR DEM LINK · KEIN FREMDER ANBIETER ────────────
/** Steht die Offenlegung im Dokument VOR der ersten Stelle, an der der Partner-Link (Adresse oder Anzeige) vorkommt? */
export function offenlegungVorLink(dokument: string, anbieter: KontoAnbieter): boolean {
  const p = KONTO_PARTNER[anbieter];
  const offen = dokument.indexOf(p.offenlegung);
  if (offen < 0) return false;
  const host = p.link.replace(/^https?:\/\//, "").split("/")[0];
  const stellen = [p.link, p.linkText, host].map((x) => dokument.indexOf(x)).filter((i) => i >= 0);
  if (!stellen.length) return false;
  return offen < Math.min(...stellen);
}

/** Nennt eine Mail des einen Anbieters den anderen? (Airwallex-Vertrag 3.5 — nie in derselben Mail.) */
export function fremdAnbieterErwaehnt(dokument: string, anbieter: KontoAnbieter): boolean {
  return KONTO_PARTNER[anbieter].nieErwaehnen.test(dokument);
}

// ── REGEL 4: DIE ENGLISCHE TÄTIGKEITSBESCHREIBUNG ────────────────────────────
// Wörter, die in eine Beschreibung für ein Kontoformular nicht gehören: Finanzierung, Kredit, Zusagen, Superlative.
const TAETIGKEIT_VERBOTEN = /\b(credit|credits|loans?|lending|lend|lender|borrow\w*|financ\w*|funding|funds?|funded|invest\w*|guarantee\w*|promis\w*|mortgage\w*|crypto\w*|bitcoin|banking|bank|best|leading|number one|no\. ?1)\b/i;

/** Zeichen, die eine KI gern setzt — vor der ASCII-Prüfung in einfache Zeichen übersetzt. */
export function taetigkeitGlaetten(roh: unknown): string {
  return String(roh ?? "")
    .replace(/[\u2018\u2019\u201a\u2032]/g, "'").replace(/[\u201c\u201d\u201e\u2033]/g, "\"")
    .replace(/[\u2013\u2014\u2212]/g, "-").replace(/\u2026/g, "...").replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ").trim()
    .replace(/^["'`]+|["'`]+$/g, "").trim();
}

export interface TaetigkeitUrteil { ok: boolean; text: string; zeichen: number; fehler: string | null }

/**
 * Prüft eine englische Tätigkeitsbeschreibung: Länge 80–300, nur druckbares ASCII, keine Finanzierungs- oder Kreditwörter,
 * keine Zusagen, keine persönlichen Daten (kein @, keine langen Ziffernfolgen, nicht der Name des Inhabers).
 */
export function taetigkeitPruefen(roh: unknown, opt: { personNamen?: string[]; firma?: string | null } = {}): TaetigkeitUrteil {
  const text = taetigkeitGlaetten(roh);
  const zeichen = text.length;
  const nein = (fehler: string): TaetigkeitUrteil => ({ ok: false, text, zeichen, fehler });
  if (zeichen < KONTO_TAETIGKEIT_MIN) return nein(`zu kurz (${zeichen} Zeichen, mindestens ${KONTO_TAETIGKEIT_MIN})`);
  if (zeichen > KONTO_TAETIGKEIT_MAX) return nein(`zu lang (${zeichen} Zeichen, höchstens ${KONTO_TAETIGKEIT_MAX})`);
  if (!/^[\x20-\x7e]+$/.test(text)) return nein("enthält Zeichen außerhalb von ASCII");
  if (/[<>{}\\|]/.test(text)) return nein("enthält Steuerzeichen");
  // Der Firmenname selbst zählt nicht („… INVEST LLC“ ist ein Name, keine Zusage).
  const firma = alsAscii(opt.firma ?? "");
  const ohneFirma = firma.length >= 3 ? text.split(new RegExp(firma.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig")).join(" ") : text;
  const verboten = TAETIGKEIT_VERBOTEN.exec(ohneFirma);
  if (verboten) return nein(`enthält „${verboten[0]}“`);
  if (/@|https?:|www\./i.test(text)) return nein("enthält eine Adresse");
  if (/\d{4,}/.test(ohneFirma.replace(/\b(19|20)\d{2}\b/g, ""))) return nein("enthält eine Nummer");
  for (const n of opt.personNamen ?? []) {
    const name = String(n ?? "").trim();
    if (name.length >= 3 && new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text)) return nein("nennt die Person statt der Gesellschaft");
  }
  if (!/[a-z]{3,}/i.test(text) || text.split(" ").length < 10) return nein("ist kein ganzer Satz");
  return { ok: true, text, zeichen, fehler: null };
}

/** Umlaute und Akzente → ASCII (Firmennamen sind im US-Register fast immer ASCII; sicher ist sicher). */
export function alsAscii(roh: unknown): string {
  return String(roh ?? "")
    .replace(/Ä/g, "AE").replace(/Ö/g, "OE").replace(/Ü/g, "UE").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7e]/g, "").replace(/\s+/g, " ").trim();
}

// Der Rückfall ohne KI: deutsche Stichworte aus dem Satz des Kunden → englische Tätigkeit. Erste passende Zeile gewinnt.
// Finanz-, Kredit- und Anlagewörter haben bewusst KEINE Zeile — sie fallen auf „business consulting“.
const STICHWORTE: [RegExp, string][] = [
  [/software|app-?entwicklung|programmier|saas|web-?entwicklung|webentwicklung/i, "software development services"],
  [/\bit\b|it-dienst|it-beratung|informationstechn/i, "IT consulting and support services"],
  [/online-?marketing|performance|werbung|marketing|social media|agentur/i, "marketing and advertising services"],
  [/e-?commerce|onlinehandel|online-handel|onlineshop|online-shop|shop/i, "e-commerce and online retail services"],
  [/import|export|großhandel|grosshandel|handel/i, "trading and distribution services"],
  [/immobilien|makler|hausverwaltung|vermietung/i, "real estate services"],
  [/logistik|transport|spedition|versand/i, "logistics and transport services"],
  [/bau|handwerk|renovier|sanier/i, "construction and renovation services"],
  [/gastronomie|restaurant|catering|hotel/i, "hospitality and catering services"],
  [/personal|recruiting|vermittlung/i, "recruitment and staffing services"],
  [/design|grafik|foto|video|medien|content/i, "design and media production services"],
  [/coaching|training|schulung|seminar|kurs|bildung/i, "coaching and training services"],
  [/event|veranstaltung/i, "event management services"],
  [/gesundheit|fitness|wellness|ernährung|ernaehrung|kosmetik|beauty/i, "health and wellness services"],
  [/übersetz|uebersetz|sprach/i, "translation and language services"],
  [/beratung|consulting|berater|unternehmensberatung/i, "business consulting services"],
];

export function taetigkeitStichwort(deutsch: unknown): string {
  const s = String(deutsch ?? "");
  for (const [re, en] of STICHWORTE) if (re.test(s)) return en;
  return "business consulting services";
}

/**
 * Die feste Vorlage — gilt, wenn die KI pausiert, gebremst, gestört ist oder einen ungültigen Satz liefert.
 * Immer ≥ 80 Zeichen, nur ASCII, ohne Finanzierungswörter (der Prüfstand hält das für viele Eingaben fest).
 */
export function taetigkeitVorlage(ein: { firma: unknown; taetigkeitDe?: unknown; bundesstaatName?: unknown }): string {
  const roh = alsAscii(ein.firma);
  // Ein Name mit Finanzwort („… INVEST LLC“) oder zu lang → „The company“ (nie einen Namen verstümmeln).
  const firma = roh && roh.length <= 80 && !TAETIGKEIT_VERBOTEN.test(roh) ? roh : "The company";
  const was = taetigkeitStichwort(ein.taetigkeitDe);
  const staat = alsAscii(ein.bundesstaatName);
  const satz = `${firma} is a US limited liability company${staat ? ` registered in ${staat}` : ""} that provides ${was} to business clients in Europe and the United States.`;
  const urteil = taetigkeitPruefen(satz, { firma });
  // Ein exotischer Firmenname (sehr lang, Ziffern) darf die Vorlage nie ungültig machen — dann ohne Namen.
  return urteil.ok ? urteil.text
    : `The company is a US limited liability company that provides ${was} to business clients in Europe and the United States.`;
}

// ── FORMATE ──────────────────────────────────────────────────────────────────
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
function isoTeile(iso: unknown): [number, number, number] | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ""));
  if (!m) return null;
  const [j, mo, t] = [Number(m[1]), Number(m[2]), Number(m[3])];
  return mo >= 1 && mo <= 12 && t >= 1 && t <= 31 ? [j, mo, t] : null;
}
/** 2026-11-24 → „11/24/2026“ (US-Schreibweise, wie Airwallex und Mercury fragen). */
export function usDatum(iso: unknown): string | null {
  const t = isoTeile(iso);
  return t ? `${String(t[1]).padStart(2, "0")}/${String(t[2]).padStart(2, "0")}/${t[0]}` : null;
}
/** 2026-11-24 → „24. November 2026 (US-Schreibweise 11/24/2026)“. */
export function gruendungText(iso: unknown): string | null {
  const t = isoTeile(iso);
  return t ? `${t[2]}. ${MONATE[t[1] - 1]} ${t[0]} (US-Schreibweise ${usDatum(iso)})` : null;
}
/** +13055550142 / 305-555-0142 → „+1 (305) 555-0142“. Anderes bleibt, wie es ist. */
export function usTelefonText(roh: unknown): string | null {
  const s = String(roh ?? "").trim();
  if (!s) return null;
  const z = s.replace(/\D/g, "");
  const zehn = z.length === 11 && z.startsWith("1") ? z.slice(1) : z.length === 10 ? z : null;
  return zehn ? `+1 (${zehn.slice(0, 3)}) ${zehn.slice(3, 6)}-${zehn.slice(6)}` : s;
}
/** Mehrzeilige US-Anschrift → eine Zeile mit „, USA“ am Ende (wenn sie fehlt). */
export function usAnschriftText(roh: unknown): string | null {
  const zeilen = String(roh ?? "").split(/\r?\n/).map((z) => z.trim().replace(/,$/, "")).filter(Boolean);
  if (!zeilen.length) return null;
  const eins = zeilen.join(", ");
  return /\b(USA|United States|U\.S\.A\.?)$/i.test(eins) ? eins : `${eins}, USA`;
}

// ── REGEL 5: NIE EIN AUSWEIS IM ANHANG ───────────────────────────────────────
/** Arten, die NIE an eine Konto-Mail gehen — den Ausweis lädt der Kunde selbst beim Anbieter hoch. */
export const KONTO_NIE_ANHANG: readonly string[] = ["reisepass", "personalausweis", "adressnachweis", "einkommensnachweis", "kontoauszug", "itin_bescheid", "vollmacht"];
export function kontoAnhangErlaubt(art: unknown): boolean {
  const a = String(art ?? "").trim().toLowerCase();
  return !KONTO_NIE_ANHANG.includes(a) && ["gruendungsurkunde", "ein_brief", "operating_agreement"].includes(a);
}

// ── STATUS-ZEILE IM OFFICE ───────────────────────────────────────────────────
export interface KontoStatus {
  gesendetAm: string | null;
  von: string | null;
  an: string | null;
  anzahl: number;
  station: { status: string; datum: string | null } | null;
}
const tagDe = (iso: string) => { const t = isoTeile(iso); return t ? `${String(t[2]).padStart(2, "0")}.${String(t[1]).padStart(2, "0")}.${t[0]}` : iso; };
/** Ein Satz unter dem Knopf: „nicht gesendet“ · „gesendet am 19.12.2026 von …“ · „Station erledigt am …“. */
export function kontoStatusSatz(s: KontoStatus | null | undefined, tagVon: (iso: string) => string = tagDe): string {
  if (s?.station?.status === "erledigt") return `Station erledigt${s.station.datum ? ` am ${tagVon(s.station.datum)}` : ""}`;
  if (s?.gesendetAm) return `gesendet am ${tagVon(s.gesendetAm)}${s.von ? ` von ${s.von}` : ""}${s.anzahl > 1 ? ` (${s.anzahl}×)` : ""}`;
  return "nicht gesendet";
}
