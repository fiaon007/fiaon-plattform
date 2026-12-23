import type { FeldSeite } from "../typen";
import { hon } from "../honorare";

const s: FeldSeite = {
  slug: "geschaeftspartner-pruefen",
  seo: {
    titel: "Geschäftspartner prüfen: Bericht mit Ampel — FIAON Global",
    beschreibung: "Geschäftspartner prüfen lassen, bevor Sie zahlen, liefern oder unterzeichnen: Register, Eigentümer, Zahlen, Sanktionslisten. Ein Bericht mit Ampel.",
  },
  held: {
    form: "akte", bild: "etage", film: "etage", alt: "Hochhaus bei Nacht, nur eine Etage ist beleuchtet.", lage: "60% 50%",
    h1: "Wissen, mit wem", h1b: "Sie unterzeichnen.",
    lead: "Wir prüfen Ihr Gegenüber, bevor Geld fließt: Register, Eigentümer, Zahlen, Sanktionslisten, Vorgeschichte. Sie erhalten einen Bericht mit Ampel und klaren Bedingungen für den Vertrag.",
    werkzeug: { titel: "Prüfumfang ermitteln", zeile: "Vier Angaben zu Ihrem Geschäft" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Ein Registerauszug belegt, dass eine Firma existiert. Wer dahintersteht, wem sie Geld schuldet und was aus der letzten Firma derselben Leute wurde, steht an anderen Stellen. Dort lesen wir.", dazu: "Nach der Unterschrift wird aus einer offenen Frage ein Streitfall. Der beste Zeitpunkt liegt davor." },
    {
      art: "exponat", ton: "tiefe", form: "stapel", bild: "tisch", h2: "Der Bericht, den Sie erhalten.",
      lead: "Fünf Teile, je mit Quelle und Abrufdatum. Die erste Seite reicht für Ihre Entscheidung, der Rest belegt sie.",
      vermerk: "Musterbericht mit erfundener Firma. Aufbau und Tiefe entsprechen der ausführlichen Prüfung.",
      punkte: [
        { titel: "Das Ergebnis auf einer Seite", text: "Sechs Bereiche mit Ampel, darunter ein Satz zur Gesamtlage. Gelb heißt: Es gibt eine offene Frage, und sie steht im Bericht.", blatt: { titel: "Ergebnis der Prüfung", unter: "Nordhafen Handels GmbH, Anlass: Vorkasse 180.000 €", teile: [{ t: "ampel", z: [["Register und Rechtsform", "gruen"], ["Eigentümer und Beteiligungen", "gelb"], ["Zahlen und Zahlungsverhalten", "gelb"], ["Sanktionslisten", "gruen"], ["Personen und Vorgeschichte", "rot"], ["Presse und Verfahren", "gruen"]] }, { t: "zwischen", s: "Gesamtlage" }, { t: "text", s: "Vorkasse nur über ein Treuhandkonto. Der Geschäftsführer leitete zuvor zwei Gesellschaften, beide wurden insolvent gelöscht." }, { t: "stempel", s: "Unter Bedingungen" }] } },
        { titel: "Register und Eigentümer", text: "Wer zeichnet, wer hält Anteile, wer steht am Ende der Kette. Bei Auslandsbezug auch in Großbritannien und der Schweiz.", blatt: { titel: "Wer hinter der Firma steht", unter: "Stand der Register: Tag des Abrufs", teile: [{ t: "tabelle", kopf: ["Beteiligung", "Anteil", "Sitz"], z: [["Nordhafen Holding UG", "60 %", "Hamburg"], ["M. Beispiel", "25 %", "Kiel"], ["Baltic Trade OÜ", "15 %", "Tallinn"]] }, { t: "zwischen", s: "Änderungen in den letzten zwei Jahren" }, { t: "liste", z: ["Geschäftsführer gewechselt", "Sitz verlegt von Kiel nach Hamburg", "Stammkapital unverändert bei 25.000 €"] }, { t: "text", s: "Offen: Wer die Baltic Trade OÜ wirtschaftlich hält, ist im estnischen Register nicht eingetragen." }] } },
        { titel: "Zahlen und Zahlungsverhalten", text: "Was die veröffentlichten Abschlüsse hergeben, im Verlauf gelesen. Ein verspäteter Abschluss ist ebenfalls eine Aussage.", blatt: { titel: "Die Zahlen im Verlauf", unter: "Veröffentlichte Jahresabschlüsse", teile: [{ t: "kurve", p: [22, 26, 31, 24, 12], p2: [18, 21, 27, 33, 38], von: "2021", bis: "2025" }, { t: "text", s: "Durchgezogen: Eigenkapital. Gestrichelt: kurzfristige Verbindlichkeiten. Seit 2023 übersteigen die Schulden das Eigenkapital." }, { t: "tabelle", z: [["Abschluss 2024 veröffentlicht", "elf Monate verspätet"], ["Eigenkapitalquote", "9 %"], ["Forderungen gegen Gesellschafter", "310.000 €"]] }] } },
        { titel: "Personen und Vorgeschichte", text: "Frühere Gesellschaften der handelnden Personen, Insolvenzbekanntmachungen, veröffentlichte Verfahren. Nur, was rechtmäßig zugänglich ist.", blatt: { titel: "Was vorher war", unter: "Frühere Gesellschaften des Geschäftsführers", teile: [{ t: "plan", spalten: ["2015", "2018", "2021", "2024"], z: [["Hansa Kontor GmbH", 1, 2], ["Kontor Nord UG", 2, 2], ["Nordhafen Handels GmbH", 4, 1]] }, { t: "liste", z: ["Hansa Kontor GmbH: Insolvenz, gelöscht", "Kontor Nord UG: Insolvenz mangels Masse abgewiesen", "Nordhafen Handels GmbH: aktiv"] }, { t: "text", s: "Gleiche Branche, gleicher Sitzbereich, gleiche Lieferanten." }] } },
        { titel: "Fragen und Bedingungen", text: "Der Teil, mit dem Sie arbeiten: Welche Fragen Sie stellen, welche Unterlagen Sie verlangen und unter welchen Bedingungen das Geschäft tragbar ist.", blatt: { titel: "Vor Ihrer Unterschrift", unter: "Für Ihr nächstes Gespräch", teile: [{ t: "haken", z: [["Treuhandkonto für 180.000 €", false], ["Aktuelle Summen- und Saldenliste", false], ["Nachweis des wirtschaftlich Berechtigten", false], ["Versicherungsnachweis der Ware", true], ["Lieferung in zwei Teilen statt einer", false]] }, { t: "text", s: "Den Vertragstext prüft Ihr Anwalt. Unsere Bedingungen dienen ihm als Vorlage für die kaufmännische Seite." }] } },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "zeilen", h2: "Vier Momente, in denen sich die Prüfung lohnt.",
      punkte: [
        { titel: "Sie zahlen im Voraus.", text: "Maschinen aus dem Ausland, Ware aus Übersee, eine Anzahlung für ein Bauvorhaben. Nach der Überweisung bleibt nur der Klageweg.", bild: "hafen" },
        { titel: "Sie liefern auf Rechnung.", text: "Ein neuer Großkunde mit großem Volumen und langem Zahlungsziel. Vor der ersten Lieferung zeigt der Bericht, wie er andere bezahlt.", bild: "halle" },
        { titel: "Sie beteiligen sich.", text: "Ein Anteil, ein Darlehen, eine gemeinsame Gesellschaft. Hier zählen Eigentümer, Altlasten und die Vorgeschichte der Personen.", bild: "saal" },
        { titel: "Sie binden sich für Jahre.", text: "Mietvertrag, Lizenz, Vertriebsrecht, Franchise. Je länger die Bindung, desto wichtiger ist, wer am anderen Ende steht.", bild: "steg" },
      ],
    },
    { art: "werkzeug", ton: "tiefe", h2: "Welche Prüfung braucht Ihr Geschäft?", lead: "Vier Angaben. Rechts sehen Sie, was wir für diesen Fall lesen würden, und welche Fragen Sie schon heute stellen können.", hinweis: "Die Auswahl läuft nur auf Ihrem Gerät. Es werden keine Angaben gesendet.", klartext: "Der Prüfumfang richtet sich nach Art des Geschäfts, Höhe des Betrags, Land des Gegenübers und Warnzeichen. Bei Vorkasse, Beteiligungen und hohen Beträgen ist die ausführliche Prüfung angemessen, bei laufenden Lieferungen reicht oft die kurze." },
    {
      art: "weg", ton: "papier", form: "linie", h2: "Vom Anlass bis zur Entscheidung.",
      schritte: [
        { titel: "Anlass klären", zeit: "Tag eins", text: "Sie nennen die Firma, das Geschäft und den Betrag. Wir halten den berechtigten Anlass schriftlich fest; ohne ihn prüfen wir keine Personen." },
        { titel: "Quellen lesen", zeit: "Woche eins", text: "Register, Abschlüsse, Bekanntmachungen, Sanktionslisten, Presse. Jeder Fund wird mit Quelle und Datum abgelegt." },
        { titel: "Lücken schließen", zeit: "Woche zwei", text: "Bei der ausführlichen Prüfung fragen wir das Gegenüber selbst, wenn Sie das wünschen. Auch eine ausbleibende Antwort steht im Bericht." },
        { titel: "Bericht besprechen", zeit: "Zum Schluss", text: "Wir gehen das Ergebnis mit Ihnen durch und übersetzen es in Bedingungen für Ihren Vertrag." },
      ],
    },
    {
      art: "vergleich", ton: "nacht", h2: "Kurz oder ausführlich.", betont: 2,
      kopf: ["", "Kurzprüfung", "Ausführliche Prüfung"],
      zeilen: [
        ["Passt zu", "Lieferung, Mietvertrag, neuer Kunde", "Vorkasse, Beteiligung, Firmenkauf, langfristige Bindung"],
        ["Register und Vertretung", "Sitzland der Firma", "Alle beteiligten Länder, auch Eigentümerkette"],
        ["Abschlüsse", "Die letzten zwei", "Fünf Jahre im Verlauf"],
        ["Sanktionslisten", "Firma und Geschäftsführung", "Zusätzlich Eigentümer und Beteiligungen"],
        ["Personen", "Aktuelle Funktionen", "Frühere Gesellschaften und Bekanntmachungen"],
        ["Rückfragen beim Gegenüber", "nein", "ja, auf Ihren Wunsch"],
        ["Bearbeitung", "in der Regel fünf Arbeitstage", "in der Regel fünfzehn Arbeitstage"],
      ],
    },
    {
      art: "rollen", ton: "tiefe", h2: "Sie nennen den Namen. Wir lesen den Rest.", partner: "Ihr Anwalt",
      aufgaben: [["Firma, Geschäft und Betrag nennen", "sie"], ["Berechtigten Anlass dokumentieren", "fiaon"], ["Register in Deutschland, der Schweiz und Großbritannien abrufen", "fiaon"], ["Abschlüsse im Verlauf auswerten", "fiaon"], ["Sanktionslisten der EU, der USA und Großbritanniens abgleichen", "fiaon"], ["Frühere Gesellschaften der handelnden Personen nachzeichnen", "fiaon"], ["Bericht mit Ampel, Quellen und Bedingungen schreiben", "fiaon"], ["Ergebnis mit Ihnen besprechen", "fiaon"], ["Bedingungen in den Vertrag aufnehmen", "partner"], ["Unterzeichnen, nachverhandeln oder ablehnen", "sie"]],
    },
    {
      art: "honorar", h2: "Ein festes Honorar je Prüfung.", betrag: hon("pruefungKurz"), einheit: "für die Kurzprüfung einer Firma",
      satz: "Das Honorar steht vor Beginn fest. Es hängt nicht vom Ergebnis ab, damit der Bericht es auch nicht tut.",
      stufen: [{ name: "Kurzprüfung", betrag: hon("pruefungKurz"), text: "Eine Firma, ein Sitzland, Bericht auf vier bis sechs Seiten." }, { name: "Ausführliche Prüfung", betrag: hon("pruefungLang"), text: "Mehrere Länder, Eigentümerkette, Personen, Rückfragen, Besprechung." }],
      enthalten: ["Registerauszüge der beteiligten Länder", "Bericht mit Ampel, Quellen und Abrufdatum", "Fragenliste für Ihr nächstes Gespräch", "Besprechung des Ergebnisses"],
      nicht: ["Prüfung des Vertragstextes, dafür Ihr Anwalt", "Bewertung eines Kaufpreises", "Laufende Überwachung nach dem Bericht"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Wo die Prüfung endet.",
      punkte: [
        { titel: "Nur rechtmäßige Quellen", text: "Wir lesen öffentliche Register, Veröffentlichungen und Auskünfte, die uns zustehen. Keine verdeckten Nachforschungen, keine privaten Daten." },
        { titel: "Nur mit Anlass", text: "Wir prüfen Firmen und ihre handelnden Personen, wenn ein konkretes Geschäft ansteht. Privatpersonen ohne diesen Bezug prüfen wir nicht." },
        { titel: "Ein Stand mit Datum", text: "Der Bericht gibt den Tag des Abrufs wieder. Was danach geschieht oder nirgends veröffentlicht ist, kann er nicht zeigen." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Häufige Fragen.",
      fragen: [
        { f: "Erfährt die andere Seite von der Prüfung?", a: "Bei der Kurzprüfung nicht. Bei der ausführlichen Prüfung stellen wir Rückfragen nur, wenn Sie zustimmen. Sie können die Prüfung auch ankündigen: Wer es ernst meint, legt Unterlagen dann oft von sich aus vor." },
        { f: "Ist es erlaubt, einen Geschäftsführer zu prüfen?", a: "Ja, soweit ein berechtigter Anlass besteht und nur zulässige Quellen genutzt werden. Den Anlass halten wir vor Beginn schriftlich fest, und wir speichern nur, was für ihn nötig ist." },
        { f: "Welche Länder decken Sie ab?", a: "Deutschland, Schweiz und Großbritannien aus eigener Arbeit, die USA über die Register der Bundesstaaten. Bei anderen Ländern sagen wir Ihnen vor Beginn, was dort öffentlich einsehbar ist." },
        { f: "Was passiert bei einer roten Ampel?", a: "Rot bedeutet nicht zwingend Nein. Der Bericht nennt die Bedingung, unter der das Geschäft tragbar wäre, etwa ein Treuhandkonto oder eine Zahlung in Teilen. Ob Sie sich darauf einlassen, bleibt Ihre Wahl." },
        { f: "Wie aktuell sind die Angaben?", a: "Jede Quelle trägt ihr Abrufdatum. Liegt zwischen Bericht und Unterschrift mehr als ein Monat, rufen wir die Register auf Wunsch noch einmal ab." },
      ],
    },
  ],
  verwandt: ["firmenkauf", "standortbestimmung", "fahrplan-usa"],
  schluss: { h2: "Vor der Unterschrift ist der richtige Moment.", text: "Nennen Sie uns die Firma und das Geschäft. Im Gespräch klären wir, welcher Umfang dazu passt.", bild: "etage" },
};
export default s;
