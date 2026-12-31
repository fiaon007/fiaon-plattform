// ═══════════════════════════════════════════════════════════════════════════
// E-566 (09.12.2026, Nachtrag zu E-561): DIE GROSSE EINFÜHRUNG FÜR FIAON GLOBAL — je Rolle, nur mit den Räumen der Leiste
//
// VORHER: Die Einführung (client/src/components/agent/Einfuehrung.tsx, „Kompass“) erzählte jedem dieselben 17 Schritte aus
// dem Privatkunden-Geschäft — auch Konten, die seit E-561 die neue Global-Startansicht haben: „Dashboard – dein Schreibtisch“
// mit Kasse und Karten, den Pflichtschritt Wochenplan („ohne Plan keine Kunden“), Pipeline, Bestand, Collections, Tools.
// Diese Räume zeigt die Leiste in der neuen Ansicht gar nicht (startRaumSichtbar).
// NACHHER: Wer eine Rolle in FIAON Global hat UND auf der neuen Ansicht steht (useOffice().start.stand === "global"), bekommt
// die Schritte aus dieser Datei: das Dashboard als „eine Liste für heute“ je Ansicht (Vertrieb, Gespräche, Back Office) samt
// Schalter „Alte Ansicht“ — und nur Räume, die seine Leiste wirklich zeigt. Den Wochenplan als Pflicht gibt es nur für die
// Person, die die Gespräche führt (startArbeitszeitenPflicht, wie das Erinnerungsfenster). Für das Back Office besonders
// einfach: wenige Schritte, kurze Sätze, jedes Fachwort sofort erklärt.
// Konten ohne Global-Rolle und die alte Ansicht: Die Einführung bleibt Wort für Wort, wie sie war (Einfuehrung.tsx).
//
// Wer was sieht, steht nie im Code (das Repo ist öffentlich): Die Rolle kommt aus den Chefbüro-Einstellungen über
// /agent/global/start/ich, die Räume aus der Leiste (OfficeShell). Diese Datei ist REIN: keine Datenbank, kein Netz, kein
// React. Die Bilder sind Schlüssel — Einfuehrung.tsx zeichnet sie. Geprüft von scripts/pruef-e566-einfuehrung.ts.
// Texte intern: du-Form, ganz einfache Sätze, keine Namen. Ein Fachwort wird beim ERSTEN Auftreten erklärt — in der Form
// „Wort (= Erklärung)“; das erledigt `fachwort()` je Person, egal welche Schritte sie bekommt.
// ═══════════════════════════════════════════════════════════════════════════
import {
  startArbeitszeitenPflicht, START_ANSICHT_NAME, START_TEXT, VERTRIEB_BLOCK, GESPRAECHE_BLOCK, BACKOFFICE_BLOCK,
  type StartAnsicht,
} from "./fiaon-global-start";

/** Das Bild der Karte — Einfuehrung.tsx ordnet jedem Schlüssel ein Zeichen zu. */
export type EinfuehrungBild =
  | "willkommen" | "status" | "zeiten" | "liste" | "firmen" | "kalender" | "auftraege" | "akte"
  | "aufgaben" | "team" | "academy" | "wallet" | "fertig";

export interface EinfuehrungSchritt {
  /** Fester Schlüssel des Schritts — die Einführung findet damit ihren Platz wieder, wenn sich die Leiste ändert. */
  key: string;
  titel: string;
  /** Der Raum, in den die Einführung wechselt (href wie in OfficeShell.RAEUME). Ohne Ziel bleibt die Seite stehen. */
  ziel?: string;
  lage: "mitte" | "rand";
  bild: EinfuehrungBild;
  absaetze: string[];
}

export interface EinfuehrungLage {
  /** Die eigene Ansicht (aus den Chefbüro-Einstellungen). */
  vorgabe: StartAnsicht;
  /** Alle Ansichten, die diese Person sehen darf (Leitung: alle drei). */
  ansichten: ReadonlyArray<StartAnsicht>;
  /** Die Räume, die die Leiste gerade zeigt (href aus OfficeShell.RAEUME). Nur dorthin führt die Einführung. */
  raeume: ReadonlyArray<string>;
}

/** Die Räume, in die die Global-Einführung führen kann (href wie in OfficeShell.RAEUME). */
export const EINFUEHRUNG_RAEUME = {
  start: "/agent/start",
  zeiten: "/agent/arbeitszeiten",
  firmen: "/agent/firmen",
  kalender: "/agent/kalender",
  global: "/agent/global",
  backoffice: "/agent/backoffice",
  aufgaben: "/agent/aufgaben",
  team: "/agent/flur",
  academy: "/agent/academy",
  wallet: "/agent/wallet",
} as const;

/**
 * Die Fachwörter der Global-Einführung. Jedes steht beim ersten Auftreten mit Erklärung da — der Prüfstand sucht das
 * erste Vorkommen im Fließtext (ohne Knopf-Namen in „…“) und verlangt dahinter „(= “.
 */
export const EINFUEHRUNG_FACHWOERTER: Readonly<Record<string, RegExp>> = {
  lead: /\bLeads?\b/,
  erstgespraech: /\bErstgespräch(?:e|en|s)?\b/,
  mappe: /\bMappe\b/,
  akte: /\bAkten?\b/,
  auftrag: /\bAuftr(?:ag|äge|ägen)\b/,
  kundenportal: /\bKundenportal\b/,
  feed: /\bFeed\b/,
  nachfassen: /\bNachfassen\b/,
  gruendung: /\bGründung(?:en)?\b/,
};

/** Die Namen der Ansichten als Aufzählung: „Vertrieb, Gespräche und Back Office“. */
function aufzaehlung(namen: string[]): string {
  return namen.length <= 1 ? (namen[0] ?? "") : `${namen.slice(0, -1).join(", ")} und ${namen[namen.length - 1]}`;
}

/**
 * Die Schritte der Global-Einführung für diese Person. Reihenfolge = ihr Tag. Ein Raum-Schritt steht nur da, wenn die
 * Leiste den Raum zeigt (`raeume`) — so führt die Einführung nie in einen Raum, den die Person nicht sieht.
 */
export function globalEinfuehrung(l: EinfuehrungLage): EinfuehrungSchritt[] {
  const a = l.vorgabe;
  const da = (href: string) => l.raeume.includes(href);
  const ruftAn = a === "vertrieb" || a === "gespraeche";
  const R = EINFUEHRUNG_RAEUME;
  // Ein Fachwort bekommt seine Erklärung genau einmal: beim ersten Auftreten in DIESER Schrittfolge.
  const schon = new Set<string>();
  const fachwort = (key: keyof typeof EINFUEHRUNG_FACHWOERTER & string, wort: string, erklaerung: string): string => {
    if (schon.has(key)) return wort;
    schon.add(key);
    return `${wort} (= ${erklaerung})`;
  };
  const s: EinfuehrungSchritt[] = [];

  // ── 1 · Willkommen ──────────────────────────────────────────────────────────
  // E-692 (31.12.2026), vorher → nachher: „Leads anrufen und Erstgespräche eintragen“ → Leads führt zuerst ihre Prüfung per E-Mail und WhatsApp;
  // der Vertrieb gratuliert neuen Kunden, führt sie durch Zahlung und Reisepass und hilft, wenn jemand bei der Prüfung Hilfe möchte.
  const aufgabe: string[] = a === "vertrieb"
    ? [
      "Deine Aufgabe: Du gratulierst neuen Kunden und führst sie durch Zahlung und Reisepass. Und du hilfst "
        + `${fachwort("lead", "Leads", "Unternehmen, die sich bei uns gemeldet haben")}, die bei ihrer Prüfung Hilfe möchten.`,
      `Ein ${fachwort("erstgespraech", "Erstgespräch", "das erste ausführliche Gespräch mit einem Unternehmen")} trägst du nur ein, `
        + "wenn jemand es wirklich braucht.",
    ]
    : a === "gespraeche"
      ? [`Deine Aufgabe: Du führst die ${fachwort("erstgespraech", "Erstgespräche", "das erste ausführliche Gespräch mit einem Unternehmen")} `
        + "und rufst bei offenen Angeboten nach."]
      : [`Deine Aufgabe: Du bestellst die ${fachwort("gruendung", "Gründungen", "du lässt die neue Firma von unserem Partner in den USA anmelden")}. `
        + `Und du pflegst für jeden Kunden die ${fachwort("akte", "Akte", "alles zu einem Kunden an einem Ort")}.`];
  s.push({
    key: "willkommen", lage: "mitte", bild: "willkommen", titel: "Willkommen im FIAON Office",
    absaetze: [
      "Schön, dass du da bist. Du arbeitest für FIAON Global: Wir gründen für Unternehmen eine eigene Firma in den USA, "
        + "holen jede Unterlage ein und bereiten die Anträge vor.",
      ...aufgabe,
      "Dieser Rundgang zeigt dir nur die Räume, die du brauchst. Weiter geht es mit dem Knopf oder den Pfeiltasten.",
    ],
  });

  // ── 2 · Online oder Pause ───────────────────────────────────────────────────
  s.push({
    key: "status", lage: "rand", bild: "status", titel: "Online oder Pause",
    absaetze: [
      "Oben rechts steht dein Status. Online heißt: Du bist am Platz. Pause heißt: Du bist kurz weg – und das Team sieht es.",
      "Bist du ein paar Minuten ohne Maus und Tastatur, fragt das Office: „Bist du noch da?“ Ohne Antwort stellt es dich "
        + "nach 60 Sekunden auf Pause.",
    ],
  });

  // ── 3 · Der Wochenplan — Pflicht nur, wenn die Gespräche die eigene Aufgabe sind (wie das Erinnerungsfenster) ────────
  const mitZeiten = startArbeitszeitenPflicht(a) && da(R.zeiten);
  if (mitZeiten) {
    s.push({
      key: "zeiten", lage: "rand", ziel: R.zeiten, bild: "zeiten", titel: "Zuerst: deine Zeiten für Gespräche",
      absaetze: [
        `Male deinen Wochenplan ins Raster: die Zeiten, in denen du ${fachwort("erstgespraech", "Erstgespräche", "das erste ausführliche Gespräch mit einem Unternehmen")} `
          + "führst – mindestens 15 Stunden pro Woche.",
        "Nur in diese Zeiten trägt das Team ein Gespräch bei dir ein. Und nur diese Zeiten sieht ein Unternehmen, wenn es "
          + "selbst einen Termin bucht. Solange der Plan fehlt, erinnert dich das Office daran.",
      ],
    });
  }

  // ── 4 · Das Dashboard — eine Liste für heute, je Ansicht, mit dem Schalter ─────────────────────────────────────
  const liste: string[] = a === "vertrieb"
    ? [
      // E-692 (31.12.2026), vorher → nachher: „die geschrieben oder einen Rückruf vereinbart haben“ → wer Hilfe möchte, steht jetzt auch dort.
      `Hier beginnt dein Tag: eine Liste für heute. Zuerst „${VERTRIEB_BLOCK.wartet.titel}“: Leads, die geschrieben haben oder einen `
        + `Rückruf möchten. Dann neue Leads, geplatzte Termine und zum Schluss das ${fachwort("nachfassen", "Nachfassen", "noch einmal anrufen")}.`,
      "Jede Zeile hat einen Knopf. „Karte öffnen“ bringt dich zum Lead im Raum Firmen. Was erledigt ist, verschwindet von selbst.",
    ]
    : a === "gespraeche"
      ? [
        `Hier beginnt dein Tag: eine Liste für heute, von oben nach unten. Zuerst „${GESPRAECHE_BLOCK.ergebnis.titel}“, dann `
          + `deine Gespräche heute und morgen. Danach „${GESPRAECHE_BLOCK.zahlung.titel}“ und die offenen Angebote.`,
        `Vor jedem Gespräch liest du die ${fachwort("mappe", "Mappe", "alles, was wir vor dem Gespräch über das Unternehmen wissen")}. `
          + `Danach klickst du „${START_TEXT.ergebnis}“ – direkt in der Liste.`,
      ]
      : [
        `Hier steht, was du heute tun kannst: eine Liste, von oben nach unten. Ganz oben „${BACKOFFICE_BLOCK.bestellen.titel}“, `
          + `darunter „${BACKOFFICE_BLOCK.bei_mir.titel}“ und „${BACKOFFICE_BLOCK.kunde.titel}“.`,
        "Jede Zeile hat einen Knopf. Er öffnet genau die richtige Stelle. Mehr musst du dir nicht merken.",
      ];
  const andere = l.ansichten.filter((x) => x !== a);
  s.push({
    key: "dashboard", lage: "rand", ziel: R.start, bild: "liste", titel: "Dashboard – deine Liste für heute",
    absaetze: [
      ...liste,
      ...(andere.length
        ? [`Unter „${START_TEXT.ansichtFuer}“ öffnest du auch die Liste für ${aufzaehlung(andere.map((x) => START_ANSICHT_NAME[x]))}. `
          + "Beim nächsten Öffnen steht wieder deine eigene da."]
        : []),
      `Der Schalter „${START_TEXT.schalterNeu} / ${START_TEXT.schalterAlt}“ steht oben rechts und unten in der Leiste. `
        + `„${START_TEXT.schalterAlt}“ zeigt die frühere Startseite, „${START_TEXT.schalterNeu}“ bringt dich zurück. `
        + "Deine Wahl gilt auf jedem Gerät.",
    ],
  });

  // ── 5 · Firmen — wo angerufen wird ──────────────────────────────────────────
  if (ruftAn && da(R.firmen)) {
    const regeln = "Unternehmer sprichst du immer mit „Sie“ an. Für Firmen aus Österreich gelten eigene Regeln – der Hinweis "
      + "steht dann auf der Karte.";
    s.push({
      key: "firmen", lage: "rand", ziel: R.firmen, bild: "firmen", titel: "Firmen – hier rufst du an",
      absaetze: a === "vertrieb"
        ? [
          "Jeder Lead hat hier seine Karte: Telefonnummer, seine Angaben aus der Anfrage und alle Anrufe. Oben klappst du "
            + "„Der Leitfaden fürs Firmengespräch“ auf – lies ihn vor dem ersten Anruf einmal ganz.",
          "Nach jedem Anruf klickst du ein Ergebnis. Ohne Klick zählt der Anruf nicht. Ein Erstgespräch trägst du direkt in "
            + "der Karte ein – es landet im Kalender der Person, die die Gespräche führt.",
          regeln,
        ]
        : [
          `Jeder ${fachwort("lead", "Lead", "ein Unternehmen, das sich bei uns gemeldet hat")} hat hier seine Karte: seine `
            + "Angaben aus der Anfrage, alle Anrufe und was er am Telefon erzählt hat.",
          "Vor dem Gespräch liest du die Karte – oder kurz die Mappe auf dem Dashboard. Oben steht „Der Leitfaden fürs "
            + "Firmengespräch“ zum Nachlesen.",
          regeln,
        ],
    });
  }

  // ── 6 · Calendar ─────────────────────────────────────────────────────────────
  if (ruftAn && da(R.kalender)) {
    s.push({
      key: "kalender", lage: "rand", ziel: R.kalender, bild: "kalender",
      titel: a === "gespraeche" ? "Calendar – deine Erstgespräche" : "Calendar – deine Termine",
      absaetze: a === "gespraeche"
        ? [
          "Hier stehen deine Erstgespräche mit Uhrzeit. Ist ein Gespräch vorbei, trägst du dort das Ergebnis ein – oder "
            + "direkt auf dem Dashboard.",
          "Hast du etwas außerhalb des Office vereinbart, klickst du „Zeit blockieren“. Dann bucht dort niemand ein Gespräch.",
        ]
        : [
          "Hier stehen deine eigenen Termine. Erstgespräche, die du einträgst, landen im Kalender der Person, die die "
            + "Gespräche führt.",
          `Auf deinem Dashboard siehst du sie trotzdem: unter „${VERTRIEB_BLOCK.termine.titel}“.`,
        ],
    });
  }

  // ── 7 + 8 · Global (Aufträge, Angebote) und Back Office — nur, wenn die Leiste den Raum zeigt. Fürs Back Office kommt
  // sein eigener Raum zuerst; die offenen Angebote gehören nicht zu seiner Arbeit. ─────────────────────────────────
  const globalSchritt = () => {
    if (!da(R.global)) return;
    s.push({
      key: "global", lage: "rand", ziel: R.global, bild: "auftraege", titel: "Global – Aufträge und Angebote",
      absaetze: [
        `Hier liegen die ${fachwort("auftrag", "Aufträge", "Kunden, die ein Angebot angenommen haben")} mit ihrem Stand.`
          + (a === "backoffice" ? "" : " Der Knopf „Offene Angebote“ zeigt die Angebote, die noch offen sind."),
        `Ein Klick auf einen Auftrag öffnet seine ${fachwort("akte", "Akte", "alles zu einem Kunden an einem Ort")}.`,
      ],
    });
  };
  const backofficeSchritt = () => {
    if (!da(R.backoffice)) return;
    s.push({
      key: "backoffice", lage: "rand", ziel: R.backoffice, bild: "akte", titel: "Back Office – alle laufenden Kunden",
      absaetze: [
        "Hier siehst du jeden Kunden, der bezahlt hat, mit seinem Stand. Oben ist „Wartet auf mich“ gewählt: Dann stehen nur "
          + "die da, bei denen du etwas tun kannst. „Alle“ zeigt jeden.",
        `Der Knopf „Akte“ bringt dich zur ${fachwort("akte", "Akte", "alles zu einem Kunden an einem Ort")}. Was du dort `
          + `einträgst, sieht der Kunde danach in seinem ${fachwort("kundenportal", "Kundenportal", "die eigene Seite des Kunden bei FIAON")}.`,
      ],
    });
  };
  if (a === "backoffice") { backofficeSchritt(); globalSchritt(); } else { globalSchritt(); backofficeSchritt(); }

  // ── 9 · Tasks ────────────────────────────────────────────────────────────────
  if (da(R.aufgaben)) {
    s.push({
      key: "aufgaben", lage: "rand", ziel: R.aufgaben, bild: "aufgaben", titel: "Tasks – alle deine Aufgaben",
      absaetze: [
        "Auf dem Dashboard stehen nur die Aufgaben zu FIAON Global. Hier unter Tasks findest du alle – auch ältere.",
        "Hängt ein PDF an einer Aufgabe, zum Beispiel dein Tagesplan, öffnest du es mit „PDF öffnen“. Ist sie erledigt, "
          + "schreibst du hier in einem Satz, was herauskam.",
      ],
    });
  }

  // ── 10 · Team und Feed ───────────────────────────────────────────────────────
  if (da(R.team)) {
    s.push({
      key: "team", lage: "rand", ziel: R.team, bild: "team", titel: "Team und Feed",
      absaetze: [
        `Unter Team siehst du, wer gerade online ist oder Pause macht. Im ${fachwort("feed", "Feed", "die Seite mit den Neuigkeiten")} `
          + "stehen Ansagen für alle.",
        "Steht an „Feed“ eine Zahl, gibt es etwas Neues. Lies es am besten gleich.",
      ],
    });
  }

  // ── 11 · Academy — lehrt das Gespräch mit Kunden; für das Back Office kein Schritt (der Raum bleibt in der Leiste) ──
  if (ruftAn && da(R.academy)) {
    s.push({
      key: "academy", lage: "rand", ziel: R.academy, bild: "academy", titel: "Academy – deine Schulung",
      absaetze: [
        "Hier lernst du Schritt für Schritt. Für FIAON Global sind die ersten zwei Kapitel wichtig: was wir anbieten – und "
          + "welche Sätze du nie sagst.",
      ],
    });
  }

  // ── 12 · Wallet ──────────────────────────────────────────────────────────────
  if (da(R.wallet)) {
    s.push({
      key: "wallet", lage: "rand", ziel: R.wallet, bild: "wallet", titel: "Wallet – dein Geld",
      absaetze: [
        "Hier siehst du, was für dich zusammengekommen ist: was schon bestätigt ist, was ausgezahlt ist und was noch kommt. "
          + "Jede Zeile lässt sich nachvollziehen.",
      ],
    });
  }

  // ── 13 · Fertig ──────────────────────────────────────────────────────────────
  const weg = a === "vertrieb"
    ? "Du kennst jetzt deinen Weg: Liste öffnen, Lead anrufen, Ergebnis eintragen, Erstgespräch eintragen. Fang oben in "
      + "deiner Liste an – der Rest kommt beim Tun."
    : a === "gespraeche"
      ? (mitZeiten
        ? "Du kennst jetzt deinen Weg: Zeiten eintragen, Mappe lesen, Gespräch führen, Ergebnis eintragen. Fang mit deinem "
          + "Wochenplan an, dann oben in deiner Liste."
        : "Du kennst jetzt deinen Weg: Mappe lesen, Gespräch führen, Ergebnis eintragen. Fang oben in deiner Liste an – der "
          + "Rest kommt beim Tun.")
      : "Du kennst jetzt deinen Weg: die Liste von oben nach unten, je Zeile ein Knopf. Fang ganz oben an – der Rest "
        + "kommt beim Tun.";
  s.push({
    key: "fertig", lage: "mitte", bild: "fertig", titel: "Das war der Rundgang",
    absaetze: [
      weg,
      "Jeder Raum erklärt sich beim ersten Öffnen selbst – und jederzeit wieder mit dem Knopf „Rundgang“ unten rechts.",
      "Diese Einführung startest du neu unter More („Einführung neu starten“) oder am Handy im Menü.",
    ],
  });

  return s;
}
