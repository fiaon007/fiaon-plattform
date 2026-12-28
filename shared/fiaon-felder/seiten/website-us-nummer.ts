import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "website-us-nummer",
  seo: {
    titel: "Website und US-Nummer für Ihre LLC — FIAON Global",
    beschreibung: "Englische Website, Domain, E-Mail, US-Mobilnummer und Telefonassistenz für Ihre US-Gesellschaft: gestaltet, eingerichtet und mit allen Zugängen übergeben.",
  },
  held: {
    form: "weit", bild: "laden", film: "laden", lage: "62% 55%", lageHandy: "88% 55%", alt: "Erleuchtetes Ladenfenster mit Keramik und Holzwaren in einer stillen Straße nach dem Regen.",
    h1: "Ihr Auftritt", h1b: "für Kunden in den USA.",
    lead: "Eine englische Website, eine US-Nummer, E-Mail unter eigener Domain und jemand, der abnimmt. Wir gestalten den Auftritt Ihrer Gesellschaft und richten alles ein.",
    werkzeug: { titel: "Auftritt zusammenstellen", zeile: "Mit Vorschau unter Ihrem Namen" },
  },
  abschnitte: [
    { art: "satz", ton: "tiefe", text: "Bevor ein amerikanischer Einkäufer antwortet, sieht er nach: Website, Nummer, Adresse. Findet er nur eine deutsche Vorwahl und keine Anschrift in den USA, bleibt Ihre Mail liegen.", dazu: "Der Auftritt ersetzt kein Geschäft. Er sorgt dafür, dass Ihres ernst genommen wird." },
    {
      art: "lagen", ton: "nacht", form: "zeilen", auge: "Die ersten Besucher", h2: "Wer nachsieht, bevor er zusagt.",
      punkte: [
        { titel: "Das Institut.", text: "Bei der Kontoeröffnung sieht sich das Institut die Website an. Angebot, Anschrift und Firmenname sollten zu dem passen, was im Antrag steht.", bild: "lift" },
        { titel: "Der Einkäufer.", text: "Er hat eine Minute und vergleicht drei Anbieter. Lieferzeit, Maße in Zoll und ein Ansprechpartner in seiner Zeitzone zählen mehr als die Firmengeschichte.", bild: "regal" },
        { titel: "Der Zahlungsdienst.", text: "Kartenannahme setzt Angaben auf der Seite voraus: Rückgabe, Versand, Kontakt und den Namen der Gesellschaft.", bild: "terminal" },
        { titel: "Die Bewerberin.", text: "Wer in Tampa eine Stelle sucht, liest zuerst die Seite. Eine übersetzte Fassung der deutschen genügt ihr selten.", bild: "florida" },
      ],
    },
    {
      art: "fakten", ton: "papier", auge: "Regeln mit Quelle", h2: "Was in den USA erwartet wird.",
      punkte: [
        { wert: "ADA", label: "Das US-Gesetz für Menschen mit Behinderung: Das Justizministerium wendet es auch auf Websites von Unternehmen mit Publikumsverkehr an", quelle: "U.S. Department of Justice, Web Guidance", url: "https://www.ada.gov/resources/web-guidance/" },
        { wert: "4,5 : 1", label: "ist der Mindestkontrast zwischen Schrift und Hintergrund für normalen Text im Standard WCAG, Stufe AA", quelle: "W3C, WCAG 2.1, Kriterium 1.4.3", url: "https://www.w3.org/TR/WCAG21/#contrast-minimum" },
        { wert: "Adresse", label: "Eine gültige Postanschrift muss in jeder Werbemail an Empfänger in den USA stehen", quelle: "15 U.S.C. § 7704, CAN\u2011SPAM Act", url: "https://www.law.cornell.edu/uscode/text/15/7704" },
        { wert: "Zehn", label: "Werktage bleiben, um eine Abmeldung von Werbemails umzusetzen", quelle: "Federal Trade Commission, CAN\u2011SPAM Compliance Guide", url: "https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business" },
      ],
    },
    {
      art: "werkzeug", ton: "nacht", h2: "So könnte es aussehen.", lead: "Tragen Sie Ihren Namen ein und wählen Sie, was dazugehört. Die Vorschau ändert sich mit jeder Angabe.",
      hinweis: "Die Vorschau ist eine Skizze. Domain und Rufnummer sind Platzhalter: Ob die gewünschte Domain frei ist, prüfen wir vorab.",
      klartext: "Die Zusammenstellung zeigt den Auftritt einer US-Gesellschaft als Vorschau: Website mit Titelbild, Domain und E-Mail, US-Mobilnummer, digitale oder persönliche Telefonassistenz und private US-Adresse. Zu jedem Baustein steht, ob er einmalig, monatlich oder jährlich berechnet wird und was Sie dafür liefern.",
    },
    {
      art: "exponat", ton: "papier", form: "stapel", bild: "tisch", h2: "Vom ersten Entwurf bis zum ersten Anruf.",
      lead: "Der Auftritt entsteht auf Papier, bevor etwas veröffentlicht wird. Sie sehen Texte, Bilder und Ansagen vorher.",
      vermerk: "Musterblätter mit erfundener Gesellschaft. Rufnummern aus dem Bereich, der in den USA für Beispiele vorgesehen ist.",
      punkte: [
        { titel: "Aufbau der Website", text: "Welche Seiten es gibt, was dort steht und was der Besucher als Nächstes tut.", blatt: { titel: "Aufbau der Website", unter: "Nordhobel Tools LLC, Werkzeug für Schreiner", teile: [{ t: "tabelle", kopf: ["Seite", "Aufgabe"], z: [["Home", "Angebot in einem Satz, ein Bild"], ["Products", "Maße in Zoll, Lieferzeit ab Lager"], ["Service", "Ersatzteile, Schleifdienst"], ["About", "Werkstatt, Menschen, Herkunft"], ["Contact", "Nummer, Zeiten, Anschrift"]] }, { t: "text", s: "Dazu kommen Privacy Policy, Terms und Shipping & Returns." }] } },
        { titel: "Texte auf Englisch", text: "Für den amerikanischen Leser neu geschrieben. Kürzer, konkreter und mit der Antwort am Anfang.", blatt: { titel: "Aus dem Deutschen, neu geschrieben", unter: "Startseite, erster Absatz", teile: [{ t: "zwischen", s: "Bisher" }, { t: "text", s: "Seit Generationen stehen wir für höchste Qualität und fertigen Hobel in traditioneller Handarbeit." }, { t: "zwischen", s: "Neu" }, { t: "text", s: "Hand planes for cabinetmakers. Sharp out of the box. Ships from Ohio in two days." }] } },
        { titel: "Begrüßung am Telefon", text: "Was Anrufer hören, wenn niemand frei ist, und was danach mit der Nachricht geschieht.", blatt: { titel: "Ansage und Ablauf", unter: "Digitale Telefonassistenz", teile: [{ t: "text", s: "“Thank you for calling Nordhobel Tools. You’ve reached our automated assistant. How can I help you today?”" }, { t: "liste", z: ["Name, Firma und Anliegen aufnehmen", "Uhrzeit für das Gespräch mit Ihnen vorschlagen", "Notiz an service@ senden"] }] } },
        { titel: "Notiz zum Gespräch", text: "Jeder Anruf wird zu einer kurzen Nachricht, auch der um drei Uhr nachts deutscher Zeit.", blatt: { titel: "Anruf von 21:04 Uhr ET", unter: "Notiz der Telefonassistenz", teile: [{ t: "tabelle", z: [["Anrufer", "Schreinerei in Columbus, Ohio"], ["Nummer", "(614) 555-0127"], ["Anliegen", "Zwölf Hobel, Lieferzeit"], ["Gewünscht", "Gespräch morgen, 10 Uhr ET"]] }, { t: "stempel", s: "Vorgemerkt" }] } },
        { titel: "Übergabe", text: "Domain, Postfächer und Nummer laufen auf Ihre Gesellschaft oder auf Sie. Die Zugänge liegen bei Ihnen.", blatt: { titel: "Übergabe des Auftritts", unter: "Inhaber und Zugänge", teile: [{ t: "tabelle", kopf: ["Baustein", "Inhaber"], z: [["Domain", "die Gesellschaft"], ["Postfächer", "die Gesellschaft"], ["US-Mobilnummer", "Sie persönlich"], ["Website", "die Gesellschaft"]] }, { t: "haken", z: [["Zugänge übergeben", true], ["Auf Telefon und Rechner geprüft", true], ["Verlängerung im Kalender", true]] }] } },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "klebend", h2: "So entsteht Ihr Auftritt.",
      schritte: [
        { titel: "Auftaktgespräch", zeit: "Zu Beginn", text: "Was verkaufen Sie, an wen, und was soll der Besucher tun? Danach stehen Aufbau, Ton und Bildliste fest.", bild: "sessel" },
        { titel: "Entwurf und Text", zeit: "Vor dem Bau", text: "Unser Studio gestaltet die Startseite und eine Unterseite. Sie lesen die englischen Texte mit deutscher Erläuterung und geben beides frei.", bild: "zettel" },
        { titel: "Bau und Einrichtung", zeit: "Nach Ihrer Freigabe", text: "Alle Seiten entstehen, dazu Domain, Postfächer, Nummer und Ansagen. Geprüft wird am Telefon und am Rechner.", bild: "loft" },
        { titel: "Veröffentlichung", zeit: "Am Tag des Starts", text: "Sie sehen alles noch einmal durch, dann geht die Seite online. Zugänge und Verlängerungstermine liegen danach in Ihrer Akte.", bild: "eckladen" },
      ],
    },
    { art: "bildband", bild: "empfang", film: "empfang", alt: "Empfangstresen aus dunklem Stein mit Telefon, hinter den Fenstern eine Stadt bei Nacht.", satz: "In Florida ist es drei Uhr nachmittags. Bei Ihnen neun Uhr abends.", zeile: "Der größere Teil des amerikanischen Arbeitstags liegt nach Ihrem Feierabend. Dafür gibt es die Telefonassistenz." },
    {
      art: "vergleich", ton: "papier", h2: "Wer für Sie ans Telefon geht.", lead: "Die Mobilnummer brauchen Sie für Codes und Konten. Für Anrufer kommt eine der beiden Assistenzen hinzu.",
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
      art: "beispiel", ton: "tiefe", auge: "Beispiel: zwei Zeitzonen", h2: "Anrufe aus Ohio, während Solingen schläft.", lead: "Nordhobel Tools: zwei Werkzeugmacher in Solingen, eine LLC in Delaware, ein Lager bei einem Dienstleister in Ohio. Der Auftritt soll Händler gewinnen, ohne dass abends jemand am Telefon sitzt.",
      zahlen: [{ wert: "Tagsüber", label: "zeigt die englische Website Maße in Zoll und Beträge in US-Dollar" }, { wert: "Nachts", label: "nimmt die digitale Telefonassistenz Anrufe aus Ohio an und schreibt zu jedem eine Notiz" }, { wert: "Morgens", label: "lesen beide in Solingen, wer angerufen hat und worum es ging" }],
      vermerk: "Beispiel mit erfundener Firma.",
    },
    {
      art: "rollen", ton: "nacht", h2: "Was Sie liefern und was wir bauen.", partner: "Mobilfunk und Telefondienst",
      aufgaben: [["Angebot, Bilder und Ansprechpartner nennen", "sie"], ["Aufbau und englische Texte schreiben", "fiaon"], ["Website gestalten und bauen", "fiaon"], ["Entwurf und Texte freigeben", "sie"], ["Domain prüfen und auf die Gesellschaft eintragen", "fiaon"], ["Mobilnummer auf Ihren Namen bereitstellen", "partner", "Mobilfunkanbieter"], ["eSIM auf dem eigenen Telefon aktivieren", "sie"], ["Ansage und Ablauf der Telefonassistenz einrichten", "fiaon"], ["Anrufe zu US-Geschäftszeiten persönlich annehmen", "partner", "Telefondienst"], ["Verlängerungen überwachen", "fiaon"]],
    },
    {
      art: "umfang", h2: "Jeder Baustein einzeln.",
      text: "Sie wählen, was Sie brauchen. Alles Weitere lässt sich später ergänzen, ohne dass die Website neu entsteht. Die beiden Listen gelten für die Website.",
      stufenArt: "wahl", stufen: [{ name: "Website auf Englisch", text: "Aufbau, Texte und Gestaltung für Telefon und Rechner." }, { name: "US-Mobilnummer", text: "Als eSIM auf Ihren Namen, für Codes und Anrufe." }, { name: "Digitale Telefonassistenz", text: "Rund um die Uhr, mit Notiz zu jedem Gespräch." }, { name: "Persönliche Telefonassistenz", text: "Zu US-Geschäftszeiten, mit Terminen und Weiterleitung." }, { name: "Private US-Adresse", text: "Für Post an Sie persönlich. Einrichtung einmalig, laufende Kosten besprechen wir vorab." }, { name: "Domain und E-Mail", text: "Wunschdomain und Postfächer der Gesellschaft." }, { name: "Pflege der Website", text: "Kleine Änderungen, Sicherungen und Aktualisierungen." }],
      listen: ["In der Website enthalten", "Nicht enthalten"],
      enthalten: ["Auftaktgespräch und Aufbau", "Englische Texte für alle Seiten", "Entwurf, den Sie vor dem Bau freigeben", "Kontaktformular und Veröffentlichung auf Ihrer Domain", "Übergabe der Zugänge"],
      nicht: ["Onlineshop mit Zahlung und Lager", "Fotoaufnahmen vor Ort", "Rechtstexte, dafür ein Partner-Anwalt", "Werbung und laufende Inhalte"],
    },
    {
      art: "fragen", ton: "nacht", h2: "Fragen zu Website und Nummer.",
      fragen: [
        { f: "Brauche ich für die Website eine US-Gesellschaft?", a: "Für die Website selbst nicht. Adresse, Nummer und E-Mail wirken aber erst dann stimmig, wenn sie zu einer eingetragenen Firma gehören. Am besten entsteht der Auftritt deshalb kurz nach der Gründung." },
        { f: "Kann ich mit der US-Mobilnummer Codes empfangen?", a: "Ja, dafür ist sie gedacht: eine echte Mobilfunknummer als eSIM auf Ihrem Telefon, das eSIM unterstützen muss. Nicht jeder Dienst nimmt jede Nummer an. Deshalb gehen wir im Gespräch durch, wofür Sie Codes brauchen." },
        { f: "Versteht die digitale Assistenz auch einen starken Akzent?", a: "Dafür ist sie eingerichtet. Versteht sie etwas nicht, fragt sie nach oder nimmt eine Nachricht auf. Sie lesen jede Notiz und erkennen, wo die Ansage nachgeschärft werden sollte." },
        { f: "Gehört mir die Website danach?", a: "Texte, Bilder und Domain gehören Ihrer Gesellschaft. Möchten Sie später mit einem anderen Studio arbeiten, übergeben wir Inhalte und Zugänge." },
        { f: "Reicht eine Übersetzung meiner deutschen Seite?", a: "Selten. Maße, Lieferzeiten, Rückgabe und Anrede folgen in den USA anderen Gewohnheiten. Wir übernehmen, was passt, und schreiben den Rest neu." },
        { f: "Kann eine deutsche Fassung mit entstehen?", a: "Ja. Beide Sprachen teilen sich Aufbau und Gestaltung. Den Mehraufwand nennen wir im Angebot." },
      ],
    },
  ],
  verwandt: ["us-marke", "ki-im-unternehmen", "us-firmengruendung"],
  schluss: { h2: "Zeigen Sie uns, was Sie heute haben.", text: "Schicken Sie uns vor dem Termin die Adresse Ihrer heutigen Website. Im Gespräch gehen wir sie mit den Augen eines amerikanischen Einkäufers durch.", bild: "laden" },
  quellen: [
    { titel: "U.S. Department of Justice, ADA Web Guidance", url: "https://www.ada.gov/resources/web-guidance/" },
    { titel: "W3C, WCAG 2.1", url: "https://www.w3.org/TR/WCAG21/" },
    { titel: "FTC, CAN\u2011SPAM Compliance Guide", url: "https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business" },
  ],
};
export default s;
