// ═══════════════════════════════════════════════════════════════════════════
// DER NEUE PRIVATANTRAG /antrag-neu (05.10.2026, E-282)
//
// Justin (04./05.10.2026): „der GESAMTE Antragsweg muss neu gemacht werden …
// baue es wie unsere künftige eigene Bank" — Prototyp v2 freigegeben, danach
// „bau es jetzt unter /antrag-neu … achte auf JEDES Detail".
//
// EINE Quelle für alles, was Oberfläche UND Server gleich sehen müssen:
//   - die Paketdarstellung des neuen Wegs (Ziel-Limits, Leistungen),
//   - die Schritte und ihre Reihenfolge (Zähler „Schritt n von 13"),
//   - die Pflichtfragen (Einträge je Land, Staatsangehörigkeit, Beruf),
//   - die Regeln der persönlichen FIAON-PIN,
//   - die Prüfzeilen der Prüfung (nur, was wirklich geprüft wird).
// Preise stehen NICHT hier, sondern in shared/fiaon-pakete.ts.
// Der Vertragstext steht in shared/fiaon-antrag-neu-vertrag.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { KARTE_LINK_SATZ } from "./fiaon-karten-weg";
import { berlinHeuteIso, geburtsdatumLesen, tageImMonat } from "./fiaon-geburtsdatum";

/** Fassung der Leistungsbeschreibung des neuen Wegs — steht mit jeder Vertragsannahme in der Datenbank. */
// E-283 (05.10.2026): „b" — das Limit-Gespräch sagt jetzt, wie es gebucht wird
// (im Kundenbereich, frühestens drei Monate nach der ersten Rate, dann drei Monate
// nach dem letzten). Wer unter „AN-2026-10-05" angenommen hat, behält seinen Text;
// die Buchungsregel gilt für ihn als Betriebsregel — sein Satz verspricht nur
// „alle drei Monate".
// E-365 (15.10.2026): Die FIAON-Bonitätsauswertung steht ausdrücklich in jedem Paket (sie ist der Schritt vor dem
// Kartenlink, E-363); „Kontoauszug-Analyse“ heißt so, und „die Auskunft als Zusatz“ (Datenkopie) gibt es nicht mehr.
export const ANTRAG_NEU_LEISTUNG_FASSUNG = "AN-2026-10-15";
/** Fassung des Vertragstextes (Hash und PDF tragen sie). */
// E-283 (05.10.2026): „b" — § 3 nennt die Buchung des Limit-Gesprächs (Pakete mit dieser Leistung).
// E-363 (14.10.2026, Justin: „Kartenlink erst nach Bonität“): § 3 — der Antragslink kommt nach der ersten Monatsrate UND
// sobald die FIAON-Bonitätsauswertung vorliegt. Wer unter PV-2026-10-05b angenommen hat, behält „nach der ersten Rate“
// (KARTE_ZUSAGE_ERSTE_RATE, shared/fiaon-karten-weg.ts).
// E-365 (15.10.2026): § 3 nennt die Bonitätsauswertung als Teil des Pakets (Leistungen AN-2026-10-15), § 4 die Unterlagen
// dafür (Ausweis, Kontoauszug; eine Datenkopie nur, wenn vorhanden).
// E-398 (19.10.2026), live auf Justins „go“ vom 19.10.2026 (LEXR liest den Text noch): § 5 Monatsentgelt statt Gesamtvergütung in Raten
// (CCD2), § 3/§ 6/§ 7/§ 8 Mindestlaufzeit und „erstes Monatsentgelt“. Widerrufsbelehrung (§ 10, Anlage 1/2) unverändert.
// E-594 (18.12.2026): § 1 und die Widerrufsbelehrung (Anlage 1/2) nennen die Hotline statt der seit 02.11.2026 toten
// +41-Nummer — sonst wortgleich mit PV-2026-10-19. Angenommene Verträge liegen wörtlich in der Akte (vertrag_html + Prüfsumme).
export const ANTRAG_NEU_VERTRAG_FASSUNG = "PV-2026-12-18";

export type AntragNeuPaketKey = "start" | "pro" | "ultra" | "highend";
export const ANTRAG_NEU_PAKET_KEYS: AntragNeuPaketKey[] = ["start", "pro", "ultra", "highend"];

export interface AntragNeuPaket {
  key: AntragNeuPaketKey;
  /** Name wie auf der Karte und im Vertrag. */
  name: string;
  /** Kleine Zeile über dem Namen. */
  beisatz: string;
  /** Kurzzeichen auf der Karte (oben rechts). */
  kartenLabel: string;
  /** Höchstes Ziel-Limit des Pakets in Euro. */
  bis: number;
  /** Die drei wählbaren Start-Limits in Euro (aufsteigend). */
  limits: [number, number, number];
  /** Ein Satz über das Paket (Leistungs-Sheet, Vertrag). */
  intro: string;
  /** Die Leistungen, nummeriert (Vertrag § 3, Leistungs-Sheet). */
  leistungen: string[];
  /** Die Leistung in einer Zeile für die Bestellübersicht. */
  zeile: string;
}

const KARTE_PUNKT = `Ihr Weg zur eigenen Visa-Kreditkarte: ${KARTE_LINK_SATZ}`;
const BONITAET_PUNKT = "An Ihrer Bonität arbeiten: Löschanträge und Widersprüche – vorbereitet, versendet, verfolgt.";
// E-283 (05.10.2026): Der Satz sagt, wie das Gespräch zustande kommt — der Kunde
// bucht es selbst im Kundenbereich (/app/mehr/limit, Regel: shared/fiaon-limit-gespraech.ts).
// Exportiert, damit § 3 des Vertrags die Buchungsregel nur bei Paketen mit dieser Leistung nennt.
export const LIMIT_GESPRAECH = "Alle drei Monate ein Limit-Gespräch, das Sie in Ihrem Kundenbereich selbst buchen: Gemeinsam steuern Sie das höchstmögliche Limit an.";

export const ANTRAG_NEU_PAKETE: AntragNeuPaket[] = [
  {
    key: "start", name: "FIAON Start", beisatz: "Der Einstieg", kartenLabel: "START", bis: 500, limits: [300, 400, 500],
    intro: "Ihr Einstieg bei FIAON: Wir werten Ihre Lage aus und zeigen Ihnen Schritt für Schritt Ihren Weg zur Karte.",
    leistungen: [
      KARTE_PUNKT,
      "Ihre FIAON-Bonitätsauswertung aus Ihren Kontoauszügen – Ihre Bonität aus Sicht einer Bank, mit Ampel, Finanzwert und Plan.",
      "Auswertung Ihrer Bonitätsauskunft – jeder Eintrag in klaren Worten erklärt (Ihre selbst angeforderte Datenkopie).",
      "Ihr Kundenbereich mit persönlichem Fahrplan.",
      "Unterstützung per E-Mail.",
    ],
    zeile: "FIAON-Bonitätsauswertung, Auswertung Ihrer Bonitätsauskunft, Kundenbereich mit Fahrplan, Unterstützung per E-Mail.",
  },
  {
    key: "pro", name: "FIAON Pro", beisatz: "Am häufigsten gewählt", kartenLabel: "PRO", bis: 5000, limits: [1000, 2500, 5000],
    intro: "FIAON Pro begleitet Sie persönlich auf dem Weg zu Ihrer Karte: Ihre feste Ansprechpartnerin steuert mit Ihnen das höchstmögliche Limit an, arbeitet mit Ihnen an Ihrer Bonität und bespricht alle drei Monate in einem Limit-Gespräch, das Sie in Ihrem Kundenbereich buchen, mit Ihnen den nächsten Schritt zu einem höheren Limit.",
    leistungen: [
      KARTE_PUNKT,
      "Ihre feste Ansprechpartnerin – mit persönlichem Startgespräch.",
      LIMIT_GESPRAECH,
      BONITAET_PUNKT,
      "Ratenvereinbarungen mit Ihren Gläubigern – mit Antwort-Verfolgung.",
      "Ihre FIAON-Bonitätsauswertung und die Auswertung Ihrer Bonitätsauskunft.",
      "Ihr Kundenbereich mit persönlichem Fahrplan.",
    ],
    zeile: "Alles aus Start, dazu Löschanträge und Widersprüche, Ratenvereinbarungen mit Antwort-Verfolgung, Startgespräch und feste Ansprechpartnerin, Limit-Gespräch alle drei Monate.",
  },
  {
    key: "ultra", name: "FIAON Ultra", beisatz: "Mit telefonischer Betreuung", kartenLabel: "ULTRA", bis: 15000, limits: [7500, 10000, 15000],
    intro: "Mit FIAON Ultra begleiten wir Sie enger: telefonisch, bevorzugt und mit einem klaren Plan bis zum Kartenantrag. Alle drei Monate buchen Sie in Ihrem Kundenbereich ein Limit-Gespräch und besprechen mit Ihrer Ansprechpartnerin den nächsten Schritt zu einem höheren Limit.",
    leistungen: [
      KARTE_PUNKT,
      "Begleitung auf dem Weg zu einer Kreditkarte: Readiness, Meilensteine, Antragsvorbereitung.",
      "Ihre feste Ansprechpartnerin – telefonisch erreichbar, mit persönlichem Startgespräch.",
      LIMIT_GESPRAECH,
      BONITAET_PUNKT,
      "Bevorzugte Bearbeitung Ihrer Schreiben.",
      "Ratenvereinbarungen mit Ihren Gläubigern – mit Antwort-Verfolgung.",
      "Ihre FIAON-Bonitätsauswertung, die Auswertung Ihrer Bonitätsauskunft und Ihr Kundenbereich mit Fahrplan.",
    ],
    zeile: "Alles aus Pro, dazu Begleitung auf dem Weg zu einer Kreditkarte, bevorzugte Bearbeitung, telefonische Betreuung.",
  },
  {
    key: "highend", name: "FIAON High‑End", beisatz: "Persönlicher Betreuer", kartenLabel: "HIGH END", bis: 25000, limits: [15000, 20000, 25000],
    intro: "FIAON High-End ist unsere persönlichste Betreuung: Ein Betreuer kümmert sich um Ihre gesamte Akte, ist auch außerhalb der Bürozeiten für Sie da und bereitet Sie auf größere Finanzierungen vor.",
    leistungen: [
      KARTE_PUNKT,
      "Ihr persönlicher Betreuer für Ihre gesamte Akte – auch außerhalb der Bürozeiten erreichbar.",
      "Begleitung auf dem Weg zu einer Kreditkarte: Readiness, Meilensteine, Antragsvorbereitung.",
      LIMIT_GESPRAECH,
      "Vorbereitung auf Finanzierungen.",
      BONITAET_PUNKT,
      "Bevorzugte Bearbeitung Ihrer Schreiben und telefonische Betreuung.",
      "Ratenvereinbarungen, Ihre FIAON-Bonitätsauswertung, die Auswertung Ihrer Bonitätsauskunft und Ihr Kundenbereich mit Fahrplan.",
    ],
    zeile: "Alles aus Ultra, dazu persönlicher Betreuer, Vorbereitung auf Finanzierungen, Erreichbarkeit auch außerhalb der Bürozeiten.",
  },
];

/**
 * Die Leistungen in Kurzform für „Fast geschafft" (05.10.2026, E-284) — NUR Anzeige.
 * Maßgeblich bleiben die ganzen Sätze in `leistungen` (Vertrag § 3) und `zeile`
 * (Bestellübersicht). Hier nichts versprechen, was dort nicht steht.
 */
export const ANTRAG_NEU_KURZ: Record<AntragNeuPaketKey, string[]> = {
  start: [
    "Fertiger Antragslink unserer Partnerbank für Ihre Visa-Kreditkarte",
    "Auswertung Ihrer Bonitätsauskunft – jeder Eintrag erklärt",
    "FIAON-Bonitätsauswertung – Ihre Bonität aus Sicht einer Bank",
    "Kundenbereich mit persönlichem Fahrplan",
    "Unterstützung per E-Mail",
  ],
  pro: [
    "Fertiger Antragslink unserer Partnerbank für Ihre Visa-Kreditkarte",
    "Feste Ansprechpartnerin mit persönlichem Startgespräch",
    "Limit-Gespräch alle drei Monate – im Kundenbereich gebucht",
    "Löschanträge und Widersprüche – vorbereitet, versendet, verfolgt",
    "Ratenvereinbarungen mit Ihren Gläubigern",
    "Alles aus Start: Auswertung, Analyse, Fahrplan",
  ],
  ultra: [
    "Alles aus Pro",
    "Telefonische Betreuung durch Ihre feste Ansprechpartnerin",
    "Begleitung bis zum Kartenantrag – Readiness und Meilensteine",
    "Bevorzugte Bearbeitung Ihrer Schreiben",
    "Limit-Gespräch alle drei Monate – im Kundenbereich gebucht",
  ],
  highend: [
    "Alles aus Ultra",
    "Persönlicher Betreuer für Ihre gesamte Akte",
    "Erreichbar auch außerhalb der Bürozeiten",
    "Vorbereitung auf Finanzierungen",
    "Limit-Gespräch alle drei Monate – im Kundenbereich gebucht",
  ],
};

export function antragNeuPaket(key: unknown): AntragNeuPaket | null {
  const k = String(key ?? "").trim().toLowerCase().replace(/[-_\s]/g, "");
  return ANTRAG_NEU_PAKETE.find((p) => p.key === k) ?? null;
}

/** Ist das Ziel-Limit eines der drei wählbaren Limits des Pakets? */
export function limitErlaubt(key: unknown, limit: unknown): boolean {
  const p = antragNeuPaket(key);
  return !!p && p.limits.includes(Number(limit) as never);
}

// ── SCHRITTE ──────────────────────────────────────────────────────────────
export type AntragNeuSchritt =
  | "name" | "kontakt" | "geburt" | "adresse" | "beruf" | "einkommen" | "eintraege"
  | "pruefung" | "ergebnis" | "pin" | "paket" | "limit" | "vertrag" | "unterschrift" | "zahlung" | "danke";

export const ANTRAG_NEU_REIHE: AntragNeuSchritt[] = [
  "name", "kontakt", "geburt", "adresse", "beruf", "einkommen", "eintraege",
  "pruefung", "ergebnis", "pin", "paket", "limit", "vertrag", "unterschrift", "zahlung", "danke",
];

/** Gezählte Schritte („Schritt n von 13"). Prüfung, Ergebnis und Danke zählen nicht. */
export const ANTRAG_NEU_SCHRITT_NR: Partial<Record<AntragNeuSchritt, number>> = {
  name: 1, kontakt: 2, geburt: 3, adresse: 4, beruf: 5, einkommen: 6, eintraege: 7,
  pin: 8, paket: 9, limit: 10, vertrag: 11, unterschrift: 12, zahlung: 13,
};
export const ANTRAG_NEU_SCHRITTE = 13;

/** Abschnitte der Fortschrittsleiste. */
export const ANTRAG_NEU_ABSCHNITTE: [string, AntragNeuSchritt[]][] = [
  ["Sie", ["name", "kontakt", "geburt"]],
  ["Profil", ["adresse", "beruf", "einkommen", "eintraege"]],
  ["Ziel", ["pin", "paket", "limit"]],
  ["Vertrag", ["vertrag", "unterschrift", "zahlung"]],
];

// ── PFLICHTFRAGEN ─────────────────────────────────────────────────────────
export type Land = "DE" | "AT" | "CH";
export const LAENDER: Land[] = ["DE", "AT", "CH"];
export const LANDNAME: Record<Land, string> = { DE: "Deutschland", AT: "Österreich", CH: "Schweiz" };
export const PLZ_STELLEN: Record<Land, number> = { DE: 5, AT: 4, CH: 4 };
export const VORWAHL: Record<Land, string> = { DE: "+49", AT: "+43", CH: "+41" };

/** Die Pflichtfrage nach negativen Einträgen — AT und CH lesen nie „SCHUFA". */
export const EINTRAEGE_FRAGE: Record<Land, { titel: string; lead: string }> = {
  DE: { titel: "Gibt es negative Einträge in Ihrer SCHUFA?", lead: "Oder bei einer anderen Auskunftei wie CRIF. Ihre ehrliche Antwort hilft uns, Ihren Weg richtig zu planen. Wir geben sie nicht an Banken oder Auskunfteien weiter." },
  AT: { titel: "Gibt es negative Einträge beim KSV1870?", lead: "Oder bei einer anderen Auskunftei wie CRIF. Ihre ehrliche Antwort hilft uns, Ihren Weg richtig zu planen. Wir geben sie nicht an Banken oder Auskunfteien weiter." },
  CH: { titel: "Gibt es Betreibungen oder negative Einträge bei CRIF?", lead: "Oder bei einer anderen Auskunftei. Ihre ehrliche Antwort hilft uns, Ihren Weg richtig zu planen. Wir geben sie nicht an Banken oder Auskunfteien weiter." },
};
export const OHNE_ABFRAGE: Record<Land, string> = { DE: "ohne SCHUFA-Abfrage", AT: "ohne KSV-Abfrage", CH: "ohne Abfrage bei einer Auskunftei" };

export type Eintraege = "ja" | "nein" | "weiss_nicht";
export const EINTRAG_TEXT: Record<Eintraege, string> = { ja: "Ja, es gibt Einträge", nein: "Nein, keine Einträge", weiss_nicht: "Weiß ich nicht genau" };

export type Beruf = "angestellt" | "beamt" | "selbst" | "rente" | "ausbildung" | "suchend" | "sonst";
export const BERUF_TEXT: Record<Beruf, string> = {
  angestellt: "Angestellt", beamt: "Beamtin oder Beamter", selbst: "Selbstständig", rente: "Rente oder Pension",
  ausbildung: "Ausbildung oder Studium", suchend: "Arbeitsuchend", sonst: "Sonstiges",
};
export const BERUF_MIT_ARBEITGEBER: Beruf[] = ["angestellt", "beamt"];
export type Seit = "<1" | "1-5" | ">5";
export const SEIT_TEXT: Record<Seit, string> = { "<1": "unter 1 Jahr", "1-5": "1–5 Jahre", ">5": "über 5 Jahre" };

export type Wohnen = "miete" | "eigentum" | "familie" | "sonstige";
export const WOHNEN_TEXT: Record<Wohnen, string> = { miete: "Zur Miete", eigentum: "Wohneigentum", familie: "Bei Eltern oder Familie", sonstige: "Sonstige" };

export type Zweck = "alltag" | "online" | "reisen" | "mobil" | "abos" | "reserve";
export const ZWECK_TEXT: Record<Zweck, string> = {
  alltag: "Alltag & Einkauf", online: "Online-Shopping", reisen: "Reisen & Hotels",
  mobil: "Tanken & Mobilität", abos: "Abos & Streaming", reserve: "Reserve für Notfälle",
};

export type Anrede = "Frau" | "Herr" | "keine";

export const STAAT_AUS_LAND: Record<Land, string> = { DE: "deutsch", AT: "österreichisch", CH: "schweizerisch" };
export const STAAT_LABEL: Record<Land, string> = { DE: "Deutsch", AT: "Österreichisch", CH: "Schweizerisch" };
export const STAATEN = [
  "deutsch", "österreichisch", "schweizerisch", "türkisch", "polnisch", "rumänisch", "italienisch", "kroatisch", "serbisch",
  "bosnisch-herzegowinisch", "griechisch", "bulgarisch", "ungarisch", "russisch", "ukrainisch", "syrisch", "afghanisch",
  "irakisch", "kosovarisch", "albanisch", "nordmazedonisch", "slowakisch", "tschechisch", "slowenisch", "spanisch",
  "portugiesisch", "französisch", "niederländisch", "andere",
];

/** Monatliches Nettoeinkommen: plausibel zwischen 100 € und 999.999 €. */
export function einkommenGueltig(euro: unknown): boolean {
  const n = Number(euro);
  return Number.isInteger(n) && n >= 100 && n <= 999999;
}

// ── DIE PERSÖNLICHE FIAON-PIN ─────────────────────────────────────────────
// Justin (05.10.2026): „Nach der Bonitätsprüfung soll der Kunde einen 4-stelligen
// persönlichen Code auswählen … mit der wir ihn verifizieren können … er kann
// den jederzeit auf der Plattform ändern."
// Die PIN dient FIAON: Erkennen am Telefon (Mitarbeiter prüft sie in der Akte). Sie ist
// KEINE Karten-PIN — die PIN einer Bankkarte vergibt allein die Bank. Gespeichert
// wird nur ein scrypt-Hash mit Geheimnis außerhalb der Datenbank
// (server/lib/fiaon-kunden-pin.ts); die Ziffern sieht niemand bei FIAON.

/**
 * Prüft eine neue PIN. Gibt null zurück, wenn sie zulässig ist, sonst einen
 * Satz, der dem Kunden sagt, was er ändern soll.
 *
 * E-299 (07.10.2026, Justin: „beim PIN kann man wählen was man will“): Vorher
 * waren gleiche Ziffern, Zahlenreihen, 24 „leichte“ PINs sowie Geburtstag und
 * -jahr gesperrt — am 05.–07.10. scheiterten 12 von 32 Menschen im neuen Antrag
 * mindestens einmal daran („pin_schwach“). Seitdem gilt nur noch: vier Ziffern.
 * Die Sperre nach PIN_MAX_FEHLVERSUCHE Fehlversuchen bleibt der Schutz.
 * @param _geburt bleibt in der Unterschrift, damit Aufrufer unverändert bleiben.
 */
export function pinPruefen(pin: string, _geburt?: { tag?: number; monat?: number; jahr?: number } | null): string | null {
  if (!/^\d{4}$/.test(pin)) return "Bitte genau vier Ziffern eingeben.";
  return null;
}

/** Fehlversuche, nach denen die PIN-Prüfung (Telefon, Bereich) für 15 Minuten gesperrt ist. */
export const PIN_MAX_FEHLVERSUCHE = 5;
export const PIN_SPERRE_MINUTEN = 15;

// ═══════════════════════════════════════════════════════════════════════════
// DIE ANGABEN DES NEUEN WEGS — eine Form für Browser und Server
//
// Der Browser hält sie im Sitzungsspeicher, der Server in
// fiaon_applications.antrag_neu_daten. Die Spalten der Antragszeile (first_name,
// street, employment …) sind Abschriften daraus, damit Akte, Listen, Mails und
// Abläufe den neuen Antrag genauso lesen wie den alten.
// ═══════════════════════════════════════════════════════════════════════════
export interface AntragNeuDaten {
  anrede: Anrede | "";
  vorname: string;
  nachname: string;
  email: string;
  vorwahl: string;
  telefon: string;
  gt: string; gm: string; gj: string;
  land: Land;
  strasse: string; nr: string; plz: string; ort: string;
  /** „vorschlag" = aus dem Adressverzeichnis gewählt, „hand" = selbst getippt. */
  adresseQuelle: "vorschlag" | "hand" | "";
  /** Staatsangehörigkeit: die des Wohnlandes oder eine andere. */
  staatArt: "land" | "andere" | "";
  staat: string;
  staatText: string;
  beruf: Beruf | "";
  arbeitgeber: string;
  seit: Seit | "";
  branche: string;
  /** Netto im Monat, nur Ziffern. */
  einkommen: string;
  wohnen: Wohnen | "";
  eintraege: Eintraege | "";
  paket: AntragNeuPaketKey;
  limit: number;
  zweck: Zweck[];
}

export const ANTRAG_NEU_LEER: AntragNeuDaten = {
  anrede: "", vorname: "", nachname: "", email: "", vorwahl: "+49", telefon: "", gt: "", gm: "", gj: "",
  land: "DE", strasse: "", nr: "", plz: "", ort: "", adresseQuelle: "", staatArt: "", staat: "", staatText: "",
  beruf: "", arbeitgeber: "", seit: "", branche: "", einkommen: "", wohnen: "", eintraege: "",
  paket: "pro", limit: 5000, zweck: [],
};

const ZWECKE = Object.keys(ZWECK_TEXT) as Zweck[];
const text = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const wahl = <T extends string>(v: unknown, erlaubt: readonly T[]): T | "" => (erlaubt.includes(String(v ?? "") as T) ? (String(v) as T) : "");

/**
 * Nimmt nur bekannte Felder in erlaubter Form an (Server: alles aus dem Browser
 * ist fremd). Fehlende Felder bleiben, wie sie in `basis` stehen.
 */
export function antragNeuDatenSauber(roh: unknown, basis: AntragNeuDaten = ANTRAG_NEU_LEER): AntragNeuDaten {
  const r = (roh && typeof roh === "object" ? roh : {}) as Record<string, unknown>;
  const hat = (k: string) => Object.prototype.hasOwnProperty.call(r, k);
  const d: AntragNeuDaten = { ...basis, zweck: [...basis.zweck] };
  if (hat("anrede")) d.anrede = wahl(r.anrede, ["Frau", "Herr", "keine"] as const);
  if (hat("vorname")) d.vorname = text(r.vorname, 80);
  if (hat("nachname")) d.nachname = text(r.nachname, 80);
  if (hat("email")) d.email = text(r.email, 160).toLowerCase().replace(/\s/g, "");
  if (hat("vorwahl")) d.vorwahl = wahl(r.vorwahl, ["+49", "+43", "+41"] as const) || "+49";
  if (hat("telefon")) d.telefon = text(r.telefon, 24).replace(/[^\d ]/g, "");
  if (hat("gt")) d.gt = text(r.gt, 2).replace(/\D/g, "");
  if (hat("gm")) d.gm = text(r.gm, 2).replace(/\D/g, "");
  if (hat("gj")) d.gj = text(r.gj, 4).replace(/\D/g, "");
  if (hat("land")) d.land = wahl(r.land, LAENDER) || "DE";
  if (hat("strasse")) d.strasse = text(r.strasse, 120);
  if (hat("nr")) d.nr = text(r.nr, 16);
  if (hat("plz")) d.plz = text(r.plz, 5).replace(/\D/g, "");
  if (hat("ort")) d.ort = text(r.ort, 80);
  if (hat("adresseQuelle")) d.adresseQuelle = wahl(r.adresseQuelle, ["vorschlag", "hand"] as const);
  if (hat("staatArt")) d.staatArt = wahl(r.staatArt, ["land", "andere"] as const);
  if (hat("staat")) d.staat = wahl(r.staat, STAATEN);
  if (hat("staatText")) d.staatText = text(r.staatText, 60);
  if (hat("beruf")) d.beruf = wahl(r.beruf, Object.keys(BERUF_TEXT) as Beruf[]);
  if (hat("arbeitgeber")) d.arbeitgeber = text(r.arbeitgeber, 120);
  if (hat("seit")) d.seit = wahl(r.seit, Object.keys(SEIT_TEXT) as Seit[]);
  if (hat("branche")) d.branche = text(r.branche, 80);
  if (hat("einkommen")) d.einkommen = text(r.einkommen, 7).replace(/\D/g, "").replace(/^0+/, "").slice(0, 6);
  if (hat("wohnen")) d.wohnen = wahl(r.wohnen, Object.keys(WOHNEN_TEXT) as Wohnen[]);
  if (hat("eintraege")) d.eintraege = wahl(r.eintraege, Object.keys(EINTRAG_TEXT) as Eintraege[]);
  if (hat("paket")) d.paket = (wahl(r.paket, ANTRAG_NEU_PAKET_KEYS) || d.paket) as AntragNeuPaketKey;
  if (hat("limit")) { const n = Number(r.limit); if (Number.isInteger(n) && n > 0 && n <= 100000) d.limit = n; }
  if (hat("zweck") && Array.isArray(r.zweck)) d.zweck = Array.from(new Set(r.zweck.map((z) => wahl(z, ZWECKE)).filter(Boolean))) as Zweck[];
  // Das Limit gehört immer zum Paket: sonst das höchste des Pakets.
  const P = antragNeuPaket(d.paket);
  if (P && !P.limits.includes(d.limit as never)) d.limit = P.limits[P.limits.length - 1];
  return d;
}

export const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

/** „12. März 1968" oder "". */
export function geburtText(d: Pick<AntragNeuDaten, "gt" | "gm" | "gj">): string {
  return d.gt && d.gm && d.gj.length === 4 && Number(d.gm) >= 1 && Number(d.gm) <= 12 ? `${Number(d.gt)}. ${MONATE[Number(d.gm) - 1]} ${d.gj}` : "";
}

/**
 * Gibt es den Tag, und ist der Mensch zwischen 18 und 110?
 * E-IT-G (08.10.2026): eine dünne Hülle um den EINEN Leser
 * (shared/fiaon-geburtsdatum.ts, Kontext „vertrag“) — die Stände bleiben, wie
 * sie waren (antragNeuLuecke und der Server lesen sie). Gespeichert wird nur ein
 * vierstelliges Jahr: Ein zweistelliges („63“) ergänzt die Seite vorher sichtbar.
 */
export function geburtPruefen(d: Pick<AntragNeuDaten, "gt" | "gm" | "gj">, heute: Date = new Date()): "ok" | "fehlt" | "ungueltig" | "jung" | "alt" {
  if (!d.gt || !d.gm || d.gj.length !== 4) return "fehlt";
  const e = geburtsdatumLesen({ tag: d.gt, monat: d.gm, jahr: d.gj }, "vertrag", berlinHeuteIso(heute));
  switch (e.stand) {
    case "ok": return "ok";
    // Ein Datum in der Zukunft hieß schon vorher „jung“ (negatives Alter).
    case "zu_jung": case "zukunft": return "jung";
    case "zu_alt": return "alt";
    // Vor 1900 hieß vorher „alt“ (über 110) — sofern es den Kalendertag gibt; ein Jahr unter 100 „ungültig“.
    case "ungueltig":
      return e.jahr != null && e.jahr >= 100 && e.jahr < 1900 && e.tag != null && e.monat != null && e.tag <= tageImMonat(e.jahr, e.monat)
        ? "alt" : "ungueltig";
    default: return "fehlt";
  }
}

export function emailGueltig(e: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(String(e || "").trim());
}

/** Die Mobilnummer ohne Leerzeichen und ohne führende Null (Vorwahl steht getrennt). */
export function telefonZiffern(t: string): string {
  return String(t || "").replace(/\D/g, "").replace(/^0+/, "");
}

/** Eine Staatsangehörigkeit zum Lesen: „Deutsch", „Türkisch", freie Angabe. */
export function staatAnzeige(d: Pick<AntragNeuDaten, "staat" | "staatText">): string {
  const x = d.staat === "andere" ? d.staatText : d.staat;
  return x ? x.charAt(0).toUpperCase() + x.slice(1) : "";
}

/**
 * Der erste Schritt, in dem noch etwas fehlt — oder null. Dieselbe Regel im
 * Browser (Zurückführen vor Vertrag und Annahme) und im Server (Wand vor der
 * Annahme).
 */
export function antragNeuLuecke(d: AntragNeuDaten, heute: Date = new Date()): AntragNeuSchritt | null {
  if (!d.anrede || !d.vorname.trim() || !d.nachname.trim()) return "name";
  if (!emailGueltig(d.email) || telefonZiffern(d.telefon).length < 8) return "kontakt";
  if (geburtPruefen(d, heute) !== "ok") return "geburt";
  if (!d.strasse.trim() || !d.nr.trim() || !new RegExp(`^\\d{${PLZ_STELLEN[d.land]}}$`).test(d.plz) || !d.ort.trim()
    || !d.staatArt || !d.staat || (d.staat === "andere" && !d.staatText.trim())) return "adresse";
  if (!d.beruf) return "beruf";
  if (BERUF_MIT_ARBEITGEBER.includes(d.beruf as Beruf) && (!d.arbeitgeber.trim() || !d.seit)) return "beruf";
  if (d.beruf === "selbst" && (!d.branche.trim() || !d.seit)) return "beruf";
  if (!einkommenGueltig(d.einkommen) || !d.wohnen) return "einkommen";
  if (!d.eintraege) return "eintraege";
  if (!limitErlaubt(d.paket, d.limit)) return "limit";
  if (!d.zweck.length) return "limit";
  return null;
}

// ── DIE ERKLÄRUNGEN BEI DER ANNAHME (Wortlaut, wie angezeigt und gespeichert) ──
/** Die AGB-Fassung, die der neue Weg annimmt — „26.09.2026". */
export function agbDatum(fassung: string): string {
  const m = String(fassung).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : fassung;
}
/** Dieselbe Fassung ausgeschrieben („26. September 2026") — für den Vertragstext. */
export function agbDatumLang(fassung: string): string {
  const m = String(fassung).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${Number(m[3])}. ${MONATE[Number(m[2]) - 1]} ${m[1]}` : fassung;
}
export const ANTRAG_NEU_HAKEN_GEPRUEFT = "Ich habe Paket, Monatsrate, Laufzeit, Gesamtbetrag und Kündigungsregel in der Bestellübersicht geprüft.";
// ── EIN HAKEN STATT ZWEI (05.10.2026, E-284) ─────────────────────────────────
// Justin: „Optimiere es!" — die Unterschrift-Seite war mit drei Haken, Übersicht
// und Rechtstexten die Seite, auf der die Kunden aufhörten. AGB und „Bestellung
// geprüft" sind jetzt EIN Haken. Gespeichert wird wörtlich dieser Satz (Nachweis
// im Vertrags-PDF); die Seite setzt ihn aus denselben Teilen zusammen.
export const ANTRAG_NEU_HAKEN_KOMBI_VOR = "Ich akzeptiere die";
// E-398 (19.10.2026, live auf Justins „go“; LEXR liest noch): „Monatsentgelt“ statt „Monatsrate“ (AGB-Fassung vom 19.10.2026, CCD2).
export const ANTRAG_NEU_HAKEN_KOMBI_NACH = "und habe Paket, Monatsentgelt, Laufzeit, Gesamtbetrag und Kündigungsregel oben geprüft.";
export function antragNeuHakenKombi(agbDatumText: string): string {
  return `${ANTRAG_NEU_HAKEN_KOMBI_VOR} AGB (Fassung vom ${agbDatumText}) ${ANTRAG_NEU_HAKEN_KOMBI_NACH}`;
}
export const ANTRAG_NEU_SOFORT_TEXT = "Damit wir direkt nach Ihrer Zahlung starten können: Ich verlange ausdrücklich, dass FIAON vor Ablauf der Widerrufsfrist mit den Leistungen beginnt. Mir ist bekannt, dass ich bei einem Widerruf einen angemessenen Betrag für die bis dahin erbrachten Leistungen zahle.";
/** Hinweis nach § 7 Abs. 3 UWG — bei der Erhebung der Adresse (Kontakt) und vor der Annahme. */
export const ANTRAG_NEU_WERBE_HINWEIS =
  "FIAON darf Sie per E-Mail über eigene ähnliche Leistungen informieren. Dem können Sie jederzeit widersprechen, etwa über den Abmeldelink in jeder E-Mail, ohne dass Ihnen dafür andere als die Übermittlungskosten nach den Basistarifen entstehen.";

export const ANTRAG_NEU_SOFORT_OHNE = "Freiwillig. Ohne diesen Haken beginnen wir mit den Leistungen nach Ablauf der Widerrufsfrist; Ihren Kundenbereich öffnen wir trotzdem gleich nach Zahlungseingang.";

// ── DAS KÄSTCHEN „FIAON DARF MICH ANRUFEN, AUCH ARAS“ (22.10.2026, E-408 Scheibe 3) ──
// Justin hat „ja“ gesagt: Der Antrag sammelt schon jetzt die ausdrückliche Telefon-Einwilligung — für später. Heute ruft
// ARAS nur Vertragskunden an; die Werbe-Gesprächsarten bleiben im Code gesperrt (GESPERRTE_SPIELARTEN in
// shared/fiaon-aras.ts, Justin 20.10.2026: „nur Vertragskunden“). Eine gespeicherte Einwilligung allein wählt also nie.
// Recht: Werbeanrufe brauchen eine VORHERIGE AUSDRÜCKLICHE Einwilligung (§ 7 Abs. 2 Nr. 1 UWG), dokumentiert und fünf
// Jahre aufbewahrt (§ 7a UWG); eine KI am Telefon sagt offen, dass sie eine KI ist (KI-VO Art. 50) — der Satz nennt es
// schon hier. Darum: eigenes Kästchen in eigener Zeile (keine Sammel-Zustimmung mit AGB oder Datenschutz), nie
// vorangekreuzt, freiwillig — die Annahme verlangt es nicht.
// EIN Wortlaut für Anzeige UND Nachweis: Die Seite zeigt diese Konstante, der Server speichert genau sie in
// fiaon_telefon_einwilligung (Art „antrag_kaestchen“, server/routes/fiaon-antrag-neu.ts) — und nur, wenn der Browser
// denselben Satz zurückschickt (ein Stand von vor einer Textänderung speichert nichts statt eines anderen Satzes).
// Freigegebener Wortlaut: ändern nur hier, mit derselben Freigabe; der Prüfstand hält ihn buchstabengetreu
// (scripts/pruef-antrag-kaestchen.ts).
export const ANTRAG_NEU_ANRUF_TEXT = "Ja, FIAON darf mich telefonisch zu meinem Antrag und zu passenden FIAON-Angeboten anrufen – auch ARAS, die digitale Mitarbeiterin von FIAON (eine KI). Freiwillig und jederzeit widerrufbar: Ein kurzer Satz am Telefon oder eine Nachricht genügt.";

/** Die Abschriften für die Spalten der Antragszeile (Akte, Listen, Mails lesen sie). */
export const ANTRAG_NEU_BERUF_SPALTE: Record<Beruf, string> = {
  angestellt: "Angestellt", beamt: "Beamter/in", selbst: "Selbstständig", rente: "Rentner/in",
  ausbildung: "Ausbildung/Studium", suchend: "Arbeitsuchend", sonst: "Sonstiges",
};
export const ANTRAG_NEU_WOHNEN_SPALTE: Record<Wohnen, string> = {
  miete: "Zur Miete", eigentum: "Eigentum", familie: "Bei Familie", sonstige: "Sonstiges",
};
