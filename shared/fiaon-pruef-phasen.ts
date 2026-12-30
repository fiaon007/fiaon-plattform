// ═══════════════════════════════════════════════════════════════════════════
// E-662 (Justin 29.12.2026): DIE GEFÜHRTE PRÜFUNG — eine Frage je Bildschirm, nach jeder Phase eine sichtbare Prüfung mit Haken
//
// Justin: „der gesamte Prüfungsprozess vielleicht in mehreren Phasen … mit guten Animationen, dass der Kunde sieht, dass im Hintergrund
// sich etwas bewegt … Ihr Vorname, Ihr Nachname und die Adresse, dann warten, dann Häkchen, Ihre Daten wurden bestätigt.“
//
// Hausregel dieser Datei: Ein Haken steht NUR für etwas, das der Server in diesem Moment wirklich geprüft hat
// (server/lib/fiaon-pruef-phasen.ts). Was offen bleibt, trägt „persoenlich“ — das schaut sich ein Mensch an, nie ein falscher Haken.
// Unterschrift, Annahme und Vertrag bleiben der bestehende Weg der Fassung C (/annehmen, E-540); hier ist nur die Führung dorthin.
// Rein: kein Netz, keine Datenbank. Client und Server lesen dieselben Texte.
// ═══════════════════════════════════════════════════════════════════════════
import { nummerE164 } from "./fiaon-angaben-aendern";
import { llcNameFehler, llcVollname, llcWahlPruefen } from "./fiaon-global-angebot-begleit";

export const PRUEF_PHASEN_SCHALTER = "pruefung_phasen_an";
/** E-667: Der neue Weg gilt nur für Seiten, die NACH dem ersten Einschalten entstehen (höchste Nummer beim Einschalten) — verschickte Seiten samt Vertrag bleiben, wie sie sind. */
export const PRUEF_PHASEN_AB = "pruefung_phasen_ab_nr";
/** Einzelne ältere Seiten, die die Leitung ausdrücklich umstellt: Nummern mit Komma. */
export const PRUEF_PHASEN_AUCH = "pruefung_phasen_auch";
export function phasenGilt(id: number, s: { an: boolean; ab: string; auch: string }): boolean {
  if (!s.an || !Number.isInteger(id) || id <= 0) return false;
  if (s.auch.split(",").some((x) => x.trim() === String(id))) return true;
  return /^\d+$/.test(s.ab.trim()) && id > Number(s.ab.trim());
}

export type PruefPhase = "start" | "person" | "vorhaben" | "gesellschaft" | "kapital" | "gesamt" | "unterschrift";
/**
 * Die vier Phasen der Leiste oben (Handy gehört zur Person, Zahlen und Gesellschaft zum Vorhaben, die Gesamtprüfung zum Kapital). Davor steht
 * seit E-667 die Anfrage, die der Kunde schon erledigt hat: Wer sieht, dass ein Teil geschafft ist, macht eher weiter.
 */
export const PRUEF_LEISTE: { phase: PruefPhase; kurz: string }[] = [
  { phase: "person", kurz: "Person" },
  { phase: "vorhaben", kurz: "Vorhaben" },
  { phase: "kapital", kurz: "Kapital" },
  { phase: "unterschrift", kurz: "Start" },
];

/** „gut“ = eben geprüft und in Ordnung · „persoenlich“ = schauen wir uns selbst an, hält den Kunden nicht auf. */
export type PunktStand = "gut" | "persoenlich";
export interface PruefPunkt { schluessel: string; laeuft: string; text: string; stand: PunktStand }
export interface PruefErgebnis { titel: string; satz: string; punkte: PruefPunkt[] }

export const PRUEF_TEXTE = {
  seitenTitel: "Ihre Prüfung — FIAON Global",
  marke: "FIAON Global",
  anfrage: "Anfrage",
  start: {
    auge: "Persönliche Prüfung",
    titel: "Wir prüfen Ihr Vorhaben.",
    text: "Sie machen Ihre Angaben, wir prüfen Schritt für Schritt mit. Unterlagen brauchen Sie dafür nicht.",
    punkte: ["Person bestätigen", "Vorhaben und Zahlen angeben", "Kapital wählen und Prüfung starten"],
    knopf: "Prüfung beginnen", weiter: "Weiter, wo ich war",
    dauer: "Dauert etwa vier Minuten",
  },
  person: {
    titel: "Wer sind Sie?", text: "So, wie es in Ihrem Reisepass steht.",
    vorname: "Vorname", nachname: "Nachname", geburtsdatum: "Geburtsdatum",
    adresseTitel: "Wo wohnen Sie?", adresseText: "Tippen Sie einfach los, Ort und Postleitzahl ergänzen sich.",
    strasse: "Straße und Hausnummer", plz: "PLZ", ort: "Ort", land: "Land",
    knopf: "Angaben prüfen",
  },
  handy: {
    titel: "Bestätigen Sie Ihre Handynummer.", text: "Sie bekommen einen Code per SMS. So wissen wir, dass wirklich Sie es sind.",
    nummer: "Handynummer", anLabel: "Code geht an", andere: "Andere Nummer verwenden", senden: "Code senden", sendet: "Code wird gesendet",
    codeTitel: "Geben Sie den Code ein.", codeText: (maske: string) => `Wir haben ihn an ${maske} gesendet. Er gilt zehn Minuten.`, code: "Code aus der SMS",
    pruefen: "Code bestätigen", nochmal: "Neuen Code senden", wartet: (s: number) => `Neuen Code senden in ${s} s`,
    ohne: "Kein Code angekommen? Weiter ohne Code", ohneKurz: "Ohne Code weiter",
    fertig: "Handynummer bestätigt", weiter: "Weiter zu Ihrem Vorhaben",
    ausfall: "Die SMS lässt sich gerade nicht zustellen. Wir bestätigen Ihre Nummer später am Telefon, Sie können einfach weitermachen.",
    bild: "FIAON fragt Sie nie am Telefon nach diesem Code.",
  },
  vorhaben: {
    titel: "Was haben Sie vor?", text: "Damit ordnen wir Ihr Vorhaben richtig ein.",
    branche: "Ihre Branche", zweck: "Wofür brauchen Sie das Kapital?", zweckHinweis: "Mehrere möglich",
    knopf: "Weiter",
  },
  zahlen: {
    titel: "Ihre Zahlen im Überblick.", text: "Ungefähre Angaben genügen, Nachweise brauchen Sie jetzt nicht.",
    umsatz: "Jahresumsatz Ihres Unternehmens", einkommen: "Ihr Nettoeinkommen im Monat",
    kredite: "Laufende Kredite", nein: "Keine", ja: "Ja, es laufen Kredite", rate: "Raten im Monat", rest: "Noch offen", platz: "z. B. 850",
    knopf: "Weiter",
  },
  gesellschaft: {
    titel: "Mit welcher Gesellschaft möchten Sie finanzieren?",
    neu: "Neue US-Gesellschaft", neuText: "Wir gründen sie für Sie, mit Konto und Karten.",
    bestand: "Ich habe schon eine", bestandText: "Wir übernehmen die Betreuung Ihrer LLC und finanzieren mit ihr.",
    nameTitel: "Wie soll sie heißen?", nameText: "Tippen Sie Ihren Wunschnamen oder nehmen Sie einen Vorschlag.",
    namePlatz: "Ihr Wunschname", vorschlaege: "Vorschläge",
    ausweich: "Ausweichnamen angeben", ausweichText: "Ist der Wunschname vergeben, nehmen wir den ersten freien. Freiwillig.",
    ausweich1: "Ausweichname 1", ausweich2: "Ausweichname 2",
    bestandTitel: "Ihre bestehende US-Gesellschaft",
    bestandName: "Name der Gesellschaft", bestandNamePlatz: "z. B. ATLAS VENTURES LLC", bestandStaat: "Bundesstaat", bestandSeit: "Eingetragen seit",
    knopf: "Gesellschaft prüfen",
  },
  kapital: {
    titel: "Wie viel Kapital brauchen Sie?", text: "Schieben Sie auf Ihren Betrag. Die Rate rechnet sofort mit.",
    laufzeit: "Laufzeit", jahre: "Jahre", rate: "Ihre Monatsrate", rateSub: (ratenfrei: string) => `Rechenbeispiel · erste Rate nach ${ratenfrei} Monaten`,
    tempo: "Wie schnell sollen wir starten?",
    knopf: "Vorhaben prüfen",
  },
  gesamt: { titel: "Ihre Vorprüfung läuft", text: "Einen Moment, wir gehen alles noch einmal zusammen durch." },
  unterschrift: {
    auge: "Vorprüfung abgeschlossen", titel: "Jetzt starten wir Ihre Prüfung.",
    text: "Einmal unterschreiben, dann prüfen wir Ihr Vorhaben persönlich und rufen Sie an.",
    alles: "Alle Einzelheiten", allesZu: "Weniger zeigen", lesen: "Vertrag lesen", angaben: "Informationen", widerruf: "Widerrufsbelehrung",
    aendern: "ändern",
  },
  eingang: {
    auge: "Eingegangen", titel: "Ihre Prüfung läuft.", text: "Wir gehen Ihre Angaben persönlich durch und melden uns mit dem Ergebnis bei Ihnen.",
    schritte: ["Ihre Angaben sind bei uns eingegangen", "Wir prüfen Ihr Vorhaben persönlich", "Wir rufen Sie mit dem Ergebnis an"],
    wann: "Wann dürfen wir Sie anrufen?", wannText: "Tippen Sie einfach auf eine Zeit.", gemerkt: (t: string) => `Notiert: ${t}. Wir rufen Sie an.`, aendern: "Andere Zeit wählen",
    unterlagen: "Ihre Unterlagen ansehen (PDF)", mail: (m: string) => `Eine Bestätigung geht an ${m}.`,
  },
  wieder: { auge: "Reservierung abgelaufen", titel: "Öffnen Sie Ihre Prüfung noch einmal.", text: "Ihre Angaben sind noch da. Mit einem Klick ist Ihre Prüfung sieben weitere Tage für Sie reserviert.", knopf: "Prüfung wieder öffnen" },
  bereit: {
    titel: "Ihre Prüfung wird geöffnet.", schritte: ["Ihre Angaben sind angekommen", "Ihr Wunsch wird eingetragen", "Ihre Prüfung wird für Sie reserviert"],
    nummerTitel: "Öffnen Sie Ihre Prüfung.", nummerText: "Geben Sie die Handynummer aus Ihrer Anfrage ein. Sie bekommen einen Code per SMS, dann geht es direkt los.",
    fehlt: "Bitte tragen Sie Ihre Handynummer ein.", oeffnen: "Prüfung öffnen",
    mailTitel: "Danke. Ihre E-Mail ist unterwegs.", mailText: "In wenigen Minuten bekommen Sie den Link zu Ihrer Prüfung per E-Mail.",
    lieber: "Lieber erst sprechen?", termin: "Termin wählen",
  },
  sicher: "Verschlüsselte Verbindung", rolle: "FIAON Global ist eine Unternehmensberatung.",
  zurueck: "Zurück", weiter: "Weiter", nochmal: "Noch einmal versuchen",
  netz: "Keine Verbindung. Bitte prüfen Sie Ihr Internet und versuchen Sie es noch einmal.",
  allgemein: "Das ließ sich gerade nicht prüfen. Bitte versuchen Sie es noch einmal.",
  vorschau: "Vorschau der Leitung: Hier wird nichts gespeichert.",
  hilfe: "Fragen? Wir sind für Sie da:",
  ansichtAlles: "Lieber alles auf einer Seite ansehen",
} as const;

// ── Der Name: Vorschläge aus dem Nachnamen ──────────────────────────────────
/** „Müller-Lüdenscheidt“ → „MUELLER-LUEDENSCHEIDT“ — nur Zeichen, die ein US-Register annimmt. */
export function registerSchreibweise(roh: string): string {
  return String(roh ?? "").replace(/ß/g, "ss").replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 &.,'-]/g, " ").replace(/\s+/g, " ").trim().toUpperCase();
}
export function namensVorschlaege(nachname: string): string[] {
  const n = registerSchreibweise(nachname);
  if (n.replace(/[^A-Z0-9]/g, "").length < 2) return [];
  return ["GLOBAL", "HOLDINGS", "VENTURES"].map((x) => `${n} ${x}`).filter((x) => llcNameFehler(x, true) === null);
}

// ── Adresse vergleichen ─────────────────────────────────────────────────────
const glatt = (s: string) => registerSchreibweise(s).replace(/STRASSE\b/g, "STR").replace(/STR\./g, "STR").replace(/[^A-Z0-9]/g, "");
/** Straße ohne Hausnummer: „Hauptstraße 12a“ → „Hauptstraße“. */
const ohneNummer = (s: string) => String(s ?? "").replace(/\s+\d+\s?[a-zA-Z]?(?:\s?[/-]\s?\d+\s?[a-zA-Z]?)*\s*$/, "").trim();
/** Gibt es diese Straße an diesem Ort? Straße muss passen, dazu Postleitzahl ODER Ort. */
export function anschriftGefunden(a: { strasse: string; plz: string; ort: string }, treffer: readonly { strasse: string; plz: string; ort: string }[]): boolean {
  const s = glatt(ohneNummer(a.strasse));
  if (s.length < 3) return false;
  return treffer.some((t) => glatt(ohneNummer(t.strasse)) === s && ((!!a.plz && a.plz.trim() === String(t.plz).trim()) || (!!a.ort && glatt(a.ort) === glatt(t.ort))));
}

// ── Die Ergebnisse je Phase ─────────────────────────────────────────────────
const LAND: Record<string, string> = { DE: "Deutschland", AT: "Österreich", CH: "der Schweiz" };
export function ergebnisPerson(e: { land: string; anschrift: boolean; mail: boolean }): PruefErgebnis {
  const punkte: PruefPunkt[] = [
    { schluessel: "angaben", laeuft: "Angaben werden geprüft", text: "Name und Geburtsdatum vollständig", stand: "gut" },
    { schluessel: "anschrift", laeuft: "Anschrift wird abgeglichen", text: e.anschrift ? "Anschrift gefunden" : "Anschrift sehen wir uns persönlich an", stand: e.anschrift ? "gut" : "persoenlich" },
    { schluessel: "mail", laeuft: "E-Mail-Adresse wird geprüft", text: e.mail ? "E-Mail-Adresse erreichbar" : "E-Mail-Adresse klären wir am Telefon", stand: e.mail ? "gut" : "persoenlich" },
    ...(LAND[e.land] ? [{ schluessel: "land", laeuft: "Wohnsitz wird geprüft", text: `Wohnsitz in ${LAND[e.land]} passt`, stand: "gut" as const }] : []),
  ];
  const alles = punkte.every((p) => p.stand === "gut");
  return { titel: alles ? "Ihre Daten wurden bestätigt" : "Ihre Daten sind aufgenommen", satz: alles ? "Weiter geht es mit Ihrer Handynummer." : "Den offenen Punkt übernehmen wir. Sie können einfach weitermachen.", punkte };
}
export function ergebnisNeu(e: { name: string; staat: string; ausweich: number }): PruefErgebnis {
  return {
    titel: `${e.name} passt`, satz: "Ob der Name noch frei ist, prüfen wir vor der Anmeldung im Register.",
    punkte: [
      { schluessel: "schreibweise", laeuft: "Schreibweise wird geprüft", text: "Schreibweise für das US-Register zulässig", stand: "gut" },
      { schluessel: "geschuetzt", laeuft: "Geschützte Begriffe werden gesucht", text: "Keine geschützten Begriffe im Namen", stand: "gut" },
      { schluessel: "staat", laeuft: "Bundesstaat wird zugeordnet", text: `Gründung in ${e.staat}`, stand: "gut" },
      ...(e.ausweich ? [{ schluessel: "ausweich", laeuft: "Ausweichnamen werden geprüft", text: e.ausweich === 1 ? "Ausweichname zulässig" : "Beide Ausweichnamen zulässig", stand: "gut" as const }] : []),
    ],
  };
}
export function ergebnisBestand(e: { name: string; staat: string; monate: number }): PruefErgebnis {
  return {
    titel: "Ihre Gesellschaft ist aufgenommen", satz: "Unterlagen brauchen wir erst nach dem Start der Prüfung.",
    punkte: [
      { schluessel: "name", laeuft: "Name wird geprüft", text: `${e.name} vollständig angegeben`, stand: "gut" },
      { schluessel: "alter", laeuft: "Eintragung wird gerechnet", text: e.monate >= 24 ? `Seit ${Math.floor(e.monate / 12)} Jahren eingetragen` : e.monate >= 2 ? `Seit ${e.monate} Monaten eingetragen` : "Neu eingetragen", stand: "gut" },
      { schluessel: "register", laeuft: "Registerabgleich wird vorbereitet", text: `Registerauszug aus ${e.staat} holen wir selbst ein`, stand: "persoenlich" },
    ],
  };
}
export function ergebnisGesamt(e: { name: string; gesellschaft: string; bestand: boolean; betrag: string; jahre: number; rate: string; offen: number; handy?: boolean; vorhaben?: string }): PruefErgebnis {
  return {
    titel: "Ihre Vorprüfung ist abgeschlossen", satz: e.offen ? "Alles Weitere prüfen wir persönlich." : "Alle Angaben sind vollständig.",
    punkte: [
      { schluessel: "person", laeuft: "Person", text: e.name, stand: "gut" },
      ...(e.handy === undefined ? [] : [{ schluessel: "handy", laeuft: "Handynummer", text: e.handy ? "Handynummer bestätigt" : "Handynummer bestätigen wir am Telefon", stand: (e.handy ? "gut" : "persoenlich") as PunktStand }]),
      ...(e.vorhaben ? [{ schluessel: "vorhaben", laeuft: "Vorhaben", text: e.vorhaben, stand: "gut" as const }] : []),
      { schluessel: "gesellschaft", laeuft: "Gesellschaft", text: e.bestand ? e.gesellschaft : `${e.gesellschaft} vorgemerkt`, stand: "gut" },
      { schluessel: "kapital", laeuft: "Kapital", text: `${e.betrag} über ${e.jahre} Jahre`, stand: "gut" },
      { schluessel: "rate", laeuft: "Monatsrate", text: `${e.rate} im Monat gerechnet`, stand: "gut" },
      { schluessel: "vertrag", laeuft: "Unterlagen", text: "Ihre Unterlagen sind ausgefüllt", stand: "gut" },
    ],
  };
}

/** Name(n) der neuen Gesellschaft wie bei der Annahme (llcWahlPruefen). */
export function namenPruefen(roh: unknown): { ok: true; name: string; ausweich: number } | { ok: false; error: string; feld: string } {
  const w = llcWahlPruefen(roh);
  if (!w.ok) return { ok: false, error: w.error, feld: w.feld };
  return { ok: true, name: llcVollname(w.wahl.wunsch), ausweich: [w.wahl.alternative1, w.wahl.alternative2].filter(Boolean).length };
}

/** Die häufigsten Gründungsstaaten zuerst, dann alle anderen. */
export const US_STAATEN: readonly string[] = ["Delaware", "Florida", "Wyoming", "New Mexico", "Texas", "New York", "California", "Nevada",
  "Alabama", "Alaska", "Arizona", "Arkansas", "Colorado", "Connecticut", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine",
  "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "New Hampshire", "New Jersey", "North Carolina", "North Dakota", "Ohio",
  "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "District of Columbia"];
export interface BestandEingabe { name: string; bundesstaat: string; eingetragenAm: string }
export function bestandPruefen(roh: any, heute: string): { ok: true; wahl: BestandEingabe; monate: number } | { ok: false; error: string; feld: string } {
  let name = String(roh?.name ?? "").normalize("NFKC").replace(/\s+/g, " ").trim().slice(0, 110);
  if (registerSchreibweise(name).replace(/[^A-Z0-9]/g, "").length < 2) return { ok: false, feld: "bestandName", error: "Bitte tragen Sie den Namen Ihrer Gesellschaft ein." };
  if (!/\b(l\.?\s?l\.?\s?c\.?|inc\.?|corp\.?|corporation|incorporated|l\.?p\.?|ltd\.?)$/i.test(name)) name = `${name} LLC`;
  const bundesstaat = US_STAATEN.find((s) => s === String(roh?.bundesstaat ?? "")) ?? "";
  if (!bundesstaat) return { ok: false, feld: "bestandStaat", error: "Bitte wählen Sie den Bundesstaat." };
  const m = String(roh?.eingetragenAm ?? "").match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
  const am = m ? `${m[1]}-${m[2]}-${m[3] ?? "01"}` : "";
  if (!m || Number(m[2]) < 1 || Number(m[2]) > 12 || am < "1950-01-01" || am > heute) return { ok: false, feld: "bestandSeit", error: "Bitte tragen Sie Monat und Jahr der Eintragung ein." };
  const monate = (Number(heute.slice(0, 4)) - Number(m[1])) * 12 + (Number(heute.slice(5, 7)) - Number(m[2]));
  return { ok: true, wahl: { name, bundesstaat, eingetragenAm: am }, monate: Math.max(0, monate) };
}

// ═══════════════════════════════════════════════════════════════════════════
// E-665 (Justin 30.12.2026): HANDYNUMMER, VORHABEN, ZAHLEN, RÜCKRUF — was der Kunde in der Prüfung zusätzlich angibt
//
// Gespeichert am Angebot unter schalter.pruefdaten (server/lib/fiaon-pruef-daten.ts). Es steht NICHT im Vertrag und nicht in der
// Prüfsumme: Es hilft uns bei der Prüfung und beim Anruf. Umsatz und Einkommen nur als Spanne, nie auf den Euro.
// ═══════════════════════════════════════════════════════════════════════════
export const PRUEF_DATEN_SCHLUESSEL = "pruefdaten";
export type Wahl = { wert: string; text: string };
export const PRUEF_BRANCHEN: readonly Wahl[] = [
  { wert: "handel", text: "Handel und Onlineshop" }, { wert: "bau", text: "Bau und Handwerk" }, { wert: "beratung", text: "Beratung und Dienstleistung" }, { wert: "immobilien", text: "Immobilien" },
  { wert: "gastro", text: "Gastronomie und Hotel" }, { wert: "it", text: "IT und Software" }, { wert: "transport", text: "Transport und Logistik" }, { wert: "gesundheit", text: "Gesundheit" },
  { wert: "produktion", text: "Produktion" }, { wert: "andere", text: "Andere Branche" },
];
export const PRUEF_ZWECKE: readonly Wahl[] = [
  { wert: "wachstum", text: "Wachstum und Ausbau" }, { wert: "ware", text: "Ware und Material" }, { wert: "maschinen", text: "Maschinen und Fahrzeuge" }, { wert: "immobilie", text: "Immobilie" },
  { wert: "marketing", text: "Marketing und Vertrieb" }, { wert: "team", text: "Neue Mitarbeiter" }, { wert: "betrieb", text: "Laufender Betrieb" }, { wert: "start", text: "Neues Geschäft starten" }, { wert: "anderes", text: "Etwas anderes" },
];
export const PRUEF_UMSATZ: readonly Wahl[] = [
  { wert: "keiner", text: "Noch kein Umsatz" }, { wert: "u100", text: "unter 100.000 €" }, { wert: "100-500", text: "100.000 bis 500.000 €" }, { wert: "500-2000", text: "500.000 € bis 2 Mio. €" }, { wert: "2000", text: "über 2 Mio. €" },
];
export const PRUEF_EINKOMMEN: readonly Wahl[] = [
  { wert: "u2", text: "unter 2.000 €" }, { wert: "2-4", text: "2.000 bis 4.000 €" }, { wert: "4-8", text: "4.000 bis 8.000 €" }, { wert: "8", text: "über 8.000 €" },
];
export interface PruefHandy { nummer: string; bestaetigtAm: string | null; offen?: string }
export interface PruefVorhaben { branche: string; zwecke: string[] }
export interface PruefZahlen { umsatz: string; einkommen: string; kredite: boolean; rateEur: number | null; restEur: number | null }
export interface PruefRueckruf { wann: string; text: string; am: string }
export interface PruefDaten { handy?: PruefHandy; vorhaben?: PruefVorhaben; zahlen?: PruefZahlen; rueckruf?: PruefRueckruf }

const textZu = (liste: readonly Wahl[], wert: unknown) => liste.find((x) => x.wert === wert)?.text ?? "";
export function vorhabenPruefen(roh: any): { ok: true; wert: PruefVorhaben } | { ok: false; error: string; feld: string } {
  const branche = String(roh?.branche ?? "");
  if (!textZu(PRUEF_BRANCHEN, branche)) return { ok: false, feld: "branche", error: "Bitte wählen Sie Ihre Branche." };
  const zwecke = PRUEF_ZWECKE.filter((z) => Array.isArray(roh?.zwecke) && roh.zwecke.includes(z.wert)).map((z) => z.wert);
  if (!zwecke.length) return { ok: false, feld: "zwecke", error: "Bitte wählen Sie, wofür Sie das Kapital brauchen." };
  return { ok: true, wert: { branche, zwecke } };
}
/** „1.250,50“, „1250 €“, 1250 → 1250 (volle Euro) · null = keine lesbare Zahl. */
export function euroLesen(roh: unknown): number | null {
  if (typeof roh === "number") return Number.isFinite(roh) && roh >= 0 ? Math.round(roh) : null;
  let t = String(roh ?? "").replace(/[€\s'’]/g, "").replace(/EUR|CHF/gi, "");
  if (!t) return null;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) t = t.replace(/\./g, "");
  t = t.replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const n = Math.round(Number(t));
  return n <= 100_000_000 ? n : null;
}
export function zahlenPruefen(roh: any): { ok: true; wert: PruefZahlen } | { ok: false; error: string; feld: string } {
  const umsatz = String(roh?.umsatz ?? ""), einkommen = String(roh?.einkommen ?? "");
  if (!textZu(PRUEF_UMSATZ, umsatz)) return { ok: false, feld: "umsatz", error: "Bitte wählen Sie Ihren Jahresumsatz." };
  if (!textZu(PRUEF_EINKOMMEN, einkommen)) return { ok: false, feld: "einkommen", error: "Bitte wählen Sie Ihr Einkommen." };
  if (roh?.kredite !== true && roh?.kredite !== false) return { ok: false, feld: "kredite", error: "Bitte wählen Sie, ob Kredite laufen." };
  if (!roh.kredite) return { ok: true, wert: { umsatz, einkommen, kredite: false, rateEur: null, restEur: null } };
  const rateEur = euroLesen(roh?.rateEur), restEur = euroLesen(roh?.restEur);
  if (rateEur === null) return { ok: false, feld: "rateEur", error: "Bitte tragen Sie Ihre Raten im Monat ein." };
  if (restEur === null) return { ok: false, feld: "restEur", error: "Bitte tragen Sie die offene Summe ein." };
  return { ok: true, wert: { umsatz, einkommen, kredite: true, rateEur, restEur } };
}
const eur = (n: number | null) => `${(n ?? 0).toLocaleString("de-DE")} €`;
export const vorhabenText = (v: PruefVorhaben): string => `${textZu(PRUEF_BRANCHEN, v.branche)}: ${v.zwecke.map((z) => textZu(PRUEF_ZWECKE, z)).join(", ")}`;
export const vorhabenKurz = (v: PruefVorhaben): string => `${textZu(PRUEF_BRANCHEN, v.branche)}, ${textZu(PRUEF_ZWECKE, v.zwecke[0])}`;
export const krediteText = (z: PruefZahlen): string => (z.kredite ? `${eur(z.rateEur)} im Monat, ${eur(z.restEur)} offen` : "keine");
/** Die Zeilen für uns: Mail „Zur Prüfung“, Vorrang-Anruf, Chefbüro. Leer, wenn der Kunde den neuen Weg nicht gegangen ist. */
export function pruefDatenZeilen(d: PruefDaten | null | undefined, nummerText: (e164: string) => string = (x) => x): string[] {
  if (!d) return [];
  return [
    d.handy ? `Handynummer: ${nummerText(d.handy.nummer)} (${d.handy.bestaetigtAm ? "per SMS bestätigt" : "NICHT bestätigt, bitte im Gespräch prüfen"})` : "",
    d.vorhaben ? `Branche und Zweck: ${vorhabenText(d.vorhaben)}` : "",
    d.zahlen ? `Jahresumsatz: ${textZu(PRUEF_UMSATZ, d.zahlen.umsatz)} · Nettoeinkommen im Monat: ${textZu(PRUEF_EINKOMMEN, d.zahlen.einkommen)} · laufende Kredite: ${krediteText(d.zahlen)}` : "",
    d.rueckruf ? `Wunsch für den Rückruf: ${d.rueckruf.text}` : "",
  ].filter(Boolean);
}
/** Den Schlüssel aus schalter lesen — auch wenn er fehlt oder etwas Fremdes darin steht. */
export function pruefDatenAus(schalter: Record<string, unknown> | null | undefined): PruefDaten | null {
  const r = schalter?.[PRUEF_DATEN_SCHLUESSEL];
  return r && typeof r === "object" && !Array.isArray(r) ? (r as PruefDaten) : null;
}

// ── Der ruhige Preissatz an der Unterschrift ────────────────────────────────
/**
 * EIN Satz mit allen Beträgen, direkt über dem Knopf — statt der Betragszeilen (Justin 30.12.2026: „so wenig Preis wie möglich“).
 * Er bleibt vollständig: Was heute, was mit der Annahme, was mit der Bürgschaft, was ab dem zweiten Jahr. Und: wann der Vertrag entsteht.
 */
export function pruefKostenSatz(e: { annahme: string; leistung: string; zahlbar: string; honorar: string | null; honorarWann: string; jahr: string }): string {
  return [
    "Mit Ihrer Unterschrift erteilen Sie uns den Auftrag, heute zahlen Sie nichts.",
    `Nehmen wir ihn an, ist Ihr Vertrag geschlossen und Sie erhalten die Rechnung über ${e.annahme} für ${e.leistung}, zahlbar ${e.zahlbar} per Überweisung.`,
    e.honorar ? `Unser Honorar von ${e.honorar} folgt ${e.honorarWann}, die Betreuung von ${e.jahr} im Jahr ab dem zweiten Jahr.` : `Die Betreuung von ${e.jahr} im Jahr beginnt ab dem zweiten Jahr.`,
  ].join(" ");
}

// ── Rückruf: die nächsten Zeiten zur Auswahl ────────────────────────────────
export const RUECKRUF_FENSTER: readonly { von: number; bis: number }[] = [{ von: 9, bis: 12 }, { von: 12, bis: 15 }, { von: 15, bis: 18 }];
const WTAG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
/** Sechs Fenster ab jetzt: nur Werktage, 9 bis 18 Uhr, frühestens in einer Stunde. `frei` = Wochenende oder Feiertag. */
export function rueckrufZeiten(heute: string, minutenJetzt: number, frei: (iso: string) => boolean, anzahl = 6): { wert: string; tag: string; zeit: string; text: string }[] {
  const aus: { wert: string; tag: string; zeit: string; text: string }[] = [];
  for (let i = 0; i < 21 && aus.length < anzahl; i++) {
    const d = new Date(Date.parse(`${heute}T12:00:00Z`) + i * 864e5); const iso = d.toISOString().slice(0, 10);
    if (d.getUTCDay() === 0 || d.getUTCDay() === 6 || frei(iso)) continue;
    const tag = i === 0 ? "Heute" : i === 1 ? "Morgen" : `${WTAG[d.getUTCDay()]}, ${iso.slice(8)}.${iso.slice(5, 7)}.`;
    for (const f of RUECKRUF_FENSTER) {
      if (aus.length >= anzahl) break;
      if (i === 0 && f.bis * 60 - minutenJetzt < 60) continue;
      const von = i === 0 ? Math.max(f.von, Math.ceil((minutenJetzt + 30) / 60)) : f.von;
      if (von >= f.bis) continue;
      const zeit = `${von} bis ${f.bis} Uhr`;
      aus.push({ wert: `${iso}|${von}-${f.bis}`, tag, zeit, text: `${WTAG[d.getUTCDay()]}, ${iso.slice(8)}.${iso.slice(5, 7)}., ${zeit}` });
    }
  }
  return aus;
}

// ── SMS-Code: welche Nummern bekommen einen? ────────────────────────────────
/** Nur Mobilnummern aus Deutschland, Österreich und der Schweiz (E.164). Festnetz und andere Länder bestätigen wir am Telefon. */
export function istMobilnummer(e164: string | null | undefined): boolean {
  return /^\+49(15\d|16[023]|17\d)\d{7,8}$|^\+436(5|6|7|8|9)\d{6,11}$|^\+417[4-9]\d{7}$/.test(String(e164 ?? ""));
}
/**
 * Getippte Nummer → Handynummer als E.164, egal wo der Kunde wohnt: Wer in Österreich lebt, kann ein deutsches oder Schweizer Handy haben.
 * Erst mit der Vorwahl des Wohnsitzes, dann mit den beiden anderen. Eindeutig, weil die Handynetze sich nicht überschneiden
 * (015/016/017 Deutschland, 065 bis 069 Österreich, 074 bis 079 Schweiz). „+41 …“, „0041 …“, „41 …“, „(0)“, ohne führende Null und mit
 * unsichtbaren Zeichen aus dem Adressbuch gehen genauso. null = kein Handy aus DE/AT/CH.
 */
export function mobilNummer(roh: string | null | undefined, land: "DE" | "AT" | "CH" | null = null): string | null {
  const t = String(roh ?? "").replace(/\(\s*0\s*\)/g, "").replace(/[^\d+]/g, "");
  if (!t) return null;
  for (const form of /^[0+]/.test(t) ? [t] : [t, `0${t}`]) {
    for (const l of [land, "DE", "AT", "CH"] as const) { const n = l ? nummerE164(form, l) : null; if (istMobilnummer(n)) return n; }
  }
  return null;
}
