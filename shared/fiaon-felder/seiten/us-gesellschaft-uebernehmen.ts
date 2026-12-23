import type { FeldSeite } from "../typen";
import { hon } from "../honorare";

const s: FeldSeite = {
  slug: "us-gesellschaft-uebernehmen",
  seo: {
    titel: "Bestehende US-LLC prüfen und ordnen — FIAON Global",
    beschreibung: "Bestehende US-LLC mit offenen Meldungen? Wir stellen den Stand bei Bundesstaat und IRS fest, holen Fehlendes nach und führen danach alle Fristen.",
  },
  held: {
    form: "spalte", bild: "archiv", film: "archiv", alt: "Archivsaal mit hohen Schubladenschränken, eine Schublade mit Karteikarten steht offen.", lage: "60% 60%",
    h1: "Ihre LLC,", h1b: "wieder in Ordnung.",
    lead: "Sie haben Ihre US-Gesellschaft selbst gegründet oder über einen Dienst, der sich nicht mehr meldet. Wir stellen fest, was bei Bundesstaat und IRS offen ist, holen es nach und führen die Gesellschaft weiter.",
    werkzeug: { titel: "Zustand prüfen", zeile: "Acht Angaben, eine Reihenfolge" },
  },
  abschnitte: [
    {
      art: "fakten", ton: "nacht", h2: "Was eine stille LLC auslöst.",
      punkte: [
        { wert: "25.000 $", label: "kann die IRS je fehlender Form 5472 und Jahr festsetzen, auch ohne Umsatz", quelle: "IRS, Anleitung zu Form 5472, Dezember 2026", url: "https://www.irs.gov/instructions/i5472" },
        { wert: "September", label: "am vierten Freitag löst Florida Gesellschaften ohne Jahresbericht auf", quelle: "Florida Statutes 2026, § 605.0714", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0714" },
        { wert: "Zwei", label: "Jahre nach der Auflösung endet in Wyoming die Möglichkeit, die LLC wiederherzustellen", quelle: "Wyoming Secretary of State, Stand Dezember 2026", url: "https://sos.wyo.gov/faqs.aspx?root=BUS" },
        { wert: "220 $", label: "kostet in Delaware das Certificate of Revival, dazu die offenen Jahressteuern mit Strafe und Zinsen", quelle: "Delaware, Gebührenordnung August 2026", url: "https://corpfiles.delaware.gov/Fee_Schedule/AugustFee2026.pdf" },
      ],
    },
    { art: "werkzeug", ton: "tiefe", h2: "In welchem Zustand ist Ihre Gesellschaft?", lead: "Haken Sie ab, was Ihnen vorliegt. Rechts entsteht die Reihenfolge, in der wir die offenen Punkte abarbeiten würden.", hinweis: "Die Angaben bleiben auf Ihrem Gerät. Den verbindlichen Stand zeigen erst das Register des Bundesstaats und die Auskunft der IRS.", klartext: "Die Zustandsprüfung fragt Bundesstaat, Status im Register, offene Jahre bei der IRS und fünf Unterlagen ab: EIN-Bestätigung, Operating Agreement, Registered Agent, Anschrift bei der IRS und letzter Jahresbericht. Das Ergebnis ist eine Ampel mit einer geordneten Liste der nächsten Schritte." },
    { art: "satz", ton: "nacht", text: "Eine LLC, um die sich niemand kümmert, verschwindet nicht. Sie wird im Register gelöscht, und die Meldungen an die IRS bleiben trotzdem offen, Jahr für Jahr.", dazu: "Ordnung schaffen heißt deshalb zweierlei: den Status beim Bundesstaat herstellen und die Meldungen an die IRS nachreichen." },
    {
      art: "exponat", ton: "tiefe", form: "stapel", bild: "mappe", h2: "Die Akte, die danach vollständig ist.",
      lead: "Am Ende besitzt Ihre Gesellschaft eine geordnete Akte, mit der Institute, Steuerberater und spätere Käufer arbeiten können.",
      vermerk: "Musterblätter mit erfundener Gesellschaft und erfundenen Angaben.",
      punkte: [
        { titel: "Zustandsbericht", text: "Was das Register sagt, was die IRS kennt, was Ihnen vorliegt. Jede Lücke mit Folge und Weg.", blatt: { titel: "Zustand der Gesellschaft", unter: "Seeblick Trading LLC, Florida, gegründet 2023", teile: [{ t: "ampel", z: [["Status im Register", "rot"], ["Registered Agent", "gelb"], ["Meldungen an die IRS", "rot"], ["EIN-Bestätigung", "gruen"], ["Operating Agreement", "gelb"], ["Anschrift bei der IRS", "rot"]] }, { t: "zwischen", s: "Befund" }, { t: "text", s: "Von Amts wegen aufgelöst, weil der Jahresbericht fehlte. Die Wiederherstellung steht offen. Der Name ist noch frei." }] } },
        { titel: "Antrag an den Bundesstaat", text: "Wiederherstellung oder Jahresbericht, je nach Befund. Der neue Registered Agent nimmt sein Amt schriftlich an.", blatt: { titel: "Wiederherstellung beantragt", unter: "Division of Corporations, Florida", teile: [{ t: "haken", z: [["Name und Hauptsitz der Gesellschaft", true], ["Neuer Registered Agent, Annahme unterzeichnet", true], ["Jahresberichte 2024, 2025, 2026", true], ["Gebühren angewiesen", true]] }, { t: "tabelle", z: [["Wiederherstellung", "100,00 $"], ["Drei Jahresberichte", "416,25 $"], ["Summe an den Bundesstaat", "516,25 $"]] }, { t: "stempel", s: "Active" }] } },
        { titel: "Meldungen an die IRS", text: "Je offenes Jahr eine Form 5472 mit Form 1120 und einer schriftlichen Begründung, erstellt von einem US-Steuerberater.", blatt: { titel: "Offene Jahre, nachgereicht", unter: "Form 5472 mit Pro-forma-Form 1120", teile: [{ t: "tabelle", kopf: ["Jahr", "Vorgang", "Status"], z: [["2023", "Einlage bei Gründung", "eingereicht"], ["2024", "Entnahme", "eingereicht"], ["2025", "Darlehen, Rückzahlung", "eingereicht"]] }, { t: "zwischen", s: "Begründung des Versäumnisses" }, { t: "text", s: "Die Gesellschaft kannte die Pflicht nicht, hat sie nach dem Hinweis umgehend erfüllt und legt die Tatsachen schriftlich dar." }] } },
        { titel: "Neue Anschrift, neue Zuständigkeit", text: "Die IRS schreibt an die Adresse, die sie kennt. Mit Form 8822-B kennt sie wieder Ihre.", blatt: { titel: "Änderung bei der IRS", unter: "Form 8822-B", teile: [{ t: "tabelle", kopf: ["Feld", "bisher", "neu"], z: [["Postanschrift", "früherer Dienst", "Miami, FL"], ["Verantwortliche Person", "unbekannt", "Inhaber"], ["Telefon", "keines", "US-Nummer"]] }, { t: "text", s: "Der Wechsel der verantwortlichen Person muss der IRS binnen sechzig Tagen vorliegen." }] } },
        { titel: "Kalender ab jetzt", text: "Mit der Übernahme beginnt der Fristenkalender. Jede Zeile hat ein Datum und einen Zuständigen.", blatt: { titel: "Die nächsten zwölf Monate", unter: "Nach Übernahme der Betreuung", teile: [{ t: "plan", spalten: ["Q1", "Q2", "Q3", "Q4"], z: [["Jahresbericht Florida", 1, 2], ["Form 5472", 1, 2], ["Registered Agent", 3, 1], ["Unterlagen für 2027", 4, 1]] }, { t: "text", s: "Sie liefern einmal im Jahr die Zahlen. Den Rest führt der Kalender." }] } },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "zeilen", h2: "Woher solche Gesellschaften kommen.",
      punkte: [
        { titel: "Im Internet gegründet.", text: "Ein Formular, eine Gebühr, eine Urkunde als PDF. Von der Meldung an die IRS stand darin nichts, und im zweiten Jahr kam keine Erinnerung.", bild: "loft" },
        { titel: "Der Dienst antwortet nicht mehr.", text: "Der frühere Anbieter war zugleich Registered Agent und Postadresse. Mit ihm sind Briefe der Behörden und die Unterlagen verschwunden.", bild: "nacht" },
        { titel: "Ein Vorhaben, das ruht.", text: "Die LLC war für ein Projekt gedacht, das nie begonnen hat. Die Pflichten laufen seit dem ersten Tag, auch ohne Rechnung.", bild: "werkstatt" },
        { titel: "Geerbt oder mitgekauft.", text: "Eine Firma wurde übernommen, und in den Unterlagen fand sich eine US-Tochter, die niemand mehr geführt hat.", bild: "bruecke" },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "Drei Wege, je nach Zweck.", lead: "Nicht jede LLC verdient die Rettung. Vor der Arbeit steht die Frage, ob Sie die Gesellschaft noch brauchen.", betont: 1,
      kopf: ["", "Wiederherstellen", "Übergeben", "Auflösen"],
      zeilen: [
        ["Passt, wenn", "Konten, Verträge oder eine Marke auf die Gesellschaft lauten", "die LLC aktiv ist und nur die Betreuung wechselt", "der Zweck entfallen ist"],
        ["Beim Bundesstaat", "Antrag, alle fehlenden Berichte, offene Gebühren", "Wechsel des Registered Agent", "Auflösung einreichen, letzte Jahressteuer"],
        ["Bei der IRS", "fehlende Jahre nachreichen, Anschrift ändern", "Anschrift und verantwortliche Person ändern", "fehlende Jahre, Schlusserklärung, Konto der EIN schließen"],
        ["Zu Hause", "Beteiligung prüfen lassen, ob sie gemeldet ist", "keine Änderung", "Ende der Beteiligung melden"],
        ["Danach", "Jahresbetreuung mit Fristenkalender", "Jahresbetreuung mit Fristenkalender", "Akte aufbewahren, solange Fristen laufen"],
      ],
      fuss: "Eine Löschung im Register erledigt die Meldungen an die IRS nicht. Sie bleiben offen, bis sie eingereicht sind.",
    },
    {
      art: "weg", ton: "nacht", form: "leiter", h2: "Fünf Schritte bis zum ruhigen Stand.",
      schritte: [
        { titel: "Stand feststellen", zeit: "Zuerst", text: "Registerauszug, Liste der fehlenden Berichte, Auskunft der IRS mit Ihrer Vollmacht. Danach wissen Sie, welche Wege offenstehen und was der Bundesstaat verlangt." },
        { titel: "Weg wählen", zeit: "Mit Ihnen", text: "Wiederherstellen, übergeben oder auflösen. Sie erhalten die Staatsgebühren und unser Honorar in einem Angebot, bevor wir etwas einreichen." },
        { titel: "Beim Bundesstaat einreichen", zeit: "Nach Ihrer Zusage", text: "Neuer Registered Agent, fehlende Berichte, Antrag auf Wiederherstellung. In Florida wirkt sie auf den Tag der Auflösung zurück." },
        { titel: "Bei der IRS nachreichen", zeit: "Parallel dazu", text: "Der US-Steuerberater erstellt die fehlenden Meldungen, jede mit Begründung. Eingereicht wird auf Papier oder per Fax, eine elektronische Abgabe gibt es für diese Gesellschaften nicht." },
        { titel: "In den Kalender übernehmen", zeit: "Ab dann", text: "Ihre Gesellschaft erhält eine vollständige Akte und einen Kalender. Vor jeder Frist melden wir uns, nicht umgekehrt." },
      ],
    },
    { art: "bildband", bild: "eingang", alt: "Eingang eines Bürohauses aus Stahl und Glas.", satz: "Good standing.", zeile: "So heißt der Zustand, in dem Ihre LLC Bescheinigungen erhält, Verträge schließt und Anträge stellen kann." },
    {
      art: "rollen", ton: "tiefe", h2: "Wer die Lücken schließt.", partner: "US-Steuerberater (CPA)",
      aufgaben: [["Vorhandene Unterlagen und Behördenpost übergeben", "sie"], ["Vollmacht für Register und IRS erteilen", "sie"], ["Status und fehlende Berichte im Register feststellen", "fiaon"], ["Offene Jahre bei der IRS erfragen", "fiaon"], ["Neuen Registered Agent benennen", "fiaon"], ["Berichte und Wiederherstellung einreichen", "fiaon"], ["Anschrift und verantwortliche Person mit Form 8822-B ändern", "fiaon"], ["Form 5472 mit Form 1120 für jedes offene Jahr erstellen", "partner"], ["Begründung des Versäumnisses verfassen", "partner"], ["Tatsachen der Begründung bestätigen und unterzeichnen", "sie"], ["Akte aufbauen und Fristenkalender führen", "fiaon"]],
    },
    {
      art: "beispiel", ton: "nacht", h2: "Eine LLC aus Florida, drei Jahre ohne Post.", lead: "Gegründet 2023 für einen Onlinehandel, seither kein Bericht und keine Meldung. Der Inhaber braucht die Gesellschaft jetzt für einen Vertrag mit einem US-Händler.",
      zahlen: [{ wert: "516,25 $", label: "an den Bundesstaat: Wiederherstellung und die Jahresberichte für 2024, 2025 und 2026" }, { wert: "3", label: "Meldungen an die IRS für 2023, 2024 und 2025, jede mit Begründung" }, { wert: "0 $", label: "Verspätungszuschlag: Er entfällt in Florida, wenn der fehlende Bericht der Grund der Auflösung war" }],
      vermerk: "Rechenbeispiel mit erfundener Gesellschaft. Gebühren nach Florida Statutes 2026, §§ 605.0213 und 605.0715: 100 $ für die Wiederherstellung, dreimal 138,75 $ für Jahresberichte. Über mögliche Strafen der IRS sagt das Beispiel nichts aus.",
    },
    {
      art: "honorar", h2: "Übernahme und Betreuung.", betrag: hon("uebernahme"), einheit: "einmalig, für eine LLC mit einem Eigentümer",
      satz: "Sie erhalten den Betrag im Angebot, nachdem wir den Stand der Gesellschaft kennen. Reicht eine reine Übergabe, steht das ebenfalls darin.",
      stufen: [{ name: "Übernahme", betrag: hon("uebernahme"), text: "Zustandsbericht, Anträge beim Bundesstaat, Änderungen bei der IRS, vollständige Akte." }, { name: "Jahresbetreuung danach", betrag: hon("jahr"), text: "Je Jahr: Staatsgebühr, Registered Agent und die jährliche US-Meldung. Verlängert sich nicht von selbst." }],
      enthalten: ["Zustandsbericht mit Ampel und Reihenfolge", "Wechsel des Registered Agent", "Wiederherstellung oder fehlende Jahresberichte", "Form 8822-B an die IRS", "Digitale Akte und Fristenkalender"],
      nicht: ["Rückständige Gebühren und Steuern des Bundesstaats", "Meldungen des US-Steuerberaters für frühere Jahre, mit eigenem Angebot", "Strafen der Behörden", "Steuererklärung im Wohnsitzland"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Was vorher geklärt sein muss.",
      punkte: [
        { titel: "Die Gesellschaft gehört Ihnen", text: "Wir arbeiten für Inhaber und Bevollmächtigte. Ihr Recht an der LLC weisen Sie mit Gründungsunterlagen oder Gesellschaftsvertrag nach." },
        { titel: "Strafen legt die IRS fest", text: "Eine Begründung kann eine Strafe abwenden oder mindern. Ob sie anerkannt wird, prüft die Behörde in jedem Einzelfall." },
        { titel: "Laufende Verfahren zum Anwalt", text: "Liegt bereits ein Schreiben mit Strafe, eine Klage oder eine Prüfung vor, übernimmt ein Partner-Anwalt den Fall. Wir liefern ihm die Akte." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Häufige Fragen.",
      fragen: [
        { f: "Meine LLC hatte nie Umsatz. Muss ich trotzdem melden?", a: "Ja, sobald es im Jahr einen Vorgang zwischen Ihnen und der Gesellschaft gab. Schon die Einlage bei der Gründung zählt dazu. Deshalb ist für das erste Jahr fast immer eine Form 5472 fällig." },
        { f: "Die LLC ist im Register gelöscht. Lohnt sich eine neue?", a: "Das hängt davon ab, was auf die alte lautet. Hat sie Konten, Verträge oder eine Marke, spricht viel für die Wiederherstellung. Hat sie nichts davon, kann ein sauberer Abschluss mit anschließender Neugründung der kürzere Weg sein. Die offenen Meldungen gehören in beiden Fällen erledigt." },
        { f: "Ich habe die EIN verloren. Was nun?", a: "Die IRS stellt eine Bestätigung der vorhandenen Nummer aus, wenn die verantwortliche Person sie anfordert. Eine zweite EIN zu beantragen, wäre der falsche Schritt: Die offenen Jahre hängen an der ersten." },
        { f: "Der bisherige Dienst will die Unterlagen nicht herausgeben.", a: "Das meiste lässt sich ohne ihn beschaffen: Gründungsurkunde und Berichte liegen im Register, die EIN bestätigt die IRS. Nur ein individueller Gesellschaftsvertrag muss notfalls neu gefasst werden." },
        { f: "Prüfen Sie auch LLCs mit mehreren Gesellschaftern?", a: "Ja. Statt Form 5472 steht dort in der Regel eine Erklärung der Personengesellschaft mit Form 1065 an. Umfang und Honorar nennen wir nach Durchsicht der Unterlagen." },
      ],
    },
  ],
  verwandt: ["us-pflichten", "us-firmengruendung", "us-marke"],
  schluss: { h2: "Bringen Sie die Unterlagen mit, die Sie haben.", text: "Auch wenn es nur der Name und das Gründungsjahr sind: Im Gespräch sehen wir gemeinsam ins Register und nennen Ihnen den ersten Schritt.", bild: "archiv" },
  quellen: [
    { titel: "IRS, Verspätete internationale Meldungen", url: "https://www.irs.gov/individuals/international-taxpayers/delinquent-international-information-return-submission-procedures" },
    { titel: "Florida Statutes 2026, § 605.0715, Wiederherstellung", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0715" },
    { titel: "Florida Statutes 2026, § 605.0213, Gebühren", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0213" },
    { titel: "IRS, Form 8822-B", url: "https://www.irs.gov/forms-pubs/about-form-8822-b" },
  ],
};
export default s;
