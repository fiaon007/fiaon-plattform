// BERATUNGSFELDER — DIE WÖRTER DER GEMEINSAMEN BAUTEILE, DEUTSCH UND ENGLISCH (E-635, 23.12.2026)
// Seitentexte stehen in shared/fiaon-felder/seiten (deutsch) und …/seiten/en (englisch), das Verzeichnis in register(-en).ts.
// Hier steht nur, was Kopf, Fuß, Bühne, Abschnitte, Übersicht und der Banner der Startseite selbst sagen.
import type { FeldSprache } from "./pfade";

const de = {
  leistungen: "Leistungen", schliessen: "Schließen", menue: "Alle Leistungen", marke: "FIAON Global, zur Startseite",
  handlung: { gespraech: { titel: "Gespräch vereinbaren", zeile: "Dreißig Minuten mit uns. Kostenfrei." }, angebot: { titel: "Prüfung starten", zeile: "US-Gesellschaft und Kapital, online in\u00a0wenigen\u00a0Minuten." } },
  ansehen: "Leistung ansehen", alle: "Alle Leistungen", passt: "Das passt dazu.", quellen: "Quellen dieser Seite, Stand Dezember 2026",
  enthalten: "Enthalten", nichtEnthalten: "Nicht enthalten", filtern: "Aufgaben filtern", aufgabe: ["Aufgabe", "Aufgaben"] as [string, string], sie: "Sie",
  weiter: "Weiter", zurueck: "Zurück", werkzeugFolgt: "Werkzeug folgt.", muster: "Muster", erfunden: "Erfundene Angaben", ampel: { gruen: "unauffällig", gelb: "klären", rot: "kritisch" } as Record<"gruen" | "gelb" | "rot", string>,
  inhalt: "Auf dieser Seite", start: "Startseite", blatt: "Blatt", von: "von", schritt: "Schritt", frei: "frei wählbar",
  kapitel: { werkzeug: "Werkzeug", exponat: "Ergebnis", weg: "Ablauf", rollen: "Aufgaben", umfang: "Umfang", vergleich: "Vergleich", fakten: "Zahlen", beispiel: "Beispiel", lagen: "Anlässe", grenzen: "Grenzen", fragen: "Fragen" } as Record<string, string>,
  auge: { werkzeug: "Zum Ausprobieren", exponat: "Das Ergebnis", weg: "Der Ablauf", rollen: "Wer was übernimmt", umfang: "Der Umfang", vergleich: "Im Vergleich", fakten: "Zahlen mit Quelle", beispiel: "Ein Rechenbeispiel", lagen: "Wann es passt", grenzen: "Zur Einordnung", fragen: "Kurz geklärt", text: "Hintergrund", verwandt: "Weiter im Haus", schluss: "Der nächste Schritt" } as Record<string, string>,
  zahlwort: ["Keine", "Eine", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben", "Acht", "Neun", "Zehn", "Elf", "Zwölf"],
  team: { justin: "Gründer · Geschäftsführer", florentine: "Geschäftsführerin", daniel: "Gesellschafter · Leitung Vertrieb" } as Record<string, string>,
  portraet: (n: string, ki: boolean) => (ki ? `Porträt ${n}, mit KI aus echten Fotos erstellt` : `Porträt ${n}`), portraetKi: "Porträt mit KI erstellt",
  fuss: { satz: "Internationale Unternehmensberatung mit Sitz in London. Wir gründen Gesellschaften, bereiten Finanzierungen vor und begleiten Markteintritt, Strategie und Nachfolge.", firma: "FIAON LTD, London", impressum: "Impressum", datenschutz: "Datenschutz", andere: "English", start: "Startseite" },
  uebersicht: {
    marke: "Internationale Unternehmensberatung", h1a: "Dreiundzwanzig Leistungen.", h1b: "Ein Ansprechpartner.",
    lead: "FIAON Global ist die internationale Unternehmensberatung der FIAON LTD, London. Für Unternehmer aus Europa, die in die USA wollen, und für alle, die ihr Unternehmen gründen, finanzieren, führen oder übergeben.",
    alt: "Reliefkarte des Nordatlantiks mit Nordamerika und Europa, dazwischen ein Flugbogen.", womit: { titel: "Womit beginnen?", zeile: "Sechs Anlässe, je drei Leistungen" },
    wegH2: "Was steht bei Ihnen an?", wegLead: "Wählen Sie den Satz, der Ihrer Lage am nächsten kommt. Wir zeigen, womit Sie beginnen könnten.", anlaesseName: "Anlässe",
    anlaesse: [
      ["Ich möchte in den USA verkaufen.", "Zuerst der Weg, dann die Gesellschaft. Der Fahrplan zeigt, was Sie davon brauchen."],
      ["Ich brauche Kapital.", "Zwei Wege: über Ihre US-Gesellschaft oder über Ihre Bank zu Hause."],
      ["Ich habe schon eine US-Gesellschaft.", "Wir sehen nach, ob alle Meldungen abgegeben sind, und halten danach die Fristen ein."],
      ["Mein Unternehmen wächst, und ich verliere den Überblick.", "Eine Standortbestimmung schafft den Ausgangspunkt. Danach folgt, was wirklich fehlt."],
      ["Ich möchte übergeben oder zukaufen.", "Wer abgibt und wer übernimmt, muss dieselben Fragen beantworten. Hier beginnt die Vorbereitung."],
      ["Zu viel bleibt liegen.", "Anrufe, Belege, Angebote: Ein Teil davon lässt sich abgeben, ohne jemanden einzustellen."],
    ] as [string, string][],
    gilt: "Was für alle dreiundzwanzig gilt.",
    grundsaetze: [
      ["Eine Person", "Ihr Ansprechpartner kennt Ihr Vorhaben von Anfang an und bleibt, auch wenn mehrere Leistungen zusammenkommen."],
      ["Etwas in der Hand", "Jede Leistung endet mit einem Ergebnis, das Sie ansehen, weitergeben und prüfen können: Bericht, Mappe, Plan, Gesellschaft."],
      ["Klare Zuständigkeit", "Recht und Steuern liegen bei Partner-Anwälten und Steuerberatern mit eigener Zulassung. Wir bereiten vor und führen zusammen."],
      ["Auch ein Nein", "Lohnt sich ein Vorhaben nicht, sagen wir es Ihnen im Erstgespräch. Das kostet dreißig Minuten statt sechs Monate."],
    ] as [string, string][],
    schlussH2: "Erzählen Sie uns, was Sie vorhaben.", schlussText: "Sie müssen die passende Leistung nicht kennen. Dafür ist das erste Gespräch da.",
  },
  banner: {
    auge: "Leistungen", h2a: "Ein Haus.", h2b: "Dreiundzwanzig Leistungen.", wir: "Wir ", lead: "Von der Gesellschaft bis zur Nachfolge, mit einem Ansprechpartner.",
    karteLinks: "Sieben Felder", karteRechts: "FIAON Global", label: ["Internationale Unternehmensberatung", "Von der Gründung bis zur Nachfolge"] as [string, string],
    einheit: "Leistungen", satz: "Jede Leistung hat ihre eigene Seite, mit einem Werkzeug zum Ausprobieren.", haupt: "Kernleistung",
    fuerWen: "Für wen", alle: "Alle Leistungen", gespraech: "Gespräch vereinbaren", halt: ["Bewegung anhalten", "Bewegung fortsetzen"] as [string, string], anzahl: (n: number) => `${n} Leistungen`,
  },
};
const en: typeof de = {
  leistungen: "Services", schliessen: "Close", menue: "All services", marke: "FIAON Global, to the home page",
  handlung: { gespraech: { titel: "Arrange a call", zeile: "Thirty minutes with us. Free\u00a0of\u00a0charge." }, angebot: { titel: "Start your assessment", zeile: "US company and capital, online in\u00a0a\u00a0few\u00a0minutes." } },
  ansehen: "View service", alle: "All services", passt: "Closely related.", quellen: "Sources for this page, as at December 2026",
  enthalten: "Included", nichtEnthalten: "Not included", filtern: "Filter tasks", aufgabe: ["task", "tasks"], sie: "You",
  weiter: "Next", zurueck: "Back", werkzeugFolgt: "Tool to follow.", muster: "Sample", erfunden: "Invented details", ampel: { gruen: "clear", gelb: "to clarify", rot: "critical" },
  inhalt: "On this page", start: "Home", blatt: "Sheet", von: "of", schritt: "Step", frei: "your choice",
  kapitel: { werkzeug: "Tool", exponat: "Result", weg: "Process", rollen: "Tasks", umfang: "Scope", vergleich: "Comparison", fakten: "Figures", beispiel: "Example", lagen: "Situations", grenzen: "Limits", fragen: "Questions" },
  auge: { werkzeug: "Try it yourself", exponat: "The result", weg: "The process", rollen: "Who does what", umfang: "The scope", vergleich: "Compared", fakten: "Figures with sources", beispiel: "A worked example", lagen: "When it fits", grenzen: "Said plainly", fragen: "Briefly answered", text: "Background", verwandt: "More from the firm", schluss: "The next step" },
  zahlwort: ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"],
  team: { justin: "Founder · Managing Director", florentine: "Managing Director", daniel: "Shareholder · Head of Sales" },
  portraet: (n: string, ki: boolean) => (ki ? `Portrait of ${n}, created with AI from real photographs` : `Portrait of ${n}`), portraetKi: "Portrait created with AI",
  fuss: { satz: "An international business consultancy based in London. We form companies, prepare financing and support market entry, strategy and succession.", firma: "FIAON LTD, London", impressum: "Legal notice", datenschutz: "Privacy", andere: "Deutsch", start: "Home" },
  uebersicht: {
    marke: "International business consultancy", h1a: "Twenty-three services.", h1b: "One point of contact.",
    lead: "FIAON Global is the international business consultancy of FIAON LTD, London. For entrepreneurs from Europe who want to enter the US, and for business owners who want to form, finance, lead or hand over a company.",
    alt: "Relief map of the North Atlantic with North America and Europe, a flight arc between them.", womit: { titel: "Where to begin?", zeile: "Six situations, three services each" },
    wegH2: "What is on your agenda?", wegLead: "Choose the sentence closest to your situation. We show where you could begin.", anlaesseName: "Situations",
    anlaesse: [
      ["I want to sell in the US.", "First the route, then the company. The roadmap shows which parts of it you need."],
      ["I need capital.", "Two routes: through your US company or through your bank at home."],
      ["I already have a US company.", "We check whether every filing has been made, and keep the deadlines from then on."],
      ["My company is growing and I am losing track of things.", "A business review sets the starting point. After that comes what is really missing."],
      ["I want to hand over or to acquire.", "Whoever hands over and whoever takes on must answer the same questions. Preparation begins here."],
      ["Too much is left undone.", "Calls, receipts, quotes: part of it can be handed off without hiring anyone."],
    ],
    gilt: "What applies to all twenty-three.",
    grundsaetze: [
      ["One person", "Your contact knows your project from the start and stays, even when several services come together."],
      ["Something in your hands", "Every service ends with a result you can look at, pass on and check: report, file, plan, company."],
      ["Clear responsibility", "Law and tax rest with partner lawyers and tax advisers who hold their own licences. We prepare and bring it together."],
      ["We also say no", "If a project is not worth it, we tell you in the initial call. That costs thirty minutes instead of six months."],
    ],
    schlussH2: "Tell us what you have in mind.", schlussText: "You do not need to know the right service. That is what the initial call is for.",
  },
  banner: {
    auge: "Services", h2a: "One firm.", h2b: "Twenty-three services.", wir: "We ", lead: "From forming a company to succession, with one point of contact.",
    karteLinks: "Seven fields", karteRechts: "FIAON Global", label: ["International business consultancy", "From formation to succession"],
    einheit: "services", satz: "Every service has its own page, with a tool to try.", haupt: "Core service",
    fuerWen: "Who it is for", alle: "All services", gespraech: "Arrange a call", halt: ["Pause movement", "Resume movement"], anzahl: (n: number) => `${n} services`,
  },
};
export const WORTE: Record<FeldSprache, typeof de> = { de, en };
/** Anlass → passende Leistungen, die erste führt (Reihenfolge wie WORTE.*.uebersicht.anlaesse). */
export const ANLASS_LEISTUNGEN: [string, string, string][] = [
  ["fahrplan-usa", "us-firmengruendung", "us-marke"], ["firmenkarten-kapital", "firmenfinanzierung", "foerdermittel"], ["us-gesellschaft-uebernehmen", "us-pflichten", "zahlungsverkehr"],
  ["standortbestimmung", "finanzleitung-auf-zeit", "strategie-mandat"], ["nachfolge", "firmenkauf", "geschaeftspartner-pruefen"], ["ki-im-unternehmen", "kosten-check", "website-us-nummer"],
];
