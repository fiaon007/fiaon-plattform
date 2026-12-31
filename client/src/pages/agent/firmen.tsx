// ═══════════════════════════════════════════════════════════════════════════
// /agent/firmen — DAS FIRMENKUNDEN-COCKPIT (02.09.2026, Justins Nachtauftrag)
//
// Gebaut aus Nikitas Perspektive: 50 Anrufe am Tag schaffen nur, wenn
// zwischen zwei Anrufen NICHTS im Weg steht. Deshalb:
//   · Links die Tagesliste (fällige Wiedervorlagen zuerst), ein Klick öffnet
//     die Firma rechts — mit großer Telefonnummer (tel:-Link), Website,
//     Verlauf und SIEBEN Ergebnis-Knöpfen, die alles in einem Klick
//     festhalten (Status, Wiedervorlage, Zähler).
//   · Der Tagesring zählt live auf das 50er-Ziel.
//   · Der Leitfaden klappt direkt neben dem Gespräch auf: Öffner, drei
//     Schmerzpunkte, Einwände mit Antworten, die Abschlussfrage. EHRLICH:
//     keine Exklusiv-Behauptungen, keine Garantien — die Karte der
//     Seriosität ist im B2B das stärkste Argument.
//   · Nach dem Gespräch: Info-Mail (ein Klick, vom Haus, mit dem Namen des
//     Anrufers) und der Antragslink zum Kopieren.
//   · Nachschub: Listen einfach einkleben (Import versteht CSV/Tab/Excel-
//     Kopien und überspringt Doppelte).
//
// 17.09.2026 (E-188): Das Cockpit verkauft FIAON Global — vier EINMALPREISE
// statt der eingestellten Business-Abos. Der Leitfaden kommt aus
// shared/fiaon-global-vertrieb.ts (dieselbe Stelle wie Info-Mail und
// KI-Vorbereitung, durch die Wortwand geprüft), das Auswahlfeld aus
// verkaufbarePakete("global"), der Auftragslink aus shared/fiaon-global-wege.ts.
// Nichts hier sagt eine Karte, einen Rahmen, einen Zins oder eine Frist zu.
//
// 17.09.2026 (E-188) — DER EINGANG VON DER WEBSITE: Wer auf fiaon.com/business
// ein Erstgespräch zu FIAON Global bucht oder um einen Anruf bittet, steht hier
// mit der Marke „Global" ganz oben in „Jetzt dran" — mit Paketwunsch auf der
// Karte und der Buchung im Verlauf. Kalender, Startseite und der Auftrag
// springen direkt auf die Firma: /agent/firmen?firma=<id> bzw. ?person=<id>
// (der Termin hängt am Firmenkontakt, die Arbeit liegt hier).
//
// E-476 Scheibe 3 (05.11.2026, Entscheidung 1A): „Termin bei Justin eintragen“ — Daniel ruft den Lead an und trägt ihn
// im Gespräch in Justins freie Zeiten ein (Pflicht: was der Lead selbst erzählt hat + heiß/warm/kalt). Bestätigung an
// den Lead, Auftrag zu, „Termin steht“ an Justin — alles serverseitig (POST /agent/firmen/:id/justin-termin).
//
// E-476 Scheibe 5 (05.11.2026): EIN Stand je Lead. Bei einem Business-Lead zeigt die Karte oben die Stand-Leiste
// (Anfrage · Mail von Justin · Anrufe · Termin) und was jetzt dran ist. Bei „erreicht — Interesse/Termin“ sind zwei, drei
// Sätze „Was er selbst erzählt hat“ Pflicht (sie gehen in Justins „Termin steht“ und die Anruf-Karte); „Termin
// vereinbart“ gibt es nur mit einem Termin im Kalender — der Knopf öffnet dann „Termin bei Justin eintragen“.
// Kaltakquise-Firmen bleiben, wie sie waren.
//
// E-487 (09.11.2026, Justin: „ALLES … WhatsApp“): Bei einem Business-Lead steht über den Ergebnis-Knöpfen das Häkchen
// „Möchte auch per WhatsApp (am Telefon gefragt)“ mit dem Satz zum Vorlesen (GLOBAL_WA_TELEFON_SATZ). Es geht mit dem
// Ergebnis als felder.whatsapp_ja an POST /agent/firmen/:id/anruf (bzw. mit „Termin bei Justin eintragen“); der Server merkt
// das Ja (Quelle „telefon:<Name>“, Zeit, Satz), Maras Takt schickt die Begrüßung (8–20 Uhr). Nur nach „Erreicht — Interesse“
// oder „Termin vereinbart“ — Nachbesserung (Gutachten): nicht nach „macht den Antrag“ (dort schreibt Mara nicht; vorher sagte
// das Cockpit „Mara schreibt ihm“, und es kam nie etwas).
//
// E-556 (08.12.2026, Vertriebstexte auf den heutigen Stand), vorher → nachher:
//   · „Abschluss am Telefon“ (Paket wählen, Bestellung mit Katalogpreis, „EINMALPREIS“) → „Angebot gemeinsam öffnen“: die
//     Sätze aus GLOBAL_ANGEBOT_OEFFNEN. Das Angebot fordert der Kunde im Honorarrechner an (Deutschland und Schweiz, mit
//     Kapital, unter 1 Mio. US-$), am besten gemeinsam im Erstgespräch. Die Route /abschluss antwortet 410.
//   · „Auftragslink kopieren“ (je Paket) → „Honorarrechner-Link kopieren“ (honorarrechnerUrl, Pfad aus verkaufPfad()).
//   · KI-Vorbereitung: „Passendes Paket“ → „Passender Weg“ (Feld weg).
//   · Das Erstgespräch führt die Gesprächsperson (Chefbüro „Gespräche führt“): Texte sagen „wer das Erstgespräch führt“
//     statt „Justin“. Der Knopf „Termin bei Justin eintragen“ behält seinen Namen und bucht in ihre freien Zeiten.
//
// E-556 Runde 2 (08.12.2026 abends, nach der Gegenprüfung), vorher → nachher:
//   · WhatsApp (K4): Häkchen-Hinweis und Meldungen versprachen „Mara schreibt ihm (8–20 Uhr)“ bzw. „die Bestätigung kommt auch auf
//     WhatsApp“ — führt die Gesprächsperson, geht aber keine Vorlage, bis Meta die neuen …_v2 freigibt. Jetzt mit dieser Bedingung.
//   · „Termin bei Justin eintragen“: die Meldung sagt, was globalTerminBuchen wirklich tut — führt Justin, bekommt er „Termin steht“;
//     sonst bekommt die Gesprächsperson das Erstgespräch als Aufgabe mit Mail.
//   · Info-Mail (K6): die Meldung nennt die Fassung, die hinausging (Deutschland, Schweiz, Österreich, anderes Land, vorsichtig).
//
// E-556 Runde 3 (09.12.2026, nach der zweiten Gegenprüfung), vorher → nachher:
//   · Info-Mail (K2-16): die Fassung stand erst in der Meldung NACH dem Senden → jetzt klein unter dem Knopf „Info-Mail senden“,
//     bevor die Mail draußen ist (infoMailHinweis; Land der Anfrage → Vorwahl → Mail-Endung wie die Route). Bei unklarem Land dazu
//     „Land unklar — erst nach dem Wohnsitz fragen.“
//   · Österreich (K2-1): eine Firma aus Österreich ohne Anfrage und ohne erreichtes Gespräch bekommt keine Info-Mail — der Knopf
//     ist aus, darunter steht „Nach Österreich geht keine Kaltakquise-Mail.“ (die Route sperrt dasselbe mit 409).
//
// E-556 Runde 4 (09.12.2026, nach der dritten Gegenprüfung), vorher → nachher:
//   · Österreich ohne Anfrage: „keine Kaltakquise“ stand nur in der Leitfaden-Klappe und im Rundgang → jetzt AUF der Karte, über
//     der Nummer, auch ohne hinterlegte E-Mail (KALTAKQUISE_AT_KARTE).
//   · Sperre der Info-Mail nach Österreich: öffnete sich nach JEDEM „Erreicht — …“, auch „kein Interesse“ → nur noch nach seinem Ja
//     (infoMailNachJa); „Lead“ heißt hier dasselbe wie in Route und KI-Vorbereitung (Stand-Leiste oder Quelle „global“).
//   · Land: Österreich gewinnt immer (infoMailKartenLand) — sagt es die Anfrage ODER die Karte, gilt Österreich.
//   · Unklares Land: der Satz unter dem Knopf verspricht keinen Weg mehr, den es nicht gibt („… (Land unklar).“).
//
// E-578 (17.12.2026, Meeting 16.12., Justin: „bis spätestens morgen“), vorher → nachher:
//   · Vorher gab es zum Angebot nur „Honorarrechner-Link kopieren“ (der Kunde fordert selbst an; Österreich und andere Länder bei
//     Justin). Nachher legt die zuständige Person für FIAON Global (oder die Leitung) mit „Persönliches Angebot erstellen“ an der Karte
//     ein persönliches Kapital-Angebot mit Prüfvorbehalt an (Klappe ./firmen-angebot.tsx: Rahmen von/bis/vorgewählt, Bundesstaat,
//     Kontakt) und bekommt Link, „Seite öffnen“ und die Sätze für WhatsApp und Mail. Das System mailt dem Kunden nichts. Der
//     Honorarrechner-Knopf bleibt als Zweitweg, kleiner. Wer den Knopf sieht, sagt GET /agent/firmen/angebot/einstellung.
//   · Österreich (E-576, Justin 16.12.): Klienten aus Österreich wie alle — der Länder-Hinweis schickt sie nicht mehr „persönlich zu
//     Justin“, sondern zum persönlichen Angebot (der Honorarrechner selbst nimmt aus Österreich weiter nur eine Anfrage an).
//
// E-567 (09.12.2026, das neue Office: „nichts mehr Blaues … hochwertigstes Design … jeder Knopf, jedes Eingabefeld … Scrollfehler“),
// vorher → nachher:
//   · Dunkle Bühne mit Blau-Verläufen (dunkel(true), titel("Firmenkunden")) → neues Office (useNeueSeite("Firmen")): Seitenkopf
//     „Firmen“, vier Kacheln mit je EINER dünnen Zahl (C), darunter der Arbeitsplatz (B): links die Liste ODER der Leitfaden
//     (Schalter „Liste | Leitfaden“ — der Leitfaden steht jetzt NEBEN der Karte), rechts die Anruf-Karte in festen Abschnitten.
//     Stil: client/src/styles/office-raum-firmen.css (Präfix .r-firmen-). office-firmen.css ist nicht mehr eingebunden.
//   · EINE Meldungszeile ganz oben (6 s, jede neue Meldung löschte auch die nächste) → Rückmeldung an der Stelle des Klicks
//     (.on-gut / .on-fehlertext, bleibt stehen, bis du sie schließt, eine neue kommt oder die Firma wechselt) UND kurz als Meldung
//     im Bild (useMeldung).
//     Fehler an einem Feld springen dorthin und nehmen es in den Fokus (zeigeFehler, aria-invalid).
//   · „Termin bei Justin eintragen“ und „Liste einkleben“ (jetzt „Firmen einfügen“) als Fenster (Dialog, an <body>): Esc schließt,
//     der Fokus kehrt zurück; „Termin vereinbart“ ohne Termin öffnet das Fenster direkt — kein Suchen weiter unten.
//   · Behoben: ein gewählter Rückruf wanderte zur nächsten Firma; „Info-Mail senden“ leerte still Notiz, Häkchen und Klappen;
//     ohne Netz hingen Knöpfe auf „…“; späte Antworten überschrieben eine inzwischen andere Firma; der Sprung ?firma/?person wirkte
//     nur beim ersten Laden; die Liste hatte keinen Lade- und keinen Fehlerzustand; am Handy blieb die Karte unsichtbar unter der Liste.
//   · Nie automatisch eine Firma öffnen (das Öffnen zählt im Lead-Takt als „reagiert“) — nach dem Ergebnis „Nächste Firma ›“ nur auf Klick.
//   · Feinschliff: Fehler im Termin-Fenster verschwinden, sobald das Feld stimmt; bei heiß/warm/kalt oder Uhrzeit bekommt die erste
//     Wahl den Fokus; der Hinweis „Termin vereinbart gibt es nur mit Termin“ steht ruhig (i) statt mit grünem Haken; schließt du eine
//     Rückmeldung, geht der Fokus zum Feld bzw. zum Knopf zurück, der sie ausgelöst hat; am Handy beginnt die Karte oben (es rollt
//     #root, nicht window) und der Fokus steht auf ihrem Kopf; ein Rückruf an einem anderen Tag steht in der Liste zweizeilig.
//
// E-567 Prüfrunde 1 (10.12.2026, drei Prüfer), vorher → nachher:
//   · Rundgang: zeigte ins Leere, wenn links der Leitfaden stand, am Handy die Karte offen war oder nach „Zur Liste“ → startet er,
//     zeigt der Raum Liste, Suche und Ring; am Handy steht unter der Liste immer die Anleitung (die Ziele „Karte“, „Ergebnis“, „Termin“).
//   · Rückmeldungen lagen unter den Meldungen bzw. unter Telefon- und Rundgang-Knopf → mehr Abstand zum Rand (scroll-margin) und nach
//     dem Neuladen der Karte noch einmal ins Bild. Was ein Klick aufklappt (Angebot, Rückruf, Felder, KI-Vorbereitung), kommt ins Bild.
//   · Rechner: der Kopf der Karte rutschte am Seitenende über den Rand, ihr unterer Teil lag unter dem Rand → die Karte steht ganz im Bild.
//   · „Fällige Rückrufe“ (ganzes Team) führte auf „Jetzt dran“ (nur deine) → auf „Alle“, fällige zuerst; ein leeres „Jetzt dran“ sagt,
//     wo die Rückrufe des Teams liegen. Import ohne neue Firma ist ein ruhiger Hinweis (i) statt grüner Haken.
//   · Sprung ?firma=/?person= auf die schon offene Firma leerte die Notiz → nur frisch holen; späte Antworten verlieren gegen einen Klick.
//   · Fenster „Firmen einfügen“/„Erstgespräch eintragen“ während des Speicherns geschlossen → der Fehler steht an der Liste bzw. am Knopf.
//
// Abgleich mit main (19.12.2026, E-567 × E-578/E-579/E-580/E-597): Knopf „Persönliches Angebot erstellen“ samt Klappe
// (FirmenAngebot), Kopf der Akte (AkteKopf, nach jedem Laden frisch, beim Wechsel geleert), Leiste „Nicht mehr kontaktieren“
// (KontaktSperreLeiste) und Marke „gesperrt“ in der Liste, der WhatsApp-Satz nach „Nicht erreicht“ und das Wort „Prüfungsseite“
// stehen jetzt im neuen Office-Aufbau.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useSearch } from "wouter";
import { ArrowRight, ArrowUpRight, BookOpen, ChevronLeft, Copy, Mail, Phone, Search, Sparkles, Upload } from "lucide-react";
import { AgentShell } from "./shared";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Dialog, Leer, Zahl, zeigeFehler, zeigeOben, istHandy, ohneBewegung } from "./office-neu/bausteine";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import { globalLeitfaden, GLOBAL_ANGEBOT_OEFFNEN, honorarrechnerUrl, infoMailKartenLand, infoMailNachJa, kaltakquiseAtHinweis, KALTAKQUISE_AT_KARTE, atQuelleDerKarte, karteSelbstGemeldet, INFO_MAIL_FASSUNG_WORT, infoMailHinweis, INFO_MAIL_AT_KALT, type InfoMailFassung } from "@shared/fiaon-global-vertrieb";
import type { SatzLand } from "@shared/fiaon-global-saetze";
import { ERZAEHLT_FELDER, EINSCHAETZUNGEN, EINSCHAETZUNG_WORT, ERZAEHLT_MIN } from "@shared/fiaon-lead-weg";
import { PFLICHT_NOTIZ_ERGEBNISSE, RUECKRUF_ERGEBNISSE, RUECKRUF_ZEITEN, rueckrufTage } from "@shared/fiaon-lead-takt";
import { firmaBrauchbar } from "@shared/fiaon-global-lead";
import { GLOBAL_WA_TELEFON_SATZ, TELEFON_JA_ERGEBNISSE } from "@shared/fiaon-whatsapp-erlaubnis";
import { zweiterName } from "@shared/fiaon-firmen-suche";
import { FirmenAngebot, FirmenPruefStand, type AngebotEinstellung } from "./firmen-angebot";
import { AkteKopf } from "@/components/agent/AkteKopf";
import type { AkteKopf as AkteKopfDaten } from "@shared/fiaon-angebotsliste";
// E-580: „Nicht mehr kontaktieren“ mit Grund (Leiste an der Karte, Marke in der Liste).
import { KontaktSperreLeiste } from "@/components/agent/KontaktSperre";
import { KONTAKT_SPERRE_WORTE } from "@shared/fiaon-kontakt-sperre";
import "@/styles/office-raum-firmen.css";

/**
 * E-487 (09.11.2026): Nach diesen Ergebnissen zählt das WhatsApp-Ja am Telefon — dieselbe Liste wie im Server (shared).
 * Nachbesserung (Gutachten): ohne „macht den Antrag“.
 */
const WA_JA_ERGEBNISSE: readonly string[] = TELEFON_JA_ERGEBNISSE;
/**
 * E-556 Runde 2 (Fund K4): was nach einem WhatsApp-Ja wirklich passiert. Begrüßung und Terminbestätigung sind feste Vorlagen
 * (Maras Takt, 8–20 Uhr) — führt die Gesprächsperson (nicht Justin), gehen sie erst mit den neuen Vorlagen „…_v2“, sobald Meta
 * sie freigibt; bis dahin geht keine (server/lib/fiaon-mara-business.ts, gespraechsVorlage). Vorher versprachen die Meldungen
 * ohne Bedingung „Mara schreibt ihm (8–20 Uhr)“ bzw. „die Bestätigung kommt auch auf WhatsApp“.
 */
const WA_BEDINGUNG = "Mara schreibt ihm auf WhatsApp (8–20 Uhr), sobald Mara Business und ihr Takt im Lead-Motor an sind und Meta die passende Vorlage freigegeben hat (führt die Gesprächsperson: die neuen Vorlagen mit „_v2“).";

/** E-476 Scheibe 5: die Stand-Leiste eines Business-Leads (vom Server, server/lib/fiaon-lead-takt.ts). */
interface LeadStand {
  anfrageId: number; status: string; statusWort: string; jetzt: string; wartetMin: number | null; terminGebucht: boolean;
  schritte: { key: string; text: string; ton: "gut" | "warte" | "still" | "rot" }[];
  /** E-487: Er hat auf Englisch angefragt (der WhatsApp-Satz zum Vorlesen ist dann englisch). */
  englisch?: boolean;
  /** E-556 Runde 2 (Fund T7): das Land seiner Anfrage (Spalte → Vorwahl → Mail-Endung, wie die Info-Mail) — null = nichts erkennbar. */
  land?: SatzLand | null;
}

/** E-567: was ein Knopf sagt, wenn das Netz weg ist (statt ewig „…“). */
const OHNE_NETZ = "Keine Verbindung zum Server — bitte noch einmal versuchen.";

async function api(pfad: string, init?: RequestInit) {
  // E-567: Ohne Netz wirft fetch — vorher blieb dann „laeuft“ gesetzt (Knöpfe auf „…“, alle Ergebnis-Knöpfe gesperrt, keine
  // Meldung). Jetzt kommt eine klare Antwort zurück, die jeder Aufrufer wie jeden anderen Fehler zeigt.
  try {
    const res = await fetch(`/api/fiaon${pfad}`, {
      credentials: "include",
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
      ...init,
    });
    const json = await res.json().catch(() => null);
    return { ok: res.ok && json?.ok, json };
  } catch {
    return { ok: false, json: { ok: false, error: OHNE_NETZ } as any };
  }
}

const STATUS_TEXT: Record<string, [string, string]> = {
  neu: ["neu", "still"], in_arbeit: ["in Arbeit", "blau"], wiedervorlage: ["Wiedervorlage", "warte"],
  termin: ["Termin steht", "gut"], antrag: ["Antrag läuft", "gut"],
  kein_interesse: ["kein Interesse", "still"], ungueltig: ["ungültig", "still"],
};
const ERGEBNIS_KNOEPFE: [string, string, string][] = [
  ["erreicht_interesse", "Erreicht — Interesse", "gut"],
  ["erreicht_termin", "Erreicht — Termin vereinbart", "gut"],
  ["erreicht_antrag", "Erreicht — macht den Antrag", "gut"],
  ["erreicht_kein_interesse", "Erreicht — kein Interesse", "still"],
  ["nicht_erreicht", "Nicht erreicht", "still"],
  ["mailbox", "Mailbox", "still"],
  ["nummer_falsch", "Nummer falsch", "rot"],
];

// Der Leitfaden steht in shared/fiaon-global-vertrieb.ts: Kundensätze (Sie-Form,
// durch die Wortwand geprüft) und Anweisungen an dich (kursiv gesetzt).
const LEITFADEN = globalLeitfaden();
// E-556 (08.12.2026): Vorher die Paket-Auswahl für „Abschluss am Telefon“ (verkaufbarePakete("global"), Preis „einmalig“) →
// nachher keine Auswahl mehr: Das Angebot entsteht im Honorarrechner oder persönlich bei Justin.
/** Anweisungen an dich stehen kursiv — in der Leitfaden-Klappe und in „Angebot gemeinsam öffnen“ gleich. */
const ANWEISUNG_STIL = { fontStyle: "italic", opacity: .82 } as const;
/**
 * E-556: Wohin das Angebot führt — nach Vorwahl und Mail-Endung (infoMailLand, dieselbe Regel wie die Info-Mail). Nur ein
 * Hinweis für dich: Der Honorarrechner gilt für Deutschland und die Schweiz; sonst legt Justin das Angebot persönlich an.
 * Runde 2 (Fund T7), vorher → nachher: nur Vorwahl und Mail-Endung der Karte → bei einem Lead zuerst das Land seiner Anfrage
 * (lead.land vom Server, dieselbe Reihenfolge wie die Info-Mail) — sonst zeigte die Box „Deutschland“, während die Info-Mail an
 * denselben Lead in der Österreich-Fassung hinausging.
 */
// E-578 (17.12.2026), vorher → nachher: Österreich „Dort gilt der persönliche Weg — Justin legt das Angebot an, nicht der
// Honorarrechner“ → wie alle Klienten (E-576, Justin 16.12.); der Honorarrechner nimmt aus Österreich nur eine Anfrage an, darum
// das persönliche Angebot an der Karte. Andere Länder bleiben persönlich bei Justin (der Vertrag kennt nur DE, AT, CH).
const angebotLandHinweis = (land: SatzLand | null): string | null =>
  // E-597: „Leg das Angebot … an.“ → „Leg die Prüfungsseite … an.“
  land === "AT" ? "Österreich: wie alle Klienten (E-576). Leg die Prüfungsseite mit „Persönliches Angebot erstellen“ an."
    : land === "ANDERES" ? "Anfrage, Vorwahl oder Mail-Endung deuten auf ein Land außerhalb von Deutschland, Österreich und der Schweiz: persönlicher Weg — Justin legt das Angebot an."
      : land === null ? "Land noch unklar — erst fragen: „In welchem Land haben Sie Ihren Wohnsitz?“ Der Honorarrechner gilt für Deutschland, Österreich und die Schweiz."
        : null;
/**
 * E-556 Runde 2 (Fund T7): das Land für die Hinweise — Lead: zuerst das Land seiner Anfrage, sonst Vorwahl und Mail-Endung der Karte.
 * Runde 4 (09.12.2026, Gegenprüfung 3, Fund 2): über infoMailKartenLand — dieselbe Regel wie die Route, und Österreich gewinnt immer.
 */
const kartenLand = (f: { telefon?: unknown; email?: unknown } | null, l: LeadStand | null): SatzLand | null =>
  infoMailKartenLand(l?.land, f?.telefon, f?.email);
/**
 * E-556 Runde 4 (Gegenprüfung 3, Technik-Fund 3): Ist die Karte ein Business-Lead? Die Stand-Leiste ODER die Quelle „global“ —
 * dieselbe Regel wie die KI-Vorbereitung und (seit Runde 4) die Sperre der Info-Mail-Route. Vorher zählte hier nur die Stand-Leiste.
 */
// Runde 5: „selbst gemeldet“ über dieselbe Funktion wie die Route (karteSelbstGemeldet).
const karteIstLead = (f: any, l: LeadStand | null): boolean => !!l || karteSelbstGemeldet(f);

// E-188: Was im Verlauf steht, wenn die Zeile von der Website oder aus dem
// Kalender kommt (art „global" in fiaon_firmen_log).
const GLOBAL_EREIGNIS: Record<string, string> = {
  termin_gebucht: "FIAON Global — Erstgespräch gebucht",
  // E-692 (31.12.2026): vorher „bittet um einen Anruf“ — ein neuer Lead bekommt jetzt zuerst seine Prüfung; ob er angerufen werden möchte, steht in der Zeile.
  anfrage: "FIAON Global — neue Anfrage",
  // E-692: Er bekommt keine eigene Prüfungsseite, oder unsere Nachrichten erreichen ihn nicht — dann gibt es doch eine Aufgabe zum Anrufen.
  anruf_noetig: "FIAON Global — Anruf nötig",
  termin_abgesagt: "FIAON Global — Gespräch abgesagt",
  gespraech_gefuehrt: "FIAON Global — Erstgespräch geführt",
  gespraech_nicht_zustande: "FIAON Global — Gespräch kam nicht zustande",
  // E-458 Nr. 11 (29.10.2026): Verschieben und die Mails rund um das Gespräch (Erinnerung, „nicht erreicht“).
  termin_verschoben: "FIAON Global — Gespräch verschoben",
  gespraech_mail: "FIAON Global — Mail an das Unternehmen",
  // E-476 (05.11.2026): das Lead-Dossier an Justin (Check und Hintergrund in einer Zeile).
  dossier: "FIAON Global — Lead-Dossier an Justin",
  // E-476 Nachbesserung: Justin hat im Dossier „Ich rufe selbst an“ gedrückt — der Auftrag ans Team ist geschlossen.
  selbst: "FIAON Global — Justin ruft selbst an",
  // E-476 Scheibe 3: Termin bei Justin, was der Lead erzählt hat, „Termin steht“ an Justin, Antwort des Leads an welcome@.
  // E-556 (08.12.2026): Vorher „Termin bei Justin eingetragen“ → nachher ohne Namen — gebucht wird bei der Gesprächsperson
  // (oder im Teamkalender bei einer Kollegin); bei wem, steht in der Zeile darunter.
  termin_eingetragen: "FIAON Global — Termin eingetragen",
  erzaehlt: "FIAON Global — was er selbst erzählt hat",
  termin_steht: "FIAON Global — Justin hat „Termin steht“",
  antwort: "FIAON Global — der Lead hat geschrieben",
  // E-487 (09.11.2026): das Ja zu WhatsApp, am Telefon gefragt (Häkchen bei den Ergebnis-Knöpfen).
  whatsapp_ja: "FIAON Global — Ja zu WhatsApp (am Telefon)",
  // E-476 Scheibe 4: Justins Lead-Mails aus js@ (Willkommen, Nachfass) und warum keine weitere kommt.
  lead_mail: "FIAON Global — Mail von Justin an den Lead",
  lead_stopp: "FIAON Global — keine weiteren Lead-Mails",
  abgemeldet: "FIAON Global — möchte keine Mails mehr",
  ruecklaeufer: "FIAON Global — Mail kam unzustellbar zurück",
  // E-476 Scheibe 5: Daniels Takt (Lead-Meldung, Erinnerung) und eine Stand-Korrektur aus der Ableitung.
  lead_meldung: "FIAON Global — Lead-Meldung an das Team",
  erinnerung: "FIAON Global — Erinnerung: der Lead wartet",
  stand: "FIAON Global — Stand korrigiert",
  // E-578 (17.12.2026): „Persönliches Angebot erstellen“ an der Karte (Ref, Rahmen, Bundesstaat, gültig bis stehen in der Zeile).
  angebot: "FIAON Global — persönliches Angebot angelegt",
};

const tagKurz = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" });
/**
 * E-487: Steht im Firmenfeld nur ein Platzhalter („Selbständig“, „GmbH“, der eigene Name), zeigt die Karte den Menschen —
 * „Max Muster (Selbständig)“ statt drei gleich lautender Karten „Selbständig“.
 */
const firmaAnzeige = (f: { firma?: string | null; ansprechpartner?: string | null }): string => {
  const firma = String(f?.firma ?? "").trim();
  const wer = String(f?.ansprechpartner ?? "").trim();
  if (!wer || firmaBrauchbar(firma, wer).brauchbar) return firma || wer || "—";
  return firma && firma.toLowerCase() !== wer.toLowerCase() ? `${wer} (${firma})` : wer;
};
/** E-516: Datum und Uhrzeit eines Verlaufs-Eintrags in Berliner Zeit („16.11. · 10:41“). */
const verlaufZeit = (iso: unknown): string => {
  const d = new Date(String(iso ?? ""));
  if (Number.isNaN(d.getTime())) return "—";
  const p = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.day}.${p.month}. · ${p.hour}:${p.minute}`;
};
/**
 * E-516: was der Eintrag sagt — Anruf-Ergebnis, Info-Mail, Global-Ereignis oder Notiz. E-611 (21.12.2026): das Gesprächsprotokoll der
 * KI hat eine eigene Art; vorher stand es als „Anruf“ mit dem rohen Wort „protokoll“ da und zählte als zweiter Anruf.
 */
const verlaufWas = (v: { art?: string; ergebnis?: string }): string =>
  v.art === "protokoll" ? "Gesprächsprotokoll"
    : v.art === "anruf" ? (ERGEBNIS_KNOEPFE.find(([w]) => w === v.ergebnis)?.[1] || String(v.ergebnis ?? "Anruf"))
    : v.art === "mail" ? "Info-Mail versendet"
    : v.art === "global" ? (GLOBAL_EREIGNIS[String(v.ergebnis ?? "")] || "FIAON Global")
    : "Notiz";
/** E-487: der Berliner Kalendertag (JJJJ-MM-TT) — über formatToParts, nie über die Gerätezeit. */
const berlinHeute = (): string => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};
/** E-487: „Rückruf 10:00“ für die Liste — nur am Tag selbst mit Uhrzeit, sonst mit Datum. */
const rueckrufKurz = (iso: unknown): string | null => {
  if (!iso) return null;
  const d = new Date(String(iso));
  if (!Number.isFinite(d.getTime())) return null;
  const tag = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const zeit = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(d);
  return tag === berlinHeute() ? `Rückruf ${zeit}` : `Rückruf ${tagKurz(tag)}, ${zeit}`;
};

/** E-567: der Punkt zum Rückruf, wie im Kopf der Akte (E-579) — rot = überfällig, warm = heute, still = später. */
const rueckrufPunkt = (iso: unknown): string => {
  const d = new Date(String(iso));
  if (!Number.isFinite(d.getTime())) return "still";
  const tag = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  return tag < berlinHeute() ? "rot" : tag === berlinHeute() ? "warn" : "still";
};

// ── E-567: Rückmeldungen, Orte und kleine Helfer des neuen Office ─────────────────────────────────────────────────────
/** Wo eine Rückmeldung steht: direkt an der Stelle, an der geklickt wurde — nie nur oben, während der Knopf unten ist. */
type Ort = "liste" | "sprung" | "notiz" | "rueckruf" | "ergebnis" | "termin" | "termin-knopf" | "termin-dialog" | "terminlink"
  | "vorbereitung" | "mail" | "link" | "link-kasten" | "pa" | "import";
/** „hinweis“: eine Erklärung ohne Erfolg und ohne Fehler (z. B. warum sich das Termin-Fenster geöffnet hat) — ruhig, ohne grünen Haken. */
type Art = "gut" | "fehler" | "hinweis";
/** Diese Orte liegen in einem offenen Fenster — dort reicht die Zeile im Fenster (die Meldung unten läge unter dem Schleier). */
const IM_FENSTER: ReadonlySet<Ort> = new Set<Ort>(["termin-dialog", "terminlink", "import"]);
/** Fehler an einem Feld: dorthin scrollen und das Feld in den Fokus nehmen (zeigeFehler). */
const AM_FELD: ReadonlySet<Ort> = new Set<Ort>(["notiz", "rueckruf", "import"]);
/** Fehler-Feld des Servers („Termin bei Justin eintragen“) → das Feld im Fenster. */
const J_FELD: Record<string, string> = { erzaehlt: "text", einschaetzung: "einsch", zeit: "zeit", name: "name", email: "email", telefon: "telefon" };
/** E-567: die Klassen, auf die der Rundgang „Firmenkunden“ zeigt (rundgaenge.ts) — sie bleiben an ihren Elementen (ohne eigene Regeln). */
const RUNDGANG_ZIEL = { ring: "fk-ring", liste: "fk-liste", karte: "fk-karte", termin: "fk-justin-knopf" } as const;
/** Ton einer Marke → Farbpunkt (Farbe nur als kleiner Punkt; „blau“ ist dort ein Graphit-Punkt). */
const PUNKT: Record<string, string> = { gut: "gruen", warte: "warn", blau: "blau", still: "still", rot: "rot" };
/** E-692 (31.12.2026): was „Prüfung läuft“ in der Liste heißt. */
const PRUEFUNG_LAEUFT_HINWEIS = "E-Mail und WhatsApp führen ihn durch seine Prüfung. Du musst nicht anrufen. Möchte er Hilfe, bekommst du eine Aufgabe.";
/** Was ein Reiter zeigt — in einem Satz unter der Suche. */
const FILTER_SATZ: Record<string, string> = {
  arbeit: "zuerst fällige Rückrufe, dann neue Firmen",
  meine: "dir zugeteilt",
  alle: "alle Firmen im Haus",
};
/** Punkt im Verlauf: erreicht = grün, Nummer falsch = rot, Mail und FIAON Global = Graphit, sonst still. */
const verlaufFarbe = (v: { art?: string; ergebnis?: string }): string =>
  v.art === "anruf" ? (/^erreicht_(interesse|termin|antrag)$/.test(String(v.ergebnis ?? "")) ? "gruen" : v.ergebnis === "nummer_falsch" ? "rot" : "still")
    : v.art === "mail" || v.art === "global" ? "blau" : "still";
/** „1 neue Firma“ · „3 neue Firmen“ — ganze Sätze, auch bei einer. */
const anzahl = (n: number, eins: string, mehr: string): string => `${n} ${n === 1 ? eins : mehr}`;
/** E-567: ein Satz endet mit einem Punkt (Server-Texte wie „Serverfehler“ kommen ohne). */
const satzEnde = (t: string): string => { const s = String(t ?? "").trim(); return !s || /[.!?…]$/.test(s) ? s : `${s}.`; };
/**
 * E-567: Wer rollt, ist #root (index.css: html, body und #root mit height 100 % und overflow auto) — nicht window. window.scrollY
 * bleibt dort immer 0; darum merkt sich die Liste ihre Stelle am Handy über dieses Element.
 */
const bildlauf = (): HTMLElement => document.getElementById("root") ?? (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
/**
 * E-567 (Prüfrunde 1): Was ein Klick aufklappt, kommt ins Bild (Bauanleitung §3) — vorher öffnete sich z. B. „Angebot gemeinsam öffnen“
 * ganz unterhalb des Bildrands, und nur die Beschriftung des Knopfs änderte sich. Passt das Stück ganz ins Bild, steht es ganz da;
 * sonst mit seinem Anfang oben (der Knopf, der es geöffnet hat, steht direkt darüber). Den Abstand zu den Rändern (Meldungen, Telefon-
 * und Rundgang-Knopf) gibt scroll-margin in office-raum-firmen.css. Am Rechner rollt dabei auch die Karte in sich.
 */
const insBild = (el: Element | null | undefined) => {
  if (!(el instanceof HTMLElement) || !el.isConnected) return;
  const huelle = el.closest<HTMLElement>(".r-firmen-akte, .on-dialog");
  const sicht = Math.min(window.innerHeight, huelle && huelle.scrollHeight > huelle.clientHeight ? huelle.clientHeight : window.innerHeight);
  const passt = el.getBoundingClientRect().height <= sicht - 170;
  el.scrollIntoView({ block: passt ? "nearest" : "start", behavior: ohneBewegung() ? "auto" : "smooth" });
};

/**
 * Ein Dialog aus den Bausteinen. Er hängt sich selbst an <body> (seit E-567 im Baustein): So liegt er über Telefon- und
 * Rundgang-Knopf und wird in der alten Ansicht nicht von der hellen Fläche (backdrop-filter) eingefangen. Esc schließt, der Fokus
 * kehrt zurück. Der Inhalt steckt in .r-firmen-fenster — daran hängen die Stile dieses Raums für seine Fenster
 * (office-raum-firmen.css: .r-firmen-fenster … und .on-dialog:has(> .r-firmen-fenster)).
 */
function FirmenDialog({ children, ...p }: Parameters<typeof Dialog>[0]) {
  return <Dialog {...p}><div className="r-firmen-fenster">{children}</div></Dialog>;
}
/**
 * E-567: Der Rahmen baut einen Raum beim Laden bis zu zweimal auf — der Sprung ?firma=/?person= liefe dann zweimal. Die Meldung
 * „nicht gefunden“ soll trotzdem nur EINMAL kommen (die Zeile an der Suche steht in jedem Aufbau).
 */
let letzterSprung = { q: "", am: 0 };
function Haken() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}

/** E-611: Hat Justin den Rückruf auf seiner Anrufseite vereinbart, steht sein Name dabei — dann ruft nicht noch jemand an. */
const rueckrufMarke = (f: { rueckruf_um?: unknown; rueckruf_von?: string | null }): string | null => {
  const kurz = rueckrufKurz(f.rueckruf_um);
  return kurz && f.rueckruf_von ? `${kurz} · ${f.rueckruf_von}` : kurz;
};

export default function AgentFirmenPage() { return <AgentShell><FirmenInnen /></AgentShell>; }

function FirmenInnen() {
  // E-567: im neuen Office gebaut — vorher dunkel(true) + titel("Firmenkunden") (dunkle Bühne). Der Titel ist der Raumname.
  const neuerRahmen = useNeueSeite("Firmen");
  const melden = useMeldung();
  // E-567: der Sprung ?firma=/?person= kommt aus der Adresse — so wirkt er auch, wenn der Raum schon offen ist.
  const suchParam = useSearch();

  const [firmen, setFirmen] = useState<any[]>([]);
  const [zahlen, setZahlen] = useState<any>({});
  const [filter, setFilter] = useState("arbeit");
  const [suche, setSuche] = useState("");
  const [aktiv, setAktiv] = useState<any | null>(null);
  const [verlauf, setVerlauf] = useState<any[] | null>(null);
  const [notiz, setNotiz] = useState("");
  const [leitfadenAuf, setLeitfadenAuf] = useState(false);
  const [importAuf, setImportAuf] = useState(false);
  const [importText, setImportText] = useState("");
  const [laeuft, setLaeuft] = useState<string | null>(null);
  // E-567: die Rückmeldung mit ihrem Ort (vorher nur ein Text ganz oben).
  const [meldung, setMeldung] = useState<{ text: string; wo: Ort; art: Art; nr: number } | null>(null);
  const [vorbereitung, setVorbereitung] = useState<any | null>(null);
  // E-556 (08.12.2026): die Klappe „Angebot gemeinsam öffnen“ (vorher: abschlussAuf/ab/abErgebnis für „Abschluss am Telefon“).
  const [angebotAuf, setAngebotAuf] = useState(false);
  // E-578 (17.12.2026): „Persönliches Angebot erstellen“ — wer darf, Raster und Kurs (einmal je Seite) und ob die Klappe offen ist.
  const [paEinst, setPaEinst] = useState<AngebotEinstellung | null>(null);
  const [paAuf, setPaAuf] = useState(false);
  // E-476 Scheibe 3: „Termin bei Justin eintragen“ — Zeiten, Wahl, Pflicht-Notiz, Einschätzung, Kontakt.
  const [justin, setJustin] = useState<any | null>(null);
  const [jWahl, setJWahl] = useState<{ tag: string | null; zeit: string | null }>({ tag: null, zeit: null });
  const [jText, setJText] = useState("");
  const [jFelder, setJFelder] = useState<Record<string, string>>({});
  const [jEinsch, setJEinsch] = useState("");
  const [jKontakt, setJKontakt] = useState<{ name: string; email: string; telefon: string }>({ name: "", email: "", telefon: "" });
  const [jFehler, setJFehler] = useState("");
  // E-476 Scheibe 5: der EINE Stand (nur Business-Leads) und die kurzen Felder zur Pflicht-Notiz.
  const [lead, setLead] = useState<LeadStand | null>(null);
  const [notizFelder, setNotizFelder] = useState<Record<string, string>>({});
  const [felderAuf, setFelderAuf] = useState(false);
  // E-487 (09.11.2026, Daniels Wunsch): Rückruf selbst eintragen — Tag und auf Wunsch Uhrzeit, das nächste Ergebnis nimmt ihn mit.
  const [rueckruf, setRueckruf] = useState<{ tag: string | null; zeit: string | null } | null>(null);
  // E-487 (09.11.2026, Justin: „ALLES … WhatsApp“): das Ja zu WhatsApp, am Telefon gefragt — geht mit dem Ergebnis mit.
  const [waJa, setWaJa] = useState(false);
  // E-579 (17.12.2026): der Kopf der Akte — Angebot, nächster Rückruf, letztes Gespräch (fertig vom Server, GET /agent/firmen/:id).
  const [kopf, setKopf] = useState<AkteKopfDaten | null>(null);
  // ── E-567: was das neue Office zusätzlich weiß (nur Anzeige — kein neuer Server-Weg) ──
  const [listeStand, setListeStand] = useState<"laedt" | "ok" | "fehler">("laedt");
  const [listeLaedt, setListeLaedt] = useState(false);
  const [listeFehler, setListeFehler] = useState("");
  const [karteFehler, setKarteFehler] = useState<string | null>(null);
  const [mobilAkte, setMobilAkte] = useState(false);
  const [leitfadenBlatt, setLeitfadenBlatt] = useState(false);
  const [alleVerlauf, setAlleVerlauf] = useState(false);
  const [jFeld, setJFeld] = useState<string | null>(null);
  const [jVersuch, setJVersuch] = useState(0);
  // E-567 (Prüfrunde 1): welche Sicht die angezeigte Liste ist (Reiter und Suchtext der letzten Antwort) — die Trefferzeile sagt
  // nichts über eine Liste, die noch lädt oder nicht laden konnte; nach dem Neuladen der Karte die Rückmeldung noch einmal ins Bild;
  // der Sprung ?firma=/?person= auf dieselbe Adresse ein zweites Mal.
  const [listeSicht, setListeSicht] = useState<{ filter: string; suche: string } | null>(null);
  const [rueckNachladen, setRueckNachladen] = useState(0);
  const [sprungNochmal, setSprungNochmal] = useState(0);
  /** Die Firma, die gerade offen ist — späte Antworten anderer Firmen werden nicht mehr übernommen. */
  const gewaehlt = useRef<number | null>(null);
  const firmenJetzt = useRef<any[]>([]);
  firmenJetzt.current = firmen;
  /** Die Liste vor dem letzten Neuladen — für „Nächste Firma ›“, wenn die eben bearbeitete Zeile verschwunden ist. */
  const vorigeListe = useRef<any[]>([]);
  const ladeNr = useRef(0);
  const meldNr = useRef(0);
  const listeScroll = useRef(0);
  const akteRef = useRef<HTMLElement>(null);
  const spalteRef = useRef<HTMLElement>(null);
  /** Wer das Termin-Fenster geöffnet hat (Knopf „Termin bei Justin eintragen“ oder „Termin vereinbart“) — dorthin kehrt der Fokus zurück. */
  const terminVorher = useRef<HTMLElement | null>(null);
  const terminKnopf = useRef<HTMLButtonElement>(null);
  const terminWarOffen = useRef(false);
  /** E-567 (Prüfrunde 1): Das Fenster ging zu, weil der Termin eingetragen ist (dann bekommt die Bestätigung den Fokus). */
  const terminEingetragen = useRef(false);
  /** Wo die letzte Rückmeldung stand — schließt du sie mit „×“, springt der Fokus dorthin zurück (nicht an den Seitenanfang). */
  const rueckHuelle = useRef<HTMLElement | null>(null);
  /** Nach „Nächste Firma ›“: der Fokus springt auf den Kopf der neuen Karte (der Knopf selbst verschwindet dabei). */
  const karteFokus = useRef(false);
  /** Der zuletzt geklickte Knopf — während einer Aktion ist er gesperrt (der Fokus fällt dabei auf die Seite); danach kehrt er zurück. */
  const letzterKnopf = useRef<HTMLElement | null>(null);
  /** Was im Feld stand, als der Fehler im Termin-Fenster kam — ändert es sich, ist der Fehler erledigt. */
  const jFehlerWert = useRef("");
  /** Der Knopf, der die aktuelle Rückmeldung ausgelöst hat, und wo sie steht — schließt du sie, geht der Fokus dorthin zurück. */
  const ausloeser = useRef<HTMLElement | null>(null);
  const rueckWo = useRef<Ort | null>(null);
  /** E-567 (Prüfrunde 1): Sind die Fenster gerade offen? (Nach dem Speichern prüfen: wurde das Fenster inzwischen geschlossen?) */
  const importOffen = useRef(false);
  importOffen.current = importAuf;
  const terminOffen = useRef(false);
  terminOffen.current = !!justin;
  /** E-567 (Prüfrunde 1): der Sprung — die letzte Anfrage gewinnt, und die Adresse, die zuletzt einen Sprung ausgelöst hat. */
  const sprungAnfrage = useRef(0);
  const sprungSuche = useRef<string | null>(null);
  const vorbereitungVorher = useRef<any | null>(null);
  /** Die Klappe „Persönliches Angebot“ zeigt schon die fertige Prüfungsseite (dann rollt die Seite nicht noch einmal zu ihrem Anfang). */
  const paAngelegt = useRef(false);

  /**
   * E-567: EINE Rückmeldung — kurz als Meldung im Bild (useMeldung: unten, am Handy oben) UND ausführlich als Zeile an der
   * Stelle des Klicks (`wo`). Vorher: eine Zeile ganz oben, nach 6 s weg. `fuer`: gehört sie zu einer Firma, die inzwischen
   * nicht mehr offen ist, kommt nur die kurze Meldung (sonst stünde sie auf der falschen Karte).
   */
  const sag = (t: string, wo: Ort = "ergebnis", art: Art = "gut", kurz?: string, fuer?: number) => {
    // E-567 (Prüfrunde 1): ein Hinweis (weder Erfolg noch Fehler) bekommt keine Meldung im Bild — die kennt nur grünen Haken und Rot.
    // Seine Zeile an der Stelle wird ins Bild geholt (Effekt unten).
    // Ein Fehler an einem Feld steht rot am Feld, wird ins Bild geholt und bekommt den Fokus. Eine zweite Meldung unten stapelte sich
    // bei jedem Klick und sagte noch etwas Falsches, wenn das Feld längst stimmte.
    const amFeld = art === "fehler" && AM_FELD.has(wo) && (fuer == null || gewaehlt.current === fuer);
    if (!IM_FENSTER.has(wo) && art !== "hinweis" && !amFeld) melden(kurz ?? t, art === "fehler" ? "fehler" : "gut");
    if (fuer != null && gewaehlt.current !== fuer) return;
    meldNr.current += 1;
    ausloeser.current = letzterKnopf.current;
    setMeldung({ text: t, wo, art, nr: meldNr.current });
  };
  // E-567: Die neue Rückmeldung ins Bild holen — Fehler am Feld: hinscrollen und das Feld in den Fokus nehmen.
  useEffect(() => {
    if (!meldung) return;
    const t = window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>(`[data-rueck-nr="${meldung.nr}"]`);
      if (!el) return;
      rueckHuelle.current = el.parentElement;
      rueckWo.current = meldung.wo;
      if (meldung.art === "fehler" && AM_FELD.has(meldung.wo)) zeigeFehler(el.closest<HTMLElement>("[data-feld]") ?? el);
      else if (meldung.wo === "termin") zeigeOben(el);
      else el.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
    }, 80);
    return () => window.clearTimeout(t);
  }, [meldung?.nr]); // eslint-disable-line react-hooks/exhaustive-deps
  // E-567 (Prüfrunde 1): Nach dem Neuladen der Karte die Rückmeldung noch einmal ins Bild holen. Der Server hängt die Anruf-Notiz oben
  // an „Bisherige Notizen“, dazu kommt der Rückruf-Chip — ohne Scroll-Verankerung (Safari) rutschte die Zeile samt „Nächste Firma“ aus dem Bild.
  useEffect(() => {
    if (!rueckNachladen || !meldung) return;
    document.querySelector<HTMLElement>(`[data-rueck-nr="${meldung.nr}"]`)?.scrollIntoView({ block: "nearest", behavior: "auto" });
  }, [rueckNachladen]); // eslint-disable-line react-hooks/exhaustive-deps
  // E-567 (Prüfrunde 1): Startet der Rundgang (Knopf „Rundgang“ oder von selbst beim ersten Besuch), zeigt der Raum Ring, Liste und
  // Suche — vorher zeigten Schritte ins Leere, wenn links der Leitfaden stand, am Handy die Karte als eigene Seite offen war oder das
  // Leitfaden-Blatt. Am Handy steht dann unter der Liste die Anleitung (sie trägt die Ziele „Karte“, „Ergebnis“ und „Termin“).
  // Nichts geht verloren: Die Firma bleibt gemerkt, ein Antippen öffnet sie wieder mit Notiz und Rückruf.
  useEffect(() => {
    let lief = !!document.querySelector(".ru-karte");
    const beobachter = new MutationObserver(() => {
      const laeuftJetzt = !!document.querySelector(".ru-karte");
      if (laeuftJetzt && !lief) { setLeitfadenAuf(false); setLeitfadenBlatt(false); setMobilAkte(false); }
      lief = laeuftJetzt;
    });
    beobachter.observe(document.body, { childList: true });
    return () => beobachter.disconnect();
  }, []);
  // E-567 (Prüfrunde 1): Was ein Klick aufklappt, kommt ins Bild — „Angebot gemeinsam öffnen“ (sein Kasten), „Persönliches Angebot“,
  // „Rückruf vereinbart?“, „Mehr Felder“ und das Ergebnis der KI-Vorbereitung (dazu bekommt ihr Kasten den Fokus; ihr Knopf ist weg).
  const aufgeklappt = (waehler: string) => window.requestAnimationFrame(() => insBild(document.querySelector(waehler)));
  useEffect(() => { if (angebotAuf) aufgeklappt(".r-firmen-karte .fk-angebot"); }, [angebotAuf]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { paAngelegt.current = false; if (paAuf) aufgeklappt(".r-firmen-karte .fk-pa"); }, [paAuf, aktiv?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (rueckruf) aufgeklappt(".r-firmen-karte .fk-felder-klapp[data-feld='rueckruf']"); }, [!!rueckruf]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (felderAuf) aufgeklappt(".r-firmen-karte .r-firmen-felder-klapp"); }, [felderAuf]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const neu = !!vorbereitung && !vorbereitungVorher.current;
    vorbereitungVorher.current = vorbereitung;
    if (!neu) return;
    window.requestAnimationFrame(() => {
      insBild(document.querySelector(".r-firmen-karte .r-firmen-vb"));
      document.querySelector<HTMLElement>(".r-firmen-karte .fk-vorbereitung")?.focus({ preventScroll: true });
    });
  }, [vorbereitung]);
  // E-567: Rückmeldung geschlossen („×“) — der Fokus geht dorthin, wo du weitermachst: bei einem Fehler am Feld ins Feld, sonst zum
  // Knopf, der sie ausgelöst hat (z. B. „Nicht erreicht“), sonst ins Suchfeld oder zum ersten Knopf an derselben Stelle.
  useEffect(() => {
    if (meldung) return;
    const h = rueckHuelle.current;
    const wo = rueckWo.current;
    rueckHuelle.current = null; rueckWo.current = null;
    if (!h || !h.isConnected) return;
    if (document.activeElement && document.activeElement !== document.body) return;
    const sichtbar = (x: HTMLElement) => x.offsetParent !== null;
    const k = ausloeser.current;
    const feld = wo && AM_FELD.has(wo) ? Array.from(h.querySelectorAll<HTMLElement>("textarea, input:not([type='checkbox'])")).find(sichtbar) : undefined;
    const knopf = k && k.isConnected && sichtbar(k) && !(k as HTMLButtonElement).disabled && (h.parentElement ?? h).contains(k) ? k : undefined;
    const ziel = feld ?? knopf
      ?? Array.from(h.querySelectorAll<HTMLElement>("input[type='search']")).find(sichtbar)
      ?? Array.from(h.querySelectorAll<HTMLElement>("button:not([disabled]), textarea, input:not([type='checkbox'])")).find(sichtbar);
    ziel?.focus({ preventScroll: true });
  }, [meldung]);
  // E-567: Ein Fehler im Fenster „Firmen einfügen“ geht mit dem Fenster zu.
  useEffect(() => {
    if (!importAuf) setMeldung((m) => (m && m.wo === "import" ? null : m));
  }, [importAuf]);
  // E-567: Ist die Notiz lang genug, verschwindet der Hinweis am Feld von selbst.
  useEffect(() => {
    if (meldung?.wo === "notiz" && notiz.trim().length >= ERZAEHLT_MIN) setMeldung(null);
  }, [notiz]); // eslint-disable-line react-hooks/exhaustive-deps
  // E-567: Fehler im Termin-Fenster — zum Feld scrollen und es in den Fokus nehmen (auch beim zweiten Versuch). Bei einer Auswahl
  // (Uhrzeit, heiß/warm/kalt) bekommt die erste Wahl den Fokus — so geht es mit der Tastatur sofort weiter.
  useEffect(() => {
    if (!jVersuch || !jFehler) return;
    const t = window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>(jFeld ? `[data-jfeld="${jFeld}"]` : "[data-jfehler]");
      if (!el) return;
      const wahl = jFeld === "einsch" ? el.querySelector<HTMLElement>(".on-wahl button")
        : jFeld === "zeit" ? (el.querySelectorAll<HTMLElement>(".on-wahl")[1]?.querySelector<HTMLElement>("button") ?? el.querySelector<HTMLElement>(".on-wahl button"))
        : null;
      zeigeFehler(wahl ?? el);
    }, 60);
    return () => window.clearTimeout(t);
  }, [jVersuch]); // eslint-disable-line react-hooks/exhaustive-deps
  // E-567: Ein Fehler im Termin-Fenster verschwindet, sobald das Feld stimmt (wie beim Notizfeld der Karte) — nicht erst beim nächsten Klick.
  useEffect(() => {
    if (!jFehler || !jFeld) return;
    const jetzt = jWertVon(jFeld);
    const behoben = jFeld === "text" ? jText.trim().length >= ERZAEHLT_MIN && jetzt !== jFehlerWert.current
      : jFeld === "einsch" ? !!jEinsch
      : jFeld === "zeit" ? !!jWahl.zeit && jetzt !== jFehlerWert.current
      : jetzt !== jFehlerWert.current;
    if (behoben) { setJFehler(""); setJFeld(null); }
  }, [jText, jEinsch, jWahl.tag, jWahl.zeit, jKontakt.name, jKontakt.email, jKontakt.telefon]); // eslint-disable-line react-hooks/exhaustive-deps
  // E-567: Welcher Knopf im Raum (oder in seinen Fenstern) zuletzt gedrückt wurde.
  useEffect(() => {
    const merken = (e: MouseEvent) => {
      const k = (e.target as Element | null)?.closest?.("button");
      if (k instanceof HTMLElement && k.closest(".r-firmen, .r-firmen-fenster")) letzterKnopf.current = k;
      // „Nicht mehr kontaktieren“ / „Sperre aufheben“ klappen ihr Formular unter dem Knopf auf — es kommt ganz ins Bild.
      if (k instanceof HTMLElement && k.matches(".r-firmen .ks-knopf")) window.setTimeout(() => insBild(document.querySelector(".r-firmen-karte .ks-form")), 60);
    };
    document.addEventListener("click", merken, true);
    return () => document.removeEventListener("click", merken, true);
  }, []);
  // E-567: Nach einer Aktion (Knopf war gesperrt, der Fokus lag auf der Seite) wieder auf den Knopf, den du gedrückt hast.
  useEffect(() => {
    if (laeuft) return;
    const k = letzterKnopf.current;
    if (!k || !k.isConnected || (k as HTMLButtonElement).disabled) return;
    if (document.activeElement && document.activeElement !== document.body) return;
    k.focus({ preventScroll: true });
  }, [laeuft]);
  useEffect(() => {
    if (!karteFokus.current || !aktiv) return;
    karteFokus.current = false;
    window.requestAnimationFrame(() => document.querySelector<HTMLElement>(".r-firmen-karte-kopf")?.focus({ preventScroll: true }));
  }, [aktiv?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // E-567: Geht das Termin-Fenster zu, kehrt der Fokus zum Knopf zurück, der es geöffnet hat (während die freien Zeiten luden, war
  // dieser Knopf gesperrt — der Baustein allein fände ihn nicht mehr).
  useEffect(() => {
    if (justin) { terminWarOffen.current = true; return; }
    if (!terminWarOffen.current) return;
    terminWarOffen.current = false;
    // Was im Fenster stand, geht mit ihm zu (sonst stünde der Hinweis beim nächsten Öffnen wieder da).
    setMeldung((m) => (m && (m.wo === "termin-dialog" || m.wo === "terminlink") ? null : m));
    const vorher = terminVorher.current;
    const eingetragen = terminEingetragen.current;
    terminEingetragen.current = false;
    window.setTimeout(() => {
      // E-567 (Prüfrunde 1): Ist der Termin eben eingetragen, steht die Bestätigung oben in der Karte — dorthin der Fokus (vorher blieb er
      // auf dem Knopf weit unten, außerhalb des Bildes).
      const bestaetigung = eingetragen ? document.querySelector<HTMLElement>(".r-firmen-karte [data-rueck-ort='termin']") : null;
      if (bestaetigung) { bestaetigung.focus({ preventScroll: true }); return; }
      const ziel = vorher && vorher.isConnected && !(vorher as HTMLButtonElement).disabled ? vorher : terminKnopf.current;
      ziel?.focus({ preventScroll: true });
    }, 0);
  }, [justin]);

  const laden = useCallback(async () => {
    const nr = ++ladeNr.current;
    setListeLaedt(true);
    const r = await api(`/agent/firmen/liste?filter=${filter}&q=${encodeURIComponent(suche)}`);
    // E-567: nur die Antwort der letzten Anfrage zählt (schnell getippt oder Reiter gewechselt).
    if (nr !== ladeNr.current) return;
    setListeLaedt(false);
    if (r.ok) {
      vorigeListe.current = firmenJetzt.current;
      setFirmen(r.json.firmen || []); setZahlen(r.json.zahlen || {}); setListeStand("ok"); setListeFehler("");
      setListeSicht({ filter, suche });
    } else {
      // E-567: Fehler sichtbar — vorher blieb still die alte Liste stehen oder es hieß „Nichts in dieser Sicht“.
      setListeStand((s) => (s === "ok" ? "ok" : "fehler")); setListeFehler(String(r.json?.error || "Die Liste ließ sich nicht laden."));
    }
  }, [filter, suche]);
  useEffect(() => { const t = setTimeout(() => void laden(), 250); return () => clearTimeout(t); }, [laden]);
  // E-578: Darf ich persönliche Angebote anlegen? (200 mit darf:false = Knopf aus; ein Fehler blendet ihn ebenso aus.)
  useEffect(() => {
    void api("/agent/firmen/angebot/einstellung").then((r) => setPaEinst(r.ok && r.json?.darf ? (r.json as AngebotEinstellung) : { darf: false }));
  }, []);

  /**
   * E-567: Karte zeigen — am Handy als eigene Seite (Kopf, Kacheln und Liste treten zurück, „Zur Liste“ oben): die Seite beginnt
   * oben, so steht die Kopfleiste des Office ganz im Bild und darunter die Karte. Am Rechner beginnt eine neue Firma oben in der Karte.
   */
  const karteZeigen = (neueFirma: boolean) => {
    if (neueFirma && akteRef.current) akteRef.current.scrollTop = 0;
    if (!istHandy()) {
      // E-567 (Prüfrunde 1, Rechner): Die Karte steht ganz im Bild. Vorher lag ihr unterer Teil unter dem Bildrand (oben auf der Seite
      // stehen Kopf und Kacheln darüber) — wer in der Karte rollte, rollte in den unsichtbaren Teil. Und am Seitenende lag ihr Kopf über
      // dem Rand. Dann rollt die Seite so weit, bis die Karte an ihrer festen Stelle steht (einmal; danach bleibt sie dort).
      window.requestAnimationFrame(() => {
        const akte = akteRef.current;
        if (!akte) return;
        const r = akte.getBoundingClientRect();
        const oben = parseFloat(getComputedStyle(akte).top) || 16;
        if (r.top < 0 || r.bottom > window.innerHeight + 1) bildlauf().scrollBy({ top: r.top - oben, behavior: ohneBewegung() ? "auto" : "smooth" });
      });
      return;
    }
    if (!mobilAkte) listeScroll.current = bildlauf().scrollTop;
    setMobilAkte(true);
    // Die angetippte Zeile verschwindet mit der Liste — der Fokus geht auf den Kopf der Karte (Name der Firma), nicht ins Leere.
    window.requestAnimationFrame(() => {
      bildlauf().scrollTo({ top: 0 }); window.scrollTo({ top: 0 });
      document.querySelector<HTMLElement>(".r-firmen-karte-kopf")?.focus({ preventScroll: true });
    });
  };
  /** E-567 (Handy): zurück zur Liste — an die Stelle der Firma, die eben offen war (ist sie nicht mehr da: an die alte Stelle). */
  const zurListe = () => {
    const id = aktiv?.id;
    setMobilAkte(false);
    window.requestAnimationFrame(() => {
      const z = id != null ? document.getElementById(`r-firmen-z-${id}`) : null;
      if (z) { z.scrollIntoView({ block: "center" }); z.focus({ preventScroll: true }); }
      else bildlauf().scrollTo({ top: listeScroll.current });
    });
  };

  const oeffnen = async (f: any) => {
    // E-567: dieselbe Firma noch einmal (z. B. am Handy nach „Zur Liste“): Karte zeigen und frisch holen — ohne Notiz,
    // Rückruf und Häkchen zu leeren.
    if (aktiv?.id === f.id && gewaehlt.current === f.id && verlauf !== null && !karteFehler) {
      karteZeigen(false);
      const r = await api(`/agent/firmen/${f.id}`);
      if (r.ok && gewaehlt.current === f.id) { setAktiv(r.json.firma); setVerlauf(r.json.verlauf || []); setLead(r.json.lead ?? null); setKopf(r.json.kopf ?? null); }
      return;
    }
    gewaehlt.current = f.id;
    setAktiv(f); setVerlauf(null); setNotiz(""); setLead(null); setKopf(null); setNotizFelder({}); setFelderAuf(false); setWaJa(false);
    setVorbereitung(null); setAngebotAuf(false); setJustin(null); setPaAuf(false);
    // E-567: Rückruf und Rückmeldung gehören zur Firma — vorher ging ein gewählter Rückruf mit dem nächsten Ergebnis an die FALSCHE Firma.
    setRueckruf(null); setMeldung(null); setKarteFehler(null); setAlleVerlauf(false);
    karteZeigen(true);
    const r = await api(`/agent/firmen/${f.id}`);
    // E-567: zwei Firmen schnell nacheinander — nur die Antwort der Firma übernehmen, die jetzt offen ist.
    if (gewaehlt.current !== f.id) return;
    if (r.ok) { setAktiv(r.json.firma); setVerlauf(r.json.verlauf || []); setLead(r.json.lead ?? null); setKopf(r.json.kopf ?? null); }
    else setKarteFehler(String(r.json?.error || "Die Karte ließ sich nicht laden."));
  };

  // ── E-188: DER SPRUNG AUS KALENDER UND AUFTRAG ───────────────────────────
  // ?firma=<id> kommt aus dem Auftrag („Öffnen →"), ?person=<id> aus Kalender
  // und Startseite: Der Termin kennt nur den Firmenkontakt, der Server findet
  // die Firma dazu. Geht der Sprung ins Leere, sagt die Seite das — statt so zu
  // tun, als wäre die erste Firma der Liste gemeint (dieselbe Lehre wie beim
  // Kalender-Sprung in die Pipeline, 28.08.2026).
  // E-567: Vorher nur beim ersten Laden (window.location.search) → jetzt bei jeder neuen Adresse (Terminerinnerung, Aufgaben-Karte),
  // und die Karte beginnt leer (Notiz, Rückruf, Häkchen der vorigen Firma gehen nicht mit).
  // E-567 (Prüfrunde 1): dieselbe Sprung-Adresse ein zweites Mal (z. B. derselbe Termin in der Erinnerung, dazwischen eine andere Firma
  // angeklickt) — die Adresse ändert sich nicht, useSearch also auch nicht. Darum zählt auch das Weiterleiten selbst (wouter: pushState).
  useEffect(() => {
    const nochmal = () => {
      const q = window.location.search.replace(/^\?/, "");
      if (/\/agent\/firmen\/?$/.test(window.location.pathname) && /(^|&)(firma|person)=/.test(q) && q === sprungSuche.current) setSprungNochmal((n) => n + 1);
    };
    window.addEventListener("pushState", nochmal);
    return () => window.removeEventListener("pushState", nochmal);
  }, []);
  useEffect(() => {
    sprungSuche.current = suchParam;
    const p = new URLSearchParams(suchParam);
    const firma = Number(p.get("firma"));
    const person = Number(p.get("person"));
    if (!(firma > 0) && !(person > 0)) return;
    // E-567 (Prüfrunde 1): Nur die letzte Anfrage zählt — und tippt jemand inzwischen eine andere Firma an, gewinnt der Klick.
    const nr = ++sprungAnfrage.current;
    const vorher = gewaehlt.current;
    void (async () => {
      const r = await api(firma > 0 ? `/agent/firmen/${firma}` : `/agent/firmen/zu-person/${person}`);
      if (nr !== sprungAnfrage.current || gewaehlt.current !== vorher) return;
      if (r.ok && r.json?.firma && r.json.firma.id === gewaehlt.current) {
        // E-567 (Prüfrunde 1): Diese Firma ist schon offen (z. B. Klick auf ihren Namen in der Terminerinnerung, während du tippst) —
        // nur frisch holen und zeigen; Notiz, Felder, Rückruf und Häkchen bleiben stehen (vorher wurde alles geleert).
        setAktiv(r.json.firma); setVerlauf(r.json.verlauf || []); setLead(r.json.lead ?? null); setKopf(r.json.kopf ?? null); setKarteFehler(null);
        karteZeigen(false);
      } else if (r.ok && r.json?.firma) {
        gewaehlt.current = r.json.firma.id;
        setNotiz(""); setNotizFelder({}); setFelderAuf(false); setWaJa(false); setVorbereitung(null); setAngebotAuf(false); setJustin(null); setPaAuf(false);
        setRueckruf(null); setMeldung(null); setKarteFehler(null); setAlleVerlauf(false);
        setAktiv(r.json.firma); setVerlauf(r.json.verlauf || []); setLead(r.json.lead ?? null); setKopf(r.json.kopf ?? null);
        karteZeigen(true);
      } else {
        const text = r.json?.error ? `${String(r.json.error).replace(/\.$/, "")} — bitte such sie über das Suchfeld.` : "Diese Firma wurde nicht gefunden — bitte such sie über das Suchfeld.";
        // Nur Aufbauten im neuen Rahmen zählen — im ersten (alte Fläche) gibt es noch keine Meldung im Bild.
        const doppelt = neuerRahmen && letzterSprung.q === suchParam && Date.now() - letzterSprung.am < 4000;
        if (neuerRahmen) letzterSprung = { q: suchParam, am: Date.now() };
        // Der Satz steht an der Suche und schickt dich dorthin — also Liste und Suchfeld zeigen (nicht Leitfaden oder die offene Karte am Handy).
        setMobilAkte(false); setLeitfadenAuf(false); setLeitfadenBlatt(false);
        window.setTimeout(() => document.querySelector<HTMLElement>(".r-firmen .fk-suche")?.focus({ preventScroll: true }), 160);
        if (doppelt) { meldNr.current += 1; setMeldung({ text, wo: "sprung", art: "fehler", nr: meldNr.current }); }
        else sag(text, "sprung", "fehler");
      }
    })();
  }, [suchParam, sprungNochmal]); // eslint-disable-line react-hooks/exhaustive-deps

  // E-476 Scheibe 5: „Termin vereinbart“ ohne Termin im Kalender gibt es bei einem Business-Lead nicht — dann öffnet sich
  // „Termin bei Justin eintragen“, die Notiz wandert als „Was er selbst erzählt hat“ mit.
  // E-556 (08.12.2026): Vorher „… und Justin die Anruf-Karte“ → nachher die Gesprächsperson (der Knopf behält seinen Namen).
  // E-567: Das Eintragen ist jetzt ein Fenster — es geht direkt auf, der Hinweis steht oben im Fenster (vorher „unten …“ ganz oben auf der Seite).
  const zuJustinTermin = async (text: string) => {
    const offen = justin ? true : await justinOeffnen();
    if (!offen) return;
    if (text.trim()) setJText(text.trim());
    sag("„Termin vereinbart“ gibt es nur mit einem Termin im Kalender. Trag hier die Zeit ein, die ihr eben ausgemacht habt: Dann steht das Erstgespräch im Kalender der Gesprächsperson, er bekommt die Bestätigung, und wer das Erstgespräch führt, bekommt deine Notiz.", "termin-dialog", "hinweis");
  };

  const ergebnis = async (wert: string) => {
    if (!aktiv) return;
    const fuer = aktiv.id;
    // Business-Lead: bei „erreicht — Interesse/Termin“ zwei, drei Sätze Pflicht (E-556: wer das Erstgespräch führt, liest sie
    // vorher — vorher stand hier „Justin liest sie vor dem Gespräch“).
    if (lead && (PFLICHT_NOTIZ_ERGEBNISSE as readonly string[]).includes(wert) && notiz.trim().length < ERZAEHLT_MIN) {
      return sag("Bitte zuerst zwei, drei Sätze ins Notizfeld: Was hat er selbst erzählt? Wer ist er, was will er, wie groß, wie ernst?", "notiz", "fehler", "Bitte zuerst zwei, drei Sätze ins Notizfeld.");
    }
    if (lead && wert === "erreicht_termin" && !lead.terminGebucht) return void zuJustinTermin(notiz);
    // E-487: Der eingetragene Rückruf fährt nur bei „Erreicht — Interesse“, „Nicht erreicht“ und „Mailbox“ mit.
    const mitRueckruf = !!rueckruf?.tag && (RUECKRUF_ERGEBNISSE as readonly string[]).includes(wert);
    // E-487: Das WhatsApp-Ja fährt nur nach „Erreicht — Interesse“ oder „Termin vereinbart“ mit (Nachbesserung: nicht nach
    // „macht den Antrag“ — dort schreibt Mara nicht).
    const mitWa = !!lead && waJa && WA_JA_ERGEBNISSE.includes(wert);
    setLaeuft(wert);
    const r = await api(`/agent/firmen/${aktiv.id}/anruf`, {
      method: "POST",
      body: JSON.stringify({
        ergebnis: wert, notiz: notiz.trim() || undefined, felder: lead ? { ...notizFelder, ...(mitWa ? { whatsapp_ja: true } : {}) } : undefined,
        wiedervorlage: mitRueckruf ? rueckruf!.tag : undefined, rueckrufZeit: mitRueckruf ? (rueckruf!.zeit || undefined) : undefined,
      }),
    });
    setLaeuft(null);
    if (!r.ok) {
      if (r.json?.feld === "termin") return void zuJustinTermin(notiz);
      // E-567: Fehler am Feld (Notiz, Rückruf), sonst direkt unter den Ergebnis-Knöpfen.
      const am: Ort = r.json?.feld === "notiz" ? "notiz" : r.json?.feld === "rueckruf" ? "rueckruf" : "ergebnis";
      return sag(r.json?.error || "Konnte das Ergebnis nicht speichern.", am, "fehler", undefined, fuer);
    }
    // E-567: Ist inzwischen eine andere Firma offen, bleiben deren Eingaben stehen.
    if (gewaehlt.current === fuer) { setNotiz(""); setNotizFelder({}); setFelderAuf(false); setRueckruf(null); setWaJa(false); }
    // E-556 Runde 2 (Fund K4): Die Begrüßung ist eine feste Vorlage — führt die Gesprächsperson, geht sie erst als …_v2, sobald
    // Meta sie freigibt (vorher stand hier ohne Bedingung „Mara schreibt ihm (8–20 Uhr)“).
    // E-580 Punkt 3: nach „Nicht erreicht“/„Mailbox“ — hat Mara einmal auf WhatsApp geschrieben? Der Grund nur bei einer Business-Nummer
    // (eine kalte Firmenliste ohne Ja zu WhatsApp bekommt keinen Satz), und nie „Schalter aus“.
    const ne = r.json?.waNichtErreicht as { gesendet?: boolean; grund?: string | null; nummer?: string | null } | null | undefined;
    const neSatz = ne?.gesendet ? " Mara hat ihm einmal auf WhatsApp geschrieben (mit seinem Link für eine neue Zeit)."
      : ne?.nummer && ne?.grund ? ` Keine WhatsApp „nicht erreicht“: ${ne.grund}.` : "";
    const waSatz = (mitWa
      ? (r.json?.whatsapp?.gemerkt ? ` WhatsApp-Ja ist gemerkt — ${WA_BEDINGUNG}` : ` WhatsApp-Ja NICHT gemerkt: ${r.json?.whatsapp?.grund || "bitte noch einmal"}`)
      : !(waJa && lead) ? ""
      : wert === "erreicht_antrag" ? " Das WhatsApp-Ja ist nicht gemerkt: Bei „macht den Antrag“ schreibt Mara nicht auf WhatsApp — ihn führt die Info-Mail mit dem Link."
      : " Das WhatsApp-Ja zählt nur nach „Erreicht — Interesse“ oder „Termin vereinbart“ — es ist nicht gemerkt.") + neSatz;
    // E-567: kurz für die Meldung im Bild — zuerst das Ergebnis; die ganzen Sätze stehen an den Knöpfen.
    const wort = ERGEBNIS_KNOEPFE.find(([w]) => w === wert)?.[1] ?? wert;
    // E-567 (Prüfrunde 1): Das Datum endet schon mit einem Punkt („Sa., 12.12.“) — vorher stand ohne Uhrzeit „12.12.. Bis dahin“.
    if (mitRueckruf) sag(`Festgehalten — Rückruf am ${tagKurz(rueckruf!.tag!)}${rueckruf!.zeit ? `, ${rueckruf!.zeit} Uhr (10 Minuten vorher kommt eine Mail).` : ""} Bis dahin ist die Firma aus „Jetzt dran“ raus. Nächster Anruf.${waSatz}`,
      "ergebnis", "gut", `Gespeichert: ${wort} · Rückruf ${tagKurz(rueckruf!.tag!)}${rueckruf!.zeit ? `, ${rueckruf!.zeit} Uhr.` : ""}`, fuer);
    // E-556 (08.12.2026): Vorher „Justin liest deine Sätze vor dem Gespräch“ nach jedem „erreicht“ (auch „kein Interesse“) →
    // nachher nur nach „Interesse“/„Termin“ (die Pflicht-Notiz), und es liest, wer das Erstgespräch führt.
    else sag(lead && (PFLICHT_NOTIZ_ERGEBNISSE as readonly string[]).includes(wert) ? `Festgehalten — wer das Erstgespräch führt, liest deine Sätze vorher.${waSatz} Nächster Anruf.` : `Festgehalten — nächster Anruf.${waSatz}`,
      "ergebnis", "gut", `Gespeichert: ${wort}.`, fuer);
    if (wert === "erreicht_antrag") sag(`Stark! Status „Antrag läuft“ — schick ihm gleich die Info-Mail mit dem Link.${waSatz}`, "ergebnis", "gut", "Stark! Status „Antrag läuft“ — jetzt die Info-Mail schicken.", fuer);
    await laden();
    if (gewaehlt.current !== fuer) return;
    const neu = await api(`/agent/firmen/${aktiv.id}`);
    if (neu.ok && gewaehlt.current === fuer) { setAktiv(neu.json.firma); setVerlauf(neu.json.verlauf || []); setLead(neu.json.lead ?? null); setKopf(neu.json.kopf ?? null); setRueckNachladen((n) => n + 1); }
  };

  const infoMail = async () => {
    if (!aktiv) return;
    const fuer = aktiv.id;
    setLaeuft("mail");
    const r = await api(`/agent/firmen/${aktiv.id}/mail`, { method: "POST", body: "{}" });
    setLaeuft(null);
    // E-476 Scheibe 4: als „FIAON Global“ — ein Business-Lead bekommt keine Preisliste, sondern seinen Terminlink.
    // E-556 (08.12.2026), vorher → nachher: „mit seinem Terminlink bei Justin“ → fürs Erstgespräch (die Mail nennt, wer es
    // führt); Kaltakquise „Antworten gehen an Justin“ → an die Adresse, die die Route wirklich setzt (deine Firmenadresse,
    // ohne Visitenkarte welcome@) — Antworten an Justin gehen nur bei einem Business-Lead.
    // Runde 2 (Fund K6): dazu die Fassung, die hinausging (Land der Anfrage, sonst Vorwahl oder Mail-Endung; unklar = vorsichtig).
    const fassung = INFO_MAIL_FASSUNG_WORT[r.json?.fassung as InfoMailFassung] ?? null;
    const alsFassung = fassung ? ` — ${fassung}` : "";
    sag(r.ok
      ? (r.json?.lead ? `Info-Mail ist raus (FIAON Global, ohne Preisliste, mit seinem Terminlink fürs Erstgespräch${alsFassung}) — Antworten gehen an Justin, Justins Nachfass endet damit.`
        : `Info-Mail ist raus — als FIAON Global mit deinem Namen${alsFassung}; Antworten gehen an ${r.json?.antwortAn || "deine Firmenadresse"}.`)
      : (r.json?.error || "Mail fehlgeschlagen."), "mail", r.ok ? "gut" : "fehler", r.ok ? "Info-Mail ist raus." : undefined, fuer);
    // E-567, vorher → nachher: `void oeffnen(aktiv)` lud die Karte neu UND leerte still Notiz, Häkchen, KI-Vorbereitung und offene
    // Klappen → nur die Daten der Karte frisch holen (Verlauf mit der Mail); was du eingetippt hast, bleibt stehen.
    if (r.ok && gewaehlt.current === fuer) {
      const neu = await api(`/agent/firmen/${aktiv.id}`);
      if (neu.ok && gewaehlt.current === fuer) { setAktiv(neu.json.firma); setVerlauf(neu.json.verlauf || []); setLead(neu.json.lead ?? null); setRueckNachladen((n) => n + 1); }
    }
  };

  // ── E-476 Scheibe 3: „Termin bei Justin eintragen“ ─────────────────────────
  // E-567: gibt zurück, ob das Fenster jetzt offen ist (zuJustinTermin zeigt den Hinweis nur dann).
  const justinOeffnen = async (): Promise<boolean> => {
    if (!aktiv) return false;
    if (justin) { setJustin(null); return false; }
    const fuer = aktiv.id;
    // E-567 (Prüfrunde 1): der zuletzt geklickte Knopf — Safari gibt Knöpfen beim Klick keinen Fokus (document.activeElement = body).
    terminVorher.current = letzterKnopf.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setLaeuft("justin");
    const r = await api(`/agent/firmen/${aktiv.id}/justin-zeiten`);
    setLaeuft(null);
    // E-567: inzwischen eine andere Firma offen → kein Fenster mit den Daten der vorigen.
    if (gewaehlt.current !== fuer) return false;
    if (!r.ok) { sag(r.json?.error || "Die freien Zeiten konnten nicht geladen werden.", "termin-knopf", "fehler", undefined, fuer); return false; }
    setJustin(r.json);
    setJWahl({ tag: r.json.tage?.[0]?.tag ?? null, zeit: null });
    // E-476 Nachbesserung (Gutachten Betreiber, Mangel 4): „Was er selbst erzählt hat“ vorbefüllt — mit dem, was schon im
    // Notizfeld steht, sonst der letzten Anruf-Notiz (keine zweite Notiz tippen).
    const letzteAnrufNotiz = String((verlauf ?? []).find((v: any) => v?.art === "anruf" && String(v?.notiz ?? "").trim())?.notiz ?? "");
    setJText(notiz.trim() || letzteAnrufNotiz); setJFelder({}); setJEinsch(""); setJFehler(""); setJFeld(null);
    setJKontakt({ name: aktiv.ansprechpartner || "", email: aktiv.email || "", telefon: aktiv.telefon || "" });
    return true;
  };
  /** E-567: der Wert eines Felds im Termin-Fenster (für „Fehler erledigt?“). */
  const jWertVon = (feld: string | null): string =>
    feld === "text" ? jText : feld === "einsch" ? jEinsch : feld === "zeit" ? `${jWahl.tag ?? ""}|${jWahl.zeit ?? ""}`
      : feld === "name" || feld === "email" || feld === "telefon" ? jKontakt[feld] : "";
  /** E-567: ein Fehler im Termin-Fenster — mit dem Feld, an dem er steht. */
  const jFalsch = (feld: string | null, text: string) => { jFehlerWert.current = jWertVon(feld); setJFeld(feld); setJFehler(text); setJVersuch((n) => n + 1); };

  const justinEintragen = async () => {
    if (!aktiv || !jWahl.tag || !jWahl.zeit) return jFalsch("zeit", "Bitte zuerst Tag und Uhrzeit wählen.");
    // E-556 (08.12.2026): Vorher „Justin liest das vor dem Gespräch“ → nachher, wer das Erstgespräch führt.
    if (jText.trim().length < ERZAEHLT_MIN) return jFalsch("text", "Bitte zwei, drei Sätze: Wer ist er, was will er, wie groß, wie ernst? Wer das Erstgespräch führt, liest das vorher.");
    if (!jEinsch) return jFalsch("einsch", "Bitte die Einschätzung wählen: heiß, warm oder kalt.");
    setJFehler(""); setJFeld(null); setLaeuft("justin-eintragen");
    const fuer = aktiv.id;
    // E-487: das Häkchen „Möchte auch per WhatsApp“ fährt mit — dann kommt die Terminbestätigung auch auf WhatsApp.
    const mitWa = !!lead && waJa;
    const r = await api(`/agent/firmen/${aktiv.id}/justin-termin`, {
      method: "POST",
      body: JSON.stringify({ tag: jWahl.tag, zeit: jWahl.zeit, erzaehlt: jText, felder: { ...jFelder, ...(mitWa ? { whatsapp_ja: true } : {}) }, einschaetzung: jEinsch, ...jKontakt }),
    });
    setLaeuft(null);
    if (!r.ok) {
      const belegt = !!r.json?.grund && ["nicht_angeboten", "belegt", "tag_voll"].includes(r.json.grund);
      jFalsch(belegt ? "zeit" : J_FELD[String(r.json?.feld ?? "")] ?? null, r.json?.error || "Der Termin ist NICHT eingetragen. Bitte noch einmal versuchen.");
      // E-567 (Prüfrunde 1): Wurde das Fenster während „Trage ein …“ geschlossen, stünde der Fehler nur im zugeklappten Fenster — dann
      // steht er am Knopf „Termin bei Justin eintragen“ und kurz als Meldung im Bild. (Bei „belegt“ geht das Fenster mit neuen Zeiten wieder auf.)
      if (!belegt && !terminOffen.current) sag(r.json?.error || "Der Termin ist NICHT eingetragen. Bitte noch einmal versuchen.", "termin-knopf", "fehler", undefined, fuer);
      if (belegt) {
        const neu = await api(`/agent/firmen/${aktiv.id}/justin-zeiten`);
        if (neu.ok) { setJustin(neu.json); setJWahl({ tag: neu.json.tage?.[0]?.tag ?? null, zeit: null }); }
      }
      return;
    }
    // E-556 Runde 2: der Modus der Zeiten, mit denen eben gebucht wurde (justin-zeiten → kalender.modus) — „justin“ heißt,
    // Justin führt selbst. `justin` ist hier noch der Stand vor setJustin(null) (derselbe Durchlauf).
    const fuehrtJustin = justin?.modus === "justin";
    terminEingetragen.current = terminOffen.current;
    setJustin(null); setNotiz(""); setNotizFelder({}); setFelderAuf(false); setWaJa(false);
    // E-556 Runde 2 (Fund K4), vorher → nachher: „die Bestätigung kommt auch auf WhatsApp (8–20 Uhr)“ ohne Bedingung → per Mail hat
    // er sie (globalTerminBuchen), auf WhatsApp erst mit der freigegebenen Vorlage (führt die Gesprächsperson: fiaon_gl_termin_v2).
    const waSatz = mitWa ? (r.json?.whatsapp?.gemerkt ? ` WhatsApp-Ja ist gemerkt — ${WA_BEDINGUNG}` : ` WhatsApp-Ja NICHT gemerkt: ${r.json?.whatsapp?.grund || "bitte noch einmal"}`) : "";
    // E-476 Nachbesserung (Gutachten Betreiber, Mangel 4): der Anruf zählt mit — kein zweiter Klick auf „Termin vereinbart“.
    // E-556 (08.12.2026): Vorher „… bekommt „Termin steht““ → nachher „bekommt das Erstgespräch mit deiner Notiz“.
    // Runde 2, gegen den Code von globalTerminBuchen (server/lib/fiaon-global-termin.ts) geprüft: führt Justin (Modus „justin“),
    // bekommt er „Termin steht“ mit deiner Notiz (D2, 60 Minuten vorher die Anruf-Karte); sonst bekommt die Gesprächsperson das
    // Erstgespräch als Aufgabe mit Mail, samt deiner Notiz (auftragFuerKunden).
    const wer = fuehrtJustin ? `${r.json.bei} bekommt „Termin steht“ mit deiner Notiz` : `${r.json.bei} bekommt das Erstgespräch als Aufgabe mit Mail, samt deiner Notiz`;
    // E-567: Das Fenster geht zu; die Bestätigung steht oben in der Karte (dorthin wird gescrollt) und kurz als Meldung im Bild.
    sag(`Eingetragen: ${r.json.datumText}, ${r.json.uhrzeit} Uhr bei ${r.json.bei}. Der Lead hat die Bestätigung per Mail, dein Auftrag ist zu, ${wer}${r.json.anrufEingetragen ? " — und dein Anruf „erreicht — Termin vereinbart“ ist mit eingetragen" : ""}.${waSatz}`,
      "termin", "gut", `Termin eingetragen: ${r.json.datumText}, ${r.json.uhrzeit} Uhr bei ${r.json.bei}.`, fuer);
    await laden();
    if (gewaehlt.current !== fuer) return;
    const neu = await api(`/agent/firmen/${aktiv.id}`);
    if (neu.ok && gewaehlt.current === fuer) { setAktiv(neu.json.firma); setVerlauf(neu.json.verlauf || []); setLead(neu.json.lead ?? null); setKopf(neu.json.kopf ?? null); setRueckNachladen((n) => n + 1); }
  };

  const linkKopierenLead = async (link: string) => {
    try { await navigator.clipboard.writeText(link); sag("Persönlicher Terminlink kopiert — z. B. für WhatsApp. Name und Nummer sind dort schon eingetragen.", "terminlink"); }
    catch { sag(`Kopieren nicht möglich — Link: ${link}`, "terminlink", "fehler"); }
  };

  const vorbereiten = async (erzwingen = false) => {
    if (!aktiv) return;
    const fuer = aktiv.id;
    setLaeuft("vorbereitung");
    const r = await api(`/agent/firmen/${aktiv.id}/vorbereitung`, { method: "POST", body: JSON.stringify({ erzwingen }) });
    setLaeuft(null);
    // E-567: Die KI braucht ein paar Sekunden — ist inzwischen eine andere Firma offen, gehört die Antwort nicht auf ihre Karte.
    if (gewaehlt.current !== fuer) return;
    if (r.ok) setVorbereitung(r.json.vorbereitung);
    else sag(r.json?.error || "Vorbereitung gerade nicht möglich.", "vorbereitung", "fehler", undefined, fuer);
  };

  /**
   * E-567: Kam der Klick aus dem Kasten „Angebot gemeinsam öffnen“? Dann steht die Rückmeldung dort, sonst unter den Knöpfen.
   * Prüfrunde 1: nach dem zuletzt geklickten Knopf (vorher document.activeElement — Safari gibt Knöpfen beim Klick keinen Fokus, die
   * Rückmeldung landete dann über dem langen Kasten).
   */
  const linkOrt = (): Ort => (letzterKnopf.current?.closest(".fk-angebot") ? "link-kasten" : "link");

  // E-556 (08.12.2026), vorher → nachher: Hier standen `abschliessen` („Abschluss am Telefon“: Bestellung mit Katalogpreis über
  // POST /agent/firmen/:id/abschluss — die Route antwortet jetzt 410) und der Auftragslink je Paket (globalStartUrl). Nachher
  // kopiert der Knopf den Honorarrechner: Dort wählt der Kunde seinen Rahmen, sieht sein Honorar und fordert sein Angebot an —
  // englisch, wenn er englisch angefragt hat. Deutet die Nummer auf Österreich oder ein anderes Land, sagt die Meldung das.
  const honorarrechnerKopieren = async () => {
    const link = honorarrechnerUrl(lead?.englisch ? "en" : "de");
    // E-567 (Prüfrunde 1): der Ort der Rückmeldung VOR dem Warten auf die Zwischenablage (danach könnte schon ein anderer Knopf geklickt sein).
    const ort = linkOrt();
    // E-556 Runde 2 (Fund T7): bei einem Lead zuerst das Land seiner Anfrage (vorher nur Vorwahl und Mail-Endung der Karte).
    const land = kartenLand(aktiv, lead);
    const achtung = land === "AT" || land === "ANDERES" ? ` Achtung: ${angebotLandHinweis(land)}` : "";
    try {
      await navigator.clipboard.writeText(link);
      sag(`Honorarrechner-Link kopiert — z. B. für WhatsApp. Gilt für Kunden aus Deutschland und der Schweiz mit Kapital.${achtung}`, ort, "gut", "Honorarrechner-Link kopiert.");
    } catch { sag(`Kopieren nicht möglich — Link: ${link}`, ort, "fehler"); }
  };

  const importieren = async () => {
    setLaeuft("import");
    const r = await api("/agent/firmen/import", { method: "POST", body: JSON.stringify({ text: importText }) });
    setLaeuft(null);
    if (r.ok) {
      // E-567: dazu die Zeilen, die ohne Firmennamen ausgelassen wurden (der Server zählt sie schon: uebersprungen).
      const neu = Number(r.json.neu || 0);
      const doppelt = Number(r.json.doppelt || 0);
      const leer = Number(r.json.uebersprungen || 0);
      const rest = [doppelt > 0 ? `${anzahl(doppelt, "doppelte", "doppelte")} übersprungen` : "", leer > 0 ? `${anzahl(leer, "Zeile", "Zeilen")} ohne Firmennamen ausgelassen` : ""].filter(Boolean).join(", ");
      // E-567 (Prüfrunde 1): Kam keine neue Firma dazu, ist das kein Erfolg — ruhig mit „i“ (vorher grün mit Haken: „0 neue Firmen aufgenommen …“).
      const warum = [doppelt > 0 ? "Doppelt heißt: dieselbe Firma mit derselben Nummer oder Mail ist schon da." : "", leer > 0 ? "Der Firmenname gehört an den Anfang jeder Zeile." : ""].filter(Boolean).join(" ");
      if (neu === 0) sag(`Keine neue Firma aufgenommen${rest ? ` — ${rest}` : ""}.${warum ? ` ${warum}` : ""}`, "liste", "hinweis");
      else sag(`${anzahl(neu, "neue Firma", "neue Firmen")} aufgenommen${rest ? `, ${rest}` : ""}.`, "liste");
      // Die Zeile steht über der Liste — links also die Liste zeigen (nicht den Leitfaden).
      setImportText(""); setImportAuf(false); setLeitfadenAuf(false); void laden();
    // E-567 (Prüfrunde 1): Wurde das Fenster während „Lese ein …“ geschlossen, steht der Fehler an der Liste (mit Meldung im Bild).
    } else sag(r.json?.error || "Import fehlgeschlagen.", importOffen.current ? "import" : "liste", "fehler");
  };

  /**
   * E-567: „Fällige Rückrufe“ antippen → die Liste ohne Suchtext. Prüfrunde 1, vorher → nachher: „Jetzt dran“ → „Alle“. Die Zahl zählt das
   * ganze Team, „Jetzt dran“ zeigt aber nur deine und freie Firmen — dort fand man sie nicht wieder. „Alle“ stellt fällige Rückrufe nach oben.
   * Der Fokus geht auf den Reiter (die Kachel liegt danach außerhalb des Bildes).
   */
  const faelligeZeigen = () => {
    setFilter("alle"); setSuche(""); setLeitfadenAuf(false);
    window.requestAnimationFrame(() => {
      spalteRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
      spalteRef.current?.querySelector<HTMLElement>(".r-firmen-reiter button.an")?.focus({ preventScroll: true });
    });
  };
  /** E-567: Leitfaden aus dem Seitenkopf — die linke Spalte zeigt ihn (am Handy die eigene Ansicht). Der Fokus geht auf den Schalter darüber. */
  const leitfadenZeigen = (an: boolean) => {
    setLeitfadenAuf(an); setMobilAkte(false);
    window.requestAnimationFrame(() => {
      spalteRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
      spalteRef.current?.querySelector<HTMLElement>(".r-firmen-schalter button[aria-pressed='true']")?.focus({ preventScroll: true });
    });
  };
  /** E-567: ↑/↓ wandert durch die Liste (nur der Fokus — geöffnet wird erst mit Enter, das Öffnen zählt im Lead-Takt). */
  const listeTasten = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const knoepfe = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button.r-firmen-zeile"));
    const i = knoepfe.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    knoepfe[Math.max(0, Math.min(knoepfe.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus();
  };
  /** E-567: die Firma nach der eben bearbeiteten — auch wenn die bearbeitete aus der Liste verschwunden ist. */
  const naechsteFirma = (): any | null => {
    if (!aktiv) return null;
    const i = firmen.findIndex((f) => f.id === aktiv.id);
    if (i >= 0) return firmen[i + 1] ?? null;
    const alt = vorigeListe.current;
    const j = alt.findIndex((f) => f.id === aktiv.id);
    for (const f of j >= 0 ? alt.slice(j + 1) : []) { const da = firmen.find((x) => x.id === f.id); if (da) return da; }
    return firmen.find((f) => f.id !== aktiv.id) ?? null;
  };

  const anrufe = Number(zahlen.anrufe_heute || 0);
  const ziel = Number(zahlen.ziel || 50);
  const ring = Math.min(1, anrufe / ziel);
  // E-556: der Länder-Hinweis in „Angebot gemeinsam öffnen“ (Vorwahl, sonst Mail-Endung). Runde 2 (T7): Lead zuerst das Land seiner Anfrage.
  const angebotHinweis = aktiv ? angebotLandHinweis(kartenLand(aktiv, lead)) : null;
  // E-556 Runde 3 (Funde K2-16 und K2-1): die Zeile unter „Info-Mail senden“ — welche Fassung für diese Karte gilt (dasselbe Land wie
  // die Route: Anfrage → Vorwahl → Mail-Endung). Österreich ohne Anfrage und ohne erreichtes Gespräch (der letzte Anruf im Verlauf):
  // keine Kaltakquise-Mail, der Knopf ist aus. Solange der Verlauf lädt, gilt „kein erreichtes Gespräch“.
  const letzterAnruf = (verlauf ?? []).find((v: any) => v?.art === "anruf");
  // Runde 4 (Gegenprüfung 3, Fund 3): „erreicht“ heißt für diese Sperre sein Ja (infoMailNachJa) — nicht „Erreicht — kein Interesse“.
  const mailHinweis = aktiv ? infoMailHinweis({ land: kartenLand(aktiv, lead), lead: karteIstLead(aktiv, lead), erreicht: infoMailNachJa(letzterAnruf?.ergebnis) }) : null;
  // Runde 4 (Gegenprüfung 3, Fund 4): der Hinweis „Österreich: keine Kaltakquise“ AUF der Karte, über der Nummer — auch ohne E-Mail.
  const atKaltHinweis = aktiv ? kaltakquiseAtHinweis({ land: kartenLand(aktiv, lead), lead: karteIstLead(aktiv, lead) }) : false;
  // ── E-567: was die Ansicht daraus macht ──
  const istLeadKarte = aktiv ? karteIstLead(aktiv, lead) : false;
  const notizLaenge = notiz.trim().length;
  const jZeiten: string[] = justin?.tage?.find((t: any) => t.tag === jWahl.tag)?.zeiten ?? [];
  const sichtbarerVerlauf = verlauf ? (alleVerlauf ? verlauf : verlauf.slice(0, 10)) : [];
  const naechste = meldung?.wo === "ergebnis" && meldung.art === "gut" ? naechsteFirma() : null;

  /** E-567: die Rückmeldung an ihrem Ort — grün mit Haken oder rot, mit „×“ zum Schließen; bleibt bis zur nächsten Aktion stehen. */
  const rueck = (wo: Ort | Ort[], extra?: ReactNode) => {
    if (!meldung || !(Array.isArray(wo) ? wo.includes(meldung.wo) : meldung.wo === wo)) return null;
    const gut = meldung.art === "gut";
    const fehler = meldung.art === "fehler";
    return (
      // E-567 (Prüfrunde 1): data-rueck-ort + tabIndex — nach „Termin eingetragen“ bekommt die Bestätigung oben in der Karte den Fokus.
      <div key={`rueck-${meldung.nr}`} className={`r-firmen-rueck${gut ? " on-gut" : fehler ? " fehler" : " hinweis"}`} role={fehler ? "alert" : "status"} data-rueck-nr={meldung.nr} data-rueck-ort={meldung.wo}
           tabIndex={meldung.wo === "termin" ? -1 : undefined} data-fiaon="firmen-rueckmeldung">
        <span className="r-firmen-rueck-zeichen" aria-hidden="true">{gut ? <Haken /> : fehler ? "!" : "i"}</span>
        <span className={`r-firmen-rueck-text${fehler ? " on-fehlertext" : ""}`}>{meldung.text}{extra}</span>
        {/* data-zu: in einem Fenster bekommt nicht dieses „×“ den ersten Fokus, sondern das erste Feld oder die erste Wahl (Baustein Dialog). */}
        <button type="button" className="r-firmen-rueck-zu" data-zu aria-label="Rückmeldung schließen" title="Schließen" onClick={() => setMeldung(null)}>×</button>
      </div>
    );
  };
  /** E-567: der Fehler im Termin-Fenster direkt am Feld. */
  const jFehlerAm = (feld: string) => (jFehler && jFeld === feld ? <p className="on-fehlertext r-firmen-feldfehler" role="alert">{jFehler}</p> : null);

  // Der Leitfaden: Kundensätze normal, Anweisungen an dich kursiv — in der linken Spalte (Rechner) und im Blatt (Handy, aus der Karte).
  const leitfadenInhalt = (
    <div className="r-firmen-leitfaden fk-leitfaden" data-fiaon="firmen-leitfaden">
      <p className="r-firmen-lf-satz">Acht Abschnitte zum Aufklappen. Kundensätze stehen normal, Anweisungen an dich kursiv.</p>
      {LEITFADEN.map((b, i) => (
        <details key={b.t} className="r-firmen-lf-block" style={{ ["--i" as any]: i }} open={i === 0}>
          <summary><em aria-hidden="true">{i + 1}</em><span>{b.t}</span><i aria-hidden="true">›</i></summary>
          <div>{b.s.map((satz, j) => <p key={j} style={satz.kunde ? undefined : ANWEISUNG_STIL}>{satz.text}</p>)}</div>
        </details>
      ))}
    </div>
  );

  return (
    <Seite className={`r-firmen${neuerRahmen ? "" : " im-alten-rahmen"}${mobilAkte && aktiv ? " akte-auf" : ""}`}>
      <Seitenkopf
        auge="FIAON Global · Firmen"
        titel="Firmen"
        unter="Wähl eine Firma, ruf an und klick danach das Ergebnis – das System merkt sich alles."
        tun={<>
          <button type="button" className="on-leise-knopf" aria-pressed={leitfadenAuf} onClick={() => leitfadenZeigen(!leitfadenAuf)}>
            <BookOpen size={16} aria-hidden="true" />Leitfaden
          </button>
          <button type="button" className="on-leise-knopf" aria-haspopup="dialog" onClick={() => setImportAuf(!importAuf)}>
            <Upload size={16} aria-hidden="true" />Firmen einfügen
          </button>
        </>}
      />

      {/* ── C · Kacheln: je EINE dünne Zahl. Die dunkle Kachel ist die einzige dunkle Stelle der Seite (der Tagesring).
          E-567 (Prüfrunde 1): Am Handy ohne die kleine Zeile darunter (die Liste beginnt früher) — das Wichtigste steht dort klein
          neben der Zahl („von 50“, „im Team“). Am Rechner bleibt die Zeile. ── */}
      <div className="on-kennzahlen r-firmen-kacheln" data-fiaon="firmen-kacheln">
        <div className={`on-kennzahl blau r-firmen-ring ${RUNDGANG_ZIEL.ring}`} style={{ ["--i" as any]: 0 }} role="group" aria-label={`${anrufe} von ${ziel} Anrufen heute`}>
          <span>Anrufe heute</span>
          <b><Zahl n={anrufe} /><em className="r-firmen-zusatz nur-handy">von {ziel}</em></b>
          <small>von {ziel} · dein Tagesziel</small>
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="27" className="r-firmen-ring-grund" />
            <circle cx="32" cy="32" r="27" className="r-firmen-ring-wert" strokeDasharray={`${(ring * 169.6).toFixed(1)} 169.6`} />
          </svg>
        </div>
        <div className="on-kennzahl r-firmen-kachel" style={{ ["--i" as any]: 1 }} title="Deine Termine und Anträge seit Montag">
          <span>Treffer diese Woche</span>
          <b><Zahl n={Number(zahlen.treffer_woche || 0)} /></b>
          <small>deine Termine und Anträge</small>
        </div>
        <button type="button" className="on-kennzahl r-firmen-kachel" style={{ ["--i" as any]: 2 }} onClick={faelligeZeigen}
                title="Zeigt alle Firmen — fällige Rückrufe stehen oben."
                aria-label={`Fällige Rückrufe im ganzen Team: ${Number(zahlen.faellig || 0)} – zeigt alle Firmen, fällige zuerst`}>
          <span>Fällige Rückrufe</span>
          <b><Zahl n={Number(zahlen.faellig || 0)} /><em className="r-firmen-zusatz nur-handy">im Team ›</em></b>
          <small>im ganzen Team · <span className="r-firmen-nowrap">alle zeigen ›</span></small>
        </button>
        <div className="on-kennzahl r-firmen-kachel" style={{ ["--i" as any]: 3 }} title="Firmen, die noch nie angerufen wurden — im ganzen Team">
          <span>Neue Firmen</span>
          <b><Zahl n={Number(zahlen.vorrat_neu || 0)} /><em className="r-firmen-zusatz nur-handy">im Team</em></b>
          <small>noch nie angerufen · ganzes Team</small>
        </div>
      </div>

      {/* ── B · Arbeitsplatz: links Liste oder Leitfaden, rechts die Anruf-Karte (am Handy: Liste → Karte mit „Zur Liste“) ── */}
      <div className={`r-firmen-flaeche${aktiv ? " mit-karte" : ""}${mobilAkte && aktiv ? " akte-offen" : ""}`} data-fiaon="firmen-arbeitsplatz">
        <section className="r-firmen-spalte" ref={spalteRef} aria-label="Firmenliste und Leitfaden">
          <div className="on-segment gross r-firmen-schalter" role="group" aria-label="Was die linke Spalte zeigt">
            <button type="button" aria-pressed={!leitfadenAuf} onClick={() => setLeitfadenAuf(false)}>Liste</button>
            <button type="button" aria-pressed={leitfadenAuf} onClick={() => setLeitfadenAuf(true)}>Leitfaden</button>
          </div>
          {leitfadenAuf ? leitfadenInhalt : (
            <>
              <div className="on-reiter r-firmen-reiter" role="group" aria-label="Welche Firmen die Liste zeigt">
                {[["arbeit", "Jetzt dran"], ["meine", "Meine"], ["alle", "Alle"]].map(([w, l]) => (
                  <button key={w} type="button" className={filter === w ? "an" : ""} aria-pressed={filter === w} onClick={() => setFilter(w)}>{l}</button>
                ))}
              </div>
              <label className="on-suchfeld r-firmen-suche">
                <Search size={16} aria-hidden="true" />
                <input className="fk-suche" type="search" value={suche} onChange={(e) => setSuche(e.target.value)}
                       placeholder="Firma, Name, Ort, E-Mail, Nummer …" aria-label="Firmen durchsuchen" />
              </label>
              {rueck(["sprung", "liste"])}
              {/* E-516: Wer sucht, sucht in ALLEN Firmen — der Reiter gilt nur ohne Suchtext. */}
              <p className="r-firmen-treffer" aria-live="polite">
                {listeLaedt && <span className="r-firmen-laedt" aria-hidden="true" />}
                {listeStand === "laedt" && !firmen.length ? "Lädt die Liste …"
                  : suche.trim() ? `${firmen.length === 1 ? "1 Treffer" : `${firmen.length} Treffer`} in allen Firmen${firmen.length >= 80 ? " (die ersten 80)" : ""}`
                  : `${anzahl(firmen.length, "Firma", "Firmen")} · ${FILTER_SATZ[filter] ?? ""}${firmen.length >= 80 ? " (die ersten 80)" : ""}`}
              </p>
              {listeFehler && listeStand === "ok" && (
                <p className="on-fehlertext r-firmen-listenfehler" role="alert">{listeFehler} Die Liste zeigt den letzten Stand. <button type="button" className="on-text-knopf" onClick={() => void laden()}>Nochmal laden</button></p>
              )}
              <ul className={`${RUNDGANG_ZIEL.liste} r-firmen-liste`} onKeyDown={listeTasten} aria-busy={listeLaedt || undefined} aria-label="Firmen">
                {listeStand === "laedt" && !firmen.length && [0, 1, 2, 3, 4].map((i) => <li key={`s${i}`} className="on-skelett r-firmen-skelett" aria-hidden="true" />)}
                {listeStand === "fehler" && !firmen.length && (
                  <li className="r-firmen-liste-leer">
                    <p className="on-fehlertext" role="alert">{listeFehler || "Die Liste ließ sich nicht laden."}</p>
                    <button type="button" className="on-leise-knopf" onClick={() => void laden()}>Nochmal laden</button>
                  </li>
                )}
                {firmen.map((f, i) => {
                  const [st, ton] = STATUS_TEXT[f.status] || [f.status, "still"];
                  const rr = rueckrufMarke(f);
                  const an = aktiv?.id === f.id;
                  return (
                    <li key={f.id}>
                      <button type="button" id={`r-firmen-z-${f.id}`} className={`on-zeile r-firmen-zeile${an ? " an" : ""}`} aria-current={an ? "true" : undefined}
                              style={{ ["--i" as any]: Math.min(i, 14) }} onClick={() => void oeffnen(f)}>
                        <i className={`on-punkt-farbe ${f.kontakt_gesperrt ? "rot" : rr ? rueckrufPunkt(f.rueckruf_um) : f.pruefung_laeuft && f.status !== "termin" ? "gruen" : PUNKT[ton] ?? "still"}`} aria-hidden="true" />
                        <span className="on-zeile-text fk-liste-wer"><b>{firmaAnzeige(f)}</b><small>{(() => {
                          // E-516: Den echten Namen aus der Anfrage zeigen, wenn die Karte nur „GmbH“, „Selbständig“ o. Ä. heißt.
                          const zweiter = zweiterName(firmaAnzeige(f), f.mappe_firma);
                          const rest = [f.global_am ? "FIAON Global" : null, f.ort, f.branche].filter(Boolean).join(" · ");
                          return zweiter ? <><i>{zweiter}</i>{rest ? ` · ${rest}` : ""}</> : (rest || "—");
                        })()}</small></span>
                        {/* E-567: Ein Rückruf an einem anderen Tag steht in zwei Zeilen („Rückruf“ / „Do., 10.12., 10:00“) — sonst drückt er den Namen zusammen. */}
                        {/* E-580: „Nicht mehr kontaktieren“ geht vor jeden Status (in „Jetzt dran“ stehen Gesperrte gar nicht). */}
                        {f.kontakt_gesperrt
                          ? <span className="on-zeile-meta" data-fiaon="kontakt-sperre-zeile" title={KONTAKT_SPERRE_WORTE.marke}>{KONTAKT_SPERRE_WORTE.markeKurz}</span>
                          : f.pruefung_laeuft && !rr && f.status !== "termin"
                          // E-692: E-Mail und WhatsApp führen ihn durch seine Prüfung — kein Anruf nötig.
                          ? <span className="on-zeile-meta" title={PRUEFUNG_LAEUFT_HINWEIS}>Prüfung läuft</span>
                          : <span className="on-zeile-meta">{rr && rr.includes(",") ? <span className="r-firmen-rr"><span>Rückruf</span><span>{rr.replace(/^Rückruf /, "")}</span></span> : (rr ?? st)}</span>}
                      </button>
                    </li>
                  );
                })}
                {listeStand === "ok" && !firmen.length && (
                  <li className="r-firmen-liste-leer">
                    {suche.trim()
                      ? <p className="r-firmen-leise">Keine Firma passt zu „{suche.trim()}“ — gesucht in Firma, Ansprechpartner, Person, E-Mail, Website, Ort, Branche, Nummer und Firma aus der Anfrage.</p>
                      : <Leer titel={filter === "arbeit" ? "Gerade ist niemand dran." : filter === "meine" ? "Dir ist noch keine Firma zugeteilt." : "Noch keine Firmen da."}
                              text={filter === "alle" ? "Neue Anfragen kommen von selbst. Für die Kaltakquise fügst du eine Liste ein."
                                : filter === "arbeit" && Number(zahlen.in_pruefung || 0) > 0
                                ? `${Number(zahlen.in_pruefung) === 1 ? "Ein Lead ist" : `${Number(zahlen.in_pruefung)} Leads sind`} gerade in der Prüfung: E-Mail und WhatsApp führen sie von selbst. Möchte jemand Hilfe, steht er hier. Alle findest du unter „Alle“.`
                                : "Hier stehen nur deine und freie Firmen. Alle anderen findest du unter „Alle“. Für die Kaltakquise fügst du eine Liste ein."}
                              knopf={<span className="r-firmen-leer-knoepfe">
                                {filter !== "alle" && <button type="button" className="on-knopf" onClick={() => setFilter("alle")}>Alle Firmen zeigen</button>}
                                <button type="button" className="on-leise-knopf" onClick={() => setImportAuf(true)}><Upload size={15} aria-hidden="true" />Firmen einfügen</button>
                              </span>} />}
                  </li>
                )}
              </ul>
            </>
          )}
        </section>

        <section className="r-firmen-akte" ref={akteRef} aria-label="Anruf-Karte">
          {/* Am Handy steht die Anleitung auch nach „Zur Liste“ unter der Liste (die Firma bleibt gemerkt): Sie trägt die Ziele des
              Rundgangs. Am Rechner steht dann die Karte da, die Anleitung ist per CSS aus. */}
          {(!aktiv || !mobilAkte) && (
            <div className={`${RUNDGANG_ZIEL.karte} r-firmen-leer-karte${aktiv ? " nur-handy-liste" : ""}`} data-fiaon="firmen-karte-leer">
              <span className="r-firmen-leer-zeichen" aria-hidden="true"><Phone size={20} /></span>
              <h2 className="r-firmen-leer-titel"><span className="nur-rechner">Wähl links eine Firma.</span><span className="nur-handy">Tipp oben eine Firma an.</span></h2>
              <p className="r-firmen-leer-text">Dann erscheint hier ihre Anruf-Karte: Nummer, Notiz, die Ergebnis-Knöpfe und alles für das Erstgespräch.</p>
              <ol className="r-firmen-anleitung" aria-label="So geht ein Anruf">
                <li style={{ ["--i" as any]: 0 }}><em aria-hidden="true">1</em><div><b>Anrufen</b><small>Tipp auf die große Nummer – dein Telefon wählt.</small></div></li>
                <li className="ak-kopf" style={{ ["--i" as any]: 1 }}><em aria-hidden="true">2</em><div><b>Oben auf einen Blick</b><small>Angebot, nächster Rückruf und letztes Gespräch stehen ganz oben in der Karte.</small></div></li>
                <li className="fk-ergebnisse" style={{ ["--i" as any]: 2 }}><em aria-hidden="true">3</em><div><b>Ergebnis klicken</b><small>Sieben Knöpfe, zum Beispiel „Nicht erreicht“. Wiedervorlage und Zähler setzt das System selbst.</small></div></li>
                <li className={RUNDGANG_ZIEL.termin} style={{ ["--i" as any]: 3 }}><em aria-hidden="true">4</em><div><b>Erstgespräch eintragen</b><small>Hat er Interesse? Mit „Termin bei Justin eintragen“ – das bucht in die freien Zeiten der Gesprächsperson.</small></div></li>
              </ol>
            </div>
          )}
          {aktiv && <div className={`${RUNDGANG_ZIEL.karte} r-firmen-karte`} key={aktiv.id} data-fiaon="firmen-karte">
            <div className="r-firmen-handy-leiste">
              <button type="button" className="on-leise-knopf r-firmen-zurueck" onClick={zurListe}><ChevronLeft size={17} aria-hidden="true" />Zur Liste</button>
              <button type="button" className="on-leise-knopf" aria-haspopup="dialog" onClick={() => setLeitfadenBlatt(true)}><BookOpen size={16} aria-hidden="true" />Leitfaden</button>
            </div>
            {rueck("termin")}
            {karteFehler && (
              <p className="on-fehlertext r-firmen-kartenfehler" role="alert">{karteFehler} <button type="button" className="on-text-knopf" onClick={() => void oeffnen(aktiv)}>Nochmal laden</button></p>
            )}
            <header className="r-firmen-karte-kopf" tabIndex={-1}>
              <span className="r-firmen-auge">{istLeadKarte ? "Hat sich selbst gemeldet · FIAON Global" : "Kaltakquise · aus einer Liste"}</span>
              <h2>{firmaAnzeige(aktiv)}</h2>
              <p className="r-firmen-unterzeile">{[aktiv.ansprechpartner, zweiterName(firmaAnzeige(aktiv), aktiv.mappe_firma) ? `Firma laut Anfrage: ${zweiterName(firmaAnzeige(aktiv), aktiv.mappe_firma)}` : null, aktiv.ort, aktiv.branche].filter(Boolean).join(" · ") || "—"}</p>
              <div className="r-firmen-chips">
                {(() => { const [st, ton] = STATUS_TEXT[aktiv.status] || [aktiv.status, "still"]; return <span className="on-marke-chip"><i className={`on-punkt-farbe ${PUNKT[ton] ?? "still"}`} aria-hidden="true" />{st}</span>; })()}
                {rueckrufMarke(aktiv) && <span className="on-marke-chip"><i className={`on-punkt-farbe ${rueckrufPunkt(aktiv.rueckruf_um)}`} aria-hidden="true" />{rueckrufMarke(aktiv)}</span>}
              </div>
            </header>
            {/* E-579 (17.12.2026, Team-Treffen 14./16.12.): oben auf einen Blick — Angebot (Stand, gültig bis, Link), nächster Rückruf
                (wann, wer) und letztes Gespräch mit Notiz. Vorher stand das verstreut im Verlauf ganz unten oder nur auf anderen Seiten. */}
            <AkteKopf kopf={kopf} />
            {/* E-476 Scheibe 5: EIN Stand je Business-Lead — Anfrage, Mail von Justin, Anrufe, Termin; darunter, was jetzt dran ist. */}
            {lead && (
              <div className="fk-stand" aria-label="Stand dieses Business-Leads">
                <ol className="fk-stand-schritte">
                  {lead.schritte.map((s) => <li key={s.key} className={`fk-stand-schritt ${s.ton}`}><i className={`on-punkt-farbe ${PUNKT[s.ton] ?? "still"}`} aria-hidden="true" />{s.text}</li>)}
                </ol>
                <p className={`fk-stand-jetzt${lead.wartetMin != null && lead.wartetMin >= 15 ? " warte" : ""}`}>{lead.jetzt}</p>
              </div>
            )}
            {/* E-580 (17.12.2026, Meeting 14.12.): „Nicht mehr kontaktieren“ mit Pflicht-Grund — Marke, Setzen, Aufheben (Leitung). */}
            <KontaktSperreLeiste firmaId={Number(aktiv.id)} onGeaendert={() => void laden()} />
            {/* Runde 5 (Gegenprüfung 4, Kundensicht-Fund 9): mit dem Grund (Vorwahl oder Mail-Endung). E-567: Warnpunkt, dunkle Schrift. */}
            {atKaltHinweis && <p className="fk-pflicht fk-at-kalt" role="note" data-fiaon="firmen-at-kalt"><b>{KALTAKQUISE_AT_KARTE}</b>{atQuelleDerKarte(aktiv.telefon, aktiv.email) ? ` Erkannt an der ${atQuelleDerKarte(aktiv.telefon, aktiv.email)}.` : ""}</p>}

            <section className="r-firmen-teil" style={{ ["--i" as any]: 1 }} aria-label="Anrufen">
              <h3 className="r-firmen-teil-titel">Anrufen</h3>
              <div className="fk-kontakt">
                {aktiv.telefon
                  ? <a className="fk-tel r-firmen-tel" href={`tel:${String(aktiv.telefon).replace(/[^0-9+]/g, "")}`} aria-label={`Anrufen: ${aktiv.telefon}`}><Phone size={18} aria-hidden="true" /><span>{aktiv.telefon}</span></a>
                  : <span className="r-firmen-leise">Keine Nummer hinterlegt</span>}
                <div className="fk-kontakt-neben">
                  {aktiv.email && <span className="r-firmen-mail"><Mail size={14} aria-hidden="true" />{aktiv.email}</span>}
                  {aktiv.website && <a className="r-firmen-web" href={/^https?:/.test(aktiv.website) ? aktiv.website : `https://${aktiv.website}`} target="_blank" rel="noreferrer">{aktiv.website}<ArrowUpRight size={14} aria-hidden="true" /></a>}
                </div>
              </div>
              {/* E-188: Was das Unternehmen auf fiaon.com/business gewählt hat — vor dem Anruf lesen.
                  E-556 (08.12.2026): Vorher „Paketwunsch:“ → nachher als frühere Wahl gekennzeichnet — die Pakete gibt es nicht mehr. */}
              {aktiv.paketwunsch && <p className="fk-notizen"><b>FIAON Global · früherer Paketwunsch (alte Preisliste, gilt nicht mehr):</b> {aktiv.paketwunsch}</p>}
              {aktiv.notiz && <p className="fk-notizen"><small>Bisherige Notizen</small>{aktiv.notiz}</p>}
            </section>

            <section className="r-firmen-teil" style={{ ["--i" as any]: 2 }} aria-label="Wie lief der Anruf?">
              <h3 className="r-firmen-teil-titel">Wie lief der Anruf?</h3>
              {/* E-556 (08.12.2026): Vorher „Justin liest sie vor dem Gespräch“ → nachher, wer das Erstgespräch führt. */}
              {lead && (
                <p className="fk-pflicht">Bei „erreicht“: zwei, drei Sätze, <b>was er selbst erzählt hat</b> (Pflicht) — wer das Erstgespräch führt, liest sie vorher.</p>
              )}
              <div className="r-firmen-feld" data-feld="notiz">
                <label htmlFor="r-firmen-notiz">Notiz zum Anruf{lead ? "" : " (freiwillig)"}</label>
                <textarea id="r-firmen-notiz" className="fk-notiz-feld on-eingabe" rows={lead ? 3 : 2} value={notiz} onChange={(e) => setNotiz(e.target.value)}
                          aria-invalid={meldung?.wo === "notiz" && meldung.art === "fehler" ? true : undefined} aria-describedby={lead ? "r-firmen-notiz-zaehler" : undefined}
                          placeholder={lead ? "Wer ist er, was will er, wie groß ist die Firma, wie ernst ist es? Nur, was ER gesagt hat …" : "Notiz zum Gespräch (wird mit dem Ergebnis gespeichert) …"} />
                {lead && (
                  <small id="r-firmen-notiz-zaehler" className="r-firmen-zaehler">
                    {notizLaenge >= ERZAEHLT_MIN ? <><i className="on-punkt-farbe gruen" aria-hidden="true" />genug für „erreicht“</> : `${notizLaenge} von ${ERZAEHLT_MIN} Zeichen`}
                  </small>
                )}
                {rueck("notiz")}
              </div>
              {lead && (
                <div className="fk-felder-klapp">
                  <button type="button" className="on-text-knopf r-firmen-klapp" aria-expanded={felderAuf} onClick={() => setFelderAuf(!felderAuf)}>
                    <span>{felderAuf ? "Kurze Felder zuklappen" : "Mehr Felder (freiwillig): Wohnort, Rolle, wer noch, US-Bezug, Größe"}</span><i aria-hidden="true">›</i>
                  </button>
                  {felderAuf && (
                    <div className="fk-j-felder r-firmen-felder r-firmen-felder-klapp r-firmen-auf">
                      {ERZAEHLT_FELDER.map((f) => (
                        <label key={f.key} className="r-firmen-feld"><span>{f.label}</span>
                          <input className="on-eingabe" value={notizFelder[f.key] || ""} onChange={(e) => setNotizFelder({ ...notizFelder, [f.key]: e.target.value })} />
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── E-487: Rückruf selbst eintragen (Daniels Wunsch 09.11.) — vor den Ergebnis-Knöpfen, die ihn mitnehmen ── */}
              <div className="fk-felder-klapp" data-feld="rueckruf">
                <button type="button" className="on-text-knopf r-firmen-klapp" aria-expanded={!!rueckruf} onClick={() => setRueckruf(rueckruf ? null : { tag: null, zeit: null })}>
                  <span>{rueckruf ? "Rückruf zuklappen" : "Rückruf vereinbart? Tag und Uhrzeit eintragen"}</span><i aria-hidden="true">›</i>
                </button>
                {rueckruf && (
                  <div className="r-firmen-kasten r-firmen-rueckruf">
                    <p className="r-firmen-kasten-satz">Wähl den Tag – und die Uhrzeit, wenn ihr eine ausgemacht habt. Dann klickst du unten das Ergebnis, meist „Erreicht — Interesse“ (auch „Nicht erreicht“ oder „Mailbox“). Bis dahin ist die Firma aus „Jetzt dran“ raus; 10 Minuten vor der Uhrzeit bekommst du eine Mail.</p>
                    <span className="r-firmen-mini-titel">Tag</span>
                    <div className="on-wahl r-firmen-tage" role="group" aria-label="Tag für den Rückruf">
                      {rueckrufTage(berlinHeute(), 12).map((t) => (
                        <button key={t} type="button" aria-pressed={rueckruf.tag === t}
                                onClick={() => setRueckruf({ ...rueckruf, tag: t })}>{tagKurz(t)}</button>
                      ))}
                    </div>
                    {rueckruf.tag && (
                      <>
                        <span className="r-firmen-mini-titel">Uhrzeit</span>
                        <div className="on-wahl r-firmen-zeiten" role="group" aria-label="Uhrzeit für den Rückruf">
                          <button type="button" aria-pressed={!rueckruf.zeit} onClick={() => setRueckruf({ ...rueckruf, zeit: null })}>ohne Uhrzeit</button>
                          {RUECKRUF_ZEITEN.map((z) => (
                            <button key={z} type="button" aria-pressed={rueckruf.zeit === z}
                                    onClick={() => setRueckruf({ ...rueckruf, zeit: z })}>{z}</button>
                          ))}
                        </div>
                      </>
                    )}
                    <p className="r-firmen-status" role="status">
                      {rueckruf.tag
                        ? `Rückruf: ${tagKurz(rueckruf.tag)}${rueckruf.zeit ? `, ${rueckruf.zeit} Uhr` : " (ohne Uhrzeit)"} — jetzt das Ergebnis klicken.`
                        : "Erst den Tag wählen."}
                    </p>
                  </div>
                )}
                {rueck("rueckruf")}
              </div>

              {/* ── E-487 (09.11.2026): das Ja zu WhatsApp, am Telefon gefragt — direkt bei den Ergebnis-Knöpfen, geht mit dem Ergebnis mit ── */}
              {lead && (
                <div className="r-firmen-wa">
                  <label className="fk-wa-ja r-firmen-haken">
                    <input type="checkbox" checked={waJa} onChange={(e) => setWaJa(e.target.checked)} />
                    <span className="r-firmen-haken-box" aria-hidden="true"><Haken /></span>
                    <span className="r-firmen-haken-text">
                      <b>Möchte auch per WhatsApp (am Telefon gefragt)</b>
                      <small>Erst vorlesen:</small>
                      <span className="r-firmen-vorlesen">„{lead.englisch ? GLOBAL_WA_TELEFON_SATZ.en : GLOBAL_WA_TELEFON_SATZ.de}“</span>
                      <small>Sagt er Ja: haken, dann das Ergebnis klicken. Mara schreibt erst, wenn sie dafür eingeschaltet ist und Meta die Vorlage freigegeben hat.</small>
                    </span>
                  </label>
                  {/* E-556 (08.12.2026): Vorher „oder den Termin bei Justin eintragen“ → nachher das Erstgespräch über den Knopf.
                      Runde 2 (Fund K4): vorher „Mara schreibt ihm auf WhatsApp (8–20 Uhr)“ ohne Bedingung → mit der Vorlage bei Meta.
                      E-567: der ganze Satz hinter „Was danach passiert“ — am Häkchen stehen der Satz zum Vorlesen und eine kurze Zeile. */}
                  <details className="r-firmen-mehr">
                    <summary>Was danach passiert</summary>
                    <p>Sagt er Ja: haken, dann „Erreicht — Interesse“ klicken oder das Erstgespräch mit „Termin bei Justin eintragen“ festmachen. Mara schreibt ihm auf WhatsApp (8–20 Uhr), sobald Mara Business und ihr Takt im Lead-Motor an sind und Meta die passende Vorlage freigegeben hat (führt die Gesprächsperson: die neuen Vorlagen mit „_v2“) — nicht bei „macht den Antrag“, da führt ihn die Info-Mail.</p>
                  </details>
                </div>
              )}
              <div className="fk-ergebnisse">
                {ERGEBNIS_KNOEPFE.map(([wert, label, ton]) => (
                  <button key={wert} type="button" className={`fk-erg r-firmen-erg ${ton}`} disabled={!!laeuft} aria-busy={laeuft === wert || undefined}
                          onClick={() => void ergebnis(wert)}>
                    <i className={`on-punkt-farbe ${PUNKT[ton] ?? "still"}`} aria-hidden="true" />
                    <span>{laeuft === wert ? "Speichert …" : label}{lead && wert === "erreicht_termin" && !lead.terminGebucht ? <small>öffnet das Eintragen</small> : null}</span>
                  </button>
                ))}
              </div>
              {rueck("ergebnis", naechste && (
                <button type="button" className="on-leise-knopf klein r-firmen-weiter" onClick={() => { karteFokus.current = true; void oeffnen(naechste); }}>
                  Nächste Firma: {firmaAnzeige(naechste)}<ArrowRight size={15} aria-hidden="true" />
                </button>
              ))}
            </section>

            {/* ── E-476 Scheibe 3: im Gespräch direkt bei Justin eintragen (Entscheidung 1A) ──
                E-556 (08.12.2026): Der Knopf behält seinen Namen (Team-Leitfaden, Server-Erinnerungen), bucht aber in die
                freien Zeiten der Gesprächsperson (justin-zeiten liest globalKalenderPerson). E-567: als Fenster (Dialog) unten. */}
            <section className="r-firmen-teil" style={{ ["--i" as any]: 3 }} aria-label="Erstgespräch eintragen">
              <h3 className="r-firmen-teil-titel">Erstgespräch eintragen</h3>
              <p className="r-firmen-satz">Hat er Interesse? Trag das Erstgespräch gleich im Telefonat ein – es landet in den freien Zeiten der Gesprächsperson, er bekommt die Bestätigung per Mail.</p>
              <button type="button" ref={terminKnopf} className={`on-knopf r-firmen-termin-knopf ${RUNDGANG_ZIEL.termin}`} disabled={laeuft === "justin"} aria-haspopup="dialog"
                      title="Bucht das Erstgespräch in die freien Zeiten der Gesprächsperson (Chefbüro „Gespräche führt“)."
                      onClick={() => void justinOeffnen()}>
                {laeuft === "justin" ? "Lade die freien Zeiten …" : justin ? "Termin-Eintrag zuklappen" : "Termin bei Justin eintragen"}
              </button>
              {rueck("termin-knopf")}
            </section>

            {/* ── KI-Vorbereitung: liest die Website und legt Einstieg und Fragen hin ── */}
            <section className="r-firmen-teil" style={{ ["--i" as any]: 4 }} aria-label="Vorbereitung">
              <h3 className="r-firmen-teil-titel">Vorbereitung</h3>
              {!vorbereitung && (
                <>
                  <button type="button" className="on-leise-knopf r-firmen-ki-knopf" disabled={laeuft === "vorbereitung"} aria-busy={laeuft === "vorbereitung" || undefined}
                          onClick={() => void vorbereiten()}>
                    <Sparkles size={16} aria-hidden="true" />{laeuft === "vorbereitung" ? "Liest die Website und denkt …" : "KI-Vorbereitung"}
                  </button>
                  <p className="r-firmen-satz">Die KI liest die Website der Firma und legt dir Einstieg, Anknüpfungspunkte, kluge Fragen und den passenden Weg hin.</p>
                </>
              )}
              {vorbereitung && (
                <div tabIndex={-1} className={`fk-vorbereitung r-firmen-kasten r-firmen-vb${laeuft === "vorbereitung" ? " laedt" : ""}`} aria-busy={laeuft === "vorbereitung" || undefined}>
                  <header>
                    <b>Deine Vorbereitung</b>
                    <small>{vorbereitung.mit_website ? "aus der Firmen-Website gelesen" : "geschätzt aus Branche und Ort — Website nicht erreichbar"}</small>
                    <button type="button" className="on-leise-knopf klein" onClick={() => void vorbereiten(true)} disabled={laeuft === "vorbereitung"}>{laeuft === "vorbereitung" ? "Erstellt neu …" : "Neu erstellen"}</button>
                  </header>
                  <p className="fk-vb-lage">{vorbereitung.kurzlage}</p>
                  <div className="fk-vb-einstieg"><b>Dein Einstieg:</b> {vorbereitung.einstieg}</div>
                  <div className="fk-vb-spalten">
                    <div><b>Anknüpfungspunkte</b><ul>{(vorbereitung.schmerzpunkte || []).map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></div>
                    <div><b>Kluge Fragen</b><ul>{(vorbereitung.fragen || []).map((x: string, i: number) => <li key={i}>{x}</li>)}</ul></div>
                  </div>
                  {vorbereitung.einwand_tipp && <p className="fk-vb-einwand"><b>Wahrscheinlichster Einwand:</b> {vorbereitung.einwand_tipp}</p>}
                  {/* E-556 (08.12.2026): Vorher „Passendes Paket:“ aus vorbereitung.paket → nachher der Weg zum Angebot (Feld weg:
                      Honorarrechner, persönlich, Miami, ohne Kapital, bestehende LLC — oder „noch offen, weil …“). */}
                  {vorbereitung.weg && <p className="fk-vb-weg"><b>Passender Weg:</b> {String(vorbereitung.weg)}</p>}
                </div>
              )}
              {rueck("vorbereitung")}
            </section>

            {/* E-556 (08.12.2026), vorher → nachher: „Abschluss am Telefon“ (Paket-Auswahl, Bestellformular, „EINMALPREIS“) und
                „Auftragslink kopieren“ (je Paket) → „Angebot gemeinsam öffnen“ (die Sätze aus dem Team-Leitfaden) und
                „Honorarrechner-Link kopieren“. Das Angebot entsteht im Honorarrechner oder persönlich bei Justin — hier
                legt niemand mehr einen Antrag an. E-578 (17.12.2026): dazu „Persönliches Angebot erstellen“ — ein Kapital-Angebot
                mit Prüfvorbehalt (kein Antrag, keine Bestellung); unterschreibt der Kunde, prüft Justin und nimmt an. */}
            <section className="r-firmen-teil" style={{ ["--i" as any]: 5 }} aria-label="Nach dem Gespräch">
              <h3 className="r-firmen-teil-titel">Nach dem Gespräch</h3>
              {paEinst?.darf && <FirmenPruefStand key={aktiv.id} firmaId={aktiv.id} stand={verlauf?.length ?? 0} />}
              <div className="fk-aktionen">
                <button type="button" className="on-leise-knopf" disabled={laeuft === "mail" || !aktiv.email || !!mailHinweis?.gesperrt}
                        title={mailHinweis?.gesperrt ? INFO_MAIL_AT_KALT : aktiv.email ? "Info-Mail als FIAON Global mit deinem Namen (höchstens eine je Firma in sieben Tagen; nicht, wenn das Erstgespräch schon eingetragen ist). Ein Business-Lead bekommt seinen Terminlink, keine Preisliste. Die Fassung richtet sich nach dem Land (bei einem Lead zuerst aus seiner Anfrage, sonst Vorwahl oder Mail-Endung; zeigt eine davon Österreich, gilt immer Österreich) — ist es unklar, geht die vorsichtige Fassung ohne Beträge." : "Keine E-Mail hinterlegt"}
                        onClick={() => void infoMail()}><Mail size={16} aria-hidden="true" />{laeuft === "mail" ? "Sende …" : "Info-Mail senden"}</button>
                <button type="button" className="on-leise-knopf" aria-expanded={angebotAuf} onClick={() => setAngebotAuf(!angebotAuf)}>
                  {angebotAuf ? "Angebots-Sätze zuklappen" : "Angebot gemeinsam öffnen"}
                </button>
                {/* E-578: das persönliche Angebot (zuständige Person für FIAON Global und Leitung) — der Honorarrechner bleibt als Zweitweg, kleiner. */}
                {paEinst?.darf && (
                  <button type="button" className="on-knopf fk-pa-knopf" aria-expanded={paAuf} onClick={() => setPaAuf(!paAuf)}>
                    {paAuf ? "Angebot zuklappen" : "Persönliches Angebot erstellen"}
                  </button>
                )}
                <button type="button" className={`on-leise-knopf${paEinst?.darf ? " klein" : ""}`} title="Für Kunden aus Deutschland und der Schweiz mit Kapital: Rahmen wählen, Honorar sehen, Prüfung starten."
                        onClick={() => void honorarrechnerKopieren()}><Copy size={15} aria-hidden="true" />Honorarrechner-Link kopieren</button>
              </div>
              {aktiv.email && mailHinweis && <p className="fk-pflicht fk-mail-fassung" role="note"><b>Info-Mail:</b> {mailHinweis.text}</p>}
              {!aktiv.email && <p className="fk-pflicht fk-mail-fassung" role="note"><b>Info-Mail:</b> {mailHinweis?.gesperrt ? mailHinweis.text : "Keine E-Mail hinterlegt — ohne Adresse auf der Karte geht keine Info-Mail."}</p>}
              {rueck(["mail", "link"])}
              {/* E-578: die Klappe „Persönliches Angebot“ — neu je Karte (key), Kontakt und Land aus der Karte als Vorschlag.
                  Erfolge der Klappe stehen in ihr selbst und kurz als Meldung im Bild; scheitert das Kopieren, steht der Text darunter
                  zum Markieren (Ort „pa“, vorher oben an den Knöpfen — die Seite sprang dorthin weg). Danach frisch: Liste, Verlauf,
                  Stand und der Kopf der Akte (dort erscheint das neue Angebot) — nur, solange dieselbe Firma offen ist. */}
              {paAuf && paEinst?.darf && (
                <FirmenAngebot key={aktiv.id} firma={aktiv} land={kartenLand(aktiv, lead)} einst={paEinst}
                               sag={(t) => (/^Kopieren nicht möglich/.test(t) ? sag(t, "pa", "fehler", "Kopieren nicht möglich — der Text steht unter dem Angebot.", aktiv.id) : melden(t))}
                               nachher={() => {
                                 const fuer = aktiv.id;
                                 // Nach dem Anlegen ist die Klappe viel kürzer: ihr Anfang („Prüfungsseite ist angelegt“) kommt ins Bild. Der
                                 // gedrückte Knopf ist dann weg — der Fokus geht auf die Klappe statt ins Leere.
                                 const erstesMal = !paAngelegt.current;
                                 paAngelegt.current = true;
                                 window.setTimeout(() => {
                                   const k = document.querySelector<HTMLElement>(".r-firmen-karte .fk-pa");
                                   if (!k || gewaehlt.current !== fuer) return;
                                   if (erstesMal) insBild(k);
                                   if (!document.activeElement || document.activeElement === document.body) { k.tabIndex = -1; k.focus({ preventScroll: true }); }
                                 }, 80);
                                 void laden();
                                 void api(`/agent/firmen/${fuer}`).then((neu) => {
                                   if (neu.ok && gewaehlt.current === fuer) { setVerlauf(neu.json.verlauf || []); setLead(neu.json.lead ?? null); setKopf(neu.json.kopf ?? null); }
                                 });
                               }} />
              )}
              {rueck("pa")}

              {/* ── E-556: „Angebot gemeinsam öffnen“ — Team-Leitfaden Abschnitt 3 (GLOBAL_ANGEBOT_OEFFNEN, shared/fiaon-global-vertrieb.ts).
                  Kundensätze normal, Anweisungen kursiv wie in der Leitfaden-Klappe. ── */}
              {angebotAuf && (
                <div className="fk-angebot r-firmen-kasten" aria-label="Angebot gemeinsam öffnen">
                  <header>
                    <b>Angebot gemeinsam öffnen</b>
                    {/* E-578: vorher „… du legst hier nichts an“ → mit dem Knopf legt die zuständige Person das Angebot selbst an.
                        E-597 (18.12.2026, Team-Meeting), vorher → nachher: „Am besten im Erstgespräch: Leg … sein Angebot an und öffnet die
                        Seite gemeinsam“ → noch im selben Anruf die Prüfungsseite per E-Mail (Leitfaden-Block „Abschluss: die Prüfung“). */}
                    <small>{paEinst?.darf
                      ? "Noch im selben Anruf: Leg mit „Persönliches Angebot erstellen“ seine Prüfungsseite an und schick sie mit „Per E-Mail senden“. Zweitweg: der Honorarrechner."
                      : "Die Prüfungsseite legen die zuständige Person für FIAON Global und die Leitung an — buch sonst das Gespräch mit „Termin bei Justin eintragen“. Zweitweg: der Honorarrechner."}</small>
                  </header>
                  {angebotHinweis && <p className="fk-angebot-land" role="note">{angebotHinweis}</p>}
                  {GLOBAL_ANGEBOT_OEFFNEN.map((s, i) => <p key={i} style={s.kunde ? undefined : ANWEISUNG_STIL}>{s.text}</p>)}
                  <button type="button" className="on-leise-knopf klein" title="Für Kunden aus Deutschland und der Schweiz mit Kapital: Rahmen wählen, Honorar sehen, Prüfung starten."
                          onClick={() => void honorarrechnerKopieren()}><Copy size={14} aria-hidden="true" />Honorarrechner-Link kopieren</button>
                  {rueck("link-kasten")}
                </div>
              )}
            </section>

            {/* E-516: der Verlauf der Firma. E-567: als Zeitleiste ohne eigene Scrollfläche — die letzten 10, „Alle zeigen“. */}
            <section className="r-firmen-teil fk-verlaufkasten" style={{ ["--i" as any]: 6 }} aria-label="Verlauf">
              <h3 className="r-firmen-teil-titel">Verlauf{verlauf && verlauf.length > 0 ? <small>{verlauf.length >= 40 ? "die letzten 40" : anzahl(verlauf.length, "Eintrag", "Einträge")} · neueste oben</small> : null}</h3>
              {verlauf === null && !karteFehler && <div className="r-firmen-verlauf-laedt" aria-busy="true" aria-label="Verlauf lädt"><span className="on-skelett" /><span className="on-skelett" /></div>}
              {verlauf?.length === 0 && <p className="r-firmen-leise">Noch kein Eintrag — dein Anruf ist der erste.</p>}
              {verlauf && verlauf.length > 0 && (
                <ol className="r-firmen-verlauf">
                  {sichtbarerVerlauf.map((v, i) => (
                    <li key={i} style={{ ["--i" as any]: Math.min(i, 10) }}>
                      <i className={`on-punkt-farbe ${verlaufFarbe(v)}`} aria-hidden="true" />
                      <div>
                        <b>{verlaufWas(v)}</b>
                        <small>{v.agent_name || "System"} · {verlaufZeit(v.created_at)}</small>
                        {v.notiz ? <p>{String(v.notiz)}</p> : null}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              {verlauf && verlauf.length > 10 && (
                <button type="button" className="on-text-knopf r-firmen-alle" aria-expanded={alleVerlauf} onClick={() => setAlleVerlauf(!alleVerlauf)}>
                  {alleVerlauf ? "Nur die letzten 10 zeigen" : `Alle ${verlauf.length} zeigen`}
                </button>
              )}
            </section>
          </div>}
        </section>
      </div>

      {/* ── Fenster (an <body>): Firmen einfügen · Erstgespräch eintragen · Leitfaden am Handy ── */}
      <FirmenDialog offen={importAuf} breit titel="Firmen einfügen" label="Firmen einfügen"
                    unter="Für die Kaltakquise: eine Firma je Zeile. Doppelte (gleiche Firma mit gleicher Nummer oder Mail) erkennt das System und lässt sie aus."
                    zu={() => setImportAuf(false)}>
        <div className="r-firmen-import">
          <div className="r-firmen-feld" data-feld="import">
            <label htmlFor="r-firmen-import-feld">Firmen, eine je Zeile</label>
            <textarea id="r-firmen-import-feld" className="on-eingabe r-firmen-import-feld" rows={8} value={importText} onChange={(e) => setImportText(e.target.value)}
                      aria-invalid={meldung?.wo === "import" && meldung.art === "fehler" ? true : undefined} aria-describedby="r-firmen-import-hilfe"
                      placeholder={"Beispiel GmbH; Max Beispiel; +49 30 1234567; info@beispiel.de; beispiel.de; Berlin; Handwerk"} />
            <small id="r-firmen-import-hilfe">Reihenfolge: Firma; Ansprechpartner; Telefon; E-Mail; Website; Ort; Branche. Eine Kopie aus Excel (mit Tabulator) geht auch.</small>
            {rueck("import")}
          </div>
          <div className="r-firmen-import-fuss">
            <button type="button" className="on-knopf" disabled={laeuft === "import" || importText.trim().length < 5}
                    onClick={() => void importieren()}>{laeuft === "import" ? "Lese ein …" : "Einlesen"}</button>
            <button type="button" className="on-leise-knopf" onClick={() => setImportAuf(false)}>Abbrechen</button>
            <span className="r-firmen-import-zahl" aria-live="polite">
              {importText.trim().length < 5 ? "Füg mindestens eine Zeile mit Firmennamen ein." : anzahl(importText.split(/\r?\n/).filter((z) => z.trim()).length, "Zeile erkannt", "Zeilen erkannt")}
            </span>
          </div>
        </div>
      </FirmenDialog>

      <FirmenDialog offen={!!justin} breit label="Erstgespräch eintragen"
                    titel={justin?.person?.vorname ? `Erstgespräch bei ${justin.person.vorname} eintragen — 30 Minuten, ${justin.person.vorname} ruft an` : "Erstgespräch eintragen — 30 Minuten, die Gesprächsperson ruft an"}
                    unter={<>Biete zwei Zeiten zwischen 9 und 12 Uhr an, die früheste zuerst, binnen 24 Stunden, und wähl die, die ihm passt. Er bekommt sofort die Bestätigung per Mail (Sie-Form), dein Auftrag schließt sich, und {justin?.person?.vorname || "wer das Erstgespräch führt"} bekommt das Erstgespräch mit deiner Notiz.</>}
                    zu={() => void justinOeffnen()}>
        {justin && (
          <div className="r-firmen-termin" data-fiaon="firmen-termin">
            {rueck("termin-dialog")}
            {!justin.tage?.length ? (
              <p className="fk-j-fehler r-firmen-hinweis" role="note"><i className="on-punkt-farbe warn" aria-hidden="true" />Gerade keine freie Zeit{justin.grund === "keine_zeiten" ? " — es sind keine Zeitfenster gepflegt" : justin.grund === "keine_person" ? " — es ist gerade keine Gesprächsperson eingestellt" : " — die nächsten Tage sind voll"}. Halte das Interesse fest und sag ihm, {justin.person?.vorname ? `dass sich ${justin.person.vorname} meldet` : "dass wir uns melden"}.</p>
            ) : (
              <>
                <div className="r-firmen-termin-teil" data-jfeld="zeit" aria-invalid={jFeld === "zeit" || undefined} tabIndex={jFeld === "zeit" ? -1 : undefined}>
                  <span className="r-firmen-mini-titel">1 · Tag</span>
                  <div className="on-wahl" role="group" aria-label="Tag wählen">
                    {justin.tage.map((t: any) => (
                      <button key={t.tag} type="button" aria-pressed={jWahl.tag === t.tag}
                              onClick={() => setJWahl({ tag: t.tag, zeit: null })}>{tagKurz(t.tag)}</button>
                    ))}
                  </div>
                  <span className="r-firmen-mini-titel">2 · Uhrzeit</span>
                  <div className="on-wahl" role="group" aria-label="Uhrzeit wählen">
                    {jZeiten.map((z: string) => (
                      <button key={z} type="button" aria-pressed={jWahl.zeit === z}
                              onClick={() => setJWahl({ ...jWahl, zeit: z })}>{z}</button>
                    ))}
                  </div>
                  {jFehlerAm("zeit")}
                </div>
                <div className="r-firmen-feld fk-j-pflicht" data-jfeld="text">
                  <label htmlFor="r-firmen-j-text">3 · Was er selbst erzählt hat (Pflicht — 2, 3 Sätze)</label>
                  <textarea id="r-firmen-j-text" className="fk-notiz-feld on-eingabe" rows={3} value={jText} onChange={(e) => setJText(e.target.value)} aria-invalid={jFeld === "text" || undefined}
                            placeholder="Wer ist er, was will er, wie groß ist die Firma, wie ernst ist es? Nur, was ER gesagt hat." />
                  <small className="r-firmen-zaehler">{jText.trim().length >= ERZAEHLT_MIN ? <><i className="on-punkt-farbe gruen" aria-hidden="true" />genug</> : `${jText.trim().length} von ${ERZAEHLT_MIN} Zeichen`}</small>
                  {jFehlerAm("text")}
                </div>
                <details className="r-firmen-mehr">
                  <summary>Mehr Felder (freiwillig): Wohnort, Rolle, wer noch, US-Bezug, Größe</summary>
                  <div className="fk-j-felder r-firmen-felder">
                    {ERZAEHLT_FELDER.map((f) => (
                      <label key={f.key} className="r-firmen-feld"><span>{f.label}</span>
                        <input className="on-eingabe" value={jFelder[f.key] || ""} onChange={(e) => setJFelder({ ...jFelder, [f.key]: e.target.value })} />
                      </label>
                    ))}
                  </div>
                </details>
                <div className="r-firmen-termin-teil" data-jfeld="einsch" aria-invalid={jFeld === "einsch" || undefined} tabIndex={jFeld === "einsch" ? -1 : undefined}>
                  <span className="r-firmen-mini-titel">4 · Deine Einschätzung (Pflicht)</span>
                  <div className="on-wahl fk-j-einsch" role="group" aria-label="Einschätzung">
                    {EINSCHAETZUNGEN.map((e) => (
                      <button key={e} type="button" aria-pressed={jEinsch === e} onClick={() => setJEinsch(e)}>{EINSCHAETZUNG_WORT[e]}</button>
                    ))}
                  </div>
                  {jFehlerAm("einsch")}
                </div>
                <div className="r-firmen-termin-teil">
                  <span className="r-firmen-mini-titel">5 · Kontakt für die Bestätigung</span>
                  <div className="fk-j-felder r-firmen-felder drei">
                    <label className="r-firmen-feld" data-jfeld="name"><span>Name</span><input className="on-eingabe" value={jKontakt.name} aria-invalid={jFeld === "name" || undefined} onChange={(e) => setJKontakt({ ...jKontakt, name: e.target.value })} />{jFehlerAm("name")}</label>
                    <label className="r-firmen-feld" data-jfeld="email"><span>E-Mail (für die Bestätigung)</span><input className="on-eingabe" type="email" value={jKontakt.email} aria-invalid={jFeld === "email" || undefined} onChange={(e) => setJKontakt({ ...jKontakt, email: e.target.value })} />{jFehlerAm("email")}</label>
                    <label className="r-firmen-feld" data-jfeld="telefon"><span>Telefon</span><input className="on-eingabe" value={jKontakt.telefon} aria-invalid={jFeld === "telefon" || undefined} onChange={(e) => setJKontakt({ ...jKontakt, telefon: e.target.value })} />{jFehlerAm("telefon")}</label>
                  </div>
                </div>
                {jFehler && !jFeld && <p className="fk-j-fehler on-fehlertext" role="alert" data-jfehler tabIndex={-1}>{jFehler}</p>}
                <div className="r-firmen-termin-fuss">
                  <button type="button" className="on-knopf" disabled={laeuft === "justin-eintragen" || !jWahl.zeit}
                          onClick={() => void justinEintragen()}>
                    {laeuft === "justin-eintragen" ? "Trage ein …" : jWahl.tag && jWahl.zeit ? `Eintragen: ${tagKurz(jWahl.tag)}, ${jWahl.zeit} Uhr` : "Erst Tag und Uhrzeit wählen"}
                  </button>
                  <button type="button" className="on-leise-knopf" onClick={() => void justinOeffnen()}>Abbrechen</button>
                </div>
              </>
            )}
            {justin.link && (
              <div className="fk-j-link r-firmen-terminlink">
                <span>Lieber selbst wählen lassen? Sein persönlicher Terminlink (Angaben schon eingetragen):</span>
                <code>{justin.link}</code>
                <button type="button" className="on-leise-knopf klein" onClick={() => void linkKopierenLead(justin.link)}><Copy size={14} aria-hidden="true" />Link kopieren</button>
                {rueck("terminlink")}
              </div>
            )}
          </div>
        )}
      </FirmenDialog>

      <FirmenDialog offen={leitfadenBlatt} breit titel="Leitfaden fürs Firmengespräch" label="Leitfaden fürs Firmengespräch" zu={() => setLeitfadenBlatt(false)}>
        {leitfadenInhalt}
      </FirmenDialog>

      {/* Das Tutorial — erklärt den Raum beim ersten Besuch, danach über das ?-Symbol. */}
      <Rundgang raum="firmen" titel={RUNDGAENGE.firmen.titel} schritte={RUNDGAENGE.firmen.schritte} />
    </Seite>
  );
}
