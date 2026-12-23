import type { FeldSeite } from "../typen";
import { hon } from "../honorare";

const s: FeldSeite = {
  slug: "strategie-mandat",
  seo: {
    titel: "Strategie-Mandat für Inhaber, drei Monate — FIAON Global",
    beschreibung: "Strategie-Mandat für Inhaber: höchstens drei Vorhaben, zwölf Wochen, zwei Gespräche im Monat. Wir planen mit, halten nach und benennen, was offen ist.",
  },
  held: {
    form: "weit", bild: "pass", film: "pass", alt: "Passstraße in Serpentinen, die sich im Abendlicht zum Bergsattel zieht.", lage: "50% 55%",
    h1: "Drei Vorhaben,", h1b: "zwölf Wochen.",
    lead: "Die Ideen liegen seit Monaten in der Schublade, der Alltag ist stärker. Im Strategie-Mandat wählen wir mit Ihnen aus, was zählt, und bleiben im festen Takt dabei, bis es umgesetzt ist.",
    werkzeug: { titel: "Plan zusammenstellen", zeile: "Aus Ihren Vorhaben und Stunden" },
  },
  abschnitte: [
    {
      art: "exponat", ton: "tiefe", form: "stapel", bild: "saal", h2: "Ein Plan, der jede Woche benutzt wird.",
      lead: "Vier Blätter, die sich mit dem Fortschritt ändern. Sie finden sie jederzeit in Ihrem Kundenbereich.",
      vermerk: "Muster aus einem erfundenen Mandat. Betrieb und Zahlen gibt es nicht.",
      punkte: [
        { titel: "Die Auswahl", text: "Aus vierzehn Ideen werden drei. Die übrigen verschwinden nicht, sie stehen mit Datum auf der Warteliste.", blatt: { titel: "Was wir tun und was nicht", unter: "Großhandel für Dachbaustoffe, 31 Mitarbeiter", teile: [{ t: "zwischen", s: "In diesem Quartal" }, { t: "haken", z: [["Zahlungsziele auf dreißig Tage", true], ["Zweite Führungsebene benennen", true], ["Sortiment um ein Fünftel kürzen", true]] }, { t: "zwischen", s: "Warteliste" }, { t: "liste", z: ["Neues Lager in Kassel, ab Juli", "Onlineshop für Handwerker, ab Herbst", "Eigene Transporte, nicht vor 2028"] }, { t: "stempel", s: "Beschlossen" }] } },
        { titel: "Der Zwölf-Wochen-Plan", text: "Jedes Vorhaben in drei Schritten, mit Stunden hinterlegt. So zeigt sich vorher, ob es zu viel ist.", blatt: { titel: "Zwölf Wochen, drei Spuren", unter: "Verfügbar: neun Stunden je Woche", teile: [{ t: "plan", spalten: ["W1–3", "W4–6", "W7–9", "W10–12"], z: [["Zahlungsziele", 1, 2], ["Führungsebene", 1, 3], ["Sortiment", 2, 3]] }, { t: "tabelle", kopf: ["Vorhaben", "Stunden"], z: [["Zahlungsziele", "24"], ["Führungsebene", "46"], ["Sortiment", "36"], ["Summe", "106 von 108"]] }] } },
        { titel: "Das Protokoll", text: "Eine Seite je Gespräch: beschlossen, erledigt, offen. Offenes trägt einen Namen.", blatt: { titel: "Gespräch vier von sechs", unter: "Dauer: knapp eine Stunde", teile: [{ t: "ampel", z: [["Zahlungsziele", "gruen"], ["Führungsebene", "gelb"], ["Sortiment", "gruen"]] }, { t: "zwischen", s: "Offen" }, { t: "tabelle", z: [["Gespräch mit Frau B. über Leitung Einkauf", "Inhaber"], ["Liste der Ladenhüter", "Lager"], ["Neue Zahlungsbedingungen drucken", "Büro"]] }, { t: "text", s: "Zum zweiten Mal offen: das Gespräch über die Leitung. Termin steht jetzt im Kalender." }] } },
        { titel: "Die Messwerte", text: "Zwei Zahlen je Vorhaben. Mehr liest nach vier Wochen niemand mehr.", blatt: { titel: "Bewegt sich etwas?", unter: "Woche eins im Vergleich zu Woche zehn", teile: [{ t: "kurve", p: [52, 51, 49, 46, 44, 41, 38, 36, 35, 34], von: "Woche eins", bis: "Woche zehn" }, { t: "text", s: "Durchschnittliche Dauer, bis Rechnungen bezahlt sind, in Tagen." }, { t: "tabelle", kopf: ["", "Beginn", "Heute"], z: [["Artikel im Lager", "4.180", "3.410"], ["Entscheidungen beim Inhaber", "11 je Tag", "4 je Tag"]] }] } },
      ],
    },
    { art: "satz", ton: "nacht", text: "Strategie heißt zuerst: weglassen. Sieben Projekte gleichzeitig ergeben sieben angefangene Projekte. Drei, die fertig werden, verändern ein Unternehmen.", dazu: "Darum steht am Anfang keine Vision, sondern eine Streichliste." },
    { art: "werkzeug", ton: "papier", h2: "Passt Ihr Vorhaben in zwölf Wochen?", lead: "Wählen Sie höchstens drei Vorhaben und die Stunden, die Sie und Ihr Team je Woche wirklich haben. Der Plan rechnet nach.", hinweis: "Stunden je Vorhaben sind Annahmen für Betriebe mit fünf bis fünfzig Mitarbeitern. Im Mandat schätzen wir sie mit Ihnen.", klartext: "Zur Wahl stehen acht Vorhaben, etwa Zahlungsziele verkürzen, zweite Führungsebene, Verkaufspreise neu kalkulieren oder Markteintritt vorbereiten. Aus Stundenbedarf und verfügbaren Wochenstunden entsteht ein Plan über zwölf Wochen mit sechs Gesprächen. Reicht die Zeit nicht, nennt der Plan die fehlenden Stunden." },
    {
      art: "weg", ton: "nacht", form: "linie", h2: "Der Takt.", lead: "Zwei Gespräche im Monat, immer am selben Wochentag. Dazwischen arbeiten Sie, und wir auch.",
      schritte: [
        { titel: "Auswahl", zeit: "Woche eins", text: "Alle Ideen auf den Tisch, drei bleiben. Grundlage ist Ihre Standortbestimmung oder ein halber Tag mit Ihren Zahlen." },
        { titel: "Zerlegen", zeit: "Woche zwei", text: "Aus jedem Vorhaben werden drei Schritte, aus Schritten Aufgaben. Jede hat genau eine zuständige Person." },
        { titel: "Umsetzen", zeit: "Woche drei bis zehn", text: "Vier Gespräche, je eine Seite Protokoll. Was zweimal offen bleibt, wird zum ersten Punkt der Tagesordnung." },
        { titel: "Festigen", zeit: "Woche elf", text: "Neue Abläufe werden aufgeschrieben, Zuständigkeiten übergeben. Es soll ohne uns weiterlaufen." },
        { titel: "Bilanz", zeit: "Woche zwölf", text: "Was hat sich verändert, gemessen an den Zahlen vom Anfang? Danach enden wir oder wählen neu." },
      ],
    },
    {
      art: "lagen", ton: "tiefe", form: "zeilen", h2: "Vorhaben, die in drei Monate passen.",
      punkte: [
        { titel: "Die Kasse atmet wieder.", text: "Zahlungsziele, Abschläge, Mahnwesen. Kein aufregendes Thema, aber häufig das wirksamste.", bild: "muenzen" },
        { titel: "Es läuft auch ohne Sie.", text: "Eine zweite Führungsebene, klare Befugnisse, ein Urlaub ohne Anrufe. Voraussetzung für fast alles Weitere.", bild: "empfang" },
        { titel: "Der nächste Markt wird vorbereitet.", text: "Vom Entschluss zur entscheidungsreifen Vorlage: Kunden, Kosten, Rechtsform, Zeitplan.", bild: "hafen" },
        { titel: "Das Angebot wird schärfer.", text: "Weniger Artikel, bessere Marge, eine Kalkulation, die jeder im Vertrieb versteht.", bild: "werkstatt" },
      ],
    },
    {
      art: "vergleich", ton: "papier", h2: "Bericht, Workshop oder Mandat.", betont: 3, lead: "Alle drei haben ihren Platz. Die Frage ist, was nach dem letzten Termin übrig bleibt.",
      kopf: ["", "Bericht", "Workshop", "Strategie-Mandat"],
      zeilen: [
        ["Dauer", "Einige Wochen", "Ein bis zwei Tage", "Zwölf Wochen"],
        ["Ergebnis", "Eine Analyse", "Eine gemeinsame Richtung", "Umgesetzte Vorhaben"],
        ["Wer arbeitet danach?", "Ihr Team, allein", "Ihr Team, allein", "Ihr Team, im festen Takt mit uns"],
        ["Was bei Stillstand geschieht", "Nichts", "Nichts", "Er wird im nächsten Gespräch benannt"],
        ["Gut, wenn", "Eine Frage zu klären ist", "Das Führungsteam sich finden muss", "Alle wissen, was zu tun wäre, und es trotzdem liegen bleibt"],
      ],
    },
    { art: "bildband", bild: "bruecke", film: "bruecke", alt: "Kommandobrücke eines Schiffs in der Dämmerung, leuchtende Instrumente vor weiter See.", satz: "Zwischen Beschluss und Ergebnis liegt ein Kalender.", zeile: "Wir halten ihn. Mit Datum, Namen und der Frage, was dazwischenkam." },
    {
      art: "beispiel", ton: "nacht", h2: "Was drei Monate verschoben haben.", lead: "Der Dachbaustoff-Großhandel von den Musterblättern: volle Lager, voller Terminkalender, ein Inhaber, der jede Rechnung über 500 € selbst freigab.",
      zahlen: [{ wert: "770", label: "Artikel weniger im Lager, die zusammen kaum Umsatz brachten" }, { wert: "7", label: "Entscheidungen am Tag, die nun andere treffen" }, { wert: "324.000 €", label: "mehr auf dem Konto, weil Kunden achtzehn Tage früher zahlen" }],
      text: ["Der schwierigste Teil war das Gespräch über die neue Leitung im Einkauf. Es stand dreimal auf der Tagesordnung, bevor es geführt wurde."],
      vermerk: "Rechenbeispiel mit erfundener Firma: 18.000 € Umsatz am Tag mal achtzehn Tage. Ihr Ergebnis hängt von Ausgangslage und Umsetzung ab.",
    },
    {
      art: "rollen", ton: "tiefe", h2: "Die Arbeit bleibt im Haus. Der Takt kommt von uns.", partner: "Steuerberater, Anwalt",
      aufgaben: [["Alle offenen Ideen auf den Tisch legen", "sie"], ["Vorhaben nach Wirkung und Aufwand ordnen", "fiaon"], ["Drei Vorhaben auswählen", "sie"], ["Schritte, Stunden und Messwerte festlegen", "fiaon"], ["Zwei Gespräche im Monat vorbereiten und führen", "fiaon"], ["Monatliche Zahlen bereitstellen", "sie"], ["Aufgaben im Betrieb umsetzen", "sie"], ["Vorlagen, Rechnungen und Vergleiche ausarbeiten", "fiaon"], ["Steuerliche und rechtliche Folgen prüfen", "partner"], ["Offenes nachhalten und benennen", "fiaon"], ["Bilanz ziehen und Übergabe aufschreiben", "fiaon"]],
    },
    {
      art: "honorar", h2: "Drei Monate, ein Betrag.", betrag: hon("strategie"), einheit: "für das gesamte Mandat über zwölf Wochen",
      satz: "Das Mandat endet nach zwölf Wochen von selbst. Eine Fortsetzung vereinbaren wir neu, wenn beide Seiten sie für sinnvoll halten.",
      enthalten: ["Auswahl der Vorhaben mit Streichliste", "Zwölf-Wochen-Plan mit Stunden und Zuständigen", "Sechs Gespräche mit Protokoll", "Ausarbeitungen zwischen den Terminen", "Messwerte und Bilanz zum Abschluss", "Alle Unterlagen in Ihrem Kundenbereich"],
      nicht: ["Vorhaben, die über drei hinausgehen", "Arbeiten Ihres Teams", "Steuer- und Rechtsfragen, dafür Ihre Partner", "Reisekosten bei Terminen in Ihrem Haus"],
    },
    {
      art: "fragen", ton: "nacht", h2: "Bevor Sie zusagen.",
      fragen: [
        { f: "Brauche ich vorher eine Standortbestimmung?", a: "Sie hilft, ist aber keine Bedingung. Ohne sie beginnen wir mit einem halben Tag an Ihren Zahlen und Verträgen. Mit ihr steht die Auswahl der Vorhaben oft schon nach dem ersten Gespräch." },
        { f: "Wie viel Zeit kostet mich das?", a: "Zwei Gespräche im Monat von je einer Stunde, dazu die Arbeit an den Vorhaben. Rechnen Sie mit mindestens vier Stunden in der Woche für Sie und Ihr Team. Darunter bewegt sich zu wenig, und wir raten Ihnen, mit nur einem Vorhaben zu beginnen." },
        { f: "Was, wenn ein Auftrag dazwischenkommt?", a: "Dann verschieben wir innerhalb der zwölf Wochen. Fällt ein ganzer Monat aus, setzen wir das Mandat einmal aus und machen danach weiter." },
        { f: "Mit wem spreche ich?", a: "Mit einer festen Person, von der Auswahl bis zur Bilanz. Sie kennt Ihre Zahlen und muss nicht jedes Mal neu anfangen." },
        { f: "Nehmen auch meine Führungskräfte teil?", a: "Gern, sobald sie ein Vorhaben verantworten. Das erste Gespräch führen wir mit Ihnen allein, damit alles gesagt werden kann." },
      ],
    },
    {
      art: "grenzen", ton: "tiefe", h2: "Wann wir abraten.",
      punkte: [
        { titel: "Bei akuter Geldnot", text: "Reicht die Liquidität nur noch wenige Wochen, gehört ein Fachanwalt an den Tisch, kein Quartalsplan." },
        { titel: "Bei offenen Gesellschafterfragen", text: "Solange sich die Eigentümer nicht einig sind, fehlt jedem Vorhaben der Boden. Dann klären wir zuerst das." },
        { titel: "Wenn niemand Zeit hat", text: "Ein Plan ohne Stunden ist ein Wunschzettel. Lieber beginnen wir später, dafür richtig." },
      ],
    },
  ],
  verwandt: ["standortbestimmung", "finanzleitung-auf-zeit", "fahrplan-usa"],
  schluss: { h2: "Was liegt schon zu lange?", text: "Bringen Sie Ihre Liste mit, so lang sie ist. Nach dreißig Minuten wissen wir, welche drei Punkte den Anfang machen.", bild: "terrasse" },
};
export default s;
