import type { FeldSeite } from "../typen";

const BITKOM = "https://www.bitkom.org/Presse/Presseinformation/Erstmals-nutzt-Mehrheit-Unternehmen-KI";
const KIVO = "https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:02024R1689-20260727";
const s: FeldSeite = {
  slug: "ki-im-unternehmen",
  seo: {
    titel: "KI im Unternehmen einführen: Telefon, Belege — FIAON Global",
    beschreibung: "KI für Anrufe, E-Mails, Belege und Angebote: Wir finden die wiederkehrende Arbeit in Ihrem Betrieb, richten die KI ein und regeln den Datenschutz.",
  },
  held: {
    form: "mitte", bild: "empfang", film: "empfang", alt: "Ein leerer Empfang am Abend, das Telefon ist beleuchtet.", lage: "60% 50%", lageHandy: "66% 50%",
    h1: "Das Telefon klingelt.", h1b: "Die KI nimmt ab.",
    lead: "Sie sagt, dass sie eine KI ist, versteht das Anliegen, trägt den Termin ein und holt einen Menschen, sobald einer gefragt ist. Wir richten das für Ihren Betrieb ein und halten es am Laufen.",
    werkzeug: { titel: "Stunden berechnen", zeile: "Dazu ein Gespräch zum Durchklicken" },
  },
  abschnitte: [
    {
      art: "lagen", ton: "nacht", auge: "Wo die KI anfängt", form: "zeilen", h2: "Vier Arbeiten, die jeden Tag wiederkommen.",
      punkte: [
        { titel: "Anrufe", text: "Öffnungszeiten, Termine, der Stand eines Auftrags. Die KI antwortet auch nach Feierabend und legt jedes Gespräch als kurze Notiz ab.", bild: "dach" },
        { titel: "E-Mails und Nachrichten", text: "Sie sortiert, was hereinkommt, und schreibt einen Entwurf. Abgeschickt wird nur, was Sie freigeben oder vorab erlaubt haben.", bild: "briefkasten" },
        { titel: "Belege", text: "Rechnung lesen, Betrag und Datum übernehmen, der richtigen Akte zuordnen. Was unklar ist, landet auf einer Liste statt in der falschen Schublade.", bild: "belege" },
        { titel: "Angebote", text: "Aus einer Anfrage und Ihren eigenen Vorlagen entsteht ein erster Entwurf. Kalkulation und Unterschrift bleiben bei Ihnen.", bild: "mappe" },
      ],
    },
    {
      art: "werkzeug", ton: "tiefe", h2: "Wie viel Arbeit wiederholt sich bei Ihnen?",
      lead: "Drei Zahlen aus einer gewöhnlichen Woche und Ihre Schätzung genügen. Darunter können Sie ein Gespräch mitlesen und selbst antworten.",
      hinweis: "Annahmen: vier Minuten je Anruf, drei je Beleg, fünfunddreißig je Angebot. Die Stunden zeigen, wie viel Arbeit wiederkehrt. Wie viel davon eine KI übernimmt, zeigt erst die Woche, in der wir bei Ihnen mitzählen. Das Beispielgespräch folgt einem festen Text: Auf dieser Seite läuft keine KI, und nichts wird gesendet.",
      klartext: "Der Rechner ermittelt aus Anrufen, Belegen und Angeboten je Woche und Ihrer Schätzung, wie viele Stunden wiederkehrender Arbeit im Monat anfallen. Das Beispielgespräch zeigt, wie sich eine KI am Telefon zu erkennen gibt, einen Termin verlegt, eine Anfrage aufnimmt und an einen Menschen übergibt.",
    },
    {
      art: "exponat", ton: "nacht", auge: "Die Grundlage", form: "stapel", bild: "tisch", h2: "Was Sie erhalten, bevor die KI spricht.",
      lead: "Eine KI ist so gut wie ihre Anweisungen. Deshalb entstehen zuerst vier Blätter, die jeder in Ihrem Haus versteht. Das fünfte kommt jeden Monat dazu.",
      vermerk: "Musterblätter mit erfundenen Angaben.",
      punkte: [
        { titel: "Die Aufnahme", text: "Eine Woche lang zählen wir mit: Wer ruft an, warum, und was davon wiederholt sich.", blatt: { titel: "Warum Menschen bei Ihnen anrufen", unter: "Musterschreinerei, eine Woche, 78 Anrufe", teile: [{ t: "balken", z: [["Termin", 38, "30"], ["Auskunft", 24, "19"], ["Neue Anfrage", 19, "15"], ["Reklamation", 10, "8"], ["Persönlich", 8, "6"]] }, { t: "text", s: "Termin, Auskunft und neue Anfrage folgen einem Muster. Reklamationen gehen immer an einen Menschen." }] } },
        { titel: "Der Gesprächsleitfaden", text: "Was die KI sagt, was sie fragt, was sie nie sagt. In Ihrem Ton, von Ihnen freigegeben.", blatt: { titel: "So meldet sich Ihre KI", unter: "Fassung 3, freigegeben vom Inhaber", teile: [{ t: "text", s: "„Guten Tag, hier ist der KI-Assistent der Musterschreinerei. Worum geht es?“" }, { t: "zwischen", s: "Fragt immer" }, { t: "liste", z: ["Name und Telefonnummer", "Ort des Auftrags", "Gewünschter Zeitraum"] }, { t: "zwischen", s: "Sagt nie" }, { t: "liste", z: ["Beträge ohne geprüfte Vorlage", "Zusagen zu Reklamationen"] }] } },
        { titel: "Die Übergabe", text: "Wann ein Mensch übernimmt, wer das ist und was er in diesem Moment schon weiß.", blatt: { titel: "Wann ein Mensch übernimmt", unter: "Regeln der Übergabe", teile: [{ t: "tabelle", kopf: ["Anlass", "geht an"], z: [["Anrufer wünscht es", "Zentrale"], ["Reklamation", "Meister"], ["Zweimal nicht verstanden", "Zentrale"], ["Notfall am Bau", "Bereitschaft"]] }, { t: "text", s: "Der Mitarbeiter liest beim Abheben die Notiz des bisherigen Gesprächs. Niemand muss sein Anliegen zweimal erklären." }] } },
        { titel: "Das Datenschutzblatt", text: "Welche Daten wohin gehen, wie lange sie bleiben und worauf das beruht.", blatt: { titel: "Datenschutz, geprüft vor dem Start", unter: "Freigabe durch Ihre zuständige Person", teile: [{ t: "haken", z: [["KI gibt sich im ersten Satz zu erkennen", true], ["Vertrag zur Auftragsverarbeitung geschlossen", true], ["Keine Aufzeichnung ohne Einwilligung", true], ["Löschung der Notizen festgelegt", true], ["Datenschutzhinweise auf der Website ergänzt", false]] }, { t: "stempel", s: "Vor dem Start" }] } },
        { titel: "Der Monatsbericht", text: "Was die KI erledigt hat, was sie weitergab und wo sie sich irrte. Daraus entsteht die nächste Fassung des Leitfadens.", blatt: { titel: "Der erste Monat", unter: "Im laufenden Betrieb, 312 Anrufe", teile: [{ t: "tabelle", z: [["Termine eingetragen", "118"], ["Auskunft gegeben", "74"], ["Anfragen aufgenommen", "61"], ["An Menschen übergeben", "59"]] }, { t: "kurve", p: [74, 79, 84, 87], p2: [30, 24, 19, 14], von: "Woche 1", bis: "Woche 4" }, { t: "text", s: "Durchgezogen: abgeschlossene Gespräche. Gestrichelt: Rückfragen. Beides je Woche, in Prozent." }] } },
      ],
    },
    { art: "satz", ton: "papier", text: "Eine KI ist kein Mitarbeiter. Sie wird nie müde, aber sie trägt auch keine Verantwortung. Deshalb steht vorher fest, was sie darf und was bei Ihren Leuten bleibt.", dazu: "In unserem eigenen Büro arbeitet KI täglich mit, in der Korrespondenz und in der Ablage. Was wir Ihnen einrichten, kennen wir aus dem eigenen Alltag." },
    {
      art: "vergleich", ton: "tiefe", h2: "Was die KI übernimmt. Was bei Ihnen bleibt.", betont: 2,
      kopf: ["", "Die KI", "Ein Mensch"],
      zeilen: [
        ["Am Telefon", "nimmt ab, fragt nach, trägt Termine ein", "klärt Streit, tröstet, verhandelt"],
        ["In der Post", "sortiert, fasst zusammen, entwirft", "gibt frei und unterzeichnet"],
        ["Bei Belegen", "liest Betrag, Datum, Lieferant", "beurteilt, was unklar ist"],
        ["Beim Angebot", "füllt Ihre Vorlage aus", "kalkuliert und sagt zu"],
        ["Bei Personal", "erinnert an Fristen", "stellt ein und führt Gespräche"],
        ["Wenn sie sich irrt", "hält an und übergibt", "berichtigt und ändert die Regel"],
      ],
    },
    {
      art: "weg", ton: "nacht", form: "leiter", h2: "Klein beginnen, dann erweitern.",
      schritte: [
        { titel: "Zuhören", zeit: "Der Check", text: "Eine Woche lang zählen wir Anrufe, Nachrichten und Belege. Am Ende steht fest, welche Arbeit zuerst an die KI geht. Manchmal ist es keine." },
        { titel: "Einrichten", zeit: "Die Vorbereitung", text: "Leitfaden, Übergabe und Datenschutz, dann die Verbindung zu Kalender, Telefon und Postfach. Ihr Team ruft an und versucht, die KI aus der Fassung zu bringen." },
        { titel: "Mitlaufen lassen", zeit: "Die Probe", text: "Zuerst übernimmt die KI nur die Anrufe, die sonst niemand annimmt: mittags, abends, wenn besetzt ist. Wir lesen jede Notiz, und wo es hakt, ändern wir den Leitfaden." },
        { titel: "Betreiben", zeit: "Im Alltag", text: "Einmal im Monat sehen wir die Irrtümer durch und ändern die Regeln. Neue Aufgaben kommen dazu, wenn die alten sitzen." },
      ],
    },
    {
      art: "fakten", ton: "papier", h2: "Wo deutsche Unternehmen heute stehen.",
      punkte: [
        { wert: "57 %", label: "der Unternehmen mit mehr als neunzehn Beschäftigten setzen KI ein. Vor einem Jahr waren es 36 %.", quelle: "Bitkom, Befragung von 603 Unternehmen, 14. September 2026", url: BITKOM },
        { wert: "85 %", label: "der Unternehmen ohne KI nennen als Grund, dass ihnen das technische Wissen für die Einführung fehlt.", quelle: "Bitkom, 14. September 2026", url: BITKOM },
        { wert: "66 %", label: "der Unternehmen ohne KI nennen rechtliche Hürden und Unklarheiten als Grund.", quelle: "Bitkom, 14. September 2026", url: BITKOM },
      ],
    },
    {
      art: "text", ton: "tiefe", auge: "Recht und Datenschutz", h2: "Was das Gesetz verlangt.",
      absaetze: ["Wer mit einer KI spricht, muss es erfahren. Das verlangt Artikel 50 der europäischen KI-Verordnung, anwendbar seit dem 2. August 2026. Ihre KI sagt es deshalb im ersten Satz jedes Gesprächs.", "Wer Daten von Kunden durch einen Dienstleister verarbeiten lässt, braucht mit ihm einen Vertrag nach Artikel 28 der Datenschutz-Grundverordnung. Er liegt vor, bevor die erste Nummer umgeleitet wird.", "Und wer ein Gespräch aufzeichnet, braucht die Einwilligung des Anrufers. Ohne sie entsteht nur eine schriftliche Notiz, so wie sie auch Ihre Zentrale anlegen würde."],
      seite: { titel: "Vor dem ersten Anruf geklärt", punkte: ["Wer im Haus für den Datenschutz zuständig ist", "Wo die Daten verarbeitet werden", "Wann Notizen gelöscht werden", "Was Ihre Datenschutzhinweise ergänzen müssen", "Wie jeder Anrufer einen Menschen erreicht"] },
    },
    { art: "bildband", bild: "etage", film: "etage", alt: "Hochhaus am Abend, in einem Stockwerk brennt Licht.", satz: "Der letzte Anruf des Tages kommt oft, wenn alle gegangen sind.", zeile: "Mit solchen Anrufen beginnt die Probe, denn heute nimmt sie niemand an." },
    {
      art: "rollen", ton: "tiefe", h2: "Wer die KI anleitet.", partner: "Ihr Datenschutz",
      aufgaben: [["Typische Anfragen und Vorlagen zeigen", "sie"], ["Eine Woche mitzählen und auswerten", "fiaon"], ["Leitfaden schreiben", "fiaon"], ["Leitfaden freigeben", "sie"], ["Kalender, Telefon und Postfach anbinden", "fiaon"], ["Datenschutzblatt prüfen und freigeben", "partner"], ["Mit dem Team die Probe führen", "fiaon"], ["Ansprechpartner für Übergaben benennen", "sie"], ["Monatlich auswerten und nachstellen", "fiaon"]],
    },
    {
      art: "umfang", h2: "Erst der Check, dann die Einrichtung.",
      text: "Zeigt der Check, dass sich eine KI bei Ihnen noch nicht lohnt, endet die Zusammenarbeit dort. Den Bericht behalten Sie.",
      stufen: [{ name: "Check", text: "Eine Woche mitzählen, Auswertung, Vorschlag für die erste Aufgabe." }, { name: "Einrichtung", text: "Leitfaden, Anbindung, Datenschutzunterlagen, Probe mit Ihrem Team." }, { name: "Betrieb", text: "Laufend, mit monatlicher Auswertung, Pflege der Regeln und einem festen Ansprechpartner." }],
      enthalten: ["Aufnahme der wiederkehrenden Arbeit", "Gesprächsleitfaden in Ihrem Ton", "Regeln für die Übergabe an Ihre Mitarbeiter", "Vertrag zur Auftragsverarbeitung", "Einweisung Ihres Teams"],
      nicht: ["Gesprächsminuten und Gebühren der Telefonanbieter", "Neue Telefonanlage oder Warenwirtschaft", "Rechtliche Prüfung, dafür Ihr Anwalt oder Datenschutzbeauftragter"],
    },
    {
      art: "grenzen", ton: "tiefe", h2: "Welche Grenzen wir der KI setzen.",
      punkte: [
        { titel: "Keine Täuschung", text: "Unsere KI gibt sich nie als Mensch aus. Fragt jemand nach, bekommt er eine klare Antwort und auf Wunsch einen Mitarbeiter." },
        { titel: "Keine Werbeanrufe", text: "Eingehende und verabredete Gespräche ja. Automatische Werbung am Telefon ohne Einwilligung richten wir nicht ein." },
        { titel: "Keine Urteile über Menschen", text: "Bewerbungen aussortieren, Leistung messen, Zahlungsfähigkeit einstufen: Das bleibt Menschen vorbehalten." },
      ],
    },
    {
      art: "fragen", ton: "nacht", h2: "Fragen zur KI im Betrieb.",
      fragen: [
        { f: "Merken Anrufer, dass sie mit einer KI sprechen?", a: "Ja, weil sie es im ersten Satz sagt. Danach zählt, ob das Anliegen verstanden wird. Wer lieber mit einem Menschen spricht, sagt das und wird verbunden oder zurückgerufen." },
        { f: "Was geschieht, wenn sie etwas falsch versteht?", a: "Sie fragt einmal nach. Versteht sie es wieder nicht, übergibt sie mit einer Notiz. Jeden Irrtum sehen wir im Monatsbericht durch und ändern die Regel dahinter." },
        { f: "Muss ich mein Telefon oder meine Software wechseln?", a: "In der Regel nicht. Eine Rufumleitung und der Zugang zum Kalender genügen für den Anfang. Ob Ihre Warenwirtschaft angebunden werden kann, klärt der Check." },
        { f: "Verlieren meine Mitarbeiter ihre Arbeit?", a: "Das legen Sie fest, nicht die KI. In kleinen Betrieben geht es zuerst um Anrufe, die heute niemand annimmt, und um Abende, an denen jemand Belege sortiert." },
        { f: "Welche Sprachen spricht sie?", a: "Deutsch und Englisch. Beides richten wir selbst ein und lesen es selbst gegen. Für weitere Sprachen brauchen wir jemanden in Ihrem Haus, der die Gespräche beurteilen kann." },
        { f: "Gehört uns, was entsteht?", a: "Leitfaden, Regeln, Notizen und Auswertungen gehören Ihnen. Beenden Sie die Zusammenarbeit, erhalten Sie alles in lesbarer Form, und wir löschen unsere Fassung." },
      ],
    },
  ],
  verwandt: ["website-us-nummer", "kosten-check", "strategie-mandat"],
  schluss: { h2: "Das erste Gespräch führt ein Mensch.", text: "Erzählen Sie uns, was bei Ihnen jeden Tag wiederkommt. Danach wissen wir beide, ob sich ein Check lohnt.", bild: "empfang" },
  quellen: [{ titel: "Verordnung (EU) 2024/1689 (KI-Verordnung), Artikel 50, Fassung vom 27. Juli 2026", url: KIVO }, { titel: "Verordnung (EU) 2016/679 (DSGVO), Artikel 28, auf EUR\u2011Lex", url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj/deu" }, { titel: "§ 201 Strafgesetzbuch, Vertraulichkeit des Wortes", url: "https://www.gesetze-im-internet.de/stgb/__201.html" }],
};
export default s;
