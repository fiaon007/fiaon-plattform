import type { FeldSeite } from "../typen";
import { hon } from "../honorare";

const s: FeldSeite = {
  slug: "us-pflichten",
  seo: {
    titel: "US-Pflichten der LLC: Jahresbetreuung — FIAON Global",
    beschreibung: "Form 5472, Jahresbericht, Registered Agent: Wir führen den Fristenkalender Ihrer US-LLC, reichen ein und legen jeden Nachweis in Ihre Akte.",
  },
  held: {
    form: "horizont", bild: "nacht", alt: "Hochhäuser am Wasser bei Nacht, ihre Lichter spiegeln sich im Fluss.", lage: "50% 55%",
    h1: "Drei Behörden,", h1b: "ein Kalender.",
    lead: "Bundesstaat, IRS und Finanzamt erwarten jedes Jahr Meldungen, auch ohne Umsatz. Wir führen die Termine und reichen ein.",
    werkzeug: { titel: "Fristen anzeigen", zeile: "Bundesstaat und Gründungsmonat wählen" },
  },
  abschnitte: [
    {
      art: "exponat", ton: "papier", form: "tisch", h2: "Fünf Belege für ein ruhiges Jahr.",
      lead: "Betreuung sieht man an Papier: Für jede Pflicht liegt am Ende ein Nachweis in der Akte Ihrer Gesellschaft.",
      vermerk: "Musterblätter mit erfundener Gesellschaft. Gebühren und Termine nach amtlichem Stand Dezember 2026.",
      punkte: [
        { titel: "Der Fristenkalender", text: "Jede Pflicht mit Datum, Behörde und Zuständigem.", blatt: { titel: "Fristen 2027", unter: "Nordlicht Goods LLC, Delaware, gegründet im März 2025", teile: [{ t: "tabelle", kopf: ["Termin", "Pflicht", "Stelle"], z: [["15. April", "Form 5472 mit Form 1120", "IRS"], ["1. Juni", "Jahressteuer für 2026", "Delaware"], ["März", "Registered Agent", "Delaware"], ["mit der Erklärung", "Beteiligung im Ausland", "Finanzamt"]] }, { t: "zwischen", s: "Zuständig" }, { t: "text", s: "Die ersten drei Zeilen führen wir. Die vierte übernimmt Ihr Steuerberater, wir liefern ihm die Unterlagen." }] } },
        { titel: "Die Meldung an die IRS", text: "Vorgänge zwischen Ihnen und der Gesellschaft, von einem US-Steuerberater erstellt.", blatt: { titel: "Form 5472, Jahr 2026", unter: "Zusammenstellung der meldepflichtigen Vorgänge", teile: [{ t: "tabelle", kopf: ["Vorgang", "Betrag"], z: [["Einlage des Eigentümers", "12.000 $"], ["Entnahmen", "31.500 $"], ["Bezahlte Rechnungen", "4.280 $"], ["Darlehen", "keine"]] }, { t: "haken", z: [["Form 1120 als Deckblatt", true], ["Vermerk „Foreign-owned U.S. DE“", true], ["Vom Eigentümer unterzeichnet", true]] }] } },
        { titel: "Der Nachweis", text: "Was eingereicht wurde, wann und mit welcher Bestätigung.", blatt: { titel: "Einreichung belegt", unter: "Übermittlung per Fax an die IRS", teile: [{ t: "zahl", w: "7 Seiten", l: "vollständig übertragen" }, { t: "tabelle", z: [["Gesendet am", "18. März 2027"], ["Empfänger", "IRS, Ogden"], ["Bestätigung", "liegt in der Akte"]] }, { t: "stempel", s: "Fristgerecht" }] } },
        { titel: "Die Post", text: "Schreiben an den Registered Agent, gescannt und eingeordnet.", blatt: { titel: "Posteingang der Gesellschaft", unter: "Eingänge im ersten Quartal", teile: [{ t: "ampel", z: [["Hinweis zur Jahressteuer", "gruen"], ["Werbung eines Dienstleisters", "gruen"], ["Rückfrage der IRS zur Anschrift", "gelb"]] }, { t: "zwischen", s: "Zu Zeile drei" }, { t: "text", s: "Die IRS bittet um Bestätigung der Postanschrift. Antwort entworfen, liegt zur Unterschrift bereit." }] } },
        { titel: "Die Jahresübersicht", text: "Eine Seite für Sie und Ihren Steuerberater zu Hause.", blatt: { titel: "Das Jahr auf einer Seite", unter: "Stand 31. Dezember", teile: [{ t: "haken", z: [["Meldung an die IRS", true], ["Jahressteuer Delaware", true], ["Registered Agent verlängert", true], ["Anschriften geprüft", true], ["Unterlagen an den Steuerberater", true]] }, { t: "text", s: "Status im Register: Good standing. Offene Punkte: keine." }] } },
      ],
    },
    { art: "werkzeug", ton: "tiefe", h2: "Das Jahr Ihrer Gesellschaft.", lead: "Wählen Sie Bundesstaat und Gründungsmonat. Der Ring zeigt die Termine, die Mitte nennt den nächsten.", hinweis: "Gerechnet für eine LLC, die im Vorjahr oder früher gegründet wurde und nach dem Kalenderjahr rechnet. Fällt ein Termin der IRS auf ein Wochenende oder einen Feiertag, gilt der nächste Werktag.", klartext: "Der Fristen-Ring zeigt die jährlichen Termine einer US-LLC: Form 5472 mit Form 1120 am 15. April, bei mehreren Gesellschaftern Form 1065 am 15. März. Florida verlangt den Annual Report vom 1. Januar bis 1. Mai, Delaware die Jahressteuer am 1. Juni, Wyoming den Annual Report am ersten Tag des Gründungsmonats. Bei Konten außerhalb der USA kann der FBAR am 15. April hinzukommen, bei Zahlungen an US-Auftragnehmer Form 1099-NEC am 31. Januar." },
    { art: "satz", ton: "nacht", text: "Niemand verpasst eine Frist mit Absicht. Man verpasst sie, weil der Brief an eine Adresse ging, die man nicht mehr hat, in einer Sprache, die nach Werbung klingt.", dazu: "Darum besteht die Betreuung zur Hälfte aus Terminen und zur anderen Hälfte aus Post." },
    {
      art: "vergleich", ton: "papier", h2: "Was Ihr Bundesstaat verlangt.", lead: "Drei Staaten, drei Regeln. Die Meldung an die IRS kommt in jedem Fall hinzu.",
      kopf: ["", "Delaware", "Florida", "Wyoming"],
      zeilen: [
        ["Jährliche Pflicht", "Annual Tax der LLC", "Annual Report", "Annual Report mit License Tax"],
        ["Termin", "1. Juni für das Vorjahr", "1. Januar bis 1. Mai", "erster Tag des Gründungsmonats"],
        ["Betrag an den Staat", "400 $, erstmals fällig am 1. Juni 2027", "138,75 $", "mindestens 60 $"],
        ["Bei Verspätung", "200 $ und 1,5 % je Monat", "400 $ zusätzlich nach dem 1. Mai", "Auflösung nach sechzig Tagen"],
        ["Registered Agent", "mit Büro in Delaware", "mit Anschrift in Florida", "mit Anschrift in Wyoming"],
      ],
      fuss: "Amtliche Beträge für LLCs, Stand Dezember 2026. Bis zum Steuerjahr 2025 betrug die Jahressteuer in Delaware 300 $. Quellen am Ende der Seite.",
    },
    {
      art: "weg", ton: "nacht", form: "klebend", h2: "Ein Jahr in vier Handgriffen.", lead: "Von Ihnen brauchen wir einmal im Jahr die Zahlen und eine Unterschrift. Dazwischen hören Sie von uns, wenn etwas zu tun ist.",
      schritte: [
        { titel: "Zahlen anfordern", zeit: "Januar", text: "Sie erhalten eine kurze Liste: Einlagen, Entnahmen, Darlehen, Rechnungen zwischen Ihnen und der Gesellschaft. Kontoauszüge genügen als Grundlage.", bild: "tisch" },
        { titel: "Meldung an die IRS", zeit: "Februar und März", text: "Der US-Steuerberater erstellt Form 5472 mit Form 1120. Sie prüfen und unterzeichnen, wir übermitteln und legen den Nachweis ab.", bild: "mappe" },
        { titel: "Bericht an den Bundesstaat", zeit: "Zum Termin des Staats", text: "Wir reichen Bericht oder Jahressteuer ein, begleichen die Staatsgebühr und prüfen danach den Eintrag im Register.", bild: "atlantik" },
        { titel: "Abschluss und Ausblick", zeit: "Dezember", text: "Registered Agent, Anschriften und Vertretung werden bestätigt. Danach liegen Jahresübersicht und Kalender für das nächste Jahr in Ihrer Akte.", bild: "etage" },
      ],
    },
    {
      art: "fakten", ton: "tiefe", h2: "Weshalb die Termine zählen.",
      punkte: [
        { wert: "25.000 $", label: "kann die IRS für eine fehlende oder wesentlich unvollständige Form 5472 festsetzen", quelle: "IRS, Anleitung zu Form 5472, Dezember 2026", url: "https://www.irs.gov/instructions/i5472" },
        { wert: "Oktober", label: "Am Fünfzehnten endet die verlängerte Frist, wenn Form 7004 spätestens am 15. April eingereicht wurde", quelle: "IRS, Anleitung zu Form 7004", url: "https://www.irs.gov/instructions/i7004" },
        { wert: "10.000 $", label: "auf Konten außerhalb der USA: Liegt die Summe an einem einzigen Tag darüber, ist für die LLC der FBAR fällig", quelle: "IRS, Seite zum FBAR, Stand Juli 2026", url: "https://www.irs.gov/businesses/small-businesses-self-employed/report-of-foreign-bank-and-financial-accounts-fbar" },
        { wert: "Befreit", label: "sind in den USA gegründete Gesellschaften seit März 2025 von der Meldung ihrer Eigentümer an FinCEN, seit August 2026 endgültig", quelle: "FinCEN, Beneficial Ownership Information", url: "https://www.fincen.gov/boi" },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "paar", h2: "Wer uns die Fristen übergibt.",
      punkte: [
        { titel: "Klienten im zweiten Jahr", text: "Im ersten Jahr gehört die Betreuung zum Gründungsmandat. Danach entscheiden Sie neu, ob wir weiterführen." },
        { titel: "Inhaber ohne Zeit für Behördenpost", text: "Das Geschäft läuft, die Gesellschaft ist Mittel zum Zweck. Formulare aus Ogden, Utah, sollen dabei nicht stören." },
        { titel: "Steuerberater mit US-Fällen", text: "Sie betreuen den Unternehmer in Deutschland oder der Schweiz und geben die amerikanische Seite an uns und den CPA." },
        { titel: "Holdings mit US-Tochter", text: "Die Mutter braucht jedes Jahr denselben Satz Unterlagen: Registerauszug, Meldung, Nachweis. Pünktlich zum eigenen Abschluss." },
      ],
    },
    { art: "bildband", bild: "delaware", film: "delaware", alt: "Säulenhalle eines Regierungsgebäudes, Licht fällt von oben ein.", satz: "1. Juni.", zeile: "An diesem Tag wird in Delaware die Jahressteuer für jede LLC fällig, gleich ob sie Geschäfte gemacht hat oder nicht." },
    {
      art: "rollen", ton: "tiefe", h2: "Drei Rollen, klar getrennt.", partner: "US-Steuerberater (CPA)",
      aufgaben: [["Fristenkalender führen und vor jedem Termin melden", "fiaon"], ["Zahlen des Jahres zusammenstellen", "sie"], ["Unterlagen auf Vollständigkeit prüfen", "fiaon"], ["Form 5472 mit Form 1120 erstellen", "partner"], ["Verlängerung mit Form 7004 beantragen, falls nötig", "partner"], ["Meldung unterzeichnen", "sie"], ["Einreichen und Nachweis ablegen", "fiaon"], ["Jahresbericht oder Jahressteuer an den Bundesstaat", "fiaon"], ["Registered Agent verlängern, Post einordnen", "fiaon"], ["Beteiligung im Wohnsitzland melden, mit Ihrem Steuerberater", "sie"]],
    },
    {
      art: "honorar", h2: "Ein Betrag für das ganze Jahr.", betrag: hon("jahr"), einheit: "je Jahr, für eine LLC mit einem Eigentümer",
      satz: "Die Staatsgebühr ist enthalten. Die Betreuung endet nach zwölf Monaten und läuft nur weiter, wenn Sie das möchten.",
      enthalten: ["Fristenkalender mit Meldung vor jedem Termin", "Jahresbericht oder Jahressteuer samt Staatsgebühr", "Registered Agent für ein Jahr", "Form 5472 mit Form 1120 durch den US-Steuerberater", "Digitale Akte mit allen Nachweisen"],
      nicht: ["Laufende Buchhaltung der Gesellschaft", "Einkommensteuer in den USA, falls die LLC dort Gewinne erzielt", "Steuererklärung und Meldung im Wohnsitzland", "Nachholen früherer Jahre"],
    },
    {
      art: "fragen", ton: "nacht", h2: "Häufige Fragen.",
      fragen: [
        { f: "Was ist ein Registered Agent?", a: "Die gesetzlich vorgeschriebene Empfangsstelle im Bundesstaat. Dort dürfen Gerichte und Behörden zustellen. Ohne Registered Agent verliert die LLC ihren ordentlichen Status, und Zustellungen gehen ins Leere." },
        { f: "Muss ich in den USA Steuern zahlen?", a: "Form 5472 ist eine Meldung, keine Steuererklärung mit Zahlung. Ob in den USA oder zu Hause Steuern anfallen, hängt davon ab, wo und wie Sie Geschäfte machen. Das klären der US-Steuerberater und Ihr Steuerberater gemeinsam." },
        { f: "Was gilt, wenn die LLC zwei Eigentümer hat?", a: "Dann behandelt die IRS sie in der Regel als Personengesellschaft. Statt Form 5472 steht Form 1065 an, und zwar schon am 15. März. Der Ring oben zeigt den Unterschied." },
        { f: "Verlängert sich die Betreuung von selbst?", a: "Nein. Rechtzeitig vor dem Ende fragen wir, ob Sie weitermachen möchten. Antworten Sie nicht, erinnern wir an die offenen Pflichten, führen sie aber nicht ohne Auftrag aus." },
        { f: "Kann ich Fristen auch selbst übernehmen?", a: "Ja. Sie können den Jahresbericht selbst einreichen und nur die Meldung an die IRS bei uns lassen. Den Zuschnitt legen wir im Gespräch fest." },
        { f: "Wie lange bewahren Sie die Unterlagen auf?", a: "Die Akte bleibt für die Dauer der Betreuung in Ihrem Portal. Danach erhalten Sie sie vollständig als Datei. Bewahren Sie sie auf, solange in den USA oder zu Hause Prüfungsfristen laufen." },
      ],
    },
  ],
  verwandt: ["us-gesellschaft-uebernehmen", "us-firmengruendung", "zahlungsverkehr"],
  schluss: { h2: "Übergeben Sie den Kalender.", text: "Nennen Sie uns Bundesstaat und Gründungsjahr. Wir sagen Ihnen, welcher Termin als nächster ansteht und was dafür vorliegen muss.", bild: "atlantik" },
  quellen: [
    { titel: "IRS, Anleitung zu Form 5472", url: "https://www.irs.gov/instructions/i5472" },
    { titel: "Delaware, Alternative Entity Tax", url: "https://corp.delaware.gov/alt-entitytaxinstructions/" },
    { titel: "Delaware, House Bill 400, Jahressteuer ab 2026", url: "https://legis.delaware.gov/BillDetail/143069" },
    { titel: "Florida Statutes 2026, § 605.0212, Annual Report", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0212" },
    { titel: "Florida Statutes 2026, § 605.0213, Gebühren", url: "https://www.flsenate.gov/Laws/Statutes/2026/605.0213" },
    { titel: "Wyoming Secretary of State, Fragen und Antworten", url: "https://sos.wyo.gov/faqs.aspx?root=BUS" },
    { titel: "IRS, Anleitung zu Form 1065", url: "https://www.irs.gov/instructions/i1065" },
    { titel: "IRS, Anleitung zu Form 1099-NEC", url: "https://www.irs.gov/instructions/i1099mec" },
    { titel: "§ 138 AO, Anzeigen über die Erwerbstätigkeit", url: "https://www.gesetze-im-internet.de/ao_1977/__138.html" },
  ],
};
export default s;
