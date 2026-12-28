import type { FeldSeite } from "../typen";

const s: FeldSeite = {
  slug: "erstgespraech",
  seo: {
    titel: "Erstgespräch vereinbaren, dreißig Minuten — FIAON Global",
    beschreibung: "Das Erstgespräch bei FIAON Global: Anliegen wählen, Tagesordnung ansehen, Termin vereinbaren. Dreißig Minuten, kostenfrei, mit klarer Einschätzung.",
  },
  held: {
    form: "spalte", bild: "sessel", film: "sessel", alt: "Zwei Ledersessel an einem runden Tisch vor einem hohen Fenster, darunter die Stadt am Morgen.", lage: "70% 60%",
    h1: "Dreißig Minuten,", h1b: "gut vorbereitet.",
    lead: "Sie sagen uns vorher, worum es geht, und wir kommen mit einer Tagesordnung und unseren Fragen. Am Ende wissen Sie, was der nächste Schritt wäre, mit uns oder ohne uns.",
    werkzeug: { titel: "Anliegen wählen", zeile: "Und die Tagesordnung ansehen" },
  },
  abschnitte: [
    {
      art: "werkzeug", ton: "papier", auge: "Ihre Tagesordnung", h2: "Worum geht es bei Ihnen?", lead: "Wählen Sie ein Anliegen und sehen Sie den Ablauf Ihres Gesprächs, mit den Unterlagen, die Sie zur Hand haben sollten.",
      hinweis: "Die Liste können Sie kopieren, ausdrucken und zum Gespräch neben das Telefon legen.",
      klartext: "Sieben Anliegen stehen zur Wahl: eine US-Gesellschaft gründen; Kapital und Firmenkarten in den USA; in einen neuen Markt eintreten; eine Finanzierung im Inland vorbereiten; Nachfolge, Verkauf oder Kauf; einen Geschäftspartner prüfen; den Stand Ihres Unternehmens klären. Zu jedem gehört eine Tagesordnung über dreißig Minuten: zwanzig für Ihre Lage und unsere Fragen, zehn für die Einordnung und den nächsten Schritt.",
    },
    { art: "satz", ton: "nacht", text: "Das erste Gespräch ist kein Vortrag über uns. Zwei Drittel der Zeit gehören Ihnen.", dazu: "Wir müssen Ihre Lage kennen, bevor wir etwas dazu sagen können." },
    {
      art: "weg", ton: "tiefe", form: "leiter", h2: "Vor, während und nach dem Gespräch.",
      schritte: [
        { titel: "Sie wählen den Termin.", zeit: "Vorher", text: "Online, zu den freien Zeiten. Sie erhalten eine Bestätigung, und zur vereinbarten Zeit rufen wir Sie an, auf Wunsch per Video." },
        { titel: "Sie schreiben drei Sätze.", zeit: "Vorher", text: "Was ist, was soll werden, was steht im Weg? Mehr braucht es nicht." },
        { titel: "Wir hören zu und fragen nach.", zeit: "Zwanzig Minuten", text: "Auch nach dem, was unbequem ist: Rückstände, Streit im Gesellschafterkreis, laufende Verfahren. Es bleibt unter uns." },
        { titel: "Wir ordnen ein.", zeit: "Zehn Minuten", text: "Angehen, verschieben oder lassen, mit Begründung. Wenn Sie zuerst zu einem Anwalt oder Steuerberater müssen, hören Sie das hier." },
        { titel: "Sie erhalten es schriftlich.", zeit: "Danach", text: "Eine kurze Zusammenfassung und, wenn Sie möchten, ein Angebot mit festem Honorar." },
      ],
    },
    {
      art: "lagen", ton: "nacht", form: "paar", auge: "Unser Ton", h2: "Was Sie von uns nicht hören werden.",
      punkte: [
        { titel: "„Sie müssen sich jetzt entscheiden.“", text: "Eine Unternehmensentscheidung verträgt eine Nacht Schlaf. Unser Angebot trägt ein Datum, und bis dahin gilt es." },
        { titel: "„Das bekommen wir auf jeden Fall hin.“", text: "Das kann im ersten Gespräch niemand wissen. Wir sagen Ihnen, was für Ihr Vorhaben spricht und was dagegen." },
        { titel: "„Dazu brauchen Sie keinen Steuerberater.“", text: "Doch. Bei Vorhaben über die Grenze gehört er an den Tisch, und wir arbeiten ihm zu." },
        { titel: "„Dazu schicke ich Ihnen einen Link.“", text: "Fragen beantworten wir im Gespräch. Unterlagen kommen danach, wenn sie Ihnen nützen." },
      ],
    },
    {
      art: "text", ton: "papier", auge: "Ihr Gegenüber", h2: "Wer mit Ihnen spricht.",
      absaetze: [
        "Florentine Lombardi oder Justin Schwarzott führt das Erstgespräch. Wer übernimmt, richtet sich nach Ihrem Anliegen und Ihrem Termin.",
        "Beide können Ihnen am Ende sagen, ob wir das Mandat annehmen würden. Sie werden nicht weitergereicht, um dasselbe noch einmal zu erzählen.",
      ],
      seite: { titel: "Gut zu wissen", punkte: ["Per Telefon oder Video", "Auf Deutsch oder Englisch", "Ihr Steuerberater darf gern dabei sein", "Vertraulich, auch wenn kein Mandat daraus wird"] },
    },
    { art: "bildband", bild: "tisch", film: "tisch", lage: "68% 50%", alt: "Ein leeres Blatt und ein Stift auf einer dunklen Schieferplatte, darüber das Schattenmuster eines Fensters.", satz: "Was ist? Was soll werden? Was steht im Weg?", zeile: "Drei Sätze auf einem Blatt. Damit fangen wir an." },
    {
      art: "fragen", ton: "tiefe", h2: "Vor dem Termin.",
      fragen: [
        { f: "Kostet das Erstgespräch etwas?", a: "Nein. Die ersten dreißig Minuten sind kostenfrei. Ein Honorar entsteht erst, wenn Sie uns schriftlich beauftragen." },
        { f: "Muss ich Zahlen offenlegen?", a: "Größenordnungen reichen: Umsatz, Zahl der Mitarbeiter, Höhe des Vorhabens. Genaue Unterlagen brauchen wir erst, wenn daraus ein Auftrag wird." },
        { f: "Was, wenn ich den Termin nicht halten kann?", a: "Sie verschieben ihn über den Link in der Bestätigung. Ein kurzer Anruf geht auch." },
        { f: "Mein Anliegen steht nicht auf der Liste.", a: "Vereinbaren Sie trotzdem einen Termin und schreiben Sie drei Sätze dazu. Passt es nicht zu uns, sagen wir Ihnen vorher Bescheid." },
      ],
    },
  ],
  verwandt: ["so-arbeiten-wir", "ueber-uns", "standortbestimmung"],
  schluss: { h2: "Der Platz gegenüber ist frei.", text: "Wählen Sie eine Zeit, die Ihnen passt. Wir bereiten uns vor.", bild: "sessel" },
};
export default s;
