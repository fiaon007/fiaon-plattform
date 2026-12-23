import type { FeldSeite } from "../typen";
import { hon } from "../honorare";

const s: FeldSeite = {
  slug: "firmenfinanzierung",
  seo: {
    titel: "Bankmappe für die Firmenfinanzierung — FIAON Global",
    beschreibung: "Bankmappe erstellen lassen: Geschäftsplan, Finanzplan über drei Jahre, Kapitaldienst und Nachweise. Dazu die Vorbereitung auf Ihr Gespräch bei der Bank.",
  },
  held: {
    form: "akte", bild: "mappe", film: "mappe", alt: "Ledermappe mit geordneten Unterlagen auf einem dunklen Holztisch.", lage: "40% 50%",
    h1: "Zahlen, die ein", h1b: "Gespräch tragen.",
    lead: "Geschäftsplan, Finanzplan über sechsunddreißig Monate, Kapitaldienst und Nachweise in einer Mappe. Wir bereiten sie vor und üben mit Ihnen das Gespräch bei Ihrer Hausbank.",
    werkzeug: { titel: "Bankmappe prüfen", zeile: "Acht Unterlagen, eine Rechnung" },
  },
  abschnitte: [
    { art: "satz", ton: "tiefe", text: "Ein gutes Vorhaben scheitert selten an der Idee. Es bleibt liegen, weil im dritten Ordner ein Blatt fehlt, zwei Zahlen sich widersprechen und niemand am Tisch erklären kann, warum.", dazu: "Eine vollständige Mappe beantwortet die Fragen, bevor sie gestellt werden." },
    {
      art: "lagen", ton: "nacht", form: "streifen", h2: "Vier Vorhaben, vier verschiedene Mappen.", lead: "Was Ihre Hausbank wissen möchte, hängt davon ab, wofür das Geld gedacht ist. Der Aufbau der Mappe folgt dem Vorhaben.",
      punkte: [
        { titel: "Maschine oder Anlage", text: "Im Mittelpunkt stehen Auslastung, Nutzungsdauer und der Beitrag zum Ergebnis. Dazu zwei Angebote und ein Einbauplan.", bild: "halle" },
        { titel: "Halle oder Standort", text: "Lange Laufzeit, hoher Betrag. Baukosten, Genehmigungen und die Frage, was geschieht, wenn der Einzug später kommt.", bild: "werkstatt" },
        { titel: "Lager und Aufträge", text: "Hier zählt der Rhythmus: Wann binden Sie Geld, wann kommt es zurück? Der Liquiditätsplan ist das wichtigste Blatt.", bild: "hafen" },
        { titel: "Kauf eines Unternehmens", text: "Zwei Firmen, eine Rechnung. Der Überschuss des gekauften Betriebs trägt die Raten, und genau das muss die Planung zeigen.", bild: "bruecke" },
      ],
    },
    {
      art: "exponat", ton: "papier", form: "stapel", h2: "Fünf Blätter aus einer fertigen Mappe.",
      lead: "Jede Zahl steht nur an einer Stelle und wird von dort übernommen. So stimmen Plan, Rechnung und Gespräch überein.",
      vermerk: "Musterblätter mit erfundener Firma: Metallbau, 18 Mitarbeiter, Kauf eines Fräszentrums.",
      punkte: [
        { titel: "Das Vorhaben auf einer Seite", text: "Was Sie vorhaben, was es kostet, woher das Geld kommt. Diese Seite liest jeder am Tisch, oft als einzige vor dem Termin.", blatt: { titel: "Ein Fräszentrum für Großteile", unter: "Musterbetrieb Metallbau, Investition 2027", teile: [{ t: "zahl", w: "420.000 €", l: "Gesamtkosten des Vorhabens" }, { t: "tabelle", kopf: ["Woher das Geld kommt", "Betrag", "Anteil"], z: [["Eigene Mittel", "84.000 €", "20 %"], ["Förderkredit über die Hausbank", "200.000 €", "48 %"], ["Darlehen der Hausbank", "136.000 €", "32 %"]] }, { t: "zwischen", s: "Wirkung" }, { t: "text", s: "Drei Aufträge im Jahr, die heute an Zulieferer gehen, bleiben im Haus. Der Rohertrag steigt um 118.000 €." }] } },
        { titel: "Der Kapitaldienst", text: "Reicht der Überschuss für alle Raten? Die Rechnung passt auf eine halbe Seite, und sie ist die erste, die nachgerechnet wird.", blatt: { titel: "Was für Raten zur Verfügung steht", unter: "Nach dem Abschluss 2025", teile: [{ t: "tabelle", z: [["Jahresüberschuss", "96.000 €"], ["+ Abschreibungen", "74.000 €"], ["+ gezahlte Zinsen", "8.000 €"], ["− Entnahmen und Steuern", "58.000 €"], ["Verfügbar im Jahr", "120.000 €"]] }, { t: "tabelle", z: [["Raten für bestehende Verträge", "38.400 €"], ["Raten für das Vorhaben", "58.800 €"], ["Zusammen", "97.200 €"]] }, { t: "text", s: "120.000 € geteilt durch 97.200 € ergibt 1,23. Der Überschuss deckt alle Raten, der zusätzliche Rohertrag ist noch nicht eingerechnet." }] } },
        { titel: "Der Plan über drei Jahre", text: "Umsatz, Ergebnis und Kontostand, Monat für Monat. Mit einem zweiten Verlauf für den Fall, dass es langsamer geht als gedacht.", blatt: { titel: "Kontostand in zwei Verläufen", unter: "Januar 2027 bis Dezember 2029", teile: [{ t: "kurve", p: [62, 48, 31, 44, 58, 71, 79, 96, 118], p2: [62, 41, 14, 18, 27, 33, 42, 51, 66], von: "Januar 2027", bis: "Dezember 2029" }, { t: "text", s: "Durchgezogen: Planung. Gestrichelt: Aufträge kommen ein halbes Jahr später." }, { t: "tabelle", kopf: ["", "2027", "2028", "2029"], z: [["Umsatz in Tausend €", "2.140", "2.390", "2.510"], ["Ergebnis in Tausend €", "81", "128", "151"], ["Tiefster Stand, gestrichelt", "14", "18", "42"]] }] } },
        { titel: "Sicherheiten und Nachweise", text: "Was im Unternehmen vorhanden ist, mit Wert, Eigentum und Beleg. Lücken stehen offen darin, mit Datum der Nachreichung.", blatt: { titel: "Was wir vorlegen", unter: "Verzeichnis der Anlagen", teile: [{ t: "haken", z: [["Jahresabschlüsse 2024 und 2025", true], ["Auswertung bis November 2026", true], ["Zwei Angebote für das Fräszentrum", true], ["Gesellschaftsvertrag und Registerauszug", true], ["Übersicht aller laufenden Verträge", true], ["Wertgutachten Halle, folgt am 15. Januar", false]] }, { t: "zwischen", s: "Vorhandene Werte" }, { t: "tabelle", z: [["Halle, unbelastet", "310.000 €"], ["Maschinenpark, Restwert", "142.000 €"]] }] } },
        { titel: "Das Gespräch, vorbereitet", text: "Zwölf Fragen, mit denen zu rechnen ist, je mit Antwort und Fundstelle in der Mappe. Zwei davon sind unangenehm; gerade die üben wir.", blatt: { titel: "Ihre Antworten für den Termin", unter: "Auszug: vier von zwölf Fragen", teile: [{ t: "zwischen", s: "Warum sank das Ergebnis 2024?" }, { t: "text", s: "Umzug der Lackiererei, einmalig 41.000 €. Beleg: Anlage 3, Seite 2." }, { t: "zwischen", s: "Was, wenn der größte Auftrag ausbleibt?" }, { t: "text", s: "Die Raten bleiben gedeckt, Faktor 1,04. Rechnung: Blatt 2, zweiter Verlauf." }, { t: "zwischen", s: "Wer vertritt Sie bei Krankheit?" }, { t: "text", s: "Der Betriebsleiter hat seit März Prokura." }, { t: "stempel", s: "Geübt" }] } },
      ],
    },
    { art: "werkzeug", ton: "nacht", h2: "Wie weit ist Ihre Mappe?", lead: "Haken Sie ab, was schon vorliegt, und stellen Sie drei Zahlen ein. Rechts sehen Sie, wonach zuerst gefragt wird und ob Ihr Überschuss die Raten trägt.", hinweis: "Alle Angaben bleiben auf Ihrem Gerät. Die Rechnung zeigt eine Größenordnung und ersetzt nicht die Planung mit Ihren vollständigen Zahlen.", klartext: "Eine Bankmappe enthält acht Unterlagen: Jahresabschlüsse, aktuelle Auswertung, Beschreibung des Vorhabens, Kostennachweise, Finanzplan, Übersicht der laufenden Verträge, Aufstellung der Sicherheiten und Gesellschaftsunterlagen. Die Deckung der Raten ergibt sich aus dem verfügbaren Jahresüberschuss geteilt durch alle Raten eines Jahres." },
    {
      art: "text", ton: "tiefe", h2: "Was am anderen Ende des Tisches geschieht.",
      absaetze: [
        "Ihr Gesprächspartner in der Filiale beurteilt Ihr Vorhaben nicht allein. Nach dem Termin schreibt er eine Vorlage, und eine zweite Abteilung liest sie, ohne Sie je getroffen zu haben. Was in Ihrer Mappe steht, steht dort in seinen Worten. Was fehlt, steht dort als offene Frage.",
        "Deshalb schreiben wir für zwei Leser. Die erste Seite überzeugt am Tisch. Die übrigen halten stand, wenn jemand sie an einem Dienstagnachmittag mit dem Taschenrechner durchgeht.",
        "Eine Mappe, die beiden genügt, verkürzt vor allem eines: die Wochen, in denen Unterlagen einzeln nachgereicht werden.",
      ],
      seite: { titel: "Woran Mappen hängen bleiben", punkte: ["Die Auswertung ist älter als drei Monate.", "Planung und Abschluss rechnen mit verschiedenen Umsätzen.", "Private Entnahmen fehlen in der Rechnung.", "Es gibt nur einen Verlauf, den guten.", "Laufende Leasingverträge tauchen erst im Gespräch auf."] },
    },
    {
      art: "weg", ton: "papier", form: "leiter", h2: "Von der Schublade bis zum Termin.",
      schritte: [
        { titel: "Vorhaben schärfen", zeit: "Erste Woche", text: "Ein Gespräch über Zweck, Betrag und Zeitpunkt. Am Ende steht ein Satz, der das Vorhaben erklärt, und eine Liste dessen, was Ihr Steuerberater liefern kann." },
        { titel: "Zahlen zusammenführen", zeit: "Zweite Woche", text: "Wir gleichen Abschlüsse, Auswertung und laufende Verträge ab. Widersprüche klären wir mit Ihnen, bevor sie jemand anderem auffallen." },
        { titel: "Planen und rechnen", zeit: "Dritte Woche", text: "Sechsunddreißig Monate, zwei Verläufe, eine Rechnung zum Kapitaldienst. Jede Annahme steht daneben und lässt sich ändern." },
        { titel: "Mappe schreiben", zeit: "Vierte Woche", text: "Aus Zahlen werden Seiten, die man lesen möchte. Sie erhalten einen Entwurf, streichen und ergänzen, danach steht die Endfassung." },
        { titel: "Gespräch üben", zeit: "Vor dem Termin", text: "Wir setzen uns auf die andere Seite des Tisches und fragen, was gefragt werden wird. Danach kennen Sie jede Zahl und ihre Seite." },
      ],
    },
    {
      art: "vergleich", ton: "nacht", h2: "Lose Unterlagen oder eine Mappe.", betont: 2,
      kopf: ["", "Einzeln eingereicht", "Als Bankmappe"],
      zeilen: [
        ["Erster Eindruck", "Eine E-Mail mit neun Anhängen", "Eine Seite, die das Vorhaben erklärt"],
        ["Widersprüche", "Fallen beim Lesen auf", "Sind vorher geklärt"],
        ["Kapitaldienst", "Rechnet die Bank mit eigenen Annahmen", "Liegt vor, mit Ihren Annahmen"],
        ["Ungünstiger Verlauf", "Wird erfragt", "Ist gerechnet und erklärt"],
        ["Nachforderungen", "Mehrere Runden", "In der Regel eine"],
        ["Zweites Institut", "Alles von vorn", "Dieselbe Mappe, neu adressiert"],
      ],
    },
    {
      art: "fakten", ton: "tiefe", h2: "Warum sich Vorbereitung gerade jetzt lohnt.",
      punkte: [
        { wert: "35,9 %", label: "der Mittelständler, die über Kredite verhandelten, stuften das Verhalten der Banken im dritten Quartal 2026 als restriktiv ein.", quelle: "KfW-ifo-Kredithürde, drittes Quartal 2026", url: "https://www.kfw.de/PDF/Download-Center/Konzernthemen/Research/PDF-Dokumente-KfW-ifo-Kredithuerde/KfW-ifo-Kredith%C3%BCrde-Q3-2026.pdf" },
        { wert: "1,5 Mio. €", label: "Über dieser Summe muss sich ein Institut die wirtschaftlichen Verhältnisse offenlegen lassen, insbesondere durch Jahresabschlüsse. Eine zweite Grenze liegt bei einem Zehntel seines Kernkapitals.", quelle: "§ 18 Kreditwesengesetz, Stand Dezember 2026", url: "https://www.gesetze-im-internet.de/kredwg/__18.html" },
        { wert: "Vor Beginn", label: "des Vorhabens muss ein Förderkredit beantragt sein, und zwar über Ihre Hausbank. Deshalb entsteht die Mappe, bevor Sie einen Auftrag vergeben.", quelle: "KfW, ERP-Förderkredit KMU, Stand Dezember 2026", url: "https://www.kfw.de/inlandsfoerderung/Unternehmen/Gr%C3%BCndung-und-Nachfolge/F%C3%B6rderprodukte/ERP-F%C3%B6rderkredit-KMU-(365-366)/" },
      ],
    },
    { art: "bildband", bild: "frankfurt", film: "frankfurt", alt: "Hochhäuser am Fluss in der Dämmerung, einzelne Fenster sind beleuchtet.", satz: "Die beste Antwort steht schon auf Seite vier.", zeile: "Zu jeder erwartbaren Frage nennt die Mappe Blatt und Zeile." },
    {
      art: "rollen", ton: "nacht", h2: "Wer liefert was.", partner: "Ihr Steuerberater",
      aufgaben: [["Vorhaben, Betrag und Zeitpunkt nennen", "sie"], ["Zwei Jahresabschlüsse bereitstellen", "partner"], ["Aktuelle Auswertung erstellen", "partner"], ["Laufende Verträge und Raten auflisten", "sie"], ["Unterlagen abgleichen, Widersprüche klären", "fiaon"], ["Finanzplan in zwei Verläufen rechnen", "fiaon"], ["Kapitaldienst belegen", "fiaon"], ["Geschäftsplan und Übersichtsseite schreiben", "fiaon"], ["Zwölf Fragen mit Antworten vorbereiten", "fiaon"], ["Gespräch mit Ihnen üben", "fiaon"], ["Das Gespräch bei Ihrer Hausbank führen", "sie"]],
    },
    {
      art: "honorar", h2: "Eine Mappe, ein fester Betrag.", betrag: hon("bankmappe"), einheit: "einmalig, für ein Vorhaben",
      satz: "Das Honorar gilt der Arbeit an der Mappe und hängt nicht davon ab, wie das Gespräch ausgeht. Dieselbe Mappe können Sie bei mehreren Instituten vorlegen.",
      enthalten: ["Geschäftsplan mit Übersichtsseite", "Finanzplan über sechsunddreißig Monate, zwei Verläufe", "Rechnung zum Kapitaldienst", "Verzeichnis und Prüfung aller Anlagen", "Gesprächsvorbereitung mit zwölf Fragen", "Eine Überarbeitung nach dem ersten Termin"],
      nicht: ["Vergabe oder Beschaffung von Krediten", "Jahresabschluss und laufende Buchführung, dafür Ihr Steuerberater", "Gutachten für Immobilien oder Maschinen", "Anträge auf Zuschüsse, dafür die Leistung Fördermittel"],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Häufige Fragen.",
      fragen: [
        { f: "Für welche Unternehmen eignet sich die Bankmappe?", a: "Für Unternehmen, die seit mindestens zwei Jahren Umsatz machen und Abschlüsse vorlegen können. Bei einer Gründung sind die Fragen andere; das besprechen wir im Erstgespräch." },
        { f: "Sprechen Sie selbst mit der Bank?", a: "Nein. Das Gespräch führen Sie, denn Ihre Hausbank möchte mit dem Inhaber sprechen und nicht mit einem Vertreter. Wir sorgen dafür, dass Sie jede Zahl erklären können." },
        { f: "Mein Steuerberater hat schon eine Planung. Brauche ich Sie noch?", a: "Dann beginnen wir dort. Eine Planungsrechnung ist die Hälfte der Mappe. Es fehlen meist der zweite Verlauf, die Erklärung des Vorhabens und die Vorbereitung auf die Rückfragen." },
        { f: "Was geschieht, wenn die Rechnung nicht aufgeht?", a: "Dann wissen Sie es vor dem Termin. Wir zeigen, welche Stellschrauben es gibt: weniger Eigenleistung, längere Laufzeit, ein kleinerer erster Schritt. Manchmal ist auch Warten die bessere Wahl, und auch das sagen wir." },
        { f: "Gilt die Mappe auch für Leasing oder Förderkredite?", a: "Ja. Förderkredite laufen in der Regel über Ihre Hausbank, die Unterlagen sind weitgehend dieselben. Für Leasing kürzen wir die Mappe auf das, was dort gelesen wird." },
      ],
    },
  ],
  verwandt: ["foerdermittel", "finanzleitung-auf-zeit", "investorenunterlagen"],
  schluss: { h2: "Bringen Sie Ihr Vorhaben auf den Tisch.", text: "Im Erstgespräch genügen drei Angaben: wofür, wie viel, bis wann. Danach sagen wir Ihnen, was in Ihre Mappe gehört.", bild: "mappe" },
};
export default s;
