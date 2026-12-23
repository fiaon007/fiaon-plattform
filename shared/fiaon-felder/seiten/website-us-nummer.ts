import type { FeldSeite } from "../typen";
import { HONORAR, euro, hon } from "../honorare";

const s: FeldSeite = {
  slug: "website-us-nummer",
  seo: {
    titel: "Website und US-Nummer für Ihre LLC — FIAON Global",
    beschreibung: "Englische Website, Domain, E-Mail, US-Mobilnummer und Telefonassistenz für Ihre US-Gesellschaft: gestaltet, eingerichtet und auf ihren Namen geführt.",
  },
  held: {
    form: "weit", bild: "schaufenster", film: "schaufenster", alt: "Beleuchtetes, leeres Schaufenster in einer Steinfassade bei Regen am Abend.", lage: "50% 60%",
    h1: "Ansprechbar", h1b: "auf Amerikanisch.",
    lead: "Eine englische Website, eine US-Nummer, E-Mail unter eigener Domain und jemand, der abnimmt. Wir gestalten den Auftritt Ihrer Gesellschaft und richten alles ein.",
    werkzeug: { titel: "Auftritt zusammenstellen", zeile: "Mit Vorschau unter Ihrem Namen" },
  },
  abschnitte: [
    { art: "satz", ton: "tiefe", text: "Bevor ein amerikanischer Einkäufer antwortet, sieht er nach: Website, Nummer, Adresse. Findet er eine deutsche Vorwahl und ein leeres Impressum, bleibt die Mail liegen.", dazu: "Der Auftritt ersetzt kein Geschäft. Er sorgt dafür, dass Ihres ernst genommen wird." },
    {
      art: "werkzeug", ton: "nacht", h2: "So könnte es aussehen.", lead: "Tragen Sie Ihren Namen ein und wählen Sie, was dazugehört. Die Vorschau ändert sich mit jeder Angabe.",
      hinweis: "Die Vorschau ist eine Skizze. Domain und Rufnummer sind Platzhalter: Ob die gewünschte Domain frei ist, prüfen wir vorab. Alle Beträge stehen weiter unten im Abschnitt Honorar.",
      klartext: "Die Zusammenstellung zeigt den Auftritt einer US-Gesellschaft als Vorschau: Website mit Titelbild, Domain und E-Mail, US-Mobilnummer, digitale oder persönliche Telefonassistenz und private US-Adresse. Zu jedem Baustein steht, ob er einmalig, monatlich oder jährlich berechnet wird und was Sie dafür liefern.",
    },
    {
      art: "lagen", ton: "tiefe", form: "zeilen", h2: "Wer nachsieht, bevor er zusagt.",
      punkte: [
        { titel: "Das Institut.", text: "Bei der Kontoeröffnung wird die Website geöffnet. Angebot, Anschrift und Firmenname sollten zu dem passen, was im Antrag steht.", bild: "lift" },
        { titel: "Der Einkäufer.", text: "Er hat eine Minute und vergleicht drei Anbieter. Lieferzeit, Maße in Zoll und ein Ansprechpartner in seiner Zeitzone zählen mehr als die Firmengeschichte.", bild: "hafen" },
        { titel: "Der Zahlungsdienst.", text: "Kartenannahme setzt Angaben voraus, die viele Shops vergessen: Rückgabe, Versand, Kontakt und der Name der Gesellschaft.", bild: "muenzen" },
        { titel: "Die Bewerberin.", text: "Wer in Tampa eine Stelle sucht, liest zuerst die Seite. Eine übersetzte Fassung der deutschen genügt ihr selten.", bild: "florida" },
      ],
    },
    {
      art: "exponat", ton: "papier", form: "stapel", bild: "loft", h2: "Vom ersten Entwurf bis zum ersten Anruf.",
      lead: "Der Auftritt entsteht auf Papier, bevor etwas veröffentlicht wird. Sie sehen Texte, Bilder und Ansagen vorher.",
      vermerk: "Musterblätter mit erfundener Gesellschaft. Rufnummern aus dem Bereich, der in den USA für Beispiele vorgesehen ist.",
      punkte: [
        { titel: "Aufbau der Website", text: "Welche Seiten es gibt, was dort steht und was der Besucher als Nächstes tut.", blatt: { titel: "Aufbau der Website", unter: "Nordhobel Tools Inc., Werkzeug für Schreiner", teile: [{ t: "tabelle", kopf: ["Seite", "Aufgabe"], z: [["Home", "Angebot in einem Satz, ein Bild"], ["Products", "Maße in Zoll, Lieferzeit ab Lager"], ["Service", "Ersatzteile, Schleifdienst"], ["About", "Werkstatt, Menschen, Herkunft"], ["Contact", "Nummer, Zeiten, Anschrift"]] }, { t: "text", s: "Dazu kommen Privacy Policy, Terms und Shipping & Returns." }] } },
        { titel: "Texte auf Englisch", text: "Für den amerikanischen Leser neu geschrieben. Kürzer, konkreter und mit der Antwort am Anfang.", blatt: { titel: "Aus dem Deutschen, neu gedacht", unter: "Startseite, erster Absatz", teile: [{ t: "zwischen", s: "Bisher" }, { t: "text", s: "Seit Generationen stehen wir für höchste Qualität und fertigen Hobel in traditioneller Handarbeit." }, { t: "zwischen", s: "Neu" }, { t: "text", s: "Hand planes for cabinetmakers. Sharp out of the box. Ships from Ohio in two days." }] } },
        { titel: "Begrüßung am Telefon", text: "Was Anrufer hören, wenn niemand frei ist, und was danach mit der Nachricht geschieht.", blatt: { titel: "Ansage und Ablauf", unter: "Digitale Telefonassistenz", teile: [{ t: "text", s: "“Thank you for calling Nordhobel Tools. You’ve reached our automated assistant. How can I help you today?”" }, { t: "liste", z: ["Name, Firma und Anliegen aufnehmen", "Uhrzeit für das Gespräch mit Ihnen vorschlagen", "Notiz an service@ senden"] }] } },
        { titel: "Notiz zum Gespräch", text: "Jeder Anruf wird zu einer kurzen Nachricht, auch der um drei Uhr nachts deutscher Zeit.", blatt: { titel: "Anruf von 21:04 Uhr ET", unter: "Notiz der Telefonassistenz", teile: [{ t: "tabelle", z: [["Anrufer", "Tischlerei in Columbus, Ohio"], ["Nummer", "(614) 555-0127"], ["Anliegen", "Zwölf Hobel, Lieferzeit"], ["Gewünscht", "Gespräch morgen, 10 Uhr ET"]] }, { t: "stempel", s: "Erledigt" }] } },
        { titel: "Übergabe", text: "Domain, Postfächer und Nummer laufen auf Ihre Gesellschaft oder auf Sie. Die Zugänge liegen bei Ihnen.", blatt: { titel: "Übergabe des Auftritts", unter: "Inhaber und Zugänge", teile: [{ t: "tabelle", kopf: ["Baustein", "Inhaber"], z: [["Domain", "die Gesellschaft"], ["Postfächer", "die Gesellschaft"], ["US-Mobilnummer", "Sie persönlich"], ["Website", "die Gesellschaft"]] }, { t: "haken", z: [["Zugänge übergeben", true], ["Auf Telefon und Tastatur geprüft", true], ["Verlängerung im Kalender", true]] }] } },
      ],
    },
    { art: "bildband", bild: "empfang", film: "empfang", alt: "Empfangstresen aus dunklem Stein mit Telefon, hinter den Fenstern eine Stadt bei Nacht.", satz: "In Florida ist es drei Uhr nachmittags. Bei Ihnen neun Uhr abends.", zeile: "Die Hälfte des amerikanischen Arbeitstags liegt nach Ihrem Feierabend. Dafür gibt es die Telefonassistenz." },
    {
      art: "vergleich", ton: "nacht", h2: "Drei Arten, erreichbar zu sein.", lead: "Die Mobilnummer brauchen Sie für Codes und Konten. Für Anrufer kommt eine der beiden Assistenzen hinzu.",
      kopf: ["", "US-Mobilnummer", "Digitale Assistenz", "Persönliche Assistenz"],
      zeilen: [
        ["Wer nimmt ab", "Sie selbst", "eine digitale Stimme im Namen der Gesellschaft", "ein Mensch in den USA"],
        ["Zeiten", "wann Sie möchten", "rund um die Uhr", "zu amerikanischen Geschäftszeiten"],
        ["Gut für", "Bestätigungscodes, Anmeldungen, kurze Anrufe", "erste Fragen, Nachrichten, Nachtstunden", "Termine, Rückfragen, Weiterleitung"],
        ["Danach", "Nachricht auf Ihrem Telefon", "Notiz zu jedem Gespräch", "Notiz, Termin oder Durchstellung"],
        ["Berechnung", "einmalig", "monatlich", "monatlich"],
      ],
      fuss: "Die Mobilnummer läuft als eSIM auf Ihren Namen. Codes erreichen nur Sie, auch wir können sie nicht lesen.",
    },
    {
      art: "weg", ton: "tiefe", form: "klebend", h2: "Ein Auftritt in vier Runden.",
      schritte: [
        { titel: "Auftaktgespräch", zeit: "Runde eins", text: "Was verkaufen Sie, an wen, und was soll der Besucher tun? Danach stehen Aufbau, Ton und die Liste der Bilder.", bild: "saal" },
        { titel: "Entwurf und Text", zeit: "Runde zwei", text: "Unser Studio gestaltet Startseite und eine Unterseite. Sie lesen die englischen Texte mit deutscher Erläuterung.", bild: "tisch" },
        { titel: "Bau und Einrichtung", zeit: "Runde drei", text: "Alle Seiten entstehen, dazu Domain, Postfächer, Nummer und Ansagen. Geprüft wird am Telefon und am Rechner.", bild: "loft" },
        { titel: "Veröffentlichung", zeit: "Runde vier", text: "Sie geben frei, die Seite geht online. Zugänge und Verlängerungen kommen in Ihre Akte.", bild: "schaufenster" },
      ],
    },
    {
      art: "fakten", ton: "nacht", h2: "Was in den USA dazugehört.",
      punkte: [
        { wert: "ADA", label: "Das Justizministerium erwartet von Unternehmen mit Publikumsverkehr, dass ihre Websites barrierefrei nutzbar sind", quelle: "U.S. Department of Justice, Web Guidance", url: "https://www.ada.gov/resources/web-guidance/" },
        { wert: "4,5 : 1", label: "ist das Mindestverhältnis von Schrift zu Hintergrund für normalen Text im Standard WCAG, Stufe AA", quelle: "W3C, WCAG 2.1, Kriterium 1.4.3", url: "https://www.w3.org/TR/WCAG21/#contrast-minimum" },
        { wert: "Adresse", label: "Eine gültige Postanschrift muss in jeder Werbemail an Empfänger in den USA stehen", quelle: "15 U.S.C. § 7704, CAN-SPAM Act", url: "https://www.law.cornell.edu/uscode/text/15/7704" },
        { wert: "Zehn", label: "Werktage bleiben, um eine Abmeldung von Werbemails umzusetzen", quelle: "Federal Trade Commission, CAN-SPAM Compliance Guide", url: "https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business" },
      ],
    },
    {
      art: "beispiel", ton: "tiefe", h2: "Ein Werkzeugmacher beantwortet Anrufe aus Ohio.", lead: "Zwei Personen in Solingen, eine LLC in Delaware, ein Lager bei einem Dienstleister. Der Auftritt soll Händler gewinnen und abends nicht am Telefon hängen.",
      zahlen: [{ wert: euro(HONORAR.website + HONORAR.usMobil + HONORAR.domainJahr), label: "für Website, US-Mobilnummer und das erste Jahr Domain mit Postfächern" }, { wert: hon("kiTelefonMonat"), label: "im Monat für die digitale Telefonassistenz, rund um die Uhr" }, { wert: hon("domainJahr"), label: "ab dem zweiten Jahr für Domain und Postfächer" }],
      vermerk: "Rechenbeispiel mit erfundener Firma, nach den Honoraren dieser Seite.",
    },
    {
      art: "rollen", ton: "nacht", h2: "Sie kennen Ihr Angebot. Den Rest übernehmen wir.", partner: "Technische Partner",
      aufgaben: [["Angebot, Bilder und Ansprechpartner nennen", "sie"], ["Aufbau und englische Texte schreiben", "fiaon"], ["Website gestalten und bauen", "fiaon"], ["Entwurf und Texte freigeben", "sie"], ["Domain prüfen und auf die Gesellschaft eintragen", "fiaon"], ["Mobilnummer auf Ihren Namen bereitstellen", "partner"], ["eSIM auf dem eigenen Telefon aktivieren", "sie"], ["Ansage und Ablauf der Telefonassistenz einrichten", "fiaon"], ["Persönliche Assistenz während der US-Geschäftszeiten", "partner"], ["Verlängerungen überwachen", "fiaon"]],
    },
    {
      art: "honorar", h2: "Jeder Baustein einzeln.", betrag: hon("website"), einheit: "einmalig für die Website",
      satz: "Sie wählen, was Sie brauchen. Alles Weitere lässt sich später ergänzen, ohne dass die Website neu entsteht.",
      stufen: [
        { name: "US-Mobilnummer", betrag: hon("usMobil"), text: "Einmalig. Als eSIM auf Ihren Namen, für Codes und Anrufe." },
        { name: "Digitale Telefonassistenz", betrag: hon("kiTelefonMonat"), text: "Im Monat. Rund um die Uhr, mit Notiz zu jedem Gespräch." },
        { name: "Persönliche Telefonassistenz", betrag: hon("telefonMonat"), text: "Im Monat. Zu US-Geschäftszeiten, mit Terminen und Weiterleitung." },
        { name: "Private US-Adresse", betrag: hon("privatAdresse"), text: "Einmalig. Laufende Kosten besprechen wir vorab." },
        { name: "Domain und E-Mail", betrag: hon("domainJahr"), text: "Im Jahr. Wunschdomain und Postfächer der Gesellschaft." },
        { name: "Pflege der Website", betrag: hon("betreuungMonat"), text: "Im Monat, auf Wunsch. Kleine Änderungen, Sicherungen und Aktualisierungen." },
      ],
      enthalten: ["Auftaktgespräch und Aufbau", "Englische Texte für alle Seiten", "Gestaltung für Telefon und Rechner", "Kontaktformular und Einrichtung der Domain", "Übergabe der Zugänge"],
      nicht: ["Onlineshop mit Zahlung und Lager", "Fotoaufnahmen vor Ort", "Rechtstexte, sie kommen vom Partner-Anwalt", "Werbung und laufende Inhalte"],
    },
    {
      art: "fragen", ton: "nacht", h2: "Häufige Fragen.",
      fragen: [
        { f: "Brauche ich für die Website eine US-Gesellschaft?", a: "Für die Website selbst nicht. Adresse, Nummer und E-Mail wirken aber erst dann stimmig, wenn sie zu einer eingetragenen Firma gehören. Meist entsteht der Auftritt deshalb kurz nach der Gründung." },
        { f: "Kann ich mit der US-Mobilnummer Codes empfangen?", a: "Ja, dafür ist sie gedacht. Sie erhalten eine echte Mobilfunknummer als eSIM. Ihr Telefon muss eSIM unterstützen. Ob ein bestimmter Dienst die Nummer annimmt, legt dieser Dienst selbst fest." },
        { f: "Versteht die digitale Assistenz auch einen starken Akzent?", a: "Dafür ist sie eingerichtet. Versteht sie etwas nicht, fragt sie nach oder nimmt eine Nachricht auf. Sie lesen jede Notiz und hören, wo die Ansage nachgeschärft werden sollte." },
        { f: "Gehört mir die Website danach?", a: "Texte, Bilder und Domain gehören Ihrer Gesellschaft. Möchten Sie später mit einem anderen Studio arbeiten, übergeben wir Inhalte und Zugänge." },
        { f: "Reicht eine Übersetzung meiner deutschen Seite?", a: "Selten. Maße, Lieferzeiten, Rückgabe und Anrede folgen in den USA anderen Gewohnheiten. Wir übernehmen, was trägt, und schreiben den Rest neu." },
        { f: "Kann eine deutsche Fassung mit entstehen?", a: "Ja. Beide Sprachen teilen sich Aufbau und Gestaltung. Den Mehraufwand nennen wir im Angebot." },
      ],
    },
  ],
  verwandt: ["us-marke", "ki-im-unternehmen", "us-firmengruendung"],
  schluss: { h2: "Zeigen Sie uns, was Sie heute haben.", text: "Schicken Sie Ihre jetzige Website mit. Im Gespräch gehen wir sie mit den Augen eines amerikanischen Einkäufers durch.", bild: "empfang" },
  quellen: [
    { titel: "U.S. Department of Justice, ADA Web Guidance", url: "https://www.ada.gov/resources/web-guidance/" },
    { titel: "W3C, WCAG 2.1", url: "https://www.w3.org/TR/WCAG21/" },
    { titel: "FTC, CAN-SPAM Compliance Guide", url: "https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business" },
  ],
};
export default s;
