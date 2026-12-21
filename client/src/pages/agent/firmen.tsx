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
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useState } from "react";
import { AgentShell } from "./shared";
import { useOffice } from "./OfficeShell";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import { globalLeitfaden, GLOBAL_ANGEBOT_OEFFNEN, honorarrechnerUrl, infoMailKartenLand, infoMailNachJa, kaltakquiseAtHinweis, KALTAKQUISE_AT_KARTE, atQuelleDerKarte, karteSelbstGemeldet, INFO_MAIL_FASSUNG_WORT, infoMailHinweis, INFO_MAIL_AT_KALT, type InfoMailFassung } from "@shared/fiaon-global-vertrieb";
import type { SatzLand } from "@shared/fiaon-global-saetze";
import { ERZAEHLT_FELDER, EINSCHAETZUNGEN, EINSCHAETZUNG_WORT, ERZAEHLT_MIN } from "@shared/fiaon-lead-weg";
import { PFLICHT_NOTIZ_ERGEBNISSE, RUECKRUF_ERGEBNISSE, RUECKRUF_ZEITEN, rueckrufTage } from "@shared/fiaon-lead-takt";
import { firmaBrauchbar } from "@shared/fiaon-global-lead";
import { GLOBAL_WA_TELEFON_SATZ, TELEFON_JA_ERGEBNISSE } from "@shared/fiaon-whatsapp-erlaubnis";
import { zweiterName } from "@shared/fiaon-firmen-suche";
import { FirmenAngebot, type AngebotEinstellung } from "./firmen-angebot";
import { AkteKopf } from "@/components/agent/AkteKopf";
import type { AkteKopf as AkteKopfDaten } from "@shared/fiaon-angebotsliste";
import "@/styles/office-firmen.css";
// E-580: „Nicht mehr kontaktieren“ mit Grund (Leiste an der Karte, Marke in der Liste).
import { KontaktSperreLeiste } from "@/components/agent/KontaktSperre";
import { KONTAKT_SPERRE_WORTE } from "@shared/fiaon-kontakt-sperre";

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

async function api(pfad: string, init?: RequestInit) {
  const res = await fetch(`/api/fiaon${pfad}`, {
    credentials: "include",
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    ...init,
  });
  const json = await res.json().catch(() => null);
  return { ok: res.ok && json?.ok, json };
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
  land === "AT" ? "Österreich: wie alle Klienten (E-576) — der Honorarrechner nimmt dort nur eine Anfrage an. Leg die Prüfungsseite mit „Persönliches Angebot erstellen“ an."
    : land === "ANDERES" ? "Anfrage, Vorwahl oder Mail-Endung deuten auf ein Land außerhalb von Deutschland, Österreich und der Schweiz: persönlicher Weg — Justin legt das Angebot an."
      : land === null ? "Land noch unklar — erst fragen: „In welchem Land haben Sie Ihren Wohnsitz?“ Der Honorarrechner gilt nur für Deutschland und die Schweiz."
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
  anfrage: "FIAON Global — bittet um einen Anruf",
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

/** E-611: Hat Justin den Rückruf auf seiner Anrufseite vereinbart, steht sein Name dabei — dann ruft nicht noch jemand an. */
const rueckrufMarke = (f: { rueckruf_um?: unknown; rueckruf_von?: string | null }): string | null => {
  const kurz = rueckrufKurz(f.rueckruf_um);
  return kurz && f.rueckruf_von ? `${kurz} · ${f.rueckruf_von}` : kurz;
};

export default function AgentFirmenPage() { return <AgentShell><FirmenInnen /></AgentShell>; }

function FirmenInnen() {
  const { dunkel, titel } = useOffice();
  useEffect(() => { dunkel(true); titel("Firmenkunden"); }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
  const [meldung, setMeldung] = useState<string | null>(null);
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

  const sag = (t: string) => { setMeldung(t); setTimeout(() => setMeldung(null), 6000); };

  const laden = useCallback(async () => {
    const r = await api(`/agent/firmen/liste?filter=${filter}&q=${encodeURIComponent(suche)}`);
    if (r.ok) { setFirmen(r.json.firmen || []); setZahlen(r.json.zahlen || {}); }
  }, [filter, suche]);
  useEffect(() => { const t = setTimeout(() => void laden(), 250); return () => clearTimeout(t); }, [laden]);
  // E-578: Darf ich persönliche Angebote anlegen? (200 mit darf:false = Knopf aus; ein Fehler blendet ihn ebenso aus.)
  useEffect(() => {
    void api("/agent/firmen/angebot/einstellung").then((r) => setPaEinst(r.ok && r.json?.darf ? (r.json as AngebotEinstellung) : { darf: false }));
  }, []);

  const oeffnen = async (f: any) => {
    setAktiv(f); setVerlauf(null); setNotiz(""); setLead(null); setKopf(null); setNotizFelder({}); setFelderAuf(false); setWaJa(false);
    setVorbereitung(null); setAngebotAuf(false); setJustin(null); setPaAuf(false);
    const r = await api(`/agent/firmen/${f.id}`);
    if (r.ok) { setAktiv(r.json.firma); setVerlauf(r.json.verlauf || []); setLead(r.json.lead ?? null); setKopf(r.json.kopf ?? null); }
  };

  // ── E-188: DER SPRUNG AUS KALENDER UND AUFTRAG ───────────────────────────
  // ?firma=<id> kommt aus dem Auftrag („Öffnen →"), ?person=<id> aus Kalender
  // und Startseite: Der Termin kennt nur den Firmenkontakt, der Server findet
  // die Firma dazu. Geht der Sprung ins Leere, sagt die Seite das — statt so zu
  // tun, als wäre die erste Firma der Liste gemeint (dieselbe Lehre wie beim
  // Kalender-Sprung in die Pipeline, 28.08.2026).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const firma = Number(p.get("firma"));
    const person = Number(p.get("person"));
    if (!(firma > 0) && !(person > 0)) return;
    void (async () => {
      const r = await api(firma > 0 ? `/agent/firmen/${firma}` : `/agent/firmen/zu-person/${person}`);
      if (r.ok && r.json?.firma) {
        setAktiv(r.json.firma); setVerlauf(r.json.verlauf || []); setLead(r.json.lead ?? null); setKopf(r.json.kopf ?? null);
      } else sag(r.json?.error || "Diese Firma wurde nicht gefunden — bitte such sie über das Suchfeld.");
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // E-476 Scheibe 5: „Termin vereinbart“ ohne Termin im Kalender gibt es bei einem Business-Lead nicht — dann öffnet sich
  // „Termin bei Justin eintragen“, die Notiz wandert als „Was er selbst erzählt hat“ mit.
  // E-556 (08.12.2026): Vorher „… und Justin die Anruf-Karte“ → nachher die Gesprächsperson (der Knopf behält seinen Namen).
  const zuJustinTermin = async (text: string) => {
    if (!justin) await justinOeffnen();
    if (text.trim()) setJText(text.trim());
    sag("Erst das Erstgespräch eintragen (unten, „Termin bei Justin eintragen“ — die Zeit, die ihr eben vereinbart habt): Dann steht es im Kalender der Gesprächsperson, er bekommt die Bestätigung, und wer das Erstgespräch führt, bekommt deine Notiz.");
  };

  const ergebnis = async (wert: string) => {
    if (!aktiv) return;
    // Business-Lead: bei „erreicht — Interesse/Termin“ zwei, drei Sätze Pflicht (E-556: wer das Erstgespräch führt, liest sie
    // vorher — vorher stand hier „Justin liest sie vor dem Gespräch“).
    if (lead && (PFLICHT_NOTIZ_ERGEBNISSE as readonly string[]).includes(wert) && notiz.trim().length < ERZAEHLT_MIN) {
      return sag("Bitte zuerst zwei, drei Sätze ins Notizfeld: Was hat er selbst erzählt? Wer ist er, was will er, wie groß, wie ernst?");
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
      return sag(r.json?.error || "Konnte das Ergebnis nicht speichern.");
    }
    setNotiz(""); setNotizFelder({}); setFelderAuf(false); setRueckruf(null); setWaJa(false);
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
    if (mitRueckruf) sag(`Festgehalten — Rückruf am ${tagKurz(rueckruf!.tag!)}${rueckruf!.zeit ? `, ${rueckruf!.zeit} Uhr (10 Minuten vorher kommt eine Mail)` : ""}. Bis dahin ist die Firma aus „Jetzt dran“ raus. Nächster Anruf.${waSatz}`);
    // E-556 (08.12.2026): Vorher „Justin liest deine Sätze vor dem Gespräch“ nach jedem „erreicht“ (auch „kein Interesse“) →
    // nachher nur nach „Interesse“/„Termin“ (die Pflicht-Notiz), und es liest, wer das Erstgespräch führt.
    else sag(lead && (PFLICHT_NOTIZ_ERGEBNISSE as readonly string[]).includes(wert) ? `Festgehalten — wer das Erstgespräch führt, liest deine Sätze vorher.${waSatz} Nächster Anruf.` : `Festgehalten — nächster Anruf.${waSatz}`);
    if (wert === "erreicht_antrag") sag(`Stark! Status „Antrag läuft“ — schick ihm gleich die Info-Mail mit dem Link.${waSatz}`);
    await laden();
    const neu = await api(`/agent/firmen/${aktiv.id}`);
    if (neu.ok) { setAktiv(neu.json.firma); setVerlauf(neu.json.verlauf || []); setLead(neu.json.lead ?? null); setKopf(neu.json.kopf ?? null); }
  };

  const infoMail = async () => {
    if (!aktiv) return;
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
      : (r.json?.error || "Mail fehlgeschlagen."));
    if (r.ok) void oeffnen(aktiv);
  };

  // ── E-476 Scheibe 3: „Termin bei Justin eintragen“ ─────────────────────────
  const justinOeffnen = async () => {
    if (!aktiv) return;
    if (justin) { setJustin(null); return; }
    setLaeuft("justin");
    const r = await api(`/agent/firmen/${aktiv.id}/justin-zeiten`);
    setLaeuft(null);
    if (!r.ok) return sag(r.json?.error || "Die freien Zeiten konnten nicht geladen werden.");
    setJustin(r.json);
    setJWahl({ tag: r.json.tage?.[0]?.tag ?? null, zeit: null });
    // E-476 Nachbesserung (Gutachten Betreiber, Mangel 4): „Was er selbst erzählt hat“ vorbefüllt — mit dem, was schon im
    // Notizfeld steht, sonst der letzten Anruf-Notiz (keine zweite Notiz tippen).
    const letzteAnrufNotiz = String((verlauf ?? []).find((v: any) => v?.art === "anruf" && String(v?.notiz ?? "").trim())?.notiz ?? "");
    setJText(notiz.trim() || letzteAnrufNotiz); setJFelder({}); setJEinsch(""); setJFehler("");
    setJKontakt({ name: aktiv.ansprechpartner || "", email: aktiv.email || "", telefon: aktiv.telefon || "" });
  };

  const justinEintragen = async () => {
    if (!aktiv || !jWahl.tag || !jWahl.zeit) return setJFehler("Bitte zuerst Tag und Uhrzeit wählen.");
    // E-556 (08.12.2026): Vorher „Justin liest das vor dem Gespräch“ → nachher, wer das Erstgespräch führt.
    if (jText.trim().length < ERZAEHLT_MIN) return setJFehler("Bitte zwei, drei Sätze: Wer ist er, was will er, wie groß, wie ernst? Wer das Erstgespräch führt, liest das vorher.");
    if (!jEinsch) return setJFehler("Bitte die Einschätzung wählen: heiß, warm oder kalt.");
    setJFehler(""); setLaeuft("justin-eintragen");
    // E-487: das Häkchen „Möchte auch per WhatsApp“ fährt mit — dann kommt die Terminbestätigung auch auf WhatsApp.
    const mitWa = !!lead && waJa;
    const r = await api(`/agent/firmen/${aktiv.id}/justin-termin`, {
      method: "POST",
      body: JSON.stringify({ tag: jWahl.tag, zeit: jWahl.zeit, erzaehlt: jText, felder: { ...jFelder, ...(mitWa ? { whatsapp_ja: true } : {}) }, einschaetzung: jEinsch, ...jKontakt }),
    });
    setLaeuft(null);
    if (!r.ok) {
      setJFehler(r.json?.error || "Der Termin ist NICHT eingetragen. Bitte noch einmal versuchen.");
      if (r.json?.grund && ["nicht_angeboten", "belegt", "tag_voll"].includes(r.json.grund)) {
        const neu = await api(`/agent/firmen/${aktiv.id}/justin-zeiten`);
        if (neu.ok) { setJustin(neu.json); setJWahl({ tag: neu.json.tage?.[0]?.tag ?? null, zeit: null }); }
      }
      return;
    }
    // E-556 Runde 2: der Modus der Zeiten, mit denen eben gebucht wurde (justin-zeiten → kalender.modus) — „justin“ heißt,
    // Justin führt selbst. `justin` ist hier noch der Stand vor setJustin(null) (derselbe Durchlauf).
    const fuehrtJustin = justin?.modus === "justin";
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
    sag(`Eingetragen: ${r.json.datumText}, ${r.json.uhrzeit} Uhr bei ${r.json.bei}. Der Lead hat die Bestätigung per Mail, dein Auftrag ist zu, ${wer}${r.json.anrufEingetragen ? " — und dein Anruf „erreicht — Termin vereinbart“ ist mit eingetragen" : ""}.${waSatz}`);
    await laden();
    const neu = await api(`/agent/firmen/${aktiv.id}`);
    if (neu.ok) { setAktiv(neu.json.firma); setVerlauf(neu.json.verlauf || []); setLead(neu.json.lead ?? null); setKopf(neu.json.kopf ?? null); }
  };

  const linkKopierenLead = async (link: string) => {
    try { await navigator.clipboard.writeText(link); sag("Persönlicher Terminlink kopiert — z. B. für WhatsApp. Name und Nummer sind dort schon eingetragen."); }
    catch { sag(`Kopieren nicht möglich — Link: ${link}`); }
  };

  const vorbereiten = async (erzwingen = false) => {
    if (!aktiv) return;
    setLaeuft("vorbereitung");
    const r = await api(`/agent/firmen/${aktiv.id}/vorbereitung`, { method: "POST", body: JSON.stringify({ erzwingen }) });
    setLaeuft(null);
    if (r.ok) setVorbereitung(r.json.vorbereitung);
    else sag(r.json?.error || "Vorbereitung gerade nicht möglich.");
  };

  // E-556 (08.12.2026), vorher → nachher: Hier standen `abschliessen` („Abschluss am Telefon“: Bestellung mit Katalogpreis über
  // POST /agent/firmen/:id/abschluss — die Route antwortet jetzt 410) und der Auftragslink je Paket (globalStartUrl). Nachher
  // kopiert der Knopf den Honorarrechner: Dort wählt der Kunde seinen Rahmen, sieht sein Honorar und fordert sein Angebot an —
  // englisch, wenn er englisch angefragt hat. Deutet die Nummer auf Österreich oder ein anderes Land, sagt die Meldung das.
  const honorarrechnerKopieren = async () => {
    const link = honorarrechnerUrl(lead?.englisch ? "en" : "de");
    // E-556 Runde 2 (Fund T7): bei einem Lead zuerst das Land seiner Anfrage (vorher nur Vorwahl und Mail-Endung der Karte).
    const land = kartenLand(aktiv, lead);
    const achtung = land === "AT" || land === "ANDERES" ? ` Achtung: ${angebotLandHinweis(land)}` : "";
    try {
      await navigator.clipboard.writeText(link);
      sag(`Honorarrechner-Link kopiert — z. B. für WhatsApp. Gilt für Kunden aus Deutschland und der Schweiz mit Kapital.${achtung}`);
    } catch { sag(`Kopieren nicht möglich — Link: ${link}`); }
  };

  const importieren = async () => {
    setLaeuft("import");
    const r = await api("/agent/firmen/import", { method: "POST", body: JSON.stringify({ text: importText }) });
    setLaeuft(null);
    if (r.ok) {
      sag(`${r.json.neu} neue Firmen aufgenommen, ${r.json.doppelt} Doppelte übersprungen.`);
      setImportText(""); setImportAuf(false); void laden();
    } else sag(r.json?.error || "Import fehlgeschlagen.");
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

  return (
    <div className="fk">
      {/* ── Kopf: das Tagesziel als Ring ── */}
      <section className="fk-kopf">
        <div>
          <span className="fk-pille">Firmenkunden · B2B</span>
          <h1>Die US-Struktur. <span className="fk-verlauf">Aus einer Hand.</span></h1>
          <p>Deine Tagesliste, der Leitfaden direkt daneben, jedes Ergebnis ein Klick. Vorrat: {zahlen.vorrat_neu ?? 0} neue Firmen{Number(zahlen.faellig || 0) > 0 ? ` · ${zahlen.faellig} Wiedervorlagen fällig` : ""}.</p>
        </div>
        <div className="fk-ring" role="img" aria-label={`${anrufe} von ${ziel} Anrufen heute`}>
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="52" className="fk-ring-grund" />
            <circle cx="60" cy="60" r="52" className="fk-ring-wert"
                    strokeDasharray={`${(ring * 326.7).toFixed(1)} 326.7`} />
          </svg>
          <div className="fk-ring-text"><b>{anrufe}</b><span>von {ziel}<br />Anrufen heute</span></div>
          <small>{Number(zahlen.treffer_woche || 0)} Treffer diese Woche</small>
        </div>
      </section>

      {meldung && <p className="fk-meldung" onClick={() => setMeldung(null)}>{meldung}</p>}

      {/* ── Leitfaden — immer griffbereit ── */}
      <section className={`fk-leitfaden${leitfadenAuf ? " auf" : ""}`}>
        <button type="button" onClick={() => setLeitfadenAuf(!leitfadenAuf)}>
          <b>Der Leitfaden fürs Firmengespräch</b>
          <span>{leitfadenAuf ? "einklappen" : "aufklappen"}</span>
        </button>
        {leitfadenAuf && (
          <div className="fk-leitfaden-innen">
            {LEITFADEN.map((b) => (
              <div key={b.t} className="fk-leitfaden-block">
                <b>{b.t}</b>
                {b.s.map((satz, i) => <p key={i} style={satz.kunde ? undefined : ANWEISUNG_STIL}>{satz.text}</p>)}
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="fk-raster">
        {/* ── Die Liste ── */}
        <section className="fk-tafel">
          <header>
            <div className="fk-reiter">
              {[["arbeit", "Jetzt dran"], ["meine", "Meine"], ["alle", "Alle"]].map(([w, l]) => (
                <button key={w} type="button" className={filter === w ? "an" : ""} onClick={() => setFilter(w)}>{l}</button>
              ))}
            </div>
            <button type="button" className="fk-knopf still klein" onClick={() => setImportAuf(!importAuf)}>Liste einkleben</button>
          </header>
          {importAuf && (
            <div className="fk-import">
              <p>Eine Firma je Zeile: <code>Firma; Ansprechpartner; Telefon; E-Mail; Website; Ort; Branche</code> — Excel-Kopien (Tab) gehen auch. Doppelte werden übersprungen.</p>
              <textarea rows={6} value={importText} onChange={(e) => setImportText(e.target.value)}
                        placeholder={"Beispiel GmbH;Max Beispiel;+49 30 1234567;info@beispiel.de;beispiel.de;Berlin;Handwerk"} />
              <button type="button" className="fk-knopf" disabled={laeuft === "import" || importText.trim().length < 5}
                      onClick={() => void importieren()}>{laeuft === "import" ? "Lese ein …" : "Einlesen"}</button>
            </div>
          )}
          <input className="fk-suche" type="search" value={suche} onChange={(e) => setSuche(e.target.value)}
                 placeholder="Firma, Name, Ort, E-Mail, Nummer …" aria-label="Firmen durchsuchen" />
          {/* E-516: Wer sucht, sucht in ALLEN Firmen — der Reiter gilt nur ohne Suchtext. */}
          {suche.trim() && <p className="fk-such-hinweis">{firmen.length === 1 ? "1 Treffer" : `${firmen.length} Treffer`} in allen Firmen{firmen.length >= 80 ? " (die ersten 80)" : ""}</p>}
          <ul className="fk-liste">
            {firmen.map((f) => {
              const [st, ton] = STATUS_TEXT[f.status] || [f.status, "still"];
              return (
                <li key={f.id}>
                  <button type="button" className={aktiv?.id === f.id ? "an" : ""} onClick={() => void oeffnen(f)}>
                    <span className="fk-liste-wer"><b>{firmaAnzeige(f)}</b><small>{(() => {
                      // E-516: Den echten Namen aus der Anfrage zeigen, wenn die Karte nur „GmbH“, „Selbständig“ o. Ä. heißt.
                      const zweiter = zweiterName(firmaAnzeige(f), f.mappe_firma);
                      const rest = [f.global_am ? "FIAON Global" : null, f.ort, f.branche].filter(Boolean).join(" · ");
                      return zweiter ? <><i>{zweiter}</i>{rest ? ` · ${rest}` : ""}</> : (rest || "—");
                    })()}</small></span>
                    {/* E-580: „Nicht mehr kontaktieren“ geht vor jeden Status (in „Jetzt dran“ stehen Gesperrte gar nicht). */}
                    {f.kontakt_gesperrt
                      ? <span className="fk-marke ks-liste" data-fiaon="kontakt-sperre-zeile" title={KONTAKT_SPERRE_WORTE.marke}>{KONTAKT_SPERRE_WORTE.markeKurz}</span>
                      : <span className={`fk-marke ${ton}`}>{rueckrufMarke(f) ?? st}</span>}
                  </button>
                </li>
              );
            })}
            {!firmen.length && <li className="fk-leise">{suche.trim()
              ? `Keine Firma passt zu „${suche.trim()}“ — gesucht in Firma, Ansprechpartner, Person, E-Mail, Website, Ort, Branche, Nummer und Firma aus der Anfrage.`
              : "Nichts in dieser Sicht — Liste einkleben oder Filter wechseln."}</li>}
          </ul>
        </section>

        {/* ── Die Anruf-Karte ── */}
        <section className="fk-tafel">
          {!aktiv && <p className="fk-leise" style={{ padding: 8 }}>Wähle links eine Firma — hier erscheint die Anruf-Karte.</p>}
          {aktiv && (
            <div className="fk-karte">
              <header>
                <div>
                  <h2>{firmaAnzeige(aktiv)}</h2>
                  <small>{[aktiv.ansprechpartner, zweiterName(firmaAnzeige(aktiv), aktiv.mappe_firma) ? `Firma laut Anfrage: ${zweiterName(firmaAnzeige(aktiv), aktiv.mappe_firma)}` : null, aktiv.ort, aktiv.branche].filter(Boolean).join(" · ") || "—"}</small>
                </div>
                {(() => { const [st, ton] = STATUS_TEXT[aktiv.status] || [aktiv.status, "still"]; return <span className={`fk-marke ${ton}`}>{st}</span>; })()}
                {rueckrufMarke(aktiv) && <span className="fk-marke warte">{rueckrufMarke(aktiv)}</span>}
              </header>
              {/* E-579 (17.12.2026, Team-Treffen 14./16.12.): oben auf einen Blick — Angebot (Stand, gültig bis, Link), nächster Rückruf
                  (wann, wer) und letztes Gespräch mit Notiz. Vorher stand das verstreut im Verlauf ganz unten oder nur auf anderen Seiten. */}
              <AkteKopf kopf={kopf} />
              {/* E-476 Scheibe 5: EIN Stand je Business-Lead — Anfrage, Mail von Justin, Anrufe, Termin; darunter, was jetzt dran ist. */}
              {lead && (
                <div className="fk-stand" aria-label="Stand dieses Business-Leads">
                  <ol className="fk-stand-schritte">
                    {lead.schritte.map((s) => <li key={s.key} className={`fk-stand-schritt ${s.ton}`}>{s.text}</li>)}
                  </ol>
                  <p className={`fk-stand-jetzt${lead.wartetMin != null && lead.wartetMin >= 15 ? " warte" : ""}`}>{lead.jetzt}</p>
                </div>
              )}
              {/* E-580 (17.12.2026, Meeting 14.12.): „Nicht mehr kontaktieren“ mit Pflicht-Grund — Marke, Setzen, Aufheben (Leitung). */}
              <KontaktSperreLeiste firmaId={Number(aktiv.id)} onGeaendert={() => void laden()} />
              {/* Runde 5 (Gegenprüfung 4, Kundensicht-Fund 9): in Warnfarbe und mit dem Grund (Vorwahl oder Mail-Endung). */}
              {atKaltHinweis && <p className="fk-pflicht fk-at-kalt" role="note" data-fiaon="firmen-at-kalt"><b>{KALTAKQUISE_AT_KARTE}</b>{atQuelleDerKarte(aktiv.telefon, aktiv.email) ? ` Erkannt an der ${atQuelleDerKarte(aktiv.telefon, aktiv.email)}.` : ""}</p>}
              <div className="fk-kontakt">
                {aktiv.telefon
                  ? <a className="fk-tel" href={`tel:${String(aktiv.telefon).replace(/[^0-9+]/g, "")}`}>{aktiv.telefon}</a>
                  : <span className="fk-leise">Keine Nummer hinterlegt</span>}
                <div className="fk-kontakt-neben">
                  {aktiv.email && <span>{aktiv.email}</span>}
                  {aktiv.website && <a href={/^https?:/.test(aktiv.website) ? aktiv.website : `https://${aktiv.website}`} target="_blank" rel="noreferrer">{aktiv.website}</a>}
                </div>
              </div>
              {/* E-188: Was das Unternehmen auf fiaon.com/business gewählt hat — vor dem Anruf lesen.
                  E-556 (08.12.2026): Vorher „Paketwunsch:“ → nachher als frühere Wahl gekennzeichnet — die Pakete gibt es nicht mehr. */}
              {aktiv.paketwunsch && <p className="fk-notizen"><b>FIAON Global · früherer Paketwunsch (alte Preisliste, gilt nicht mehr):</b> {aktiv.paketwunsch}</p>}
              {aktiv.notiz && <p className="fk-notizen">{aktiv.notiz}</p>}

              {/* E-556 (08.12.2026): Vorher „Justin liest sie vor dem Gespräch“ → nachher, wer das Erstgespräch führt. */}
              {lead && (
                <p className="fk-pflicht">Bei „erreicht“: zwei, drei Sätze, <b>was er selbst erzählt hat</b> (Pflicht) — wer das Erstgespräch führt, liest sie vorher.</p>
              )}
              <textarea className="fk-notiz-feld" rows={lead ? 3 : 2} value={notiz} onChange={(e) => setNotiz(e.target.value)}
                        placeholder={lead ? "Wer ist er, was will er, wie groß ist die Firma, wie ernst ist es? Nur, was ER gesagt hat …" : "Notiz zum Gespräch (wird mit dem Ergebnis gespeichert) …"} />
              {lead && (
                <div className="fk-felder-klapp">
                  <button type="button" className="fk-knopf still klein" onClick={() => setFelderAuf(!felderAuf)}>
                    {felderAuf ? "Kurze Felder zuklappen" : "Kurze Felder (freiwillig): Wohnort, Rolle, wer noch, US-Bezug, Größe"}
                  </button>
                  {felderAuf && (
                    <div className="fk-j-felder">
                      {ERZAEHLT_FELDER.map((f) => (
                        <label key={f.key}>{f.label}
                          <input value={notizFelder[f.key] || ""} onChange={(e) => setNotizFelder({ ...notizFelder, [f.key]: e.target.value })} />
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── E-487: Rückruf selbst eintragen (Daniels Wunsch 09.11.) — vor den Ergebnis-Knöpfen, die ihn mitnehmen ── */}
              <div className="fk-felder-klapp">
                <button type="button" className="fk-knopf still klein" onClick={() => setRueckruf(rueckruf ? null : { tag: null, zeit: null })}>
                  {rueckruf ? "Rückruf zuklappen" : "Rückruf vereinbart? Tag und Uhrzeit eintragen"}
                </button>
                {rueckruf && (
                  <div className="fk-justin">
                    <header>
                      <b>Rückruf eintragen — du rufst an</b>
                      <small>Wähl den Tag (und die Uhrzeit, wenn ihr eine ausgemacht habt). Dann klickst du das Ergebnis — meist „Erreicht — Interesse“, auch „Nicht erreicht“ oder „Mailbox“. Bis dahin ist die Firma aus „Jetzt dran“ raus, am Tag steht sie oben, 10 Minuten vor der Uhrzeit kommt eine Mail an dich.</small>
                    </header>
                    <div className="fk-j-tage" role="group" aria-label="Tag für den Rückruf">
                      {rueckrufTage(berlinHeute(), 12).map((t) => (
                        <button key={t} type="button" className="fk-j-tag" aria-pressed={rueckruf.tag === t}
                                onClick={() => setRueckruf({ ...rueckruf, tag: t })}>{tagKurz(t)}</button>
                      ))}
                    </div>
                    {rueckruf.tag && (
                      <div className="fk-j-zeiten" role="group" aria-label="Uhrzeit für den Rückruf">
                        <button type="button" className="fk-j-zeit" aria-pressed={!rueckruf.zeit} onClick={() => setRueckruf({ ...rueckruf, zeit: null })}>ohne Uhrzeit</button>
                        {RUECKRUF_ZEITEN.map((z) => (
                          <button key={z} type="button" className="fk-j-zeit" aria-pressed={rueckruf.zeit === z}
                                  onClick={() => setRueckruf({ ...rueckruf, zeit: z })}>{z}</button>
                        ))}
                      </div>
                    )}
                    <p className="fk-j-link" role="status">
                      {rueckruf.tag
                        ? `Rückruf: ${tagKurz(rueckruf.tag)}${rueckruf.zeit ? `, ${rueckruf.zeit} Uhr` : " (ohne Uhrzeit)"} — jetzt das Ergebnis klicken.`
                        : "Erst den Tag wählen."}
                    </p>
                  </div>
                )}
              </div>

              {/* ── E-487 (09.11.2026): das Ja zu WhatsApp, am Telefon gefragt — direkt bei den Ergebnis-Knöpfen, geht mit dem Ergebnis mit ── */}
              {lead && (
                <label className="fk-wa-ja">
                  <input type="checkbox" checked={waJa} onChange={(e) => setWaJa(e.target.checked)} />
                  <span>
                    <b>Möchte auch per WhatsApp (am Telefon gefragt)</b>
                    {/* E-556 (08.12.2026): Vorher „oder den Termin bei Justin eintragen“ → nachher das Erstgespräch über den Knopf.
                        Runde 2 (Fund K4): vorher „Mara schreibt ihm auf WhatsApp (8–20 Uhr)“ ohne Bedingung → mit der Vorlage bei Meta. */}
                    <small>Erst vorlesen: „{lead.englisch ? GLOBAL_WA_TELEFON_SATZ.en : GLOBAL_WA_TELEFON_SATZ.de}“ Sagt er Ja: haken, dann „Erreicht — Interesse“ klicken oder das Erstgespräch mit „Termin bei Justin eintragen“ festmachen. Mara schreibt ihm auf WhatsApp (8–20 Uhr), sobald Mara Business und ihr Takt im Lead-Motor an sind und Meta die passende Vorlage freigegeben hat (führt die Gesprächsperson: die neuen Vorlagen mit „_v2“) — nicht bei „macht den Antrag“, da führt ihn die Info-Mail.</small>
                  </span>
                </label>
              )}
              <div className="fk-ergebnisse">
                {ERGEBNIS_KNOEPFE.map(([wert, label, ton]) => (
                  <button key={wert} type="button" className={`fk-erg ${ton}`} disabled={!!laeuft}
                          onClick={() => void ergebnis(wert)}>{laeuft === wert ? "…" : label}</button>
                ))}
              </div>

              {/* ── E-476 Scheibe 3: im Gespräch direkt bei Justin eintragen (Entscheidung 1A) ──
                  E-556 (08.12.2026): Der Knopf behält seinen Namen (Team-Leitfaden, Server-Erinnerungen), bucht aber in die
                  freien Zeiten der Gesprächsperson (justin-zeiten liest globalKalenderPerson). Vorher „Lade Justins Zeiten“,
                  „Justin“ als Ersatzname und „bekommt „Termin steht““ → nachher die Gesprächsperson beim Vornamen (ohne Person
                  neutral); „Termin steht“ bekommt nur Justin, wenn er selbst führt — sonst ist es ihre Aufgabe mit Mail. */}
              <button type="button" className="fk-knopf gut fk-justin-knopf" disabled={laeuft === "justin"}
                      title="Bucht das Erstgespräch in die freien Zeiten der Gesprächsperson (Chefbüro „Gespräche führt“)."
                      onClick={() => void justinOeffnen()}>
                {laeuft === "justin" ? "Lade die freien Zeiten …" : justin ? "Termin-Eintrag zuklappen" : "Termin bei Justin eintragen"}
              </button>
              {justin && (
                <div className="fk-justin">
                  <header>
                    <b>{justin.person?.vorname ? `Erstgespräch bei ${justin.person.vorname} eintragen — 30 Minuten, ${justin.person.vorname} ruft an` : "Erstgespräch eintragen — 30 Minuten, die Gesprächsperson ruft an"}</b>
                    <small>Biete zwei Zeiten zwischen 9 und 12 Uhr an, die früheste zuerst, binnen 24 Stunden, und wähl die, die ihm passt. Er bekommt sofort die Bestätigung per Mail (Sie-Form), dein Auftrag schließt sich, und {justin.person?.vorname || "wer das Erstgespräch führt"} bekommt das Erstgespräch mit deiner Notiz.</small>
                  </header>
                  {!justin.tage?.length ? (
                    <p className="fk-j-fehler">Gerade keine freie Zeit{justin.grund === "keine_zeiten" ? " — es sind keine Zeitfenster gepflegt" : justin.grund === "keine_person" ? " — es ist gerade keine Gesprächsperson eingestellt" : " — die nächsten Tage sind voll"}. Halte das Interesse fest und sag ihm, {justin.person?.vorname ? `dass sich ${justin.person.vorname} meldet` : "dass wir uns melden"}.</p>
                  ) : (
                    <>
                      <div className="fk-j-tage" role="group" aria-label="Tag wählen">
                        {justin.tage.map((t: any) => (
                          <button key={t.tag} type="button" className="fk-j-tag" aria-pressed={jWahl.tag === t.tag}
                                  onClick={() => setJWahl({ tag: t.tag, zeit: null })}>{tagKurz(t.tag)}</button>
                        ))}
                      </div>
                      <div className="fk-j-zeiten" role="group" aria-label="Uhrzeit wählen">
                        {(justin.tage.find((t: any) => t.tag === jWahl.tag)?.zeiten ?? []).map((z: string) => (
                          <button key={z} type="button" className="fk-j-zeit" aria-pressed={jWahl.zeit === z}
                                  onClick={() => setJWahl({ ...jWahl, zeit: z })}>{z}</button>
                        ))}
                      </div>
                    </>
                  )}
                  <label className="fk-j-pflicht">Was er selbst erzählt hat (Pflicht — 2, 3 Sätze)
                    <textarea className="fk-notiz-feld" rows={3} value={jText} onChange={(e) => setJText(e.target.value)}
                              placeholder="Wer ist er, was will er, wie groß ist die Firma, wie ernst ist es? Nur, was ER gesagt hat." />
                  </label>
                  <div className="fk-j-felder">
                    {ERZAEHLT_FELDER.map((f) => (
                      <label key={f.key}>{f.label}
                        <input value={jFelder[f.key] || ""} onChange={(e) => setJFelder({ ...jFelder, [f.key]: e.target.value })} />
                      </label>
                    ))}
                  </div>
                  <div className="fk-j-einsch" role="group" aria-label="Einschätzung">
                    {EINSCHAETZUNGEN.map((e) => (
                      <button key={e} type="button" aria-pressed={jEinsch === e} onClick={() => setJEinsch(e)}>{EINSCHAETZUNG_WORT[e]}</button>
                    ))}
                  </div>
                  <div className="fk-j-felder">
                    <label>Name<input value={jKontakt.name} onChange={(e) => setJKontakt({ ...jKontakt, name: e.target.value })} /></label>
                    <label>E-Mail (für die Bestätigung)<input type="email" value={jKontakt.email} onChange={(e) => setJKontakt({ ...jKontakt, email: e.target.value })} /></label>
                    <label>Telefon<input value={jKontakt.telefon} onChange={(e) => setJKontakt({ ...jKontakt, telefon: e.target.value })} /></label>
                  </div>
                  {jFehler && <p className="fk-j-fehler" role="alert">{jFehler}</p>}
                  <button type="button" className="fk-knopf" disabled={laeuft === "justin-eintragen" || !jWahl.zeit}
                          onClick={() => void justinEintragen()}>
                    {laeuft === "justin-eintragen" ? "Trage ein …" : jWahl.tag && jWahl.zeit ? `Eintragen: ${tagKurz(jWahl.tag)}, ${jWahl.zeit} Uhr` : "Erst Tag und Uhrzeit wählen"}
                  </button>
                  {justin.link && (
                    <div className="fk-j-link">
                      <span>Lieber selbst wählen lassen? Sein persönlicher Terminlink (Angaben schon eingetragen):</span>
                      <code>{justin.link}</code>
                      <button type="button" className="fk-knopf still klein" onClick={() => void linkKopierenLead(justin.link)}>Link kopieren</button>
                    </div>
                  )}
                </div>
              )}

              {/* ── KI-Vorbereitung: ein Klick, alles wissen ── */}
              {!vorbereitung && (
                <button type="button" className="fk-knopf ki" disabled={laeuft === "vorbereitung"}
                        onClick={() => void vorbereiten()}>
                  {laeuft === "vorbereitung" ? "Liest die Website und denkt …" : "✦ KI-Vorbereitung — ein Klick, alles wissen"}
                </button>
              )}
              {vorbereitung && (
                <div className="fk-vorbereitung">
                  <header>
                    <b>Deine Vorbereitung</b>
                    <small>{vorbereitung.mit_website ? "aus der Firmen-Website gelesen" : "geschätzt aus Branche und Ort — Website nicht erreichbar"}</small>
                    <button type="button" onClick={() => void vorbereiten(true)} disabled={laeuft === "vorbereitung"}>neu</button>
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

              {/* E-556 (08.12.2026), vorher → nachher: „Abschluss am Telefon“ (Paket-Auswahl, Bestellformular, „EINMALPREIS“) und
                  „Auftragslink kopieren“ (je Paket) → „Angebot gemeinsam öffnen“ (die Sätze aus dem Team-Leitfaden) und
                  „Honorarrechner-Link kopieren“. Das Angebot entsteht im Honorarrechner oder persönlich bei Justin — hier
                  legt niemand mehr einen Antrag an. E-578 (17.12.2026): dazu „Persönliches Angebot erstellen“ — ein Kapital-Angebot
                  mit Prüfvorbehalt (kein Antrag, keine Bestellung); unterschreibt der Kunde, prüft Justin und nimmt an. */}
              <div className="fk-aktionen">
                <button type="button" className="fk-knopf" disabled={laeuft === "mail" || !aktiv.email || !!mailHinweis?.gesperrt}
                        title={mailHinweis?.gesperrt ? INFO_MAIL_AT_KALT : aktiv.email ? "Info-Mail als FIAON Global mit deinem Namen (höchstens eine je Firma in sieben Tagen; nicht, wenn das Erstgespräch schon eingetragen ist). Ein Business-Lead bekommt seinen Terminlink, keine Preisliste. Die Fassung richtet sich nach dem Land (bei einem Lead zuerst aus seiner Anfrage, sonst Vorwahl oder Mail-Endung; zeigt eine davon Österreich, gilt immer Österreich) — ist es unklar, geht die vorsichtige Fassung ohne Beträge." : "Keine E-Mail hinterlegt"}
                        onClick={() => void infoMail()}>{laeuft === "mail" ? "Sende …" : "Info-Mail senden"}</button>
                <button type="button" className="fk-knopf gut" aria-expanded={angebotAuf} onClick={() => setAngebotAuf(!angebotAuf)}>
                  {angebotAuf ? "Angebots-Sätze zuklappen" : "Angebot gemeinsam öffnen"}
                </button>
                {/* E-578: das persönliche Angebot (zuständige Person für FIAON Global und Leitung) — der Honorarrechner bleibt als Zweitweg, kleiner. */}
                {paEinst?.darf && (
                  <button type="button" className="fk-knopf pa fk-pa-knopf" aria-expanded={paAuf} onClick={() => setPaAuf(!paAuf)}>
                    {paAuf ? "Angebot zuklappen" : "Persönliches Angebot erstellen"}
                  </button>
                )}
                <button type="button" className={`fk-knopf still${paEinst?.darf ? " klein" : ""}`} title="Für Kunden aus Deutschland und der Schweiz mit Kapital: Rahmen wählen, Honorar sehen, Angebot anfordern."
                        onClick={() => void honorarrechnerKopieren()}>Honorarrechner-Link kopieren</button>
              </div>
              {/* E-556 Runde 3 (Funde K2-16 und K2-1): klein unter „Info-Mail senden“ — die Fassung für diese Karte, bevor die Mail
                  draußen ist; bei unklarem Land der Hinweis, erst nach dem Wohnsitz zu fragen; nach Österreich keine Kaltakquise-Mail. */}
              {aktiv.email && mailHinweis && <p className="fk-pflicht fk-mail-fassung" role="note"><b>Info-Mail:</b> {mailHinweis.text}</p>}
              {/* E-578: die Klappe „Persönliches Angebot“ — neu je Karte (key), Kontakt und Land aus der Karte als Vorschlag. */}
              {paAuf && paEinst?.darf && (
                <FirmenAngebot key={aktiv.id} firma={aktiv} land={kartenLand(aktiv, lead)} einst={paEinst} sag={sag}
                               nachher={() => { void laden(); void api(`/agent/firmen/${aktiv.id}`).then((neu) => { if (neu.ok) { setVerlauf(neu.json.verlauf || []); setLead(neu.json.lead ?? null); } }); }} />
              )}

              {/* ── E-556: „Angebot gemeinsam öffnen“ — Team-Leitfaden Abschnitt 3 (GLOBAL_ANGEBOT_OEFFNEN, shared/fiaon-global-vertrieb.ts).
                  Kundensätze normal, Anweisungen kursiv wie in der Leitfaden-Klappe. ── */}
              {angebotAuf && (
                <div className="fk-angebot" aria-label="Angebot gemeinsam öffnen">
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
                  <button type="button" className="fk-knopf still klein" title="Für Kunden aus Deutschland und der Schweiz mit Kapital: Rahmen wählen, Honorar sehen, Angebot anfordern."
                          onClick={() => void honorarrechnerKopieren()}>Honorarrechner-Link kopieren</button>
                </div>
              )}

              {/* E-516: eigener Klassenname — „fk-verlauf" ist die Farbverlauf-Schrift der Überschrift (Geisterschrift beim Scrollen). */}
              <div className="fk-verlaufkasten">
                <b>Verlauf{verlauf && verlauf.length > 0 && <small>{verlauf.length} Einträge · neueste oben</small>}</b>
                {verlauf === null && <p className="fk-leise">Lade …</p>}
                {verlauf?.length === 0 && <p className="fk-leise">Noch kein Eintrag — dein Anruf ist der erste.</p>}
                {verlauf && verlauf.length > 0 && (
                  <ol>
                    {verlauf.map((v, i) => (
                      <li key={i}>
                        <span className="fk-vk-zeit">{verlaufZeit(v.created_at)}</span>
                        <span className="fk-vk-was">
                          <strong>{v.agent_name || "System"}</strong>{" · "}{verlaufWas(v)}
                          {v.notiz ? <span className="fk-vk-notiz">{String(v.notiz)}</span> : null}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Das Tutorial — erklärt den Raum beim ersten Besuch, danach über das ?-Symbol. */}
      <Rundgang raum="firmen" titel={RUNDGAENGE.firmen.titel} schritte={RUNDGAENGE.firmen.schritte} />
    </div>
  );
}
