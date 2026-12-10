// ═══════════════════════════════════════════════════════════════════════════
// E-567 (09.12.2026): DER RUNDGANG DES RAUMS „TEAM“ (/agent/flur · /agent/space)
//
// Flur („Wer ist da“) und Team-Feed sind seit dem Umbau EIN Raum. Bisher erklärte nur der Feed sich selbst (zwei Schritte
// in rundgaenge.ts, Merker „space“), der Flur gar nicht. Eigene Datei wie Startansicht und Feed, damit der Umbau keine
// geteilte Datei anfasst. Neuer Merker „team“: Der umgebaute Raum erklärt sich jedem einmal neu.
// Geschrieben als das, was ein Kollege am ersten Tag daneben sagen würde: Was ist das? Wofür? Was tue ich jetzt?
//
// Wähler (ziel): Ein Ziel darf eine Liste sein („a, b“) — genommen wird das erste SICHTBARE Element (in der Reihenfolge
// der Seite). So zeigt derselbe Schritt am Handy auf den Umschalter „Team-Feed · Wer ist da“, wenn die Liste gerade
// verdeckt ist. „.sp-tagesleiste“ bleibt das Ziel der Tageszahlen (so hieß es schon vor dem Umbau).
// Hier steht nur, was live ist.
// ═══════════════════════════════════════════════════════════════════════════
import type { RundgangSchritt } from "@/components/agent/Rundgang";

export const RUNDGANG_TEAM_TITEL = "Team";

export const RUNDGANG_TEAM: RundgangSchritt[] = [
  {
    titel: "Team: wer da ist – und was alle bewegt.",
    text: "Hier siehst du, wer gerade online ist. Und hier liest und schreibst du im Team-Feed: Ansagen, Erfolge und "
      + "Fragen, die alle angehen. Der Feed ersetzt keinen Anruf beim Kollegen und kein Ticket.",
  },
  {
    ziel: ".r-team-kacheln-team",
    titel: "Die Zahlen oben.",
    text: "„Online“ und „Pause“ zählen dein Team gerade jetzt – du zählst mit. „Neu im Feed“ zeigt, wie viele Beiträge "
      + "seit deinem letzten Besuch dazugekommen sind. Die Zahl sinkt, sobald du sie angesehen hast. Tipp die Kachel an, "
      + "dann springst du zum Feed.",
  },
  {
    ziel: ".sp-tagesleiste",
    titel: "Deine Zahlen.",
    text: "Dein Verdienst im laufenden Monat, wie viele Kontakte du heute dokumentiert hast, und wie viele Menschen "
      + "gerade in deiner Arbeitsliste stehen. Die Arbeitsliste hat immer höchstens sechs Plätze — steht daneben "
      + "eine größere Zahl, ist das dein Bestand, nicht deine Liste. Öffnest du am Handy zuerst „Wer ist da“, "
      + "kommen die Zahlen mit dem Team-Feed.",
  },
  {
    ziel: ".r-team-segment, .r-team-leute",
    titel: "Wer ist da.",
    text: "Online heißt: erreichbar – die Person bekommt Anrufe und neue Kunden. Pause heißt: kurz weg. Offline heißt: "
      + "abgemeldet. Deinen eigenen Status (Online oder Pause) stellst du bei deinem Namen ein – am Handy im Menü. "
      + "Am Handy wechselst du oben zwischen „Team-Feed“ und „Wer ist da“.",
  },
  {
    ziel: ".r-team-schreiben-knopf",
    titel: "Einen Beitrag schreiben.",
    text: "„Beitrag schreiben“ bringt dich in das Feld über dem Feed. Mit „Bild“ hängst du ein Foto an, mit „Akte“ den "
      + "Verweis auf einen Kunden – im Feed steht dann nur die Referenz (die Nummer der Akte), kein Name. "
      + "„Teilen“ schickt den Beitrag an alle.",
    tipp: "Keine Kundendaten in den Text: keine Namen, Beträge oder Telefonnummern. Die gehören in die Akte.",
  },
  {
    titel: "Daumen, Kommentare – und „…“.",
    text: "Mit dem Daumen sagst du „gut“ oder „nicht gut“. Ein zweiter Klick nimmt ihn zurück. „Kommentieren“ öffnet die "
      + "Antworten unter einem Beitrag. Über „…“ änderst du deinen eigenen Beitrag (15 Minuten lang) oder nimmst ihn zurück.",
    tipp: "Neue Beiträge, während du hier bist, kündigt eine Zeile über dem Feed an – ein Klick holt sie dazu.",
  },
];
