import type { FeldSeite } from "../typen";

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
    { art: "satz", ton: "nacht", text: "Ein Registerauszug belegt, dass eine Firma existiert. Wer dahintersteht, wie hoch sie verschuldet ist und was aus der letzten Firma derselben Leute wurde, steht an anderen Stellen. Dort lesen wir.", dazu: "Eine offene Frage lässt sich vor der Unterschrift klären. Danach wird daraus leicht ein Streit." },
    {
      art: "exponat", ton: "tiefe", form: "stapel", bild: "tisch", h2: "Der Bericht, den Sie erhalten.",
      lead: "Fünf Teile, jeweils mit Quelle und Datum. Die erste Seite reicht für Ihre Entscheidung, der Rest belegt sie.",
      vermerk: "Musterbericht mit erfundener Firma. Aufbau und Tiefe entsprechen der ausführlichen Prüfung.",
      punkte: [
        { titel: "Das Ergebnis auf einer Seite", text: "Sechs Bereiche mit Ampel, darunter die Gesamtlage in wenigen Sätzen. Gelb heißt: Eine Frage ist noch offen, und sie steht im Bericht.", blatt: { titel: "Ergebnis der Prüfung", unter: "Nordhafen Handels GmbH, Stand: 15. Dezember 2026", teile: [{ t: "ampel", z: [["Register und Rechtsform", "gruen"], ["Eigentümer und Beteiligungen", "gelb"], ["Zahlen und Verbindlichkeiten", "gelb"], ["Sanktionslisten", "gruen"], ["Personen und Vorgeschichte", "rot"], ["Presse und Verfahren", "gruen"]] }, { t: "zwischen", s: "Gesamtlage" }, { t: "text", s: "Vorkasse von 180.000 € nur über ein Treuhandkonto. Der Geschäftsführer leitete zuvor zwei Gesellschaften. Beide endeten in der Insolvenz." }, { t: "stempel", s: "Unter Bedingungen" }] } },
        { titel: "Register und Eigentümer", text: "Wer unterzeichnen darf, wer Anteile hält und wer am Ende der Kette steht. Bei Auslandsbezug lesen wir auch das Register des anderen Landes, soweit es öffentlich ist.", blatt: { titel: "Wer hinter der Firma steht", unter: "Handelsregister und estnisches Register, abgerufen am 14. Dezember 2026", teile: [{ t: "tabelle", kopf: ["Gesellschafter", "Anteil", "Sitz"], z: [["Nordhafen Holding UG", "60 %", "Hamburg"], ["M. Beispiel", "25 %", "Kiel"], ["Baltic Trade OÜ", "15 %", "Tallinn"]] }, { t: "zwischen", s: "Änderungen seit 2024" }, { t: "liste", z: ["Geschäftsführer gewechselt", "Sitz verlegt von Kiel nach Hamburg", "Stammkapital unverändert bei 25.000 €"] }, { t: "text", s: "Offen: Wer die Baltic Trade OÜ wirtschaftlich hält, ist im estnischen Register nicht eingetragen." }] } },
        { titel: "Zahlen und Verbindlichkeiten", text: "Was die veröffentlichten Abschlüsse zeigen, über fünf Jahre gelesen. Auch ein verspäteter Abschluss sagt etwas aus.", blatt: { titel: "Die Zahlen im Verlauf", unter: "Unternehmensregister, abgerufen am 14. Dezember 2026", teile: [{ t: "kurve", p: [22, 26, 31, 24, 12], p2: [18, 21, 27, 33, 38], von: "2021", bis: "2025" }, { t: "text", s: "Durchgezogen: Eigenkapital. Gestrichelt: kurzfristige Verbindlichkeiten. Seit 2024 sind sie höher als das Eigenkapital." }, { t: "tabelle", z: [["Abschluss 2023 veröffentlicht", "elf Monate verspätet"], ["Eigenkapitalquote", "9 %"], ["Forderungen gegen Gesellschafter", "310.000 €"]] }] } },
        { titel: "Personen und Vorgeschichte", text: "Frühere Gesellschaften der handelnden Personen, Insolvenzbekanntmachungen, veröffentlichte Verfahren. Nur, was rechtmäßig zugänglich ist.", blatt: { titel: "Frühere Gesellschaften", unter: "Handelsregister, abgerufen am 15. Dezember 2026", teile: [{ t: "plan", spalten: ["2015", "2018", "2021", "2024"], z: [["Hansa Kontor GmbH", 1, 2], ["Kontor Nord UG", 2, 2], ["Nordhafen Handels GmbH", 4, 1]] }, { t: "liste", z: ["Hansa Kontor GmbH: Insolvenz, gelöscht", "Kontor Nord UG: Insolvenzantrag mangels Masse abgewiesen", "Nordhafen Handels GmbH: aktiv, Geschäftsführer seit 2024"] }, { t: "text", s: "Alle drei Firmen: gleiche Branche, gleiche Region." }] } },
        { titel: "Fragen und Bedingungen", text: "Der Teil, mit dem Sie arbeiten: Welche Fragen Sie stellen, welche Unterlagen Sie verlangen und unter welchen Bedingungen das Geschäft tragbar ist.", blatt: { titel: "Vor Ihrer Unterschrift", unter: "Grundlage: Teil 2 bis 4, Stand: 15. Dezember 2026", teile: [{ t: "haken", z: [["Treuhandkonto für 180.000 €", false], ["Aktuelle Summen- und Saldenliste", false], ["Nachweis des wirtschaftlich Berechtigten", false], ["Versicherungsnachweis der Ware", true], ["Zwei Teillieferungen statt einer", false]] }, { t: "text", s: "Den Vertragstext prüft Ihr Anwalt. Unsere Bedingungen dienen ihm als Vorlage für die kaufmännische Seite." }] } },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "zeilen", h2: "Wann sich eine Prüfung lohnt.",
      punkte: [
        { titel: "Sie zahlen im Voraus.", text: "Maschinen aus dem Ausland, Ware aus Übersee, eine Anzahlung für ein Bauvorhaben. Nach der Überweisung bleibt im Streit oft nur der Klageweg.", bild: "container" },
        { titel: "Sie liefern auf Rechnung.", text: "Ein neuer Kunde mit großem Volumen und langem Zahlungsziel. Vor der ersten Lieferung lesen wir in seinen Abschlüssen, wie viel finanziellen Spielraum er hat.", bild: "rampe" },
        { titel: "Sie beteiligen sich.", text: "Ein Anteil, ein Darlehen, eine gemeinsame Gesellschaft. Hier zählen Eigentümer, Altlasten und die Vorgeschichte der Personen.", bild: "zuzweit" },
        { titel: "Sie binden sich für Jahre.", text: "Mietvertrag, Lizenz, Vertriebsrecht, Franchise. Je länger die Bindung, desto wichtiger ist, wer am anderen Ende steht.", bild: "gastraum" },
      ],
    },
    { art: "werkzeug", ton: "tiefe", h2: "Welche Prüfung braucht Ihr Geschäft?", lead: "Vier Angaben. Danach sehen Sie, was wir für diesen Fall lesen würden und welche Frage Sie schon heute stellen können.", hinweis: "Die Auswahl läuft nur auf Ihrem Gerät. Es werden keine Angaben gesendet.", klartext: "Der Prüfumfang richtet sich nach Art des Geschäfts, Höhe des Betrags, Land des Gegenübers und Warnzeichen. Für Beteiligungen, größere Vorkasse, Miete oder Lizenz auf Jahre und hohe Beträge ist die ausführliche Prüfung angemessen. Bei laufenden Lieferungen und kleineren Beträgen reicht oft die kurze." },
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
        ["Passt zu", "Laufende Lieferung, neuer Kunde, kleinere Beträge", "Vorkasse, Beteiligung, Firmenkauf, Miete oder Lizenz auf Jahre"],
        ["Register und Vertretung", "Sitzland der Firma", "Alle beteiligten Länder, auch Eigentümerkette"],
        ["Abschlüsse", "Die letzten zwei", "Fünf Jahre im Verlauf"],
        ["Sanktionslisten", "Firma und Geschäftsführung", "Zusätzlich Eigentümer und Beteiligungen"],
        ["Personen", "Aktuelle Funktionen", "Frühere Gesellschaften und Bekanntmachungen"],
        ["Rückfragen beim Gegenüber", "Nein", "Ja, auf Ihren Wunsch"],
        ["Bearbeitung", "In der Regel fünf Arbeitstage", "In der Regel fünfzehn Arbeitstage"],
      ],
    },
    {
      art: "rollen", ton: "tiefe", h2: "Sie nennen die Firma, wir prüfen.", partner: "Ihr Anwalt",
      aufgaben: [["Firma, Geschäft und Betrag nennen", "sie"], ["Berechtigten Anlass dokumentieren", "fiaon"], ["Register der beteiligten Länder abrufen", "fiaon"], ["Abschlüsse im Verlauf auswerten", "fiaon"], ["Sanktionslisten der EU, der USA und Großbritanniens abgleichen", "fiaon"], ["Frühere Gesellschaften der handelnden Personen nachzeichnen", "fiaon"], ["Bericht mit Ampel, Quellen und Bedingungen schreiben", "fiaon"], ["Ergebnis mit Ihnen besprechen", "fiaon"], ["Bedingungen in den Vertrag aufnehmen", "partner"], ["Unterzeichnen, nachverhandeln oder ablehnen", "sie"]],
    },
    {
      art: "umfang", h2: "Zwei Prüfungen, je nach Anlass.",
      text: "Welche der beiden Prüfungen es wird, steht vor Beginn fest. Unser Honorar ist bei jedem Ergebnis gleich. So bleibt das Urteil unabhängig.",
      stufenArt: "wahl", stufen: [{ name: "Kurzprüfung", text: "Eine Firma, ein Sitzland, Bericht auf vier bis sechs Seiten, Besprechung." }, { name: "Ausführliche Prüfung", text: "Eigentümerkette, Personen, Rückfragen, bei Bedarf mehrere Länder, Besprechung." }],
      enthalten: ["Registerauszüge der beteiligten Länder", "Bericht mit Ampel, Quellen und Abrufdatum", "Fragen und Bedingungen für Ihren Vertrag", "Besprechung des Ergebnisses"],
      nicht: ["Prüfung des Vertragstextes, dafür Ihr Anwalt", "Bewertung eines Kaufpreises", "Laufende Überwachung nach dem Bericht"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Wo die Prüfung endet.",
      punkte: [
        { titel: "Nur rechtmäßige Quellen", text: "Wir lesen öffentliche Register, Veröffentlichungen und Auskünfte, die uns zustehen. Keine verdeckten Nachforschungen, keine privaten Daten." },
        { titel: "Nur mit Anlass", text: "Wir prüfen Firmen und ihre handelnden Personen, wenn ein konkretes Geschäft ansteht. Privatpersonen ohne diesen Bezug prüfen wir nicht." },
        { titel: "Ein Stand mit Datum", text: "Der Bericht zeigt den Stand am Tag des Abrufs. Was danach geschieht oder nirgends veröffentlicht ist, kann er nicht zeigen." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Fragen vor der Prüfung.",
      fragen: [
        { f: "Erfährt die andere Seite von der Prüfung?", a: "Bei der Kurzprüfung fragen wir dort nicht nach. Bei der ausführlichen Prüfung stellen wir Rückfragen nur, wenn Sie zustimmen. Sie können die Prüfung auch selbst ankündigen und gleich um Unterlagen bitten." },
        { f: "Ist es erlaubt, einen Geschäftsführer zu prüfen?", a: "Ja, soweit ein berechtigter Anlass besteht und nur zulässige Quellen genutzt werden. Den Anlass halten wir vor Beginn schriftlich fest, und wir speichern nur, was dafür nötig ist." },
        { f: "Welche Länder decken Sie ab?", a: "In Deutschland, der Schweiz und Großbritannien rufen wir die Register selbst ab, in den USA bei den einzelnen Bundesstaaten. Bei anderen Ländern sagen wir Ihnen vor Beginn, was dort öffentlich einsehbar ist." },
        { f: "Was passiert bei einer roten Ampel?", a: "Rot heißt nicht automatisch Nein. Gibt es eine Bedingung, unter der das Geschäft tragbar ist, steht sie im Bericht, etwa ein Treuhandkonto oder eine Zahlung in Teilen. Ob Sie sich darauf einlassen, bleibt Ihre Wahl." },
        { f: "Wie aktuell sind die Angaben?", a: "Zu jeder Quelle steht das Abrufdatum. Vergeht bis zur Unterschrift mehr als ein Monat, lassen sich die Register noch einmal abrufen. Das vereinbaren wir dann zusätzlich." },
      ],
    },
  ],
  verwandt: ["firmenkauf", "standortbestimmung", "fahrplan-usa"],
  schluss: { h2: "Vor der Unterschrift ist der richtige Moment.", text: "Nennen Sie uns die Firma und das Geschäft. Im Gespräch klären wir, welcher Umfang dazu passt.", bild: "etage" },
};
export default s;
