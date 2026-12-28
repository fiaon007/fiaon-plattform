import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "zahlungsverkehr",
  seo: {
    titel: "Zahlungsverkehr und Währung für Firmen — FIAON Global",
    beschreibung: "Einnahmen in Dollar, Kosten in Euro: Wir zeigen, was der Währungstausch im Jahr kostet, und ordnen Konten, Rechnungen und Zahlungen ins Ausland neu.",
  },
  held: {
    form: "mitte", bild: "muenzen", film: "muenzen", alt: "Nahaufnahme einer Säule aus Münzen, die Ränder glänzen vor dunklem Grund.", lage: "60% 50%", lageHandy: "28% 50%",
    h1: "Dollar hier,", h1b: "Euro dort.",
    lead: "Wer in einer Währung einnimmt und in einer anderen zahlt, tauscht laufend Geld. Wir machen sichtbar, was dabei verloren geht, und ordnen Konten und Zahlungen so, dass weniger getauscht werden muss.",
    werkzeug: { titel: "Währungsrechner", zeile: "Kosten des Tauschs in einem Jahr" },
  },
  abschnitte: [
    {
      art: "beispiel", ton: "nacht", h2: "Eine Rechnung über 50.000 US-Dollar.", lead: "Ein Hersteller bezahlt seinen Lieferanten in Übersee. Auf dem Kontoauszug stehen ein Betrag und eine Gebühr, aber kein Hinweis auf den Rest.",
      zahlen: [{ wert: "46.729 €", label: "zum Referenzkurs des Tages, 1 € zu 1,0700 US-$" }, { wert: "47.304 €", label: "tatsächlich abgebucht, Kurs der Abrechnung 1,0570 US-$" }, { wert: "575 €", label: "Unterschied, der auf keiner Gebührenliste steht" }],
      text: ["Bei zwölf solchen Rechnungen im Jahr sind es rund 6.900 €. Die ausgewiesene Gebühr je Überweisung kommt noch dazu, sie ist meist der kleinere Teil."],
      vermerk: "Rechenbeispiel mit erfundenem Hersteller und angenommenen Kursen.",
    },
    { art: "werkzeug", ton: "tiefe", h2: "Was der Tausch Sie im Jahr kostet.", lead: "Stellen Sie ein, was in fremder Währung hereinkommt und hinausgeht. Das Ergebnis zeigt zwei Wege: jeden Betrag tauschen oder nur den Rest.", hinweis: "Der Aufschlag ist Ihre Annahme. Die Kurse sind die Referenzkurse der Europäischen Zentralbank vom 23. Dezember 2026; sie dienen der Orientierung und sind kein Angebot zum Tausch.", klartext: "Der Rechner vergleicht zwei Wege. Beim ersten wird jede Einnahme in Euro getauscht und jede Ausgabe wieder zurück. Beim zweiten bleiben die Einnahmen in ihrer Währung, daraus werden die Ausgaben bezahlt, und nur der Rest wird getauscht. Der Unterschied entspricht dem doppelten Aufschlag auf den kleineren der beiden Beträge." },
    {
      art: "lagen", ton: "nacht", auge: "Im Tagesgeschäft", form: "streifen", h2: "Wo beim Tausch Geld verloren geht.",
      punkte: [
        { titel: "Einkauf in Übersee", text: "Der Lieferant nennt einen Betrag in Dollar, Ihre Buchhaltung rechnet in Euro. Dazwischen liegt ein Kurs, den niemand ausgewählt hat.", bild: "container" },
        { titel: "Verkauf in Nordamerika", text: "Einnahmen werden bei Eingang getauscht, obwohl die nächste Dollar-Rechnung schon auf dem Tisch liegt.", bild: "stadt" },
        { titel: "Zwei Gesellschaften", text: "Mutter und Tochter überweisen einander Geld, und jedes Mal wird getauscht.", bild: "steg" },
        { titel: "Messe, Reise, Kleinbeträge", text: "Viele kleine Kartenzahlungen in fremder Währung ergeben am Jahresende einen Posten, den kaum jemand prüft.", bild: "terminal" },
      ],
    },
    {
      art: "fakten", ton: "tiefe", h2: "Kurs, Meldegrenze und Frist.",
      punkte: [
        { wert: "1,0678", label: "US-Dollar für einen Euro: der Referenzkurs vom 23. Dezember 2026. Er dient dem Vergleich, kein Institut muss dazu abrechnen.", quelle: "Europäische Zentralbank, Referenzkurse", url: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" },
        { wert: "50.000 €", label: "Zahlungen über diesem Betrag aus dem Ausland oder dorthin melden Unternehmen in Deutschland der Bundesbank. Zahlungen für Waren aus Ein- und Ausfuhr sind ausgenommen, Dienstleistungen nicht.", quelle: "§ 67 Außenwirtschaftsverordnung, Stand Dezember 2026", url: "https://www.gesetze-im-internet.de/awv_2013/__67.html" },
        { wert: "Siebter Werktag", label: "des Folgemonats: Bis dahin muss die Meldung eingegangen sein. Der Termin steht in Ihren Zahlungsregeln.", quelle: "§ 71 Außenwirtschaftsverordnung, Stand Dezember 2026", url: "https://www.gesetze-im-internet.de/awv_2013/__71.html" },
      ],
    },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "Die Akte zu Ihrem Zahlungsverkehr.",
      lead: "Am Ende halten Sie fünf Blätter in der Hand. Das erste zeigt, wie es heute läuft, das letzte, was sich geändert hat.",
      vermerk: "Musterblätter mit erfundenem Unternehmen, erfundenen Beträgen und angenommenen Kursen.",
      punkte: [
        { titel: "Die Karte der Zahlungen", text: "Woher Geld kommt, wohin es geht, wo es die Währung wechselt.", blatt: { titel: "Wo Ihr Geld die Währung wechselt", unter: "Maschinenbauer, Zahlen für ein Jahr", teile: [{ t: "tabelle", kopf: ["Zahlung", "Währung", "Betrag"], z: [["Verkauf Nordamerika", "US-$", "600.000"], ["Teile aus Asien", "US-$", "180.000"], ["Messe und Reisen", "US-$", "24.000"], ["Verkauf Schweiz", "CHF", "210.000"], ["Löhne und Miete", "€", "890.000"]] }, { t: "zwischen", s: "Auffällig" }, { t: "text", s: "Dollar werden bei Eingang in Euro getauscht und für die Teile aus Asien wieder zurück." }] } },
        { titel: "Der Kursvergleich", text: "Drei Abrechnungen, nachgerechnet gegen den Referenzkurs desselben Tages.", blatt: { titel: "Abgerechnet und verglichen", unter: "Drei Zahlungen in US-Dollar", teile: [{ t: "tabelle", kopf: ["Betrag", "Referenz", "Abrechnung", "Mehr"], z: [["40.000", "1,0820", "1,0690", "450 €"], ["62.000", "1,0750", "1,0620", "706 €"], ["35.000", "1,0690", "1,0570", "372 €"]] }, { t: "zahl", w: "1.528 €", l: "in drei Zahlungen, ohne Gebühren" }, { t: "text", s: "Der Aufschlag lag jedes Mal zwischen 1,1 und 1,2 % und wurde auf keiner Abrechnung ausgewiesen." }] } },
        { titel: "Die Übersicht der Bankkonten", text: "Welches Konto welche Währung hält und was von dort bezahlt wird.", blatt: { titel: "Drei Konten, klare Aufgaben", unter: "Vorschlag", teile: [{ t: "tabelle", kopf: ["Konto", "Eingang", "Ausgang"], z: [["Euro", "Inland, EU", "Löhne, Miete, Steuern"], ["US-Dollar", "Nordamerika", "Teile, Messe"], ["Franken", "Verkauf in Franken", "Vertrieb vor Ort"]] }, { t: "zwischen", s: "Regel für den Rest" }, { t: "text", s: "Am ersten Werktag des Monats wird getauscht, was in den nächsten sechs Wochen nicht in Dollar gebraucht wird." }] } },
        { titel: "Die Zahlungsregeln", text: "Wer freigibt, was geprüft wird und wann ein Kontrollanruf nötig ist.", blatt: { titel: "Bevor Geld hinausgeht", unter: "Für jede Zahlung ins Ausland", teile: [{ t: "haken", z: [["Zwei Personen geben frei", true], ["Neue Kontodaten telefonisch bestätigt", true], ["Währung der Rechnung geprüft", true], ["Wer die Gebühren trägt, steht fest", true], ["Meldepflicht geprüft", true]] }, { t: "text", s: "Kontodaten, die per E-Mail geändert werden, gelten erst nach einem Kontrollanruf unter der bekannten Nummer." }, { t: "stempel", s: "Eingeführt" }] } },
        { titel: "Der Blick nach einem Jahr", text: "Was getauscht wurde, was es gekostet hat und warum ein Rest bleibt.", blatt: { titel: "Kosten des Tauschs", unter: "Vorher und nachher, ein Jahr", teile: [{ t: "balken", z: [["Vorher", 92, "9.020 €"], ["Nachher", 45, "4.440 €"]] }, { t: "tabelle", z: [["Getauscht, vorher", "804.000 US-$"], ["Getauscht, nachher", "396.000 US-$"], ["Annahme: Aufschlag, Kurs", "1,2 %, 1,07"]] }, { t: "text", s: "Der Rest entsteht, weil Löhne und Miete in Euro anfallen. Er lässt sich nicht vermeiden, nur planen." }] } },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "leiter", h2: "Vom Kontoauszug zur festen Regel.",
      schritte: [
        { titel: "Auszüge lesen", zeit: "Erste Woche", text: "Sie geben uns die Kontoauszüge und Abrechnungen eines Jahres. Wir ziehen jede Zahlung heraus, bei der die Währung gewechselt hat." },
        { titel: "Kurse vergleichen", zeit: "Zweite Woche", text: "Jeder abgerechnete Kurs wird neben den Referenzkurs desselben Tages gestellt. Daraus ergibt sich der tatsächliche Aufschlag, in Euro und in Prozent." },
        { titel: "Zahlungen zuordnen", zeit: "Dritte Woche", text: "Welche Einnahme kann welche Ausgabe decken, ohne getauscht zu werden? Dafür können ein zusätzliches Konto und ein fester Tag im Monat genügen." },
        { titel: "Umstellen", zeit: "Vierte bis sechste Woche", text: "Rechnungsvorlagen, Kontodaten, Freigaben, Buchhaltung. Wir begleiten die Umstellung, bis der erste volle Monat gelaufen ist." },
        { titel: "Nachmessen", zeit: "Nach einem Quartal", text: "Dieselbe Rechnung noch einmal, mit neuen Auszügen. Stimmt das Ergebnis nicht, ändern wir die Regel." },
      ],
    },
    { art: "satz", ton: "nacht", text: "Niemand kann vorhersagen, wo der Dollar im Sommer steht. Aber jeder kann aufhören, ihn zweimal zu tauschen.", dazu: "Wir verringern die Zahl der Wechsel. Kursprognosen gehören nicht zu unserer Arbeit." },
    {
      art: "vergleich", ton: "tiefe", h2: "Rechnungen aus dem Ausland bezahlen.", betont: 3,
      kopf: ["", "Rechnung in Euro", "Tausch bei jeder Zahlung", "Konto in der Währung"],
      zeilen: [
        ["Wer trägt das Kursrisiko", "Der Lieferant, oft mit Aufschlag im Betrag", "Sie, zum Kurs des Tages", "Sie, aber nur für den Rest"],
        ["Sichtbare Kosten", "Keine", "Gebühr je Zahlung", "Kontoführung"],
        ["Verborgene Kosten", "Im Rechnungsbetrag enthalten", "Aufschlag auf jeden Betrag", "Aufschlag nur beim Rest"],
        ["Aufwand", "Gering", "Mittel", "Einmal Umstellung, dann gering"],
        ["Sinnvoll bei", "Einzelnen Rechnungen", "Wenigen Zahlungen im Jahr", "Einnahmen und Ausgaben in derselben Währung"],
      ],
    },
    {
      art: "rollen", ton: "papier", auge: "Mit Ihrer Buchhaltung", h2: "Was Sie tun, was wir tun.", partner: "Ihre Buchhaltung",
      aufgaben: [["Auszüge und Abrechnungen eines Jahres bereitstellen", "sie"], ["Zahlungen mit Währungstausch herausziehen", "fiaon"], ["Kurse gegen den Referenzkurs prüfen", "fiaon"], ["Übersicht der Bankkonten und Tauschregel entwerfen", "fiaon"], ["Institut auswählen und Konto eröffnen", "sie"], ["Rechnungsvorlagen und Kontodaten umstellen", "partner"], ["Freigaben und Kontrollanruf einführen", "fiaon"], ["Fremdwährung laufend verbuchen", "partner"], ["Meldungen an die Bundesbank abgeben", "partner"], ["Nach einem Quartal nachmessen", "fiaon"]],
    },
    { art: "bildband", bild: "hafen", film: "hafen", alt: "Containerhafen aus der Luft, ein Schiff liegt an der Kaimauer.", satz: "Die Ware fährt einmal über den Atlantik. Das Geld wechselt zweimal die Währung.", zeile: "Dollar in Euro, Euro zurück in Dollar: Jeder Wechsel kostet, auch wenn ihn niemand verbucht." },
    {
      art: "umfang", h2: "Konten und Länder bestimmen den Umfang.",
      text: "Drei Angaben genügen für ein Angebot: Jahresumsatz in fremder Währung, Länder und Zahl der Konten. Zeigt schon das Erstgespräch, dass sich eine Umstellung nicht rechnet, sagen wir das.",
      enthalten: ["Auswertung der Auszüge eines Jahres", "Kursvergleich für jede Zahlung mit Tausch", "Übersicht der Bankkonten und Tauschregel", "Zahlungsregeln mit Kontrollanruf und Freigabe", "Begleitung der Umstellung", "Nachmessung nach einem Quartal"],
      nicht: ["Ausführung von Zahlungen oder Verwahrung von Geld", "Prognosen zu Wechselkursen", "Laufende Buchhaltung und Meldungen", "Gebühren Ihres Instituts"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Wo unsere Arbeit endet.",
      punkte: [
        { titel: "Wir bewegen kein Geld", text: "Zahlungen führen zugelassene Institute aus, auf Ihren Auftrag. Wir haben keinen Zugriff auf Ihre Konten und verlangen auch keinen." },
        { titel: "Wir setzen nicht auf Kurse", text: "Geschäfte zur Absicherung von Währungen besprechen Sie mit Ihrem Institut. Wir liefern dafür die Zahlen: wie viel, wann, in welcher Währung." },
        { titel: "Wir prüfen auch das Bestehende", text: "Manchmal ist Ihr heutiger Weg der richtige. Dann steht das im Ergebnis, mit der Rechnung daneben." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Fragen zu Währung und Zahlungen.",
      fragen: [
        { f: "Wie erkenne ich den Aufschlag auf meiner Abrechnung?", a: "Suchen Sie den Umrechnungskurs und vergleichen Sie ihn mit dem Referenzkurs der Europäischen Zentralbank vom selben Tag. Der Abstand, geteilt durch den Referenzkurs, ist der Aufschlag. Er steht selten als eigene Zeile da." },
        { f: "Lohnt sich das auch bei kleinen Beträgen?", a: "Unter etwa 50.000 in fremder Währung im Jahr ist der Aufwand meist größer als der Nutzen. Rechnen Sie es oben nach; die Zahl beantwortet die Frage besser als wir." },
        { f: "Brauchen wir dafür eine Gesellschaft im Ausland?", a: "In der Regel nicht. Ein Konto in fremder Währung lässt sich auch im eigenen Land führen. Welches Institut dafür infrage kommt, hängt von Ihrem Geschäft ab." },
        { f: "Was ändert sich für die Buchhaltung?", a: "Ein weiteres Konto, das in fremder Währung geführt und zum Stichtag bewertet wird. Wir stimmen die Umstellung vorab mit Ihrer Buchhaltung und dem Steuerberater ab." },
        { f: "Wie schützen Sie uns vor gefälschten Rechnungen?", a: "Mit einer Regel, die niemand überspringen darf: Bei geänderten Kontodaten ruft Ihre Buchhaltung unter der bereits bekannten Nummer zurück, und zwei Personen geben frei. Das kostet drei Minuten." },
      ],
    },
  ],
  verwandt: ["kosten-check", "us-pflichten", "finanzleitung-auf-zeit"],
  schluss: { h2: "Bringen Sie eine Abrechnung mit.", text: "Eine einzige genügt. Im Erstgespräch rechnen wir gemeinsam nach, was der Tausch gekostet hat.", bild: "muenzen" },
};
export default s;
