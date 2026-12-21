// ═══════════════════════════════════════════════════════════════════════════
// WHATSAPP IM NEUEN OFFICE (E-567) — der Rundgang zum NEUEN Raum
//
// Der Rundgang RUNDGAENGE.whatsapp (rundgaenge.ts) erklärt den alten Raum (drei Punkte ⋮, Stift, blaue Zahl). Den zeigen das
// Chefbüro und die alte Ansicht weiter. Hier steht nur, was im neuen Raum ANDERS heißt oder aussieht; jeder Schritt ohne
// Eintrag kommt unverändert aus rundgaenge.ts — neue Regeln dort gelten also auch hier. Der Merker „whatsapp“ bleibt gleich.
//
// Ziele: „.wr-eingabe“ und „.wr-schalter“ gibt es erst, wenn ein Gespräch offen ist. Darum Wähler-Listen: Der Rundgang nimmt
// das erste SICHTBARE Element — ohne offenes Gespräch die leere Chatfläche, am Handy die Liste.
// WER EINEN TITEL IN RUNDGANG_WHATSAPP ÄNDERT, zieht den Schlüssel hier mit (sonst kommt wieder der alte Text).
// ═══════════════════════════════════════════════════════════════════════════
import type { RundgangSchritt } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";

const OHNE_GESPRAECH = ".r-whatsapp-nichts, .r-whatsapp-schmal .wr-liste";

const NEU: Record<string, Partial<RundgangSchritt>> = {
  "Hier schreibst du mit deinen Kunden.": {
    tipp: "Diesen Rundgang startest du jederzeit wieder: oben auf „Ansicht“, dann auf „Rundgang“.",
  },
  "Die drei Punkte: Schrift, Liste, Rundgang.": {
    titel: "„Ansicht“: Schrift, Liste, Rundgang.",
    text: "„Schrift größer“ macht Nachrichten, Liste und Kontaktinfo größer; ein zweiter Klick nimmt es zurück. „Liste schmal“ "
      + "zeigt nur noch die runden Bilder (am Rechner). „Maras Schritte zeigen“ klappt alle internen Schritte auf. „Rundgang“ "
      + "startet diese Erklärung neu. Daneben beginnst du mit „Neues Gespräch“ ein neues Gespräch.",
  },
  "Mehr Platz für den Chat.": {
    text: "Nur Liste, Verlauf und Kontaktinfo rollen, die Seite selbst steht still. „Liste schmal“ im Menü „Ansicht“ macht die Liste "
      + "zur Leiste mit Bild, Ungelesen-Zahl und grünem Punkt. Der Knopf oben in der Leiste klappt sie wieder auf. Das (i) rechts "
      + "im Chat-Kopf — oder ein Klick auf Name oder Bild — öffnet die Kontaktinfo: Stufe, Paket, Zahlung, Termin, Akte, "
      + "Ergebnis buchen, Notiz. Auf großen Bildschirmen steht sie als Spalte rechts, sonst über dem Chat. Das × schließt sie.",
  },
  "Links stehen die Gespräche — wie bei WhatsApp.": {
    titel: "Die Gespräche — wie bei WhatsApp.",
    text: "Die Knöpfe oben filtern: „Hat geschrieben“ (Start — nur Gespräche, in denen der Kunde selbst geschrieben hat), „Alle“ "
      + "(auch die, in denen bisher nur wir geschrieben haben, z. B. Maras Vorlagen), „Ungelesen“, „Wartet auf Antwort“ (der Kunde "
      + "hat zuletzt geschrieben, noch niemand hat geantwortet) und „Frei schreiben“ (das 24-Stunden-Fenster ist offen). Jede "
      + "Zeile: rundes Bild — der grüne Punkt heißt, du darfst gerade frei schreiben —, Name mit Stufe, Zeit, darunter die letzte "
      + "Nachricht mit Häkchen und wer sie schrieb („Mara:“, der Name aus dem Team, „Automatische Antwort“). Rechts: der Funke = "
      + "Mara antwortet hier, die Person = ein Mensch antwortet, die dunkle Zahl = ungelesen.",
  },
  "Schreiben wie im Handy — nur mit Sicherheitsnetz.": {
    ziel: `.wr-eingabe, ${OHNE_GESPRAECH}`,
    text: "Öffne ein Gespräch, dann steht das Feld unten. Am Rechner sendet Enter, Umschalt+Enter macht eine neue Zeile; am Handy "
      + "sendet nur der runde Knopf. Ein Doppelklick schickt nichts doppelt, und dein Entwurf bleibt beim Kunden, für den du ihn "
      + "geschrieben hast. Über dem Feld steht, wie lange du noch frei schreiben darfst (24 Stunden nach seiner letzten "
      + "Nachricht). Ist die Zeit um, steht dort „Nur eine freigegebene Vorlage geht“ — ein Klick zeigt die Vorlagen. Geht etwas "
      + "nicht raus, steht der Grund direkt über dem Feld, und dein Text bleibt drin.",
  },
  "Mara und du am selben Tisch.": {
    ziel: `.wr-schalter, ${OHNE_GESPRAECH}`,
    text: "Öffne ein Gespräch: Der kleine Schalter oben im Chat sagt, ob Mara hier selbst antwortet (dunkel = an). Sobald du "
      + "schreibst, pausiert sie automatisch — du hast das letzte Wort. Im Verlauf erkennst du jeden Absender: Kunde links in Weiß, "
      + "Mara rechts mit dem Zeichen „KI“, das Team rechts in hellem Grau mit Namen. Die Häkchen: ✓ gesendet, ✓✓ grau = "
      + "zugestellt, ✓✓ dunkel = gelesen, ! = nicht zugestellt. Vorlagen tragen oben „Vorlage · …“ und darunter die Knöpfe, die "
      + "der Kunde sieht. Was Mara intern getan hat — Zeiten geholt, Rückruf eingetragen, an einen Menschen übergeben, eine "
      + "Antwort verworfen — steht als EINE leise Zeile zwischen den Nachrichten („Mara · 3 Schritte“). Ein Klick klappt sie auf; "
      + "ein roter Punkt heißt: Da ist etwas schiefgegangen, schau hin. Im Kopf steht der Termin aus dem Kalender.",
    tipp: "„Maras Schritte zeigen“ im Menü „Ansicht“ klappt alle internen Schritte auf einmal auf. Bei eingetragenen Terminen zeigt "
      + "eine Marke, ob die Nachprüfung stimmt („geprüft“) oder was fehlt.",
  },
};

export const RUNDGANG_WHATSAPP_NEU: RundgangSchritt[] = RUNDGAENGE.whatsapp.schritte.map((s) => ({ ...s, ...(NEU[s.titel] ?? {}) }));
