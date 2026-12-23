import type { FeldSeite } from "../typen";
import { hon } from "../honorare";

const s: FeldSeite = {
  slug: "kosten-check",
  seo: {
    titel: "Laufende Kosten im Betrieb prüfen lassen — FIAON Global",
    beschreibung: "Energie, Telefon, Versicherungen, Zahlungsgebühren und Software: Wir lesen Ihre Verträge und Rechnungen und zeigen, wo eine Änderung möglich ist.",
  },
  held: {
    form: "spalte", bild: "leitungen", film: "leitungen", alt: "Rohrleitungen und Ventile in einem Technikraum.",
    h1: "Kosten, die niemand", h1b: "mehr ansieht.",
    lead: "Strom, Telefon, Policen, Kartengebühren, Software: Vieles läuft weiter, weil es einmal lief. Wir lesen jede Rechnung und legen Ihnen vor, was bleiben kann und was nicht.",
    werkzeug: { titel: "Kostenblöcke einstellen", zeile: "Fünf Regler, eine Reihenfolge" },
  },
  abschnitte: [
    {
      art: "lagen", ton: "tiefe", form: "streifen", h2: "Kosten wachsen dort, wo niemand zuständig ist.",
      lead: "Ein neuer Lieferant wird verhandelt. Ein laufender Vertrag wird abgebucht. Vier Stellen, an denen sich über die Jahre etwas ansammelt.",
      punkte: [
        { titel: "Nach dem Umzug", text: "Der alte Anschluss läuft weiter, der neue Zähler hängt in der Grundversorgung, und beide Rechnungen gehen an verschiedene Personen.", bild: "eingang" },
        { titel: "Nach dem Wachstum", text: "Aus einem Standort werden drei. Jeder hat seinen eigenen Vertrag für Telefon, Kasse und Wartung, keiner kennt die Bedingungen des anderen.", bild: "halle" },
        { titel: "Nach dem Ausscheiden", text: "Wer das Unternehmen verlässt, nimmt sein Wissen mit. Zugang, Telefonnummer und Lizenz bleiben und werden monatlich berechnet.", bild: "loft" },
        { titel: "Nach dem Schaden", text: "Eine Police kam dazu, dann noch eine. Heute decken zwei Verträge dasselbe Risiko, und ein anderes deckt keiner.", bild: "etage" },
      ],
    },
    {
      art: "werkzeug", ton: "nacht", h2: "Wo wir zuerst hinsehen würden.",
      lead: "Stellen Sie Ihre Jahreskosten ungefähr ein und sagen Sie, wie lange der letzte Vergleich zurückliegt. Die Leitungen zeigen, wo das meiste Geld fließt.",
      hinweis: "Die Reihenfolge ergibt sich aus Betrag und Alter des Vertrags. Der angenommene Unterschied ist Ihre eigene Annahme, kein Ergebnis und keine Aussage über Ihren Betrieb. Es werden keine Angaben gesendet.",
      klartext: "Das Werkzeug fragt fünf Kostenblöcke ab: Energie, Telefon und Internet, Versicherungen, Zahlungsgebühren, Software und Wartung. Aus dem Jahresbetrag und dem Zeitpunkt des letzten Vergleichs entsteht eine Reihenfolge, in der sich die Durchsicht lohnt.",
    },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "Aus einem Ordner Rechnungen werden vier Blätter.",
      lead: "Mehr braucht es nicht, um zu handeln: eine Liste, eine Beurteilung, ein Kalender und die passenden Schreiben.",
      vermerk: "Musterblätter mit erfundenen Angaben.",
      punkte: [
        { titel: "Die Vertragsliste", text: "Jeder laufende Vertrag mit Betrag, Laufzeit und Zweck. Oft gibt es sie danach zum ersten Mal.", blatt: { titel: "Alle laufenden Verträge", unter: "Musterbäckerei, drei Filialen", teile: [{ t: "tabelle", kopf: ["Vertrag", "im Jahr", "endet"], z: [["Strom, drei Zähler", "64.000 €", "12/2027"], ["Versicherungen, sieben Policen", "18.600 €", "01/2027"], ["Kartenzahlung, fünf Geräte", "14.300 €", "offen"], ["Software, Wartung, dreizehn", "7.200 €", "monatlich"], ["Telefon, neun Anschlüsse", "5.900 €", "monatlich"]] }, { t: "zahl", w: "110.000 €", l: "laufende Kosten in den geprüften Blöcken" }] } },
        { titel: "Die Beurteilung", text: "Grün bleibt, Gelb wird verhandelt, Rot fällt weg. Zu jeder Farbe steht die Begründung.", blatt: { titel: "Was bleiben kann", unter: "Beurteilung je Vertrag", teile: [{ t: "ampel", z: [["Strom, Hauptbetrieb", "gruen"], ["Betriebshaftpflicht", "gruen"], ["Kartengeräte, Konditionen", "gelb"], ["Zwei Anschlüsse ohne Nutzer", "rot"], ["Wartung für verkauften Ofen", "rot"], ["Zweite Elektronikpolice", "rot"]] }, { t: "text", s: "Der Stromvertrag ist gut verhandelt und bleibt unverändert. Auch das ist ein Ergebnis." }] } },
        { titel: "Der Fristenkalender", text: "Wann welcher Vertrag sich ändern lässt. Danach verlängert sich keiner mehr unbemerkt.", blatt: { titel: "Wann sich etwas ändern lässt", unter: "Die nächsten zwölf Monate", teile: [{ t: "plan", spalten: ["Q1", "Q2", "Q3", "Q4"], z: [["Telefon", 1, 1], ["Kartengeräte", 1, 2], ["Policen", 3, 1], ["Wartung", 2, 1], ["Strom", 4, 1]] }, { t: "liste", z: ["Telefon: monatlich kündbar seit März", "Policen: Hauptfälligkeit im Januar, Frist im Herbst", "Strom: neue Ausschreibung im vierten Quartal"] }] } },
        { titel: "Die Schreiben", text: "Fertige Vorlagen an die Anbieter. Sie lesen, unterzeichnen und versenden.", blatt: { titel: "Bereit zur Unterschrift", unter: "Sechs Schreiben an fünf Anbieter", teile: [{ t: "haken", z: [["Anfrage neuer Konditionen, Kartengeräte", true], ["Kündigung, zwei Telefonanschlüsse", true], ["Kündigung, Wartungsvertrag Ofen", true], ["Auskunft zur doppelten Police, über den Makler", true], ["Abmeldung von drei Software-Zugängen", false]] }, { t: "text", s: "Jedes Schreiben nennt Vertragsnummer, Frist und die gewünschte Bestätigung." }, { t: "stempel", s: "Zur Freigabe" }] } },
      ],
    },
    {
      art: "fakten", ton: "nacht", h2: "Drei Regeln, die laufende Verträge öffnen.",
      punkte: [
        { wert: "Ein Monat", label: "Frist genügt bei Telefon- und Internetverträgen, sobald die erste Laufzeit vorbei ist und der Vertrag stillschweigend weiterläuft.", quelle: "§ 56 Abs. 3 Telekommunikationsgesetz, Stand Dezember 2026", url: "https://www.gesetze-im-internet.de/tkg_2021/__56.html" },
        { wert: "Drei Jahre", label: "Länger bindet eine Versicherung den Betrieb in der Regel nicht. Zum Ende des dritten und jedes folgenden Jahres ist sie kündbar, drei Monate vorher. Für Großrisiken kann der Vertrag anderes vorsehen.", quelle: "§ 11 Abs. 4 Versicherungsvertragsgesetz, Stand Dezember 2026", url: "https://www.gesetze-im-internet.de/vvg_2008/__11.html" },
        { wert: "0,3 %", label: "vom Umsatz dürfen Banken untereinander bei Kreditkarten von Verbrauchern höchstens berechnen, bei Debitkarten 0,2 %. Den Rest der Gebühr legt Ihr Anbieter fest.", quelle: "EU-Verordnung 2015/751, Zusammenfassung auf EUR-Lex", url: "https://eur-lex.europa.eu/summary/DE/24040603_1" },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "leiter", h2: "Ein Karton hinein, eine Reihenfolge heraus.",
      schritte: [
        { titel: "Übergeben", zeit: "Zu Beginn", text: "Sie schicken uns die Rechnungen der letzten zwölf Monate, so wie sie sind. Sortieren gehört zu unserer Arbeit." },
        { titel: "Zuordnen", zeit: "In der ersten Woche", text: "Jede Rechnung bekommt ihren Vertrag, jeder Vertrag einen Zweck und eine Person im Haus. Was sich nicht zuordnen lässt, fällt hier bereits auf." },
        { titel: "Vergleichen", zeit: "In der zweiten Woche", text: "Wir stellen Ihre Bedingungen denen gegenüber, die Anbieter einem Betrieb Ihrer Größe heute schriftlich nennen. Policen sieht sich ein zugelassener Makler an." },
        { titel: "Vorlegen", zeit: "Zum Abschluss", text: "Eine Stunde, vier Blätter, eine Reihenfolge. Sie sagen zu jedem Punkt Ja oder Nein, und nur Ihr Ja löst etwas aus." },
      ],
    },
    {
      art: "beispiel", ton: "papier", h2: "Eine Bäckerei, drei Filialen, ein vergessener Ofen.",
      lead: "Der Ofen war verkauft, sein Wartungsvertrag nicht. Dazu kamen zwei Anschlüsse ohne Telefon, drei Kartengeräte aus einer geschlossenen Filiale und eine doppelte Police.",
      zahlen: [{ wert: "110.000 €", label: "laufende Kosten in fünf Blöcken, siebenunddreißig Verträge" }, { wert: "4", label: "Verträge ohne jeden Nutzen für den Betrieb" }, { wert: "9.840 €", label: "im Jahr entfallen mit diesen vier Verträgen" }],
      text: ["Der größte Posten, der Strom, blieb unverändert: Der Vertrag war gut verhandelt."],
      vermerk: "Rechenbeispiel mit erfundener Firma: Wartung 4.720 €, Police 2.300 €, Kartengeräte 1.680 €, Anschlüsse 1.140 €. Ein anderer Betrieb ergibt ein anderes Bild, auch eines ohne Änderung.",
    },
    {
      art: "vergleich", ton: "nacht", h2: "Fünf Blöcke, fünf verschiedene Fragen.",
      kopf: ["Kostenblock", "Was wir lesen", "Worauf wir achten", "Wer danach handelt"],
      zeilen: [
        ["Energie", "Jahresabrechnung, Zähler, Laufzeit", "Grundversorgung nach Umzug oder Vertragsende", "Sie, mit unserer Gegenüberstellung"],
        ["Telefon und Internet", "Einzelposten je Anschluss", "Anschlüsse und Karten ohne Nutzer", "Sie, mit fertigem Schreiben"],
        ["Versicherungen", "Policen, Summen, Selbstbehalt", "Doppelter Schutz und offene Lücken", "Ein zugelassener Makler"],
        ["Zahlungsgebühren", "Abrechnung je Kartenart und Gerät", "Grundgebühren, Mindestumsätze, alte Geräte", "Sie, mit unserer Anfrage an den Anbieter"],
        ["Software und Wartung", "Lizenzen, Zugänge, Prüfintervalle", "Zugänge früherer Mitarbeiter, verkaufte Anlagen", "Sie oder Ihr Systembetreuer"],
      ],
    },
    { art: "bildband", bild: "leitungen", film: "leitungen", alt: "Ventile und Leitungen in warmem Licht.", lage: "30% 60%", satz: "Manches Ventil steht nur offen, weil es nie jemand zugedreht hat.", zeile: "Deshalb beginnt die Durchsicht bei der Frage, wozu ein Vertrag heute noch dient." },
    {
      art: "rollen", ton: "tiefe", h2: "Ihr Aufwand: ein Karton und eine Stunde.", partner: "Zugelassener Makler",
      aufgaben: [["Rechnungen der letzten zwölf Monate übergeben", "sie"], ["Rechnungen den Verträgen zuordnen", "fiaon"], ["Vertragsliste mit Laufzeiten anlegen", "fiaon"], ["Vergleichsangebote für Energie, Telefon und Kartenzahlung einholen", "fiaon"], ["Policen auf Lücken und Doppelungen durchsehen", "partner"], ["Beurteilung je Vertrag begründen", "fiaon"], ["Schreiben an die Anbieter vorbereiten", "fiaon"], ["Zu jedem Vertrag Ja oder Nein sagen", "sie"], ["Fristen für die nächsten zwölf Monate eintragen", "fiaon"]],
    },
    {
      art: "honorar", h2: "Ein Honorar, unabhängig vom Fund.", betrag: hon("kosten"), einheit: "einmalig, für alle fünf Kostenblöcke",
      satz: "Wir arbeiten ohne Anteil an der Ersparnis. So können wir einen guten Vertrag gut nennen und müssen nichts finden, was nicht da ist.",
      enthalten: ["Durchsicht der Rechnungen aus zwölf Monaten", "Vertragsliste, Beurteilung und Fristenkalender", "Vorlagen für die Schreiben an Ihre Anbieter", "Ein Gespräch, in dem wir jeden Punkt durchgehen"],
      nicht: ["Vermittlung von Versicherungen, dafür ein zugelassener Makler", "Technische Umbauten, etwa an Heizung oder Zählern", "Verhandlungen über Löhne, Miete oder Wareneinkauf"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Was wir vorher klarstellen.",
      punkte: [
        { titel: "Kein Betrag im Voraus", text: "Vor der Durchsicht kennt niemand das Ergebnis. Wir nennen deshalb keine Summe, solange wir Ihre Rechnungen nicht gelesen haben." },
        { titel: "Schutz geht vor", text: "Eine Police fällt nur weg, wenn ihr Risiko an anderer Stelle gedeckt ist. Das bestätigt der Makler schriftlich, bevor Sie kündigen." },
        { titel: "Ihre Anbieter bleiben Ihre", text: "Wir handeln nicht hinter Ihrem Rücken. Jede Anfrage geht mit Ihrem Wissen und unter Ihrem Namen hinaus." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Häufige Fragen.",
      fragen: [
        { f: "Muss ich die Rechnungen vorher ordnen?", a: "Nein. Ein Karton, ein Ordner oder der Zugang zu Ihrem Belegarchiv genügt. Fehlt etwas, nennen wir Ihnen die Lücke und den Anbieter, der ein Doppel schickt." },
        { f: "Erhalten Sie Geld von den Anbietern, die Sie nennen?", a: "Nein. Wir werden für die Durchsicht bezahlt und von niemandem sonst. Der Makler rechnet mit den Versicherern nach seinen eigenen Regeln ab und legt das offen." },
        { f: "Lohnt sich das für einen kleinen Betrieb?", a: "Liegen Ihre laufenden Kosten in den fünf Blöcken zusammen im niedrigen fünfstelligen Bereich, sprechen wir vorher darüber, ob der Aufwand im Verhältnis steht. Oft genügt dann eine Liste, die Sie selbst führen." },
        { f: "Was ist mit Personal, Miete und Material?", a: "Diese Kosten hängen an der Art, wie Ihr Unternehmen arbeitet. Sie gehören in eine Standortbestimmung, nicht in eine Durchsicht von Verträgen." },
        { f: "Wie oft sollte man das wiederholen?", a: "Mit dem Fristenkalender meist nicht als Ganzes. Sie sehen jeden Vertrag rechtzeitig vor seiner Verlängerung und nehmen sich dann nur diesen einen vor." },
      ],
    },
  ],
  verwandt: ["finanzleitung-auf-zeit", "standortbestimmung", "ki-im-unternehmen"],
  schluss: { h2: "Ein Karton Rechnungen genügt für den Anfang.", text: "Sagen Sie uns, welche Verträge Sie am längsten nicht gelesen haben. Dort fangen wir an.", bild: "leitungen" },
};
export default s;
