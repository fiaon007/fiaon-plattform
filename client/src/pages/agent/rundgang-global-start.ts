// ═══════════════════════════════════════════════════════════════════════════
// E-561 (09.12.2026): DIE RUNDGÄNGE DER GLOBAL-STARTANSICHT — je Ansicht einer.
//
// Eigene Datei (nicht rundgaenge.ts): Die Startansicht hat drei Fassungen, und jede erklärt nur, was DIESE Person sieht.
// Geschrieben wie die anderen Rundgänge — als das, was ein Kollege am ersten Tag daneben sagen würde: Was ist das?
// Wofür brauche ich es? Was tue ich jetzt? Ganz einfache Sätze, jedes Fachwort erklärt.
//
// Wähler (ziel): die Blöcke der Seite tragen data-block="<schlüssel>" (dieselben Schlüssel wie der Server), der Schalter
// data-fiaon="gs-schalter". Fehlt ein Block (nichts offen), steht die Karte mittig — der Rundgang bleibt nie hängen.
// Hier steht nur, was live ist.
// ═══════════════════════════════════════════════════════════════════════════
import type { RundgangSchritt } from "@/components/agent/Rundgang";
import type { StartAnsicht } from "@shared/fiaon-global-start";

const SCHALTER: RundgangSchritt = {
  ziel: '[data-fiaon="gs-schalter"], .on-kopf button[aria-label="Menü öffnen"]',
  titel: "Die alte Ansicht ist nicht weg.",
  text: "Mit diesem Schalter wechselst du zur bisherigen Startseite und wieder zurück. Die Räume aus dem "
    + "Privatkunden-Geschäft – Pipeline, Bestand, Collections und die anderen – liegen in der neuen Ansicht eingeklappt "
    + "unter „Privat (alt)“. Deine Wahl wird an deinem Konto gemerkt, auf jedem Gerät. Den Schalter findest du auch unten in der Leiste.",
};
const AUFGABEN: RundgangSchritt = {
  ziel: '[data-block="aufgaben"]',
  titel: "Deine Aufgaben zu FIAON Global.",
  text: "Hier stehen nur Aufgaben, die zu FIAON Global gehören. Liegt ein PDF an der Aufgabe – zum Beispiel dein "
    + "Tagesplan oder ein Leitfaden –, öffnest du es mit „PDF öffnen“ direkt aus der Zeile. Ältere Aufgaben aus dem "
    + "Privatkunden-Geschäft sind nicht gelöscht: Die Zeile darunter sagt, wie viele unter Tasks liegen.",
  tipp: "Erledigt wird eine Aufgabe unter Tasks – mit einem Satz, was herauskam.",
};
const ANSICHTEN: RundgangSchritt = {
  ziel: '[data-fiaon="gs-rollen"]',
  titel: "„Ich sehe:“ – die Ansicht der anderen.",
  text: "Als Leitung kannst du die Ansicht des Vertriebs, der Gespräche und des Back Office ansehen – zum Beispiel, "
    + "wenn du für jemanden einspringst. Beim nächsten Öffnen steht wieder deine eigene Ansicht da.",
};

// E-680 (31.12.2026): der Glückwunsch-Anruf nach der Annahme. Derselbe Schritt für jede Ansicht, in der die Anrufliste oben steht.
const GLUECKWUNSCH: RundgangSchritt = {
  ziel: '[data-block="anruf_annahme"]',
  titel: "Glückwunsch-Anrufe: höchstens zwei Stunden.",
  text: "Justin hat einen Auftrag angenommen, der Kunde hat seine Glückwunsch-Mail. Jetzt rufst du an. Tippe den Namen "
    + "an: Rechts steht der Leitfaden Satz für Satz. Offen sind am Anfang bei jedem Kunden nur zwei Punkte: erst die Zahlung, "
    + "dann der Reisepass. Danach trägst du das Ergebnis ein. Hast du den Kunden erreicht, erstellst du die WhatsApp-Gruppe – "
    + "Name und Begrüßung kopierst du mit einem Klick.",
  tipp: "Niemand da? Wähle „Nicht erreicht“: Mit einem Klick bekommt der Kunde deinen Glückwunsch und den Link zur Rechnung per E-Mail und WhatsApp.",
};

const VERTRIEB: RundgangSchritt[] = [
  {
    titel: "Dein Tag auf einen Blick.",
    text: "Oben steht in einem Satz, was heute für FIAON Global dran ist. Darunter je Aufgabe eine Kachel – die große "
      + "Zahl sagt, wie viele es sind. Tippe eine Kachel an: Links steht die Liste, rechts die Akte mit allen Knöpfen.",
    tipp: "„Als Nächstes“ (die dunkle Kachel) ist immer das Wichtigste. Was erledigt ist, verschwindet von selbst.",
  },
  GLUECKWUNSCH,
  {
    ziel: '[data-block="wartet"]',
    titel: "Zuerst: Wer auf dich wartet.",
    // E-692 (31.12.2026), vorher → nachher: nur Nachrichten und vereinbarte Rückrufe → dazu jeder, der um einen Anruf bittet.
    text: "Hier stehen Leads, die uns geschrieben haben – auf WhatsApp oder per E-Mail – und noch keine Antwort haben, und alle, die um "
      + "einen Anruf bitten. Dazu Rückrufe, die du vereinbart hast. „Karte öffnen“ bringt dich zur Karte im Raum Firmen: Dort rufst du an "
      + "und trägst das Ergebnis ein.",
    tipp: "Ein Lead, der geschrieben hat, ist der wärmste, den du hast. Ruf ihn vor allen anderen an.",
  },
  {
    ziel: '[data-block="neu"]',
    titel: "Neue Leads – noch nie angerufen.",
    // E-692 (31.12.2026), vorher → nachher: „Wer sich gemeldet hat und noch keinen Anruf bekommen hat … Dein Ziel ist ein Erstgespräch“ → fast
    // alle führt zuerst die Prüfung; hier steht nur, wer dich braucht.
    text: "Fast jeder neue Lead bekommt zuerst seine Prüfung per E-Mail und WhatsApp und steht deshalb nicht hier. Hier stehen nur die, "
      + "die dich brauchen. Die Marke links zählt die Tage seit der Anfrage. Dein Ziel: ihn durch seine Prüfung führen. Hat er noch "
      + "keine, schickst du sie ihm aus der Karte. Möchte er lieber einen festen Termin, trägst du ihn dort ein.",
    tipp: "Unter dem Namen steht, was er im Formular gewählt hat – damit weißt du vor dem Anruf, worum es geht.",
  },
  {
    ziel: '[data-block="nachfassen"]',
    titel: "Geplatzt und nachfassen.",
    text: "„Termin geplatzt“ heißt: Das Gespräch fand nicht statt – bitte neu vereinbaren. Unter „Nachfassen“ stehen Leads "
      + "ohne Termin: Die Marke links zählt deine Versuche, „Termin?“ heißt Interesse am Telefon. Läuft seine Prüfung, steht er "
      + "nicht hier. Nach sieben Versuchen ohne Erreichen ruht ein Lead und steht auch nicht mehr hier.",
    tipp: "Trag jeden Versuch in der Karte ein. Sonst zählt er nicht, und der Lead steht morgen wieder als „nie angerufen“ da.",
  },
  {
    ziel: '[data-block="termine"]',
    titel: "Was schon gebucht ist.",
    // E-692 (31.12.2026), neu: die Zeile „Leads sind in der Prüfung“ unter „Gerade nicht dran“.
    text: "Diese Gespräche stehen im Kalender – für dich ist nichts zu tun. Unter „Gerade nicht dran“ siehst du, wie viele Leads in der "
      + "Prüfung sind: Die führen E-Mail und WhatsApp. Endet eine Prüfung ohne Abschluss, kommt der Lead von selbst zurück in deine Liste. "
      + "Ganz unten steht, was aus deinen Leads geworden ist: offene Angebote, Unterschriften, Zahlungen.",
  },
  AUFGABEN,
  SCHALTER,
];

const GESPRAECHE: RundgangSchritt[] = [
  {
    titel: "Dein Tag auf einen Blick.",
    text: "Oben steht in einem Satz, was heute dran ist. Darunter je Aufgabe eine Kachel: deine Gespräche, die Angebote, "
      + "deine Aufgaben. Tippe eine Kachel an – links die Liste, rechts die Akte mit Mappe und Ergebnis-Knopf.",
  },
  GLUECKWUNSCH,
  {
    ziel: '[data-block="heute"], [data-block="morgen"]',
    titel: "Deine Gespräche – mit Mappe.",
    text: "Heute und morgen, nach Uhrzeit. „Mappe lesen“ zeigt, was der Lead im Formular gewählt hat, was er am Telefon "
      + "erzählt hat und was wir über die Firma wissen. „Karte öffnen“ führt zur Karte im Raum Firmen mit allen Anrufen.",
    tipp: "Lies die Mappe vor dem Gespräch. Der Lead merkt, ob du ihn kennst.",
  },
  {
    ziel: '[data-block="ergebnis"]',
    titel: "Nach dem Gespräch: das Ergebnis.",
    text: "Ist die Uhrzeit erreicht, hat die Zeile den Knopf „Ergebnis eintragen“: „Hat stattgefunden“ oder „Nicht "
      + "erreicht“. Bei „Nicht erreicht“ bekommt der Lead von selbst eine Mail mit einem Link für eine neue Zeit – "
      + "außer du setzt den Haken „schon persönlich angeschrieben“. Fehlt ein Ergebnis, steht das Gespräch ganz oben.",
    tipp: "Ohne Ergebnis taucht der Lead wieder als offen auf – und keine Zahl stimmt.",
  },
  {
    ziel: '[data-block="zahlung"]',
    titel: "Angenommen – dein zweiter Anruf.",
    text: "Justin hat den Auftrag angenommen, die Rechnung ist noch offen. Hier fragst du nach der Überweisung; der erste "
      + "Anruf nach der Annahme steht oben unter „Glückwunsch-Anrufe“. Darunter steht, was unterschrieben ist und noch bei Justin liegt – dort wartest du.",
    tipp: "Vor Justins Bestätigung sagst du nie „Sie sind angenommen“.",
  },
  {
    ziel: '[data-block="nachfassen"]',
    titel: "Offene Angebote nachfassen.",
    text: "Anrufen, dann „Ergebnis eintragen“: erreicht, nicht erreicht, Rückruf mit Tag und Uhrzeit oder sonstiges. "
      + "Ein fälliger Rückruf steht oben. "
      // E-692 (31.12.2026), neu: Prüfungen, an die der Plan von selbst erinnert, stehen nicht mehr einzeln in der Liste.
      + "Prüfungen, an die E-Mail und WhatsApp von selbst erinnern, stehen nicht einzeln hier, nur ihre Zahl. "
      + "Das Ergebnis bleibt intern – der Kunde sieht es nie.",
  },
  AUFGABEN,
  ANSICHTEN,
  SCHALTER,
];

const BACKOFFICE: RundgangSchritt[] = [
  {
    titel: "Das ist heute dran.",
    text: "Diese Seite zeigt dir, was du heute für unsere Kunden tun kannst. Jede Kachel ist eine Aufgabe, die große Zahl "
      + "sagt, wie viele es sind. Tippe eine Kachel an: links die Firmen, rechts der nächste Schritt mit dem richtigen Knopf.",
  },
  {
    ziel: '[data-block="anruf_rechnung"]',
    titel: "Anrufen: offene Rechnungen.",
    text: "Hier fängst du an. Tippe einen Namen an, dann geht es rechts von oben nach unten: lesen, anrufen, Ergebnis "
      + "eintragen. Was du sagen kannst, steht schon da. Zahlt der Kunde, verschwindet seine Zeile von selbst.",
    tipp: "Hat der Kunde eine Frage, die du nicht beantworten kannst? Drück „Hat eine Frage“ und schreib sie auf. Der Vertrieb ruft zurück.",
  },
  {
    ziel: '[data-block="anruf_pruefung"]',
    titel: "Anrufen: offene Prüfungen.",
    text: "Diese Kunden haben ihre Prüfung noch nicht gestartet. Findet jemand die E-Mail nicht, drückst du „Prüfung noch "
      + "einmal senden“. Eine abgelaufene Prüfung öffnet derselbe Knopf wieder für sieben Tage.",
    tipp: "Der Knopf fragt noch einmal nach, bevor etwas hinausgeht. Du kannst also nichts falsch machen.",
  },
  {
    ziel: '[data-block="bestellen"]',
    titel: "Gründung bestellen.",
    text: "Ein Kunde hat bezahlt. Jetzt bestellst du seine US-Firma bei unserem US-Partner. Der Knopf „Gründung "
      + "bestellen“ öffnet die Anleitung. Zuerst prüfst du dort den Reisepass und hakst Schritt 0 ab. Dann steht jedes "
      + "Feld mit dem Wert zum Kopieren. Fertig bist du, wenn du die Bestellnummer eingetragen hast.",
    tipp: "Vorher prüfen: Ist die Zahlung bestätigt? Ist die US-Nummer da? Fehlt etwas, frag Justin – und bestell noch nicht.",
  },
  {
    ziel: '[data-block="bei_mir"]',
    titel: "Das wartet auf dich.",
    text: "Bei jeder Firma steht in einem Satz, welcher Schritt bei dir liegt – zum Beispiel die EIN nachtragen. Die "
      + "EIN ist die US-Steuernummer der Firma. „Akte öffnen“ bringt dich zur Akte. Was du dort einträgst, sieht der "
      + "Kunde danach in seinem Kundenportal.",
    tipp: "Trag nur ein, was du belegt hast – mit Brief, Urkunde oder Bestätigung.",
  },
  {
    ziel: '[data-block="kunde"]',
    titel: "Hier fehlt etwas vom Kunden.",
    text: "Eine Unterlage oder eine Unterschrift fehlt noch. Du musst nichts tun, außer es im Blick zu behalten. Dauert "
      + "es lange, sag Justin Bescheid.",
  },
  {
    ziel: '[data-block="aufgaben"]',
    titel: "Deine Aufgaben – mit PDF.",
    text: "Hier stehen deine Aufgaben. Liegt ein PDF daran – zum Beispiel deine Bestell-Anleitung –, öffnest du es mit "
      + "„PDF öffnen“ direkt aus der Zeile.",
  },
  {
    ziel: '[data-block="laeuft"]',
    titel: "Läuft von allein.",
    text: "Hier arbeitet gerade eine Behörde oder der US-Partner. Für dich ist nichts zu tun. Die Zeile sagt, worauf "
      + "gewartet wird.",
  },
  SCHALTER,
];

export const RUNDGANG_GLOBAL_START: Readonly<Record<StartAnsicht, { raum: string; titel: string; schritte: RundgangSchritt[] }>> = {
  vertrieb: { raum: "global-start-vertrieb", titel: "Dein Tag · Vertrieb", schritte: VERTRIEB },
  gespraeche: { raum: "global-start-gespraeche", titel: "Dein Tag · Gespräche", schritte: GESPRAECHE },
  backoffice: { raum: "global-start-backoffice", titel: "Dein Tag · Back Office", schritte: BACKOFFICE },
};

/** Der Zusatzschritt für die ALTE Startseite: Dort steht jetzt der Weg zur neuen Ansicht. */
export const RUNDGANG_ALT_SCHALTER: RundgangSchritt = {
  ziel: '[data-fiaon="gs-altbalken"]',
  titel: "Du bist in der alten Ansicht.",
  text: "Diese Startseite stammt aus dem Privatkunden-Geschäft. Mit „Zur neuen Ansicht“ kommst du zurück zu deinem "
    + "Tag für FIAON Global. Den Schalter findest du auch unten in der Leiste links.",
};
