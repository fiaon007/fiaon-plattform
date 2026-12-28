import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "kosten-check",
  seo: {
    titel: "Laufende Kosten im Betrieb prüfen lassen — FIAON Global",
    beschreibung: "Energie, Telefon, Versicherungen, Zahlungsgebühren und Software: Wir lesen Ihre Verträge und Rechnungen und zeigen, wo eine Änderung möglich ist.",
  },
  held: {
    form: "spalte", bild: "belege", film: "belege", lage: "70% 50%", alt: "Hoher Stapel Belege in einer Ablage auf einem dunklen Schreibtisch, daneben eine Lesebrille.",
    h1: "Kosten, die niemand", h1b: "mehr ansieht.",
    lead: "Strom, Telefon, Policen, Kartengebühren, Software: Vieles läuft weiter, weil es einmal lief. Wir lesen jede Rechnung und legen Ihnen vor, was bleiben kann und was nicht.",
    werkzeug: { titel: "Kostenblöcke einstellen", zeile: "Sehen, womit wir beginnen würden" },
  },
  abschnitte: [
    {
      art: "lagen", ton: "tiefe", form: "streifen", auge: "Die Ursache", h2: "Kosten wachsen dort, wo niemand zuständig ist.",
      lead: "Mit einem neuen Lieferanten wird verhandelt, ein laufender Vertrag wird nur noch abgebucht. An vier Stellen sammelt sich so über die Jahre etwas an.",
      punkte: [
        { titel: "Nach dem Umzug", text: "Der alte Anschluss läuft weiter, der neue Zähler hängt in der Grundversorgung, und beide Rechnungen gehen an verschiedene Personen.", bild: "eingang" },
        { titel: "Nach dem Wachstum", text: "Aus einem Standort werden drei. Jeder hat seinen eigenen Vertrag für Telefon, Kasse und Wartung, keiner kennt die Bedingungen des anderen.", bild: "eckladen" },
        { titel: "Nach dem Ausscheiden", text: "Wer das Unternehmen verlässt, nimmt sein Wissen mit. Zugang, Telefonnummer und Lizenz bleiben und werden monatlich berechnet.", bild: "platz" },
        { titel: "Nach dem Schaden", text: "Eine Police kam dazu, dann noch eine. Heute decken zwei Verträge dasselbe Risiko, und ein anderes deckt keiner.", bild: "archiv" },
      ],
    },
    {
      art: "werkzeug", ton: "nacht", h2: "Wo wir zuerst hinsehen würden.",
      lead: "Stellen Sie Ihre Jahreskosten ungefähr ein und sagen Sie, wie lange der letzte Vergleich zurückliegt. Die Leitungen zeigen, wo das meiste Geld fließt, die Liste darunter, womit wir beginnen würden.",
      hinweis: "Die Reihenfolge ergibt sich aus dem Betrag und dem Abstand zum letzten Vergleich. Der Unterschied zu neuen Angeboten ist Ihre eigene Annahme, kein Ergebnis und keine Aussage über Ihren Betrieb. Es werden keine Angaben gesendet.",
      klartext: "Das Werkzeug fragt fünf Kostenblöcke ab: Energie, Telefon und Internet, Versicherungen, Zahlungsgebühren, Software und Wartung. Aus dem Jahresbetrag und dem Zeitpunkt des letzten Vergleichs entsteht eine Reihenfolge, in der sich die Durchsicht lohnt.",
    },
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "Was wir Ihnen am Ende vorlegen.",
      lead: "Mehr braucht es nicht, um zu handeln: eine Liste, eine Beurteilung, einen Kalender und die passenden Schreiben.",
      vermerk: "Musterblätter mit erfundenen Angaben.",
      punkte: [
        { titel: "Die Vertragsliste", text: "Jeder laufende Vertrag mit Betrag und Laufzeit, alles auf einer Seite.", blatt: { titel: "Alle laufenden Verträge", unter: "Musterbäckerei, drei Filialen", teile: [{ t: "tabelle", kopf: ["Vertrag", "im Jahr", "endet"], z: [["Strom, drei Zähler", "64.000 €", "12/2027"], ["Versicherungen, sieben Policen", "18.600 €", "01/2028"], ["Kartenzahlung, sieben Geräte", "14.300 €", "offen"], ["Software, Wartung, dreizehn", "7.200 €", "monatlich"], ["Telefon, neun Anschlüsse", "5.900 €", "monatlich"]] }, { t: "zahl", w: "110.000 €", l: "laufende Kosten in den geprüften Blöcken" }] } },
        { titel: "Die Beurteilung", text: "Grün bleibt, Gelb wird verhandelt, Rot fällt weg. Zu jeder Farbe steht die Begründung.", blatt: { titel: "Was bleibt, was wegfällt", unter: "Beurteilung je Vertrag", teile: [{ t: "ampel", z: [["Strom, Hauptbetrieb", "gruen"], ["Kartengeräte, Konditionen", "gelb"], ["Drei Kartengeräte ohne Filiale", "rot"], ["Zwei Anschlüsse ohne Nutzer", "rot"], ["Wartung für verkauften Ofen", "rot"], ["Zweite Elektronikpolice", "rot"]] }, { t: "text", s: "Der Stromvertrag ist gut verhandelt und bleibt unverändert. Auch das ist ein Ergebnis." }] } },
        { titel: "Der Fristenkalender", text: "Wann welcher Vertrag sich ändern lässt. Danach verlängert sich keiner mehr unbemerkt.", blatt: { titel: "Wann sich etwas ändern lässt", unter: "Die nächsten zwölf Monate", teile: [{ t: "plan", spalten: ["Q1", "Q2", "Q3", "Q4"], z: [["Telefon", 1, 1], ["Kartengeräte", 1, 2], ["Policen", 3, 1], ["Wartung", 2, 1], ["Strom", 4, 1]] }, { t: "liste", z: ["Telefon: monatlich kündbar seit März", "Policen: Hauptfälligkeit im Januar, Frist im Herbst", "Strom: neue Ausschreibung im vierten Quartal"] }] } },
        { titel: "Die Schreiben", text: "Fertige Vorlagen an die Anbieter. Sie lesen, unterzeichnen und versenden.", blatt: { titel: "Bereit zur Unterschrift", unter: "Fünf Schreiben an fünf Anbieter", teile: [{ t: "haken", z: [["Kartengeräte: drei kündigen, vier neu verhandeln", true], ["Kündigung, zwei Telefonanschlüsse", true], ["Kündigung, Wartungsvertrag Ofen", true], ["Auskunft zur doppelten Police, über den Makler", true], ["Anfrage zum Stromvertrag, im vierten Quartal", false]] }, { t: "text", s: "Jedes Schreiben nennt Vertragsnummer, Frist und die gewünschte Bestätigung." }, { t: "stempel", s: "Zur Freigabe" }] } },
      ],
    },
    {
      art: "fakten", ton: "nacht", h2: "Was zu Fristen und Gebühren im Gesetz steht.",
      punkte: [
        { wert: "Ein Monat", label: "Frist genügt bei Telefon- und Internetverträgen, sobald die erste Laufzeit vorbei ist und der Vertrag stillschweigend weiterläuft.", quelle: "§ 56 Abs. 3 Telekommunikationsgesetz, Stand Dezember 2026", url: "https://www.gesetze-im-internet.de/tkg_2021/__56.html" },
        { wert: "Drei Jahre", label: "Länger bindet eine Versicherung den Betrieb in der Regel nicht. Zum Ende des dritten und jedes folgenden Jahres ist sie kündbar, drei Monate vorher. Für Großrisiken kann der Vertrag anderes vorsehen.", quelle: "§ 11 Abs. 4 Versicherungsvertragsgesetz, Stand Dezember 2026", url: "https://www.gesetze-im-internet.de/vvg_2008/__11.html" },
        { wert: "0,3 %", label: "vom Umsatz dürfen Banken untereinander bei Kreditkarten von Verbrauchern höchstens berechnen, bei Debitkarten 0,2 %. Den Rest der Gebühr legt Ihr Anbieter fest.", quelle: "EU-Verordnung 2015/751, Zusammenfassung auf EUR\u2011Lex", url: "https://eur-lex.europa.eu/summary/DE/24040603_1" },
      ],
    },
    {
      art: "weg", ton: "tiefe", form: "leiter", h2: "Vom Stapel zur Entscheidung.",
      schritte: [
        { titel: "Übergeben", zeit: "Zu Beginn", text: "Sie schicken uns die Rechnungen der letzten zwölf Monate, so wie sie sind. Sortieren gehört zu unserer Arbeit." },
        { titel: "Zuordnen", zeit: "In der ersten Woche", text: "Jede Rechnung bekommt ihren Vertrag, jeder Vertrag einen Zweck und eine Person im Haus. Was sich nicht zuordnen lässt, fällt hier bereits auf." },
        { titel: "Vergleichen", zeit: "In der zweiten Woche", text: "Wir stellen Ihre Bedingungen denen gegenüber, die Anbieter einem Betrieb Ihrer Größe heute schriftlich nennen. Policen sieht sich ein zugelassener Makler an." },
        { titel: "Vorlegen", zeit: "Zum Abschluss", text: "In einer Stunde gehen wir die vier Blätter mit Ihnen durch. Sie sagen zu jedem Punkt Ja oder Nein, und nur Ihr Ja löst etwas aus." },
      ],
    },
    {
      art: "beispiel", ton: "papier", h2: "Der Ofen war weg, der Vertrag lief weiter.",
      lead: "Eine Bäckerei mit drei Filialen zahlte weiter für die Wartung eines Ofens, der längst verkauft war. Dazu kamen zwei Anschlüsse ohne Telefon, drei Kartengeräte aus einer geschlossenen Filiale und eine doppelte Police.",
      zahlen: [{ wert: "110.000 €", label: "laufende Kosten in fünf Blöcken, neununddreißig Verträge" }, { wert: "7", label: "Verträge ohne jeden Nutzen für den Betrieb" }, { wert: "9.840 €", label: "im Jahr entfallen mit diesen sieben Verträgen" }],
      text: ["Der größte Posten, der Strom, blieb unverändert: Der Vertrag war gut verhandelt."],
      vermerk: "Rechenbeispiel mit erfundener Firma. Jedes Gerät und jeder Anschluss zählt als eigener Vertrag. Es entfallen 4.720 € für die Wartung, 2.300 € für die Police, 1.680 € für die Kartengeräte und 1.140 € für die Anschlüsse. Bei einem anderen Betrieb sieht das Ergebnis anders aus, manchmal bleibt auch alles, wie es ist.",
    },
    {
      art: "vergleich", ton: "tiefe", auge: "Im Einzelnen", h2: "Worauf wir bei jedem Vertrag achten.",
      kopf: ["Kostenblock", "Was wir lesen", "Was wir suchen", "Wer danach handelt"],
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
      art: "umfang", h2: "Wir verdienen nicht an Ihrer Ersparnis.",
      text: "Unser Honorar vereinbaren wir vorher. Es hängt nicht davon ab, was wir finden. So können wir einen guten Vertrag auch gut nennen.",
      enthalten: ["Durchsicht der Rechnungen aus zwölf Monaten", "Vergleichsangebote für Energie, Telefon und Kartenzahlung", "Vertragsliste, Beurteilung und Fristenkalender", "Vorlagen für die Schreiben an Ihre Anbieter", "Ein Gespräch, in dem wir jeden Punkt durchgehen"],
      nicht: ["Vermittlung von Versicherungen, dafür ein zugelassener Makler", "Technische Umbauten, etwa an Heizung oder Zählern", "Verhandlungen über Löhne, Miete oder Wareneinkauf"],
    },
    {
      art: "grenzen", ton: "nacht", h2: "Was wir vorher klarstellen.",
      punkte: [
        { titel: "Keine Summe vor der Durchsicht", text: "Was sich einsparen lässt, weiß vorher niemand. Eine Zahl nennen wir erst, wenn wir Ihre Rechnungen gelesen haben." },
        { titel: "Schutz geht vor", text: "Eine Police fällt nur weg, wenn ihr Risiko an anderer Stelle gedeckt ist. Das bestätigt der Makler schriftlich, bevor Sie kündigen." },
        { titel: "Ihre Anbieter bleiben Ihre", text: "Wir handeln nicht hinter Ihrem Rücken. Jede Anfrage geht mit Ihrem Wissen und unter Ihrem Namen hinaus." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Fragen vor der Durchsicht.",
      fragen: [
        { f: "Muss ich die Rechnungen vorher ordnen?", a: "Nein. Ein Karton, ein Ordner oder der Zugang zu Ihrem Belegarchiv genügt. Fehlt etwas, nennen wir Ihnen die Lücke und den Anbieter, der ein Doppel schickt." },
        { f: "Erhalten Sie Geld von den Anbietern, die Sie nennen?", a: "Nein. Wir werden von Ihnen bezahlt und von niemandem sonst. Der Makler rechnet mit den Versicherern nach seinen eigenen Regeln ab und legt das offen." },
        { f: "Lohnt sich das für einen kleinen Betrieb?", a: "Liegen Ihre laufenden Kosten in den fünf Blöcken zusammen im niedrigen fünfstelligen Bereich, sprechen wir vorher darüber, ob der Aufwand im Verhältnis steht. Oft genügt dann eine Liste, die Sie selbst führen." },
        { f: "Was ist mit Personal, Miete und Material?", a: "Diese Kosten hängen an der Art, wie Ihr Unternehmen arbeitet. Sie gehören in eine Standortbestimmung, nicht in eine Durchsicht von Verträgen." },
        { f: "Wie oft sollte man das wiederholen?", a: "Mit dem Fristenkalender meist nicht als Ganzes. Sie sehen jeden Vertrag rechtzeitig vor seiner Verlängerung und nehmen sich dann nur diesen einen vor." },
      ],
    },
  ],
  verwandt: ["finanzleitung-auf-zeit", "standortbestimmung", "ki-im-unternehmen"],
  schluss: { h2: "Ein Karton Rechnungen genügt für den Anfang.", text: "Sagen Sie uns, welche Verträge Sie am längsten nicht gelesen haben. Dort fangen wir an.", bild: "belege" },
};
export default s;
