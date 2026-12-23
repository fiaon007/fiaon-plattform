import type { FeldSeite } from "../typen";
import { hon } from "../honorare";

const s: FeldSeite = {
  slug: "standortbestimmung",
  seo: {
    titel: "Standortbestimmung für Unternehmen — FIAON Global",
    beschreibung: "Standortbestimmung für Inhaber: Zahlen, Kunden, Führung, Abläufe und Risiken in acht Bereichen geprüft. Ein Bericht mit drei nächsten Schritten.",
  },
  held: {
    form: "mitte", bild: "theodolit", film: "theodolit", alt: "Vermessungsgerät auf einem Bergrücken vor einem Tal im Morgennebel.", lage: "72% 40%",
    h1: "Wo steht Ihr", h1b: "Unternehmen?",
    lead: "Acht Bereiche, zwei Jahresabschlüsse, ein ausführliches Gespräch. Danach wissen Sie, was trägt, was bremst und welche drei Schritte als Nächstes zählen.",
    werkzeug: { titel: "Selbsttest beginnen", zeile: "Acht Fragen, ein Profil" },
  },
  abschnitte: [
    { art: "werkzeug", ton: "tiefe", h2: "Acht Fragen an den Inhaber.", lead: "Antworten Sie, wie es heute ist. Mit jeder Antwort zeichnet sich das Profil Ihres Unternehmens ein Stück weiter.", hinweis: "Der Selbsttest läuft nur auf Ihrem Gerät. Er ersetzt keinen Blick in Ihre Zahlen, er zeigt, wo wir zuerst hinsehen würden.", klartext: "Der Selbsttest fragt acht Bereiche ab: Liquidität, Ertrag, Kunden, Angebot, Führung, Abläufe, Verträge und Risiken, Ausblick. Das Ergebnis ist ein Profil mit dem stärksten und dem schwächsten Bereich." },
    { art: "satz", ton: "nacht", text: "Im Tagesgeschäft sieht jeder Inhaber, was heute brennt. Eine Standortbestimmung zeigt, was in zwölf Monaten brennen würde, und was bis dahin niemand vermisst.", dazu: "Sie ist der Einstieg in jedes größere Vorhaben: Markteintritt, Finanzierung, Nachfolge. Wer seinen Ausgangspunkt kennt, plant kürzer." },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "Was am Ende auf Ihrem Tisch liegt.",
      lead: "Ein Bericht, den Sie Ihrer Bank, Ihrem Steuerberater oder Ihrer Familie zeigen können. Keine Folienschlacht: zwölf Seiten, die man an einem Abend liest.",
      vermerk: "Musterblätter mit erfundenen Angaben.",
      punkte: [
        { titel: "Das Profil", text: "Acht Bereiche, je mit Bewertung und Begründung.", blatt: { titel: "Ihr Unternehmen in acht Bereichen", unter: "Musterbetrieb, 24 Mitarbeiter", teile: [{ t: "balken", z: [["Liquidität", 58, "mittel"], ["Ertrag", 71, "stabil"], ["Kunden", 34, "schwach"], ["Angebot", 82, "stark"], ["Führung", 46, "mittel"], ["Abläufe", 63, "stabil"], ["Verträge", 39, "schwach"], ["Ausblick", 55, "mittel"]] }, { t: "text", s: "Das Angebot trägt den Betrieb. Die Abhängigkeit von zwei Kunden ist das größte Risiko." }] } },
        { titel: "Die Zahlen, erklärt", text: "Zwei Abschlüsse, übersetzt in fünf Aussagen.", blatt: { titel: "Was Ihre Zahlen sagen", unter: "Abschluss 2024 und 2025", teile: [{ t: "kurve", p: [40, 52, 47, 61, 58, 72], p2: [30, 33, 41, 44, 52, 55], von: "Januar 2024", bis: "Dezember 2025" }, { t: "tabelle", kopf: ["", "2024", "2025"], z: [["Rohertrag je Mitarbeiter", "88.000 €", "94.000 €"], ["Größter Kunde am Umsatz", "31 %", "38 %"], ["Tage bis zur Zahlung", "46", "57"]] }] } },
        { titel: "Die Risiken", text: "Was eintreten kann, was es kosten würde, was davor schützt.", blatt: { titel: "Fünf Risiken, nach Gewicht", unter: "Eintritt und Folge", teile: [{ t: "ampel", z: [["Ausfall des größten Kunden", "rot"], ["Wissen liegt bei zwei Personen", "rot"], ["Mietvertrag endet 2027", "gelb"], ["Zahlungsziele werden länger", "gelb"], ["Versicherungsschutz", "gruen"]] }, { t: "zwischen", s: "Rechenprobe" }, { t: "text", s: "Fällt der größte Kunde weg, reicht die Liquidität noch vier Monate. Mit zwei Maßnahmen werden daraus elf." }] } },
        { titel: "Drei nächste Schritte", text: "Nicht dreißig. Mit Reihenfolge, Zuständigen und Termin.", blatt: { titel: "Die drei nächsten Schritte", unter: "Für die kommenden neunzig Tage", teile: [{ t: "plan", spalten: ["Januar", "Februar", "März"], z: [["Zahlungsziele neu", 1, 1], ["Zweiter Großkunde", 1, 3], ["Stellvertretung", 2, 2]] }, { t: "haken", z: [["Zuständig: Inhaber, Buchhaltung, Vertrieb", true], ["Erster Kontrolltermin vereinbart", true], ["Budget freigegeben", false]] }, { t: "stempel", s: "Besprochen" }] } },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "klebend", h2: "Vier Wochen, vier Termine.", lead: "Ihr Aufwand bleibt überschaubar: zwei Gespräche, ein Ordner Unterlagen, ein Nachmittag für das Ergebnis.",
      schritte: [
        { titel: "Auftakt mit Ihnen", zeit: "Woche eins", text: "Wir sprechen darüber, was Sie beschäftigt und was Sie mit dem Unternehmen noch vorhaben. Sie erhalten eine Liste der Unterlagen, die Ihr Steuerberater meist ohnehin hat.", bild: "terrasse" },
        { titel: "Zahlen und Verträge", zeit: "Woche zwei", text: "Wir lesen Abschlüsse, offene Posten, die wichtigsten Verträge. Jede Auffälligkeit notieren wir als Frage, nicht als Urteil.", bild: "mappe" },
        { titel: "Gespräche im Haus", zeit: "Woche drei", text: "Wenn Sie es wünschen, sprechen wir mit zwei oder drei Personen, die den Betrieb tragen. Oft liegt die beste Auskunft dort.", bild: "loft" },
        { titel: "Ergebnis und Reihenfolge", zeit: "Woche vier", text: "Wir legen den Bericht vor, gehen ihn durch und einigen uns auf drei Schritte. Danach können Sie allein weitergehen oder mit uns.", bild: "saal" },
      ],
    },
    {
      art: "lagen", ton: "tiefe", form: "paar", h2: "Vier gute Anlässe.",
      punkte: [
        { titel: "Das Unternehmen wächst, der Kontostand nicht.", text: "Mehr Aufträge binden mehr Geld. Die Standortbestimmung zeigt, wo es liegt und wie es zurückkommt." },
        { titel: "Ein großes Vorhaben steht an.", text: "Neuer Markt, neue Halle, neue Gesellschaft. Vor dem Schritt zählt, was der Betrieb tragen kann." },
        { titel: "Eine Übergabe rückt näher.", text: "Käufer und Nachfolger stellen dieselben Fragen. Wer sie zwei Jahre vorher kennt, verhandelt aus einer anderen Lage." },
        { titel: "Sie möchten eine zweite Sicht.", text: "Niemand im Haus sagt dem Inhaber alles. Von außen ist manches offensichtlich, was innen niemand ausspricht." },
      ],
    },
    { art: "bildband", bild: "zuerich", film: "zuerich", alt: "Fluss und Altstadt im Morgenlicht, dahinter verschneite Berge.", satz: "Zwölf Seiten statt zwölf Meinungen.", zeile: "Jede Aussage im Bericht nennt die Zahl oder das Dokument, auf dem sie beruht." },
    {
      art: "beispiel", ton: "nacht", h2: "Ein Beispiel aus dem Metallbau.", lead: "24 Mitarbeiter, volle Auftragsbücher, jedes Quartal ein Engpass auf dem Konto. Die Ursache lag an einer Stelle, die im Betrieb niemand ansah.",
      zahlen: [{ wert: "57", label: "Tage vergingen, bis Rechnungen bezahlt waren; vereinbart waren dreißig" }, { wert: "212.000 €", label: "lagen dadurch dauerhaft bei Kunden statt auf dem Konto" }, { wert: "3", label: "Schritte: neue Zahlungsziele, Abschläge ab Baubeginn, wöchentliche Mahnliste" }],
      vermerk: "Rechenbeispiel mit erfundener Firma. Gebundenes Geld: 7.850 € Umsatz am Tag, siebenundzwanzig Tage Verzug.",
    },
    {
      art: "rollen", ton: "tiefe", h2: "Was Sie beitragen.", partner: "Ihr Steuerberater",
      aufgaben: [["Zwei Gespräche mit uns führen", "sie"], ["Vollmacht für Auskünfte erteilen", "sie"], ["Jahresabschlüsse und offene Posten bereitstellen", "partner"], ["Unterlagen ordnen und auswerten", "fiaon"], ["Kunden, Verträge und Risiken bewerten", "fiaon"], ["Liquidität für zwölf Monate rechnen", "fiaon"], ["Bericht schreiben und belegen", "fiaon"], ["Drei Schritte mit Terminen vorschlagen", "fiaon"], ["Reihenfolge festlegen", "sie"]],
    },
    {
      art: "honorar", h2: "Ein Betrag für die ganze Standortbestimmung.", betrag: hon("standort"), einheit: "einmalig, für Unternehmen mit drei bis hundert Mitarbeitern",
      satz: "Das Honorar steht vor Beginn fest. Beauftragen Sie danach ein Strategie-Mandat, beginnt dieses mit dem fertigen Bericht statt mit einer neuen Aufnahme.",
      enthalten: ["Auswertung von zwei Jahresabschlüssen", "Bis dahin offene Fragen, schriftlich geklärt", "Bericht mit acht Bereichen, Risiken und drei Schritten", "Ergebnisgespräch mit allen, die Sie dabeihaben möchten"],
      nicht: ["Prüfung nach den Regeln eines Wirtschaftsprüfers", "Steuerliche oder rechtliche Beurteilung, dafür Ihr Steuerberater und Ihr Anwalt", "Umsetzung der Schritte"],
    },
    {
      art: "fragen", ton: "nacht", h2: "Häufige Fragen.",
      fragen: [
        { f: "Welche Unterlagen brauchen Sie?", a: "Die letzten zwei Jahresabschlüsse, die aktuelle betriebswirtschaftliche Auswertung, eine Liste der offenen Posten und die drei wichtigsten Verträge. Das meiste liegt bei Ihrem Steuerberater; mit Ihrer Vollmacht holen wir es dort ab." },
        { f: "Erfahren meine Mitarbeiter davon?", a: "Nur, wenn Sie es möchten. Die Gespräche im Haus sind ein Angebot, keine Bedingung. Sie können ohne sie beginnen und sie später ergänzen." },
        { f: "Ist das eine Unternehmensbewertung?", a: "Nein. Wir ermitteln keinen Kaufpreis. Steht ein Verkauf an, gehört die Bewertung zur Leistung Nachfolge und Firmenverkauf; die Standortbestimmung ist dafür eine gute Grundlage." },
        { f: "Wir schreiben Verlust. Ist es zu spät?", a: "Je früher, desto mehr Wege gibt es. Zeigt sich im Gespräch, dass eine Insolvenz droht, sagen wir das offen und nennen Ihnen den nächsten Schritt: einen Fachanwalt. Diesen Teil übernehmen wir nicht." },
        { f: "Was geschieht nach den vier Wochen?", a: "Sie haben Bericht und Reihenfolge und können allein weitergehen. Wünschen Sie Begleitung bei der Umsetzung, ist das Strategie-Mandat der passende Rahmen." },
      ],
    },
  ],
  verwandt: ["strategie-mandat", "finanzleitung-auf-zeit", "nachfolge"],
  schluss: { h2: "Ein klarer Blick, bevor Sie weitergehen.", text: "Erzählen Sie uns in dreißig Minuten, was Sie vorhaben. Danach wissen wir beide, ob eine Standortbestimmung der richtige Anfang ist.", bild: "pass" },
};
export default s;
