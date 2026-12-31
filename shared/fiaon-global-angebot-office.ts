// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DAS PERSÖNLICHE ANGEBOT AUS DEM OFFICE (Register E-578, 17.12.2026)
//
// Justin (Meeting 16.12.2026, „bis spätestens morgen“): „Button für individualisierte Kundenangebote im System umsetzen: damit
// Daniel per Klick einen direkten Angebotslink basierend auf seinen Angaben generieren kann.“ Entschieden: Statt des
// Honorarrechner-Links bekommt der Klient ein persönliches Kapital-Angebot (Fassung C).
// E-584 (Justin 17.12.2026: „der Klient macht alles fertig inkl. Unterschrift und schickt es in die Prüfung — wenn wir annehmen, ist der
// Vertrag angenommen, der Klient hat danach nichts mehr zu tun“), vorher → nachher: Prüfvorbehalt mit dem Knopf „Auftrag
// zahlungspflichtig erteilen“ → derselbe Prüfvorbehalt (E-540) ALS UNTERNEHMER (parameter.unternehmer): Knopf „Prüfung starten“,
// Unternehmer-Satz über der Unterschrift und in Ziffer 1 (die Knopf-Pflicht „zahlungspflichtig“, § 312j Abs. 3 BGB, gilt nur bei
// Verbrauchern). Ein Zwischenstand vom Vormittag (zweistufig, E-550) ist damit wieder ersetzt.
//
// Diese Datei ist rein (keine Datenbank, kein Netz) — Server (server/lib/fiaon-global-angebot-office.ts), Office-Seite
// (client/src/pages/agent/firmen-angebot.tsx) und Prüfstand (scripts/pruef-angebot-knopf-e578.ts) lesen dieselben Funktionen:
//   · das Raster des Rahmens (wie der Regler im Honorarrechner: verkaufStopps, Deckel aus der Einstellung),
//   · die Prüfung der Eingabe (Rahmen von/bis/vorgewählt, Bundesstaat, Kontakt aus der Karte),
//   · die Parameter für kapitalCAnlegen — dieselben Schalter wie das Musterangebot vom 16.12.2026 (E-574/E-575),
//   · die Sätze zum Kopieren für den Kunden (WhatsApp und Mail, gesiezt) und die Meldung an Justin (intern, du).
//
// WORTGRENZEN der Kundensätze (wie der Honorarrechner, E-510, und Justin 01.12.2026 „keine Angst-Sätze“): kein „bis zu“, nie
// „garantiert“, kein „Festpreis“, kein „unverbindlich“, keine „Zusage“-Verneinung, kein Satz, dass eine Bank oder ein Institut
// entscheidet. Kein Kundendatum im Code — Namen, Adressen und Nummern kommen nur aus der Karte (das Repo ist öffentlich).
// ═══════════════════════════════════════════════════════════════════════════
import {
  VERKAUF_RAHMEN, VERKAUF_PREISE, VERKAUF_GUELTIG_TAGE, verkaufStopps, verkaufAngebotParameter, verkaufPreis, verkaufEur, verkaufUsd,
  type VerkaufEinstellung,
} from "./fiaon-global-verkauf";
import { vertragsNamePruefen } from "./fiaon-namen-titel";
import { STAATEN_ZUR_WAHL, STAAT_VORGABE_NAME, staatAngeboten, staatName } from "./fiaon-global-bundesstaaten";
import { kapitalCRahmenEuroCents, KAPITAL_C_BINDUNG_TAGE, KAPITAL_C_UNTERNEHMER, KAPITAL_C_ERGEBNIS_ZEIT, type KapitalCParameter, type KapitalCLand } from "./fiaon-global-angebot-kapital-c";

/** So lange gilt ein Angebot aus dem Office (wie die Prüfungsseite aus der Anfrage: 28 Tage, E-683). */
export const OFFICE_ANGEBOT_GUELTIG_TAGE = VERKAUF_GUELTIG_TAGE;
/** Wer im Verlauf des Angebots und in „erstellt von“ steht. */
export const officeAngebotWer = (name: string): string => `Office · ${String(name || "").trim() || "Mitarbeiter"}`;
/** Die drei Bundesstaaten zur Wahl (E-465), Delaware zuerst als Vorgabe. */
export const OFFICE_ANGEBOT_STAATEN: readonly string[] = STAATEN_ZUR_WAHL.map((s) => s.name);
export const OFFICE_ANGEBOT_STAAT_VORGABE = STAAT_VORGABE_NAME;
export const OFFICE_ANGEBOT_LAENDER: readonly { kz: KapitalCLand; name: string }[] = [
  { kz: "DE", name: "Deutschland" }, { kz: "AT", name: "Österreich" }, { kz: "CH", name: "Schweiz" },
];

// ═══════════════════════════════════════════════════════════════════════════
// DER RAHMEN — dasselbe Raster wie der Regler im Honorarrechner
// ═══════════════════════════════════════════════════════════════════════════
/**
 * Der höchste Rahmen im Office: wie verkaufAngebotParameter (Deckel der Einstellung, höchstens selbstMaxUsd = 950.000 US-$).
 * Ab 1 Mio. US-$ gilt Justins Regel „persönlich in Miami“ — dafür legt Justin selbst an.
 */
export function officeAngebotMaxUsd(selbstMaxUsd: number): number {
  const m = Number.isFinite(selbstMaxUsd) ? Math.round(selbstMaxUsd) : VERKAUF_RAHMEN.selbstMaxUsd;
  return Math.min(VERKAUF_RAHMEN.selbstMaxUsd, Math.max(VERKAUF_RAHMEN.minUsd + VERKAUF_RAHMEN.schrittUsd, m));
}
/** Die Rasterpunkte: 10.000er bis 250.000, darüber 50.000er, bis zum Deckel (verkaufStopps ohne die Million). */
export function officeAngebotStopps(maxUsd: number): number[] {
  return verkaufStopps().filter((u) => u <= maxUsd);
}
/** Was das Formular anfangs zeigt — immer auf dem Raster. */
export function officeAngebotVorschlag(maxUsd: number): { vonUsd: number; bisUsd: number; gewaehltUsd: number } {
  const s = officeAngebotStopps(maxUsd);
  const nahe = (usd: number) => s.reduce((best, x) => (Math.abs(x - usd) < Math.abs(best - usd) ? x : best), s[0]);
  const vonUsd = nahe(100_000);
  const bisUsd = Math.max(nahe(300_000), s[Math.min(s.length - 1, s.indexOf(vonUsd) + 1)]);
  const gewaehltUsd = Math.min(bisUsd, Math.max(vonUsd, nahe(VERKAUF_RAHMEN.startUsd)));
  return { vonUsd, bisUsd, gewaehltUsd };
}
/** Zur Info im Formular: der Rahmen in Euro (so steht er im Vertrag) und das Erfolgshonorar nach Staffel (E-505). */
export function officeAngebotEuro(usd: number, kursUsdJeEur: number): { rahmenEur: string; erfolgEur: string } {
  return { rahmenEur: verkaufEur(kapitalCRahmenEuroCents(usd, kursUsdJeEur)), erfolgEur: verkaufEur(verkaufPreis(usd, kursUsdJeEur).erfolgCents) };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE EINGABE (rein — Server und Prüfstand). Fehlersätze im Du (sie stehen im Office).
// ═══════════════════════════════════════════════════════════════════════════
export interface OfficeAngebotEingabe {
  vonUsd: number;
  bisUsd: number;
  gewaehltUsd: number;
  bundesstaat: string;
  anrede: "Herr" | "Frau" | "";
  vorname: string;
  nachname: string;
  email: string;
  telefon: string;
  land: KapitalCLand;
}
export type OfficeAngebotFeld = "rahmen" | "bundesstaat" | "vorname" | "nachname" | "email" | "telefon" | "land";

const sauber = (v: unknown, max: number) => String(v ?? "").normalize("NFKC").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
// Dieselben Grenzen wie der Honorarrechner (verkaufEingabeLesen): lateinische Buchstaben mit Akzenten, Leerzeichen, Punkt, Apostroph,
// Bindestrich — so steht der Name im Vertrag. Ohne das Regex-Flag „u“ (das Ziel der Übersetzung kennt es nicht).
const BUCHSTABE = "A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u024F\\u1E00-\\u1EFF";
const NAME = new RegExp(`^[${BUCHSTABE}][${BUCHSTABE} .'’-]{0,78}$`);
const MAIL = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[A-Za-z]{2,}$/;

export function officeAngebotEingabeLesen(roh: any, maxUsd: number): { ok: true; eingabe: OfficeAngebotEingabe } | { ok: false; feld: OfficeAngebotFeld; error: string } {
  const nein = (feld: OfficeAngebotFeld, error: string) => ({ ok: false as const, feld, error });
  const stopps = officeAngebotStopps(maxUsd);
  const zahl = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && /^\d+$/.test(v.trim()) ? Number(v.trim()) : Number.NaN);
  const vonUsd = zahl(roh?.vonUsd); const bisUsd = zahl(roh?.bisUsd); const gewaehltUsd = zahl(roh?.gewaehltUsd);
  if (![vonUsd, bisUsd, gewaehltUsd].every((u) => stopps.includes(u))) {
    return nein("rahmen", `Bitte „von“, „bis“ und „vorgewählt“ aus der Liste wählen (${verkaufUsd(stopps[0])} bis ${verkaufUsd(stopps[stopps.length - 1])}; ab 1 Mio. US-$ legt Justin persönlich an).`);
  }
  if (!(vonUsd < bisUsd)) return nein("rahmen", "„Von“ muss kleiner sein als „bis“ — der Kunde wählt auf seiner Seite dazwischen.");
  if (gewaehltUsd < vonUsd || gewaehltUsd > bisUsd) return nein("rahmen", "„Vorgewählt“ muss zwischen „von“ und „bis“ liegen.");
  const staatRoh = sauber(roh?.bundesstaat, 40);
  if (staatRoh && !staatAngeboten(staatRoh)) return nein("bundesstaat", `Bundesstaat: ${OFFICE_ANGEBOT_STAATEN.join(", ")}.`);
  const bundesstaat = staatRoh ? staatName(staatRoh) : OFFICE_ANGEBOT_STAAT_VORGABE;
  const anrede = ["Herr", "Frau"].includes(String(roh?.anrede)) ? (String(roh.anrede) as "Herr" | "Frau") : "";
  const vorname = sauber(roh?.vorname, 80); const nachname = sauber(roh?.nachname, 80);
  if (!NAME.test(vorname)) return nein("vorname", "Bitte den Vornamen eintragen (so, wie er im Vertrag stehen soll).");
  if (!NAME.test(nachname)) return nein("nachname", "Bitte den Nachnamen eintragen.");
  const nurTitel = vertragsNamePruefen({ vorname, nachname }).nurTitel;
  if (nurTitel) return nein(nurTitel, `Hier steht nur ein Titel. Bitte den ${nurTitel === "vorname" ? "Vornamen" : "Nachnamen"} eintragen, wie er im Reisepass steht.`);
  const email = sauber(roh?.email, 160).toLowerCase();
  if (!MAIL.test(email)) return nein("email", "Bitte eine gültige E-Mail-Adresse eintragen — an ihr hängt das Angebot.");
  const telefon = sauber(roh?.telefon, 40);
  if (telefon && (telefon.replace(/\D/g, "").length < 7 || !/^[+0-9 ()/.-]+$/.test(telefon))) return nein("telefon", "Die Telefonnummer sieht nicht richtig aus — bitte prüfen oder leer lassen.");
  const land = String(roh?.land ?? "").toUpperCase();
  if (!OFFICE_ANGEBOT_LAENDER.some((l) => l.kz === land)) {
    return nein("land", "Bitte den Wohnsitz wählen: Deutschland, Österreich oder die Schweiz. Ein anderes Land: Justin legt das Angebot persönlich an.");
  }
  return { ok: true, eingabe: { vonUsd, bisUsd, gewaehltUsd, bundesstaat, anrede, vorname, nachname, email, telefon, land: land as KapitalCLand } };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE PARAMETER — was der Server an kapitalCAnlegen gibt
// ═══════════════════════════════════════════════════════════════════════════
/**
 * Preise, Kurs, Bürgin-Stand, Team und Ansprechpartner wie der Honorarrechner (verkaufAngebotParameter aus der Einstellung). Dazu die
 * Schalter des Musterangebots vom 16.12.2026: Prüfvorbehalt (E-540) mit freier Unterschrift — beides in EINEM INSERT (kapitalCAnlegen):
 * Der Klient füllt alles aus, unterschreibt und klickt „Prüfung starten“ (E-584, als Unternehmer); Justin nimmt im Chefbüro an — damit
 * ist der Vertrag geschlossen, der Klient tut danach nichts mehr. Daten vom Kunden (E-474: Geburtsdatum und Anschrift trägt er selbst
 * ein), Fast-Track nach Wahl, Kosten leise (E-550), Bürgin-Satz „mit der Annahme“ (E-574), Seiten-Ton „Zusage“ (E-575). Der Regler
 * (E-505) zwischen „von“ und „bis“ im Raster des Vertragsmotors (10.000 US-$), der Stand = „vorgewählt“; Betrag und Erfolgshonorar
 * folgen der Wahl des Kunden. Nie die Prüfung VOR dem Auftrag (pruefAnfrage schlösse sich aus).
 */
export function officeAngebotParameter(e: OfficeAngebotEingabe, est: Pick<VerkaufEinstellung, "kursUsdJeEur" | "kursDatum" | "buerginAktiv" | "buerginStandAm" | "team" | "selbstMaxUsd">): Partial<KapitalCParameter> {
  return {
    ...verkaufAngebotParameter(e.gewaehltUsd, est),
    bundesstaat: e.bundesstaat,
    unterschriftFrei: true,
    pruefVorbehalt: true,
    unternehmer: true,
    datenVomKunden: true,
    fastTrackWahl: true,
    kostenLeise: true,
    buerginMitAnnahme: true,
    tonZusage: true,
    rahmenWahl: { minUsd: e.vonUsd, maxUsd: e.bisUsd, schrittUsd: VERKAUF_RAHMEN.schrittUsd, gewaehltUsd: e.gewaehltUsd, staffel: "E-505" },
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// AUS DER KARTE — Vorschläge für das Formular (rein, die Seite nutzt sie)
// ═══════════════════════════════════════════════════════════════════════════
/** „Max Muster“ → Vorname „Max“, Nachname „Muster“ (der letzte Teil ist der Nachname). Daniel prüft im Formular. */
export function officeAngebotNameTeilen(roh: unknown): { vorname: string; nachname: string } {
  const teile = sauber(roh, 160).split(" ").filter(Boolean);
  if (!teile.length) return { vorname: "", nachname: "" };
  if (teile.length === 1) return { vorname: "", nachname: teile[0] };
  return { vorname: teile.slice(0, -1).join(" "), nachname: teile[teile.length - 1] };
}
/** Das Land der Karte (Anfrage → Vorwahl → Mail-Endung, infoMailKartenLand) als Wohnsitz — nur DE, AT, CH; sonst leer (Daniel fragt). */
export function officeAngebotLandAusKarte(land: unknown): KapitalCLand | "" {
  const l = String(land ?? "").toUpperCase();
  return l === "DE" || l === "AT" || l === "CH" ? l : "";
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE SÄTZE FÜR DEN KUNDEN — gesiezt. E-597 (Meeting 18.12.2026, Justin): „Es ist kein Angebot, sondern die Prüfung für sein bestehendes
// Vorhaben — ein Angebot hört sich nach Verkauf an.“ „ALLES muss sich exklusiver anfühlen, automatisierter, besser dargestellt.“
// Vorher (E-578): „Ihr persönliches Angebot von FIAON Global“, Sätze nur zum Kopieren, das System mailte nicht. Nachher: „Ihr Vorhaben zur
// Prüfung“, die Mail geht mit EINEM Knopf aus dem Office (officePruefMail → server officeAngebotMailSenden), WhatsApp/Mail-Text bleiben
// als Zweitweg zum Kopieren. Das Ergebnis: Justins Wort (18.12.2026) „meist innerhalb von Stunden, ansonsten 1–3 Werktage“.
// ═══════════════════════════════════════════════════════════════════════════
const tagDe = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
/**
 * Der Weg in zwei Sätzen (E-584/E-597): alles wählen, unterschreiben, „Prüfung starten“ — fällt die Prüfung positiv aus, nehmen wir an, und
 * der Vertrag steht. Ohne Bank-Satz, ohne Angst-Satz, ohne „zahlungspflichtig“. Vorher (E-584): „Auf Ihrer Angebotsseite … Nehmen wir Ihren
 * Auftrag an, kommt Ihr Vertrag zustande — Sie müssen dann nichts weiter tun, und vorher zahlen Sie nichts.“
 */
export const OFFICE_ANGEBOT_WEG_SATZ = `Auf Ihrer Prüfungsseite wählen Sie Ihren Kapitalrahmen, die Laufzeit und den Namen Ihrer Gesellschaft, unterschreiben online und klicken auf „${KAPITAL_C_UNTERNEHMER.knopf}“. Fällt die Prüfung positiv aus, nehmen wir Ihren Auftrag an — damit steht Ihr Vertrag, Sie müssen nichts weiter tun, und vorher zahlen Sie nichts.`;
/** E-597: wann das Ergebnis kommt — „ich“ (Mail/WhatsApp der Gesprächsperson) oder neutral (Seite, Eingangsmail). */
export function pruefErgebnisSatz(wer: "ich" | "ansprech"): string {
  return `Ihr Ergebnis erhalten Sie ${KAPITAL_C_ERGEBNIS_ZEIT} — persönlich von ${wer === "ich" ? "mir" : "Ihrem Ansprechpartner"}.`;
}
/** E-597: der Satz zur Compliance (Spannung, Vorrang) — Mail und WhatsApp der Gesprächsperson. */
export const PRUEF_COMPLIANCE_SATZ = "Danach gebe ich Ihr Vorhaben mit Vorrang an unsere Compliance; sie prüft es gemeinsam mit unserer Geschäftsführung.";

export interface OfficeAngebotKopie { whatsapp: string; mailBetreff: string; mailText: string }
export function officeAngebotKopie(
  k: { anrede: "Herr" | "Frau" | ""; vorname: string; nachname: string },
  a: { ref: string; link: string; gueltigBis: string },
  absender: string,
): OfficeAngebotKopie {
  const nach = String(k.nachname || "").trim();
  const name = `${String(k.vorname || "").trim()} ${nach}`.trim();
  const kurz = k.anrede && nach ? `${k.anrede} ${nach}` : name;
  const brief = k.anrede === "Herr" && nach ? `Sehr geehrter Herr ${nach}` : k.anrede === "Frau" && nach ? `Sehr geehrte Frau ${nach}` : `Guten Tag ${name}`;
  const wer = String(absender || "").trim();
  const gruss = [wer, "FIAON Global"].filter(Boolean).join("\n");
  const bis = tagDe(a.gueltigBis);
  return {
    whatsapp: [
      `Guten Tag ${kurz},`,
      `vielen Dank für unser Telefonat! Wie besprochen hier Ihre persönliche Prüfungsseite:\n${a.link}`,
      OFFICE_ANGEBOT_WEG_SATZ,
      `${PRUEF_COMPLIANCE_SATZ} ${pruefErgebnisSatz("ich")}`,
      `Ihre Seite ist bis zum ${bis} für Sie reserviert. Bei Fragen bin ich jederzeit gern für Sie da.`,
      `Viele Grüße\n${gruss}`,
    ].join("\n\n"),
    mailBetreff: `Ihr Vorhaben zur Prüfung — FIAON Global (${a.ref})`,
    mailText: [
      `${brief},`,
      `vielen Dank für unser Telefonat. Wie besprochen erhalten Sie hier Ihre persönliche Prüfungsseite — mit allem, was wir besprochen haben, schwarz auf weiß:\n${a.link}`,
      OFFICE_ANGEBOT_WEG_SATZ,
      `${PRUEF_COMPLIANCE_SATZ} ${pruefErgebnisSatz("ich")}`,
      `Ihre Seite ist bis zum ${bis} für Sie reserviert. Dieser Link ist persönlich — bitte leiten Sie ihn nicht weiter. Bei Fragen bin ich jederzeit gern für Sie da.`,
      `Mit freundlichen Grüßen\n${gruss}`,
    ].join("\n\n"),
  };
}

/**
 * E-597: DIE PRÜF-MAIL — mit einem Knopf aus dem Office (Raum Firmen › Karte › „Per E-Mail senden“). Rein: Betreff, Vorzeile, Titel,
 * Absätze, Eckdaten-Kasten, Knopf, Fußnote und Unterschrift (Text). Gebaut wird sie im Mail-Gerüst (FIAON Global, edel) und geht über
 * welcome@ mit dem Namen der Gesprächsperson als Absender; Antworten gehen an sie (server: officeAngebotMailSenden).
 */
export interface OfficePruefMail {
  betreff: string; preheader: string; titel: string; absaetze: string[]; daten: { label: string; wert: string }[];
  knopf: string; fussnote: string; signaturText: string; text: string;
}
export function officePruefMail(
  k: { anrede: "Herr" | "Frau" | ""; vorname: string; nachname: string },
  a: { ref: string; link: string; gueltigBis: string; rahmen: { vonUsd: number; bisUsd: number; gewaehltUsd: number } | null; bundesstaat: string },
  absender: { name: string; rolle: string | null; telefon: string },
): OfficePruefMail {
  const nach = String(k.nachname || "").trim();
  const name = `${String(k.vorname || "").trim()} ${nach}`.trim();
  const brief = k.anrede === "Herr" && nach ? `Sehr geehrter Herr ${nach}` : k.anrede === "Frau" && nach ? `Sehr geehrte Frau ${nach}` : `Guten Tag ${name}`;
  const wer = String(absender.name || "").trim() || "Ihr Ansprechpartner";
  const bis = tagDe(a.gueltigBis);
  const absaetze = [
    `${brief}, vielen Dank für unser Telefonat. Wie besprochen erhalten Sie hier Ihre persönliche Prüfungsseite — mit allem, was wir besprochen haben, schwarz auf weiß.`,
    OFFICE_ANGEBOT_WEG_SATZ,
    `${PRUEF_COMPLIANCE_SATZ} ${pruefErgebnisSatz("ich")}`,
    `Bei Fragen antworten Sie einfach auf diese E-Mail — telefonisch erreichen Sie uns unter ${absender.telefon}.`,
  ];
  const daten = [
    ...(a.rahmen ? [
      { label: "Ihr Kapitalrahmen zur Wahl", wert: `${verkaufUsd(a.rahmen.vonUsd)} bis ${verkaufUsd(a.rahmen.bisUsd)}` },
      { label: "Vorgewählt", wert: verkaufUsd(a.rahmen.gewaehltUsd) },
    ] : []),
    ...(a.bundesstaat ? [{ label: "Ihre US-Gesellschaft", wert: `in ${a.bundesstaat}` }] : []),
    { label: "Ihr Ansprechpartner", wert: absender.rolle ? `${wer} · ${absender.rolle}` : wer },
    { label: "Für Sie reserviert bis", wert: bis },
  ];
  const signaturText = [wer, absender.rolle, `FIAON Global · ${absender.telefon}`].filter(Boolean).join("\n");
  const knopf = "Zu Ihrer Prüfungsseite";
  const fussnote = "Dieser Link ist persönlich und nur für Sie bestimmt — bitte leiten Sie ihn nicht weiter.";
  const text = [
    ...absaetze,
    daten.map((d) => `${d.label}: ${d.wert}`).join("\n"),
    `${knopf}: ${a.link}`,
    fussnote,
    `Herzliche Grüße\n${signaturText}`,
  ].join("\n\n");
  return {
    betreff: `Ihr Vorhaben zur Prüfung — FIAON Global (${a.ref})`,
    preheader: "Wie besprochen: Ihre persönliche Prüfungsseite — Ihr Ergebnis meist schon innerhalb weniger Stunden.",
    titel: "Ihr Vorhaben zur Prüfung",
    absaetze, daten, knopf, fussnote, signaturText, text,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE MELDUNG AN JUSTIN — intern, du (nur die Mail, keine Aufgabe: die Aufgabe kommt, wenn der Kunde unterschreibt und „Prüfung starten“ klickt)
// ═══════════════════════════════════════════════════════════════════════════
export function officeAngebotMeldung(
  e: OfficeAngebotEingabe,
  a: { ref: string; gueltigBis: string; firmaId: number },
  agentName: string,
  kursUsdJeEur: number,
): { titel: string; text: string } {
  const name = `${e.vorname} ${e.nachname}`.trim();
  const p = verkaufPreis(e.gewaehltUsd, kursUsdJeEur);
  const land = OFFICE_ANGEBOT_LAENDER.find((l) => l.kz === e.land)?.name ?? e.land;
  return {
    titel: `Kapital-Angebot ${a.ref} vom Office angelegt (Prüfvorbehalt, „${KAPITAL_C_UNTERNEHMER.knopf}“): ${name} · ${verkaufUsd(e.vonUsd)} bis ${verkaufUsd(e.bisUsd)}`,
    text: [
      `${agentName} hat im Office (Raum Firmen, Karte ${a.firmaId}) für ${name} ein persönliches Kapital-Angebot angelegt (E-578). Es ist bis ${tagDe(a.gueltigBis)} gültig; die Unterschrift ist frei. Beim Anlegen ging KEINE Mail an den Kunden — ${agentName} schickt ihm die Prüf-Mail mit dem Knopf „Per E-Mail senden“ (E-597) oder den Link selbst.`,
      `PRÜFVORBEHALT (E-540, als Unternehmer seit E-584): ${name} füllt alles aus, unterschreibt und klickt „${KAPITAL_C_UNTERNEHMER.knopf}“ — dann steht der Auftrag auf „eingereicht“, ohne Rechnung und ohne Akte, und wartet auf deine Annahme. Du bekommst die Mail „Zur Prüfung“ mit der Einschätzung aus dem Vorgespräch; die Gesprächsperson liest mit. Du nimmst binnen ${KAPITAL_C_BINDUNG_TAGE} Tagen ab der Unterschrift an (Chefbüro › Global-Aufträge › Individualangebote › „Auftrag annehmen“) — damit ist der Vertrag geschlossen, der Kunde tut nichts mehr. Ohne Entscheidung verfällt der Auftrag, und der Kunde bekommt eine höfliche Mail.`,
      `Kapitalrahmen zur Wahl: ${verkaufUsd(e.vonUsd)} bis ${verkaufUsd(e.bisUsd)}, vorgewählt ${verkaufUsd(e.gewaehltUsd)} — Erfolgshonorar nach Staffel dort ${verkaufEur(p.erfolgCents)}, erstes Jahr ${verkaufEur(p.erstesJahrCents)} (mit Fast-Track ${verkaufEur(p.erstesJahrMitFastTrackCents)}).`,
      `Bundesstaat: ${e.bundesstaat} · Wohnsitz laut Office: ${land} · Seite im Ton „Zusage“ (E-575), Bürgin-Satz „mit der Annahme“ (E-574), Kosten leise (E-550).`,
      `Kontakt: ${e.anrede ? `${e.anrede} ` : ""}${name} · ${e.email}${e.telefon ? ` · ${e.telefon}` : ""}.`,
      `Nach deiner Annahme: Rechnung über ${verkaufEur(VERKAUF_PREISE.gruendungCents)} (Fast-Track wählbar), Erfolgshonorar mit der Ausstellung der Bürgschaft.`,
    ].join("\n\n"),
  };
}
