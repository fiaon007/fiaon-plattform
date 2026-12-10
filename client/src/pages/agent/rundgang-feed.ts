// ═══════════════════════════════════════════════════════════════════════════
// E-567 (09.12.2026): DER RUNDGANG DES RAUMS „FEED“ (/agent/updates · /agent/feedback)
//
// Bisher hatte der Feed keinen Rundgang (Regel: jede Seite erklärt sich selbst, E-063). Eigene Datei wie die
// Startansicht (rundgang-global-start.ts), damit der Umbau des Raums keine geteilte Datei anfasst.
// Geschrieben als das, was ein Kollege am ersten Tag daneben sagen würde: Was ist das? Wofür? Was tue ich jetzt?
//
// Wähler (ziel): die Teile der Seite tragen data-fiaon="feed-…". Ein Ziel darf eine Liste sein („a, b“) — der Rundgang
// nimmt dann das erste SICHTBARE Element in der Reihenfolge der SEITE (nicht der Liste). Deshalb gibt es je Teil zwei
// Fassungen: Rechner und Handy (Prüfrunde 1, 10.12.2026 — vorher traf der Rechner bei „a, b“ dreimal das falsche Teil).
//   Rechner  genau ein Ziel je Schritt (Liste links, Akte rechts — beides sichtbar).
//   Handy    Liste ODER Akte ist sichtbar. Steht die Akte offen, trifft der Ersatz „Zurück“ bzw. die Akte selbst.
//            Der Raum schließt die Akte am Handy ohnehin, sobald der Rundgang aufgeht (feed.tsx) — der Ersatz ist nur
//            die Sicherung, falls man während des Rundgangs eine Zeile antippt.
// Der Rundgang folgt dem offenen Teil (Neuigkeiten oder Feedback). Alle vier Fassungen sind gleich lang (ein Merker
// „feed“). Hier steht nur, was live ist.
// ═══════════════════════════════════════════════════════════════════════════
import type { RundgangSchritt } from "@/components/agent/Rundgang";

const TIPP_FEHLER = "Ein Fehler ist schnell behoben, wenn du schreibst: Wo warst du, was hast du geklickt, was kam heraus?";

/** Einstieg und die zwei Schritte oben — gleich in beiden Teilen. */
function anfang(handy: boolean): RundgangSchritt[] {
  return [
    {
      titel: "Der Feed: Was neu ist – und wie du uns schreibst.",
      text: "Hier steht, was sich im Office geändert hat. In einfacher Sprache und mit Schritten zum Bedienen. "
        + "Und hier schickst du uns Ideen, Fehler und Wünsche – das Admin-Team antwortet dir hier.",
    },
    {
      ziel: handy ? '[data-fiaon="feed-reiter"], .r-feed-zurueck' : '[data-fiaon="feed-reiter"]',
      titel: "Zwei Teile: Neuigkeiten und Feedback.",
      text: "„Neuigkeiten“ zeigt alle Änderungen im Office, die neuesten oben. „Feedback“ ist dein Formular für Ideen "
        + "und Fehler – mit deinen Tickets und den Antworten. Eine Zahl am Schalter heißt: Da ist etwas neu für dich.",
    },
    {
      ziel: handy ? '[data-fiaon="feed-kacheln"], .r-feed-zurueck' : '[data-fiaon="feed-kacheln"]',
      titel: "Alles auf einen Blick.",
      text: "„Neu für dich“ zählt, was seit deinem letzten Besuch dazugekommen ist. Dazu: alle Einträge, deine Tickets "
        + "und deine Boni. " + (handy ? "Tipp eine Kachel an" : "Klick eine Kachel an") + " – dann öffnet sich der passende Teil. "
        + "Hat das Admin-Team dir geantwortet, öffnet „Deine Tickets“ gleich diese Antwort."
        + (handy ? " Am Handy stehen hier die zwei Kacheln des Teils, der gerade offen ist." : ""),
    },
  ];
}

function neuigkeiten(handy: boolean): RundgangSchritt[] {
  return [
    ...anfang(handy),
    {
      ziel: handy ? '[data-fiaon="feed-filter"], .r-feed-zurueck' : '[data-fiaon="feed-filter"]',
      titel: "Nach Art filtern.",
      text: "Neu heißt: Das gab es vorher nicht. Verbessert: Es geht jetzt besser. Behoben: Ein Fehler ist weg. "
        + "Geändert: Etwas geht jetzt anders. Im Hintergrund: Technik, du musst nichts tun.",
      tipp: "„Geändert“ immer ganz lesen – dort steht, was du ab jetzt anders machst.",
    },
    {
      // Nur die erste Zeile — die ganze Liste ist über 2000 px hoch (der Rundgang rollte sonst mitten hinein).
      ziel: handy ? '[data-fiaon="feed-erste-zeile"], .r-feed-zurueck' : '[data-fiaon="feed-erste-zeile"]',
      titel: "Die Liste – die neuesten oben.",
      text: "Jede Zeile ist eine Änderung: Titel und ein Satz, rechts Datum und Art. „ungelesen“ heißt: neu seit deinem "
        + "letzten Besuch. " + (handy ? "" : "Mit den Pfeiltasten ↑ und ↓ gehst du von Eintrag zu Eintrag. ")
        + "Ganz unten holst du ältere Einträge dazu.",
    },
    {
      ziel: handy ? '[data-fiaon="feed-liste"] .r-feed-zeile.an, [data-fiaon="feed-akte"]' : '[data-fiaon="feed-akte"]',
      titel: "Alles zum Eintrag.",
      text: handy
        ? "Tipp einen Eintrag an: Dann steht da, was gemacht wurde und wie du es bedienst – Schritt für Schritt. Der Knopf "
          + "darunter bringt dich direkt an die richtige Stelle. „Zurück“ bringt dich zur Liste."
        : "Rechts steht, was gemacht wurde und wie du es bedienst – Schritt für Schritt. Der Knopf darunter bringt dich "
          + "direkt an die richtige Stelle.",
    },
    {
      ziel: handy ? '[data-fiaon="feed-reiter"], [data-fiaon="feed-feedback-geben"]' : '[data-fiaon="feed-feedback-geben"]',
      titel: "Idee oder Fehler? Sag es uns.",
      text: (handy
        ? "Tipp oben auf „Feedback“ – oder unter einem Eintrag auf „Feedback geben“. Dann: "
        : "„Feedback geben“ unter jedem Eintrag öffnet das Formular: ")
        + "Art wählen, kurzer Titel, was los ist – fertig. Einen Screenshot (ein Foto von deinem Bildschirm) darfst du "
        + "anhängen. Jede Meldung wird ein Ticket (deine Meldung mit Nummer). Das Admin-Team antwortet dir im Ticket. "
        + "Wird dein Vorschlag umgesetzt, gibt es eine Provisions-Gutschrift – also Geld auf dein Guthaben.",
      tipp: TIPP_FEHLER,
    },
  ];
}

function feedback(handy: boolean): RundgangSchritt[] {
  return [
    ...anfang(handy),
    {
      // Der Kopf der Liste — mit vielen Tickets wäre die ganze Liste höher als der Bildschirm.
      ziel: handy ? '[data-fiaon="feed-tickets-kopf"], .r-feed-zurueck' : '[data-fiaon="feed-tickets-kopf"]',
      titel: "Deine Tickets.",
      text: "Jede Meldung von dir wird ein Ticket – mit Nummer, Art und Datum. Der Punkt zeigt den Stand: grau = offen, "
        + "dunkel = geprüft, grün = umgesetzt, rot = abgelehnt. „Neue Antwort“ heißt: Das Admin-Team hat dir geschrieben. "
        + (handy ? "Antippen" : "Ein Klick") + " öffnet das Ticket mit dem ganzen Verlauf.",
    },
    {
      ziel: handy ? '[data-fiaon="feed-neu-knopf"], .r-feed-zurueck' : '[data-fiaon="feed-neu-knopf"]',
      titel: "Neues Feedback.",
      text: handy
        ? "Tipp den Knopf an – dann öffnet sich das Formular."
        : "Dieser Knopf holt das Formular nach rechts – auch dann, wenn dort gerade ein Ticket offen ist.",
    },
    {
      // Rechner: das Formular; steht rechts gerade ein Ticket, der Knopf „Neues Feedback“ (data-rechts sagt, was rechts steht).
      ziel: handy
        ? '[data-fiaon="feed-neu-knopf"], [data-fiaon="feed-formular"]'
        : '[data-fiaon="feed-formular"], [data-rechts="ticket"] [data-fiaon="feed-neu-knopf"]',
      titel: "In drei Schritten.",
      text: "Art wählen, einen kurzen Titel schreiben, sagen, was los ist – dann „Feedback einreichen“. Ein Screenshot "
        + "(ein Foto von deinem Bildschirm) hilft bei Fehlern. Fehlt etwas, steht es rot direkt am Feld.",
      tipp: TIPP_FEHLER,
    },
    {
      ziel: handy ? '[data-fiaon="feed-reiter"], .r-feed-zurueck' : '[data-fiaon="feed-reiter"]',
      titel: "Die Antwort kommt hier.",
      text: "Das Admin-Team prüft jedes Ticket und antwortet dir im Verlauf. Eine neue Antwort zeigt die Zahl an „Feed“ in "
        + "der Leiste und am Schalter „Feedback“. Wird dein Vorschlag umgesetzt, gibt es eine Provisions-Gutschrift – also "
        + "Geld auf dein Guthaben.",
    },
  ];
}

// Feste Fassungen (gleiche Liste bei jedem Aufbau — der Rundgang misst nicht bei jedem Zeichnen neu).
const FASSUNGEN = {
  neu: { laptop: neuigkeiten(false), handy: neuigkeiten(true) },
  feedback: { laptop: feedback(false), handy: feedback(true) },
};

/** Der Rundgang für den offenen Teil und das Gerät. Alle vier Fassungen haben 7 Schritte. */
export function rundgangFeed(teil: "neu" | "feedback", handy: boolean): RundgangSchritt[] {
  return FASSUNGEN[teil][handy ? "handy" : "laptop"];
}
