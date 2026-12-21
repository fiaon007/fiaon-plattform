// ═══════════════════════════════════════════════════════════════════════════
// DER PAKETKATALOG — EINE Quelle für Preise
//
// ── WARUM DIESE DATEI ENTSTANDEN IST ───────────────────────────────────────
// Es gab zwei Preislisten, und sie widersprachen sich:
//
//   server/routes/fiaon-antrag.ts   ultra 79,99   highend 99,99
//   server/lib/fiaon-abo-pflicht.ts ultra 99,99   highend 79,99
//
// Die erste bestimmte, was ein Kunde beim Kauf zahlt. Die zweite bestimmte,
// was ihm als Monatsrate in Rechnung gestellt wurde. Ein Ultra-Kunde kaufte
// also für 79,99 € und bekam Rechnungen über 99,99 €.
//
// Gemessen am 16.08.2026: 40 offene Ultra-Bestellungen standen auf 99,99 €,
// 124 offene High-End-Bestellungen auf 79,99 €. Bei den offenen Raten: 18
// Ultra über 99,99 € und 33 High End über 79,99 €.
//
// Die Entscheidung des Betreibers (16.08.2026): **Ultra 79,99 €, High End
// 99,99 €.** Der Kommentar in fiaon-abo-pflicht.ts behauptete das Gegenteil
// und berief sich auf eine Häufigkeitsauszählung des Kontoauszugs — die zählt
// aber nur, welche BETRÄGE vorkommen, nicht, zu welchem Paket sie gehören.
// Eine Häufigkeit ist keine Zuordnung.
//
// ── REGEL ──────────────────────────────────────────────────────────────────
// Kein Betrag steht mehr irgendwo sonst im Quelltext. Wer einen Paketpreis
// braucht, holt ihn hier. In `shared/`, weil ihn Server und Oberfläche
// gleichermaßen brauchen — und weil zwei Kopien genau das Problem waren.
// ═══════════════════════════════════════════════════════════════════════════
import { GLOBAL_ZUSATZ, zusatzZeitraumText } from "./fiaon-global-zusatz";

export interface Paket {
  /** Der Schlüssel in `fiaon_applications.pack_key`. */
  key: string;
  /** Wie es dem Kunden gegenüber heißt. */
  label: string;
  /**
   * Der Preis in CENT. Ganzzahlig, damit nichts gerundet wird.
   * Bei `abo: true` ist es der MONATSPREIS, bei `abo: false` der EINMALPREIS.
   */
  preisCents: number;
  /**
   * Privatkunde, Geschäftskunde der alten Bonitätslinie oder FIAON Global
   * (17.09.2026, E-188: die US-Struktur für Unternehmen — sie ersetzt die
   * Business-Abos im Verkauf).
   */
  art: "privat" | "business" | "global";
  /** Ist das ein Abonnement? Die Bonitätsauskunft und FIAON Global sind es nicht. */
  abo: boolean;
  /**
   * Wird nicht mehr verkauft. Der Eintrag bleibt, weil Bestandskunden ihn in
   * `pack_key` tragen und ihre Raten weiter den Katalogpreis brauchen. Keine
   * Preisliste, kein Auswahlfeld und kein Antrag bietet ihn mehr an.
   */
  eingestellt?: boolean;
  /**
   * Ein Zusatzprodukt, kein Paket (24.09.2026, E-240): die Bonitätsauskunft in
   * ihren vier Preisen. Auswahllisten für Pakete lassen solche Einträge weg.
   */
  zusatz?: "auskunft";
  /**
   * Individualangebot (01.10.2026, E-268): Der Preis steht NICHT im Katalog,
   * sondern im angenommenen Angebotsteil (fiaon_global_angebot_teile.betrag_cents).
   * `preisCents` ist dann 0 und darf nirgends als Preis gelesen werden — wer einen
   * Betrag braucht, nimmt `amount_due` der Bestellzeile (geschrieben aus dem Teil).
   * Solche Einträge stehen in keiner Preisliste, keiner Auswahl und keiner Abschrift
   * (fiaon_paketpreise verlangt preis_cents > 0).
   */
  preisJeAngebot?: true;
  /**
   * Eigener Rechnungstext (08.10.2026, E-314): Beschreibung hinter dem Paketnamen und Zeitraum. Ohne das Feld schreibt die
   * Rechnung wie bisher „monatlicher Zugang …“ (Privat) bzw. „Aufbau einer US-Unternehmensstruktur …“ (Global).
   */
  rechnung?: { beschreibung: string; zeitraum: string };
  /**
   * Zahlungsseite im Global-CI (09.10.2026, E-317): Die Seite /zahlung/<Zweck> spricht wie bei einem Global-Auftrag (Global-CI,
   * „Rechnung überweisen“, kein „Konto aktivieren“, kein Terminangebot) — für Einzelrechnungen aus FIAON Global, die selbst kein
   * Global-Paket sind (sonst Global-Start nach der Zahlung).
   */
  zahlungsseite?: "global";
  /**
   * Zusatzdienst von FIAON Global (22.10.2026, Scheibe 1 „Ihr US-Büro“): eine Zeile, die der Kunde im Portal per Klick
   * dazubucht. Preis, Texte und Abrechnungsart stehen in shared/fiaon-global-zusatz.ts (GLOBAL_ZUSATZ) — von dort entstehen
   * diese Einträge. Nie ein Global-Start nach der Zahlung (globalNachZahlung zweigt vorher ab), nie in einer Auswahl.
   */
  globalZusatz?: true;
}

export const PAKETE: Paket[] = [
  { key: "start",               label: "FIAON Start",               preisCents:   799, art: "privat",   abo: true },
  { key: "pro",                 label: "FIAON Pro (Standard)",      preisCents:  5999, art: "privat",   abo: true },
  { key: "ultra",               label: "FIAON Ultra",               preisCents:  7999, art: "privat",   abo: true },
  { key: "highend",             label: "FIAON High-End",            preisCents:  9999, art: "privat",   abo: true },
  // ── EINGESTELLT (17.09.2026, E-188) ──────────────────────────────────────
  // Die vier Business-Abos werden nicht mehr verkauft: /business ist seit
  // E-188 FIAON Global. Sie bleiben hier, damit die Raten der Bestandskunden
  // ihren Preis behalten.
  { key: "business_starter",    label: "FIAON Business Starter",    preisCents:  4999, art: "business", abo: true, eingestellt: true },
  { key: "business_pro",        label: "FIAON Business Pro",        preisCents:  9999, art: "business", abo: true, eingestellt: true },
  { key: "business_ultra",      label: "FIAON Business Ultra",      preisCents: 14999, art: "business", abo: true, eingestellt: true },
  { key: "business_enterprise", label: "FIAON Business Enterprise", preisCents: 24999, art: "business", abo: true, eingestellt: true },
  // ── KEIN ABO ─────────────────────────────────────────────────────────────
  // Die Bonitätsauskunft ist ein Einmalkauf. Sie steht hier, damit sie einen
  // Preis hat — und mit `abo: false`, damit sie NIE eine Rate erzeugt.
  { key: "schufa",              label: "FIAON-Bonitätsauswertung",  preisCents:  7400, art: "privat",   abo: false, zusatz: "auskunft" },
  // ── DIE AUSKUNFT IN VIER PREISEN (24.09.2026, E-240) ─────────────────────
  // Justin: „ohne ABO 149 € mit ABO 74 € … für Unternehmen 349 € ohne ABO und
  // 199 € mit ABO". „schufa" oben bleibt der Privatpreis mit Abo (Altbestand).
  // Welcher Preis gilt, entscheidet NUR der Server (fiaon-auskunft.ts,
  // auskunftPreis): bezahltes, laufendes Paket → „mit Abo". Preise und
  // Leistung stehen in shared/fiaon-auskunft.ts.
  { key: "auskunft_privat",     label: "FIAON-Bonitätsauswertung (einzeln)",  preisCents: 14900, art: "privat",   abo: false, zusatz: "auskunft" },
  { key: "auskunft_firma",      label: "Firmen-Bonitätsauskunft (einzeln)",   preisCents: 34900, art: "business", abo: false, zusatz: "auskunft" },
  { key: "auskunft_firma_abo",  label: "Firmen-Bonitätsauskunft (Kundenpreis)", preisCents: 19900, art: "business", abo: false, zusatz: "auskunft" },
  // ── FIAON GLOBAL (17.09.2026, E-188) — EINMALPREISE, KEIN ABO ────────────
  // Justin: „3 Pakete und 1 VIP Paket — die Preise so wie sie sind sind gut."
  // Was ein Paket enthält, steht in shared/fiaon-global.ts. `abo: false` ist
  // hier lebenswichtig: Ein Global-Paket darf NIE zwölf Monatsraten erzeugen.
  // Der Abo-Motor fragt deshalb `istAboPaket()` und nicht mehr das Wort
  // „schufa" (siehe fiaon-abo.ts).
  { key: "global_struktur",     label: "FIAON Global Struktur",     preisCents:  249900, art: "global", abo: false },
  { key: "global_banking",      label: "FIAON Global Banking",      preisCents:  499900, art: "global", abo: false },
  { key: "global_kapital",      label: "FIAON Global Kapital",      preisCents:  699900, art: "global", abo: false },
  { key: "global_vip",          label: "FIAON Global VIP",          preisCents: 3599900, art: "global", abo: false },
  // ── INDIVIDUALANGEBOT (01.10.2026, E-268) ────────────────────────────────
  // Justin: „Ja ich erlaube dir alles, umsetzen bitte" — ein Angebot in Teilen
  // (erster Anwendungsfall: Gründung 4.650 € sofort, Kapital-Begleitung 6.850 €
  // erst beim Meilenstein). Jeder Teil ist eine ganz normale Bestellzeile mit
  // diesem Schlüssel — so laufen Zahlungsseite, Buchung, Rechnung, Provision und
  // alle Global-Ausschlüsse (kein Abo, keine Privatkunden-Mail, Mara über
  // LIKE 'global%') unverändert mit. `eingestellt`: nie in einer Auswahl;
  // `preisJeAngebot`: der Betrag kommt aus dem Angebotsteil (server/lib/fiaon-global-angebot.ts).
  { key: "global_individuell",  label: "FIAON Global – Individualangebot", preisCents: 0, art: "global", abo: false, eingestellt: true, preisJeAngebot: true },
  // ── EINZELRECHNUNG FÜR BESTANDSKUNDEN (08.10.2026, E-314) ────────────────
  // Justin: „die 169,70 € als Rechnung anlegen, so wie er es bezahlt hat“ — das Unterlagen-Paket zur LLC-Gründung eines
  // Bestandskunden (Begleitvertrag E-312). Einmalkauf (abo: false → nie eine Rate), Art „privat“ statt „global“: Ein
  // Global-Paket startete nach der Zahlung den Global-Auftrag mit Kundenmail (globalNachZahlung). `eingestellt`: in keiner Auswahl.
  { key: "llc_paket",           label: "GLOBAL LLC Package",        preisCents:   16970, art: "privat", abo: false, eingestellt: true,
    rechnung: { beschreibung: "Unterlagen-Paket für die Gründung Ihrer US-Gesellschaft (LLC)", zeitraum: "einmalig" }, zahlungsseite: "global" },
  // E-316 (09.10.2026): die Gründungskosten derselben LLC (Begleitvertrag Ziffer 4, Selbstkosten): Anmeldung beim Bundesstaat
  // (Sunbiz), Registered Agent und Geschäftsadresse im ersten Jahr — Justin: „398 € (das ist der teuerste Teil)“.
  { key: "llc_gruendung",       label: "Gründung US-Gesellschaft (LLC)", preisCents: 39800, art: "privat", abo: false, eingestellt: true,
    rechnung: { beschreibung: "Anmeldung beim Bundesstaat Florida (Sunbiz), Registered Agent und Geschäftsadresse im ersten Jahr — zum Selbstkostenpreis, ohne Aufschlag", zeitraum: "einmalig" }, zahlungsseite: "global" },
  // E-322 (09.10.2026): dieselben Gründungskosten in zwei Hälften — Justin: „er bezahlt jetzt eine Hälfte, die andere Hälfte bezahlen wir
  // voraus und er gibt sie uns nach der Gründung“. Hälfte 2 fällig mit dem ersten Geldeingang, spätestens zum Datum an der Bestellung.
  { key: "llc_gruendung_halb",  label: "Gründung US-Gesellschaft (LLC), halbe Rechnung", preisCents: 19900, art: "privat", abo: false, eingestellt: true,
    rechnung: { beschreibung: "Anmeldung beim Bundesstaat Florida (Sunbiz), Registered Agent und Geschäftsadresse im ersten Jahr — zum Selbstkostenpreis, ohne Aufschlag", zeitraum: "einmalig" }, zahlungsseite: "global" },
  // E-419 (22.10.2026): Fast-Track der Gründung (CHEHADE LLC) — Justin: „599 $ … nur eine Position, die wir weiterrechnen“, der
  // Partner hat bestätigt. Fremdkosten ohne Aufschlag: 599,00 USD zum EZB-Referenzkurs vom 21.10.2026 (1 € = 1,1234 USD) = 533,20 €.
  // Einmalkauf, Art privat (kein Global-Start), Zahlungsseite global (keine Privat-Erinnerung, kein Ablösen der Schwesterbestellungen).
  { key: "llc_fasttrack",       label: "Fast-Track Gründung US-Gesellschaft", preisCents: 53320, art: "privat", abo: false, eingestellt: true,
    rechnung: { beschreibung: "Fast-Track: beschleunigte Bearbeitung der Gründung Ihrer US-Gesellschaft — 599,00 USD zum EZB-Referenzkurs vom 21.10.2026 (1 € = 1,1234 USD), Fremdkosten ohne Aufschlag weiterberechnet", zeitraum: "einmalig" }, zahlungsseite: "global" },
  // E-487 (09.11.2026): Fast-Track zum Kapital-Angebot (Fassung C), NACH der Annahme gebucht — Preis laut Vertrag Ziffer 6
  // Absatz 1 (499 € Endpreis), Leistung laut Ziffer 2 Absatz 3 (Vorrang-Fassung). Vorher gab es nur llc_fasttrack (533,20 €
  // Fremdkosten des Begleitvertrags) — falscher Preis, falscher Text. Einmalkauf, Art privat (kein Global-Start), Zahlungsseite global.
  { key: "kapital_fasttrack",   label: "Fast-Track (Nachtrag zu Ihrem Vertrag)", preisCents: 49900, art: "privat", abo: false, eingestellt: true,
    rechnung: { beschreibung: "Fast-Track nach Ziffer 2 Absatz 3 Ihres Vertrags, nachträglich gebucht: Vorrang in allen Schritten — Anmeldung beim Bundesstaat mit Express, Antrag auf die EIN am Tag der Eintragung, Unterlagen für das finanzierende Institut parallel", zeitraum: "einmalig" }, zahlungsseite: "global" },
  // E-432 (27.10.2026): Löschung einer früheren US-Gesellschaft des Kunden — sie blockierte im Behördensystem den ITIN-Antrag.
  // Nachtrag 27.10.: Die Vor-Gesellschaft ist eine Wyoming-LLC (Articles geprüft), nicht Florida.
  // Justin: Fremdkosten 149,00 USD eins zu eins weiterberechnet, zum EZB-Referenzkurs vom 26.10.2026 (1 € = 1,1234 USD) = 132,63 €.
  // Wie llc_fasttrack: Einmalkauf, Art privat (kein Global-Start), Zahlungsseite global.
  { key: "llc_loeschung",       label: "Behördliche Löschung US-Gesellschaft", preisCents: 13263, art: "privat", abo: false, eingestellt: true,
    rechnung: { beschreibung: "Behördliche Löschung Vor-Gesellschaft (Wyoming) — offizielle Abmeldung und Löschung der bestehenden US-Gesellschaft zur Bereinigung des ITIN-Antragsprozesses — 149,00 USD zum EZB-Referenzkurs vom 26.10.2026 (1 € = 1,1234 USD), Fremdkosten ohne Aufschlag weiterberechnet", zeitraum: "einmalig" }, zahlungsseite: "global" },
  // E-612 (21.12.2026): der Weg für die persönliche US-Steuernummer (ITIN) — Justin: „eine Rechnung von 259 € für den Weg“.
  // Eigene Leistung von FIAON (kein durchlaufender Fremdposten, darum nicht in KOOP_DURCHLAUF_SCHLUESSEL). Berechnet wird die
  // Arbeit, nicht das Ergebnis: Der Text nennt keine Erteilung und keine Frist, darüber befindet der IRS. Nur für Verträge,
  // in denen die ITIN nicht enthalten ist (Kapital-Fassung C vor E-590 enthält sie). Bauart wie kapital_fasttrack.
  { key: "itin_weg",            label: "ITIN – Antrag und Weg zum IRS", preisCents: 25900, art: "privat", abo: false, eingestellt: true,
    rechnung: { beschreibung: "Antrag auf Ihre persönliche US-Steuernummer (ITIN): Vorbereitung der Unterlagen und der Weg zur US-Steuerbehörde (IRS) durch unsere Agenten in den USA", zeitraum: "einmalig" }, zahlungsseite: "global" },
  // ── MONATSRECHNUNG DER PARTNER-KOOPERATION (16.10.2026, E-386) ─────────────
  // Der Kooperationsvertrag (E-384) rechnet je übermitteltem Kontakt zum Monatsende ab — der Betrag steht im Vertrag
  // (Preis je Kontakt × Anzahl, abzüglich Gutschriften) und nie im Katalog: `preisJeAngebot` (keine Preis-Abschrift, die
  // Wand prüft ihn nicht gegen einen Katalogpreis, keine Messung an Meta, kein Paketwechsel). `zahlungsseite: "global"`:
  // Kategorie Global — nie Privat-Erinnerung, Rückholung, Kontoaktivierung oder Dublette. Art „privat“, damit kein
  // Global-Start nach der Zahlung entsteht. Angelegt NUR von server/lib/fiaon-koop-lieferung.ts (koopMonatsrechnung).
  { key: "koop_kontakte",       label: "FIAON Partner-Kooperation – Kontakte", preisCents: 0, art: "privat", abo: false, eingestellt: true, preisJeAngebot: true,
    rechnung: { beschreibung: "Qualifizierte Kontakte mit Einwilligung, Wunschthema und Termin (Kooperationsvertrag) — Aufstellung als Anlage", zeitraum: "Kalendermonat" }, zahlungsseite: "global" },
  // ── ZUSATZDIENSTE VON FIAON GLOBAL (22.10.2026, Scheibe 1 „Ihr US-Büro“) ──────────────────
  // Erzeugt aus GLOBAL_ZUSATZ (shared/fiaon-global-zusatz.ts) — der Preis steht nur dort. Art „global“ (jede Wand der
  // Global-Welt greift: keine Privat-Mails, kein Abo, kein Mara-Verkauf, Firmenrechnung), `zahlungsseite: "global"`
  // (Einzelrechnung: nie als Dublette stillgelegt, auch nicht von der bezahlten Paketzeile desselben Kunden),
  // `eingestellt` (in keiner Paketauswahl). Monatlich/jährlich: abo false — berechnet wird nur der erste Zeitraum;
  // die laufende Abrechnung folgt in einer späteren Scheibe.
  ...GLOBAL_ZUSATZ.map((z): Paket => ({
    key: z.packKey, label: `FIAON Global – ${z.de.titel}`, preisCents: z.preisCents, art: "global", abo: false, eingestellt: true,
    globalZusatz: true, zahlungsseite: "global",
    rechnung: { beschreibung: z.de.rechnung, zeitraum: zusatzZeitraumText(z.abrechnung, "de") },
  })),
];

const NACH_KEY = new Map(PAKETE.map((p) => [p.key, p]));

export function paket(key: unknown): Paket | null {
  return NACH_KEY.get(String(key ?? "").trim().toLowerCase()) ?? null;
}

/** Der Katalogpreis in Cent (Monat bei Abo, sonst einmalig) — 0, wenn das Paket unbekannt ist. */
export function paketPreisCents(key: unknown): number {
  return paket(key)?.preisCents ?? 0;
}

/** Der Preis in Euro, wie ihn `fiaon_applications.amount_due` speichert. */
export function paketPreisEuro(key: unknown): number {
  return paketPreisCents(key) / 100;
}

/** Erzeugt dieses Paket eine monatliche Rate? */
export function istAboPaket(key: unknown): boolean {
  return paket(key)?.abo === true;
}

/** Gehört dieses Paket zu FIAON Global (Einmalpreis, US-Struktur)? */
export function istGlobalPaket(key: unknown): boolean {
  return paket(key)?.art === "global";
}

/**
 * Kommt der Betrag aus einem Individualangebot statt aus dem Katalog (E-268)? Dann
 * gilt `amount_due` der Bestellzeile — geschrieben aus dem angenommenen Angebotsteil.
 */
export function istAngebotsPaket(key: unknown): boolean {
  return paket(key)?.preisJeAngebot === true;
}

/**
 * E-384 (16.10.2026): Eine vereinbarte Einzelrechnung der Global-Welt (Katalogfeld `zahlungsseite: "global"`, z. B. die
 * LLC-Gründung eines Begleitvertrags). Sie ist kein Stufenpaket: Produktkategorie „global“ (nie Privat-Erinnerung,
 * Rückholung oder Kontoaktivierung), und zwei solche Rechnungen derselben Person sind nie Dubletten (die gestundete
 * zweite Hälfte bleibt offen, wenn die erste bezahlt wird). Den Global-Start nach der Zahlung löst sie NICHT aus —
 * der hängt an `art: "global"` (istGlobalPaket).
 */
export function istGlobalEinzelrechnung(key: unknown): boolean {
  return paket(key)?.zahlungsseite === "global";
}

/** E-386: die Monatsrechnung der Partner-Kooperation (Rechnung an einen Unternehmer, Reverse Charge, keine Provision). */
export function istKoopRechnung(key: unknown): boolean {
  return String(key ?? "").trim().toLowerCase() === "koop_kontakte";
}

/** Was heute verkauft wird — eingestellte Pakete fehlen. */
export function verkaufbarePakete(art?: Paket["art"]): Paket[] {
  // E-240: Von der Auskunft steht nur „schufa" in Auswahllisten — EIN Eintrag
  // „Bonitätsauskunft"; welcher der vier Preise gilt, entscheidet der Server
  // (fiaon-auskunft.ts). Die drei neuen Schlüssel dürfen nie als Konto-Paket
  // auftauchen: Viele Listen trennen nur über key !== "schufa" und hätten sie
  // sonst als Stufenpaket angeboten (und eine offene Paketbestellung stillgelegt).
  return PAKETE.filter((p) => !p.eingestellt && (!p.zusatz || p.key === "schufa") && (!art || p.art === art));
}

/** Schlüssel aller Pakete, die KEINE Rate erzeugen dürfen — für SQL-Filter des Abo-Motors. */
export const NICHT_ABO_SCHLUESSEL: string[] = PAKETE.filter((p) => !p.abo).map((p) => p.key);

/** Die Preisliste in Euro — für Stellen, die historisch mit Euro rechnen. */
export const PAKET_PREISE_EURO: Record<string, number> = Object.fromEntries(
  // E-268: Ein Individualangebot hat keinen Katalogpreis — es steht in keiner Preisliste.
  PAKETE.filter((p) => !p.zusatz && !p.preisJeAngebot).map((p) => [p.key, p.preisCents / 100]),
);

/** Die Preisliste in Cent — für alles, was Geld ausrechnet. */
export const PAKET_PREISE_CENTS: Record<string, number> = Object.fromEntries(
  PAKETE.filter((p) => !p.preisJeAngebot).map((p) => [p.key, p.preisCents]),
);

export const SCHUFA_PREIS_EURO = paketPreisEuro("schufa");
