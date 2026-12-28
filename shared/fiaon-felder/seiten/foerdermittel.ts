import type { FeldSeite } from "../typen";

const GRW = "https://www.bundeswirtschaftsministerium.de/Redaktion/DE/Downloads/G/koordinierungsrahmen-der-grw-ab-januar-2026.pdf?__blob=publicationFile&v=1";
const s: FeldSeite = {
  slug: "foerdermittel",
  seo: {
    titel: "Fördermittel für Unternehmen prüfen — FIAON Global",
    beschreibung: "Fördermittel in Deutschland: welche Programme zu Ihrem Vorhaben passen, wann der Antrag gestellt sein muss und welche Nachweise danach nötig sind.",
  },
  held: {
    form: "spalte", bild: "halle", film: "halle", alt: "Helle, leere Fertigungshalle mit einer einzelnen neuen Maschine.", lage: "42% 50%",
    h1: "Erst der Antrag,", h1b: "dann der Auftrag.",
    lead: "Ein zu früh unterzeichneter Kaufvertrag kann den ganzen Zuschuss kosten. Wir prüfen, welche Programme zu Ihrem Vorhaben passen, und bringen die Schritte in die richtige Reihenfolge.",
    werkzeug: { titel: "Förder-Check", zeile: "Vorhaben, Bundesland, Größe, Stand" },
  },
  abschnitte: [
    {
      art: "text", ton: "tiefe", auge: "Die wichtigste Regel", h2: "Eine Unterschrift am falschen Tag.",
      absaetze: [
        "Ein Betrieb findet die richtige Maschine, der Händler hält das Angebot bis Freitag. Der Inhaber unterzeichnet. Am Montag erzählt ihm jemand von einem Zuschuss. Für diese Maschine ist es dann meist zu spät, und zwar unabhängig davon, wie gut das Vorhaben ist.",
        "Als Beginn gilt bei den meisten Programmen der erste verbindliche Vertrag, nicht die Lieferung und nicht die Rechnung. Planung, Bodengutachten und Genehmigungen dürfen Sie in der Regel vorher beauftragen.",
        "Einige Stellen verlangen nur den gestellten Antrag, andere den fertigen Bescheid. Diesen Unterschied klären wir zuerst.",
      ],
      seite: { titel: "Zählt das als Beginn?", punkte: ["Kaufvertrag über eine Maschine: ja", "Auftrag an einen Handwerker: ja", "Erster Spatenstich: ja", "Leasingvertrag: je nach Programm", "Angebot, Planung, Genehmigung: meist nein"] },
    },
    { art: "werkzeug", ton: "nacht", h2: "Was für Ihr Vorhaben offensteht.", lead: "Vier Angaben genügen für eine erste Auswahl, mit den Kosten sehen Sie bei festen Quoten auch den Betrag. Zu jedem Programm stehen der Grund und die amtliche Quelle dabei.", hinweis: "Stand Dezember 2026, geprüft an den Seiten der zuständigen Stellen. Für die Unternehmensgröße zählen neben den Beschäftigten auch Umsatz und Bilanzsumme. Die Auswahl ist nicht vollständig, Programme ändern sich. Den Bescheid über einen Antrag erteilt die zuständige Stelle.", klartext: "Der Förder-Check fragt nach Vorhaben, Bundesland, Unternehmensgröße und Stand. Die wichtigste Regel: Bei den meisten Programmen muss der Antrag vor dem ersten verbindlichen Vertrag gestellt sein. Bei den Energieprogrammen des BAFA muss sogar der Bescheid da sein, bevor Sie den Auftrag erteilen. Eine Ausnahme ist die steuerliche Forschungszulage, die auch für laufende und abgeschlossene Vorhaben beantragt werden kann." },
    {
      art: "fakten", ton: "papier", h2: "Was Bund und Länder zurzeit fördern.",
      punkte: [
        { wert: "25 %", label: "der Investition erhalten kleine Unternehmen beim Bund für effiziente Motoren, Pumpen, Ventilatoren und Druckluft, mittlere Unternehmen 20 %. Je Maßnahme sind mindestens 2.000 € nötig.", quelle: "BAFA, Energie- und Ressourceneffizienz, Modul 1, Stand Dezember 2026", url: "https://www.bafa.de/DE/Energie/Energieeffizienz/Energieeffizienz_und_Prozesswaerme/Modul1_Querschnittstechnologien/modul1_querschnittstechnologien_node.html" },
        { wert: "35 %", label: "beträgt die steuerliche Forschungszulage für kleine und mittlere Unternehmen auf Antrag, sonst 25 %. Der Antrag beim Finanzamt ist noch vier Jahre nach dem Wirtschaftsjahr möglich.", quelle: "Bescheinigungsstelle Forschungszulage, Stand Dezember 2026", url: "https://www.bescheinigung-forschungszulage.de/neu-hier" },
        { wert: "14 Länder", label: "vergeben Investitionszuschüsse aus der Gemeinschaftsaufgabe für die regionale Wirtschaft, viele davon nur in ausgewählten Regionen. Der Antrag muss vor Beginn der Arbeiten vorliegen.", quelle: "Koordinierungsrahmen der GRW ab Januar 2026", url: GRW },
        { wert: "Pause", label: "beim Zentralen Innovationsprogramm Mittelstand: Seit dem 7. Juli 2026 werden keine neuen Anträge angenommen, außer in laufenden Ausschreibungen mit Partnerländern. Die Wiederaufnahme ist für Anfang 2027 angestrebt.", quelle: "ZIM, Meldung vom 7. Juli 2026", url: "https://www.zim.de/ZIM/Redaktion/DE/Meldungen/2026/3/2026-07-07-befristeter-antragsstopp.html" },
      ],
    },
    {
      art: "lagen", ton: "tiefe", form: "paar", h2: "Für welche Vorhaben sich die Prüfung lohnt.",
      punkte: [
        { titel: "Neue Maschinen, größere Halle", text: "Entscheidend sind Standort und Unternehmensgröße. Dieselbe Investition kann auf der einen Seite einer Kreisgrenze gefördert werden und auf der anderen nicht.", bild: "rohbau" },
        { titel: "Alte Technik, hohe Stromrechnung", text: "Druckluft, Pumpen, Antriebe: Wer Bestand durch effiziente Anlagen ersetzt, findet beim Bund klare Quoten und klare technische Vorgaben.", bild: "leitungen" },
        { titel: "Eigene Entwicklung", text: "Auch ein Tischler, der eine neue Verbindung erprobt, kann forschen. Maßgeblich ist, ob das Ergebnis ungewiss war und der Aufwand dokumentiert ist.", bild: "werkstatt" },
        { titel: "Übernahme und Neuanfang", text: "Bei Gründung und Nachfolge geht es weniger um Zuschüsse als um Förderkredite. Der Weg dorthin führt über Ihre Hausbank.", bild: "schluessel" },
      ],
    },
    { art: "satz", ton: "nacht", text: "Fördermittel kommen mit Fristen, Nachweisen und einer Prüfung am Ende.", dazu: "Wenn Sie das vorher wissen, überrascht Sie später kein Brief der Förderstelle." },
    {
      art: "exponat", ton: "papier", form: "stapel", h2: "Was am Ende in Ihrem Ordner liegt.",
      lead: "Fünf Blätter begleiten ein Vorhaben von der ersten Prüfung bis zum letzten Nachweis.",
      vermerk: "Musterblätter mit erfundenem Betrieb: Tischlerei, 24 Mitarbeiter, neue Druckluftanlage und eine eigene Entwicklung.",
      punkte: [
        { titel: "Ergebnis der Prüfung", text: "Welche Programme passen, welche nicht, und woran es liegt. Auch ein Nein steht mit Begründung darin.", blatt: { titel: "Zwei Programme passen", unter: "Prüfung vom 11. Januar 2027", teile: [{ t: "tabelle", kopf: ["Programm", "Ergebnis"], z: [["Effiziente Druckluft, Modul 1", "passt"], ["Forschungszulage", "passt"], ["Förderkredit über die Hausbank", "möglich"], ["Regionaler Zuschuss", "scheidet aus"]] }, { t: "text", s: "Der regionale Zuschuss scheidet aus: Der Standort liegt außerhalb der Fördergebiete." }, { t: "zwischen", s: "Unser Rat" }, { t: "text", s: "Druckluft zuerst beantragen und den Auftrag erst nach dem Bescheid erteilen. Die Entwicklung läuft weiter, hier schadet der Beginn nicht." }] } },
        { titel: "Zeitplan mit Sperrzeit", text: "Der längste Balken zeigt die Wochen, in denen nichts unterzeichnet werden darf. Das Blatt hängt im Büro neben dem Kalender.", blatt: { titel: "Wann Sie unterzeichnen dürfen", unter: "Druckluftanlage, Januar bis Juni 2027", teile: [{ t: "plan", spalten: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun"], z: [["Angebote einholen", 1, 1], ["Antrag stellen", 2, 1], ["Nichts unterzeichnen", 1, 3], ["Bescheid", 3, 1], ["Auftrag, Einbau", 4, 2], ["Nachweis", 6, 1]] }, { t: "text", s: "Der Bescheid im März ist eine Annahme. Verschiebt er sich, verschieben sich Auftrag und Einbau mit." }] } },
        { titel: "Kostenplan", text: "Förderfähig ist selten alles. Der Plan trennt, was angesetzt werden darf, von dem, was Sie allein tragen.", blatt: { titel: "Was angesetzt werden darf", unter: "Druckluftanlage, Angebot 2 von 3", teile: [{ t: "tabelle", kopf: ["Position", "Betrag", "Ansatz"], z: [["Verdichter", "58.000 €", "ja"], ["Steuerung", "14.000 €", "ja"], ["Montage", "8.000 €", "ja"], ["Neuer Bodenbelag", "6.500 €", "nein"]] }, { t: "tabelle", z: [["Förderfähig", "80.000 €"], ["Quote, kleines Unternehmen", "25 %"], ["Zuschuss, rechnerisch", "20.000 €"], ["Eigener Anteil", "66.500 €"]] }] } },
        { titel: "Antrag", text: "Vorhaben, Nutzen, Kosten, Zeitplan, in der Sprache der Stelle, die ihn liest. Sie prüfen jede Angabe, bevor er hinausgeht.", blatt: { titel: "Vor dem Absenden geprüft", unter: "Fünf Angaben, auf die jede Stelle achtet", teile: [{ t: "haken", z: [["Größe des Unternehmens samt Beteiligungen", true], ["Vorhaben noch nicht begonnen", true], ["Drei Angebote liegen bei", true], ["Andere Förderungen angegeben", true], ["Vertretung nach Registerauszug", true]] }, { t: "text", s: "Alle Angaben stammen aus Unterlagen des Betriebs. Der Inhaber hat sie am 2. Februar einzeln bestätigt." }, { t: "stempel", s: "Vollständig" }] } },
        { titel: "Nachweis", text: "Nach dem Einbau will die Stelle wissen, wofür das Geld verwendet wurde. Der Ordner ist dann schon sortiert.", blatt: { titel: "Verwendung belegt", unter: "Abgabe im Juni 2027, vor Ablauf der Frist", teile: [{ t: "tabelle", kopf: ["Beleg", "Betrag", "Bezahlt"], z: [["Rechnung Verdichter", "58.000 €", "12. Mai"], ["Rechnung Steuerung", "14.000 €", "12. Mai"], ["Rechnung Montage", "8.000 €", "3. Juni"]] }, { t: "haken", z: [["Fotos der alten Anlage", true], ["Inbetriebnahme", true], ["Entsorgungsnachweis", true]] }, { t: "text", s: "Aufbewahren: alle Belege im Original, so lange der Bescheid es verlangt." }] } },
      ],
    },
    {
      art: "weg", ton: "nacht", form: "linie", h2: "Von der Prüfung bis zum Nachweis.", lead: "Zwischen dem ersten Angebot und der Auszahlung liegen meist mehrere Monate. Planen Sie die Finanzierung so, dass der Zuschuss am Schluss kommt.",
      schritte: [
        { titel: "Prüfen", zeit: "Zwei Wochen", text: "Vorhaben, Standort, Größe und bereits erhaltene Förderungen. Danach steht fest, was passt." },
        { titel: "Beantragen", zeit: "Zwei bis vier Wochen", text: "Angebote, Kostenplan und Beschreibung. Sie bestätigen die Angaben und reichen ein." },
        { titel: "Abwarten", zeit: "Dauer legt die Stelle fest", text: "In dieser Zeit bereiten wir Antworten auf Rückfragen vor und achten darauf, dass kein Vertrag zu früh zustande kommt." },
        { titel: "Umsetzen", zeit: "Nach Ihrem Plan", text: "Jetzt dürfen Aufträge hinaus. Änderungen am Vorhaben melden wir, bevor sie geschehen." },
        { titel: "Nachweisen", zeit: "Nach dem Abschluss", text: "Rechnungen, Zahlungen, Fotos. Erst danach fließt der Zuschuss in den meisten Programmen." },
      ],
    },
    {
      art: "vergleich", ton: "tiefe", h2: "Drei Arten von Förderung.", lead: "Sie unterscheiden sich darin, wann das Geld kommt und ob Sie es zurückzahlen.",
      kopf: ["", "Zuschuss", "Förderkredit", "Forschungszulage"],
      zeilen: [
        ["Zurückzahlen", "Nein, wenn alle Auflagen erfüllt sind", "Ja, mit langer Laufzeit", "Nein"],
        ["Antrag bei", "Bund, Land oder deren Förderstelle", "Ihrer Hausbank", "Bescheinigungsstelle, dann Finanzamt"],
        ["Zeitpunkt", "Vor dem ersten Vertrag", "Vor Beginn des Vorhabens", "Auch danach möglich"],
        ["Geld kommt", "Meist nach dem Nachweis", "Mit dem Abruf", "Mit der Steuerveranlagung"],
        ["Passt zu", "Investition, Energie, Standort", "Größeren Vorhaben, Übernahmen", "Eigener Entwicklung"],
      ],
    },
    { art: "bildband", bild: "tisch", film: "tisch", lage: "68% 50%", alt: "Leeres Blatt und Stift auf einer dunklen Tischplatte, darüber wandert der Schatten eines Fensters.", satz: "Das Angebot ist da. Lassen Sie den Stift noch liegen.", zeile: "Den richtigen Tag für die Unterschrift nennt Ihr Zeitplan." },
    {
      art: "beispiel", ton: "papier", h2: "Was bei einer Tischlerei zusammenkommt.", lead: "Eine neue Druckluftanlage und eine selbst entwickelte Verbindung für Schallschutztüren. Bei der Anlage muss der Bescheid vor dem Auftrag da sein, bei der Entwicklung nicht.",
      zahlen: [{ wert: "20.000 €", label: "Zuschuss für die Druckluft: 25 % von 80.000 € förderfähigen Kosten" }, { wert: "50.400 €", label: "Forschungszulage: 35 % von 144.000 €, also 120.000 € Personalkosten und pauschal 20 % Gemeinkosten" }, { wert: "70.400 €", label: "zusammen, bei Kosten von 200.000 €" }],
      text: ["Der Auftrag für die Druckluft ging erst nach dem Bescheid hinaus. Die Entwicklung lief schon seit Januar, und das schadet bei der Forschungszulage nicht."],
      vermerk: "Rechenbeispiel mit erfundenem Betrieb nach den Quoten von Dezember 2026. Es setzt voraus, dass beide Stellen die Kosten anerkennen und das kleine Unternehmen die höhere Forschungszulage beantragt.",
    },
    {
      art: "rollen", ton: "nacht", h2: "Wir schreiben, Sie prüfen und unterzeichnen.", partner: "Ihr Steuerberater",
      aufgaben: [["Vorhaben und Zeitwunsch beschreiben", "sie"], ["Programme suchen und Bedingungen prüfen", "fiaon"], ["Unternehmensgröße mit Beteiligungen ermitteln", "fiaon"], ["Zahlen und Personalkosten bestätigen", "partner"], ["Kostenplan und Beschreibung verfassen", "fiaon"], ["Angaben prüfen und Antrag unterzeichnen", "sie"], ["Antworten auf Rückfragen der Förderstelle vorbereiten", "fiaon"], ["Forschungszulage in der Steuererklärung ansetzen", "partner"], ["Fristen und Nachweise überwachen", "fiaon"]],
    },
    {
      art: "umfang", h2: "Was Prüfung und Antrag umfassen.",
      text: "Der Umfang steht vorher fest und hängt nicht vom Bescheid ab. Passt kein Programm, endet die Arbeit nach der Prüfung.",
      stufen: [{ name: "Prüfung", text: "Passende Programme mit Bedingungen, Fristen, rechnerischer Höhe und einer klaren Reihenfolge." }, { name: "Antrag", text: "Je Programm: Kostenplan, Beschreibung, Unterlagen, Rückfragen der Stelle und die Liste für den Nachweis." }],
      enthalten: ["Prüfung von Bund, Land und Region", "Schriftliches Ergebnis mit Quellen", "Zeitplan mit Sperrzeit", "Abgleich mit bereits erhaltenen Förderungen", "Ein Gespräch zum Ergebnis"],
      nicht: ["Die Bewilligung des Antrags", "Steuererklärung und Bilanz, dafür Ihr Steuerberater", "Technische Gutachten und Energieaudits", "Förderprogramme außerhalb Deutschlands"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Was Sie vor dem Antrag wissen sollten.",
      punkte: [
        { titel: "Falsche Angaben sind strafbar", text: "Subventionsbetrug beginnt bei leichtfertig unrichtigen Angaben (§ 264 Strafgesetzbuch). Deshalb schreiben wir nur, was belegt ist, und Sie bestätigen jede Zahl." },
        { titel: "Auf viele Zuschüsse besteht kein Anspruch", text: "Mittel können ausgeschöpft sein, Programme können pausieren. Ihr Vorhaben sollte sich deshalb auch ohne Förderung rechnen." },
        { titel: "Nicht alles lässt sich verbinden", text: "Für dieselben Kosten gibt es selten zwei Förderungen. Wir prüfen, welche Kombination zulässig ist und welche allein mehr bringt." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Fragen zu Fördermitteln.",
      fragen: [
        { f: "Ich habe schon unterzeichnet. Ist alles verloren?", a: "Für die meisten Zuschüsse zu genau diesem Vertrag: ja. Offen bleibt die Forschungszulage, wenn eigene Entwicklung enthalten ist. Und ein zweiter, klar getrennter Abschnitt des Vorhabens kann eigene Anträge erlauben." },
        { f: "Was ist ein kleines Unternehmen im Sinn der Förderung?", a: "Weniger als fünfzig Beschäftigte und höchstens zehn Millionen Euro Jahresumsatz oder Bilanzsumme. Beteiligungen werden mitgezählt; das wird leicht übersehen und kann den Antrag zu Fall bringen." },
        { f: "Wann kommt das Geld?", a: "Beim Zuschuss in der Regel nach Abschluss und Nachweis. Sie finanzieren also vor. Wie das ohne Engpass geht, rechnen wir im Zeitplan mit." },
        { f: "Gibt es auch Förderung in Österreich oder der Schweiz?", a: "Ja, aber nach eigenen Regeln. Unsere Leistung umfasst Programme für Standorte in Deutschland. Für andere Länder nennen wir Ihnen die zuständige öffentliche Stelle." },
        { f: "Können wir den Antrag selbst stellen?", a: "Ja, jederzeit. Sie können nur die Prüfung beauftragen und danach allein einreichen. Das Ergebnis ist so geschrieben, dass das möglich ist." },
      ],
    },
  ],
  verwandt: ["firmenfinanzierung", "ki-im-unternehmen", "standortbestimmung"],
  schluss: { h2: "Bevor Sie unterzeichnen: ein Gespräch.", text: "Nennen Sie uns Vorhaben, Standort und den Tag, an dem der Auftrag hinausgehen soll. Im Erstgespräch sagen wir Ihnen, ob sich eine Prüfung lohnt.", bild: "halle" },
};
export default s;
