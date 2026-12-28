import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "firmenkauf",
  seo: {
    titel: "Firmenkauf: Suche, Prüfung, Finanzierung — FIAON Global",
    beschreibung: "Einen Betrieb übernehmen statt neu beginnen: Wir suchen passende Unternehmen, prüfen Zahlen und Risiken und bereiten Kaufpreis und Finanzierung vor.",
  },
  held: {
    form: "horizont", bild: "steg", film: "steg", alt: "Ein beleuchteter Steg verbindet zwei Backsteingebäude in der Dämmerung.",
    h1: "Einen Betrieb", h1b: "übernehmen, der trägt.",
    lead: "Kunden, Mitarbeiter und Maschinen sind schon da. Wir finden mit Ihnen das passende Unternehmen, lesen, was in seinen Zahlen steht, und rechnen, ob es seinen eigenen Kaufpreis verdient.",
    werkzeug: { titel: "Kaufpreis durchrechnen", zeile: "Eigene Mittel, Bank, Verkäufer" },
  },
  abschnitte: [
    {
      art: "text", ton: "tiefe", auge: "Statt neu zu gründen", h2: "Sie übernehmen mehr als eine Bilanz.",
      absaetze: ["Wer gründet, beginnt mit einem leeren Blatt. Wer übernimmt, bekommt ein beschriebenes: Kunden, die immer wieder kommen, Leute, die wissen, wie es geht, Verträge, die niemand mehr liest, und Gewohnheiten, die nirgends stehen.", "Das ist der Vorteil und zugleich die Aufgabe. Ein übernommener Betrieb verdient ab dem ersten Tag Geld. Er bringt aber auch alles mit, was der bisherige Inhaber liegen ließ.", "Deshalb verhandeln wir erst, wenn alles geprüft und durchgerechnet ist."],
      seite: { titel: "Was mit dem Schlüssel übergeht", punkte: ["Arbeitsverhältnisse mit allen Rechten", "Laufende Aufträge und Gewährleistung", "Miet-, Leasing- und Lieferverträge", "Der Ruf, im Guten wie im Schlechten", "Wissen, solange die Menschen bleiben"] },
    },
    {
      art: "lagen", ton: "nacht", auge: "Für wen", form: "streifen", h2: "Jeder Käufer beginnt an einer anderen Stelle.",
      punkte: [
        { titel: "Der Meister im eigenen Haus", text: "Sie kennen jeden Kunden, aber noch keine Bilanz. Wir übersetzen die Zahlen und bereiten das Gespräch mit dem Chef vor, das sonst keiner beginnt.", bild: "enge" },
        { titel: "Der Betrieb, der wachsen will", text: "Ein zweiter Standort, ein fehlendes Gewerk, ein Team mit Erfahrung. Entscheidend ist, ob beide Häuser zueinander passen.", bild: "rohbau" },
        { titel: "Die Fachkraft mit Plan", text: "Zwanzig Jahre Industrie, eigene Mittel, der Wunsch nach etwas Eigenem. Hier beginnt die Arbeit beim Suchprofil.", bild: "schluessel" },
        { titel: "Das Unternehmen aus dem Ausland", text: "Ein Zukauf in Deutschland oder der Schweiz ersetzt den mühsamen Aufbau vor Ort. Um Register, Sprache und Gepflogenheiten kümmern wir uns.", bild: "zuerich" },
      ],
    },
    {
      art: "fakten", ton: "tiefe", auge: "Haftung nach Gesetz", h2: "Wofür der neue Inhaber einsteht.",
      punkte: [
        { wert: "§ 25 HGB", label: "Wer ein Handelsgeschäft unter dem alten Namen weiterführt, haftet für dessen bisherige Verbindlichkeiten. Eine andere Vereinbarung wirkt gegenüber Gläubigern nur, wenn sie eingetragen und bekannt gemacht oder ihnen mitgeteilt ist.", quelle: "Handelsgesetzbuch, Stand Dezember 2026", url: "https://www.gesetze-im-internet.de/hgb/__25.html" },
        { wert: "§ 75 AO", label: "Für betriebliche Steuern seit Beginn des Vorjahres haftet der Erwerber mit dem übernommenen Vermögen, wenn der Betrieb als Ganzes übergeht.", quelle: "Abgabenordnung, Stand Dezember 2026", url: "https://www.gesetze-im-internet.de/ao_1977/__75.html" },
        { wert: "§ 613a BGB", label: "Die Arbeitsverhältnisse gehen mit allen Rechten und Pflichten auf den neuen Inhaber über.", quelle: "Bürgerliches Gesetzbuch, Stand Dezember 2026", url: "https://www.gesetze-im-internet.de/bgb/__613a.html" },
      ],
    },
    {
      art: "werkzeug", ton: "nacht", h2: "Verdient der Betrieb seinen Kaufpreis?",
      lead: "Verteilen Sie den Kaufpreis auf drei Quellen und legen Sie fest, wie lange zurückgezahlt wird. Sie sehen Jahr für Jahr, ob das Ergebnis dafür reicht.",
      hinweis: "Gerechnet wird mit gleichbleibender Tilgung und ohne Zinsen; diese nennt Ihnen das finanzierende Institut. Das Ergebnis ist eine Rechenprobe mit Ihren Annahmen. Es werden keine Angaben gesendet.",
      klartext: "Der Rechner teilt den Kaufpreis in eigene Mittel, Bankdarlehen und Verkäuferdarlehen und stellt die jährliche Tilgung dem Ergebnis des Betriebs gegenüber, auch für ein schwaches Jahr. So wird sichtbar, ob die Struktur trägt oder ob Laufzeit, Mittel oder Kaufpreis sich ändern müssen.",
    },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "Vier Blätter, bevor Sie zusagen.",
      lead: "Jede Übernahme erzeugt Ordner voller Unterlagen. Wir verdichten sie auf das, worüber Sie wirklich urteilen müssen.",
      vermerk: "Musterblätter mit erfundenen Unternehmen.",
      punkte: [
        { titel: "Das Suchprofil", text: "Womit wir suchen. Je genauer es ist, desto weniger Termine kosten Sie unnötig Zeit.", blatt: { titel: "Suchprofil", unter: "Käufer: Ingenieur, 41, erste Übernahme", teile: [{ t: "tabelle", z: [["Branche", "Metall, Anlagenbau"], ["Region", "eine Fahrstunde um Ulm"], ["Mitarbeiter", "zehn bis dreißig"], ["Eigene Mittel", "160.000 €"], ["Einarbeitung", "mindestens sechs Monate"]] }, { t: "zwischen", s: "Schließt aus" }, { t: "liste", z: ["Reiner Handel ohne eigene Fertigung", "Abschlüsse älter als zwei Jahre", "Inhaber geht am Tag der Übergabe"] }] } },
        { titel: "Die Gegenüberstellung", text: "Drei Betriebe, dieselben Fragen. Hier ist der größte nicht der beste.", blatt: { titel: "Drei Betriebe im Vergleich", unter: "Nach der ersten Durchsicht", teile: [{ t: "tabelle", kopf: ["", "A", "B", "C"], z: [["Umsatz", "1,9 Mio. €", "3,4 Mio. €", "1,2 Mio. €"], ["Ergebnis bereinigt", "130.000 €", "142.000 €", "96.000 €"], ["Größter Kunde", "14 %", "52 %", "21 %"], ["Verkäufer fordert", "524.000 €", "790.000 €", "310.000 €"]] }, { t: "ampel", z: [["Betrieb A", "gruen"], ["Betrieb B", "rot"], ["Betrieb C", "gelb"]] }] } },
        { titel: "Der Prüfbericht", text: "Was wir gefunden haben, was es bedeutet und was es am Kaufpreis ändert.", blatt: { titel: "Prüfung Betrieb A", unter: "Sechs Bereiche", teile: [{ t: "ampel", z: [["Abschlüsse und Steuern", "gruen"], ["Kunden und Aufträge", "gruen"], ["Personal", "gelb"], ["Maschinen", "gelb"], ["Mietvertrag", "gruen"], ["Gewährleistung", "gelb"]] }, { t: "zwischen", s: "Wirkung auf den Kaufpreis" }, { t: "tabelle", z: [["Presse, Ersatz bis 2028", "−35.000 €"], ["Offene Urlaubstage", "−9.000 €"]] }] } },
        { titel: "Die Finanzierung", text: "Woher das Geld kommt und wie der Betrieb es zurückzahlt. Die Unterlage, mit der Sie zur Bank gehen.", blatt: { titel: "Mittel und Rückzahlung", unter: "Kaufpreis nach der Prüfung: 480.000 €", teile: [{ t: "balken", z: [["Eigene Mittel", 20, "96.000 €"], ["Bank", 60, "288.000 €"], ["Verkäufer", 20, "96.000 €"]] }, { t: "tabelle", kopf: ["Tilgung im Jahr", ""], z: [["Bank, zehn Jahre", "28.800 €"], ["Verkäufer, fünf Jahre", "19.200 €"], ["Zusammen", "48.000 €"]] }, { t: "text", s: "Bereinigtes Ergebnis: 130.000 €. Es bleibt Luft für Zinsen, Steuern und Rücklagen." }] } },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "linie", h2: "Vom Suchprofil bis zur Übernahme.",
      schritte: [
        { titel: "Suchprofil", zeit: "Was passt", text: "Branche, Region, Größe, eigene Mittel und die Frage, was Sie selbst einbringen können." },
        { titel: "Auswahl", zeit: "Wer kommt infrage", text: "Unternehmensbörsen, direkte Ansprache und das Netz unserer Partner. Sie sehen eine kurze Liste, keine lange." },
        { titel: "Prüfung", zeit: "Was stimmt", text: "Abschlüsse, Kunden, Personal, Verträge, Inhaber. Jede offene Frage geht schriftlich an die andere Seite." },
        { titel: "Struktur", zeit: "Was trägt", text: "Kaufpreis, Raten und Mittel so zusammengesetzt, dass der Betrieb sie auch in einem schwachen Jahr bedient." },
        { titel: "Übernahme", zeit: "Wie es beginnt", text: "Ihr Anwalt schreibt den Vertrag, wir den Plan für die ersten hundert Tage." },
      ],
    },
    { art: "satz", ton: "papier", text: "Die wichtigste Zahl steht in keinem Prospekt: Was bleibt übrig, wenn der bisherige Inhaber geht, der größte Kunde zögert und die alte Presse ersetzt werden muss?", dazu: "Trägt der Betrieb auch dann, haben Sie das richtige Unternehmen gefunden." },
    {
      art: "beispiel", ton: "tiefe", h2: "Betrieb B war größer. Betrieb A trägt.", lead: "Ein Ingenieur schwankt zwischen zwei Metallbaubetrieben. Der größere macht fast den doppelten Umsatz, mehr als die Hälfte davon mit einem einzigen Kunden.",
      zahlen: [{ wert: "82.000 €", label: "bleiben bei Betrieb A nach der Tilgung in jedem der ersten fünf Jahre übrig, für Zinsen, Steuern und Rücklagen" }, { wert: "63.000 €", label: "wären es bei Betrieb B, solange der große Kunde bleibt" }, { wert: "79.000 €", label: "fehlen dort in dieser Zeit jedes Jahr, sobald dieser Kunde geht und die Tilgung weiterläuft" }],
      vermerk: "Rechenbeispiel mit erfundenen Firmen. Betrieb A: Kaufpreis 480.000 €, Ergebnis 130.000 €. Betrieb B: Kaufpreis 790.000 €, Ergebnis 142.000 €. Bei beiden ein Fünftel eigene Mittel, drei Fünftel Bank über zehn Jahre, ein Fünftel Verkäuferdarlehen über fünf Jahre. Angenommen ist, dass mit dem großen Kunden das ganze Ergebnis von Betrieb B entfällt.",
    },
    {
      art: "rollen", ton: "nacht", h2: "Wir prüfen, Ihr Anwalt schreibt den Vertrag.", partner: "Ihr Anwalt",
      aufgaben: [["Suchprofil und eigene Mittel festlegen", "sie"], ["Passende Betriebe suchen und ansprechen", "fiaon"], ["Abschlüsse bereinigen und vergleichen", "fiaon"], ["Kunden, Personal und Maschinen einschätzen", "fiaon"], ["Inhaber und Gesellschaft in den Registern prüfen", "fiaon"], ["Kaufpreis und Struktur vorschlagen", "fiaon"], ["Unterlagen für die Bank vorbereiten", "fiaon"], ["Haftung, Gewährleistung und Rücktritt regeln", "partner"], ["Kaufvertrag entwerfen", "partner"], ["Mit dem Inhaber über die Einarbeitung sprechen", "sie"], ["Unterzeichnen oder absagen", "sie"]],
    },
    {
      art: "umfang", h2: "Begleitung bis zum ersten Tag als Inhaber.",
      text: "Entscheiden Sie sich nach der Prüfung gegen ein Unternehmen, endet unsere Arbeit an dieser Stelle. Ein Nein zur rechten Zeit gehört zur Leistung. Möchten Sie weitersuchen, vereinbaren wir das neu.",
      stufen: [{ name: "Suche und Prüfung", text: "Suchprofil, Auswahl, Prüfbericht für die engere Wahl, Kaufpreis-Struktur." }, { name: "Abschluss", text: "Verhandlung, Bankgespräch und die Übergabe bis zum ersten Tag als Inhaber." }],
      enthalten: ["Suche über Börsen und direkte Ansprache", "Prüfbericht mit Ampel und Wirkung auf den Kaufpreis", "Unterlagen für das Gespräch mit Ihrer Bank", "Begleitung der Verhandlung", "Plan für die ersten hundert Tage"],
      nicht: ["Kaufvertrag, dafür Ihr Anwalt", "Steuerliche Gestaltung, dafür Ihr Steuerberater", "Technische Gutachten zu Maschinen und Gebäuden", "Notar- und Registerkosten"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Was wir nicht übernehmen.",
      punkte: [
        { titel: "Keine Geldanlage", text: "Wir begleiten Menschen und Unternehmen, die einen Betrieb führen wollen. Beteiligungen als Anlage vermitteln wir nicht." },
        { titel: "Nur eine Seite", text: "Sitzt der Verkäufer bereits bei uns am Tisch, sagen wir es Ihnen. Beide Seiten zugleich vertreten wir in einem Geschäft nicht." },
        { titel: "Kein Urteil ohne Unterlagen", text: "Verweigert ein Inhaber die Einsicht in seine Abschlüsse, endet unsere Prüfung dort. Auch das ist eine Auskunft." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Bevor Sie einen Betrieb übernehmen.",
      fragen: [
        { f: "Wie viel eigenes Geld brauche ich?", a: "Eine feste Grenze gibt es nicht. Je mehr eigene Mittel, desto ruhiger die Raten und desto besser das Bankgespräch. Das Werkzeug oben zeigt, wie sich jede Aufteilung auf den Betrieb auswirkt." },
        { f: "Was ist ein Verkäuferdarlehen?", a: "Der bisherige Inhaber lässt einen Teil des Kaufpreises stehen und erhält ihn in Raten. Das entlastet Ihre Finanzierung und zeigt, dass er selbst an den Betrieb glaubt. Die Absicherung regelt der Anwalt." },
        { f: "Anteile oder nur das Geschäft: Was ist der Unterschied?", a: "Mit den Anteilen erwerben Sie die Gesellschaft samt Vergangenheit. Erwerben Sie nur Maschinen, Kunden und Verträge, bleibt ein Teil dieser Vergangenheit beim Verkäufer, aber jeder Vertrag muss übertragen werden. Welche Form passt, klären Ihr Anwalt und Ihr Steuerberater anhand unserer Prüfung." },
        { f: "Ich habe schon ein Unternehmen gefunden. Können Sie dort einsteigen?", a: "Ja. Dann entfällt die Suche, und wir beginnen mit der Prüfung. Ist nur ein Blick auf die andere Seite gefragt, genügt vielleicht die Leistung „Geschäftspartner prüfen“." },
        { f: "Was geschieht nach der Übernahme?", a: "Der Plan für die ersten hundert Tage nennt, wen Sie zuerst sprechen, welche Verträge anstehen und welche Zahlen Sie wöchentlich sehen wollen. Auf Wunsch begleiten wir Sie danach mit einer Finanzleitung auf Zeit." },
      ],
    },
  ],
  verwandt: ["geschaeftspartner-pruefen", "nachfolge", "firmenfinanzierung"],
  schluss: { h2: "Haben Sie schon einen Betrieb im Blick?", text: "Mit Namen oder ohne: Im Gespräch klären wir, was Sie suchen, was Sie einbringen und welche Größe dazu passt.", bild: "steg" },
};
export default s;
