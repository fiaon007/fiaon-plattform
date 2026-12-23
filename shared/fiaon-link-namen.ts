// ═══════════════════════════════════════════════════════════════════════════
// WIE INTERNE SEITEN IN EINER LINK-VORSCHAU HEISSEN (E-631, 23.12.2026)
//
// Wird ein Link aus Chefbüro, Office oder Verwaltung verschickt, steht dort der Name der Seite — nie der alte Werbesatz.
// CHEF_NAMEN spiegelt client/src/components/admin/chef-seiten.tsx (der Server liest keine Client-Bausteine);
// scripts/pruef-link-vorschau.ts hält beide gegeneinander. Eine Seite ohne Eintrag bekommt ihren Namen aus der Adresse.
// ═══════════════════════════════════════════════════════════════════════════
export const CHEF_NAMEN: Record<string, string> = {
  "hub": "Tagesübersicht", "assistent": "Copilot", "todo": "Meine Liste", "aufgaben": "Notizen & Aufgaben", "konto": "Geschäftskonto",
  "zahlungen-verwalten": "Zahlungsverwaltung", "verbuchung": "Zahlungen verbuchen", "kontoabgleich": "Kontoabgleich", "auszahlungen": "Auszahlungen",
  "abrechnungen": "Abrechnungen", "provisionen": "Provisionen", "verbuchungen": "Verbuchungen", "buchhaltung": "Buchhaltung",
  "rechnungen": "Rechnungen", "finanzen": "Finanzen & Sales", "investoren": "Investoren", "telefonkartei": "Telefonkartei",
  "kunden": "Kunden-Zentrale", "kyc": "Ausweisprüfungen", "kuendigungen": "Kündigungen", "ohne-onboarding": "Bezahlt ohne Startgespräch",
  "auskunft": "Auskunft-Verkauf", "auskunft-beschaffung": "Auskunft-Beschaffung", "termine": "Termin-Zentrale", "dubletten": "Dubletten",
  "fahrplan": "Fahrplan", "ki-heute": "KI-Team · Heute", "aras": "Aras", "mara": "Mara-Steuerpult", "ki-werkzeuge": "Werkzeuge",
  "ki-qualitaet": "Qualität", "ki-einstellungen": "Einstellungen & Kasse", "lead-motor": "Lead-Motor", "lead-automatik": "Lead-Automatik",
  "leads": "Kalte Leads (Stufe C)", "aras-probe": "Aras-Probe", "global-anrufen": "Leads anrufen", "firmen-radar": "Firmen-Radar",
  "global-auftraege": "Global: Angebote & Aufträge", "gruendungsboegen": "Gründungsbögen", "geschaeftspartner": "Geschäftspartner",
  "team": "Team-Zentrale", "nachbuchung": "Provision nachbuchen", "rangliste": "Rangliste & Leistung", "einladen": "Teammitglied einladen",
  "zugang-uebergeben": "Zugang übergeben", "bewerbungen": "Bewerbungen", "vertraege": "Onboarding & Verträge",
  "agent-portal": "Team-Updates & Feedback", "space": "Space", "mail-zentrale": "Mail-Zentrale", "events": "E-Mail-Events", "mailwerk": "Mailwerk",
  "postmeister": "Postfach", "whatsapp": "WhatsApp", "academy": "FIAON Academy", "funktionen": "Funktionen & Schulung",
  "ratgeber": "Ratgeber-Redaktion", "einstellungen": "Einstellungen", "diagnose": "System-Diagnose", "audit": "Audit-Log",
  "changelog": "Was ist neu?", "recht": "Rechtstexte-Status", "akte": "Kundenakte",
};
/** Räume unter /chef/<raum> (alte und neue Schlüssel). */
export const CHEF_RAUM_NAMEN: Record<string, string> = {
  heute: "Heute", cockpit: "Lage & Zahlen", lage: "Lage & Zahlen", zahlen: "Zahlen", geld: "Geld", kunden: "Kunden", team: "Team", ki: "KI & Automatik", system: "System",
  global: "FIAON Global", "global-kunden": "Global-Kunden", besucher: "Besucher", privat: "Privatkunden", vertrieb: "Vertrieb", regeln: "Regeln",
};
/** /agent/<…> — dieselben Namen wie im Tab (client/src/lib/fiaon-titel.ts). */
export const OFFICE_NAMEN: Record<string, string> = {
  start: "Dashboard", heute: "Heute", pipeline: "Pipeline", kunden: "Pipeline", "meine-kunden": "Meine Kunden", kalender: "Kalender", onboarding: "Onboarding", startgespraeche: "Startgespräche", bestand: "Bestand",
  firmen: "Firmen", global: "Global", "global-angebote": "Global-Angebote", backoffice: "Back Office", collections: "Collections", inkasso: "Collections", whatsapp: "WhatsApp", tagesbericht: "Tagesbericht",
  aufgaben: "Aufgaben", anliegen: "Tickets", tools: "Werkzeuge", "tools/gespraech": "Gesprächshilfe", "tools/paketfinder": "Paketfinder", "tools/recht": "Recht im Gespräch", "tools/tagescheck": "Tagescheck",
  assistent: "Copilot", flur: "Team", space: "Team", updates: "Neuigkeiten", feedback: "Feedback", academy: "Academy", skripte: "Leitfäden", schulung: "Schulung", "kundenbereich-neu": "Was neu ist",
  gehalt: "Verdienst", verdienst: "Verdienst", wallet: "Wallet", auszahlung: "Auszahlung", arbeitszeiten: "Arbeitszeiten", vertrieb: "Vertriebsleitung", more: "Mehr", mehr: "Mehr", profil: "Profil", dokumente: "Meine Dokumente",
  mails: "Mails", "mail-zentrale": "Mail-Zentrale", inbox: "Posteingang", praesentation: "Präsentation", "app-vorgaenge": "Vorgang", leads: "Leads", leistung: "Meine Leistung", kartei: "Kartei", "partner-programm": "Partner-Programm",
  setup: "Zugang einrichten", passwort: "Passwort zurücksetzen",
};
export const VERWALTUNG_NAMEN: Record<string, string> = {
  abrechnungen: "Abrechnungen", "agent-portal": "Team-Updates & Feedback", audit: "Audit-Log", aufgaben: "Aufgaben", auszahlungen: "Auszahlungen", buchhaltung: "Buchhaltung", changelog: "Was ist neu?", dashboard: "Übersicht",
  database: "Datenbank", diagnose: "System-Diagnose", dubletten: "Dubletten", einstellungen: "Einstellungen", events: "E-Mail-Events", fahrplan: "Fahrplan", finanzen: "Finanzen & Sales", funktionen: "Funktionen & Schulung",
  investoren: "Investoren", kartei: "Kartei", kontoabgleich: "Kontoabgleich", kuendigungen: "Kündigungen", kunde: "Kundenakte", kunden: "Kunden", "lead-automatik": "Lead-Automatik", leads: "Leads", leistung: "Leistung",
  "mail-zentrale": "Mail-Zentrale", nachbuchung: "Provision nachbuchen", personen: "Personen", ratgeber: "Ratgeber-Redaktion", rechnungen: "Rechnungen", recht: "Rechtstexte", schulung: "Schulung", space: "Space", team: "Team",
  termine: "Termine", todo: "Meine Liste", verbuchung: "Zahlungen verbuchen", verbuchungen: "Verbuchungen", vertraege: "Verträge", zahlungen: "Zahlungen",
};
/** Name aus der Adresse, wenn es keinen Eintrag gibt: „neue-seite“ → „Neue Seite“. */
export const nameAusAdresse = (s: string) => s.replace(/-(alt|neu)$/, "").split(/[-_]/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
