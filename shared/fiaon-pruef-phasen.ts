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
import { llcNameFehler, llcVollname, llcWahlPruefen } from "./fiaon-global-angebot-begleit";

export const PRUEF_PHASEN_SCHALTER = "pruefung_phasen_an";

export type PruefPhase = "start" | "person" | "gesellschaft" | "kapital" | "gesamt" | "unterschrift";
/** Die vier Phasen der Leiste oben (die Gesamtprüfung gehört zum Kapital, der Start hat keine Nummer). */
export const PRUEF_LEISTE: { phase: PruefPhase; kurz: string }[] = [
  { phase: "person", kurz: "Ihre Person" },
  { phase: "gesellschaft", kurz: "Ihre Gesellschaft" },
  { phase: "kapital", kurz: "Ihr Kapital" },
  { phase: "unterschrift", kurz: "Prüfung starten" },
];

/** „gut“ = eben geprüft und in Ordnung · „persoenlich“ = schauen wir uns selbst an, hält den Kunden nicht auf. */
export type PunktStand = "gut" | "persoenlich";
export interface PruefPunkt { schluessel: string; laeuft: string; text: string; stand: PunktStand }
export interface PruefErgebnis { titel: string; satz: string; punkte: PruefPunkt[] }

export const PRUEF_TEXTE = {
  seitenTitel: "Ihre Prüfung — FIAON Global",
  marke: "FIAON Global",
  start: {
    auge: "Ihre persönliche Prüfung",
    titel: "Wir prüfen Ihr Vorhaben.",
    text: "Vier kurze Schritte, dann liegt alles bei uns. Sie müssen nichts hochladen.",
    punkte: ["Ihre Person und Anschrift", "Ihre US-Gesellschaft", "Ihr Kapital und Ihre Monatsrate"],
    knopf: "Prüfung beginnen", weiter: "Weiter, wo ich war",
    dauer: "Dauert etwa drei Minuten",
  },
  person: {
    titel: "Wer sind Sie?", text: "So, wie es in Ihrem Reisepass steht.",
    vorname: "Vorname", nachname: "Nachname", geburtsdatum: "Geburtsdatum",
    adresseTitel: "Wo wohnen Sie?", adresseText: "Tippen Sie einfach los, Ort und Postleitzahl ergänzen sich.",
    strasse: "Straße und Hausnummer", plz: "PLZ", ort: "Ort", land: "Land",
    knopf: "Angaben prüfen",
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
    text: "Unterschreiben Sie einmal. Danach prüfen wir Ihr Vorhaben persönlich und rufen Sie an.",
    alles: "Alle Einzelheiten", allesZu: "Weniger zeigen", lesen: "Vertrag lesen", angaben: "Informationen", widerruf: "Widerrufsbelehrung",
    aendern: "ändern",
  },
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
  return { titel: alles ? "Ihre Daten wurden bestätigt" : "Ihre Daten sind aufgenommen", satz: alles ? "Weiter geht es mit Ihrer Gesellschaft." : "Den offenen Punkt übernehmen wir. Sie können einfach weitermachen.", punkte };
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
export function ergebnisGesamt(e: { name: string; gesellschaft: string; bestand: boolean; betrag: string; jahre: number; rate: string; offen: number }): PruefErgebnis {
  return {
    titel: "Ihre Vorprüfung ist abgeschlossen", satz: e.offen ? "Alles Weitere prüfen wir persönlich." : "Alle Angaben passen zusammen.",
    punkte: [
      { schluessel: "person", laeuft: "Person", text: e.name, stand: "gut" },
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
