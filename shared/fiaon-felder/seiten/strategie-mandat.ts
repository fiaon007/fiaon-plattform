import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "strategie-mandat",
  seo: {
    titel: "Strategie-Mandat für Inhaber, drei Monate — FIAON Global",
    beschreibung: "Strategie-Mandat für Inhaber: höchstens drei Vorhaben, zwölf Wochen, zwei Gespräche im Monat. Wir planen mit, halten nach und benennen, was offen ist.",
  },
  held: {
    form: "weit", bild: "pass", film: "pass", alt: "Passstraße in Serpentinen, die sich im Abendlicht zum Bergsattel zieht.", lage: "50% 55%", lageHandy: "64% 55%",
    h1: "Drei Vorhaben,", h1b: "zwölf Wochen.",
    lead: "Die Ideen liegen seit Monaten in der Schublade, der Alltag ist stärker. Im Strategie-Mandat wählen wir mit Ihnen aus, was zählt, und bleiben zwölf Wochen im festen Takt dabei.",
    werkzeug: { titel: "Plan zusammenstellen", zeile: "Aus Ihren Vorhaben und Stunden" },
  },
  abschnitte: [
    { art: "satz", ton: "nacht", text: "Strategie heißt zuerst: weglassen. Sieben Projekte gleichzeitig ergeben sieben angefangene Projekte. Drei, die fertig werden, verändern ein Unternehmen.", dazu: "Darum sortieren wir am Anfang aus: Drei Vorhaben beginnen, die anderen warten." },
    {
      art: "lagen", ton: "tiefe", form: "zeilen", auge: "Mögliche Vorhaben", h2: "Was sich in einem Quartal bewegen lässt.",
      punkte: [
        { titel: "Ihre Kunden zahlen früher.", text: "Zahlungsziele, Abschläge, Mahnwesen. Kein aufregendes Thema, aber eines, das man auf dem Konto sieht.", bild: "muenzen" },
        { titel: "Es läuft auch ohne Sie.", text: "Eine zweite Führungsebene, klare Befugnisse, ein Urlaub ohne Anrufe. Voraussetzung für fast alles Weitere.", bild: "platz" },
        { titel: "Der nächste Markt wird vorbereitet.", text: "Von der Idee zu einer Vorlage, über die Sie entscheiden können: Kunden, Kosten, Rechtsform, Zeitplan.", bild: "autobahn" },
        { titel: "Das Angebot wird schärfer.", text: "Weniger Artikel, bessere Marge, eine Kalkulation, die jeder im Vertrieb versteht.", bild: "regal" },
      ],
    },
    { art: "werkzeug", ton: "papier", h2: "Reicht die Zeit für Ihre Vorhaben?", lead: "Wählen Sie höchstens drei Vorhaben und die Stunden, die Sie und Ihr Team je Woche wirklich haben. Der Plan rechnet nach.", hinweis: "Stunden je Vorhaben sind Annahmen für Betriebe mit fünf bis fünfzig Mitarbeitern. Im Mandat schätzen wir sie mit Ihnen.", klartext: "Zur Wahl stehen acht Vorhaben, etwa Zahlungsziele verkürzen, eine zweite Führungsebene, Verkaufspreise neu rechnen oder einen neuen Markt vorbereiten. Aus Stundenbedarf und verfügbaren Wochenstunden entsteht ein Plan über zwölf Wochen mit sechs Gesprächen. Reicht die Zeit nicht, nennt der Plan die fehlenden Stunden." },
    {
      art: "exponat", ton: "tiefe", form: "stapel", bild: "saal", auge: "Die Arbeitsmappe", h2: "Ein Plan, der jede Woche benutzt wird.",
      lead: "Vier Blätter, die sich mit dem Fortschritt ändern. Sie finden sie jederzeit in Ihrem Klientenbereich.",
      vermerk: "Muster aus einem erfundenen Mandat. Betrieb und Zahlen gibt es nicht.",
      punkte: [
        { titel: "Die Auswahl", text: "Aus sechs Ideen werden drei. Die übrigen verschwinden nicht, sie stehen mit Datum auf der Warteliste.", blatt: { titel: "Was wir tun und was nicht", unter: "Großhandel für Dachbaustoffe, 31 Mitarbeiter", teile: [{ t: "zwischen", s: "In diesem Quartal" }, { t: "haken", z: [["Zahlungsziele auf dreißig Tage", true], ["Zweite Führungsebene benennen", true], ["Sortiment um ein Fünftel kürzen", true]] }, { t: "zwischen", s: "Warteliste" }, { t: "liste", z: ["Neues Lager in Kassel, ab Juli", "Onlineshop für Handwerker, ab Herbst", "Eigene Transporte, nicht vor 2028"] }, { t: "stempel", s: "Beschlossen" }] } },
        { titel: "Der Zwölf-Wochen-Plan", text: "Jedes Vorhaben mit Wochen und Stunden. So zeigt sich vorher, ob es zu viel ist.", blatt: { titel: "Zwölf Wochen, drei Vorhaben", unter: "Verfügbar: neun Stunden je Woche", teile: [{ t: "plan", spalten: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"], z: [["Zahlungsziele", 1, 6], ["Führungsebene", 1, 11], ["Sortiment", 6, 7]] }, { t: "tabelle", kopf: ["Vorhaben", "Stunden"], z: [["Zahlungsziele", "24"], ["Führungsebene", "46"], ["Sortiment", "36"], ["Summe", "106 von 108"]] }] } },
        { titel: "Das Protokoll", text: "Eine Seite je Gespräch: der Stand jedes Vorhabens, was noch offen ist und wer es übernimmt.", blatt: { titel: "Gespräch vier von sechs", unter: "Dauer: knapp eine Stunde", teile: [{ t: "ampel", z: [["Zahlungsziele", "gruen"], ["Führungsebene", "gelb"], ["Sortiment", "gruen"]] }, { t: "zwischen", s: "Offen" }, { t: "tabelle", z: [["Gespräch mit Frau B. über Leitung Einkauf", "Inhaber"], ["Liste der Ladenhüter", "Lager"], ["Plan für den Abverkauf", "Vertrieb"]] }, { t: "text", s: "Zum zweiten Mal offen: das Gespräch über die Leitung. Termin steht jetzt im Kalender." }] } },
        { titel: "Die Messwerte", text: "Eine Zahl je Vorhaben, vom Beginn und von heute. Daran sehen Sie, ob sich etwas bewegt.", blatt: { titel: "Bewegt sich etwas?", unter: "Woche eins im Vergleich zu Woche zehn", teile: [{ t: "kurve", p: [52, 51, 49, 46, 44, 41, 38, 36, 35, 34], von: "Woche eins", bis: "Woche zehn" }, { t: "text", s: "Tage bis zur Zahlung, im Schnitt: zu Beginn 52, heute 34." }, { t: "tabelle", kopf: ["", "Beginn", "Heute"], z: [["Artikel im Lager", "4.180", "3.410"], ["Entscheidungen beim Inhaber", "11 je Tag", "4 je Tag"]] }] } },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "linie", h2: "Von der Auswahl bis zur Bilanz.", lead: "Zwei Gespräche im Monat, immer am selben Wochentag. Dazwischen arbeiten Sie, und wir auch.",
      schritte: [
        { titel: "Auswahl", zeit: "Woche eins", text: "Alle Ideen auf den Tisch, drei bleiben. Grundlage ist Ihre Standortbestimmung oder ein halber Tag mit Ihren Zahlen. Erste Aufgaben beginnen noch in dieser Woche, etwa die Liste der offenen Posten." },
        { titel: "Zerlegen", zeit: "Woche zwei", text: "Im ersten Gespräch teilen wir jedes Vorhaben in drei Schritte und die Schritte in Aufgaben. Jede hat genau eine zuständige Person." },
        { titel: "Umsetzen", zeit: "Bis Woche zehn", text: "Vier Gespräche, je eine Seite Protokoll. Was zweimal offen bleibt, wird zum ersten Punkt der Tagesordnung." },
        { titel: "Festigen", zeit: "Woche elf", text: "Neue Abläufe werden aufgeschrieben, Zuständigkeiten übergeben. Es soll ohne uns weiterlaufen." },
        { titel: "Bilanz", zeit: "Woche zwölf", text: "Im letzten Gespräch vergleichen wir den Stand mit den Zahlen vom Anfang. Danach endet das Mandat, oder wir vereinbaren ein neues." },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "Bericht, Workshop oder Mandat.", betont: 3, lead: "Alle drei haben ihren Platz. Die Frage ist, was nach dem letzten Termin übrig bleibt.",
      kopf: ["", "Bericht", "Workshop", "Strategie-Mandat"],
      zeilen: [
        ["Dauer", "Einige Wochen", "Ein bis zwei Tage", "Zwölf Wochen"],
        ["Ergebnis", "Eine Analyse", "Eine gemeinsame Richtung", "Vorhaben, die im Betrieb umgesetzt werden"],
        ["Wer setzt um?", "Ihr Team, allein", "Ihr Team, allein", "Ihr Team, im festen Takt mit uns"],
        ["Was bei Stillstand geschieht", "Nichts", "Nichts", "Er wird im nächsten Gespräch benannt"],
        ["Gut, wenn", "Eine Frage zu klären ist", "Das Führungsteam sich finden muss", "Alle wissen, was zu tun wäre, und es trotzdem liegen bleibt"],
      ],
    },
    {
      art: "beispiel", ton: "nacht", h2: "Ein Großhandel räumt auf.", lead: "Der Dachbaustoff-Großhandel von den Musterblättern: volle Lager, voller Terminkalender, ein Inhaber, der jede Rechnung über 500 € selbst freigab.",
      zahlen: [{ wert: "770", label: "Artikel weniger im Lager, die zusammen kaum Umsatz brachten" }, { wert: "7", label: "Entscheidungen am Tag, die nun andere treffen" }, { wert: "324.000 €", label: "mehr auf dem Konto, weil Kunden achtzehn Tage früher zahlen" }],
      text: ["Der schwierigste Teil war das Gespräch über die neue Leitung im Einkauf. Es stand dreimal auf der Tagesordnung, bevor es geführt wurde."],
      vermerk: "Rechenbeispiel mit erfundener Firma: 18.000 € Umsatz am Tag mal achtzehn Tage. Ihr Ergebnis hängt von Ausgangslage und Umsetzung ab.",
    },
    {
      art: "rollen", ton: "tiefe", h2: "Sie setzen um, wir halten den Takt.", partner: "Steuerberater, Anwalt",
      aufgaben: [["Alle offenen Ideen auf den Tisch legen", "sie"], ["Vorhaben nach Wirkung und Aufwand ordnen", "fiaon"], ["Drei Vorhaben auswählen", "sie"], ["Schritte, Stunden und Messwerte festlegen", "fiaon"], ["Zwei Gespräche im Monat vorbereiten und führen", "fiaon"], ["Monatliche Zahlen bereitstellen", "sie"], ["Aufgaben im Betrieb umsetzen", "sie"], ["Vorlagen, Berechnungen und Vergleiche ausarbeiten", "fiaon"], ["Steuerliche Folgen prüfen", "partner", "Steuerberater"], ["Rechtliche Folgen prüfen", "partner", "Anwalt"], ["Offenes nachhalten und benennen", "fiaon"], ["Bilanz ziehen und Übergabe aufschreiben", "fiaon"]],
    },
    { art: "bildband", bild: "zettel", film: "zettel", alt: "Glaswand mit leeren Zetteln in geraden Reihen, vier davon hängen in einer eigenen Spalte.", satz: "Alle zwei Wochen fragen wir nach.", zeile: "Hinter jeder Aufgabe stehen im Plan ein Name und ein Datum." },
    {
      art: "umfang", h2: "Was im Mandat enthalten ist.",
      text: "Das Mandat endet nach zwölf Wochen von selbst. Eine Fortsetzung vereinbaren wir neu, wenn beide Seiten sie für sinnvoll halten.",
      enthalten: ["Auswahl der Vorhaben mit Warteliste, bei Bedarf ein halber Tag mit Ihren Zahlen", "Zwölf-Wochen-Plan mit Stunden und Zuständigen", "Sechs Gespräche mit Protokoll", "Vorlagen, Berechnungen und Vergleiche zwischen den Terminen", "Messwerte und Bilanz zum Abschluss", "Alle Unterlagen in Ihrem Klientenbereich"],
      nicht: ["Vorhaben, die über drei hinausgehen", "Arbeiten Ihres Teams", "Steuer- und Rechtsfragen, dafür Ihr Steuerberater und Ihr Anwalt", "Reisekosten bei Terminen in Ihrem Haus"],
    },
    {
      art: "grenzen", ton: "tiefe", h2: "Wann wir abraten.",
      punkte: [
        { titel: "Bei akuter Geldnot", text: "Reicht die Liquidität nur noch wenige Wochen, brauchen Sie zuerst einen Anwalt für Insolvenzrecht." },
        { titel: "Bei offenen Gesellschafterfragen", text: "Solange sich die Eigentümer nicht einig sind, fehlt jedem Vorhaben der Boden. Das sollte zuerst geklärt sein." },
        { titel: "Wenn niemand Zeit hat", text: "Ein Plan ohne Stunden ist ein Wunschzettel. Lieber beginnen wir später, dafür richtig." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Bevor Sie zusagen.",
      fragen: [
        { f: "Brauche ich vorher eine Standortbestimmung?", a: "Sie hilft, ist aber keine Bedingung. Ohne sie beginnen wir mit einem halben Tag an Ihren Zahlen und Verträgen. Mit ihr liegt die Grundlage für die Auswahl schon vor." },
        { f: "Wie viel Zeit kostet mich das?", a: "Zwei Gespräche im Monat von je einer Stunde, dazu die Arbeit an den Vorhaben. Für drei Vorhaben wie auf den Musterblättern sind es rund neun Stunden in der Woche, verteilt auf Sie und Ihr Team. Haben Sie nur vier Stunden, beginnen Sie besser mit einem Vorhaben." },
        { f: "Was, wenn ein Auftrag dazwischenkommt?", a: "Dann verschieben wir innerhalb der zwölf Wochen. Fällt ein ganzer Monat aus, setzen wir das Mandat einmal aus und machen danach weiter." },
        { f: "Mit wem spreche ich?", a: "Mit einer festen Person, von der Auswahl bis zur Bilanz. Sie kennt Ihre Zahlen und muss nicht jedes Mal neu anfangen." },
        { f: "Nehmen auch meine Führungskräfte teil?", a: "Gern, sobald sie ein Vorhaben verantworten. Das erste Gespräch führen wir mit Ihnen allein, damit alles gesagt werden kann." },
      ],
    },
  ],
  verwandt: ["standortbestimmung", "finanzleitung-auf-zeit", "fahrplan-usa"],
  schluss: { h2: "Was liegt schon zu lange?", text: "Bringen Sie Ihre Liste mit, so lang sie ist. Im Gespräch sehen wir gemeinsam, was davon in zwölf Wochen passt.", bild: "terrasse" },
};
export default s;
