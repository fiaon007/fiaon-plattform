// ============================================================================
// Agenten-Changelog — die agentengerechte Fassung unserer GitHub-Updates.
//
// Jeder echte GitHub-Push, der den Agenten betrifft, bekommt hier EINEN Eintrag
// in einfacher Sprache: „Was wurde gemacht" + „So bedienst du es" (Schritt für
// Schritt). Reine Commit-Texte sind zu technisch — das hier ist die Version,
// die der Agent versteht und bedienen kann. Neueste zuerst.
//
// VERBINDLICHE REGEL (siehe SYSTEM_DIAGNOSE.md 0.12):
// Jede Änderung, die im Agent-Portal SICHTBAR ist, bekommt im SELBEN Commit
// einen Eintrag hier — genauso verbindlich wie der Eintrag im CHANGELOG.md.
// Ein Update ohne Eintrag gilt als unfertig.
//
// ============================================================================
// DAS DATUM WIRD GELESEN, NICHT WEITERGEZÄHLT (19.08.2026)
//
// ── DER BEFUND ─────────────────────────────────────────────────────────────
// Diese Datei enthielt Einträge „Was am 30. und 31.08.2026 dazugekommen ist" —
// an einem 19.08.2026. Achtzehn Einträge lagen in der Zukunft, der vorderste
// zwölf Tage.
//
// ── DIE URSACHE, GEMESSEN (scripts/mess-update-daten.ts) ───────────────────
// Nicht die Systemuhr: Sie liefert den 19.08.2026, und der jüngste Commit im
// Repo trägt dasselbe Datum — beide kommen aus derselben Quelle. Auch kein
// Tippfehler: Der Versatz war nicht zufällig, sondern wuchs MONOTON.
//
//     Eintrag                       eingetragen   Commit       Versatz
//     2026-08-17-betrieb            17.08.        17.08.        0 Tage
//     2026-08-18-kundenweg          18.08.        17.08.       +1 Tag
//     2026-08-19-kundensicht        19.08.        17.08.       +2 Tage
//     2026-08-20-ablauf             20.08.        17.08.       +3 Tage
//     …
//     2026-08-31-richtiges-paket    31.08.        19.08.      +12 Tage
//
// Das ist die Signatur einer Gewohnheit: Jede Sitzung hat auf den obersten
// Eintrag gesehen und EINEN TAG DAZUGEZÄHLT, statt das Datum der Umgebung zu
// lesen. Am 17. und 18.08. liefen je mehrere Sitzungen — jede zählte weiter,
// und so wurde aus einem Tag Vorsprung ein knapper Monat.
//
// ── DIE KORREKTUR ──────────────────────────────────────────────────────────
// Alle 21 betroffenen `date`-Felder stehen jetzt auf dem Datum des Commits, der
// sie eingeführt hat. Dass mehrere Einträge denselben Tag tragen, ist richtig:
// An einem Tag liefen wirklich mehrere Sitzungen.
//
// ── WARUM DIE `id` IHR ALTES DATUM BEHÄLT ──────────────────────────────────
// Die `id` ist der stabile Schlüssel für den „gesehen"-Stand im Browser des
// Agenten (`getUnseenCount` sucht sie). Wer sie ändert, macht bei jedem
// Menschen alle Einträge wieder ungelesen. Sie ist ein SCHLÜSSEL, kein Datum —
// wer ein Datum braucht, nimmt `date`. Aus einer `id` eines Datum ableiten wäre
// derselbe Fehler wie oben, nur eine Ebene tiefer.
//
// ── DIE WAND ───────────────────────────────────────────────────────────────
// `scripts/pruef-daten-zukunft.ts` prüft ab jetzt, dass hier und im
// CHANGELOG.md kein Datum in der Zukunft liegt — gemessen gegen die ZEIT DER
// DATENBANK, nicht gegen die lokale Uhr. Eine Regel, die man sich merken muss,
// hat man schon vergessen.
// ============================================================================

export type UpdateCategory = "Neu" | "Verbessert" | "Behoben" | "Hintergrund" | "Geändert";

export interface AgentUpdate {
  /** Stabile, eindeutige ID (Datum + Kürzel) — steuert den „gesehen"-Status. */
  id: string;
  /** ISO-Datum (YYYY-MM-DD). */
  date: string;
  category: UpdateCategory;
  title: string;
  /** Ein-Satz-Zusammenfassung (immer sichtbar). */
  summary: string;
  /** Was konkret geändert wurde. */
  changes: string[];
  /** So bedienst du es — konkrete Schritte (optional). */
  howto?: string[];
  /** Direktlink in den passenden Bereich (optional). */
  link?: { href: string; label: string };
  /**
   * „Wichtig" markiert Änderungen, die der Agent kennen MUSS (neue Arbeitsweise,
   * geänderte Zuständigkeit, Geld). Sie erscheinen beim nächsten Login einmalig
   * als kurzer Hinweis — danach nie wieder.
   */
  important?: boolean;
}

// Neueste zuerst.
export const AGENT_UPDATES: AgentUpdate[] = [
  {
    // E-699 Teil 12 (02.01.2027): Vollmacht und Antrag unterschreiben im gemeinsamen Rahmen. Texte, Häkchen und Links sind gleich geblieben.
    id: "2027-01-02-e699-unterschrift",
    date: "2027-01-02",
    category: "Verbessert",
    title: "Kunden unterschreiben jetzt wie auf Papier",
    summary:
      "Die Seite, auf der Kunden ihre Vollmacht und ihren Antrag unterschreiben, sieht neu aus. Links, die schon verschickt sind, gelten weiter.",
    changes: [
      "Der Kunde sieht das ganze Schreiben als Blatt und unterschreibt darunter mit dem Finger, einem Stift oder der Maus.",
      "Er sieht immer, bei welchem Schritt er ist, zum Beispiel „Schritt 1 von 2“: zuerst die Vollmacht, danach der Antrag.",
      "Im PDF der Vollmacht stehen Unterschrift, Name und Datum jetzt immer zusammen auf einer Seite.",
    ],
    howto: [
      "Ein Kunde kommt nicht weiter? Der Knopf wird erst blau, wenn er unterschrieben und das Häkchen „gelesen“ gesetzt hat. Was noch fehlt, steht direkt unter dem Knopf.",
      "Verschrieben? Rechts unter der Fläche steht „Löschen“, dann beginnt er neu.",
      "Steht dort „Dieser Link ist abgelaufen“, findet der Kunde in seinem Bereich unter „Vorgänge“ einen neuen.",
    ],
  },
  {
    // E-699 Teil 11 (02.01.2027): Upload-Seite, Abmelden, Passwort und die kleinen Server-Seiten im gemeinsamen Rahmen. Abläufe und Links sind gleich geblieben.
    id: "2027-01-02-e699-kleine-seiten",
    date: "2027-01-02",
    category: "Verbessert",
    title: "Upload-Seite und deine Kalender-Seite sehen neu aus",
    summary:
      "Die Seiten hinter den Links in unseren E-Mails haben jetzt ein gemeinsames Aussehen. Die Links, die du schon verschickt hast, gelten weiter.",
    changes: [
      "Auf der Upload-Seite sieht der Kunde jede Unterlage als Zeile mit ihrem Stand: „Liegt vor“, „Fehlt noch“, „Wird geprüft“ oder „Bitte ergänzen“.",
      "Er kann mehrere Dateien auf einmal wählen, sieht kleine Vorschaubilder und beim Senden einen Balken, der mitläuft.",
      "Deine Kalender-Seite hat zwei klare Wege: „Auf iPhone oder Mac abonnieren“ und „Google: per URL hinzufügen“.",
    ],
    howto: [
      "Ein Kunde kommt mit dem Hochladen nicht zurecht? Er tippt auf „Datei oder Foto wählen“, danach unten auf den blauen Knopf „… hochladen“.",
      "Steht bei ihm „Bitte ergänzen“, ist die Datei da, aber unvollständig oder nicht lesbar. Er kann dieselbe Seite einfach noch einmal benutzen.",
      "Den Link zum Hochladen schickst du wie bisher aus der Akte.",
    ],
  },
  {
    // E-699 Teil 10 (02.01.2027): ein Überweisungszettel für Firma und Privat. Beträge, Bankdaten und Ablauf sind gleich geblieben.
    id: "2027-01-02-e699-zahlungsseite",
    date: "2027-01-02",
    category: "Verbessert",
    title: "Zahlungsseite für Kunden: ein Zettel, ein Knopf",
    summary:
      "Die Seite, auf der Kunden überweisen, sieht neu aus. Beträge, Bankdaten, Verwendungszweck und Ablauf sind gleich geblieben. Gut zu wissen, wenn dich ein Kunde beim Bezahlen anruft.",
    changes: [
      "Es gibt nur noch einen Zettel mit QR-Code und fünf Zeilen: Empfänger, IBAN, BIC, Betrag, Verwendungszweck. Neben jeder Zeile steht „Kopieren“.",
      "Am Rechner liegt der Zettel rechts. Am Telefon führt der Knopf „Zu den Zahlungsdaten“ dorthin.",
      "Die Anleitung passt sich an: Am Rechner scannt der Kunde den Code mit dem Handy. Am Telefon speichert er ihn und lädt ihn in seiner Banking-App hoch.",
      "Firmenkunden sehen nach der Zahlung die Urkunde mit dem Namen ihrer Gesellschaft, den Stand und ihre Unterlagen.",
      "Ist die Frist vorbei oder der Link falsch, steht dort jetzt, wohin der Kunde schreiben kann.",
    ],
    howto: [
      "Ein Kunde findet die IBAN nicht? Am Telefon soll er auf „Zu den Zahlungsdaten“ tippen.",
      "Die Banking-App liest den Code nicht? Dann jede Zeile einzeln kopieren. Wichtig ist der Verwendungszweck.",
      "„Ich habe die Überweisung getätigt“ ist nur eine Meldung. Bezahlt ist erst, was auf dem Konto angekommen ist.",
    ],
  },
  {
    // E-699 Teil 9 (02.01.2027): das Kundenportal „Mein Auftrag“ im gemeinsamen Maß der Website. Menü, Seitennamen und Abläufe sind gleich geblieben.
    id: "2027-01-02-e699-kundenportal",
    date: "2027-01-02",
    category: "Verbessert",
    title: "Kundenportal von FIAON Global: neues Aussehen, gleiche Wege",
    summary:
      "Firmenkunden sehen ihr Portal jetzt in einem neuen Kleid: oben eine Stadt am Wasser mit dem Namen ihrer Gesellschaft, darunter der nächste Schritt. Menü, Seitennamen und Knöpfe heißen wie bisher.",
    changes: [
      "Die Übersicht zeigt oben drei Felder: „Gerade“ (was läuft und was der Kunde tun kann), „Ihr Weg“ (die nächsten Stationen) und „Ihr Ansprechpartner“ mit allen Rufnummern.",
      "Jede Unterseite hat ein eigenes Bild im Kopf. Am Telefon steht alles untereinander, mit großen Knöpfen.",
      "Auf „Ihr Weg“ liegen Zusatzangaben hinter dem Wort „Angaben“. Ein Tipp klappt sie auf.",
      "Im Tresor steht neben jedem Dokument ein kleines „i“. Es erklärt in einem Satz, was das Dokument ist.",
      "Ist die Verbindung kurz weg, bleibt das Portal offen und lädt von selbst nach. Vorher landete der Kunde auf der Seite „Zugang zu Ihrem Auftrag“.",
    ],
    howto: [
      "Öffne in der Akte oben „Kundenansicht“. Dann siehst du genau, was dein Kunde sieht.",
      "Ein Kunde will schreiben oder etwas schicken: Auf der Übersicht stehen ganz oben „Nachricht schreiben“ und „Unterlage hochladen“.",
      "Ein Kunde soll unterschreiben: Der blaue Knopf „Jetzt unterschreiben“ steht auf der Übersicht im Feld „Gerade“.",
    ],
  },
  {
    // E-699 Teil 7 (02.01.2027): ein gemeinsamer Rahmen für alle Anmeldungen und persönlichen Links. Ablauf und Regeln sind gleich geblieben.
    id: "2027-01-02-e699-anmeldeseiten",
    date: "2027-01-02",
    category: "Verbessert",
    title: "Anmeldeseiten für Kunden sehen neu aus: links das Formular, rechts eine Tür",
    summary:
      "Alle Seiten, auf denen sich Kunden anmelden oder einen persönlichen Link öffnen, haben jetzt dasselbe ruhige Aussehen. Der Ablauf ist gleich geblieben. Gut zu wissen, wenn dich ein Kunde anruft und nicht hineinkommt.",
    changes: [
      "Firmenkunden (fiaon.com/business/login): erst E-Mail und Passwort, dann „Weiter“, dann der Code aus der E-Mail. Die Tür auf dem Bild geht mit jedem Schritt weiter auf.",
      "Privatkunden (fiaon.com/app/login): E-Mail und Passwort. Darunter steht „Anmelde-Link per E-Mail schicken“ für alle, die ihr Passwort nicht wissen.",
      "Die Seite, auf der Kunden ihre Telefonnummer berichtigen, spricht sie jetzt mit „Sie“ an.",
      "Neue Kollegen bekommen ihren Zugang auf einer neuen Seite. Der Code dafür kommt weiter getrennt vom Link.",
    ],
    howto: [
      "Ein Kunde kommt nicht hinein? Öffne dieselbe Seite wie er und geh die Schritte mit ihm durch.",
      "Passwort vergessen: Der Link steht rechts über dem Passwort-Feld. Die E-Mail kommt gleich danach, manchmal liegt sie im Spam-Ordner.",
      "Firmenkunden ohne Passwort wählen unten „Link zu „Mein Auftrag“ anfordern“.",
    ],
  },
  {
    // E-699 Nachtrag (01.01.2027): Muster mit Rückblick brach die Haupt-Datei in Safari vor 16.4 ab. Prüfstand: scripts/pruef-alte-iphones.ts.
    id: "2027-01-01-e699-aeltere-iphones",
    date: "2027-01-01",
    category: "Behoben",
    title: "Website, Antrag und Login öffnen sich wieder auf älteren iPhones",
    summary:
      "Auf iPhones mit altem iOS (vor 16.4, zum Beispiel iPhone 7) blieb die Seite seit dem 13. November leer. Das ist behoben. Hat dir jemand gesagt „Bei mir ist die Seite weiß“? Dann bitte noch einmal öffnen lassen.",
    changes: [
      "Betroffen waren der Antrag, die Anmeldung und die Startseite aus den Anzeigen, auf anderen Seiten fehlten Gestaltung und Knöpfe.",
      "Neuere iPhones, Android und Computer waren nie betroffen.",
    ],
    howto: [
      "Sagt ein Kunde, die Seite sei leer: Seite einmal schließen und neu öffnen lassen.",
      "Bleibt sie leer, frag nach dem Telefon und der iOS-Version (Einstellungen, Allgemein, Info) und gib beides ans Büro weiter.",
    ],
  },
  {
    // E-699 (01.01.2027): neue Gestaltung der Privat-Seiten. Ablauf, Preise und Wortlaute sind gleich geblieben.
    id: "2027-01-01-e699-privatseiten",
    date: "2027-01-01",
    category: "Verbessert",
    title: "Privatkunden: Website, Antrag und Zahlungsseite sehen neu aus",
    summary:
      "Alle Seiten für Privatkunden haben eine neue, ruhigere Gestaltung. Schritte, Preise und Texte sind gleich geblieben. Wichtig, wenn du mit einem Kunden am Telefon durch den Antrag oder die Zahlung gehst.",
    changes: [
      "Antrag: Oben zeigen fünf feine Linien, wie weit der Kunde ist. Die Reihenfolge der Schritte ist dieselbe.",
      "Zahlungsseite: Empfänger, IBAN und Verwendungszweck stehen zusammen auf einem hellen Zettel, mit einem Knopf zum Kopieren je Zeile.",
      "Termin buchen und absagen, Zustimmung, Kündigung und Passwort: gleiche Funktion, neues Aussehen.",
      "Rechtsseiten: AGB und Datenschutz haben jetzt ein Inhaltsverzeichnis. Der Wortlaut ist unverändert.",
      "Die Zahlungsseite für Firmenkunden (FIAON Global) ist unverändert.",
    ],
    howto: [
      "Öffne beim Gespräch dieselbe Seite wie der Kunde, zum Beispiel fiaon.com/antrag, dann seht ihr beide das Gleiche.",
    ],
  },
  {
    // E-700 (01.01.2027): Fristen in Werkzeug und Academy berichtigt (Beleg: Verhaltensregeln der Auskunfteien vom 25.05.2024, SCHUFA).
    id: "2027-01-01-e700-loeschfristen",
    date: "2027-01-01",
    category: "Behoben",
    title: "Privatkunden: Zwei Löschfristen in Werkzeug und Academy sind berichtigt",
    summary:
      "Das Werkzeug für Löschfristen und die Academy nennen jetzt die richtige Frist für offene Forderungen und das richtige Datum der 100-Tage-Regel. Auch Kreditanfragen sind auf dem Stand des neuen SCHUFA-Scores.",
    changes: [
      "Offene Forderung: drei Jahre ab der Meldung. Jede neue Meldung des Gläubigers startet die Frist neu. Vorher stand dort „keine Löschfrist“.",
      "100-Tage-Regel: Sie gilt seit dem 1. Januar 2025, auch für ältere Einträge. Gerechnet werden 18 Monate ab der Zahlung.",
      "Kreditanfragen zählen im SCHUFA-Score seit März 2026 nicht mehr. Anfragen für Girokonten und Kreditkarten zählen mit.",
    ],
    howto: [
      "Öffne wie gewohnt das Werkzeug für Löschfristen und wähle die Art des Eintrags. Den Satz für den Kunden kannst du direkt übernehmen.",
    ],
  },
  {
    // E-692 (31.12.2026): der ganze neue Ablauf in acht Schritten. Die Einzelheiten stehen in den Einträgen darunter.
    id: "2026-12-31-ablauf-auf-einen-blick",
    date: "2026-12-31",
    category: "Geändert",
    title: "Global: Der neue Ablauf auf einen Blick. So arbeiten wir ab heute",
    important: true,
    summary:
      "Von der Anfrage bis zur Finanzierung in acht Schritten. Jeder hat genau einen Teil, und die Übergabe kommt von selbst als Aufgabe. Die Einzelheiten stehen in den Einträgen darunter.",
    changes: [
      "1. Anfrage: Ein Interessent meldet sich und bekommt seine Prüfungsseite per E-Mail. Mit seinem Ja führt ihn Mara auch auf WhatsApp dorthin.",
      "2. Prüfung: Sie dauert etwa vier Minuten. Hört er mittendrin auf, erinnern ihn E-Mail und WhatsApp und öffnen genau diese Stelle. Einen Anruf gibt es nur, wenn er Hilfe möchte.",
      "3. Entscheidung: Justin liest den Prüfbericht und nimmt an. Passt es nicht, bekommt der Kunde eine freundliche Absage per E-Mail.",
      "4. Glückwunsch: Die E-Mail mit Vertrag und Rechnung geht sofort hinaus. Der Vertrieb ruft binnen zwei Stunden an, gratuliert und öffnet danach die WhatsApp-Gruppe.",
      "5. Start: erst die Zahlung, dann der Reisepass. Alles andere kommt erst, wenn die Gründungskosten da sind. Das gilt bei jedem Kunden.",
      "6. Gründung: Am Tag der Zahlung bekommt das Back Office die Aufgabe „Gründung bestellen“: US-Telefonnummer, Adresse mit Post-Service, Gesellschaft und EIN.",
      "7. Konto und Karte: Steht die EIN auf „erledigt“, kommt die Aufgabe „Konto und Karte eröffnen“. Die Konto-Hilfe erklärt dem Kunden jedes Feld.",
      "8. Finanzierung: Justin bereitet den Antrag vor, stellt ihn und begleitet den Kunden.",
    ],
    howto: [
      "Dashboard öffnen: Dort steht zuerst, was heute auf dich wartet. Alles Weitere findest du unter „Tasks“.",
      "Sag immer „Prüfung“, nie „Angebot“. Sag „angenommen“, nie „genehmigt“, und nenn nie einen Tag für die Auszahlung.",
      "Sprich Preise nicht von selbst an. Fragt der Kunde, antwortest du ruhig und kurz.",
    ],
  },
  {
    // E-692 (31.12.2026): Leads nur noch über E-Mail und WhatsApp, zuerst die Prüfung, ein Anruf nur bei Hilfe-Wunsch.
    id: "2026-12-31-e692-zuerst-die-pruefung",
    date: "2026-12-31",
    category: "Geändert",
    title: "Global: Neue Leads machen zuerst ihre Prüfung. Du rufst an, wenn jemand Hilfe möchte",
    important: true,
    summary:
      "Neue Leads bekommen ihre Prüfung per E-Mail und WhatsApp. Eine Anruf-Aufgabe gibt es nur noch, wenn ein Lead wirklich Hilfe braucht. Dein wichtigster Anruf ist der nach der Annahme: gratulieren und durch Zahlung und Reisepass führen.",
    changes: [
      "Neue Leads musst du nicht mehr sofort anrufen. E-Mail und WhatsApp führen sie 28 Tage lang durch ihre Prüfung.",
      "Möchte ein Lead Hilfe oder schreibt er uns, bekommst du sofort eine Aufgabe. Er steht dann ganz oben unter „Warten auf dich“.",
      "Läuft eine Prüfung, steht der Lead nicht mehr in „Jetzt dran“. Unter „Meine“ und „Alle“ findest du ihn mit der Marke „Prüfung läuft“. Anrufen darfst du trotzdem jederzeit.",
      "Endet die Prüfung ohne Abschluss, kommt der Lead von selbst zurück in deine Liste.",
      "Sagt ein Lead sein Gespräch ab und seine Prüfung läuft noch, steht das nur im Verlauf. Du musst nichts neu vereinbaren.",
      "Verlässt jemand seine Prüfung mittendrin, bekommst du keine Aufgabe mehr (die gab es seit dem 30.12.). E-Mail und WhatsApp erinnern ihn an genau diese Stelle.",
      "Erreicht einen neuen Lead drei Stunden lang nichts von uns, bekommst du die Aufgabe „Kontaktweg klären, bitte anrufen“ mit dem Grund.",
      "Ist eine alte Aufgabe „bittet um einen Anruf“ plötzlich erledigt, macht dieser Lead schon seine Prüfung. Der Grund steht an der Aufgabe. Hast du ihm einen Rückruf zugesagt, bleibt sie offen.",
    ],
    howto: [
      "Startseite → zuerst „Glückwunsch-Anrufe“, dann „Warten auf dich“ → Namen antippen → „Karte öffnen“ → anrufen → Ergebnis eintragen.",
      "Firmen → „Meine“ oder „Alle“: Hier stehen auch die Leads, deren Prüfung gerade läuft.",
      "Ruft ein Lead dich an, öffne seine Karte und geht seine Prüfung gemeinsam durch.",
    ],
  },
  {
    // E-693 (31.12.2026): Aufgaben-Mails und Terminbestätigungen kommen wieder an.
    id: "2026-12-31-e693-aufgaben-mails",
    date: "2026-12-31",
    category: "Behoben",
    title: "Aufgaben-Mails kommen wieder bei allen im Team an",
    summary:
      "Bei einer Person im Team kamen seit dem 17.12. keine E-Mails zu neuen Aufgaben und Rückrufen an. Das ist behoben.",
    changes: [
      "Jede neue Aufgabe und jeder fällige Rückruf meldet sich wieder per E-Mail.",
      "Bucht ein Interessent mit eigener Prüfungsseite ein Gespräch, bekommt er wieder die Bestätigung und die Erinnerung.",
    ],
  },
  {
    // E-690 (31.12.2026): Konto-Hilfe, jedes Feld im Antrag mit einem Klick erklärt.
    id: "2026-12-31-e690-konto-hilfe",
    date: "2026-12-31",
    category: "Neu",
    title: "Global: Konto-Hilfe. Hängt ein Kunde an einem Feld, schickst du ihm mit einem Klick die Erklärung",
    important: true,
    summary:
      "In der Akte steht unter „Konten & Karten“ jetzt jedes Feld aus den Anträgen für US-Konto und Kreditkarte: was gemeint ist, was hineingehört und der Wert aus der Akte zum Kopieren.",
    changes: [
      "„Hilfe schicken“ sendet dem Kunden genau die Erklärung zu diesem Feld. Hat er in den letzten 24 Stunden auf WhatsApp geschrieben, geht sie per WhatsApp, sonst per E-Mail von welcome@.",
      "„Feld suchen“ findet das Feld nach dem englischen Wort, das der Kunde gerade liest, zum Beispiel address.",
      "Die häufigste Falle ist erklärt: Bei der Firma steht die US-Adresse, bei der Person die private Wohnadresse.",
      "Ganz unten steht „Was tun, wenn …“: Kunde kommt nicht weiter, Rückfrage der Bank, Ausweisprüfung klappt nicht.",
      "Passwort, Code, Ausweis, Geburtsdatum und EIN trägt immer nur der Kunde ein. Frag bitte nie danach.",
      "Der Bereich ist dran, sobald die Firma gegründet und die EIN da ist. Am Anfang gibt es weiter nur Zahlung und Reisepass.",
    ],
    howto: [
      "Global › Kunde öffnen › „Gründung & Fahrplan“ › „Konten & Karten“ › „Konto-Hilfe“. Oben „Konto“ oder „Kreditkarte“ wählen.",
      "Feld suchen oder Schritt antippen → „Hilfe schicken“. Unter dem Knopf steht dann, wann und wie die Hilfe hinausging.",
      "Unter „Mehr“ steht der ganze Text. Du kannst ihn kopieren, zum Beispiel für die WhatsApp-Gruppe, oder selbst in WhatsApp öffnen.",
    ],
  },
  {
    // E-691 (31.12.2026): Links im WhatsApp-Raum; Wortlaut des Glückwunsch-Anrufs (Nachtrag zu E-688).
    id: "2026-12-31-e691-links-und-anruf",
    date: "2026-12-31",
    category: "Verbessert",
    title: "Global: Links in WhatsApp anklicken, und so fragst du freundlich nach der Zahlung",
    important: true,
    summary:
      "Links in WhatsApp-Nachrichten öffnen sich jetzt mit einem Klick. Der Leitfaden für den Glückwunsch-Anruf hat neue Sätze für Zahlung, nächste Schritte und Kundenportal.",
    changes: [
      "WhatsApp-Raum: Jeder Link in einer Nachricht ist unterstrichen und öffnet einen neuen Tab. Dein Klick zählt nicht als Besuch des Kunden.",
      "Zahlung: „Wenn Sie so freundlich wären, überweisen Sie bitte zeitnah die Gründungskosten. Für wann darf ich der Buchhaltung melden, dass die Zahlung eingeht?“",
      "Nächste Schritte: Ein Satz genügt. „Während Sie die Zahlung tätigen, leiten wir bereits Ihre US-Telefonnummer, Ihre US-Adresse und Ihre Gesellschaft ein.“ Mehr nur, wenn der Kunde nachfragt.",
      "Kundenportal: Der Zugang kommt in einer zweiten E-Mail, „Ihr persönlicher Zugang zu FIAON Global“. Dort legt der Kunde sein Passwort fest und lädt den Reisepass hoch.",
    ],
    howto: [
      "Startseite → „Glückwunsch-Anrufe“ → Namen antippen. Die neuen Sätze stehen im Leitfaden, einfach ablesen.",
      "Nennt der Kunde einen Tag für die Zahlung, trag ihn beim Ergebnis „Erreicht, überweist“ ein.",
    ],
  },
  {
    // E-683 (31.12.2026): die Prüfung läuft über E-Mail und WhatsApp.
    id: "2026-12-31-e683-pruefung-whatsapp",
    date: "2026-12-31",
    category: "Neu",
    title: "Global: Mara führt Leads jetzt auch auf WhatsApp durch die Prüfung",
    important: true,
    summary:
      "Leads bekommen jeden Tag höchstens eine E-Mail und eine WhatsApp zu ihrer offenen Prüfung. Der Knopf öffnet genau die Stelle, an der sie aufgehört haben.",
    changes: [
      "Jeder macht zuerst die Prüfung. Das steht jetzt überall: auf der Website vor dem Kalender, in allen E-Mails und bei Mara. Ein Gespräch gibt es nur noch, wenn jemand wirklich Hilfe braucht.",
      "Die Erinnerungen laufen 28 statt 14 Tage, jeden Tag mit einem anderen Text und zu einer anderen Uhrzeit. So lange bleibt auch die Prüfungsseite offen.",
      "Mara antwortet auf Fragen zur Prüfung sofort und hilft an der richtigen Stelle weiter. Preise nennt sie nur, wenn jemand danach fragt.",
      "Schreibt ein Lead mit uns, ist an diesem Tag Ruhe. Sagt er ab oder schreibt STOPP, enden alle Erinnerungen, auch die E-Mails.",
      "Hat er unterschrieben, liegt der Auftrag bei der Geschäftsführung. Nach der Annahme beginnt dein Teil mit dem Glückwunsch-Anruf.",
    ],
    howto: [
      "Du musst nichts einschalten. Den ganzen Chat siehst du wie gewohnt in der Karte des Leads.",
      "Fragt dich jemand nach einem Termin, schick ihm zuerst seinen Prüfungslink und hilf ihm bei der Frage, an der er hängt.",
    ],
  },
  {
    // E-688 (31.12.2026): „Nicht erreicht“ schreibt dem Kunden; am Anfang nur Zahlung und Reisepass; die Gruppe nach dem Gespräch.
    id: "2026-12-31-e688-nicht-erreicht",
    date: "2026-12-31",
    category: "Neu",
    title: "Global: Nicht erreicht? Ein Klick schickt Glückwunsch und Rechnung per E-Mail und WhatsApp",
    important: true,
    summary:
      "Geht ein neuer Kunde nicht ans Telefon, bekommt er deinen Glückwunsch und den Link zur Rechnung sofort schriftlich. Und am Anfang gibt es bei jedem Kunden nur zwei offene Punkte: erst die Zahlung, dann der Reisepass.",
    changes: [
      "Wähle beim Ergebnis „Nicht erreicht“. Darunter siehst du den Text und den Knopf „Speichern, E-Mail und WhatsApp senden“. Höchstens einmal am Tag je Kunde.",
      "Speicherst du ohne Nachricht, sagt dir die Plattform, dass der Kunde noch nichts bekommen hat. Fehlt dir der Knopf, lade die Seite einmal neu (F5).",
      "Kann die Plattform die WhatsApp nicht selbst schicken, öffnet sich WhatsApp mit dem fertigen Text. Dann drückst du dort nur noch auf Senden.",
      "Schreibt der Kunde auf WhatsApp zurück, steht seine Antwort oben in der Zeile.",
      "Offen sind am Anfang nur Zahlung und Reisepass. Alle anderen Unterlagen kommen erst, wenn die Rechnung bezahlt ist. Bitte frag vorher nach nichts anderem.",
      "Die WhatsApp-Gruppe kommt jetzt nach dem Gespräch: Erst trägst du „Erreicht“ ein, dann öffnet sich der Schritt mit Namen und Begrüßung zum Kopieren.",
      "WhatsApp-Raum: Der runde Telefonknopf liegt nicht mehr auf „Senden“.",
    ],
    howto: [
      "Startseite → „Glückwunsch-Anrufe“ → Namen antippen → anrufen → „Ergebnis eintragen“ → „Nicht erreicht“ → „Speichern, E-Mail und WhatsApp senden“. Nach 30 Minuten noch einmal anrufen.",
      "Kunde erreicht? „Erreicht, überweist“ mit Tag eintragen und speichern. Direkt darunter steht dann die WhatsApp-Gruppe.",
    ],
  },
  {
    // E-680 (31.12.2026): der Glückwunsch-Anruf nach der Annahme.
    id: "2026-12-31-e680-glueckwunsch-anruf",
    date: "2026-12-31",
    category: "Neu",
    title: "Global: Glückwunsch-Anruf binnen zwei Stunden, danach die WhatsApp-Gruppe",
    important: true,
    summary:
      "Nimmt Justin einen Auftrag an, bekommt der Kunde sofort eine Glückwunsch-Mail. Im selben Moment steht der Anruf auf deiner Startseite, mit Uhrzeit und Leitfaden.",
    changes: [
      "Neue Kachel „Glückwunsch-Anrufe“ ganz oben. Die Frist sind zwei Stunden, Montag bis Freitag zwischen 9 und 20 Uhr. Eine halbe Stunde vorher erinnern wir dich.",
      "Der Leitfaden steht Satz für Satz daneben: gratulieren, Rechnung heute überweisen, US-Telefonnummer, Gesellschaft mit Adresse, Post und Assistenz, US-Konto, US-Kreditkarte, Finanzierung.",
      "WhatsApp-Gruppe: Den Gruppennamen mit Client-ID und Vertragsnummer und die Begrüßung kopierst du mit einem Klick, den Kontakt lädst du dir aufs Handy.",
      "Hat der Kunde bezahlt und steht die EIN, bekommt die Person für Konto und Karten ihre Aufgabe von selbst.",
    ],
    howto: [
      "Startseite → „Glückwunsch-Anrufe“ → Namen antippen → rechts von oben nach unten: lesen, anrufen, Leitfaden durchgehen, Ergebnis eintragen, WhatsApp-Gruppe erstellen und „Die Gruppe steht“ drücken.",
    ],
  },
  {
    // E-682 (31.12.2026): Titel im Namen.
    id: "2026-12-31-e682-titel-im-namen",
    date: "2026-12-31",
    category: "Behoben",
    title: "Global: Ein Titel wie „Dipl.-Ing.“ landet nicht mehr als Nachname im Vertrag",
    summary:
      "Schreibt ein Kunde seinen Titel hinter den Namen, erkennt das System ihn jetzt. Auf der Prüfungsseite steht der richtige Name.",
    changes: [
      "Titel vor oder hinter dem Namen werden erkannt und getrennt: Dr., Prof., Dipl.-Ing., Mag., MBA, MSc und viele mehr.",
      "Sieht ein Nachname trotzdem wie ein Titel aus, bestätigt der Kunde auf seiner Seite, dass sein Name genau so in seinem Reisepass steht. Erst dann geht es weiter.",
      "Legst du selbst ein Angebot an, nimmt das Feld einen Titel allein nicht mehr als Vor- oder Nachnamen an.",
    ],
    howto: [
      "Fragt ein Kunde nach dem Haken bei seinem Namen: „Bitte tragen Sie Vor- und Nachnamen genau so ein, wie sie in Ihrem Reisepass stehen, und setzen Sie dann den Haken.“",
    ],
  },
  {
    // E-679 (31.12.2026): überall derselbe Prüfungsweg.
    id: "2026-12-31-e679-pruefungsweg",
    date: "2026-12-31",
    category: "Geändert",
    title: "Global: Auf der ganzen Website heißt es jetzt „Prüfung starten“",
    summary:
      "Jeder Hauptknopf auf fiaon.com für Unternehmen führt in dieselbe Prüfung. Website, Mara und du sagen jetzt dasselbe Wort: Prüfung, nie Angebot.",
    changes: [
      "Der Knopf „Angebot anfordern“ heißt überall „Prüfung starten“, auch auf Englisch („Start your assessment“).",
      "Auch wer aus Österreich kommt, Florida oder Wyoming möchte oder schon eine US-Gesellschaft hat, startet dort selbst. Vorher ging das nur über ein Gespräch.",
      "Persönlich bleibt der Weg nur ab 1 Mio. US-Dollar, ohne Finanzierung und für andere Länder.",
      "Die Sätze im Leitfaden und in „Der Weg zum Angebot“ sind angepasst.",
    ],
    howto: [
      "Fragt der Kunde am Telefon, wo er anfängt: „Auf fiaon.com klicken Sie auf ‚Prüfung starten‘.“ Danach öffnet sich seine Prüfungsseite, und du siehst seinen Stand wie gewohnt.",
    ],
  },
  {
    // E-672 (30.12.2026): abgebrochen und genau dort weitermachen.
    id: "2026-12-30-e672-weitermachen",
    date: "2026-12-30",
    category: "Neu",
    title: "Global: Du siehst, wo der Kunde in seiner Prüfung steht, und machst genau dort weiter",
    summary:
      "Jede Eingabe in der Prüfung wird jetzt sofort gespeichert. Verlässt ein Kunde die Seite, macht er später genau dort weiter, auch auf einem anderen Gerät. Du siehst denselben Stand wie er.",
    changes: [
      "Unter „Offene Angebote“ und auf der Firmenkarte steht „So weit ist der Kunde“: der Schritt, was noch fehlt und wann er zuletzt da war.",
      "„Prüfung fertigstellen“ öffnet genau die offene Stelle, mit allem, was der Kunde schon eingetragen hat.",
      "Verlässt dein Kunde die Seite mittendrin, bekommst du wenige Minuten später eine Aufgabe mit dem Schritt, der noch fehlt. Macht er weiter, wird sie von selbst auf den neuen Stand gebracht oder geschlossen.",
      "Unterschreiben kann nur der Kunde selbst, an seinem Gerät.",
    ],
    howto: [
      "Aufgabe öffnen → anrufen → „Prüfung fertigstellen“ → die offenen Fragen gemeinsam durchgehen.",
      "Fehlt nur noch die Unterschrift: „Link kopieren“ und dem Kunden schicken. Er landet direkt bei der Unterschrift.",
    ],
  },
  {
    // E-670 (30.12.2026): die Anrufliste im Back Office.
    id: "2026-12-30-e670-anrufliste",
    date: "2026-12-30",
    category: "Neu",
    title: "Back Office: Die Anrufliste für offene Rechnungen und offene Prüfungen",
    summary:
      "Wer im Back Office Kunden anruft, findet sie jetzt auf der Startseite in zwei Kacheln. Rechts steht alles zum Kunden: was du wissen musst, was du sagst, und die Knöpfe dazu.",
    changes: [
      "Zwei neue Kacheln: „Anrufen: offene Rechnungen“ und „Anrufen: offene Prüfungen“. Sie erscheinen nur, wenn dir jemand Kunden zum Anrufen gegeben hat.",
      "Ein Knopf schickt dem Kunden seine Prüfung noch einmal per E-Mail. Eine abgelaufene Prüfung öffnet er dabei wieder für sieben Tage.",
      "Hat der Kunde eine Frage, bekommt der Vertrieb sie sofort als Aufgabe und ruft zurück.",
      "Zahlt der Kunde oder startet er seine Prüfung, verschwindet die Zeile von selbst.",
    ],
    howto: [
      "Dashboard → Kachel antippen → links den Namen, rechts von oben nach unten: lesen, anrufen, wenn nötig noch einmal senden, Ergebnis eintragen, „Speichern“.",
    ],
  },
  {
    // E-669 (30.12.2026): der neue Prüfungsweg für Global-Kunden.
    id: "2026-12-30-e669-pruefung-wahl",
    date: "2026-12-30",
    category: "Neu",
    title: "Global: Neue Prüfungsseite mit Bundesstaat, US-Bankkonto und US-Kreditkarte",
    summary:
      "Global-Kunden gehen ihre Prüfung jetzt Schritt für Schritt durch. Sie wählen Bundesstaat, Konto und Karte selbst und sehen ihre Konditionen in einfachen Worten.",
    changes: [
      "Drei Bundesstaaten zur Wahl: Florida (US-Geschäft und Finanzierung), Delaware (nur Finanzierung), Wyoming (Investoren und Finanzierung). Der Preis ist überall gleich.",
      "Der Kunde wählt US-Bankkonto (immer dabei) und US-Kreditkarte. Die Auswahl steht bei der Prüfung in der Nachricht an uns.",
      "Beim Kapital stehen die Konditionen: sechs Monate keine Raten, ab dem 18. Monat 1,5 % Zins, danach 0,5 Prozentpunkte mehr je Jahr.",
      "Bei neuen Seiten wird das Erfolgshonorar erst mit der Ausstellung der Bürgschaft fällig, mit 14 Tagen Zahlungsziel. Schon verschickte Seiten behalten ihren Vertrag.",
      "„Folgetermin eintragen“ schickt die Prüf-Mail automatisch mit, wenn sie noch nicht draußen ist. So wartet kein Kunde mehr auf eine zugesagte Mail.",
      "Öffnet ein Kunde eine alte Mail, landet er direkt auf seiner neuen Prüfung.",
    ],
    howto: [
      "Im Gespräch: Bitten Sie den Kunden, seinen persönlichen Link zu öffnen, und gehen Sie die Schritte gemeinsam durch. Für die Handynummer bekommt er einen Code per SMS.",
      "Fragt er nach dem Honorar: Die Rechnung kommt erst, wenn wir die Bürgschaft für seine Finanzierung ausstellen. Er hat dann 14 Tage Zeit.",
    ],
  },
  {
    // E-646 (28.12.2026): neue Vertragsart „Folgevertrag“. Hier steht nur, was das Team davon merkt.
    id: "2026-12-28-e646-folgevertrag",
    date: "2026-12-28",
    category: "Neu",
    title: "Global-Akte: Der „Folgevertrag“ für eine neue Gesellschaft",
    summary:
      "Führt ein Klient sein Vorhaben über eine neue US-Gesellschaft weiter, bekommt sie eine eigene Akte. Die Gründung trägt FIAON, es gibt keine Rechnung.",
    changes: [
      "In der neuen Akte steht unter „Stand“ der Block „Folgevertrag“: keine Rechnung, keine Frist, keine Geld-zurück-Garantie.",
      "In der bisherigen Akte steht nach der Unterschrift, dass die Garantie aufgehoben ist und über welchen Vertrag es weitergeht. Die bisherige Gesellschaft bleibt bestehen.",
    ],
    howto: [
      "Global-Akte öffnen → Reiter „Stand“ → Block „Folgevertrag“ lesen. Konto, Karten und Finanzierung laufen nur noch über die neue Gesellschaft.",
    ],
  },
  {
    // E-641 (24.12.2026): EIN-Dauer im Arbeitsablauf und im Fachwissen berichtigt.
    id: "2026-12-24-e641-ein-dauer",
    date: "2026-12-24",
    category: "Geändert",
    title: "EIN: Die Nummer kommt per Fax zuletzt innerhalb von zwei Wochen",
    summary:
      "Im Arbeitsablauf der Gründung standen noch sechs bis acht Wochen. In unseren Akten ging es zuletzt deutlich schneller. "
      + "Die Webseiten sagen jetzt dasselbe.",
    changes: [
      "Arbeitsablauf, Schritt „EIN“: zuletzt innerhalb von zwei Wochen, über Feiertage auch länger. Der EIN-Brief kommt vier bis fünf Wochen später.",
      "Die US-Steuerbehörde IRS nennt für das Fax in der Regel vier Werktage.",
      "Telefonisch gibt es die EIN nur für Gesellschaften, die außerhalb der USA gegründet wurden. Für unsere Gesellschaften bleibt es beim Fax.",
    ],
    howto: [
      "Fragt ein Klient nach der Dauer, sag: „zuletzt innerhalb von zwei Wochen, über Feiertage auch länger“. Sonst ist nichts zu tun.",
    ],
  },
  {
    // E-567/E-607 (21.12.2026): Schlussrunde Office-Neubau. Nur was das Team merkt.
    id: "2026-12-21-e567-office-fertig",
    date: "2026-12-21",
    category: "Neu",
    important: true,
    title: "Das ganze Office im neuen, ruhigen Look – und die Kundenakte als Cockpit",
    summary:
      "Fast alle Räume sehen jetzt gleich aus: hell, klar, ohne Blau. Bedient wird alles wie vorher. Die Kundenakte zeigt dir zuerst den einen nächsten Schritt.",
    changes: [
      "Kundenakte: Oben stehen Name, Stand und Anrufen, WhatsApp, E-Mail, Termin. Die dunkle Karte „Als Nächstes“ sagt dir den einen nächsten Schritt.",
      "Darunter vier Zahlen – Stufe, Bezahlt, Bonität, Unterlagen – und fünf Reiter: Überblick, Antrag & Daten, Geld, Gespräche & Mails, Dokumente. Halb Getipptes bleibt beim Wechseln stehen.",
      "Neu im hellen Look: Aufgaben, Back Office, Offene Angebote, Firmen, Kalender, WhatsApp, Academy, Wallet, Tagesbericht, More, Copilot, Mails, Startgespräche, Anmeldung.",
      "Rückmeldungen stehen immer im Bild, auch wenn der Knopf weit unten ist. Am Handy führt „Zurück“ an dieselbe Stelle.",
      "Telefon: „Ohne Aufzeichnung fortsetzen“ zeigt „beendet“ nur noch, wenn es wirklich bestätigt ist. Klappt es nicht, steht dort, was du tun sollst.",
      "„Bist du noch da?“ kommt nicht mehr mitten in einem Gespräch.",
    ],
    howto: [
      "Office › Kunden: Öffne eine Kundenakte und starte dort den Rundgang. Er zeigt dir die neuen Teile.",
    ],
  },
  {
    // E-611 (21.12.2026): Justins Anrufseite für die Global-Leads. Hier steht nur, was das Team davon merkt.
    id: "2026-12-21-e611-gespraechsprotokoll-lead",
    date: "2026-12-21",
    category: "Verbessert",
    title: "Lead-Karte: Das Gesprächsprotokoll steht jetzt richtig im Verlauf",
    summary:
      "Nach einem aufgenommenen Telefonat mit einem Firmen-Lead schreibt die KI ein Protokoll in die Karte. Es heißt dort jetzt "
      + "„Gesprächsprotokoll“ und zählt nicht mehr als eigener Anruf.",
    changes: [
      "Vorher stand das Protokoll als zweiter Anruf im Verlauf. Dadurch stimmte die Zahl der Versuche nicht, und das letzte Ergebnis war verdeckt.",
      "Jetzt siehst du beides sauber getrennt: den Anruf mit deinem Ergebnis und darunter das Gesprächsprotokoll.",
      "Justin ruft Global-Leads jetzt auch selbst an. Hat er einen Rückruf vereinbart, steht sein Name dabei. Diesen Anruf macht er.",
    ],
    howto: [
      "Office › Firmenkunden: Öffne einen Lead und sieh in den Verlauf. Zu tun ist nichts.",
    ],
  },
  {
    // E-611 (21.12.2026): was beim Umbau am gemeinsamen Telefon für alle besser wurde (client/src/components/Softphone.tsx).
    id: "2026-12-21-e611-telefon-sauber",
    date: "2026-12-21",
    category: "Behoben",
    title: "Telefon: Ein Klick zu viel stört kein Gespräch mehr",
    summary:
      "Sechs kleine Fehler im Telefon sind weg. Bedient wird es wie vorher.",
    changes: [
      "Klickst du mitten im Gespräch noch einmal auf „Anrufen“, passiert nichts mehr. Vorher verschwand der Auflegen-Knopf, und das alte Gespräch lief unsichtbar weiter.",
      "Legst du bei „Verbinde …“ auf, klingelt es beim Kunden auch wirklich nicht mehr.",
      "Deine Notiz aus dem Gespräch bleibt bei diesem Kunden und wandert nicht mehr zum nächsten. „Stumm“ ist bei jedem neuen Anruf aus.",
      "Rufst du einen Firmen-Lead an, steht sein Firmenname im Telefon statt „Unbekannte Nummer“.",
      "Klickst du bei verkleinertem Telefon noch einmal auf „Anrufen“, geht es auf und sagt dir, dass du gerade sprichst.",
      "Schreibst du nach dem Gespräch noch eine Notiz und nimmst dann den nächsten Anruf an, wird sie vorher gespeichert.",
    ],
  },
  {
    // E-585 Nachtrag 9 (18.12.2026): Justin „das Softphone VIEL besser … Kunden in die Warteschleife mit Knopfdruck … an ALLES gedacht“.
    id: "2026-12-18-e585-telefon-neu",
    date: "2026-12-18",
    category: "Neu",
    important: true,
    title: "Das Telefon ist neu: Halten, Weiterleiten, Nummer wählen",
    summary:
      "Das Telefon kann jetzt alles, was ein Büro-Telefon können muss – in neuem, ruhigem Design. "
      + "Und ein Fehler ist weg: Bei angenommenen Hotline-Anrufen gingen Auflegen, Stumm und Tastatur vorher ins Leere.",
    changes: [
      "Halten: Der Kunde hört die FIAON-Warteschleife (Musik und Ansagen, in seiner Sprache) und hört dich nicht. Du hörst ihn weiter – so merkst du, wenn er etwas sagt. Derselbe Knopf holt ihn zurück.",
      "Weiterleiten: Tipp auf „Weiterleiten“ und wähle eine Kollegin oder einen Kollegen. Der Kunde wartet kurz, dann klingelt es dort. Nimmt niemand ab, kommt der Anruf zu dir zurück.",
      "Anrufen als: Über dem Anrufknopf wählst du, mit welcher Nummer du anrufst (Deutschland, London, Miami, Kalifornien). „Automatisch“ nimmt die günstigste passende. Der Preis pro Minute steht daneben.",
      "Namen tippen: Statt der Nummer kannst du einen Namen eintippen – Kunden, Global-Klienten und Firmen erscheinen, ein Tipp setzt die Nummer.",
      "Lautsprecher wählbar (Zahnrad oben im Telefon), wenn dein Browser das kann.",
    ],
    howto: [
      "Halten und Weiterleiten findest du im Gespräch in der Knopfreihe über dem roten Auflegen-Knopf.",
      "Wichtig: Mit einer US-Nummer ist ein deutsches Handy etwa 9× so teuer – lass „Automatisch“ stehen, wenn es keinen Grund gibt.",
    ],
  },
  {
    // E-585 Nachtrag 8 (18.12.2026): Twilio hat den Firmennachweis der FIAON LTD freigegeben — London ist da.
    id: "2026-12-18-e585-london-hotline",
    date: "2026-12-18",
    category: "Neu",
    title: "Neue Hotline in London: +44 20 4538 2727",
    summary:
      "FIAON hat jetzt eine Nummer am Sitz der Gesellschaft in London. Sie klingelt wie die anderen Hotlines bei euch im Office und auf dem Handy "
      + "(englische Ansage, Sprachwahl 1 Deutsch / 2 English, Warteschleife).",
    changes: [
      "Vier Hotlines: Deutschland +49 89 41434379, London +44 20 4538 2727, Miami +1 786 422 5549, Kalifornien +1 951 618 2692.",
      "Die Nummer steht ab jetzt auf der Website, im Kundenportal, im Impressum, in den Mails und in neuen Kapital-Verträgen.",
      "Rufst du eine britische Nummer (+44) an, sieht dein Gegenüber die London-Nummer.",
    ],
    howto: [
      "Nichts zu tun – Anrufe auf London kommen genauso bei dir an wie die auf die 089.",
    ],
  },
  {
    // E-595 (18.12.2026): Justin „nach dem Call soll das gesamte Gespräch in die Akte — KI soll es aufarbeiten, daraus Aufgaben“.
    id: "2026-12-18-e595-gespraech-in-die-akte",
    date: "2026-12-18",
    category: "Neu",
    title: "Jedes Gespräch landet in der Akte – mit Protokoll und Aufgaben",
    summary:
      "Nach jedem aufgenommenen Telefonat schreibt die KI ein Protokoll (Worum, wichtige Punkte, Zusagen, nächster Schritt) in die Akte des Kunden. "
      + "Was FIAON laut Gespräch tun soll, steht als Aufgabe im Office.",
    changes: [
      "Global-Klienten werden jetzt an ihrer Nummer erkannt – das Gespräch kommt in die Akte ihres Mandats.",
      "Kennt das Telefon eine Nummer nicht, tippst du nach dem Gespräch auf „Gehört zu …“ (oder in „Zuletzt“ auf „Zuordnen“) und wählst den Kunden. Die Nummer merkt sich das System für das nächste Mal.",
      "Rufst du aus einer offenen Kundenkarte eine neue Nummer an, gehört das Gespräch zu diesem Kunden – und die Nummer wird gemerkt.",
      "Aufnahme, vollständige Abschrift und Protokoll stehen in der Akte unter den Gesprächen.",
    ],
    howto: [
      "Nach dem Gespräch: steht oben „Gehört zu …“, einmal den Kunden wählen – fertig.",
      "Aufgaben aus dem Telefonat findest du wie alle anderen im Office unter Aufgaben.",
    ],
  },
  {
    // E-585 Nachtrag 3 (17.12.2026): Justin „nach jedem Anruf Ergebnisse festhalten ist dumm — am Handy ist die Ansicht schlecht".
    id: "2026-12-17-e585-telefon-einfach",
    date: "2026-12-17",
    category: "Verbessert",
    title: "Telefon: kein Pflicht-Ergebnis mehr, Anrufliste mit Rückruf, neue Handy-Ansicht",
    summary:
      "Nach dem Auflegen bist du sofort wieder frei – kein „Wie lief es?“ mehr, kein Zähler „ohne Ergebnis“. "
      + "Aufnahme und Zusammenfassung kommen von selbst in die Akte. Neu: die Anrufliste „Zuletzt“ mit Rückruf in einem Tipp.",
    changes: [
      "Nach dem Gespräch steht oben eine kleine Karte „Letztes Gespräch“. Ein Ergebnis hältst du dort mit einem Tipp fest – freiwillig. Das „ד schließt sie.",
      "Eine Notiz, die du während des Gesprächs schreibst, landet nach dem Auflegen von selbst in der Akte.",
      "„Zuletzt“: deine letzten Anrufe – verpasste in Rot, mit „Nachricht“, wenn jemand auf die Mailbox gesprochen hat. Der grüne Hörer ruft zurück.",
      "Am Handy füllt das Telefon jetzt den ganzen Bildschirm: große Nummer, Tastatur, grüner Knopf – alles ohne Rollen. Ein Anruf erscheint unten, Annehmen liegt unter dem Daumen.",
      "Die Sprechprobe ist nur noch ein Angebot im Zahnrad – sie sperrt das Anrufen nicht mehr.",
      "Hotline: Der Anrufer hört jetzt Musik in einer Warteschleife, während es bei allen klingelt. Wer zuerst annimmt (im Office „Annehmen“, am Handy die 1), hat das Gespräch – eine Handy-Mailbox schnappt den Anruf niemandem mehr weg.",
    ],
    howto: [
      "Telefon öffnen (unten rechts) – unter der Tastatur steht „Zuletzt“.",
      "Verpasster Anruf? Auf den grünen Hörer daneben tippen – fertig.",
    ],
  },
  {
    // E-585 (17.12.2026): Telefon immer angemeldet, Hotline mit Ansage + Handy, „Über mein Handy anrufen", Leitungstest.
    id: "2026-12-17-e585-telefon-hotline",
    date: "2026-12-17",
    category: "Verbessert",
    title: "Telefon: stabil, Hotline aufs Handy, „Über mein Handy anrufen“",
    summary:
      "Dein Office-Telefon ist jetzt immer angemeldet – der Anruf startet sofort, und ruft ein Kunde die FIAON-Hotline an, klingelt es bei dir. "
      + "Bist du im Dienst, aber nicht am Rechner, klingelt dein Handy. Neu: „Über mein Handy anrufen“ und ein Leitungstest.",
    changes: [
      "Kein Neuaufbau mehr bei jedem Anruf: Das Telefon meldet sich beim Öffnen des Office einmal an und bleibt erreichbar.",
      "Die Hotline begrüßt Kunden mit unserer Studio-Ansage, fragt nach der Sprache (Deutsch/Englisch) und klingelt dann bei allen gleichzeitig – im Browser oder auf dem Handy (Taste 1 zum Annehmen). Wer zuerst annimmt, hat das Gespräch.",
      "Nimmt niemand ab, spricht der Kunde auf unsere Mailbox. Du bekommst eine Aufgabe mit der Abschrift.",
      "„Über mein Handy anrufen“: Erst klingelt dein Handy, du drückst die 1, dann wählt FIAON den Kunden – mit der FIAON-Nummer, nie deiner.",
      "„Leitungstest“: In 15 Sekunden siehst du, ob deine Verbindung trägt.",
    ],
    howto: [
      "Trag unter Mehr › Profil › „Dein Handy“ deine Handynummer ein (z. B. +49 170 …).",
      "Pflege deine Arbeitszeiten – nur in deinem Dienst klingelt die Hotline auf deinem Handy.",
      "Im Telefon: Nummer eintippen, dann „Anrufen“ (Browser) oder „Über mein Handy anrufen“.",
    ],
    link: { href: "/agent/more/profil", label: "Zum Profil" },
  },
  {
    // E-580 Punkt 3 (17.12.2026, Meeting 16.12., Entscheidung): WhatsApp nach „nicht erreicht“ — hinter einem Schalter (Standard aus).
    id: "2026-12-17-e580-wa-nicht-erreicht",
    date: "2026-12-17",
    category: "Neu",
    title: "Nicht erreicht? Mara schreibt einmal auf WhatsApp",
    summary:
      "Klickst du bei einem Business-Lead „Nicht erreicht“ oder „Mailbox“, schickt Mara ihm einmal eine kurze WhatsApp mit seinem Link für "
      + "eine neue Zeit – sobald die Leitung es im Chefbüro einschaltet. Die Meldung nach dem Klick sagt dir, ob sie rausging.",
    changes: [
      "Nur bei Leads, die Ja zu WhatsApp gesagt haben, und nur zwischen 8 und 20 Uhr.",
      "Höchstens einmal in 24 Stunden – auch wenn du öfter anrufst.",
      "Nie bei „Nicht mehr kontaktieren“, bei STOPP oder wenn schon ein Gespräch steht.",
      "Gilt auch für offene Angebote und für Anrufe über das FIAON-Telefon, bei denen niemand abnimmt.",
    ],
    howto: [
      "Du musst nichts tun: Wie immer „Nicht erreicht“ klicken. Steht danach „Mara hat ihm einmal auf WhatsApp geschrieben“, ging sie raus.",
    ],
    link: { href: "/agent/firmen", label: "Zum Raum Firmen" },
  },
  {
    // E-580 (17.12.2026, Meeting 14.12., Konsens): Kontakt-Sperre mit Grund.
    id: "2026-12-17-e580-nicht-mehr-kontaktieren",
    date: "2026-12-17",
    category: "Neu",
    title: "„Nicht mehr kontaktieren“ — mit Grund, für immer festgehalten",
    summary:
      "Will jemand keinen Kontakt mehr oder gibt es einen ernsten Grund, hältst du das jetzt an der Firmen-Karte oder in der Akte fest – "
      + "mit Grund in Worten. Danach ruft ihn niemand mehr an, und es gehen keine automatischen Mails und WhatsApp mehr raus.",
    changes: [
      "Raum Firmen: Knopf „Nicht mehr kontaktieren“ oben auf der Karte, Grund wählen und in einem Satz dazuschreiben.",
      "Die Firma fällt aus „Jetzt dran“ und aus den Rückruf-Erinnerungen; in „Meine“ und „Alle“ steht sie mit der Marke „gesperrt“.",
      "Offene Angebote: rote Marke mit Grund, die Zeile steht unten – dort nicht mehr anrufen.",
      "Niemand wird gelöscht oder deaktiviert – Verträge, Rechnungen und Zahlungen laufen weiter.",
      "Aufheben kann nur die Leitung, mit Grund. Alles bleibt im Verlauf stehen.",
    ],
    howto: [
      "Firmen → Firma öffnen → „Nicht mehr kontaktieren“ → Grund wählen → Satz schreiben → „Sperre setzen“.",
      "In der Akte eines Privatkunden steht derselbe Knopf unter dem Kopf.",
    ],
    link: { href: "/agent/firmen", label: "Zum Raum Firmen" },
  },
  {
    // E-580 (17.12.2026, Meeting 16.12., Team): „Verschieben funktioniert nicht“ — behoben.
    id: "2026-12-17-e580-termin-verschieben",
    date: "2026-12-17",
    category: "Behoben",
    title: "Termine verschieben geht wieder mit einem Klick",
    summary:
      "„Verschoben“ öffnet jetzt sofort das Feld mit der bisherigen Zeit – du änderst nur Tag oder Uhrzeit und speicherst. "
      + "Klappt es nicht, steht der Grund rot im Fenster statt unsichtbar oben auf der Seite.",
    changes: [
      "Vorher war das Feld leer und „Speichern“ am Laptop grau, bis Tag UND Uhrzeit neu getippt waren.",
      "Lehnt das System ab (zum Beispiel liegt zu der Zeit schon ein Termin), siehst du den Grund im Termin-Fenster.",
      "„Nicht erschienen — offen“: Nennt der Kunde am Telefon eine neue Zeit, verschiebst du den Termin direkt – er ist danach wieder offen.",
      "Abgesagte und schon abgeschlossene Termine zeigen kein „Verschieben“ mehr – dafür „Termin anlegen“.",
    ],
    howto: [
      "Calendar → Termin antippen → „Verschieben“ (oder an der Zeile „Verschoben“) → Tag/Uhrzeit ändern → „Speichern“.",
    ],
    link: { href: "/agent/kalender", label: "Zum Calendar" },
  },
  {
    // E-567 (10.12.2026, Scheibe 3): fünf Räume im neuen Stil. Nicht „wichtig“ — alles geht wie vorher, nur klarer.
    id: "2026-12-10-e567-raeume-1",
    date: "2026-12-10",
    category: "Verbessert",
    title: "Neu gestaltet: Feed, Global, Availability, Team und Tools",
    summary:
      "Fünf Räume sehen jetzt aus wie das neue Office: links die Liste, rechts alles zum gewählten Eintrag. "
      + "Jede Funktion ist geblieben – nur übersichtlicher, und jede Meldung steht im Bild.",
    changes: [
      "Global: Tipp auf eine Kachel filtert die Liste. Ein Klick zeigt rechts die Vorschau, „Akte öffnen“ bringt dich hinein.",
      "Availability: Woche malen, Vorlagen mit „Rückgängig“, der Zähler zeigt deine Stunden (grün ab 15). Erst „Wochenplan speichern“ macht es gültig.",
      "Feed: Neuigkeiten und Feedback – links die Liste, rechts der Eintrag.",
      "Team: Leute und Team-Feed in einem Raum.",
      "Tools: Paketfinder, Gespräch, Recht und Tages-Check im neuen Stil.",
    ],
    howto: [
      "Jeder Raum hat unten rechts den Knopf „Rundgang“ – er erklärt die neue Ansicht Schritt für Schritt.",
    ],
    link: { href: "/agent/global", label: "Zu Global" },
  },
  {
    // E-567 (09.12.2026, Scheibe 2): Feinschliff am neuen Rahmen. Nicht „wichtig“ — nichts an der Bedienung ändert sich.
    id: "2026-12-09-e567-rahmen-fertig",
    date: "2026-12-09",
    category: "Verbessert",
    title: "Office: flüssiger Raumwechsel, Leiste einklappbar, Uhr und Wetter",
    summary:
      "Beim Wechsel zwischen den Räumen bleibt die Leiste jetzt stehen – kein dunkles Aufblitzen mehr. "
      + "Die Leiste lässt sich einklappen, und auf der Startseite stehen wieder Uhr und Wetter.",
    changes: [
      "Raumwechsel ohne Blitz: Die Leiste bleibt, der neue Raum ist sofort markiert.",
      "Leiste einklappen: der kleine Knopf neben „FIAON OFFICE“. Dann siehst du nur die Zeichen – der Name steht im Tooltip.",
      "Startseite: oben Datum, Uhrzeit und das Wetter an deinem Standort.",
      "Im Browser-Tab steht jetzt der Name des Raums – praktisch, wenn du mehrere Tabs offen hast.",
      "Am Handy sind alle Knöpfe groß genug zum Tippen.",
    ],
    howto: [
      "Leiste ein- und ausklappen: Knopf oben neben der Wortmarke. Deine Wahl bleibt gespeichert.",
    ],
    link: { href: "/agent/start", label: "Zum Dashboard" },
  },
  {
    // E-567 (09.12.2026, Scheibe 1): das neue Office ohne Blau — Rahmen, Suche, Startseite „Heute“. „Wichtig“: neues Aussehen und
    // neue Bedienung der Startseite; gilt nur für Konten mit Rolle in FIAON Global in der neuen Ansicht.
    id: "2026-12-09-e567-office-neu",
    date: "2026-12-09",
    category: "Neu",
    title: "Das neue Office: hell, ruhig, alles an einer Stelle",
    summary:
      "Dein Office sieht jetzt anders aus: hell und ruhig. Links die Leiste mit allen Räumen und der Suche, auf der Startseite "
      + "Kacheln für deinen Tag. Eine Kachel antippen – links die Liste, rechts die Akte mit allen Knöpfen.",
    changes: [
      "Startseite „Heute“: oben ein Satz, was heute dran ist, darunter „Als Nächstes“ und je Aufgabe eine Kachel mit der Zahl.",
      "Kachel antippen: links die Liste, rechts die Akte – Anrufen, Mappe lesen, Ergebnis eintragen, Karte, PDF. Am Handy erst die Liste, dann die Akte.",
      "Suche: ⌘K (Mac) oder Strg+K (Windows) oder die Lupe – findet jeden Raum.",
      "Meldungen stehen immer im Bild, auch wenn du unten auf der Seite speicherst. Fehlt im Formular etwas, springt die Seite zum Feld.",
      "Räume aus dem Privatkunden-Geschäft sind nicht weg: In der Leiste unter „Privat (alt)“.",
    ],
    howto: [
      "Dashboard öffnen, die Kachel „Als Nächstes“ zuerst. Was erledigt ist, verschwindet von selbst.",
      "Zur alten Ansicht: unten in der Leiste „Alte Ansicht“ (am Handy im Menü). Deine Wahl gilt auf jedem Gerät.",
    ],
    link: { href: "/agent/start", label: "Zum Dashboard" },
    important: true,
  },
  {
    // E-566 (09.12.2026, Nachtrag zu E-561): Die große Einführung erklärt die neue Ansicht je Rolle. Nicht „wichtig“ — die
    // Arbeitsweise hat die Neuigkeit zur Startseite schon angekündigt; hier zieht die Einführung nach.
    id: "2026-12-09-e566-einfuehrung-global",
    date: "2026-12-09",
    category: "Verbessert",
    title: "FIAON Global: Die Einführung erklärt jetzt deine neue Ansicht",
    summary:
      "Wer für FIAON Global arbeitet, bekommt in der Einführung nur noch die Räume, die er wirklich sieht – mit dem Dashboard als "
      + "Liste für heute und dem Schalter „Alte Ansicht“.",
    changes: [
      "Vertrieb: Liste für heute, Raum Firmen mit Leitfaden und Ergebnis nach jedem Anruf, Calendar, Tasks, Team, Academy, Wallet.",
      "Gespräche: zuerst deine Zeiten für Gespräche, dann die Liste mit Mappe und „Ergebnis eintragen“, Firmen und Calendar.",
      "Back Office: wenige, kurze Schritte – Liste für heute, Raum Back Office mit „Wartet auf mich“, Tasks, Team, Wallet. Jedes "
      + "Fachwort ist beim ersten Mal erklärt.",
      "Ohne Rolle in FIAON Global und in der alten Ansicht bleibt die Einführung, wie sie war.",
      "Für alle behoben: Nach einem Raumwechsel in der Einführung musstest du zweimal „Weiter“ drücken – jetzt reicht einmal.",
    ],
    howto: [
      "More → „Einführung neu starten“ (am Handy: Menü → „Einführung“).",
      "Mit dem Knopf oder den Pfeiltasten weiter, „Überspringen“ beendet sie.",
    ],
    link: { href: "/agent/more", label: "Zu More" },
  },
  {
    // E-556 (09.12.2026): Firmen-Cockpit auf das eine Produkt — neue Arbeitsweise (Abschluss am Telefon entfällt), darum „wichtig“.
    id: "2026-12-09-e556-cockpit-ein-produkt",
    date: "2026-12-09",
    category: "Geändert",
    title: "Firmen-Cockpit: ein Produkt, neuer Leitfaden, „Angebot gemeinsam öffnen“",
    summary:
      "Im Raum Firmen stimmt jetzt alles mit dem Schulungs-Leitfaden: ein Produkt statt vier Pakete, das Erstgespräch führt die "
      + "Gesprächsperson, und das Angebot fordert der Kunde im Honorarrechner an.",
    changes: [
      "Der Leitfaden über der Liste ist neu: Erstanruf, Erstgespräch, Angebot, Einwände und „Was du nie sagst“.",
      "„Abschluss am Telefon“ gibt es nicht mehr. Neu ist „Angebot gemeinsam öffnen“: Dort stehen die Sätze, mit denen du den Kunden "
      + "durch den Honorarrechner führst (nur Deutschland und Schweiz, mit Kapital, unter 1 Mio. US-$).",
      "„Auftragslink kopieren“ heißt jetzt „Honorarrechner-Link kopieren“.",
      "„Info-Mail senden“ darfst du wieder benutzen. Unter dem Knopf steht, welche Fassung rausgeht (Deutschland, Schweiz, Österreich, "
      + "anderes Land oder vorsichtig).",
      "Österreich rufen wir nicht kalt an: Auf der Karte steht dann „Österreich: keine Kaltakquise“. Eine Info-Mail geht dorthin nur "
      + "nach einem Gespräch mit Interesse oder an einen Lead, der sich selbst gemeldet hat.",
      "Die KI-Vorbereitung nennt den passenden Weg zum Angebot, kein Paket mehr.",
      "Bei Angeboten mit Prüfvorbehalt steht der Kunde nach seiner Unterschrift auf „eingereicht“ — den Vertrag gibt es erst mit "
      + "Justins Auftragsbestätigung. Ältere Angebote ohne Prüfvorbehalt: Leitfaden, Abschnitt 4.",
      // E-556 Runde 5 (Gegenprüfung 4): der Kasten im Schulungs-Leitfaden sagt noch „Noch nicht benutzen (bis zum Update)“.
      "Der Kasten „Noch nicht benutzen“ im Schulungs-Leitfaden (Abschnitt 7) gilt ab heute nicht mehr.",
    ],
    howto: [
      "Leiste → „Firmen“ → oben „Der Leitfaden fürs Firmengespräch“ aufklappen und einmal ganz lesen.",
      "Erstgespräch eintragen: in der Karte „Termin bei Justin eintragen“ — der Knopf heißt noch so, bucht aber in die freien Zeiten "
      + "der Gesprächsperson.",
      "Im Erstgespräch: „Angebot gemeinsam öffnen“ aufklappen und die Sätze der Reihe nach sagen.",
      "Der Knopf „Rundgang“ unten rechts erklärt jeden Knopf noch einmal.",
    ],
    link: { href: "/agent/firmen", label: "Firmen öffnen" },
    important: true,
  },
  {
    // E-472 Nachtrag (09.12.2026): Cockpit-Agenda und Academy auf dem Stand der neuen Leitfäden. Nicht „wichtig“ —
    // die Arbeitsweise hat das Update von heute früh schon angekündigt; hier ziehen Cockpit und Academy nach.
    id: "2026-12-09-agenda-academy-leitfaeden",
    date: "2026-12-09",
    category: "Verbessert",
    title: "Startgespräch und Academy sagen jetzt dasselbe wie die Leitfäden",
    summary:
      "Das Cockpit zeigt im Startgespräch, ob die Bonitätsauswertung im Paket enthalten ist oder was sie kostet — derselbe "
      + "Stand wie in der Akte. Die Leitfäden in der Academy sind auf dem Stand von „Verkaufsgespräch“ und „Startgespräch“.",
    changes: [
      "Startgespräch: In den Kundendaten steht jetzt „Bonitätsauswertung“ — „im Paket enthalten“, „bezahlt“ oder der Preis. Schritt 5 und die Abo-Klarheit zeigen genau den Satz, der für diesen Kunden stimmt.",
      "Academy: Stufe A heißt jetzt „Zahlung gemeldet, noch nicht zugeordnet“. Bei Stufe C schickst du den Antrag aufs Handy — der Kunde unterschreibt selbst am Bildschirm.",
      "Überall wie in den Leitfäden — auch auf der Gesprächs-Seite (Tools → Gespräch) und im Copilot: kein Satz über die Bank im Verkauf, das Wunschlimit ist unser Ziel, keine eigene Zusage zu Aufschub, Rabatt oder Raten.",
      "Onboarding: Ziel jedes Startgesprächs ist, dass der Kunde weiß, was er als Nächstes tut — die Bonitätsauswertung ist für neue Paketkunden im Paket enthalten.",
      "Österreich und Schweiz: kein Wort zu Konto, Karte oder Limit.",
    ],
    howto: [
      "Startgespräche → Gespräch führen: die Zeile „Bonitätsauswertung“ in den Kundendaten.",
      "Academy → Leitfäden auf Abruf — oder Kapitel 4 (Stufe A, B, C, Startgespräch, Reaktivierung).",
    ],
    link: { href: "/agent/academy/leitfaeden", label: "Zu den Leitfäden" },
  },
  {
    // E-561 (09.12.2026): die Global-Startansicht je Rolle (Vertrieb, Gespräche, Back Office) und der Schalter „Alte Ansicht“.
    // „Wichtig“: neue Arbeitsweise auf der Startseite — einmaliger Hinweis beim nächsten Login. Sie gilt nur für Konten mit
    // einer Rolle in FIAON Global (Chefbüro-Einstellungen); alle anderen sehen die Startseite wie bisher.
    id: "2026-12-09-e561-startansicht",
    date: "2026-12-09",
    category: "Neu",
    title: "FIAON Global: deine neue Startseite – eine Liste für heute",
    summary:
      "Wer für FIAON Global arbeitet, sieht nach dem Login nur noch, was heute dran ist – von oben nach unten, jede Zeile mit "
      + "dem nächsten Klick. Die alte Ansicht ist nicht weg: Der Schalter „Alte Ansicht“ steht oben rechts.",
    changes: [
      "Vertrieb: zuerst, wer auf dich wartet (hat geschrieben oder Rückruf vereinbart), dann neue Leads, geplatzte Termine und Leads zum Nachfassen. Jede Zeile hat „Karte öffnen“ und „Anrufen“.",
      "Gespräche: deine Gespräche heute und morgen mit „Mappe lesen“ und „Ergebnis eintragen“, danach „Angenommen – jetzt anrufen“ und die offenen Angebote mit Ergebnis-Knopf.",
      "Back Office: „Gründung bestellen“, „Das wartet auf dich“ mit dem nächsten Schritt in einem Satz, fehlende Unterlagen der Kunden und deine Aufgaben mit „PDF öffnen“.",
      "Die Leiste links zeigt in der neuen Ansicht nur die Räume für FIAON Global. Pipeline, Bestand, Collections und die anderen sind nicht gelöscht – „Alte Ansicht“ zeigt sie wieder.",
      "Unter „Deine Aufgaben“ stehen nur Aufgaben zu FIAON Global. Eine Zeile sagt, wie viele ältere unter Tasks liegen.",
    ],
    howto: [
      "Dashboard öffnen und die Blöcke von oben nach unten abarbeiten. Was erledigt ist, verschwindet von selbst.",
      "Zur alten Ansicht und zurück: Schalter oben rechts auf dem Dashboard oder unten in der Leiste. Deine Wahl gilt auf jedem Gerät.",
      "Der Rundgang (Knopf unten) erklärt jeden Block.",
    ],
    link: { href: "/agent/start", label: "Zum Dashboard" },
    important: true,
  },
  {
    // E-472 (09.12.2026): zwei neue Leitfäden lösen die Leitfäden vom Juli 2026 ab (abgeschaltet, nicht gelöscht).
    // „Wichtig“: neue Arbeitsweise am Telefon — einmaliger Hinweis beim nächsten Login.
    id: "2026-12-09-neue-leitfaeden",
    date: "2026-12-09",
    category: "Neu",
    title: "Neue Leitfäden: Verkaufsgespräch und Startgespräch",
    summary:
      "Unter „Skripte“ liegen zwei neue Leitfäden. Sie ersetzen „Telefonleitfaden (optional!)“, „FIAON Onboarding“ und den "
      + "„Onboarding Leitfaden“ — die alten sind nicht mehr freigegeben.",
    changes: [
      "„Verkaufsgespräch — vom Wunsch zur ersten Rate“: für Lead (C), fertigen Antrag (B) und gemeldete Zahlung (A) — sechs Schritte mit Wortlaut, Paketen, Wunschlimits und Einwänden.",
      "„Startgespräch — der erste Termin nach der ersten Rate“: folgt der Agenda in deinem Cockpit, Schritt für Schritt mit Wortlaut.",
      "Jedes Gespräch beginnt gleich: Name bestätigen, dann der Aufnahme-Satz über deinem Anrufknopf.",
      "Land zuerst: Konto und Karte über unsere Partnerbank gibt es nur für Kunden in Deutschland. Für Österreich und die Schweiz stehen eigene Sätze in beiden Leitfäden.",
    ],
    howto: [
      "Mehr → Skripte → Leitfaden aufklappen → PDF öffnen. Der Rundgang auf der Seite zeigt dir, welcher Leitfaden wann passt.",
    ],
    link: { href: "/agent/skripte", label: "Zu den Skripten" },
    important: true,
  },
  {
    // E-554 (08.12.2026): Ergebnis an offenen Angeboten — für die zuständige Person für FIAON Global und die Leitung (nur sie öffnen
    // die Liste, Nachbesserung 2 Fund 9). Nicht „wichtig“ (kein Hinweis bei jedem Login). Die Karten-Regel steht wie im Rundgang.
    // Der Raum „Back Office“ wird erst angekündigt, wenn der Plattform-Lauf die Einstellung global_backoffice_agent_ids setzt
    // (nur ankündigen, was live ist).
    id: "2026-12-08-e554-angebote-ergebnis",
    date: "2026-12-08",
    category: "Neu",
    title: "FIAON Global: Ergebnis-Knopf an offenen Angeboten",
    summary:
      "Für die zuständige Person für FIAON Global und die Leitung: Unter FIAON Global › „Offene Angebote“ trägst du nach jedem Anruf "
      + "ein, wie es lief — erreicht, nicht erreicht, Rückruf vereinbart oder sonstiges.",
    changes: [
      "Neue Liste „Offene Angebote“ mit Telefon, E-Mail, gültig bis und dem letzten Ergebnis. Das Ergebnis bleibt intern, der Kunde sieht es nie.",
      "Fällige Rückrufe stehen oben. Gehört das Angebot zu keiner Cockpit-Karte, kommt die Erinnerung als Aufgabe unter Tasks.",
      "Gehört das Angebot sicher zu einer Karte im Raum Firmen (dieselbe Person, dieselbe E-Mail oder genau eine Karte mit der Nummer), "
      + "zählt dein Ergebnis dort als Anruf. Bei „Sonstiges“ und an Karten, die schon weiter sind (Termin, Antrag, Kunde), kommt es als Notiz. "
      + "Ist die Zuordnung nicht sicher, bleibt das Ergebnis nur am Angebot.",
    ],
    howto: [
      "Leiste → „Global“ → oben „Offene Angebote“ → anrufen → „Ergebnis eintragen“ → Ergebnis wählen, kurze Notiz → „Speichern“.",
      "Bei „Rückruf vereinbart“ Tag und (wenn ausgemacht) Uhrzeit wählen. Bei „Sonstiges“ ist die Notiz Pflicht.",
      "„Erreicht“ und „Rückruf“ brauchen bei Business-Leads zwei, drei Sätze (mindestens 40 Zeichen) — wie im Cockpit.",
    ],
    link: { href: "/agent/global-angebote", label: "Offene Angebote öffnen" },
  },
  {
    // E-553 (08.12.2026): Honorarrechner schließt für alle selbst ab — jedes Angebot mit Prüfvorbehalt (E-540).
    id: "2026-12-08-honorarrechner-pruefvorbehalt",
    date: "2026-12-08",
    category: "Geändert",
    important: true,
    title: "FIAON Global: Besucher des Honorarrechners unterschreiben jetzt direkt online — der Vertrag gilt erst mit Justins Annahme",
    summary:
      "Wer auf fiaon.com den Honorarrechner ausfüllt, bekommt sein Angebot sofort und unterschreibt online (Wohnsitz Deutschland oder "
      + "Schweiz, Kapitalrahmen unter 1 Mio. US-$; Österreich, andere Länder, ab 1 Mio., bestehende Gesellschaften und „ohne Kapital“ "
      + "laufen weiter persönlich). Mit der Unterschrift erteilt er nur seinen Auftrag — der Vertrag kommt erst mit der Auftragsbestätigung "
      + "zustande, nachdem Justin angenommen hat (binnen sieben Tagen). Danach rufst du wie gewohnt an.",
    changes: [
      "Nach dem Absenden öffnet sich das persönliche Angebot: Der Kunde wählt, trägt seine Angaben ein und unterschreibt.",
      "Mit der Unterschrift steht der Auftrag auf „eingereicht“ — noch kein Vertrag, keine Rechnung, keine Akte.",
      "Justin nimmt im Chefbüro an. Erst dann bekommt der Kunde die Auftragsbestätigung mit Vertrag und Rechnung per E-Mail.",
      "Nimmt Justin nicht binnen sieben Tagen an, ist der Kunde frei und bekommt automatisch eine höfliche Mail.",
    ],
    howto: [
      "Ruft ein Kunde vor der Annahme an: „Ihr Auftrag liegt uns vor, wir prüfen ihn persönlich.“ — nie „Sie sind angenommen“.",
      "Österreichischen Interessenten nie einen Online-Abschluss zusagen — für sie bleibt es beim persönlichen Gespräch.",
      "Auf der Seite heißt es jetzt „mit Vertragsschluss“ (Honorar) und „acht Wochen ab Vertragsschluss“ (Geld-zurück-Garantie) — am Telefon bitte genauso sagen, nicht mehr „mit Ihrem Auftrag“.",
      "Sobald der Kunde die Auftragsbestätigung hat, rufst du wie gewohnt an (Zahlung der Gründung, Reisepass hochladen).",
    ],
  },
  {
    // E-553 (08.12.2026): persönliches PDF (z. B. Tagesplan) direkt an der Aufgabe.
    id: "2026-12-08-team-pdf",
    date: "2026-12-08",
    category: "Neu",
    title: "Aufträge: dein persönliches PDF hängt direkt an der Aufgabe",
    summary:
      "Bekommst du von Justin einen Tagesplan oder eine Anleitung als PDF, hängt sie jetzt direkt an deinem Auftrag. "
      + "Ein Klick auf „PDF öffnen“ zeigt sie im neuen Tab — du arbeitest sie ab, ohne in Mails oder Chats zu suchen.",
    changes: [
      "An einem Auftrag mit PDF steht „PDF öffnen“.",
      "Das PDF siehst nur du — kein anderer Mitarbeiter kann es öffnen.",
      "Zieht Justin das PDF zurück, verschwindet der Knopf.",
    ],
    howto: [
      "Aufgaben → Aufträge → den Auftrag aufklappen → „PDF öffnen“.",
      "Fertig? Wie immer „Erledigt“ und kurz schreiben, was herausgekommen ist.",
    ],
  },
  {
    // E-553 (08.12.2026): die US-Bankverbindung des Kunden an einem Ort — Station „Konto“ im Editor, Karte im Kundenportal.
    id: "2026-12-08-us-bankverbindung",
    date: "2026-12-08",
    category: "Neu",
    title: "Global-Akte: die ganze US-Bankverbindung an der Station „Konto“ — der Kunde sieht sie in seinem Portal",
    summary:
      "An der Station „Konto“ trägst du jetzt die ganze US-Bankverbindung des Kunden ein. Er sieht sie oben auf „Banken & Kapital“ — "
      + "alles an einem Ort, zum Kopieren bereit. Die Kontonummer ist verschlüsselt wie die ITIN und steht überall nur als •••• 1234.",
    changes: [
      "Neue Felder: Kontoinhaber, Anschrift des Kontoinhabers, Bank, Kontonummer, ACH-Routing, Wire-Routing, SWIFT/BIC, Kontotyp, Währung, Anschrift der Bank.",
      "Routing-Nummern haben neun Ziffern — die Karte prüft die Prüfziffer, sobald du das Feld verlässt. SWIFT/BIC hat 8 oder 11 Zeichen.",
      "Die Kontonummer: „Anzeigen“ zeigt sie 20 Sekunden (das steht intern im Verlauf), „Neu eingeben“ ersetzt sie. Ein leeres Feld löscht sie nie; „Löschen“ fragt nach.",
      "„Institut (intern)“ bleibt nur für dich. In „Bank“ steht der Name genau wie in den Überweisungsdaten — den sieht der Kunde.",
    ],
    howto: [
      "Global-Akte öffnen → „Fahrplan & Werte“ → Station „Konto“ aufklappen → Felder ausfüllen → „Speichern“.",
      "Im Chefbüro geht es genauso unter Global-Kunden → Kunde → „Firmendaten“ → „Geschäftskonto“.",
      "Gegenprobe: „Kundenansicht“ öffnen → „Banken & Kapital“ — oben steht die Karte „Ihre US-Bankverbindung“.",
    ],
  },
  {
    // E-546 (03.12.2026): Operating Agreement von Hand unterschrieben — Scan im Namen des Kunden.
    id: "2026-12-03-oa-scan",
    date: "2026-12-03",
    category: "Verbessert",
    title: "Global-Akte: Operating Agreement von Hand unterschrieben? Scan im Namen des Kunden ablegen",
    summary:
      "Schickt ein Kunde sein Operating Agreement ausgedruckt und mit Tinte unterschrieben per Mail, legst du den Scan jetzt an der Station "
      + "„Operating Agreement“ im Namen des Kunden ab — wie beim SS-4. Danach ist der Vertrag unterschrieben und die Station erledigt.",
    changes: [
      "An der Station „Operating Agreement“ steht „Scan im Namen des Kunden“, solange das Operating Agreement beim Kunden zur Unterschrift liegt.",
      "Nur PDF. Das unveränderte Original (ohne Unterschrift) wird abgewiesen.",
      "Hat schon ein Mitglied digital unterschrieben, bleibt es beim digitalen Weg — dann bitte die übrigen Mitglieder digital unterschreiben lassen.",
      "Der Kunde selbst unterschreibt das Operating Agreement weiter digital im Portal.",
    ],
    howto: [
      "Global-Akte öffnen → Station „Operating Agreement“ → „Scan im Namen des Kunden“ → das unterschriebene PDF wählen.",
      "Prüfe vorher: Sind alle Seiten da und auf der Unterschriftsseite Unterschrift und Datum?",
    ],
  },
  // E-484 (06.11.2026): Zum Auszahlungsplan gibt es bewusst KEINE Neuigkeit. Diese Liste geht an alle und kennt keinen
  // Ziel-Filter; die Karte im Wallet betrifft nur die Menschen, für die ein Plan angelegt ist — sie erklärt sich dort
  // selbst (Karte und Rundgang-Schritt erscheinen nur bei ihnen).
  {
    // E-498 (12.11.2026): „Zeit blockieren“ — von Hand vereinbarte Zeiten sperren die Buchungsseiten.
    id: "2026-11-12-zeit-blockieren",
    date: "2026-11-12",
    category: "Neu",
    title: "Calendar: „Zeit blockieren“ — Zeiten sperren, die nicht im System stehen",
    summary:
      "Hast du etwas von Hand vereinbart (Zoom, Treffen vor Ort, privat), kannst du die Zeit im Calendar sperren. "
      + "Danach bieten die Buchungsseiten, die Terminlinks und Mara diese Zeit nicht mehr an — es geht keine Mail raus, und es entsteht kein Termin.",
    changes: [
      "Neuer Knopf „Zeit blockieren“ im Calendar (neben „Termin anlegen“): von–bis und auf Wunsch eine kurze Notiz, nur für dich.",
      "Gesperrte Zeiten stehen im Tag als gelbe Zeile mit „Freigeben“ und in der Woche als schraffierter Streifen.",
      "Steht in der gesperrten Zeit schon ein gebuchter Termin, sagt dir das System es sofort. Der Termin bleibt bestehen — du verschiebst oder sagst ihn selbst ab.",
      "In deinem Kalender-Abo (Handy) erscheint die Sperre als „Belegt“ — ohne deine Notiz und ohne Kundendaten.",
      "Tagesgrenzen (Plätze je Tag) und der Vorlauf bleiben, wie sie waren: Eine Sperre nimmt nur ihre eigene Zeit heraus.",
    ],
    howto: [
      "Calendar öffnen → „Zeit blockieren“ → Von und Bis wählen (deutsche Zeit) → „Zeit sperren“.",
      "Plane Anfahrt und Puffer mit ein: Gesperrt ist genau die Zeit, die du einträgst.",
      "Wieder frei? In der gelben Zeile (oder in der Liste im Fenster) „Freigeben“ drücken — die Zeit ist sofort wieder buchbar.",
    ],
    link: { href: "/agent/kalender", label: "Zum Calendar" },
  },
  {
    // E-487 (09.11.2026): „Ihr Vorsorge-Überblick“ — Kunden buchen das Gespräch beim Vorsorge-Partner selbst.
    id: "2026-11-09-vorsorge-selbst-buchen",
    date: "2026-11-09",
    category: "Neu",
    title: "Vorsorge-Partner: Kunden buchen den Termin jetzt selbst",
    summary:
      "Im Kundenbereich (Heute) gibt es die Karte „Ihr Vorsorge-Überblick“: Der Kunde kreuzt seine Themen an und bucht auf Wunsch "
      + "selbst einen Termin beim Partner — mit eigenem Häkchen zur Einwilligung. Du musst dafür nicht mehr anrufen und vorlesen.",
    changes: [
      "Bucht der Kunde selbst, steht in der Akte: „Einwilligung im FIAON-Kundenbereich selbst erteilt“ — mit Thema, Termin und Partner. Partner und Kunde bekommen ihre Bestätigung automatisch.",
      "Ein offener Auftrag „Kunde wünscht ein Gespräch zu Vorsorge und Absicherung“ schließt sich von selbst, sobald der Kunde gebucht hat.",
      "Der Weg am Telefon (Einwilligung vorlesen, Termin in der Akte unter „Partner-Termin“ festhalten) bleibt unverändert.",
    ],
    howto: [
      "Fragt ein Kunde nach der Karte oder nach einer E-Mail „Ihr Vorsorge-Überblick“: Er findet alles im Kundenbereich unter „Heute“. Thema wählen, Termin wählen, Häkchen setzen, „Termin buchen“.",
      "Du berätst nicht zu Versicherungen oder Geldanlagen und empfiehlst keine Produkte — das Gespräch führt der Partner.",
      "Will der Kunde den Termin nicht mehr: Er tippt in der Karte auf „Termin nicht mehr gewünscht“ — oder du trägst den Widerruf wie bisher in der Akte ein.",
    ],
  },
  {
    // E-432 (28.10.2026): Global-Akte — Sätze je Bundesstaat, neue Dokumentarten, Zahlung „fällig mit Ihrem Auftrag“.
    id: "2026-10-28-global-bundesstaat-unterlagen",
    date: "2026-10-28",
    category: "Verbessert",
    title: "Global-Akte: Florida statt Wyoming, eigene Arten für Ausweis, Gehalt und Kontoauszug",
    summary:
      "Der Fahrplan des Kunden spricht jetzt zum Bundesstaat seiner Gesellschaft, und im Tresor gibt es drei neue Dokumentarten. "
      + "Auf der Zahlungsseite steht das echte Datum statt „binnen 7 Tagen“.",
    changes: [
      "Station „Registered Agent bestellt“: Bei einer LLC in Florida liest der Kunde den Florida-Satz (Registered Agent mit Anschrift in Florida, Jahresmeldung zwischen 1. Januar und 1. Mai). Den Satz zur Kontaktperson gibt es nur noch bei Wyoming.",
      "Kontaktperson: nur noch bei Wyoming aus dem Auftrag vorbelegt und beim Kunden gezeigt. Die Felder bleiben.",
      "Beim Kunden heißt die Nummer der Gesellschaft jetzt „Registernummer“ (vorher „State File Number“).",
      "Neue Dokumentarten: Personalausweis (Mappe „Ihre Nachweise“), Einkommensnachweis, z. B. Gehaltsnachweis (Mappe „Karten und Kapital“), Kontoauszug (Mappe „Bank und Konto“). Der Kunde kann sie auch selbst hochladen.",
      "Zahlungsseite eines Angebots: „fällig mit Ihrem Auftrag — bitte jetzt überweisen, spätestens bis zum …“ mit dem Datum aus der Rechnung.",
    ],
    howto: [
      "Unterlage ablegen: Global-Akte → Dokumente → Art wählen (z. B. Personalausweis) → Datei hochladen. Vor dem Zahlungseingang geht das nur im Chefbüro (Global-Mandat → Tresor).",
      "Gesellschaft in Florida: Station „Registered Agent bestellt“ ohne Kontaktperson speichern — das ist richtig so.",
    ],
  },
  {
    // E-302 (gebaut 08.10.2026, live 27.10.2026): Drei Anmelde-Lücken geschlossen (Gegenprüfung E-IT-G).
    id: "2026-10-27-anmeldung-sicher",
    date: "2026-10-27",
    category: "Behoben",
    title: "Passwort vergessen: jetzt immer über die E-Mail",
    summary:
      "Drei Wege, über die jemand ein fremdes Konto hätte übernehmen können, sind geschlossen. Für dich ändert sich eine Sache: "
      + "„Passwort vergessen“ setzt kein Passwort mehr sofort, sondern schickt dem Kunden einen Anmelde-Link an seine hinterlegte "
      + "E-Mail-Adresse. Der Link führt ihn direkt zu „Passwort“ in seinem Bereich — dort legt er das neue fest, ohne das alte.",
    changes: [
      "Wer nur Name, E-Mail und Geburtsdatum kennt, kann kein Passwort mehr zurücksetzen — der Link geht an das Postfach des Kunden.",
      "„Passwort vergessen“ ist zusätzlich gedrosselt (nicht beliebig oft hintereinander) — gegen Ausprobieren.",
      "Nach dem Klick auf den Link hat der Kunde 15 Minuten, um sein neues Passwort festzulegen. In der Akte steht danach ein Vermerk.",
      "Kommt ein Kunde gar nicht ins Postfach, hilft weiter der Weg „Zugang retten“ in der Akte (Setz-Link oder Einmal-Passwort) — unverändert.",
    ],
    howto: [
      "Sagt ein Kunde „ich habe mein Passwort vergessen“: auf fiaon.com/passwort-vergessen Name, E-Mail und Geburtsdatum eingeben — dann kommt der Link per Mail (auch Spam-Ordner prüfen).",
      "Kommt keine Mail an (falsche Adresse hinterlegt o. Ä.): in der Akte über „Zugang retten“ einen Setz-Link oder ein Einmal-Passwort erzeugen.",
    ],
  },
  {
    // 22.10.2026: Dokumente & Unterschriften je Global-Mandat — eigenes digitales Unterschreiben, Formulare vorausgefüllt.
    id: "2026-10-22-global-unterschriften",
    date: "2026-10-22",
    category: "Neu",
    title: "Global-Akte: Reiter „Unterschriften“ — jedes Formular vollständig, der Kunde unterschreibt nur",
    summary: "Ergänzung „Befugnisse für FIAON“, Statement of Organizer, Operating Agreement (digital im Portal) und IRS SS-4/8821 (von Hand) — vorausgefüllt aus der Akte, gesperrt, solange etwas fehlt.",
    changes: [
      "Neuer Reiter „Unterschriften“ in der Global-Akte (Office) und „Dokumente & Unterschriften“ im Chefbüro.",
      "Je Dokument: was fehlt (rot), Vorschau, „Formular erzeugen“, beim Statement „FIAON unterschreibt“, „Zur Unterschrift bereitstellen“, „Prüfen“.",
      "Der Kunde unterschreibt digital mit Zustimmung, Namen und Code per E-Mail — die unterschriebene Fassung mit Zertifikat liegt danach im Tresor.",
      "IRS SS-4 und 8821 bleiben von Hand (ausdrucken, unterschreiben, Scan als PDF).",
    ],
    howto: [
      "Global-Akte öffnen → Reiter „Unterschriften“.",
      "Unten fehlende Angaben eintragen (Mitglieder, County, Art des Geschäfts, Tätigkeit) → „Angaben speichern“.",
      "„Vorschau“ ansehen → „Formular erzeugen“ → „Zur Unterschrift bereitstellen“. Hat der Kunde unterschrieben, kommt eine Aufgabe.",
    ],
    important: true,
  },
  {
    // 22.10.2026: Stationen-Editor im Office (Global-Akte › „Fahrplan & Werte“) und im Chefbüro.
    id: "2026-10-22-global-stationen",
    date: "2026-10-22",
    category: "Neu",
    title: "FIAON Global: EIN, ITIN, D-U-N-S und Co. direkt an der Station eintragen",
    summary:
      "In der Global-Akte gibt es den Reiter „Fahrplan & Werte“. Jede Station hat jetzt ihre eigenen Felder — nicht nur einen Status. "
      + "Was du speicherst, sieht der Kunde sofort schön formatiert in seinem Portal.",
    changes: [
      "Neuer Status „beantragt“ mit Datum — z. B. wenn die ITIN bei der Behörde liegt.",
      "Neue Station „D-U-N-S-Nummer“ nach dem Geschäftskonto.",
      "Die ITIN wird verschlüsselt gespeichert und nur maskiert gezeigt; „Anzeigen“ steht intern im Verlauf.",
      "Karten und Kreditrahmen: je Karte eine Zeile (Firma/privat, Status, Limit). Der Kunde sieht nie einen Banknamen.",
      "Das passende Dokument (EIN-Bestätigung, ITIN-Bescheid …) lädst du direkt an der Station hoch.",
      "Kontaktperson der Gesellschaft: immer der Inhaber oder ein Gesellschafter/Manager des Kunden — nie jemand von FIAON. Vorbelegt aus dem Auftrag, vertraulich.",
      "EIN per Fax (Kunde ohne SSN/ITIN): „SS-4 zur Unterschrift“ → „Eingereicht (Fax)“ → „EIN erteilt“. Das SS-4 lädst du an der Station zur Unterschrift hoch.",
      "SS-4 und IRS 8821 unterschreibt der Kunde von Hand (Tinte, Vorgabe des Registered Agent): er druckt, unterschreibt, scannt als PDF und lädt hoch. Fotos nimmt das Portal nicht an. Kommt der Scan per Mail, lädst du ihn an der Station im Namen des Kunden hoch.",
      "„Akte als ZIP“ oben in der Akte: Verträge, alle Rechnungen der Person, unterschriebene Dokumente, Tresor — mit Inhaltsverzeichnis.",
    ],
    howto: [
      "Global-Akte öffnen → Reiter „Fahrplan & Werte“ → Station anklicken.",
      "Status wählen, Wert eintragen (die Karte prüft das Format sofort) → „Speichern“.",
    ],
  },
  {
    // Scheibe 1 „Ihr US-Büro“ (22.10.2026): Global-Kunden fügen Zusatzdienste im Portal per Klick hinzu.
    id: "2026-10-22-global-zusatzdienste",
    date: "2026-10-22",
    category: "Neu",
    title: "FIAON Global: Kunden buchen Zusatzdienste selbst im Portal",
    summary:
      "Im Kundenportal gibt es „Ihr Büro erweitern“: US-Mobilnummer, Telefonassistenz, private US-Adresse, Domain & E-Mail, Website. "
      + "Der Kunde klickt „Hinzufügen“ — die Rechnung geht automatisch raus, du bekommst eine Aufgabe.",
    changes: [
      "Nach dem Klick entsteht sofort eine eigene Rechnung mit Nummer; der Kunde bekommt sie per E-Mail (beim Firmenangebot nicht automatisch — dann steht es in deiner Aufgabe).",
      "Sobald die Zahlung gebucht ist, bekommst du die Aufgabe „Zusatzdienst einrichten“.",
      "Was schon im Angebot des Kunden enthalten ist, kann er nicht noch einmal buchen.",
      "Zum Start ist nur „Ihre Domain & E-Mail“ freigegeben — jeden weiteren Dienst schaltet die Leitung im Chefbüro einzeln frei.",
    ],
    howto: [
      "Aufgabe öffnen → Dienst einrichten.",
      "Fertig? Kurz in der Aufgabe vermerken — die Leitung setzt den Dienst im Chefbüro (Mandat › „Leistungen“) auf „Aktiv“, der Kunde sieht es sofort.",
    ],
  },
  {
    // E-408 Scheibe 3 (22.10.2026): „Ja zum Anruf“ in der Karte „ARAS“ — sehen, eintragen, Mara fragen lassen, widerrufen.
    id: "2026-10-22-ja-zum-anruf",
    date: "2026-10-22",
    category: "Neu",
    title: "Ja zum Anruf: sehen, eintragen, Mara fragen lassen",
    summary:
      "In der Karte „ARAS“ steht jetzt, ob der Kunde uns das Anrufen erlaubt hat — und seit wann. "
      + "Sagt er es dir am Telefon, trägst du es mit einem Klick ein.",
    changes: [
      "Die Zeile zeigt zum Beispiel „Ja zum Anruf: seit 22.10. (WhatsApp)“, „(Antrag-Kästchen)“ oder „(im Gespräch mit …)“ — sonst „Noch kein Ja zum Anruf“.",
      "„Ja zum Anruf eintragen“: nur, wenn er es dir gerade im Gespräch selbst gesagt hat. Häkchen setzen, „Eintragen“. Gespeichert werden dein Name, die Uhrzeit und dein Gespräch.",
      "„Mara fragt nach dem Ja“: Mara fragt ihn per WhatsApp, ob wir anrufen dürfen (auch ARAS). Das geht nur, wenn er in den letzten 24 Stunden geschrieben hat — sonst steht darunter, warum nicht.",
      "Mara fragt auch von selbst — höchstens einmal in 30 Tagen, angehängt an eine Antwort. Schreibt er „Ja“, steht es sofort in der Akte.",
      "„Ja widerrufen“, wenn er es sich anders überlegt. Schreibt er Mara „bitte nicht anrufen“, passiert das von allein.",
      "Schreibt er klar „nicht mehr anrufen“ oder „keine Anrufe mehr“, setzt das zusätzlich die Telefonsperre: ARAS ruft ihn nicht mehr an, und in der Akte steht „Die Sperre gilt für alle“ — dann rufst auch du ihn bitte nicht mehr an.",
    ],
    howto: [
      "Akte öffnen → Überblick → Karte „ARAS“ → Block „Ja zum Anruf“.",
      "Er sagt am Telefon „Ja, Sie dürfen mich anrufen“ → „Ja zum Anruf eintragen“ → Häkchen → „Eintragen“.",
      "Nie eintragen, wenn er es nicht selbst gesagt hat — der Eintrag ist ein Nachweis.",
    ],
  },
  {
    // E-408 (Akte-Steuerung, 20.10.2026): „ARAS anrufen lassen“ öffnet einen kurzen Chat — Justin: „… am besten öffnet sich
    // so ein kurzer Chat wo genau abgefragt wird damit ARAS perfekt arbeiten kann“.
    id: "2026-10-20-aras-chat",
    date: "2026-10-20",
    category: "Neu",
    title: "ARAS anrufen lassen: ein kurzer Chat statt Formular",
    summary:
      "Klick in der Akte auf „ARAS anrufen lassen“ — ARAS kennt die Akte, macht dir einen Vorschlag und fragt höchstens dreimal nach. "
      + "Dann zeigt sie dir den Auftrag als Karte, und mit „Passt“ ruft sie an.",
    changes: [
      "ARAS schlägt selbst vor, worum es geht — z. B. „Bei Herrn … ist die Rate 2 über 59,99 € seit 5 Tagen offen. Soll ich ihn deswegen anrufen?“ Du antwortest mit einem Knopf oder in eigenen Worten.",
      "Die Auftragskarte zeigt Ziel · Sagen · Fragen · Nicht versprechen · Achten auf · Wann. Genau dieser Text geht an ARAS. „Ändern“ macht die Karte zum Formular.",
      "Schreibst du etwas, das ARAS nicht sagen darf (Druck, Drohung, Limit-Zusage, Lastschrift …), schlägt sie dir direkt eine bessere Formulierung vor.",
      "Geht Anrufen gerade nicht, sagt der Chat in einem Satz warum — und bietet an, dass Mara stattdessen schreibt.",
      "Unter „Geplant“ und „Was ARAS gemacht hat“ steht bei jedem Auftrag, wer was angewiesen hat — mit „Chat nachlesen“.",
    ],
    howto: [
      "Akte öffnen → Überblick → Karte „ARAS“ → „ARAS anrufen lassen“.",
      "Vorschlag mit einem Knopf bestätigen oder kurz schreiben, was ARAS sagen oder fragen soll.",
      "Karte prüfen, „Wann“ wählen → „Passt – ARAS anrufen lassen“. Zurücknehmen kannst du ihn unten unter „Geplant“.",
    ],
  },
  {
    // 20.10.2026: Der WhatsApp-Raum neu gebaut — sieht aus wie WhatsApp, nur in FIAON-Blau (Justins Auftrag vom 20.10.).
    id: "2026-10-20-whatsapp-neu",
    date: "2026-10-20",
    category: "Verbessert",
    title: "WhatsApp-Raum neu: sieht aus wie WhatsApp — nur in FIAON-Blau",
    summary:
      "Links die Gespräche mit rundem Bild, rechts der Chat mit Sprechblasen, Häkchen und Tagesstreifen — wie du es vom Handy kennst. "
      + "Alles, was der Raum vorher konnte, kann er weiter.",
    changes: [
      "Filter als eine Reihe: Mit Antwort · Alle · Ungelesen · Wartet · Fenster offen. „Wartet“ zeigt, wer zuletzt geschrieben und noch keine Antwort hat.",
      "Grüner Punkt am Bild = das 24-Stunden-Fenster ist offen. ✦ = Mara antwortet, Person = ein Mensch antwortet.",
      "Fotos, Sprachnachrichten und Dokumente von Kunden stehen direkt im Verlauf (neu ab diesem Update; ältere als Platzhalter).",
      "Vorlagen zeigen Bild, Text und die Knöpfe, die der Kunde sieht. Beim Öffnen steht „2 ungelesene Nachrichten“ vor den neuen.",
      "Geht eine Nachricht nicht raus, steht der Grund rot über dem Feld — dein Text bleibt drin.",
      "„Schrift größer“, „Liste schmal“ und „Rundgang“ findest du jetzt hinter den drei Punkten ⋮ oben in der Liste.",
    ],
    howto: [
      "Gespräch links anklicken, unten schreiben, Enter sendet (Umschalt+Enter = neue Zeile).",
      "Kontaktinfo (Stufe, Zahlung, Akte, Ergebnis buchen, Notiz): auf das (i) oder den Namen oben im Chat klicken.",
    ],
    link: { href: "/agent/whatsapp", label: "WhatsApp-Raum öffnen" },
    important: true,
  },
  {
    // E-408 Scheibe 2 (20.10.2026): die Karte „Aras“ in der Akte — sichtbar ab sofort, anrufen erst, wenn Aras freigeschaltet ist.
    id: "2026-10-20-aras-akte",
    date: "2026-10-20",
    category: "Neu",
    title: "Neu in der Akte: die Karte „Aras“",
    summary:
      "In jeder Akte steht im Überblick die Karte „Aras“. Damit gibst du Aras einen Anruf auf — oder alles, was beim Kunden offen ist. "
      + "Solange Aras noch getestet wird, steht dort, dass er noch keine Kunden anruft.",
    changes: [
      "„Aras anrufen lassen“: Anliegen wählen, in einem Satz sagen, was er erledigen soll (z. B. „Kontoauszug hochladen“), Zeit wählen.",
      "„Offenes an Aras abgeben“: offene Rate, gemeldete Zahlung, fehlende Unterlagen, Rückruf-Wunsch — alles in einem Anruf.",
      "Nach dem Anruf steht das Ergebnis in der Akte, und du bekommst eine Nachricht im Office.",
      "„Was Aras wissen muss“ (z. B. „nur abends erreichbar“) und „Aras für diesen Kunden aus“ stellst du direkt in der Karte ein.",
    ],
    howto: [
      "Akte öffnen → Überblick → Karte „Aras“.",
      "Kündigung, Widerruf, Beschwerde und Erstattung bleiben bei dir — da verbindet Aras zu dir oder bucht einen Rückruf.",
    ],
  },
  {
    // E-408 Scheibe 1 (20.10.2026): Aras, der KI-Kollege am Telefon — erst nur Probeanrufe an Justin, noch kein Kunde.
    id: "2026-10-20-aras-probe",
    date: "2026-10-20",
    category: "Hintergrund",
    title: "Aras, unser KI-Kollege am Telefon, wird getestet",
    summary:
      "Aras ist ein digitaler Assistent, der später Kunden anruft — zum Beispiel wegen einer fälligen Rate. "
      + "Gerade ruft er nur Justin an, zum Testen. Kunden ruft er noch nicht an.",
    changes: [
      "Aras sagt im ersten Satz, dass er eine KI ist. Aufnehmen darf er nur, wenn der Kunde Ja sagt.",
      "Für dich ändert sich heute nichts.",
    ],
    howto: [
      "Sagt ein Kunde, „Aras“ habe ihn angerufen: Das ist unser digitaler Assistent. Sobald er Kunden anruft, steht jedes Gespräch in der Akte wie ein normaler Anruf.",
    ],
  },
  {
    // E-409 (19.10.2026): der KI-Raum im Chefbüro — Mara und Aras; Prüf-Mara prüft automatisch (keine Pflicht fürs Team).
    id: "2026-10-19-ki-team",
    date: "2026-10-19",
    category: "Neu",
    title: "Mara bekommt Kontrolle von einer zweiten KI — nicht von dir",
    summary:
      "Im Chefbüro gibt es den Raum „KI-Team“: Mara und bald Aras (der Kollege am Telefon) an einem Ort. "
      + "Eine zweite KI, „Prüf-Mara“, liest Stichproben von Maras Mails und WhatsApps und meldet Regelverstöße an Justin. Für dich ändert sich nichts.",
    changes: [
      "Niemand im Team muss Maras Texte gegenlesen — das macht Prüf-Mara alle zwei Minuten.",
      // E-409 Fund 19 (20.10.2026): ehrlich — umstellen darf nur Justin; Rot heißt je Werkzeug Karte oder weglassen; Aras ruft noch niemanden an.
      "Justin stellt ein, was Mara allein darf (grün, gelb, rot). Bei Rot macht Mara es nicht selbst — je nach Werkzeug bekommt Justin eine Karte, oder Mara lässt es weg.",
      "Aras, unser KI-Kollege am Telefon, ruft noch keine Kunden an — gerade testet Justin ihn. Wenn er startet, sagt er im ersten Satz, dass er eine KI ist; was dann für deine Anrufe gilt, steht in einem eigenen Update.",
    ],
    howto: [
      "Sagt ein Kunde am Telefon, er habe schon mit „Aras“ gesprochen: Das ist unser digitaler Assistent — in der Akte steht sein Gespräch wie jeder andere Anruf.",
    ],
  },
  {
    // E-406 B2 (19.10.2026): Mara fordert fehlende KYC-Unterlagen selbst nach, prüft Unterlagen vor; die Prüf-Aufgabe geht ins Team.
    id: "2026-10-19-mara-unterlagen",
    date: "2026-10-19",
    category: "Neu",
    title: "Unterlagen: Mara erinnert die Kunden und prüft vor",
    summary:
      "Fehlt bei einem laufenden Paket der Ausweis oder der Kontoauszug, erinnert Mara den Kunden selbst — höchstens zweimal. "
      + "Kommt eine Unterlage, schreibt Mara eine kurze Vorprüfung dazu. Freigeben tust weiter du mit „Geprüft“.",
    changes: [
      "Mara schickt die Mail mit dem Upload-Link ohne Anmeldung — nur 8 bis 20 Uhr, mit 4 Tagen Abstand, nie bei gekündigtem oder beendetem Vertrag.",
      "Unter jeder neuen Unterlage steht „Vorprüfung: …“ (Art, lesbar, vollständig, Name aus der Akte). Ausweisfotos liest keine KI.",
      "Die Aufgabe „Unterlagen eingegangen“ geht an die Person aus der Leitung, die Unterlagen prüft — nicht mehr an Justin. Auch beim Upload über den Link aus Maras Mail, eine Aufgabe je Kunde und Tag.",
      "Die Liste „KYC zu prüfen“ zeigt keine gekündigten Verträge mehr. Ihr Status bleibt gespeichert.",
    ],
    howto: [
      "Aufgabe „Unterlagen eingegangen“ öffnen → „Kunde öffnen“ → unter Dokumente die Vorprüfung lesen und die Datei ansehen.",
      "Passt alles: „Geprüft“ klicken. Die Aufgabe geht dann von selbst zu.",
      "Fehlt etwas: nichts extra anfordern — Mara erinnert den Kunden selbst.",
    ],
  },
  {
    // E-406 C2 (19.10.2026, Justin: „Nach dem Anruf genügt ein Klick auf das Ergebnis. Die Nacharbeit macht Mara.“)
    id: "2026-10-19-mara-nacharbeit",
    date: "2026-10-19",
    category: "Neu",
    title: "Nach dem Anruf: ein Klick, Mara schickt die Zusammenfassung",
    summary:
      "Wenn du ein Gesprächsergebnis einträgst, schickt Mara dem Kunden auf Wunsch eine kurze Mail mit dem, was ihr besprochen habt. "
      + "Du siehst vorher in einer Zeile, was rausgeht.",
    changes: [
      "„Zahlt sofort“ / „Zahlt am …“: Betrag, Tag, Verwendungszweck und ein Knopf zu seiner Zahlungsseite.",
      "„Rückruf vereinbart“: Tag, Uhrzeit und wer anruft.",
      "„Erreicht – Sonstiges“: eine kurze Zusammenfassung deiner Notiz. Steht in der Notiz, dass er Unterlagen schickt, bekommt er den Upload-Link.",
      "Mara schickt zwischen 8 und 20 Uhr, sonst am nächsten Morgen. Wäre es dann zu spät (z. B. „Zahlt sofort“ nach 20 Uhr), schickt sie nichts und sagt es dir gleich. Der Vermerk steht in der Akte.",
      "Keine Mail bei „Nicht erreicht“, bei Global-Kunden, Sperren, Kündigung, Beschwerde oder ohne E-Mail-Adresse — die Zeile sagt dir dann warum.",
    ],
    howto: [
      "Akte oder Kundenkarte öffnen, Ergebnis wählen. Unter den Knöpfen steht „Mara schickt die Zusammenfassung · …“.",
      "Passt es nicht: Häkchen raus, dann speichern. Falsch geklickt? „Irrtümlich?“ am Eintrag, dasselbe Ergebnis ohne Häkchen oder ein anderes Ergebnis in den nächsten Minuten nimmt die wartende Mail zurück.",
      "Schreib die Notiz bei „Sonstiges“ so, dass der Kunde sie verstehen darf — Mara macht daraus zwei, drei freundliche Sätze.",
    ],
  },
  {
    // E-406 A (19.10.2026, Vorschlag 3 „Mara führt den Betrieb“, Etappe A): „Heute dran“ auf dem Schreibtisch —
    // shared/fiaon-heute-dran.ts (Regeln), server/lib/fiaon-heute-dran.ts (Quellen), GET /agent/heute-dran.
    id: "2026-10-19-heute-dran",
    date: "2026-10-19",
    category: "Neu",
    title: "„Heute dran“: deine Liste für heute",
    summary:
      "Auf dem Dashboard steht jetzt eine Liste mit allem, was heute zu tun ist. "
      + "Höchstens 25 Einträge, das Wichtigste oben.",
    changes: [
      "Die Liste sammelt Aufträge, Rückrufe, Termine, Raten, Zahlungsmeldungen, Ausweis-Prüfungen, Anliegen, frische Kunden aus der Pipeline und bezahlte Bonitätsauswertungen.",
      "Oben stehen Termine und Rückrufe mit Uhrzeit. Ein Rückruf, der schon überfällig ist, bleibt ganz oben – bis zu 14 Tage lang. Dann frisches Geld: eine Rate, die seit höchstens 3 Tagen fällig ist, oder eine Zahlung, die vor höchstens 72 Stunden gemeldet wurde.",
      "Danach kommen Fälle mit Frist (Kündigung, Widerruf, Beschwerde), dann frische A- und B-Kunden, dann bezahlte Bonitätsauswertungen, dann der Rest. Raten, die seit über 30 Tagen offen sind, stehen ganz unten.",
      "Ein Kunde steht nur einmal da. Hat er mehrere Gründe, stehen die anderen klein darunter.",
      "Hat ein Kunde eine offene Kündigung, einen Widerruf oder eine Beschwerde, ist DAS seine Zeile. Die offene Rate steht dann nur klein darunter: „erst klären, kein Druck“.",
      "Kunden mit Vertriebssperre stehen nicht als Anruf auf der Liste.",
      "Wie viele Einträge du bekommst, richtet sich nach deiner Arbeitszeit heute. Ein voller Tag sind 25.",
      "Abhaken musst du nichts. Ist die Rate bezahlt, der Auftrag zu oder der Termin geführt, zählt es von selbst als erledigt. Was von allein erledigt wurde (Geld per Bank, Automatik), nimmt dir keinen Platz weg.",
      "Hast du heute keine Arbeitszeit oder bist abwesend, übernimmt ein Kollege deine Termine und Fälle mit Frist. Du siehst bei ihm: „in Vertretung für …“.",
      "Was heute nicht mehr passt, steht unter „Rückstau“. Es geht nicht verloren.",
      "Die Liste rechnet der Server ohne KI. Sie läuft also auch, wenn Mara Pause hat.",
    ],
    howto: [
      "Öffne das Dashboard. Oben steht „Heute dran“ mit „N von M erledigt“.",
      "Arbeite von oben nach unten. „Öffnen“ bringt dich direkt in die Akte, ins Inkasso, in den Auftrag oder ins Anliegen.",
      "Die Liste lädt alle zwei Minuten neu.",
    ],
    link: { href: "/agent/start", label: "Zum Dashboard" },
    important: true,
  },
  {
    // E-406 B1 (19.10.2026, Vorschlag 3 „Mara führt den Betrieb“): Mara-Inkasso, erste Stufe — an Tag 1–3 nach der
    // Fälligkeit schickt Mara EINE persönliche Mail je Rate (server/lib/fiaon-mara-rate-erinnerung.ts).
    id: "2026-10-19-mara-rate-frisch",
    date: "2026-10-19",
    category: "Neu",
    title: "Frisch fällige Rate: Mara schreibt zuerst",
    summary:
      "Ist eine Rate seit 1 bis 3 Tagen offen, schickt Mara dem Kunden EINE freundliche Mail. Er kann sofort zahlen, "
      + "kurz antworten, wann er zahlt, oder einen Rückruf wählen.",
    changes: [
      "Die Mail kommt nur zwischen 10 und 18 Uhr und nie am selben Tag wie eine Rechnung oder Mahnung.",
      "Höchstens 3 Kontakte je Rate ab der Fälligkeit — Rechnung, Mahnung, WhatsApp, Anruf und Maras Mail zusammen. Die Vorabinfo drei Tage vorher zählt nicht mit.",
      "Nie bei Kündigung, Widerruf, Mahnstopp, Ratenpause, Zahlungszusage, Termin, Testkonto oder Kunden von FIAON Global.",
      "Rechnung, Mahnungen und WhatsApp-Erinnerung laufen genau wie vorher weiter.",
      "Wählt der Kunde einen Rückruf, steht der Termin wie immer in deinem Kalender. Antwortet er, übernimmt Mara im Postfach.",
      "Schreibt er zurück, wann er zahlt („am Freitag“), hält Mara den Tag selbst fest: Zahlungszusage in der Akte, in Collections unter „Zusagen offen“. Am Werktag danach steht er wieder in deiner Liste.",
      "Nennt er keinen klaren Tag („nächste Woche“, „am 15.“), fragt Mara nach dem genauen Datum. Kann er gerade nicht zahlen, bietet sie ihm einen Rückruf an.",
    ],
    howto: [
      "Nichts extra tun.",
      "In der Akte steht der Vermerk „Mara: freundliche Mail zur Rate …“. So weißt du vor dem Anruf, was der Kunde schon bekommen hat.",
      "Ruft dich ein Kunde wegen „gerade schwierig“ an: Ergebnis „Ratenpause — einen Monat aussetzen“ in Collections ist der Weg.",
    ],
  },
  {
    // E-406 C1 (19.10.2026, Justin: Vorschlag 3 „Mara führt den Betrieb“): Mara beantwortet Anliegen aus dem
    // Kundenbereich selbst (server/lib/fiaon-mara-anliegen.ts). Heikles bleibt beim Menschen.
    id: "2026-10-19-mara-anliegen",
    date: "2026-10-19",
    category: "Neu",
    title: "Mara beantwortet Anliegen im Kundenbereich",
    summary:
      "Schreibt ein Kunde unter „Hilfe & Anliegen“, antwortet Mara selbst — wie bei den Mails. "
      + "Heikles bleibt bei dir.",
    changes: [
      "Mara liest die Akte, nutzt ihre Werkzeuge und dieselbe Prüfung wie im Postfach. Die Antwort sieht der Kunde in seinem Bereich, dazu bekommt er eine Benachrichtigung.",
      "Kündigung, Widerruf, Beschwerde, Anwalt, Inkasso, Erstattung, Bestreiten, Löschwunsch und Post mit Frist beantwortet Mara nicht — auch nicht auf Englisch. Anliegen, die älter als 14 Tage sind, bleiben bei dir. In der Liste steht dann ein kurzer Satz dazu.",
      "Darf Mara nicht selbst senden, steht ihr Vorschlag beim Anliegen — und darüber der Grund. Mit „Vorschlag übernehmen“ steht er in deinem Textfeld — du prüfst und sendest.",
      "Jede Antwort im Anliegen läuft jetzt durch dieselbe Wortwand wie die Mail: Ein Satz, der die Kündigung an eine Zahlung knüpft, oder ein verbotenes Wort hält sie an. Der Hinweis sagt dir, was du umschreiben sollst.",
      "Mara antwortet nur von 8 bis 20 Uhr. Kunden von FIAON Global und Testkonten beantwortet sie nie.",
      "Antwortest du selbst, bekommt der Kunde jetzt auch eine Benachrichtigung.",
    ],
    howto: [
      "Tickets öffnen: „Antwort von Mara“ heißt, das Anliegen ist beantwortet. Passt alles, klick „Erledigt“.",
      "Steht „Mara antwortet nicht: …“ dabei, antwortest du wie bisher selbst.",
    ],
    link: { href: "/agent/anliegen", label: "Zu den Tickets" },
  },
  {
    // E-398 Teil B (19.10.2026): neue AGB-Fassung — Monatsentgelt statt „Gesamtvergütung in Raten“ (CCD2 ab 20.11.2026).
    id: "2026-10-19-agb-monatsentgelt",
    date: "2026-10-19",
    category: "Geändert",
    title: "Neue AGB: „Monatsentgelt“ und „Mindestlaufzeit“ statt „Raten“",
    summary:
      "Für neue Verträge zahlt der Kunde ein Monatsentgelt für die Leistungen des Monats, mit 12 Monaten Mindestlaufzeit, danach monatlich kündbar. "
      + "An Preis und Laufzeit ändert sich nichts — nur das Wort. Bestehende Verträge behalten ihre Fassung.",
    changes: [
      "Bestellübersicht, Vertrag und Vertragsmail sagen „Monatsentgelt“ statt „Monatliche Rate (zinsfrei)“.",
    ],
    howto: [
      "Am Telefon: „59,99 € im Monat, zwölf Monate Mindestlaufzeit, danach monatlich kündbar.“ Nicht mehr „zwölf zinsfreie Raten“ — das klingt nach Kredit.",
    ],
  },
  {
    // E-398 Teil A (19.10.2026): Vertrag für jeden Abschlussweg — Betreuer-Anlage bekommt denselben Vertrag wie /antrag-neu.
    id: "2026-10-19-vertrag-unterschreiben",
    date: "2026-10-19",
    category: "Neu",
    title: "Wenn du ein Paket anlegst, bekommt der Kunde seinen Vertrag zum Unterschreiben",
    summary:
      "Legst du für einen Kunden ein Paket an, kommt bei ihm automatisch eine Mail „Ihr FIAON-Vertrag zum Unterschreiben“. "
      + "Er liest denselben Vertrag wie im Online-Antrag, unterschreibt und bekommt ihn sofort als PDF.",
    changes: [
      "Die Mail geht einmal je Bestellung raus, ein paar Minuten nach dem Anlegen.",
      "Nach der Unterschrift steht der Vertrag als PDF im Kundenbereich und in der Akte („Vertrag unterschrieben …“).",
    ],
    howto: [
      "Sag dem Kunden am Telefon: „Sie bekommen gleich eine Mail mit Ihrem Vertrag — bitte lesen und unterschreiben, dann haben Sie alles schriftlich.“",
    ],
  },
  {
    // E-401 (Nachbesserung, 19.10.2026): die Funde der unabhängigen Prüfer zu Maras sechs neuen Bausteinen — alle behoben.
    id: "2026-10-19-mara-nachbesserung",
    date: "2026-10-19",
    category: "Verbessert",
    title: "Mara arbeitet sicherer: Termine, Zahlungen, Angaben",
    summary:
      "Mara macht weniger Fehler bei Terminen, Zahlungen und neuen Angaben. "
      + "Was ein Mensch schon erledigt hat, fasst sie nicht mehr an.",
    changes: [
      "„Ich habe morgen um 14 Uhr Zeit“ ist ein Rückrufwunsch, kein fester Termin. Mara bucht ihn wie jeden Rückruf in deine Arbeitszeit.",
      "Will der Kunde einen Termin absagen oder verschieben, wünscht Mara kein „gutes Gespräch“. Das Verschieben läuft wie immer.",
      "Steht schon ein Termin, trägt Mara keinen zweiten ein. Sie nennt dem Kunden den Termin, der steht.",
      "Bei einer Zahlung zählt der Name nur als ganzes Wort. Passt nur der Name, sagt Mara „wir prüfen“, und es gibt keinen Zubuchen-Knopf.",
      "Fragt der Kunde nur „Ist die Rate schon bezahlt?“, gilt das nicht als Zahlungsmeldung.",
      "Neue Anschrift, Nummer oder E-Mail ändert Mara nur, wenn Gmail bestätigt, dass die Mail wirklich vom Kunden kommt.",
      "„Neues Handy“, die Nummer vom Sohn oder eine Bestellnummer sind keine neue Telefonnummer. Eine künftige Anschrift trägt ein Mensch ein.",
      "Mails, die du mit „Nichts senden“, „Verwerfen“ oder „Erledigt“ geschlossen hast, holt Mara nicht wieder hervor.",
      "Die „2× nicht erreicht“-Mail geht nicht raus, wenn der Kunde gekündigt hat — auch wenn die Kündigung noch nicht gebucht ist.",
    ],
    howto: [
      "Nichts extra tun.",
      "Steht in der Akte „ACHTUNG“ zu einer E-Mail-Änderung, hat der Kunde gemeldet: „Das war ich nicht“. Bitte kurz prüfen.",
    ],
  },
  {
    // E-401 (6/6) (19.10.2026, Justin: „Mach Mara … fertig, damit sie wirklich gut arbeitet und selbst arbeitet“): Maras
    // Antwort-Entwürfe bleiben nicht mehr liegen — nach 24 Stunden prüft sie selbst neu (server/lib/fiaon-postmeister-frist.ts).
    id: "2026-10-19-mara-entwurf-24h",
    date: "2026-10-19",
    category: "Neu",
    title: "Maras Entwürfe bleiben nicht mehr liegen",
    summary:
      "Liegt eine Antwort von Mara 24 Stunden als Entwurf, prüft sie selbst neu: Ist sie nicht mehr nötig, legt Mara sie ab. "
      + "Sonst schreibt sie die Antwort mit dem heutigen Stand neu und schickt sie, wenn sie darf.",
    changes: [
      "„Nicht mehr nötig“ heißt: Der Kunde hat danach noch einmal geschrieben, die Kündigung oder der Storno ist gebucht, ein Gespräch fand statt — oder bei einer Zahlungsfrage: die Zahlung ist gebucht.",
      "Beim Ablegen bekommt der Kunde keine Mail. In der Akte steht dann „Mara: Antwort-Entwurf … nicht gesendet — nicht mehr nötig“ mit dem Grund.",
      "Neu geschrieben wird höchstens einmal je Mail, nur zwischen 8 und 20 Uhr und nur, wenn die Kundenmail höchstens 7 Tage alt ist. Gesendet wird nur, was Mara sonst auch selbst senden darf.",
      "Widerruf, Anwalt oder Behörde und Kunden von FIAON Global fasst Mara dabei nicht an — das entscheidet weiter die Geschäftsführung.",
      "Die Aufgabe „Kunde hat geschrieben — bitte antworten“ schließt sich jetzt auch, wenn Mara den Entwurf als nicht mehr nötig ablegt.",
      "Alte Entwürfe von vor heute schickt Mara nie von selbst. Ob sie abgelegt werden, entscheidet die Geschäftsführung.",
    ],
    howto: [
      "Nichts extra tun. Eine Aufgabe „Kunde hat geschrieben“ kann sich jetzt von selbst erledigen.",
      "Warum ein Entwurf nicht gesendet wurde, steht als Vermerk im Verlauf der Akte.",
    ],
  },
  {
    // E-401 (5/6) (19.10.2026, Justin: „Mach Mara … fertig, damit sie wirklich gut arbeitet und selbst arbeitet“): Nach dem
    // 2. erfolglosen Anruf schickt Mara selbst EINE kurze Mail mit dem Terminlink — vorher kam die erste Mail erst ab dem 6.
    id: "2026-10-19-mara-nicht-erreicht-mail",
    date: "2026-10-19",
    category: "Neu",
    title: "Nach 2× nicht erreicht schreibt Mara dem Kunden",
    summary:
      "Erreichst du einen Kunden zum zweiten Mal nicht, schickt Mara ihm von selbst eine kurze Mail mit seinem Terminlink: "
      + "„Wir haben Sie zweimal nicht erreicht — wann passt es Ihnen?“ Er wählt seine Zeit selbst.",
    changes: [
      "Gilt für „Nicht erreicht“ und „Mailbox“ — beim zweiten Versuch, egal ob aus Akte, Telefon oder Pipeline.",
      "Die Mail geht nur zwischen 8 und 20 Uhr raus. Klickst du abends, kommt sie am nächsten Morgen ab 8 Uhr.",
      "Höchstens einmal in 30 Tagen. Nicht bei Werbe- oder Vertriebssperre, Testkonten, Gekündigten, Kunden von FIAON Global, im Forderungsmanagement oder wenn schon ein Termin oder Rückruf steht.",
      "Bucht der Kunde über den Link, steht der Termin wie immer in deinem Kalender. Schreibt er zurück, antwortet Mara wie gewohnt.",
      "Die Mail ab dem sechsten Versuch bleibt wie bisher.",
    ],
    howto: [
      "Nichts extra tun: Trag „Nicht erreicht“ wie immer ein. Die Meldung danach sagt dir, ob und wann Mara die Mail schickt.",
      "Steht dort „Keine E-Mail-Adresse hinterlegt“: Trag die Adresse in der Akte nach.",
      "In der Akte siehst du danach den Vermerk „Mara: kurze Mail mit dem Terminlink versandt“.",
    ],
  },
  {
    // E-401 (4/6) (19.10.2026, Justin: „Mach Mara … fertig, damit sie wirklich gut arbeitet und selbst arbeitet“): Anschrift,
    // E-Mail-Adresse und Telefonnummer ändert Mara selbst (angaben_aendern) — statt einer Aufgabe an euch.
    id: "2026-10-19-mara-angaben-aendern",
    date: "2026-10-19",
    category: "Neu",
    title: "Mara ändert Anschrift, E-Mail und Telefon selbst",
    summary:
      "Schreibt ein Kunde „ich bin umgezogen“ oder „ich habe eine neue Nummer“, trägt Mara es selbst ein — sicher und mit Vermerk "
      + "in der Akte. Eine Aufgabe an dich gibt es dafür nicht mehr.",
    changes: [
      "Neue Anschrift: Mara speichert sie sofort und schreibt dem Kunden, was jetzt gespeichert ist.",
      "Neue Telefonnummer: Mara speichert sie sofort. An die gespeicherte E-Mail-Adresse geht ein kurzer Hinweis („Waren Sie das nicht? Dann antworten Sie einfach.“).",
      "Neue E-Mail-Adresse: Die gilt erst, wenn der Kunde auf den Bestätigungslink klickt. Den Link schickt Mara an die NEUE Adresse (48 Stunden gültig), an die alte geht ein Hinweis.",
      "Sicherheit: Mara ändert nur, wenn die Nachricht von der gespeicherten Mail-Adresse oder Nummer kommt. Sonst ändert sie nichts und verweist auf den Kundenbereich.",
      "Name, Geburtsdatum, Bankverbindung und Ausweisdaten ändert Mara nie — die bleiben bei einem Menschen wie bisher.",
      "Die alte Nummer und die alte Mail-Adresse bleiben im Hintergrund gespeichert — ruft der Kunde von der alten Nummer an, wird er weiter erkannt.",
    ],
    howto: [
      "In der Akte steht dazu ein Vermerk „Mara hat einen Änderungswunsch bearbeitet …“ mit vorher → nachher.",
      "Sagt dir ein Kunde am Telefon eine neue Anschrift oder Nummer: Trag sie wie bisher in der Akte unter „Daten“ ein.",
    ],
  },
  {
    // E-401 (3/6) (19.10.2026, Justin: „Mach Mara … fertig, damit sie wirklich gut arbeitet und selbst arbeitet“): Schreibt ein
    // Kunde „habe bezahlt“, sieht Mara selbst im Bankbuch nach (zahlung_suchen) — statt nur um den Beleg zu bitten.
    id: "2026-10-19-mara-zahlung-suchen",
    date: "2026-10-19",
    category: "Neu",
    title: "Mara sucht die Zahlung selbst, wenn ein Kunde „habe bezahlt“ schreibt",
    summary:
      "Schreibt ein Kunde per Mail oder WhatsApp „ich habe überwiesen“, schaut Mara vor ihrer Antwort selbst auf unser Konto "
      + "und sagt ihm, was dort steht — mit Datum und Betrag.",
    changes: [
      "Mara sieht alle Eingänge der letzten 21 Tage durch: passt der Betrag genau und stehen sein Name oder seine Referenz dabei, ist es seine Zahlung.",
      "Ist das Geld schon gebucht, sagt sie es ihm: „Ihre Zahlung über 59,99 € ist am 16.10. bei uns eingegangen und gebucht.“",
      "Ist es angekommen, aber noch nicht gebucht, schreibt sie: „Ich habe Ihre Überweisung über … gefunden, wir ordnen sie jetzt zu.“ Die Zuordnung liegt dann bei der Geschäftsführung (ein Klick). Mara selbst bucht nie.",
      "Ist nichts da, bittet sie wie bisher um Datum und Beleg — und darum, nicht doppelt zu überweisen.",
      "„Gebucht“ oder „angekommen“ schreibt Mara nur, wenn es wirklich auf dem Konto steht. Sonst bleibt ihre Antwort ein Entwurf.",
      "Für eine gefundene Zahlung legt Mara keine Aufgabe „Zahlungsbeleg prüfen“ mehr an.",
    ],
    howto: [
      "In der Akte steht dazu ein Vermerk „Mara hat die gemeldete Zahlung im Bankbuch gesucht …“ — so siehst du sofort, was sie gefunden hat.",
      "Sagt dir ein Kunde am Telefon „habe bezahlt“: Schau zuerst in diesen Vermerk, bevor du nach dem Beleg fragst.",
    ],
  },
  {
    // E-401 (2/6) (19.10.2026, Justin: „Mach Mara … fertig, damit sie wirklich gut arbeitet und selbst arbeitet“): Was E-395
    // für die Mail kann, kann Mara jetzt auch auf WhatsApp — die Notizen des Teams lesen und genannte Termine eintragen.
    id: "2026-10-19-mara-wa-genannter-termin",
    date: "2026-10-19",
    category: "Neu",
    title: "Mara auf WhatsApp: liest deine Notizen und trägt Termine ein, die ein Kunde nennt",
    summary:
      "Schreibt ein Kunde auf WhatsApp „wir telefonieren heute um 11 Uhr mit Herrn Schwarzott“ oder passt seine Uhrzeit zu deiner Notiz, "
      + "trägt Mara den Termin in den Kalender ein, wünscht ihm ein gutes Gespräch und verkauft in dieser Nachricht nichts — wie schon bei der Mail.",
    changes: [
      "Mara liest auch auf WhatsApp vor jeder Antwort die Notizen des Teams der letzten 14 Tage. Was du mit dem Kunden vereinbart hast, gilt für sie.",
      "Nennt der Kunde einen Termin, der mit uns feststeht, steht er danach im Kalender — bei dem, der in der Notiz steht, beim Firmenthema bei Justin, sonst beim Betreuer. Du bekommst die Mail „Neuer Termin (von Mara)“ mit dem Beleg.",
      "Neben so einem Termin schickt Mara keinen Zahlungslink, keinen Kartenlink und kein Angebot — nur einen guten Wunsch.",
      "Fragt der Kunde nur nach einem Anruf („Können wir um 14 Uhr telefonieren?“) oder antwortet er auf Maras Zeitvorschlag, bleibt alles wie bisher: Mara bucht den Rückruf selbst.",
      "Termine bei der Bank, beim Notar o. Ä. trägt sie nicht ein. Ist unklar, mit wem, oder hat der Kunde eine Vertriebssperre, steht ein Vermerk in der Akte.",
    ],
    howto: [
      "Wenn du am Telefon eine Zeit ausmachst: in der Notiz Tag und Uhrzeit schreiben („Montag 11 Uhr mit Justin“) — dann erkennt Mara den Termin sicher, egal ob er per Mail oder WhatsApp schreibt.",
      "Im Kalender steht so ein Termin mit „von Mara“; die Notiz zeigt, was der Kunde geschrieben hat.",
    ],
    link: { href: "/agent/kalender", label: "Kalender öffnen" },
  },
  {
    // E-401 (1/6) (19.10.2026, Justin: „Mach Mara … fertig, damit sie wirklich gut arbeitet“): Dieselbe Kundenmail
    // stand bis zu 45-mal am Tag in der Akte (eine Mail 21-mal in zwei Minuten) — jedes Mal mit neuer KI-Einordnung.
    id: "2026-10-19-akte-mail-einmal",
    date: "2026-10-19",
    category: "Behoben",
    title: "Akte: Jede Kundenmail steht nur noch einmal im Verlauf",
    summary:
      "Bisher konnte dieselbe Mail eines Kunden viele Male im Verlauf stehen („E-Mail an welcome@ …“) — einmal 21-mal in zwei Minuten. "
      + "Jetzt steht jede Mail genau einmal da.",
    changes: [
      "Zu jeder Kundenmail gibt es genau einen Eintrag „E-Mail an …“ mit Maras kurzer Zusammenfassung — auch wenn Mara die Mail kurz zurücklegt, weil der Kunde gleich weiterschreibt.",
      "Eine Mail, die schon jemand im Postfach von Hand beantwortet hat, holt Mara nicht mehr immer wieder hervor.",
      "Mara liest und ordnet jede Mail nur einmal ein. Das spart KI-Kosten — ihre Antworten bleiben, wie sie sind.",
      "Alte doppelte Einträge bleiben im Verlauf stehen; neue kommen nicht mehr dazu.",
    ],
    howto: [
      "Nichts tun. Akte öffnen → Verlauf: Jede Mail des Kunden steht dort einmal, darunter Maras Antwort oder ihr Entwurf.",
    ],
    link: { href: "/agent/kunden", label: "Meine Kunden öffnen" },
  },
  {
    // E-397 (19.10.2026, Justin): „Jeder hat dutzende, hunderte Aufgaben, aber niemand kann diese erledigen,
    // weiß nicht wie, sie sind veraltet oder bereits erledigt.“ — Großer Hausputz, Bausteine 1–3 und 5.
    id: "2026-10-19-hausputz-aufgaben",
    date: "2026-10-19",
    category: "Verbessert",
    title: "Deine Aufgaben: weniger, ehrlicher — und jeder Anruf zählt",
    summary:
      "Viele Aufträge erledigen sich jetzt selbst, sobald die Sache in der Akte erledigt ist. Beim Gesprächsergebnis hakst du ab, "
      + "was das Gespräch erledigt hat. Rot heißt nur noch: echte Frist.",
    changes: [
      "Neu beim Gesprächsergebnis (Akte und Kundenkarte): Unter den Ergebnis-Knöpfen stehen die offenen Aufträge dieses Kunden, die bei dir liegen — mit Häkchen „damit erledigt“. Bei „Erreicht …“ gehen die angehakten mit zu.",
      "Neu: „Daraus einen Termin machen?“ — Schreibst du in eine Notiz einen Tag mit Uhrzeit (z. B. „telefoniert am Montag 11 Uhr mit Justin“ oder „Rückruf morgen 14:30“), erscheint unten eine Karte. Ein Klick auf „Ja, eintragen“ trägt den Termin ein — bei dem Kollegen, den die Notiz nennt, sonst bei dir. Der Kunde bekommt eine Bestätigung.",
      "Diese Dinge schließen jetzt von selbst: Kündigung gebucht oder Vertrag beendet (nur reine Kündigungs-Fälle), Unterlage geprüft, Maras Antwort ist raus (Mail — und auf WhatsApp, wenn der Kunde nur auf eine Antwort wartete), Mara hat den Kartenlink geschickt (Mail oder WhatsApp), neue E-Mail-Adresse gespeichert („Mail unzustellbar“), Kunde archiviert oder Testkonto.",
      "Ein Gesprächsergebnis „erreicht“ erledigt auch den offenen Rückruf-Wunsch in deiner Rückruf-Liste. Läuft die 24-Stunden-Frist ab, entsteht kein neuer „Frist gerissen“-Eintrag mehr — der Rückruf wird einfach rot.",
      "Schnell-Gründe statt Pflichtsatz: Beim Erledigen reicht ein Tipp auf „Kunde informiert“, „Kündigung gebucht und bestätigt“, „Neue E-Mail-Adresse eingetragen“ … Freitext geht weiterhin.",
      "„Dringend“ (rot) nur noch bei echter Frist: Kündigung und Widerruf, Beschwerde, Löschantrag, Eskalation, WhatsApp heikel.",
      "Widerruf, Beschwerde, Anwalt, Löschantrag und Erstattung schließt nie das System — die bleiben bei dir, bis du sie erledigst.",
      "Jeder automatisch geschlossene Auftrag zeigt im Reiter „Erledigt“ seinen Grund. „Wieder öffnen“ holt ihn zurück — dann schließt ihn kein Ereignis mehr.",
    ],
    howto: [
      "Kunde anrufen → in der Akte das Ergebnis wählen. Vorher unter den Knöpfen abhaken, was das Gespräch erledigt hat (bei Kündigung, Widerruf, Beschwerde mit Notiz).",
      "Notiz mit Tag und Uhrzeit speichern → unten erscheint „Daraus einen Termin machen?“ → „Ja, eintragen“ (oder „Nein, danke“).",
      "Aufgaben → Aufträge: Auftrag aufklappen → „Mit Ergebnis erledigen“ → einen Schnell-Grund antippen → „Als erledigt melden“.",
      "Ist etwas zu früh zu: Aufgaben → Erledigt → „Wieder öffnen“.",
    ],
    link: { href: "/agent/aufgaben?reiter=auftraege", label: "Aufträge öffnen" },
    important: true,
  },
  {
    // E-396 (19.10.2026, Justin): „JEDER Kunde, der … Vertrag akzeptiert hat … hat mit uns einen 12 Monats VERTRAG,
    // AUSSER die Kunden, die wir aus Kulanz kündigen. Die Kunden müssen dann noch die letzte offene Rechnung einbezahlen;
    // sobald sie das getan haben = gekündigt.“
    id: "2026-10-19-jahresvertrag-laufzeit",
    date: "2026-10-19",
    category: "Geändert",
    important: true,
    title: "Jahresvertrag: Kündigung gilt zum Ende der zwölf Monate — Kulanz nur nach Zahlung",
    summary:
      "Kündigt ein Kunde mit Jahresvertrag (Vertrag ab 03.09.2026, angenommen per Knopf oder Unterschrift), ist die Kündigung sofort gebucht — "
      + "der Vertrag läuft aber bis zum Ende der zwölf Monate, die Raten laufen weiter. Vorzeitig raus kommt er nur aus Kulanz: "
      + "Zahlt er die offene Rechnung, endet der Vertrag automatisch.",
    changes: [
      "Akte → „Kündigung durchsetzen“: Beim Jahresvertrag steht danach „Gekündigt · läuft bis …“. Es entfällt keine Rate, und es gibt keinen Mahnstopp.",
      "Der Kunde bekommt sofort die Bestätigung mit dem Enddatum und das Angebot: „Wenn Sie die offene Rechnung über X € bezahlen, entlassen wir Sie aus Kulanz vorzeitig aus dem Vertrag.“",
      "Geht die Zahlung ein, beendet das System den Vertrag selbst und schickt die Abschlussmail. Du musst nichts tun.",
      "Das Häkchen „Kulanz: sofort beenden“ gibt es beim Jahresvertrag nicht mehr. Sofort beenden geht dort nur bei Widerruf oder wichtigem Grund — du wählst den Grund aus.",
      "Verträge vor dem 03.09.2026 bleiben, wie sie waren: monatlich kündbar, kein „Kulanz“.",
      "Mara sagt das auf Mail und WhatsApp mit genau demselben Satz. Bis zum Vertragsende bleibt der Bereich des Kunden offen.",
      "Unklare Kündigung? Mara fragt sofort zurück: „Möchten Sie Ihren Vertrag kündigen? Ein kurzes Ja genügt.“ Kommt das Ja von seiner gespeicherten Adresse (oder per WhatsApp), bucht sie selbst — es entsteht kein Auftrag für dich.",
    ],
    howto: [
      "Am Telefon sagst du: „Ihre Kündigung ist eingetragen. Ihr Vertrag läuft bis zum [Datum]. Wenn Sie die offene Rechnung bezahlen, entlassen wir Sie aus Kulanz vorzeitig.“",
      "Nennt der Kunde einen Widerruf oder einen wichtigen Grund: Häkchen „Sofort beenden“ setzen und den Grund wählen — oder die Leitung fragen.",
      "Nie sagen: „Ab sofort kommen keine Raten mehr“ oder „Ohne Zahlung können wir nicht kündigen“ — die Kündigung gilt immer, auch ohne Zahlung.",
    ],
    link: { href: "/agent/pipeline", label: "Pipeline öffnen" },
  },
  {
    // E-395 (19.10.2026, Justin, Fall #7131): „Mara muss ab jetzt in mein Kalender den Termin eintragen, den Kunden
    // einen guten Termin wünschen und sich zurücknehmen.“
    id: "2026-10-19-mara-genannter-termin",
    date: "2026-10-19",
    category: "Neu",
    title: "Mara trägt Termine ein, die ein Kunde per Mail nennt — und hält sich dann zurück",
    summary:
      "Schreibt ein Kunde „wir telefonieren heute um 11 Uhr mit Herrn Schwarzott“ oder passt seine Uhrzeit zu deiner Notiz, "
      + "trägt Mara den Termin in den Kalender ein, wünscht ihm ein gutes Gespräch und verkauft in dieser Mail nichts.",
    changes: [
      "Mara liest vor jeder Antwort die Notizen des Teams der letzten 14 Tage. Was du mit dem Kunden vereinbart hast, gilt für sie.",
      "Passt die Uhrzeit des Kunden zu deiner Notiz (oder sagt er „mit Ihnen“, „mit Ihrem Berater“, „mit Herrn …“), steht der Termin danach im Kalender — bei dem, der in der Notiz steht, beim Firmenthema bei Justin, sonst beim Betreuer.",
      "Du bekommst die Mail „Neuer Termin (von Mara)“ mit dem Beleg. Im Kalender steht „von Mara“.",
      "Termine bei der Bank, beim Notar o. Ä. trägt sie nicht ein — sie wünscht nur viel Erfolg. Ist unklar, mit wem, steht ein Vermerk in der Akte.",
    ],
    howto: [
      "Wenn du am Telefon eine Zeit ausmachst: in der Notiz Tag und Uhrzeit schreiben („Montag 11 Uhr mit Justin“) — dann erkennt Mara den Termin sicher.",
      "Noch besser: den Termin gleich selbst im Kalender eintragen.",
    ],
    link: { href: "/agent/kalender", label: "Kalender öffnen" },
  },
  {
    // E-391 (16.10.2026, Daniel): „Hab in der Pipeline wieder nur C-Kunden.“
    id: "2026-10-16-pipeline-dringlichkeit",
    date: "2026-10-16",
    category: "Verbessert",
    title: "Pipeline: die große Karte zeigt, was am dringendsten ist — aus beiden Spalten",
    summary:
      "Die große Karte „Jetzt anrufen“ nahm immer die linke Spalte — bei vielen war das ein C-Lead, während rechts eine A-Kundin mit „Zahlung prüfen“ wartete. "
      + "Jetzt wählt sie nach Dringlichkeit über beide Spalten.",
    changes: [
      "Reihenfolge: Termin oder Rückruf jetzt → Sofort-Spur A/B → Zusage/Zahlung prüfen und Termin heute → Rückruf → frische A/B → neue A/B links → der Rest → C.",
      "Die Spalten selbst bleiben, wie sie sind. Was du selbst antippst, bleibt groß; während eines Anrufs oder bei offener Akte springt nichts.",
      "Stehen links nur C-Leads, sagt die Spalte, wie viele A/B rechts warten.",
      "Nachschub aus dem Pool: A/B-Kunden kommen jetzt auch dann, wenn deine Plätze mit C-Leads belegt sind.",
    ],
    howto: [
      "Pipeline öffnen → die große Karte oben ist der nächste Anruf. Wer einen anderen Kunden anrufen will, tippt ihn in der Spalte an.",
    ],
    link: { href: "/agent/pipeline", label: "Pipeline öffnen" },
  },
  {
    // E-391 (16.10.2026, Florentine): Kündigungen aus dem Portal, Raten nach dem Vertragsende.
    id: "2026-10-16-kuendigung-automatisch",
    date: "2026-10-16",
    category: "Neu",
    title: "Kündigungen aus dem Portal buchen sich selbst — und nicht Geschuldetes ist keine Forderung mehr",
    summary:
      "Kündigt ein Kunde über das Formular, ist die Kündigung in klaren Fällen sofort gebucht — mit Urkunde und Bestätigungsmail. "
      + "Raten, die erst nach dem Vertragsende fällig wären, storniert die Plattform jeden Tag selbst.",
    changes: [
      "Sofort gebucht wird, wenn die Identität passt (Geburtsdatum), klar ist, welches Paket gemeint ist, und kein Widerruf im Text steht.",
      "Eine Karte für die Leitung bleibt bei: Identität offen, Widerruf, bezahltem Jahresvertrag (vorzeitiges Ende ist Kulanz) und bezahlter Bestellung jünger als 14 Tage.",
      "Altverträge (vor dem 03.09.): Raten nach dem Vertragsende werden storniert, Raten bis zum Vertragsende bleiben offen. Das steht im Verlauf der Akte.",
      "Forderungsmanagement, Inkasso-Liste, Erinnerung von Hand und Kundenbereich zeigen nur noch geschuldete Raten — nichts nach dem Vertragsende, nichts bei noch nicht gebuchter Kündigung, nichts nach einem Mahnstopp.",
      "WhatsApp-Vorlagen gehen nicht mehr an Menschen mit eingegangener, noch nicht gebuchter Kündigung.",
      "Schreibt ein Kunde „lassen Sie mich in Ruhe“, setzt Mara die Werbesperre — auch bei bestehenden Kunden. Rate und Kündigungsbestätigung gehen weiter.",
      "Erstattungen (z. B. eine nach dem Vertragsende bezahlte Rate, Widerruf) entscheidet weiter die Leitung — nichts wird automatisch ausgezahlt.",
    ],
    howto: [
      "Nichts tun: Die Plattform bucht und storniert selbst. Unklare Fälle erscheinen wie bisher als Karte „Kündigung nie gebucht“.",
      "Ruft ein Kunde wegen einer Rate nach seiner Kündigung an: Akte öffnen → Verlauf zeigt, welche Raten storniert sind und welche bis zum Vertragsende bleiben.",
    ],
    link: { href: "/agent/kunden", label: "Meine Kunden öffnen" },
  },
  {
    // E-391 (16.10.2026, Daniel, Florentine): Kontoauszüge mit mehreren Monaten, Fotos, US-Format.
    id: "2026-10-16-kontoauszug-monate",
    date: "2026-10-16",
    category: "Verbessert",
    title: "Kontoauszüge: alle Monate zählen, doppelte Seiten nur einmal",
    summary:
      "Ein PDF mit Juli, August und September zählt jetzt als drei Monate — vorher sah die Auswertung nur den ersten Monat. "
      + "Doppelt hochgeladene Seiten (PDF und dieselben Fotos) zählen nur einmal.",
    changes: [
      "Der Zeitraum kommt aus allen Buchungen, nicht nur aus dem Kopf der ersten Seite. Damit lässt sich die Bonitätsauswertung starten, wenn drei Monate vorliegen.",
      "Bestehende Auswertungen rechnet die Plattform selbst nach — ohne neuen Upload.",
      "Fünf Auswertungen mit dreifach gezählten Fotos (u. a. Niko Mühlbauer) liest die Plattform einmal neu.",
      "Auszüge im US-Format (9.99 statt 9,99) gelten nicht mehr als „nicht lesbar“.",
      "Stehen vorn Gehaltsabrechnungen und dahinter der Kontoauszug, wird der Auszug trotzdem gelesen.",
      "Eine Auswertung, die nach einem Neustart hängen blieb, wird nach 30 Minuten neu gestartet.",
    ],
    howto: [
      "Akte öffnen → Unterlagen: Der Zeitraum steht jetzt richtig. Danach wie gewohnt die Bonitätsauswertung starten.",
    ],
    link: { href: "/agent/kunden", label: "Meine Kunden öffnen" },
  },
  {
    // E-391 (16.10.2026, Florentine): „Bisherige Unterlage“ (Bestand vor dem 08.10.) entfernen.
    id: "2026-10-16-bestand-entfernen",
    date: "2026-10-16",
    category: "Verbessert",
    title: "Unterlagen: auch „Bisherige Unterlagen“ lassen sich entfernen",
    summary:
      "Ein falsch hochgeladener Ausweis oder Kontoauszug aus der Zeit vor dem 08.10. hatte keinen Knopf „Entfernen“. Jetzt schon.",
    changes: [
      "Derselbe Dialog wie bei jeder Datei: Grund wählen, kurz begründen, entfernen.",
      "Wird der letzte Ausweis entfernt, steht die Ausweis-Prüfung wieder auf „offen“ — die Prüfung beginnt mit dem neuen Ausweis neu.",
      "Der Kunde selbst kann Unterlagen weiter nicht entfernen.",
    ],
    howto: [
      "Akte öffnen → Unterlagen → bei „Bisherige Unterlage“ auf „Entfernen“ → Grund wählen und kurz begründen.",
    ],
    link: { href: "/agent/kunden", label: "Meine Kunden öffnen" },
  },
  {
    // E-389 (16.10.2026, Florentine): die Filter der Betreuung auch in Chefbüro › Alle Kunden.
    id: "2026-10-16-alle-kunden-filter",
    date: "2026-10-16",
    category: "Verbessert",
    title: "Chefbüro: Alle Kunden hat jetzt die Filter der Betreuung",
    summary:
      "Stufe, Zuständiger und die Arbeitsfilter (KYC, Kündigungen, Ruhend …) gibt es jetzt auch direkt in „Alle Kunden“ — "
      + "du musst dafür nicht mehr in den Raum „Betreuung“ wechseln.",
    changes: [
      "Unter den bisherigen Filtern steht eine zweite Zeile: Stufe A, B, C und Bezahlt (mit Zahl), „Alle Zuständigen“ und der Knopf „Filter“.",
      "Hinter „Filter“ stehen dieselben Schalter wie in der Betreuung: Ohne Agent, KYC zu prüfen, Zahlung über 7 Tage offen, Kündigungen, Kündigung nicht gebucht, Ruhend, Ohne Telefon, Dubletten-Verdacht, Anonyme Abbrecher.",
      "Alles lässt sich kombinieren — auch mit Suche, „Zahlende“, „Im Pool“ usw. Es gelten genau dieselben Regeln wie in der Betreuung.",
      "„Nächster Kunde“ in der Akte blättert in genau dieser Auswahl weiter, und zurück in der Liste ist deine Auswahl noch da.",
    ],
    howto: [
      "Chefbüro → Alle Kunden → in der zweiten Zeile Stufe oder Zuständigen wählen, weitere Schalter unter „Filter“.",
      "Ein Schalter verschwindet mit dem × an seinem Chip; „Alle entfernen“ setzt die Schalter zurück.",
    ],
    link: { href: "/chef/kundenliste", label: "Alle Kunden öffnen" },
  },
  {
    // E-386 (16.10.2026): Lieferstrecke der Partner-Kooperation — die Maske „Partner-Termin“ in der Akte.
    id: "2026-10-16-partner-termin",
    date: "2026-10-16",
    category: "Neu",
    title: "Akte: Partner-Termin zu Vorsorge und Absicherung",
    summary:
      "Wünscht ein Kunde ein kostenloses Gespräch zu Vorsorge oder Absicherung, hältst du es in der Akte fest: Thema, "
      + "vorgelesene Einwilligung, Termin in den Zeiten des Partners, kurze Notiz. Speichern übermittelt sofort an den Partner.",
    changes: [
      "Die Karte „Partner-Termin“ steht im Überblick der Akte — nur, wenn ein Partner aktiv ist und der Kunde weder gesperrt, werbegesperrt noch Global-Kunde ist.",
      "Ohne vorgelesenen Text und ausdrückliches Ja des Kunden geht nichts raus. Datum, Uhrzeit, Wortlaut und dein Name werden gespeichert.",
      "Wir fragen nur das Thema — wir empfehlen keine Versicherung und kein Produkt.",
      "Die Notiz geht an den Partner: nichts zu Gesundheit, Einkommen, Schulden oder Bonität.",
      "Kunden können im Kundenbereich selbst ein Gespräch wünschen — dann bekommst du eine Aufgabe „anrufen“.",
      "Widerruft der Kunde, drückst du „Kunde widerruft die Einwilligung“ — der Partner erfährt es sofort.",
    ],
    howto: [
      "Akte öffnen → Überblick → „Partner-Termin“ → „Termin festhalten“.",
      "Thema wählen, den blauen Text wörtlich vorlesen, „Ja“ abhaken, Tag und Uhrzeit wählen, „Speichern und übermitteln“.",
    ],
    link: { href: "/agent/kunden", label: "Meine Kunden öffnen" },
  },
  {
    // E-IT-A (08.10.2026): Pipeline — eine Wiedervorlage-Regel, Rotation in „Wieder dran".
    id: "2026-10-08-wiedervorlage-regel",
    date: "2026-10-08",
    category: "Verbessert",
    title: "Pipeline: Wer gerade dran war, steht morgen nicht wieder oben",
    summary:
      "„Wieder dran“ rotiert jetzt: Vorn steht, wen am längsten niemand versucht hat. Jedes Ergebnis sagt dir, wann der "
      + "Mensch wieder dran ist — nach einer Regel für alle, die du in der Akte auch von Hand übersteuern kannst.",
    changes: [
      "„Zahlt sofort“: Kommt kein Geld, ist der Kunde nach 3 Werktagen (Mo–Fr) wieder dran — „Zahlung prüfen“, nicht schon morgen.",
      "„Zahlt am …“: am Werktag nach dem genannten Tag („Zusage prüfen“). Eine abgelaufene Zusage steht nur noch EINMAL oben, nicht jeden Tag.",
      "„Nicht erreicht“ und „Mailbox“: Der Abstand wächst — 2, 3, dann 5 Werktage, dann 7 Tage, ab dem 6. Fehlversuch 14 Tage Pause. Ab dem 9. ruht der Kunde wie bisher.",
      "Frischer Antrag oder frische Zahlungsmeldung (bis 3 Tage): bis zum 5. Fehlversuch schon am nächsten Werktag wieder in der Liste — aber hinten, nicht oben.",
      "Stufe A (Zahlung gemeldet) wartet höchstens 3 Werktage — auch von Hand; „1 Woche“ und „2 Wochen“ sind dort ausgegraut.",
      "Stufe A ohne Geld nach 3 Werktagen: EINE Aufgabe „Zahlung gemeldet, nicht da — anrufen und klären“. Sie ist erledigt, sobald du den Kunden erreichst und das Ergebnis einträgst (auch aus der Pipeline) oder die Zahlung gebucht ist; ab dem 9. Fehlversuch übernimmt sie die Leitung.",
      "Dieselbe Buchung zweimal (Telefon und Akte binnen 30 Minuten) zählt nur einmal als Fehlversuch.",
      "Ratenkunden behalten ihre Wiedervorlage und Zusage — auch eine Zusage über WhatsApp oder Mara. Vorher waren sie nach höchstens 20 Minuten wieder fällig.",
      "Ein Ergebnis nach der vereinbarten Rückrufzeit gilt als beantworteter Rückruf.",
    ],
    howto: [
      "Nach jedem Ergebnis steht in der Meldung „Wieder dran am … · Grund“.",
      "In der Akte unter „anderes Ergebnis“: „nach Regel“, „in 1 Woche“ oder „in 2 Wochen“ wählen, dann das Ergebnis — unter jedem Knopf steht das Datum.",
      "Unter „Wieder dran“ auf „… pausiert“ tippen: Du siehst, wer gerade wartet, bis wann und warum. „Heute wieder dran“ holt ihn sofort zurück — auch oben in der Akte.",
    ],
    link: { href: "/agent/pipeline", label: "Pipeline öffnen" },
  },
  {
    // E-IT-E (08.10.2026): Akte aus jeder Tür + Betreuer-Regel beim Zusammenführen.
    id: "2026-10-08-akte-und-dubletten",
    date: "2026-10-08",
    category: "Behoben",
    title: "Jede Akte geht auf — und Zusammenführen fragt nur noch, wenn es nötig ist",
    summary:
      "Interessenten ohne Bestellung und zusammengeführte Kunden öffnen jetzt ihre Akte statt „nicht gefunden“. "
      + "Beim Zusammenführen von Dubletten wählst du den Betreuer nur noch, wenn beide Akten einen aktiven Betreuer haben.",
    changes: [
      "Öffnest du einen Kunden über einen alten Link (WhatsApp, Anruf, Termin), der inzwischen mit einer zweiten Akte zusammengeführt wurde, "
        + "geht die gemeinsame Akte auf — oben steht, in welche Person er aufgegangen ist, wann und von wem.",
      "Geht eine Akte wirklich nicht auf, steht der Grund da (zum Beispiel „gehört nicht zu deinem Bestand“ oder „Personen-Nummer gibt es nicht“).",
      "„Dubletten zusammenführen“ (Leitung): Vor dem Klick steht, wer danach betreut. Hat nur eine Seite einen aktiven Betreuer, übernimmt er automatisch; "
        + "ausgeschiedene, gesperrte oder Test-Konten zählen nicht.",
      "Leitung › Ordnung › „Doppelte Menschen“ zeigt die Paare wieder (vorher stand dort immer „Keine Paare gefunden“).",
    ],
    howto: [
      "Zwei Akten desselben Menschen: Akte öffnen → „Dubletten zusammenführen“ → den anderen suchen → wählen, welche Akte bleibt.",
      "Steht „Wer betreut künftig?“ da, haben beide Akten einen aktiven Betreuer — dann wählst du ihn aus; die Wahl steht im Protokoll.",
    ],
  },
  {
    // E-IT-F (08.10.2026): Aufträge — eine Statuswahrheit, nächster Auftrag, Eingang, automatische Erledigung, Kundenname.
    id: "2026-10-08-auftraege-neu",
    date: "2026-10-08",
    category: "Verbessert",
    title: "Aufträge: Kunde, Eingang, ein Klick — und vieles erledigt sich selbst",
    summary:
      "Unter Tasks → Aufträge steht jeder offene Auftrag als Zeile mit Kunde, Art, Eingang und Status. „Erledigt“ geht mit einem Klick, "
      + "danach öffnet sich der nächste. Erfasst du in der Akte ein Ergebnis, schließen sich die passenden Aufträge des Kunden von selbst.",
    changes: [
      "Der Kundenname steht jetzt bei fast jedem Auftrag (vorher fehlte er bei gut der Hälfte), dazu Nummer und Referenz. Gibt es keinen Kunden, steht „ohne Kundenbezug“ da.",
      "Reihenfolge: dringend zuerst, darin die ältesten zuerst — oben rechts auf „Neueste zuerst“ umschaltbar. Der Eingang steht immer da („Eingang: 08.10. 14:32“).",
      "„Ich mach das“ gibt es nicht mehr: „Erledigt“ schließt sofort; einen Satz zum Ergebnis kannst du in der aufgeklappten Zeile mitschicken.",
      "Automatisch erledigt (mit „Automatisch erledigt durch …“ in der Zeitleiste): dein Gesprächsergebnis „erreicht“ oder „Rückruf vereinbart“, dein Rückruf, dein Termin, deine WhatsApp-Antwort (nicht bei einem Rückrufwunsch — der braucht ein Gespräch), die angeforderte oder erhaltene Unterlage (nur die, die im Auftrag steht), Kartenlink gesendet, Erstzahlung gebucht. Arbeitet ein Kollege an deinem Kunden (Gespräch, Kartenlink, Unterlage), steht bei dir nur ein Hinweis „… – bitte prüfen“. Heikles (Kündigung, Widerruf, Beschwerde, Bestreiten, Löschwunsch, Erstattung — auch in einer Mail-Übergabe), Geld, eine bezahlte Auskunft, „Rate: E-Mail unzustellbar“ und Vorgänge schließt nie das System. „Erledigt“ bei „Kunde hat geschrieben“ verwirft Maras wartenden Entwurf, wie „Übernommen“.",
      "Kündigung, Widerruf, Beschwerde, Löschantrag und Eskalation stehen ganz oben — sie haben Fristen.",
      "Erledigte Aufträge stehen im Reiter „Erledigt“ — mit „Wieder öffnen“. Öffnet das System einen Auftrag wieder, steht „Wieder offen“ mit Grund dabei.",
      "„Akte“ öffnet den Kunden, ohne dass ein Gespräch abbricht. Unten steht dann eine Leiste mit diesem Auftrag: „Erledigt“ und „Nächster Auftrag →“.",
    ],
    howto: [
      "Tasks → Aufträge: Zeile anklicken zum Aufklappen, „Akte“ zum Kunden, „Erledigt“ zum Abschließen.",
      "In der Akte arbeiten wie immer — nach dem Ergebnis zeigt die Leiste unten „Automatisch erledigt“; mit „Nächster Auftrag →“ geht es weiter.",
      "Bei „E-Mail unzustellbar“, „Einladung fehlt“, Kündigung, Widerruf, Beschwerde und Löschantrag bitte einen Satz schreiben, was geklärt ist.",
    ],
    link: { href: "/agent/aufgaben?reiter=auftraege", label: "Zu deinen Aufträgen" },
    important: true,
  },
  {
    // E-IT-G (08.10.2026), Punkt (14): Geburtsdatum in drei Feldern, eine Regel für alle Stellen.
    id: "2026-10-08-geburtsdatum",
    date: "2026-10-08",
    category: "Behoben",
    title: "Geburtsdatum: drei Felder, „63“ wird 1963",
    summary:
      "Das Geburtsdatum tippst du jetzt überall in drei Felder Tag · Monat · Jahr — kein Kalender mehr zum Zurückblättern, "
      + "und ein zweistelliges Jahr wird sichtbar ergänzt („63“ → 1963). Die Akte zeigt es immer vierstellig mit Alter.",
    changes: [
      "„Kunde bearbeiten“ und „+ Kunde anlegen“: drei Felder, darunter zum Gegenlesen z. B. „17. November 1963 · 62 Jahre“. „17.11.1963“ am Stück tippen oder einfügen geht auch.",
      "Wäre der Kunde danach unter 18 oder über 94, fragt die Akte „stimmt das?“ — nach „Stimmt so“ darfst du speichern.",
      "Gespeichert wird nur, was du geändert hast. Klappt etwas nicht (z. B. eine Telefonnummer ohne Vorwahl), steht dort jetzt „Nicht gespeichert“ mit dem Grund — vorher kam manchmal „Gespeichert“, obwohl nichts gespeichert war.",
      "Korrigierst du (oder die Leitung) das Geburtsdatum, gilt es an der Person UND an allen Bestellungen; Chefbüro-Akte und deine Akte zeigen dasselbe.",
      "Gibt ein Kunde im Antragsformular ein anderes Geburtsdatum an, bleibt die Akte stehen (Ausnahme: seine einzige, noch unbezahlte Bestellung). Dann steht im Reiter „Daten“ „Geburtsdatum weicht ab“ und im Verlauf der neue Wert — laut Ausweis das richtige übernehmen.",
      "Steht dort zusätzlich „Achtung: Eine Bestellung trägt einen anderen Namen“, hängen womöglich zwei Menschen an einer Person (gemeinsame E-Mail) — dann nicht vereinheitlichen, sondern erst klären.",
      "Kündigungsseite: Passen Name und E-Mail, nimmt die Seite die Kündigung jetzt immer an — auch wenn bei uns kein oder ein anderes Geburtsdatum steht. Dann bekommst du als Betreuer die Aufgabe „Kündigung – Identität prüfen“, und im Verlauf steht, was der Kunde angegeben hat. Gebucht wird erst nach der Prüfung.",
    ],
    howto: [
      "Akte öffnen → Reiter „Daten“ → „Kunde bearbeiten“ (oder „Geburtsdatum fehlt – jetzt nachtragen“).",
      "Tag, Monat, Jahr tippen — die Felder springen von selbst weiter. Zeile darunter lesen, dann „Speichern“.",
      "Ein Geburtsdatum ganz entfernen kann nur die Leitung; ein halb gelöschtes Feld löscht nichts.",
    ],
  },
  {
    // E-IT-D (08.10.2026, Team-Feedback 4a/4b/4c): Auswertung, Anfordern mit einem Klick, ehrliche Auskunft-Kachel.
    id: "2026-10-08-finanzauswertung",
    date: "2026-10-08",
    category: "Neu",
    title: "FIAON Finanz- und Bonitätsauswertung — und fehlende Unterlagen mit einem Klick anfordern",
    summary:
      "In der Akte unter „Dokumente“ erzeugst du für den Kunden eine Auswertung mit Ampel je Bereich, FIAON-Finanzwert (eigene "
      + "Berechnung, kein SCHUFA-Score), Plan und PDF. Fehlt Ausweis oder Kontoauszug, schickst du ihm mit einem Klick einen Upload-Link ohne Anmeldung.",
    changes: [
      "Der Knopf „Auswertung erzeugen“ wird aktiv, wenn Ausweis und Kontoauszug vollständig sind; sonst steht der genaue Grund dabei (z. B. „es fehlen August und September“).",
      "„Beim Kunden anfordern“: Mail (und im offenen 24-Stunden-Fenster WhatsApp) mit Link — 14 Tage gültig, ohne Anmeldung, höchstens drei Anfragen am Tag.",
      "Ein Ausweis als Foto lässt sich von Hand bestätigen (Reisepass, Personalausweis beidseitig, Aufenthaltstitel nur mit Reisepass).",
      "Nach dem Erzeugen: Vorschau, dann „An den Kunden übergeben“. Rote Gesamtlage oder Vorbehalt: Freigabe nur durch die Leitung — sie bekommt dafür automatisch eine Aufgabe.",
      "Die Auskunft-Kachel sagt jetzt, wo eine bezahlte Auskunft steht (z. B. „wartet auf die Auftragsbestätigung“). Der Haken im Antrag heißt „Einwilligung Datenübermittlung“ — das ist keine Bestellung.",
    ],
    howto: [
      "Akte öffnen → Reiter „Dokumente“ → Block „FIAON Finanz- und Bonitätsauswertung“.",
      "Steht beim Kunden „wartet auf die Auftragsbestätigung“: im Gespräch um den Klick in der Mail „Bitte bestätigen Sie kurz Ihren Auftrag“ bitten.",
    ],
    link: { href: "/agent/kunden", label: "Zu deinen Kunden" },
    important: true,
  },
  {
    // E-IT-B (08.10.2026), Punkte (2) und (11) — Eintrag beim Zusammenführen der IT-Etappe nachgetragen.
    id: "2026-10-08-konto-karte-erneut",
    date: "2026-10-08",
    category: "Neu",
    title: "Konto & Karte: Einladung mit einem Klick erneut senden — Gekündigte raus aus der Liste",
    summary:
      "In der Akte steht der Kasten „Konto & Karte“ mit dem ganzen Weg der Einladung. „E-Mail erneut senden“ schickt "
      + "denselben Link noch einmal — ohne neuen Vorgang. Die Liste heißt jetzt „Konto & Karte nachfassen“ und zeigt keine Gekündigten mehr.",
    changes: [
      "Kasten „Konto & Karte“ (Überblick und „Sein Antrag“): wann die Einladung zuerst ging, wann zuletzt erneut und von wem, an welche Adresse, und ob sie zugestellt, geöffnet oder geklickt wurde.",
      "„E-Mail erneut senden“: dieselbe Einladung mit demselben Link — höchstens drei am Tag, mindestens 15 Minuten Abstand; die 10 € bleiben, wem sie gehören.",
      "Kommt an die Adresse nichts an, steht das rot da — erst die richtige Adresse eintragen, dann erneut senden.",
      "„Wirksam gekündigt“ ist jetzt EINE Regel für alle Listen und Automatiken; eine gekündigte Bonitätsauskunft ist keine Vertragskündigung.",
      "Ein Kündigungsantrag aus dem Formular, der noch nicht gebucht ist, steht als „liegt vor, ist aber nicht gebucht“ da — er zählt erst nach „Jetzt buchen“.",
    ],
    howto: [
      "Akte öffnen → Überblick → Kasten „Konto & Karte“ → „E-Mail erneut senden“ (Adresse vorher mit dem Kunden abgleichen).",
      "Bestand: Filter „Konto & Karte nachfassen“; auf dem Schreibtisch stehen die Fälle unten in „Jetzt dran“.",
    ],
    link: { href: "/agent/kunden", label: "Zu deinen Kunden" },
  },
  {
    // E-IT-C (08.10.2026), Punkte (3) und (13) — Eintrag beim Zusammenführen der IT-Etappe nachgetragen.
    id: "2026-10-08-unterlagen-einzeln",
    date: "2026-10-08",
    category: "Verbessert",
    title: "Unterlagen: jede Datei einzeln — Hinzufügen statt Ersetzen",
    summary:
      "Im Reiter „Dokumente“ siehst du je Unterlage den Stand (liegt vor, fehlt, wird geprüft, bitte neu) und jede Datei einzeln. "
      + "Neue Dateien legen sich dazu, statt die alten zu ersetzen — beim Kunden genauso.",
    changes: [
      "„Hinzufügen“ legt den fehlenden Monat oder die Rückseite dazu; „Alles ersetzen“ tauscht nur mit Grund aus; „Entfernen“ nimmt eine falsche Datei heraus (sie bleibt im Archiv).",
      "Neu: „Weitere Unterlagen“ (Aufenthaltstitel, Einkommensnachweis, Bescheide, Sonstiges); deine Notiz dort sieht der Kunde nicht.",
      "Bis 50 MB je Datei, auch iPhone-Fotos (HEIC); eine passwortgeschützte, leere oder falsche Datei bekommt einen klaren Satz statt eines Fehlurteils.",
      "„Geprüft“ setzt du, wenn du hingesehen hast — danach entfernt der Kunde dort nichts mehr selbst. Ausweisfotos liest keine KI: bitte selbst ansehen.",
    ],
    howto: [
      "Akte öffnen → Reiter „Dokumente“ → bei der Unterlage „Hinzufügen“, „Entfernen“ oder „Geprüft“.",
    ],
    link: { href: "/agent/kunden", label: "Zu deinen Kunden" },
  },
  {
    // E-IT-H (08.10.2026), Punkt (15) — Eintrag beim Zusammenführen der IT-Etappe nachgetragen.
    id: "2026-10-08-whatsapp-raum-gross",
    date: "2026-10-08",
    category: "Verbessert",
    title: "WhatsApp-Raum: ganzer Bildschirm, größere Schrift, Suche über alle Gespräche",
    summary:
      "Der WhatsApp-Raum füllt jetzt den ganzen Bildschirm, die Schrift lässt sich vergrößern, und die Suche läuft über deine Gespräche statt nur über die geladene Liste.",
    changes: [
      "Nur Verlauf, Liste und Fall rollen; die Liste lässt sich mit « zur Schiene einklappen.",
      "„Schrift größer“ vergrößert Nachrichten, Liste und Fall im ganzen Raum.",
      "Die Liste startet mit „Mit Antwort“; die Suche schaut im Standardfilter in alle deine Gespräche.",
      "Aus der Akte („Chat im WhatsApp-Raum öffnen“) und aus Maras Aufgaben springst du direkt in das richtige Gespräch.",
      "Am Rechner sendet Enter, Umschalt+Enter macht eine neue Zeile.",
    ],
    link: { href: "/agent/whatsapp", label: "WhatsApp-Raum öffnen" },
  },
  {
    // E-286 (05./06.10.2026): neue Wortmarke überall.
    id: "2026-10-06-neues-logo",
    date: "2026-10-06",
    category: "Neu",
    title: "FIAON hat ein neues Logo",
    summary:
      "Die Wortmarke „FIAON“ in Serifen (Forbes-Charakter) steht jetzt überall: Website, Kundenbereich, Office, Chefbüro, Mails, "
      + "Rechnungen, Verträge, Urkunden — und das neue „F“ als Symbol im Browser-Tab und auf dem Handy-Startbildschirm.",
    changes: [
      "Mails an Kunden tragen oben die neue Wortmarke; zeigt ein Postfach keine Bilder, steht dort „FIAON“ in Schrift.",
      "Business-Seiten zeigen „FIAON Global“ als eine Marke (FIAON + kursiv Global).",
      "Auf fiaon.com öffnet sich jede Seite mit einer kurzen Ladeanimation statt mit einer halbfertigen Textseite.",
      "Am Handy ist das Website-Menü neu sortiert: zuerst Privatkunden, dann Unternehmen (FIAON Global), darunter Wissen, Hilfe und Über FIAON.",
    ],
    howto: [
      "Siehst du noch das alte Zeichen im Browser-Tab: einmal neu laden — der Browser hält Symbole gern ein paar Tage fest.",
      "Fragt ein Kunde nach dem neuen Look: Es ist nur das Erscheinungsbild — Verträge, Preise und Abläufe bleiben gleich.",
    ],
  },
  {
    // E-283 (05.10.2026): Umschalten — jeder Antragslink führt in den neuen Antrag.
    id: "2026-10-05-neuer-antrag-ueberall",
    date: "2026-10-05",
    category: "Neu",
    title: "Der neue Antrag gilt jetzt überall",
    summary:
      "Persönliche Links (/a/…), /start, /privatkunden und alle Paketknöpfe führen in den neuen Antrag: Angaben, Prüfung, "
      + "persönliche PIN, Paket, Vertrag mit Unterschrift, erste Rate per Überweisung.",
    changes: [
      "Dein WhatsApp- und Mail-Text aus der Telefonkartei sagt jetzt „etwa fünf Minuten“ — so lange dauern die Angaben im neuen Antrag.",
      "In der Akte siehst du auch bei neuen Anträgen „Paket gewählt“, „Zahlungsseite geöffnet“ und „Vertrag heruntergeladen“.",
      "Kunden mit einem begonnenen alten Antrag machen dort weiter (Link aus der Erinnerungsmail, solange er gilt).",
      "Mara und der KI-Assistent kennen den neuen Ablauf, die persönliche FIAON-PIN und das Limit-Gespräch.",
    ],
    howto: [
      "Begleitest du einen Antrag am Telefon: erst die Angaben, dann prüft der Antrag sie selbst (keine SCHUFA-Abfrage), dann PIN, Paket und Vertrag.",
      "Selbst ansehen: fiaon.com/antrag — vor der Unterschrift abbrechen, „Zahlungspflichtig annehmen“ schließt einen echten Vertrag.",
    ],
    link: { href: "/agent/kunden", label: "Zu deinen Kunden" },
    important: true,
  },
  {
    // E-283 (05.10.2026): Limit-Gespräch im Kundenbereich.
    id: "2026-10-05-limit-gespraech",
    date: "2026-10-05",
    category: "Neu",
    title: "Neu: Limit-Gespräch alle drei Monate",
    summary:
      "Kunden mit bezahltem Pro, Ultra oder High-End buchen alle drei Monate selbst ein Limit-Gespräch in ihrem Bereich "
      + "(„Limit-Erhöhung anfragen“) — das erste frühestens drei Monate nach der ersten Rate.",
    changes: [
      "Im Kalender trägt es die violette Marke „Limit-Gespräch“ (20 Minuten), in der Akte steht „Limit-Gespräch: ab … / jetzt buchbar / gebucht …“.",
      "Inhalt laut Leitfaden: Raten, Stand der Akte, ein konkreter nächster Schritt. Nie ein Limit zusagen — darüber entscheidet die Bank.",
      "Nach dem Gespräch als erledigt abhaken — nur ein geführtes Gespräch zählt für die nächsten drei Monate. „Kam nicht zustande“ zählt nicht, der Kunde bucht neu.",
      "Voraussetzungen für die Buchung durch den Kunden: Startgespräch geführt, keine offene Rate, Vertrag läuft.",
      "Support-Termine heißen jetzt auch im Kalender „Support“ statt „Vertrieb“.",
    ],
    howto: [
      "Selbst eintragen geht jederzeit: Kalender → Termin anlegen → Art „Limit-Gespräch“.",
    ],
    link: { href: "/agent/kalender", label: "Zum Kalender" },
  },
  {
    // E-283 (05.10.2026): AGB neue Fassung, Archiv unter /agb/<Datum>.
    id: "2026-10-05-agb-neue-fassung",
    date: "2026-10-05",
    category: "Geändert",
    title: "Neue AGB vom 5. Oktober 2026 — alte Fassungen bleiben abrufbar",
    summary:
      "Die AGB sind neu gefasst. Jeder Kunde kann die Fassung, die für seinen Vertrag gilt, weiter nachlesen: "
      + "fiaon.com/agb/2026-09-26, /2026-09-03 oder /2026-07-04.",
    changes: [
      "Fragt ein Kunde nach Provisionen: FIAON erhält von der Partnerbank eine Vergütung, wenn der Kunde dort ein Konto eröffnet — für ihn kostenlos, sein Paketpreis hängt nicht davon ab (AGB § 2).",
      "Die persönliche FIAON-PIN steht in den AGB (§ 3): Sie dient nur dazu, den Kunden am Telefon zu erkennen, und ist keine Karten-PIN.",
      "Die Bonitätsauskunft ist nicht Teil der Pakete; das Paket enthält ihre Auswertung (§ 4).",
      "Die weiteren Raten sind am Kalendertag fällig, an dem die erste Rate eingegangen ist (§ 5).",
      "fiaon.com/terms leitet auf die AGB.",
    ],
  },
  {
    // E-282 (05.10.2026): der neue Antrag /antrag-neu mit persönlicher FIAON-PIN.
    id: "2026-10-05-persoenliche-pin",
    date: "2026-10-05",
    category: "Neu",
    title: "Persönliche FIAON-PIN: Anrufer sicher erkennen",
    summary:
      "Kunden aus dem neuen Antrag legen eine vierstellige persönliche PIN fest. In der Akte prüfst du sie mit „PIN prüfen“ — "
      + "so weißt du am Telefon, dass wirklich der Kunde spricht.",
    changes: [
      "Im Kopf der Akte steht „PIN festgelegt“ oder „Keine PIN“, daneben der Knopf „PIN prüfen“.",
      "Das Ergebnis ist nur „PIN stimmt“ oder „stimmt nicht“ — die PIN selbst sieht niemand. Nach fünf falschen Versuchen ist die Prüfung 15 Minuten gesperrt.",
      "Jede Prüfung steht mit deinem Namen im Verlauf.",
      "Die PIN gilt erst ab der ersten Zahlung des Kunden — vorher steht dort „PIN gilt ab 1. Zahlung“. Bis dahin erkennst du den Kunden wie bisher.",
      "Neue Anträge haben in der Akte einen Vermerk mit Einträgen laut Kunde, Nutzung und dem Beginn: Hat der Kunde keinen sofortigen Beginn verlangt, beginnen Gespräche und Schreiben erst nach der Widerrufsfrist (Datum steht im Vermerk).",
    ],
    howto: [
      "Kunde ruft an und will etwas an seinem Vertrag oder seinen Daten ändern: „Nennen Sie mir bitte Ihre persönliche FIAON-PIN.“ → „PIN prüfen“ → vier Ziffern eintippen → Prüfen.",
      "Nie nach der PIN einer Bankkarte fragen — die FIAON-PIN ist eine andere. Kennt der Kunde seine PIN nicht: Er setzt sie selbst neu unter Mehr → Persönliche PIN in seinem Bereich.",
    ],
    link: { href: "/agent/kunden", label: "Zu deinen Kunden" },
    important: true,
  },
  {
    // E-273 (02.10.2026): Nach der Annahme eines Individualangebots bucht das System das Startgespräch selbst.
    id: "2026-10-02-individualangebot-startgespraech",
    date: "2026-10-02",
    category: "Neu",
    title: "Individualangebot: Das Startgespräch bucht jetzt das System",
    summary:
      "Nimmt ein Kunde sein persönliches Angebot an, trägt das System das Startgespräch beim nächsten freien Termin ein — "
      + "in Justins Kalender, dreißig Minuten, Montag bis Freitag. Der Kunde sieht Tag und Uhrzeit sofort auf der Seite und in seiner Bestätigung.",
    changes: [
      "Hat der Kunde „Starten ab“ mit einem Tag gewählt, liegt das Startgespräch ab diesem Tag.",
      "In der Global-Akte steht im Block „Individualangebot“ jetzt die Zeile „Startgespräch“ mit Tag, Uhrzeit und Namen; deine Aufgabe zur Annahme nennt den Termin.",
      "Ist kein Platz frei, bucht das System nichts — Justin bekommt die Aufgabe „Startgespräch von Hand buchen“.",
    ],
    howto: [
      "Ruft der Kunde wegen des Startgesprächs an: Tag und Uhrzeit stehen in der Global-Akte. Verschieben kann er selbst über den Link in seiner Mail.",
      "Gegenüber dem Kunden keinen anderen Termin zusagen — den Termin führt die Person, in deren Kalender er steht.",
    ],
    link: { href: "/agent/global", label: "Zu den Global-Aufträgen" },
  },
  {
    // E-272 (02.10.2026): Kunden von FIAON Global aus allen Privat-Abläufen — Justin: „Er soll Global bleiben, also keine unnötigen Mails.“
    id: "2026-10-02-global-bleibt-global",
    date: "2026-10-02",
    category: "Geändert",
    title: "Kunden von FIAON Global erscheinen nicht mehr im Privatkunden-Vertrieb",
    summary:
      "Wer ein persönliches Global-Angebot oder einen Global-Auftrag hat und kein bezahltes Kartenpaket, steht in keiner Arbeitsliste, "
      + "keinem Pool und keiner Kartei mehr und bekommt keine Privat-Mails, keine WhatsApp-Vorlagen der Karte und keine Antworten von Mara.",
    changes: [
      "Arbeitsliste, Kundenpool, Sofort-Spur, Offene Kartei und Telefonkartei zeigen diese Kunden nicht mehr; sie werden auch nicht mehr automatisch zugeteilt.",
      "Mara antwortet ihnen auf WhatsApp nicht — ihre Nachricht landet als Aufgabe bei Justin.",
      "Kunden mit bezahltem Kartenpaket, die zusätzlich Global kaufen, bleiben wie bisher in deiner Betreuung.",
    ],
    howto: [
      "Siehst du in der Suche einen Kunden mit Global-Angebot oder Global-Auftrag: nicht zum Privatantrag oder zur Karte führen. Ansprechpartner ist die Global-Betreuung bzw. Justin.",
    ],
    link: { href: "/agent/global", label: "Zu den Global-Aufträgen" },
  },
  {
    // E-271 (01.10.2026 abends): Justin — „Kredit garantiert“. Neuer Eintrag statt den alten umzuschreiben.
    id: "2026-10-01-individualangebot-garantie",
    date: "2026-10-01",
    category: "Neu",
    title: "Individualangebot: Kredit garantiert — Kreditrahmen und Karten, sonst alles zurück",
    summary:
      "Beim persönlichen Angebot garantiert FIAON vertraglich: Die Gesellschaft des Kunden erhält bis zum Fristende den Kreditrahmen "
      + "und die Business-Kreditkarten aus dem Angebot. Wird das nicht vollständig erreicht, bekommt der Kunde alles zurück, was er gezahlt hat.",
    changes: [
      "Die Garantie gilt auch nach dem Meilenstein weiter — erst wenn Kreditrahmen UND Karten vollständig da sind, ist sie erfüllt.",
      "Im Garantiefall wird alles Gezahlte erstattet (Teil 1 und ein bezahlter Teil 2); eine offene Rechnung über Teil 2 wird storniert.",
    ],
    howto: [
      "Sind Kreditrahmen und Karten vollständig da: der Leitung Bescheid geben — sie trägt „Garantie erfüllt“ mit den Belegen ein.",
      "Gegenüber dem Kunden nie einen Banknamen, Zinssatz oder Termin zusagen. Sag genau das, was im Vertrag steht: Kreditrahmen und Karten sind garantiert, sonst bekommt er alles zurück.",
    ],
    link: { href: "/agent/global", label: "Zu den Global-Aufträgen" },
  },
  {
    // E-268 (01.10.2026): Individualangebot FIAON Global — was die zuständige Person in der Global-Akte sieht.
    id: "2026-10-01-individualangebot",
    date: "2026-10-01",
    category: "Neu",
    title: "FIAON Global: Aufträge aus einem persönlichen Angebot — Teile und Frist statt Stichtag",
    summary:
      "Die Leitung kann einem Kunden ein persönliches Angebot machen: Teil 1 „Gründung“ sofort, Teil 2 „Kapital-Begleitung“ erst, "
      + "wenn die Gesellschaft eingetragen ist und das erste Kapital oder die erste Karte da ist. Nimmt der Kunde an, liegt der Auftrag "
      + "bei dir wie jeder Global-Auftrag — nur mit einem eigenen Block statt des Stichtags.",
    changes: [
      "In der Global-Akte (Reiter „Stand“) steht dann „Individualangebot“: beide Teile mit Betrag und Stand und das Fristende.",
      "Einen Stichtag gibt es bei diesen Aufträgen nicht. Es gilt eine Frist mit Kreditgarantie (seit dem Abend des 01.10.2026, siehe den Eintrag darüber).",
      "Deine Aufgabe zum Start heißt „Individualangebot starten“ und nennt das Fristende.",
    ],
    howto: [
      "Ist das erste Kapital ausgezahlt oder die erste Karte für die Gesellschaft freigeschaltet: der Leitung Bescheid geben — sie trägt den Meilenstein ein, dann geht die Rechnung über Teil 2 an den Kunden.",
      "Fehlt eine Unterlage, eine Unterschrift oder die Identifikation des Kunden: schriftlich anfordern (mindestens sieben Tage Frist) und der Leitung sagen. Nur dann darf die Frist ruhen.",
      "Gegenüber dem Kunden nie einen Banknamen nennen. Was FIAON garantiert, steht im Eintrag „Kredit garantiert“ darüber.",
    ],
    link: { href: "/agent/global", label: "Zu den Global-Aufträgen" },
  },
  {
    // Vertretung (01.10.2026): Der Vertreter bekommt Maras Übergaben und sieht die Kunden der Abwesenden.
    id: "2026-10-01-vertretung",
    date: "2026-10-01",
    category: "Geändert",
    title: "Vertretung: Wer vertritt, bekommt Maras Aufgaben und sieht die Kunden der Abwesenden",
    summary:
      "Ist das Team abwesend und du bist der Vertreter, landen Maras Aufgaben (WhatsApp und Postfach) bei dir — und du kannst "
      + "Akte und WhatsApp-Gespräche der vertretenen Kunden öffnen. Kunden buchen auf der Terminseite bis dahin deine Zeiten.",
    changes: [
      "Maras Übergaben zu Kunden der Abwesenden kommen als Aufgabe zu dir (mit Mail „Neue Aufgabe“), nicht mehr auf das Board des Chefs.",
      "Heikles (Kündigung, Beschwerde, Bestreiten, Zahlungsverweigerung, Löschwunsch, Anwalt) sieht der Chef zusätzlich — du bekommst es trotzdem.",
      "Die Terminseite (Kunden-Link „Termin buchen“) zeigt Kunden der Abwesenden bis zum Ende der Abwesenheit nur deine freien Zeiten; der Termin hat die Notiz „in Abwesenheit von …“.",
      "Die Kunden bleiben bei ihren Betreuern — du rufst an, übernimmst sie aber nicht. Nach der Abwesenheit siehst du wieder nur deine eigenen.",
    ],
    howto: [
      "Aufgabe öffnen → den Link zum Kunden antippen: Die Akte öffnet sich, auch wenn er einem Kollegen gehört.",
      "Bei WhatsApp-Aufgaben: WhatsApp-Raum öffnen — die Gespräche der Vertretenen stehen mit in deiner Liste.",
      "Termin bei einem Kunden eines Kollegen: ganz normal anrufen und das Ergebnis in der Akte eintragen.",
    ],
    link: { href: "/agent/aufgaben", label: "Zu den Aufgaben" },
    important: true,
  },
  {
    // E-263 (29.09.2026): Termine im eigenen Kalender — Einzelknopf in der Mail + Kalender-Abo.
    id: "2026-09-29-kalender-abo",
    date: "2026-09-29",
    category: "Neu",
    title: "Deine Termine automatisch im Handy-Kalender — Apple, Google oder Outlook",
    summary:
      "Im Calendar gibt es „In meinen Kalender“: einmal abonnieren, dann kommen neue Termine von selbst in deinen Kalender, "
      + "verschobene ändern sich, abgesagte verschwinden — nichts steht doppelt. Ohne Abo hat jede Mail „Neuer Termin“ zwei Knöpfe "
      + "für genau diesen einen Termin.",
    changes: [
      "Mail „Neuer Termin“ ohne Abo: „In Apple-/Outlook-Kalender“, „In Google Kalender“ und „Alle meine Termine automatisch in den Kalender“.",
      "Läuft dein Abo, lässt die Mail die zwei Knöpfe weg und sagt: Der Termin kommt von selbst. Bitte dann nichts zusätzlich eintragen — sonst steht er doppelt.",
      "Mail „Termin ABGESAGT“: „Aus dem Kalender entfernen“ (Apple/Outlook). Bei Google bitte von Hand löschen.",
      "Im Kalender stehen Name, Uhrzeit, Art und der Link zur Akte — keine Telefonnummer, keine Notiz. Angerufen wird über das FIAON-Telefon in der Akte.",
      "Apple holt neue Termine nach Minuten ab, Google nur alle paar Stunden. Was gerade ansteht, zeigt immer der Calendar im Portal.",
      "Deine Kunden bekommen in Bestätigung und Erinnerung ebenfalls eine Zeile „In Ihren Kalender“ — und bei einer Absage „Aus Ihrem Kalender entfernen“.",
    ],
    howto: [
      "Calendar öffnen → „In meinen Kalender“ → am iPhone „iPhone / Mac — abonnieren“ tippen (Hinweise NICHT entfernen, sonst kein Alarm 10 Minuten vorher).",
      "Google: am Computer „Google Kalender“ klicken und hinzufügen — danach steht es auch in der Google-App am Handy. Beim FIAON-Kalender einmal unter Einstellungen → Benachrichtigungen „10 Minuten vorher“ setzen.",
      "Outlook: „Link kopieren“ → Kalender hinzufügen → Aus dem Internet → einfügen.",
      "Ein zweiter Klick auf „In meinen Kalender“ zeigt, wann dein Kalender zuletzt abgerufen hat. Link weitergegeben? „Neuen Link erzeugen“ — der alte hört sofort auf, sein Kalender wird leer; den leeren dann in der Kalender-App löschen.",
    ],
    link: { href: "/agent/kalender", label: "Zum Calendar" },
  },
  {
    // E-261 (29.09.2026): die WhatsApp-Bremse — was die neue Meldung im Raum und in der Akte heißt.
    id: "2026-09-29-wa-bremse",
    date: "2026-09-29",
    category: "Neu",
    title: "„WhatsApp pausiert“ — dann Kunden anrufen statt eine Vorlage schicken",
    summary:
      "Kann Meta nicht abbuchen oder sperrt das WhatsApp-Konto, hält das System alle WhatsApp-Vorlagen von selbst an. Der "
      + "WhatsApp-Raum sagt es oben, die Akte beim Senden. Antworten im offenen Fenster gehen meistens weiter.",
    changes: [
      "Oben im WhatsApp-Raum steht dann „WhatsApp pausiert — Vorlagen gehen gerade nicht raus, Antworten im offenen Fenster schon“.",
      "Schickst du in der Akte oder im Raum eine Vorlage, kommt dieselbe Meldung zurück — es ging nichts raus, und der Kunde gilt nicht als angeschrieben.",
      "Steht dort „Meta-Qualität ROT“, gehen nur Werbe-Vorlagen nicht raus; Monatsrate und Termin schon.",
      "Hat Meta das Konto gesperrt (oder ist der Meta-Zugang abgelaufen), geht gar nichts raus, auch keine Antworten — dann steht es genau so im Raum.",
    ],
    howto: [
      "Kunde ohne offene Nachricht: anrufen statt schreiben.",
      "Kunde hat in den letzten 24 Stunden geschrieben: im Raum ganz normal antworten (außer bei Kontosperre).",
      "Wieder frei schaltet Justin im Chefbüro — ihr müsst nichts tun, der Hinweis verschwindet von selbst.",
    ],
    link: { href: "/agent/whatsapp", label: "WhatsApp-Raum öffnen" },
  },
  {
    // E-260 (29.09.2026): Team abwesend — Justin übernimmt Maras Rückrufe.
    id: "2026-09-29-abwesenheit-mara",
    date: "2026-09-29",
    category: "Hintergrund",
    title: "Während ihr nicht da seid, bucht Mara Rückrufe bei Justin — eure Kunden bleiben eure",
    summary:
      "Ist das Team abwesend, trägt Mara neue Rückrufe in Justins Kalender ein und nennt dem Kunden Justin. Eure Kunden, "
      + "eure Provisionen und die Verteilung bleiben unverändert.",
    changes: [
      "Termine, die schon bei dir standen, bleiben in deinem Kalender. Hat Justin angerufen, steht er als „erledigt“ da — im Verlauf der Akte mit „Justin Schwarzott (Chefbüro, für dich)“.",
      "Maras Übergaben aus dieser Zeit liegen bei Justin, nicht in deinen Aufträgen.",
      "Verschiebt Mara einen Termin auf Wunsch des Kunden, bekommst du „Termin verschoben (Mara)“ statt „ABGESAGT“ — und der Kunde keine Absagemail mehr.",
    ],
    howto: [
      "Wenn du zurück bist: Kalender und Verlauf der Akte ansehen — was Justin erledigt hat, steht dort mit Uhrzeit.",
    ],
  },
  {
    id: "2026-09-28-sofort-spur",
    date: "2026-09-28",
    category: "Geändert",
    title: "Neue Anträge stehen ab sofort ganz oben — „Neu · Antrag vor 12 Min“",
    summary:
      "Wer in den letzten 24 Stunden einen Antrag abgeschickt oder eine Zahlung gemeldet hat und seitdem nicht angerufen wurde, "
      + "steht in „Neu für dich“ ganz oben — der neueste zuerst. Davor steht nur, was genau jetzt eine Uhrzeit hat: ein Termin "
      + "in den nächsten 15 Minuten oder ein Rückruf, der gerade fällig ist.",
    changes: [
      "Die Karte nennt den Grund im ersten Wort: „Neu · Antrag vor 12 Min“ oder „Neu · Zahlung gemeldet vor 5 Min“.",
      "Termine später am Tag, überfällige Rückrufe und Zusagen rücken hinter die frischen Anträge.",
      "Die Liste lädt jede Minute neu (bisher alle zehn) — nie während eines Anrufs und nie, solange eine Akte offen ist.",
      "Hat der Kunde im Antrag eine Wunschzeit angegeben (z. B. 18–20 Uhr), springt er zu Beginn dieses Fensters nach oben.",
    ],
    howto: [
      "Steht oben „Neu · …“: sofort anrufen, bevor du etwas anderes anfängst — wer zahlt, zahlt fast immer in den ersten drei Tagen.",
      "Kommst du nicht durch: kurze WhatsApp aus der Akte und in einer Stunde noch einmal versuchen.",
    ],
  },
  {
    id: "2026-09-27-ki-pause",
    date: "2026-09-27",
    category: "Hintergrund",
    title: "Wenn die KI pausiert, antwortet Mara nicht — dann bist du dran",
    summary:
      "Kann unser KI-Anbieter nicht abbuchen, hält das System alle KI-Funktionen an, bis die Geschäftsführung sie wieder "
      + "einschaltet. In dieser Zeit schickt Mara nichts an Kunden — auch keinen Ersatzsatz.",
    changes: [
      "Mara beantwortet in der Pause keine WhatsApp und keine Mails; die Nachrichten bleiben offen und werden danach nachgeholt.",
      "Copilot, Entwurfshilfe, Academy-Simulator und die Firmen-Vorbereitung zeigen „KI pausiert“ statt einer Antwort.",
      "Kontoauszug- und SCHUFA-Auswertungen warten; der Kunde liest „Ihre Auswertung wird vorbereitet“.",
    ],
    howto: [
      "Siehst du „KI pausiert“: Schreib dringenden Kunden im WhatsApp-Raum oder per Mail selbst — alles ohne KI funktioniert wie immer.",
    ],
  },
  {
    id: "2026-09-22-persoenlicher-antragslink",
    date: "2026-09-22",
    category: "Neu",
    title: "Der Antrags-Link für Leads füllt jetzt Name, E-Mail und Telefon vor",
    summary:
      "Wenn du einem Lead mit „Zum Antrag bewegen“ den Antrags-Link schickst, stehen seine Angaben aus dem Facebook-Formular "
      + "schon im Antrag. Er wählt nur noch sein Paket und ergänzt den Rest — und der Antrag hängt sicher an seinem Lead, "
      + "auch wenn er eine andere E-Mail eintippt.",
    changes: [
      "Jede Mail an Leads siezt jetzt — auch die Nachfass-Mails, die bisher geduzt haben.",
      "Neue Leads bekommen in Sekunden eine Begrüßungsmail mit ihrem persönlichen Link (sobald die Leitung sie einschaltet).",
      "Im Verlauf des Leads steht, wenn er seinen Link geöffnet hat — zum Beispiel „Persönlichen Link geöffnet (E-Mail)“.",
    ],
    howto: [
      "Im Gespräch: „Ich schicke Ihnen jetzt Ihren Link — Ihre Angaben sind schon eingetragen, Sie wählen nur noch das Paket.“",
      "Danach im Verlauf schauen: Steht „Link geöffnet“, ist der Lead dran — jetzt nachfassen.",
    ],
  },
  {
    id: "2026-09-22-gleich-verteilt",
    date: "2026-09-22",
    category: "Geändert",
    title: "Neue A- und B-Kunden werden jetzt gleichmäßig verteilt",
    summary:
      "Wer gerade Dienst hat und die wenigsten frischen Kunden hat, bekommt den nächsten Zahlungsmelder oder den nächsten fertigen "
      + "Antrag. Bisher bekam, wer die höchste Abschlussquote hatte, fast alle — das ist vorbei.",
    changes: [
      "Gezählt werden deine frischen Kunden: offene Anträge der letzten 7 Tage, nicht der ganze Bestand.",
      "Die Abschlussquote entscheidet nur noch bei Gleichstand.",
      "Neue Kunden bekommst du nur in den Zeiten, die du in deiner Verfügbarkeit eingetragen hast — halte sie aktuell.",
    ],
    howto: [
      "Ein neuer Zahlungsmelder steht mit „Neu bei dir: … Stufe A“ im Verlauf und oben in deiner Liste — heute anrufen, am besten in der ersten Stunde.",
    ],
  },
  {
    id: "2026-09-21-mara-schreibt-an",
    date: "2026-09-21",
    category: "Neu",
    title: "Mara schreibt jetzt von sich aus jeden an, der noch nicht bezahlt hat — ihr seht es in der Akte",
    summary:
      "Mara Lindner schreibt rund um die Uhr persönliche Mails an alle mit offener Rechnung: zuerst an die, die eine Zahlung "
      + "gemeldet haben (A), dann an die mit fertigem Antrag (B). Jede Mail steht im Verlauf der Akte mit Betreff und Text — "
      + "so wisst ihr vor dem Anruf, was der Kunde von uns gelesen hat.",
    changes: [
      "Im Verlauf der Akte steht „Mara hat geschrieben (Aktion, Stufe B, Mail 2): …“ mit Betreff und Anfang der Mail.",
      "Mara schreibt nicht, wenn ihr in den letzten 12 Stunden mit dem Kunden gesprochen habt — ihr kommt euch nicht in die Quere.",
      "Antwortet der Kunde, antwortet Mara im Postfach und pausiert ihre Aktion für ihn sieben Tage.",
      "Ihre Antworten sind freundlicher und motivierender geworden, mit der Karte als Ziel — und sie merkt sich, was der Kunde ihr schreibt.",
    ],
    howto: [
      "Vor dem Anruf kurz in den Verlauf schauen: Wenn Mara gestern geschrieben hat, knüpf daran an („Sie haben ja gestern Post von Frau Lindner bekommen …“).",
      "Sagt ein Kunde, er will keine Mails mehr: Werbesperre in der Akte setzen oder der Leitung Bescheid geben — dann schreibt Mara ihm nicht mehr.",
    ],
  },
  {
    id: "2026-09-21-kontoauszug-im-detail",
    date: "2026-09-21",
    category: "Neu",
    title: "Kontoauszug im Detail: wann was reinkommt, wofür es rausgeht, was sich sparen lässt",
    summary:
      "Unter der Auswertung des Kontoauszugs (Akte → Dokumente) klappst du jetzt „Kontoauszug im Detail“ auf: jede Einkommensquelle "
      + "mit Tag und Betrag je Monat, alle Ausgaben nach Bereich und Empfänger bis zur einzelnen Buchung, die größten Kostenpunkte "
      + "und was sich sofort optimieren lässt. Außerdem liest das System jetzt auch Fotoseiten, die zusammen mit einem PDF hochgeladen wurden.",
    changes: [
      "„Was kommt wann rein?“ — Lohn, Rente, Leistungen je Quelle: an welchem Tag, wie viel in jedem Monat. Darunter weitere Eingänge, die kein Einkommen sind (Erstattungen, Überweisungen von Privat).",
      "„Wofür geht wie viel raus?“ — Bereiche wie Wohnen oder Lebensmittel; antippen zeigt die Empfänger, antippen zeigt jede Buchung mit Datum und Zweck.",
      "„Was sich sofort optimieren lässt“ — Dispozinsen, Kontogebühren, Rücklastschriften, Mahnkosten, Glücksspiel, Inkasso, Ratenkäufe, laufende Abos mit Monatspreis, Lieferdienste, Telefon und Versicherungen, jeweils mit Betrag im Monat.",
      "Der Zahltag steht oben: an welchem Tag das Einkommen kommt — eine Rate kurz danach trifft das Konto mit Geld.",
      "Spartöpfe der Bank (Revolut-Pocket, Tagesgeld) zählen nicht mehr als Einnahme und Ausgabe; Rundfunkbeitrag und Finanzamt stehen als Abgaben, nicht als Kreditrate.",
    ],
    howto: [
      "Vor dem Gespräch: Akte → Dokumente → „Kontoauszug im Detail“. Zahltag und die größten Kostenpunkte kennen, dann anrufen.",
      "Im Gespräch zwei, drei Punkte aus „sofort optimieren“ ansprechen — mit Betrag. Das zeigt dem Kunden sofort, was FIAON für ihn tut.",
      "Rate und Zahlungsplan auf die Tage nach dem Zahltag legen.",
      "Nie „ich empfehle“ oder eine Zusage — beschreib, was im Auszug steht, und was der Kunde tun kann.",
    ],
  },
  {
    id: "2026-09-21-kontoauszug-ehrlich",
    date: "2026-09-21",
    category: "Behoben",
    title: "Kontoauszug: Umbuchungen vom eigenen Konto zählen nicht mehr als Einkommen, Inkasso steht als Inkasso",
    summary:
      "Die Auswertung hat Geld, das der Kunde sich selbst von einem anderen Konto überweist, als Einnahme gezählt — bei einem Kunden "
      + "wurde daraus „285,93 € Gehalt“. Außerdem standen Inkassofirmen als „Kreditrate“ und Erstattungen als Ausgaben. Das ist behoben, "
      + "und alle fertigen Auswertungen sind mit den neuen Regeln nachgerechnet — ohne neuen Upload.",
    changes: [
      "Umbuchungen zwischen eigenen Konten (Aufladung, „Zahlung von <eigener Name>“, Übertrag) sind weder Einnahme noch Ausgabe. Sie stehen extra als „Umbuchungen eigenes Konto — nicht mitgezählt“.",
      "Kommt mehr als die Hälfte der Eingänge vom eigenen Konto, ist der Auszug ein Nebenkonto: Dann zählt er nicht als Einkommensbeleg, und oben steht „Für das Einkommen fehlt der Auszug des Gehaltskontos“.",
      "Zahlungen an Inkassofirmen (PRA Group, Axactor, Intrum, Lowell, EOS …) stehen als Inkasso, nicht als Kreditrate. Ab zwei solchen Zahlungen hält die Boni-Ampel das als harten Befund fest.",
      "Ein Einkommen unter 600 €, das weit unter der Angabe im Antrag liegt, gilt als nicht plausibel und wird nicht mehr als Beleg gezählt.",
      "Echte Gehälter, Renten und Kassenleistungen bleiben Einkommen — auch wenn der Name des Kunden im Verwendungszweck steht.",
    ],
    howto: [
      "Steht in der Akte „Nebenkonto“: Den Kunden um die Kontoauszüge seines Gehaltskontos bitten (letzte 6 Monate) — erst dann ist sein Einkommen belegt.",
      "Siehst du Inkasso-Zahlungen: Im Gespräch offen ansprechen, das ist genau die Arbeit von FIAON — erst aufräumen, dann Antrag.",
      "Wirkt eine Zahl trotzdem falsch: „Neu auswerten“ in der Akte drücken und der Leitung Bescheid geben.",
    ],
  },
  {
    id: "2026-09-21-karte-ab-erster-rate",
    date: "2026-09-21",
    category: "Neu",
    title: "Karte ab der ersten Rate: Die Einladung der Partnerbank geht jetzt automatisch raus",
    summary:
      "Justin: „Ab jetzt jeder, der eine Rate bezahlt hat, kriegt den DKB-Link.“ Sobald die erste Zahlung gebucht ist, bekommt "
      + "der Kunde automatisch die Mail „Ihr Link zur Karte ist da“ — mit dem Link unserer Partnerbank und der Bitte, in der "
      + "Antragszeit Kontoauszüge, Ausweis und Auskunft hochzuladen. Vorher brauchte es zwei Raten, die Auskunft und alle Unterlagen.",
    changes: [
      "Die Einladung verschickt das System alle fünf Minuten an alle, deren erste Zahlung gebucht ist und deren Antrag vollständig ist — auch an die Bestandskunden, die sie noch nicht hatten.",
      "Nicht automatisch angeschrieben wird, wer eine Vertriebs- oder Werbesperre hat, gekündigt oder storniert ist. Dort entscheidest du in der Akte („Karte bestellen“).",
      "Die 10 € je bestätigter Kontoeröffnung gehören dir als Betreuer — auch wenn die Automatik die Mail geschickt hat.",
      "Zeit bis zur Karte, überall gleich: nach der Zusage der Bank in der Regel 2–5 Werktage, meist vorher schon mit Apple Pay in der App der Bank.",
      "Der Leitfaden „Konto & Karte“ in der Academy ist angepasst.",
    ],
    howto: [
      "Ruf den Kunden nach der Einladung an: Glückwunsch zur Aktivierung, Link ist im Postfach, fünf Minuten mit dem Ausweis — und in der Antragszeit die Unterlagen hochladen.",
      "Sagt er, es kam nichts an: In der Akte „Karte bestellen“ → erneut senden.",
      "Nie eine Frist oder Zusage machen — „in der Regel“ und „nach der Zusage der Bank“ gehören immer dazu.",
    ],
  },
  {
    id: "2026-09-21-kunden-bleiben",
    date: "2026-09-21",
    category: "Behoben",
    title: "Deine Kunden bleiben jetzt bei dir — Karten springen nicht mehr in den Pool zurück, A/B/C neu verteilt",
    summary:
      "Ein Fehler in der 21-Tage-Regel hat Kunden nach wenigen Minuten wieder in den Pool geworfen, sobald irgendwann früher jemand "
      + "mit ihnen gesprochen hatte — auch wenn sie gerade erst zu dir gekommen waren. Deshalb tauchten Karten auf und verschwanden wieder, "
      + "und die Verteilung vom 14.09. war am selben Tag weg. Das ist behoben. Danach sind die A-, B- und C-Kunden aus dem Pool und die von "
      + "Rifka und Viktoria neu auf Nikita, Florentine und Daniel verteilt.",
    changes: [
      "Die 21 Tage „liegen gelassen“ zählen jetzt ab dem jüngsten Anlass: dein letzter Kontakt ODER der Tag, an dem der Kunde zu dir kam. Ein alter Anruf eines Kollegen wirft niemanden mehr aus deiner Liste.",
      "Der Nachschub aus dem Pool zieht nur noch Menschen, die noch nie angerufen wurden — genau die, die „Neu für dich“ füllen. Vorher zog er auch früher Angerufene, die dort gar nicht erscheinen konnten.",
      "Wer zuletzt mit einem Kunden aus dem Pool gesprochen hat, bekommt ihn bei der Verteilung zurück — so ruft niemand einen Menschen an, mit dem ein Kollege schon im Gespräch war.",
      "Leads, die noch auf ausgeschiedenen Kollegen standen, sind freigegeben. Vorher kam beim Bearbeiten „Dieser Lead wird von einem Kollegen betreut“.",
      "Unverändert: Wer noch nie angerufen wurde und nach der Zuteilung drei Tage unberührt bleibt, geht zurück in den Pool — und kommt als „Neu für dich“ zu dem, der gerade Platz hat.",
    ],
    howto: [
      "Arbeite deine Pipeline wie gewohnt von oben nach unten — die Karten bleiben jetzt stehen, bis du sie abschließt.",
      "Du hast viele neue Kunden bekommen: Die frischesten stehen oben. Wer nie angerufen wurde, ist nach drei unberührten Tagen wieder im Pool — also lieber heute als übermorgen.",
      "Siehst du einen Kunden, der eigentlich bei einem Kollegen ist: der Leitung Bescheid geben, nicht selbst umhängen.",
    ],
  },
  {
    id: "2026-09-21-boni-ampel",
    date: "2026-09-21",
    category: "Neu",
    title: "Jeder Kunde hat jetzt eine Boni-Ampel — und so läuft künftig der Weg „Zahlung = Antrag = Karte“",
    summary:
      "Oben in jeder Akte steht jetzt eine Ampel: FIAONs eigene Einschätzung der Lage aus Adresse, Einkommen, Ausgaben, Schulden und SCHUFA. "
      + "Sie gehört zu dem Weg, auf den wir umstellen: Zahlung = Antrag = Karte — mit den FIAON-Schritten dazwischen, also Unterlagen, "
      + "Bonitätsanalyse und Zahlungsplan. Wir gehen dabei in Vorleistung, aber der Kunde bleibt bei uns.",
    changes: [
      "Die Ampel steht im Kopf der Akte neben Stufe und Mandat: Grün = „Gute Lage“, Gelb = „Machbar“, Rot = „Erst aufräumen“, dazu die Punkte von 0 bis 100.",
      "Antippen öffnet die fünf Teile mit je bis zu 20 Punkten — jeweils mit Herkunft: aus dem Kontoauszug, aus der SCHUFA, aus dem Antrag oder „Annahme“, wenn noch nichts vorliegt.",
      "Belege schlagen Angaben: Ein ausgewerteter Kontoauszug zählt vor dem getippten Einkommen, die gelesene Auskunft vor der Schulden-Angabe. Neue Unterlagen ändern die Ampel sofort.",
      "Harte Befunde halten sie von Grün fern: harte SCHUFA-Einträge, mehr Ausgaben als Einnahmen im Kontoauszug, mehrere Rücklastschriften, über 15.000 € Schulden, unter 600 € Einkommen. Zwei davon machen sie rot — der Grund steht dabei.",
      "Der Weg, auf den wir umstellen: Der Kunde bezahlt → er bekommt den Link unserer Partnerbank (DKB) und stellt dort den Antrag; die Bank hält ihn an, bis wir fertig sind → in dieser Zeit lädt er bei uns hoch: Kontoauszüge der letzten 6 Monate, Reisepass oder Ausweis und seine vollständige Bonitätsauskunft (Deutschland SCHUFA, Österreich KSV und CRIF …) → wir machen die Bonitätsanalyse und übermitteln sie der Bank → die Bank entscheidet über die Freischaltung der Karte.",
      "Die Auskunft gibt es auf zwei Wegen, beide heute schon im Kundenbereich: FIAON holt sie für 74 € — oder der Kunde fordert sie selbst an und lädt sie hoch, mit unserer Anleitung.",
      "Noch nicht umgestellt: Der Knopf „Karte bestellen“ in der Akte folgt bis zu Justins Freigabe weiter seinen drei Bedingungen, und die Übermittlung an die Bank gibt es noch nicht. Sobald sich das ändert, steht es hier.",
    ],
    howto: [
      "Vor dem Wählen einen Blick auf die Ampel: Steht „geschätzt“ hinter der Zahl, fehlen Unterlagen — genau darum geht das Gespräch: Kontoauszüge der letzten 6 Monate, Ausweis, Bonitätsauskunft.",
      "Rot heißt nicht „kein Kunde“, sondern: erst aufräumen, dann Antrag — genau dafür ist FIAON da. Sag es dem Kunden auch so.",
      "Nie eine Farbe als Zusage verkaufen: Die Ampel ist unsere eigene Einschätzung für die Arbeit im Haus, keine Kreditentscheidung. Über die Karte entscheidet die Bank.",
      "Hat der Kunde keine Auskunft: die 74 € über FIAON anbieten — oder er fordert sie selbst an und lädt sie hoch. Beides zählt für die Ampel, sobald die Auskunft ausgewertet ist.",
    ],
  },
  {
    id: "2026-09-21-justin-telefoniert",
    date: "2026-09-21",
    category: "Neu",
    title: "Justin telefoniert mit — seine Anrufe stehen in der Akte, „Storniert“ heißt: nicht mehr anrufen",
    summary:
      "Justin ruft ab sofort selbst Kunden an. Jedes Ergebnis steht mit seinem Namen im Verlauf der Akte — genau wie eure. "
      + "Storniert er einen Kunden, verschwindet dieser aus euren Listen, und die Bestellung heißt jetzt „Storniert“ statt „Archiviert“.",
    changes: [
      "Im Verlauf steht „Justin Schwarzott“ mit dem Ergebnis: nicht erreicht (zählt als Versuch wie bei euch), zahlt (die Zusage steht auf dem nächsten Tag) oder beim Lead „Interesse“.",
      "Die Notiz „Justin ruft selbst zurück: Tag, Uhrzeit“ heißt: Dieser Kunde ist zu dieser Zeit bei Justin.",
      "Hat Justin die Rechnung geschickt, steht im Verlauf die Mail mit der Rechnung im Anhang.",
      "Eine stornierte Bestellung zeigt jetzt „Storniert“ (vorher „Archiviert“). Der Kunde steht in keiner Anrufliste mehr und bekommt keine Werbung.",
      "Justin wird dabei nie Betreuer — eure Kunden und eure Provisionen bleiben eure.",
    ],
    howto: [
      "Siehst du „Justin ruft selbst zurück“, ruf den Kunden bis dahin nicht an.",
      "Nach Justins „zahlt“ steht die Zusage auf dem nächsten Tag — kommt bis dahin kein Geld, bist du wie gewohnt dran.",
      "„Storniert“: nicht anrufen. Meldet sich der Kunde von selbst, gib Justin Bescheid — er kann ihn mit einem Klick zurückholen.",
    ],
  },
  {
    id: "2026-09-19-kapital-europa",
    date: "2026-09-19",
    category: "Neu",
    title: "FIAON Global: Das Kapital ist nicht an die USA gebunden — auch in Europa einsetzbar",
    summary:
      "Das Kapital, das Kunden über ihre US-Gesellschaft aufbauen, muss nicht in den USA ausgegeben werden: Die Gesellschaft kann Mittel "
      + "nach Europa überweisen oder damit in Europa investieren — im Rahmen der Bedingungen des jeweiligen Instituts. Wie das steuerlich "
      + "zu behandeln ist, klärt der Partner-Steuerberater vorab. So steht es jetzt auf fiaon.com/business, in den Fragen und im Leitfaden.",
    changes: [
      "Auf fiaon.com/business steht am Kapitalrahmen „Auch in Europa einsetzbar“ mit Fußnote; unter den Paketen der ganze Satz.",
      "Neue Frage auf der Seite und in den Fragen: „Muss das Kapital in den USA ausgegeben werden?“ — Antwort: Nein, mit beiden Bedingungen.",
      "Im Leitfaden (Raum „Firmen“) gibt es den vierten Einstieg „Kapital für Europa“ und den Einwand „Muss ich das Geld in den USA ausgeben?“.",
    ],
    howto: [
      "Sag es offen als Vorteil, sobald es um Kapital geht — aber immer mit beiden Sätzen: Über Rahmen und Bedingungen entscheidet das Institut; die steuerliche Behandlung klärt der Partner-Steuerberater vorab.",
      "Nie „steuerfrei“, nie „Geld garantiert“: Der Kapitalrahmen bleibt ein Ziel.",
    ],
    link: { href: "/agent/firmen", label: "Zum Leitfaden im Raum Firmen" },
  },
  {
    id: "2026-09-19-jahresbetreuung",
    date: "2026-09-19",
    category: "Neu",
    title: "FIAON Global: Jahresbetreuung ab dem zweiten Jahr — 699 € im Jahr, alle Gebühren inklusive, im Auftrag ankreuzbar",
    summary:
      "Ab dem zweiten Jahr nach der Gründung hält FIAON die US-Gesellschaft für 699 € im Jahr am Laufen: Registered Agent und "
      + "US-Adresse, US-Telefonnummer, die jährliche US-Meldung durch den US-CPA, die Jahresmeldung beim Bundesstaat samt Staatsgebühr, "
      + "den Pflichtenkalender und einen festen Ansprechpartner — alle Gebühren inklusive, auch die Staatsgebühr. Unternehmen und "
      + "Privatpersonen kreuzen sie im Auftrag an; dann steht sie im Vertrag. Sie verlängert sich nicht von selbst.",
    changes: [
      "Im Auftrag (/business/start, Schritt „Vertrag“) steht die Jahresbetreuung mit ihren sechs Leistungen und einem Haken — nie vorangekreuzt. Setzt der Kunde ihn, steht sie im Vertrag (Ziffer 2, 3 und 5) und rechts unter „Ihr Auftrag“.",
      "Heute berechnet wird nur der Paketpreis. Die Rechnung nennt die Jahresbetreuung in einer Hinweiszeile: ab dem zweiten Jahr, 699 € je Betreuungsjahr, jährlich gesondert berechnet — nicht Teil dieser Rechnung.",
      "Keine Verlängerung von selbst: Vor jedem Betreuungsjahr kommt eine Rechnung, mit ihrer Zahlung beginnt das Jahr. Bleibt die Zahlung aus, endet die Jahresbetreuung, und der Kunde trägt die laufenden Kosten selbst.",
      "Wo ihr es seht: im Raum „Global“ die Marke „Jahresbetreuung gebucht (ab Jahr 2)“ in der Liste und im Kopf der Akte; in der Akte rechts unter „Vertrag und Rechnung“, ab wann die Rechnung fürs zweite Jahr gestellt wird. Im Chefbüro unter Vertrieb → Global-Aufträge beim Paket.",
      "Rund einen Monat vor dem ersten Jahrestag der Gründung (ohne eingetragenen Gründungstag: des Starts) bekommt die zuständige Person die Aufgabe „Jahresbetreuung: Rechnung für das zweite Betreuungsjahr stellen“.",
      "Der Kunde sieht die gebuchte Jahresbetreuung auf seiner Seite „Mein Auftrag“. Ohne sie steht dort eine Zeile, dass er sie später über seinen Ansprechpartner dazubuchen kann.",
    ],
    howto: [
      "Startgespräch: Ist die Jahresbetreuung gebucht, kurz bestätigen. Ist sie es nicht, die laufenden Kosten ab dem zweiten Jahr erklären — und dass es die Jahresbetreuung für 699 € im Jahr gibt, alle Gebühren inklusive.",
      "Schreibt dir ein Kunde, dass er die Jahresbetreuung später dazubuchen möchte: an die Leitung geben. Eine eigene Buchungsstrecke dafür gibt es nicht.",
      "Aufgabe „Jahresbetreuung: Rechnung für das zweite Betreuungsjahr stellen“: die Rechnung mit der Leitung ausstellen und dem Kunden schicken. Mit der Zahlung beginnt das Betreuungsjahr; bleibt sie aus, im Auftrag eine interne Notiz hinterlassen.",
    ],
    link: { href: "/agent/global", label: "Zum Raum Global" },
  },
  {
    id: "2026-09-19-akte-wechsel",
    date: "2026-09-19",
    category: "Behoben",
    title: "Akte: Beim Wechsel zum nächsten Kunden zeigt sie immer dessen Dokumente",
    summary:
      "Florentines Fund: Bei einem Kunden stand unter „Dokumente“ dreimal „fehlt noch“, obwohl Ausweis, Kontoauszug und "
      + "Auskunft vorlagen und ausgewertet waren. Die Akte zeigte den Stand des Kunden, der vorher offen war — in der "
      + "Leitung bleibt die Akte offen, wenn man links den nächsten Namen anklickt. Jetzt baut sich die Akte bei jedem "
      + "Kundenwechsel neu auf.",
    changes: [
      "Dokumente und Anrufe gehören immer zu dem Kunden, dessen Name oben steht — auch wenn ihr ohne Schließen weiterklickt.",
      "Angefangenes (freie E-Mail, Notiz, gewählter Beleg) bleibt nicht mehr beim nächsten Kunden stehen.",
      "Der Reiter „Dokumente“ lädt bei jedem Öffnen frisch — was der Kunde gerade hochgeladen hat, steht sofort da.",
    ],
    howto: [
      "Nichts zu tun. Wenn euch trotzdem einmal etwas Fremdes auffällt: Akte schließen, neu öffnen und kurz an Justin melden.",
    ],
  },
  {
    id: "2026-09-19-keine-lastschrift",
    date: "2026-09-19",
    category: "Geändert",
    title: "Keine Lastschrift mehr: Jede Rate zahlt der Kunde per Überweisung",
    summary:
      "FIAON hat die Zusammenarbeit mit GoCardless beendet. Damit gibt es weder die Lastschrift (SEPA-Mandat) noch „Sofort per "
      + "Bank-App bezahlen“ — für die erste Zahlung nicht und für die Raten nicht. Jede Rate überweist der Kunde selbst: "
      + "Bankverbindung, Betrag und Verwendungszweck stehen in jeder Zahlungsmail, auf der Zahlungsseite und im Kundenbereich.",
    changes: [
      "Mails: Der Hauptknopf jeder Zahlungsmail ist „Zahlungsseite öffnen — QR-Code & Bankdaten“. Die Mail „Lastschrift einrichten“ gibt es nicht mehr — auch nicht im Menü „E-Mail senden“.",
      "Bestand, Pipeline, Forderungsmanagement: Die Hinweise „kein SEPA“, „Lastschrift einrichten“ und „Lastschrift geplatzt“ sind weg.",
      "Erinnerungen: Auch Kunden, die früher eine Lastschrift hatten, bekommen jetzt ganz normal ihre Zahlungserinnerung für offene Raten.",
      "Die Vollständigkeit einer Akte verlangt keine IBAN des Kunden mehr — fragt bitte nicht danach.",
    ],
    howto: [
      "Kunde fragt nach Lastschrift: „Die Lastschrift bieten wir nicht mehr an. Sie überweisen die Rate — Bankverbindung und Verwendungszweck stehen in Ihrer Zahlungsmail und im Kundenbereich unter ‚Zahlen‘.“",
      "Kunde fragt nach einer Abbuchung von GoCardless: Bereits eingezogene Beträge erstattet FIAON. Die Rate überweist er dann selbst — nichts versprechen, was die Erstattung angeht; bei Fragen dazu an die Leitung.",
    ],
    important: true,
  },
  {
    id: "2026-09-18-mails-knoepfe",
    date: "2026-09-18",
    category: "Behoben",
    title: "E-Mails an Kunden: „Zugang zum Bereich“ schickt jetzt wirklich den Zugang — und keine Mail geht mehr ohne ihren Knopf raus",
    summary:
      "Euer Hinweis stimmte: „Willkommen und Zugang“ schickte die automatische Antrag-Mail („Sie erhalten gleich Ihre "
      + "Zahlungsdaten“) — ohne Knopf. Der Knopf heißt jetzt „Zugang zum Bereich“ und schickt eine eigene Mail mit Knopf "
      + "„In meinen Bereich“ und Link „Passwort festlegen“. Und jede Mail, die ihr von Hand schickt, bekommt ihre Links "
      + "jetzt vom System — fehlt trotzdem ein Ziel, geht sie nicht raus, und ihr lest den Grund.",
    changes: [
      "Versandzentrum in der Akte: „Willkommen und Zugang“ heißt jetzt „Zugang zum Bereich“ (nur für Kunden, die bezahlt haben).",
      "E-Mail senden: Jede Mail hat wieder einen Knopf „Vorschau“. Er zeigt die echte Mail dieses Kunden — und oben, was leer bliebe oder warum sie so nicht rausgehen würde.",
      "Im Menü stehen nur noch Mails, die von Hand vollständig gehen. Terminbestätigungen, Sperr- oder Löschmails kommen von ihren eigenen Knöpfen (Termin buchen, Entsperren …).",
      "Konto & Karte schickt ihr über den eigenen Knopf in der Akte (er prüft die drei Bedingungen und merkt die 10 € vor), nicht über „E-Mail senden“.",
      "„Termin kam nicht zustande“: Die Mail nennt jetzt Datum und Uhrzeit des Termins, und sie geht auch, wenn ihr im Vertrieb arbeitet. Bei „Nummer falsch“ bekommt der Kunde das Formular für die neue Nummer — mit Knopf.",
      "Termin verschieben: Der Kunde bekommt eine vollständige Bestätigung mit neuer Uhrzeit und Absage-Link.",
      "„Dokument anfordern“ schreibt dem Kunden, WELCHES Dokument fehlt, mit Knopf in seinen Bereich.",
    ],
    howto: [
      "Kunde kommt nicht in seinen Bereich: Akte → Versandzentrum → „Zugang zum Bereich“.",
      "Vor dem Senden: im Menü „E-Mail senden“ auf „Vorschau“ — steht dort ein gelber Satz, geht die Mail so nicht raus; der Satz sagt, was fehlt.",
    ],
    important: true,
  },
  {
    id: "2026-09-17-global-querschnitt-e188",
    date: "2026-09-17",
    category: "Geändert",
    title: "FIAON Global: Firmenkunden stehen nicht mehr in euren Anruflisten — und bleibt die Zahlung aus, fasst das Haus ruhig nach",
    summary:
      "Ein Unternehmen mit einem Auftrag über FIAON Global ist kein Privatkunde: Es erscheint ab jetzt weder in der Pipeline noch im "
      + "Kundenpool, im Onboarding-Raum oder in den Listen „Dokumente fehlen“ und „Zugang offen“. Es gehört der zuständigen Person "
      + "für FIAON Global. Bleibt die Überweisung aus, erinnert das Haus am dritten und am siebten Tag sachlich per Mail — am zehnten "
      + "Tag bekommt die zuständige Person die dringende Aufgabe „anrufen“.",
    changes: [
      "Pipeline, Arbeitsliste, Sofortzuteilung, Pool-Rückfall: Wer NUR einen Global-Auftrag hat, wird dort nicht mehr geführt. Wer daneben Privatkunde ist, bleibt mit seinem Privatpaket genau dort, wo er war — die offene Firmenrechnung zieht ihn nicht zurück in die Anrufliste.",
      "Akte eines Firmenkunden: kein Leitfaden „bezahlt, Startgespräch vereinbaren“, keine Wartestufe „wartet auf Onboarding“, keine Einladung zum Startgespräch der Privatkunden.",
      "Zahlung offen: Erinnerung 1 (Tag 3) und Erinnerung 2 (Tag 7) gehen automatisch raus — werktags und samstags zwischen 8 und 20 Uhr, mit Knopf zur Zahlungsseite, ohne Mahnton. Hat der Kunde auf der Zahlungsseite „überwiesen“ gemeldet, bekommt er keine Erinnerung.",
      "Tag 10: dringende Aufgabe „FIAON Global: offener Auftrag seit zehn Tagen — Firma anrufen“ an die zuständige Person, mit Ansprechpartner, Telefon, Betrag und dem Stand der Erinnerungen. Danach geht keine Mail mehr raus.",
      "Firmenkunden haben kein Passwort. Versucht es einer am Kunden-Login oder über „Passwort vergessen“, bekommt er den Hinweis auf „Mein Auftrag“ und den Link dorthin per Mail — an die Adresse seines Auftrags.",
      "Mara (Postfach) kündigt, stoppt Mahnungen, eskaliert und schaltet bei einem Firmenauftrag NICHTS frei. Sie gibt das Anliegen als Aufgabe an die zuständige Person und kann dem Kunden nur den Link zu „Mein Auftrag“ neu schicken.",
      "Wer auf Englisch bestellt hat, bekommt Mails, Zahlungsseite und die Seitenzahl im Vertrag englisch; die Rechnung bleibt deutsch und trägt je Begriff eine englische Zweitzeile.",
    ],
    howto: [
      "Aufgabe „… anrufen“ am zehnten Tag: anrufen und klären — kommt die Zahlung, gibt es Fragen, oder will das Unternehmen nicht mehr? Das Gespräch in der Akte dokumentieren.",
      "Will der Kunde nicht mehr: der Leitung Bescheid geben. Storniert wird nur dort (Chefbüro → Vertrieb → Global-Aufträge → „Auftrag stornieren“); eine Erstattung überweist ausschließlich Justin von Hand — nenne dem Kunden dafür keinen Termin.",
      "Fragt ein Firmenkunde nach seinem Zugang: Er braucht kein Passwort. Der Link zu „Mein Auftrag“ steht in seinen Mails und gilt dreißig Tage; einen frischen fordert er auf der Seite selbst an („Zugang neu anfordern“) — oder er versucht es mit seiner E-Mail-Adresse am Kunden-Login, dann kommt der Link von selbst.",
    ],
    link: { href: "/agent/aufgaben", label: "Aufgaben öffnen" },
    important: true,
  },
  {
    id: "2026-09-17-global-mein-auftrag-e188",
    date: "2026-09-17",
    category: "Neu",
    title: "FIAON Global: Der Kunde hat „Mein Auftrag“ — und du bekommst Aufgaben zu Unterlagen, Fristen und dem monatlichen Durchgang",
    summary:
      "Nach dem Kauf führt der Firmenkunde seinen Auftrag auf einer eigenen Seite (Link in seinen Mails, ohne Passwort): Stand in Etappen, "
      + "nächster Schritt, Unterlagen hochladen, Dokumente, Pflichtenkalender, Nachricht an dich. Für die zuständige Person entstehen daraus "
      + "Aufgaben — jede führt direkt zum Auftrag im Raum „Global“.",
    changes: [
      "Lädt der Kunde etwas hoch oder schreibt er dir, bekommst du eine Aufgabe („neue Unterlagen“ bzw. „Nachricht von …“) — je Tag eine, Weiteres steht als Kommentar darin.",
      "Pflichtenkalender: Trägst du Bundesstaat, Gründungstag und Rechtsform ein, entstehen die allgemein bekannten Termine der nächsten achtzehn Monate von selbst (US-Meldung 15. April; Delaware, Wyoming, Florida; Registered Agent). Für andere Staaten trägst du den Termin von Hand ein. Rund einen Monat und rund eine Woche vorher bekommt der Kunde eine Erinnerung und du eine Aufgabe.",
      "Monatlicher Durchgang (Banking, Kapital, VIP): Am Monatstag des Starts kommt die Aufgabe „monatlicher Durchgang — Firma“. Das Paket sagt ihn zu.",
      "Fehlen fünf Tage nach dem Start noch Unterlagen, bekommst du EINE Aufgabe zum Nachfassen. Der Kunde bekommt dazu keine automatische Mail.",
      "Was du an den Kunden schreibst (Etappe, nächster Schritt, sichtbare Notiz, Frist), prüft der Server gegen die Wortregeln: nichts garantieren, nicht beraten, nichts empfehlen, keine Frist in Tagen zusagen. Er sagt dir, welche Stelle er meint.",
      "Deine private Mailadresse und Nummer sieht der Kunde nie — er sieht deinen Namen und dein Bild.",
    ],
    howto: [
      "Aufgabe öffnen → der Link führt in den Raum „Global“ zum Auftrag.",
      "Nach dem Startgespräch: Stichtag setzen, Etappe und nächsten Schritt pflegen — der Kunde liest beides auf seiner Seite.",
      "Hat der Kunde seinen Link verloren: im Auftrag „Zugang senden“. Er kann ihn sich auf der Seite auch selbst mit seiner E-Mail-Adresse neu holen.",
      "Nach dem monatlichen Durchgang eine sichtbare Notiz hinterlassen („Durchgang 2026-10: …“) — dann steht er im Verlauf des Kunden.",
    ],
    link: { href: "/agent/aufgaben", label: "Aufgaben öffnen" },
  },
  {
    id: "2026-09-17-global-office-e188",
    date: "2026-09-17",
    category: "Neu",
    title: "FIAON Global bekommt einen eigenen Raum im Office — kommt mit dem Start von FIAON Global",
    summary:
      "Für die Aufträge von FIAON Global ist ein eigener Raum gebaut: „Global“ in der Leiste, direkt hinter „Firmen“. Er kommt mit dem "
      + "Start von FIAON Global und ist noch nicht freigeschaltet. Sehen wird ihn nur, wer für einen Global-Auftrag zuständig ist, "
      + "und die Vertriebsleitung — alle anderen merken davon nichts.",
    changes: [
      "Die Liste zeigt je Auftrag Stand, Etappe, Stichtag, nächsten Schritt, fehlende Unterlagen und die nächste Frist. Oben steht, wer bezahlt hat und noch kein Startgespräch hatte.",
      "Die Akte hat vier Reiter: Stand (Etappe setzen, nächster Schritt des Kunden, Stichtag), Gesellschaft & Pflichten (US-Gesellschaft eintragen, Pflichtenkalender führen), Dokumente (Unterlagen-Liste, Hochladen, Dokumentenraum), Verlauf (Notizen intern oder für den Kunden sichtbar).",
      "Was du für den Kunden sichtbar speicherst, steht sofort auf seiner Seite „Mein Auftrag“. Beim Schreiben liest das Werkzeug mit und warnt gelb bei Zusagen, Fristen oder Steuerversprechen.",
      "Rechts in der Akte: Kontakt, Firmendaten, USt-IdNr., Vertrag und Rechnung — und der Kasten „Was ich dem Kunden NICHT zusage“ mit den Sätzen aus dem Leitfaden.",
      "Geld wird dort nicht gebucht. Der Zahlungseingang läuft wie immer über die Zahlungsbuchung; mit ihm startet der Auftrag.",
    ],
    howto: [
      "Bis zum Start ändert sich für dich nichts: Neue Global-Aufträge kommen weiter als Aufgabe mit Mail.",
      "Nach dem Start (zuständige Person und Vertriebsleitung): Leiste → Global → Auftrag anklicken. Der Knopf „Rundgang“ unten rechts erklärt Liste und Akte Schritt für Schritt.",
      "Fragt ein Unternehmen bei dir nach der US-Struktur: Raum Firmen — dort liegen Leitfaden und Auftragslink.",
    ],
  },
  {
    id: "2026-09-17-global-bestellweg-e188",
    date: "2026-09-17",
    category: "Neu",
    title: "FIAON Global: Unternehmen bestellen direkt — du bekommst den Auftrag als Aufgabe, und mit dem Zahlungseingang startet er",
    summary:
      "Ein Unternehmen kann die US-Struktur (FIAON Global, 2.499 bis 35.999 € einmalig) jetzt direkt bestellen: Auftrag lesen, "
      + "unterschreiben, Vertrag und Rechnung per Mail, Überweisung. Die zuständige Person bekommt dazu eine Aufgabe mit Mail und "
      + "ist Betreuer des Kunden. Ist die Zahlung gebucht, kommt die Aufgabe „US-Struktur starten“ — und der Kunde bekommt eine "
      + "Mail mit deinem Namen: Er erwartet deinen Anruf.",
    changes: [
      "Neuer Auftrag: Aufgabe „FIAON Global: neuer Auftrag — Firma, Paket“ mit Ansprechpartner, Telefon, Betrag, Verwendungszweck und Link zur Zahlungsseite. Der Kunde steht unter „Meine Kunden“ als offene Bestellung.",
      "Zahlungseingang = Start: Aufgabe „FIAON Global: US-Struktur starten“ mit der Unterlagenliste (Reisepass, Adressnachweis, Gesellschafterliste oder Handelsregisterauszug, Wunschname in drei Varianten, Tätigkeitsbeschreibung) und dem Hinweis auf den Stichtag.",
      "Ein Global-Kunde bekommt KEINE Mails der Privatkundenlinie — keine Zahlungsdaten-Mail, keine Zahlungserinnerung, keine Rückhol-Mail, auch nicht von Hand aus der Akte. Der Versand sagt dir dann, warum. Er hat Vertrag, Rechnung und Zahlungsseite aus dem Bestellweg.",
      "FIAON Global ist ein Einmalpreis: kein Abo, keine Raten, kein Kundenbereich, kein Startgespräch des Onboarding-Teams — das Startgespräch führst du.",
      "Provision: wie bei jedem Abschluss nur mit dokumentiertem Gespräch vor der Zahlung; der Satz für Global steht in den Einstellungen der Geschäftsführung.",
    ],
    howto: [
      "Aufgabe „neuer Auftrag“: Kunden kurz anrufen, Eingang bestätigen, Fragen zur Überweisung klären — und das Gespräch in der Akte dokumentieren.",
      "Aufgabe „US-Struktur starten“: Startgespräch vereinbaren, dort den Stichtag für Gesellschaft und EIN festlegen und der Leitung nennen (sie trägt ihn im Chefbüro unter Vertrieb → Global-Aufträge ein; der Kunde bekommt ihn per Mail).",
      "Fremdkosten (Staatsgebühren, Registered Agent, Honorare von Steuerberater und Anwalt) nennst du dem Kunden VOR dem Start — sie sind nicht im Paketpreis.",
    ],
    link: { href: "/agent/aufgaben", label: "Aufgaben öffnen" },
  },
  {
    id: "2026-09-11-team-feedback-e184",
    date: "2026-09-11",
    category: "Verbessert",
    title: "Vier Punkte aus eurem Feedback: Erreichbarkeit in der Pipeline, Zustimmungs-Link per Mail/WhatsApp, Startgespräche gesammelt einladen, keine Mail-Wiederholungen",
    summary:
      "Die Arbeitsliste reiht jetzt nach dem Wunschfenster des Kunden (8–12, 12–15, 15–18, 18–20 Uhr) — wer laut Antrag "
      + "gerade erreichbar sein will, steht links zuerst. Der Zustimmungs-Link geht mit einem Klick per E-Mail oder WhatsApp raus "
      + "(vorher ging die Mail nie ab). Die Vertriebsleitung sieht im Onboarding alle Wartenden aller Mitarbeiter und lädt sie "
      + "gesammelt ein. Und keine Maschine im Haus versucht mehr, an eine unzustellbare Adresse zu senden — stattdessen bekommst du eine Aufgabe.",
    changes: [
      "Pipeline: Links steht zuerst, wer laut Antrag JETZT erreichbar sein will; „Flexibel“ oder keine Angabe zählt immer. Die Karte zeigt das Fenster („Erreichbar 18–20 Uhr“, „jetzt außerhalb“). Die Liste lädt alle zehn Minuten leise nach, damit der Wechsel um 12, 15 und 18 Uhr sichtbar wird.",
      "Akte → Vertragslücke: zwei Knöpfe — „Zustimmungs-Link per E-Mail senden“ und „Per WhatsApp“. Der Verlauf sagt ehrlich, ob die Mail rausging. Bestätigt der Kunde, stellt das Haus die erste Rechnung von selbst und schickt die Zahlungsdaten in deinem Namen.",
      "WhatsApp-Zahlungsdaten: Der Betrag kommt jetzt aus dem Paketkatalog; fehlen Zustimmungen, steht der Link dazu gleich mit in der Nachricht.",
      "Onboarding → Wartet auf Gespräch (Leitung): Filter „Kein Startgespräch gebucht“, Auswahl je Betreuer, Haken setzen, „Einladung an Auswahl“ oder „Alle offenen einladen“ — mit Vorschau, wer warum übersprungen wird (z. B. in den letzten 7 Tagen schon eingeladen). Jede Einladung steht in der Akte.",
      "Ratenerinnerung und Erstzahlungs-Erinnerung lassen Adressen aus, die hart zurückkamen (Rückläufer/Spam) — du bekommst dafür eine dringende Aufgabe „E-Mail unzustellbar — Adresse klären oder anrufen“. Mara holt eine nicht gesendete Antwort nach 15 Minuten, 2 Stunden und 24 Stunden nach, statt sie alle fünf Minuten neu zu schreiben; nach dem vierten Versuch bekommt der Betreuer eine Aufgabe.",
      "Der alte Tages-Nachschub, der jedem Mitarbeiter bis zu 800 C-Kunden in den privaten Vorrat schob, ist abgeschaltet. Kunden kommen über die Arbeitsliste (sechs Plätze nach Hitze) und die Sofortzuteilung.",
    ],
    howto: [
      "Pipeline wie gewohnt öffnen — links stehen die, die jetzt erreichbar sein wollen. Nennt ein Kunde am Telefon eine bessere Zeit, trag sie unter „Daten“ ein.",
      "Fehlt eine Zustimmung: Akte → Vertragslücke → „Per E-Mail“ oder „Per WhatsApp“ (WhatsApp öffnet den Chat mit fertigem Text, abschicken musst du selbst).",
      "Leitung: Onboarding → Kachel „Wartet auf Gespräch“ → Filter setzen → Haken → „Einladung an Auswahl“ → Vorschau lesen → „Jetzt senden“.",
      "Aufgabe „E-Mail unzustellbar“: Kunden anrufen, neue Adresse unter „Daten“ eintragen — dann laufen die Erinnerungen von selbst weiter.",
    ],
    link: { href: "/agent/kunden", label: "Pipeline öffnen" },
    important: true,
  },
  {
    id: "2026-09-11-bewerbungen",
    date: "2026-09-11",
    category: "Neu",
    title: "Bewerbungen haben eine Liste: Zuständig ist Florentine, Zusage und Absage gehen per Mail",
    summary:
      "Wer sich über fiaon.com/karriere bewirbt, landet jetzt als Auftrag bei Florentine Lombardi — mit Mail. Die Leitung sieht "
      + "alle Bewerbungen im Chefbüro unter Team → Bewerbungen (und unter /admin/team → „Bewerbungen“): Stand, Zuständige, Kunde "
      + "ja/nein mit Akte, Knöpfe für Zusage, Absage und die Einladung als Mitarbeiter. Vorher lagen zehn Bewerbungen unbeantwortet.",
    changes: [
      "Jede Bewerbung hat einen Stand: Neu · Im Gespräch · Zugesagt · Abgesagt · Zurückgezogen. Eigene Probeeinträge lassen sich als Test markieren und verschwinden aus der Arbeit.",
      "Beim Eingang entsteht ein Auftrag bei der zuständigen Person (Standard Florentine Lombardi, in der Liste änderbar) — sie bekommt die Mail „Neuer Auftrag für dich“ und sieht ihn unter Aufgaben → Aufträge.",
      "„Zusagen“ schickt die Mail „Wir möchten mit Ihnen arbeiten“ und öffnet danach die Mitarbeiter-Einladung mit den Daten aus der Bewerbung. „Absagen“ schickt eine freundliche Absage. Beide zeigen vorher die Vorschau.",
      "Website, Hilfe und Bestätigungstext sagen jetzt dasselbe: „Florentine Lombardi meldet sich persönlich bei Ihnen.“ Keine Frist mehr, die niemand einhält.",
      "Kunden, die aus ihrem Bereich auf „Jetzt bewerben“ klicken, finden Name, E-Mail, Telefon und Land vorbelegt — das stand seit dem 22.08. auf der Kachel und stimmte bis heute nicht.",
    ],
    howto: [
      "Leitung: Chefbüro → Team → Bewerbungen (oder /admin/team → Reiter „Bewerbungen“). Offene Bewerbungen stehen oben; „Übernehmen“ macht dich zuständig, „Übergeben an …“ gibt sie weiter.",
      "Erst anrufen und sprechen, dann entscheiden: „Zusagen“ oder „Absagen“ — die Vorschau zeigt die Mail, bevor sie rausgeht.",
      "Nach der Zusage: Einladung ausfüllen (Position, Vergütung) — sie schickt den Zugangslink. Die Bewerbung zeigt danach den neuen Mitarbeiter.",
      "Sagt ein Kunde am Telefon, er wolle mitarbeiten: auf fiaon.com/karriere verweisen — aus seinem Bereich ist die Bewerbung vorbelegt.",
    ],
    link: { href: "/chef/s/bewerbungen", label: "Bewerbungen öffnen" },
  },
  {
    id: "2026-09-09-telefon-bleibt-dran",
    date: "2026-09-09",
    category: "Behoben",
    title: "Telefon: Das Gespräch bleibt stehen, wenn du im Office die Seite wechselst",
    summary: "Hans-Jürgens Abbrüche „alle paar Minuten“ hatten eine Ursache: Das Telefon hing an der jeweiligen Seite. Wer während des Gesprächs die Akte öffnete, ins Menü tippte oder am Handy die Seite neu lud, legte damit auf. Jetzt hängt das Telefon an der ganzen App — du kannst im Gespräch überall hin.",
    changes: [
      "Seitenwechsel im Office (Pipeline → Akte, Menü, Aufgaben) beendet das Gespräch nicht mehr. Das Telefon-Fenster bleibt oben liegen.",
      "„Akte öffnen“ im Telefon öffnet die Akte im selben Tab — Gespräch und Akte bleiben zusammen. Strg/Cmd-Klick öffnet weiter einen neuen Tab.",
      "Am Handy: Der Bildschirm bleibt im Gespräch an, Pull-to-refresh (am oberen Rand nach unten ziehen) ist im Gespräch aus, und ein Neuladen fragt vorher nach.",
      "Reißt die Verbindung zu Twilio im Mobilfunk kurz ab, bleibt das Gespräch bis zu 30 Sekunden stehen und verbindet sich neu — mit Hinweis „Die Verbindung wackelt“ statt Abbruch.",
      "„Abmelden“ fragt nach, wenn gerade ein Gespräch läuft.",
    ],
    howto: [
      "Anrufen wie gewohnt. Während des Gesprächs kannst du die Akte öffnen, Notizen schreiben, ins Menü gehen — das Telefon läuft weiter.",
      "Bricht trotzdem etwas ab: Uhrzeit und Kunde in die WhatsApp-Gruppe — jeder Anruf hat jetzt ein Verbindungsprotokoll, das wir nachlesen können.",
    ],
    link: { href: "/agent/pipeline", label: "Pipeline öffnen" },
    important: true,
  },
  {
    id: "2026-09-09-feedback-pipeline-status",
    date: "2026-09-09",
    category: "Verbessert",
    title: "Euer Feedback: Links nur nie Angerufene, rechts alles Fällige, Startgespräch bleibt geführt, Support-Termin, Mails von Hand gehen immer raus",
    summary: "Florentines Punkte vom 08.09. sind umgesetzt: Die Pipeline trennt jetzt „noch nie kontaktiert“ (links) von „schon kontaktiert, wieder fällig“ (rechts). Ein geführtes Startgespräch springt nicht mehr zurück. Es gibt einen Support-Termin. Wer ablehnt, bekommt keine automatischen Zahlungserinnerungen mehr. Und die E-Mail-Sperre gilt nur noch für die Automatik, nicht für euch.",
    changes: [
      "Pipeline links „Neu für dich“: nur Menschen ohne jeden Kontaktversuch. Rechts „Wieder dran“: nicht erreicht und wieder fällig, Zusage nicht gehalten, Rückruf, Termin heute, Rate fällig, Wiedervorlage — mit Grund auf der Karte.",
      "„Nicht erreicht“ setzt die Wiedervorlage auf morgen — auch bei Ratenkunden. Niemand taucht zwei Minuten später wieder auf.",
      "Kundenakte → Überblick: Ein abgehaktes Startgespräch bleibt „Startgespräch geführt am …“. Ein Support-Termin ändert daran nichts.",
      "Neuer Termin-Typ „Support“ für Bestandskunden: Knopf in der Akte („Support-Termin buchen“), und der Kunde bucht ihn selbst über seinen Terminlink.",
      "Verlauf: „Erreicht — zahlt am 15.09.2026“ statt „zahlt am“ ohne Datum.",
      "„Erreicht — abgelehnt“ stoppt jetzt systemweit: keine automatischen Zahlungserinnerungen mehr, keine Werbung, Vermerk im Verlauf.",
      "E-Mails, die ihr von Hand schickt, gehen immer raus — die Tages-, Wochen- und Monatsdeckel bremsen nur die Automatik. Und die Automatik versucht eine gebremste Mail erst nach 20 Stunden wieder, statt jede Stunde „Fehlgeschlagen“ zu schreiben.",
      "Der Menüpunkt „Nicht erreicht“ ist weg — diese Menschen stehen rechts in der Pipeline, sobald sie fällig sind.",
      "Startgespräch: „Ansprüche prüfen“ heißt jetzt „Selbstauskunft“ und fragt nichts mehr ab. Der Kunde füllt sie selbst in seinem Bereich aus (Startseite, vor dem Startgespräch) — im Cockpit siehst du nur seine Antworten. Neue Fragen: Girokonto, frühere Pfändung, Kinder, Unterhalt in Euro, weitere Einkünfte, feste Ausgaben, Kredite/Finanzierung/Leasing.",
    ],
    howto: [
      "Pipeline öffnen: links zuerst anrufen, dann rechts. Die kleine Zeile über dem Namen sagt, warum jemand dort steht.",
      "Bestandskunde braucht Hilfe: Akte → Überblick → „Support-Termin buchen“.",
    ],
    link: { href: "/agent/pipeline", label: "Pipeline öffnen" },
    important: true,
  },
  {
    id: "2026-09-08-auszahlung-15",
    date: "2026-09-08",
    category: "Neu",
    title: "Auszahlung: ab dem 15. wird ausgebucht – jeder ist freigeschaltet, Vorgemerktes ist sichtbar",
    summary: "Justin: „Schalte die Auszahlung bei jedem frei, ab dem 15. des Monats wird ausgebucht.“ Die Regel „nur eine offene Anforderung“ ist weg. Alles Bestätigte geht ab dem 15. automatisch in die Auszahlung. Gehalt oder Zusagen mit Datum stehen als „Vorgemerkt“ im Wallet.",
    changes: [
      "Wallet → Auszahlung zeigt vier Kacheln: Verfügbar, Nächste Auszahlung, In Auszahlung, Vorgemerkt.",
      "Ab dem 15. jeden Monats stellt das System das bestätigte Guthaben aller Mitarbeiter mit IBAN in die Auszahlung – ohne Klick. Die Überweisung macht Justin danach.",
      "Anfordern geht jederzeit, auch wenn eine ältere Anforderung noch offen ist.",
      "„Vorgemerkt“: fest zugesagte Beträge (z. B. Gehalt) mit Freigabedatum. Am Tag der Freigabe werden sie bestätigt und gehen in den nächsten Lauf.",
    ],
    howto: [
      "Wallet → Auszahlung öffnen. Steht dort „keine IBAN“, einmal im Profil eintragen.",
      "Vorgemerktes steht mit Datum unter den Kacheln – du musst nichts tun.",
    ],
    link: { href: "/agent/wallet/auszahlung", label: "Wallet öffnen" },
    important: true,
  },
  {
    id: "2026-09-08-rate-in-der-liste",
    date: "2026-09-08",
    category: "Neu",
    title: "Kunden mit fälliger Rate stehen jetzt in deiner Arbeitsliste",
    summary: "Wer bezahlt hat und dessen nächste Rate fällig ist, war bisher in keiner Liste — bei niemandem. Ab sofort taucht er bei dir auf, direkt nach Zusagen, Terminen und Rückrufen.",
    changes: [
      "Bisher zog die Arbeitsliste nur Kunden der Stufen 1 bis 3. Wer schon bezahlt hat, steht auf Stufe 0 und fiel damit heraus — auch dann, wenn seine zweite Rate seit Wochen fällig war. Gemessen am 07.09.2026: 213 Kunden mit zusammen 16.943 € offener Rate standen in keiner einzigen Liste.",
      "Neu: Ein Kunde auf Stufe 0 kommt in deine Liste, sobald er eine offene Rate hat, deren Fälligkeit erreicht ist. Ohne offene Rate bleibt er draußen. Er landet immer bei seinem eigenen Betreuer, nie im Pool.",
      "Die Karte sagt „Rate fällig seit X Tagen“ und trägt die Stufe „Rate überfällig – zurückholen“. Der Leitfaden dazu ist der weiche Reaktivierungs-Leitfaden — kein Inkasso-Ton, das bleibt wie gehabt.",
      "Reihenfolge in den sechs Plätzen: Zusage und Termin zuerst, dann fällige Rückrufe, dann nach Frische — die Fälligkeit der Rate zählt wie ein neuer Antrag. Frisch fällige Raten stehen oben, denn die werden zu 18,6 % bezahlt — in Mahnstufe 5 nur noch zu 3,4 %.",
      "Die sechs Plätze bleiben sechs. Diese Kunden zählen mit, sie kommen nicht obendrauf.",
    ],
    howto: [
      "Nichts zu tun. Die Kunden erscheinen von selbst in „Neu für dich“ und „Wieder dran“.",
      "Am Telefon: Es ist ein zahlender Kunde, kein Schuldner. Der Reaktivierungs-Leitfaden steht wie immer auf der Karte.",
      "Holst du eine überfällige Rate zurück, gehören dir 50 % davon (Reaktivierungsbonus, unverändert).",
    ],
    important: true,
  },
  {
    id: "2026-09-07-heisse-leads-zuerst",
    date: "2026-09-07",
    category: "Verbessert",
    title: "Pipeline: Die heißesten Menschen zuerst — Zusage, Termin, Rückruf, dann der frischeste Antrag",
    summary: "Justin: „Gebt den Mitarbeitern die frischesten, heißesten Leads zuerst.“ Die feste Quote 2+2+2 je Stufe ist weg. „Neu für dich“ zeigt die sechs heißesten Menschen über alle Stufen, und neue Anträge gehen an die, die gerade Dienst haben und am besten abschließen.",
    changes: [
      "Reihenfolge in „Neu für dich“ und „Wieder dran“: 1. Zusage fällig oder Termin heute, 2. Rückruf fällig, 3. der jüngste Antrag oder die jüngste Zahlungsmeldung — am selben Tag zuerst, wer noch keinen Anruf hatte. Leads ohne Antrag kommen erst, wenn nichts Heißes mehr da ist.",
      "Über dem Namen steht jetzt, warum der Mensch oben steht: „Antrag vor 12 Min · noch ohne Anruf“, „Zahlung gemeldet vor 2 Std“, „Zusage fällig“.",
      "Der Pool gibt in derselben Reihenfolge nach — vorher bekamen Stufe A und B die ältesten zuerst.",
      "Neue Anträge gehen an die, die gerade Dienst haben (deine Zeiten im Profil), verteilt nach Abschlussquote der letzten 60 Tage — nicht mehr an den mit den wenigsten Kunden.",
      "Kunden ohne Mandat bei gesperrten Konten gehen sofort an den Nächsten — niemand wartet drei Wochen.",
    ],
    howto: [
      "Pipeline öffnen, oben anfangen. Die kleine Zeile über dem Namen sagt dir, wie heiß er ist.",
      "Zeiten pflegen: Wer keine Dienstzeit hinterlegt hat, bekommt keine neuen Anträge.",
    ],
    link: { href: "/agent/pipeline", label: "Pipeline öffnen" },
    important: true,
  },
  {
    id: "2026-09-07-schulung-freigabe",
    date: "2026-09-07",
    category: "Neu",
    title: "Schulung mit Freigabe: Neue starten erst, wenn die Schulungsleitung das Okay gibt",
    summary: "Aus der Besprechung vom 06.09.: Diana übernimmt die Schulung. Neue Mitarbeiter sehen in der Schulungszeit ein Band im Office und bekommen keine Kunden aus dem Pool — bis Diana oder die Leitung sie freigibt.",
    changes: [
      "Wer in Schulung ist, sieht oben „Schulung läuft“ und bekommt keinen Nachschub. Academy, Prüfung und Rundgänge gehen wie gewohnt.",
      "Diana (Schulungsleitung) und die Vertriebsleitung sehen unter Academy → Schulung den Abschnitt „Schulung und Freigabe“ mit Prüfungsstand und dem Knopf „Freigeben“.",
      "Freigeben heißt: ab sofort eigenständig, Pool-Nachschub an. Steht im Verlauf des Mitarbeiters.",
    ],
    howto: [
      "Schulungsleitung: Academy → Schulung → „Schulung und Freigabe“ → Freigeben.",
      "Neue: Academy durcharbeiten, Prüfung ablegen, dann bei Diana melden.",
    ],
    link: { href: "/agent/schulung", label: "Schulung öffnen" },
    important: false,
  },
  {
    id: "2026-09-07-feedback-daniel-florentine",
    date: "2026-09-07",
    category: "Verbessert",
    title: "Euer Feedback vom Wochenende: Inbox weg, Aufträge je Kunde gebündelt, Dokumente werden beim Upload geprüft, nur noch DE/AT/CH-Anträge",
    summary: "Daniels fünf Punkte und Florentines Fälle sind umgesetzt: Doppelte Bestellungen lassen sich jetzt entfernen, die Inbox ist aus dem Menü, Mara bündelt Mails eines Kunden in einem Auftrag, Kunden sehen sofort, wenn ein Dokument unvollständig ist, und Anträge gehen nur noch mit Nummern aus Deutschland, Österreich und der Schweiz.",
    changes: [
      "Doppelte oder falsche Bestellung entfernen: Die Sperre „hängt eine gebuchte Provision“ greift nur noch bei echten Verkaufsprovisionen. Eine Onboarding-Provision wandert beim Entfernen zur bezahlten Bestellung desselben Kunden. Wasana Unglaubes High-End-Bestellung ist archiviert, die 99,99-€-Erinnerungen enden.",
      "Inbox: Der Menüpunkt ist weg; die alte Adresse führt auf den Schreibtisch. Eingehendes wohnt in Tickets und Aufgaben.",
      "Aufträge: Schickt ein Kunde fünf Mails, gibt es EINEN Auftrag — die weiteren Mails hängen sich als Beiträge daran. Erledigt und neue Mail? Derselbe Auftrag öffnet sich wieder.",
      "Dokumente: Beim Upload prüft das System jetzt Vorder- und Rückseite des Personalausweises („Dokument nicht vollständig. Bitte laden Sie auch die Rückseite hoch.“), und bei SCHUFA-, KSV- und CRIF-Auskünften, ob alle Seiten in der Datei sind (Seitenzählung). Der Kunde sieht den Hinweis sofort und dauerhaft unter „Unterlagen“; ihr seht ihn in der Akte unter Dokumente.",
      "Anträge: Nur noch Vorwahlen +49, +43, +41. Eine fremde Nummer bekommt den Hinweis, dass aktuell kein Antrag möglich ist — im Formular und auf dem Server.",
    ],
    howto: [
      "Bestellung entfernen: Chefbüro → Bestellungen → auswählen → „1 Bestellung entfernen“ eintippen.",
      "Aufträge: Beiträge unter dem Auftrag lesen — dort steht jede weitere Mail des Kunden.",
      "Dokumente: Akte → Dokumente zeigt die Prüfzeile; der Kunde hat denselben Hinweis in seinem Bereich.",
    ],
    link: { href: "/agent/aufgaben", label: "Aufträge öffnen" },
    important: false,
  },
  {
    id: "2026-09-07-pipeline-kuendigung-strecke",
    date: "2026-09-07",
    category: "Neu",
    title: "Pipeline in zwei Spalten, Kündigung in deiner Hand, jede Aufgabe mit Strecke",
    summary: "Die Pipeline zeigt links neue Menschen und rechts „Wieder dran“ (nicht erreicht, Rückruf, Termin heute). Kündigungen setzt du im Reiter „Antrag“ selbst durch oder nimmst sie im Gespräch zurück. Und jeder Auftrag sagt dir jetzt Schritt für Schritt, was zu tun ist.",
    changes: [
      "Pipeline: unter der Fokus-Karte zwei Reihen — „Neu für dich“ (Pool) und „Wieder dran“ (nicht erreicht und heute fällig, Rückruf vereinbart, Termin heute). Schließt du einen ab, rückt der nächste nach.",
      "Akte → Reiter „Antrag“: „Kündigung durchsetzen“ (keine Zahlungsmails mehr, Bestätigung geht raus, letzte Rate bleibt fällig; Kulanz-Haken = sofort Schluss) und „Kündigung zurücknehmen“ (Raten zurück, Konto läuft). Alles im Verlauf, der Kunde sieht es in seinem Bereich.",
      "Aufgaben → Aufträge: jede Karte trägt die Strecke — was öffnen, was tun, wo das Ergebnis hin. Letzter Schritt immer: Rückfrage stellen, Justin antwortet im Auftrag.",
      "Der Menüpunkt „Nicht erreicht“ bleibt als große Liste; die Pipeline zeigt rechts nur die, die heute wieder dran sind.",
    ],
    howto: [
      "Pipeline öffnen — links und rechts antippen wie gewohnt; die Karte rechts sagt dir, warum sie dort liegt.",
      "Kündigung: Akte → Antrag → Knopf drücken → den Satz des Kunden eintragen → bestätigen.",
      "Auftrag: Strecke von oben nach unten abarbeiten, Ergebnis eintragen. Geht es nicht: „Rückfrage“.",
    ],
    link: { href: "/agent/pipeline", label: "Pipeline öffnen" },
    important: true,
  },
  {
    id: "2026-09-07-nicht-erreicht",
    date: "2026-09-07",
    category: "Geändert",
    title: "„Nicht erreicht“ hat jetzt eine eigene Seite — die Pipeline bleibt frisch",
    summary: "Bisher kamen Menschen, die du nicht erreicht hast, am nächsten Tag wieder in die Pipeline — dieselben fünfzig jeden Morgen. Ab jetzt verschwinden sie aus der Pipeline und stehen unter „Nicht erreicht“ im Menü, mit Versuchen und Wiedervorlage.",
    changes: [
      "Klick auf „nicht erreicht“ nimmt den Menschen aus der Pipeline; die Liste zieht frischen Nachschub aus dem Pool.",
      "Neuer Menüpunkt „Nicht erreicht“ (unter Pipeline): alle nicht erreichten Menschen, sortierbar, mit Zahl der Versuche.",
      "Erreichst du jemanden — egal mit welchem Ergebnis — ist der Zähler zurück auf null und er steht wieder normal in der Pipeline.",
      "Unverändert: ab dem sechsten Fehlversuch geht die Terminlink-Mail von selbst raus, ab dem neunten ruht der Mensch.",
    ],
    howto: [
      "Menü → „Nicht erreicht“ öffnen. Die Liste ist derselbe Raum wie „Kunden“, nur mit gesetztem Filter.",
      "Anrufen wie gewohnt, Ergebnis eintragen. Zu einer anderen Tageszeit lohnt sich die Liste am meisten.",
    ],
    link: { href: "/agent/kunden?filter=nicht_erreicht", label: "Nicht erreicht öffnen" },
    important: true,
  },
  {
    id: "2026-09-07-kundenbereich-akte",
    date: "2026-09-07",
    category: "Neu",
    title: "Der Kundenbereich in deiner Akte, Ansprüche im Startgespräch, Portal ansehen für Betreuer",
    summary: "Kunden haben seit dem Wochenende den neuen Bereich „Mein FIAON“ mit Weg, Briefen, Anträgen und Anspruchs-Check. Jetzt siehst du in der Akte, was dein Kunde dort sieht, prüfst die Ansprüche gleich im Startgespräch mit ihm — und öffnest das Portal deiner eigenen Kunden selbst.",
    changes: [
      "Akte → Reiter „Überblick“: die Karte „Mein FIAON“ zeigt den Weg des Kunden (Schritt x von 11), seine Vorgänge, Ansprüche, Vollmacht und den letzten Monatsbericht — genau das, was er auf seinem Bildschirm hat.",
      "Auf dieser Karte liegt der Knopf „Girokonto eröffnet“. Sagt dir der Kunde im Gespräch, dass sein Konto bei der Partnerbank steht, trägst du es mit Datum ein; er sieht den Schritt sofort in seinem Weg. Die 10 € Kontoprovision entstehen davon NICHT — die kommen weiter nur mit der Bestätigung des Partners.",
      "Startgespräch → neuer Schritt „Ansprüche prüfen“ vor dem Abschluss: zehn Fragen zu Konto, Einkommen und Verträgen, eine nach der anderen; jede Antwort ist sofort gespeichert. Danach steht in der Akte und beim Kunden dieselbe Liste dessen, was er beantragen kann.",
      "„Portal ansehen“ in der Akte geht jetzt auch für Betreuer bei den eigenen Kunden (bisher nur Leitung). Nur lesen, 30 Minuten, der Kunde sieht den Eintrag in seinem Verlauf. Fremde Kunden bleiben zu.",
      "Aufträge aus dem Kundenbereich (Brief lesen, Antrag versenden, Bescheid prüfen, Frist) tragen jetzt den Knopf „Vorgang öffnen“ neben „Kunde öffnen“ — dort quittierst du Versand, Ergebnis und Nachfrage.",
      "Kunden können in „Mein FIAON“ unter Mehr → Passwort ihr Passwort festlegen oder ändern. Wer noch keins hat, meldet sich mit dem Anmelde-Link per E-Mail an.",
    ],
    howto: [
      "Kunde in der Akte öffnen → Reiter „Überblick“ → Karte „Mein FIAON“. Sie lädt von selbst.",
      "Girokonto: Knopf „Girokonto eröffnet“ → Datum wählen (Standard heute) → Eintragen. Steht es schon, sagt dir die Karte, wer es gemeldet hat.",
      "Ansprüche: im Startgespräch den Schritt „Ansprüche prüfen“ aufklappen, Frage vorlesen, Antwort antippen. Was schon im Antrag steht, nur bestätigen lassen. Am Ende die Liste vorlesen: „Das können Sie beantragen. Über den Betrag entscheidet die Stelle.“",
      "Portal ansehen: Akte → Reiter „Antrag“ → „Portal ansehen als …“ → neuer Tab. Beenden über die blaue Leiste oben. (Die Kopfzeile ganz oben hat denselben Knopf, die sieht aber nur die Leitung.)",
    ],
    link: { href: "/agent/kundenbereich-neu", label: "Was neu ist — die Übersicht" },
    important: true,
  },
  {
    id: "2026-09-04-mara-auftraege",
    date: "2026-09-04",
    category: "Neu",
    title: "Mara gibt dir Aufträge — mit Frist und Mail",
    summary: "Mara, unsere Mail-Assistentin, beantwortet Kundenmails selbst. Wenn ein Mensch etwas tun muss (Rückruf, Unterlagen prüfen, frühere Kündigung nachsehen), legt sie dir jetzt einen echten Auftrag an — mit Titel, Frist und einer Mail an dich. Kunden bekommen die Rechnung als PDF gleich mit.",
    changes: [
      "Neue Aufträge von Mara stehen unter Aufgaben → Aufträge, Bereich „Mara · Postfach“, mit Frist und dem Grund in ihren Worten. Bei jedem neuen Auftrag bekommst du die Mail „Neuer Auftrag für dich“.",
      "Mara antwortet Kunden in Zahlungsfragen jetzt selbst und hängt die Rechnung als PDF an — auch für Monatsraten. Beschwerden, Kündigungen, Bestreiten, Anwaltsdrohungen und Rückrufwünsche gehen nie automatisch raus; die prüft ein Mensch im Chefbüro.",
      "Schickt ein Kunde Dateien mit (Belege, Ausweis), bestätigt Mara den Eingang und legt dir den Auftrag an, die Datei zu prüfen — die Datei liegt im Postfach des Chefbüros.",
      "Kündigt ein Kunde, gilt weiter: die gestellte Rate bleibt offen, mit ihrer Zahlung endet der Vertrag. Alles, was Mara tut, steht im Verlauf der Kundenakte.",
    ],
    howto: [
      "Aufgaben → Reiter „Aufträge“ öffnen. Aufträge von Mara erkennst du am Bereich „Mara · Postfach“.",
      "Auftrag annehmen, erledigen, Ergebnis eintragen (mindestens ein Satz) — genau wie bei Aufträgen von Justin.",
      "Ist etwas unklar, stell im Auftrag eine Rückfrage — sie landet im Chefbüro.",
    ],
    link: { href: "/agent/aufgaben", label: "Aufträge öffnen" },
    important: true,
  },
  {
    id: "2026-08-30-fiaon-copilot",
    date: "2026-08-30",
    category: "Neu",
    title: "Der FIAON Copilot: dein KI-Assistent, der Aufträge erledigt",
    summary: "Neuer Raum „Copilot“ in der Leiste: Du sagst in normalem Deutsch, was passieren soll — er sucht Kunden, liest Akten, schreibt Notizen und bereitet Mails, Termine, Bestellungen und Sperren so vor, dass du nur noch bestätigen musst.",
    changes: [
      "Neuer Raum /agent/assistent („Copilot“ in der Leiste, Gruppe Arbeit): ein Eingabefeld, dahinter eine 3D-Bühne, die mitarbeitet — sie pulsiert beim Denken und beschleunigt beim Ausführen.",
      "Der Copilot handelt AUSSCHLIESSLICH über die Wege, die du auch von Hand hättest — mit deiner Anmeldung und deiner Rolle. Er hat keinen einzigen Knopf mehr als du.",
      "Alles mit Folgen (E-Mail, Termin, Bonitätsauskunft, Paket, Konto-Sperre, Einmal-Passwort) erscheint als Bestätigungskarte — bei Mails mit ECHTER Vorschau. Ausgeführt wird erst nach deinem Klick; nach 15 Minuten verfällt die Vorbereitung.",
      "Deine Sitzungen bleiben gespeichert (links), du kannst sie umbenennen und archivieren. Eine Akte anheften erspart dir jedes „bei Kunde X“ — alle Folgeaufträge beziehen sich auf diesen Menschen.",
      "Harte Grenzen im Code: keine Löschungen, keine Zahlungs- oder Ratenbuchungen, höchstens 5 Kunden je Auftrag, Wortverbote in Kundentexten (Beratung, Garantie, Score-Versprechen) blockt der Server.",
      "Jede ausgeführte Aktion steht als „KI-Assistent im Auftrag von <dir>“ im Verlauf der Kundenakte.",
    ],
    howto: [
      "Leiste → „Copilot“ öffnen (oder /agent/assistent).",
      "Auftrag in ganzen Sätzen tippen, z. B. „Fasse den Kunden Michael zusammen“ oder „Sende ihm die Zahlungsdaten“. Enter sendet.",
      "Bei Karten mit „Ausführen“-Knopf: erst die Zusammenfassung (und die Mail-Vorschau) lesen, dann bestätigen — oder abbrechen.",
      "Oben rechts eine Akte anheften, wenn du länger an einem Kunden arbeitest.",
    ],
    link: { href: "/agent/assistent", label: "Copilot öffnen" },
    important: true,
  },
  {
    id: "2026-08-27-konto-sperren-freischalten",
    date: "2026-08-27",
    category: "Neu",
    title: "Du entscheidest über den Zugang: Konto sperren / freischalten",
    summary: "Der Zahlungsstatus sperrt den Kunden-Login nicht mehr — gesperrt wird nur noch von Hand, mit deinem neuen Knopf in der Akte. 145 Kunden mit Passwort waren dadurch ausgesperrt und kommen jetzt rein.",
    changes: [
      "In der Akte gibt es jetzt „Konto sperren“ (rot, fragt nach dem Grund — er steht danach im Verlauf) und „Konto freischalten“ (grün). Das wirkt auf alle Bestellungen des Kunden.",
      "Das alte Zahlungs-Tor am Login ist weg: 86-mal in 30 Tagen wurde „Deine Zahlung ist noch nicht eingegangen“ angezeigt — oft bei Kunden, deren Überweisung nur noch nicht verbucht war. Wer sein Passwort kennt, sieht jetzt sein Konto mit seinem Zahlungsstand.",
      "Ein gesperrter Kunde sieht beim Anmelden „Dein Konto ist gesperrt“ mit Support-Hinweis — an der Produktion durchgespielt: eingelassen → gesperrt → freigeschaltet → wieder eingelassen.",
    ],
    howto: [
      "Akte öffnen → unten bei den Werkzeugen: „Konto sperren“ bzw. „Konto freischalten“.",
      "Beim Sperren kurz den Grund eintippen — ohne Grund wird nicht gesperrt.",
    ],
    important: true,
  },
  {
    id: "2026-08-27-euer-feedback-19-punkte",
    date: "2026-08-27",
    category: "Behoben",
    title: "Euer Feedback vom 27.08. — 19 Punkte, an einem Tag umgesetzt",
    summary: "Startgespräch-Kreislauf beendet, Terminart bleibt wie gewählt, Absagen mailen den Kunden, Vorwahlen repariert, Suche im Geld-Bereich, Bonitätsauskunft aus der Akte, Gesprächsübersicht — und die Leitfäden sind jetzt vier Gespräche.",
    changes: [
      "Startgespräch-Kreislauf beendet: In der Akte gibt es „Startgespräch geführt ✓“ — ein Klick hält das Telefonat fest und schaltet das Konto voll frei. Der Kunde sieht die Buchungs-Tafel danach nie wieder. (Cockpit-Abschluss wirkt wie bisher.)",
      "Kalender: Ein als „Onboarding“ angelegter Termin BLEIBT Onboarding — die Umdeutung in Vertrieb ist behoben. Und der Klick auf einen Termin führt in den richtigen Raum: Onboarding ins Cockpit, Zahlung ins Forderungsmanagement, Vertrieb in die Akte.",
      "Sagst du einen Termin ab, bekommt der Kunde jetzt automatisch eine Mail — mit Datum des abgesagten Termins und einem Link für eine neue Zeit. (Die Brevo-Vorlage legt die Leitung an; das Ereignis feuert bereits.)",
      "69 Kunden aus AT/CH hatten die deutsche Vorwahl an ihrer Handynummer — deshalb schlugen Anrufe fehl (u. a. Julia Rogel, Marija Dodos). Alle repariert; der Wählweg erkennt den Widerspruch jetzt selbst.",
      "„Kunde existiert nicht“ beim Notiz-Speichern ist behoben: Dokumentieren darf jetzt jeder, der den Kunden rechtmäßig bearbeitet (Onboarding, Forderungsmanagement, Leitung, Pool) — nicht nur der Betreuer.",
      "Unzugewiesene Kunden sind Pool: Die falsche Sperre „wird von jemand anderem betreut“ bei Kunden OHNE Betreuer ist weg. Betreuer-Anzeige ist jetzt überall dieselbe (Management = Telefon).",
      "Geld-Bereich im Management hat eine Suche (Name, Referenz, Betreuer).",
      "Bonitätsauskunft direkt aus der Akte bestellen: Knopf „Bonitätsauskunft bestellen“ — der Kunde muss nur noch überweisen. Danach „Zahlungsdaten senden“.",
      "Neue „Gesprächsübersicht“ in der Akte: Stand, Zahlungen, Unterlagen, Karte, nächster Termin und letzte Einträge auf einen Blick — ein Klick, bevor du wählst.",
      "Ratenanzeige repariert: „0 von 2“ trotz bezahltem Paket (z. B. Dirk Ladewig) ist behoben — die Startzahlung zählt jetzt immer, sobald das Paket bankbestätigt bezahlt ist.",
      "Dokument-Upload aus der Akte landet jetzt sicher beim RICHTIGEN Kunden (vorher konnte eine offene Als-Kunde-Sitzung den Upload umleiten). WhatsApp-Fotos (JPG/PNG) werden automatisch zu PDF.",
      "„Angaben im Antrag fehlen“, obwohl unter Daten alles steht: dritte und letzte Quelle dieses Fehlers abgedichtet (Karten-Tor liest jetzt auch die Person).",
      "Mitarbeiter- und Kundenansicht sagen zur Karte jetzt DASSELBE — die Kachel im Kundenportal liest denselben Stand wie deine Akte.",
      "Kundenportal hat einen Termine-Bereich: Der Kunde sieht seine Termine, kann absagen und selbst eine neue Zeit wählen — die Gesprächsart bestimmt sein Zustand, nie wieder ein erledigtes Startgespräch.",
      "Die verpassten Wochenend-Termine von Hans-Jürgen und Diana (21.–24.08., Plattform-Umbau) sind neutralisiert — sie gelten nicht als versäumt.",
      "Akademie: Provisionsauszahlung heißt jetzt überall richtig „alle zwei Wochen“ (stand fälschlich monatlich).",
      "Leitfäden neu geordnet: VIER Gespräche (Vertrieb mit Antrag, Vertrieb Lead, Onboarding, Collections) mit Situationen darunter — inklusive zwei neuer Leitfäden für Startgespräch und überfällige Rate. Die Frage ist nur noch: Welches Gespräch führe ich gerade?",
      "Demo-Rundgang: Das Erklärfenster weicht jetzt zur Seite aus, statt den erklärten Bereich zu verdecken.",
    ],
    howto: [
      "Startgespräch am Telefon geführt, ohne Termin? Akte öffnen → „Startgespräch geführt ✓“ — fertig, Konto ist frei.",
      "Onboarding-Termin im Kalender? Draufklicken — du landest direkt im Cockpit beim richtigen Kunden.",
      "Kunde will die Auskunft? Akte → „Bonitätsauskunft bestellen“ → „Zahlungsdaten senden“. Er überweist, die Zentrale bucht.",
      "Vor jedem Anruf: „Gesprächsübersicht“ in der Akte — alles Wichtige auf einen Blick.",
    ],
    link: { href: "/agent/academy/leitfaeden", label: "Die vier Gespräche ansehen" },
    important: true,
  },
  {
    id: "2026-08-22-auftraege-der-leitung",
    date: "2026-08-22",
    category: "Neu",
    title: "Aufträge von Justin — unter Aufgaben → Aufträge",
    summary:
      "Justin kann dir Aufgaben aus seiner Liste übergeben. Sie stehen unter „Aufgaben“ im neuen Reiter „Aufträge“. "
      + "Du nimmst an, stellst Rückfragen, meldest ein Ergebnis oder gibst den Auftrag begründet zurück — alles in einer Zeitleiste, die Justin auch sieht.",
    changes: [
      "AUFGABEN → AUFTRÄGE: Neuer Reiter. Ein neuer Auftrag ist orange („Neu — bitte annehmen“), in Arbeit blau, wartend auf Justins Antwort braun, erledigt grün.",
      "RÜCKFRAGE: „Rückfrage an Justin“ schickt deine Frage sofort zu ihm; der Auftrag wartet, bis er antwortet. Seine Antwort steht dann in der Zeitleiste.",
      "ERGEBNIS: „Ergebnis melden“ verlangt einen kurzen Text — Justin liest das Ergebnis, nicht den Haken.",
      "ZURÜCKGEBEN: Wenn du den Auftrag nicht übernehmen kannst, gib ihn mit Begründung zurück. Er liegt dann wieder bei Justin.",
      "ZÄHLER: Offene Aufträge zählen in der Zahl am Menüpunkt „Aufgaben“ mit.",
    ],
    howto: [
      "Aufgaben → Reiter „Aufträge“ → Auftrag lesen → „Annehmen“.",
      "Unklar? „Rückfrage an Justin“ → Frage schreiben → senden. Fertig? „Ergebnis melden“ → was herausgekommen ist → „Als erledigt melden“.",
    ],
    link: { href: "/agent/aufgaben", label: "Zu den Aufgaben" },
    important: true,
  },
  {
    id: "2026-08-22-leitung-provision-scheibe-4",
    date: "2026-08-22",
    category: "Neu",
    title: "Leitung setzt den Provisionsanspruch · Kunde bearbeiten · Academy in Weiß",
    summary:
      "Die Vertriebsleitung kann den Provisionsanspruch mit Begründung setzen, Paket und Betrag vor der Zahlung ändern, "
      + "Land und Geburtsdatum pflegen. Agenten bearbeiten Stammdaten direkt in der Karte. Academy und Schulung sind jetzt weiß und im Menü.",
    changes: [
      "VERTRIEBSLEITUNG — PROVISION (E-027): In der Akte unter „Verwaltung“ → „Provision & Betreuer“: Mitarbeiter wählen, in einem Satz begründen, setzen. Bereits gebuchte, noch nicht ausgezahlte Provisionen anderer werden storniert und neu gebucht. Nicht mehr möglich, sobald etwas angefordert oder ausgezahlt ist — dann der Vorgesetzte.",
      "VERTRIEBSLEITUNG — PAKET: Unter „Stammdaten“ das Paket der offenen Bestellung ändern; der Betrag kommt aus dem Katalog. Danach die Zahlungsdaten neu senden. Nach der Zahlung nicht mehr (Vorgesetzter).",
      "VERTRIEBSLEITUNG — STAMMDATEN: Land und Geburtsdatum sind jetzt änderbar und werden wirklich gespeichert.",
      "VERTRIEB — KUNDE BEARBEITEN: In der Karte unter „Details“ → „Stammdaten“ → „Kunde bearbeiten“: Name, Telefon, Adresse. Jede Änderung steht mit altem und neuem Wert in der Akte.",
      "LEITUNG AM HANDY: Die Kundentabelle zeigt sich unter Tablet-Breite als Karten — Anrufen und Akte direkt.",
      "ACADEMY & SCHULUNG: weiß, im Portal-Menü, mit Telefon und Rücksprung. Navigation mit eigenen Marken statt Fremd-Icons.",
    ],
    howto: [
      "Provision korrigieren: Kunde öffnen → Verwaltung → Provision & Betreuer → Mitarbeiter + Begründung → „Provisionsanspruch setzen“.",
      "Paket korrigieren: Kunde öffnen → Stammdaten → „Paket der offenen Bestellung“ → dann „Zahlungsdaten erneut schicken“.",
    ],
    link: { href: "/agent/vertrieb", label: "Zum Vertrieb" },
    important: true,
  },
  {
    id: "2026-08-22-antrag-website",
    date: "2026-08-22",
    category: "Geändert",
    title: "Neue Website, neuer Antrag: Sie-Form, fünf Schritte, ehrliche Prüfung",
    summary:
      "fiaon.com ist neu (Startseite, Investoren, Presse, Partner, Karriere, Datenraum). Der Antrag siezt, zeigt fünf "
      + "benannte Schritte und eine Prüfung mit nachvollziehbaren Teilschritten.",
    changes: [
      "ANTRAG: Kunden werden gesiezt (E-002). Fünf Schritte: Daten · Finanzen · Karte · Vertrag · Zugang. Die Bonitätsprüfung zeigt, was gerade geprüft wird (Identität, Anschrift, Auskunftei je Land, Einkommen, Haushalt, Rahmen, Freigabe).",
      "WEBSITE: Startseite erklärt die drei Schichten Einsicht · Aktion · Zugang. Neue Seiten: /karriere (Kunden können sich als Mitarbeiter bewerben — seit dem 11.09.2026 landen Bewerbungen als Auftrag bei Florentine Lombardi, Liste im Chefbüro unter Team → Bewerbungen), /partner, /presse, /investoren, /datenraum.",
      "PREISE: Die Startseite liest die Preise aus derselben Quelle wie das Portal (shared/fiaon-pakete.ts) — keine abweichenden Zahlen mehr zwischen Website und Akte.",
    ],
    howto: [
      "Fragt ein Kunde nach „Schritt 7 von 10“: Das gibt es nicht mehr. Er sieht „Schritt 3 von 5“ — die Prüfung gehört zu Schritt 3.",
      "Sagt ein Kunde, er wolle für FIAON arbeiten: auf fiaon.com/karriere verweisen — aus seinem Bereich ist die Bewerbung schon vorbelegt.",
    ],
    link: { href: "https://www.fiaon.com/", label: "Die neue Website" },
  },
  {
    id: "2026-08-22-kundenweg-neu",
    date: "2026-08-22",
    category: "Neu",
    title: "Der Kunde bleibt eingeloggt, bekommt Erinnerungen, sieht seine Finanzen",
    summary:
      "Viel Neues auf der Kundenseite, das sich auf deine Gespräche auswirkt: E-Mail zuerst im Antrag, "
      + "Erinnerungskette nach Abbruch, Kontoauszug-Analyse, Frage nach Rate 12, Kartenstatus.",
    changes: [
      "E-MAIL ZUERST: Im Antrag ist die E-Mail jetzt das erste Feld. Wer abbricht, bekommt eine Erinnerungskette (10 Minuten, dann 16:30 und 19:00 Uhr, am Folgetag 07:30, 15:00, 16:30, 19:00) mit einem Link genau an die abgebrochene Stelle.",
      "KONTOAUSZUG-ANALYSE: Lädt ein Kunde seinen Kontoauszug hoch, wertet FIAON ihn in Minuten aus — Einnahmen, Ausgaben, Fixkosten, Dispo, Rücklastschriften, Warnungen. Der Kunde sieht das unter „Ihre Finanzen“; in der Akte steht ein Eintrag mit den Kernzahlen.",
      "RATE 12: Nach der zwölften Rate wird der Kunde gefragt, ob er bleibt. Ohne Ja endet das Abo — es entsteht keine 13. Rate, es wird nichts gemahnt.",
      "LASTSCHRIFT: Kunden können nach der ersten Zahlung eine SEPA-Lastschrift einrichten. Das Forderungsmanagement sieht an der Karte, ob ein Mandat aktiv ist und ob ein Einzug geplatzt ist.",
      "KARTENSTATUS: „Wo ist meine Karte?“ ist beantwortbar — der Stand steht in der Lage des Kunden (Vertriebsleitung pflegt ihn).",
      "EINGELOGGT BLEIBEN: Kunden bleiben 30 Tage angemeldet und sehen „Mein Bereich“ in der Kopfzeile der Website.",
    ],
    howto: [
      "Fragt ein Kunde nach seiner Auswertung: Unter „Ihre Finanzen“ im Kundenbereich — ein PDF aus dem Online-Banking, kein Foto.",
      "Fragt ein Kunde, warum er viele Mails bekommt: Die Erinnerungskette endet, sobald er weitermacht oder bezahlt.",
      "Rate 12 erreicht? Der Kunde entscheidet selbst im Bereich unter „Abo & Zahlungen“. Bitte nicht von Hand verlängern.",
    ],
    link: { href: "/agent/kunden", label: "Zur Kundenliste" },
    important: true,
  },
  {
    id: "2026-08-22-agentenportal-umbau",
    date: "2026-08-22",
    category: "Verbessert",
    title: "Agentenportal: Wartende, Bestandswache, Anliegen, ein Ergebnis je Anruf",
    summary:
      "Vier Abteilungen wurden im Code durchleuchtet und umgebaut — weniger Stellen, an denen dasselbe schiefgehen kann.",
    changes: [
      "ONBOARDING — REITER „WARTENDE“: Bezahlte Kunden ohne Startgespräch sind jetzt sichtbar (hausweit), mit „Einladung senden“ und „Anrufen“. Der Kalender-Haken schaltet ein Startgespräch jetzt wirklich frei (Gutschrift inklusive). Notizen im Cockpit bleiben bei einem Reload erhalten. Du bekommst 60 Minuten vor jedem Termin eine Erinnerung.",
      "VERTRIEB: „Zahlungsdaten kopieren“ ist in der Liste nicht mehr grau. Die Zähler an den Filtern zählen dieselbe Menge wie die Liste. Das Softphone meldet dein Ergebnis an die Karte dahinter. Rechnung (PDF) steht an jeder Buchung. Rückfragen kommen im Portal statt als Browser-Fenster.",
      "FORDERUNGSMANAGEMENT: Das Telefon zeigt dir bei einem Inkasso-Anruf die RATEN-Ergebnisse — ein Anruf, ein Ergebnis, Prämie inklusive. „Nummer blockiert“ schickt den Kunden nicht mehr in den Vertrieb. Nach dem fünften vergeblichen Versuch ruht die Rate 14 Tage. Fünf Mahnstufen, konsistent angezeigt. Eine Bankverbindung in der Akte.",
      "VERTRIEBSLEITUNG: Reiter „Bestandswache“ (bezahlt ohne Startgespräch, zahlend ohne Betreuer), Kartenstatus pflegen, Zahlung nur noch über den Beleg-Dialog buchen.",
      "ANLIEGEN: Kundenanliegen aus „Hilfe & Anliegen“ landen unter „Anliegen“ — eigene Kunden zuerst, dann der Pool.",
      "DESIGN: Outfit für Überschriften, Monoschrift für Zahlen, kein Systemdialog mehr.",
    ],
    howto: [
      "Onboarding: „Startgespräche“ → Reiter „Wartende“. Ohne Termin = einladen; eingeladen ohne Buchung = anrufen.",
      "Inkasso: Anrufen wie gewohnt aus der Liste oder Akte — das Telefon weiß, dass es eine Rate ist.",
      "Leitung: „Vertrieb“ → „Bestandswache“. In der Akte unter „Lage“ den Kartenstatus setzen.",
    ],
    link: { href: "/agent/anliegen", label: "Zu den Anliegen" },
    important: true,
  },
  {
    id: "2026-08-21-zustaendigkeit-termine",
    date: "2026-08-21",
    category: "Ge\u00e4ndert",
    title: "Der Termin richtet sich jetzt nach dem Kunden \u2014 nicht nach dem Link",
    summary:
      "Wenn ein Kunde eine Zeit bucht, entscheidet sein ZUSTAND, welche Art "
      + "Gespr\u00e4ch daraus wird und wer es f\u00fchrt. Vorher entschied das ein "
      + "Textbaustein in der Adresse \u2014 und der war oft veraltet.",
    changes: [
      "WAS FALSCH WAR: Im Buchungslink stand „?art=start\u201c. Daraus wurde "
      + "„Startgespr\u00e4ch\u201c, daraus „Onboarding f\u00fchrt es\u201c. Wer eine \u00e4ltere "
      + "Einladung anklickte \u2014 aus der Zeit VOR seiner Zahlung \u2014, bekam ein "
      + "Verkaufsgespr\u00e4ch \u00fcber ein Paket, das er l\u00e4ngst besitzt. GEMESSEN: 25 "
      + "von 41 Terminen seit dem 20.08. w\u00e4ren anders gelandet.",

      "WAS JETZT GILT: Bezahlt und Startgespr\u00e4ch fehlt \u2192 Startgespr\u00e4ch beim "
      + "Onboarding. Noch nicht bezahlt \u2192 Vertriebsgespr\u00e4ch bei dir. Rate seit "
      + "mindestens einem Tag \u00fcberf\u00e4llig \u2192 Zahlungsgespr\u00e4ch beim "
      + "Forderungsmanagement. Ein mitgeschicktes „?art=\u201c wird ignoriert und "
      + "im Termin vermerkt.",

      "NEUE TERMINART „ZAHLUNG\u201c: Im Kalender gibt es jetzt eine vierte Marke "
      + "in Bernstein. Sie sagt dir vorher, dass es um eine offene Rate geht \u2014 "
      + "vorher stand dort „Vertrieb\u201c, und man ist mit der falschen Erwartung "
      + "ins Gespr\u00e4ch gegangen.",

      "VERTRETUNG BLEIBT M\u00d6GLICH und wird gez\u00e4hlt. Ist bei der zust\u00e4ndigen "
      + "Rolle keine Zeit frei, springen Vertrieb und Leitung ein \u2014 der Termin "
      + "tr\u00e4gt dann die Marke „Vertretung\u201c. Ab drei an einem Tag bekommt die "
      + "Leitung eine Mail. Wichtig: Die ZUST\u00c4NDIGKEIT wechselt dabei nie, nur "
      + "wer das Gespr\u00e4ch f\u00fchrt.",

      "\u00dcBERF\u00c4LLIG AB TAG 1: Ist eine Rate am Tag nach der F\u00e4lligkeit nicht "
      + "gebucht, steht der Kunde im Forderungsmanagement \u2014 mit einem Eintrag "
      + "in der Akte, der sagt, welche Rate und seit wann. Erinnerungen gehen "
      + "an Tag 0, 3, 7, 14 und 21 raus (vorher 0, 7, 14).",

      "DIE MAHNSTUFE Z\u00c4HLT NUR MIT BELEG. Sie stieg schon vorher nur bei "
      + "best\u00e4tigtem Versand \u2014 jetzt steht auch der Zeitpunkt dabei. Wenn du "
      + "in der Akte „Mahnstufe 2\u201c liest, ist zweimal wirklich etwas "
      + "rausgegangen.",
    ],
    howto: [
      "Kalender: Die Marke neben der Uhrzeit sagt dir die Gespr\u00e4chsart \u2014 "
      + "Onboarding (gr\u00fcn), Vertrieb (blau), Zahlung (bernstein), R\u00fcckruf (braun).",
      "Steht „Vertretung\u201c am Termin: Du springst ein. Der Kunde geh\u00f6rt "
      + "weiterhin zur urspr\u00fcnglich zust\u00e4ndigen Rolle.",
      "Buchungslinks brauchen keinen Zusatz mehr. Ein alter Link mit "
      + "„?art=start\u201c funktioniert \u2014 er wird nur nicht mehr befolgt.",
    ],
    important: true,
  },
  {
    id: "2026-08-21-stabilisierung",
    date: "2026-08-21",
    category: "Behoben",
    title: "Fehler sind nicht mehr stumm \u2014 und im Telefon steht, wer zust\u00e4ndig ist",
    summary:
      "Wenn etwas nicht geht, sagt es das jetzt. Bisher sah ein Ausfall genauso "
      + "aus wie „es gibt nichts\u201c \u2014 und man hat weitergearbeitet, als w\u00e4re alles "
      + "in Ordnung.",
    changes: [
      "IM TELEFON STEHT JETZT, OB DU ZUST\u00c4NDIG BIST. Neben den Kundendaten "
      + "erscheint die Rolle, die zu diesem Menschen geh\u00f6rt \u2014 Vertrieb, "
      + "Onboarding oder Forderungsmanagement \u2014 mit dem Grund. Springst du "
      + "ein, steht das da. Es SPERRT nichts: Wer schon in der Leitung ist, "
      + "f\u00fchrt das Gespr\u00e4ch.",

      "KOMMEN KEINE KUNDENDATEN, STEHT DER GRUND DA. Vorher hing dort „Wird "
      + "geladen \u2026\u201c \u2014 f\u00fcr immer, egal ob der Server nein gesagt hat oder "
      + "wirklich etwas ausgefallen war. Jetzt liest du zum Beispiel „Zu diesem "
      + "Kunden hast du kein Startgespr\u00e4ch.\u201c und wei\u00dft, woran du bist.",

      "WER ANRUFT, WIRD BENANNT \u2014 ODER DER GRUND. Konnte das System den "
      + "Anrufer nicht nachschlagen, stand im Klingelfenster einfach "
      + "„Unbekannte Nummer\u201c, auch wenn der Kunde bekannt ist. Jetzt steht "
      + "dort, dass die Abfrage nicht durchkam.",

      "DAS BADGE IN DER KUNDENLISTE L\u00dcGT NICHT MEHR. Der Z\u00e4hler f\u00fcr "
      + "R\u00fcckl\u00e4ufer blieb bei einem Ladefehler auf dem alten Wert stehen \u2014 im "
      + "schlimmsten Fall 0, w\u00e4hrend 36 Vorg\u00e4nge offen waren. Ein Z\u00e4hler, der "
      + "0 zeigt, obwohl Arbeit da ist, ist schlimmer als keiner.",

      "TERMIN \u00dcBERGEBEN: DIE AUSWAHL EMPFIEHLT. Wer f\u00fcr diesen Kunden "
      + "zust\u00e4ndig w\u00e4re, steht oben und ist als „zust\u00e4ndig\u201c markiert. Alle "
      + "anderen bleibst du w\u00e4hlbar \u2014 nur mit dem Vermerk „Vertretung\u201c. Bei "
      + "Krankheit und Urlaub soll niemand blockiert werden.",

      "DEINE AKTE ZEIGT DIE ERSTE RECHNUNG WIEDER. Zwischen dem 19. und "
      + "21.08. ist bei 65 Kunden kein Eintrag „Erste Rechnung gestellt\u201c in "
      + "der Akte gelandet, obwohl die Rechnung raus war. Wer nachsah, fand "
      + "nichts und schickte ein zweites Mal. Die Eintr\u00e4ge sind nachgetragen "
      + "und mit „r\u00fcckwirkend rekonstruiert\u201c gekennzeichnet. GEPR\u00dcFT: Es ist "
      + "keine einzige Rechnung liegengeblieben \u2014 nur das Protokoll fehlte.",

      "STARTGESPR\u00c4CHE: 487 freie Pl\u00e4tze in zwei Wochen. Der R\u00fcckfall auf den "
      + "Vertrieb ist damit die Ausnahme, nicht die Regel \u2014 seit dem 21.08. "
      + "kein einziges Startgespr\u00e4ch mehr bei einer fremden Rolle.",
    ],
    howto: [
      "W\u00e4hrend eines Anrufs im Telefon auf „Kundendaten\u201c tippen. Oben steht "
      + "die zust\u00e4ndige Rolle mit Grund; darunter Paket, Zahlungsstand und "
      + "offene Punkte.",
      "Steht dort ein oranger Satz statt der Daten: Das ist der Grund, kein "
      + "Ausfall. Bei „kein Startgespr\u00e4ch\u201c ist der Kunde nicht dein Fall.",
      "Kalender \u2192 \u00dcbergeben: Der oberste Vorschlag ist der Zust\u00e4ndige. Ein "
      + "anderer geht auch \u2014 dann steht am Termin „Vertretung\u201c.",
      "Akte \u2192 Verlauf: Eintr\u00e4ge mit „[r\u00fcckwirkend rekonstruiert]\u201c stammen aus "
      + "dem Nachtrag. Sie nennen keinen Namen, weil nicht mehr feststellbar "
      + "ist, wer gedr\u00fcckt hat.",
    ],
    important: true,
  },
  {
    id: "2026-08-21-vier-blocker",
    date: "2026-08-21",
    category: "Behoben",
    title: "Rechnung geht wieder, Telefon-Ergebnis wird angenommen, Onboarding sieht den Kunden",
    summary:
      "Vier Meldungen aus dem Betrieb an einem Tag \u2014 alle vier behoben. "
      + "137 Kunden, denen du bis heute keine Zahlungsdaten schicken konntest, "
      + "sind jetzt frei.",
    changes: [
      "DIE RECHNUNG H\u00c4NGT NICHT MEHR AM VERTRAG. Bisher war \u201eZahlungsdaten "
      + "senden\u201c gesperrt, solange irgendein Antragsfeld fehlte \u2014 auch der Tag "
      + "des Gehaltseingangs, die IBAN oder eine Zustimmung. Das hat mit einer "
      + "Rechnung nichts zu tun. Jetzt gilt: eine offene Bestellung mit Preis und "
      + "eine E-Mail-Adresse, mehr braucht es nicht. GEMESSEN: 968 sendbare "
      + "Kunden vorher, 1.099 nachher.",

      "WAS DEM VERTRAG FEHLT, STEHT GRAU DARUNTER \u2014 und sperrt nichts mehr. "
      + "\u201eF\u00fcr den Vertrag fehlen noch: \u2026\u201c Sachangaben (Name, E-Mail, Telefon, "
      + "Adresse, Geburtsdatum, Gehaltseingang, IBAN) nimmst du weiter am Telefon "
      + "auf.",

      "ZUSTIMMUNGEN DARFST DU NICHT MEHR SETZEN \u2014 und das ist Absicht. AGB, "
      + "SCHUFA-Einwilligung und Vertragsannahme sind Erkl\u00e4rungen des Kunden; "
      + "wer sie f\u00fcr ihn ankreuzt, erzeugt keinen Nachweis, sondern eine "
      + "Behauptung. Statt eines Feldes gibt es den Knopf \u201eZustimmungs-Link an "
      + "den Kunden senden\u201c. Der Link steht danach auch zum Kopieren da \u2014 falls "
      + "die Mail nicht ankommt, liest du ihn am Telefon vor.",

      "DAS ERGEBNIS IM TELEFON-PANEL WIRD ANGENOMMEN. Bei einem EINGEHENDEN "
      + "Anruf war der Ergebnis-Klick tot: keine Meldung, kein Eintrag, zur\u00fcck "
      + "zur Tastatur. Ursache war eine fehlende Anruf-Kennung. Jetzt wird sie "
      + "nachgeschlagen, sonst geht das Ergebnis \u00fcber denselben Weg wie in der "
      + "Kundenliste \u2014 und wenn es wirklich nicht geht, steht der Grund rot im "
      + "Panel statt gar nichts.",

      "ONBOARDING SIEHT BEIM ANRUFEN DEN KUNDEN. Im Telefon-Panel stehen jetzt "
      + "Name, Paket, Zahlungsstand, SCHUFA-Stand und offene Punkte \u2014 und der "
      + "Knopf \u201eGespr\u00e4ch f\u00fchren \u2014 die 7 Schritte\u201c \u00f6ffnet den Leitfaden "
      + "W\u00c4HREND des Gespr\u00e4chs. Bisher gab es ihn nur \u00fcber die Terminkarte. "
      + "Steht kein Zugriff zu, sagt das Panel WARUM, statt ewig \u201eWird geladen \u2026\u201c "
      + "anzuzeigen.",

      "STARTGESPR\u00c4CHE GEHEN ANS ONBOARDING. 15 Startgespr\u00e4che sind am 19. und "
      + "20.08. beim Vertrieb gelandet. Ab jetzt gilt: solange beim Onboarding "
      + "eine Zeit frei ist, geht es dorthin. Nur wenn dort NICHTS frei ist, "
      + "springt der Vertrieb ein \u2014 und der Termin ist dann sichtbar als "
      + "\u201eVertretung\u201c markiert.",

      "TERMIN \u00dcBERGEBEN. Neuer Knopf im Kalender neben \u201eNicht erschienen\u201c: "
      + "Kollegen w\u00e4hlen, Grund eintragen, fertig. Der Kunde bekommt eine Mail "
      + "mit dem neuen Ansprechpartner. F\u00fcr Krankheit, Urlaub, Rollenwechsel.",
    ],
    howto: [
      "Kunden \u2192 Karte aufklappen. Ist der Knopf \u201eZahlungsdaten senden\u201c blau, "
      + "kannst du senden \u2014 auch wenn darunter noch Vertragsfelder fehlen.",
      "Fehlt eine Zustimmung: \u201eZustimmungs-Link an den Kunden senden\u201c dr\u00fccken. "
      + "Der Kunde best\u00e4tigt selbst, mit zwei Klicks.",
      "Steht dort \u201eKeine E-Mail-Adresse\u201c: Feld daneben ausf\u00fcllen, speichern \u2014 "
      + "der Knopf ist sofort frei.",
      "Onboarding: w\u00e4hrend des Anrufs im Telefon auf \u201eKundendaten\u201c, dann "
      + "\u201eGespr\u00e4ch f\u00fchren \u2014 die 7 Schritte\u201c.",
      "Kalender \u2192 \u00dcbergeben \u2192 Kollegen und Grund \u2192 \u201e\u00dcbergeben & Kunden "
      + "informieren\u201c.",
    ],
    important: true,
  },
  {
    id: "2026-08-20-onboarding-liste",
    date: "2026-08-20",
    category: "Behoben",
    title: "Onboarding sieht endlich seine Startgespräche unter „Kunden“",
    summary:
      "Viktoria und Rifka hatten heute je fünf Startgespräche und sahen "
      + "„0 Kunden“. Ursache: Die Liste zeigte nur Kunden, bei denen man als "
      + "BETREUER eingetragen ist — und das ist Onboarding nie.",
    changes: [
      "WAS FALSCH WAR: Die Kundenliste fragte „wem ist dieser Kunde zugewiesen?“ "
      + "Zugewiesen wird im Vertrieb. Onboarding bekommt Termine, keine "
      + "Zuweisungen — also war die Liste immer leer, obwohl der Kalender voll war.",

      "ZWEITER GRUND: Selbst mit richtiger Zuordnung wäre sie leer geblieben. Die "
      + "Liste zeigt Kunden mit offener Arbeit im Vertrieb — ein Kunde im "
      + "Onboarding hat aber schon bezahlt und fiel deshalb heraus.",

      "WAS DU JETZT SIEHST: Die Menschen, mit denen du ein Startgespräch hast — "
      + "heute, demnächst, und die aus den letzten 14 Tagen ohne Ergebnis. "
      + "Heutige zuerst, nach Uhrzeit. An jeder Zeile steht „Heute 15:00 · "
      + "Startgespräch · 30 Min“, damit du nicht in den Kalender wechseln musst.",

      "DIE VOLLE KUNDENAKTE ÖFFNET. Vorher antwortete der Server mit „nicht "
      + "gefunden“, wenn Onboarding eine Akte aufrufen wollte. Jetzt geht sie auf "
      + "— aber nur bei Menschen, mit denen du einen Termin hast. Fremde Akten "
      + "bleiben zu, das ist geprüft.",

      "ANGABEN ERGÄNZEN: Du kannst Vorname, Nachname, E-Mail, Telefon, Straße, "
      + "PLZ und Ort jetzt selbst nachtragen — unter „Details, Stammdaten und "
      + "Verlauf“ an der Kundenkarte. Vorher lehnte der Server das für deine "
      + "Rolle ab. Land und Geburtsdatum fehlen noch; das kommt.",

      "WENN NICHTS OFFEN IST, steht dort jetzt dein nächster Termin mit Uhrzeit "
      + "statt „Dir ist kein Kunde zugewiesen“ — ein Satz, der schlicht falsch war "
      + "und den Eindruck erzeugt hat, es gäbe keine Arbeit.",
    ],
    howto: [
      "Kunden öffnen. Oben steht, wie viele Startgespräche in deiner Liste sind; "
      + "die heutigen stehen zuerst, nach Uhrzeit.",
      "Auf eine Karte tippen → volle Akte mit Stammdaten und Verlauf. Von dort "
      + "auch anrufen und das Ergebnis festhalten.",
      "Fehlt eine Angabe: „Details, Stammdaten und Verlauf“ → Feld ausfüllen → "
      + "speichern. Die Änderung steht mit deinem Namen im Verlauf.",
    ],
    important: true,
  },
  {
    id: "2026-08-20-akte-behoben",
    date: "2026-08-20",
    category: "Behoben",
    title: "Die Kundenakte öffnet wieder — und kann nie mehr leer bleiben",
    summary:
      "Heute ging die Kundenakte bei keinem Kunden mehr auf. Der Fehler ist "
      + "behoben, die Ursache benannt, und es gibt jetzt eine Wand, die diese "
      + "Fehlerart vor der Auslieferung stoppt.",
    changes: [
      "WAS PASSIERT IST: Ein Programmierfehler in der Akten-Schublade — eine "
      + "Zeile stand an der falschen Stelle. Die Folge war, dass die Akte beim "
      + "Öffnen abstürzte, sobald die Daten geladen waren. Bei JEDEM Kunden.",

      "SEIT WANN: Der Fehler war schon älter, aber er zeigte sich als WEISSES "
      + "FENSTER — genau das, was am 19.08. gemeldet wurde. Seit die Akte einen "
      + "Fehlerrahmen hat, steht der Grund lesbar da statt einer leeren Fläche. "
      + "Deshalb war er heute in zwanzig Minuten zu finden.",

      "DEINE DATEN WAREN NIE IN GEFAHR. Es war ein Anzeigefehler: Die Akte "
      + "konnte nicht gezeichnet werden. Kunden, Zahlungen, Verläufe und Notizen "
      + "lagen unverändert in der Datenbank.",

      "NEU — DER NOTWEG: Wenn eine Ansicht wieder einmal scheitert, steht im "
      + "Fehlerkasten jetzt zusätzlich, WELCHE Ansicht es war, und es gibt den "
      + "Knopf „Als Liste öffnen“. Er zeigt Name, Telefon, E-Mail, Referenz, "
      + "Stand und Betreuer — genug, um weiterzuarbeiten und zu telefonieren. "
      + "Ein Anzeigefehler soll dir nie wieder den Zugriff auf Kundendaten kosten.",

      "DIE WAND: Diese Fehlerart wird ab jetzt beim Bauen der Anwendung "
      + "erkannt. Die Auslieferung bricht ab, wenn sie auftritt — sie kann also "
      + "nicht mehr bei euch landen. Geprüft wird das bei jeder Auslieferung, "
      + "zusätzlich öffnet ein automatischer Test die Akte von drei echten "
      + "Kunden am Bildschirm und am Handy.",
    ],
    howto: [
      "Nichts zu tun. Falls die Akte bei dir noch nicht aufgeht: Seite einmal "
      + "neu laden (Strg+Umschalt+R beziehungsweise auf dem Handy die Seite neu "
      + "aufrufen) — dann ist die neue Fassung da.",
      "Wenn wieder ein Fehlerkasten erscheint: den Satz darin abschreiben oder "
      + "abfotografieren und weitergeben. Er nennt die Ursache.",
    ],
    important: true,
  },
  {
    id: "2026-08-20-verguetungsmodell",
    date: "2026-08-20",
    category: "Neu",
    title: "Deine Vergütung ist jetzt genau einstellbar — und du siehst sie",
    summary:
      "Bisher gab es zwei Felder für alle. Jetzt kann für dich einzeln "
      + "festgelegt werden: Fixum, Provision in Prozent ODER als Festbetrag je "
      + "Abschluss, Pauschalen je Tätigkeit, Stundensatz, Boni und Abzüge.",
    changes: [
      "WARUM DICH DAS BETRIFFT: Vorher konnte man je Mensch nur einen "
      + "Stundensatz und eine Prämie je Rate einstellen. Alles andere war für "
      + "alle gleich — der Provisionssatz und die 15 € fürs Startgespräch "
      + "standen fest im Programm. Jetzt lässt sich eine Vereinbarung so "
      + "abbilden, wie sie mit dir getroffen wurde.",

      "WAS VEREINBART WERDEN KANN: ein monatliches Fixum · Provision als "
      + "Prozent vom Abschluss oder als FESTBETRAG je Abschluss (z. B. 15 € pro "
      + "Vertrag statt 20 %) · unterschiedliche Sätze je Paket · Pauschalen für "
      + "Tätigkeiten wie ein geführtes Startgespräch · ein Stundensatz · "
      + "einmalige Boni oder Abzüge.",

      "ÄNDERUNGEN GELTEN NUR NACH VORNE. Wird an deinem Modell etwas geändert, "
      + "betrifft das ausschließlich KÜNFTIGE Positionen. Was bereits gebucht "
      + "ist, bleibt auf den Cent, wie es ist — auch wenn der Satz sich ändert. "
      + "Das ist technisch abgesichert und wird bei jeder Auslieferung geprüft.",

      "JEDE ÄNDERUNG STEHT MIT DATUM UND NAMEN IM PROTOKOLL. Wer wann was "
      + "geändert hat, ist nachlesbar — mit dem alten UND dem neuen Wert. Ein "
      + "Baustein wird nie überschrieben, sondern abgelöst; damit bleibt "
      + "lesbar, was im Vormonat für dich galt.",

      "EIN ABZUG BRAUCHT EINEN GRUND. Ohne Freitext lässt sich kein Abzug "
      + "anlegen — und der Grund erscheint als eigene Zeile auf deiner "
      + "Abrechnung. Du erfährst also immer, warum etwas abgezogen wurde.",

      "WENN DU FESTANGESTELLT BIST: Ein Fixum wird dann NICHT als "
      + "Provisionsgutschrift gebucht, sondern läuft über die Lohnabrechnung. "
      + "Das System weist es getrennt aus, damit beides nicht vermischt wird.",

      "BANKDATEN: Wenn keine hinterlegt sind, sieht die Verwaltung das jetzt "
      + "sofort und kann dich mit einem Knopf erinnern. Ohne IBAN kann eine "
      + "Provision entstehen und gebucht werden — aber nicht ausgezahlt.",
    ],
    howto: [
      "Deine aktuelle Vergütung siehst du unter Verdienst. Was dort steht, "
      + "kommt aus derselben Rechnung, aus der auch deine Abrechnung entsteht.",
      "Bankdaten trägst du selbst ein: Profil → Bankdaten. Prüf sie einmal — "
      + "ohne sie liegt deine Auszahlung fest.",
      "Wenn eine Zahl nicht zu deiner Absprache passt: melden. Im Protokoll "
      + "steht, was wann eingestellt wurde, und das lässt sich klären.",
    ],
    important: true,
  },
  {
    id: "2026-08-19-abrechnungen",
    date: "2026-08-19",
    category: "Neu",
    title: "Deine Provisionsabrechnungen liegen jetzt in deinem Portal",
    summary:
      "Zu jeder Auszahlung gehört ein Beleg. Bisher konntest du ihn nicht "
      + "sehen — jetzt steht er unter „Verdienst“ zum Herunterladen, in einem "
      + "Layout, das du deinem Steuerberater geben kannst.",
    changes: [
      "WO DU SIE FINDEST: Verdienst → ganz unten „Deine Abrechnungen“. Zu jeder "
      + "freigegebenen Auszahlung liegt dort eine Provisionsabrechnung mit "
      + "Nummer, Zeitraum, Betrag und einem Knopf „PDF ansehen“.",

      "WOZU DU SIE BRAUCHST: Das ist dein BUCHUNGSBELEG. Du bist selbstständig — "
      + "was du bei FIAON verdienst, musst du selbst versteuern. Die Abrechnung "
      + "ist das Dokument, das dein Steuerberater dafür sehen will. Auf ihr "
      + "stehen alle Positionen, der Auszahlungsbetrag, der Zahlweg und die "
      + "steuerlichen Hinweise.",

      "DAS DOKUMENT IST NEU GEMACHT — UND ZWAR DEUTSCH. Vorher waren die "
      + "Beschriftungen englisch („Sale value“, „Rate“, „Subtotal“), das Datum "
      + "stand zehnmal drauf und die Firmenanschrift dreimal. Ein Beleg mit vier "
      + "Seiten für sechs Positionen, von denen zwei Seiten nur die Fußzeile "
      + "trugen. Jetzt: eine Seite, alles auf Deutsch, aufgebaut wie ein "
      + "Gehaltszettel.",

      "PAUSCHALEN STEHEN JETZT RICHTIG DRIN. Startgespräche und andere "
      + "Pauschalvergütungen standen vorher in derselben Tabelle wie "
      + "Verkaufsprovisionen — mit leeren Spalten „Bemessungsgrundlage“ und "
      + "„Satz“, weil eine Pauschale beides nicht hat. Das sah aus wie fehlende "
      + "Daten. Jetzt gibt es zwei Tabellen: „Provisionen aus Verkäufen“ mit "
      + "Satz und „Pauschalvergütungen“ ohne.",

      "NUR DEINE. Du siehst ausschließlich deine eigenen Abrechnungen — die "
      + "eines Kollegen sind für dich nicht abrufbar, auch nicht über einen "
      + "Link. Das ist geprüft und mit einer Gegenprobe belegt.",
    ],
    howto: [
      "Verdienst öffnen → nach unten zu „Deine Abrechnungen“ → „PDF ansehen“. "
      + "Das PDF öffnet in einem neuen Tab; von dort kannst du es speichern.",
      "Für die Steuer: Lade alle Abrechnungen eines Jahres herunter und gib sie "
      + "gesammelt weiter. Jede trägt eine eigene Nummer und eine Prüfsumme.",
      "Steht bei einer Abrechnung noch kein PDF, melde es — dann wird es neu "
      + "erzeugt.",
    ],
    important: true,
  },
  {
    id: "2026-08-19-gespraeche-tab",
    date: "2026-08-19",
    category: "Behoben",
    title: "Dein Gespräche-Tab zeigt jetzt nur noch DEINE Gespräche",
    summary:
      "Bei eingehenden Anrufen hat das System geraten, wer rangegangen ist — und "
      + "die Zeile landete beim Betreuer des Kunden. Damit ist Schluss. Und an "
      + "jeder Zeile steht jetzt, wer sie geführt hat und welche Nummer gewählt wurde.",
    changes: [
      "WAS FALSCH WAR: Bei einem ANKOMMENDEN Anruf konnte das System nicht "
      + "wissen, wer abgenommen hat. Es hat den Anruf dem zugeordnet, der "
      + "zuständig WÄRE — Betreuer, Termin, Inkasso. Bei einem Gespräch von "
      + "Nikita stand deshalb Lucas' Name. GEMESSEN: 36 solche Zeilen "
      + "(18 bei Lucas, 12 bei Hans-Jürgen, 6 bei Nikita).",

      "WAS JETZT GILT: Dein Tab zeigt nur, was BELEGT ist — Anrufe, die du "
      + "selbst gewählt hast, und ankommende, bei denen DU das Ergebnis "
      + "festgehalten hast. Geratene Zeilen erscheinen in keinem Profil mehr. "
      + "Sie sind nicht verloren: Sie stehen weiter in der Kundenakte.",

      "DIE ZAHLEN OBEN PASSEN JETZT ZUR LISTE. „Gespräche“ zählt genau die "
      + "Zeilen, die darunter stehen — vorher zählte die Kachel mehr als die "
      + "Liste zeigte. Neu daneben: „Verbunden“. Über die Hälfte aller Zeilen "
      + "sind Wahlversuche, bei denen niemand abgehoben hat; die zählen jetzt "
      + "getrennt.",

      "AN JEDER ZEILE STEHT, WER UND WEN: „geführt von [Name] · Kunde [Name] · "
      + "Nummer [gewählt]“. Wenn dir da etwas widersprüchlich vorkommt, siehst "
      + "du es SOFORT — und nicht erst, wenn du die Aufnahme angehört hast. "
      + "Passt die Nummer nicht zum Kunden, steht das rot dabei.",

      "WENN DER KUNDE EINEN FREMDEN BETREUER HAT, IST DAS NORMAL. Im "
      + "Onboarding und im Forderungsmanagement rufst du fast immer Kunden an, "
      + "die im Vertrieb jemand anderem gehören. In der Zeile steht deshalb "
      + "„betreut von …“ — das ist kein Fehler, sondern die Auskunft, wen du "
      + "bei Rückfragen ansprichst.",

      "DREI ALTE ANRUFE TRAGEN KEINEN NAMEN MEHR. Bei ihnen gehörte die "
      + "gewählte Nummer zu keinem Kunden im Bestand (10.–12.08., vor einem "
      + "Fix vom 17.08.). Statt eines falschen Namens steht dort jetzt "
      + "„Zuordnung unklar“ und die Nummer. Ein Name, dem man nicht glauben "
      + "darf, ist schlimmer als eine sichtbare Lücke.",
    ],
    howto: [
      "Wenn dir eine Zeile in deinem Tab fremd vorkommt: Lies die kleine Zeile "
      + "darunter. Steht dort dein Name bei „geführt von“, ist es dein Anruf — "
      + "auch wenn der Kunde einem Kollegen gehört.",
      "Steht „nicht verbunden“, hat niemand abgehoben. Solche Zeilen haben "
      + "keine Aufnahme und kein Transkript — das ist kein Fehler.",
      "Steht „Nummer gehört nicht zu diesem Kunden“ oder „Zuordnung unklar“: "
      + "bitte melden. Das sind die Fälle, die wir sehen wollen.",
    ],
    important: true,
  },
  {
    id: "2026-08-19-neun-punkte",
    date: "2026-08-19",
    category: "Behoben",
    title: "Neun Meldungen aus Vertrieb und Onboarding — was jetzt anders ist",
    summary:
      "Der tote Knopf „Erreicht – Sonstiges“ geht wieder. Anträge, die fertig "
      + "sind, gelten als fertig. Und wo etwas nicht klappt, steht ab jetzt "
      + "warum — statt einer leeren Fläche.",
    changes: [
      "„ERREICHT – SONSTIGES“ ÖFFNET JETZT DAS NOTIZFELD. Es war dreimal "
      + "gemeldet, und dreimal zu Recht: Der Klick setzte im Hintergrund einen "
      + "Zustand, für den es kein Feld gab. Es ging also nicht einmal eine "
      + "Anfrage raus — deshalb kam auch keine Fehlermeldung. Jetzt klappt "
      + "direkt ein Textfeld auf, mit Zeichenzähler und vier antippbaren "
      + "Vorlagen: „Rückzahlung erwartet“, „intern weitergegeben“, „überlegt "
      + "noch“, „individuelle Absprache“. Ab 10 Zeichen wird gespeichert.",

      "WARUM ES DREIMAL PASSIERT IST: Die Liste der Ergebnisse stand an fünf "
      + "Stellen im Programm. Der Fix von letzter Woche landete in einer Datei, "
      + "die keine Seite mehr lädt — und wurde beim Aufräumen mitgelöscht. "
      + "Jetzt gibt es die Liste EINMAL und ein Bauteil, das alle Seiten "
      + "benutzen. Ein neues Ergebnis ist eine Zeile, nicht fünf.",

      "„ANTRAG STEHT NOCH IM FORMULAR“ BEI FERTIGEN ANTRÄGEN: GEMESSEN — 35 "
      + "Anträge waren komplett ausgefüllt (alle Zustimmungen, E-Mail, "
      + "Gehaltstag) und wurden trotzdem blockiert. Ursache war ein Zählfehler "
      + "im Antragsformular: Der LETZTE Schritt schrieb den ERSTEN Status "
      + "zurück. Alle 35 sind korrigiert und rechnungsreif — bei jedem von "
      + "euch. Behoben ist auch die Ursache.",

      "UND DIE KARTE SAGT JETZT, WAS FEHLT. Statt „ruf an und hilf beim "
      + "Fertigstellen“ steht dort „Es fehlt: Geburtsdatum, IBAN“ — namentlich, "
      + "mit einem Knopf „Fehlendes am Telefon ergänzen“. Kein Rätselraten mehr.",

      "„RECHNUNG STELLEN & SENDEN“: Der Dialog schloss sich vorher SOFORT — "
      + "auch wenn der Versand scheiterte. Jetzt bleibt er offen und zeigt den "
      + "Grund in Rot. Klappt es, steht der Vorgang sofort im Verlauf der "
      + "Karte, mit der Adresse. Du siehst also immer, was passiert ist. "
      + "(Eine Mail wurde intern sogar als Erfolg gemeldet, ohne dass sie raus "
      + "war — das ist behoben.)",

      "KUNDEN, DIE NIEMAND ERREICHT, RUHEN JETZT. GEMESSEN: 26 Menschen mit "
      + "9 bis 20 erfolglosen Anrufen standen weiter in den Tageslisten. Neue "
      + "Staffel: ab dem 3. Versuch Wiedervorlage +3 Tage, ab dem 6. +7 Tage "
      + "und Terminlink-Mail, ab dem 9. „Ruhend“ — raus aus der Liste, "
      + "sichtbar im Filter „Ruhend“. Bucht der Kunde selbst einen Termin oder "
      + "meldet er sich, ist er sofort wieder oben. 228 Wiedervorlagen wurden "
      + "gestreckt: Deine Liste ist heute kürzer und enthält mehr Menschen, mit "
      + "denen ein Gespräch möglich ist.",

      "AUSNAHME — WER EINE ZAHLUNG GEMELDET HAT, RUHT NIE. Bei „Kunde meldet "
      + "Zahlung“ (Stufe A) geht es um Geld, das auf dem Weg zu uns ist. Diese "
      + "Fälle verschwinden NICHT aus deiner Liste und werden auch nicht nach "
      + "hinten geschoben. Ab dem 9. erfolglosen Versuch bekommt die "
      + "Vertriebsleitung stattdessen eine Aufgabe „Zahlung gemeldet, 9x nicht "
      + "erreicht — entscheiden“ mit Frist in 2 Tagen. 38 solche Aufgaben sind "
      + "gerade entstanden (19 bei Daniel, 19 bei Florentine). Du musst dort "
      + "nichts tun — die Leitung prüft den Kontoabgleich und entscheidet.",

      "TERMINE ZEIGEN, WER ZUSTÄNDIG IST. Auf der Startseite steht an jedem "
      + "Termin eine Marke: „Onboarding“ (der Kunde hat bezahlt und wird "
      + "freigeschaltet), „Vertrieb“ (noch nicht bezahlt, beraten) oder "
      + "„Rückruf“ (selbst notiert). Bisher gab es die Marke überall — nur "
      + "nicht in der Leiste, die du den ganzen Tag offen hast.",

      "VERTRIEBSLEITUNG: KEINE LEEREN FLÄCHEN MEHR. Die Kundenakte zeigte ein "
      + "leeres Fenster, wenn eine Abfrage scheiterte — ohne ein Wort. Jetzt "
      + "steht dort eine Karte mit dem Grund und „Neu laden“. Dasselbe für die "
      + "ganze Seite: Lädt etwas nicht, sagt sie es, statt endlos graue Balken "
      + "zu zeigen.",

      "ONBOARDING — „GESPRÄCH FÜHREN“ STEHT JETZT AUF DER KARTE. Vorher lag "
      + "der Knopf zwei Klicks tief: Man musste erst den Kundennamen anklicken. "
      + "Sichtbar war nur „Anrufen“ — und das war ein Telefon-Link, der am "
      + "Rechner nichts tut. Jetzt: „Gespräch führen“ als Hauptknopf, und "
      + "„Anrufen“ öffnet das FIAON-Telefon.",

      "ONBOARDING — NOTIZEN BLEIBEN. Sie ließen sich vorher nur zusammen mit "
      + "einem Ergebnis speichern, landeten am Termin statt am Kunden, und der "
      + "nächste Klick setzte sie auf leer. Jetzt: eigener Knopf „Notiz "
      + "speichern“, Ablage im Verlauf des KUNDEN, sofort sichtbar.",

      "ONBOARDING — ERLEDIGTE VERSCHWINDEN. Zwei Reiter mit Zählern: „Offen“ "
      + "und „Erledigt“. Abgeschlossene Gespräche tragen ein grünes Häkchen mit "
      + "Uhrzeit und stehen nicht mehr zwischen den offenen.",
    ],
    howto: [
      "Erreicht – Sonstiges: Kundenkarte öffnen → „Erreicht – Sonstiges“ → das "
      + "Feld klappt auf. Vorlage antippen oder frei tippen, ab 10 Zeichen wird "
      + "der Knopf frei. Der Zähler sagt, wie viele Zeichen noch fehlen.",
      "Antrag unvollständig: Steht am gesperrten Sende-Knopf „Es fehlt: …“, "
      + "frag genau diese Angaben am Telefon ab und trag sie über „Fehlendes am "
      + "Telefon ergänzen“ nach. Danach ist der Knopf frei.",
      "Ruhende Kunden ansehen: In der Kundenliste auf den Filter „Ruhend“. "
      + "Dort stehen die, die neunmal nicht erreichbar waren — sie sind nicht "
      + "verloren, nur nicht mehr im Weg.",
      "Onboarding: Startgespräche öffnen → beim Termin „Gespräch führen“ → die "
      + "7 Schritte durchgehen und je Schritt notieren → „Gespräch abschließen "
      + "& freischalten“.",
    ],
    important: true,
  },
  {
    id: "2026-08-19-anrufgrenze-warnt",
    date: "2026-08-19",
    category: "Behoben",
    title: "Die Anrufgrenze blockiert nicht mehr — sie warnt nur noch",
    summary:
      "Heute Mittag ging bei Lucas und Nikita das Wählen nicht mehr. Das war "
      + "kein Fehler in der Technik, sondern eine Grenze, die zu niedrig stand. "
      + "Sie sperrt ab jetzt nichts mehr.",
    changes: [
      "WAS PASSIERT IST: Es gab eine Tagesgrenze von 100 Anrufen je Rufnummer. "
      + "Wer sie erreichte, konnte nicht mehr wählen. GEMESSEN: Zwischen 13:18 "
      + "und 15:14 Uhr hat sie 26 Anrufe verhindert — 18 bei Lucas, 8 bei "
      + "Nikita. 9 Kunden waren in dieser Zeit nicht erreichbar.",

      "WARUM DIE ZAHL FALSCH WAR: Im Code stand „100 Anrufe am Tag erreicht "
      + "niemand“. Das war geschätzt, nicht gemessen. Nachgezählt über 14 Tage: "
      + "bis zu 252 Anrufe an einem Tag über eine Nummer, Spitze bei einem "
      + "einzelnen Menschen 117 (Lucas am 17.08.). Die Grenze lag also unter "
      + "dem, was ihr normal telefoniert.",

      "WAS JETZT GILT: Die Grenze sperrt NIE mehr einen Anruf. Ab 300 Anrufen "
      + "über eine Nummer steht ein grauer Satz im Telefon-Panel („Heute bereits "
      + "N Anrufe über diese Nummer“) — und dabei steht ausdrücklich, dass ihr "
      + "normal weiterarbeiten könnt. Ab 450 bekommt die Verwaltung eine "
      + "Warnung, damit sie eine zweite Rufnummer einrichten kann. Euch betrifft "
      + "das nicht.",

      "WARUM ES DIESE ZAHL ÜBERHAUPT GIBT: Sehr viele Anrufe von einer Nummer "
      + "können beim Netzbetreiber eine Spam-Markierung auslösen — danach "
      + "klingelt die Nummer bei niemandem mehr durch. Das ist ein echtes "
      + "Risiko. Aber es rechtfertigt nicht, dass ihr aufhören müsst zu "
      + "arbeiten.",

      "DASSELBE BEIM MAILVERSAND: Der vierte Versand derselben Mail an einen "
      + "Kunden am selben Tag wurde bisher abgelehnt. Jetzt geht er raus, und du "
      + "liest daneben, dass es der vierte ist. Was weiterhin gesperrt bleibt, "
      + "ist nur, was gesperrt sein MUSS: keine Adresse, Kontaktsperre des "
      + "Kunden, DSGVO-Löschung, schon bezahlt.",

      "NEUE HAUSREGEL: Ein Schutzmechanismus warnt die Verwaltung, er hält "
      + "eure Arbeit nicht an. Wenn dich noch irgendwo eine Zahl am Arbeiten "
      + "hindert, ist das ein Fehler — melde ihn.",
    ],
    howto: [
      "Telefon öffnen und wählen wie immer. Wenn ein grauer Satz über dem "
      + "Wählfeld steht, ist das eine Information — kein Stopp.",
      "Zahlungsdaten senden: Steht „Das wäre die 4. Sendung heute“, geht sie "
      + "trotzdem raus. Überleg nur kurz, ob ein Anruf nicht besser wäre.",
    ],
    important: true,
  },
  {
    id: "2026-08-19-anruf-player",
    date: "2026-08-19",
    category: "Verbessert",
    title: "Aufnahmen: Fortschritt, Tempo 1,5×/2× und Herunterladen",
    summary:
      "Der Abspieler für Gesprächsaufnahmen ist überall derselbe und kann "
      + "jetzt etwas.",
    changes: [
      "An allen vier Stellen, an denen Aufnahmen laufen (Mitarbeiter-Profil, "
      + "Kundenakte, Forderungsmanagement), steht jetzt derselbe Abspieler.",
      "NEU: Fortschrittsbalken zum Springen, Zeitanzeige, und Tempo 1× / 1,5× / "
      + "2× — wer zwanzig Gespräche nachhört, spart damit eine Stunde.",
      "NEU: Herunterladen als MP3. Der Dateiname trägt Kunde und Datum "
      + "(mueller_2026-08-19.mp3), damit man die Datei später wiederfindet.",
      "WICHTIG: Sowohl das Anhören ALS AUCH das Herunterladen steht im "
      + "Kundenverlauf — mit deinem Namen. Das ist Absicht: Es sind Aufnahmen "
      + "echter Gespräche mit echten Menschen.",
    ],
    howto: [
      "Gespräche-Liste → „Anhören“ an der Zeile → der Abspieler klappt auf.",
      "Das Feld mit „1×“ schaltet auf 1,5× und 2× durch.",
      "Der Pfeil nach unten lädt die Aufnahme herunter.",
    ],
  },
  {
    id: "2026-08-19-leeres-portal",
    date: "2026-08-19",
    category: "Behoben",
    title: "Warum euer Portal heute leer war — und warum bei Daniel „Vertrieb“ fehlte",
    summary:
      "Ein einziger Fehler in einer Datenbankabfrage hat heute Mittag die ganze "
      + "Startseite abgeschaltet. Ihr habt es gemeldet, es lag nicht an euch.",
    changes: [
      "WAS IHR GESEHEN HABT: „Verdienst konnte nicht geladen werden“, 0,00 €, "
      + "„Bankdaten fehlen“ (obwohl die IBAN drin steht) und 0 Kunden. Bei Daniel "
      + "war zusätzlich der Menüpunkt „Vertrieb“ verschwunden.",

      "DIE URSACHE: In der Abfrage, die eure Startseite füllt, fehlte ein einziges "
      + "Kürzel für eine Tabelle. Die Datenbank hat die Abfrage abgelehnt, der "
      + "Server hat mit einem Fehler geantwortet — und die Seite hat daraus 0,00 € "
      + "gemacht. Der Fehler kam heute um 11:42 rein und ist jetzt behoben.",

      "WARUM DER MENÜPUNKT MITGING: Eure Rolle kommt aus derselben Antwort. Kam "
      + "keine Antwort, galt jeder als „agent“ — und „Vertrieb“ sehen nur "
      + "Vertriebsleiter. Die Rolle hat jetzt einen zweiten Weg: Fällt die "
      + "Startseite aus, bleibt das Menü trotzdem richtig.",

      "UND: 0,00 € STEHT NICHT MEHR DA, WENN WIR ES NICHT WISSEN. Statt einer "
      + "erfundenen Null seht ihr einen Strich, den GRUND im Klartext und einen "
      + "Knopf „Noch einmal versuchen“. Ein Betrag, der falsch ist, ist schlimmer "
      + "als ein Betrag, der fehlt.",

      "ZUM VERGLEICH, was wirklich dastand: Daniel hatte in diesem Moment "
      + "734,50 € Guthaben, 1.351,80 € diesen Monat und 1.012 offene Kunden.",
    ],
    howto: [
      "Startseite öffnen. Wenn dort ein oranger Kasten steht, sagt er, was los "
      + "ist — und der Knopf daneben versucht es neu.",
      "Vertriebsleitung: Der Punkt „Vertrieb“ ist wieder im Menü. Wenn er einmal "
      + "fehlt, melde es sofort — das heißt, dass eine Antwort ausgefallen ist.",
    ],
    important: true,
  },
  {
    id: "2026-08-19-betrag-und-empfaenger",
    date: "2026-08-19",
    category: "Behoben",
    title: "„0,80 €“ im Bestätigungsfenster — und der Kunde, dessen E-Mail nicht gefunden wurde",
    summary:
      "Zwei Fehler im Fenster „Das bekommt …“, das es seit gestern gibt. Beide "
      + "betreffen Geld beziehungsweise den Versand — beide sind weg.",
    changes: [
      "DER BETRAG WAR UM DEN FAKTOR 100 FALSCH. Im Fenster stand „FIAON Ultra "
      + "0,80 €“ statt 79,99 €, bei High End „1,00 €“ statt 99,99 €. Das war ein "
      + "Rechenfehler in der ANZEIGE — in der Datenbank standen immer die "
      + "richtigen Beträge, und jede Mail an einen Kunden trug ebenfalls den "
      + "richtigen. Wir haben 4.132 Zahlungsmails der letzten 30 Tage geprüft: "
      + "keine einzige mit einem falschen Betrag.",

      "NEU: EINE WARNMARKE AM BETRAG. Weicht der Betrag einer Bestellung vom "
      + "Katalogpreis ab, steht es jetzt im Fenster: „Ungewöhnlicher Betrag — "
      + "Katalogpreis wäre 79,99 €“. Dann bitte nachsehen, bevor der Kunde "
      + "überweist.",

      "DIE E-MAIL WURDE IM FENSTER NICHT GEFUNDEN. Bei Kunden, deren Adresse nur "
      + "in den Stammdaten steht (nicht an der Bestellung), sagte das Fenster "
      + "„Für diesen Kunden ist keine E-Mail-Adresse hinterlegt“ — während in der "
      + "Akte eine steht. Jetzt zeigt das Fenster die Adresse aus den Stammdaten "
      + "und sagt dazu, dass sie von dort kommt.",

      "OHNE ADRESSE IST „SENDEN“ JETZT SICHTBAR GESPERRT — grau statt blassblau. "
      + "Vorher sah der Knopf aus, als ginge er, und ein Klick hätte einen "
      + "Serverfehler erzeugt. Und direkt daneben steht ein Feld, in das ihr die "
      + "Adresse eintragen könnt; sie wird in der Akte gespeichert, danach geht "
      + "die Mail sofort raus.",

      "PREISE KOMMEN NUR NOCH AUS DEM KATALOG. In der Akte ließ sich der Betrag "
      + "früher frei eintippen, und ein Paketwechsel ließ den alten Betrag stehen "
      + "(dann hatte ein High-End-Kunde 59,99 € offen). Beides geht nicht mehr: "
      + "Der Betrag folgt dem Paket. Zwei Bonitätsauskünfte, die 99,99 € statt "
      + "74,00 € offen hatten, sind korrigiert.",
    ],
    howto: [
      "Kundenkarte → „Zahlungsdaten senden“ → das Fenster lesen, BEVOR ihr "
      + "bestätigt: Paket, Betrag, Verwendungszweck, Empfänger.",
      "Steht eine orange Marke am Betrag: nicht senden, sondern das Paket in der "
      + "Akte prüfen.",
      "Steht „keine Adresse“: das Feld im Fenster benutzen — kein Seitenwechsel "
      + "nötig.",
    ],
    important: true,
  },
  {
    id: "2026-08-19-knopf-geht-wieder",
    date: "2026-08-19",
    category: "Behoben",
    title: "„Ich kann keine Rechnung schicken“ — 91 Kunden mehr, die du erreichst",
    summary:
      "Florentine hat gemeldet, dass über 11 Kunden auf ihre Rechnung warten und "
      + "nichts rausgeht. Sie hatte recht, und es waren mehr als 11.",
    changes: [
      "WAS LOS WAR: Bei 139 Kunden in Florentines Liste sah die Karte so aus, als "
      + "ginge „Zahlungsdaten senden“ — und der Server hat trotzdem abgelehnt. Du "
      + "dr\u00fcckst, und nichts passiert. Zwei Gr\u00fcnde:",

      "1. DIE E-MAIL WURDE NICHT GEFUNDEN. Bei 21 Kunden stand die Adresse in den "
      + "Stammdaten, aber nicht an der Bestellung — und der Server hat nur an der "
      + "Bestellung nachgesehen. Er nimmt jetzt beide.",

      "2. DER ANTRAG GALT ALS UNFERTIG. Bei 63 Kunden stand der Antrag auf "
      + "„Zahlung ausstehend“ — also genau an der Stelle, wo eine Rechnung "
      + "hingeh\u00f6rt. Das System hat diesen Stand nicht als rechnungsreif gez\u00e4hlt "
      + "und geantwortet, der Antrag sei noch nicht fertig. Die \u00e4ltesten dieser "
      + "Kunden warten seit dem 2. Juli.",

      "DAS ERGEBNIS: Bei Florentine sind statt 154 jetzt 245 Kunden sendbar. Im "
      + "ganzen Bestand 911. Wenn bei dir Kunden lagen, bei denen der Knopf "
      + "„nichts getan“ hat — probier es noch einmal.",

      "UND DIE KARTE R\u00c4T NICHT MEHR: Ob gesendet werden kann, sagt jetzt der "
      + "Server, bei jedem \u00d6ffnen frisch. Steht ein Grund da, stimmt er auch — "
      + "vorher konnte die Karte etwas freigeben, das der Server ablehnt.",

      "STARTGESPR\u00c4CHE: Ein Kunde hat angerufen, weil er im Kalender keine Zeit "
      + "w\u00e4hlen konnte. Im Protokoll standen 38 Versuche von ihm, alle abgelehnt. "
      + "Die Seite bot Zeiten an, die Buchung wies sie ab. Behoben. Wenn ein Kunde "
      + "dir sagt, der Terminlink gehe nicht: Er hat wahrscheinlich recht gehabt.",
    ],
    howto: [
      "Kundenkarte → wenn „Zahlungsdaten senden“ da ist, geht es auch. Wenn ein "
      + "Grund dasteht, ist er echt (keine Adresse, keine Bestellung, alles "
      + "bezahlt oder Antrag noch im Formular).",
      "Steht „Der Antrag steht noch im Formular“: Da hilft ein Anruf, keine "
      + "Rechnung — der Kunde ist mitten in der Strecke stecken geblieben.",
      "Terminlink f\u00fcr ein Startgespr\u00e4ch: Der Kunde sieht jetzt 15 Minuten und "
      + "eine Onboarding-Kraft. Klappt eine Buchung nicht, steht der Grund auf der "
      + "Seite und die anderen Zeiten bleiben w\u00e4hlbar.",
    ],
    important: true,
  },
  {
    id: "2026-08-31-richtiges-paket",
    date: "2026-08-19",
    category: "Behoben",
    title: "Warum eure Rechnung jetzt immer das richtige Paket trägt",
    summary:
      "Florentine hat gemeldet, dass ein Kunde eine High-End-Rechnung bekam, "
      + "obwohl sie das Paket rausgenommen und Pro eingetragen hatte. Sie hatte "
      + "recht — und es lag nicht an ihr.",
    changes: [
      "WAS PASSIERT IST: Wenn du ein Paket rausnimmst, wird die Bestellung "
      + "archiviert. Beim Senden der Zahlungsdaten hat das System die archivierte "
      + "Bestellung trotzdem noch mitgezählt — und weil sie oft die zuletzt "
      + "angelegte war, gewann sie. Der Kunde bekam Betrag und Verwendungszweck "
      + "des Pakets, das gar nicht mehr gilt.",

      "WARUM DAS SCHLIMM WAR: Der Kunde überweist dann den falschen Betrag mit "
      + "dem falschen Verwendungszweck. Der Kontoabgleich findet das Geld nicht, "
      + "die Abo-Rate entsteht auf dem falschen Preis — und die Provision auch. "
      + "Betroffen waren 8 Mails in 14 Tagen, fünf davon an denselben Kunden.",

      "NEU: DU SIEHST VORHER, WAS RAUSGEHT. „Zahlungsdaten senden“ öffnet jetzt "
      + "ein kurzes Fenster mit Paket, Betrag, Verwendungszweck und "
      + "Empfängeradresse. Erst der zweite Klick sendet. Wenn ein Kunde mehrere "
      + "offene Buchungen hat, steht das ausdrücklich da: „2 offene Buchungen — "
      + "gesendet wird die neueste: Pro 59,99 €.“",

      "UND WENN DU GERADE GETAUSCHT HAST: Der Server prüft die Bestellung noch "
      + "einmal, bevor er sendet. Zeigt deine Karte noch das alte Paket, wird der "
      + "Versand ABGELEHNT mit dem Hinweis, was jetzt gilt — statt die falsche "
      + "Mail rauszuschicken. Lade dann die Seite neu und sende erneut.",

      "FALSCHE L\u00c4NDERVORWAHL BEHOBEN: Bei 18 Kunden aus \u00d6sterreich, der "
      + "Schweiz, Rum\u00e4nien und der Slowakei wurde die Nummer als DEUTSCHE "
      + "gew\u00e4hlt — da klingelte es bei einem Fremden. Das Land stand die ganze "
      + "Zeit in der Akte, es wurde nur nicht gelesen. Diese 18 sind ohne dein "
      + "Zutun wieder richtig anrufbar.",

      "NEUER FILTER „NUMMER NICHT W\u00c4HLBAR“: Bleibt eine Nummer \u00fcbrig, bei der "
      + "das System nicht wei\u00df, wohin sie geh\u00f6rt, steht sie in diesem Filter — "
      + "aktuell genau eine. Dort erg\u00e4nzt du das Land direkt an der Karte: "
      + "ausw\u00e4hlen, Vorschau lesen, speichern. Geraten wird nichts mehr: Eine "
      + "geratene Vorwahl ergibt eine g\u00fcltige Nummer, die einem anderen Menschen "
      + "geh\u00f6rt.",
    ],
    howto: [
      "Kundenkarte → „Zahlungsdaten senden“ → im Fenster pr\u00fcfen, ob Paket und "
      + "Betrag stimmen → „Jetzt senden“. Wenn dort etwas anderes steht, als du "
      + "erwartest: NICHT senden, sondern die Seite neu laden.",
      "Kundenliste → Filter „Nummer nicht w\u00e4hlbar“ → beim Kunden das Land "
      + "w\u00e4hlen → die Vorschau zeigt dir die fertige Nummer → speichern. Der "
      + "Z\u00e4hler im Filter geht um eins runter.",
      "Der Vorschlag beim Land kommt aus PLZ und Ort. Bitte einmal pr\u00fcfen — er "
      + "ist ein Vorschlag, kein Wissen.",
    ],
    important: true,
  },
  {
    id: "2026-08-31-telefon-mikrofon",
    date: "2026-08-19",
    category: "Behoben",
    title: "Vor dem ersten Anruf: Sprechprobe machen",
    summary:
      "Wir haben ausgewertet, warum Kunden „abnehmen und niemand spricht“. Zwei "
      + "Ursachen, beide behoben: ein stummes Mikrofon, das niemandem auffiel, und "
      + "eine Anzeige, die „im Gespräch“ sagte, w\u00e4hrend es beim Kunden noch klingelte.",
    changes: [
      "MACH EINMAL DIE SPRECHPROBE: Im Telefon steht jetzt ein Knopf "
      + "„Sprechprobe“. Er nimmt zwei Sekunden auf und spielt sie sofort ab. "
      + "H\u00f6rst du dich selbst, bist du sendebereit — das ist der einzige Beweis, "
      + "den du ohne Messtechnik f\u00fchren kannst. Bitte einmal am Morgen, bevor du "
      + "den ersten Kunden anrufst. Die Aufnahme verl\u00e4sst deinen Rechner nicht.",

      "ANRUFEN IST GESPERRT, WENN DEIN MIKROFON NICHTS LIEFERT: Bisher stand am "
      + "Balken „sehr leise“ und der Anruf ging trotzdem raus. Jetzt heißt der "
      + "Knopf „Mikrofon pr\u00fcfen“ und l\u00e4sst sich nicht dr\u00fccken, bis wieder etwas "
      + "ankommt. Das kostet dich einen Anruf, der ohnehin nichts geworden w\u00e4re — "
      + "und dem Kunden das Erlebnis, das unsere Nummer bei ihm verbrennt.",

      "DU KANNST DEIN MIKROFON JETZT AUSW\u00c4HLEN: Neu ist eine Liste "
      + "„Eingabeger\u00e4t“. Das war die Hauptursache: Die Telefonie nahm immer das "
      + "Standardger\u00e4t des Browsers — auch wenn das ein stummes Headset oder ein "
      + "Monitor-Mikrofon war, und du konntest nichts dagegen tun. Deine Wahl wird "
      + "gemerkt und beim Anruf wirklich benutzt.",

      "DIE ANZEIGE SAGT JETZT DIE WAHRHEIT: Nach dem Klick stand „IM GESPR\u00c4CH · "
      + "00:00“ mit laufender Uhr, obwohl es beim Kunden erst klingelte. Jetzt "
      + "steht „Verbinde …“, dann „Es klingelt beim Kunden“ und erst beim echten "
      + "Abheben „Im Gespr\u00e4ch“. Die Uhr l\u00e4uft erst dann. WICHTIG: Sprich nicht ins "
      + "Freizeichen — wenn du deine Begr\u00fc\u00dfung schon w\u00e4hrend des Klingelns sagst, "
      + "ist sie vorbei, sobald der Kunde dran ist.",

      "WARNUNG IM GESPR\u00c4CH: Kommt an deinem Mikrofon 8 Sekunden lang nichts an, "
      + "steht es rot im Gespr\u00e4chsfenster. Dann h\u00f6rt dich der Kunde vermutlich "
      + "nicht — Stummschalter am Headset pr\u00fcfen.",

      "FALSCHE L\u00c4NDERVORWAHL BEHOBEN: Bei Nummern ohne Vorwahl (die mit 0 "
      + "beginnen) hat das System bisher „+49“ geraten. Bei 18 Kunden war das "
      + "falsch — sie wohnen in \u00d6sterreich, der Schweiz, Rum\u00e4nien oder der "
      + "Slowakei. Da wurde eine fremde Nummer angerufen. Solche Nummern werden "
      + "jetzt ABGELEHNT statt geraten: Wenn du die Meldung „Ländervorwahl fehlt“ "
      + "siehst, erg\u00e4nze die Nummer in der Akte mit +43…, +49… oder +41…",
    ],
    howto: [
      "Telefon \u00f6ffnen \u2192 oben steht der Mikrofon-Kasten. Sag etwas: Schl\u00e4gt der "
      + "Balken gr\u00fcn aus, liefert dein Mikro. Bleibt er leer, w\u00e4hl unter "
      + "„Eingabeger\u00e4t“ ein anderes und dr\u00fcck „Sprechprobe“.",
      "Wenn „Anrufen“ zu „Mikrofon pr\u00fcfen“ wird, ist das kein Fehler der "
      + "Anwendung: Es kommt gerade nichts an deinem Mikrofon an.",
      "Im klingelnden Zustand: warten, bis der Kunde wirklich dran ist. Die "
      + "Anzeige sagt dir, wann.",
    ],
    important: true,
  },
  {
    id: "2026-08-30-tageslauf-waechter",
    date: "2026-08-18",
    category: "Behoben",
    title: "Die Automatik war 15 Tage aus — und niemand konnte es sehen",
    summary:
      "Der t\u00e4gliche Lauf, der Kunden verteilt und gebrochene Zahlungszusagen "
      + "auf den Tisch legt, hat 15 Tage nicht gearbeitet. 96 \u00fcberf\u00e4llige Zusagen "
      + "sind dadurch liegengeblieben. Beides ist behoben \u2014 und k\u00fcnftig f\u00e4llt es auf.",
    changes: [
      "WAS PASSIERT IST: Der Tageslauf durfte nur in der 6-Uhr-Stunde arbeiten. "
      + "War der Server in genau dieser Stunde nicht wach, war der Tag verloren \u2014 "
      + "und der n\u00e4chste, und der \u00fcbern\u00e4chste. Vom 03. bis zum 18.08. ist er kein "
      + "einziges Mal durchgekommen.",

      "WAS DADURCH LIEGENBLIEB: 96 \u00fcberf\u00e4llige Zahlungszusagen wurden nicht "
      + "eskaliert \u2014 die \u00e4lteste 33 Tage alt. Das sind Kunden, die Zahlung "
      + "versprochen haben und niemandem auf den Tisch gekommen sind. Sie stehen "
      + "in deiner Liste unter „\u00dcberf\u00e4llig“ \u2014 bitte sieh dort nach. Dazu 4 Kunden "
      + "ohne Zust\u00e4ndigen und 8 falsch eingestufte; beides ist nachgezogen.",

      "WAS JETZT ANDERS IST: Der Lauf fragt nicht mehr „ist es 6 Uhr?“, sondern "
      + "„ist der letzte erfolgreiche Durchlauf mehr als 20 Stunden her?“. Verpasst "
      + "er den Morgen, holt er beim n\u00e4chsten Takt nach \u2014 genau EINMAL, nicht "
      + "dreimal.",

      "UND ES F\u00c4LLT AUF: Jeder Lauf schreibt jetzt mit, wann er lief, wie lange "
      + "und mit welchem Ergebnis. Bleibt einer \u00fcber 26 Stunden aus, steht das mit "
      + "Ampel auf dem Verwaltungs-Dashboard \u2014 samt dem Satz, WAS dadurch "
      + "ausf\u00e4llt \u2014 und der Betreiber bekommt eine Mail.",

      "KEINE NACHTR\u00c4GLICHEN MAILS: Es wurden KEINE Mahnungen oder Erinnerungen "
      + "r\u00fcckwirkend verschickt. 15 Tage Mahnungen auf einmal w\u00e4ren f\u00fcr die Kunden "
      + "eine Lawine \u2014 und danach landen auch unsere richtigen Mails im Spam. Die "
      + "laufenden Mahnstufen holen die F\u00e4lle in den n\u00e4chsten Tagen von selbst ein.",
    ],
    howto: [
      "Schau in deiner Kundenliste unter „\u00dcberf\u00e4llig“: Dort stehen die Kunden mit "
      + "gebrochener Zahlungszusage. Bei Florentine 43, bei Daniel 27, bei Lucas 17, "
      + "bei Nikita 9 \u2014 die \u00e4ltesten zuerst.",
      "Wenn dir auff\u00e4llt, dass eine Automatik nicht arbeitet (keine Wiedervorlagen, "
      + "keine neuen Zuteilungen), sag es bitte sofort. Auf dem Dashboard der "
      + "Verwaltung steht jetzt, welcher Lauf steht.",
    ],
    important: true,
  },
  {
    id: "2026-08-30-teamfeedback-3",
    date: "2026-08-18",
    category: "Neu",
    title: "Euer Feedback, Teil 3: Termin-Art, Blockier-Knopf, Mikrofon-Balken",
    summary:
      "Ihr sieht jetzt bei jedem Termin, WAS f\u00fcr ein Gespr\u00e4ch es ist. Das "
      + "Forderungsmanagement hat den Blockier-Knopf. Und das Telefon zeigt vor "
      + "dem Anruf, ob dein Mikrofon liefert.",
    changes: [
      "TERMIN-ART \u00dcBERALL: Jeder Termin tr\u00e4gt eine Marke \u2014 „Onboarding“ "
      + "(bezahlt, freischalten), „Vertrieb“ (noch nicht bezahlt, beraten) oder "
      + "„R\u00fcckruf“ (selbst notiert). Im Kalender, in der oberen Leiste, in der "
      + "Termin-Zentrale und in der Startgespr\u00e4ch-Liste. Vorher stand dort „Kunde "
      + "hat gebucht“ \u2014 das sagt, WOHER der Termin kommt, aber nicht, worauf du "
      + "dich einstellen musst.",

      "BLOCKIER-KNOPF IM FORDERUNGSMANAGEMENT: Neues Ergebnis „Nummer blockiert "
      + "uns“. Es markiert die Nummer und legt die Rate 30 Tage still. Vorher "
      + "blieb dir nur „Nicht erreicht“ \u2014 und die Rate kam am n\u00e4chsten Tag "
      + "wieder, also hast du dieselbe Nummer gew\u00e4hlt, die dich wegdr\u00fcckt. Die "
      + "Mahnungen laufen weiter, nur der Anrufweg ist zu.",

      "MIKROFON-BALKEN VOR DEM ANRUF: „Der Kunde nimmt ab, aber es spricht "
      + "niemand“ \u2014 gemeldet und verstanden. Dass der Browser das Mikrofon "
      + "ERLAUBT hat, hei\u00dft nicht, dass es liefert: stummes Headset, falsches "
      + "Eingabeger\u00e4t, Schalter am Kabel. Sag einmal „Test“ und du SIEHST, ob es "
      + "ankommt \u2014 bevor ein Kunde in der Leitung ist.",

      "WARNUNG IM GESPR\u00c4CH: Liegt dein Eingang \u00fcber 10 Sekunden bei null, steht "
      + "es im Gespr\u00e4chsblatt: „Dein Mikrofon liefert kein Signal.“ Zehn Sekunden, "
      + "damit eine normale Sprechpause keinen Fehlalarm ausl\u00f6st.",

      "SCHUTZ F\u00dcR UNSERE RUFNUMMER: Es gibt jetzt eine Tagesgrenze (Vorgabe 100 "
      + "Anrufe je Nummer). Sehr viele Anrufe von einer Nummer f\u00fchren beim "
      + "Netzbetreiber zu einer Spam-Markierung \u2014 danach klingelt sie bei "
      + "NIEMANDEM mehr durch. Den Stand siehst du im Telefon-Panel, bevor der "
      + "Knopf nicht mehr geht. Im Normalbetrieb erreicht das niemand.",

      "VERST\u00c4NDLICHE ABLEHNUNG BEI DER TERMINBUCHUNG: Wenn ein Kunde einen Slot "
      + "w\u00e4hlt, der gerade weg ist, steht jetzt da, wie viele Zeiten noch frei "
      + "sind \u2014 statt nur „nicht mehr frei“. Und jeder Buchungsversuch wird "
      + "protokolliert, auch der erfolgreiche. Damit l\u00e4sst sich die Meldung "
      + "„Buchung klappt nicht zuverl\u00e4ssig“ endlich mit Zahlen pr\u00fcfen statt "
      + "sch\u00e4tzen.",
    ],
    howto: [
      "Telefon \u00f6ffnen \u2192 unter der Tastatur steht der Mikrofon-Balken. Sag etwas: "
      + "Schl\u00e4gt er gr\u00fcn aus, liefert dein Mikro. Bleibt er bernstein bei „kein "
      + "Signal“, pr\u00fcf den Stummschalter am Headset und das Eingabeger\u00e4t im Browser.",
      "Forderungsmanagement \u2192 „Ergebnis festhalten“ \u2192 „Nummer blockiert uns“.",
      "Kalender: Die Art steht als farbige Marke neben der Uhrzeit. Fahr mit der "
      + "Maus dar\u00fcber, dann steht da, worauf du dich einstellst.",
    ],
    important: true,
  },
  {
    id: "2026-08-30-teamfeedback-2",
    date: "2026-08-18",
    category: "Behoben",
    title: "Euer Feedback, Teil 2: Rufnummern, verpasste Termine, Stufen und Betreuer",
    summary:
      "Das +49 +49 im Forderungsmanagement ist weg \u2014 und es war schlimmer als "
      + "gedacht. Verpasste Termine lassen sich jetzt wirklich abschlie\u00dfen. Und "
      + "142 Kunden mit offener Rechnung lagen im kalten Fach.",
    changes: [
      "GEMELDET: „+49 +49 vor der Nummer im Forderungsmanagement.“ \u2014 URSACHE: "
      + "Der Vertrieb bekommt die Nummer fertig vom Server, das "
      + "Forderungsmanagement setzte sie selbst zusammen. Stand vor der Nummer "
      + "schon ein „+“, kam noch eins davor. GEMESSEN: 21 Zeilen. \u2014 SCHLIMMER: "
      + "Bei \u00f6sterreichischen Nummern ohne getrennte Vorwahl wurde „+49“ "
      + "davorgeh\u00e4ngt. H\u00e4tte man nur das doppelte Plus entfernt, h\u00e4ttet ihr einen "
      + "FREMDEN Menschen angerufen. \u2014 JETZT: Eine einzige Stelle berechnet die "
      + "Nummer, f\u00fcr Anzeige UND Wahl. 39 kaputte Nummern im Bestand sind "
      + "bereinigt. Ist eine Nummer nicht w\u00e4hlbar, steht der GRUND da statt "
      + "eines Knopfes, der ins Leere ruft.",

      "GEMELDET: „‚Nicht erschienen \u2014 bitte abschlie\u00dfen‘ h\u00e4ngt.“ \u2014 URSACHE: Der "
      + "Satz erschien bei JEDEM verpassten Termin, auch bei den l\u00e4ngst "
      + "abgearbeiteten \u2014 und es gab kein „Abschlie\u00dfen“. Wer nochmal dr\u00fcckte, "
      + "schrieb dasselbe nochmal: Die Karte verschwand kurz und war nach dem "
      + "n\u00e4chsten Laden zur\u00fcck. GEMESSEN: 19 von 47 verpassten Terminen waren "
      + "fertig und standen trotzdem da; bei einem Kollegen 26 St\u00fcck. \u2014 JETZT: "
      + "Ein Klick auf „Nicht erschienen“ schlie\u00dft den Vorgang \u2014 Fehlversuch "
      + "gez\u00e4hlt, Folge-Einladung l\u00e4uft, Karte weg. Stehen bleiben nur die, die "
      + "der Nachlauf markiert hat und die noch niemand bearbeitet hat.",

      "142 KUNDEN LAGEN IM FALSCHEN FACH: Gemeldet war „Kunden mit Zahlung "
      + "stehen auf Stufe C“. Das gibt es nicht (gepr\u00fcft: 0 F\u00e4lle) \u2014 aber die "
      + "gespeicherte Stufe wich bei 181 Menschen von der Berechnung ab. Bei 142 "
      + "davon stand Stufe C, obwohl eine RECHNUNG OFFEN ist. Die haben in "
      + "niemandes Arbeitsliste gelegen. Alle 188 sind nachgezogen \u2014 dein Bestand "
      + "kann dadurch gewachsen sein.",

      "88 BEZAHLTE HATTEN KEINEN ZUST\u00c4NDIGEN: Wer bezahlt hat, ohne vorher Stufe "
      + "A oder B zu sein (Direktzahler), fiel aus der Verteilung \u2014 vorher zu "
      + "fr\u00fch, nachher „ist ja schon Kunde“. Niemand f\u00fchrte sein Startgespr\u00e4ch. "
      + "Alle 88 sind jetzt zugeteilt; wer dokumentiert betreut wurde, ist bei "
      + "SEINEM Betreuer gelandet, nicht beim n\u00e4chstbesten.",

      "„OHNE BETREUER“ WAR TEILS EIN ANZEIGEFEHLER: Die Zahlungsansicht las den "
      + "Zust\u00e4ndigen von der BESTELLUNG statt von der Person. Nach "
      + "Zusammenf\u00fchrungen laufen die auseinander \u2014 GEMESSEN: bei 36 bezahlten "
      + "Bestellungen stand „ohne Betreuer“, obwohl einer eingetragen war. Jetzt "
      + "gilt die Person, die Bestellung nur als R\u00fcckfall.",

      "PROVISION: NIE MEHR EIN LEERES FELD. Wo eine Provision gebucht ist, steht "
      + "der Betrag. Wo die Wand griff, steht „Direktzahler \u2014 keine Provision“. "
      + "Wo beides fehlt (61 F\u00e4lle), steht „kein Vermerk \u2014 bitte pr\u00fcfen“. Ein "
      + "leeres Feld hat bisher nicht unterschieden, ob es keine Provision gibt "
      + "oder ob niemand nachgesehen hat.",
    ],
    howto: [
      "Forderungsmanagement: Der Anruf-Knopf steht nur noch da, wo die Nummer "
      + "wirklich w\u00e4hlbar ist. Fehlt die Vorwahl, steht das als Text daneben \u2014 "
      + "dann bitte in der Akte erg\u00e4nzen, danach ist der Knopf da.",
      "Kalender: Verpasste Termine mit „Nicht erschienen“ abschlie\u00dfen. Die Karte "
      + "verschwindet danach. Kommt sie zur\u00fcck, ist das ein Fehler \u2014 bitte melden.",
      "Deine Liste kann gewachsen sein: 142 Kunden mit offener Rechnung sind aus "
      + "dem kalten Fach nach vorn gewandert, und 88 bezahlte Kunden haben einen "
      + "Zust\u00e4ndigen bekommen.",
    ],
    important: true,
  },
  {
    id: "2026-08-30-teamfeedback",
    date: "2026-08-18",
    category: "Behoben",
    title: "Euer Feedback: was ihr gemeldet habt, was die Ursache war, was jetzt gilt",
    summary:
      "Dreizehn Meldungen. Zwei davon hatten dieselbe Ursache \u2014 eine einzige "
      + "fehlende Zeile. Und der Verdacht auf falsch zusammengef\u00fchrte Kunden hat "
      + "sich nach 742 nachgerechneten F\u00e4llen NICHT best\u00e4tigt.",
    changes: [
      "GEMELDET: „Bei verschiedenen Kunden erscheinen dieselben Stammdaten.“ — "
      + "URSACHE: Nicht die Zusammenf\u00fchrung. Das Telefon-Panel hat die Kundendaten "
      + "beim ERSTEN Anruf geladen und danach nie wieder. Ab dem zweiten Gespr\u00e4ch "
      + "standen dort die Daten des ersten Kunden \u2014 genau Paket, Offen, "
      + "Verwendungszweck, E-Mail und Ort. — JETZT: Die Daten geh\u00f6ren zum Kunden, "
      + "nicht zum Gespr\u00e4ch. Passt die Kennung nicht, steht „Wird geladen …“ da "
      + "statt fremder Angaben. Ein falscher Name am Telefon ist schlimmer als eine L\u00fccke.",

      "GEMELDET: „E-Mail erg\u00e4nzt \u2014 Versand bleibt trotzdem gesperrt.“ UND "
      + "„Produkt anlegen: keine Bestellung vorhanden.“ — URSACHE: Dasselbe Problem. "
      + "Nach jeder \u00c4nderung holt die Karte sich frisch \u2014 und die Antwort enthielt "
      + "die Bestellungen nicht. Die Karte hat sie dabei nicht nur nicht erneuert, "
      + "sondern GEL\u00d6SCHT. Deshalb wurde es schlimmer, je mehr ihr getan habt: Wer "
      + "die E-Mail nachtrug, sperrte sich damit den Versand. — JETZT: Die "
      + "Bestellungen sind immer dabei. E-Mail erg\u00e4nzen \u2192 sofort senden. Produkt "
      + "anlegen \u2192 sofort senden. Ohne Umweg.",

      "GEMELDET: „Ein Kunde steht bei Hans UND bei Diana.“ — URSACHE: Die Zuteilung "
      + "verteilte jede RATE einzeln an den mit der kleinsten Last. Wer mehrere "
      + "offene Raten hatte, landete bei zwei Menschen. Gemessen: 7 Kunden. — "
      + "JETZT: Ein Mensch, ein Zust\u00e4ndiger. Alle Raten eines Kunden geh\u00f6ren einem "
      + "von euch; neue Raten folgen dem, der schon zust\u00e4ndig ist. Die 7 F\u00e4lle sind "
      + "zusammengef\u00fchrt und stehen mit Begr\u00fcndung im Verlauf.",

      "GEMELDET: „Diana & Nikita gleichzeitig.“ — URSACHE: Beides war richtig. Ein "
      + "Kunde hat zwei Zust\u00e4ndige: einen im Vertrieb und einen im "
      + "Forderungsmanagement. Es stand nur nirgends, welcher welcher ist. — JETZT: "
      + "Zwei beschriftete Felder \u2014 „Betreuung Vertrieb“ und „Forderungsmanagement“. "
      + "Nie mehr ein unbeschriftetes „betreut von“. Ist niemand zust\u00e4ndig, steht "
      + "„niemand“ da statt eines leeren Feldes.",

      "GEPR\u00dcFT UND NICHT BEST\u00c4TIGT: Der Verdacht, die automatische "
      + "Zusammenf\u00fchrung habe \u00fcber Platzhalter (0000, info@, Firmennummern) fremde "
      + "Menschen verschmolzen. Nachgerechnet wurden alle 742 Zusammenf\u00fchrungen: "
      + "Kein einziger Fall betraf zwei verschiedene Menschen. Von 61 mehrfach "
      + "belegten Rufnummern geh\u00f6ren 58 zu genau EINEM Nachnamen \u2014 das ist "
      + "derselbe Mensch, mehrfach angelegt. Es wurde deshalb nichts getrennt: Ein "
      + "Undo h\u00e4tte Dubletten erzeugt, um ein Problem zu l\u00f6sen, das es nicht gibt.",

      "TROTZDEM H\u00c4RTER: K\u00fcnftig wird nicht mehr automatisch zusammengef\u00fchrt, wenn "
      + "ein hartes Merkmal widerspricht \u2014 anderer Nachname, anderes Geburtsdatum "
      + "oder Stra\u00dfe und PLZ gemeinsam abweichend. Solche Paare werden Kandidat und "
      + "warten auf einen Menschen. Ein vertipptes Geburtsdatum (eine Stelle) bleibt "
      + "zusammenf\u00fchrbar \u2014 sonst h\u00e4tte die Regel mehr kaputtgemacht als geholfen.",
    ],
    howto: [
      "Zahlungsdaten senden: Kunde \u00f6ffnen \u2192 fehlt die E-Mail, tr\u00e4gst du sie direkt "
      + "am Knopf ein \u2192 „Speichern“ \u2192 der Knopf ist sofort frei. Kein Neuladen n\u00f6tig.",
      "Kunde ohne Bestellung: „Produkt anlegen“ \u2192 Paket w\u00e4hlen \u2192 danach Zahlungsdaten "
      + "senden. Beides in einem Vorgang, ohne die Seite zu wechseln.",
      "Am Telefon: Klapp „Kundendaten“ im Panel auf. Steht dort „Wird geladen …“, "
      + "warte einen Moment \u2014 das ist die Absicherung, dass du NIE fremde Daten liest.",
      "Im Forderungsmanagement: Du siehst jetzt alle Raten eines Menschen, wenn er "
      + "dir geh\u00f6rt \u2014 nicht mehr einzelne Raten quer verteilt.",
    ],
    important: true,
  },
  {
    id: "2026-08-30-schaubilder",
    date: "2026-08-18",
    category: "Neu",
    title: "Die Academy hat jetzt Schaubilder \u2014 und die Mails siehst du wie am Handy",
    summary:
      "Drei gezeichnete \u00dcbersichten: der Kundenweg, die Stufen A/B/C als Trichter "
      + "und der Abo-Zyklus als Kreis. Dazu die Mail-Vorschau umschaltbar.",
    changes: [
      "DER KUNDENWEG ALS BILD: Antrag \u2192 Zahlung \u2192 Gate \u2192 Gespr\u00e4ch \u2192 Freischaltung \u2192 Abo, als eine Linie. Der Abzweig ins Forderungsmanagement geht gestrichelt nach unten \u2014 er ist der Ausnahmefall, nicht die Fortsetzung.",
      "MIT DEN ECHTEN ZAHLEN: „336 warten hier“ steht am Gate (bezahlte Kunden ohne Termin), „120 von 120 Terminen kamen aus einem verschickten Link“ \u00fcber dem Gespr\u00e4ch.",
      "DIE STUFEN A/B/C ALS TRICHTER: Die Breite zeigt die Menge, die Reihenfolge die Dringlichkeit. Darunter steht, warum: „Wer C zuerst anruft, arbeitet an der falschen Stelle.“",
      "DER ABO-ZYKLUS ALS KREIS: Jahrestag, Rechnung, T+1, Mahnstufen, Zahlung oder Sperre \u2014 und zur\u00fcck. Ein Abo hat kein Ende, nur einen Jahrestag.",
      "DIE MAIL-VORSCHAU IST UMSCHALTBAR: Desktop oder Handy. Die meisten Kunden lesen am Telefon \u2014 so siehst du, was sie sehen.",
      "F\u00dcR DIE LEITUNG: Eine eigene Schulungsseite (Mehr \u2192 Schulung) mit den drei Reisen, der Kernbotschaft, dem Stand des Teams und dem Funktionskatalog.",
      "UND IN DER TEAM-ZENTRALE steht bei jedem Menschen, wie weit er in der Academy ist \u2014 kein Urteil, nur ein Stand.",
    ],
    howto: [
      "Mehr \u2192 Academy \u2192 Reise \u00f6ffnen. Die Schaubilder stehen in den Kapiteln, zu denen sie geh\u00f6ren.",
      "Bei einer Mail: „Desktop“ / „Handy“ umschalten.",
      "Wenn du Bewegung im System abgeschaltet hast, stehen die Bilder still \u2014 vollst\u00e4ndig sichtbar.",
    ],
    link: { href: "/agent/academy", label: "Zur Academy" },
    important: false,
  },
  {
    id: "2026-08-29-produkt",
    date: "2026-08-18",
    category: "Behoben",
    title: "„Produkt anlegen“ geht jetzt \u2014 und Tauschen ist ein Klick",
    summary:
      "Der Knopf hat nichts getan. Das war unser Fehler: Die Funktion war im Server "
      + "fertig, aber es gab keinen Dialog dazu. Jetzt gibt es ihn.",
    changes: [
      "DAS WAR DER FEHLER: Der Knopf war ein Link auf eine Stelle, die es nicht gibt \u2014 deshalb passierte nichts. Die Funktion selbst war seit vier Tagen fertig, nur unerreichbar. Entschuldigung.",
      "JETZT: In der Kundenkarte steht „Produkt tauschen“ (wenn ein Paket offen ist) oder „Produkt hinzuf\u00fcgen“. Ein Klick \u00f6ffnet die Auswahl.",
      "TAUSCHEN IST EIN KLICK: Neues Paket w\u00e4hlen, „Tauschen“. Die alte offene Bestellung wird stillgelegt \u2014 der Kunde bekommt nur EINE Zahlungsaufforderung, mit neuem Verwendungszweck.",
      "DAS SCHON OFFENE PAKET IST GESPERRT: Man kann Pro nicht gegen Pro tauschen. Und die Bonit\u00e4tsauskunft ist gesperrt, wenn sie schon offen oder bezahlt ist.",
      "DIE ZAHLUNGSDATEN-MAIL TR\u00c4GT DIE NEUEN WERTE: neues Paket, neuer Betrag, neuer Verwendungszweck. Kein alter Wert bleibt stehen \u2014 das pr\u00fcfen wir jetzt Feld f\u00fcr Feld.",
      "STAMMDATEN AN DERSELBEN KARTE: Fehlt die E-Mail, kannst du sie direkt am gesperrten Zahlungsdaten-Knopf eintippen und speichern.",
      "UND F\u00dcR DIE LEITUNG: Florentine und Daniel k\u00f6nnen die Academy jetzt im Team-Portal pr\u00e4sentieren \u2014 Vollbild, gro\u00dfe Schrift, Pfeiltasten.",
    ],
    howto: [
      "Kundenkarte \u2192 „Produkt tauschen“ bzw. „hinzuf\u00fcgen“ \u2192 Paket w\u00e4hlen \u2192 best\u00e4tigen.",
      "Danach „Zahlungsdaten senden“ \u2014 die Mail hat automatisch die neuen Werte.",
      "Wenn etwas nicht geht: Der Knopf sagt jetzt, warum. Steht dort nichts und passiert nichts, bitte melden \u2014 genau das war der Fehler.",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
    important: true,
  },
  {
    id: "2026-08-28-academy-team",
    date: "2026-08-18",
    category: "Neu",
    title: "Die Academy ist f\u00fcr euch offen \u2014 deine Reise unter „Mehr“",
    summary:
      "Der komplette Ablauf deines Bereichs, Kapitel f\u00fcr Kapitel. Dein Stand wird "
      + "gespeichert \u2014 du kannst jederzeit aufh\u00f6ren und sp\u00e4ter weitermachen.",
    changes: [
      "MEHR \u2192 ACADEMY: Dort steht DEINE Reise. Vertrieb, Onboarding oder Forderungsmanagement \u2014 je nach Bereich. Die Leitung sieht alle drei.",
      "JEDES KAPITEL ZEIGT: was passiert (ein Satz), wer handelt, den Ablauf, die Zahlen dahinter \u2014 und einen Knopf zur echten Seite im System.",
      "„WARUM DIESER SCHRITT?“ steht bei jedem Kapitel zum Aufklappen. Nicht nur die Anleitung, sondern der Grund \u2014 fast jedes Kapitel gibt es, weil einmal etwas schiefging.",
      "DEIN STAND BLEIBT: Wenn du bei Kapitel 6 aufh\u00f6rst, geht es dort weiter. Zur\u00fcckbl\u00e4ttern kostet nichts.",
      "KEINE PR\u00dcFUNG, KEINE NOTE. Es steht nur da, wie weit du gekommen bist \u2014 damit die Leitung wei\u00df, mit wem sie noch einmal durchgehen sollte.",
      "AM HANDY: Ein Kapitel je Seite, gro\u00dfe Kn\u00f6pfe, nichts verrutscht.",
    ],
    howto: [
      "Mehr \u2192 Academy \u2192 Reise antippen \u2192 „Reise starten“.",
      "Mit „Weiter“ durchbl\u00e4ttern \u2014 am Rechner gehen auch die Pfeiltasten.",
      "Am Ende „Fertig“ \u2014 dann steht deine Reise als durchgearbeitet.",
      "Wenn dir etwas fehlt oder falsch klingt: Mehr \u2192 Feedback. Die H\u00e4lfte dieser Kapitel gibt es, weil jemand etwas gemeldet hat.",
    ],
    link: { href: "/agent/academy", label: "Zur Academy" },
    important: true,
  },
  {
    id: "2026-08-27-knopf",
    date: "2026-08-18",
    category: "Behoben",
    title: "Der Zahlungsdaten-Knopf sagt jetzt, warum er nicht geht \u2014 und was zu tun ist",
    summary:
      "Daniel hat gemeldet, dass sich die Zahlungsdaten nicht jedem schicken lassen. "
      + "Gemessen: bei 477 von 600 Kunden war der Knopf gesperrt \u2014 ohne zu sagen, warum.",
    changes: [
      "DAS WAR DAS PROBLEM: Der Knopf war grau, und der Grund stand nur im Tooltip \u2014 den sieht am Handy niemand.",
      "GEMESSEN an 600 Kunden der Tagesliste: 123 sendbar. Gesperrt: 219 ohne offene Bestellung, 165 ohne E-Mail-Adresse, 93 haben schon bezahlt. Meistens sperrt der Knopf also ZU RECHT \u2014 es fehlte die Auskunft.",
      "JETZT STEHT DER GRUND ALS TEXT am Knopf, in Bernstein: „Keine E-Mail-Adresse“, „Keine offene Bestellung“ oder „Alles bezahlt“.",
      "UND DER N\u00c4CHSTE SCHRITT DANEBEN: Fehlt die E-Mail, kannst du sie direkt dort eintippen und speichern \u2014 ohne die Seite zu wechseln. Danach ist der Knopf frei.",
      "GUT ZU WISSEN: Bei „Zahlung gemeldet“ ging es immer schon \u2014 genau dann fragen Kunden am h\u00e4ufigsten nach den Daten. Das betrifft 243 Personen.",
      "AU\u00dfERDEM: Die Zweig-Ampel in der Verwaltung ordnet Testmails jetzt \u00fcber eine eigene Adresse je Ereignis zu (dev+welcome@\u2026). Vorher wurde \u00fcber den Betreff geraten \u2014 bei 305 gefundenen Ereignissen passte „keins“.",
      "UND: Kunden mit Nummern-Anfrage rutschen nicht mehr zur\u00fcck in die Tagesliste. Der Nachtrag l\u00e4uft ab jetzt t\u00e4glich von selbst.",
    ],
    howto: [
      "Kundenkarte \u00f6ffnen. Ist der Zahlungsdaten-Knopf bernstein statt blau, steht der Grund darunter.",
      "Fehlt die E-Mail: ins Feld daneben tippen, „Speichern“, dann senden.",
      "Fehlt die Bestellung: „Produkt anlegen“ \u2192 f\u00fchrt in die Liste, dort „+ Kunde anlegen“.",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
    important: true,
  },
  {
    id: "2026-08-26-academy",
    date: "2026-08-18",
    category: "Neu",
    title: "Es gibt jetzt die FIAON Academy \u2014 so wird eingeschult",
    summary:
      "Drei Reisen durch die drei Abteilungen, Kapitel f\u00fcr Kapitel. Bildschirm teilen, "
      + "Reise starten, vorf\u00fchren \u2014 mit den echten Wegen im System.",
    changes: [
      "VERWALTUNG \u2192 FIAON ACADEMY: Drei Reisen \u2014 Vertrieb (12 Kapitel), Onboarding (15) und Forderungsmanagement (9).",
      "JEDES KAPITEL ZEIGT: was passiert (ein Satz, gro\u00df), wer handelt, den Ablauf, die Zahlen dahinter \u2014 und wenn eine Mail flie\u00dft, ihre echte Vorschau mit Absender und Betreff.",
      "KNOPF „PR\u00c4SENTIEREN“: Vollbild, gro\u00dfe Schrift, nur Pfeiltasten. F\u00fcr den geteilten Bildschirm im Einschulungsgespr\u00e4ch. Esc beendet.",
      "„WARUM DIESER SCHRITT?“ steht bei jedem Kapitel zum Aufklappen \u2014 die Begr\u00fcndung, nicht nur die Anleitung.",
      "DIE SIEBEN SCHRITTE DES STARTGESPR\u00c4CHS sind einzelne Kapitel, mit den echten Stichpunkten aus dem Cockpit. Wenn sich dort etwas \u00e4ndert, \u00e4ndert sich die Schulung mit.",
      "KEINE BILDER, SONDERN WEGE: Jedes Kapitel hat einen Knopf „live \u00f6ffnen“ zur echten Seite. So schult niemand veraltete Screenshots.",
      "AU\u00dfERDEM NEU: Die Termin-Zentrale (Verwaltung \u2192 Termin-Zentrale) zeigt alle Termine aller Mitarbeiter \u2014 mit Erledigt- und No-Show-Quote je Mensch und den bezahlten Kunden, die noch keinen Termin haben.",
    ],
    howto: [
      "Verwaltung \u2192 FIAON Academy \u2192 Reise w\u00e4hlen \u2192 „Reise starten“.",
      "Zum Vorf\u00fchren: „Pr\u00e4sentieren“ dr\u00fccken, dann mit den Pfeiltasten bl\u00e4ttern.",
      "Am Handy geht alles genauso \u2014 die Kapitel stapeln sich, nichts verrutscht.",
      "Kein Ton, kein Video: Die Academy erz\u00e4hlt in Text und zeigt echte Oberfl\u00e4chen.",
    ],
    link: { href: "/admin/schulung", label: "Zur FIAON Academy" },
    important: true,
  },
  {
    id: "2026-08-25-vollpfleger",
    date: "2026-08-18",
    category: "Neu",
    title: "Ihr k\u00f6nnt jetzt Kunden komplett anlegen \u2014 so geht's",
    summary:
      "Kunde am Telefon? Anlegen, Paket w\u00e4hlen, Zahlungsdaten schicken, Termin anbieten \u2014 "
      + "alles in einem Fenster, ohne die Verwaltung zu fragen.",
    changes: [
      "DAS GING VORHER NICHT: Es gab keine M\u00f6glichkeit, einen Kunden selbst anzulegen. Ihr hattet den Menschen am Telefon und musstet die Verwaltung bitten.",
      "JETZT: Kunden \u2192 Knopf „+ Kunde anlegen“. Vorname, Nachname, dazu E-Mail ODER Telefon. Paket aus der Liste (Preise stehen fest, nichts zu tippen). Fertig.",
      "WIR PR\u00dcFEN AUF DOPPELG\u00c4NGER, W\u00c4HREND IHR TIPPT: Steht der Mensch schon im System, seht ihr es sofort \u2014 mit dem Grund (E-Mail oder Nummer), dem betreuenden Kollegen und einem Knopf zur Akte. Kein zweiter Datensatz.",
      "DANACH BLEIBT DAS FENSTER OFFEN und zeigt drei Schritte: 1. Zahlungsdaten senden ODER kopieren (f\u00fcr WhatsApp) 2. Terminlink senden ODER kopieren 3. Zur Akte.",
      "WARUM DER TERMIN WICHTIG IST: Alle 120 gebuchten Termine kamen aus einem verschickten Link. Wer im Gespr\u00e4ch einen bekommt, bucht \u2014 sp\u00e4ter erreicht ihn niemand mehr.",
      "PRODUKT AN BESTEHENDE KUNDEN: In der Akte l\u00e4sst sich ein Paket hinzuf\u00fcgen. Ein Upgrade legt die alte offene Bestellung still \u2014 der Kunde bekommt nur EINE Zahlungsaufforderung. Die Bonit\u00e4tsauskunft geht zus\u00e4tzlich, aber nur einmal.",
      "STAMMDATEN: Name, E-Mail, Telefon, Adresse und Geburtsdatum k\u00f6nnt ihr bei euren Kunden \u00e4ndern. Jede \u00c4nderung steht im Verlauf, und die alte Nummer bleibt als Nebennummer erhalten \u2014 ruft der Kunde von ihr an, wird er erkannt.",
      "WAS NICHT GEHT: Preise tippen (die kommen aus dem Katalog) und bezahlte Bestellungen \u00e4ndern. Beides w\u00fcrde in Rechnung und Provision landen.",
    ],
    howto: [
      "Kunden \u2192 „+ Kunde anlegen“ \u2192 Name + E-Mail oder Telefon \u2192 Paket \u2192 anlegen.",
      "Erscheint der Doppelg\u00e4nger-Hinweis: Ist es derselbe Mensch? Dann „Akte \u00f6ffnen“ und dort ein Produkt hinzuf\u00fcgen.",
      "Nach dem Anlegen: Zahlungsdaten senden (oder kopieren und in WhatsApp einf\u00fcgen), dann Terminlink.",
      "Am Handy geht alles genauso \u2014 die Felder stapeln sich, die Kn\u00f6pfe sind gro\u00df genug.",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
    important: true,
  },
  {
    id: "2026-08-24-reste",
    date: "2026-08-18",
    category: "Behoben",
    title: "Sieben zahlende Kunden standen t\u00e4glich auf der Liste \u2014 ohne dass ihr etwas tun konntet",
    summary:
      "Wer per Mail um seine Nummer gebeten wird, verschwindet f\u00fcr sieben Tage aus der Tagesliste. "
      + "Bei sieben Kunden war das nie gesetzt worden \u2014 sie kamen jeden Morgen wieder.",
    changes: [
      "DAS WAR DAS PROBLEM: Ihr habt einem Kunden die Nummer-Korrektur-Mail geschickt. Danach k\u00f6nnt ihr nichts tun \u2014 die Nummer stimmt nicht, die Antwort steht beim Kunden. Sieben solche F\u00e4lle standen trotzdem jeden Tag auf der Liste, alle mit gemeldeter Zahlung.",
      "Jetzt sind sie f\u00fcr sieben Tage im Wartezustand und kommen von selbst zur\u00fcck: wenn der Kunde seine Nummer eintr\u00e4gt, wenn er einen Termin bucht, oder wenn die sieben Tage um sind. Niemand muss daran denken.",
      "Sie sind NICHT verschwunden: Filter „Wartend“ zeigt sie. Es wurde auch keine zweite Mail geschickt \u2014 die Anfrage ist ja raus.",
      "NOTIZPFLICHT BEI „ERREICHT \u2014 SONSTIGES“: In der Kundenliste konnte man dieses Ergebnis ohne Notiz speichern (im Softphone ging das nie). Jetzt braucht es \u00fcberall mindestens 10 Zeichen \u2014 mit Z\u00e4hler, der sagt, wie viele noch fehlen.",
      "Warum: „Sonstiges“ ohne Notiz ist ein verlorenes Gespr\u00e4ch. Der n\u00e4chste Anrufer f\u00e4ngt bei Null an und fragt dasselbe noch mal.",
      "ZUSTELLPROTOKOLL DURCHSUCHBAR (Verwaltung): Filter nach Zeitraum, Ereignis und Empf\u00e4nger (Name ODER Adresse), 50 je Seite, CSV-Export des gefilterten Ausschnitts. Jede Zeile klappt auf und zeigt die Zustellkette mit Zeiten.",
    ],
    howto: [
      "Falsche Nummer wie bisher erfassen \u2014 der Wartezustand wird automatisch gesetzt.",
      "Wartende sehen: Kundenliste \u2192 Filter „Wartend“.",
      "Bei „Erreicht \u2014 Sonstiges“: kurz schreiben, was besprochen wurde. Ein Satz gen\u00fcgt.",
      "Protokoll: Verwaltung \u2192 E-Mail-Events \u2192 ganz unten (oder „Zum Zustellprotokoll“ oben).",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
    important: true,
  },
  {
    id: "2026-08-23-geduld",
    date: "2026-08-17",
    category: "Behoben",
    title: "Die Zweig-Pr\u00fcfung gab zu fr\u00fch auf \u2014 34 Zweige waren zu Unrecht rot",
    summary:
      "Der Pr\u00fcflauf meldete „Testmail kam nicht an“ f\u00fcr 34 Ereignisse \u2014 obwohl die Mails "
      + "im Postfach lagen. Brevo tr\u00e4gt Zustellungen mit 1\u20133 Minuten Verzug ein, wir fragten nach 25 Sekunden.",
    changes: [
      "DAS WAR DAS PROBLEM: Wir haben den Lauf schneller gemacht (von 2 Minuten auf 34 Sekunden) \u2014 und dabei zu schnell. Brevo braucht 1 bis 3 Minuten, bis eine Zustellung in seiner Statistik steht.",
      "JETZT FRAGEN WIR MEHRMALS: Erste Nachfrage nach 30 Sekunden, dann alle 30 Sekunden, bis zu 4 Minuten. Sind alle Zweige in Ordnung, ist der Lauf nach etwa einer Minute fertig \u2014 nur bei echten L\u00fccken wartet er l\u00e4nger.",
      "Die Anzeige z\u00e4hlt jetzt mit: „L\u00e4uft seit 45 s \u00b7 n\u00e4chste Nachfrage in 15 s“. Bitte NICHT abbrechen \u2014 ein Abbruch war der Grund f\u00fcr die falschen roten Marken.",
      "NEUER KNOPF „NUR NACHSEHEN“: Fragt Brevo erneut, OHNE neue Probemails zu schicken. Falls ein Lauf zu fr\u00fch aufgegeben hat: einmal dr\u00fccken, dann werden die Zweige gr\u00fcn, deren Mails inzwischen angekommen sind.",
      "FOLLOW-UP 48H F\u00c4LLT RAUS: Dieses Ereignis wird nie mehr gefeuert (gemessen: null Vers\u00e4nde). Es bekam trotzdem eine Probemail und z\u00e4hlte als „Zweig fehlt“. Jetzt steht es als „veraltet \u2014 darf in Make gel\u00f6scht werden“ und z\u00e4hlt nirgends mit. Aus 35 werden 34 echte Ereignisse.",
      "BESSERE FEHLERMELDUNG: Klemmt es, steht jetzt dabei, welche Adresse gesucht wurde, in welchem Zeitfenster und wie viele Brevo-Ereignisse insgesamt gefunden wurden. Bei 0 gefundenen sagt der Text ausdr\u00fccklich, dass es NICHT am Zweig liegt.",
    ],
    howto: [
      "Verwaltung \u2192 E-Mail-Events. Zuerst einmal „Nur nachsehen“ dr\u00fccken \u2014 das holt die Ergebnisse der letzten L\u00e4ufe nach, ohne neue Mails.",
      "F\u00fcr einen frischen Lauf: Testadresse oben eintragen, dann „Alle Zweige pr\u00fcfen“. Fenster offen lassen, bis zu 4 Minuten.",
      "Steht „Zweig fehlt“: Die Liste zum Kopieren steht darunter \u2014 damit in Make nachsehen.",
      "Steht „Pr\u00fcfung gest\u00f6rt“: Nichts tun, das ist unsere Baustelle.",
    ],
    link: { href: "/admin/events", label: "Zu den E-Mail-Events" },
    important: true,
  },
  {
    id: "2026-08-22-bonitaet",
    date: "2026-08-17",
    category: "Behoben",
    title: "Kunden wurden zum Kauf aufgefordert, obwohl sie schon bezahlt hatten",
    summary:
      "35 zahlende Kunden hatten ihre Bonit\u00e4tsauskunft bezahlt und sahen im Portal trotzdem "
      + "„Bonit\u00e4ts-Check starten“. 31 weitere hatten ihre Auskunft selbst hochgeladen \u2014 und sahen dasselbe.",
    changes: [
      "DAS WAR DAS PROBLEM: Es gab DREI getrennte Angaben \u2014 „hat bezahlt“, „Dokument liegt vor“, „Dokument gepr\u00fcft“. Jede Ansicht mischte sie anders. Deshalb forderte das Portal Menschen zum Kauf auf, die l\u00e4ngst bezahlt hatten.",
      "Jetzt gibt es EINEN Status mit sechs Stufen: keine Auskunft \u00b7 bestellt, Zahlung offen \u00b7 bezahlt, wird beschafft \u00b7 liegt zur Pr\u00fcfung \u00b7 gepr\u00fcft \u00b7 beanstandet. Portal, Akte und Verwaltung zeigen dasselbe.",
      "WICHTIG F\u00dcR EUCH: 35 Auskunft-Dokumente liegen zur Pr\u00fcfung \u2014 und KEINES ist gepr\u00fcft. In der Akte steht jetzt „Ein Mitarbeiter muss das Dokument pr\u00fcfen“. Vorher hat das niemand gesehen.",
      "Im Portal steht neben dem Kauf jetzt: „Du hast deine Auskunft schon? Dann lade sie einfach hoch \u2014 du musst nichts kaufen.“ Wer seine Auskunft zu Hause hat, muss keine 74 \u20ac ausgeben.",
      "PAKET-BEZEICHNUNGEN: 39 bezahlte Bestellungen zeigten kein Paket. F\u00fcnf konnten wir aus dem Betrag zur\u00fcckholen (7,99 / 79,99 / 99,99 \u20ac sind eindeutig). Bei den anderen 34 gibt es keinen Hinweis \u2014 dort steht jetzt „Paket unbekannt \u00b7 nachtragen“ statt eines Striches.",
      "Wir raten das Paket NICHT: Ein geratener Name landet in der Rechnung und in der Provisionsrechnung. Bitte im Gespr\u00e4ch kl\u00e4ren und eintragen.",
    ],
    howto: [
      "Auskunft-Dokumente pr\u00fcfen: Kundenakte \u2192 Reiter SCHUFA \u2192 „SCHUFA genehmigen“ oder „Neues Dokument anfordern“.",
      "Steht in einer Liste „Paket unbekannt \u00b7 nachtragen“: Kunde anrufen, Paket kl\u00e4ren, in der Akte eintragen.",
      "Fragt ein Kunde nach seiner Auskunft: Die Akte sagt jetzt genau, woran es liegt und wer dran ist.",
    ],
    link: { href: "/admin/kunden", label: "Zur Kunden-Zentrale" },
    important: true,
  },
  {
    id: "2026-08-21-zweigampel",
    date: "2026-08-17",
    category: "Behoben",
    title: "Die „35 Zweige fehlen“-Meldung war unser Fehler, nicht euer",
    summary:
      "Die Zweigpr\u00fcfung meldete bei allen 35 Ereignissen einen Fehler \u2014 obwohl die Mails ankamen. "
      + "Schuld war eine falsche Abfrage in unserem Code. Und der Pr\u00fcflauf dauert jetzt 30 Sekunden statt zwei Minuten.",
    changes: [
      "DAS WAR DAS PROBLEM: Unsere Abfrage an Brevo fragte nach Daten „bis morgen“. Brevo lehnt Zukunftsdaten ab \u2014 mit einem Fehler, den die Seite als „35 Zweige fehlen“ anzeigte. Die Zweige waren die ganze Zeit in Ordnung.",
      "DREI ZUST\u00c4NDE STATT ZWEI: Die Ampel unterscheidet jetzt „best\u00e4tigt“, „Zweig fehlt“ und „Pr\u00fcfung gest\u00f6rt“. Der dritte z\u00e4hlt NICHT als fehlender Zweig \u2014 er hei\u00dft nur: Wir konnten nicht nachsehen.",
      "Ist der Fehler bei uns, steht das jetzt dran: eine violette Marke „unser Fehler“, dazu der Satz „Nichts in Make zu tun“ und Brevos Originalantwort zum Aufklappen.",
      "SCHNELLER: Der Pr\u00fcflauf schickte 35 Mails einzeln und wartete jedes Mal. Jetzt gehen alle sofort raus, dann wird EINMAL bei Brevo nachgesehen \u2014 etwa 30 Sekunden statt zwei Minuten.",
      "NEUE SEITENORDNUNG: Oben die Ampel und „Alle Zweige pr\u00fcfen“, dann die Ereignisliste, GANZ UNTEN das Zustellprotokoll. Ihr musstet vorher an einer 14-Tage-Liste vorbeiscrollen. Ein Sprungknopf f\u00fchrt direkt zum Protokoll.",
    ],
    howto: [
      "Verwaltung \u2192 E-Mail-Events \u2192 „Alle Zweige pr\u00fcfen“. Vorher oben eine Testadresse eintragen.",
      "Steht „Pr\u00fcfung gest\u00f6rt“: Nichts tun \u2014 das ist unsere Baustelle, nicht Make.",
      "Steht „Zweig fehlt“: Dann lohnt der Blick ins Make-Szenario. Die Liste zum Kopieren steht darunter.",
    ],
    link: { href: "/admin/events", label: "Zu den E-Mail-Events" },
    important: true,
  },
  {
    id: "2026-08-20-eine-quelle",
    date: "2026-08-17",
    category: "Behoben",
    title: "Warum eure E-Mail-Probleme jetzt vorbei sind",
    summary:
      "169 Kunden konnten keine Mail bekommen — obwohl ihre Adresse im System stand. "
      + "Sie stand nur an der falschen Stelle. Das ist behoben, und es kann nicht wiederkommen.",
    changes: [
      "DAS WAR DAS PROBLEM: Eine E-Mail-Adresse konnte an der BESTELLUNG stehen, aber nicht am KUNDEN. Der Versand liest den Kunden — also fand er keine Adresse und tat nichts. Gemessen: 169 Menschen betroffen, davon 17 zahlende Kunden.",
      "Genau das waren die zwei Fälle, die ihr gemeldet habt. Beide haben jetzt ihre Adresse am Kunden — der Versand findet sie.",
      "ES KANN NICHT WIEDERKOMMEN: Ab jetzt wandert jede Adresse und jede Nummer automatisch an den Kunden, egal wo sie eingetragen wird — Antragsformular, Lead, Kundenakte, Import. Es gibt keinen Weg mehr daran vorbei.",
      "Trägt jemand eine ZWEITE Adresse ein, behält der Kunde seine erste, und die neue wird als Nebenadresse gespeichert. Die Suche findet beide. Nichts geht verloren, nichts überschreibt sich.",
      "DOPPELTE KUNDEN: Weil die Adressen jetzt am Kunden stehen, findet das System Doppelgänger, die vorher unsichtbar waren. Aus 3 Vorschlägen wurden 37.",
      "Ein Teil davon war früher schon abgelehnt worden („nur der Name passt, kein zweiter Beweis“) — damals richtig, weil die E-Mail fehlte. Jetzt gibt es den zweiten Beweis, und die Vorschläge kommen wieder.",
      "E-MAIL-EVENTS: Die gelben Marken „nicht bestätigt“ bedeuten NICHT, dass Zweige fehlen. Es fehlt ein Zugangsschlüssel zum Mail-Anbieter — ohne ihn kann die Plattform die Zustellung nicht nachprüfen. Das steht jetzt als Karte ganz oben, statt euch rätseln zu lassen.",
      "Und „E-Mail-Events“ hat ein eigenes Zeichen im Menü — vorher dasselbe wie „Mail-Zentrale“ direkt darüber.",
    ],
    howto: [
      "Nichts zu tun — die Umstellung ist gelaufen.",
      "Wenn ihr eine Adresse oder Nummer ändert: Einfach wie bisher in der Kundenakte. Sie landet automatisch an der richtigen Stelle.",
      "Doppelte Kunden: Verwaltung → Dubletten. Dort stehen die 37 Vorschläge mit Begründung.",
      "Wichtig: Zusammenführen ist nicht umkehrbar. Bei Zweifel „keine Dublette“ mit Begründung — Vater und Sohn heißen manchmal gleich.",
    ],
    link: { href: "/admin/dubletten", label: "Zu den Dubletten" },
    important: true,
  },
  {
    id: "2026-08-20-ablauf",
    date: "2026-08-17",
    category: "Neu",
    title: "Der Kundenstatus stimmt jetzt · Kundenakte mit Ablauf-Leiste · 364 Kunden warten auf ihr Startgespräch",
    summary:
      "Bisher stand bei fast jedem bezahlten Kunden „Aktiv“ — auch ohne Startgespräch. "
      + "Jetzt wird der Status aus dem echten Ablauf berechnet, und du siehst in einer Sekunde, wo ein Kunde steht.",
    changes: [
      "DER STATUS WAR FALSCH: Bei 364 von 365 bezahlten Kunden stand „Aktiv · Freigeschaltet“ — obwohl NULL davon je ein Startgespräch geführt hatte. Die Anzeige las eine gespeicherte Spalte statt zu rechnen.",
      "Jetzt gibt es drei klare Zustände: „Kein Zugang“ (nicht bezahlt), „Wartet auf Startgespräch“ (bezahlt, Gespräch fehlt), „Voll aktiv“ (Gespräch geführt). Portal, Akte und dein Cockpit zeigen ALLE dasselbe.",
      "364 KUNDEN SEHEN JETZT DAS GATE: Alle bezahlten Kunden ohne Startgespräch sehen beim nächsten Login die Terminwahl — Bestand eingeschlossen. Sie bekommen keine Mail-Flut: Die Einladung läuft gestaffelt mit höchstens 50 am Tag.",
      "Und sie können wirklich buchen: Weil es noch keinen Onboarding-Mitarbeiter gibt, stellen Vertrieb und Leitung die Termine (5 Zeiten je Tag). Ohne diesen Rückfall hätten 364 Menschen vor einer Tür ohne Termine gestanden.",
      "DEINE KUNDENAKTE: Im Kopf steht jetzt eine ABLAUF-LEISTE — Antrag ✓ · Zahlung ✓ · Startgespräch ○ · Auskunft ○ · Voll aktiv ○ · Abo läuft. Darunter „Nächster Schritt“ mit Knopf. Du siehst in einer Sekunde, was zu tun ist.",
      "Derselbe Kopf steht in deiner Kunden-Schublade im Vertriebs-Cockpit — ein Bauteil, keine zwei Fassungen mehr.",
      "GATE MIT ZWEI KARTEN: Der Kunde sieht Startgespräch UND Bonitätsauskunft (74 €) gleichzeitig, mit Fortschrittsleiste. Die Auskunft ist als „freiwillig“ gekennzeichnet — sie ist keine Bedingung für die Freischaltung.",
      "HÄRTEFÄLLE: In der Akte gibt es „Onboarding-Pflicht aussetzen“ — mit Grund (Pflicht) und deinem Namen, im Kundenverlauf protokolliert. Für Kunden, die wirklich kein Gespräch führen können.",
    ],
    howto: [
      "Kundenakte öffnen: Im Kopf steht die Ablauf-Leiste und darunter „Nächster Schritt“.",
      "Steht dort „Startgespräch einladen“, drück „Einladung senden“ — der Kunde bekommt den Terminlink.",
      "Im Vertriebs-Cockpit: Kunde anklicken, der Kopf zeigt dasselbe Bild.",
      "Härtefall: Akte → „Onboarding-Pflicht aussetzen“ → Grund eintragen. Ohne Grund geht es nicht.",
      "Startgespräche führen kannst du selbst — solange es keinen Onboarding-Mitarbeiter gibt, kommen die Termine zu Vertrieb und Leitung.",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
    important: true,
  },
  {
    id: "2026-08-19-datenkosmetik",
    date: "2026-08-17",
    category: "Behoben",
    title: "Paketnamen und Kundennamen werden jetzt richtig angezeigt",
    summary:
      "Im Kundenportal stand „Guten Abend, Justin .\u201c mit hängendem Punkt und in der "
      + "Paket-Kachel nur „Maximum)\u201c. Beides ist behoben — auch in Mails und Listen.",
    changes: [
      "PAKETNAMEN: 6.589 von 6.852 Bestellungen trugen einen Zeilenumbruch mitten im Paketnamen "
      + "(„FIAON High End\u201c / „(Das Maximum)\u201c). Überall, wo der Name einzeilig gebraucht wird "
      + "— Kacheln, Betreffzeilen, Listen, Rechnungen — brach die Anzeige ab.",
      "7.163 Zeilen bereinigt. Und die Ursache ist weg: Die Paketliste im Antrag trennt jetzt Namen und Beisatz, und der Server räumt beim Speichern zusätzlich auf.",
      "KUNDENNAMEN: 1.247 Vornamen und 1.122 Nachnamen hatten ein Leerzeichen am Rand "
      + "(„Violeta \u201c). Daraus wurde in jeder Anrede „Hallo Violeta ,\u201c und im Portal "
      + "„Guten Abend, Violeta .\u201c.",
      "2.642 Felder bereinigt, in Bestellungen und Personen. Ab jetzt räumt der Server bei JEDEM Weg auf: Antrag, deine Stammdaten-Korrektur, Lead-Eingang und Lead-Import.",
      "Geändert wird nur Leerraum — kein Buchstabe, keine Groß-/Kleinschreibung. Ein Name gehört dem Menschen.",
      "PAKET-KACHEL: Sie zeigte „Maximum)\u201c — das letzte Wort samt Klammer. Jetzt steht dort "
      + "„High End\u201c. Das war ein eigener Fehler, den der Zeilenumbruch nur verdeckt hatte.",
    ],
    howto: [
      "Du musst nichts tun. Wenn du einen Namen korrigierst, räumt der Server Leerzeichen automatisch weg.",
      "Falls dir irgendwo noch ein abgeschnittener Paketname auffällt: melde ihn — dann ist dort "
      + "noch eine Stelle, die den Namen zerlegt.",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
  },
  {
    id: "2026-08-19-kundensicht",
    date: "2026-08-17",
    category: "Neu",
    title: "Portal ansehen als Kunde (Leitung) · „Wir rufen an“ steht jetzt überall · Nummer groß im Cockpit",
    summary:
      "Die Vertriebsleitung kann das Kundenportal so sehen, wie der Kunde es sieht — Nur-Ansicht. Und auf der Terminseite steht unübersehbar, dass angerufen wird.",
    changes: [
      "PORTAL ANSEHEN (nur Vertriebsleitung): In der Kunden-Schublade unter „Verwaltung“ steht „Portal ansehen als [Vorname]“. Öffnet das echte Kundenportal in einem neuen Tab — genau so, wie der Kunde es sieht.",
      "NUR-ANSICHT: In dieser Sitzung ist JEDE Aktion abgeschaltet. Du kannst nichts bestellen, melden, hochladen oder ändern — auch nicht versehentlich. Ein blauer Balken oben zeigt durchgehend, dass du im Portal eines anderen bist.",
      "30 MINUTEN, dann ist Schluss. Start und Ende stehen im Verlauf des Kunden — das ist Absicht: Wenn ein Kunde fragt, wer in sein Konto gesehen hat, muss die Antwort dort stehen.",
      "NUR EIGENE UND ZUGEWIESENE Kunden. Bei einem fremden Kunden sagt der Server, warum es nicht geht. Agenten ohne Leitungsrolle haben diesen Knopf nicht.",
      "„WIR RUFEN AN“: Auf der Terminseite und in der Startgespräch-Tafel steht jetzt in einer eigenen Zeile mit Telefon-Zeichen: „[Name] ruft dich zur vereinbarten Zeit an — halte dein Telefon bereit.“ Vorher stand das am Ende eines Absatzes und wurde überlesen.",
      "Der Grund: Wer heute einen Termin bucht, erwartet einen Video-Link und sitzt dann vor dem Rechner, während sein Telefon klingelt. Danach glaubt er, WIR hätten uns nicht gemeldet.",
      "Derselbe Satz fährt jetzt auch in der Bestätigungs- und Erinnerungsmail mit.",
      "COCKPIT: Die Rufnummer steht GROSS im Kopf, in Gruppen und zum Ablesen — mit Anrufen-Knopf daneben. Wenn das Softphone gerade nicht will, wählst du vom Handy, ohne im Gesprächsblatt zu suchen.",
      "Fehlt die Nummer ganz, steht das jetzt als Warnung im Kopf statt als leere Stelle.",
    ],
    howto: [
      "Kunden-Schublade öffnen → Reiter „Verwaltung“ → „Portal ansehen als …“. Neuer Tab geht auf.",
      "Oben im blauen Balken steht der Name des Kunden und die Restzeit. „Beenden“ bringt dich zurück.",
      "Wenn du im Portal etwas anklickst, das etwas verändern würde, kommt ein Hinweis „Nur-Ansicht“ — nichts passiert.",
      "Startgespräch: Die Nummer im Kopf ist antippbar (wählt am Gerät) — oder „Anrufen“ für das Softphone.",
    ],
    link: { href: "/agent/vertrieb", label: "Zum Vertriebs-Cockpit" },
    important: true,
  },
  {
    id: "2026-08-18-kundenweg",
    date: "2026-08-17",
    category: "Neu",
    title: "Deine Leads bekommen jetzt dauerhaft Post · Nur noch 5 Termine je Tag · 15 € je Startgespräch",
    summary:
      "Die Mail-Strecke an Leads endet nicht mehr nach sechs Mails. Kunden sehen weniger freie Termine — das lässt den Kalender voll wirken. Und Startgespräche werden vergütet.",
    changes: [
      "LEADS BEKOMMEN DAUERHAFT POST: Bisher endete die Strecke nach sechs Mails, danach war Funkstille. Gemessen: 1.483 deiner Leads standen an diesem Ende und bekamen nichts mehr — 2.700 warten insgesamt auf eine Fortsetzung. Und 23 Kunden kamen erst NACH der achten Mail.",
      "Neuer Takt: Tag 1, 3, 7, 14, 30 — danach einmal im Monat, ohne Ende. Zwölf verschiedene Texte wechseln sich ab, damit nie zweimal dasselbe kommt.",
      "STOPP HEISST STOPP: Sobald ein Lead einen Antrag stellt, hört die Strecke auf — dann rufst DU an, und niemand bekommt beides. Ebenso bei Zahlung, Abmeldung oder toter Adresse.",
      "Jede Mail hat jetzt einen Abmelde-Link. Wer klickt, ist sofort draußen. Das ist besser als der Spam-Knopf, der alle unsere Mails mit runterzieht.",
      "NUR NOCH 5 TERMINE JE TAG: Ein Kunde sah 27 freie Zeiten pro Tag — das sagt „hier ist nichts los“. Jetzt sieht er fünf, verteilt über den Tag. Deine Verfügbarkeit ändert sich NICHT, nur was der Kunde sieht.",
      "BONITÄTSAUSKUNFT AN DER RICHTIGEN STELLE: Nach dem Buchen des Startgesprächs sieht der Kunde die Auskunft (74 €) mit Kopierknöpfen für IBAN und Verwendungszweck. Gemessen: 287 bezahlte Kunden haben noch keine.",
      "STARTGESPRÄCH: Neuer Pflichtschritt „Abo-Klarheit“ — laufende Kosten, Kündigungsweg, und dass die 74 € einmalig sind. Mit Notizpflicht. Jeder Streitfall beginnt mit „Ich dachte, das war einmalig“.",
      "15 € JE ERLEDIGTES STARTGESPRÄCH, automatisch gutgeschrieben. Genau eine Gutschrift je Kunde — ein zweites Gespräch mit demselben Menschen bringt keine zweite.",
    ],
    howto: [
      "Für die Lead-Strecke musst du nichts tun — sie läuft von selbst. Wenn ein Lead antwortet oder bestellt, hört sie automatisch auf.",
      "Startgespräch führen: Die Agenda hat jetzt sieben Schritte. Bei „Abo-Klarheit“ Betrag und nächstes Abbuchungsdatum nennen, Kündigungsweg erklären, und die Antwort des Kunden in die Notiz.",
      "Ohne diese Notiz lässt sich das Gespräch nicht abschließen — das ist Absicht.",
      "Deine Onboarding-Vergütung steht in der Provisionsübersicht als eigene Zeile.",
    ],
    link: { href: "/agent/onboarding", label: "Zum Onboarding-Bereich" },
    important: true,
  },
  {
    id: "2026-08-17-betrieb",
    date: "2026-08-17",
    category: "Behoben",
    title: "Mehrere Buchungen auf einmal wegräumen · Termin-Erinnerungen kommen wieder an",
    summary:
      "Häkchen an den Buchungen und EIN Dialog statt achtzehn. Und: Erinnerungen, die nicht rausgingen, gelten nicht mehr als verschickt.",
    changes: [
      "MEHRFACH WEGRÄUMEN: Ein Kunde hatte 18 offene Buchungen — einzeln wegräumen heißt 18 Bestätigungsdialoge. Gemessen: 406 Menschen mit 1.083 Mehrfach-Buchungen. Jetzt gibt es Häkchen und einen Sammelknopf.",
      "Der Dialog nennt Anzahl und Summe. Gebucht wird der Reihe nach — und wenn eine nicht wegkann (bezahlt, oder es ist die letzte), sagt die Meldung WELCHE und warum. Bezahlte Buchungen und die letzte verbleibende bleiben in jedem Fall stehen.",
      "TERMIN-ERINNERUNGEN: 35 Erinnerungen galten als verschickt, obwohl keine Mail rausging — der Kunde wusste von seinem Termin nichts mehr. Von 63 erinnerten Terminen wurden 54 zu No-Shows. Ab jetzt gilt eine Erinnerung nur als verbraucht, wenn sie WIRKLICH rausging.",
      "5 Erinnerungen für kommende Termine sind neu eingeplant. Für vergangene Termine wird nichts nachgeschickt — eine Erinnerung an ein Gespräch von vorgestern ist peinlich.",
      "Nebenbei: Die Zähler-Marken im Menü zeigen jetzt dieselbe Zahl wie die Seite dahinter. Vorher stand bei den Aufgaben eine 0, während acht offen waren.",
    ],
    howto: [
      "Kundenkarte öffnen, „Details“ aufklappen. Bei den Buchungen steht neben jeder unbezahlten ein Häkchen „wählen“.",
      "Mehrere anhaken → oben erscheint „Auswahl wegräumen (N)“. Einmal drücken, einmal bestätigen, fertig.",
      "„Auswahl aufheben“ nimmt die Häkchen zurück, ohne etwas zu tun.",
      "Einzeln geht weiter wie bisher über „Doppelt — wegräumen“.",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
    important: true,
  },
  {
    id: "2026-08-16-onboarding-pflicht",
    date: "2026-08-16",
    category: "Neu",
    title: "Das Startgespräch schaltet das Konto frei — und es gibt eine Gesprächsbühne dafür",
    summary:
      "Ein bezahlter Kunde kommt ins Portal, sieht aber seinen Fahrplan erst nach dem Startgespräch. Freischalten kann nur das Onboarding-Team — mit EINEM Knopf.",
    changes: [
      "Neue Regel: Zahlung gebucht → Kunde bekommt Zugang → PFLICHT-Startgespräch → erst danach ist sein Konto voll freigeschaltet. Vorher war das Gespräch ein Angebot, das man wegklicken konnte.",
      "Der Kunde ist nie ausgesperrt: Er sieht sein Konto, seine Rechnungen, den Stand seiner Unterlagen und die Bonitätsauskunft samt Zahlweg. Nur Fahrplan und Inhalte warten — hinter einer Karte, die den Grund NENNT, nicht hinter einer Fehlerseite.",
      "Für BESTANDSKUNDEN ändert sich nichts am Zugang. Gemessen hatten 349 bezahlte Kunden noch kein Startgespräch — die auszusperren wäre Support-Feuer gewesen. Sie bekommen einen Banner und eine Einladung.",
      "NEU im Onboarding-Bereich: die Gesprächsbühne. Termin öffnen → „Gespräch führen“. Darin: Kunde und Zahlungsstand im Kopf, Anrufen-Knopf, mitlaufende Uhr, sechs abhakbare Agenda-Schritte mit Stichpunkten zum Vorlesen, Notizfeld je Schritt.",
      "Ein Knopf schließt ab: „Gespräch abschließen & freischalten“. Er setzt den Termin erledigt, schaltet das Konto frei und schreibt eure Notizen als EIN Protokoll in die Akte. „Kunde nicht erschienen“ steht daneben und lädt ihn erneut ein.",
      "Wichtig zur Bonitätsauskunft: Es ist eine AUSKUNFT, keine Beratung. Die Stichpunkte im Cockpit sind so formuliert — bitte auch am Telefon so sagen. „Wir beraten Sie“ verspricht eine Leistung, die wir nicht erbringen.",
      "Neuer Kennzahlen-Kopf: heute geplant · heute erledigt · nicht erschienen · Ø Dauer · freigeschaltet in 7 Tagen · Erledigungsquote.",
    ],
    howto: [
      "„Startgespräche“ öffnen. Oben stehen die sechs Zahlen für deinen Tag.",
      "Einen Termin anklicken, dann „Gespräch führen“ — die Bühne öffnet sich über der Liste.",
      "„Anrufen“ drücken: Das Telefon öffnet sich mit dem richtigen Kunden. Die Uhr läuft ab jetzt mit; 15 Minuten sind zugesagt.",
      "Schritt für Schritt durchgehen: auf den Titel tippen klappt die Stichpunkte auf, der Haken links hakt ab. Bei drei Schritten ist eine Notiz Pflicht — ohne sie bleibt der Abschluss-Knopf grau und sagt, was fehlt.",
      "Am Ende „Gespräch abschließen & freischalten“. Erst dann sieht der Kunde seinen Fahrplan.",
      "Ist er nicht dran: „Kunde nicht erschienen“. Das zählt als Fehlversuch und lädt ihn automatisch neu ein — das Konto bleibt eingeschränkt.",
    ],
    link: { href: "/agent/startgespraeche", label: "Zu den Startgesprächen" },
    important: true,
  },
  {
    id: "2026-08-16-arbeitsfluss",
    date: "2026-08-16",
    category: "Behoben",
    title: "Termine abhaken geht wieder · Telefon-Ergebnis wirkt jetzt auf die Liste · Rückrufe mit Frist",
    summary:
      "Sieben Sachen aus eurem Feedback. Bei zwei davon war die Ursache schlimmer als gemeldet.",
    changes: [
      "TERMINE ABHAKEN: Ging bei kundengebuchten Terminen nicht — und hätte, wenn es „gegangen“ wäre, den Rückruf eines FREMDEN Kunden als erledigt abgestempelt. Der Kalender mischt zwei Tabellen, deren Nummern sich überschneiden: 101 Termine trugen eine Nummer, die auch ein Verlaufseintrag trug, bei 33 davon gehörte er einem anderen Menschen. Passiert ist es noch nicht. Jetzt trifft der Haken die richtige Stelle.",
      "Dazu: 54 Termine standen auf „verpasst“ und ließen sich deshalb nie abschließen — sie kamen nach jedem Neuladen wieder. Auch das geht jetzt. Und wer einen Kunden betreut, kann seinen Termin abhaken, auch wenn der Termin ursprünglich einem anderen gehörte.",
      "ABSAGEN: Sagte ein Kunde ab, war der Termin sofort aus jeder Ansicht verschwunden — niemand hat es erfahren. 10 Absagen, keine einzige gemeldet. Ab jetzt: E-Mail an dich bei Buchung UND Absage, und der Termin bleibt 7 Tage im Kalender stehen mit „Abgesagt am … durch den Kunden“.",
      "TELEFON-ERGEBNIS: „Nicht erreicht“ aus dem Telefon-Panel wirkte nicht auf die Kundenliste. Gemessen: 554 von 842 Anrufen mit Ergebnis hatten KEINEN Eintrag in der Akte. Am schlimmsten bei Rückrufen — die kamen nie in den Kalender und wurden nie fällig. Panel und Liste gehen jetzt denselben Weg.",
      "„ERREICHT — SONSTIGES“: Im Telefon-Panel gab es kein Notizfeld, in der Akte stand nur „Sonstiges“. Jetzt ist die Notiz dort Pflicht (min. 10 Zeichen) und bei allen anderen Ergebnissen freiwillig möglich.",
      "FALSCHE NUMMER: Nach der Bitte an den Kunden stand die Karte weiter jeden Tag in deiner Liste, obwohl du nichts tun konntest — 185 solche Fälle, 120 davon älter als eine Woche. Sie liegen jetzt im neuen Filter „Wartend (Kunde)“ und kommen von selbst zurück, sobald der Kunde die Nummer einträgt oder einen Termin bucht.",
      "RÜCKRUFE: Ein Kunde ruft an, es wird notiert, niemand meldet sich — 18 Rückrufe waren länger als 24 Stunden überfällig, ohne dass es jemand erfuhr. Jeder Rückruf-Wunsch bekommt jetzt 24 Stunden Frist und eine dringende Aufgabe bei dir. Reißt die Frist, erfährt es die Leitung. Erledigen geht nur mit einer Notiz, was besprochen wurde.",
      "Und: „Gelesen“ auf deiner Startseite machte die Seite manchmal weiß. Behoben.",
    ],
    howto: [
      "Kalender öffnen: Kundentermine haben jetzt zwei Knöpfe — den Haken für „erledigt“ und „Nicht erschienen“. Abgesagte Termine stehen in Orange da, mit Zeit und „durch den Kunden“.",
      "Telefon-Panel: Nach dem Gespräch ein Ergebnis drücken wie bisher. Bei „Erreicht – Sonstiges“ öffnet sich ein Notizfeld — ohne Text geht es nicht weiter. Bei allen anderen kannst du über „Notiz hinzufügen“ freiwillig etwas festhalten.",
      "In „Meine Kunden“ gibt es den neuen Filter „Wartend (Kunde)“. Dort stehen die, bei denen wir auf eine Antwort warten. Du musst da nichts tun — die Karten kommen von selbst zurück.",
      "Rückrufe stehen in deinen Aufgaben, dringend und mit Frist. Zum Abhaken kurz eintragen, was besprochen wurde.",
    ],
    link: { href: "/agent/kalender", label: "Zum Kalender" },
    important: true,
  },
  {
    id: "2026-08-16-abo-motor",
    date: "2026-08-16",
    category: "Verbessert",
    title: "Eine Karte je Mensch — und der Abo-Termin ist jetzt „sein Tag“",
    summary:
      "Die Inkasso-Liste zeigt jeden Kunden nur noch EINMAL. Und die Monatsrate ist am Jahrestag der Buchung fällig, nicht mehr alle 30 Tage.",
    changes: [
      "Euer Befund: „Zusner dreimal, Namen wiederholen sich beim Scrollen.“ Gemessen waren es 213 Zeilen für 180 Menschen — 21 Namen kamen mehrfach vor. Jede Rate war eine eigene Zeile.",
      "Jetzt gibt es EINE Karte je Mensch. Darauf steht die dringendste Rate; „Alle N Raten zeigen“ klappt die übrigen auf. Jede Rate behält ihren eigenen Ergebnis-Knopf — eine Zusage gehört zu Rate 3, nicht zu dem Menschen.",
      "Neu auf der Karte: „Abo aktiv seit 05.07. · nächste Rate 05.09. · Rechnung geht automatisch raus.“ Das ist die Antwort auf die häufigste Rückfrage am Telefon („wieso schon wieder?“) — ohne die Akte zu öffnen.",
      "Neu: die Warnung „Zweites Abo — 2 Bestellungen laufen parallel. Vor dem Mahnen klären.“ Peter Zußner hatte zwei bezahlte Pro-Bestellungen und wurde doppelt abgerechnet. Wer da mahnt, mahnt eine Doppelbelastung ein.",
      "Der Abo-Termin: Wer am 05.07. bezahlt hat, ist am 05.08., 05.09., 05.10. fällig — sein Tag. Vorher rechnete das System +30 Tage, und der Termin wanderte jeden Monat nach vorn: 266 von 289 Raten lagen daneben. 266 Fälligkeiten wurden korrigiert, meist um einen Tag.",
      "Behoben: Manche von euch trugen Mahnstufe 1, ohne je eine Mahnung bekommen zu haben — aus einem alten Bestandsnachtrag. Eine Mahnstufe steigt jetzt nur, wenn eine vorherige Mahnung WIRKLICH rausging. Vier Raten an unbezahlten Bestellungen wurden storniert.",
    ],
    howto: [
      "Forderungsmanagement öffnen. Über der Liste steht jetzt „X Menschen · Y offene Raten“.",
      "Eine Karte lesen: Name, Summe ALLER offenen Raten, dringendste Fälligkeit, Abo-Zyklus im Klartext.",
      "Mehr als eine Rate? „Alle N Raten zeigen“ drücken — dann steht jede Rate mit ihrem Verwendungszweck da, jede mit eigenem „Ergebnis“-Knopf.",
      "Steht „Zweites Abo“ auf der Karte: NICHT mahnen, sondern an die Leitung geben. Der Kunde zahlt zweimal für dasselbe.",
    ],
    link: { href: "/agent/inkasso", label: "Zum Forderungsmanagement" },
    important: true,
  },
  {
    id: "2026-08-16-anruf-nummer",
    date: "2026-08-16",
    category: "Behoben",
    title: "Der Anruf gehört jetzt zu der Nummer, die du gewählt hast",
    summary:
      "Vorher konnte eine Aufnahme in einer fremden Akte landen. Das Panel sagt dir jetzt VOR dem Wählen, wen du anrufst.",
    changes: [
      "Euer Befund: „Mehrfach steht ‚Diana — Mailbox gesprochen‘, aber die Aufnahme gehört zu einer komplett anderen Person.“ Ihr hattet recht, und die Ursache war ein Fehler von uns.",
      "Der Anruf wurde der offenen KUNDENKARTE zugeordnet, nicht der gewählten Nummer. Wer eine Karte offen hatte und nebenher eine andere Nummer eintippte, hängte Aufnahme, Transkript und KI-Notiz an die falsche Akte.",
      "Gemessen: 5 von 1.002 Anrufen waren betroffen, einer mit Aufnahme. 2 wurden eindeutig umgehängt (samt Aufnahme, Transkript und Zusammenfassung), 4 unklare tragen jetzt „Zuordnung prüfen“.",
      "Ab jetzt entscheidet die gewählte Nummer — auch eine frühere Nummer des Kunden wird erkannt. Ergebnis, Transkript und KI-Notiz folgen immer der Person, die wirklich am Apparat war.",
      "Im Panel steht vor dem Wählen grün „Du rufst [Name] an.“ Bei einer unbekannten Nummer steht gelb „Unbekannte Nummer — der Anruf wird keiner Akte zugeordnet“; dann ordne ihn im Ergebnis-Schritt zu.",
      "Ebenfalls behoben: Du kannst Stammdaten deiner Kunden jetzt wirklich bearbeiten. Forderungsmanagement, Onboarding und Vertriebsleitung bekamen vorher „nicht gefunden“ — das Forderungsmanagement durfte anrufen, aber eine falsche Nummer nicht korrigieren.",
      "Eine geänderte Nummer erreicht jetzt auch deine Kollegen: Sie wird an der PERSON gespeichert, nicht nur an der Bestellung. Die alte Nummer bleibt als Zweitnummer erhalten — ruft der Kunde von ihr an, wird er weiter erkannt.",
    ],
    howto: [
      "Nummer ins Panel tippen. Nach kurzem Moment erscheint „Du rufst [Name] an.“",
      "Steht dort ein ANDERER Name als auf der offenen Karte: Das ist richtig — es zählt die Nummer. Prüfe, ob du die richtige Nummer hast.",
      "Steht „Unbekannte Nummer“: Du kannst telefonieren, musst den Anruf danach aber im Ergebnis-Schritt einem Kunden zuordnen.",
      "Falsche Telefonnummer oder E-Mail? Im Kunden aufklappen, Bleistift antippen, korrigieren. Alt → neu wird mit deinem Namen protokolliert.",
    ],
    important: true,
  },
  {
    id: "2026-08-13-doppelte-buchungen",
    date: "2026-08-13",
    category: "Neu",
    title: "Doppelte Buchungen kannst du selbst wegräumen",
    summary:
      "Hat ein Kunde denselben Antrag mehrfach gestellt? Frag am Telefon, welchen er will — die anderen räumst du weg.",
    changes: [
      "Daniels Frage: „Man sieht jetzt alle Anträge. Fragt man dann am Telefon nach, welchen die Person möchte, löscht die anderen und sendet die Zahlungsdaten? Weil Anträge rauslöschen geht nicht.“ Ab jetzt geht es.",
      "An jeder doppelten Buchung steht „Doppelt — wegräumen“. Sie verschwindet aus deiner Liste. Alle Rollen dürfen das: Vertrieb, Vertriebsleitung, Onboarding und Forderungsmanagement.",
      "WICHTIG: Es wird archiviert, nicht gelöscht. Für dich sieht es gleich aus — aber Provisionsnachweis und Zahlungsspur bleiben, und die Vertriebsleitung kann eine falsch weggeräumte Buchung zurückholen.",
      "Bezahlte Buchungen lassen sich NICHT wegräumen. Sie stehen in den Umsatzzahlen; eine bezahlte Bestellung herauszunehmen wäre eine Umsatzkorrektur, keine Aufräumarbeit.",
      "Die letzte Buchung bleibt immer stehen. Ein Kunde ohne Bestellung hat keinen Anlass mehr — wenn er ganz weg soll, melde ihn als Testeintrag.",
      "Daniels zweite Frage („oder wird die E-Mail bei dem Antrag geschickt, wo Zahlung gemeldet steht?“): Ja. Wenn eine der Buchungen „Zahlung gemeldet“ trägt, steht das jetzt im Buchungs-Block — der Kunde hat sich für DIESE entschieden. Bei 59 Kunden ist das so.",
      "Gemessen: 420 Kunden haben mehrere offene Buchungen. Einer hat 19.",
    ],
    howto: [
      "Kunde aufklappen, Abschnitt „Buchungen“ ansehen.",
      "Am Telefon fragen, welches Paket er wirklich will — oder nachsehen, ob eine Buchung „Zahlung gemeldet“ trägt.",
      "Bei den anderen „Doppelt — wegräumen“ drücken.",
      "Dann „Zahlungsdaten senden“ für die richtige Buchung.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-verkaufsstart",
    date: "2026-08-11",
    category: "Neu",
    title: "Verkaufsstart: 264 Kunden warten auf ihre erste Rechnung",
    summary:
      "Kunden mit fertigem Antrag, denen nie jemand eine Rechnung geschickt hat. Ab heute stehen sie in eurer Liste.",
    changes: [
      "WORUM ES GEHT: 450 Kunden haben einen vollständigen Antrag gestellt — Paket gewählt, Daten eingetragen, abgeschickt. Und dann? Nichts. Ihnen wurde nie eine Rechnung geschickt. Manche warten seit über zwei Monaten.",
      "WARUM DAS PASSIERT IST: Das System hat diese Kunden unter „Antrag fertig – Rechnung offen“ geführt. Der Name war falsch: Es gab keine Rechnung. Der Knopf „Zahlungsdaten senden“ meldete deshalb „Dieser Kunde hat keine offene Bestellung“ — und niemand kam weiter.",
      "WAS SICH GEÄNDERT HAT: Derselbe Knopf stellt die Rechnung jetzt selbst. Er setzt den Betrag aus dem gebuchten Paket, eine Zahlungsfrist von sieben Tagen und den Verwendungszweck — und verschickt alles.",
      "EURE LISTE: Der neue Filter „Rechnung stellen“ zeigt genau diese Kunden. Die Zahl daneben ist eure eigene, nicht die vom ganzen Haus.",
      "ALLE KUNDEN SIND VERTEILT: 22 Kunden hatten keinen Betreuer. Sie sind auf die Kollegen mit der kleinsten Last aufgeteilt.",
      "WAS DAS FÜR EUCH HEISST: Das sind keine kalten Leads. Diese Menschen haben sich ENTSCHIEDEN und einen Antrag gestellt. Sie warten nur darauf, zahlen zu können.",
    ],
    howto: [
      "Kundenliste öffnen, Filter „Rechnung stellen“ antippen.",
      "WICHTIG: Erst anrufen, dann senden. Bei einem zwei Monate alten Antrag kommt eine Rechnung aus dem Nichts — ein kurzer Anruf („Ihr Antrag liegt bei uns, ich schicke Ihnen jetzt die Zahlungsdaten“) macht den Unterschied zwischen Zahlung und Rückfrage.",
      "Dann „Zahlungsdaten senden“ drücken. Betrag, Verwendungszweck und Frist gehen automatisch mit.",
      "Steht ein Hindernis an der Karte — meist „Keine E-Mail hinterlegt“ — erfragt die Adresse am Telefon und tragt sie in der Akte nach.",
      "Nach dem Senden steht der Kunde unter „Rechnung offen“. Ab da läuft der normale Nachfass-Weg.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-erste-rechnung",
    date: "2026-08-11",
    category: "Neu",
    title: "Neuer Filter „Rechnung stellen“ — hier liegt Arbeit",
    summary:
      "Kunden mit fertigem Antrag, die nie eine Rechnung bekamen. Ein Knopf stellt sie und verschickt sie.",
    changes: [
      "Der neue Filter zeigt Kunden, deren Antrag vollständig ist, denen aber nie eine Rechnung geschickt wurde. Bei manchen liegt das über zwei Monate zurück.",
      "„Zahlungsdaten senden“ tut jetzt beides: Es setzt Betrag (aus dem Paket) und Zahlungsfrist (sieben Tage) und verschickt die Rechnung. Vorher kam dort „Dieser Kunde hat keine offene Bestellung“ — das war der Grund, warum bei euch nichts ging.",
      "Wo es nicht geht, steht warum: „Keine E-Mail hinterlegt“ oder „Der Antrag ist noch nicht abgeschlossen (Stand: contract)“. Dann ist ein Anruf dran, keine Mail.",
      "In den Buchungen steht jetzt der Preis aus dem Paket, auch wenn noch kein Betrag gebucht ist. Vorher stand dort „Offen insgesamt: 0,00 €“, obwohl 59,99 € offen waren.",
      "Zusätzlich läuft täglich ein Versand für höchstens 50 Kunden. Euer Knopf ist trotzdem wichtiger: Bei einem zwei Monate alten Antrag ist ein Anruf vor der Rechnung mehr wert als jede Automatik.",
    ],
    howto: [
      "Kundenliste öffnen, Filter „Rechnung stellen“ antippen.",
      "Kunden anrufen, Paket bestätigen, dann „Zahlungsdaten senden“ drücken.",
      "Steht ein Hindernis dabei: erst das lösen — meist fehlt die E-Mail-Adresse.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-rueckmeldung-punkt-1-5",
    date: "2026-08-11",
    category: "Behoben",
    title: "Eure Rückmeldung: Punkte 1 bis 5",
    summary:
      "Listen und Zahlen stimmen wieder. Was gemeldet wurde, was dahintersteckte, was jetzt gilt.",
    changes: [
      "1 · ANTRAG FERTIG – RECHNUNG OFFEN: Der Titel versprach eine Rechnung, die es nicht gab. Gemessen: Von 866 Kunden mit diesem Grund hatte GENAU EINER eine offene Rechnung. Heißt jetzt „Antrag fertig — Rechnung noch nicht gestellt“. Eure Aufgabe dort ist, die ERSTE Rechnung zu schicken — danach wird daraus ein Fall für die Nachfass-Liste.",
      "1b · Warum „Lead“ und „Antrag fertig“ sich ähnelten: Bei beiden wurde nie Geld gefordert. Der Unterschied steht jetzt im Titel.",
      "2 · BEZAHLT: Die Einstufung nahm den höchsten Rang — ein bezahltes Paket schlug eine offene Bonitätsauskunft. Jetzt schlägt eine echte offene Rechnung das „Bezahlt“. 39 Kunden sind zurück im Vertrieb, wo sie hingehören.",
      "2b · Ein alter abgebrochener Antrag wirft euch NICHT zurück in die Liste. Der erste Entwurf hätte das getan — 134 bezahlte Kunden wären fälschlich zurückgekommen.",
      "3 · BUCHUNGEN IN DEN STAMMDATEN: Aufgeklappt seht ihr jetzt alles — welches Paket, welche Zusatzleistung (als solche markiert), was bezahlt und was offen ist, wann der Antrag gestellt wurde. Dazu der Verwendungszweck und die Summe des Offenen. Für JEDEN Mitarbeiter, nicht nur die Leitung.",
      "4 · PAKET VERSCHWINDET: Die Karte zeigte nur die NEUESTE Bestellung. Bei Shahed Mohammad gewann seit dem 31.07. die Bonitätsauskunft — das Paket verschwand. 410 Kunden haben mehr als eine offene Buchung; bei allen fehlte etwas. Jetzt seht ihr beides.",
      "4b · Zur Frage, wie er die Bonitätsauskunft ohne Zahlung beantragen konnte: Sein Konto war nie freigeschaltet. Die Bonitätsauskunft ist ein Einmalprodukt über ein eigenes Formular und braucht kein Konto. Das ist so gewollt — es fehlte nur die Sichtbarkeit.",
      "5 · ZAHLEN STIMMEN NICHT: Die Zähler oben zählten Testeinträge und ruhende Kunden mit, die Liste nicht. Heute ergab das zufällig dieselbe Zahl — sobald jemand in den Ruhe-Pool wandert, klaffte es wieder. Beide zählen jetzt dieselbe Menge.",
    ],
    howto: [
      "Nichts einzurichten. Wenn eine Zahl oben nicht zur Liste passt: sagt es sofort — genau so ist das hier gefunden worden.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-rueckmeldung-punkt-6-10",
    date: "2026-08-11",
    category: "Behoben",
    title: "Eure Rückmeldung: Punkte 6 bis 10",
    summary:
      "Termine, Erinnerungen und das Telefon. Ein Punkt davon war ein Rechtsproblem.",
    changes: [
      "6 · RÜCKRUFTERMINE VERSCHOBEN SICH: „Morgen 10:00“ wurde 12:00. Zwei Routen schrieben die Uhrzeit als UTC statt als Berliner Zeit. Behoben. WICHTIG: Acht bestehende Termine standen noch falsch — schaut eure Rückrufe bitte einmal durch, drei lagen nach 21 Uhr.",
      "7 · TERMIN-ERINNERUNG: Eine Leiste am oberen Rand zeigt anstehende UND überfällige Termine, zählt herunter und führt mit einem Klick zum Kunden. Sie blockiert nichts. Wegklicken hält sie fünf Minuten still — ein Termin, den man wegklickt, ist nicht erledigt.",
      "8 · TERMIN FÜHRT ZUM KUNDEN: Der Sprung war gebaut, ging aber ins Leere, wenn der Kunde nicht in der gerade gefilterten Liste stand. Jetzt landet ihr immer beim richtigen — auch wenn er ruht oder bezahlt hat.",
      "9 · ERREICHT – SONSTIGES: Neuer Status für Gespräche ohne klares Ergebnis. Beim Anklicken öffnet sich direkt die Notiz. Zählt als Gespräch (nicht als Fehlversuch), setzt keine Zusage, Wiedervorlage in drei Tagen. Ohne Text wird nicht gespeichert — in drei Tagen weiß sonst niemand mehr, worum es ging.",
      "10 · DIE ANSAGE HÖRTE NUR IHR: Das war ein Rechtsproblem, kein Schönheitsfehler. Die Aufzeichnungs-Ansage lief, BEVOR der Kunde gewählt wurde — er wurde also ohne Hinweis aufgezeichnet. §201 StGB verlangt, dass der Hinweis den erreicht, der aufgezeichnet wird. Jetzt hört sie der Kunde beim Abnehmen; ihr spart dabei zwölf Sekunden je Anruf.",
      "10b · ERGEBNIS VERSCHWAND: Ein abgebrochener Wählversuch erzeugt eine eigene Zeile. Euer Ergebnis landete am zweiten Versuch, der erste blieb ewig offen. Jetzt gilt ein Ergebnis für alle Versuche desselben Gesprächs (zwei Stunden Fenster).",
      "10c · Vier Anrufe hingen auf „läuft“, weil der Browser geschlossen wurde, bevor Twilio den Schlussvermerk schicken konnte. Nach einer Stunde gelten sie als beendet und verschwinden aus der Liste.",
      "10d · STAMMDATEN IM GESPRÄCH: Paket, offener Betrag, Verwendungszweck, E-Mail und Ort stehen jetzt eingeklappt im Telefon. Wer gefragt wird „welches Paket habe ich denn?“, muss das Gespräch nicht mehr verlassen.",
    ],
    howto: [
      "Prüft eure bestehenden Rückruftermine — acht standen mit falscher Uhrzeit.",
      "Zur Lautstärke: Die lag nicht am System, sondern an der Audio-Ausgabe des Rechners. Prüft in den Systemeinstellungen, ob der Browser auf dem richtigen Lautsprecher liegt.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-eingehende-anrufe",
    date: "2026-08-11",
    category: "Neu",
    title: "Kunden können dich jetzt anrufen",
    summary:
      "Wenn ein Kunde anruft, klingelt es beim Zuständigen — und du siehst sofort, wer dran ist und worum es geht.",
    changes: [
      "Es klingelt NICHT bei allen. Zuerst beim Zuständigen: bei offener Rate im Forderungsmanagement, sonst beim betreuenden Ansprechpartner.",
      "Im Klingelfenster steht der Name des Kunden, sein Paket und der Grund — zum Beispiel „Rate seit 75 Tagen offen (179,97 €)“.",
      "Steht dort „Vertretung“, ist eigentlich jemand anderes zuständig und du springst nur ein.",
      "„Weitergeben“ beendet den Anruf NICHT — er geht an den nächsten Kollegen.",
      "Während du telefonierst, klingelt es bei dir nicht. Der Anruf läuft automatisch weiter.",
      "Im Display steht „Bereit · erreichbar“, wenn Anrufe bei dir ankommen können. Schließt du den Tab, bist du nicht erreichbar.",
    ],
    howto: [
      "Nichts einzurichten. Halte das Portal offen, dann bist du erreichbar.",
      "Beim Annehmen öffnet sich das Telefon mit dem Kunden — Ergebnis und Notiz gleich zur Hand.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-inkasso-akte",
    date: "2026-08-11",
    category: "Neu",
    title: "Forderungsmanagement: die Akte zum Telefonieren",
    summary:
      "Ein Klick auf „Akte öffnen“ zeigt sofort, seit wann die Rate offen ist, den Betrag, die Mahnstufe — und die Nummer zum Anrufen.",
    changes: [
      "Ganz oben: seit wie vielen Tagen die Rate offen ist. Das ist dein erster Satz am Telefon.",
      "Daneben: Betrag, Mahnstufe, wie viele Erinnerungen schon raus sind, wie viele Raten der Kunde schon bezahlt hat.",
      "„Anrufen“ mit der richtigen Nummer und „Rechnung jetzt schicken“ — beides ohne Wartezeit bedienbar.",
      "Bankdaten zum Vorlesen, mit dem Verwendungszweck in gleichbreiter Schrift (damit man 0 und O nicht verwechselt).",
      "Alle Raten auf einen Blick: bezahlt grün, überfällig rot.",
      "Jedes Gespräch, das über die Plattform geführt wurde — mit Dauer, Ergebnis und der Aufnahme zum Anhören.",
      "Dazu: verschickte Mails und der ganze Verlauf.",
    ],
    howto: [
      "Forderungen öffnen, bei einem Fall auf „Akte öffnen“ — der Kopf steht sofort, der Rest lädt nach.",
      "„Rechnung jetzt schicken“ verschickt die Zahlungserinnerung mit Betrag, Bankdaten und Verwendungszweck. Die Mahnstufe steigt dadurch NICHT.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-richtlinie-im-display",
    date: "2026-08-11",
    category: "Behoben",
    title: "Telefon-Richtlinie lässt sich jetzt annehmen",
    summary:
      "Sie stand hinter dem Telefon und war nicht erreichbar. Jetzt liest und unterschreibst du sie direkt im Display.",
    changes: [
      "Neue Mitarbeiter kamen nicht weiter: Die Richtlinie erschien HINTER dem Telefon-Fenster — man sah nur einen verschwommenen Schemen.",
      "Jetzt steht sie im Display selbst. Volltext zum Scrollen, Haken, Namensfeld und Knopf an einer Stelle.",
      "Du musst das Telefon nicht mehr verlassen, um sie anzunehmen.",
      "MOBIL: Während eines Gesprächs schalten wir jetzt Hintergrundvideo, Weichzeichnung und Animationen ab. Das soll das Klackern am Handy beheben — sag uns bitte, ob es besser ist.",
    ],
    howto: [
      "Telefon öffnen, Richtlinie lesen, Haken setzen, vollständigen Namen eintippen, „Annehmen und telefonieren“.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-auto-advance",
    date: "2026-08-11",
    category: "Neu",
    title: "Telefon: Der nächste Kunde steht schon da",
    summary:
      "Nach „Nicht erreicht“ lädt das Telefon direkt den nächsten aus deiner Liste. Zwei Klicks weniger pro Gespräch.",
    changes: [
      "Bisher: Ergebnis buchen → du landest wieder auf der Tastatur, mit der Nummer DESSELBEN Kunden. Dann „Anderen Kunden wählen“, dann suchen, dann tippen.",
      "Jetzt: Ergebnis buchen → der Nächste steht da, mit Name und Nummer. Ein Griff zum grünen Knopf.",
      "Er wird geladen, nicht automatisch angerufen — du entscheidest, wann es losgeht. Wenn du noch eine Notiz fertig schreiben willst, hast du Zeit.",
      "Die Reihenfolge ist dieselbe wie in deiner Kundenliste. Wen du gerade dokumentiert hast, kommt nicht nochmal.",
      "Wenn du zwischendurch jemanden von Hand anrufst: Der Knopf „Nächsten aus meiner Liste holen“ bringt dich zurück in den Takt.",
      "Hat der Nächste eine kaputte Nummer, steht das da — mit Namen, damit du sie korrigieren lassen kannst.",
      "FORDERUNGSMANAGEMENT: Die Kollegen dort sehen ab jetzt ausschließlich Kunden mit offener Abo-Rate. Vertriebskunden landen nicht mehr bei ihnen.",
    ],
    howto: [
      "Anrufen, Ergebnis klicken, nächster Kunde steht da, wieder anrufen. Du musst zwischendurch nichts suchen.",
      "Willst du jemand anderen: „Anderen wählen“ neben dem Namen tippen.",
    ],
    link: { href: "/agent/kunden", label: "Zu den Kunden" },
    important: true,
  },
  {
    id: "2026-08-11-nicht-erreicht-raus",
    date: "2026-08-11",
    category: "Behoben",
    title: "„Nicht erreicht“ nimmt den Kunden jetzt aus der Liste",
    summary:
      "Wer nicht erreichbar war, verschwindet aus der Anrufliste und bekommt einen Buchungslink. Du rufst niemanden mehr zweimal an.",
    changes: [
      "Einer von euch hat gemeldet: „Wenn ich den Kunden nicht erreicht klicke, bleibt er trotzdem in der Liste — verschwinden tut er bei mir nicht.“ Das war ein echter Fehler: 311 Kunden standen doppelt drin.",
      "Jetzt: Nach „nicht erreicht“, „Mailbox“, „Rückruf vereinbart“ oder „falsche Nummer“ geht die Karte raus. Du siehst kurz die Marke, dann gleitet sie aus.",
      "Bei „zahlt sofort“ bleibt der Kunde — sein Geld wird ja erwartet.",
      "Oben steht eine grüne Leiste: „90 warten auf ihren Termin“. Antippen zeigt sie. Die haben ihren Buchungslink und wählen selbst eine Uhrzeit — ruf sie nicht erneut an.",
      "KALENDER: Wenn ein Kunde selbst einen Termin buchst, steht er jetzt in DEINEM Kalender mit der Marke „Kunde hat gebucht“. Vorher fehlte er dort komplett — der Kunde hatte eine Bestätigung, du wusstest nichts davon.",
      "Diesen Termin kannst du nicht verschieben: Der Kunde hat die Zeit gewählt. Passt sie nicht, ruf ihn an.",
      "FORDERUNGSMANAGEMENT: Die Liste zeigt nur noch, was überfällig, heute fällig oder in den nächsten 7 Tagen fällig ist. Vorher standen dort 153 Raten, bei denen es nichts zu tun gab.",
    ],
    howto: [
      "Nach „nicht erreicht“ ist der Kunde für heute fertig. Er kommt von selbst zurück, wenn er einen Termin bucht — dann steht er in deinem Kalender.",
      "Die grüne Leiste oben ist keine Aufgabe, sondern eine Auskunft: Diese Leute sind dran, aber nicht bei dir.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-liste-haelt-still",
    date: "2026-08-11",
    category: "Behoben",
    title: "Die Kundenliste springt nicht mehr — und Telefonieren geht",
    summary:
      "Wenn du ein Ergebnis buchst, bleibt der Kunde da, wo er war. Vorher rutschte er zwei bis drei Plätze weg.",
    changes: [
      "DIE LISTE HÄLT STILL: Einer von euch hat gemeldet: „Wenn ich ‚zahlt sofort‘ oder ‚nicht erreicht‘ drücke, rutscht er einfach 2–3 Leute runter, komme so echt durcheinander.“ Das war ein echter Fehler.",
      "Ursache: Die Liste sortiert nach Zusagedatum und Wiedervorlage — also nach genau den Feldern, die dein Ergebnis setzt. Wer bucht, verschob damit den Kunden.",
      "Jetzt bleibt die Karte, wo sie ist. Sie wird nur blasser und bekommt die Marke „Ergebnis gebucht“.",
      "Oben erscheint ein Knopf „3 Ergebnisse gebucht“. Erst wenn du DEN drückst, wird neu geordnet. Deine Zeile bleibt, bis du sie aufgibst.",
      "TELEFON: Der Anruf geht jetzt. Der Grund war ein Anmeldeschritt, der für eingehende Anrufe gedacht ist — unser Zugang erlaubt aber nur ausgehende. Er ist raus.",
      "Falls du das Telefon offen hattest: einmal hart neu laden (Strg+Umschalt+R bzw. Cmd+Umschalt+R).",
    ],
    howto: [
      "Arbeite die Liste von oben nach unten ab. Nach jedem Ergebnis bleibt die Karte an ihrer Stelle — du musst nicht suchen, wo du warst.",
      "Wenn du eine Runde fertig hast: oben auf „Ergebnisse gebucht“ tippen, dann ist die Liste wieder frisch sortiert.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-mikrofon",
    date: "2026-08-11",
    category: "Behoben",
    title: "Telefon: Mikrofon wird jetzt gefragt — das war der Grund",
    summary:
      "Der Anruf startete nicht, weil das Mikrofon nie freigegeben wurde. Das Panel fragt jetzt danach, bevor du wählst.",
    changes: [
      "MIKROFON: Ganz oben im Telefon steht jetzt „Mikrofon erlauben“. Einmal antippen, der Browser fragt, fertig. Ohne Freigabe kann kein Anruf aufgebaut werden — das war der Grund, warum nichts passierte.",
      "Wenn der Browser ablehnt, steht da WARUM und was du tun kannst — je nach Fall sieben verschiedene Erklärungen.",
      "Kein Mikrofon angeschlossen? Von einem anderen Programm belegt? Keine gesicherte Verbindung? Jeder Fall hat seinen eigenen Satz.",
      "FEHLERMELDUNGEN: Statt „der Fehler nennt keinen Grund“ steht jetzt der echte Twilio-Grund da — oder, wenn es wirklich keinen gibt, die drei häufigsten Ursachen zum Durchprobieren.",
      "Wenn beim Telefonieren etwas klemmt, wird der Fehler automatisch an den Vorgesetzten gemeldet. Du musst nichts abschreiben.",
    ],
    howto: [
      "Telefon öffnen, oben „Mikrofon erlauben“ antippen, im Browser auf „Zulassen“. Der Knopf verschwindet dann.",
      "Am iPhone: Es muss Safari sein. Andere Browser auf dem iPhone können kein Telefon.",
      "Wenn du im Firmen-WLAN keine Verbindung bekommst: einmal über Mobilfunk versuchen. Manche Netze blockieren Telefonie.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-pipeline-cockpit",
    date: "2026-08-11",
    category: "Neu",
    title: "Gespräche anhören, Transkripte lesen — und das Cockpit für die Leitung",
    summary:
      "In der Kundenakte kannst du jetzt Aufnahmen abspielen und Transkripte lesen. Du siehst auf einen Blick, wie weit die Nachbereitung ist.",
    changes: [
      "AUFNAHMEN: In der Akte unter „Anrufe“ gibt es einen Player. Dass du eine Aufnahme angehört hast, steht im Kundenverlauf — das ist Absicht, es geht um Kundengespräche.",
      "TRANSKRIPT: Aufklappbar unter jedem Anruf.",
      "STATUSKETTE: Drei Punkte zeigen, wie weit es ist — aufgezeichnet, transkribiert, zusammengefasst. Vorher stand da entweder eine Zusammenfassung oder nichts, und „nichts“ konnte dreierlei bedeuten.",
      "Wenn ein Transkript gescheitert ist, steht der Grund da und ein Knopf zum Nachholen.",
      "Hat ein Kunde der Aufzeichnung widersprochen, steht das als eigener Zustand — keine Lücke.",
      "AUFBEWAHRUNG: Aufnahmen werden nach 90 Tagen automatisch gelöscht. Transkript und Zusammenfassung bleiben — sie sind das Arbeitsergebnis.",
      "FÜR DIE LEITUNG: Die Kundenschublade in /agent/vertrieb hat jetzt sieben Reiter — Lage, Zugang, Zahlung, Verwaltung, Stammdaten, Verlauf, Zuweisungen.",
      "„Ich komme nicht rein“: Der Reiter „Zugang“ sagt dir, WAS los ist und welcher der drei Wege der richtige ist. Jeder braucht einen Grund, der im Protokoll steht.",
      "„Anrufen“ öffnet jetzt überall das FIAON-Telefon statt der Telefon-App — nur so landet das Gespräch in der Akte.",
      "MAIL-ZENTRALE trägt dieselbe Gestaltung wie der Space: helle Glasblasen über dem Hintergrund.",
    ],
    howto: [
      "Aufnahme anhören: Akte öffnen, Abschnitt „Anrufe“, dann „Aufnahme anhören“.",
      "Die drei Punkte je Anruf: grün heißt fertig, gelb läuft noch, rot ist gescheitert, grau steht noch aus.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-space-v5",
    date: "2026-08-11",
    category: "Neu",
    title: "Space v5: heller Feed über dem Video — und der Mail-Bug ist weg",
    summary:
      "Der Space ist wieder hell: Die Beiträge schweben als Glasblasen über dem Hintergrundvideo. Und wenn du eine E-Mail-Adresse eintippst, geht sie nicht mehr verloren.",
    changes: [
      "SPACE: Die dunkle Bühne ist weg. Der Feed liegt jetzt als helle Glasblasen über dem Hintergrundvideo — Fließtext liest sich auf Hell einfach besser.",
      "Die Blasen sind 720 Pixel breit, mit weichen Rundungen und einem sanften blauen Schatten. Beim Zeigen heben sie sich leicht.",
      "Neue Beiträge blühen auf, statt einfach zu erscheinen. Der Reaktionszähler federt.",
      "Angepinntes steht als schmale Leiste — beide Titel nebeneinander, antippen klappt auf.",
      "MAIL: Wenn du eine Adresse eintippst und direkt auf „Vorschau & senden“ gehst, wird sie jetzt übernommen. Vorher hieß es „kein Empfänger“, obwohl die Adresse im Feld stand.",
      "Ein Tippfehler in der Adresse bekommt einen Hinweis direkt am Feld.",
      "Adressen lassen sich mit Komma trennen — du musst nicht mehr jedes Mal Enter drücken.",
      "MENÜ: „Mail“ steht jetzt vor „Aufgaben“, und Space ist der erste Punkt.",
      "VERTRIEB: Im Bestand je Mitarbeiter brechen die Namen nicht mehr um. Die Zahlen stehen in einer eigenen Zeile, auf dem Handy als Raster.",
      "TELEFON: Der Grund, warum Anrufe nicht rausgingen, ist gefunden — die Absendernummer kam bei Twilio leer an. Wenn etwas fehlt, sagt die Ansage jetzt WAS.",
    ],
    howto: [
      "Mail: Adresse eintippen und direkt senden geht jetzt. Mehrere Adressen mit Komma trennen.",
      "Space: Der Hintergrund lässt sich abschwächen — der Vorgesetzte findet den Regler unter Einstellungen → Design.",
    ],
    link: { href: "/agent/space", label: "Zum Space" },
    important: true,
  },
  {
    id: "2026-08-11-telefon-geraet",
    date: "2026-08-11",
    category: "Neu",
    title: "Das Telefon ist ein Telefon geworden — und es gibt eine Richtlinie",
    summary:
      "Beim Klick auf den Telefonknopf erscheint jetzt ein echtes Gerat mit Wähltastatur. Vorher musst du einmal die Telefon-Richtlinie lesen und annehmen.",
    changes: [
      "DAS GERÄT: Der Telefonknopf öffnet ein zentriertes Gerät mit Wähltastatur, Kundensuche und Gesprächsanzeige. Am Handy ist es ein Blatt, das von unten hochkommt.",
      "KUNDENSUCHE: Tippe den Namen, statt die Nummer zu suchen. Du findest nur Kunden aus deinem eigenen Bereich.",
      "RICHTLINIE: Vor dem ersten Anruf musst du die Telefon-Richtlinie einmal lesen und annehmen. Das ist keine Formalie — wer ein Gespräch ohne Hinweis aufzeichnet, macht sich nach § 201 StGB PERSÖNLICH strafbar.",
      "Solange du sie nicht angenommen hast, ist das Wählen gesperrt.",
      "DER PFLICHTSATZ steht über dem Anrufknopf: „Dieses Gespräch wird zur Qualitätssicherung aufgezeichnet — sind Sie damit einverstanden?“ Sag ihn zu Beginn, jedes Mal.",
      "OHNE AUFZEICHNUNG: Widerspricht der Kunde, drückst du im Gespräch auf „Ohne Aufzeichnung fortsetzen“. Die Aufnahme stoppt sofort, das Gespräch läuft weiter, und am Anruf steht, dass es so war. Kein Nachfragen, kein Überreden.",
      "Aufnahmen werden nach 90 Tagen automatisch gelöscht.",
    ],
    howto: [
      "Lies die Richtlinie in Ruhe — es sind sechs Punkte, und sie betreffen dich, nicht die Firma.",
      "Zum Annehmen brauchst du den Haken und deinen vollen Namen. Beides wird mit Zeitpunkt festgehalten.",
      "Wenn ein Kunde bei der Aufzeichnung zögert: Knopf drücken, weiterreden. Das ist der richtige Weg, nicht die Ausnahme.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-telefon-space-breit",
    date: "2026-08-11",
    category: "Behoben",
    title: "Telefonieren geht wieder — und der Space nutzt den ganzen Bildschirm",
    summary:
      "Der Grund, warum Anrufe nicht rausgingen, ist gefunden: ein Parametername, den Twilio für sich reserviert. Dazu der Space in voller Breite mit euren echten Zahlen.",
    changes: [
      "TELEFON: Anrufe aus dem Browser kamen bei Twilio ohne Rufnummer an. Ursache: Wir haben die Nummer im Feld „To“ übergeben — das setzt Twilio bei Browser-Anrufen selbst und hat unsere Angabe überschrieben. Jetzt heißt das Feld „An“.",
      "Wenn beim Telefonieren etwas klemmt, nennt die Meldung den Twilio-Code und was zu tun ist — kein „undefined“ mehr.",
      "SPACE: Der Feed ist von 760 auf 900 Pixel gewachsen und nutzt den ganzen Bildschirm.",
      "Der Hintergrund mit dem Planeten ist jetzt überall deutlich zu sehen — auch im Space.",
      "Rechts stehen jetzt EURE Zahlen: Verdienst im Monat, Kontakte heute, offene Stufe-A-Kunden. Vorher standen dort zwei Karten ohne eine einzige Zahl.",
      "Auf dem Handy stehen die Zahlen als Kachelreihe über dem Feed.",
      "ZAHLUNGSDATEN: In Kunden-Mails steht jetzt das richtige Konto — FIAON LTD — seit 02.09.2026 NEU: DE86 2022 0800 0047 7193 24, BIC SXPYDEHH (Banking Circle); das alte Wise-Konto BE09… ist gesperrt. Wenn ein Kunde nach der Bankverbindung fragt, ist die aus dem System immer die richtige. Wer VOR dem 02.09. noch auf das Wise-Konto überwiesen hat, bekommt das Geld voraussichtlich als Rückläufer zurück — im Gespräch ruhig erklären und die neue Bankverbindung nennen (steht in jeder Zahlungsmail und auf der Zahlungsseite).",
      "Das Wort „Betreiber“ heißt im ganzen System jetzt „Vorgesetzter“.",
    ],
    howto: [
      "Falls du das Telefon offen hattest: einmal die Seite neu laden (Strg+Umschalt+R bzw. Cmd+Umschalt+R), damit die neue Fassung greift.",
      "Den Hintergrund kann der Vorgesetzte in den Einstellungen abschwächen oder abschalten.",
    ],
    link: { href: "/agent/space", label: "Zum Space" },
    important: true,
  },
  {
    id: "2026-08-11-space-v4",
    date: "2026-08-11",
    category: "Neu",
    title: "Der Space ist dunkel geworden — und deutlich breiter",
    summary:
      "Neue Bühne in unserem Dunkelblau, breiterer Feed, mehr Luft. Und wenn du einen Beitrag entfernst, steht die Rückfrage direkt an der Karte statt ganz unten.",
    changes: [
      "DUNKLE BÜHNE: Der Space liegt jetzt auf tiefem FIAON-Blau. Die Beiträge selbst bleiben helle Karten — Fließtext liest sich auf Hell einfach besser.",
      "BREITER: Der Feed ist von 620 auf 760 Pixel gewachsen. Lange Beiträge brauchen weniger Zeilenumbrüche.",
      "MEHR LUFT: Nichts klebt mehr an der Kopfzeile.",
      "Wenn du „Zurücknehmen“ oder „Entfernen“ drückst, erscheint die Rückfrage IN der Karte. Vorher musstest du nach unten scrollen, um eine Frage zu beantworten, die du oben gestellt hast.",
      "Angepinnte Beiträge stehen als schmale Leiste oben — antippen klappt sie auf.",
      "Alles andere bleibt: Gefällt mir, Antworten auf Kommentare, Akten anhängen, Bilder, unendliches Scrollen.",
    ],
    howto: [
      "Der Space ist deine Startseite. Wenn du dich anmeldest, bist du hier.",
      "Zum Entfernen eines eigenen Beitrags: oben rechts an der Karte auf „Zurücknehmen“ — die Rückfrage erscheint direkt darunter.",
    ],
    link: { href: "/agent/space", label: "Zum Space" },
    important: true,
  },
  {
    id: "2026-08-11-raum-telefon",
    date: "2026-08-11",
    category: "Neu",
    title: "Ein Hintergrund für FIAON — und klare Telefon-Fehler",
    summary:
      "Hinter der Oberfläche dreht sich jetzt langsam ein Planet. Und wenn das Telefon nicht startet, steht endlich da, warum.",
    changes: [
      "HINTERGRUND: Ein ruhig drehender Planet liegt hinter allen Seiten — im Team-Portal, in der Verwaltung, im Kundenportal.",
      "Er lädt NACH dem Seiteninhalt, damit nichts langsamer wird. Auf dem Handy kommt eine kleinere Fassung.",
      "Wer im Browser „Bewegung reduzieren“ eingestellt hat oder im Datensparmodus surft, sieht nur ein Standbild.",
      "TELEFON: Statt „Das Telefon konnte nicht starten: undefined“ steht jetzt der echte Grund da — mit Twilio-Code und dem Handgriff, der ihn behebt.",
      "Wenn der Browser das Mikrofon nicht freigegeben hat, steht das jetzt genau so da, statt dass der Anruf stumm scheitert.",
      "E-MAILS an Kunden tragen jetzt nur noch FIAON in der Fußzeile, dazu Impressum und Datenschutz. Bei Sammelmails steht ein Abmelde-Hinweis dabei.",
      "Mails gehen jetzt zweiteilig raus (Text und HTML) — sie landen dadurch seltener im Spam.",
    ],
    howto: [
      "Wenn beim Telefonieren etwas klemmt: Der Text im Panel nennt den Grund. Schick ihn dem Vorgesetzten, dann weiß er sofort, wo es hakt.",
      "Der Hintergrund lässt sich abschalten — der Vorgesetzte findet den Regler unter Einstellungen → Design.",
    ],
    important: true,
  },
  {
    id: "2026-08-11-space-v3",
    date: "2026-08-11",
    category: "Neu",
    title: "Space: Gefällt mir, Antworten, eigene Beiträge löschen",
    summary:
      "Ihr könnt jetzt auf Kommentare antworten, eigene Beiträge zurücknehmen und binnen 15 Minuten ändern. Dazu ein neues Gesicht für FIAON-Beiträge.",
    changes: [
      "REAKTIONEN: Statt vier Zeichen, deren Bedeutung niemand kannte, gibt es jetzt „Gefällt mir“ und „Gefällt mir nicht“. Eure bisherigen Reaktionen sind erhalten geblieben.",
      "ANTWORTEN: Unter jedem Kommentar steht „Antworten“. Die Antwort hängt sichtbar am richtigen Kommentar.",
      "EIGENE BEITRÄGE: „Zurücknehmen“ entfernt euren Beitrag. „Ändern“ geht 15 Minuten lang — danach nicht mehr, weil andere ihn inzwischen gelesen haben. Geänderte Beiträge tragen eine Marke.",
      "Eigene Kommentare könnt ihr jederzeit löschen.",
      "Ab drei Kommentaren wird eingeklappt — „weitere anzeigen“ holt den Rest.",
      "Angepinnte Beiträge stehen jetzt als schmale Leiste oben statt als große Karten. Antippen klappt sie auf.",
      "FIAON-Beiträge haben ein eigenes Zeichen bekommen — dasselbe, das ihr jetzt auch im Browser-Tab seht.",
      "Jede Beitragsart trägt eine Kennmarke: „Gedanke des Tages“, „Der Tag in Zahlen“, „Verkaufs-Impuls“.",
    ],
    howto: [
      "Antworten: unter dem Kommentar auf „Antworten“ tippen, dann unten schreiben. Über dem Feld steht, an wen die Antwort geht.",
      "Eigenen Beitrag ändern: oben rechts an der Karte auf „Ändern“. Der Knopf verschwindet 15 Minuten nach dem Schreiben.",
      "Wenn beim E-Mail-Versand etwas schiefgeht, steht der Grund jetzt direkt in der Meldung — nicht mehr „siehe Protokoll“.",
    ],
    link: { href: "/agent/space", label: "Zum Space" },
    important: true,
  },
  {
    id: "2026-08-11-gesicht-tiefe",
    date: "2026-08-11",
    category: "Verbessert",
    title: "Dein Profilbild ist jetzt überall zu sehen",
    summary:
      "Wer ein Bild hinterlegt hat, sieht es ab sofort in der Kopfzeile, im Space und unter jedem Beitrag. Dazu: der Space hat Tiefe bekommen, und die ersten Schritte erkennen mehr von selbst.",
    changes: [
      "PROFILBILD: Bisher standen überall nur deine Initialen — auch wenn du längst ein Bild hochgeladen hattest. Das lag daran, dass die Anmeldung das Bild gar nicht mitgeladen hat. Jetzt schon, an einer Stelle für alle Seiten.",
      "Der Space hat Tiefe: Beiträge treten beim Laden nach vorn, kommen dir beim Überfahren entgegen, und das Schreibfeld hebt sich an, sobald du hineinklickst.",
      "Alles in Glas — der Hintergrund scheint durch die Karten.",
      "ERSTE SCHRITTE: „Im Space vorbeischauen“ hakt sich jetzt von selbst ab, sobald du dort warst. Vorher musstest du es zusätzlich von Hand bestätigen.",
      "Wenn du auf den Knopf eines Schritts klickst, gilt der Schritt als gemacht. Du musst nicht mehr zurückkommen und abhaken.",
      "Der Schritt „Verpflichtungserklärung“ stand fälschlich in jeder Liste. Es gibt sie nur für Vertriebsleitung, Onboarding und Forderungsmanagement — im Vertrieb war es ein Häkchen, das sich nie setzen ließ. Ist raus.",
      "Der Schritt „Vertrag unterschrieben“ stand offen, obwohl daneben stand, dass er erledigt ist. Behoben.",
    ],
    howto: [
      "Bild hochladen: „Mehr“ → „Profil“ → Bild wählen. Danach siehst du es sofort oben rechts.",
      "Deine offenen Schritte stehen unter „Start“ ganz oben. Was dort noch offen ist, ist auch wirklich offen.",
    ],
    link: { href: "/agent/profil", label: "Zum Profil" },
    important: true,
  },
  {
    id: "2026-08-11-space-lebt",
    date: "2026-08-11",
    category: "Neu",
    title: "Der Space ist voll — und ihr könnt Akten anhängen",
    summary:
      "Im Feed stehen jetzt über tausend Beiträge, davon viele aus euren echten Abschlüssen der letzten Wochen. Jeden Tag kommen rund zwanzig dazu.",
    changes: [
      "Der Feed hat eine Vergangenheit: 60 Tage rückwärts, mit euren ECHTEN Abschlusszahlen und Tagesranglisten. Scrollt mal runter.",
      "Jeden Tag erscheinen rund 20 Beiträge, verteilt zwischen 7 und 19 Uhr — Gedanken, Verkaufs-Impulse, Zahlen des Tages.",
      "Wenn jemand einen Abschluss holt, steht das ein paar Minuten später im Feed. Mit Vornamen und Zahl, nie mit Kundendaten.",
      "Um 18 Uhr kommt die Tagesrangliste, montags früh der Wochenrückblick.",
      "NEU: Ihr könnt eine Kundenakte an einen Beitrag anhängen. Im Feed steht dann nur die Referenz — kein Name, kein Betrag. Wer klickt und berechtigt ist, landet in der Akte.",
      "Bilder gehen jetzt auch. Sie werden automatisch verkleinert, bevor sie hochgeladen werden.",
      "Der Feed lädt beim Scrollen von selbst nach. Kommen neue Beiträge, erscheint oben eine Pille zum Antippen — nichts springt euch weg.",
      "Höchstens zwei Beiträge können gleichzeitig angepinnt sein.",
    ],
    howto: [
      "Zum Anhängen einer Akte: Ins Schreibfeld klicken, dann unten „Akte anhängen“ — such nach Name oder Referenz.",
      "Das ist der RICHTIGE Weg, wenn es um einen bestimmten Kunden geht. Namen und Nummern im Fließtext weist das System weiterhin ab.",
      "Für ein Bild: „Bild“ unter dem Schreibfeld. JPEG, PNG oder WebP.",
      "Wenn oben „3 neue Beiträge“ steht, tippe drauf — dann springt der Feed nach oben und lädt neu.",
    ],
    link: { href: "/agent/space", label: "Zum Space" },
    important: true,
  },
  {
    id: "2026-08-11-woche",
    date: "2026-08-11",
    category: "Verbessert",
    title: "Was sich diese Woche geändert hat",
    summary:
      "Der Space ist jetzt deine Startseite und sieht aus wie ein richtiges Netzwerk. Dazu: alle Dialoge neu gebaut, Filter aufgeräumt, ein Gesprächsblatt, das man in fünf Sekunden liest.",
    changes: [
      "SPACE IST DIE STARTSEITE. Nach dem Anmelden landest du im Space statt bei den Zahlen. „Start“ mit Verdienst und Terminen liegt direkt daneben.",
      "Der Space sieht aus wie ein soziales Netzwerk: Beiträge als Karten, Reaktionen mit Animation, Kommentare zum Aufklappen, links dein Profil, rechts „Heute“.",
      "Auf dem Handy ist der Space randlos — wie eine App, nicht wie eine Webseite.",
      "Alle Fenster wurden neu gebaut: E-Mail senden, Gesprächsblatt, Telefon. Statt eines weißen Kastens auf schwarzem Hintergrund kommen sie jetzt aus der Tiefe, mit Glas-Optik.",
      "Auf dem Handy kannst du jedes Fenster nach unten wegwischen.",
      "Das Gesprächsblatt beginnt mit drei Zeilen: wer, wie steht es, was ist der nächste Schritt. Die Einwände sind Karten zum Aufklappen statt einer Textwand.",
      "Das Telefon-Panel sieht aus wie ein Gerät — mit Tasten, die sich drücken lassen, und einer Statuszeile mit Gesprächsdauer.",
    ],
    howto: [
      "Nach dem Anmelden bist du im Space. Schreib etwas ins Feld oben — es öffnet sich, sobald du hineinklickst.",
      "Zum Reagieren tippst du eines der vier Zeichen unter einem Beitrag. Nochmal tippen nimmt es zurück.",
      "„Kommentieren“ klappt die Antworten auf. Enter schickt deinen Kommentar.",
      "Denk an die Regel: keine Kundendaten im Space. Keine Namen, keine Nummern, keine Beträge. Die gehören in die Akte.",
    ],
    link: { href: "/agent/space", label: "Zum Space" },
    important: true,
  },
  {
    id: "2026-08-10-erste-schritte",
    date: "2026-08-10",
    category: "Neu",
    title: "Geführte erste Schritte — und ein Bereich für Ratenzahlungen",
    summary:
      "Neu im Team? Auf der Startseite steht jetzt eine Tafel, die dir zeigt, was zuerst dran ist — passend zu deiner Rolle. Und: Für offene Abo-Raten gibt es einen eigenen Arbeitsbereich.",
    changes: [
      "Neue Kollegen sehen auf der Startseite eine Checkliste mit den ersten Schritten, dazu kurze Erklärkarten zu Stufen, Ergebnissen und Telefon.",
      "Manche Punkte haken sich selbst ab: Sobald du dein erstes Ergebnis dokumentierst, ist der Punkt erledigt — du musst nichts bestätigen.",
      "Die Tafel blockiert nichts. Klick sie weg, wenn du sofort loswillst; über dein Profil findest du sie jederzeit wieder.",
      "Neu: Wer die Rolle Forderungsmanagement hat, bekommt einen eigenen Bereich für offene Abo-Raten — mit Arbeitsliste, Telefon und Zeiterfassung.",
      "Die Verwaltung sieht jetzt, wer bei der Einarbeitung hängt, und kann dir eine Nachricht schicken statt dich zu übersehen.",
    ],
    howto: [
      "Die Tafel steht oben auf „Start“. Jeder Punkt sagt in einem Satz, warum er dran ist.",
      "Unter der Checkliste stehen drei Karten mit den wichtigsten Grundlagen. Zwei Minuten lesen spart eine Woche Rätselraten.",
      "Ganz unten wartet die erste echte Aufgabe. Wenn du die erledigt hast, bist du drin.",
    ],
    link: { href: "/agent/start", label: "Zur Startseite" },
    important: true,
  },
  {
    id: "2026-08-10-telefon-blatt",
    date: "2026-08-10",
    category: "Neu",
    title: "Gesprächsblatt vor dem Anruf — und ein Telefon im System",
    summary:
      "Ein Klick zeigt dir vor dem Anruf alles Wichtige zu einer Person. Und unten rechts wartet ein Telefon: sobald der Anschluss freigeschaltet ist, telefonierst du direkt aus FIAON.",
    changes: [
      "Neu auf jeder Kundenkarte: „Gesprächsblatt“. Kurzprofil, Aufhänger, was bisher besprochen wurde, der nächste Schritt und Antworten auf die häufigsten Einwände.",
      "Der Verwendungszweck steht ganz oben im Blatt — das Feld, nach dem am Telefon am häufigsten gefragt wird.",
      "Unten rechts liegt jetzt ein Telefon-Knopf. Solange der Anschluss nicht freigeschaltet ist, sagt er das ruhig; du telefonierst weiter wie bisher.",
      "Wenn er freigeschaltet ist: Anrufen aus der Kundenkarte, Gespräch wird aufgezeichnet (mit Ansage zu Beginn), und nach dem Auflegen klickst du dein Ergebnis wie gewohnt.",
      "Kein Anruf bleibt undokumentiert: Solange ein Ergebnis fehlt, steht eine Marke am Telefon-Knopf.",
      "Nach dem Gespräch schreibt das System eine kurze Zusammenfassung in den Verlauf — beschreibend, ohne Bewertung.",
      "In der Akte siehst du jetzt, welche Unterlagen vorliegen und welche fehlen.",
    ],
    howto: [
      "Öffne eine Kundenkarte und klick „Gesprächsblatt“. Jeder Abschnitt hat einen Kopieren-Knopf.",
      "Unter „Wenn er das sagt“ stehen fertige Antworten auf Preis-, Zweifel- und Seriositätsfragen. Sprich sie in deinen Worten.",
      "Auf dem Blatt steht unten: automatisch erstellt. Prüf im Zweifel in der Akte nach — die Fakten kommen aus deinen eigenen Einträgen.",
      "Der Telefon-Knopf öffnet ein Tastenfeld. Du kannst auch aus der Kundenkarte heraus anrufen, dann kennt das Telefon den Kunden schon.",
    ],
    link: { href: "/agent/kunden", label: "Zur Kundenliste" },
    important: true,
  },
  {
    id: "2026-08-09-zentralen",
    date: "2026-08-09",
    category: "Verbessert",
    title: "Nachrichten von der Leitung — und 734 Kunden neu verteilt",
    summary:
      "Die Leitung kann dir jetzt eine Nachricht direkt ins Portal stellen. Und: Über 700 Kunden mit fertigem Antrag und offener Rechnung hatten niemanden — die sind jetzt verteilt.",
    changes: [
      "Neu: Nachrichten der Leitung erscheinen als Banner ganz oben, über allem. Mit „Verstanden“ bestätigst du, dass du sie gelesen hast.",
      "734 Kunden auf Stufe B (fertiger Antrag, Rechnung offen) hatten keinen Zuständigen und tauchten in niemandes Liste auf. Sie sind gleichmäßig verteilt — dein Bestand ist dadurch gewachsen.",
      "Deine bereits betreuten Kunden wurden dabei NICHT angefasst. Das wurde einzeln nachgeprüft.",
      "Kleiner Nebeneffekt: Wer von einem Testkonto „betreut“ wurde, hing bisher in der Luft. Solche Fälle werden jetzt normal verteilt.",
    ],
    howto: [
      "Ein Banner der Leitung bleibt stehen, bis du „Verstanden“ klickst — oder bis die Frist abläuft.",
      "Deine neuen Kunden stehen in der Kundenliste unter Stufe B. Die Arbeitsreihenfolge sortiert sie automatisch ein.",
      "Wenn dir ein Kunde zugeteilt wurde, der eigentlich zu jemand anderem gehört: melde es der Vertriebsleitung, sie kann ihn umhängen.",
    ],
    link: { href: "/agent/kunden", label: "Zur Kundenliste" },
    important: true,
  },
  {
    id: "2026-08-09-mail-zentrale",
    date: "2026-08-09",
    category: "Neu",
    title: "E-Mails: selbst schreiben, selbst senden, wirklich sehen ob sie ankam",
    summary:
      "Neuer Menüpunkt „Mail“ zum Schreiben an eigene Kunden. Auf jeder Kundenkarte ein Knopf „E-Mail senden“. Und im Protokoll steht jetzt, ob eine Mail wirklich zugestellt wurde.",
    changes: [
      "Neuer Bereich „Mail“: Kunden suchen (auch über alte Adressen), schreiben, senden. Bis zu 10 Empfänger pro Versand.",
      "Bausteine per Klick: Anrede, Zahlungsdaten mit Verwendungszweck, Terminlink, Portal-Login. Der Server füllt sie für JEDEN Empfänger einzeln — jeder bekommt seinen eigenen Verwendungszweck.",
      "KI-Hilfe: Entwurf aus Stichpunkten, Ton glätten, kürzen. Die KI schlägt vor, du sendest — und Zusagen zu Limits werden automatisch entfernt.",
      "Auf jeder Kundenkarte: „E-Mail senden“. Alle Vorlagen nach Thema sortiert, mit Klartext dazu, was wann an wen rausgeht.",
      "Grau statt bunt: Wenn ein Knopf nicht geht, steht der Grund im Klartext darunter — bezahlt, gesperrt, keine Adresse, Tageslimit.",
      "Im Protokoll steht jetzt der ECHTE Zustellstand: angenommen, zugestellt, geöffnet oder unzustellbar. Vorher hieß alles „gesendet“.",
      "Kunden, die Stufe A oder B erreichen, bekommen sofort einen Zuständigen — nicht erst am nächsten Morgen.",
      "Testeinträge aus unserer eigenen Erprobung sind aus der Kundenliste raus (7 Stück).",
    ],
    howto: [
      "Öffne „Mail“ im Menü. Tipp einen Namen ins Suchfeld — schon ab dem ersten Buchstaben kommen Vorschläge.",
      "Schreib Betreff und Text. Mit den Knöpfen unter dem Textfeld setzt du Bausteine ein, zum Beispiel {Zahlungsdaten}.",
      "„Test an mich“ schickt die Mail zuerst an dich selbst. Ab zwei Empfängern musst du die Vorschau ansehen.",
      "Auf einer Kundenkarte findest du „E-Mail senden“ im Bereich E-Mails. Dort siehst du auch, was schon rausging und ob es ankam.",
      "Steht bei einer Vorlage „Zweig ungeprüft“, heißt das nur: Wir haben noch nicht nachgemessen, ob sie ankommt. Senden geht trotzdem.",
    ],
    link: { href: "/agent/mail-zentrale", label: "Zur Mail-Zentrale" },
    important: true,
  },
  {
    id: "2026-08-08-space-startgespraeche",
    date: "2026-08-08",
    category: "Neu",
    title: "Der Space ist da, Kunden bekommen ein Startgespräch",
    summary:
      "Neuer Menüpunkt „Space“: unser gemeinsamer Raum. Und jeder bezahlte Kunde bekommt künftig 15 Minuten mit einem Menschen, in denen ihm das System erklärt wird.",
    changes: [
      "Neuer Bereich „Space“ im Menü — für alle im Team. Dort stehen Beiträge von Kolleginnen und Kollegen, der Gedanke des Tages und Hinweise der Leitung.",
      "Du kannst schreiben, mit vier Marken reagieren (Daumen, Herz, Stern, Blitz) und antworten. Die Marke am Menüpunkt zeigt, wie viel neu ist.",
      "WICHTIG: Keine Kundendaten im Space. Keine Namen, keine Nummern, keine Beträge. Das System weist Beiträge mit Rufnummern, IBANs oder E-Mail-Adressen ab.",
      "Bezahlte Kunden werden beim ersten Login zu einem 15-minütigen Startgespräch eingeladen und wählen ihre Uhrzeit selbst.",
      "Diese Gespräche führt die neue Rolle „Onboarding“ — sie hat einen eigenen Bereich und sieht die Kundenlage nur lesend.",
      "Neu auf jeder Kundenkarte: der Bereich „E-Mails“. Du siehst, was an den Kunden rausging, und kannst es mit einem Klick erneut schicken (höchstens 3× pro Tag).",
      "Sprache: Aus „Mitarbeiter“ wird „Team“, und die Startseite begrüßt dich mit Namen und Tageszeit.",
      "Kundenseitig duzen wir jetzt überall — im Antrag, im Portal, auf der Terminseite.",
    ],
    howto: [
      "Öffne „Space“ im Menü. Oben stehen drei angepinnte Beiträge, die erklären, was hierher gehört.",
      "Schreib etwas ins Feld oben und klick „Veröffentlichen“. Ein Satz genügt.",
      "Zum Reagieren tippst du eine der vier Marken unter einem Beitrag an. Nochmal tippen nimmt sie zurück.",
      "Wenn du eine Rufnummer oder IBAN in einen Beitrag schreibst, lehnt das System ihn ab und sagt dir warum. Kundendaten gehören in die Akte.",
      "Auf einer Kundenkarte findest du unter „E-Mails“ die Versandhistorie — dort siehst du sofort, ob der Kunde die Zahlungsdaten wirklich bekommen hat.",
      "Steht ein Knopf auf grau, sagt der Text darunter, warum: bezahlt, gesperrt, keine E-Mail oder Tageslimit erreicht.",
    ],
    link: { href: "/agent/space", label: "Zum Space" },
    important: true,
  },
  {
    id: "2026-08-08-lead-pipeline-termine",
    date: "2026-08-08",
    category: "Neu",
    title: "Stufen A/B/C, Schluss mit dem 5. Anruf, Kunden buchen selbst",
    summary:
      "Deine Liste sagt jetzt, WARUM sie so sortiert ist. Wen du zweimal nicht erreichst, bekommt automatisch einen Terminlink — und sucht sich selbst eine Uhrzeit aus.",
    changes: [
      "Jede Karte trägt eine Stufe: A = Zahlung gemeldet (heißester Fall), B = Antrag fertig und Rechnung offen (auch „Frist abgelaufen“), C = Lead ohne Antrag.",
      "Oben in der Liste steht dein Vorrat je Stufe, z. B. „A: 4 · B: 31 · C: 642“ — du siehst sofort, ob du in der Pflicht (A/B) oder in der Kür (C) bist.",
      "Stufe C war bisher leer: 2.518 Leads lagen im System, aber niemandem zugeteilt. Sie sind jetzt gleichmäßig verteilt — rund 642 pro Kopf.",
      "Gebuchte Termine des Tages stehen ganz oben, noch vor Zusagen und Rückrufen.",
      "Nach dem 2. erfolglosen Versuch geht automatisch eine Mail mit Terminlink raus — genau einmal je Kunde in 30 Tagen, nicht bei jedem Versuch.",
      "Nach dem 4. erfolglosen Versuch ruht der Fall 14 Tage und verschwindet aus deiner Tagesliste. Er ist NICHT weg: Filter „Ruhend“.",
      "Ausnahme: Stufe A ruht nie — da hängt gemeldetes Geld dran, das geprüft werden muss.",
      "Erreichst du den Kunden oder bucht er einen Termin, springt der Zähler zurück auf 0.",
      "Auf der Karte steht die Vorgeschichte: 4× nicht erreicht, zuletzt 21.07.2026, Terminlink versandt 22.07.2026.",
      "Kunden ohne E-Mail: Knopf „Terminlink per WhatsApp senden“ kopiert den persönlichen Link — wie der Zahlungsdaten-Knopf.",
      "Neu unter Profil: deine Erreichbarkeit für Termine (Vorgabe Mo–Fr 09:00–18:00, Gespräche à 20 Minuten).",
      "Kunden können auch direkt nach dem Antrag einen Termin buchen, statt sofort zu überweisen.",
    ],
    howto: [
      "Öffne „Kunden“. Ganz oben siehst du deinen Vorrat je Stufe.",
      "Arbeite von oben nach unten. Termine und Zusagen zuerst, dann A, dann B. Stufe C ist dran, wenn A und B leer sind.",
      "Trag deine Erreichbarkeit unter „Profil“ ein → „Erreichbarkeit für Termine“. Ohne Eintrag giltst du Mo–Fr 09:00–18:00 als buchbar.",
      "Dokumentiere „nicht erreicht“ wie bisher — die Terminlink-Mail löst sich von selbst aus. Du musst nichts extra tun.",
      "Hat ein Kunde keine E-Mail, nimm den Knopf „Terminlink per WhatsApp senden“ auf seiner Karte.",
      "Steht ein Kunde auf „Ruhend“: nicht anrufen. Er hat den Link und meldet sich selbst; nach 14 Tagen ist er wieder in deiner Liste.",
      "Erscheint ein Kunde nicht zum Termin, dokumentiere „nicht erschienen“ — das zählt wie ein erfolgloser Anruf.",
    ],
    link: { href: "/agent/kunden", label: "Zu deinen Kunden" },
    important: true,
  },
  {
    id: "2026-08-08-massen-zusammenfuehrung",
    date: "2026-08-08",
    category: "Verbessert",
    title: "Ein Mensch, eine Karte — die doppelten Kunden sind weg",
    summary:
      "Viele Kunden lagen mehrfach in der Kartei: derselbe Mensch als zwei, fünf, in einem Fall zwanzig Karten — mit getrennten Bestellungen und getrennten Gesprächsverläufen. Diese Sätze sind jetzt zusammengeführt. Du siehst pro Mensch eine Karte, mit allem darauf.",
    changes: [
      "Zusammengeführt wurde nur, was beweisbar derselbe Mensch ist: gleiche Rufnummer UND gleicher Name, gleiche Rufnummer UND gleiches Geburtsdatum, gleiche E-Mail UND passender Name. Ein einzelnes Merkmal hat nie gereicht.",
      "Ein gemeinsamer Anschluss allein führt NICHT zusammen. Eheleute und Familien mit einer Nummer bleiben getrennte Kunden — sie sind geprüft und als „keine Dublette“ abgehakt, tauchen also auch nicht mehr als Verdacht auf.",
      "Alles wandert mit: alle Bestellungen, der GESAMTE Gesprächsverlauf, Zusagen, Wiedervorlagen und Provisionen. Es wurde nichts gelöscht und nichts stillgelegt, was Geld betrifft.",
      "Frühere Angaben bleiben auffindbar: Hatte ein Kunde zwei Adressen oder zwei Schreibweisen seines Namens, findest du ihn weiterhin unter beiden.",
      "Hatte ein Mensch zwei offene Rechnungen für dasselbe Paket, bleibt jetzt eine. Eine Bonitätsauskunft (74 €) ist ein Zusatzprodukt und bleibt IMMER daneben bestehen — Abo plus Auskunft ist richtig und keine Dublette.",
      "War bei einem zusammengeführten Kunden mehr als ein Betreuer dokumentiert, ist ab jetzt der zuständig, der zuletzt mit ihm gesprochen hat. Bereits gebuchte Provisionen bleiben unverändert — sie hängen an der Bestellung, nicht an der Zuständigkeit.",
    ],
    howto: [
      "Wenn ein Kunde plötzlich mehr Bestellungen und einen längeren Verlauf hat als gestern: Das ist die Zusammenführung. Im Verlauf steht eine Zeile, welche Karten zusammengelegt wurden.",
      "Suchst du jemanden unter einer alten Adresse oder Schreibweise: einfach eintippen, du findest ihn.",
      "Fällt dir trotzdem noch ein doppelter Kunde auf: der Vertriebsleitung mit beiden Namen melden.",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
    important: true,
  },
  {
    id: "2026-08-08-verwendungszweck-und-beleg",
    date: "2026-08-08",
    category: "Neu",
    title: "Jeder Kunde hat ab sofort einen Verwendungszweck — auch ohne E-Mail",
    summary:
      "Bisher entstand der Verwendungszweck erst beim Rechnungsversand. Hattest du einen Kunden ohne E-Mail am Telefon, gab es keinen — und sein Geld lag später ohne Namen in der Buchhaltung. Jetzt steht er auf jeder Kundenkarte, fertig zum Vorlesen oder Verschicken.",
    changes: [
      "Auf der Kundenkarte steht der Verwendungszweck immer sichtbar — auch bei Kunden ohne E-Mail-Adresse.",
      "Der Knopf „Zahlungsdaten kopieren“ legt Empfänger, IBAN, Betrag und Verwendungszweck als fertigen Text in die Zwischenablage. Einfügen in WhatsApp oder SMS, fertig. Am Telefon liest du dieselben Angaben vor — es gibt nur noch eine Fassung.",
      "Neu: „Überweisungsbeleg hinterlegen“. Sagt dein Kunde „ich habe überwiesen“ und schickt dir den Screenshot, lädst du ihn direkt an der Bestellung hoch. Er liegt dann bei der Verbuchung sichtbar neben dem Bankeingang, statt in einer WhatsApp-Gruppe zu versanden.",
      "Der Beleg ist freiwillig und beschleunigt die Prüfung — er ist aber KEIN Zahlungsnachweis. Gebucht wird weiter nur, was wirklich auf dem Konto liegt.",
      "Die Statustexte sind überall dieselben. „Kunde meldet Zahlung“ trägt jetzt immer den Zusatz „noch nicht bankbestätigt“ — damit niemand „Zahlung“ liest und aufhört zu prüfen. Der widersprüchliche Satz „Antrag abgeschlossen, keine Zahlung“ ist weg.",
      "Namen werden beim Eingang richtig getrennt. Kunden, bei denen der ganze Name im Vornamen stand, sind nachträglich sortiert — deshalb sehen manche Karten sauberer aus als vorher.",
    ],
    howto: [
      "Kunde am Telefon, keine E-Mail: Karte öffnen, den Verwendungszweck unter „VERWENDUNGSZWECK“ vorlesen. Er ist kurz und für jeden Kunden verschieden.",
      "Kunde hat WhatsApp: „Zahlungsdaten kopieren“ drücken und in den Chat einfügen — Empfänger, IBAN, Betrag und Zweck sind schon drin.",
      "Kunde schickt einen Überweisungs-Screenshot: „Überweisungsbeleg hinterlegen“, Bild auswählen, kurz notieren, woher er kommt. Danach nicht auf „bezahlt“ hoffen — die Buchung macht weiterhin nur, wer das Konto sieht.",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
    important: true,
  },
  {
    id: "2026-08-08-dubletten-und-kein-abschalten",
    date: "2026-08-08",
    category: "Neu",
    title: "Kunden liegen nicht mehr doppelt — und kein Konto schaltet sich mehr selbst ab",
    summary:
      "Derselbe Mensch stand mehrfach in der Kartei, mit getrennten Bestellungen und getrennten Gesprächsverläufen. Das lässt sich jetzt zusammenführen, ohne dass etwas verloren geht — und eine abgelaufene Zahlungsfrist wirft deinen Kunden nicht mehr aus dem System.",
    changes: [
      "Eine abgelaufene Zahlungsfrist ist ab jetzt nur noch ein Hinweis. Sie sperrt kein Konto, nimmt den Kunden aus keiner Liste und stoppt keine Erinnerung. Ein Kunde mit abgelaufener Frist ist ein Anruf — kein Abfall.",
      "Konten, die sich in der Vergangenheit ohne Entscheidung eines Menschen abgeschaltet hatten, sind wieder offen. Darunter war ein Kunde, der bezahlt hatte und trotzdem nicht in sein Konto kam. Es wurden dafür keine Mails verschickt.",
      "Doppelte Kunden führt die Vertriebsleitung im neuen Bereich „Dubletten“ zusammen. Beim Zusammenführen wandern ALLE Bestellungen und der GESAMTE Gesprächsverlauf mit — auch deine Einträge. Nichts wird gelöscht und nichts stillgelegt.",
      "Abweichende Angaben gehen nicht verloren: Hatte ein Kunde zwei E-Mail-Adressen, findest du ihn weiterhin unter der alten. Die Suche in deiner Kundenliste sucht ab jetzt auch über frühere Adressen und Rufnummern.",
      "Deine Provision bleibt deine. Ein Zusammenschluss verschiebt die Zuständigkeit, nicht den Anspruch — der folgt dem dokumentierten Kontakt. Sind bei einem Kunden zwei Betreuer dokumentiert, wird gar nichts automatisch entschieden: Die Vertriebsleitung muss ausdrücklich wählen, und die Wahl steht mit Namen im Protokoll.",
      "Neu in der Kundenkarte: „Kein echter Kunde? Als Testeintrag melden“. Damit meldest du Fake- und Testeinträge an die Vertriebsleitung, die sie ins Archiv legt. Du entfernst selbst nichts — und der Kunde bleibt bis zur Entscheidung in deiner Liste.",
    ],
    howto: [
      "Wenn dir zwei Karten mit demselben Menschen auffallen: Sag es der Vertriebsleitung mit beiden Namen. Zusammenführen ist ab jetzt ein Klick und verliert nichts.",
      "Suchst du einen Kunden, der sich mit einer anderen E-Mail gemeldet hat: Tipp die alte Adresse in die Suche — du findest ihn trotzdem.",
      "Findest du einen erfundenen Eintrag, öffne die Karte, klapp den Verlauf auf und meld ihn als Testeintrag. Ein Satz zur Begründung genügt.",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
    important: true,
  },
  {
    id: "2026-08-06-vertrieb-service",
    date: "2026-08-06",
    category: "Neu",
    title: "Vertriebsleitung hilft jetzt direkt: Zahlungen, Unterlagen, Zugang",
    summary:
      "Bei Zahlungsfragen, fehlenden Unterlagen oder Login-Problemen deiner Kunden musst du nicht mehr auf den Vorgesetzten warten — die Vertriebsleitung kann das jetzt selbst klären.",
    changes: [
      "Sagt dein Kunde, er habe überwiesen: Die Vertriebsleitung sieht die Bankeingänge und kann ihn bei belegtem Geld selbst auf „bezahlt“ setzen. Das Konto geht sofort auf und der Kunde bekommt seine Bestätigung.",
      "Gebucht wird nur mit Nachweis — passender Verwendungszweck im Bankeingang oder ein Überweisungsbeleg, den der Kunde gezeigt hat. Ohne Nachweis und ohne echtes Eingangsdatum geht der Knopf nicht.",
      "Fehlende Unterlagen sind sichtbar: Bei welchen bezahlten Kunden noch Ausweis, Kontoauszug oder SCHUFA-Auskunft fehlt. Die Dokumente selbst bleiben beim Vorgesetzten.",
      "Login-Probleme sind erklärbar: Es steht da, WARUM ein Kunde nicht in sein Konto kommt (kein Passwort gesetzt, Zahlung offen, Konto gesperrt) und was konkret hilft.",
      "Deine Provision bleibt deine: Eine Buchung durch die Vertriebsleitung geht auf den dokumentierten Betreuer — also auf den, der die Arbeit gemacht hat.",
    ],
    howto: [
      "Ruf bei deinem Kunden etwas an, das du selbst nicht klären kannst, wende dich an die Vertriebsleitung.",
      "Bei Zahlungen halte den Beleg des Kunden bereit — Datum, Betrag und Empfänger müssen darauf zu sehen sein.",
    ],
  },
  {
    id: "2026-08-06-vertriebsleitung-zusage",
    date: "2026-08-06",
    category: "Neu",
    title: "Vertriebsleitung: Übergabe mit Verpflichtungserklärung",
    summary:
      "Zwei Kollegen führen den Vertrieb und sehen dafür alle Kunden. Bevor sie das können, müssen sie eine Erklärung annehmen — damit du weißt, woran sie gebunden sind.",
    changes: [
      "Wer die Vertriebsleitung übertragen bekommt, sieht beim ersten Öffnen des Bereichs eine Einführung: was dort möglich ist und was ausdrücklich nicht.",
      "Danach folgt eine Verpflichtungserklärung in zehn Punkten — Zweckbindung, Vertraulichkeit, keine Selbstbevorteilung bei Zuweisungen, Meldepflicht bei Vorfällen. Sie muss gelesen und mit dem eigenen Namen angenommen werden.",
      "Ohne diese Annahme bleibt der Bereich verschlossen: Der Server liefert keine Kundendaten aus. Das ist keine Formalie, sondern die Bedingung.",
      "Die Vertriebsleitung kann Kunden zuweisen und Stammdaten berichtigen. Sie kann KEINE Zahlungen buchen, keine Provisionen ändern und keine Bankdaten sehen.",
      "Wichtig für dich: Eine Zuweisung verschiebt die Zuständigkeit, nicht den Provisionsanspruch. Der folgt dem dokumentierten Kontakt — also deiner Arbeit.",
    ],
    howto: [
      "Für dich ändert sich nichts an der Bedienung.",
      "Fällt dir bei einem deiner Kunden etwas auf, das du nicht erklären kannst, sprich die Vertriebsleitung an — jede Änderung dort ist mit Namen und Zeit protokolliert.",
    ],
  },
  {
    id: "2026-08-06-anrufer-blockiert",
    date: "2026-08-06",
    category: "Neu",
    important: true,
    title: "Neuer Knopf: „Anrufer blockiert“ — der Kunde geht sofort an einen Kollegen",
    summary:
      "Wenn ein Kunde deine Nummer blockiert hat, gibst du ihn mit einem Klick weiter. Ein Kollege mit einer anderen Nummer ruft an, statt dass der Fall bei dir liegen bleibt.",
    changes: [
      "In der Kundenliste steht bei jedem Kunden ein achter Knopf: „Anrufer blockiert“.",
      "Der Kunde geht an den Kollegen mit dem kleinsten Bestand, der bei diesem Kunden noch nicht blockiert wurde. Er verschwindet aus deiner Liste, du bekommst dafür Nachschub.",
      "Der Kunde wird NICHT gesperrt und landet beim Kollegen sofort auf heute — er soll ja erreicht werden, nur eben von einer anderen Nummer.",
      "Hat jeder Kollege bei diesem Kunden schon eine Blockade dokumentiert, wird nichts verschoben. Du bekommst dann den Hinweis, das mit der Vertriebsleitung zu klären.",
      "Ehrlich dazu: Die Provision folgt dem, der den Abschluss dokumentiert. Macht der Kollege den Abschluss, gehört sie ihm. Das steht auch in der Rückfrage vor dem Klick.",
    ],
    howto: [
      "Kunden öffnen, beim Kunden auf „Anrufer blockiert“ tippen.",
      "Die Rückfrage lesen und bestätigen — danach siehst du, wer übernimmt.",
    ],
    link: { href: "/agent/kunden", label: "Kundenliste öffnen" },
  },
  {
    id: "2026-08-05-eine-kundenliste",
    date: "2026-08-05",
    category: "Neu",
    important: true,
    title: "Aus „Heute“ und „Meine Kunden“ wird EINE Liste — und dein Kunde bleibt dein Kunde",
    summary:
      "Es gibt nur noch eine Arbeitsliste: „Kunden“. Die neue Startseite zeigt Zahlen und Termine; gearbeitet wird an einer Stelle. Und niemand nimmt dir einen betreuten Kunden mehr weg.",
    changes: [
      "„Heute“ ist weg. Zwei Listen über denselben Bestand waren zwei Wahrheiten — deshalb konnte es passieren, dass zwei von euch denselben Menschen angerufen haben.",
      "„Kunden“ ist jetzt DIE Liste. Die Reihenfolge steht schon: oben Zusagen und Rückrufe, die heute dran sind, dann gemeldete Zahlungen, dann offene Rechnungen, dann Leads. Von oben nach unten abarbeiten.",
      "Jede Karte kann alles: anrufen, mailen, Ergebnis festhalten, Zusage eintragen, Rückruf setzen, Zahlungsdaten senden, Rufnummer korrigieren. Kein Seitenwechsel mehr.",
      "Jede Rufnummer hat jetzt die Ländervorwahl — Antippen wählt direkt, auch bei österreichischen und schweizerischen Nummern.",
      "BESITZSCHUTZ: Sobald du bei einem Kunden ein Ergebnis dokumentiert hast, gehört er dir. Die automatische Verteilung fasst ihn nicht mehr an. Vorher konnte sie ihn dir wegnehmen — genau das ist passiert und ist jetzt abgestellt.",
      "18 Bestellungen hatten einen anderen Zuständigen als die Kundenakte. Das war der Grund, warum ein Kunde auf einer Seite da war und auf der anderen fehlte. Ist abgeglichen.",
      "Die neue Startseite zeigt: Verdienst diesen Monat, Guthaben zur Auszahlung, was deine offenen Kunden wert wären, und deine Termine für heute.",
    ],
    howto: [
      "Nach dem Login landest du auf „Start“. Dort stehen deine Zahlen und deine Termine — gearbeitet wird dort nicht.",
      "Tippe auf „Kunden“. Arbeite die Liste von oben nach unten ab; die Reihenfolge ist die Arbeitsreihenfolge.",
      "Willst du etwas Bestimmtes, nimm oben einen Filter oder die Suche (Name, Nummer, Referenz).",
      "Deine alten Lesezeichen auf „Heute“ funktionieren weiter — sie führen jetzt auf „Start“.",
    ],
    link: { href: "/agent/kunden", label: "Kundenliste öffnen" },
  },
  {
    id: "2026-07-29-personenmodell-teil2",
    date: "2026-07-29",
    category: "Verbessert",
    title: "Dein Lead bleibt dein Kunde — auch nach dem Antrag",
    summary:
      "Bisher zerfiel derselbe Mensch in eine Lead-Karte und eine Kundenkarte. Ab jetzt ist es eine Akte.",
    changes: [
      "Stellt einer deiner Leads später einen Antrag, erkennt das System ihn an E-Mail oder Rufnummer wieder. Verlauf, Notizen und dein Betreuungsnachweis bleiben zusammen — auch „Zahlung angekündigt“.",
      "Wer den Bonitäts-Check kauft, bekommt keine zweite Karte mehr. Das war auch der Grund, warum manche Kunden sich plötzlich nicht mehr einloggen konnten — dieser Fehler ist strukturell nicht mehr möglich.",
      "Bestellt ein Kunde ein zweites Mal, ist das eine weitere Bestellung an derselben Akte statt ein neuer Kunde.",
      "Jede Adresse und jede Nummer, die ein Kunde je genutzt hat, bleibt suchbar. Auch wenn zwei Akten zusammengelegt werden, geht keine davon verloren.",
      "Sind ausnahmsweise zwei Agenten an einer Person beteiligt, entscheidet das System NICHT von allein. Der Fall wird markiert und von der Leitung geklärt — deine Zuordnung wird dir nicht automatisch weggenommen.",
    ],
    howto: [
      "Du musst nichts anders machen. Suche wie bisher nach Name, E-Mail oder Nummer.",
      "Findest du denselben Menschen trotzdem zweimal: melden, nicht selbst zusammenführen. Wir lösen das zentral auf.",
    ],
    important: true,
  },
  {
    id: "2026-07-29-personenmodell-teil1",
    date: "2026-07-29",
    category: "Hintergrund",
    title: "Wir bauen die Kundendatenbank auf „ein Mensch = eine Akte\" um",
    summary:
      "Heute steht derselbe Kunde bis zu zwölfmal in der Datenbank. Das ändern wir — Schritt eins ist gemacht, für dich ändert sich noch nichts.",
    changes: [
      "Gemessen: 5.963 Zeilen stehen für 2.142 Menschen. Über die Hälfte der Zeilen sind abgebrochene Anträge ohne jeden Kontakt — die zählen ab jetzt nirgends mehr als Kunde.",
      "Wir zählen aktuell 264 bezahlte Kunden, es sind 254 Menschen. Wer den Bonitäts-Check kauft, wurde doppelt gezählt.",
      "Jede E-Mail-Adresse und jede Nummer, die ein Kunde je genutzt hat, wird künftig gespeichert. Damit findest du ihn auch über eine alte Adresse — und beim Zusammenführen von Dubletten geht nichts mehr verloren.",
      "757 Leads sind längst Antragsteller. Sie werden zu EINER Akte zusammengeführt, damit dein Lead nach dem Antrag bei dir sichtbar bleibt.",
      "An deinen Kunden, deiner Zuordnung und deiner Provision wurde nichts verändert — die Provisionssumme wurde auf den Cent gegengeprüft.",
    ],
    howto: [
      "Für dich ändert sich in diesem Schritt nichts — Kartei, Kunden und Leads arbeiten unverändert weiter.",
      "Wenn du eine Dublette siehst: nicht selbst zusammenführen, sondern melden. Ab dem nächsten Schritt erkennt das System sie von allein.",
    ],
  },
  {
    id: "2026-07-28-bestand-und-gruss",
    date: "2026-07-28",
    category: "Behoben",
    title: "„Guten Abend“ am Morgen — behoben, dazu dein Bestand auf der Startseite",
    summary: "Die Begrüßung stimmt jetzt zur Uhrzeit. Neu darunter: dein eigener Bestand mit deinen letzten Abschlüssen.",
    changes: [
      "Die Startseite hat morgens „Guten Abend“ gesagt. Ursache war ein Rechenfehler bei der Uhrzeit — behoben und mit festen Testzeiten abgesichert (auch Mitternacht und Zeitumstellung).",
      "Kann die Uhrzeit einmal nicht bestimmt werden, steht dort neutral „Hallo“ — nie mehr eine falsche Tageszeit.",
      "Neu: „Mein Bestand“ unter dem großen Knopf. Drei Zahlen — In Betreuung, Zahlung angekündigt, Abgeschlossen. Ein Tipp darauf öffnet „Meine Kunden“ mit genau diesem Filter.",
      "Darunter stehen deine letzten drei Abschlüsse mit Paket und Provision. Boni erscheinen dort nicht — sie sind kein Abschluss.",
      "Hast du noch keine eigene Akte, steht dort, wie du deine erste übernimmst.",
      "Der Zähler am Menü-Knopf stimmt jetzt mit den Zahlen im Menü überein. Vorher zählte er Akten mit, die bald zurücklaufen, zeigte sie aber nirgends — diese Zahl steht ab sofort am Menüpunkt „Kartei“.",
      "Alles etwas kleiner und ruhiger gesetzt; am Computer stehen Kontostand und Bestand jetzt nebeneinander statt in einer schmalen Spalte.",
    ],
    howto: [
      "Öffne „Mein Tag“ — unter dem blauen Knopf steht „Mein Bestand“.",
      "Tippe auf eine der drei Zahlen, um genau diese Akten zu sehen.",
      "„Alle Abschlüsse“ führt zu Verdienst, wo deine komplette Liste steht.",
    ],
    link: { href: "/agent", label: "Startseite ansehen" },
  },
  {
    id: "2026-07-28-startseite",
    date: "2026-07-28",
    category: "Verbessert",
    important: true,
    title: "Neue Startseite: dein Kontostand und ein Knopf",
    summary: "„Mein Tag“ zeigt jetzt drei Dinge: Begrüßung, deinen Kontostand — groß — und „Nächste Akte öffnen“. Sonst nichts.",
    changes: [
      "Der Kontostand ist der Held der Seite: dein verfügbares Guthaben, groß und ruhig, mit „Auszahlung“ direkt daneben.",
      "Darunter steht dezent, was diese Woche und diesen Monat dazugekommen ist.",
      "Liegt dein Guthaben unter dem Mindestbetrag, sagt die Karte das freundlich und nennt den fehlenden Betrag — statt dir einen Knopf anzubieten, der dann nicht funktioniert. Läuft eine Auszahlung, steht das dort.",
      "Es gibt nur noch EINEN großen Knopf: „Nächste Akte öffnen“. Der zusätzliche schwebende Knopf unten ist auf der Startseite weg.",
      "Hast du eine Akte offen, heißt der Knopf „Akte fortsetzen“ und öffnet sie direkt.",
      "Die Begrüßung nennt jetzt, wie viele Kunden auf Betreuung warten — und, falls vorhanden, wie viele Rückrufe heute fällig sind. Ohne Namen: die stehen in deiner nächsten Akte ganz oben.",
      "Weg sind: die Tagesziel-Ringe, der Team-Vergleich („beste Wochenleistung“), der Kollegen-Feed und die Kundenliste „Jetzt dran“. Gearbeitet wird in der Kartei — nicht auf der Startseite.",
      "Deine Abschlüsse, das Wunschgehalt und das Partner-Programm findest du unverändert unter „Verdienst“.",
      "„Erste Schritte“ steht jetzt unter „Mehr“.",
      "An deinem Geld ändert sich nichts: Es sind dieselben Zahlen aus derselben Quelle wie unter „Verdienst“ und „Auszahlung“.",
    ],
    howto: [
      "Öffne „Mein Tag“ — oben steht dein Kontostand.",
      "Willst du auszahlen: „Auszahlung“ in der Kontostand-Karte antippen.",
      "Willst du arbeiten: den großen blauen Knopf antippen — er bringt dich zur nächsten wichtigen Akte.",
    ],
    link: { href: "/agent", label: "Startseite ansehen" },
  },
  {
    id: "2026-07-27-akten-fluss",
    date: "2026-07-27",
    category: "Behoben",
    important: true,
    title: "Akte gibt jetzt frei — und das Ergebnis geht in zwei Schritten",
    summary: "Nach einem dokumentierten Kunden-Gespräch bliebst du hängen: „Du hast eine Akte in Bearbeitung“. Behoben. Dazu die Ergebnis-Erfassung neu.",
    changes: [
      "Bei Kunden wurde die Akte nach dem Kontakt-Ergebnis nicht geschlossen — bei Leads schon. Deshalb war die Kartei danach gesperrt. Das ist behoben, ebenso beim Aussortieren.",
      "Neu: „Ohne Ergebnis schließen“ gibt es jetzt auch bei Kunden — mit kurzer Begründung. Zählt nicht als Betreuung.",
      "Akten, die gar keine offene Karte mehr sein können (bezahlt, aussortiert, konvertiert), werden ab sofort automatisch freigegeben. Kein Zustand kann dich noch dauerhaft blockieren.",
      "Nach dem Abschließen steht direkt „Nächste Akte öffnen“ da — dokumentieren, weiter, nächste.",
      "Das Kontakt-Ergebnis läuft jetzt in zwei Schritten: erst „Erreicht“ oder „Nicht erreicht“, dann die Feinheit. Statt sieben Knöpfen auf einmal.",
      "Optionen, die eine E-Mail auslösen, sagen das vorher im Klartext.",
      "„Zahlung angekündigt“ steht ab sofort immer ganz oben in der Kartei — vor allem anderen.",
      "Ein Rückruf lässt sich nicht mehr in der Vergangenheit speichern. Ein solcher Termin wurde nie fällig und ist lautlos verschwunden.",
    ],
    howto: [
      "Öffne eine Akte und tippe auf „Erreicht“ oder „Nicht erreicht“ — die passenden Optionen erscheinen darunter.",
      "Nach dem Speichern tippe auf „Nächste Akte öffnen“.",
      "Kommst du nicht weiter: „Ohne Ergebnis schließen“ mit kurzer Begründung.",
    ],
    link: { href: "/agent/kartei", label: "Kartei öffnen" },
  },
  {
    id: "2026-07-27-kartei-zeitlimit",
    date: "2026-07-27",
    category: "Behoben",
    title: "Kartei lädt wieder — die Abfrage war zu langsam gebaut",
    summary: "Der Zähler zeigte 773 freie Karten, die Liste lief in eine Zeitgrenze. Ursache gefunden und umgebaut.",
    changes: [
      "Um doppelte Kunden zu erkennen, hat das System für jeden Lead die komplette Antragsliste durchsucht — fast 15 Millionen Vergleiche bei jedem Aufruf der Seite.",
      "Jetzt wird die Vergleichsliste einmal vorbereitet, statt sie jedes Mal neu zu durchsuchen. Gleiches Ergebnis, ein Bruchteil der Zeit.",
      "Zusätzlich lief die Abfrage doppelt: einmal für die Reihenfolge, einmal für den Wartezeit-Ausgleich. Das ist jetzt ein Durchgang.",
      "Sollte es trotzdem einmal zu lange dauern, siehst du die Karten in einer vereinfachten Ansicht statt einer Fehlermeldung — nach Frische sortiert, mit Hinweis. Arbeiten kannst du damit normal.",
      "An der Auswahl der Karten ändert sich nichts. Es sind dieselben Akten in derselben Reihenfolge.",
    ],
    howto: [
      "Öffne „Kartei“ — die freien Karten sind wieder da.",
      "Steht oben „Vereinfachte Ansicht“, stimmt die Reihenfolge gerade nicht. Die Karten selbst sind vollständig.",
    ],
    link: { href: "/agent/kartei", label: "Kartei öffnen" },
  },
  {
    id: "2026-07-27-kartei-serverfehler",
    date: "2026-07-27",
    category: "Behoben",
    title: "Kartei war kurz nicht erreichbar — behoben",
    summary: "Nach dem letzten Update meldete die Kartei „Serverfehler“. Ursache war eine Umstellung im Hintergrund, nicht deine Daten.",
    changes: [
      "Beim Beschleunigen der Datenbank wurde eine Wartungsroutine an die falsche Stelle gesetzt. Schlug sie fehl, blockierte sie die gesamte Kartei.",
      "Diese Routine läuft jetzt getrennt im Hintergrund. Geht dort etwas schief, arbeitet die Kartei trotzdem weiter — nur etwas langsamer.",
      "Wenn doch einmal ein Fehler auftritt, steht ab sofort im Klartext auf dem Bildschirm, woran es liegt, statt nur „Serverfehler“.",
      "Deine Akten waren zu keinem Zeitpunkt betroffen — es war reine Anzeige.",
    ],
    howto: [
      "Öffne „Kartei“ und tippe bei Bedarf auf „Erneut laden“.",
    ],
    link: { href: "/agent/kartei", label: "Kartei öffnen" },
  },
  {
    id: "2026-07-27-kartei-laedt",
    date: "2026-07-27",
    category: "Behoben",
    important: true,
    title: "Die Kartei zeigt jetzt wirklich alle freien Karten",
    summary: "Oben stand „768 frei“, darunter „Die Kartei ist gerade leer“. Der Fehler ist gefunden und behoben.",
    changes: [
      "Zähler und Liste haben zwei verschiedene Abfragen benutzt. Der Zähler lief, die Liste brach ab — und der Abbruch wurde stillschweigend verschluckt.",
      "Die Oberfläche hat daraus „leer“ gemacht. Ein Fehler sah damit genauso aus wie ein normaler leerer Bestand.",
      "Ab sofort wird sauber unterschieden: Es lädt · Es ist wirklich leer · Es ist ein Fehler. Bei einem Fehler steht das im Klartext da, samt „Erneut laden“.",
      "Derselbe Fehler steckte in „Meine Kunden“ — auch dort behoben.",
      "Wichtig für dich: Es war nie ein Datenverlust. Die Akten waren die ganze Zeit vollständig vorhanden, sie wurden nur nicht angezeigt.",
    ],
    howto: [
      "Öffne „Kartei“ — du siehst jetzt die freien Karten, oben die lohnendsten.",
      "Sollte doch einmal etwas klemmen, steht der Grund auf dem Bildschirm. Tippe auf „Erneut laden“.",
    ],
    link: { href: "/agent/kartei", label: "Kartei öffnen" },
  },
  {
    id: "2026-07-27-menue",
    date: "2026-07-27",
    category: "Neu",
    title: "Neues Menü — seitlich statt unten",
    summary: "Die Leiste am unteren Rand ist weg. Das Menü fährt jetzt von links ein und gibt dir mehr Platz zum Arbeiten.",
    changes: [
      "Tippe oben links auf das Menü-Symbol — oder wisch einfach vom linken Bildschirmrand nach rechts.",
      "Schließen: nach links wischen, daneben tippen oder die Zurück-Taste.",
      "Am Menü-Symbol steht eine Zahl, wenn etwas auf dich wartet: Antwort vom Vorgesetzten, neue Neuerungen oder Akten, die bald zurück in die Kartei laufen.",
      "„Nächste Akte“ bleibt immer als Knopf sichtbar, auch wenn das Menü zu ist — eine Handbewegung bis zur Arbeit.",
      "Alles ist einhändig erreichbar, alle Tippflächen mindestens 44 Pixel.",
    ],
    howto: [
      "Menü öffnen: oben links tippen oder vom linken Rand nach rechts wischen.",
      "Hast du „Bewegung reduzieren“ im Handy eingestellt, erscheint das Menü ohne Animation.",
    ],
  },
  {
    id: "2026-07-27-tempo",
    date: "2026-07-27",
    category: "Verbessert",
    title: "Das Portal lädt spürbar schneller",
    summary: "Weniger Ballast beim Laden, schnellere Datenbank-Abfragen — vor allem auf dem Handy und im mobilen Netz.",
    changes: [
      "Beim Öffnen wurde bisher der komplette Verwaltungsbereich mitgeladen, den du gar nicht siehst. Das ist jetzt getrennt: rund 40 Prozent weniger Ladelast.",
      "Die Datenbank hat für die Kartei bei jeder Anfrage alle Bestellungen durchsucht. Mit den passenden Suchregistern geht das jetzt direkt.",
      "Die Verbindungen zur Datenbank laufen über einen gemeinsamen Vorrat statt über achtzehn getrennte. Das verhindert, dass unter Last Anfragen abgewiesen werden.",
      "An deinen Zahlen, Provisionen und Akten ändert das nichts — nur an der Geschwindigkeit.",
    ],
  },
  {
    id: "2026-07-27-kartei",
    date: "2026-07-27",
    category: "Neu",
    important: true,
    title: "Die Kartei: alle Kunden offen für alle",
    summary: "Es gibt keine zugeteilten Listen mehr. Alle Akten liegen in einer gemeinsamen Kartei — du nimmst dir, was du bearbeiten willst.",
    changes: [
      "Früher hat das System dir Leads zugeteilt. Damit ist Schluss: Es gibt jetzt EINE Kartei für alle.",
      "Freie Karten zeigen zuerst nur neutrale Angaben — Status, Alter, Paket, offener Betrag, Quelle, PLZ-Gebiet. Name und Nummer erscheinen erst nach der Übernahme.",
      "Bearbeitet ein Kollege eine Akte, steht das direkt auf der Karte. So ruft niemand doppelt an.",
      "Du kannst immer nur EINE Akte gleichzeitig in Bearbeitung haben — das schützt dich und die Kollegen vor Wildwuchs.",
      "Die Reihenfolge macht der Server: oben liegt, was sich am meisten lohnt. Du musst nicht suchen — arbeite von oben nach unten.",
      "Akten, die niemand anfasst, gehen nach einigen Tagen automatisch zurück in die Kartei. Du wirst vorher gewarnt.",
    ],
    howto: [
      "Öffne unten in der Leiste „Kartei“.",
      "Im Reiter „Frei“ siehst du alles, was noch niemand betreut.",
      "Tippe auf die oberste Karte — es erscheint eine Nachfrage mit allen Angaben.",
      "Bestätige mit „Übernehmen“. Danach siehst du Name und Nummer und bist zuständig.",
      "Passt die Akte doch nicht? Tippe auf „Zurückgeben“, gib kurz den Grund an — sie liegt dann wieder frei.",
    ],
    link: { href: "/agent/kartei", label: "Kartei öffnen" },
  },
  {
    id: "2026-07-27-meine-kunden",
    date: "2026-07-27",
    category: "Neu",
    title: "„Meine Kunden“: nichts verschwindet mehr",
    summary: "Alles, was du je übernommen hast, bleibt an einem Ort sichtbar — auch bezahlt, abgelaufen oder zusammengeführt.",
    changes: [
      "Die frühere Seite „Kunden“ heißt jetzt „Meine Kunden“ und zeigt deinen kompletten Bestand.",
      "Filter: Offen · Angekündigt · Bezahlt · Rückruf · Abgelaufen · Tot.",
      "Wurde eine Akte mit einer anderen zusammengeführt, steht jetzt im Klartext da, wo die Betreuung weiterläuft — statt dass der Kunde scheinbar verschwindet.",
    ],
    howto: [
      "Öffne unten „Meine Kunden“.",
      "Oben wählst du den Filter, unten suchst du über Name, Nummer oder Referenz.",
    ],
    link: { href: "/agent/kunden", label: "Meine Kunden öffnen" },
  },
  {
    id: "2026-07-27-popup-email",
    date: "2026-07-27",
    category: "Verbessert",
    important: true,
    title: "Du siehst jetzt immer, wenn eine E-Mail rausgeht",
    summary: "Vor jeder Aktion, die eine E-Mail an den Kunden auslöst, steht jetzt ausdrücklich da, wer sie bekommt und was drinsteht.",
    changes: [
      "Zwei Aktionen haben vorher OHNE jede Rückfrage eine echte Kunden-E-Mail verschickt: „Zahlungsdaten senden“ und „Antrags-/Zahlungslink senden“. Beide fragen jetzt vorher nach.",
      "Im Popup steht der Empfänger und was die E-Mail auslöst — keine Überraschungen mehr.",
      "Auch „Akte übernehmen“, „Akte zurückgeben“, „Aussortieren“ und „Auszahlung beantragen“ fragen jetzt einheitlich nach.",
      "Wo KEINE E-Mail rausgeht, steht das auch ausdrücklich — damit du dich traust zu tippen.",
    ],
    howto: [
      "Du musst nichts umstellen. Lies im Popup den Satz unter „Was passiert“ — dort steht die Folge.",
      "Mit „Abbrechen“ passiert garantiert nichts.",
    ],
  },
  {
    id: "2026-07-27-wunschgehalt",
    date: "2026-07-27",
    category: "Behoben",
    title: "Wunschgehalt: endlich realistische Zahlen",
    summary: "Die Rechnung nannte absurde Werte wie „2.812 Abschlüsse“. Ursache gefunden und behoben.",
    changes: [
      "Früher wurde dein Durchschnitt schon ab dem ERSTEN Abschluss gebildet. Ein einzelnes Starter-Paket (7,99 €) hat die ganze Rechnung verzerrt.",
      "Jetzt gilt: Erst ab fünf eigenen Abschlüssen zählt dein eigener Schnitt — vorher der Team-Durchschnitt der letzten 90 Tage.",
      "Boni und Team-Beteiligungen zählen zu deinem Verdienst, aber NICHT als Abschluss. Sie verfälschen den Schnitt nicht mehr.",
      "Ist ein Ziel rechnerisch nicht erreichbar, wird keine Fantasiezahl mehr angezeigt. Stattdessen bekommst du ein realistisches Zwischenziel vorgeschlagen.",
      "„Meine Abschlüsse“ trennt jetzt sauber: echte Abschlüsse oben, Boni klar abgesetzt darunter. Zähler und Liste widersprechen sich nicht mehr.",
    ],
    howto: [
      "Öffne „Mein Tag“ oder „Verdienst“.",
      "Tippe unter der Rechnung auf „Wie wird das gerechnet?“ — dort stehen alle Annahmen.",
    ],
    link: { href: "/agent/verdienst", label: "Verdienst ansehen" },
  },
  {
    id: "2026-07-20-auszahlung-schwellen",
    date: "2026-07-20",
    category: "Verbessert",
    title: "Auszahlung: klare Regeln, klare Schwellen",
    summary: "Wann du wie viel auszahlen lassen kannst, steht jetzt eindeutig im Vertrag und im Portal.",
    changes: [
      "Die Auszahlungsregelung im Agentenvertrag wurde präzisiert (Ziffer 6.7).",
      "Mindestbetrag und Bearbeitungszeit sind im Portal sichtbar — keine Unklarheit mehr.",
      "Beim Beantragen steht jetzt im Popup, dass zunächst nur eine Anforderung entsteht und die Überweisung nach Prüfung manuell erfolgt.",
    ],
    howto: [
      "Öffne Mehr → Auszahlung.",
      "Hinterlege zuerst deine Bankdaten im Profil, falls noch nicht geschehen.",
      "Ab dem Mindestbetrag ist der Knopf aktiv.",
    ],
    link: { href: "/agent/auszahlung", label: "Auszahlung öffnen" },
  },
  {
    id: "2026-07-20-dokumente-pdf",
    date: "2026-07-20",
    category: "Behoben",
    title: "Deine Dokumente laden zuverlässig als PDF",
    summary: "Vertrag und Provisions-Abrechnungen öffnen jetzt stabil als PDF — auch wenn im Hintergrund etwas klemmt.",
    changes: [
      "Die PDF-Erzeugung wurde doppelt abgesichert: Es entsteht immer ein gültiges PDF.",
      "Betrifft deinen Vertrag und deine Provisions-Abrechnungen unter „Meine Dokumente“.",
    ],
    howto: [
      "Öffne Mehr → Meine Dokumente.",
      "Tippe bei einem Eintrag auf „PDF“ — das Dokument öffnet sich in einem neuen Tab.",
      "Von dort kannst du es speichern oder ausdrucken.",
    ],
    link: { href: "/agent/dokumente", label: "Meine Dokumente öffnen" },
  },
  {
    id: "2026-07-20-onboarding-vertrag",
    date: "2026-07-20",
    category: "Neu",
    title: "Start-Ablauf: Zustimmung + digitaler Vertrag",
    summary: "Beim ersten Login bestätigst du kurz drei Hinweise und unterschreibst deinen Vertrag digital — danach ist dein Portal freigeschaltet.",
    changes: [
      "Drei kurze Zustimmungen: Datenschutz, Verhalten/Seriosität und Nutzungsbedingungen.",
      "Danach liest und unterschreibst du deinen Handelsvertretervertrag direkt im Portal.",
      "Alle Dokumente sind danach jederzeit als PDF abrufbar.",
      "Bei jeder Auszahlung entsteht automatisch eine Provisions-Abrechnung für dich.",
    ],
    howto: [
      "Nach dem Login erscheint der Ablauf automatisch — er lässt sich nicht überspringen.",
      "Klappe jeden der drei Hinweise auf, lies ihn und setze das Häkchen.",
      "Lies den Vertrag bis zum Ende (nach unten scrollen).",
      "Unterschreibe mit dem Finger bzw. der Maus — oder tippe deinen vollständigen Namen.",
      "Bestätige zum Schluss. Dein Portal ist ab sofort frei.",
      "Deine Unterlagen findest du danach unter Mehr → Meine Dokumente.",
    ],
    link: { href: "/agent/dokumente", label: "Meine Dokumente" },
  },
  {
    id: "2026-07-20-bestaetigung",
    date: "2026-07-20",
    category: "Verbessert",
    title: "Klare Bestätigung statt doppeltem Tippen",
    summary: "Wichtige Aktionen fragen jetzt in einem deutlichen Popup nach — kein verstecktes zweites Tippen mehr.",
    changes: [
      "Neuer Bestätigungsdialog mit Titel, Name und Hinweis auf Folgen (z. B. „Der Kunde erhält eine E-Mail“).",
      "Den Rückruf-Termin wählst du direkt im Dialog (Datum + Uhrzeit).",
      "Optimiert fürs Handy: große Tippflächen, mit „Abbrechen“ jederzeit zurück.",
    ],
    howto: [
      "Tippe wie gewohnt auf ein Kontakt-Ergebnis (z. B. „Erreicht“ oder „Nicht erreicht“).",
      "Es öffnet sich ein Popup — prüfe kurz die Angaben.",
      "Bei „Rückruf“ wählst du Datum und Uhrzeit direkt im Popup (deutsche Zeit).",
      "Tippe „Bestätigen“ — oder „Abbrechen“, falls du dich vertippt hast.",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
  },
  {
    id: "2026-07-19-kalender",
    date: "2026-07-19",
    category: "Neu",
    title: "Kalender mit Tagesdetail",
    summary: "Deine Rückrufe und Termine übersichtlich im Monat — mit Detailansicht pro Tag.",
    changes: [
      "Der Kalender zeigt deine vereinbarten Rückrufe und Termine im Monatsüberblick.",
      "Ein Tap auf einen Tag öffnet alle Vorgänge dieses Tages.",
      "Überfällige Rückrufe sind deutlich hervorgehoben.",
    ],
    howto: [
      "Öffne unten „Kalender“.",
      "Tippe auf einen markierten Tag — die Vorgänge erscheinen darunter.",
      "Von dort kommst du direkt in die Kundenakte.",
    ],
    link: { href: "/agent/kalender", label: "Kalender öffnen" },
  },
  {
    id: "2026-07-19-nummer-falsch",
    date: "2026-07-19",
    category: "Neu",
    title: "Falsche Telefonnummer schnell korrigieren",
    summary: "Stimmt die Nummer eines Kunden nicht, löst du eine Korrektur aus — der Kunde bekommt eine E-Mail und aktualisiert sie selbst.",
    changes: [
      "Neue Strecke „Nummer aktualisieren“: Der Kunde korrigiert seine Nummer über einen Link selbst.",
      "Der E-Mail-Versand dahinter wurde vollständig geprüft und kundenfertig gemacht.",
    ],
    howto: [
      "Öffne die Kundenakte des betroffenen Kunden.",
      "Wähle beim Kontakt-Ergebnis „Nummer falsch“.",
      "Bestätige im Popup — der Kunde erhält automatisch eine E-Mail mit Korrektur-Link.",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
  },
  {
    id: "2026-07-16-berlin-zeit",
    date: "2026-07-16",
    category: "Verbessert",
    title: "Alle Zeiten in deutscher Zeit (Berlin)",
    summary: "Termine, Rückrufe und Verlauf zeigen überall einheitlich die deutsche Uhrzeit.",
    changes: [
      "Die Zeitzone ist durchgängig auf Deutschland (Europe/Berlin) umgestellt.",
      "Betrifft Kalender, Rückruf-Termine und den Verlauf in der Kundenakte.",
    ],
    howto: [
      "Du musst nichts umstellen — deine Zeiten stimmen jetzt automatisch.",
      "Beim Anlegen eines Rückrufs steht der Hinweis „deutsche Zeit“ direkt am Feld.",
    ],
    link: { href: "/agent/kalender", label: "Zum Kalender" },
  },
  {
    id: "2026-07-16-tickets-13-16",
    date: "2026-07-16",
    category: "Verbessert",
    title: "Nummernsuche, Reaktivieren & Aussortieren",
    summary: "Mehrere Verbesserungen aus eurem Feedback: nach Telefonnummer suchen, Kunden reaktivieren und Akten sauber aussortieren.",
    changes: [
      "Die Suche findet Kunden jetzt auch über die Telefonnummer (auch einzelne Ziffernfolgen).",
      "Abgelaufene oder inaktive Kunden lassen sich reaktivieren.",
      "Eine Akte ohne Ergebnis kannst du mit kurzer Pflicht-Begründung schließen (aussortieren).",
    ],
    howto: [
      "Suche: Gib oben Ziffern der Rufnummer ein — passende Kunden erscheinen sofort.",
      "Reaktivieren: In der Akte auf „Reaktivieren“ tippen und im Popup bestätigen.",
      "Aussortieren: „Akte schließen“ wählen und im Popup kurz den Grund angeben.",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
  },
  {
    id: "2026-07-16-soft-merge",
    date: "2026-07-16",
    category: "Hintergrund",
    title: "Nichts wird gelöscht — nur zusammengeführt",
    summary: "Doppelte Datensätze werden zusammengeführt statt gelöscht. Deine Historie bleibt vollständig erhalten.",
    changes: [
      "„Soft-Merge“ statt Löschen: Verläufe und Zuordnungen bleiben nachweisbar bestehen.",
      "Das passiert in der Verwaltung — an deiner Bedienung ändert sich nichts.",
    ],
    howto: [
      "Du musst nichts tun. Ein früher doppelter Kunde erscheint künftig nur noch einmal — mit vollständiger Historie.",
    ],
  },
  {
    id: "2026-07-16-ki-cockpit",
    date: "2026-07-16",
    category: "Hintergrund",
    title: "Internes KI-Werkzeug modernisiert",
    summary: "Ein internes Werkzeug der Verwaltung wurde überarbeitet. Für dein Portal ändert sich nichts.",
    changes: [
      "Redesign des internen KI-Bereichs (nur Verwaltung).",
      "Keine Auswirkung auf deine tägliche Arbeit — hier nur zur Transparenz.",
    ],
  },
  {
    id: "2026-07-15-eine-wahrheit",
    date: "2026-07-15",
    category: "Verbessert",
    title: "Provision & Zahlen: eine verlässliche Quelle",
    summary: "Deine Provisionszahlen kommen aus einer einzigen, geprüften Berechnung — überall gleich.",
    changes: [
      "Provision entsteht nur bei aktiver Betreuung (mit fairem Stichtag).",
      "Der Abgleich bezahlter Bestellungen mit den Kontoeingängen wurde verbessert.",
      "Die Zahlen in „Verdienst“ und in deiner Abrechnung stimmen jetzt überein.",
    ],
    howto: [
      "Deine aktuellen Zahlen siehst du jederzeit unter „Verdienst“.",
      "Details zu Auszahlungen findest du als Abrechnungs-PDF unter Mehr → Meine Dokumente.",
    ],
    link: { href: "/agent/verdienst", label: "Zu meinem Verdienst" },
  },
  {
    id: "2026-07-15-lifecycle",
    date: "2026-07-15",
    category: "Verbessert",
    title: "Abgelaufene Kunden verschwinden nicht mehr",
    summary: "Kunden mit abgelaufener Frist bleiben sichtbar, statt aus deiner Liste zu fallen — du verlierst niemanden aus dem Blick.",
    changes: [
      "Einheitlicher Kunden-Lebenszyklus mit klaren Status.",
      "Abgelaufene Kunden bleiben in deiner Liste (mit eigenem Status).",
    ],
    howto: [
      "In deiner Kundenliste kannst du nach Status filtern und abgelaufene Kunden gezielt reaktivieren.",
    ],
    link: { href: "/agent/kunden", label: "Zu meinen Kunden" },
  },
];

// ── „Gesehen"-Status (rein lokal, kein Server nötig) ─────────────────────────
const SEEN_KEY = "fiaon-agent-updates-seen";

export function latestUpdateId(): string {
  return AGENT_UPDATES[0]?.id ?? "";
}

/** Anzahl Updates, die neuer sind als das zuletzt gesehene. */
export function getUnseenCount(): number {
  try {
    const seen = localStorage.getItem(SEEN_KEY);
    if (!seen) return AGENT_UPDATES.length;
    const idx = AGENT_UPDATES.findIndex((u) => u.id === seen);
    return idx < 0 ? AGENT_UPDATES.length : idx; // alles vor dem gesehenen Eintrag ist neu
  } catch {
    return 0;
  }
}

// ── Einmaliger Hinweis für WICHTIGE Updates ───────────────────────────
const IMPORTANT_KEY = "fiaon-agent-updates-important-seen";

/**
 * Wichtige Updates, die dieser Agent noch nie bestätigt hat. Absichtlich über
 * eine eigene ID-Liste (nicht über den Index), damit ein später ergänzter
 * älterer Eintrag nicht versehentlich erneut auftaucht.
 */
export function getUnseenImportant(): AgentUpdate[] {
  try {
    const raw = localStorage.getItem(IMPORTANT_KEY);
    const seen: string[] = raw ? JSON.parse(raw) : [];
    return AGENT_UPDATES.filter((u) => u.important && !seen.includes(u.id));
  } catch {
    return [];
  }
}

/** Bestätigt die wichtigen Hinweise — sie erscheinen danach nie wieder. */
export function markImportantSeen(ids: string[]): void {
  try {
    const raw = localStorage.getItem(IMPORTANT_KEY);
    const seen: string[] = raw ? JSON.parse(raw) : [];
    const merged = seen.concat(ids.filter((id) => !seen.includes(id)));
    localStorage.setItem(IMPORTANT_KEY, JSON.stringify(merged));
  } catch {
    /* localStorage evtl. gesperrt — dann erscheint der Hinweis erneut, kein Schaden */
  }
  window.dispatchEvent(new CustomEvent("agent-updates-seen"));
}

/** Markiert alle aktuellen Updates als gesehen und benachrichtigt Banner/Badge. */
export function markUpdatesSeen(): void {
  try {
    localStorage.setItem(SEEN_KEY, latestUpdateId());
  } catch {
    /* localStorage evtl. gesperrt — kein Problem */
  }
  window.dispatchEvent(new CustomEvent("agent-updates-seen"));
}

export function fmtUpdateDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
  } catch {
    return iso;
  }
}
