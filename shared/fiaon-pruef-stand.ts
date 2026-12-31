// ═══════════════════════════════════════════════════════════════════════════
// E-672 (Justin 30.12.2026): ABGEBROCHEN UND GENAU DORT WEITERMACHEN — Schritte, Entwurf, Wiedereinstieg, Abbruch-Regel und Mailtexte
//
// Justin: „Wenn der Kunde irgendwo dazwischen abbricht und die Seite verlässt, dass er ein paar Minuten später eine E-Mail bekommt und genau
// dort weitermachen kann, wo er aufgehört hat … gespeichert bis zum letzten Mausklick … und mit dem Dashboard der Agenten übereinstimmt.“
//
// EINE Wahrheit für vier Stellen: Kundenseite (business-pruefung-phasen.tsx, business-angebot-kapital-c.tsx), Mail, Office und Chefbüro lesen
// denselben Stand und rechnen den Wiedereinstieg mit derselben Funktion (pruefStelle). Rein: kein Netz, keine Datenbank
// (Speichern, Lauf, Aufgabe: server/lib/fiaon-pruef-stand.ts).
//
// NIE gespeichert: der Code aus der SMS, die Unterschrift, das Kästchen „sofort beginnen“.
// ═══════════════════════════════════════════════════════════════════════════
import { selbstGruss, type SelbstMail } from "./fiaon-lead-selbst-pruefung";
import { vertragsNamePruefen } from "./fiaon-namen-titel";
import { PRUEF_BRANCHEN, PRUEF_EINKOMMEN, PRUEF_UMSATZ, PRUEF_ZWECKE, US_STAATEN, pruefStaat } from "./fiaon-pruef-phasen";

export type PruefSchritt = "start" | "person" | "anschrift" | "handy" | "vorhaben" | "zahlen" | "gesellschaft" | "name" | "leistungen" | "kapital" | "unterschrift";
export const PRUEF_SCHRITTE: readonly PruefSchritt[] = ["start", "person", "anschrift", "handy", "vorhaben", "zahlen", "gesellschaft", "name", "leistungen", "kapital", "unterschrift"];
/** „phasen“ = die geführte Prüfung, „seite“ = die ältere Fassung mit allem auf einer Seite. */
export type PruefStandArt = "phasen" | "seite";
/** Die Schritte, die es auf dieser Seite gibt (ohne „start“). */
export const PRUEF_WEG: Record<PruefStandArt, readonly PruefSchritt[]> = {
  phasen: PRUEF_SCHRITTE.slice(1),
  seite: ["person", "name", "unterschrift"],
};
export const istPruefSchritt = (x: unknown): x is PruefSchritt => PRUEF_SCHRITTE.includes(x as PruefSchritt);
/** Wie der Schritt im Office und im Chefbüro heißt. */
export const PRUEF_SCHRITT_TEXT: Record<PruefSchritt, string> = {
  start: "Noch nicht begonnen", person: "Name und Geburtsdatum", anschrift: "Anschrift", handy: "Handynummer bestätigen", vorhaben: "Vorhaben",
  zahlen: "Zahlen", gesellschaft: "Gesellschaft und Bundesstaat", name: "Name der Gesellschaft", leistungen: "Konto und Karte", kapital: "Kapital und Laufzeit", unterschrift: "Unterschrift",
};
export const pruefSchrittText = (s: PruefSchritt, art: PruefStandArt = "phasen"): string => (art === "seite" && s === "person" ? "Angaben zur Person" : PRUEF_SCHRITT_TEXT[s]);

// ── 1. Der Entwurf: was der Kunde getippt oder gewählt hat, auch halb ───────
export interface PruefEntwurf {
  /** Datum so, wie es im Feld steht, auch halb getippt (TT.MM.JJJJ). */
  person?: { vorname: string; nachname: string; geboren: string; geburtsort: string; staatsangehoerigkeit: string; strasse: string; plz: string; ort: string; land: "DE" | "AT" | "CH" };
  handy?: { nummer: string };
  vorhaben?: { branche: string; zwecke: string[] };
  zahlen?: { umsatz: string; einkommen: string; kredite: boolean | null; rateEur: string; restEur: string };
  art?: "neu" | "bestand";
  staat?: string;
  llc?: { wunsch: string; alternative1: string; alternative2: string };
  bestand?: { name: string; bundesstaat: string; eingetragenAm: string };
  karte?: boolean;
  usd?: number;
  jahre?: number;
  ft?: boolean;
}
const text = (x: unknown, max: number): string => String(typeof x === "string" ? x : "").replace(/[\u0000-\u001f<>]/g, " ").slice(0, max);
const obj = (x: unknown): Record<string, unknown> | null => (x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : null);
/** Die ältere Seite schickt JJJJ-MM-TT, die geführte TT.MM.JJJJ — gespeichert wird immer TT.MM.JJJJ. */
const datumDe = (x: string): string => { const m = x.match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${m[3]}.${m[2]}.${m[1]}` : x; };
const ausListe = (liste: readonly { wert: string }[], x: unknown): string => (liste.some((l) => l.wert === x) ? String(x) : "");

/** Prüft und säubert, was die Seite schickt: nur bekannte Felder, nur bekannte Werte, begrenzte Länge. Rein. */
export function pruefEntwurfAus(roh: unknown): PruefEntwurf {
  const r = obj(roh), aus: PruefEntwurf = {};
  if (!r) return aus;
  const p = obj(r.person);
  if (p) aus.person = {
    vorname: text(p.vorname, 80), nachname: text(p.nachname, 80), geboren: datumDe(text(p.geboren, 10).replace(/[^\d.-]/g, "")), geburtsort: text(p.geburtsort, 120), staatsangehoerigkeit: text(p.staatsangehoerigkeit, 120),
    strasse: text(p.strasse, 120), plz: text(p.plz, 5), ort: text(p.ort, 90), land: p.land === "AT" || p.land === "CH" ? p.land : "DE",
  };
  const h = obj(r.handy); if (h) aus.handy = { nummer: text(h.nummer, 40).replace(/[^\d+()/. -]/g, "") };
  const v = obj(r.vorhaben);
  if (v) aus.vorhaben = { branche: ausListe(PRUEF_BRANCHEN, v.branche), zwecke: (Array.isArray(v.zwecke) ? v.zwecke : []).map((z) => ausListe(PRUEF_ZWECKE, z)).filter((z, i, a) => z && a.indexOf(z) === i) };
  const z = obj(r.zahlen);
  if (z) aus.zahlen = { umsatz: ausListe(PRUEF_UMSATZ, z.umsatz), einkommen: ausListe(PRUEF_EINKOMMEN, z.einkommen), kredite: typeof z.kredite === "boolean" ? z.kredite : null, rateEur: text(z.rateEur, 14).replace(/[^\d.,]/g, ""), restEur: text(z.restEur, 14).replace(/[^\d.,]/g, "") };
  if (r.art === "neu" || r.art === "bestand") aus.art = r.art;
  const st = pruefStaat(r.staat); if (st) aus.staat = st.schluessel;
  const l = obj(r.llc); if (l) aus.llc = { wunsch: text(l.wunsch, 84), alternative1: text(l.alternative1, 84), alternative2: text(l.alternative2, 84) };
  const b = obj(r.bestand); if (b) aus.bestand = { name: text(b.name, 110), bundesstaat: US_STAATEN.includes(String(b.bundesstaat)) ? String(b.bundesstaat) : "", eingetragenAm: text(b.eingetragenAm, 7).replace(/[^\d.-]/g, "") };
  if (typeof r.karte === "boolean") aus.karte = r.karte;
  const zahl = (x: unknown, von: number, bis: number) => (typeof x === "number" && Number.isInteger(x) && x >= von && x <= bis ? x : undefined);
  const usd = zahl(r.usd, 1, 100_000_000); if (usd !== undefined) aus.usd = usd;
  const jahre = zahl(r.jahre, 1, 40); if (jahre !== undefined) aus.jahre = jahre;
  if (typeof r.ft === "boolean") aus.ft = r.ft;
  return aus;
}

/** Steht klein am Fuß der Seite, solange die Prüfung offen ist. */
export const PRUEF_SPEICHER_HINWEIS = "Ihre Eingaben werden automatisch gespeichert, damit Sie jederzeit und auf jedem Gerät weitermachen können. Ihre Unterschrift geben Sie erst mit dem Klick auf „Prüfung starten“ ab.";
export const PRUEF_WILLKOMMEN = "Willkommen zurück. Ihre Angaben sind gespeichert, Sie machen genau hier weiter.";
export const PRUEF_TEAM_HINWEIS = "Ansicht fürs Team: Genau hier steht der Kunde. Ihr könnt gemeinsam ausfüllen, unterschreiben kann nur er selbst an seinem Gerät.";
export const PRUEF_LEITUNG_HINWEIS = "Vorschau der Leitung: Genau hier steht der Kunde. Hier wird nichts gespeichert.";
export const PRUEF_TEAM_UNTERSCHRIFT = "Hier unterschreibt der Kunde selbst. Schicken Sie ihm bitte seinen Link.";

// ── 2. Wo steht der Kunde? ──────────────────────────────────────────────────
export interface PruefLage {
  art: PruefStandArt;
  /** Angaben zur Person stehen vollständig am Vertrag. */
  person: boolean;
  /** Handynummer bestätigt oder ohne Code weiter. */
  handy: boolean;
  vorhaben: boolean; zahlen: boolean;
  /** Name geprüft oder bestehende Gesellschaft eingetragen. */
  gesellschaft: boolean;
  leistungen: boolean;
  /** Die Gesamtprüfung ist gelaufen. */
  gesamt: boolean;
  /** Was zur Gesellschaft schon am Vertrag steht — zum Vergleich mit einer neuen, noch nicht geprüften Wahl. */
  vertrag?: { art: "neu" | "bestand"; staat: string | null };
}
const personVoll = (p: PruefEntwurf["person"]): boolean => !!p && p.vorname.trim().length >= 2 && p.nachname.trim().length >= 2 && !vertragsNamePruefen(p).nurTitel && /^\d{1,2}\.\d{1,2}\.\d{4}$/.test(p.geboren);
/** Der erste Schritt, der noch fehlt — weiter vorn darf niemand einsteigen, sonst fehlt am Ende etwas. */
export function pruefGrenze(l: PruefLage, e: PruefEntwurf): PruefSchritt {
  if (l.art === "seite") return !l.person ? "person" : !l.gesellschaft && !(e.llc?.wunsch ?? "").trim() ? "name" : "unterschrift";
  if (!l.person) return personVoll(e.person) ? "anschrift" : "person";
  if (!l.vorhaben) return l.handy ? "vorhaben" : "handy";
  if (!l.zahlen) return "zahlen";
  // Konto und Karte sind schon gewählt, nur der Name liegt nicht vor (Stand vor E-672): Der Bundesstaat steht dann im Vertrag.
  if (!l.gesellschaft) return (e.art === "neu" && e.staat) || l.leistungen ? "name" : "gesellschaft";
  if (!l.leistungen) return "leistungen";
  return l.gesamt ? "unterschrift" : "kapital";
}
/** Hat er an einem schon erledigten Schritt etwas geändert, das noch nicht geprüft ist? */
function offeneAenderung(s: PruefSchritt, l: PruefLage, e: PruefEntwurf): boolean {
  if (s === "person" || s === "anschrift") return !!e.person;
  if (s === "handy") return !!e.handy;
  if (s === "vorhaben") return !!e.vorhaben;
  if (s === "zahlen") return !!e.zahlen;
  if (s === "gesellschaft" && !l.gesellschaft) return !!e.art || !!e.staat; // gewählt, aber noch nicht „Weiter“
  if (s === "gesellschaft") return !!e.bestand && e.art === "bestand" || !!l.vertrag && (!!e.art && e.art !== l.vertrag.art || e.art !== "bestand" && !!e.staat && e.staat !== l.vertrag.staat);
  if (s === "leistungen") return e.karte !== undefined;
  if (s === "kapital") return e.usd !== undefined;
  return false;
}
/**
 * Genau die Stelle, an der es weitergeht: der gespeicherte Schritt, aber nie hinter dem ersten fehlenden Pflichtschritt.
 * Hat er nur zurückgeblättert und nichts geändert, geht es dort weiter, wo wirklich noch etwas fehlt (sonst hieße die Mail
 * „Unterschrift fehlt“ und öffnete das Kapital). null = noch nichts begonnen, dann kommt die Startseite.
 */
export function pruefStelle(gespeichert: PruefSchritt | null, l: PruefLage, e: PruefEntwurf): PruefSchritt | null {
  const angefangen = (gespeichert && gespeichert !== "start") || (l.art === "phasen" && l.person && (l.handy || l.vorhaben || l.zahlen)) || !!e.person;
  if (!angefangen) return null;
  const grenze = pruefGrenze(l, e);
  if (!gespeichert || gespeichert === "start") return grenze;
  const weg = PRUEF_WEG[l.art], g = weg.indexOf(gespeichert), n = weg.indexOf(grenze);
  return g < 0 || g > n || (g < n && !offeneAenderung(gespeichert, l, e)) ? grenze : gespeichert;
}
/** Was auf dem Weg bis zur Unterschrift noch offen ist, in Worten fürs Team. */
export function pruefFehlt(s: PruefSchritt | null, art: PruefStandArt): string[] {
  const weg = PRUEF_WEG[art], i = s && s !== "start" ? weg.indexOf(s) : 0;
  return weg.slice(Math.max(0, i)).map((x) => pruefSchrittText(x, art));
}

/** Was die Kundenseite vom Server bekommt. `da` = es gibt einen gespeicherten Stand (sonst hilft der Browser-Speicher von vor E-672). */
export interface PruefStandSicht { da: boolean; stelle: PruefSchritt | null; schritt: PruefSchritt | null; lage: PruefLage; entwurf: PruefEntwurf; codeOffen: boolean }

/** Was Office und Chefbüro je Prüfung zeigen. */
export interface PruefFortschritt {
  schritt: PruefSchritt; schrittText: string; nr: number; von: number; art: PruefStandArt; begonnen: boolean; fehlt: string[];
  /** ISO, letzter Klick des Kunden (nie wir, nie ein Automat). */
  zuletztAm: string | null; gerade: boolean; verlassen: boolean;
  /** Letzte Nachricht „genau hier weitermachen“. */
  mailAm: string | null;
  /** Öffnet die Prüfung genau an dieser Stelle. */
  link: string | null;
}

// ── 3. Wann ist es ein Abbruch? ─────────────────────────────────────────────
export const ABBRUCH_SCHALTER = "pruef_abbruch_an";
/** Prüfungen, die Justin selbst führt und die nie von selbst eine Mail bekommen (Nummern, mit Komma). */
export const ABBRUCH_NICHT = "pruef_abbruch_nicht";
export const ABBRUCH_VORGABE = {
  /** Seite verlassen → so viele Minuten Ruhe, dann gilt es als Abbruch (wer nur die SMS liest, ist längst zurück). */
  verlassenMin: 8,
  /** Seite noch offen, aber nichts bewegt sich. */
  stillMin: 20,
  /** Nur angesehen, nichts begonnen. */
  startMin: 60,
  /** Vor der Unterschrift weggegangen: Das Team weiß es schon nach so vielen Minuten, vor der Mail. */
  meldenMin: 4,
  /** Direkt nach dem eigenen Klick darf die Mail auch spät abends kommen — so lange nach dem Verlassen. */
  frischMin: 45,
  /** Danach nur noch tagsüber und höchstens so viele Stunden später. */
  spaetestensStd: 24,
  stundeVon: 8, stundeBis: 20,
  proTag: 2, abstandMin: 45,
  /** Kommt er Tage später wieder und bleibt am selben Schritt stehen: noch einmal, höchstens so oft und mit so viel Abstand. */
  jeSchritt: 2, wiederStd: 48,
  /** Vor und nach einem Termin, einem Gespräch oder einer anderen Mail ist Ruhe. */
  nachGespraechMin: 20, nachMailMin: 30, terminVorStd: 2,
} as const;
const V = ABBRUCH_VORGABE;
export type AbbruchArt = `abbruch_${PruefSchritt}`;
export const abbruchArt = (s: PruefSchritt): AbbruchArt => `abbruch_${s}`;
export const ABBRUCH_ARTEN: readonly AbbruchArt[] = PRUEF_SCHRITTE.map(abbruchArt);
export const istAbbruch = (a: string): boolean => a.startsWith("abbruch_");

export interface AbbruchStand {
  jetzt: Date; schritt: PruefSchritt;
  /** Letzter Klick des Kunden. */
  zuletzt: Date | null;
  /** Hat die Seite „verlassen“ gemeldet (und kam danach nichts mehr)? */
  verlassen: boolean;
}
/** Ist der Kunde weg? Rein: gleicher Stand, gleiche Antwort. */
export function istAbgebrochen(s: AbbruchStand): boolean {
  if (!s.zuletzt) return false;
  const min = (s.jetzt.getTime() - s.zuletzt.getTime()) / 60_000;
  if (min > V.spaetestensStd * 60) return false;
  return min >= (s.schritt === "start" ? V.startMin : s.verlassen ? V.verlassenMin : V.stillMin);
}
/** Soll das Team es jetzt wissen? Nur ansehen zählt nicht; vor der Unterschrift geht es am schnellsten. */
export function istMeldung(s: AbbruchStand): boolean {
  if (s.schritt === "start" || !s.zuletzt) return false;
  const min = (s.jetzt.getTime() - s.zuletzt.getTime()) / 60_000;
  return istAbgebrochen(s) || (s.schritt === "unterschrift" && s.verlassen && min >= V.meldenMin && min <= V.spaetestensStd * 60);
}
export type AbbruchWahl = { art: AbbruchArt } | { warten: string };
/** Geht jetzt die Mail zu diesem Schritt hinaus? */
export function abbruchWahl(s: AbbruchStand & { stunde: number; tag: string; gesendet: readonly { art: string; tag: string; am?: string }[] }): AbbruchWahl {
  if (!istAbgebrochen(s)) return { warten: s.zuletzt && s.jetzt.getTime() - s.zuletzt.getTime() > V.spaetestensStd * 3_600_000 ? "liegt länger zurück, die tägliche Erinnerung übernimmt" : "ist noch auf der Seite" };
  const art = abbruchArt(s.schritt);
  const schon = s.gesendet.filter((g) => g.art === art), zuletztDazu = Math.max(0, ...schon.map((g) => Date.parse(g.am ?? "") || Date.parse(`${g.tag}T12:00:00Z`) || 0));
  if (schon.length >= V.jeSchritt || (schon.length && s.jetzt.getTime() - zuletztDazu < V.wiederStd * 3_600_000)) return { warten: "zu diesem Schritt schon geschrieben" };
  const heute = s.gesendet.filter((g) => g.tag === s.tag);
  if (heute.length >= V.proTag) return { warten: "heute schon zweimal geschrieben" };
  // Nur angesehen: keine zweite Mail am Tag. Wer begonnen hat, bekommt sie auch nach der Erinnerung von heute, mit Abstand.
  if (s.schritt === "start" && heute.length) return { warten: "heute schon geschrieben" };
  const letzte = Math.max(0, ...s.gesendet.map((g) => Date.parse(g.am ?? "") || 0));
  if (letzte && s.jetzt.getTime() - letzte < V.abstandMin * 60_000) return { warten: "Abstand zur letzten Mail" };
  const min = (s.jetzt.getTime() - s.zuletzt!.getTime()) / 60_000;
  if (min > V.frischMin && (s.stunde < V.stundeVon || s.stunde >= V.stundeBis)) return { warten: "Nachtruhe" };
  return { art };
}

// ── 4. Die Mail zu genau diesem Schritt ─────────────────────────────────────
export interface AbbruchMailEingabe {
  jetzt: Date; anredeName: string; schritt: PruefSchritt; art: PruefStandArt; link: string; bisText: string;
  terminLink: string | null; vorgang: string; ansprechperson: string | null;
}
type Baustein = { betreff: string; titel: string; absaetze: string[]; jetzt: string; dauer: string };
export function abbruchMail(e: AbbruchMailEingabe): SelbstMail {
  const ruft = e.ansprechperson ? `${e.ansprechperson} ruft` : "wir rufen";
  const T: Record<PruefSchritt, Baustein> = {
    start: {
      betreff: "Ihre Prüfung liegt für Sie bereit", titel: "Alles ist für Sie vorbereitet.", jetzt: "Ihre Prüfung", dauer: "etwa vier Minuten",
      absaetze: ["Sie haben sich Ihre Prüfung eben angesehen. Ihr Name und Ihr Wunsch sind schon eingetragen, es folgen nur noch wenige kurze Fragen.", "Zum Start zahlen Sie nichts. Sie können jederzeit unterbrechen, jede Eingabe wird automatisch gespeichert."],
    },
    person: e.art === "seite" ? {
      betreff: "Ihre Angaben zur Person fehlen noch", titel: "Ihre Angaben, dann geht es weiter.", jetzt: "Ihre Angaben zur Person", dauer: "etwa zwei Minuten",
      absaetze: ["Ihre Prüfung ist geöffnet, es fehlen noch Ihr Geburtsdatum und Ihre Anschrift.", "Der Knopf öffnet genau diese Stelle. Was Sie schon eingetragen haben, ist gespeichert."],
    } : {
      betreff: "Ihre Angaben zur Person fehlen noch", titel: "Name und Geburtsdatum genügen.", jetzt: "Ihr Name und Ihr Geburtsdatum", dauer: "etwa vier Minuten",
      absaetze: ["Ihre Prüfung ist begonnen. Als Nächstes brauchen wir nur Ihren Namen und Ihr Geburtsdatum.", "Der Knopf öffnet genau diese Stelle, auch auf einem anderen Gerät."],
    },
    anschrift: {
      betreff: "Ihre Anschrift fehlt noch", titel: "Weiter mit Ihrer Anschrift.", jetzt: "Ihre Anschrift", dauer: "etwa vier Minuten",
      absaetze: ["Ihr Name und Ihr Geburtsdatum sind gespeichert. Als Nächstes kommt Ihre Anschrift.", "Beginnen Sie einfach mit der Straße, die Seite schlägt Ihnen die vollständige Anschrift vor."],
    },
    handy: {
      betreff: "Ihre Handynummer fehlt noch", titel: "Ein kurzer Code, dann geht es weiter.", jetzt: "Handynummer bestätigen", dauer: "etwa drei Minuten",
      absaetze: ["Ihre Angaben zur Person sind gespeichert. Es fehlt noch die Bestätigung Ihrer Handynummer.", "Auf der Seite fordern Sie mit einem Klick einen neuen Code an. Kommt keine SMS an, geht es dort auch ohne Code weiter."],
    },
    vorhaben: {
      betreff: "Zwei Fragen zu Ihrem Vorhaben", titel: "Zwei Klicks zu Ihrem Vorhaben.", jetzt: "Ihr Vorhaben", dauer: "etwa drei Minuten",
      absaetze: ["Ihre Angaben zur Person sind gespeichert. Jetzt möchten wir wissen, in welcher Branche Sie arbeiten und wofür Sie das Kapital einsetzen.", "Sie wählen beides einfach aus, tippen müssen Sie nichts."],
    },
    zahlen: {
      betreff: "Ihre Zahlen fehlen noch", titel: "Ungefähre Angaben genügen.", jetzt: "Ihre Zahlen im Überblick", dauer: "etwa zwei Minuten",
      absaetze: ["Ihr Vorhaben ist gespeichert. Es fehlen noch Ihr Umsatz, Ihr Einkommen und Ihre laufenden Kredite.", "Ungefähre Angaben genügen, Nachweise brauchen Sie dafür nicht."],
    },
    gesellschaft: {
      betreff: "Ihre US-Gesellschaft fehlt noch", titel: "Neu gründen oder mitbringen.", jetzt: "Ihre US-Gesellschaft", dauer: "etwa zwei Minuten",
      absaetze: ["Ihre Zahlen sind gespeichert. Als Nächstes wählen Sie, ob wir eine US-Gesellschaft für Sie gründen oder ob Sie schon eine haben.", "Für die Gründung stehen Florida, Wyoming und Delaware bereit. Die Vorteile sehen Sie direkt auf der Seite."],
    },
    name: {
      betreff: "Der Name Ihrer Gesellschaft fehlt noch", titel: "Wie soll Ihre Gesellschaft heißen?", jetzt: "Der Name Ihrer Gesellschaft", dauer: "etwa zwei Minuten",
      absaetze: ["Ihre Angaben sind bis hierher gespeichert. Es fehlt noch der Name Ihrer US-Gesellschaft.", "Tragen Sie Ihren Wunschnamen ein. Ob er zu den Regeln des US-Registers passt, prüfen wir gleich auf der Seite."],
    },
    leistungen: {
      betreff: "Ihre Auswahl zu Konto und Karte fehlt", titel: "US-Bankkonto und US-Kreditkarte.", jetzt: "Konto und Karte", dauer: "etwa eine Minute",
      absaetze: ["Ihre Gesellschaft ist gespeichert. Jetzt wählen Sie noch, ob wir zum US-Bankkonto auch eine US-Kreditkarte für Sie beantragen.", "Danach folgen nur noch Ihr Kapital und Ihre Unterschrift."],
    },
    kapital: {
      betreff: "Ihre Wunschsumme fehlt noch", titel: "Wie viel Kapital soll es sein?", jetzt: "Ihr Kapital und die Laufzeit", dauer: "etwa eine Minute",
      absaetze: ["Ihre Prüfung ist fast vollständig, alles ist gespeichert. Sie stellen noch Ihr Kapital und die Laufzeit ein, die Monatsrate sehen Sie sofort.", "Danach fehlt nur noch Ihre Unterschrift."],
    },
    unterschrift: {
      betreff: "Ihre Unterschrift fehlt noch", titel: "Nur noch Ihre Unterschrift.", jetzt: "Ihre Unterschrift", dauer: "etwa eine Minute",
      absaetze: ["Ihre Prüfung ist vollständig ausgefüllt, und alles ist gespeichert. Es fehlt nur noch Ihre Unterschrift.", `Sie lesen Ihre Unterlagen dort noch einmal in Ruhe und unterschreiben direkt auf dem Bildschirm. Mit dem Klick auf „Prüfung starten“ sieht sich unsere Compliance alles an, und ${ruft} Sie mit dem Ergebnis an.`],
    },
  };
  const t = T[e.schritt], begonnen = e.schritt !== "start";
  const knopf = !begonnen ? "Prüfung starten" : e.schritt === "unterschrift" ? "Jetzt unterschreiben" : "Genau hier weitermachen";
  const anrede = `${selbstGruss(e.jetzt)}${e.anredeName ? ` ${e.anredeName}` : ""},`;
  // E-683: erst die Prüfung, ein Gespräch nur, wenn er wirklich Hilfe braucht (derselbe Satz wie PRUEF_HILFE_SATZ in fiaon-pruef-erinnerung.ts).
  const fussnote = "Kommen Sie an einer Stelle nicht weiter? Antworten Sie einfach auf diese Mail, dann helfen wir Ihnen.";
  const stand: SelbstMail["stand"] = [
    { text: begonnen ? "Bisher eingetragen" : "Ihre Anfrage", zusatz: begonnen ? "gespeichert, nichts geht verloren" : "Ihr Name und Ihr Wunsch sind da", zustand: "da" },
    { text: t.jetzt, zusatz: `noch ${t.dauer} bis zum Ende, reserviert bis ${e.bisText}`, zustand: "jetzt" },
    { text: "Ihr Ergebnis", zusatz: `persönlich am Telefon${e.ansprechperson ? ` von ${e.ansprechperson}` : ""}, meist innerhalb weniger Stunden`, zustand: "offen" },
  ];
  const klar = [anrede, "", ...t.absaetze.flatMap((a) => [a, ""]), ...stand.map((x) => `${x.text}: ${x.zusatz}`), "", `${knopf}: ${e.link}`, "", fussnote].join("\n");
  return { betreff: t.betreff, preheader: t.absaetze[0], titel: t.titel, anrede, absaetze: t.absaetze, daten: stand.map((x) => ({ label: x.text, wert: x.zusatz })), knopf: { text: knopf, url: e.link }, fussnote, vorgang: e.vorgang, stand, text: klar };
}
