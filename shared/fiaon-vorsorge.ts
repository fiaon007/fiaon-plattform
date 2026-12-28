// ═══════════════════════════════════════════════════════════════════════════
// FIAON — „IHR VORSORGE-ÜBERBLICK“ UND DIE SELBSTBUCHUNG BEIM PARTNER (E-487 (09.11.2026))
//
// Justin (09.11.2026): „für alle Privatkunden eine Mail, ob wer seine Finanzierungschancen mit der passenden Absicherung
// absichern will, und direkt einen Termin beim Partner buchen“. Daraus wurde der saubere Weg (Plan p2):
//   1. „Ihr Vorsorge-Überblick“ — FIAONs EIGENE Leistung: Der Kunde hält fest, welche Vorsorge-Themen ihm wichtig sind.
//      FIAON fragt nur das Thema und empfiehlt nichts (nur Tippgeber, § 34d GewO). Nie mit Finanzierung verknüpft.
//   2. Auf Wunsch ein kostenloses Gespräch beim Partner (Lieferstrecke E-386) — selbst gebucht, mit eigener Einwilligung im
//      Wortlaut (Ich-Form, Kästchen NIE vorangekreuzt), Kanal „kundenbereich“, IP und Browser-Kennung.
//      E-617 (21.12.2026): die neue Terminseite — Themen (shared/fiaon-partner-gespraech.ts), Foto und Direktkontakt des Partners,
//      Verschieben und Absagen durch den Kunden, Nachricht an den Partner, Kalendereintrag.
//   3. Maras Mail „Ihr Vorsorge-Überblick“ (server/mail/vorlagen/vorsorge.ts) — geht erst, wenn Justin im Chefbüro ›
//      Mailwerk freigibt; je Mensch genau eine, höchstens 60 am Tag, 09–19 Uhr Berlin.
// Diese Datei hält die Texte und die REINEN Regeln, die Seite, Kundenbereich, Server und Prüfstand gleich lesen
// (scripts/pruef-vorsorge.ts). Der Wortlaut der Einwilligung steht genau hier und nur hier.
// DATENSCHUTZ: Das Repo ist öffentlich (E-242) — hier stehen KEINE Partner- oder Kundendaten.
// ═══════════════════════════════════════════════════════════════════════════
import { koopPartnerImSatz } from "./fiaon-koop-lieferung";
import { gespraechThemenImSatz, type GespraechProfil } from "./fiaon-partner-gespraech";

// ═══════════════════════════════════════════════════════════════════════════
// DIE EINWILLIGUNG DER SELBSTBUCHUNG
// ═══════════════════════════════════════════════════════════════════════════
/** Fassung des Wortlauts unten — steht an jeder gespeicherten Einwilligung. Neuer Text = neue Fassung. */
export const VORSORGE_FASSUNG = "KOOP-EW-SELBST-2026-12-21";

export type VorsorgePartnerText = { anrede?: string; vorname?: string; nachname?: string; firma?: string };

/**
 * DER WORTLAUT, den der Kunde selbst liest und mit einem eigenen, nicht vorangekreuzten Kästchen bestätigt (Art. 6 Abs. 1
 * Buchst. a, Art. 7 DSGVO; § 7 Abs. 2 Nr. 1 UWG). Er nennt den Empfänger mit Namen, die Daten, den Zweck, die Kontaktwege, was
 * FIAON zurück erfährt, und den Widerruf. E-617 (21.12.2026): mehrere Themen, die freiwillige Nachricht und die Rückmeldung „ob das
 * Gespräch stattgefunden hat“ — kürzer als vorher; dass FIAON nicht berät und keine Provision bekommt, steht daneben
 * (VORSORGE_TEXTE.fiaonSatz), nicht im Ja selbst.
 */
export function vorsorgeEinwilligungText(partner: VorsorgePartnerText, themen: readonly string[], opts: { rolle?: unknown; nachricht?: boolean } = {}): string {
  const frau = partner.anrede === "Frau";
  // Die Rolle im Dativ: „selbstständiger Vermögensberater“ → „selbstständigem Vermögensberater“ (bei Frau „…e …in“ → „…er …in“).
  const rolle = vorsorgeRolle(opts.rolle, partner.anrede);
  const rolleSatz = frau ? rolle.replace(/^(\S+?)e(\s)/, "$1er$2") : rolle.replace(/^(\S+?)er(\s)/, "$1em$2");
  const an = frau ? "sie" : "ihn";
  const er = frau ? "Sie" : "Er";
  const von = frau ? "ihr" : "ihm";
  const daten = ["meinen Namen", "meine Telefonnummer", "meine E-Mail-Adresse", themen.length > 1 ? "meine Themen" : "mein Thema", "den Termin", ...(opts.nachricht ? ["meine Nachricht"] : [])];
  return [
    `Ich möchte ein kostenloses Gespräch über ${gespraechThemenImSatz(themen)} mit ${koopPartnerImSatz(partner)}, ${rolleSatz} und ${frau ? "Partnerin" : "Partner"} von FIAON.`,
    `Dafür gibt FIAON ${daten.slice(0, -1).join(", ")} und ${daten[daten.length - 1]} an ${an} weiter.`,
    `${er} darf mich zu diesem Gespräch anrufen und mir dazu E-Mails schreiben.`,
    `FIAON erfährt von ${von} nur, ob das Gespräch stattgefunden hat.`,
    "Ich kann mein Ja jederzeit für die Zukunft widerrufen, zum Beispiel per E-Mail an support@fiaon.com.",
  ].join(" ");
}

/** Was der Kunde für fehlende Akten-Angaben selbst bestätigt — eigene Kästchen, nie vorangekreuzt. */
export const VORSORGE_BESTAETIGEN: Record<"wohnsitz_de" | "volljaehrig", string> = {
  wohnsitz_de: "Ich wohne in Deutschland.",
  volljaehrig: "Ich bin volljährig.",
};

/**
 * Was zur Einwilligung gespeichert wird: der Wortlaut, WIE er gegeben wurde (selbst, mit Kästchen und Knopf) und welche
 * Angaben der Kunde dazu bestätigt hat. Der Partnerbrief sagt „im FIAON-Kundenbereich selbst erteilt“.
 */
export function vorsorgeWortlaut(text: string, bestaetigt: readonly string[]): string {
  const dazu = (["wohnsitz_de", "volljaehrig"] as const).filter((k) => bestaetigt.includes(k)).map((k) => VORSORGE_BESTAETIGEN[k]);
  return `${text} — Vom Kunden selbst erteilt: eigenes Kästchen angehakt (nicht vorangekreuzt) und „Termin buchen“ gedrückt.${dazu.length ? ` Selbst bestätigt: ${dazu.join(" ")}` : ""}`;
}

// ═══════════════════════════════════════════════════════════════════════════
// DER PARTNER AUF DER SEITE: Name und Rolle
// ═══════════════════════════════════════════════════════════════════════════
/** „Herr Max Muster“ — wie der Name über der Rolle steht (Nominativ; im Satz heißt es „mit Herrn …“). */
export function vorsorgePartnerName(p: VorsorgePartnerText): string {
  const name = `${String(p.vorname ?? "").trim()} ${String(p.nachname ?? "").trim()}`.trim();
  return p.anrede === "Herr" || p.anrede === "Frau" ? `${p.anrede} ${name}` : name;
}

/**
 * Die Rolle unter dem Namen. Was nur für EINEN Partner gilt („selbstständiger Vermögensberater“), steht nicht im Code,
 * sondern am Vertrag (schalter.rolle, Chefbüro › Geschäftspartner). Ohne Eintrag gilt die Rolle aus der Einwilligung.
 */
export function vorsorgeRolle(roh: unknown, anrede: string | undefined): string {
  const eigene = String(roh ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
  if (eigene) return eigene;
  return anrede === "Frau" ? "selbstständige Beraterin" : "selbstständiger Berater";
}
/** „selbstständiger Berater, Partner von FIAON“ (bei Frau „…, Partnerin von FIAON“). */
export function vorsorgeRollenZeile(roh: unknown, anrede: string | undefined): string {
  return `${vorsorgeRolle(roh, anrede)}, ${anrede === "Frau" ? "Partnerin" : "Partner"} von FIAON`;
}
/** Erlaubte Zeichen für die Rolle (Chefbüro): Buchstaben, Leerzeichen, Bindestrich, Punkt, „&“ — höchstens 60 Zeichen. */
export function vorsorgeRolleGueltig(roh: unknown): boolean {
  const s = String(roh ?? "").trim();
  return s === "" || (s.length <= 60 && /^[A-Za-zÄÖÜäöüß .&-]+$/.test(s));
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE TEXTE (Sie-Form; kein „bis zu“, kein Bank-Satz, keine Verknüpfung mit Finanzierung, FIAON empfiehlt nichts)
// ═══════════════════════════════════════════════════════════════════════════
export const VORSORGE_TEXTE = {
  /** E-617: Die Seite heißt nach dem, was der Kunde bekommt. */
  titel: "Ihr persönliches Gespräch",
  karteTitel: "Ein Gespräch nur für Ihre Pläne",
  karteText: "Ihr Thema, Ihre Zeit: Suchen Sie sich in zwei Minuten einen kostenlosen Termin aus.",
  karteKnopf: "Termin aussuchen",
  gespeichert: "Gemerkt. Ihre Themen stehen beim nächsten Besuch schon bereit.",
  schritt1: "Worüber möchten Sie sprechen?",
  schritt1Hinweis: "Tippen Sie an, was zu Ihnen passt, höchstens vier Themen.",
  merken: "Themen merken, Termin später aussuchen",
  gemerkt: "Themen gemerkt",
  zeitFrage: "Wann passt es Ihnen?",
  artFrage: "Wie möchten Sie sprechen?",
  letzterSchritt: "Alles richtig so?",
  keineZeiten: "In den nächsten drei Wochen ist gerade kein Termin frei. Schauen Sie in ein paar Tagen wieder vorbei oder nehmen Sie direkt Kontakt auf.",
  einwilligungKaestchen: "Ja, damit bin ich einverstanden.",
  knopf: "Termin buchen",
  bucht: "Wird gebucht …",
  gebuchtTitel: "Ihr Termin steht.",
  gebuchtText: "Die Bestätigung ist auf dem Weg in Ihr Postfach.",
  verschieben: "Termin verschieben",
  verschoben: "Verschoben. Die neue Bestätigung ist auf dem Weg in Ihr Postfach.",
  absagen: "Termin absagen",
  abgesagt: "Erledigt. Der Termin ist abgesagt, und Ihr Gesprächspartner weiß Bescheid.",
  keinInteresse: "Kein Interesse, bitte nicht mehr danach fragen",
  keinInteresseDanke: "In Ordnung, wir fragen nicht mehr danach. Die Seite bleibt für Sie offen.",
  voll: "Gerade sind alle Gesprächsplätze vergeben. Schauen Sie in ein paar Tagen wieder vorbei oder nehmen Sie direkt Kontakt auf.",
  // E-487 Nachbesserung (09.11.2026): Je Kunde ein offener Termin — auch der Server lehnt einen zweiten ab (Tab, Link).
  terminOffen: "Sie haben schon einen Termin. Sie können ihn verschieben oder absagen.",
  keinPartner: "Gerade ist kein Gespräch buchbar. Schauen Sie gern in ein paar Tagen wieder vorbei.",
  nichtMoeglich: "Ein Gespräch über FIAON ist für Ihr Konto gerade nicht möglich. Bei Fragen erreichen Sie uns unter support@fiaon.com.",
  nurDeutschland: "Diese Gespräche gibt es derzeit nur bei Wohnsitz in Deutschland.",
  kontaktFehlt: "Für einen Termin brauchen wir Ihre Telefonnummer und Ihre E-Mail-Adresse. Schreiben Sie uns kurz an support@fiaon.com, dann ergänzen wir sie.",
  /** Wer hier was tut — steht auf der Seite, in der Karte und in der Bestätigung. */
  fiaonSatz: "FIAON macht den Termin, das Gespräch führt Ihr Gesprächspartner selbst. FIAON empfiehlt keine Produkte und bekommt dafür keine Provision. Ihre FIAON-Leistungen sind davon unabhängig.",
  vorschau: "Vorschau: So sieht der Kunde seine Seite. Gebucht wird hier nichts.",
  linkAbgelaufen: "Dieser Link ist abgelaufen. In Ihrem Kundenbereich finden Sie jederzeit einen neuen, oder schreiben Sie uns kurz an welcome@fiaon.com.",
  linkUngueltig: "Dieser Link funktioniert nicht. Bitte nutzen Sie den Knopf aus unserer E-Mail oder Ihren Kundenbereich.",
  fehler: "Das hat gerade nicht geklappt. Bitte versuchen Sie es in einer Minute noch einmal.",
} as const;

/** Wer hier was tut. Berechnet FIAON dem Partner einen Betrag je Termin, steht es da (§ 5a Abs. 4 UWG) — nie eine Provision. */
export function vorsorgeFiaonSatz(verguetet: boolean): string {
  return verguetet ? VORSORGE_TEXTE.fiaonSatz.replace("und bekommt dafür keine Provision.", "und bekommt keine Provision, sondern vom Gesprächspartner einen festen Betrag je Termin.") : VORSORGE_TEXTE.fiaonSatz;
}

/** Kundentexte zu den Fehler-Kennungen des Kerns (koopKontaktAnlegen) — nie ein interner Satz an Kunden. */
export function vorsorgeFehlerText(code: string | undefined, bestaetigen: readonly string[] = []): string {
  switch (code) {
    case "einwilligung": return "Bitte setzen Sie zuerst das Häkchen bei Ihrer Einwilligung.";
    case "thema": return "Bitte wählen Sie mindestens ein Thema.";
    case "notiz": return "Bitte lassen Sie Angaben zu Gesundheit, Einkommen oder Schulden hier weg. Das besprechen Sie persönlich.";
    case "telefon": return "Bitte prüfen Sie die Telefonnummer.";
    case "art": return "Bitte wählen Sie, wie Sie sprechen möchten.";
    case "termin": case "nicht_frei": return "Dieser Termin ist gerade vergeben worden. Bitte wählen Sie einen anderen.";
    case "sperre": return VORSORGE_TEXTE.voll;
    case "exklusiv": return "Zu einem dieser Themen haben Sie schon ein Gespräch bei einem anderen Partner.";
    case "termin_offen": return VORSORGE_TEXTE.terminOffen;
    case "bestaetigen": return bestaetigen.includes("wohnsitz_de") ? "Bitte bestätigen Sie noch, dass Sie in Deutschland wohnen." : "Bitte bestätigen Sie noch, dass Sie volljährig sind.";
    case "partner": return "Dieses Gespräch ist gerade nicht buchbar. Bitte laden Sie die Seite neu.";
    case "kandidat": return VORSORGE_TEXTE.nichtMoeglich;
    default: return VORSORGE_TEXTE.fehler;
  }
}

/**
 * E-487 Nachbesserung (09.11.2026, Gutachten): Ist gerade WIRKLICH ein Gespräch buchbar? Mindestens ein aktiver Vorsorge-Partner
 * ohne Sperre (keine Zeiten, Wunschmenge der Woche, Start-Rahmen, Ruhen) und mit mindestens einem freien Termin. Vorher reichte
 * „ein aktiver Partner“ — dann gingen Mails raus, deren Empfänger nur „alle Gesprächsplätze vergeben“ lasen. Eine Regel für
 * Takt und Tür (server/lib/fiaon-vorsorge-einladung.ts) und die Karte im Mailwerk.
 */
export function vorsorgePartnerBuchbar(partner: readonly { sperre: string | null; freieTermine: number }[]): boolean {
  return partner.some((p) => !p.sperre && p.freieTermine > 0);
}

// ═══════════════════════════════════════════════════════════════════════════
// WAS SEITE, KUNDENBEREICH UND SERVER AUSTAUSCHEN
// ═══════════════════════════════════════════════════════════════════════════
export interface VorsorgeSlot { iso: string; tag: string; zeit: string; text: string }
export interface VorsorgePartner {
  angebotId: number;
  /** E-617: Name, Foto, Rolle, Vorstellung, Direktkontakt und Büro — aus der Partner-Akte und seinem Profil. */
  profil: GespraechProfil;
  /** Für den Wortlaut der Einwilligung (dieselbe Funktion im Browser und im Server). */
  partnerFuerText: VorsorgePartnerText;
  /** Die Rolle ohne „Partner von FIAON“ — für den Wortlaut. */
  rolleRoh: string;
  /** FIAON berechnet diesem Partner einen Betrag je Termin (vorsorgeFiaonSatz). */
  verguetet: boolean;
  arten: { key: string; text: string }[];
  dauerMin: number;
  termine: VorsorgeSlot[];
  /** Gerade keine neuen Gespräche (Wunschmenge der Woche, Ruhen …) — der Kunde liest VORSORGE_TEXTE.voll. */
  voll: boolean;
  themen: { key: string; titel: string; frage: string }[];
}
/** E-617: der gebuchte Termin auf der Seite — mit Kalender und Direktkontakt. */
export interface VorsorgeTermin {
  id: number; angebotId: number; iso: string; dauerMin: number; text: string; art: string; artKey: string;
  themen: string; profil: GespraechProfil; ics: string; google: string; verschiebbar: boolean; nachricht: string | null; video: string | null;
}
export type VorsorgeStand = "frage" | "gewuenscht" | "termin" | "abgelehnt";
export interface VorsorgeLage {
  ok: true;
  /** Etwas zeigen? (Karte im Kundenbereich: nur mit aktivem Partner, ohne Sperre, ohne „kein Interesse“.) */
  zeigen: boolean;
  /** Ein Gespräch ist buchbar (Partner aktiv, Kontaktdaten da, keine Sperre). */
  buchbar: boolean;
  /** Kundentext, wenn etwas nicht geht — sonst null. */
  hinweis: string | null;
  /** Vorschau aus dem Chefbüro: nichts wird gespeichert. */
  vorschau: boolean;
  name: string;
  /** E-617: Vorname für die Begrüßung; die Nummer nur in Teilen (der Link kann weitergegeben werden). */
  vorname: string;
  telefonMaske: string;
  ueberblick: { themen: string[]; am: string | null };
  partner: VorsorgePartner[];
  termin: VorsorgeTermin | null;
  stand: VorsorgeStand;
  bestaetigen: ("wohnsitz_de" | "volljaehrig")[];
  fassung: string;
  /** E-617: die Terminseite (persönlicher Link) — die Karte im Kundenbereich führt dorthin. */
  seite: string | null;
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE MAIL: KREIS, MERKMALE, SPERRGRÜNDE — die Entscheidung über jeden Menschen (rein, ohne Datenbank)
//
// Die Datenbank liefert je Mensch mit bezahltem Stufenpaket nur FAKTEN (server/lib/fiaon-vorsorge-einladung.ts,
// merkmaleSql). WER angeschrieben wird, entscheidet allein diese Funktion — für Zählung, Vorschau, Takt und Tür gleich.
// ═══════════════════════════════════════════════════════════════════════════
/** E-617: „alle“ = Grün + Gelb und dazu Kunden mit einer offenen, überfälligen Rate (alle anderen Sperren gelten weiter). */
// E-655 (28.12.2026): „privat“ = dazu alle Privatpersonen mit Antrag oder Eintrag in unserer Lead-Liste, die nichts bezahlt haben.
export type VorsorgeKreis = "gruen" | "gruen_gelb" | "alle" | "privat";
export const VORSORGE_KREISE: readonly VorsorgeKreis[] = ["gruen", "gruen_gelb", "alle", "privat"];
/** Unbekannt oder leer heißt der ENGERE Kreis. */
export function vorsorgeKreisAus(roh: unknown): VorsorgeKreis {
  const k = String(roh ?? "").trim().toLowerCase();
  return k === "gruen_gelb" || k === "alle" || k === "privat" ? k : "gruen";
}

/** Die Einstellungen in fiaon_settings — EXAKT diese Namen. Geschrieben nur über „Freigeben“/„Anhalten“ im Mailwerk. */
export const VORSORGE_SCHALTER = { an: "vorsorge_mail_an", kreis: "vorsorge_mail_kreis", freigabe: "vorsorge_mail_freigabe" } as const;
/**
 * E-617 (22.12.2026): Die Terminseite für Kunden — VORGABE ZU. Solange sie zu ist, zeigt der Kundenbereich keine Karte, ein
 * persönlicher Link bucht nichts, und Maras Mail lässt sich nicht freigeben. Ein stehender Termin bleibt immer zu sehen. Die Vorschau
 * und der Partnerbereich laufen davon unabhängig (so sieht der Partner alles vorher). Geschrieben nur über das Mailwerk (Inhaber).
 */
export const VORSORGE_SEITE_SCHALTER = "gespraech_kunden_an" as const;
export interface VorsorgeFreigabe { am: string; von: string; kreis: VorsorgeKreis; angehaltenAm: string | null; angehaltenVon: string | null }
export interface VorsorgeEinstellungen { an: boolean; kreis: VorsorgeKreis; freigabe: VorsorgeFreigabe | null }
/**
 * Die Einstellungen aus rohen Werten — rein (Prüfstand). VORGABE AUS: Nur der Wert „1“ schaltet ein; fehlt die Zeile,
 * ist sie leer oder unlesbar, geht nichts raus. Der Kreis fällt im Zweifel auf den engeren („gruen“).
 */
export function vorsorgeEinstellungenAus(roh: Record<string, unknown>): VorsorgeEinstellungen {
  let freigabe: VorsorgeFreigabe | null = null;
  try {
    const f = JSON.parse(String(roh[VORSORGE_SCHALTER.freigabe] ?? "")) as Record<string, unknown>;
    if (f && typeof f === "object" && typeof f.am === "string") {
      freigabe = {
        am: f.am, von: String(f.von ?? ""), kreis: vorsorgeKreisAus(f.kreis),
        angehaltenAm: typeof f.angehaltenAm === "string" ? f.angehaltenAm : null, angehaltenVon: typeof f.angehaltenVon === "string" ? f.angehaltenVon : null,
      };
    }
  } catch { /* keine Freigabe gespeichert */ }
  return { an: String(roh[VORSORGE_SCHALTER.an] ?? "").trim() === "1", kreis: vorsorgeKreisAus(roh[VORSORGE_SCHALTER.kreis]), freigabe };
}
export const VORSORGE_KREIS_TEXT: Record<VorsorgeKreis, { titel: string; text: string }> = {
  gruen: {
    titel: "Grün",
    text: "Bezahlt, Deutschland, ungekündigt — und der Hinweis nach § 7 Abs. 3 UWG stand schon bei der Erhebung der Adresse (erster Antrag ab 02.09.2026, 12:35 Uhr).",
  },
  gruen_gelb: {
    titel: "Grün + Gelb",
    text: "Bezahlt, Deutschland, ungekündigt — auch Kunden, deren erster Antrag vor dem Widerspruchs-Hinweis lag.",
  },
  alle: {
    titel: "Alle zahlenden Kunden",
    text: "Grün + Gelb und dazu Kunden mit einer überfälligen Rate. Gesperrte, Abgemeldete und Gekündigte bleiben außen vor.",
  },
  privat: {
    titel: "Alle Privatkunden und Leads",
    text: "Alle zahlenden Kunden und dazu jeder, der einen Antrag gestellt oder sich eingetragen hat. Nur mit deutscher Nummer oder Adresse. Wer sich abgemeldet, „Stopp“ gesagt oder gekündigt hat, bekommt nichts. Vor der Freigabe § 7 UWG beachten.",
  },
};

export interface VorsorgeMerkmale {
  /** Ein bezahltes Stufenpaket (Grundmenge). A (Zahlung gemeldet), B (Antrag offen) und C (nur Lead) haben keins. */
  bezahlt: boolean;
  /** Bezahltes, ungekündigtes, laufendes Stufenpaket — und keine wirksame Kündigung (die EINE Regel). */
  ungekuendigt: boolean;
  /** Land aus Antrag, Person oder Hinweis (Vorwahl, Adresse); leer = kein Hinweis. */
  land: string;
  /** E-655: Land laut Vorwahl, Mail-Endung oder Kampagne („DE“, „AT“, „CH“, leer). Zählt nur im Kreis „privat“. */
  landHinweis?: string;
  mailOk: boolean;
  telefonOk: boolean;
  test: boolean;
  vertriebssperre: boolean;
  /** priority_tier −1 („ausgeschlossen“) */
  ausgeschlossen: boolean;
  minderjaehrig: boolean;
  werbesperre: boolean;
  abgemeldet: boolean;
  /** „STOPP“ auf WhatsApp oder im Postfach */
  stopp: boolean;
  /** Rückläufer, Spam-Meldung oder von Brevo blockiert (jemals) */
  unzustellbar: boolean;
  dsgvo: boolean;
  /** FIAON Global: Angebot, Auftrag oder selbst Partner */
  global: boolean;
  /** Zuletzt „kein Interesse“ an einem Partner-Gespräch */
  keinInteresse: boolean;
  /** Eine Partner-Einwilligung in den letzten sechs Monaten widerrufen */
  widerrufen: boolean;
  /** Schon ein Partner-Kontakt in den letzten sechs Monaten */
  kontaktKuerzlich: boolean;
  rateUeberfaellig: boolean;
  /** In der Telefonkartei storniert */
  storniert: boolean;
  /** Erster Antrag nach dem Widerspruchs-Hinweis (§ 7 Abs. 3 Nr. 4 UWG) */
  nachStichtag: boolean;
  /** Hat die Mail schon bekommen (Person oder Adresse) — je Mensch genau eine. */
  versandt: boolean;
  /** E-617: wann (für die eine Erinnerung) und ob sie schon raus ist */
  versandtAm: string | null;
  erinnert: boolean;
}

export type VorsorgeSperrgrund =
  | "nicht_bezahlt" | "gekuendigt" | "ausland" | "land_offen" | "ohne_mail" | "ohne_telefon" | "test" | "vertriebssperre" | "ausgeschlossen"
  | "minderjaehrig" | "werbesperre" | "abgemeldet" | "stopp" | "unzustellbar" | "dsgvo" | "global" | "kein_interesse"
  | "widerrufen" | "kontakt" | "rate_ueberfaellig" | "storniert";

export const VORSORGE_SPERRGRUND_TEXT: Record<VorsorgeSperrgrund, string> = {
  nicht_bezahlt: "kein bezahltes Stufenpaket (A, B, C)",
  gekuendigt: "gekündigt oder Vertrag beendet",
  ausland: "Wohnsitz nicht in Deutschland",
  land_offen: "Land unbekannt",
  ohne_mail: "ohne gültige E-Mail-Adresse",
  ohne_telefon: "ohne Telefonnummer",
  test: "Testkonto",
  vertriebssperre: "Vertriebssperre",
  ausgeschlossen: "ausgeschlossen",
  minderjaehrig: "minderjährig",
  werbesperre: "Werbesperre",
  abgemeldet: "abgemeldet",
  stopp: "„Stopp“ (WhatsApp oder Postfach)",
  unzustellbar: "Adresse unzustellbar oder blockiert",
  dsgvo: "DSGVO-Löschung",
  global: "FIAON Global",
  kein_interesse: "„kein Interesse“ an einem Partner-Gespräch",
  widerrufen: "Partner-Einwilligung widerrufen (6 Monate)",
  kontakt: "schon ein Partner-Gespräch (6 Monate)",
  rate_ueberfaellig: "Rate überfällig",
  storniert: "in der Telefonkartei storniert",
};

/** Deutschland — oder gar kein Hinweis auf ein anderes Land (dann bestätigt der Kunde den Wohnsitz auf der Seite). */
export function vorsorgeLandOk(land: unknown): boolean {
  const l = String(land ?? "").trim().toUpperCase();
  return l === "" || ["DE", "DEU", "DEUTSCHLAND", "GERMANY"].includes(l);
}

/**
 * Der erste Grund, warum dieser Mensch die Mail NIE bekommt — null = keiner. Reihenfolge = Wichtigkeit in der Zählung.
 * E-617: Im Kreis „alle“ ist die überfällige Rate kein Grund (Justins Wahl im Mailwerk); jede andere Sperre bleibt.
 */
export function vorsorgeSperrgrund(m: VorsorgeMerkmale, kreis: VorsorgeKreis = "gruen"): VorsorgeSperrgrund | null {
  if (!m.bezahlt && kreis !== "privat") return "nicht_bezahlt";
  if (m.test) return "test";
  if (m.dsgvo) return "dsgvo";
  if (m.werbesperre) return "werbesperre";
  if (m.abgemeldet) return "abgemeldet";
  if (m.stopp) return "stopp";
  if (m.vertriebssperre) return "vertriebssperre";
  if (m.ausgeschlossen) return "ausgeschlossen";
  if (!m.ungekuendigt) return "gekuendigt";
  if (m.global) return "global";
  if (!vorsorgeLandOk(m.land)) return "ausland";
  // E-655: Im großen Kreis zählt auch der Hinweis (eine österreichische Nummer mit „DE“ im Antrag bleibt draußen), und wer nichts
  // bezahlt hat, braucht ein bekanntes Land — die Gespräche gibt es nur in Deutschland (FMA-Regel für Österreich, E-488).
  if (kreis === "privat" && (m.landHinweis === "AT" || m.landHinweis === "CH")) return "ausland";
  if (kreis === "privat" && !m.bezahlt && !m.land.trim()) return "land_offen";
  if (m.minderjaehrig) return "minderjaehrig";
  if (!m.mailOk) return "ohne_mail";
  if (m.unzustellbar) return "unzustellbar";
  if (!m.telefonOk) return "ohne_telefon";
  if (m.keinInteresse) return "kein_interesse";
  if (m.widerrufen) return "widerrufen";
  if (m.kontaktKuerzlich) return "kontakt";
  if (m.rateUeberfaellig && kreis !== "alle" && kreis !== "privat") return "rate_ueberfaellig";
  if (m.storniert) return "storniert";
  return null;
}

/** Der Kreis: „gruen“ nur mit Hinweis bei der Erhebung, „gruen_gelb“ alle ohne Sperrgrund. */
export function imVorsorgeKreis(kreis: VorsorgeKreis, m: Pick<VorsorgeMerkmale, "nachStichtag">): boolean {
  return kreis === "gruen_gelb" || kreis === "alle" || kreis === "privat" || m.nachStichtag === true;
}

/** Darf diese Mail (noch) an diesen Menschen — ohne Sperrgrund, im Kreis, noch nie bekommen? */
export function vorsorgeEmpfaenger(m: VorsorgeMerkmale, kreis: VorsorgeKreis): boolean {
  return vorsorgeSperrgrund(m, kreis) === null && imVorsorgeKreis(kreis, m) && !m.versandt;
}
/** E-617: die EINE Erinnerung — sieben bis 21 Tage nach der ersten Mail (der Link gilt 30), ohne Sperre, ohne Termin, nie zweimal. */
export const VORSORGE_ERINNERUNG_NACH_TAGEN = 7;
export const VORSORGE_ERINNERUNG_BIS_TAGE = 21;
export function vorsorgeErinnerungFaellig(m: VorsorgeMerkmale, kreis: VorsorgeKreis, jetzt: Date = new Date()): boolean {
  if (kreis === "privat") return false; // E-655: der große Kreis bekommt genau eine Mail, keine Erinnerung
  if (!m.versandt || m.erinnert || !m.versandtAm || vorsorgeSperrgrund(m, kreis) !== null || !imVorsorgeKreis(kreis, m)) return false;
  const tage = (jetzt.getTime() - new Date(m.versandtAm).getTime()) / 864e5;
  return tage >= VORSORGE_ERINNERUNG_NACH_TAGEN && tage <= VORSORGE_ERINNERUNG_BIS_TAGE;
}

/** Rücksicht des Tages — nur für den Versand, nie für die Zählung. null = heute ja. */
export interface VorsorgeRuecksicht {
  /** Irgendeine Mail in den letzten 6 Stunden */
  mail6h: boolean;
  /** Eine WERBLICHE Mail (Auskunft-Angebot, Lead-Strecke, Rückholung …) in den letzten 20 Stunden */
  werbung20h: boolean;
  /** Ein Fehlversuch dieser Mail in den letzten 24 Stunden */
  fehlversuch24h: boolean;
  /** Fehlversuche dieser Mail insgesamt */
  fehlversuche: number;
}
export const VORSORGE_HOECHSTENS_VERSUCHE = 3;
export function vorsorgeHeuteNicht(r: VorsorgeRuecksicht): string | null {
  if (r.fehlversuche >= VORSORGE_HOECHSTENS_VERSUCHE) return `schon ${r.fehlversuche} Fehlversuche — kein weiterer`;
  if (r.fehlversuch24h) return "Fehlversuch in den letzten 24 Stunden";
  if (r.werbung20h) return "andere werbliche Mail in den letzten 20 Stunden";
  if (r.mail6h) return "andere Mail in den letzten 6 Stunden";
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════
// DER TAKT: Fenster 09–19 Uhr Berlin, alle 30 Minuten, Tagesdeckel 60, gleichmäßig über den Tag
// ═══════════════════════════════════════════════════════════════════════════
export const VORSORGE_TAGESDECKEL = 60;
export const VORSORGE_SENDE_AB_MIN = 9 * 60;
/** Bis 19:00 Uhr — der letzte Lauf darf um 18:59 senden, um 19:00 ist Schluss. */
export const VORSORGE_SENDE_BIS_MIN = 19 * 60;
export const VORSORGE_TAKT_MINUTEN = 30;
/** Läufe an einem Sendetag, wenn der Takt zur vollen und halben Stunde läuft: 09:00 … 18:30 = 20. */
export const VORSORGE_LAEUFE_JE_TAG = Math.floor((VORSORGE_SENDE_BIS_MIN - VORSORGE_SENDE_AB_MIN) / VORSORGE_TAKT_MINUTEN);

/** Einmal angelegt, immer wieder benutzt (wie in server/lib/fiaon-time.ts): Der Takt fragt die Uhrzeit vor jeder Mail. */
const FMT_BERLIN_MINUTEN = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hour12: false });
/** Minuten seit Mitternacht in Berlin — über formatToParts. −1, wenn nicht lesbar (im Zweifel gilt Nachtruhe). */
export function vorsorgeBerlinMinuten(jetzt: Date = new Date()): number {
  let teile: Intl.DateTimeFormatPart[];
  try { teile = FMT_BERLIN_MINUTEN.formatToParts(jetzt); } catch { return -1; }
  const h = Number(teile.find((p) => p.type === "hour")?.value);
  const m = Number(teile.find((p) => p.type === "minute")?.value);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return -1;
  return (h % 24) * 60 + m;
}

/** Senden erlaubt? 09:00 bis 18:59 Berlin. */
export function vorsorgeSendezeit(jetzt: Date = new Date()): boolean {
  const m = vorsorgeBerlinMinuten(jetzt);
  return m >= VORSORGE_SENDE_AB_MIN && m < VORSORGE_SENDE_BIS_MIN;
}

/**
 * Wie viele in DIESEM Lauf — gleichmäßig über den Tag (Muster laufDeckel, fiaon-auskunft-verkauf.ts): Soll bis jetzt =
 * Deckel × (Läufe bis einschließlich diesem) ÷ (Läufe des Tages), aufgerundet; dieser Lauf nimmt Soll minus schon Gesendetes,
 * nie mehr als das Doppelte des gleichmäßigen Anteils plus 2 (wird um 18 Uhr freigegeben: nicht 57 auf einmal).
 * Außerhalb des Fensters immer 0. `rest` = Deckel minus heute schon gesendet.
 */
export function vorsorgeLaufDeckel(rest: number, jetzt: Date = new Date(), tagesDeckel: number = VORSORGE_TAGESDECKEL): number {
  if (!Number.isFinite(rest) || rest <= 0 || !Number.isFinite(tagesDeckel) || tagesDeckel <= 0) return 0;
  const m = vorsorgeBerlinMinuten(jetzt);
  if (m < VORSORGE_SENDE_AB_MIN || m >= VORSORGE_SENDE_BIS_MIN) return 0;
  const bisher = Math.min(VORSORGE_LAEUFE_JE_TAG, Math.floor((m - VORSORGE_SENDE_AB_MIN) / VORSORGE_TAKT_MINUTEN) + 1);
  const gesendet = Math.max(0, tagesDeckel - rest);
  const soll = Math.ceil((tagesDeckel * bisher) / VORSORGE_LAEUFE_JE_TAG);
  const obergrenze = 2 * Math.ceil(tagesDeckel / VORSORGE_LAEUFE_JE_TAG) + 2;
  return Math.max(0, Math.min(Math.floor(rest), soll - gesendet, obergrenze));
}

// ── E-655 (28.12.2026): Takt je Kreis ───────────────────────────────────────
// Mit 60 am Tag bräuchte der große Kreis viele Wochen. Er sendet darum mehr, aber in Portionen: Über
// dieselbe Absenderadresse gehen Rechnungen und Zugangscodes, eine einzige große Welle brächte sie in den Spam. Dazu die Bremse unten.
export const VORSORGE_PRIVAT = { tagesdeckel: 1500, jeLauf: 300, abMin: 9 * 60, bisMin: 21 * 60 + 30 } as const;
export function vorsorgeTagesdeckel(kreis: VorsorgeKreis): number { return kreis === "privat" ? VORSORGE_PRIVAT.tagesdeckel : VORSORGE_TAGESDECKEL; }
export function vorsorgeFenster(kreis: VorsorgeKreis): { abMin: number; bisMin: number } {
  return kreis === "privat" ? { abMin: VORSORGE_PRIVAT.abMin, bisMin: VORSORGE_PRIVAT.bisMin } : { abMin: VORSORGE_SENDE_AB_MIN, bisMin: VORSORGE_SENDE_BIS_MIN };
}
export function vorsorgeSendezeitFuer(kreis: VorsorgeKreis, jetzt: Date = new Date()): boolean {
  const m = vorsorgeBerlinMinuten(jetzt); const f = vorsorgeFenster(kreis);
  return m >= f.abMin && m < f.bisMin;
}
/** Wie viele in diesem Lauf: im großen Kreis feste Portionen, sonst gleichmäßig über den Tag wie bisher. */
export function vorsorgeLaufPlatz(kreis: VorsorgeKreis, rest: number, jetzt: Date = new Date()): number {
  if (kreis !== "privat") return vorsorgeLaufDeckel(rest, jetzt);
  return vorsorgeSendezeitFuer(kreis, jetzt) && Number.isFinite(rest) ? Math.max(0, Math.min(Math.floor(rest), VORSORGE_PRIVAT.jeLauf)) : 0;
}
/** Die Bremse: Ab 100 Mails halten mehr als 5 % Rückläufer oder drei Spam-Meldungen den Versand an. null = weiter. */
export function vorsorgeBremse(z: { versandt: number; ruecklaeufer: number; spam: number }): string | null {
  if (z.spam >= 3) return `${z.spam} Spam-Meldungen — Versand angehalten`;
  if (z.versandt >= 100 && z.ruecklaeufer / z.versandt > 0.05) return `${z.ruecklaeufer} von ${z.versandt} Mails kamen zurück — Versand angehalten`;
  return null;
}
