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
    neu: "Neue US-Gesellschaft", neuText: "Wir gründen sie für Sie in dem Bundesstaat, den Sie wählen.",
    bestand: "Ich habe schon eine", bestandText: "Wir übernehmen die Betreuung Ihrer LLC und finanzieren mit ihr.",
    staatTitel: "In welchem Bundesstaat?", staatText: "Der Preis ist überall gleich. Wählen Sie, was zu Ihrem Vorhaben passt.",
    nameTitel: "Wie soll sie heißen?", nameText: "Tippen Sie Ihren Wunschnamen oder nehmen Sie einen Vorschlag.",
    namePlatz: "Ihr Wunschname", vorschlaege: "Vorschläge",
    ausweich: "Ausweichnamen angeben", ausweichText: "Ist der Wunschname vergeben, nehmen wir den ersten freien. Freiwillig.",
    ausweich1: "Ausweichname 1", ausweich2: "Ausweichname 2",
    bestandTitel: "Ihre bestehende US-Gesellschaft",
    bestandName: "Name der Gesellschaft", bestandNamePlatz: "z. B. ATLAS VENTURES LLC", bestandStaat: "Bundesstaat", bestandSeit: "Eingetragen seit",
    knopf: "Gesellschaft prüfen",
  },
  leistungen: {
    titel: "Was möchten Sie von uns haben?", text: "Beides ist für Ihre Gesellschaft und im Preis enthalten.",
    konto: "US-Bankkonto", kontoText: "Auf dieses Konto geht Ihre Finanzierung ein.", kontoMarke: "Immer dabei",
    karte: "US-Kreditkarte", karteText: "Anfangs mit einem Limit bis zu 15.000 €, unabhängig von Ihrer Finanzierung. Den Rahmen legt der Kartenanbieter fest.",
    knopf: "Weiter",
  },
  kapital: {
    titel: "Wie viel Kapital brauchen Sie?", text: "Schieben Sie auf Ihren Betrag. Die Rate rechnet sofort mit.",
    konditionenTitel: "Ihre Konditionen", konditionenText: "Ein fester Vertrag, den wir für jeden Kunden einzeln aushandeln.",
    refundingTitel: "Alle 18 Monate frisches Kapital",
    refundingText: "Nach 18 Monaten leiten wir ein Refunding ein, also eine neue Finanzierung für Ihre Gesellschaft. Unser Ziel: rund das Doppelte Ihres ersten Betrags, und Sie zahlen nur 1 % Abschlussgebühr an die jeweilige Bank. Das wiederholen wir alle 18 Monate, so können Sie immer weiter investieren.",
    refundingHeute: "Heute", refundingDann: "Ziel nach 18 Monaten",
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
    schnell: (preis: string) => `Fast-Track (+${preis})`, schnellKnopf: "Fast-Track dazunehmen", schnellAn: "Fast-Track ist dabei",
    zahlungTitel: "So bezahlen Sie",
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
    lieber: "Sie kommen nicht weiter?", termin: "Hier bekommen Sie Hilfe",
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

// ── E-669: die drei Bundesstaaten zur Wahl ──────────────────────────────────
/**
 * Justin 30.12.2026: Florida für US-Geschäft und Finanzierung, Delaware für die reine Finanzierung, Wyoming für Investoren und Finanzierung.
 * Die Vor- und Nachteile folgen shared/fiaon-global-bundesstaaten.ts (Eintragungszeiten, Express, Register). Jahresgebühren der Staaten
 * stehen hier bewusst nicht: Im ersten Jahr sind sie enthalten, unser Preis ist in allen drei Staaten gleich.
 * `zeit`: die übliche Gründungszeit wie eintragungKurz in fiaon-global-bundesstaaten.ts. Delaware bucht den Express nur mit Fast-Track.
 */
export interface PruefStaat { schluessel: "florida" | "delaware" | "wyoming"; name: string; kurz: string; fuer: string; plus: readonly string[]; zeit?: string; minus?: string }
export const PRUEF_STAATEN: readonly PruefStaat[] = [
  { schluessel: "florida", name: "Florida", kurz: "FL", fuer: "US-Geschäft und Finanzierung", plus: ["Unser Team sitzt in Miami", "Gut für Kunden, Termine und Banken vor Ort"], minus: "Die Eintragung dauert derzeit rund zwei Wochen" },
  { schluessel: "delaware", name: "Delaware", kurz: "DE", fuer: "Nur Finanzierung", plus: ["Bester Ruf bei Banken und Geldgebern", "Schnell und gut planbar eingetragen"], zeit: "Übliche Gründungszeit: rund zehn Werktage, mit Fast-Track ein bis zwei" },
  { schluessel: "wyoming", name: "Wyoming", kurz: "WY", fuer: "Investoren und Finanzierung", plus: ["Gesellschafter stehen nicht im öffentlichen Register"], zeit: "Übliche Gründungszeit: rund drei Werktage", minus: "Manche Banken prüfen ohne Geschäft vor Ort genauer" },
];
/** Name, Kürzel oder Schlüssel → einer der drei Staaten, sonst null. */
export function pruefStaat(roh: unknown): PruefStaat | null {
  const s = String(roh ?? "").trim().toLowerCase();
  return s ? PRUEF_STAATEN.find((x) => x.schluessel === s || x.name.toLowerCase() === s) ?? null : null;
}

// ── E-669: Fast-Track, ehrlich je Bundesstaat ───────────────────────────────
/** Delaware bucht den Express des Staats, Wyoming trägt online mit der Einreichung ein, Florida kennt keinen Express. Die frühere Auszahlung ist unser Ziel. */
export function pruefFastTrackText(staat: unknown): string {
  const s = pruefStaat(staat)?.schluessel ?? "";
  const ziel = "Unser Ziel: Ihre Finanzierung zwei bis drei Wochen früher auf dem Konto.";
  if (s === "florida") return `Ihre Anmeldung geht spätestens am nächsten Werktag raus, und jeder weitere Schritt hat Vorrang. ${ziel}`;
  if (s === "wyoming") return `Ihre Gesellschaft ist meist noch am selben Werktag gegründet, an dem wir sie anmelden. ${ziel}`;
  if (s === "delaware") return `Mit dem Express des Bundesstaats ist Ihre Gesellschaft meist noch am selben oder am nächsten Werktag gegründet. ${ziel}`;
  return `Jeder Schritt hat Vorrang. ${ziel}`;
}

// ── E-669: die Konditionen in einfachen Worten ──────────────────────────────
/** Drei Zeilen aus den Zahlen des Angebots (nie fest eingetippt): ohne Raten, ohne Zinsen, dann die Treppe bis zum letzten Jahr der gewählten Laufzeit. */
export function pruefKonditionen(k: { ratenfreiMonate: number; zinsfreiMonate: number; zinsStartBp: number; zinsSchrittBp: number }, jahre: number): { wann: string; was: string; text: string }[] {
  const p = (bp: number) => `${(bp / 100).toLocaleString("de-DE", { maximumFractionDigits: 2 })} %`;
  const letzte = k.zinsStartBp + k.zinsSchrittBp * Math.floor(Math.max(0, jahre * 12 - k.zinsfreiMonate - 1) / 12);
  return [
    { wann: `Monat 1 bis ${k.ratenfreiMonate}`, was: "Keine Raten", text: "Sie zahlen in dieser Zeit nichts zurück." },
    { wann: `Bis Monat ${k.zinsfreiMonate}`, was: "0 % Zins", text: "Jede Rate tilgt Ihr Kapital." },
    { wann: `Ab Monat ${k.zinsfreiMonate + 1}`, was: `${p(k.zinsStartBp)} Zins`, text: `Danach ${(k.zinsSchrittBp / 100).toLocaleString("de-DE", { maximumFractionDigits: 2 })} Prozentpunkte mehr je Jahr, im letzten Jahr ${p(letzte)}.` },
  ];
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
export function ergebnisGesamt(e: { name: string; gesellschaft: string; bestand: boolean; betrag: string; jahre: number; rate: string; offen: number; handy?: boolean; vorhaben?: string; leistungen?: PruefLeistungen }): PruefErgebnis {
  return {
    titel: "Ihre Vorprüfung ist abgeschlossen", satz: e.offen ? "Alles Weitere prüfen wir persönlich." : "Alle Angaben sind vollständig.",
    punkte: [
      { schluessel: "person", laeuft: "Person", text: e.name, stand: "gut" },
      ...(e.handy === undefined ? [] : [{ schluessel: "handy", laeuft: "Handynummer", text: e.handy ? "Handynummer bestätigt" : "Handynummer bestätigen wir am Telefon", stand: (e.handy ? "gut" : "persoenlich") as PunktStand }]),
      ...(e.vorhaben ? [{ schluessel: "vorhaben", laeuft: "Vorhaben", text: e.vorhaben, stand: "gut" as const }] : []),
      { schluessel: "gesellschaft", laeuft: "Gesellschaft", text: e.bestand ? e.gesellschaft : `${e.gesellschaft} vorgemerkt`, stand: "gut" },
      ...(e.leistungen ? [{ schluessel: "leistungen", laeuft: "Konto und Karte", text: `${leistungenText(e.leistungen)} vorgemerkt`, stand: "gut" as const }] : []),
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
/** E-669: Was der Kunde von uns möchte. Das US-Bankkonto gehört immer dazu (dorthin geht die Finanzierung), die US-Kreditkarte wählt er selbst. */
export interface PruefLeistungen { konto: true; karte: boolean }
export interface PruefDaten { handy?: PruefHandy; vorhaben?: PruefVorhaben; zahlen?: PruefZahlen; rueckruf?: PruefRueckruf; leistungen?: PruefLeistungen }
export const leistungenPruefen = (roh: any): PruefLeistungen => ({ konto: true, karte: roh?.karte === true });
export const leistungenText = (l: PruefLeistungen): string => (l.karte ? "US-Bankkonto und US-Kreditkarte" : "US-Bankkonto");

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
/** E-676: Der Zweck, wie er hinter „Kapital für“ steht. „Etwas anderes“ hat keinen eigenen Wortlaut. */
const KAPITAL_FUER: Record<string, string> = {
  wachstum: "Wachstum und Ausbau", ware: "Ware und Material", maschinen: "Maschinen und Fahrzeuge", immobilie: "eine Immobilie",
  marketing: "Marketing und Vertrieb", team: "neue Mitarbeiter", betrieb: "den laufenden Betrieb", start: "ein neues Geschäft",
};
/** Für den Kunden, mit allen gewählten Zwecken: „Kapital für Wachstum und Ausbau sowie neue Mitarbeiter“. */
export function vorhabenKurz(v: PruefVorhaben): string {
  const z = v.zwecke.map((x) => KAPITAL_FUER[x]).filter(Boolean);
  if (v.zwecke.includes("anderes")) z.push(z.length ? "weitere Zwecke" : "ein eigenes Vorhaben");
  return `Kapital für ${z.length > 1 ? `${z.slice(0, -1).join(", ")} sowie ${z[z.length - 1]}` : z[0] ?? "Ihr Vorhaben"}`;
}
/** Die Zeile in der Übersicht vor der Unterschrift: dazu die Branche, außer bei „Andere Branche“. */
export const vorhabenSatz = (v: PruefVorhaben): string => `${vorhabenKurz(v)}.${v.branche && v.branche !== "andere" ? ` Ihre Branche: ${textZu(PRUEF_BRANCHEN, v.branche)}.` : ""}`;
export const krediteText = (z: PruefZahlen): string => (z.kredite ? `${eur(z.rateEur)} im Monat, ${eur(z.restEur)} offen` : "keine");
/** Die Zeilen für uns: Mail „Zur Prüfung“, Vorrang-Anruf, Chefbüro. Leer, wenn der Kunde den neuen Weg nicht gegangen ist. */
export function pruefDatenZeilen(d: PruefDaten | null | undefined, nummerText: (e164: string) => string = (x) => x): string[] {
  if (!d) return [];
  return [
    d.handy ? `Handynummer: ${nummerText(d.handy.nummer)} (${d.handy.bestaetigtAm ? "per SMS bestätigt" : "NICHT bestätigt, bitte im Gespräch prüfen"})` : "",
    d.vorhaben ? `Branche und Zweck: ${vorhabenText(d.vorhaben)}` : "",
    d.zahlen ? `Jahresumsatz: ${textZu(PRUEF_UMSATZ, d.zahlen.umsatz)} · Nettoeinkommen im Monat: ${textZu(PRUEF_EINKOMMEN, d.zahlen.einkommen)} · laufende Kredite: ${krediteText(d.zahlen)}` : "",
    d.leistungen ? `Gewünscht: ${leistungenText(d.leistungen)}${d.leistungen.karte ? "" : " (ohne US-Kreditkarte)"}` : "",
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
 * Alle Beträge in ruhigen Sätzen direkt über dem Knopf — statt der Betragszeilen (Justin 30.12.2026: „so wenig Preis wie möglich“).
 * Vollständig bleibt es: was heute, was mit der Annahme, was mit der Bürgschaft, was ab dem zweiten Jahr. Und: wann der Vertrag entsteht.
 * E-669: Hängt das Honorar an der Bürgschaft, steht dabei, wann sie kommt und dass die Rechnung aus der Finanzierung bezahlt werden kann.
 */
export interface PruefKosten { annahme: string; leistung: string; zahlbar: string; honorar: string | null; honorarWann: string; jahr: string; buergschaft?: boolean; honorarTage?: number }
export function pruefKostenAbsaetze(e: PruefKosten): string[] {
  const jahr = `Die Betreuung von ${e.jahr} im Jahr beginnt ab dem zweiten Jahr.`;
  return [
    `Mit Ihrer Unterschrift erteilen Sie uns den Auftrag, heute zahlen Sie nichts. Nehmen wir ihn an, ist Ihr Vertrag geschlossen und Sie erhalten die Rechnung über ${e.annahme} für ${e.leistung}, zahlbar ${e.zahlbar} per Überweisung.`,
    !e.honorar ? jahr
      : e.buergschaft ? `Unser Honorar von ${e.honorar} folgt erst ${e.honorarWann}. Wir stellen sie aus, sobald die finanzierende Bank sie braucht. Unser Ziel: Ihre Finanzierung ist ein bis drei Werktage danach auf dem Konto.${e.honorarTage ? ` Die Rechnung hat ${e.honorarTage} Tage Zahlungsziel, so können Sie sie aus der Finanzierung bezahlen.` : ""} ${jahr}`
        : `Unser Honorar von ${e.honorar} folgt ${e.honorarWann}, die Betreuung von ${e.jahr} im Jahr ab dem zweiten Jahr.`,
  ];
}
export const pruefKostenSatz = (e: PruefKosten): string => pruefKostenAbsaetze(e).join(" ");
/** Wofür die erste Rechnung steht: „Gründung, US-Bankkonto und US-Kreditkarte“. */
export function pruefLeistungsText(e: { bestand: boolean; karte: boolean; fastTrack: boolean }): string {
  const l = [e.bestand ? "Übernahme" : "Gründung", "US-Bankkonto", ...(e.karte ? ["US-Kreditkarte"] : []), ...(e.fastTrack ? ["Fast-Track"] : [])];
  return `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}`;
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
