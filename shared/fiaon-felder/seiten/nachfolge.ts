import type { FeldSeite } from "../typen";

const KFW = "https://www.kfw.de/%C3%9Cber-die-KfW/Newsroom/Aktuelles/Pressemitteilungen-Details_876352.html";
const s: FeldSeite = {
  slug: "nachfolge",
  seo: {
    titel: "Nachfolge und Firmenverkauf begleiten — FIAON Global",
    beschreibung: "Nachfolge im Betrieb regeln: Wert bestimmen, Unterlagen ordnen, Käufer oder Nachfolger finden, Gespräche führen und die Übergabe geordnet begleiten.",
  },
  held: {
    form: "weit", bild: "werkstatt", film: "werkstatt", alt: "Eine alte Werkstatt im Abendlicht, auf der Werkbank liegt Werkzeug.", lage: "60% 70%", lageHandy: "78% 70%",
    h1: "Ein Lebenswerk", h1b: "gut übergeben.",
    lead: "Sie haben das Unternehmen aufgebaut. Wir bereiten vor, dass es ohne Sie weitergehen kann: mit einem belegten Wert, passenden Nachfolgern und einer Übergabe in Ihrem Tempo.",
    werkzeug: { titel: "Wertspanne ansehen", zeile: "Fünf Punkte, die sie bewegen" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Irgendwann stellt sich die Frage, wer morgens aufschließt, wenn Sie es nicht mehr tun. Diese Frage verdient mehr als einen Verkaufsprospekt: Zeit, Zahlen und jemanden, der zuhört.", dazu: "Fünf Jahre vor der Übergabe ist ein guter Zeitpunkt, um zu beginnen. Aber auch wer in diesem Jahr übergeben möchte, hat mehr Möglichkeiten, als es zunächst scheint." },
    {
      art: "fakten", ton: "papier", h2: "Sie sind mit dieser Frage nicht allein.",
      punkte: [
        { wert: "545.000", label: "mittelständische Unternehmen in Deutschland wollen bis Ende 2029 eine Nachfolge regeln.", quelle: "KfW Research, 9. Januar 2026", url: KFW },
        { wert: "569.000", label: "planen im selben Zeitraum keine Fortführung. Erstmals sind das mehr als jene, die einen Nachfolger suchen.", quelle: "KfW Research, 9. Januar 2026", url: KFW },
        { wert: "375.000 €", label: "ist der mittlere Kaufpreis, den Inhaber erwarten: Die Hälfte rechnet mit mehr, die Hälfte mit weniger.", quelle: "KfW Research, 9. Januar 2026", url: KFW },
      ],
    },
    {
      art: "lagen", ton: "tiefe", auge: "Was Inhaber bewegt", form: "paar", h2: "Worüber wir zuerst sprechen.", lead: "Vor den Zahlen kommen Fragen, die in keiner Bilanz stehen.",
      punkte: [
        { titel: "Was wird aus meinen Leuten?", text: "Die Arbeitsverhältnisse gehen beim Betriebsübergang mit allen Rechten auf den neuen Inhaber über. Darüber hinaus lässt sich vieles vereinbaren, wenn man es früh anspricht." },
        { titel: "Bleibt mein Name an der Tür?", text: "Das können Sie festlegen. Für manche Inhaber ist es eine Bedingung, für andere eine Erleichterung, wenn er abgenommen wird." },
        { titel: "Reicht es für die Zeit danach?", text: "Wir rechnen rückwärts: was Sie im Monat brauchen und was der Betrieb dafür einbringen müsste. Was die Steuer nimmt, sagt Ihnen Ihr Steuerberater." },
        { titel: "Und wenn sich niemand findet?", text: "Auch eine geordnete Schließung ist ein würdiger Abschluss. Wir sagen Ihnen früh, wenn dieser Weg der bessere ist." },
      ],
    },
    {
      art: "werkzeug", ton: "nacht", h2: "Was Ihr Betrieb wert sein könnte.",
      lead: "Käufer zahlen für das, was nach Ihrem Weggang weiter verdient wird. Deshalb ersetzen wir zuerst Ihr eigenes Gehalt durch ein marktübliches und sehen dann, was den Betrieb trägt.",
      hinweis: "Annahme zur Orientierung: das Zwei- bis Dreifache des bereinigten Ergebnisses, je erfülltem Punkt 0,4 mehr. Der tatsächliche Kaufpreis entsteht in der Verhandlung und hängt von Branche, Region und Zeitpunkt ab. Es werden keine Angaben gesendet.",
      klartext: "Der Rechner zählt das Gehalt des Inhabers zum Gewinn hinzu, zieht ein marktübliches Gehalt ab, multipliziert das Ergebnis mit einer angenommenen Faktor-Spanne und zieht Bankschulden ab. Fünf Punkte verschieben die Spanne: Führung ohne den Inhaber, breite Kundschaft, wiederkehrende Aufträge, geordnete Zahlen und ein Team, das bleibt.",
    },
    {
      art: "exponat", ton: "tiefe", auge: "Die Verkaufsmappe", form: "stapel", bild: "mappe", h2: "Was für Ihren Betrieb spricht.",
      lead: "Wer übernehmen will, stellt immer dieselben Fragen. Gut vorbereitet beantworten Sie sie einmal, schriftlich und in Ruhe.",
      vermerk: "Musterblätter mit erfundenem Betrieb.",
      punkte: [
        { titel: "Das bereinigte Ergebnis", text: "Was der Betrieb verdient, wenn man Privates und Einmaliges herausrechnet und statt Ihres Gehalts ein marktübliches ansetzt. Darauf baut alles Weitere auf.", blatt: { titel: "Bereinigtes Ergebnis", unter: "Musterschreinerei, Mittel aus drei Jahren", teile: [{ t: "tabelle", z: [["Gewinn vor Steuern", "142.000 €"], ["+ Gehalt des Inhabers", "48.000 €"], ["+ Privat genutztes Fahrzeug", "11.000 €"], ["+ Einmalige Dachreparatur", "19.000 €"], ["− Marktübliches Gehalt Geschäftsführung", "90.000 €"]] }, { t: "zahl", w: "130.000 €", l: "verdient der Betrieb unter neuer Führung" }] } },
        { titel: "Die Wertspanne", text: "Keine einzelne Zahl, sondern ein Bereich mit Begründung: was ihn nach oben zieht und was nach unten.", blatt: { titel: "Wertspanne mit Begründung", unter: "Annahme: das Drei- bis Viereinhalbfache", teile: [{ t: "tabelle", kopf: ["", "untere", "obere"], z: [["Ergebnis mal Faktor", "390.000 €", "585.000 €"], ["Abzüglich Bankdarlehen", "60.000 €", "60.000 €"], ["Wertspanne", "330.000 €", "525.000 €"]] }, { t: "zwischen", s: "Was die Spanne bewegt" }, { t: "balken", z: [["Volle Auftragsbücher", 84, "hebt"], ["Eingespieltes Team", 76, "hebt"], ["Alles läuft über den Chef", 41, "senkt"], ["Mietvertrag nur bis 2028", 33, "senkt"]] }] } },
        { titel: "Das Kurzprofil ohne Namen", text: "Eine Seite, mit der wir Interessenten ansprechen. Erst nach einer Verschwiegenheitserklärung erfahren sie, um wen es geht.", blatt: { titel: "Schreinerei mit Tradition", unter: "Süddeutschland, Kennziffer 14", teile: [{ t: "text", s: "Innenausbau für Praxen und Hotels, seit 1987. Vierzehn Mitarbeiter, davon drei Meister. Halle gemietet." }, { t: "tabelle", z: [["Umsatz", "1,9 Mio. €"], ["Aufträge im Bestand", "sieben Monate"], ["Grund der Abgabe", "Alter"], ["Einarbeitung", "zwölf Monate angeboten"]] }, { t: "stempel", s: "Vertraulich" }] } },
        { titel: "Die Liste der Interessenten", text: "Wer angefragt hat, wie ernst es ist und was fehlt. Sie sehen jeden Namen, bevor der Interessent Ihren erfährt.", blatt: { titel: "Interessenten, Stand der Gespräche", unter: "Namen nur für den Inhaber", teile: [{ t: "ampel", z: [["Meister aus dem eigenen Haus", "gruen"], ["Betrieb aus dem Nachbarlandkreis", "gruen"], ["Ingenieurin, erste Übernahme", "gelb"], ["Finanzinvestor", "gelb"], ["Anfrage ohne Kapitalnachweis", "rot"]] }, { t: "text", s: "Zwei Interessenten in der engeren Wahl. Mit beiden sprechen Sie zuerst über Menschen, danach über Zahlen." }] } },
        { titel: "Der Übergabeplan", text: "Was am ersten Tag geschieht, was im ersten Jahr und wann Sie den Schlüssel endgültig abgeben.", blatt: { titel: "Zwölf Monate Übergabe", unter: "Vereinbart im Kaufvertrag", teile: [{ t: "plan", spalten: ["Q1", "Q2", "Q3", "Q4"], z: [["Kunden vorstellen", 1, 2], ["Kalkulation zeigen", 1, 1], ["Lieferanten", 2, 1], ["Nur noch auf Zuruf", 3, 2]] }, { t: "haken", z: [["Team persönlich informiert", true], ["Vollmachten bei der Bank geändert", true], ["Letzter Schlüssel übergeben", false]] }] } },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "Familie, Mitarbeiter oder Käufer von außen?", lead: "Fast alles Weitere hängt davon ab, wer übernimmt. Wir denken mit Ihnen jeden Weg zu Ende, bevor Sie einen wählen.",
      kopf: ["", "Familie", "Mitarbeiter", "Käufer von außen"],
      zeilen: [
        ["Kennt den Betrieb", "seit der Kindheit", "aus täglicher Arbeit", "aus den Unterlagen"],
        ["Woher das Geld kommt", "Schenkung, Raten oder Rente", "eigene Mittel, Bank, Raten an Sie", "eigene Mittel und Bank"],
        ["Was es besonders braucht", "ein offenes Gespräch mit allen Kindern", "Zeit, um Führung zu lernen", "Vertraulichkeit bis zuletzt"],
        ["Was leicht übersehen wird", "Pflichtteile und Steuern", "wer die Lücke im Team schließt", "wie lange Sie noch gebraucht werden"],
        ["Ihre Rolle danach", "Ansprechpartner auf Zeit", "Mentor mit festem Ende", "vereinbarte Einarbeitung"],
      ],
      fuss: "Zu Erbrecht und Steuern sprechen Sie mit Ihrem Anwalt und Ihrem Steuerberater. Wir bereiten die Zahlen dafür vor.",
    },
    {
      art: "weg", ton: "nacht", form: "klebend", h2: "Von der ersten Tasse Kaffee bis zum Schlüssel.", lead: "Wie lange es dauert, hängt von Ihnen, dem Betrieb und den Interessenten ab. Rechnen Sie eher in Quartalen als in Wochen.",
      schritte: [
        { titel: "Ordnen", zeit: "Die Vorbereitung", text: "Wir lesen drei Jahresabschlüsse, Verträge und Personalunterlagen. Was ein Käufer beanstanden würde, bringen Sie vorher in Ordnung, nicht während der Verhandlung.", bild: "archiv" },
        { titel: "Suchen", zeit: "Die Ansprache", text: "Zuerst im eigenen Haus und im Bekanntenkreis, dann bei passenden Betrieben und über Unternehmensbörsen. Immer anonym, bis Sie zustimmen.", bild: "frankfurt" },
        { titel: "Treffen und verhandeln", zeit: "Die Gespräche", text: "Wir bereiten jedes Treffen vor, prüfen, ob das Geld belegt ist, und halten fest, was besprochen wurde. Den Kaufvertrag schreibt Ihr Anwalt.", bild: "zuzweit" },
        { titel: "Übergeben", zeit: "Das erste Jahr", text: "Kunden, Lieferanten und Mitarbeiter erfahren es in der richtigen Reihenfolge. Wir begleiten die Übergabe nach dem vereinbarten Plan, damit Ihr Nachfolger danach allein zurechtkommt.", bild: "schluessel" },
      ],
    },
    {
      art: "rollen", ton: "tiefe", h2: "Sie führen den Betrieb. Wir führen das Vorhaben.", partner: "Anwalt und Steuerberater",
      aufgaben: [["Sagen, was Ihnen bei der Übergabe wichtig ist", "sie"], ["Drei Jahresabschlüsse, Verträge und Mietvertrag bereitstellen", "sie"], ["Ergebnis bereinigen und Wertspanne begründen", "fiaon"], ["Kurzprofil und ausführliche Mappe schreiben", "fiaon"], ["Interessenten ansprechen und Kapitalnachweise einholen", "fiaon"], ["Verschwiegenheitserklärungen einholen und ablegen", "fiaon"], ["Steuerliche Folgen berechnen", "partner", "Steuerberater"], ["Kaufvertrag entwerfen und verhandeln", "partner", "Anwalt"], ["Übergabeplan aufstellen und begleiten", "fiaon"], ["Nachfolger auswählen", "sie"]],
    },
    {
      art: "umfang", h2: "Sie entscheiden nach jedem Abschnitt neu.",
      text: "Nach der Vorbereitung halten Sie eine vollständige Mappe in der Hand. Sie gehört Ihnen, auch wenn Sie danach allein weitergehen oder noch warten.",
      stufen: [{ name: "Vorbereitung", text: "Bereinigtes Ergebnis, Wertspanne, Kurzprofil, ausführliche Mappe." }, { name: "Suche und Gespräche", text: "Solange gesucht und verhandelt wird. Zu jedem Monatsende kündbar." }, { name: "Abschluss", text: "Verhandlung, Abstimmung mit Anwalt und Steuerberater, Übergabeplan." }],
      enthalten: ["Wertspanne mit Begründung", "Anonymes Kurzprofil und Verkaufsmappe", "Ansprache und Prüfung der Interessenten", "Begleitung jedes Gesprächs", "Übergabeplan für das erste Jahr, von uns begleitet"],
      nicht: ["Kaufvertrag und Gesellschaftsrecht, dafür Ihr Anwalt", "Berechnung der Steuern, dafür Ihr Steuerberater", "Verkauf von Grundstücken, dafür Notar und Makler", "Förmliches Wertgutachten"],
    },
    { art: "bildband", bild: "pass", film: "pass", alt: "Eine Straße windet sich über einen Bergpass in das nächste Tal.", satz: "Ein guter Abschied ist einer, bei dem am Montag alle zur Arbeit kommen." },
    {
      art: "grenzen", ton: "tiefe", h2: "Was Sie vorher wissen sollten.",
      punkte: [
        { titel: "Nicht jeder Betrieb findet jemanden", text: "Manche Betriebe finden in Monaten einen Nachfolger, manche nie. Nach der Vorbereitung geben wir Ihnen eine Einschätzung, bevor weitere Kosten entstehen." },
        { titel: "Keine Verkäufe aus der Krise", text: "Ist ein Betrieb zahlungsunfähig oder steht kurz davor, gehört er zuerst zu einem Anwalt für Insolvenzrecht. Das sagen wir im ersten Gespräch." },
        { titel: "Deutschland und die Schweiz", text: "In diesen beiden Ländern begleiten wir Nachfolgen. Für andere Länder nennen wir Ihnen auf Wunsch, wer dort zuständig ist." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Fragen vor der Übergabe.",
      fragen: [
        { f: "Erfährt jemand, dass ich verkaufen möchte?", a: "Nur Personen, die Sie vorher freigeben. Das Kurzprofil nennt weder Namen noch Ort. Jeder Interessent gibt eine Verschwiegenheitserklärung ab, und Sie sehen seinen Namen, bevor er Ihren sieht." },
        { f: "Wann sage ich es meinen Mitarbeitern?", a: "Meist kurz vor oder kurz nach der Unterschrift, persönlich und durch Sie. Schlüsselpersonen können Sie früher einbeziehen. Den Zeitpunkt legen wir gemeinsam fest." },
        { f: "Mein Steuerberater hat schon einen Wert genannt. Brauche ich das noch einmal?", a: "Oft ist das ein steuerlicher Wert, etwa für eine Schenkung. Er folgt festen Rechenregeln und muss nicht dem entsprechen, was ein Käufer zahlt. Wir nehmen ihn als Ausgangspunkt und erklären den Unterschied." },
        { f: "Kann ich mir den Kaufpreis in Raten zahlen lassen?", a: "Ja, das ist verbreitet, vor allem bei Mitarbeitern und in der Familie. Wichtig ist, was geschieht, wenn eine Rate ausbleibt. Diese Sicherung regelt Ihr Anwalt im Vertrag." },
        { f: "Mir gehört auch die Halle. Was wird damit?", a: "Sie können sie behalten und vermieten oder getrennt veräußern. Für das Behalten spricht die Miete als laufendes Einkommen. Der Verkauf des Grundstücks läuft über Notar und Makler." },
        { f: "Ich bin noch nicht sicher, ob ich aufhören will.", a: "Dann ist die Vorbereitung trotzdem keine verlorene Zeit. Ein Betrieb, der übergeben werden könnte, läuft meist auch für Sie ruhiger." },
      ],
    },
  ],
  verwandt: ["standortbestimmung", "firmenkauf", "firmenfinanzierung"],
  schluss: { h2: "Erzählen Sie uns von Ihrem Betrieb.", text: "Im ersten Gespräch geht es darum, wie es weitergehen soll und was Ihnen dabei wichtig ist. Die Zahlen kommen später.", bild: "werkstatt" },
};
export default s;
