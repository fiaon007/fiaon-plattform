import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "handwerk",
  seo: {
    titel: "Unternehmensberatung für Handwerksbetriebe — FIAON Global",
    beschreibung: "Volle Auftragsbücher und ein leeres Konto: Womit Handwerksbetriebe beginnen, mit Rechner für Abschläge, Bankmappe, Förderung, Nachfolge und Telefon.",
  },
  held: {
    form: "weit", bild: "dachstuhl", film: "dachstuhl", alt: "Frischer Dachstuhl im Morgenlicht, auf einem Balken liegt eine Wasserwaage.", lage: "50% 45%", lageHandy: "36% 45%",
    h1: "Volle Bücher,", h1b: "leeres Konto?",
    lead: "Material und Löhne sind bezahlt, nur der Kunde hat noch nicht überwiesen. Wer im Handwerk viel zu tun hat, streckt oft viel vor. Dort fangen wir an.",
    werkzeug: { titel: "Baustelle durchrechnen", zeile: "Was Sie Ihren Kunden vorstrecken" },
  },
  abschnitte: [
    {
      art: "werkzeug", ton: "papier", h2: "So viel leihen Sie Ihrem Kunden.", lead: "Eine Baustelle, vom ersten Material bis zur Zahlung. Ändern Sie die Abschläge und sehen Sie, was mit Ihrem Konto geschieht.",
      hinweis: "Modellrechnung ohne Umsatzsteuer: Kosten von 86 % der Auftragssumme, Material zu sechzig Prozent am Anfang und zu vierzig Prozent zur Halbzeit bezahlt, Löhne gleichmäßig. Ihre Zahlen weichen ab.",
      klartext: "Aus Auftragssumme, Materialanteil, Bauzeit und Zahlungsfrist entsteht eine Kurve: wie weit das Konto für diesen Auftrag ins Minus geht und wann es wieder im Plus ist. Drei Arten der Abrechnung lassen sich vergleichen: nur eine Schlussrechnung, zwei Abschläge und eine Schlussrechnung, oder alle zwei Wochen eine Rechnung.",
    },
    {
      art: "fakten", ton: "nacht", auge: "Drei Regeln im BGB", h2: "Was Ihnen in Deutschland zusteht.",
      punkte: [
        { wert: "§ 632a", label: "Für erbrachte, vertragsgemäße Leistungen dürfen Sie Abschläge verlangen, mit einer prüfbaren Aufstellung. Für angeliefertes Material nur, wenn der Kunde Eigentum oder eine Sicherheit erhält.", quelle: "Bürgerliches Gesetzbuch", url: "https://www.gesetze-im-internet.de/bgb/__632a.html" },
        { wert: "§ 286", label: "Spätestens dreißig Tage nach Fälligkeit und Zugang der Rechnung kommt ein Kunde in Verzug. Bei Verbrauchern nur, wenn die Rechnung ausdrücklich darauf hinweist.", quelle: "Bürgerliches Gesetzbuch, Verzug", url: "https://www.gesetze-im-internet.de/bgb/__286.html" },
        { wert: "40 €", label: "Pauschale, die Sie bei Verzug von einem Geschäftskunden zusätzlich verlangen können. Auch bei einem Abschlag.", quelle: "§ 288 BGB", url: "https://www.gesetze-im-internet.de/bgb/__288.html" },
      ],
    },
    {
      art: "beispiel", ton: "papier", h2: "Dasselbe Dach, anders abgerechnet.", lead: "Zimmerei mit elf Leuten, ein Auftrag über 96.000 €, sechs Wochen Bauzeit.",
      zahlen: [{ wert: "82.560 €", label: "vorgestreckt, wenn nur am Ende eine Rechnung steht" }, { wert: "67.840 €", label: "mit zwei Abschlägen, die jeweils nach vierzehn Tagen bezahlt sind" }, { wert: "0 €", label: "Unterschied, wenn der Kunde erst nach dreißig Tagen zahlt" }],
      text: ["Der letzte Punkt überrascht: Bei dreißig Tagen kommt der erste Abschlag an, wenn das Dach schon gedeckt ist. Abschläge wirken bei sechs Wochen Bauzeit nur zusammen mit einer kurzen Zahlungsfrist. Prüfen Sie es im Rechner oben."],
      vermerk: "Rechenbeispiel mit erfundenem Betrieb: 86 % Kosten auf 96.000 € Auftragssumme, Materialanteil vierzig Prozent der Auftragssumme, ohne Umsatzsteuer.",
    },
    {
      art: "lagen", ton: "tiefe", form: "zeilen", h2: "Womit Sie beginnen können.", lead: "Fünf Anlässe. Zu jedem gibt es bei uns eine eigene Leistung, zu finden im Menü.",
      punkte: [
        { titel: "Die Halle ist zu klein.", text: "Eine Bankmappe, mit der Ihre Hausbank arbeiten kann, und vorher die Frage, welche Förderung Sie beantragen müssen, bevor Sie etwas in Auftrag geben.", bild: "enge" },
        { titel: "Sie sind der Meister und wollen aufhören.", text: "Kinder, Gesellen oder ein Käufer von außen: Nachfolge braucht Jahre, keine Wochen. Je früher, desto mehr Möglichkeiten.", bild: "schluessel" },
        { titel: "Der Nachbarbetrieb steht zum Verkauf.", text: "Mit Leuten, Kundenstamm und Maschinen. Wir rechnen, ob er seinen Kaufpreis verdient.", bild: "steg" },
        { titel: "Das Telefon klingelt auf dem Dach.", text: "Eine KI nimmt ab, fragt nach Adresse und Anliegen und legt den Termin in den Kalender. Sie rufen abends die Richtigen zurück.", bild: "dach" },
        { titel: "Es bleibt zu wenig hängen.", text: "Versicherungen, Leasing, Material, Entsorgung: Verträge, die lange keiner angesehen hat.", bild: "belege" },
      ],
    },
    { art: "bildband", bild: "werkstatt", film: "werkstatt", alt: "Alte Werkstatt am Morgen, auf der Hobelbank liegt ein Schlüsselbund im Licht.", satz: "Einen guten Betrieb erkennt man daran, dass ihn jemand übernehmen will.", zeile: "Dafür müssen die Zahlen stimmen, lange bevor die Schlüssel wechseln." },
    {
      art: "weg", ton: "papier", form: "linie", h2: "Ohne Papierkram auf der Baustelle.",
      schritte: [
        { titel: "Anruf", zeit: "Vor oder nach der Arbeit", text: "Dreißig Minuten, auch früh am Morgen oder am späten Nachmittag. Sie erzählen, wir schreiben mit." },
        { titel: "Unterlagen", zeit: "Einmal", text: "Auch wenn es ein Schuhkarton ist: Sie geben uns Auswertungen, Verträge und offene Posten. Das Sortieren übernehmen wir." },
        { titel: "Rückfragen", zeit: "Ein Termin", text: "Ein Gespräch mit Ihnen und der Person, die im Büro die Rechnungen schreibt." },
        { titel: "Drei Schritte", zeit: "Schriftlich", text: "Eine Seite: was zuerst, was es bringt, wer es macht. Mehr nicht." },
      ],
    },
    {
      art: "fragen", ton: "tiefe", h2: "Fragen zur Zusammenarbeit.",
      fragen: [
        { f: "Mein Steuerberater macht doch schon meine Zahlen.", a: "Er macht den Abschluss und die Erklärungen. Wir schauen nach vorn: Welche Baustelle bindet wie viel Geld, was braucht die Bank, wer übernimmt den Betrieb? Mit seinen Auswertungen fangen wir an." },
        { f: "Lohnt sich das für einen Betrieb mit sechs Leuten?", a: "Manchmal ja, manchmal genügt ein Gespräch. Wenn Abschläge und ein sauberer Mahnlauf Ihr Thema sind, sagen wir Ihnen im Erstgespräch, wie Sie das selbst einrichten." },
        { f: "Verlieren wir Kunden, wenn wir Abschläge verlangen?", a: "Abschläge sind im Bau üblich, und das Gesetz sieht sie vor. Es kommt darauf an, dass sie von Anfang an im Angebot stehen und nicht erst in der dritten Woche zur Sprache kommen." },
        { f: "Helfen Sie auch bei Streit um eine Rechnung?", a: "Nein, das gehört zu einem Anwalt. Wir bringen Ihre Unterlagen in Ordnung, damit er sie nicht erst suchen muss." },
      ],
    },
  ],
  verwandt: ["firmenfinanzierung", "nachfolge", "ki-im-unternehmen"],
  schluss: { h2: "Passt Ihnen ein Termin nach Feierabend?", text: "Erzählen Sie uns von der Baustelle, die gerade am meisten Geld bindet. Danach wissen Sie, wo Sie ansetzen können.", bild: "dachstuhl" },
  quellen: [
    { titel: "§ 632a BGB, Abschlagszahlungen", url: "https://www.gesetze-im-internet.de/bgb/__632a.html" },
    { titel: "§ 286 BGB, Verzug des Schuldners", url: "https://www.gesetze-im-internet.de/bgb/__286.html" },
    { titel: "§ 288 BGB, Verzugszinsen und sonstiger Verzugsschaden", url: "https://www.gesetze-im-internet.de/bgb/__288.html" },
  ],
};
export default s;
