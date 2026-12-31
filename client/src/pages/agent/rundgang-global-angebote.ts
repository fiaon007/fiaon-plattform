// ═══════════════════════════════════════════════════════════════════════════
// E-567 (09.12.2026): DER RUNDGANG DES RAUMS „OFFENE ANGEBOTE“ (/agent/global-angebote)
//
// Der Raum ist umgebaut: oben vier Kacheln, darunter links die Liste, rechts die Akte mit allen Knöpfen. Der bisherige
// Rundgang (rundgaenge.ts › globalAngebote) beschrieb noch die alte Tabelle mit Links je Zeile. Eigene Datei wie die
// Startansicht (rundgang-global-start.ts), damit der Umbau keine geteilte Datei anfasst.
//
// Merker-Name „global-angebote“ — klein, so wie der Server ihn speichert. Vorher hieß er „globalAngebote“: Der Server
// speichert klein, die Seite verglich mit groß — der Rundgang ging deshalb auf jedem neuen Gerät wieder von selbst auf.
// Mit dem neuen Namen erscheint der neue Rundgang jedem genau einmal.
//
// Wähler (ziel): data-fiaon="ga-…" an den Teilen der Seite und .bo-tafel am Arbeitsplatz (Ziel schon im alten Rundgang).
// Eine Liste („a, b“) nimmt das erste SICHTBARE Element: Am Handy ist die Akte erst nach dem Antippen offen — dann zeigt
// der Schritt auf die Liste. Fehlt ein Teil (leere Liste), steht die Karte mittig, der Rundgang bleibt nie hängen.
// Hier steht nur, was live ist. „E‑Mail“ mit geschütztem Bindestrich (U+2011), damit es am Handy nicht umbricht.
// Fix-Runde 2 (21.12.2026): an E-579/E-580 angeglichen — die vier echten Kacheln, ein eigener Schritt für die Reiter
// (data-fiaon="ga-reiter"), die tolerante Suche und „Nicht mehr kontaktieren“.
// ═══════════════════════════════════════════════════════════════════════════
import type { RundgangSchritt } from "@/components/agent/Rundgang";

/** Merker des Rundgangs (Kleinbuchstaben, Bindestrich — so speichert ihn der Server). */
export const RUNDGANG_GLOBAL_ANGEBOTE_RAUM = "global-angebote";
export const RUNDGANG_GLOBAL_ANGEBOTE_TITEL = "Offene Angebote";

export const RUNDGANG_GLOBAL_ANGEBOTE_NEU: RundgangSchritt[] = [
  {
    titel: "Offene Angebote: anrufen, dann eintragen.",
    text: "Hier steht jedes Angebot von FIAON Global, aus dem noch kein Auftrag wurde. Ruf an und trag danach ein, wie es lief. "
      + "Das bleibt intern – der Kunde sieht es nie.",
    tipp: "Steht „gesperrt“ an einem Angebot (in der Akte: „Nicht mehr kontaktieren“ mit Grund), rufst du dort nicht an. Justin entscheidet, was daraus wird.",
  },
  {
    ziel: '[data-fiaon="ga-kacheln"]',
    titel: "Oben siehst du, was wartet.",
    text: "Vier Kacheln zählen mit: „Offen + eingereicht“, „Zur Prüfung eingereicht“, „Rückruf fällig“ und „Noch kein Ergebnis“. "
      + "Tipp eine an – dann zeigt die Liste genau diese. Noch ein Tipp führt zurück zu „Offen + eingereicht“.",
  },
  {
    ziel: '[data-fiaon="ga-reiter"]',
    titel: "Fünf Reiter: jedes Angebot nach Stand.",
    text: "„Aktuell“ ist der Start: offene und eingereichte zusammen. „Eingereicht“ heißt: Der Kunde hat unterschrieben oder zur Prüfung "
      + "eingereicht – Justin entscheidet binnen sieben Tagen. „Offen“, „Abgelaufen“ und „Alle“ zeigen den Rest. "
      + "Am Handy wischst du die Reihe zur Seite.",
    tipp: "Die Suche darüber sucht im gewählten Reiter. Die Zahlen an den Reitern zeigen, wo es sonst noch Treffer gibt. Vor- und Nachname "
      + "gehen auch umgedreht, „Muller“ findet „Müller“, und eine Telefonnummer geht mit 0 oder +49.",
  },
  {
    ziel: ".bo-tafel",
    titel: "Erst die Liste, dann die Akte.",
    text: "Eingereichte stehen oben, dann fällige Rückrufe. Der Punkt zeigt die Lage: grün heißt eingereicht, rot heißt Rückruf überfällig, "
      + "gelb heißt Rückruf heute oder das Angebot läuft bald ab, dunkelgrau heißt offen, hellgrau heißt abgelaufen. Wähl ein Angebot – "
      + "daneben (am Handy nach dem Antippen) steht die Akte: Telefon, E‑Mail und was beim letzten Anruf war.",
    tipp: "Am Rechner gehst du mit den Pfeiltasten ↑ ↓ durch die Liste.",
  },
  // E-672 (30.12.2026): der Stand der Prüfung — derselbe, den der Kunde auf seiner Seite hat.
  {
    ziel: '[data-fiaon="pruef-fortschritt"], .bo-tafel',
    titel: "So weit ist der Kunde.",
    text: "Bei einer Prüfung siehst du, bei welchem Schritt der Kunde ist, was danach kommt und wann er zuletzt da war. "
      + "„Prüfung fertigstellen“ öffnet genau diese Stelle, mit allem, was er schon eingetragen hat. So füllt ihr sie am Telefon gemeinsam aus.",
    tipp: "Unterschreiben kann nur der Kunde selbst: „Link kopieren“ und ihm schicken, er landet direkt an der offenen Stelle. "
      // E-692 (31.12.2026), vorher → nachher: „bekommst du wenige Minuten später eine Aufgabe“ → E-Mail und WhatsApp erinnern ihn von selbst.
      + "Verlässt er die Seite mittendrin, erinnern ihn E-Mail und WhatsApp von selbst an genau diese Stelle.",
  },
  {
    ziel: '[data-fiaon="ga-knoepfe"], .bo-tafel',
    titel: "Ergebnis in drei Klicks.",
    text: "In der Akte: „Ergebnis eintragen“, dann Erreicht, Nicht erreicht, Rückruf vereinbart (mit Tag und Uhrzeit) oder Sonstiges. "
      + "Dazu eine kurze Notiz, dann „Speichern“. Unter „Zuletzt“ sieht das ganze Team, was war – so ruft niemand doppelt an.",
    tipp: "Bei unterschriebenen Angeboten gibt es den Knopf nicht mehr – da entscheidet Justin. Bei „Sonstiges“ ist die Notiz Pflicht. Schreib, was war – z. B. „will erst mit seinem Steuerberater sprechen“.",
  },
  {
    titel: "Mit der Karte im Raum Firmen verbunden.",
    text: "Gehört das Angebot sicher zu einer Karte im Raum Firmen (dieselbe Person, dieselbe E‑Mail oder genau eine Karte mit "
      + "der Nummer), landet dein Ergebnis auch dort – als Anruf. Bei „Sonstiges“ und an Karten, die schon weiter sind "
      + "(Termin, Antrag, Kunde), kommt es als Notiz. Bei einem Business-Lead brauchen „Erreicht“ und „Rückruf“ mindestens "
      + "40 Zeichen Notiz. Ohne Karte kommt ein Rückruf als Aufgabe unter Tasks.",
  },
];
