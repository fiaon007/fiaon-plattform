// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DAS PERSÖNLICHE ANGEBOT AUS DEM OFFICE (Register E-578, 17.12.2026)
//
// Justin (Meeting 16.12.2026, „bis spätestens morgen“): „Button für individualisierte Kundenangebote im System umsetzen: damit
// Daniel per Klick einen direkten Angebotslink basierend auf seinen Angaben generieren kann.“ Entschieden: Statt des
// Honorarrechner-Links bekommt der Klient ein persönliches Kapital-Angebot (Fassung C).
// E-584 (Justin 17.12.2026: „Prüfung starten oder so, nicht verbindlich bezahlen — das schreckt ab“), vorher → nachher: Prüfvorbehalt
// (E-540: der Kunde unterschreibt sofort mit „Auftrag zahlungspflichtig erteilen“, Justin nimmt an) → Prüfung VOR dem Auftrag (E-550,
// zweistufig): Stufe 1 „Prüfung starten“ — keine Bestellung, keine Bindung, keine Kosten; Justin gibt im Chefbüro frei; Stufe 2 auf
// derselben Seite: Unterschrift und der Knopf mit „zahlungspflichtig“. Fassung C schließt mit einer Privatperson (Verbrauchervertrag):
// Ein Klick, der bindet, braucht „zahlungspflichtig“ auf dem Knopf (§ 312j Abs. 3 BGB, sonst kein Vertrag) — darum zwei Stufen.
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
import { STAATEN_ZUR_WAHL, STAAT_VORGABE_NAME, staatAngeboten, staatName } from "./fiaon-global-bundesstaaten";
import { kapitalCRahmenEuroCents, type KapitalCParameter, type KapitalCLand } from "./fiaon-global-angebot-kapital-c";
import { KAPITAL_C_ANFRAGE_KNOPF, KAPITAL_C_ANFRAGE_WERKTAGE, kapitalCWerktageSatz } from "./fiaon-global-angebot-kapital-c-anfrage";
import { KAPITAL_KNOPF } from "./fiaon-global-angebot-kapital";

/** So lange gilt ein Angebot aus dem Office (wie der Honorarrechner: sieben Tage). */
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
 * Schalter des Musterangebots vom 16.12.2026 — seit E-584 mit Prüfung VOR dem Auftrag (pruefAnfrage, E-550) statt Prüfvorbehalt:
 * Stufe 1 „Prüfung starten“ (keine Unterschrift, keine Bindung), nach Justins Freigabe Stufe 2 mit Unterschrift auf derselben Seite.
 * Beides in EINEM INSERT (kapitalCAnlegen setzt die Verlauf-Marke). pruefAnfrage verlangt datenVomKunden und schließt pruefVorbehalt
 * aus; die Unterschrift öffnet erst die Freigabe (unterschriftFrei setzt der Server). Daten vom Kunden (E-474: Geburtsdatum und
 * Anschrift trägt er selbst ein), Fast-Track nach Wahl, Kosten leise (E-550), Bürgin-Satz „mit der Annahme“ (E-574), Seiten-Ton
 * „Zusage“ (E-575). Der Regler (E-505) zwischen „von“ und „bis“ im Raster des Vertragsmotors (10.000 US-$), der Stand = „vorgewählt“;
 * Betrag und Erfolgshonorar folgen der Wahl des Kunden. Entscheidung zugesagt in ein bis drei Werktagen (Vorgabe von E-550).
 */
export function officeAngebotParameter(e: OfficeAngebotEingabe, est: Pick<VerkaufEinstellung, "kursUsdJeEur" | "kursDatum" | "buerginAktiv" | "buerginStandAm" | "team" | "selbstMaxUsd">): Partial<KapitalCParameter> {
  // E-584: verkaufAngebotParameter bringt den Honorarrechner-Weg (Prüfvorbehalt E-553 mit freier Unterschrift) mit — der Schlüssel
  // fällt hier ganz weg (pruefVorbehalt kennt nur „true“ oder fehlt), die Unterschrift öffnet erst Justins Freigabe.
  const basis: Partial<KapitalCParameter> = { ...verkaufAngebotParameter(e.gewaehltUsd, est) };
  delete basis.pruefVorbehalt;
  return {
    ...basis,
    bundesstaat: e.bundesstaat,
    unterschriftFrei: false,
    pruefAnfrage: true,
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
// DIE SÄTZE ZUM KOPIEREN — für den Kunden, gesiezt (Daniel schickt den Link selbst; das System mailt nicht)
// ═══════════════════════════════════════════════════════════════════════════
const tagDe = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
/**
 * Der Weg in zwei Sätzen — passt zur Prüfung vor dem Auftrag (E-584): erst „Prüfung starten“, nach unserer Freigabe der Auftrag auf
 * derselben Seite. Ohne Bank-Satz, ohne Angst-Satz; die Frist als Zahlwort (die Wortwand duldet keine Ziffernfrist).
 * Vorher (E-578): „… und erteilen Ihren Auftrag online. Mit unserer Auftragsbestätigung kommt Ihr Vertrag zustande; vorher zahlen Sie nichts.“
 */
export const OFFICE_ANGEBOT_WEG_SATZ = `Auf Ihrer Angebotsseite wählen Sie Ihren Kapitalrahmen, die Laufzeit und den Namen Ihrer Gesellschaft. Mit einem Klick auf „${KAPITAL_C_ANFRAGE_KNOPF}“ prüfen wir Ihre Angaben persönlich — für Sie kostenfrei — und melden uns ${kapitalCWerktageSatz(KAPITAL_C_ANFRAGE_WERKTAGE)}. Nach unserer Freigabe erteilen Sie Ihren Auftrag auf derselben Seite; alles ist dann schon eingetragen.`;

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
      `wie besprochen erhalten Sie hier Ihr persönliches Angebot von FIAON Global:\n${a.link}`,
      OFFICE_ANGEBOT_WEG_SATZ,
      `Ihr Angebot gilt bis zum ${bis}. Bei Fragen bin ich gern für Sie da.`,
      `Viele Grüße\n${gruss}`,
    ].join("\n\n"),
    mailBetreff: `Ihr persönliches Angebot von FIAON Global (${a.ref})`,
    mailText: [
      `${brief},`,
      `vielen Dank für das Gespräch. Wie besprochen erhalten Sie hier Ihr persönliches Angebot:\n${a.link}`,
      OFFICE_ANGEBOT_WEG_SATZ,
      `Ihr Angebot gilt bis zum ${bis}. Dieser Link ist persönlich — bitte leiten Sie ihn nicht weiter. Bei Fragen bin ich gern für Sie da.`,
      `Mit freundlichen Grüßen\n${gruss}`,
    ].join("\n\n"),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE MELDUNG AN JUSTIN — intern, du (nur die Mail, keine Aufgabe: die Aufgabe kommt erst, wenn der Kunde die Prüfung startet)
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
    titel: `Kapital-Angebot ${a.ref} vom Office angelegt (Prüfung vor dem Auftrag): ${name} · ${verkaufUsd(e.vonUsd)} bis ${verkaufUsd(e.bisUsd)}`,
    text: [
      `${agentName} hat im Office (Raum Firmen, Karte ${a.firmaId}) für ${name} ein persönliches Kapital-Angebot angelegt (E-578). Es ist bis ${tagDe(a.gueltigBis)} gültig. An den Kunden ging KEINE Mail — ${agentName} schickt den Link selbst.`,
      `PRÜFUNG VOR DEM AUFTRAG (E-550, seit E-584): ${name} trägt die Angaben ein und klickt „${KAPITAL_C_ANFRAGE_KNOPF}“ — das ist noch KEIN Auftrag, keine Unterschrift, keine Kosten. Dann bekommst du die Aufgabe und die Mail „Zur Prüfung (vor dem Auftrag)“ mit der Einschätzung aus dem Vorgespräch; die Gesprächsperson liest mit. Du entscheidest im Chefbüro › Global-Aufträge › Individualangebote › „Freigeben“ oder „Ablehnen“ — dem Kunden zugesagt sind ein bis drei Werktage, so lange läuft das Angebot nicht ab. Nach „Freigeben“ unterschreibt der Kunde auf derselben Seite („${KAPITAL_KNOPF}“) — damit steht der Vertrag sofort, ohne weitere Annahme.`,
      `Kapitalrahmen zur Wahl: ${verkaufUsd(e.vonUsd)} bis ${verkaufUsd(e.bisUsd)}, vorgewählt ${verkaufUsd(e.gewaehltUsd)} — Erfolgshonorar nach Staffel dort ${verkaufEur(p.erfolgCents)}, erstes Jahr ${verkaufEur(p.erstesJahrCents)} (mit Fast-Track ${verkaufEur(p.erstesJahrMitFastTrackCents)}).`,
      `Bundesstaat: ${e.bundesstaat} · Wohnsitz laut Office: ${land} · Seite im Ton „Zusage“ (E-575), Bürgin-Satz „mit der Annahme“ (E-574), Kosten leise (E-550).`,
      `Kontakt: ${e.anrede ? `${e.anrede} ` : ""}${name} · ${e.email}${e.telefon ? ` · ${e.telefon}` : ""}.`,
      `Nach seiner Unterschrift: Rechnung über ${verkaufEur(VERKAUF_PREISE.gruendungCents)} (Fast-Track wählbar), Erfolgshonorar mit der Eintragung.`,
    ].join("\n\n"),
  };
}
