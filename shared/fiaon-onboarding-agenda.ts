// ═══════════════════════════════════════════════════════════════════════════
// DIE AGENDA DES STARTGESPRÄCHS — die Schritte, kuratiert
//
// ── WARUM DIE TEXTE IM REPO STEHEN ─────────────────────────────────────────
// Ein Startgespräch, das jeder anders führt, ist jedes Mal ein anderes Produkt.
// Der Kunde erzählt seinem Bekannten davon, der Bekannte ruft an und bekommt
// etwas anderes zu hören. Deshalb stehen die Stichpunkte hier und nicht im
// Kopf des Mitarbeiters — und deshalb sind sie in `shared/`: Das Cockpit zeigt
// sie, der Prüfstand prüft sie.
//
// ── WORTHYGIENE, UND SIE IST NICHT VERHANDELBAR ────────────────────────────
// Die Auskunft ist eine BONITÄTSAUSKUNFT. Kein Rat, keine Beratung, keine
// Empfehlung, keine Bewertung. Wer im Gespräch „wir beraten Sie" oder „wir
// verbessern Ihren Score" sagt, verspricht eine Leistung, die wir nicht
// erbringen — und begibt sich in einen Bereich, der erlaubnispflichtig ist.
//
// Erlaubt: „Auskunft", „Übersicht", „Handlungsplan", „Sie sehen".
// Verboten: „Beratung", „wir beraten", „Empfehlung", „wir verbessern",
//           „Garantie", „sicher", „auf jeden Fall".
//
// Die Liste unten wird vom Prüfstand gegen den Text jedes Schritts geprüft.
// Ein Wort, das man nicht sagen soll, gehört in eine Prüfung — nicht in eine
// Schulung, die man vergisst.
//
// ── DER PREIS DER AUSKUNFT (24.09.2026, E-240) ─────────────────────────────
// Hier stand „74 € einmalig" als fester Text. Seit E-240 hat die Auskunft zwei
// Preise (einzeln 149 €, mit laufendem Paket 74 €) — im Startgespräch sitzt
// immer ein zahlender Paketkunde, also gilt der Kundenpreis. Beide Zahlen kommen
// aus shared/fiaon-auskunft.ts; Titel und Zweck stehen auch öffentlich
// (/plattform-konzept) und in Maras Wissen (shared/fiaon-wissen.ts).
//
// ── „ENTHALTEN" ODER MIT PREIS — WIE IN DER AKTE (09.12.2026, E-472) ──────
// Vorher sagten Zweck und Abo-Klarheit fest: „Die Bonitätsauskunft ist …
// nicht im Paket enthalten." Seit E-365 (14.10.2026) ist die FIAON-
// Bonitätsauswertung für neue Paketkunden enthalten, und der Leitfaden
// „Startgespräch" (Fassung 3.1) sagt: „enthalten", wenn die Akte „enthalten"
// zeigt — sonst der Kundenpreis, einmalig, kein Abo.
// Die Akte entscheidet über auskunftFuerAkte() (server/lib/fiaon-dokumente.ts)
// → auskunftStand(): Stufe „inklusive" = bezahltes Privatpaket, nicht wirksam
// gekündigt, der Kartenlink wartet auf die Bonität, die Auswertung ist noch
// nicht geliefert (BONITAET_INKLUSIVE_SQL in server/lib/fiaon-konto-karte.ts).
// Nachher: AGENDA (Academy, Wissen, /plattform-konzept, /demo) trägt beide
// Fälle als Regie. Das Cockpit bekommt GENAU DIESEN Akte-Stand vom Server
// (GET /agent/onboarding/person/:id/lage → auswertung) und zeigt mit
// agendaFuer() nur den Satz, der für diesen Kunden stimmt.
// ═══════════════════════════════════════════════════════════════════════════
import { AUSKUNFT_PREISE_CENTS, euroText } from "./fiaon-auskunft";

const AUSKUNFT_KUNDENPREIS = euroText(AUSKUNFT_PREISE_CENTS.privat.mitAbo);
const AUSKUNFT_EINZELPREIS = euroText(AUSKUNFT_PREISE_CENTS.privat.einzeln);

// ── DIE SÄTZE ZUR BONITÄTSAUSWERTUNG (09.12.2026, E-472) ────────────────────
// Wortlaut aus dem Leitfaden „Startgespräch" (Fassung 3.1, Schritt 5 und
// „Kostet das noch etwas extra?"). Als Konstanten, weil agendaFuer() genau diese
// Stichpunkte je Akte-Stand austauscht.
const BONITAET_WAS = "Was er bekommt: „Aus Ihren Unterlagen entwickeln wir Ihre FIAON-Bonitätsauswertung: "
  + "Ihre Bonität so, wie eine Bank sie sieht — jede Ausgabe im Detail, mit Ampel, Finanzwert und Plan.“";
const BONITAET_NEUTRAL = "Neutral: „Wir fragen dafür bei keiner Auskunftei an, es entsteht kein Eintrag.“ "
  + "Fragt er nach der kostenlosen Datenkopie: „Ja, die gibt es kostenlos bei der Auskunftei — legen Sie sie gern dazu, wir beziehen sie mit ein.“";
const BONITAET_PREIS_BEIDE = "Zeigt die Akte „Im Paket enthalten“ (der Normalfall bei neuen Paketkunden): „Sie ist in Ihrem Paket enthalten.“ "
  + `Zeigt sie einen Preis: „Mit Ihrem Paket kostet sie ${AUSKUNFT_KUNDENPREIS} einmalig, kein Abo.“ (einzeln ${AUSKUNFT_EINZELPREIS}) — `
  + "will er sie, in der Akte „Bonitätsauswertung anbieten“; die Zahlungsdaten mit seinem Verwendungszweck kommen nach seiner Bestätigung.";
const ABO_KOSTEN_BEIDE = "Kostet noch etwas extra? Zeigt die Akte „Im Paket enthalten“: „Ihre Bonitätsauswertung ist in Ihrem Paket enthalten.“ "
  + `Zeigt sie einen Preis, sagst du ihn hier offen dazu: „Die Bonitätsauswertung ist davon getrennt: mit Paket ${AUSKUNFT_KUNDENPREIS} einmalig, kein Abo.“ `
  + "Will er sie nicht, ändert das nichts an seinem Paket.";
const RATEN_IM_BEREICH = "Ihre Monatsraten sehen Sie jederzeit in Ihrem Kundenbereich unter ‚Abo & Zahlungen‘.";

export interface AgendaSchritt {
  /** Stabiler Schlüssel — er landet in `fiaon_termine.agenda_stand`. */
  key: string;
  /** Die Überschrift, die der Mitarbeiter sieht. */
  titel: string;
  /** Ein Satz: worum es in diesem Schritt geht. */
  zweck: string;
  /**
   * Zwei bis drei Stichpunkte ZUM VORLESEN bzw. Vorzeigen. Bewusst kurz:
   * Wer einen Absatz vorliest, klingt vorgelesen.
   */
  punkte: string[];
  /** Braucht dieser Schritt zwingend eine Notiz? */
  notizPflicht?: boolean;
  /** Was in die Notiz gehört — als Platzhalter im Feld. */
  notizFrage?: string;
}

export const AGENDA: AgendaSchritt[] = [
  {
    key: "begruessung",
    titel: "Begrüßung & Erwartung klären",
    zweck: "Der Kunde soll wissen, wer anruft, wie lange es dauert und was danach passiert.",
    punkte: [
      "Name, FIAON, und: „Ich habe fünfzehn Minuten für Sie eingeplant.“",
      // 09.12.2026 (E-472): „Kundenbereich“ statt „Konto“ — wie im Leitfaden; in Österreich und der Schweiz fällt kein Wort zu Konto.
      "„Danach wissen Sie genau, wie es weitergeht, und Ihr Kundenbereich ist vollständig nutzbar.“",
      "Fragen: Was erwarten Sie von uns? Was ist Ihr Ziel?",
    ],
    notizPflicht: true,
    notizFrage: "Was ist das Ziel des Kunden, in seinen Worten?",
  },
  {
    key: "tour",
    titel: "Plattform-Tour — was er wo findet",
    zweck: "Einmal gemeinsam durchklicken. Wer den Weg einmal gegangen ist, findet ihn wieder.",
    punkte: [
      "Übersicht: sein Stand auf einen Blick. Fahrplan: die Schritte. Unterlagen: was fehlt.",
      "„Mein Konto“: Adresse und Telefonnummer kann er selbst ändern — bitte tun, wenn sich was ändert.",
      "Hilfe-Bereich zeigen: dort steht, wie er uns erreicht.",
    ],
  },
  {
    key: "fahrplan",
    titel: "Fahrplan erklärt",
    zweck: "Der Fahrplan ist der Grund für dieses Gespräch. Er wird erklärt, nicht vorgelesen.",
    punkte: [
      "Die Schritte in der Reihenfolge, in der sie für IHN kommen — nicht die allgemeine Liste.",
      "Was er selbst tun muss, und was wir tun. Wo er wartet, und auf wen.",
      "Zeiten nur mit „in der Regel“ — nichts zusagen, was von Dritten abhängt.",
    ],
    notizPflicht: true,
    notizFrage: "Bei welchem Schritt steht der Kunde, und was ist sein nächster?",
  },
  {
    key: "unterlagen",
    titel: "Unterlagen: was fehlt, wie hochladen",
    zweck: "Fehlende Unterlagen sind der häufigste Grund, warum es nicht weitergeht.",
    punkte: [
      "Konkret sagen, WAS fehlt — nicht „Ihre Unterlagen“, sondern „Kontoauszug der letzten drei Monate“.",
      "Den Upload-Weg zeigen: Unterlagen → hochladen. Handy-Foto reicht, wenn alles lesbar ist.",
      "Bank-Anleitung erwähnen: dort steht, wie er den Auszug bei SEINER Bank herunterlädt.",
    ],
  },
  {
    key: "bonitaet",
    // 09.12.2026 (E-472): Vorher „Bonitätsauskunft erklärt (74 € Kundenpreis)“ und „Sie ist nicht im Paket enthalten“ —
    // nachher wie im Leitfaden (Schritt 5 „Die Bonitätsauswertung“). Der Zweck steht auch öffentlich und im Wissen des
    // Assistenten; er sagt dasselbe wie die englische Fassung (client/src/i18n/plattform-konzept.ts).
    titel: "Bonitätsauswertung erklärt",
    zweck: "Kein Rat, sondern eine Auswertung: die Bonität aus Sicht einer Bank, aus den eigenen Kontoauszügen. Für neue Paketkunden ist sie im Paket enthalten — der Kunde weiß, was er hochlädt.",
    punkte: [BONITAET_WAS, BONITAET_NEUTRAL, BONITAET_PREIS_BEIDE],
    notizFrage: "Was hat der Kunde zur Bonitätsauswertung gesagt? Bei Preis: Wollte er sie — wenn nein, warum nicht?",
  },
  // ═════════════════════════════════════════════════════════════════════
  // ABO-KLARHEIT — DER PFLICHTSCHRITT (18.08.2026)
  //
  // ── DER AUFTRAG DES BETREIBERS ──────────────────────────────────────
  // „Ein Pflichtpunkt: Der Kunde bestätigt, dass er versteht, dass es ein
  // laufendes Abo ist, wie es kündbar ist, und dass die Bonitätsauskunft
  // einmalig extra kostet."
  //
  // ── WARUM ER VOR DEM ABSCHLUSS STEHT UND NICHT DANACH ───────────────
  // Nach dem Abschluss („Ihr Konto ist freigeschaltet") ist der Kunde
  // gedanklich fertig. Wer DANN noch über Zahlungspflichten spricht, klingt,
  // als hätte er etwas zurückgehalten. Vor dem Abschluss ist es Teil der
  // Aufklärung; danach wäre es ein Nachtrag.
  //
  // ── WARUM DAS DER TEUERSTE MISSVERSTAND IST ─────────────────────────
  // Jede Rückbuchung, jede Beschwerde und jeder Inkassofall dieses Hauses
  // beginnt mit demselben Satz: „Ich dachte, das war einmalig." Fünfzehn
  // Sekunden im Startgespräch verhindern Monate Auseinandersetzung. Deshalb
  // ist dieser Schritt nicht nur Pflicht, er verlangt auch eine NOTIZ — der
  // Mitarbeiter muss festhalten, dass der Kunde es bestätigt hat.
  // ═════════════════════════════════════════════════════════════════════
  {
    key: "abo_klarheit",
    titel: "Abo-Klarheit — laufende Kosten bestätigen",
    zweck: "Der häufigste Streitfall beginnt mit „Ich dachte, das war einmalig\u201c. "
      + "Dieser Schritt räumt ihn aus, bevor er entsteht.",
    punkte: [
      "„Ihr Paket ist ein laufendes Abo: Der Betrag ist jeden Monat fällig, nicht einmalig — "
        + "Sie überweisen ihn mit dem Verwendungszweck aus der Zahlungsmail.“ "
        + "Den Betrag NENNEN und das Datum der nächsten Fälligkeit.",
      "„Die Laufzeit beträgt zwölf Monate; danach monatlich kündbar — schriftlich per E-Mail, formlos, "
        + "kein Grund nötig.“ Die Laufzeit nennen, nicht beschönigen.",
      // 09.12.2026 (E-472): Vorher „Die Bonitätsauskunft ist davon getrennt und nicht im Paket enthalten: mit Paket 74 €
      // EINMALIG“ — für jeden Kunden. Seit E-365 stimmt das nur, wenn die Akte einen Preis zeigt. Nachher: „Im Paket
      // enthalten“ → nichts kommt dazu; Preis → er wird HIER offen genannt (der Auftrag vom 18.08. bleibt erfüllt).
      ABO_KOSTEN_BEIDE,
      "Rückfragen: „Ist das so für Sie in Ordnung?“ — die Antwort in die Notiz.",
    ],
    notizPflicht: true,
    notizFrage: "Hat der Kunde die laufenden Kosten und den Kündigungsweg bestätigt? Wörtlich, was er gesagt hat.",
  },
  // ═════════════════════════════════════════════════════════════════════
  // ANSPRÜCHE PRÜFEN — DER SCHRITT MIT DEM ERGEBNIS (06.09.2026, Scheibe 7)
  //
  // ── WARUM ER DAZUKOMMT ──────────────────────────────────────────────
  // Lücken-Audit 06.09.2026: 393 von 521 zahlenden Kunden hängen an
  // Schritt 3, dem Startgespräch. Das Gespräch endete bis dahin ohne
  // etwas, das man in die Hand nehmen kann — den Anspruchs-Check gab es
  // nur im Kundenbereich, nicht im Cockpit. Der Kunde legte auf und hatte
  // ein nettes Gespräch gehabt. Danach nichts.
  //
  // ── WAS DIESER SCHRITT ANDERS MACHT ─────────────────────────────────
  // Danach steht in der Akte UND in seinem Bereich DIESELBE Liste mit
  // denselben Beträgen — gerechnet aus denselben zehn Antworten, mit
  // derselben Funktion (shared/fiaon-ansprueche.ts). Nicht zwei Listen,
  // die auseinanderlaufen: eine.
  //
  // ── KEINE PFLICHTNOTIZ, ABER EINE PFLICHT ───────────────────────────
  // Das Ergebnis dieses Schritts sind Daten, keine Prosa: Der Schritt gilt
  // als erledigt, wenn ALLE Fragen beantwortet sind (die Zahl steht in
  // shared/fiaon-ansprueche.ts, nicht hier) — das hakt
  // das Cockpit selbst ab. Eine Notiz obendrauf ist freiwillig; erzwungen
  // wird, was zählt.
  //
  // ── DIE SPRACHREGEL IST BINDEND ─────────────────────────────────────
  // „Das können Sie beantragen. Über den Betrag entscheidet die Stelle.“
  // Nie „Ihnen stehen zu“, nie ein Betrag ohne die Stelle dahinter. Wer
  // hier eine Zusage macht, macht sie über fremdes Geld.
  // 09.12.2026 (E-472): Vorher → Nachher. Justins Regel vom 01.12.2026 (keine
  // Angst-Sätze wie „… entscheidet“) und der Leitfaden „Startgespräch“
  // (Fassung 3.1, Schritt 7) lösen den zweiten Satz ab: „Am Ende steht in Ihrem
  // Kundenbereich, was Sie beantragen können — bei manchen Punkten schon mit
  // Betrag.“ Weiter gilt: nie „Ihnen stehen zu“, kein Betrag als Zusage.
  //
  // ── WARUM ER AM ENDE STEHT UND NICHT IN DER MITTE ───────────────────
  // Der Check braucht die zehn ehrlichsten Antworten des Gesprächs —
  // Pfändung, Einkommen, Leistungsbezug. Die gibt niemand in Minute zwei.
  // Nach der Abo-Klarheit und der Verabredung ist das Vertrauen da; hier
  // kostet die Frage nach der Pfändung nichts mehr.
  // ═════════════════════════════════════════════════════════════════════
  {
    key: "ansprueche",
    // 09.09.2026 (E-168, Team-Feedback Punkt 8): „Das Gespräch sollte nicht wie ein Bewerbungs-
    // oder Verhörgespräch wirken." Die Angaben trägt der Kunde selbst in seinem Bereich ein
    // (Selbstauskunft, vor dem Startgespräch); hier wird nur geklärt, ob sie vorliegen.
    titel: "Selbstauskunft",
    // ── WARUM DIESER ZWECK-SATZ NEUTRAL IST ─────────────────────────────
    // `zweck` bleibt nicht intern: client/src/pages/site/plattform-konzept.tsx
    // rendert Titel und Zweck jedes Agenda-Schritts ÖFFENTLICH (/plattform-konzept
    // und /en/how-the-platform-works), und shared/fiaon-wissen.ts gibt dieselbe
    // Zeile dem Kunden-Assistenten. Ein Satz in Mitarbeitersicht („in seiner
    // Akte“) stünde dort als achter Punkt zwischen sieben neutralen — und eine
    // zugesagte „Liste mit Beträgen“ wäre eine Zusage über fremdes Geld: Die
    // Liste kann leer sein, das Cockpit hat dafür einen eigenen Leerzustand.
    // Die Anweisungen an den Mitarbeiter stehen in `punkte`; die liest keine
    // öffentliche Seite.
    zweck: "Der Kunde trägt seine Angaben zu Konto, Einkommen und Verträgen selbst in seinem Bereich ein — daraus entsteht dieselbe Liste dessen, was sich beantragen lässt.",
    punkte: [
      "Nichts abfragen. Die Selbstauskunft füllt der Kunde selbst in seinem Bereich aus (Startseite → „Selbstauskunft“) — in Ruhe, nicht am Telefon.",
      "Liegt sie vor, siehst du die Antworten unten. Kurz bestätigen, nicht vorlesen. Fehlt sie, sag ihm, dass sie in seinem Bereich auf ihn wartet und wofür sie gut ist.",
      "Fragt er, was dabei herauskommt: „Am Ende steht in Ihrem Kundenbereich, was Sie beantragen können — bei manchen Punkten schon mit Betrag.“",
    ],
    notizPflicht: false,
    notizFrage: "Liegt die Selbstauskunft vor, oder macht der Kunde sie nach dem Gespräch?",
  },
  // 07.09.2026 (TFO-Prüfung Scheibe 7): „Ansprüche prüfen“ steht VOR dem Abschluss —
  // die Agenda endet mit dem Abschluss (Prüfstand pruef-onboarding-pflicht), und ein
  // Gespräch, das nach dem Abschied noch zehn Fragen stellt, gibt es nicht.
  {
    key: "abschluss",
    titel: "Nächste Schritte & Erreichbarkeit",
    zweck: "Das Gespräch endet mit einer Verabredung, nicht mit einem Gruß.",
    punkte: [
      "Zusammenfassen: „Sie machen X, wir machen Y, wir hören voneinander am Z.“",
      "Wie er uns erreicht — und dass er sich melden soll, bevor etwas hakt.",
      // 09.12.2026 (E-472): Wortlaut des Leitfadens — „Kundenbereich“, nie „Konto“ (Österreich/Schweiz: kein Wort zu Konto).
      "„Ihr Kundenbereich ist ab jetzt vollständig freigeschaltet — herzlich willkommen!“",
    ],
    notizPflicht: true,
    notizFrage: "Was wurde konkret verabredet?",
  },
];

/**
 * Wörter, die in diesen Texten NICHT vorkommen dürfen.
 *
 * Der Prüfstand geht damit über jeden Schritt. Eine Regel, die nur in einer
 * Schulung steht, gilt bis zur ersten Vertretung.
 */
export const VERBOTENE_WORTE = [
  "beraten", "beratung", "empfehlung", "empfehlen",
  "garantie", "garantiert", "sicher zu", "auf jeden fall",
  "score verbessern", "verbessern ihren", "bonitätsberatung",
] as const;

/** Prüft einen Text auf Worthygiene. Gibt die gefundenen Verstöße zurück. */
export function worthygiene(text: string): string[] {
  const t = text.toLowerCase();
  return VERBOTENE_WORTE.filter((w) => t.includes(w));
}

/** Der Schlüssel-Satz aller Schritte — für die Fortschrittsrechnung. */
export const AGENDA_KEYS = AGENDA.map((a) => a.key);

/** Wie viele Schritte müssen abgehakt sein, damit ein Gespräch „geführt" ist? */
export const AGENDA_PFLICHT = AGENDA.filter((a) => a.notizPflicht).map((a) => a.key);

export interface AgendaStand {
  /** Abgehakte Schritte. */
  erledigt: string[];
  /** Notizen je Schritt. */
  notizen: Record<string, string>;
}

/** Der Fortschritt in Prozent — an einer Stelle gerechnet. */
export function fortschritt(stand: AgendaStand): number {
  if (AGENDA_KEYS.length === 0) return 0;
  const getan = AGENDA_KEYS.filter((k) => stand.erledigt.includes(k)).length;
  return Math.round((getan / AGENDA_KEYS.length) * 100);
}

/**
 * Darf abgeschlossen werden?
 *
 * Die Pflichtschritte brauchen eine Notiz von mindestens zehn Zeichen. Ein
 * Gespräch, von dem nichts festgehalten ist, hat für den nächsten Menschen am
 * Telefon nicht stattgefunden.
 */
export function darfAbschliessen(stand: AgendaStand): { ok: boolean; fehlt: string[] } {
  const fehlt: string[] = [];
  for (const key of AGENDA_PFLICHT) {
    if (!stand.erledigt.includes(key)) {
      fehlt.push(AGENDA.find((a) => a.key === key)?.titel ?? key);
      continue;
    }
    if ((stand.notizen[key] ?? "").trim().length < 10) {
      fehlt.push(`${AGENDA.find((a) => a.key === key)?.titel ?? key} (Notiz fehlt)`);
    }
  }
  return { ok: fehlt.length === 0, fehlt };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE AGENDA FÜR DIESEN KUNDEN — „enthalten“ oder mit Preis, wie in der Akte
// (09.12.2026, E-472)
//
// Das Cockpit bekommt den Auskunft-Stand der Akte vom Server (auskunftFuerAkte
// → GET /agent/onboarding/person/:id/lage, Feld `auswertung`) und tauscht die
// zwei Stichpunkte, die beide Fälle tragen, gegen den einen, der für diesen
// Kunden stimmt. Titel, Schlüssel und Pflichten bleiben gleich — Haken,
// Notizen und Protokoll hängen am Schlüssel. Ohne Stand (Laden, Störung)
// bleibt die Agenda, wie sie ist: beide Fälle als Regie.
// ═══════════════════════════════════════════════════════════════════════════

/** Der Stand der Bonitätsauswertung, wie ihn die Akte zeigt (Teil von AuskunftAkte, shared/fiaon-auskunft-akte.ts). */
export interface AgendaAuswertung {
  stufe: "bezahlt" | "auswertung" | "inklusive" | "offen" | "dokument" | "nichts";
  /** Der Preis für genau diesen Menschen (auskunftPreis), z. B. „74 €“. */
  preisText?: string | null;
  /** Läuft ein Paket? Dann gilt der Kundenpreis. */
  mitAbo?: boolean;
  /** Die offene Bestellung: Betrag und ob er die Zahlung schon gemeldet hat. */
  offen?: { betragText: string; gemeldet: boolean } | null;
  /** Darf sie angeboten werden? false = Werbesperre oder in den letzten drei Tagen schon angeboten. */
  angebot?: boolean;
}

function auswertungTexte(a: AgendaAuswertung): { zweck: string; punkt: string; abo: string } | null {
  const einzeln = a.mitAbo === false;
  const preis = a.preisText || (einzeln ? AUSKUNFT_EINZELPREIS : AUSKUNFT_KUNDENPREIS);
  switch (a.stufe) {
    case "inklusive": return {
      zweck: "Laut Akte im Paket enthalten. Nichts verkaufen — erklären, was sie ihm bringt, und die Unterlagen anstoßen.",
      punkt: "„Sie ist in Ihrem Paket enthalten.“ Kein Preis, kein Kauflink — sie entsteht aus seinen Unterlagen (Schritt 4).",
      abo: `Kostet noch etwas extra? „Ihre Bonitätsauswertung ist in Ihrem Paket enthalten. ${RATEN_IM_BEREICH}“`,
    };
    case "auswertung": return {
      zweck: "Laut Akte liegt seine Bonitätsauswertung schon vor. Nichts anbieten — zeigen, wo er sie findet.",
      punkt: "„Ihre Bonitätsauswertung liegt schon in Ihrem Kundenbereich für Sie bereit.“ Kein Preis, kein Kauflink.",
      abo: `Kostet noch etwas extra? „Für Ihre Bonitätsauswertung kommt nichts dazu — sie liegt Ihnen schon vor. ${RATEN_IM_BEREICH}“`,
    };
    case "bezahlt": return {
      zweck: "Laut Akte schon bezahlt. Nichts verkaufen — sie entsteht, sobald Ausweis und Kontoauszüge da sind.",
      punkt: "„Ihre Bonitätsauswertung ist schon bezahlt — sobald Ihre Unterlagen da sind, entwickeln wir sie.“ Kein zweiter Kauflink.",
      abo: `Kostet noch etwas extra? „Ihre Bonitätsauswertung ist schon bezahlt, dafür kommt nichts dazu. ${RATEN_IM_BEREICH}“`,
    };
    case "offen": {
      const betrag = a.offen?.betragText || preis;
      if (a.offen?.gemeldet) return {
        zweck: `Laut Akte bestellt; seine Zahlung (${betrag}) ist gemeldet und wird geprüft. Nichts neu anbieten.`,
        punkt: "„Ihre Zahlung für die Bonitätsauswertung ist bei uns gemeldet — sobald sie zugeordnet ist, geht es los.“ Keine zweite Bestellung.",
        abo: `Kostet noch etwas extra? „Für Ihre Bonitätsauswertung ist Ihre Zahlung schon gemeldet, darüber hinaus kommt nichts dazu. ${RATEN_IM_BEREICH}“`,
      };
      return {
        zweck: `Laut Akte bestellt, die Zahlung ist offen (${betrag}). Keine zweite Bestellung.`,
        punkt: `„Ihre Bestellung der Bonitätsauswertung liegt bei uns: ${betrag} einmalig, kein Abo.“ Den Zahlungslink schickst du in der Akte erneut („Zahlungslink senden“) — er überweist mit seinem Verwendungszweck.`,
        abo: `Kostet noch etwas extra? „Ihre Bonitätsauswertung ist davon getrennt: ${betrag} einmalig, kein Abo — Ihre Bestellung liegt schon bei uns.“`,
      };
    }
    case "dokument":
    case "nichts": {
      const kosten = `${einzeln ? "" : "mit Paket "}${preis} einmalig, kein Abo`;
      const satz = einzeln ? `„Sie kostet ${preis} einmalig, kein Abo.“` : `„Mit Ihrem Paket kostet sie ${preis} einmalig, kein Abo.“`;
      const ohneAngebot = a.angebot === false;
      const preisZeile = `${preis} ${einzeln ? "einzeln" : "mit Paket"}, einmalig, kein Abo`;
      return {
        zweck: ohneAngebot
          ? `Laut Akte mit Preis: ${preisZeile} — und gerade kein Angebot. Erklären, was sie ihm bringt; den Preis nur nennen, wenn er fragt.`
          : `Laut Akte mit Preis: ${preisZeile}. Erklären, was sie ihm bringt, und sie ihm anbieten.`,
        punkt: ohneAngebot
          ? `Fragt er nach dem Preis: ${satz} Von dir aus kein Angebot — so steht es in der Akte.`
          : `${satz} Will er sie: in der Akte „Bonitätsauswertung anbieten“ — er bekommt eine E-Mail zum Bestätigen mit Kauflink, die Zahlungsdaten mit seinem Verwendungszweck danach.`,
        abo: `Kostet noch etwas extra? Hier sagst du es offen dazu: „Die Bonitätsauswertung ist davon getrennt: ${kosten}.“ Will er sie nicht, ändert das nichts an seinem Paket.`,
      };
    }
    default: return null;
  }
}

/**
 * Die Agenda für DIESEN Kunden: Bonitäts-Schritt und Abo-Klarheit nach dem Stand der Akte (E-472, Leitfaden
 * „Startgespräch“ 3.1). Rein. Ohne bekannten Stand die Agenda, wie sie ist (beide Fälle als Regie).
 */
export function agendaFuer(a: AgendaAuswertung | null | undefined): AgendaSchritt[] {
  const t = a ? auswertungTexte(a) : null;
  if (!t) return AGENDA;
  return AGENDA.map((s) => {
    if (s.key === "bonitaet") return { ...s, zweck: t.zweck, punkte: s.punkte.map((p) => (p === BONITAET_PREIS_BEIDE ? t.punkt : p)) };
    if (s.key === "abo_klarheit") return { ...s, punkte: s.punkte.map((p) => (p === ABO_KOSTEN_BEIDE ? t.abo : p)) };
    return s;
  });
}

/** Die Zeile „Bonitätsauswertung“ in den Kundendaten des Cockpits — derselbe Stand wie die Karte in der Akte, kurz. */
export function auswertungKurz(a: AgendaAuswertung | null | undefined): string | null {
  if (!a) return null;
  const preis = a.preisText || (a.mitAbo === false ? AUSKUNFT_EINZELPREIS : AUSKUNFT_KUNDENPREIS);
  switch (a.stufe) {
    case "inklusive": return "im Paket enthalten";
    case "auswertung": return "liegt beim Kunden";
    case "bezahlt": return "bezahlt — entsteht aus seinen Unterlagen";
    case "offen": return a.offen?.gemeldet
      ? `Zahlung gemeldet (${a.offen.betragText}) — wird geprüft`
      : `bestellt, Zahlung offen (${a.offen?.betragText || preis})`;
    case "dokument":
    case "nichts": return `${preis} ${a.mitAbo === false ? "einzeln" : "mit Paket"} — nicht bestellt${a.angebot === false ? ", gerade kein Angebot" : ""}`;
    default: return null;
  }
}
