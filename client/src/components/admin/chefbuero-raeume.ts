// ═══════════════════════════════════════════════════════════════════════════
// DER RAUMPLAN DES EINEN CHEFBÜROS (E-568, 21.12.2026)
//
// Justin: „ich will nicht, dass alles so kompliziert und unbrauchbar ist“ — und am 21.12.: „Das gesamte Chef- und
// Admin-Büro ist 100 % ausgelegt auf Global … Die Privatkunden sollen kaum Aufmerksamkeit bekommen, irgendwo eine
// eigene Seite, abgeschirmt von dem Ganzen, falls man dort mal was nachsehen will.“
//
// Vorher: rund 80 Adressen an drei Orten (/admin/…, /chef/<raum>, /chef/s/<seite>). Jetzt: 6 Bereiche → Räume → Reiter,
// alle für FIAON Global. Die Privatkunden haben EINEN leisen Eintrag ganz unten; er öffnet einen eigenen Bereich mit
// eigener Leiste. Die Seiten selbst sind dieselben wie vorher — jede ist genau EIN Reiter, und ihre alte Adresse ist
// die Adresse des Reiters. Kein Link, keine Aufgabe, keine Mail läuft ins Leere.
//
// Diese Datei ist NUR Daten (keine Komponenten, kein CSS): Rahmen, Suche, Verzeichnis, die Weiterleitung von /admin
// und die Prüfung scripts/pruef-e568-chefbuero.ts lesen alle denselben Plan.
//
// Rechte: `mindest` ist je Reiter GENAU die bisherige Stufe (chef-seiten.tsx bzw. CHEF_RAEUME; ohne Angabe = Leitung).
// Der Plan öffnet nichts und sperrt nichts neu — die Wahrheit bleibt der Server.
// Neue Seite? Eintrag in chef-seiten.tsx UND hier als Reiter — die Prüfung meldet beides.
// ═══════════════════════════════════════════════════════════════════════════

export type ChefStufe = "inhaber" | "geschaeftsfuehrung" | "leitung";

export type BereichKey = "heute" | "global" | "geld" | "ki" | "team" | "system" | "privat";
/** Die Bereiche des Menüs — „privat“ steht bewusst NICHT darin (eigene, abgeschirmte Leiste). */
export const BEREICHE: { key: BereichKey; label: string }[] = [
  { key: "heute", label: "Heute" },
  { key: "global", label: "FIAON Global" },
  { key: "geld", label: "Geld" },
  { key: "ki", label: "KI & Automatik" },
  { key: "team", label: "Team" },
  { key: "system", label: "System" },
];
export const PRIVAT_LABEL = "Privatkunden";
export const PRIVAT_PFAD = "/chef/privat";

/**
 * Wem gehört die Seite? global = nur Firmenkunden bzw. FIAON selbst · gemischt = zeigt Firmen UND Privatkunden (Geld,
 * Post, Termine …; Summen gelten für alles) · privat = nur Privatkunden (steht im abgeschirmten Bereich).
 */
export type Kreis = "global" | "gemischt" | "privat";

export interface ChefTab {
  /** Name auf dem Reiter — kurz und in Alltagssprache. */
  label: string;
  /** Eigener Satz im Kopf, wenn der des Raums nicht passt. */
  satz?: string;
  /** Übernommene Seite: /chef/s/<slug> (Eintrag in chef-seiten.tsx). */
  slug?: string;
  /** Eigener Chef-Raum: /chef/<raum> (Eintrag in CHEF_RAEUME mit eigener Seite). */
  raum?: string;
  /** Was außerhalb des Chefbüros läuft und eine eigene Anmeldung hat (FIAON Banking). */
  adresse?: string;
  mindest: ChefStufe;
  kreis: Kreis;
  /** Der feste Filter der Seite (wie `suche` in chef-seiten.tsx) — steht beim Öffnen in der Adresse. */
  suche?: string;
  /**
   * Womit die Seite aus dem Menü aufgeht: ein vorhandener Filter der Seite, vorgewählt auf FIAON Global. Direkte Links bleiben ohne.
   * „kreis=global“ = der Schalter Global | Privat | Alle (ChefKreisWahl.tsx, Server: server/lib/fiaon-kreis-filter.ts).
   */
  start?: string;
  /** Weitere alte Adressen, die hierher gehören: Slugs, die nur noch weiterleiten, und Räume mit derselben Seite. */
  auchSlugs?: string[];
  auchRaeume?: string[];
  /** Steht nur da, solange er offen ist (die Kundenakte — Ziel von Suche und Links, kein Menüpunkt). */
  nurOffen?: true;
}
export interface ChefbueroRaum {
  key: string;
  label: string;
  /** Ein einfacher Satz: Wofür ist der Raum da? */
  satz: string;
  bereich: BereichKey;
  tabs: ChefTab[];
  /** Ein leiser Weg zu einer Seite, die woanders wohnt (kein Reiter — die Seite steht genau einmal im Plan). */
  verweise?: { label: string; pfad: string; mindest: ChefStufe }[];
}

const L = "leitung" as const, G = "geschaeftsfuehrung" as const, I = "inhaber" as const;

export const CHEFBUERO: ChefbueroRaum[] = [
  // ── Heute ─────────────────────────────────────────────────────────────────
  { key: "heute", bereich: "heute", label: "Heute", satz: "Was als Nächstes dran ist — ein Klick, und du bist dabei.", tabs: [
    { label: "Als Nächstes", raum: "heute", mindest: L, kreis: "global" },
    { label: "Lage & Zahlen", satz: "So steht FIAON Global: Auftragswert, Fixkosten, die Woche und jeder Mandant.", raum: "cockpit", mindest: L, kreis: "global" },
  ] },
  { key: "aufgaben", bereich: "heute", label: "Aufgaben", satz: "Was nur du tun kannst — und was das Team bekommen hat.", tabs: [
    { label: "Meine Liste", slug: "todo", mindest: L, kreis: "gemischt" },
    { label: "Notizen & Aufgaben", slug: "aufgaben", mindest: L, kreis: "gemischt" },
  ] },
  { key: "post", bereich: "heute", label: "Post & WhatsApp", satz: "Nachrichten lesen und antworten.", verweise: [
    { label: "Mail-Zentrale (Privatkunden)", pfad: "/chef/s/mail-zentrale", mindest: L },
  ], tabs: [
    { label: "WhatsApp", satz: "Vorgewählt: FIAON Global. Der Schalter zeigt auch „Privat“ oder „Alle“.", slug: "whatsapp", mindest: L, kreis: "gemischt", start: "kreis=global" },
    { label: "Postfach", satz: "Vorgewählt: FIAON Global. Der Schalter zeigt auch „Privat“ oder „Alle“.", slug: "postmeister", mindest: I, kreis: "gemischt", start: "kreis=global" },
  ] },
  { key: "termine", bereich: "heute", label: "Termine", satz: "Vorgewählt sind die Firmengespräche. „Quelle: Alle“ zeigt auch die Privatkunden.", tabs: [
    { label: "Termine", slug: "termine", mindest: L, kreis: "gemischt", start: "quelle=global" },
  ] },
  { key: "assistent", bereich: "heute", label: "Assistent", satz: "Sag in deinen Worten, was zu tun ist — du bestätigst jeden Schritt.", tabs: [
    { label: "Copilot", slug: "assistent", mindest: G, kreis: "gemischt" },
  ] },

  // ── FIAON Global ──────────────────────────────────────────────────────────
  { key: "leads", bereich: "global", label: "Leads", satz: "Neue Anfragen der Reihe nach anrufen — und sehen, woher sie kommen.", tabs: [
    { label: "Leads anrufen", slug: "global-anrufen", mindest: I, kreis: "global" },
    { label: "Eingang & Lead-Mails", slug: "lead-motor", mindest: I, kreis: "gemischt" },
  ] },
  { key: "angebote", bereich: "global", label: "Angebote & Prüfungen", satz: "Vom Angebot über die Prüfung bis zum Auftrag.", tabs: [
    { label: "Angebote & Aufträge", slug: "global-auftraege", mindest: L, kreis: "global" },
    { label: "Gründungsbögen", slug: "gruendungsboegen", mindest: L, kreis: "global" },
  ] },
  { key: "kunden", bereich: "global", label: "Kunden", satz: "Jeder Firmenkunde: was läuft, was fehlt, was als Nächstes kommt.", tabs: [
    { label: "Global-Kunden", raum: "global-kunden", mindest: L, kreis: "global" },
    { label: "Mandate & Ablauf", raum: "global", mindest: L, kreis: "global" },
  ] },
  { key: "partner", bereich: "global", label: "Partner", satz: "Geschäftspartner, Kooperationen und Datenräume.", tabs: [
    { label: "Geschäftspartner", slug: "geschaeftspartner", mindest: L, kreis: "global", suche: "reiter=partner" },
  ] },
  { key: "akquise", bereich: "global", label: "Akquise", satz: "Neue Firmen finden und persönlich anschreiben.", tabs: [
    { label: "Firmen-Radar", slug: "firmen-radar", mindest: G, kreis: "global" },
  ] },
  { key: "website", bereich: "global", label: "Website", satz: "Wer besucht uns, was wird daraus — und was schreiben wir?", tabs: [
    { label: "Besucher", raum: "besucher", mindest: L, kreis: "gemischt" },
    { label: "Ratgeber", slug: "ratgeber", mindest: L, kreis: "global" },
  ] },

  // ── Geld ──────────────────────────────────────────────────────────────────
  { key: "eingang", bereich: "geld", label: "Zahlungseingang", satz: "Was auf dem Konto ankam — und wem es gehört. Firmen und Privat.", tabs: [
    { label: "Konto", slug: "konto", mindest: G, kreis: "gemischt" },
    { label: "Verbuchen", slug: "verbuchung", mindest: G, kreis: "gemischt" },
    { label: "Kontoabgleich", slug: "kontoabgleich", mindest: G, kreis: "gemischt" },
  ] },
  { key: "zahlungen", bereich: "geld", label: "Zahlungen", satz: "Offene und bezahlte Beträge und Rechnungen. Firmen und Privat.", tabs: [
    { label: "Alle Zahlungen", satz: "Vorgewählt: FIAON Global. Die vier Summen oben zählen immer alle Eingänge.", raum: "zahlungen", mindest: G, kreis: "gemischt", start: "kreis=global" },
    { label: "Prüfen & freischalten", slug: "zahlungen-verwalten", mindest: G, kreis: "gemischt" },
    { label: "Rechnungen", satz: "Vorgewählt: FIAON Global. Der Schalter zeigt auch „Privat“ oder „Alle“.", slug: "rechnungen", mindest: G, kreis: "gemischt", start: "kreis=global" },
  ] },
  { key: "ueberblick", bereich: "geld", label: "Verdienst & Wert", satz: "Was FIAON insgesamt verdient, ausgibt und wert ist.", tabs: [
    { label: "Verdienst & Wert", raum: "wert", mindest: G, kreis: "gemischt" },
    { label: "Finanzen & Sales", slug: "finanzen", mindest: G, kreis: "gemischt" },
    { label: "Gebuchte Zahlungen", satz: "Vorgewählt: FIAON Global. Der Schalter zeigt auch „Privat“ oder „Alle“.", slug: "verbuchungen", mindest: G, kreis: "gemischt", start: "kreis=global" },
    { label: "Buchungsjournal", slug: "buchhaltung", mindest: G, kreis: "gemischt" },
  ] },
  { key: "auszahlungen", bereich: "geld", label: "Auszahlungen", satz: "Jeder Mitarbeiter bekommt sein Geld — belegt und einmal.", tabs: [
    { label: "Anforderungen", slug: "auszahlungen", mindest: G, kreis: "gemischt" },
    { label: "Abrechnungen", slug: "abrechnungen", mindest: G, kreis: "gemischt" },
    { label: "Provisionen", slug: "provisionen", mindest: G, kreis: "gemischt" },
    { label: "Provision nachbuchen", slug: "nachbuchung", mindest: G, kreis: "gemischt", suche: "tab=nachbuchung" },
  ] },
  { key: "banking", bereich: "geld", label: "Banking", satz: "Konto und Überweisungen — mit eigener Anmeldung, PIN und TAN.", tabs: [
    { label: "FIAON Banking", adresse: "/buchhaltung", mindest: G, kreis: "gemischt" },
  ] },
  { key: "investoren", bereich: "geld", label: "Investoren", satz: "Anfragen, Investments und Dokumente der Investoren.", tabs: [
    { label: "Investoren", slug: "investoren", mindest: G, kreis: "global" },
  ] },

  // ── KI & Automatik ────────────────────────────────────────────────────────
  { key: "ki-team", bereich: "ki", label: "KI-Team", satz: "Was die KI heute getan hat, was sie darf und was sie kostet.", tabs: [
    { label: "Heute", slug: "ki-heute", mindest: L, kreis: "gemischt", auchRaeume: ["ki"] },
    { label: "Was die KI darf", slug: "ki-werkzeuge", mindest: L, kreis: "gemischt" },
    { label: "Qualität", slug: "ki-qualitaet", mindest: L, kreis: "gemischt" },
    { label: "Einstellungen & Kasse", slug: "ki-einstellungen", mindest: I, kreis: "gemischt" },
  ] },
  { key: "mara", bereich: "ki", label: "Mara", satz: "Mara schreibt: WhatsApp, Mail, Termine und Social.", tabs: [
    { label: "Mara-Steuerpult", slug: "mara", mindest: I, kreis: "gemischt" },
  ] },
  { key: "aras", bereich: "ki", label: "Aras", satz: "Aras telefoniert: Probe, Anrufe, Tagesplan.", tabs: [
    { label: "Aras-Cockpit", slug: "aras", mindest: I, kreis: "gemischt", auchSlugs: ["aras-probe"] },
  ] },
  { key: "automatik", bereich: "ki", label: "Automatische Mails", satz: "Welche Mails gehen von allein raus — und kommen sie an?", tabs: [
    { label: "Mailwerk", slug: "mailwerk", mindest: G, kreis: "gemischt" },
    { label: "Zustellung prüfen", slug: "events", mindest: L, kreis: "gemischt" },
  ] },

  // ── Team ──────────────────────────────────────────────────────────────────
  { key: "mitarbeiter", bereich: "team", label: "Mitarbeiter", satz: "Jeder im Team: Kennzahlen, Provision, Zugang.", tabs: [
    { label: "Team-Zentrale", slug: "team", mindest: L, kreis: "gemischt" },
    { label: "Rangliste & Leistung", slug: "rangliste", mindest: L, kreis: "gemischt", suche: "rang=1" },
  ] },
  { key: "neue-leute", bereich: "team", label: "Neue Leute", satz: "Von der Bewerbung bis zum ersten Login.", tabs: [
    { label: "Bewerbungen", slug: "bewerbungen", mindest: L, kreis: "gemischt" },
    { label: "Einladen", slug: "einladen", mindest: L, kreis: "gemischt", suche: "einladen=1" },
    { label: "Verträge", slug: "vertraege", mindest: L, kreis: "gemischt" },
    { label: "Zugang übergeben", slug: "zugang-uebergeben", mindest: L, kreis: "gemischt", suche: "tab=zugang" },
  ] },
  { key: "austausch", bereich: "team", label: "Austausch", satz: "Mit dem Team reden: Nachricht an alle, Feedback, Team-Feed.", tabs: [
    { label: "Updates & Feedback", slug: "agent-portal", mindest: L, kreis: "gemischt" },
    { label: "Space", slug: "space", mindest: L, kreis: "gemischt" },
  ] },
  { key: "academy", bereich: "team", label: "Academy", satz: "Neue Kollegen einschulen und Funktionen erklären.", tabs: [
    { label: "Schulung", slug: "academy", mindest: L, kreis: "gemischt" },
    { label: "Funktionen erklärt", slug: "funktionen", mindest: L, kreis: "gemischt" },
  ] },

  // ── System ────────────────────────────────────────────────────────────────
  { key: "einstellungen", bereich: "system", label: "Einstellungen", satz: "Was das ganze Haus betrifft — und wer was getan hat.", tabs: [
    { label: "Einstellungen", slug: "einstellungen", mindest: G, kreis: "gemischt" },
    { label: "Regeln Global", satz: "Wer die Gespräche führt, wie viele am Tag, Provision und Steuer für FIAON Global.", raum: "global-regeln", mindest: G, kreis: "global" },
    { label: "Protokoll", slug: "audit", mindest: G, kreis: "gemischt" },
    { label: "Diagnose", slug: "diagnose", mindest: G, kreis: "gemischt" },
  ] },
  { key: "werkstatt", bereich: "system", label: "Werkstatt", satz: "Frag die Zahlen, prüfe Freigaben, starte Läufe von Hand.", tabs: [
    { label: "Werkstatt", raum: "werkzeuge", mindest: L, kreis: "gemischt" },
  ] },
  { key: "verzeichnis", bereich: "system", label: "Verzeichnis", satz: "Jede Funktion des Hauses — zum Suchen und Nachlesen.", tabs: [
    { label: "Alle Funktionen", raum: "register", mindest: L, kreis: "gemischt" },
    { label: "Was ist neu?", slug: "changelog", mindest: L, kreis: "gemischt" },
    { label: "Rechtstexte", slug: "recht", mindest: L, kreis: "gemischt" },
  ] },

  // ── PRIVATKUNDEN — der abgeschirmte Bereich (eigene Leiste, nie im Menü oben) ──────────────────────────────
  { key: "p-start", bereich: "privat", label: "Übersicht", satz: "Alles aus dem Privatgeschäft — hier nachsehen, wenn du es brauchst.", tabs: [
    { label: "Übersicht", raum: "privat", mindest: L, kreis: "privat" },
  ] },
  { key: "p-kunden", bereich: "privat", label: "Kunden", satz: "Jeder Mensch einmal — mit einer Akte für alles.", tabs: [
    { label: "Alle Kunden", raum: "kundenliste", mindest: L, kreis: "privat" },
    { label: "Kunden-Zentrale", slug: "kunden", mindest: L, kreis: "privat" },
    { label: "Ausweise prüfen", slug: "kyc", mindest: L, kreis: "privat", suche: "kycOffen=1" },
    { label: "Kündigungen", slug: "kuendigungen", mindest: L, kreis: "privat", suche: "kuendigungen=1" },
    { label: "Bezahlt ohne Termin", slug: "ohne-onboarding", mindest: L, kreis: "privat", suche: "bezahltOhneOnboarding=1" },
    { label: "Kundenakte", slug: "akte", mindest: L, kreis: "privat", nurOffen: true },
  ] },
  { key: "p-lage", bereich: "privat", label: "Zahlen", satz: "Wie das Privatgeschäft heute steht — und was klemmt.", tabs: [
    { label: "Lagezimmer", raum: "lage", mindest: L, kreis: "privat" },
    { label: "Tagesübersicht", slug: "hub", mindest: L, kreis: "privat" },
  ] },
  { key: "p-anrufen", bereich: "privat", label: "Telefonkartei", satz: "Jeder Kunde als Karte, nach dem Gespräch ein Knopf.", tabs: [
    { label: "Telefonkartei", slug: "telefonkartei", mindest: I, kreis: "privat" },
  ] },
  { key: "p-nachfass", bereich: "privat", label: "Nachfassen", satz: "Offene Anträge und Leads noch einmal anschreiben.", tabs: [
    { label: "Rückholung", raum: "rueckholung", mindest: G, kreis: "privat" },
    { label: "Lead-Automatik", slug: "lead-automatik", mindest: L, kreis: "privat" },
    { label: "Kalte Leads", slug: "leads", mindest: L, kreis: "privat", suche: "stufe=C" },
  ] },
  { key: "p-mail", bereich: "privat", label: "Mail an Gruppen", satz: "Freie Mails an Kunden und Kundengruppen schreiben.", tabs: [
    { label: "Mail-Zentrale", slug: "mail-zentrale", mindest: L, kreis: "privat" },
  ] },
  { key: "p-auskunft", bereich: "privat", label: "Bonitätsauskunft", satz: "Bezahlte Auskünfte beschaffen, auswerten und ausliefern.", tabs: [
    { label: "Beschaffung", slug: "auskunft-beschaffung", mindest: G, kreis: "privat", auchSlugs: ["auskunft"] },
  ] },
  { key: "p-pflege", bereich: "privat", label: "Datenpflege", satz: "Doppelte Personen und eingereichte Unterlagen aufräumen.", tabs: [
    { label: "Doppelte Personen", slug: "dubletten", mindest: L, kreis: "privat" },
    { label: "Fahrplan & Uploads", slug: "fahrplan", mindest: L, kreis: "privat" },
  ] },
];

/** Privates, das INNERHALB einer gemischten Seite liegt — die Privat-Übersicht verlinkt direkt an die Stelle. */
export const PRIVAT_IN_ANDEREN: { label: string; satz: string; pfad: string; mindest: ChefStufe }[] = [
  { label: "WhatsApp an Gruppen", satz: "Mara schreibt offene Anträge und Leads an.", pfad: "/chef/s/mara", mindest: I },
  { label: "Mail-Aktion", satz: "Maras Nachfass-Mails an Privatkunden.", pfad: "/chef/s/mara?reiter=mail", mindest: I },
  { label: "Auskunft verkaufen", satz: "Angebote für die Bonitätsauskunft.", pfad: "/chef/s/mara?reiter=auskunft", mindest: I },
  { label: "Zahlungen freischalten", satz: "Gemeldete Zahlungen prüfen (auch Firmen).", pfad: "/chef/s/zahlungen-verwalten", mindest: G },
];

/**
 * Die acht früheren Kachel-Räume (/chef/geld, /chef/kunden …) hatten keine eigene Seite, nur Kacheln. Ihre Adressen
 * öffnen weiter genau diese Übersicht (dieselben Seiten, dieselbe Stufe) — hier steht nur, in welchem Bereich sie liegen.
 */
export const KACHEL_RAEUME: Record<string, BereichKey> = {
  kunden: "privat", vertrieb: "privat", kommunikation: "heute", geld: "geld",
  team: "team", academy: "team", redaktion: "global", system: "system",
};

/**
 * /admin → Chefbüro: dieselbe Komponente, dieselben Daten. Weitergeleitet wird NUR, wer im Chefbüro angemeldet ist und
 * den Reiter dort öffnen darf (AdminUmzug.tsx) — alle anderen sehen /admin unverändert. Suchangaben und #Anker reisen mit.
 */
export const ADMIN_ZU_SLUG: Record<string, string> = {
  "/admin/dashboard": "hub", "/admin/ratgeber": "ratgeber", "/admin/kunden": "kunden",
  "/admin/zahlungen": "zahlungen-verwalten", "/admin/auszahlungen": "auszahlungen", "/admin/aufgaben": "aufgaben",
  "/admin/todo": "todo", "/admin/finanzen": "finanzen", "/admin/kontoabgleich": "kontoabgleich",
  "/admin/verbuchung": "verbuchung", "/admin/lead-automatik": "lead-automatik", "/admin/dubletten": "dubletten",
  "/admin/investoren": "investoren", "/admin/rechnungen": "rechnungen", "/admin/abrechnungen": "abrechnungen",
  "/admin/verbuchungen": "verbuchungen", "/admin/buchhaltung": "buchhaltung", "/admin/events": "events",
  "/admin/termine": "termine", "/admin/schulung": "academy", "/admin/einstellungen": "einstellungen",
  "/admin/audit": "audit", "/admin/recht": "recht", "/admin/funktionen": "funktionen", "/admin/fahrplan": "fahrplan",
  "/admin/mail-zentrale": "mail-zentrale", "/admin/space": "space", "/admin/agent-portal": "agent-portal",
  "/admin/team": "team", "/admin/vertraege": "vertraege", "/admin/changelog": "changelog", "/admin/diagnose": "diagnose",
};
/** Bleibt bewusst unter /admin, mit Grund. */
export const ADMIN_BLEIBT: Record<string, string> = {
  "/admin/schulung/:reise": "Die Reise liest ihren Namen aus /admin/schulung/:reise — unter /chef/s/academy fände sie ihn nicht.",
};

// ── Wege ─────────────────────────────────────────────────────────────────────
const RANG: Record<ChefStufe, number> = { inhaber: 3, geschaeftsfuehrung: 2, leitung: 1 };
export const stufeReicht = (stufe: ChefStufe, mindest?: ChefStufe): boolean => !mindest || RANG[stufe] >= RANG[mindest];

/** Die Adresse eines Reiters — immer die gewohnte. */
export function tabPfad(t: ChefTab): string {
  if (t.adresse) return t.adresse;
  if (t.raum) return t.raum === "heute" ? "/chef" : `/chef/${t.raum}${t.start ? `?${t.start}` : ""}`;
  const q = t.suche ?? t.start;
  return `/chef/s/${t.slug}${q ? `?${q}` : ""}`;
}
/** Ein stabiler Schlüssel je Reiter (Räume und Seiten können gleich heißen: „zahlungen“). */
export const tabKey = (t: ChefTab): string => (t.slug ? `s:${t.slug}` : t.raum ? `r:${t.raum}` : t.adresse ?? t.label);

/** Die Reiter, die diese Stufe sieht (die Kundenakte nur, solange sie offen ist). */
export function tabsFuer(r: ChefbueroRaum, stufe: ChefStufe, offen?: string | null): ChefTab[] {
  return r.tabs.filter((t) => stufeReicht(stufe, t.mindest) && (!t.nurOffen || tabKey(t) === offen));
}
/** Die Räume eines Bereichs in Menü-Reihenfolge. */
export const raeumeVon = (b: BereichKey): ChefbueroRaum[] => CHEFBUERO.filter((r) => r.bereich === b);

export interface Ort { raum: ChefbueroRaum | null; tab: ChefTab | null; bereich: BereichKey }

const alleTabs = CHEFBUERO.flatMap((raum) => raum.tabs.map((tab) => ({ raum, tab })));

/** Seiten, die sich eine Komponente teilen und sich nur im Filter unterscheiden (die Adresse trägt ihn). */
const FAMILIEN: string[][] = [
  ["kunden", "kyc", "kuendigungen", "ohne-onboarding", "leads"],
  ["team", "nachbuchung", "rangliste", "einladen", "zugang-uebergeben"],
  ["global-auftraege", "geschaeftspartner"],
];

/**
 * Wo bin ich? Aus Pfad und Suchangaben → Raum und Reiter. Kennt jede alte Adresse; Unbekanntes landet wie bisher vorn.
 * Trägt /chef/s/team?tab=zugang den Filter eines Geschwisters, wird dessen Reiter markiert (angezeigt wird dieselbe Seite).
 */
export function ortFinden(pfad: string, suche = "", stufe: ChefStufe = "inhaber"): Ort {
  const s = pfad.split(/[?#]/)[0].split("/").filter(Boolean);
  let slug = s[0] === "akte" ? "akte" : s[1] === "s" ? s[2] ?? "" : "";
  if (s[0] === "akte" || s[1] === "s") {
    const familie = FAMILIEN.find((f) => f.includes(slug));
    if (familie && suche) {
      const q = new URLSearchParams(suche);
      const treffer = familie.find((x) => {
        const t = alleTabs.find((y) => y.tab.slug === x)?.tab;
        if (!t?.suche || !stufeReicht(stufe, t.mindest)) return false;
        return Array.from(new URLSearchParams(t.suche).entries()).every(([k, v]) => q.get(k) === v);
      });
      if (treffer) slug = treffer;
    }
    const f = alleTabs.find(({ tab }) => tab.slug === slug || !!tab.auchSlugs?.includes(slug));
    return f ? { ...f, bereich: f.raum.bereich } : { raum: null, tab: null, bereich: "heute" };
  }
  const key = s[1] || "heute";
  const f = alleTabs.find(({ tab }) => tab.raum === key || !!tab.auchRaeume?.includes(key));
  if (f) return { ...f, bereich: f.raum.bereich };
  if (KACHEL_RAEUME[key]) return { raum: null, tab: null, bereich: KACHEL_RAEUME[key] };
  return { raum: CHEFBUERO[0], tab: CHEFBUERO[0].tabs[0], bereich: "heute" };
}

/** In welchem Raum steht eine Seite bzw. ein alter Raum? — für Suche und Verzeichnis. */
export function raumVon(art: "slug" | "raum", key: string): ChefbueroRaum | null {
  return alleTabs.find(({ tab }) => (art === "slug" ? tab.slug === key || !!tab.auchSlugs?.includes(key) : tab.raum === key || !!tab.auchRaeume?.includes(key)))?.raum ?? null;
}
export const bereichName = (k: BereichKey): string => (k === "privat" ? PRIVAT_LABEL : BEREICHE.find((b) => b.key === k)?.label ?? "");

/** /admin-Adresse → Chefbüro (Suchangaben und Anker reisen mit) — oder null, wenn sie dort bleibt. */
export function adminZiel(pfad: string, suche = "", anker = ""): { ziel: string; mindest: ChefStufe } | null {
  const slug = ADMIN_ZU_SLUG[pfad.replace(/\/+$/, "")];
  const t = slug ? alleTabs.find(({ tab }) => tab.slug === slug)?.tab : undefined;
  if (!t) return null;
  const q = suche.replace(/^\?/, "");
  return { ziel: `/chef/s/${slug}${q ? `?${q}` : ""}${anker}`, mindest: t.mindest };
}
