// ═══════════════════════════════════════════════════════════════════════════
// /agent/pipeline — Raum 2: Die Pipeline, der Umsatz-Raum (23.08.2026, Plan §4/§11)
//
// Neubau der Übersicht nach Justins Vorgabe („keine Buchstaben, alle Grenzen
// sprengend, 3D – der Bereich, wo Umsatz passiert, muss der beste sein“):
//   · Umsatz-Leiste: Heute erreichbar · Meine Provision möglich · Aktive Kunden
//     (Bestand bis 500, dann wird abgegeben) – Zahlen zählen hoch. Stufen-Chips filtern den Strom.
//   · Stufen nach Hitze statt A/B/C: „Bezahlt – Termin offen“ (glüht),
//     „Antrag fertig – Rechnung offen“ (warm), „Registriert – noch kein
//     Antrag“ (Leads), „Aktiv – betreut“ (ruhig). Intern bleiben die
//     Serverfelder (priority_tier, tier_reason, termin …).
//   · Fokus-Karte „Jetzt anrufen“: die wertvollste nächste Aktion – Name,
//     Stufe, warum jetzt, erwarteter Wert (Paketpreis × 12, meine Provision
//     mit Satz aus GET /agent/provision-satz), großer Anruf-Knopf
//     (fiaon-anrufen), daneben der Leitfaden der Stufe (tools/gespraech.tsx,
//     ARTEN stufe_a/b/c) als aufklappbare Glas-Karte. Nach einem Ergebnis
//     rückt die nächste Karte nach.
//   · 3D-Kundenstrom: Glas-Karten auf einer perspektivischen Bahn (CSS 3D,
//     Parallax auf die Maus, heiße vorn und groß, kalte hinten), Pfeile,
//     Tastatur, Wischen; Klick = Akte. Handy: flache Bahn mit Scroll-Snap.
//     Höchstens ~40 Karten im DOM, prefers-reduced-motion wird beachtet.
//   · Suche, Filter (Land, letzter Kontakt, Rückruf fällig), Sortierung und
//     die bisherigen Server-Ansichten als schlanke Glas-Leiste.
//   · E-043 (Plan §15): Startansicht ist die ARBEITSLISTE mit genau 6 Karten
//     (je 2 „Bezahlt gemeldet – Termin fehlt“ / „Antrag fertig – Rechnung
//     offen“ / „Registriert – noch kein Antrag“) aus GET /agent/vertrieb/
//     arbeitsliste; erledigt = der nächste rückt nach. Der 3D-Strom ist der
//     zweite Reiter „Mein Bestand“ (Suche/Filter dort). EIN Ergebnisweg je
//     Anruf: „Erfolgreich vereinbart“ (nur mit gebuchtem Termin, POST
//     /agent/termine) oder „Negativ“ (Nicht erreicht / Nummer falsch / Kein
//     Interesse) – alles über den bestehenden aktivitaet-Endpunkt: die
//     Nicht-erreicht-Staffel (fiaon-nicht-erreicht.ts), die Nummern-Mail und
//     die Sperre (is_blocked) hängen dort schon dran.
//   · Die AKTE als Glas-Lade (?person=ID) bleibt mit allen Aktionen.
//   · Wording: Erfolgreich/Negativ → Mandat angenommen / nicht zustande
//     gekommen (Justin 23.08., E-044) – Kanzlei-Ton, technische Ergebnisse
//     dahinter unverändert; neuer Grund „Überlegt noch“ nutzt das bestehende
//     Rückruf-Ergebnis (rueckruf_termin).
//   · Kartenstatus (E-044/§16): VORHER zeigte die Akte den Servertext
//     k.karte.text – NACHHER überall der Platzhalter „In Bearbeitung“, außer
//     der Kunde ist vollständig (Paket + SCHUFA bezahlt, Kontoauszug + Ausweis
//     da; eine Wahrheit: kundeVollstaendig() in fiaon-office-vertrieb.ts) →
//     „Vollständig – liegt bei FIAON zur Bearbeitung“. Neuer Akte-Reiter
//     „Aktivität“: Zeitleiste aller Kundenereignisse inkl. fiaon_click_events
//     (GET /agent/vertrieb/aktivitaet/:id).
//   · Umsatz-Leiste (Justin 23.08.): VORHER Kachel „Meine Provision möglich“
//     – NACHHER ein Motivationssatz mit echter Zahl (5 Mandate/Tag × 21 Tage
//     × Ø-Rate aus dem echten Paketmix × Provisionssatz + 10-€-SCHUFA-Bonus
//     je Abschluss; Mix wie gehalt.tsx), darunter „Rechne selbst → Earnings“.
//   · E-045 (Plan §17): Die Bereichs-Trennung ist aufgehoben — die Raten-
//     Gruppe bekommt echte Daten aus /inkasso/liste (für jeden Bonitäts-
//     manager auf die eigenen Kunden beschränkt); die zwei Ausgänge
//     (Erinnerung · Ergebnis) sitzen in der Akte unter „Zahlungen & Raten“.
//   · Umsatz-Leiste (Justin, nach E-045): VORHER drei Kacheln („Heute
//     erreichbar“, „Dein Hebel“, „Aktive Kunden“) — NACHHER nur noch
//     „Aktive Kunden x/500“; der Hebel steht als schmale, ruhige Zeile
//     UNTER der Arbeitsliste und betont das Zusammenwachsen des Bestands.
//   · Akte: HIGH-END-Neubau (dunkles Glas, Reiter, Erklärzeilen) — Details
//     am Akte-Abschnitt unten.
//   · E-046 (Justin 23.08., Screenshot „Ueberfael Prüfstand-Rate“): Überblick
//     = SITUATIONS-KOPF. VORHER tier-Hinweis („alles bezahlt“) neben
//     überfälliger Rate + Knopf-Wüste + volle Ergebnisliste. NACHHER: EINE
//     serverseitig abgeleitete Situation (kundenSituation() im Vertriebs-
//     Router), eine Klartext-Karte mit EINEM Primär-Knopf, Sekundäres im
//     „Mehr“-Menü, Ergebnisse situativ (3–5 passende, „Alle Ergebnisse“ als
//     Ausklapp), Zahlungsbereich zeigt bei überfälliger Rate die RATE.
//   · E-047 (Justins Live-Test 24.08., Plan §18): Mehr-Menü im Viewport
//     (Handy: Bottom-Sheet) · Akte sperrt den Hintergrund-Scroll (#root wie
//     die Office-Schublade) · Stammdaten-Raster ohne Überlappung (Handy:
//     Label über Wert) · „Kunde bearbeiten“ mit ALLEN Feldern inkl.
//     Geburtsdatum (Server verarbeitet birthdate jetzt), jeder „fehlt“-
//     Hinweis klickbar mit Feld-Fokus · Fokus-Karte kompakt (Chips statt
//     Kacheln, „Warum jetzt“ 2 Zeilen mit Ausklapp) · fachlich richtige
//     Situationstexte (Rechnung geht nach Antragsabschluss IMMER automatisch
//     raus) · Leitfäden als LEGENDE unten (alle vier, nichts vorausgeklappt)
//     statt Seitenkasten · Trenner „Deine nächsten Kunden“ mit Schimmern und
//     mehr Luft zwischen Fokus und den nächsten fünf · Hinweis „Admin
//     bestätigt von Hand“ an jeder offenen Rate. (Der Einzugs-Grund, der
//     daneben stand, ist seit 19.09.2026 weg — E-194, siehe unten.)
//   · Aktive Kunden (§16a): VORHER alle bezahlten/zugewiesenen Kunden der
//     Liste – NACHHER zählen NUR übernommene Mandate
//     (fiaon_persons.mandat_seit, gesetzt beim Buchen von „Mandat
//     angenommen“), x/500. Der Bestand-Reiter trennt „Mandate (dein Bestand)“
//     und „Zugewiesen, Mandat offen“.
//   · E-050 (Justin 24.08., Plan §19): Pipeline und Bestand getrennt. VORHER
//     zwei Reiter (Arbeitsliste · Mein Bestand mit 3D-Strom, Suche, Filtern,
//     Server-Ansichten) — NACHHER ist /agent/pipeline NUR die Arbeitsliste;
//     das Portfolio der Mandate wohnt in /agent/bestand (bestand.tsx). Diese
//     Datei exportiert dafür Akte, Strom und den Kunde-Typ (keine Duplikate).
//     „Kunde anlegen“ und der Warte-Hinweis blieben hier (Arbeit, kein
//     Portfolio); die unsichtbare Liste (laden) bleibt als Datenrücken der
//     Akte-Lade bestehen. NICHT übernommen (siehe Bericht): Server-Ansichten-
//     Wahl, Land-/Kontakt-Filter, Suche über ALLE Zugewiesenen, Gruppe
//     „Zugewiesen, Mandat offen“.
//   · E-048 (Justin 23.08.): 1. Termin buchen = klickbare freie Zeiten,
//     nichts tippen — SlotWahl (GET /agent/vertrieb/frei, dieselbe Rechnung
//     wie die Kundenbuchung) ersetzt die Datum/Zeit-Felder in Fokus-Karte und
//     Akte; gebucht wird weiter über POST /agent/termine. 2. Karten-Wechsel
//     mit Animation ohne Neuladen: hinaus/herein je ~350 ms
//     cubic-bezier(.2,.8,.2,1) mit leichter Tiefe, kleine Karten rücken per
//     FLIP nach (useFlip), Liste füllt sich still über GET /agent/vertrieb/
//     arbeitsliste; prefers-reduced-motion blendet nur.
// Regel (Justin): Jede Zahlung ist eine Überweisung – die erste wie jede
// Rate (seit 19.09.2026, E-194: FIAON zieht nichts mehr ein).
// Liste: GET /agent/kunden/liste (+ filter=bezahlt für Aktive).
// ═══════════════════════════════════════════════════════════════════════════
import { kurzFenster } from "@shared/fiaon-erreichbarkeit";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { raumPfad } from "@shared/fiaon-wa-raum";
// E-050: Search/Plus/RefreshCw gingen mit dem Bestand-Reiter nach bestand.tsx. E-567: Search ist zurück (Reiter „Suchen“).
import { Phone, X, Copy, Send, Mail, MessageCircle, CalendarPlus, FileText, Check, ExternalLink, ChevronLeft, ChevronRight, ChevronDown, MoreHorizontal, Search } from "lucide-react";
import { AgentShell, api, useFragen } from "./shared";
// E-397: Häkchen „damit erledigt“ beim Gesprächsergebnis.
import { AuftraegeHaken } from "@/components/agent/AuftraegeHaken";
import { terminVorschlagZeigen } from "@/components/agent/TerminAusNotiz";
import { ereignisAusErgebnis } from "@shared/fiaon-auftrag-arten";
// E-406 C2: Häkchen „Mara schickt die Zusammenfassung“ unter den Ergebnis-Knöpfen der Akte.
import { MaraNacharbeitHaken, useMaraNacharbeit } from "@/components/agent/MaraNacharbeitHaken";
import { nacharbeitVorschau } from "@shared/fiaon-mara-nacharbeit";
import { akteFehlerAus } from "@/lib/akte-link";
import { ToastAnbieter, useToast, eur } from "@/lib/fiaon-ui";
import { statusMitZahlungswahrheit, stufeAusTier, type Stufe } from "@shared/fiaon-kundenstatus";
import { BANK_ANLEITUNGEN, AUSZUG_GRUNDSATZ } from "@shared/fiaon-bank-anleitungen";
import { ERGEBNIS_TEXT, ERGEBNIS_LISTE, NOTIZ_MINDESTLAENGE } from "@shared/fiaon-kontakt-ergebnis-liste";
import { RATEN_ERGEBNISSE, type RatenErgebnis } from "@shared/fiaon-raten-ergebnisse";
import { Schriftverkehr } from "@/components/agent/Schriftverkehr";
import { UnterlagenAkte } from "@/components/unterlagen/UnterlagenAkte";
import { AnrufPlayer } from "@/components/AnrufPlayer";
import { PAKETE } from "@shared/fiaon-pakete";
import { ARTEN, type Art as LeitfadenArt } from "./tools/gespraech";
import { KundeAnlegen } from "@/components/agent/KundeAnlegen";
import { GeburtsdatumFeld, useGeburtsdatum } from "@/components/GeburtsdatumFeld";
import { geburtsdatumAnzeige, geburtsdatumMitAlter, geburtsdatumLesen, GEBURT_TEXTE } from "@shared/fiaon-geburtsdatum";
import { SendeMenue } from "@/components/SendeMenue";
import { Gespraechsblatt } from "@/components/Gespraechsblatt";
import { RechnungBestaetigung } from "@/components/agent/RechnungBestaetigung";
import { KundenbereichKarte } from "@/components/agent/KundenbereichKarte";
import { PartnerTerminKarte } from "@/components/agent/PartnerTerminKarte";
import { KontoKarteAkte, KontoKarteKurz } from "@/components/agent/KontoKarteAkte";
// E-408 Scheibe 2 (20.10.2026): Aras in der Akte — anrufen lassen, Offenes abgeben, Verlauf, Sperre, Notiz.
import { ArasKarte } from "@/components/agent/ArasKarte";
import { BoniAmpelAkte } from "@/components/BoniAmpel";
import FinanzTiefe from "@/components/finanzen/FinanzTiefe";
// E-IT-D (08.10.2026, 4a/4b/4c): Auswertung + Anforderung in der Akte, Stufensätze der Auskunft aus EINER Quelle.
import { FinanzauswertungAkte } from "@/components/finanzen/FinanzauswertungAkte";
import { BonitaetsauswertungKarte } from "@/components/finanzen/BonitaetsauswertungKarte";
import { auskunftStufenSatz, EINWILLIGUNG_DATENUEBERMITTLUNG, EINWILLIGUNG_DATENUEBERMITTLUNG_HINWEIS } from "@shared/fiaon-auskunft-akte";
import "@/styles/office-pipeline.css";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import "@/styles/office-rundgang.css";
// E-567: Bausteine des neuen Office und das eigene Aussehen dieses Raums (Präfix .r-kundenakte-).
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Dialog, Zahl, ohneBewegung } from "./office-neu/bausteine";
import "@/styles/office-raum-kundenakte.css";
// E-567 Teil B: die Akte im neuen Office — Office-Dialoge statt Systemfenster, Rückmeldung an der Stelle, ins Bild holen.
import { useNeuesOffice, istNeuesOffice, useInsBild, FrageDialog, GrundDialog, useKlickStelle, StelleAnzeige, type StelleMeldung } from "./kundenakte-teile";
// E-607: das Cockpit der Akte im neuen Office (fünf Reiter, „Als Nächstes“, vier Zahlen) — Aufbau und Reiter-Adresse.
import { AkteCockpit, KopfKacheln, Teil, Sprungleiste, useCockpit, useAkteReiter, kopfAusAkte, hatAngefangenes, type CockpitZahl } from "./akte-cockpit";
import { schritteFuer } from "@shared/fiaon-gespraechs-schritte";
// E-IT-A (08.10.2026): die eine Wiedervorlage-Regel — Wahl, Vorschau, Texte.
import {
  WiedervorlageWahl, vorschauFuer, vorschauMitDatum, wahlDatum, heuteBerlin, type WiedervorlageKontext,
} from "@/components/agent/WiedervorlageWahl";
import { handwahlErlaubt } from "@shared/fiaon-wiedervorlage";
import { grosseKarteId, fokusKarte, neuKopfzeile } from "@shared/fiaon-pipeline-fokus";
// E-580: „Nicht mehr kontaktieren“ mit Grund in der Akte.
import { KontaktSperreLeiste } from "@/components/agent/KontaktSperre";


// ── Der Kunde, wie ihn /agent/kunden/liste und /agent/crm/kunden/:id liefern ──
// E-050: exportiert — bestand.tsx (Portfolio-Raum) nutzt dieselbe Form.
export interface Kunde {
  /** E-IT-E: Angefragt war eine zusammengeführte Person — der Server hat den Kopf geöffnet. */
  aufgegangen?: { vonPersonId: number; text: string } | null;
  karte?: { status: string | null; text: string | null; am: string | null } | null;
  /** E-213: gekündigt — kommt aus KARTE_SQL und gilt damit in jeder Ansicht. */
  gekuendigtAm?: string | null;
  vertragEndeAm?: string | null;
  vertragBeendet?: boolean;
  personId: number;
  name: string;
  termin?: { beginn: string; status: string | null; dauerMin: number | null; erledigt: boolean; art: string } | null;
  telefon: string | null;
  telefonWaehlbar: string | null;
  telefonHinweis: string | null;
  nummerOhneLand?: boolean;
  sendeGrund?: string | null;
  fehlendeFelder?: string | null;
  zustimmungFehlt?: string | null;
  /** E-184: Wunsch-Erreichbarkeit aus dem Antrag („Abends (18–20)“), leer = keine Angabe. */
  erreichbarkeit?: string | null;
  sendeMoeglich?: boolean;
  sendeText?: string | null;
  sendeTat?: string | null;
  nummerRoh?: string | null;
  landVorschlag?: { land: string | null; grund: string };
  email: string | null;
  tier: number;
  tierGrund: string;
  titel: string;
  hinweis: string;
  produkt: string | null;
  buchungen?: {
    ref: string; art: "paket" | "bonitaet" | "sonstiges"; bezeichnung: string;
    betragCents: number | null; zahlungText: string; bezahlt: boolean; offen: boolean;
    gestelltAm: string | null; faelligAm: string | null;
    verwendungszweck: string | null; erledigt: boolean;
  }[];
  betrag: number | null;
  zusagedatum: string | null;
  wiedervorlage: string | null;
  rueckrufAm: string | null;
  nichtErreicht: number;
  rechnungVersandt: number;
  stufe: Stufe | null;
  ruhtSeit: string | null;
  terminlinkMailAm: string | null;
  terminAm: string | null;
  /** 24.08.2026: Ein gebuchter Termin, dessen Zeitpunkt erreicht oder
   *  überschritten ist und der noch nicht erledigt wurde. `terminAm`
   *  liefert nur ZUKÜNFTIGE Termine — ohne dieses Feld konnte der Filter
   *  „Termin fällig" im Bestand-Raum per Konstruktion nie etwas finden. */
  terminFaelligAm?: string | null;
  terminLink: string;
  gesperrt: boolean;
  betreutSeit: string | null;
  betreuer?: string | null;
  betreuerId?: number | null;
  letzterKontakt: string | null;
  letztesErgebnis: string | null;
  stammdaten: { strasse: string | null; plz: string | null; ort: string | null; land: string | null; geburtsdatum: string | null } | null;
  zahlung: { referenz: string | null; status: string | null; ref: string | null; empfaenger?: string | null; iban?: string | null; bic?: string | null; betragCents?: number | null; klartext?: string | null } | null;
  // ── E-042: „Rate überfällig – zurückholen“ – gefüllt aus /inkasso/liste, wenn erreichbar ──
  istRate?: boolean;
  rateCents?: number | null;
  rateNr?: number | null;
  rateFaelligAm?: string | null;
  rateAnzahl?: number;
  rateSummeCents?: number;
  /** E-045: die überfälligen Raten selbst (aus /inkasso/liste) – für die zwei Ausgänge in der Akte. */
  rateListe?: { id: number; rateNr: number; betragCents: number; faelligAm: string | null; status: string }[];
  // ── E-044/§16a: vom Vertriebs-Router geliefert ──
  mandatSeit?: string | null;
  vollstaendig?: boolean;
  /** E-162: warum dieser Mensch jetzt oben steht — Art, Alter des Ereignisses, noch ohne Anruf. */
  hitze?: { art: string; seitMin: number | null; nieGesprochen: boolean; jetztErreichbar?: boolean; sofort?: boolean } | null;
  /** E-IT-A: der letzte Versuch (Ergebnis oder echter Anruf) — nur an den Karten der Arbeitsliste. */
  letzterVersuch?: string | null;
  /** E-IT-A: der Grund in Worten („Zahlung prüfen", „Pause nach vielen Fehlversuchen" …). */
  wiederText?: string | null;
  /** E-IT-A: Zusage fällig UND seither nicht versucht — nur dann ist sie dringend. */
  zusageOffen?: boolean;
  /** E-391: rechte Spalte — das Band (0 jetzt, 1 Termin heute/Zusage, 2 Rückruf, 3 frisch, 4 Rest, 5 Stufe C). */
  band?: number | null;
  /** E-391: linke Spalte — Termin oder Rückruf mit Uhrzeit jetzt. */
  jetzt?: boolean;
  wiederGrund?: string;
  versuche?: number;
}

type Zaehler = Record<string, number>;

/** Die Server-Ansichten — unverändert aus der alten Seite (Schlüssel = Filter des Servers). */
const ANSICHTEN: { key: string; label: string }[] = [
  { key: "alle", label: "Alle" },
  { key: "zusage_heute", label: "Zusage heute" },
  { key: "ueberfaellig", label: "Überfällig" },
  // 25.08.2026: Mit dem Wegfall der Abteilungen gehört eine offene Rate dem
  // Betreuer. Bewusst OHNE Stufengrenze — 185 der 203 überfälligen Raten
  // hängen an Menschen auf Stufe 0, die sonst in keiner Liste stehen.
  { key: "rate_offen", label: "Rate offen" },
  { key: "rueckruf", label: "Rückruf" },
  { key: "tier1", label: "Zahlung gemeldet" },
  { key: "rechnung_stellen", label: "Rechnung stellen" },
  { key: "rechnung_offen", label: "Rechnung offen" },
  { key: "frist_abgelaufen", label: "Frist abgelaufen" },
  { key: "antrag_offen", label: "Antrag offen" },
  { key: "leads", label: "Leads" },
  { key: "nicht_erreicht", label: "Nicht erreicht" },
  { key: "ruhend", label: "Ruhend" },
  { key: "wartend", label: "Wartend (Kunde)" },
  { key: "bezahlt", label: "Bezahlt (Bestand)" },
  { key: "gesperrt", label: "Gesperrt" },
  { key: "archiv", label: "Archiv" },
  { key: "nummer_ohne_land", label: "Nummer nicht wählbar" },
];
const SORT: { key: string; label: string }[] = [
  { key: "arbeit", label: "Arbeitsreihenfolge" },
  { key: "neu", label: "Zuletzt hinzugefügt" },
  { key: "betrag", label: "Nach Betrag" },
  { key: "name", label: "Nach Name" },
];
const LAND_NAME: Record<string, string> = { DE: "Deutschland", AT: "Österreich", CH: "Schweiz", IT: "Italien", RO: "Rumänien", SK: "Slowakei" };

// ── Helfer ────────────────────────────────────────────────────────────────
// 24.08.2026 (Justin, Auftrag 2 — Collections öffnet DIESELBE Akte):
// VORHER ging der Anruf aus der Akte immer ohne Rate-Kennung raus. Das
// Telefon entscheidet aber an genau dieser Kennung, WELCHE Ergebnisliste es
// nach dem Gespräch anbietet — ohne sie bekam ein Anruf wegen einer
// überfälligen Rate die Vertriebs-Ergebnisse statt „Zahlt Rate am … / Nicht
// erreicht / Kein Kontakt mehr möglich", und das Ergebnis wurde nicht an der
// Rate gebucht. NACHHER reicht die Akte die Rate der aktuellen Situation mit
// — in der Pipeline wie in Collections.
const anrufen = (nummer: string | null | undefined, personId: number, name: string, rateId?: number | null) => {
  if (!nummer) return;
  window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: { nummer, personId, name, rateId: rateId ?? null } }));
};
function heuteIso(): string { const d = new Date(); d.setHours(12, 0, 0, 0); return d.toISOString().slice(0, 10); }
function tagPlus(n: number): string { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
function dtag(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" });
}
function relativ(iso: string | null): { text: string; dringend: boolean } | null {
  if (!iso) return null;
  const heute = new Date(); heute.setHours(0, 0, 0, 0);
  const d = new Date(iso); d.setHours(0, 0, 0, 0);
  const t = Math.round((d.getTime() - heute.getTime()) / 86_400_000);
  if (t < 0) return { text: `seit ${Math.abs(t)} ${Math.abs(t) === 1 ? "Tag" : "Tagen"} überfällig`, dringend: true };
  if (t === 0) return { text: "heute", dringend: true };
  if (t === 1) return { text: "morgen", dringend: false };
  return { text: `in ${t} Tagen`, dringend: false };
}
function kontaktTage(iso: string | null): number | null {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
}
function wartezeit(iso: string | null): string {
  const t = kontaktTage(iso);
  if (t == null) return "noch kein Kontakt";
  if (t <= 0) return "heute kontaktiert";
  if (t === 1) return "gestern kontaktiert";
  return `seit ${t} Tagen kein Kontakt`;
}
function terminText(beginn: string): string {
  const d = new Date(beginn);
  const inBerlin = (x: Date) => x.toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
  const uhr = d.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
  const tag = inBerlin(d);
  if (tag === inBerlin(new Date())) return `Heute ${uhr}`;
  if (tag === inBerlin(new Date(Date.now() + 86_400_000))) return `Morgen ${uhr}`;
  if (tag === inBerlin(new Date(Date.now() - 86_400_000))) return `Gestern ${uhr}`;
  return d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit" }) + ` ${uhr}`;
}
/** E-162: Der Hitze-Satz über dem Namen — „Antrag vor 12 Min · noch ohne Anruf". */
function hitzeText(k: Kunde): string | null {
  const h = k.hitze;
  if (!h) return null;
  const her = (m: number | null) => {
    if (m == null) return "";
    if (m < 60) return ` vor ${Math.max(1, m)} Min`;
    if (m < 24 * 60) return ` vor ${Math.round(m / 60)} Std`;
    const t = Math.round(m / 1440);
    return t <= 1 ? " gestern" : ` vor ${t} Tagen`;
  };
  const kern = h.art === "zusage" ? "Zusage fällig"
    : h.art === "termin" ? "Termin heute"
    : h.art === "rueckruf" ? "Rückruf fällig"
    // E-165: „seit" statt „vor" — bei einer Rate zählt, wie lange sie liegt.
    : h.art === "rate" ? `Rate fällig${h.seitMin != null && h.seitMin >= 1440 ? ` seit ${Math.round(h.seitMin / 1440)} Tagen` : " seit heute"}`
    : h.art === "zahlung_gemeldet" ? `Zahlung gemeldet${her(h.seitMin)}`
    : h.art === "antrag" ? `Antrag${her(h.seitMin)}`
    : h.art === "abbruch" ? `Antrag abgebrochen${her(h.seitMin)}`
    : "Lead ohne Antrag";
  // E-251: Sofort-Spur — frischer Antrag/frische Zahlungsmeldung ohne Anruf seither. „Neu" vorn,
  // damit der Grund, aus dem die Karte ganz oben steht, das erste Wort ist.
  if (h.sofort) return `Neu · ${kern}`;
  const fest = h.art === "zusage" || h.art === "termin" || h.art === "rueckruf" || h.art === "rate";
  return h.nieGesprochen && !fest ? `${kern} · noch ohne Anruf` : kern;
}
function rueckrufFaellig(k: Kunde): boolean {
  if (k.rueckrufAm && new Date(k.rueckrufAm).getTime() <= Date.now()) return true;
  // E-IT-A (08.10.2026): Eine abgelaufene Zusage, nach der schon versucht wurde,
  // ist kein roter Fall mehr — der Server sagt es (zusageOffen), wo er es weiß.
  if (k.zusageOffen === false) return false;
  const z = relativ(k.zusagedatum);
  return !!z?.dringend;
}
/** E-IT-A: „zuletzt versucht vor 23 Tagen" — Ergebnis ODER echter Anruf, sonst der letzte Kontakt. */
function versuchText(k: Kunde): string {
  const iso = k.letzterVersuch ?? null;
  if (!iso) return wartezeit(k.letzterKontakt);
  const t = kontaktTage(iso);
  if (t == null) return "noch nie versucht";
  if (t <= 0) return "heute versucht";
  if (t === 1) return "gestern versucht";
  return `zuletzt versucht vor ${t} Tagen`;
}
// ── 19.09.2026 (E-194): KEIN EINZUGS-GRUND MEHR AN DER RATE ────────────────
// Hier stand eine Funktion, die jeder offenen Rate einen Grund gab: Abbuchung
// zurückgekommen · kein Einzug eingerichtet (mit der Bitte an den Mitarbeiter,
// den Kunden einen Einzug einrichten zu lassen) · offen. FIAON zieht keine
// Raten mehr ein — jede Rate zahlt der Kunde per Überweisung; Bankverbindung
// und Verwendungszweck stehen in seiner Zahlungsmail und im Kundenbereich.
// Der Server liefert die Felder nicht mehr; die Funktion ist ersatzlos weg.

async function inZwischenablage(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* Rückfall */ }
  try {
    const feld = document.createElement("textarea");
    feld.value = text; feld.style.position = "fixed"; feld.style.opacity = "0";
    document.body.appendChild(feld); feld.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(feld);
    return ok;
  } catch { return false; }
}
const paketText = (k: Kunde): string => {
  const offen = (k.buchungen ?? []).filter((b) => !b.erledigt);
  if (offen.length) return offen.map((b) => `${b.bezeichnung}${b.betragCents != null ? ` ${eur(b.betragCents)}` : ""}${b.bezahlt ? " (bezahlt)" : ""}`).join(" · ");
  return k.produkt || "kein Paket";
};

// ── Stufen nach Hitze (keine Buchstaben) – Übersetzung der Serverfelder ─────
type Hitze = "heiss" | "rate" | "warm" | "lead" | "aktiv";
const STUFE: Record<Hitze, { name: string; kurz: string; farbe: string; leitfaden: LeitfadenArt | "reaktivierung"; rang: number }> = {
  heiss: { name: "Bezahlt – Termin offen", kurz: "heiß", farbe: "#fb923c", leitfaden: "stufe_a", rang: 1 },
  // E-042: heißeste Farbe neben „Bezahlt – Termin offen“; weicher Reaktivierungs-Leitfaden, kein Inkasso-Ton.
  rate: { name: "Rate überfällig – zurückholen", kurz: "überfällig", farbe: "#f87171", leitfaden: "reaktivierung", rang: 2 },
  warm: { name: "Antrag fertig – Rechnung offen", kurz: "warm", farbe: "#fbbf24", leitfaden: "stufe_b", rang: 3 },
  lead: { name: "Registriert – noch kein Antrag", kurz: "Lead", farbe: "#60a5fa", leitfaden: "stufe_c", rang: 4 },
  aktiv: { name: "Aktiv – betreut", kurz: "aktiv", farbe: "#34d399", leitfaden: "startgespraech", rang: 5 },
};
const STUFEN_REIHE: Hitze[] = ["heiss", "rate", "warm", "lead", "aktiv"];
/** E-042: Reaktivierungsbonus – 50 % der zurückgeholten Rate für den Bonitätsmanager. */
const REAKTIVIERUNG_ANTEIL = 0.5;
/** SCHUFA-Bonus im Onboarding: 10 € je 74-€-Zahlung (Bonitätsauskunft). */
const SCHUFA_BONUS_TEXT = "+10 € SCHUFA-Bonus je 74-€-Zahlung im Onboarding";
/** Der weiche Reaktivierungs-Leitfaden (Justin, E-042) – bewusst KEIN Inkasso-Ton. */
const REAKTIVIERUNG = {
  key: "reaktivierung" as const,
  label: "Rate überfällig · zurückholen",
  kurz: "Weich einsteigen: vorstellen, zuhören, entschuldigen – dann zwei Wege anbieten. Kein Inkasso-Ton.",
  schritte: [
    { titel: "Vorstellung und Entschuldigung", text: "Du rufst an, um dich vorzustellen – nicht, um Geld einzutreiben. Der Kunde hatte einen schwierigen Start.", satz: "Guten Tag, mein Name ist … von FIAON – ich rufe an, um mich vorzustellen. Ich weiß, Sie hatten einen echt schwierigen Start bei uns, und dafür möchte ich mich entschuldigen." },
    { titel: "Zuhören", text: "Was ist passiert? Nicht unterbrechen, nichts rechtfertigen. Der Grund entscheidet über den Weg.", satz: "Erzählen Sie mir kurz, wo es gehakt hat – ich möchte verstehen, was bei Ihnen los war." },
    { titel: "Den Wert wieder aufbauen", text: "Was FIAON für sein Ziel schon getan hat und noch tut – Auskunft, Schreiben, Konto, Karte.", satz: "Ihr Ziel steht ja weiter: … Genau daran arbeiten wir – und Ihr Bereich zeigt Ihnen jeden Schritt." },
    { titel: "Zwei Wege anbieten", text: "Weg 1: Die offene Rate jetzt per Überweisung begleichen – dann läuft alles weiter. Weg 2: Einen Monat aussetzen und ein Onboarding-Gespräch buchen.", satz: "Ich sehe zwei Wege für Sie: Sie begleichen die offene Rate per Überweisung, dann läuft alles nahtlos weiter – oder wir setzen einen Monat aus und starten mit einem gemeinsamen Gespräch neu. Was passt besser?" },
    { titel: "Ergebnis festhalten", text: "Ausgang 1: Kunde zahlt → dein Reaktivierungsbonus (50 % der Rate). Ausgang 2: 1 Monat ausgesetzt + Onboarding-Termin gebucht → 0 €, aber der Kunde bleibt.", satz: "Danke für das Gespräch – Sie hören sofort von mir, sobald alles eingetragen ist." },
  ],
  einwaende: [
    { frage: "„Ich will kündigen.“", antwort: "Das können Sie jederzeit – bevor Sie es tun: Lassen Sie uns einen Monat aussetzen und in einem Gespräch schauen, was FIAON für Ihr Ziel schon erreicht hat. Kostet Sie nichts, und Sie entscheiden danach." },
    { frage: "„Ich habe gerade kein Geld.“", antwort: "Verstehe ich. Dann setzen wir einen Monat aus und buchen ein Gespräch – kein Druck, keine Mahnung. Wann ist Ihr nächster Gehaltseingang?" },
    { frage: "„Bei euch ist nichts passiert.“", antwort: "Das nehme ich ernst – genau deshalb rufe ich an. Lassen Sie uns im Gespräch durchgehen, was schon läuft und was als Nächstes kommt. Danach entscheiden Sie." },
  ],
};
// §16a-Zählung x/500 (nur übernommene Mandate): steht seit 24.08. allein im
// Bestand-Raum (bestand.tsx) — die Kachel hier ist auf Justins Wunsch entfallen.
/** Echter Paketmix Juli/August – dieselben Zahlen wie gehalt.tsx (MIX_STANDARD). */
const MIX_MOTTO: Record<string, number> = { start: 69, pro: 108, ultra: 67, highend: 93 };
/** SCHUFA-Bonus je Abschluss im Onboarding (E-042): 10 €. */
const SCHUFA_BONUS_CENTS = 1000;

/** Die Stufe aus priority_tier + Termin: Tier 1 = „bezahlt“ gemeldet, Tier 0 ohne Termin = bezahlt ohne Termin – beides heiß. */
function stufeVon(k: Kunde): Hitze {
  if (k.istRate) return "rate";
  if (k.tier === 1) return "heiss";
  if (k.tier === 0) return (k.termin || k.terminAm) ? "aktiv" : "heiss";
  if (k.tier === 2) return "warm";
  return "lead";
}
/** 0 … 1 – für Glühen und Größe im Strom. */
function hitzeVon(k: Kunde): number {
  if (rueckrufFaellig(k)) return 1;
  const s = stufeVon(k);
  return s === "heiss" ? (k.tier === 0 ? 0.95 : 0.85) : s === "rate" ? 0.9 : s === "warm" ? 0.6 : s === "lead" ? 0.3 : 0.12;
}
/** Monatspreis des Pakets in Cent – aus der Buchung, sonst Betrag, sonst Katalog über den Namen. */
function paketPreis(k: Kunde): number {
  const b = (k.buchungen ?? []).filter((x) => !x.erledigt && x.art === "paket");
  const p = b.find((x) => x.offen) ?? b[0];
  if (p?.betragCents) return p.betragCents;
  if (k.betrag) return k.betrag;
  const name = (k.produkt || "").toLowerCase().replace(/\s+/g, " ");
  const t = PAKETE.find((x) => name && name.includes(x.label.toLowerCase().replace(" (standard)", "")));
  return t?.preisCents ?? 0;
}
function jungAm(k: Kunde): number {
  const b = (k.buchungen ?? []).map((x) => x.gestelltAm).filter(Boolean) as string[];
  const d = b.length ? Math.max(...b.map((x) => new Date(x).getTime())) : (k.betreutSeit ? new Date(k.betreutSeit).getTime() : 0);
  return d;
}
/**
 * Die Reihenfolge für Fokus und Strom: Rückruf/Zusage fällig → bezahlt ohne
 * Termin → „bezahlt“ gemeldet → Antrag fertig ohne Zahlung (jüngste zuerst) →
 * Leads (jüngste zuerst) → aktiv. Ruhende und gesperrte ganz nach hinten.
 */
function rang(k: Kunde): number[] {
  if (k.gesperrt) return [9, 0];
  if (k.ruhtSeit) return [8, 0];
  if (rueckrufFaellig(k)) {
    const t = k.rueckrufAm ? new Date(k.rueckrufAm).getTime() : (k.zusagedatum ? new Date(k.zusagedatum).getTime() : 0);
    return [0, t];
  }
  const s = stufeVon(k);
  // E-042: Die überfälligen Raten stehen direkt nach den Rückrufen.
  if (s === "rate") return [1, k.rateFaelligAm ? new Date(k.rateFaelligAm).getTime() : 0];
  if (s === "heiss") return [k.tier === 0 ? 2 : 3, -(jungAm(k))];
  if (s === "warm") return [4, -(jungAm(k))];
  if (s === "lead") return [5, -(jungAm(k))];
  return [6, -(jungAm(k))];
}
function vergleich(a: Kunde, b: Kunde): number {
  const ra = rang(a), rb = rang(b);
  return ra[0] - rb[0] || ra[1] - rb[1];
}
/** Warum jetzt – ein Satz für die Fokus-Karte. */
function warumJetzt(k: Kunde): string {
  if (k.rueckrufAm && new Date(k.rueckrufAm).getTime() <= Date.now()) return `Rückruf war für ${terminText(k.rueckrufAm)} vereinbart – er wartet auf dich.`;
  const z = relativ(k.zusagedatum);
  // E-IT-A (Gegenprüfung 08.10.2026, G4): Auf Stufe A (Zahlung gemeldet) ist die
  // alte Zusage nicht das Thema — der Kunde sagt, er habe bezahlt. Dann gilt der
  // Satz „Eingang prüfen“ unten, wie in der Akte (kundenSituation), nicht „nachfassen“.
  if (z?.dringend && k.tier !== 1) return `Zahlungszusage ${z.text} – jetzt nachfassen, Zahlungsdaten zur Hand.`;
  const s = stufeVon(k);
  if (s === "rate") return `Rate${k.rateNr ? ` ${k.rateNr}` : ""} über ${k.rateCents ? eur(k.rateCents) : "—"} ist ${k.rateFaelligAm ? `seit ${dtag(k.rateFaelligAm)} ` : ""}überfällig. Weich einsteigen: vorstellen, entschuldigen, zuhören – kein Inkasso-Ton.`;
  if (s === "heiss" && k.tier === 0) return "Bezahlt, aber noch kein Termin. Willkommen heißen und den nächsten freien Termin vergeben.";
  // E-047/§18 Nr. 6: VORHER stand hier der tier-Hinweis („keine Rechnung
  // verschickt – kein Verwendungszweck“) — fachlich falsch: Nach dem
  // Antragsabschluss geht die Rechnung mit Verwendungszweck IMMER automatisch
  // raus. NACHHER die richtigen Sätze:
  if (s === "heiss") return "Der Kunde hat die Zahlung angekündigt – das Geld ist noch nicht bestätigt. Termin sichern, Beleg erbitten, Eingang prüfen.";
  if (s === "warm") return "Antrag und Rechnung sind da – die Zahlung fehlt noch. Ruf an, vereinbare den Termin und weise dezent darauf hin: Geht die Rechnung vor dem Termin ein, aktivierst du im Gespräch direkt.";
  if (s === "lead") return k.hinweis || "Registriert, noch kein Antrag. Daten aufnehmen, Paket am Telefon annehmen lassen.";
  return k.termin ? `${terminText(k.termin.beginn)} · ${k.termin.art}` : (k.hinweis || "Betreuter Kunde.");
}

// ── Kleine Haken ──────────────────────────────────────────────────────────
// E-567: useMedia (Zeiger-Neigung der großen Karte, enges 3D-Karussell, „Bewegung reduzieren“) ist mit Karussell und
// Neigung entfallen — die Seite fragt den Bildschirm über einspaltig() / ohneBewegung() (Bausteine).
const euro0 = (c: number) => (c / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

// ═══════════════════════════════════════════════════════════════════════════
// E-048 Nr. 1: TERMIN BUCHEN = KLICKBARE FREIE ZEITEN, NICHTS TIPPEN.
//
// VORHER: An allen drei Stellen (Fokus-Karte „Termin einbuchen“, Situations-
// Karte der Akte, „Mehr“-Menü → Termin buchen) standen ein Datum- und ein
// Uhrzeit-Feld — der Mitarbeiter tippte blind und erfuhr erst nach dem
// Abschicken, ob die Zeit in seiner Availability liegt oder belegt ist.
// NACHHER: SlotWahl lädt GET /agent/vertrieb/frei (dieselbe Slot-Rechnung wie
// die Kundenbuchung: rohSlots in server/lib/fiaon-termine), zeigt die Zeiten
// als Glas-Kacheln gruppiert nach Tag (Heute · Morgen · Mi 27.08.), ein Klick
// wählt, „Bestätigen“ bucht über den bestehenden POST /agent/termine — der
// serverseitig erneut prüft. Schlägt die Buchung fehl (Slot inzwischen weg),
// lädt die Auswahl neu statt den Fehler stehen zu lassen.
// ═══════════════════════════════════════════════════════════════════════════
interface FreiSlot { beginn: string; datum: string; uhrzeit: string; dauerMin: number }

/** „Heute“ · „Morgen“ · „Mi 27.08.“ — Tage in Berliner Zeit. */
function slotTagLabel(datum: string): string {
  const berlin = (t: number) => new Date(t).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
  if (datum === berlin(Date.now())) return "Heute";
  if (datum === berlin(Date.now() + 86_400_000)) return "Morgen";
  const d = new Date(`${datum}T12:00:00`);
  return `${d.toLocaleDateString("de-DE", { weekday: "short" }).replace(".", "")} ${d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })}.`;
}

function SlotWahl({ laeuft, onBuchen, onZu }: {
  laeuft: boolean;
  /** Bucht den Slot; false = fehlgeschlagen (Auswahl lädt dann neu). */
  onBuchen: (beginnIso: string, label: string) => Promise<boolean>;
  onZu: () => void;
}) {
  const [slots, setSlots] = useState<FreiSlot[] | null>(null);
  const [ladeFehler, setLadeFehler] = useState<string | null>(null);
  const [wahl, setWahl] = useState<FreiSlot | null>(null);
  const laden = useCallback(() => {
    setSlots(null); setLadeFehler(null); setWahl(null);
    api("/agent/vertrieb/frei").then((r) => {
      if (r.ok) setSlots(r.json.slots || []);
      else setLadeFehler(r.json?.error || "Die freien Zeiten konnten nicht geladen werden.");
    }).catch(() => setLadeFehler("Die freien Zeiten konnten nicht geladen werden."));
  }, []);
  useEffect(() => { laden(); }, [laden]);
  const tage = useMemo(() => {
    const m = new Map<string, FreiSlot[]>();
    for (const s of slots ?? []) { if (!m.has(s.datum)) m.set(s.datum, []); m.get(s.datum)!.push(s); }
    return Array.from(m.entries()).map(([datum, liste]) => ({ datum, label: slotTagLabel(datum), liste }));
  }, [slots]);
  const wahlLabel = wahl ? `${slotTagLabel(wahl.datum)}, ${wahl.uhrzeit} Uhr` : null;

  return (
    <div className="pi-termin">
      {ladeFehler ? (
        <p className="pi-fehler">{ladeFehler} <button type="button" className="pi-link" onClick={laden}>Erneut laden</button></p>
      ) : slots === null ? (
        <p className="pi-fussnote">Lade deine freien Zeiten …</p>
      ) : slots.length === 0 ? (
        <p className="pi-fussnote">Keine freien Zeiten – erweitere deine <Link href="/agent/arbeitszeiten">Availability</Link>.</p>
      ) : (
        <div className="pi-slots">
          {tage.map((t) => (
            <div key={t.datum} className="pi-slot-tag">
              <b>{t.label}</b>
              <div className="pi-slot-reihe">
                {t.liste.map((s) => (
                  <button key={s.beginn} type="button" className={`pi-slot${wahl?.beginn === s.beginn ? " an" : ""}`}
                          aria-pressed={wahl?.beginn === s.beginn}
                          onClick={() => setWahl(wahl?.beginn === s.beginn ? null : s)}>
                    {s.uhrzeit}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="pi-slot-fuss">
        {wahl ? (
          <>
            <b>{wahlLabel} · {wahl.dauerMin} Min</b>
            <button type="button" className="pi-knopf" disabled={laeuft}
                    onClick={async () => { if (wahl && !(await onBuchen(wahl.beginn, wahlLabel!))) laden(); }}>
              {laeuft ? "Bucht …" : "Bestätigen"}
            </button>
          </>
        ) : (slots?.length ?? 0) > 0 ? <span className="pi-fussnote">Zeit antippen, dann bestätigen.</span> : null}
        <button type="button" className="pi-link" onClick={onZu}>Schließen</button>
      </div>
      <p className="pi-fussnote">Die Zeiten kommen aus deiner Availability abzüglich deiner Termine – beim Bestätigen prüft der Server erneut und blockiert den Slot.</p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// E-567 (09.12.2026): DIE PIPELINE IM NEUEN OFFICE — Mischung aus B und C.
// Justin: „Mischung aus B und C … es soll nichts mehr Blaues geben … jeder Knopf, jedes Eingabefeld … 100 %
// funktionieren … achte auch auf Scrollfehler … ALLES muss übersichtlich sein, ALLES muss erklärbar sein“.
//
// VORHER: dunkle Fläche. Oben die große Fokus-Karte (3D-Neigung zum Zeiger), darunter zwei 3D-Karussells
//   „Neu für dich“ / „Wieder dran“ (Pfeile, Wischen, Punkte, ← → fensterweit — auch während des Rundgangs),
//   „x pausiert“ als Kasten unter beiden Spalten (oft unter der Falz), die Akte als dunkle Lade über allem
//   (Schleier, Scrollsperre — Meldungen lagen darunter). „Entfernen“ bestätigte nur ganz oben auf der Seite,
//   ein Kalender-Sprung ins Leere kam als Systemfenster (window.alert).
// NACHHER:
//   C (Übersicht): dünner Titel „Pipeline“, EIN Satz aus den Zahlen des Servers, Knöpfe „Kunden suchen“,
//     „Dein Bestand“, „+ Kunde anlegen“. Darunter Kacheln: „Als Nächstes“ (die eine dunkle Stelle: die große
//     Karte mit „Akte öffnen“, „Anrufen“, „Aus dem Vertrieb nehmen“, Einklappen), „Neu für dich“ und „Wieder dran“
//     (je eine dünne Zahl und die nächsten Namen), „Heute erledigt“, „Pausiert“, die Leitfäden.
//   B (Arbeitsplatz): „‹ Übersicht“ und Reiter Neu für dich · Wieder dran · Pausiert · Suchen. Links die Liste
//     (↑/↓ blättert), rechts DIESELBE Akte als Fläche (alsSeite: ohne Schleier, ohne Scrollsperre).
//     Am Handy (und am schmalen Rechner): Liste → Akte mit „Zurück“.
//   Jede Rückmeldung steht im Bild (useMeldung) UND an der Stelle der Arbeit. Keine Systemfenster mehr.
// Logik unverändert: dieselben Aufrufe (Pfad, Methode, Körper), derselbe Takt (jede Minute, nie bei offener Akte
//   oder im Anruf), die große Karte über grosseKarteId, ?person= / ?ref=, die Ereignisse fiaon-akte-oeffnen /
//   fiaon-ergebnis / fiaon-anruf-stand. Neu nur in der Anzeige: ?liste= (welcher Reiter offen ist), und die
//   vorbereitete Suche (suche → laden() mit q, 280 ms) hat endlich ein Feld — die Sätze „Du findest sie unter
//   Kunden — dort einfach den Namen eintippen“ stimmen damit.
// ═══════════════════════════════════════════════════════════════════════════

export default function AgentPipelinePage() {
  // E-053: Toast im Office unten mittig, dunkles Glas (ton="dunkel") — die Akte meldet darüber (Teil B stellt um).
  return <AgentShell><ToastAnbieter ton="dunkel"><PipelineInnen /></ToastAnbieter></AgentShell>;
}

// ── E-043: Die drei Gruppen der Arbeitsliste (Serverfeld: priority_tier) ────
const GRUPPE_INFO: Record<string, { name: string; stufe: Hitze }> = {
  bezahlt_gemeldet: { name: "Bezahlt gemeldet – Termin fehlt", stufe: "heiss" },
  rechnung_offen: { name: "Antrag fertig – Rechnung offen", stufe: "warm" },
  // E-165 (08.09.2026): Ein zahlender Kunde mit fälliger Rate. Ohne diese
  // Zeile stünde er als „Registriert – noch kein Antrag" da (Rückfall auf
  // `lead`) — und der Verkäufer führte das falsche Gespräch mit einem
  // Menschen, der längst Kunde ist. Stufe „rate" trägt den weichen
  // Reaktivierungs-Leitfaden aus E-042, ausdrücklich keinen Inkasso-Ton.
  rate_faellig: { name: "Rate überfällig – zurückholen", stufe: "rate" },
  lead: { name: "Registriert – noch kein Antrag", stufe: "lead" },
};
interface Slot { gruppe: string; kunde: Kunde }

// ── E-567: die Reiter des Arbeitsplatzes (B) — in der Adresse als ?liste=… ──
type Reiter = "neu" | "wieder" | "pausiert" | "suche";
const REITER_LISTE: Reiter[] = ["neu", "wieder", "pausiert", "suche"];
const REITER_NAME: Record<Reiter, string> = { neu: "Neu für dich", wieder: "Wieder dran", pausiert: "Pausiert", suche: "Suchen" };
const reiterLesen = (s: string | null): Reiter | null => ((REITER_LISTE as string[]).includes(String(s)) ? (s as Reiter) : null);
/** Ab hier (Rechner mit wenig Breite und Handy) steht der Arbeitsplatz einspaltig: Liste → Akte mit „Zurück“. */
const EINSPALTIG = "(max-width: 1099px)";
const einspaltig = () => typeof window !== "undefined" && !!window.matchMedia?.(EINSPALTIG).matches;
/** Nach oben — im Office rollt #root (index.css: html, body, #root mit overflow auto), nicht das Fenster.
 *  window.scrollTo allein bewegt dort nichts; deshalb beides (in Ansichten, die im Fenster rollen, wirkt das zweite). */
const nachOben = (sofort = false) => {
  const behavior: ScrollBehavior = sofort || ohneBewegung() ? "auto" : "smooth";
  const r = document.getElementById("root");
  if (r && r.scrollHeight > r.clientHeight + 1) r.scrollTo({ top: 0, behavior });
  window.scrollTo({ top: 0, behavior });
};
const NETZ_FEHLER = "Keine Verbindung zum Server – bitte noch einmal.";

/** Das Paket in Worten — wie bisher an den Karten. */
const paketName = (k: Kunde): string => (k.buchungen ?? []).find((b) => !b.erledigt && b.art === "paket")?.bezeichnung || k.produkt || "";
/** E-567: der Grund in Worten — dieselben Sätze wie bisher an den kleinen Karten. */
function zeilenGrund(k: Kunde, gruppe: string): string {
  const info = GRUPPE_INFO[gruppe] ?? GRUPPE_INFO.lead;
  const faellig = rueckrufFaellig(k);
  return faellig && k.wiederGrund === "zusage" ? (k.wiederText || "Zahlung prüfen")
    : faellig ? "Rückruf fällig"
    : k.wiederGrund === "termin" ? "Termin heute"
    : k.wiederGrund === "rueckruf" ? "Rückruf vereinbart"
    : k.wiederGrund === "nicht_erreicht" ? `Nicht erreicht · ${k.versuche || 1}× versucht`
    : k.wiederGrund === "zusage" ? (k.wiederText || "Zusage prüfen")
    : k.wiederGrund === "rate" ? "Rate fällig"
    : k.wiederGrund === "wiedervorlage" ? (hitzeText(k) ?? "Wieder dran")
    : (hitzeText(k) ?? info.name);
}
/** E-567: Farbe nur als Punkt — rot = fällig oder Rate, warn = Zahlung gemeldet, graphit = Antrag offen, grau = Lead. */
function zeilenPunkt(k: Kunde, gruppe?: string): string {
  if (rueckrufFaellig(k)) return "rot";
  const s = (gruppe ? GRUPPE_INFO[gruppe]?.stufe : undefined) ?? stufeVon(k);
  return s === "rate" ? "rot" : s === "heiss" ? "warn" : s === "warm" ? "blau" : s === "aktiv" ? "gruen" : "still";
}
/** Die zweite Zeile: Paket · zuletzt versucht · erreichbar — und warum der Hörer grau ist (sichtbar, nicht nur als Tooltip). */
function zeilenMeta(k: Kunde): string {
  const f = kurzFenster(k.erreichbarkeit);
  return [paketName(k) || "kein Paket", versuchText(k), f ? `erreichbar ${f}` : "", k.telefonWaehlbar ? "" : `nicht anrufbar${k.telefonHinweis ? ` – ${k.telefonHinweis}` : ""}`]
    .filter(Boolean).join(" · ");
}
const Haken = () => (
  <svg className="r-kundenakte-haken" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
);
/** Ziele des Rundgangs „Pipeline“ (rundgaenge.ts: .pi-fokus-karte, .pi-starten, .pi-trenner, .pi-kar, .pi-legende, .pi-spalten) —
 *  sie stehen weiter an den passenden Stellen (Regel: eine Office-Änderung zieht den Rundgang mit, kein Schritt ins Leere). */
const RG = { fokus: "pi-fokus-karte", starten: "pi-starten", trenner: "pi-trenner", kar: "pi-kar", legende: "pi-legende", spalten: "pi-spalten" } as const;
// E-567: die leeren Listen in einfachen Worten (VORHER „der Pool schiebt nach, sobald du den Fokus abschließt“).
const LEER_NEU = "Gerade niemand Neues. Sobald du „Als Nächstes“ abschließt, rücken neue Menschen nach.";
const LEER_WIEDER = "Niemand wartet auf einen zweiten Versuch. Nicht erreicht, Rückrufe und Termine von heute erscheinen hier.";
/** „· noch 2“ am Fuß einer Kachel — am Rechner stehen 5 Zeilen in der Kachel, am Handy 3 (CSS blendet die Sätze um). */
const Weitere = ({ n }: { n: number }) => (
  <>
    {n > 5 && <em className="r-kundenakte-weitere breit"> · noch {n - 5}</em>}
    {n > 3 && <em className="r-kundenakte-weitere schmal"> · noch {n - 3}</em>}
  </>
);
/** ↑/↓ in einer Liste (Pausiert, Suche): der Fokus wandert von Zeile zu Zeile — Enter öffnet die Akte. */
const fokusWandern = (e: React.KeyboardEvent<HTMLElement>) => {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const ziel = e.target as HTMLElement;
  if (!ziel.classList.contains("r-kundenakte-waehlen")) return;
  const alle = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(".r-kundenakte-waehlen"));
  const n = alle[alle.indexOf(ziel) + (e.key === "ArrowDown" ? 1 : -1)];
  if (!n) return;
  e.preventDefault();
  n.focus();
};

function PipelineInnen() {
  // E-567: im neuen Stil. VORHER dunkel(true) + titel("Pipeline") — NACHHER meldet useNeueSeite die Seite als umgebaut
  // und setzt den Titel; in der alten Ansicht steht sie in der hellen Fläche des alten Rahmens.
  useNeueSeite("Pipeline");
  // E-567 Teil B: Fenster der Akte hängen am body (Sendefenster, Rechnung, Boni-Ampel) — die Klasse gibt ihnen das neue
  // Aussehen auch in der alten Ansicht (im neuen Rahmen trägt der body schon „on-koerper“). Vor dem ersten Zeichnen gesetzt.
  useLayoutEffect(() => { document.body.classList.add("r-kundenakte-koerper"); return () => document.body.classList.remove("r-kundenakte-koerper"); }, []);
  const melden = useMeldung();
  const [, navigate] = useLocation();
  const adresse = useSearch();
  const listeAdresse = reiterLesen(new URLSearchParams(adresse).get("liste"));

  // ── E-050 (Plan §19): VORHER zwei Reiter (Arbeitsliste · Mein Bestand mit
  //    3D-Strom, Suche, Filtern, Server-Ansichten) — NACHHER ist /agent/
  //    pipeline NUR noch die Arbeitsliste; das Portfolio der Mandate wohnt im
  //    neuen Raum /agent/bestand (bestand.tsx), der Akte und Strom von hier
  //    importiert. Die Liste (laden) bleibt UNSICHTBAR bestehen: Die Akte
  //    (?person=) braucht die zusammengeführten Daten (inkl. Raten aus
  //    /inkasso/liste) weiterhin. E-567: Mit Suchbegriff liefert sie die Treffer im Reiter „Suchen“. ──
  // Arbeitsliste (E-043): genau 6 Slots vom Server.
  const [slots, setSlots] = useState<Slot[]>([]);
  // 07.09.2026 (Justin): die rechte Spalte — nicht erreicht, Rückruf fällig, Termin heute.
  const [wieder, setWieder] = useState<Slot[]>([]);
  // 23.09.2026 (E-212): Wie viele Menschen stehen HINTER den sechs Karten?
  // E-391: wiederAb = davon rechts Stufe A/B — für die Kopfzeile von „Neu für dich“.
  const [vorrat, setVorrat] = useState<{ neu: number; wieder: number; wiederAb: number }>({ neu: 0, wieder: 0, wiederAb: 0 });
  // E-IT-A (08.10.2026): „heute erledigt X · Y pausiert" und die Liste der Pausierten.
  const [heuteStand, setHeuteStand] = useState<{ erledigt: number; pausiert: number } | null>(null);
  const [slotsLaedt, setSlotsLaedt] = useState(true);
  const [slotsFehler, setSlotsFehler] = useState<string | null>(null);
  const [fokusId, setFokusId] = useState<number | null>(null);
  // E-391: der Vorschlag des Servers für die große Karte (dringendste über beide Spalten).
  const [fokusVorschlag, setFokusVorschlag] = useState<number | null>(null);
  const [geht, setGeht] = useState<Set<number>>(new Set());
  const [meldungA, setMeldungA] = useState<{ art: "gut" | "schlecht" | "info"; text: string } | null>(null);
  // Datenrücken für die Akte (unsichtbar, siehe Kommentar oben)
  const [liste, setListe] = useState<Kunde[]>([]);
  const [zaehler, setZaehler] = useState<Zaehler>({});
  const [erledigt, setErledigt] = useState<Set<number>>(new Set());
  const [laedt, setLaedt] = useState(true);
  const [ansicht] = useState("alle");
  const [sort] = useState("arbeit");
  // E-567: die Suche hat ein Feld (Reiter „Suchen“) — dieselbe Abfrage wie vorbereitet (laden() mit q, 280 ms).
  const [suche, setSuche] = useState("");
  const [nurPerson, setNurPerson] = useState<number | null>(null);
  const [rolle, setRolle] = useState<string>("agent");
  const [satz, setSatz] = useState(0.25);
  const [anlageOffen, setAnlageOffen] = useState(false);
  // §16a: Nur übernommene Mandate zählen als „Aktive Kunden“ (mandat_seit).
  const [mandate, setMandate] = useState<{ anzahl: number; ids: Set<number> }>({ anzahl: 0, ids: new Set() });
  const [offen, setOffen] = useState<number | null>(null);
  const [fremd, setFremd] = useState<Kunde | null>(null);
  // E-IT-E (08.10.2026): Warum die Akte nicht aufging — vom Server, mit Grund.
  const [fremdFehler, setFremdFehler] = useState<{ titel: string; text: string } | null>(null);
  // Fokus-Karte eingeklappt? Sitzungsweit gemerkt (siehe Kommentar am Einbau).
  const [fokusZu, setFokusZuRoh] = useState(() => { try { return sessionStorage.getItem("fiaon_fokus_zu") === "1"; } catch { return false; } });
  const setFokusZu = (v: boolean) => { setFokusZuRoh(v); try { sessionStorage.setItem("fiaon_fokus_zu", v ? "1" : "0"); } catch { /* egal */ } };
  // ── E-567: nur Anzeige ──
  // „Aus dem Vertrieb nehmen?“ — der Office-Dialog statt der Rückfrage im Systemstil.
  const [entfernenFrage, setEntfernenFrage] = useState<Kunde | null>(null);
  const [entfernenLaeuft, setEntfernenLaeuft] = useState(false);
  const [entfernenFehler, setEntfernenFehler] = useState<string | null>(null);
  // Ein Kalender-Sprung (?ref=) ging ins Leere — VORHER window.alert, NACHHER ein Satz oben mit dem Weg zur Suche.
  const [refFehler, setRefFehler] = useState<string | null>(null);
  // Woher kam die offene Akte (Reiter + Platz)? Damit nach einem Ergebnis die nächste Zeile bereitsteht.
  const [herkunft, setHerkunft] = useState<{ id: number; reiter: Reiter; index: number } | null>(null);
  // Bestätigung an der Stelle der Arbeit (zusätzlich zur Meldung, die immer im Bild steht).
  const [rueck, setRueck] = useState<{ text: string; n: number } | null>(null);
  const anlageRef = useRef<HTMLDivElement>(null);
  const akteRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    // E-050: `?filter=`/`?tab=bestand` steuerten den entfernten Bestand-Reiter —
    // sie werden ignoriert; der Bestand wohnt unter /agent/bestand.
    const person = p.get("person");
    if (person && Number(person) > 0) { setOffen(Number(person)); setNurPerson(Number(person)); }
    // ── ?ref WIRD AUFGELÖST, NICHT IGNORIERT (25.08.2026) ─────────────────
    // Florentine: „Kalender → überfälliger Termin → Akte öffnen — ich lande
    // in der Pipeline bei einem ANDEREN Kunden." Der Kalender springt bei
    // Terminen ohne person_id (Onboarding-Ereignisse) auf ?ref=… — und diese
    // Seite las bisher nur ?person.
    const ref = p.get("ref");
    if (!person && ref) {
      api(`/agent/crm/person-zu-ref/${encodeURIComponent(ref)}`).then((r) => {
        if (r.ok && r.json?.personId) { setOffen(Number(r.json.personId)); setNurPerson(Number(r.json.personId)); }
        // P3 (28.08.2026): Schlägt die Auflösung fehl, sagt die Seite ehrlich, dass der Sprung ins Leere ging.
        // E-567: VORHER als Systemfenster (window.alert) — NACHHER als Satz oben auf der Seite und als Meldung im Bild.
        else {
          const text = "Die Akte aus dem Kalender-Sprung wurde nicht gefunden. Du siehst jetzt deine normale Arbeitsliste — der Kunde aus dem Termin ist NICHT die Karte oben. Such ihn über „Kunden suchen“.";
          setRefFehler(text);
          melden(text, "fehler");
        }
      }).catch(() => {});
    }
    api("/agent/provision-satz").then((r) => { if (r.ok && r.json?.satz) setSatz(Number(r.json.satz)); }).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── AUS DEM TELEFON IN DIE AKTE (24.08.2026) ─────────────────────────────
  // Justin: „Je nachdem, was man klickt, kommt man in die Akte."
  // Das Softphone meldet nach dem Dokumentieren, welchen Menschen es weiter
  // bearbeitet sehen will. Bewusst über ein Ereignis und NICHT über einen
  // Seitenwechsel: Ein voller Wechsel würde die Twilio-Verbindung abbauen —
  // und damit auch den nächsten Anruf.
  useEffect(() => {
    const auf = (e: Event) => {
      const id = Number((e as CustomEvent).detail?.personId);
      if (Number.isFinite(id) && id > 0) oeffnen(id);   // E-607: mit Adresse — sonst ginge die Akte mit dem Reiter des vorigen Menschen auf
    };
    window.addEventListener("fiaon-akte-oeffnen", auf as EventListener);
    return () => window.removeEventListener("fiaon-akte-oeffnen", auf as EventListener);
  }, []);

  // ── E-043: Die 6 Slots kommen fertig vom Server (GET /agent/vertrieb/arbeitsliste) ──
  const arbeitslisteLaden = useCallback(async (leise = false) => {
    if (!leise) setSlotsLaedt(true);
    const r = await api("/agent/vertrieb/arbeitsliste");
    if (r.ok) {
      setSlots(r.json.slots || []);
      setWieder(r.json.wieder || []);
      setVorrat({ neu: Number(r.json.vorrat?.neu || 0), wieder: Number(r.json.vorrat?.wieder || 0), wiederAb: Number(r.json.vorrat?.wiederAb || 0) });
      setFokusVorschlag(r.json.fokusId != null && Number(r.json.fokusId) > 0 ? Number(r.json.fokusId) : null);
      setHeuteStand(r.json.heute ? { erledigt: Number(r.json.heute.erledigt || 0), pausiert: Number(r.json.heute.pausiert || 0) } : null);
      if (r.json.rolle) setRolle(r.json.rolle);
      if (r.json.mandate) setMandate((m) => ({ ...m, anzahl: Number(r.json.mandate.anzahl || 0) }));
      setSlotsFehler(null);
    } else setSlotsFehler(r.json?.error || "Die Arbeitsliste konnte nicht geladen werden.");
    setSlotsLaedt(false);
    setGeht(new Set());
  }, []);
  useEffect(() => { void arbeitslisteLaden(); }, [arbeitslisteLaden]);
  // E-184 / E-251: Die Liste lädt leise nach — jede Minute und beim Zurückkehren in den Tab. NIE während eines
  // Anrufs und nie bei offener Akte: Die Karten dürfen nicht unter der Hand wegrutschen (Florentine 25.08.,
  // „Kontextverlust"). Nach jedem Gesprächsergebnis lädt die Liste ohnehin neu.
  const anrufAktiv = useRef(false);
  useEffect(() => {
    const h = (e: Event) => { anrufAktiv.current = !!(e as CustomEvent).detail?.aktiv; };
    window.addEventListener("fiaon-anruf-stand", h);
    return () => window.removeEventListener("fiaon-anruf-stand", h);
  }, []);
  useEffect(() => {
    const leiseNachladen = () => {
      if (document.visibilityState !== "visible" || offen !== null || anrufAktiv.current) return;
      void arbeitslisteLaden(true);
    };
    const t = setInterval(leiseNachladen, 60_000);
    document.addEventListener("visibilitychange", leiseNachladen);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", leiseNachladen); };
  }, [arbeitslisteLaden, offen]);

  const laden = useCallback(async (leise = false, nurZaehler = false) => {
    if (!leise) setLaedt(true);
    const p = new URLSearchParams({ filter: ansicht, sort, limit: "500" });
    if (suche.trim()) p.set("q", suche.trim());
    if (nurPerson) p.set("person", String(nurPerson));
    const mitAktiven = ansicht === "alle" && !suche.trim();
    // P17 (01.09.2026): Die Raten-Felder kamen NUR über die ungefilterte
    // Standardansicht — wer einen säumigen Kunden per SUCHE fand, bekam die
    // Akte ohne den „Rate überfällig"-Zweig. Jetzt lädt die Suche die
    // Inkasso-Liste mit demselben Suchbegriff dazu (der Server begrenzt sie
    // auf das eigene Sichtfeld).
    const inkassoLaden = mitAktiven
      ? api(`/inkasso/liste?limit=60`).catch(() => null)
      : (ansicht === "alle" && suche.trim()
          ? api(`/inkasso/liste?limit=60&q=${encodeURIComponent(suche.trim())}`).catch(() => null)
          : Promise.resolve(null));
    const [r, b, ink] = await Promise.all([
      api(`/agent/kunden/liste?${p.toString()}`),
      mitAktiven ? api(`/agent/kunden/liste?filter=bezahlt&sort=neu&limit=200`) : Promise.resolve(null),
      // E-042: überfällige Raten – nur echte Daten, ohne Zugriff bleibt die Gruppe ehrlich leer.
      inkassoLaden,
    ]);
    // §16a: Mandats-Kennungen für Zählung und Bestand-Gruppen.
    const man = await api(`/agent/vertrieb/mandate`).catch(() => null);
    if (man?.ok) setMandate({ anzahl: Number(man.json.anzahl || 0), ids: new Set<number>((man.json.ids || []).map(Number)) });
    if (r.ok) {
      if (!nurZaehler) {
        const haupt: Kunde[] = r.json.kunden || [];
        const ids = new Set(haupt.map((k) => k.personId));
        const extra: Kunde[] = b?.ok ? (b.json.kunden || []).filter((k: Kunde) => !ids.has(k.personId)) : [];
        const zusammen = [...haupt, ...extra];
        if (ink?.ok && Array.isArray(ink.json?.personen)) {
          ink.json.personen.forEach((pers: any, i: number) => {
            // 18.09.2026 (Team-Feedback Priorität 5): Die Inkasso-Liste führt auch Raten, die erst in
            // den nächsten sieben Tagen fällig werden. „Rate überfällig" heißt aber überfällig — nach
            // einer Ratenpause stand der Kunde sonst weiter als überfällig in Pipeline und Akte.
            const heute = heuteIso();
            const ueber = (pers.raten || []).filter((x: any) => x?.ueberfaellig === true || (x?.faellig_am && String(x.faellig_am).slice(0, 10) < heute));
            if (ueber.length === 0) return;
            const d = pers.dringendste || pers.raten?.[0] || {};
            const felder = {
              istRate: true, rateCents: d.betrag_cents != null ? Number(d.betrag_cents) : null,
              rateNr: d.rate_nr != null ? Number(d.rate_nr) : null,
              rateFaelligAm: d.faellig_am ?? null,
              rateAnzahl: Number(pers.anzahl || pers.raten?.length || 1),
              rateSummeCents: Number(pers.summeCents || 0),
              // E-045: die Raten selbst – die Akte bucht darauf Erinnerung/Ergebnis.
              rateListe: (pers.raten || []).map((x: any) => ({
                id: Number(x.rate_id ?? x.id), rateNr: Number(x.rate_nr),
                betragCents: Number(x.betrag_cents || 0), faelligAm: x.faellig_am ?? null,
                status: String(x.status || "offen"),
              })),
            };
            const da = pers.personId != null ? zusammen.find((k) => k.personId === Number(pers.personId)) : undefined;
            if (da) Object.assign(da, felder);
            else zusammen.push({
              personId: pers.personId != null ? Number(pers.personId) : -(i + 1),
              name: String(pers.name || "Ohne Namen"),
              telefon: pers.telefonAnzeige ?? pers.phone ?? null,
              telefonWaehlbar: pers.telefonWaehlbar ?? null,
              telefonHinweis: pers.telefonHinweis ?? null,
              email: pers.email ?? null,
              tier: 0, tierGrund: "bezahlt", titel: "", hinweis: "",
              produkt: null, buchungen: [], betrag: felder.rateCents,
              zusagedatum: null, wiedervorlage: null, rueckrufAm: null,
              nichtErreicht: 0, rechnungVersandt: 0, stufe: null, ruhtSeit: null,
              terminlinkMailAm: null, terminAm: null, terminLink: "", gesperrt: false,
              betreutSeit: null, letzterKontakt: null, letztesErgebnis: null,
              stammdaten: null, zahlung: null, ...felder,
            });
          });
        }
        setListe(zusammen);
        setErledigt(new Set());
      }
      setZaehler({ ...(r.json.zaehler ?? {}), ...(r.json.zaehlerUeberschrieben ?? {}) });
      setRolle(r.json.rolle ?? "agent");
    }
    // E-050: Ein Fehler der (unsichtbaren) Liste bleibt still — die Akte
    // fällt dann auf /agent/crm/kunden/:id zurück (fremd).
    setLaedt(false);
  }, [ansicht, sort, suche, nurPerson]);

  useEffect(() => {
    const h = (e: Event) => {
      const d = (e as CustomEvent).detail || {};
      if (d.personId) setErledigt((v) => new Set(v).add(Number(d.personId)));
      void laden(true, true);
      void arbeitslisteLaden(true);
    };
    window.addEventListener("fiaon-ergebnis", h);
    return () => window.removeEventListener("fiaon-ergebnis", h);
  }, [laden, arbeitslisteLaden]);
  useEffect(() => { const t = setTimeout(() => void laden(), suche ? 280 : 0); return () => clearTimeout(t); }, [laden, suche]);

  useEffect(() => {
    if (!offen || laedt) { setFremd(null); return; }
    if (liste.some((k) => k.personId === offen) || slots.some((s) => s.kunde.personId === offen)) { setFremd(null); return; }
    let an = true;
    api(`/agent/crm/kunden/${offen}`).then((r) => {
      if (!an) return;
      setFremd(r.ok && r.json?.kunde ? r.json.kunde : null);
      setFremdFehler(r.ok && r.json?.kunde ? null : akteFehlerAus(r));
    }).catch(() => { if (an) setFremdFehler(akteFehlerAus({ status: 0 })); });
    return () => { an = false; };
  }, [offen, laedt, liste, slots]);

  const oeffnen = (id: number | null) => {
    if (id != null && id < 0) return;
    setOffen(id);
    const u = new URL(window.location.href);
    // E-607: Der Reiter der Akte (?reiter=) gehört zu EINEM Menschen — beim nächsten beginnt die Akte wieder im Überblick.
    if (u.searchParams.get("person") !== (id ? String(id) : null)) u.searchParams.delete("reiter");
    if (id) u.searchParams.set("person", String(id)); else u.searchParams.delete("person");
    window.history.replaceState(null, "", u.toString());
  };
  // E-567: VORHER sperrte die offene Akte den Hintergrund (#root und body overflow hidden, E-047 Nr. 2) — sie lag als
  // Lade über der Seite. NACHHER steht sie als Fläche IN der Seite (rechts bzw. am Handy anstelle der Liste): Die Seite
  // muss rollen können, sonst käme man am Handy nicht durch die Akte. Die Sperre ist deshalb entfallen.

  const entfernen = (personId: number) => {
    setListe((l) => l.filter((k) => k.personId !== personId));
    setErledigt((e) => { const n = new Set(e); n.delete(personId); return n; });
    setSlots((sl) => sl.filter((s) => s.kunde.personId !== personId));
  };
  const ersetzen = (k: Kunde) => {
    setListe((l) => (l.some((x) => x.personId === k.personId) ? l.map((x) => (x.personId === k.personId ? k : x)) : l));
    setSlots((sl) => sl.map((s) => (s.kunde.personId === k.personId ? { ...s, kunde: k } : s)));
    setFremd((f) => (f && f.personId === k.personId ? k : f));
  };

  // ── E-043: EIN Ergebnisweg – alles über den bestehenden aktivitaet-Endpunkt.
  //    „erreicht_abgelehnt“ löst dort die Sperre aus (is_blocked → aus allen Listen und aus der Verteilung).
  //    E-567: Die Rückmeldung steht zusätzlich als Meldung im Bild (VORHER nur oben auf der Seite).
  const ergebnisSchnell = async (k: Kunde, art: string, notiz?: string, zusatz?: Record<string, unknown>): Promise<boolean> => {
    const r = await api(`/agent/crm/kunden/${k.personId}/aktivitaet`, {
      method: "POST", body: JSON.stringify({ art, notiz, ...(zusatz ?? {}) }),
    });
    if (!r.ok) {
      const text = r.json?.error || "Nicht gespeichert. Bitte erneut versuchen.";
      setMeldungA({ art: "schlecht", text: `${k.name}: ${text}` }); melden(`${k.name}: ${text}`, "fehler");
      return false;
    }
    const text = r.json?.meldung || "Gespeichert.";
    setMeldungA({ art: "gut", text: `${k.name}: ${text}` }); melden(`${k.name}: ${text}`);
    // E-048 Nr. 2: Die Zeile gleitet hinaus, erst DANACH füllt der Server die Liste leise nach — kein Flackern.
    setGeht((g) => new Set(g).add(k.personId));
    setFokusId(null);
    window.setTimeout(() => { void arbeitslisteLaden(true); void laden(true, true); }, 380);
    return true;
  };
  // E-567: VORHER fragte die Rückfrage im Systemstil (useFragen) — NACHHER der Office-Dialog mit denselben Sätzen,
  // danach derselbe Weg (ergebnisSchnell → erreicht_abgelehnt = Sperre, nichts wird gelöscht).
  const karteileiche = (k: Kunde) => { setEntfernenFehler(null); setMeldungA(null); setEntfernenFrage(k); };

  // §16a-Zählung (x/500) wohnt seit 24.08. nur im Bestand-Raum.
  const geoeffnet = useMemo(() => liste.find((k) => k.personId === offen) || slots.find((s) => s.kunde.personId === offen)?.kunde || fremd || null, [liste, slots, offen, fremd]);

  // ── Arbeitsliste: welche Karte ist groß? (E-391, 16.10.2026) ─────────────
  // In dieser Reihenfolge:
  //   1. Wer selbst eine Karte gewählt hat, behält sie (fokusId).
  //   2. Während eines Anrufs oder bei offener Akte bleibt die gezeigte Karte
  //      stehen, auch wenn die Liste im Hintergrund neu lädt.
  //   3. Sonst die dringendste über beide Spalten — Vorschlag des Servers,
  //      ersatzweise dieselbe Regel hier.
  // Die Regel steht in grosseKarteId (shared/fiaon-pipeline-fokus.ts, offline
  // geprüft in scripts/pruef-e391-pipeline.ts). Spalten und Reihenfolge bleiben.
  const gezeigterFokus = useRef<number | null>(null);
  const fokusSlot = useMemo(() => {
    const id = grosseKarteId({
      links: slots.map((s) => fokusKarte(s.kunde)), rechts: wieder.map((s) => fokusKarte(s.kunde)),
      gewaehlt: fokusId, gezeigt: gezeigterFokus.current,
      halten: offen !== null || anrufAktiv.current, vorschlag: fokusVorschlag,
    });
    return id == null ? null : slots.find((s) => s.kunde.personId === id) ?? wieder.find((s) => s.kunde.personId === id) ?? null;
  }, [slots, wieder, fokusId, fokusVorschlag, offen]);
  useEffect(() => { gezeigterFokus.current = fokusSlot?.kunde.personId ?? null; }, [fokusSlot]);
  // E-391: Steht links kein A/B mehr, sagt „Neu für dich“ es — und wie viele A/B rechts warten.
  const neuKopf = useMemo(() => neuKopfzeile(slots.map((s) => s.kunde), vorrat.wiederAb), [slots, vorrat.wiederAb]);
  const kleine = useMemo(() => slots.filter((s) => s.kunde.personId !== (fokusSlot?.kunde.personId ?? -1)), [slots, fokusSlot]);
  const wiederOhneFokus = useMemo(() => wieder.filter((s) => s.kunde.personId !== (fokusSlot?.kunde.personId ?? -1)), [wieder, fokusSlot]);

  // ══ E-567: ÜBERSICHT (C) ↔ ARBEITSPLATZ (B) ══════════════════════════════
  // B steht, sobald ein Reiter gewählt ist (?liste=) oder eine Akte offen ist (?person=, Telefon, Kalender).
  const ansichtB = listeAdresse !== null || offen !== null;
  const reiterJetzt: Reiter = listeAdresse
    ?? (offen != null && !slots.some((s) => s.kunde.personId === offen) && wieder.some((s) => s.kunde.personId === offen) ? "wieder" : "neu");
  const zeilen: Slot[] = reiterJetzt === "neu" ? slots : reiterJetzt === "wieder" ? wieder : [];
  const posIndex = offen == null ? -1 : zeilen.findIndex((s) => s.kunde.personId === offen);
  const adresseMit = (r: Reiter | null) => {
    const u = new URL(window.location.href);
    if (r) u.searchParams.set("liste", r); else u.searchParams.delete("liste");
    u.searchParams.delete("ref");   // ein Kalender-Sprung gilt einmal — wer weiterklickt, bekommt ihn beim Neuladen nicht wieder
    return `${u.pathname}${u.search}`;
  };
  /** Eine Zeile wählen = nach vorn holen (wie früher der Klick auf eine kleine Karte) und ihre Akte öffnen. */
  const zeileWaehlen = (r: Reiter, index: number, quelle: Slot[] = r === "neu" ? slots : wieder, nachVorn = true) => {
    const s = quelle[index];
    if (!s) return;
    // Selbst gewählt = nach vorn geholt (wie früher der Tipp auf eine kleine Karte). Geht die erste Akte nur von selbst
    // auf (Reiter am breiten Rechner), bleibt die große Karte, wie sie ist (grosseKarteId entscheidet weiter).
    if (nachVorn) setFokusId(s.kunde.personId);
    setHerkunft({ id: s.kunde.personId, reiter: r, index });
    setRueck(null);
    oeffnen(s.kunde.personId);
    if (einspaltig()) nachOben();
  };
  /** In den Arbeitsplatz: dieser Reiter, optional gleich diese Person. Am breiten Rechner geht die erste Akte auf. */
  const zuListe = (r: Reiter, personId?: number) => {
    if (listeAdresse !== r) navigate(adresseMit(r));
    setRueck(null);
    const l = r === "neu" ? slots : r === "wieder" ? wieder : [];
    const hier = offen != null ? l.findIndex((s) => s.kunde.personId === offen) : -1;
    const i = personId != null ? l.findIndex((s) => s.kunde.personId === personId) : hier >= 0 ? hier : (!einspaltig() ? 0 : -1);
    if (i >= 0 && l[i]) zeileWaehlen(r, i, l, personId != null || hier >= 0);
    else if (personId != null) { setHerkunft(null); oeffnen(personId); }
    else { setHerkunft(null); oeffnen(null); }
    if (!einspaltig() || personId == null) nachOben();
    // Der Fokus folgt dem Ortswechsel (die Kachel, in der geklickt wurde, ist weg): auf die gewählte Zeile — einspaltig auf
    // „Zurück“ über der Akte —, ohne gewählte Person auf den Reiter. Nie bleibt er im Nichts.
    const ziel = personId;
    window.requestAnimationFrame(() => {
      const el = ziel != null
        ? (einspaltig() ? document.querySelector<HTMLElement>(".r-kundenakte-band .r-kundenakte-zurueck") : document.getElementById(`r-kundenakte-z-${ziel}`))
        : document.getElementById(`r-kundenakte-tab-${r}`);
      el?.focus({ preventScroll: true });
    });
  };
  const zurUebersicht = () => { navigate(adresseMit(null)); setHerkunft(null); setRueck(null); oeffnen(null); nachOben(); };
  // E-607: Zurück/Vor im Browser — steht in der Adresse ein anderer Mensch (oder keiner), folgt die Akte.
  useEffect(() => {
    const hier = window.location.pathname;
    const h = () => {
      if (window.location.pathname !== hier) return;
      const p = Number(new URLSearchParams(window.location.search).get("person"));
      setOffen(Number.isFinite(p) && p > 0 ? p : null);
    };
    window.addEventListener("popstate", h);
    return () => window.removeEventListener("popstate", h);
  }, []);
  // Der Zurück-Knopf des Browsers aus dem Arbeitsplatz: Die Übersicht kommt, die Akte geht zu.
  const vorigeListe = useRef<Reiter | null>(listeAdresse);
  useEffect(() => {
    if (vorigeListe.current && !listeAdresse && offen !== null && !new URLSearchParams(window.location.search).get("person")) oeffnen(null);
    vorigeListe.current = listeAdresse;
  }, [listeAdresse]); // eslint-disable-line react-hooks/exhaustive-deps
  // Die nächste Zeile nach einer, die gerade geht — der Fluss reißt nicht ab.
  const naechsteNach = (id: number): number | null => {
    const i = zeilen.findIndex((s) => s.kunde.personId === id);
    if (i < 0) return null;
    return (zeilen[i + 1] ?? zeilen[i - 1])?.kunde.personId ?? null;
  };
  /** Der Platz, den eine Zeile hat, wenn die andere (weg) verschwunden ist. */
  const platzNach = (bleibt: Slot, weg: number) => {
    const b = zeilen.indexOf(bleibt); const w = zeilen.findIndex((s) => s.kunde.personId === weg);
    return Math.max(0, w >= 0 && b > w ? b - 1 : b);
  };
  // Die Akte rechts bleibt stehen, während die unsichtbare Liste lädt (die Suche lädt neu) — sonst ginge
  // Getipptes verloren. Dieselbe Person, dasselbe Bauteil (key = personId).
  const letzteAkte = useRef<Kunde | null>(null);
  if (geoeffnet) letzteAkte.current = geoeffnet;
  const akteK = geoeffnet ?? (offen != null && letzteAkte.current?.personId === offen ? letzteAkte.current : null);
  const inListe = offen != null && (slots.some((s) => s.kunde.personId === offen) || wieder.some((s) => s.kunde.personId === offen));
  // Kam die Akte aus der Liste und steht sie dort nicht mehr (Ergebnis gespeichert)? Dann wartet der Nächste.
  const weiterZeile = herkunft && herkunft.id === offen && herkunft.reiter === reiterJetzt && posIndex < 0 && zeilen.length
    ? Math.min(herkunft.index, zeilen.length - 1) : -1;

  // Am Rechner rollt die Akte in ihrer Spalte: beim Wechsel der Person beginnt sie oben.
  useEffect(() => { if (akteRef.current && !einspaltig()) akteRef.current.scrollTop = 0; }, [offen]);
  // Ein neuer Raum beginnt oben: Der Rahmen ruft dafür window.scrollTo — im Office rollt aber #root (siehe nachOben).
  useEffect(() => { nachOben(true); }, []);
  /** Akte zu (Zurück, ×, Esc): Die Zeile, aus der sie kam, steht wieder im Bild und hat den Fokus — nie ins Leere. */
  const akteZu = () => {
    const id = offen;
    oeffnen(null);
    window.requestAnimationFrame(() => {
      const z = id != null ? document.getElementById(`r-kundenakte-z-${id}`) : null;
      if (z) { z.scrollIntoView({ block: "center", behavior: "auto" }); z.focus({ preventScroll: true }); }
      else if (einspaltig()) nachOben(true);
    });
  };
  // Esc schließt die Akte wie bisher — aber nicht, wenn ein Fenster offen ist oder gerade getippt wird
  // (VORHER ging halb Getipptes verloren, Inventur Problem 10).
  useEffect(() => {
    if (offen == null) return;
    const taste = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const ziel = e.target as HTMLElement | null;
      if (ziel && (/^(INPUT|TEXTAREA|SELECT)$/.test(ziel.tagName) || ziel.isContentEditable)) return;
      if (document.querySelector('[role="dialog"], [aria-modal="true"], .on-schleier, .on-dialog-schleier, .ru-karte, .ba-schleier, .pi-dub-hintergrund, .pi-mehr-menue, .fi-ebene')) return;
      akteZu();
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [offen]); // eslint-disable-line react-hooks/exhaustive-deps
  // Der Rundgang erklärt die Übersicht (Karte „Als Nächstes“, Kacheln, Leitfäden). Startet ihn jemand im Arbeitsplatz ohne
  // offene Akte, geht es vorher zur Übersicht — sonst zeigten seine Schritte ins Leere. Mit offener Akte bleibt alles, wie es
  // ist: Dort zeigt er auf die Akte, und nichts Getipptes geht verloren.
  useEffect(() => {
    if (!ansichtB || offen != null) return;
    const h = (e: MouseEvent) => { if ((e.target as HTMLElement | null)?.closest?.(".ru-knopf")) zurUebersicht(); };
    document.addEventListener("click", h, true);
    return () => document.removeEventListener("click", h, true);
  }, [ansichtB, offen]); // eslint-disable-line react-hooks/exhaustive-deps
  // Ein Klick auf „+ Kunde anlegen“ öffnet das Formular unter dem Kopf — dorthin, damit man es sieht.
  useEffect(() => {
    if (anlageOffen) window.requestAnimationFrame(() => anlageRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" }));
  }, [anlageOffen]);
  // Bestätigungen an der Stelle verschwinden nach einer Weile (die Meldung im Bild bleibt ihr eigenes Maß).
  useEffect(() => { if (!rueck) return; const t = window.setTimeout(() => setRueck(null), 9000); return () => window.clearTimeout(t); }, [rueck]);
  useEffect(() => { if (!meldungA) return; const t = window.setTimeout(() => setMeldungA(null), 9000); return () => window.clearTimeout(t); }, [meldungA]);

  const entfernenBestaetigt = async () => {
    const k = entfernenFrage;
    if (!k || entfernenLaeuft) return;
    setEntfernenLaeuft(true); setEntfernenFehler(null);
    const warOffen = offen === k.personId;
    const naechste = warOffen ? naechsteNach(k.personId) : null;
    let ok = false;
    try { ok = await ergebnisSchnell(k, "erreicht_abgelehnt", "Karteileiche – aus dem Vertrieb entfernt (Sperre, kein Löschen)."); }
    catch { setEntfernenFehler(NETZ_FEHLER); melden(NETZ_FEHLER, "fehler"); }
    setEntfernenLaeuft(false);
    // Fehler: Der Dialog bleibt offen, der Grund steht darin — der Fokus kehrt auf „Ja, …“ zurück (war beim Warten gesperrt).
    if (!ok) { window.requestAnimationFrame(() => document.querySelector<HTMLElement>(".r-kundenakte-ja")?.focus()); return; }
    setEntfernenFrage(null);
    // Der Knopf, der den Dialog öffnete, ist mit der Karte weg — der Fokus geht auf „Als Nächstes“ (bleibt stehen, nur der Inhalt wechselt).
    if (!warOffen) window.requestAnimationFrame(() => document.querySelector<HTMLElement>(".r-kundenakte-naechst")?.focus({ preventScroll: true }));
    if (warOffen) {
      const n = naechste != null ? zeilen.find((s) => s.kunde.personId === naechste) : undefined;
      setRueck({ text: `${k.name} ist aus dem Vertrieb genommen.${n ? ` Weiter mit ${n.kunde.name}.` : ""}`, n: Date.now() });
      if (n) { setHerkunft({ id: n.kunde.personId, reiter: reiterJetzt, index: platzNach(n, k.personId) }); setFokusId(n.kunde.personId); oeffnen(n.kunde.personId); }
      else oeffnen(null);
      // Einspaltig (Handy) beginnt die nächste Akte oben — dort steht die Bestätigung (am Rechner rollt die Akte-Spalte selbst nach oben).
      if (einspaltig()) nachOben();
    }
  };
  // Nach „Kunde abgelehnt“ / Übergabe in der Akte (onWeg): VORHER ging die Lade zu — NACHHER übernimmt die nächste Zeile.
  const nachWeg = (id: number) => {
    const n = naechsteNach(id);
    const s = n != null ? zeilen.find((x) => x.kunde.personId === n) : undefined;
    entfernen(id);
    if (s) {
      setRueck({ text: `Erledigt. Weiter mit ${s.kunde.name}.`, n: Date.now() });
      setHerkunft({ id: s.kunde.personId, reiter: reiterJetzt, index: platzNach(s, id) });
      setFokusId(s.kunde.personId);
      oeffnen(s.kunde.personId);
    } else oeffnen(null);
    if (einspaltig()) nachOben();
    void arbeitslisteLaden(true);
  };

  // Der eine Satz unter dem Titel — aus den Zahlen des Servers.
  const vorne = slots.length + wieder.length;
  const dahinter = Math.max(0, Math.max(vorrat.neu, slots.length) + Math.max(vorrat.wieder, wieder.length) - vorne);
  const kopfSatz = slotsLaedt ? "Einen Moment – deine Liste lädt."
    : slotsFehler ? "Deine Liste ist gerade nicht da. Unten kannst du es noch einmal versuchen."
    : vorne === 0 ? (rolle === "onboarding" ? "Dein Tag läuft über den Calendar." : "Gerade wartet niemand auf deinen Anruf.")
    : `${vorne} ${vorne === 1 ? "Mensch wartet" : "Menschen warten"} auf deinen Anruf${dahinter > 0 ? ` – ${dahinter.toLocaleString("de-DE")} dahinter` : ""}.`;
  // Ab hier „Pausiert“ öffnen = der Reiter im Arbeitsplatz (VORHER ein Kasten unter beiden Spalten).
  const setPausiertOffen = (auf: boolean) => { if (auf) zuListe("pausiert"); else zurUebersicht(); };

  return (
    <div className={`r-kundenakte${ansichtB ? " r-kundenakte-b" : ""}${ansichtB && offen != null ? " mit-akte" : ""}`} data-fiaon="pipeline">
      <Seite className="r-kundenakte-seite">
        {refFehler && (
          <p className="on-hinweis r-kundenakte-hinweis" role="alert">
            <i className="on-punkt-farbe rot" aria-hidden="true" />
            <span>{refFehler} <button type="button" className="on-text-knopf" onClick={() => { setRefFehler(null); zuListe("suche"); }}>Kunden suchen ›</button></span>
            <button type="button" className="r-kundenakte-hinweis-zu" onClick={() => setRefFehler(null)} aria-label="Hinweis schließen" title="Hinweis schließen"><X size={15} /></button>
          </p>
        )}

        {!ansichtB ? (
          <>
            <Seitenkopf auge="Privatkunden" titel="Pipeline" unter={kopfSatz}
              tun={<>
                <button type="button" className="on-leise-knopf r-kundenakte-suchknopf" onClick={() => zuListe("suche")} title="In all deinen Kunden suchen – Name, E-Mail oder Nummer">
                  <Search size={15} strokeWidth={1.9} aria-hidden="true" /> Kunden suchen
                </button>
                <Link href="/agent/bestand" className="on-leise-knopf" title="Deine Mandate – das Portfolio, aus dem deine Provision kommt">Dein Bestand →</Link>
                <button type="button" className="on-knopf" aria-expanded={anlageOffen} onClick={() => setAnlageOffen((v) => !v)}>{anlageOffen ? "Anlage schließen" : "+ Kunde anlegen"}</button>
              </>} />

            {anlageOffen && (
              <div className="r-kundenakte-anlage" ref={anlageRef}>
                {/* 24.08.2026: aufAkte öffnet die Akte in DIESEM Raum statt über einen Seitenwechsel. */}
                <KundeAnlegen offen={anlageOffen} aufKlappen={setAnlageOffen} hell fertig={() => { void laden(true); void arbeitslisteLaden(true); }} aufAkte={(id) => { setAnlageOffen(false); zuListe("neu", id); }} />
              </div>
            )}

            {meldungA && <p className={meldungA.art === "schlecht" ? "on-hinweis r-kundenakte-hinweis" : "on-gut r-kundenakte-gut"} role="status">
              {meldungA.art === "schlecht" ? <i className="on-punkt-farbe rot" aria-hidden="true" /> : <Haken />}<span>{meldungA.text}</span>
            </p>}

            <div className={`r-kundenakte-raster${fokusSlot && fokusZu ? " zu" : ""}`}>
              {/* ── EINKLAPPBAR, UND ES BLEIBT EINGEKLAPPT (25.08.2026) ────
                  Florentine: „Wenn man sie wegdrückt, erscheint sie direkt wieder." Was sie wollte, war die KARTE
                  kleiner haben — Einklappen faltet sie zu einer Zeile, gemerkt über die Sitzung. */}
              {fokusSlot && fokusZu ? (
                <button type="button" className={`${RG.fokus} r-kundenakte-zu-zeile`} style={{ ["--i" as any]: 0 }} onClick={() => setFokusZu(false)} aria-label={`${fokusSlot.kunde.name} ist dein nächster Anruf – Karte aufklappen`}>
                  <span className="r-kundenakte-zu-auge">Als Nächstes</span>
                  <b>{fokusSlot.kunde.name}</b>
                  <span>ist dein nächster Anruf</span>
                  <em>aufklappen <ChevronDown size={15} aria-hidden="true" /></em>
                </button>
              ) : (
                <section className={`${RG.fokus} r-kundenakte-naechst${fokusSlot && geht.has(fokusSlot.kunde.personId) ? " raus" : ""}`} style={{ ["--i" as any]: 0 }} aria-label="Als Nächstes" tabIndex={-1}>
                  {slotsLaedt ? (
                    <div className="r-kundenakte-naechst-laedt" aria-busy="true"><span className="on-nur-leser">Deine Liste lädt …</span><i /><i /><i /></div>
                  ) : fokusSlot ? (
                    <NaechsteKarte key={fokusSlot.kunde.personId} k={fokusSlot.kunde} gruppe={fokusSlot.gruppe} satz={satz}
                      onAkte={() => zuListe(slots.some((s) => s.kunde.personId === fokusSlot.kunde.personId) ? "neu" : "wieder", fokusSlot.kunde.personId)}
                      onEntfernen={() => karteileiche(fokusSlot.kunde)} onEinklappen={() => setFokusZu(true)} />
                  ) : slotsFehler ? (
                    <div className="r-kundenakte-naechst-leer" role="alert">
                      <span className="r-kundenakte-naechst-auge">Als Nächstes</span>
                      <b>Die Liste ist gerade nicht da.</b>
                      <p>{/[.!?]$/.test(slotsFehler) ? slotsFehler : `${slotsFehler}.`} Meist hilft ein zweiter Versuch.</p>
                      <div className="r-kundenakte-naechst-knoepfe"><button type="button" className="r-kundenakte-weiss" onClick={() => void arbeitslisteLaden()}>Nochmal laden</button></div>
                    </div>
                  ) : (
                    <div className="r-kundenakte-naechst-leer">
                      <span className="r-kundenakte-naechst-auge">Als Nächstes</span>
                      <b>{rolle === "onboarding" ? "Dein Tag läuft über den Calendar." : "Alles abgearbeitet – stark."}</b>
                      <p>{rolle === "onboarding"
                        ? "Onboarding arbeitet Startgespräche, keinen Vertrieb – deine Termine stehen im Calendar."
                        : "Gerade wartet niemand auf einen Anruf. Neue Kunden rücken automatisch nach – oder schau in deinen Bestand."}</p>
                      {/* E-567: der nächste sinnvolle Schritt als Knopf, statt nur als Satz. */}
                      <div className="r-kundenakte-naechst-knoepfe">
                        {rolle === "onboarding"
                          ? <Link href="/agent/kalender" className="r-kundenakte-weiss">Zum Calendar</Link>
                          : <>
                              <button type="button" className="r-kundenakte-weiss" onClick={() => zuListe("suche")}><Search size={15} strokeWidth={1.9} aria-hidden="true" /> Kunden suchen</button>
                              <Link href="/agent/bestand" className="r-kundenakte-glas">Dein Bestand →</Link>
                            </>}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* 07.09.2026 (Justin): ZWEI SPALTEN — links die neuen Kunden aus dem Pool, rechts „Wieder dran":
                  nicht erreicht, Rückruf fällig, Termin heute. Sobald einer abgeschlossen ist, rückt der nächste nach.
                  E-567: je eine Kachel mit dünner Zahl (der Vorrat, E-212) und den nächsten Namen. */}
              <div className={`${RG.spalten} r-kundenakte-spalten`}>
                <section className="r-kundenakte-kachel r-kundenakte-kachel-liste" style={{ ["--i" as any]: 1 }} aria-label="Neu für dich">
                  <button type="button" className={`${RG.trenner} r-kundenakte-kachel-kopf`} onClick={() => zuListe("neu")} aria-label={`Neu für dich: ${vorrat.neu} – Liste öffnen`}>
                    <span className="r-kundenakte-kachel-titel"><b>Neu für dich</b><small>noch nie angerufen</small></span>
                    <span className="r-kundenakte-kachel-zahl"><Zahl n={Math.max(vorrat.neu, slots.length)} /></span>
                  </button>
                  {/* E-391 (16.10.2026): Links steht kein A/B mehr — weil alle neuen A/B schon angerufen sind und
                      deshalb rechts stehen. Ohne diesen Satz sah die Spalte aus wie „nur noch C-Kunden". */}
                  {neuKopf && !slotsFehler && !slotsLaedt && (
                    <div className="r-kundenakte-kopfzeile" data-fiaon="neu-kopf"><span>{neuKopf}</span></div>
                  )}
                  <div className={`${RG.kar} r-kundenakte-kachel-zeilen`}>
                    {slotsLaedt ? <KachelSkelett /> : slotsFehler
                      ? <p className="r-kundenakte-kachel-leer">Gerade nicht geladen – „Nochmal laden“ steht in der Karte „Als Nächstes“.</p>
                      : kleine.length === 0
                      ? <p className="r-kundenakte-kachel-leer">{LEER_NEU}</p>
                      : kleine.slice(0, 5).map((s) => (
                        <KleineKarte key={s.kunde.personId} s={s} raus={geht.has(s.kunde.personId)} onWaehlen={() => zuListe("neu", s.kunde.personId)} />
                      ))}
                  </div>
                  <button type="button" className="r-kundenakte-kachel-fuss" onClick={() => zuListe("neu")}>
                    Liste öffnen<Weitere n={kleine.length} /> <span aria-hidden="true">›</span>
                  </button>
                </section>
                <section className="r-kundenakte-kachel r-kundenakte-kachel-liste" style={{ ["--i" as any]: 2 }} aria-label="Wieder dran">
                  <button type="button" className="r-kundenakte-kachel-kopf" onClick={() => zuListe("wieder")} aria-label={`Wieder dran: ${vorrat.wieder} – Liste öffnen`}>
                    <span className="r-kundenakte-kachel-titel"><b>Wieder dran</b><small>hatten schon Kontakt</small></span>
                    <span className="r-kundenakte-kachel-zahl"><Zahl n={Math.max(vorrat.wieder, wieder.length)} /></span>
                  </button>
                  <div className="r-kundenakte-kachel-zeilen">
                    {slotsLaedt ? <KachelSkelett /> : slotsFehler
                      ? <p className="r-kundenakte-kachel-leer">Gerade nicht geladen – „Nochmal laden“ steht in der Karte „Als Nächstes“.</p>
                      : wiederOhneFokus.length === 0
                      ? <p className="r-kundenakte-kachel-leer">{LEER_WIEDER}</p>
                      : wiederOhneFokus.slice(0, 5).map((s) => (
                        <KleineKarte key={s.kunde.personId} s={s} raus={geht.has(s.kunde.personId)} onWaehlen={() => zuListe("wieder", s.kunde.personId)} />
                      ))}
                  </div>
                  <button type="button" className="r-kundenakte-kachel-fuss" onClick={() => zuListe("wieder")}>
                    Liste öffnen<Weitere n={wiederOhneFokus.length} /> <span aria-hidden="true">›</span>
                  </button>
                </section>
              </div>

              {/* E-IT-A (08.10.2026): Was heute geschafft ist und wer bewusst wartet. „Pausiert" heißt: Die
                  Wiedervorlage-Regel hält ihn zurück. Ein Klick zeigt wen — und holt ihn auf Wunsch sofort zurück. */}
              <div className="r-kundenakte-kleine" data-fiaon="wieder-kopf">
                <div className="r-kundenakte-kachel r-kundenakte-klein" style={{ ["--i" as any]: 3 }}>
                  <span className="r-kundenakte-klein-titel">Heute erledigt</span>
                  <b className="r-kundenakte-klein-zahl"><Zahl n={heuteStand?.erledigt ?? 0} /></b>
                  <small>Gespräche mit Ergebnis seit heute früh</small>
                </div>
                <button type="button" className="r-kundenakte-kachel r-kundenakte-klein knopf" style={{ ["--i" as any]: 4 }} data-fiaon="pausiert-oeffnen"
                  onClick={() => setPausiertOffen(true)} aria-label={`Pausiert: ${heuteStand?.pausiert ?? 0} – Liste der Pausierten öffnen`}>
                  <span className="r-kundenakte-klein-titel">Pausiert</span>
                  <b className="r-kundenakte-klein-zahl"><Zahl n={heuteStand?.pausiert ?? 0} /></b>
                  <small>kommen von selbst wieder · antippen zeigt wer ›</small>
                </button>
              </div>

              <LeitfadenLegende aktiv={fokusSlot ? (GRUPPE_INFO[fokusSlot.gruppe]?.stufe ?? null) : null} />
            </div>
          </>
        ) : (
          <>
            <div className="r-kundenakte-b-kopf">
              <button type="button" className="r-kundenakte-uebersicht" onClick={zurUebersicht}>
                <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" /> Übersicht
              </button>
              <ReiterLeiste jetzt={reiterJetzt} zahlen={{ neu: slots.length, wieder: wieder.length, pausiert: heuteStand?.pausiert ?? null }} onWahl={(r) => { if (r !== reiterJetzt || listeAdresse !== r) zuListe(r); }} />
            </div>

            <div className={`r-kundenakte-flaeche${offen != null ? " akte-offen" : ""}`}>
              <section className="r-kundenakte-liste" aria-label={REITER_NAME[reiterJetzt]}>
                {(reiterJetzt === "neu" || reiterJetzt === "wieder") && (
                  <>
                    <header className="r-kundenakte-liste-kopf">
                      <div>
                        <h2>{REITER_NAME[reiterJetzt]}</h2>
                        <p>{reiterJetzt === "neu"
                          ? `Noch nie angerufen – neuer Antrag, kein Versuch.${vorrat.neu > slots.length ? ` ${vorrat.neu.toLocaleString("de-DE")} insgesamt, die nächsten rücken von selbst nach.` : ""}`
                          : `Hatten schon Kontakt und brauchen dich heute wieder.${vorrat.wieder > wieder.length ? ` ${vorrat.wieder.toLocaleString("de-DE")} insgesamt.` : ""}`}</p>
                      </div>
                      <span className="r-kundenakte-liste-zahl"><Zahl n={zeilen.length} /></span>
                    </header>
                    {reiterJetzt === "neu" && neuKopf && <p className="r-kundenakte-kopfzeile links"><span>{neuKopf}</span></p>}
                    {reiterJetzt === "wieder" && heuteStand && (
                      <p className="r-kundenakte-kopfzeile links">
                        <span>heute erledigt {heuteStand.erledigt}</span><span aria-hidden="true">·</span>
                        <button type="button" className="on-text-knopf" onClick={() => setPausiertOffen(true)}>{heuteStand.pausiert} pausiert ›</button>
                      </p>
                    )}
                    {slotsFehler && <p className="on-fehlertext r-kundenakte-liste-fehler" role="alert">{slotsFehler} <button type="button" className="on-text-knopf" onClick={() => void arbeitslisteLaden()}>Nochmal laden</button></p>}
                    {slotsLaedt ? <KachelSkelett /> : zeilen.length === 0 ? (
                      <p className="r-kundenakte-liste-leer">{slotsFehler ? "Die Liste ist gerade nicht da." : reiterJetzt === "neu" ? LEER_NEU : LEER_WIEDER}</p>
                    ) : (
                      <ListeB reiter={reiterJetzt} zeilen={zeilen} gewaehlt={offen} vorn={fokusSlot?.kunde.personId ?? null} geht={geht}
                        setMitte={(i) => zeileWaehlen(reiterJetzt, i)} />
                    )}
                  </>
                )}
                {reiterJetzt === "pausiert" && (
                  <PausiertListe gewaehlt={offen} onAkte={(id) => { setHerkunft(null); setRueck(null); oeffnen(id); if (einspaltig()) nachOben(); }}
                    onGeaendert={() => { void arbeitslisteLaden(true); }} />
                )}
                {reiterJetzt === "suche" && (
                  <SuchListe suche={suche} setSuche={setSuche} liste={liste} laedt={laedt} gewaehlt={offen}
                    onAkte={(id) => { setHerkunft(null); setRueck(null); oeffnen(id); if (einspaltig()) nachOben(); }} />
                )}
              </section>

              <section className="r-kundenakte-akte" ref={akteRef} id="r-kundenakte-akte" aria-label="Akte">
                {offen == null ? (
                  <div className="r-kundenakte-akte-leer">
                    <span className="r-kundenakte-akte-leer-zeichen" aria-hidden="true"><FileText size={20} strokeWidth={1.6} /></span>
                    <b>Wähle links einen Menschen.</b>
                    <p>Seine Akte geht hier auf – mit allem für das Gespräch: anrufen, Termin, Zahlung, Ergebnis.</p>
                    <ul>
                      <li><i className="on-punkt-farbe still" aria-hidden="true" />Mit ↑ und ↓ blätterst du durch die Liste.</li>
                      <li><i className="on-punkt-farbe still" aria-hidden="true" />Der Hörer in der Zeile ruft direkt an.</li>
                      <li><i className="on-punkt-farbe still" aria-hidden="true" />Der Punkt sagt, wie dringend: rot fällig, gelb Zahlung gemeldet, dunkelgrau Antrag offen, hellgrau ein Lead.</li>
                    </ul>
                  </div>
                ) : (
                  <>
                    <div className="r-kundenakte-band">
                      <button type="button" className="r-kundenakte-zurueck" onClick={akteZu}>
                        <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" /> {REITER_NAME[reiterJetzt]}
                      </button>
                      <span className="r-kundenakte-band-auge">
                        {posIndex >= 0 ? `${REITER_NAME[reiterJetzt]} · ${posIndex + 1} von ${zeilen.length}` : "Akte"}
                      </span>
                      {/* Am Rechner eine Zeile (Platz · Aus dem Vertrieb nehmen · ‹ › · ×), am Handy zwei (Zurück + ‹ › / Platz + Aus dem Vertrieb nehmen). */}
                      {inListe && akteK && (
                        <button type="button" className="on-text-knopf r-kundenakte-weg" onClick={() => karteileiche(akteK)} title="Karteileiche? Sperren statt löschen – mit Rückfrage.">Aus dem Vertrieb nehmen</button>
                      )}
                      {posIndex >= 0 && (
                        <span className="r-kundenakte-band-pfeile">
                          <button type="button" className="r-kundenakte-rund" disabled={posIndex <= 0} onClick={() => zeileWaehlen(reiterJetzt, posIndex - 1)} aria-label="Vorige Zeile" title="Vorige Zeile"><ChevronLeft size={16} /></button>
                          <button type="button" className="r-kundenakte-rund" disabled={posIndex >= zeilen.length - 1} onClick={() => zeileWaehlen(reiterJetzt, posIndex + 1)} aria-label="Nächste Zeile" title="Nächste Zeile"><ChevronRight size={16} /></button>
                        </span>
                      )}
                      <button type="button" className="r-kundenakte-rund r-kundenakte-schliessen" onClick={akteZu} aria-label="Akte schließen" title="Akte schließen (Esc)"><X size={16} /></button>
                    </div>
                    <div className="r-kundenakte-akte-innen" key={offen}>
                      {rueck && <p className="on-gut r-kundenakte-gut" role="status"><Haken /><span>{rueck.text}</span></p>}
                      {weiterZeile >= 0 && zeilen[weiterZeile] && (
                        <p className="on-hinweis r-kundenakte-weiter" role="status">
                          <i className="on-punkt-farbe gruen" aria-hidden="true" />
                          <span>{akteK?.name ?? "Dieser Mensch"} steht nicht mehr in „{REITER_NAME[reiterJetzt]}“.</span>
                          <button type="button" className="on-leise-knopf klein" onClick={() => zeileWaehlen(reiterJetzt, weiterZeile)}>Weiter mit {zeilen[weiterZeile].kunde.name} ›</button>
                        </p>
                      )}
                      {akteK ? (
                        <div className="r-kundenakte-akte-wurzel">
                          <Akte key={akteK.personId} k={akteK} alsSeite onZu={akteZu}
                            onWeg={() => nachWeg(akteK.personId)}
                            onNeu={ersetzen}
                            onErledigt={() => setErledigt((e) => new Set(e).add(akteK.personId))}
                            onZaehler={() => { void laden(true, true); void arbeitslisteLaden(true); }} />
                        </div>
                      ) : (
                        <div className="r-kundenakte-akte-fehlt" role={laedt ? undefined : "alert"} aria-busy={laedt || undefined}>
                          <b>{laedt ? "Lade …" : (fremdFehler?.titel ?? "Akte nicht gefunden")}</b>
                          {!laedt && <p>{fremdFehler?.text ?? "Dieser Kunde gehört nicht zu deinem Bestand oder die Kennung stimmt nicht."}</p>}
                          {!laedt && <button type="button" className="on-leise-knopf" onClick={akteZu}>Schließen</button>}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </section>
            </div>
          </>
        )}
      </Seite>

      <Dialog offen={!!entfernenFrage} zu={() => { if (!entfernenLaeuft) setEntfernenFrage(null); }}
        titel={entfernenFrage ? `${entfernenFrage.name} aus dem Vertrieb nehmen?` : "Aus dem Vertrieb nehmen?"}
        unter="Der Kunde wird gesperrt: Er erscheint bei keinem Mitarbeiter mehr und die Verteilung fasst ihn nicht mehr an. Zahlungs- und Vertragsdaten bleiben erhalten – gelöscht wird nichts."
        fuss={<>
          <button type="button" className="on-leise-knopf" disabled={entfernenLaeuft} onClick={() => setEntfernenFrage(null)}>Abbrechen</button>
          <button type="button" className="on-knopf r-kundenakte-ja" disabled={entfernenLaeuft} onClick={() => void entfernenBestaetigt()}>{entfernenLaeuft ? "Nimmt heraus …" : "Ja, aus dem Vertrieb nehmen"}</button>
        </>}>
        <p className="on-hinweis"><i className="on-punkt-farbe still" aria-hidden="true" />Der Vorgang steht mit Grund im Kontaktprotokoll. Für eine Karteileiche – jemand, der nie mehr angerufen werden soll.</p>
        {(entfernenFehler || meldungA?.art === "schlecht") && <p className="on-fehlertext r-kundenakte-dialog-fehler" role="alert">{entfernenFehler ?? meldungA?.text}</p>}
      </Dialog>

      {/* 24.08.2026: Rundgang je Raum (E-063) — bewusst am Ende der Seiten-Komponente. */}
      <Rundgang raum="pipeline" titel={RUNDGAENGE.pipeline.titel} schritte={RUNDGAENGE.pipeline.schritte} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// „ALS NÄCHSTES“ — die große Karte, Herz des Umsatz-Raums (die eine dunkle Stelle der Seite).
//
// VORHER (24.08.): Die Karte SAGT, wer dran ist und warum — EIN Knopf „Starten“ öffnete die Akte; die Karte neigte
// sich zum Zeiger (3D). NACHHER (E-567): „Akte öffnen“ (sagt, was passiert) und „Anrufen“ (derselbe Weg wie der
// Hörer der kleinen Karten), leise „Aus dem Vertrieb nehmen“; Wert und Provision in EINER Zeile; „Warum jetzt“
// zwei Zeilen mit „mehr“ (ein echter Knopf statt <p onClick>); Farbe nur als Punkt. Keine Neigung mehr.
// ═══════════════════════════════════════════════════════════════════════════
function NaechsteKarte({ k, gruppe, satz, onAkte, onEntfernen, onEinklappen }: {
  k: Kunde; gruppe: string; satz: number; onAkte: () => void; onEntfernen: () => void; onEinklappen: () => void;
}) {
  const info = GRUPPE_INFO[gruppe] ?? GRUPPE_INFO.lead;
  const preis = paketPreis(k); const wert = preis * 12;
  const [warumAuf, setWarumAuf] = useState(false);
  // E-607: „ganzen Satz lesen“ steht nur da, wenn der Satz wirklich abgeschnitten ist (VORHER ab 96 Zeichen — auch wenn alles zu lesen war).
  const warumRef = useRef<HTMLParagraphElement>(null);
  const [warumKurz, setWarumKurz] = useState(false);
  useLayoutEffect(() => {
    const messen = () => { const el = warumRef.current; if (el && !el.classList.contains("auf")) setWarumKurz(el.scrollHeight > el.clientHeight + 2); };
    messen();
    window.addEventListener("resize", messen);
    return () => window.removeEventListener("resize", messen);
  }, [k.personId]);
  const faellig = rueckrufFaellig(k);
  const warum = warumJetzt(k);
  const fenster = k.erreichbarkeit ? (kurzFenster(k.erreichbarkeit) || k.erreichbarkeit) : "";
  // E-IT-A: Eine offene Zusage heißt „Zahlung/Zusage prüfen“ — nicht „Rückruf fällig“.
  const auge = faellig && k.wiederGrund === "zusage" ? (k.wiederText || "Zahlung prüfen") : faellig ? "Rückruf fällig" : (hitzeText(k) ?? "Jetzt anrufen");
  const versuche = `${versuchText(k)}${k.nichtErreicht > 0 ? ` · ${k.nichtErreicht}× nicht erreicht` : ""}${k.wiederText && k.wiederGrund !== "nicht_erreicht" ? ` · ${k.wiederText}` : ""}`;
  return (
    <div className="r-kundenakte-naechst-innen">
      <div className="r-kundenakte-naechst-kopf">
        <span className="r-kundenakte-naechst-auge"><i className={`on-punkt-farbe ${zeilenPunkt(k, gruppe)}`} aria-hidden="true" />Als Nächstes · {auge}</span>
        <button type="button" className="r-kundenakte-einklappen" onClick={onEinklappen} aria-label="Karte einklappen" title="Karte einklappen – sie bleibt für diese Sitzung klein">−</button>
      </div>
      <h2 className="r-kundenakte-naechst-name">{k.name}</h2>
      <p className="r-kundenakte-naechst-stufe">{info.name} · {paketName(k) || "noch kein Paket"}{preis ? ` · ${eur(preis)} im Monat` : ""}</p>
      <p ref={warumRef} className={`r-kundenakte-naechst-warum${warumAuf ? " auf" : ""}`} id={`r-kundenakte-warum-${k.personId}`}>{warum}</p>
      {(warumKurz || warumAuf) && (
        <button type="button" className="r-kundenakte-mehr" aria-expanded={warumAuf} aria-controls={`r-kundenakte-warum-${k.personId}`} onClick={() => setWarumAuf((v) => !v)}>
          {warumAuf ? "weniger" : "ganzen Satz lesen"}
        </button>
      )}
      <p className="r-kundenakte-naechst-fakt">
        Wert {preis ? euro0(wert) : "–"} · 12 Raten · <b>deine Provision {preis ? euro0(Math.round(wert * satz)) : "–"}</b>
      </p>
      <p className="r-kundenakte-naechst-fakt leise">
        {versuche}
        {fenster && <span title="So hat der Kunde es im Antrag angegeben."> · erreichbar {fenster}{k.hitze?.jetztErreichbar === false ? " (jetzt außerhalb)" : ""}</span>}
      </p>
      {k.gekuendigtAm && <span className="r-kundenakte-naechst-chip"><i className="on-punkt-farbe rot" aria-hidden="true" />{k.vertragBeendet ? "Vertrag beendet" : "Gekündigt"}</span>}
      <div className="r-kundenakte-naechst-knoepfe">
        <button type="button" className={`${RG.starten} r-kundenakte-weiss`} onClick={onAkte}>Akte öffnen</button>
        <button type="button" className="r-kundenakte-glas" disabled={!k.telefonWaehlbar} onClick={() => anrufen(k.telefonWaehlbar, k.personId, k.name)}
          aria-label={k.telefonWaehlbar ? `${k.name} anrufen` : `${k.name} ist nicht anrufbar`}>
          <Phone size={15} strokeWidth={1.9} aria-hidden="true" /> Anrufen
        </button>
      </div>
      <p className="r-kundenakte-naechst-fuss">
        {k.telefonWaehlbar ? "Die Akte zeigt dir Schritt für Schritt, was jetzt dran ist." : `Nicht anrufbar${k.telefonHinweis ? ` – ${k.telefonHinweis}` : ""}. In der Akte nachtragen.`}
        <button type="button" className="r-kundenakte-naechst-weg" onClick={onEntfernen} title="Karteileiche? Sperren statt löschen – mit Rückfrage.">Aus dem Vertrieb nehmen</button>
      </p>
    </div>
  );
}

/** Die Reiter des Arbeitsplatzes — ← → wechseln (wie überall bei Reitern), die Zahl ist die Zahl der Liste. */
function ReiterLeiste({ jetzt, zahlen, onWahl }: { jetzt: Reiter; zahlen: { neu: number; wieder: number; pausiert: number | null }; onWahl: (r: Reiter) => void }) {
  const tasten = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const i = REITER_LISTE.indexOf(jetzt);
    const n = e.key === "ArrowRight" ? (i + 1) % REITER_LISTE.length : e.key === "ArrowLeft" ? (i + REITER_LISTE.length - 1) % REITER_LISTE.length : -1;
    if (n < 0) return;
    e.preventDefault();
    onWahl(REITER_LISTE[n]);
    window.requestAnimationFrame(() => document.getElementById(`r-kundenakte-tab-${REITER_LISTE[n]}`)?.focus());
  };
  const zahl = (r: Reiter) => (r === "neu" ? zahlen.neu : r === "wieder" ? zahlen.wieder : r === "pausiert" ? zahlen.pausiert : null);
  // Am Handy rollt die Reiterzeile seitlich: Der gewählte Reiter rückt in die Mitte (nur diese Zeile rollt, nie die Seite).
  const leiste = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = leiste.current; const b = document.getElementById(`r-kundenakte-tab-${jetzt}`);
    if (!c || !b || c.scrollWidth <= c.clientWidth + 1) return;
    c.scrollTo({ left: Math.max(0, b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2), behavior: ohneBewegung() ? "auto" : "smooth" });
  }, [jetzt]);
  return (
    <div className="r-kundenakte-reiter" role="tablist" aria-label="Listen" onKeyDown={tasten} ref={leiste}>
      {REITER_LISTE.map((r) => (
        <button key={r} type="button" role="tab" id={`r-kundenakte-tab-${r}`} aria-selected={r === jetzt} tabIndex={r === jetzt ? 0 : -1}
          className={r === jetzt ? "an" : ""} onClick={() => onWahl(r)}>
          {r === "suche" && <Search size={14} strokeWidth={2} aria-hidden="true" />}
          {REITER_NAME[r]}{zahl(r) != null && <em>{zahl(r)}</em>}
        </button>
      ))}
    </div>
  );
}

/**
 * E-567: die Liste links im Arbeitsplatz (statt des 3D-Karussells). Eine Zeile antippen = nach vorn holen und die
 * Akte rechts öffnen; ↑/↓ blättert (der Hörer ruft direkt an). `setMitte` heißt wie früher die Wahl der Karte vorn.
 */
function ListeB({ reiter, zeilen, gewaehlt, vorn, geht, setMitte }: {
  reiter: Reiter; zeilen: Slot[]; gewaehlt: number | null; vorn: number | null; geht: Set<number>; setMitte: (i: number) => void;
}) {
  const gewaehltIndex = zeilen.findIndex((s) => s.kunde.personId === gewaehlt);
  const tasten = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const ziel = e.target as HTMLElement;
    if (!ziel.classList.contains("r-kundenakte-waehlen")) return;
    e.preventDefault();
    const jetzt = Number(ziel.dataset.i ?? -1);
    const n = Math.max(0, Math.min(zeilen.length - 1, jetzt + (e.key === "ArrowDown" ? 1 : -1)));
    if (n === jetzt) return;
    // Am breiten Bildschirm geht die Akte daneben gleich mit auf. Einspaltig (Akte ersetzt die Liste) wandert nur der Fokus —
    // geöffnet wird mit Enter, sonst verschwände die Liste bei jedem Pfeil.
    if (!einspaltig()) setMitte(n);
    window.requestAnimationFrame(() => document.getElementById(`r-kundenakte-z-${zeilen[n]?.kunde.personId}`)?.focus({ preventScroll: false }));
  };
  return (
    <ul className="r-kundenakte-zeilen" aria-label={`${REITER_NAME[reiter]} – Menschen`} onKeyDown={tasten}>
      {zeilen.map((s, i) => {
        const k = s.kunde;
        const an = k.personId === gewaehlt;
        return (
          <li key={k.personId} className={`r-kundenakte-zeile${an ? " an" : ""}${geht.has(k.personId) ? " raus" : ""}`} style={{ ["--i" as any]: i }}>
            <button type="button" id={`r-kundenakte-z-${k.personId}`} data-i={i} className="r-kundenakte-waehlen" aria-current={an ? "true" : undefined}
              aria-controls="r-kundenakte-akte" tabIndex={an || (gewaehltIndex < 0 && i === 0) ? 0 : -1} onClick={() => setMitte(i)}>
              <i className={`on-punkt-farbe ${zeilenPunkt(k, s.gruppe)}`} aria-hidden="true" />
              <span className="r-kundenakte-zeile-text">
                <b>{k.name}{k.personId === vorn && <em className="r-kundenakte-vorn">als Nächstes</em>}</b>
                <span className="grund">{zeilenGrund(k, s.gruppe)}</span>
                <span className="meta">{zeilenMeta(k)}</span>
              </span>
            </button>
            <button type="button" className="r-kundenakte-tel" disabled={!k.telefonWaehlbar} onClick={() => anrufen(k.telefonWaehlbar, k.personId, k.name)}
              aria-label={k.telefonWaehlbar ? `${k.name} anrufen` : `${k.name} ist nicht anrufbar`} title={k.telefonWaehlbar ? `Anrufen: ${k.telefonWaehlbar}` : (k.telefonHinweis || "nicht anrufbar")}>
              <Phone size={15} strokeWidth={1.8} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PAUSIERT — WER BEWUSST WARTET (E-IT-A, 08.10.2026)
//
// Die Wiedervorlage-Regel hält Menschen zurück: nach „zahlt sofort" drei
// Werktage, nach „nicht erreicht" mit wachsendem Abstand, ab dem 6. Fehlversuch
// 14 Tage. Eine Liste, die jemanden wortlos zurückhält, lässt den Mitarbeiter
// glauben, der Kunde sei verloren (Hans-Jürgen, 27.08.: „finde sie nicht mehr").
// Hier steht, wer wartet, bis wann und warum — und „Heute wieder dran" holt
// ihn mit einem Klick zurück (POST /agent/crm/kunden/:id/wiedervorlage).
// E-567: der Reiter „Pausiert“ im Arbeitsplatz. Die Bestätigung steht im Bild (useMeldung) UND oben in der Liste;
// die nächste Zeile bekommt den Fokus, wenn die geholte verschwindet.
// ═══════════════════════════════════════════════════════════════════════════
function PausiertListe({ gewaehlt, onAkte, onGeaendert }: { gewaehlt?: number | null; onAkte: (id: number) => void; onGeaendert: () => void }) {
  const melden = useMeldung();
  const [liste, setListe] = useState<{ personId: number; name: string; text: string | null; grundText: string; versuche: number; letzterVersuch: string | null }[] | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState<number | null>(null);
  const [meldung, setMeldung] = useState<{ art: "gut" | "schlecht"; text: string; id?: number } | null>(null);
  const laden = useCallback(async () => {
    let r: any;
    try { r = await api("/agent/vertrieb/pausiert"); } catch { r = { ok: false, json: { error: NETZ_FEHLER } }; }
    if (r.ok) { setListe(r.json.personen || []); setFehler(null); }
    else setFehler(r.json?.error || "Die Liste „pausiert“ ließ sich nicht laden.");
  }, []);
  useEffect(() => { void laden(); }, [laden]);
  const zurueckholen = async (id: number, name: string, index: number) => {
    setLaeuft(id); setMeldung(null);
    let r: any;
    try { r = await api(`/agent/crm/kunden/${id}/wiedervorlage`, { method: "POST", body: JSON.stringify({ wahl: "heute" }) }); }
    catch { r = { ok: false, json: { error: NETZ_FEHLER } }; }
    setLaeuft(null);
    if (!r.ok) {
      const text = r.json?.error || "Nicht gespeichert. Bitte erneut versuchen.";
      setMeldung({ art: "schlecht", text, id }); melden(text, "fehler");
      return;
    }
    const text = `${name}: ${r.json.meldung || "wieder dran."}`;
    setMeldung({ art: "gut", text }); melden(text);
    await laden();
    onGeaendert();
    // Die geholte Zeile ist weg — der Fokus geht auf die, die jetzt an ihrer Stelle steht (nie ins Leere).
    window.requestAnimationFrame(() => {
      const knoepfe = document.querySelectorAll<HTMLElement>(".r-kundenakte-pausiert .r-kundenakte-waehlen");
      (knoepfe[Math.min(index, knoepfe.length - 1)] ?? document.querySelector<HTMLElement>(".r-kundenakte-pausiert"))?.focus({ preventScroll: false });
    });
  };
  return (
    <div className="r-kundenakte-pausiert" data-fiaon="pausiert-liste" tabIndex={-1}>
      <header className="r-kundenakte-liste-kopf">
        <div>
          <h2>Pausiert</h2>
          <p>Die Wiedervorlage-Regel lässt sie kurz warten – sie kommen von selbst wieder, sobald ihr Tag da ist. Früher sprechen? „Heute wieder dran“ holt jemanden sofort unter „Wieder dran“.</p>
        </div>
        <span className="r-kundenakte-liste-zahl">{liste ? <Zahl n={liste.length} /> : "–"}</span>
      </header>
      {meldung && (meldung.art === "gut"
        ? <p className="on-gut r-kundenakte-gut" role="status"><Haken /><span>{meldung.text}</span></p>
        : <p className="on-fehlertext r-kundenakte-liste-fehler" role="alert">{meldung.text}</p>)}
      {fehler && <p className="on-fehlertext r-kundenakte-liste-fehler" role="alert">{fehler} <button type="button" className="on-text-knopf" onClick={() => void laden()}>Nochmal laden</button></p>}
      {liste === null && !fehler ? <KachelSkelett />
        : liste && liste.length === 0 ? <p className="r-kundenakte-liste-leer">Gerade pausiert niemand.</p>
        : liste && (
          <ul className="r-kundenakte-zeilen" aria-label="Pausiert – Menschen" onKeyDown={fokusWandern}>
            {liste.map((m, i) => (
              <li key={m.personId} className={`r-kundenakte-zeile pausiert${gewaehlt === m.personId ? " an" : ""}`} style={{ ["--i" as any]: i }}>
                <button type="button" id={`r-kundenakte-z-${m.personId}`} className="r-kundenakte-waehlen" aria-current={gewaehlt === m.personId ? "true" : undefined} aria-controls="r-kundenakte-akte"
                  onClick={() => onAkte(m.personId)} title="Akte öffnen">
                  <i className="on-punkt-farbe still" aria-hidden="true" />
                  <span className="r-kundenakte-zeile-text">
                    <b>{m.name}</b>
                    <span className="grund">{m.text ?? m.grundText}</span>
                    <span className="meta">{[m.versuche > 0 ? `${m.versuche}× nicht erreicht` : "", m.letzterVersuch ? `zuletzt versucht ${dtag(m.letzterVersuch)}` : ""].filter(Boolean).join(" · ") || "Akte öffnen ›"}</span>
                  </span>
                </button>
                <button type="button" className="on-leise-knopf klein r-kundenakte-zurueckholen" data-fiaon="heute-wieder-dran"
                  disabled={laeuft === m.personId} onClick={() => void zurueckholen(m.personId, m.name, i)}>
                  {laeuft === m.personId ? "Holt …" : "Heute wieder dran"}
                </button>
                {meldung?.art === "schlecht" && meldung.id === m.personId && <span className="on-fehlertext r-kundenakte-zeile-fehler" role="alert">{meldung.text}</span>}
              </li>
            ))}
          </ul>
        )}
    </div>
  );
}

/**
 * Eine der kleinen Karten der Arbeitsliste — E-567: eine Zeile in den Kacheln „Neu für dich“ / „Wieder dran“ (VORHER eine
 * 3D-Karte im Karussell). Ein Tipp öffnet die Liste mit genau diesem Menschen und holt ihn nach vorn.
 */
function KleineKarte({ s, raus, onWaehlen }: { s: Slot; raus: boolean; onWaehlen: () => void }) {
  const k = s.kunde;
  // Wie früher an der kleinen Karte: der Hörer ruft direkt an (dasselbe Ereignis ans Telefon), ohne die Akte zu öffnen.
  return (
    <div className={`r-kundenakte-kzeile${raus ? " raus" : ""}`}>
      <button type="button" className="r-kundenakte-kzeile-wahl" onClick={onWaehlen} aria-label={`${k.name}: ${zeilenGrund(k, s.gruppe)} – Akte öffnen`}>
        <i className={`on-punkt-farbe ${zeilenPunkt(k, s.gruppe)}`} aria-hidden="true" />
        {/* E-607: das Zeitfenster steht in der zweiten Zeile — VORHER daneben, dadurch waren am Rechner fast alle Namen abgeschnitten. */}
        <span><b>{k.name}</b><small>{zeilenGrund(k, s.gruppe)}{kurzFenster(k.erreichbarkeit) && <em> · {kurzFenster(k.erreichbarkeit)}</em>}</small></span>
      </button>
      <button type="button" className="r-kundenakte-ktel" disabled={!k.telefonWaehlbar} onClick={() => anrufen(k.telefonWaehlbar, k.personId, k.name)}
        aria-label={k.telefonWaehlbar ? `${k.name} anrufen` : `${k.name} ist nicht anrufbar`} title={k.telefonWaehlbar ? `Anrufen: ${k.telefonWaehlbar}` : (k.telefonHinweis || "nicht anrufbar")}>
        <Phone size={14} strokeWidth={1.8} />
      </button>
    </div>
  );
}
function KachelSkelett() {
  return <div className="r-kundenakte-skelett" aria-busy="true"><span className="on-nur-leser">Lädt …</span><i /><i /><i /></div>;
}

/**
 * E-567: DIE SUCHE — das Feld, das die Sätze der Akte versprechen („Du findest sie jederzeit unter Kunden — dort
 * einfach den Namen eintippen“). Dieselbe Abfrage wie vorbereitet: laden() mit q (280 ms nach dem Tippen), gesucht
 * wird in ALLEN deinen Kunden (Name, E-Mail, Nummer — die Nummer formatfrei).
 */
function SuchListe({ suche, setSuche, liste, laedt, gewaehlt, onAkte }: {
  suche: string; setSuche: (s: string) => void; liste: Kunde[]; laedt: boolean; gewaehlt: number | null; onAkte: (id: number) => void;
}) {
  const feld = useRef<HTMLInputElement>(null);
  useEffect(() => { feld.current?.focus({ preventScroll: true }); }, []);
  const begriff = suche.trim();
  const treffer = begriff.length >= 2 ? liste.filter((k) => k.personId > 0) : [];
  const GRENZE = 60;
  return (
    <div className="r-kundenakte-suche">
      <header className="r-kundenakte-liste-kopf">
        <div>
          <h2>Kunden suchen</h2>
          <p>In all deinen Kunden – Name, E-Mail oder Nummer. Die Nummer findest du in jeder Schreibweise.</p>
        </div>
        <span className="r-kundenakte-liste-zahl">{begriff.length >= 2 && !laedt ? <Zahl n={treffer.length} /> : ""}</span>
      </header>
      <label className="on-suchfeld r-kundenakte-suchfeld">
        <Search size={16} aria-hidden="true" />
        <input ref={feld} type="search" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Name, E-Mail oder Nummer"
          aria-label="Kunden suchen – Name, E-Mail oder Nummer" enterKeyHint="search" autoComplete="off"
          onKeyDown={(e) => { if (e.key === "ArrowDown") { const z = document.querySelector<HTMLElement>(".r-kundenakte-treffer .r-kundenakte-waehlen"); if (z) { e.preventDefault(); z.focus(); } } }} />
        {suche && <button type="button" className="r-kundenakte-suche-weg" onClick={() => { setSuche(""); feld.current?.focus(); }} aria-label="Suche leeren" title="Suche leeren"><X size={15} /></button>}
      </label>
      {begriff.length < 2 ? (
        <p className="r-kundenakte-liste-leer">Tipp mindestens zwei Zeichen ein – die Treffer erscheinen hier.</p>
      ) : laedt ? <KachelSkelett /> : treffer.length === 0 ? (
        <p className="r-kundenakte-liste-leer">Nichts gefunden für „{begriff}“. Prüf die Schreibweise – oder such nach der Nummer.</p>
      ) : (
        <>
          <ul className="r-kundenakte-zeilen r-kundenakte-treffer" aria-label="Treffer" onKeyDown={fokusWandern}>
            {treffer.slice(0, GRENZE).map((k, i) => (
              <li key={k.personId} className={`r-kundenakte-zeile${gewaehlt === k.personId ? " an" : ""}`} style={{ ["--i" as any]: Math.min(i, 12) }}>
                <button type="button" id={`r-kundenakte-z-${k.personId}`} className="r-kundenakte-waehlen" aria-current={gewaehlt === k.personId ? "true" : undefined} aria-controls="r-kundenakte-akte" onClick={() => onAkte(k.personId)}>
                  <i className={`on-punkt-farbe ${zeilenPunkt(k)}`} aria-hidden="true" />
                  <span className="r-kundenakte-zeile-text">
                    <b>{k.name}</b>
                    <span className="grund">{statusMitZahlungswahrheit(k.tierGrund, k.buchungen as any) || STUFE[stufeVon(k)].name}</span>
                    <span className="meta">{[paketName(k), k.telefon || k.email || ""].filter(Boolean).join(" · ") || "Akte öffnen ›"}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {treffer.length > GRENZE && <p className="r-kundenakte-liste-leer">{treffer.length - GRENZE} weitere – schreib genauer, dann wird die Liste kürzer.</p>}
        </>
      )}
    </div>
  );
}

/** E-047: Die Leitfäden — vier Chips (Klartext, das Kürzel der Stufe klein dahinter); der zur großen Karte passende
 *  trägt einen Punkt. Nichts ist vorausgeklappt. E-567: eine Kachel; der Leitfaden öffnet darunter über die ganze Breite. */
function LeitfadenLegende({ aktiv }: { aktiv: Hitze | null }) {
  const [offenL, setOffenL] = useState<Hitze | null>(null);
  const platz = useRef<HTMLDivElement>(null);
  useEffect(() => { if (offenL) window.requestAnimationFrame(() => platz.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" })); }, [offenL]);
  const CHIPS: { stufe: Hitze; name: string; kurz: string; titel: string }[] = [
    { stufe: "heiss", name: "Zahlung gemeldet", kurz: "A", titel: "Stufe A = der Kunde hat eine Zahlung gemeldet" },
    { stufe: "warm", name: "Antrag offen", kurz: "B", titel: "Stufe B = Antrag da, Zahlung fehlt noch" },
    { stufe: "lead", name: "Neukunde", kurz: "C", titel: "Stufe C = registriert, noch kein Antrag" },
    { stufe: "rate", name: "Rate zurückholen", kurz: "", titel: "Ein Kunde mit überfälliger Rate – weich einsteigen, kein Inkasso-Ton" },
  ];
  return (
    <>
      <section className={`${RG.legende} r-kundenakte-kachel r-kundenakte-leitfaeden`} style={{ ["--i" as any]: 5 }} aria-label="Leitfäden">
        <span className="r-kundenakte-klein-titel">Leitfäden</span>
        <p>So führst du das Gespräch – je Lage ein Weg. Der Punkt zeigt, welcher zur Karte „Als Nächstes“ passt.</p>
        <div className="on-wahl r-kundenakte-chips" role="group" aria-label="Leitfaden wählen">
          {CHIPS.map((c) => (
            <button key={c.stufe} id={`r-kundenakte-chip-${c.stufe}`} type="button" aria-pressed={offenL === c.stufe} title={c.titel} onClick={() => setOffenL(offenL === c.stufe ? null : c.stufe)}>
              {aktiv === c.stufe && <i className="on-punkt-farbe warn" aria-hidden="true" title="passt zur Karte „Als Nächstes“" />}
              {c.name}{c.kurz && <em>{c.kurz}</em>}
            </button>
          ))}
        </div>
      </section>
      {offenL && <div className="r-kundenakte-leitfaden-platz" ref={platz}><Leitfaden key={offenL} stufe={offenL} startAuf onZu={() => { const war = offenL; setOffenL(null); window.requestAnimationFrame(() => document.getElementById(`r-kundenakte-chip-${war}`)?.focus({ preventScroll: true })); }} /></div>}
    </>
  );
}

// ── Der Leitfaden der Stufe (tools/gespraech.tsx) als aufklappbare Karte ──
function Leitfaden({ stufe, startAuf, onZu }: { stufe: Hitze; startAuf?: boolean; onZu?: () => void }) {
  const [auf, setAuf] = useState(!!startAuf);
  const [schritt, setSchritt] = useState<number | null>(0);
  const art = STUFE[stufe].leitfaden;
  const v = art === "reaktivierung" ? REAKTIVIERUNG : (ARTEN.find((a) => a.key === art) ?? ARTEN[0]);
  useEffect(() => { setSchritt(0); }, [art]);
  return (
    <aside className={`r-kundenakte-leitfaden${auf ? " auf" : ""}`} aria-label={`Leitfaden ${v.label}`}>
      <div className="r-kundenakte-leitfaden-kopf">
        <button type="button" className="r-kundenakte-leitfaden-titel" onClick={() => setAuf((a) => !a)} aria-expanded={auf}>
          <span><small>Leitfaden</small><b>{v.label}</b></span>
          <ChevronDown size={18} strokeWidth={1.75} className="pfeil" aria-hidden="true" />
        </button>
        {onZu && <button type="button" className="r-kundenakte-rund" onClick={onZu} aria-label="Leitfaden schließen" title="Leitfaden schließen"><X size={15} /></button>}
      </div>
      <p className="r-kundenakte-leitfaden-kurz">{v.kurz}</p>
      {auf && (
        <div className="r-kundenakte-leitfaden-koerper">
          <ol className="r-kundenakte-leitfaden-schritte">
            {v.schritte.map((s, i) => (
              <li key={s.titel} className={schritt === i ? "an" : ""}>
                <button type="button" onClick={() => setSchritt(schritt === i ? null : i)} aria-expanded={schritt === i}><i>{i + 1}</i><b>{s.titel}</b></button>
                {schritt === i && <div className="r-kundenakte-leitfaden-text">{s.text && <p>{s.text}</p>}{s.satz && <q>{s.satz}</q>}</div>}
              </li>
            ))}
          </ol>
          <div className="r-kundenakte-leitfaden-einwaende">
            <small>Einwände – was du sagst, wenn …</small>
            {v.einwaende.map((e) => <details key={e.frage}><summary>{e.frage}</summary><p>{e.antwort}</p></details>)}
          </div>
        </div>
      )}
    </aside>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Der 3D-Kundenstrom – Glas-Karten auf einer perspektivischen Bahn
// ═══════════════════════════════════════════════════════════════════════════
const FENSTER = 18; // Karten je Seite im DOM (max. ~37)
// E-050: exportiert — der Strom ist in den Bestand-Raum umgezogen (bestand.tsx,
// Ansicht „Strom“); hier bleibt nur der Baustein, keine Nutzung mehr.
export function Strom({ liste, aktiv, setAktiv, erledigt, onAkte, flach, ruhig, laedt }: {
  liste: Kunde[]; aktiv: number; setAktiv: (f: (a: number) => number) => void; erledigt: Set<number>; onAkte: (id: number) => void; flach: boolean; ruhig: boolean; laedt: boolean;
}) {
  const [maus, setMaus] = useState({ x: 0, y: 0 });
  const buehne = useRef<HTMLDivElement | null>(null);
  const flachRef = useRef<HTMLDivElement | null>(null);
  const touch = useRef<{ x: number; t: number } | null>(null);
  const radGesperrt = useRef(0);
  const vor = () => setAktiv((a) => Math.min(liste.length - 1, a + 1));
  const zurueck = () => setAktiv((a) => Math.max(0, a - 1));

  // Handy: die aktive Karte in die Mitte rollen.
  useEffect(() => {
    if (!flach || !flachRef.current) return;
    const el = flachRef.current.querySelector<HTMLElement>(`[data-i="${aktiv}"]`);
    el?.scrollIntoView({ behavior: ruhig ? "auto" : "smooth", inline: "center", block: "nearest" });
  }, [aktiv, flach, ruhig]);

  const bewegen = (e: React.MouseEvent) => {
    if (ruhig || !buehne.current) return;
    const r = buehne.current.getBoundingClientRect();
    setMaus({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
  };
  const rad = (e: React.WheelEvent) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
    if (!d || Date.now() < radGesperrt.current) return;
    radGesperrt.current = Date.now() + 260;
    if (d > 0) vor(); else zurueck();
  };
  const touchStart = (e: React.TouchEvent) => { touch.current = { x: e.touches[0].clientX, t: Date.now() }; };
  const touchEnd = (e: React.TouchEvent) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    if (Math.abs(dx) > 40 && Date.now() - touch.current.t < 600) { if (dx < 0) vor(); else zurueck(); }
    touch.current = null;
  };

  const karte = (k: Kunde, i: number) => {
    const s = stufeVon(k); const h = hitzeVon(k); const fertig = erledigt.has(k.personId);
    const preis = paketPreis(k);
    const faellig = rueckrufFaellig(k);
    return (
      <button type="button" key={k.personId} data-i={i} data-fi-kunde={k.personId}
              className={`pi-sk${i === aktiv ? " an" : ""}${fertig ? " erledigt" : ""}`}
              style={{ ["--hitze" as string]: faellig ? "#f87171" : STUFE[s].farbe, ["--glut" as string]: String(fertig ? 0.05 : h), ...(flach ? {} : stil3d(i - aktiv, h)) }}
              onClick={() => { if (flach || i === aktiv) onAkte(k.personId); else setAktiv(() => i); }}
              title={i === aktiv || flach ? "Akte öffnen" : "nach vorn holen"}>
        <span className="pi-sk-kopf"><i className="pi-glut" /><small>{faellig ? "Rückruf fällig" : STUFE[s].kurz}</small>{fertig && <em><Check size={11} strokeWidth={2.5} /> gebucht</em>}</span>
        <b>{k.name}</b>
        <span className="pi-sk-paket">{s === "rate" ? `Rate${k.rateNr ? ` ${k.rateNr}` : ""}${(k.rateAnzahl ?? 1) > 1 ? ` · ${k.rateAnzahl} offen` : ""} · zurückholen` : `${(k.buchungen ?? []).find((b) => !b.erledigt && b.art === "paket")?.bezeichnung || k.produkt || "kein Paket"}${preis ? ` · ${eur(preis)}` : ""}`}</span>
        <span className="pi-sk-fuss">{s === "rate" ? `${k.rateCents ? eur(k.rateCents) : "Rate"} überfällig${k.rateFaelligAm ? ` seit ${dtag(k.rateFaelligAm)}` : ""}` : k.termin ? `${terminText(k.termin.beginn)} · ${k.termin.art}` : k.rueckrufAm ? `Rückruf ${terminText(k.rueckrufAm)}` : relativ(k.zusagedatum) ? `Zusage ${relativ(k.zusagedatum)!.text}` : wartezeit(k.letzterKontakt)}{kurzFenster(k.erreichbarkeit) ? ` · ${kurzFenster(k.erreichbarkeit)}` : ""}</span>
      </button>
    );
  };

  const [sichtbar, setSichtbar] = useState(120);
  if (laedt) return <section className="pi-strom-rahmen"><div className="pi-laedt">Lade den Kundenstrom …</div></section>;
  if (liste.length === 0) return null;

  if (flach) {
    // ══════════════════════════════════════════════════════════════════════
    // GESTAFFELT ZEICHNEN (25.08.2026, Florentine Punkt 3)
    //
    // „Alles lädt sehr langsam / Plattform hängt." GEMESSEN: Der Server
    // antwortet in ~0,5 s — aber bei 1.285 Kunden kommen bis zu 500 Karten
    // (1 MB) und wurden ALLE AUF EINMAL in den Baum gezeichnet. Das Zeichnen
    // blockiert den Browser sekundenlang; genau das fühlt sich wie „hängen"
    // an. Jetzt stehen die ersten 120 sofort, der Rest kommt auf Knopfdruck.
    // Die Daten sind vollständig da — nur der Bildaufbau ist gestaffelt.
    // ══════════════════════════════════════════════════════════════════════
    return (
      <section className="pi-strom-rahmen">
        <div className="pi-strom-kopf"><b>Dein Kundenstrom</b><small>{liste.length} Kunden · antippen für die Akte</small></div>
        <div className="pi-strom-flach" ref={flachRef}>{liste.slice(0, sichtbar).map((k, i) => karte(k, i))}</div>
        {liste.length > sichtbar && (
          <button type="button" className="pi-knopf still" style={{ margin: "10px auto 0", display: "block" }}
                  onClick={() => setSichtbar((v) => v + 200)}>
            {liste.length - sichtbar} weitere anzeigen
          </button>
        )}
      </section>
    );
  }
  const von = Math.max(0, aktiv - FENSTER), bis = Math.min(liste.length, aktiv + FENSTER + 1);
  return (
    <section className="pi-strom-rahmen" onWheel={rad} onTouchStart={touchStart} onTouchEnd={touchEnd}>
      <div className="pi-strom-kopf">
        <b>Dein Kundenstrom</b><small>{liste.length} Kunden · heiße vorn · Pfeile, Tasten oder Wischen · Klick auf die vordere Karte öffnet die Akte</small>
        <span className="pi-strom-pfeile">
          <button type="button" className="pi-lade-zu" onClick={zurueck} disabled={aktiv <= 0} aria-label="zurück"><ChevronLeft size={18} /></button>
          <button type="button" className="pi-lade-zu" onClick={vor} disabled={aktiv >= liste.length - 1} aria-label="weiter"><ChevronRight size={18} /></button>
        </span>
      </div>
      <div className="pi-strom" ref={buehne} onMouseMove={bewegen} onMouseLeave={() => setMaus({ x: 0, y: 0 })}>
        <div className="pi-strom-buehne" style={ruhig ? undefined : { transform: `rotateX(${(-maus.y * 2.5).toFixed(2)}deg) rotateY(${(maus.x * 5).toFixed(2)}deg)` }}>
          <div className="pi-strom-boden" aria-hidden="true" />
          {liste.slice(von, bis).map((k, j) => karte(k, von + j))}
        </div>
      </div>
    </section>
  );
}
/** Lage einer Karte relativ zur vorderen: vorn groß, nach hinten rechts in die Tiefe, Vergangenes links heraus. */
function stil3d(d: number, hitze: number): React.CSSProperties {
  const ad = Math.abs(d);
  if (d === 0) return { transform: `translate(-50%,-50%) translateZ(60px) scale(${1 + hitze * 0.06})`, zIndex: 200, opacity: 1 };
  if (d > 0) {
    const x = 150 + d * 165, y = -d * 14, z = -90 - d * 150, s = Math.max(0.5, 0.92 - d * 0.07);
    return { transform: `translate(-50%,-50%) translate3d(${x}px, ${y}px, ${z}px) rotateY(-26deg) scale(${s})`, zIndex: 200 - d, opacity: Math.max(0, 1 - d * 0.09) };
  }
  const x = -170 - ad * 120, z = -120 - ad * 160, s = Math.max(0.45, 0.8 - ad * 0.1);
  return { transform: `translate(-50%,-50%) translate3d(${x}px, ${ad * 10}px, ${z}px) rotateY(34deg) scale(${s})`, zIndex: 200 - ad, opacity: Math.max(0, 0.7 - ad * 0.14) };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE AKTE — HIGH-END-NEUBAU (Justin 23.08.: „darin wird gearbeitet, also
// wirklich PERFEKT, immer erklärend, gut formatiert, clean, genügend Platz“).
//
// VORHER: eine lange Block-Spalte mit hellen Alt-Einlagen (.pi-hell mit
// ErgebnisWahl/ProduktDialog) — der Stilbruch, den Justin gemeldet hat.
// NACHHER: durchgängig dunkles Glas im Office-Stil, großzügige Sektionen mit
// Erklärzeile unter jeder Überschrift, Reiter:
//   Überblick · Zahlungen & Raten · Gespräche · E-Mails · Dokumente ·
//   Aktivität · Daten
// Dunkel NACHGEBAUT (dieselben Endpunkte): Ergebniswahl (ErgebnisWahlDunkel,
// shared/fiaon-kontakt-ergebnis-liste), Produktwechsel (ProduktDunkel,
// GET /agent/katalog + POST /agent/customers/:ref/produkt).
// HELLE RESTE (Vorschau-Pflicht, bewusst nicht nachgebaut): SendeMenue und
// Gesprächsblatt (eigene Overlays) sowie RechnungBestaetigung (Modal mit
// Rechnungs-Vorschau) — sie öffnen ÜBER der Lade, nicht darin.
// E-045: Reiter „Zahlungen & Raten“ trägt die überfälligen Raten mit den zwei
// Ausgängen (Erinnerung senden · Ergebnis buchen) über die Collections-
// Endpunkte /inkasso/rate/:id/erinnerung und /inkasso/rate/:id/ergebnis.
// Alle bisherigen Funktionen bleiben erreichbar.
// ═══════════════════════════════════════════════════════════════════════════
/** Eine Sektion der Akte: Überschrift, Erklärzeile (Justin: „immer erklärend“), Inhalt.
 *  Auf Modulebene, nicht im Renderer — sonst remountet jede Eingabe (Fokusverlust). */
// ═══════════════════════════════════════════════════════════════════════════
// DER SPRACHVERMERK (02.09.2026)
//
// Daniel am 02.09.: „Was machen wir mit Kunden die kein Deutsch oder Englisch
// können — hat eine bulgarische Nummer, lebt aber wohl in Deutschland."
//
// Bisher stand das nirgends. Der Nächste rief an, stieß auf dieselbe Barriere
// und legte wieder auf. Jetzt trägt es der ein, der es erfahren hat.
//
// Bewusst NICHT aus Vorwahl oder Staatsangehörigkeit abgeleitet: Nachgemessen
// hätte die Staatsangehörigkeit zwei von drei belegten Fällen falsch
// eingeordnet (Österreicher mit +43-Nummer). Nur wer gesprochen hat, weiß es.
// ═══════════════════════════════════════════════════════════════════════════
const SPRACHEN: { code: string; name: string }[] = [
  { code: "", name: "— kein Vermerk —" },
  { code: "de", name: "Deutsch" }, { code: "en", name: "Englisch" },
  { code: "tr", name: "Türkisch" }, { code: "bg", name: "Bulgarisch" },
  { code: "ro", name: "Rumänisch" }, { code: "pl", name: "Polnisch" },
  { code: "hr", name: "Kroatisch" }, { code: "sr", name: "Serbisch" },
  { code: "ru", name: "Russisch" }, { code: "uk", name: "Ukrainisch" },
  { code: "it", name: "Italienisch" }, { code: "es", name: "Spanisch" },
  { code: "fr", name: "Französisch" }, { code: "hu", name: "Ungarisch" },
  { code: "ar", name: "Arabisch" }, { code: "sq", name: "Albanisch" },
];

function Sprachvermerk({ personId }: { personId: number | null }) {
  const [sprache, setSprache] = useState("");
  const [notiz, setNotiz] = useState("");
  const [stand, setStand] = useState<{ am: string | null; von: string | null } | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState<string | null>(null);
  const [offen, setOffen] = useState(false);

  useEffect(() => {
    if (!personId) return;
    api(`/agent/person/${personId}/sprache`).then((r) => {
      if (!r.ok) return;
      setSprache(String(r.json.sprache || ""));
      setNotiz(String(r.json.notiz || ""));
      setStand({ am: r.json.gesetztAm ?? null, von: r.json.gesetztVon ?? null });
    });
  }, [personId]);

  if (!personId) return null;
  const gesetzt = !!sprache || !!notiz;
  const name = SPRACHEN.find((s) => s.code === sprache)?.name;

  const sichern = async () => {
    setLaeuft(true); setMeldung(null);
    const r = await api(`/agent/person/${personId}/sprache`, { method: "POST", body: JSON.stringify({ sprache, notiz }) });
    setLaeuft(false);
    setMeldung(r.ok ? (r.json.meldung || "Vermerkt.") : (r.json?.error || "Das hat nicht geklappt."));
    if (r.ok) setOffen(false);
  };

  return (
    <Sek
      titel="Sprache"
      erklaer="Wenn am Telefon die Sprache das Problem war, trag es hier ein. Der Nächste sieht es, bevor er wählt — und der Mail-Agent antwortet in dieser Sprache."
      kopfRechts={<button type="button" className="pi-knopf klein still" onClick={() => setOffen((o) => !o)}>{offen ? "Zu" : gesetzt ? "Ändern" : "Eintragen"}</button>}
    >
      {gesetzt && !offen && (
        <p className="pi-sek-satz">
          <b className="r-kundenakte-sprache" style={{ color: "#fde68a" }}>{name || sprache.toUpperCase() || "Vermerk"}</b>
          {notiz ? ` — ${notiz}` : ""}
          {stand?.von ? <span className="leise"> (eingetragen von {stand.von})</span> : null}
        </p>
      )}
      {!gesetzt && !offen && (
        <p className="pi-sek-satz leise">Kein Vermerk. Solange hier nichts steht, gehen wir von Deutsch aus.</p>
      )}
      {offen && (
        <div className="r-kundenakte-form" style={{ display: "grid", gap: 10, marginTop: 6 }}>
          <label className="r-kundenakte-feld" style={{ display: "grid", gap: 4, fontSize: 13 }}>
            <span className="leise">Welche Sprache spricht dieser Mensch?</span>
            <select value={sprache} onChange={(e) => setSprache(e.target.value)} className="pi-eingabe">
              {SPRACHEN.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
            </select>
          </label>
          <label className="r-kundenakte-feld" style={{ display: "grid", gap: 4, fontSize: 13 }}>
            <span className="leise">Was sollte der Nächste wissen? (freiwillig)</span>
            <input
              className="pi-eingabe" value={notiz} maxLength={400}
              placeholder="z. B. versteht mündlich, aber nicht schriftlich — Tochter übersetzt, bitte abends anrufen"
              onChange={(e) => setNotiz(e.target.value)}
            />
          </label>
          <div className="pi-reihe" style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button type="button" className="pi-knopf klein" disabled={laeuft} onClick={() => void sichern()}>
              {laeuft ? "Einen Moment …" : "Vermerken"}
            </button>
            <span className="leise r-kundenakte-klein" style={{ fontSize: 12 }}>
              Bitte keinen Dolmetscher anbieten — das dürfen wir nicht zusagen.
            </span>
          </div>
        </div>
      )}
      {meldung && <p className="pi-sek-satz r-kundenakte-ort-meldung" role="status" style={{ marginTop: 8 }}>{meldung}</p>}
    </Sek>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// BETREUER WECHSELN — nur für die Leitung (04.09.2026)
//
// Florentine: „Im Management sollte ich Kunden selbstständig Mitarbeitern
// zuweisen bzw. verschieben können." Die Route gab es seit dem Vormittag;
// der Knopf fehlte — eine Route ohne Knopf ist für Florentine nicht erledigt.
// Der Block zeigt sich nur, wenn der Server sagt: darfVerschieben.
// ═══════════════════════════════════════════════════════════════════════════
/** Die Leitung entscheidet (04.09.2026, E-120): ein Modul, das weiß, ob der Angemeldete verschieben darf — einmal geladen. */
let leitungLadung: Promise<{ darf: boolean; kollegen: { id: number; name: string; rolle: string }[] }> | null = null;
function leitungsRechte() {
  if (!leitungLadung) {
    leitungLadung = api("/agent/kunden/kollegen").then((r) => ({ darf: !!r.ok && !!r.json?.darfVerschieben, kollegen: (r.ok && r.json?.kollegen) || [] }))
      .catch(() => ({ darf: false, kollegen: [] }));
  }
  return leitungLadung;
}

/**
 * Kopfzeile der Leitung — in jedem Reiter: wer betreut, Betreuer ändern, Portal ansehen.
 * Für Mitarbeiter ohne Leitungsrecht bleibt sie unsichtbar.
 */
function LeitungsZeile({ k, melden, onFrisch, faltbar = false }: { faltbar?: boolean; k: Kunde; melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void; onFrisch: () => void }) {
  const [rechte, setRechte] = useState<{ darf: boolean; kollegen: { id: number; name: string; rolle: string }[] } | null>(null);
  const [wahl, setWahl] = useState("");
  const [busy, setBusy] = useState(false);
  // E-567: VORHER fragte ein Systemfenster (window.prompt) nach dem Grund — NACHHER ein Office-Dialog mit Feld und Fehler am Feld.
  const [grundFrage, setGrundFrage] = useState(false);
  // E-607: am Handy steht im Cockpit nur „Leitung · Betreuer“ — ein Tipp klappt die Wege auf (am Rechner immer offen).
  const [auf, setAuf] = useState(false);
  const [grundFehler, setGrundFehler] = useState<string | null>(null);
  useEffect(() => { let an = true; void leitungsRechte().then((r) => { if (an) setRechte(r); }); return () => { an = false; }; }, []);
  if (!rechte?.darf) return null;
  const ziel = rechte.kollegen.find((x) => String(x.id) === wahl);
  const verschieben = async () => {
    if (!ziel) return;
    setGrundFehler(null); setGrundFrage(true);
  };
  const verschiebenMitGrund = async (grund: string) => {
    if (!ziel) return;
    if (grund.trim().length < 5) { setGrundFehler("Ein Satz reicht — er steht im Verlauf des Kunden."); melden("schlecht", "Grund zu kurz", "Ein Satz reicht — er steht im Verlauf des Kunden."); return; }
    setBusy(true);
    const r = await api(`/agent/kunden/${k.personId}/betreuer`, { method: "POST", body: JSON.stringify({ agentId: ziel.id, grund: grund.trim() }) });
    setBusy(false);
    if (!r.ok) { setGrundFehler(r.json?.error || "Der Server hat abgelehnt."); melden("schlecht", "Nicht verschoben", r.json?.error || "Der Server hat abgelehnt."); return; }
    setGrundFrage(false);
    melden("gut", "Betreuer geändert", `${k.name} ist jetzt bei ${ziel.name}.`);
    setWahl(""); onFrisch();
  };
  const portal = async () => {
    setBusy(true);
    const r = await api(`/agent/vertrieb/person/${k.personId}/ansicht`, { method: "POST", body: JSON.stringify({}) });
    setBusy(false);
    if (!r.ok) { melden("schlecht", "Ansicht nicht möglich", r.json?.error || "Vielleicht hat dieser Mensch noch keine Paket-Bestellung."); return; }
    window.open("/als-kunde", "_blank", "noopener,noreferrer");
  };
  return (
    <div className={`pi-leitung${faltbar ? ` r-kundenakte-ck-leitung${auf ? " auf" : ""}` : ""}`} role="group" aria-label="Für die Leitung">
      <span className="r-kundenakte-leitung-auge" aria-hidden="true">Leitung</span>
      <span className="pi-leitung-wer">Betreuer: <b>{k.betreuer || "niemand"}</b></span>
      {faltbar && <button type="button" className="r-kundenakte-ck-falten" aria-expanded={auf} onClick={() => setAuf((v) => !v)}>{auf ? "weniger" : "ändern …"}</button>}
      <select className="pi-leitung-wahl" value={wahl} onChange={(e) => setWahl(e.target.value)} aria-label="Neuer Betreuer" disabled={busy}>
        <option value="">Betreuer ändern …</option>
        {rechte.kollegen.filter((x) => x.id !== k.betreuerId).map((x) => <option key={x.id} value={x.id}>{x.name} — {x.rolle}</option>)}
      </select>
      {wahl && <button type="button" className="pi-knopf klein" disabled={busy} onClick={() => void verschieben()}>{busy ? "…" : "Verschieben"}</button>}
      <button type="button" className="pi-knopf klein still" disabled={busy} onClick={() => void portal()} title="Nur-Lese-Ansicht, 30 Minuten, steht im Verlauf">Portal ansehen</button>
      <DublettenKnopf k={k} melden={melden} onFrisch={onFrisch} />
      <GrundDialog offen={grundFrage} titel={ziel ? `${k.name} zu ${ziel.name} verschieben?` : "Betreuer ändern?"}
        text="Der Kunde wechselt sofort den Betreuer. Schreib in einem Satz, warum."
        feld="Warum?" platzhalter="z. B. Geschäftskunde — gehört ins Global-Team" mindest={5} pflicht ja="Jetzt verschieben"
        laeuft={busy} fehler={grundFehler} onJa={(g) => void verschiebenMitGrund(g)} onNein={() => { setGrundFrage(false); setGrundFehler(null); }} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DUBLETTEN ZUSAMMENFÜHREN — AUS DER AKTE HERAUS (23.09.2026, E-212)
//
// Justin: „Wenn man in einer Kundenakte ist, dann muss man einen Knopf haben
// mit ‚Dubletten zusammenfügen‘, wo man in der GESAMTEN Datenbank nach dem
// eingegebenen Namen suchen kann und die Person dann mit der ausgewählten
// ersetzen kann." Florentine findet Paare, die die automatische Erkennung
// nicht findet: Heirat, andere Schreibweise, Tippfehler in beiden Akten.
//
// Zwei Entscheidungen, mehr nicht: WEN und WELCHE BLEIBT. Die zweite ist die
// wichtige — deshalb steht sie als Frage da und nicht als Häkchen. Der
// Vorschlag richtet sich danach, wo Geld liegt: Eine Akte mit bezahlter
// Bestellung bleibt, sonst die mit mehr Bestellungen.
//
// Zusammengeführt wird über denselben Weg wie im Management
// (POST /agent/vertrieb/dubletten/zusammenfuehren): Der Gewinner behält seine
// Werte, Lücken werden aus der anderen Akte gefüllt, alles Übrige bleibt als
// Alias erhalten. Es geht nichts verloren, und es steht im Protokoll.
// ═══════════════════════════════════════════════════════════════════════════
interface DublettenTreffer {
  id: number; personRef: string; name: string; email: string | null; telefon: string | null;
  geburtsdatum: string | null; ort: string | null; betreuer: string | null;
  /** E-IT-E: „Name", „Name (gesperrt)" oder „ohne Betreuer" — dieselbe Regel wie der Merge. */
  betreuerAnzeige?: string;
  stufe: number; bestellungen: number; bezahlt: boolean; angelegt: string;
}

/** Die Betreuer-Lage eines Paares, wie GET …/dubletten/paar/:a/:b sie liefert (shared/fiaon-betreuer-lage.ts). */
interface PaarBetreuerLage {
  fall: string; wahlNoetig: boolean; agentId: number | null; agentName: string | null;
  quelle: string; text: string; hinweise: string[];
}

function DublettenKnopf({ k, melden, onFrisch }: { k: Kunde; melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void; onFrisch: () => void }) {
  const [offen, setOffen] = useState(false);
  const [suche, setSuche] = useState("");
  const [treffer, setTreffer] = useState<DublettenTreffer[] | null>(null);
  const [laedt, setLaedt] = useState(false);
  const [wahl, setWahl] = useState<DublettenTreffer | null>(null);
  const [bleibt, setBleibt] = useState<"diese" | "gefundene">("diese");
  const [busy, setBusy] = useState(false);
  // ── WER BETREUT DANACH? (E-IT-E, 08.10.2026) ─────────────────────────────
  // Hier fehlte die Betreuer-Wahl ganz: Der Dialog schickte nur Gewinner und
  // Verlierer, und der Server lehnte jede Pool-Person gegen einen betreuten
  // Kunden ab („Agent 0"). Jetzt holt der Dialog die Lage vom Server (dieselbe
  // Regel wie der Merge) und fragt NUR, wenn zwei aktive Betreuer da sind.
  const [paar, setPaar] = useState<any | null>(null);
  const [paarFehler, setPaarFehler] = useState<string | null>(null);
  /** Personen-Nummer der Seite, deren Betreuer weitermacht (nur bei zwei aktiven). */
  const [betreuerVon, setBetreuerVon] = useState<number | null>(null);

  // Beim Öffnen gleich mit dem Namen suchen — das ist der Normalfall.
  useEffect(() => {
    if (!offen) return;
    const start = (k.name || "").trim();
    setSuche(start);
    setWahl(null); setTreffer(null);
  }, [offen, k.name]);

  useEffect(() => {
    if (!offen) return;
    const q = suche.trim();
    if (q.length < 2) { setTreffer(null); return; }
    let an = true;
    const t = window.setTimeout(async () => {
      setLaedt(true);
      const r = await api(`/agent/vertrieb/dubletten/suche?q=${encodeURIComponent(q)}&ausser=${k.personId}`);
      if (!an) return;
      setLaedt(false);
      setTreffer(r.ok ? (r.json.treffer ?? []) : []);
    }, 300);
    return () => { an = false; window.clearTimeout(t); };
  }, [offen, suche, k.personId]);

  const waehlen = (t: DublettenTreffer) => {
    setWahl(t);
    // Vorschlag: Wo Geld liegt, bleibt die Akte.
    setBleibt(t.bezahlt && !(k as any).bezahlt ? "gefundene" : "diese");
  };

  // Die Gegenüberstellung samt Betreuer-Lage für beide möglichen Gewinner.
  const paarLaden = async (andere: number) => {
    setPaar(null); setPaarFehler(null); setBetreuerVon(null);
    const r = await api(`/agent/vertrieb/dubletten/paar/${k.personId}/${andere}`).catch(() => null);
    if (r?.ok) setPaar(r.json);
    else setPaarFehler(r?.json?.error || "Wer danach betreut, ließ sich nicht laden — der Server entscheidet beim Zusammenführen.");
  };
  useEffect(() => {
    if (!wahl) { setPaar(null); setPaarFehler(null); setBetreuerVon(null); return; }
    void paarLaden(wahl.id);
  }, [wahl?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Die Lage für den gerade gewählten Gewinner („diese" = linke Seite des Paares). */
  const lage: PaarBetreuerLage | null = paar?.betreuerLage
    ? (bleibt === "diese" ? paar.betreuerLage.wennLinksBleibt : paar.betreuerLage.wennRechtsBleibt)
    : null;

  // E-567: VORHER fragte ein Systemfenster (window.confirm) — NACHHER ein zweiter Schritt im Dialog selbst: dieselben
  // Sätze, „Ja, zusammenführen“ und „Zurück“. Der Fehler steht im Dialog, nicht nur ganz oben in der Akte.
  const [pruefen, setPruefen] = useState(false);
  const [dubFehler, setDubFehler] = useState<string | null>(null);
  const knopfRef = useRef<HTMLButtonElement | null>(null);
  const neu = useNeuesOffice(knopfRef);
  useEffect(() => { setPruefen(false); setDubFehler(null); }, [wahl?.id, bleibt, betreuerVon, offen]);
  const gewinnerId = wahl ? (bleibt === "diese" ? k.personId : wahl.id) : null;
  const verliererId = wahl ? (bleibt === "diese" ? wahl.id : k.personId) : null;
  const bleibtName = wahl ? (bleibt === "diese" ? k.name : wahl.name) : "";
  const gehtName = wahl ? (bleibt === "diese" ? wahl.name : k.name) : "";
  const betreuungSatz = lage?.wahlNoetig && betreuerVon != null
    ? `Betreuung: ${(betreuerVon === k.personId ? paar?.links : paar?.rechts)?.betreuerAnzeige ?? "gewählt"} (ausdrücklich gewählt)`
    : lage ? `Betreuung: ${lage.text}` : "";

  const zusammenfuehren = async () => {
    if (!wahl || gewinnerId == null || verliererId == null) return;
    if (lage?.wahlNoetig && betreuerVon == null) return;
    const betreuer = lage?.wahlNoetig && betreuerVon != null
      ? (betreuerVon === gewinnerId ? "gewinner" : "verlierer")
      : undefined;
    setBusy(true); setDubFehler(null);
    const r = await api("/agent/vertrieb/dubletten/zusammenfuehren", { method: "POST", body: JSON.stringify({ gewinnerId, verliererId, ...(betreuer ? { betreuer } : {}) }) });
    setBusy(false);
    // Wettlauf: Hat inzwischen jemand einen zweiten Betreuer eingetragen, fragt
    // der Dialog jetzt — statt nur „abgelehnt" zu melden.
    if (!r.ok && r.json?.code === "betreuer_entscheidung_fehlt") {
      setPruefen(false);
      await paarLaden(wahl.id);
      melden("info", "Bitte wählen, wer betreut", r.json?.error || "Beide Akten haben einen aktiven Betreuer.");
      return;
    }
    if (!r.ok) { setDubFehler(r.json?.error || "Der Server hat abgelehnt — es wurde nichts geändert."); melden("schlecht", "Nicht zusammengeführt", r.json?.error || "Der Server hat abgelehnt — es wurde nichts geändert."); return; }
    melden("gut", "Zusammengeführt", `„${gehtName}" ist jetzt Teil von „${bleibtName}".`);
    setOffen(false); setWahl(null); onFrisch();
  };

  const inhalt = (
    <>
            <input className="pi-dub-feld" value={suche} onChange={(e) => setSuche(e.target.value)} aria-label="Suchbegriff für die andere Akte"
                   placeholder="Name, E-Mail, Nummer oder Kennung" autoFocus spellCheck={false} />

            {laedt && <p className="pi-dub-still">Sucht …</p>}
            {!laedt && treffer !== null && treffer.length === 0 && <p className="pi-dub-still">Nichts gefunden. Andere Schreibweise oder nur den Nachnamen probieren.</p>}

            {!laedt && treffer !== null && treffer.length > 0 && (
              <ul className="pi-dub-liste">
                {treffer.map((t) => (
                  <li key={t.id}>
                    <button type="button" className={`pi-dub-zeile${wahl?.id === t.id ? " gewaehlt" : ""}`} onClick={() => waehlen(t)}>
                      <span className="pi-dub-name">{t.name}{t.bezahlt && <em className="pi-dub-marke">bezahlt</em>}</span>
                      <span className="pi-dub-sub">
                        {[t.email, t.telefon, t.ort, t.geburtsdatum ? geburtsdatumAnzeige(t.geburtsdatum) : null].filter(Boolean).join(" · ") || t.personRef}
                      </span>
                      <span className="pi-dub-sub leise">
                        {t.bestellungen === 1 ? "1 Bestellung" : `${t.bestellungen} Bestellungen`}
                        {` · ${t.betreuerAnzeige ?? (t.betreuer || "ohne Betreuer")}`} · {t.personRef}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {wahl && (
              <div className="pi-dub-fuss">
                <p className="pi-dub-frage">Welche Akte bleibt?</p>
                <div className="pi-dub-wahl">
                  <button type="button" className={bleibt === "diese" ? "an" : ""} onClick={() => setBleibt("diese")}>
                    <b>{k.name}</b><span>diese Akte</span>
                  </button>
                  <button type="button" className={bleibt === "gefundene" ? "an" : ""} onClick={() => setBleibt("gefundene")}>
                    <b>{wahl.name}</b><span>{wahl.personRef}</span>
                  </button>
                </div>
                <p className="pi-dub-still">
                  Die andere Akte geht darin auf: Bestellungen, Verlauf und Unterlagen wandern mit, abweichende Angaben bleiben als frühere Werte erhalten.
                </p>
                {/* E-IT-E: Wer betreut danach — vor dem Klick sichtbar. */}
                {!paar && !paarFehler && <p className="pi-dub-still" data-testid="dub-betreuer-laedt">Prüft, wer danach betreut …</p>}
                {paarFehler && <p className="pi-dub-still" data-testid="dub-betreuer-fehler">{paarFehler}</p>}
                {lage && !lage.wahlNoetig && (
                  <p className="pi-dub-still" data-testid="dub-betreuer-lage">
                    <b>Betreuung:</b> {lage.text}
                    {lage.hinweise.map((h, i) => <span key={i}><br />{h}</span>)}
                  </p>
                )}
                {lage?.wahlNoetig && paar && (
                  <div data-testid="dub-betreuer-wahl">
                    <p className="pi-dub-frage">Wer betreut künftig?</p>
                    <p className="pi-dub-still">Beide Akten haben einen aktiven Betreuer. Das ist eine Geldfrage: Ein Mandat bleibt nur auf der gewählten Seite — die Wahl steht im Protokoll.</p>
                    <div className="pi-dub-wahl">
                      {[paar.links, paar.rechts].map((seite: any) => (
                        <button key={seite.id} type="button" className={betreuerVon === seite.id ? "an" : ""} onClick={() => setBetreuerVon(seite.id)}>
                          <b>{seite.betreuerAnzeige}</b><span>{seite.id === k.personId ? "Betreuer dieser Akte" : `Betreuer von ${seite.name}`}{seite.mandatSeit ? ` · Mandat seit ${dtag(seite.mandatSeit)}` : ""}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {!pruefen ? (
                  <button type="button" className="pi-knopf gross" disabled={busy || (!!lage?.wahlNoetig && betreuerVon == null)} onClick={() => setPruefen(true)}>
                    Jetzt zusammenführen
                  </button>
                ) : (
                  <div className="pi-dub-pruefen r-kundenakte-dub-pruefen" role="group" aria-label="Zusammenführen bestätigen">
                    <p className="pi-dub-frage">Wirklich zusammenführen?</p>
                    <p className="pi-dub-still">„{gehtName}“ ({verliererId}) geht in „{bleibtName}“ ({gewinnerId}) auf.{betreuungSatz ? ` ${betreuungSatz}.` : ""}</p>
                    <p className="pi-dub-still">Bestellungen, Verlauf und Unterlagen wandern mit. Das lässt sich nicht mit einem Klick rückgängig machen.</p>
                    <div className="pi-reihe">
                      <button type="button" className="pi-knopf gross" disabled={busy} onClick={() => void zusammenfuehren()}>
                        {busy ? "Führt zusammen …" : "Ja, zusammenführen"}
                      </button>
                      <button type="button" className="pi-knopf still" disabled={busy} onClick={() => setPruefen(false)}>Zurück</button>
                    </div>
                  </div>
                )}
                {lage?.wahlNoetig && betreuerVon == null && (
                  <p className="pi-dub-still">Erst oben wählen, wer den Kunden künftig betreut.</p>
                )}
                {dubFehler && <p className="pi-dub-still r-kundenakte-dub-fehler on-fehlertext" role="alert">{dubFehler}</p>}
              </div>
            )}
    </>
  );

  return (
    <>
      <button ref={knopfRef} type="button" className="pi-knopf klein still" onClick={() => setOffen(true)} title="Zwei Akten desselben Menschen zu einer machen">Dubletten zusammenführen</button>
      {/* E-567: im neuen Office der Office-Dialog (am body, Esc, Fokus) — im Chefbüro bleibt das bisherige Fenster. */}
      {neu ? (
        <Dialog offen={offen} breit titel="Dubletten zusammenführen" zu={() => { if (!busy) setOffen(false); }}
          unter={<>Diese Akte: <b className="r-kundenakte-name">{k.name}</b>. Suche in der gesamten Datenbank — Name, E-Mail, Nummer oder Kennung.</>}>
          <div className="pi-dub r-kundenakte-dub">{inhalt}</div>
        </Dialog>
      ) : offen && (
        <div className="pi-dub-hintergrund" role="dialog" aria-modal="true" aria-label="Dubletten zusammenführen" onClick={(e) => { if (e.target === e.currentTarget) setOffen(false); }}>
          <div className="pi-dub">
            <header className="pi-dub-kopf">
              <div>
                <h3>Dubletten zusammenführen</h3>
                <p>Diese Akte: <b>{k.name}</b>. Suche in der gesamten Datenbank — Name, E-Mail, Nummer oder Kennung.</p>
              </div>
              <button type="button" className="pi-dub-zu" onClick={() => setOffen(false)} aria-label="Schließen">×</button>
            </header>
            {inhalt}
          </div>
        </div>
      )}
    </>
  );
}

function Betreuer({ personId, aktuell, onFertig }: { personId: number | null; aktuell: string | null; onFertig?: () => void }) {
  const [darf, setDarf] = useState(false);
  const [kollegen, setKollegen] = useState<{ id: number; name: string; rolle: string }[]>([]);
  const [ziel, setZiel] = useState("");
  const [grund, setGrund] = useState("");
  const [offen, setOffen] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState<string | null>(null);

  useEffect(() => {
    if (!personId) return;
    api("/agent/kunden/kollegen").then((r) => {
      if (!r.ok) return;
      setDarf(!!r.json.darfVerschieben);
      setKollegen(r.json.kollegen ?? []);
    });
  }, [personId]);

  if (!personId || !darf) return null;

  const verschieben = async () => {
    setLaeuft(true); setMeldung(null);
    const r = await api(`/agent/kunden/${personId}/betreuer`, {
      method: "POST", body: JSON.stringify({ agentId: Number(ziel), grund }),
    });
    setLaeuft(false);
    setMeldung(r.ok ? (r.json.meldung || "Verschoben.") : (r.json?.error || "Das hat nicht geklappt."));
    if (r.ok) { setOffen(false); setGrund(""); setZiel(""); onFertig?.(); }
  };

  return (
    <Sek
      titel="Betreuer"
      erklaer={`Zuständig ist ${aktuell || "niemand"}. Als Leitung kannst du den Kunden einem Kollegen geben — mit einem Satz, warum.`}
      kopfRechts={<button type="button" className="pi-knopf klein still" onClick={() => setOffen((o) => !o)}>{offen ? "Zu" : "Verschieben"}</button>}
    >
      {offen && (
        <div className="r-kundenakte-form" style={{ display: "grid", gap: 10, marginTop: 6 }}>
          <label className="r-kundenakte-feld" style={{ display: "grid", gap: 4, fontSize: 13 }}>
            <span className="leise">Zu wem?</span>
            <select value={ziel} onChange={(e) => setZiel(e.target.value)} className="pi-eingabe">
              <option value="">— Kollegen wählen —</option>
              {kollegen.map((k) => <option key={k.id} value={k.id}>{k.name} · {k.rolle}</option>)}
            </select>
          </label>
          <label className="r-kundenakte-feld" style={{ display: "grid", gap: 4, fontSize: 13 }}>
            <span className="leise">Warum? (steht im Verlauf)</span>
            <input className="pi-eingabe" value={grund} maxLength={300} placeholder="z. B. Geschäftskunde — gehört ins Global-Team" onChange={(e) => setGrund(e.target.value)} />
          </label>
          <div className="pi-reihe" style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button type="button" className="pi-knopf klein" disabled={laeuft || !ziel || grund.trim().length < 5} onClick={() => void verschieben()}>
              {laeuft ? "Einen Moment …" : "Kunden verschieben"}
            </button>
            {(!ziel || grund.trim().length < 5) && <span className="leise r-kundenakte-klein" style={{ fontSize: 12 }}>{!ziel ? "Bitte einen Kollegen wählen." : "Bitte den Grund in einem Satz."}</span>}
          </div>
        </div>
      )}
      {meldung && <p className="pi-sek-satz r-kundenakte-ort-meldung" role="status" style={{ marginTop: 8 }}>{meldung}</p>}
    </Sek>
  );
}

function Sek({ titel, erklaer, children, kopfRechts }: { titel: string; erklaer: string; children: ReactNode; kopfRechts?: ReactNode }) {
  return (
    <section className="pi-sek">
      <div className="pi-sek-kopf"><div><b>{titel}</b><p>{erklaer}</p></div>{kopfRechts}</div>
      {children}
    </section>
  );
}

type AkteReiter = "ueberblick" | "antrag" | "zahlungen" | "gespraeche" | "mails" | "dokumente" | "aktivitaet" | "daten";
const AKTE_REITER: { key: AkteReiter; label: string }[] = [
  { key: "ueberblick", label: "Überblick" },
  // 24.08.2026 (Justin): „Warum haben wir in der Akte nirgendwo ALLE Details
  // des Kunden?" — Der Reiter steht bewusst an ZWEITER Stelle, direkt nach dem
  // Überblick: Er ist das, was man VOR dem Gespräch liest, nicht das, was man
  // hinterher nachschlägt.
  { key: "antrag", label: "Sein Antrag" },
  { key: "zahlungen", label: "Zahlungen & Raten" },
  { key: "gespraeche", label: "Gespräche" },
  { key: "mails", label: "E-Mails" },
  { key: "dokumente", label: "Dokumente" },
  { key: "aktivitaet", label: "Aktivität" },
  { key: "daten", label: "Daten" },
];

/**
 * Wann ein Mandat OHNE Startgespräch zustande kommt.
 *
 * 24.08.2026, Justin: „Was ist aber, wenn er einen Kunden hat, mit dem er
 * sofort ALLES macht — oder der das Mandat annimmt und es keinen weiteren
 * Termin gibt (warum auch immer)?"
 *
 * Die drei Fälle aus dem Alltag. Der Grund landet im Verlauf: Ein Mandat ohne
 * Startgespräch muss später erklärbar sein, sonst sieht es aus wie ein
 * vergessener Termin.
 */
const OHNE_TERMIN: { key: string; text: string; notiz: string }[] = [
  { key: "sofort", text: "Im Gespräch schon alles erledigt",
    notiz: "Im selben Gespräch bezahlt und freigeschaltet – ein Startgespräch war nicht mehr nötig." },
  { key: "meldet_sich", text: "Kunde meldet sich selbst",
    notiz: "Der Kunde bucht sich seinen Termin selbst über den Link." },
  { key: "will_keinen", text: "Kunde will keinen Termin",
    notiz: "Der Kunde wünscht ausdrücklich kein Startgespräch." },
];

// E-050: exportiert — bestand.tsx öffnet DIESELBE Akte-Lade (?person=), kein
// Duplikat. Voraussetzung beim Einbetten: ToastAnbieter + FragenAnbieter
// (useFragen) liegen außen herum, wie hier über AgentShell/ToastAnbieter.
// ═══════════════════════════════════════════════════════════════════════════
// DER GESPRÄCHS-MODUS (25.08.2026, Justins §10)
//
// „Kann ein Mitarbeiter ohne Erklärung erkennen, was er als Nächstes tun
// muss?" Während eines Telefonats: JA — weil hier genau EIN Schritt steht.
// Die Schritte kommen aus shared/fiaon-gespraechs-schritte.ts und hängen an
// derselben Lage (situation.art), die auch Fokus-Kachel und Leitfäden speist.
//
// Das Panel erscheint NUR bei laufendem Anruf mit genau diesem Menschen
// (Signal „fiaon-anruf-stand" aus dem Softphone) und verschwindet mit dem
// Auflegen — dann übernimmt die Daumen-Frage der Anruf-Bühne.
// ═══════════════════════════════════════════════════════════════════════════
function GespraechsModus({ art, aufReiter }: { art: string | null; aufReiter: (r: AkteReiter) => void }) {
  const schritte = schritteFuer(art);
  const [i, setI] = useState(0);
  // Wechselt die Lage mitten im Gespräch (z. B. Termin gebucht), beginnt die
  // neue Schrittfolge vorn — die alte wäre die falsche Anleitung.
  useEffect(() => { setI(0); }, [art]);
  const s = schritte[Math.min(i, schritte.length - 1)];
  const letzter = i >= schritte.length - 1;
  return (
    <div className="gm-panel" role="region" aria-label="Gesprächs-Modus">
      <div className="gm-kopf">
        <span className="gm-puls" aria-hidden="true" />
        <small>Im Gespräch · Schritt {Math.min(i + 1, schritte.length)} von {schritte.length}</small>
        <span className="gm-punkte" aria-hidden="true">
          {schritte.map((_, n) => <i key={n} className={n < i ? "war" : n === i ? "jetzt" : ""} />)}
        </span>
      </div>
      <p className="gm-titel">{s.titel}</p>
      <p className="gm-satz">{s.satz}</p>
      <div className="gm-tun">
        {s.reiter && (
          <button type="button" className="gm-knopf still" onClick={() => aufReiter(s.reiter as AkteReiter)}>
            Passenden Reiter öffnen
          </button>
        )}
        {!letzter ? (
          <button type="button" className="gm-knopf" onClick={() => setI((n) => n + 1)}>Erledigt — weiter</button>
        ) : (
          <span className="gm-fertig">Letzter Schritt. Nach dem Auflegen kommt die Daumen-Frage.</span>
        )}
      </div>
    </div>
  );
}

type AkteProps = {
  k: Kunde; onZu: () => void; onWeg: () => void; onNeu: (k: Kunde) => void; onErledigt: () => void; onZaehler: () => void;
  /** E-315: Im Chefbüro ist die Akte eine SEITE (/akte/<Kennung>), keine Lade — ohne Schließen-Kreuz, Esc bleibt frei. */
  alsSeite?: boolean;
  /** E-315: weitere Reiter hinter den Office-Reitern (im Chefbüro: „Verwaltung“). Eine Akte, nicht zwei. */
  zusatzReiter?: { key: string; label: string; inhalt: ReactNode }[];
  /** E-315: mit welchem Reiter die Akte aufgeht (Adresse ?reiter=…). */
  startReiter?: string;
  /** E-315: Reiterwechsel nach außen melden (die Seite schreibt ihn in die Adresse). */
  onReiter?: (key: string) => void;
};

// ══════════════════════════════════════════════════════════════════════════
// EINE AKTE GEHÖRT GENAU EINEM MENSCHEN (19.09.2026)
//
// Florentine: „Er hat alles hochgeladen, wurde sogar ausgewertet, konnte auch
// Konto und Karte beantragen, aber bei Dokumenten ist nichts mehr." Seine drei
// Unterlagen lagen vollständig an seiner Bestellung. Die Akte zeigte den
// Dokumentstand des Kunden, der VORHER offen war: In der Leitung bleibt die
// Akte als Seitenblatt offen, und ein Klick auf den nächsten Namen tauschte nur
// `k` aus. Was die Akte schon geladen hatte, blieb stehen — Dokumente, Anrufe
// mit Aufnahmen —, ebenso Angefangenes: eine freie Mail, eine Notiz, ein
// angezeigtes Einmal-Passwort, ein gewählter Zahlungsbeleg. Eine für Kunde A
// getippte Mail hätte an Kunde B gehen können.
//
// Deshalb baut sich die Akte bei JEDEM Personenwechsel neu auf — hier, an der
// Komponente selbst, nicht bei jedem Aufrufer: Wer die Akte irgendwo einbaut,
// bekommt das, ohne daran denken zu müssen. Prüfstand: scripts/pruef-akte-wechsel.ts.
// ══════════════════════════════════════════════════════════════════════════
/** E-315: Lade (Office) oder Seite (Chefbüro) — derselbe Inhalt. */
function AkteWurzel({ alsSeite, name, children, beiKlick }: { alsSeite: boolean; name: string; children: ReactNode; beiKlick?: (e: React.MouseEvent) => void }) {
  // E-567: beiKlick merkt sich, wo geklickt wurde — dort erscheint im neuen Office die Bestätigung (StelleAnzeige).
  return alsSeite
    ? <section className="pi-lade pi-als-seite" aria-label={`Akte ${name}`} onClickCapture={beiKlick}>{children}</section>
    : <aside className="pi-lade" role="dialog" aria-modal="true" aria-label={`Akte ${name}`} onClickCapture={beiKlick}>{children}</aside>;
}

export function Akte(props: AkteProps) {
  return <AkteEinesMenschen key={props.k.personId} {...props} />;
}

function AkteEinesMenschen({ k, onZu, onWeg, onNeu, onErledigt, onZaehler, alsSeite = false, zusatzReiter, startReiter, onReiter }: AkteProps) {
  const fragen = useFragen();
  const { zeige } = useToast();
  const [laeuft, setLaeuft] = useState<string | null>(null);
  const [meldung, setMeldung] = useState<{ art: "gut" | "schlecht" | "info"; text: string } | null>(null);
  // ── E-567 (Teil B): RÜCKMELDUNGEN IMMER IM BILD ────────────────────────────
  // VORHER: eine Zeile oben im Akte-Körper (oft weggerollt) und ein dunkler Toast, der unter der Akte lag.
  // NACHHER im neuen Office: die Meldung, die immer im Bild steht (useMeldung), UND die Bestätigung direkt unter dem
  // Knopf, der geklickt wurde (StelleAnzeige). Im Chefbüro bleibt es beim Toast und der Zeile oben.
  const wurzelRef = useRef<HTMLDivElement | null>(null);
  const neu = useNeuesOffice(wurzelRef);
  const meldenOn = useMeldung();
  const { stelle, merken: stelleMerken } = useKlickStelle();
  const [stelleMeldung, setStelleMeldung] = useState<StelleMeldung | null>(null);
  const melden = (art: "gut" | "schlecht" | "info", titel: string, text?: string) => {
    setMeldung({ art, text: text ? `${titel} – ${text}` : titel });
    const satz = text ? `${titel.replace(/[.!]$/, "")} – ${text}` : titel;
    if (neu) {
      meldenOn(satz, art === "schlecht" ? "fehler" : "gut");
      setStelleMeldung((m) => ({ art: art === "schlecht" ? "fehler" : art === "info" ? "info" : "gut", text: satz, n: (m?.n ?? 0) + 1 }));
    } else zeige(art === "gut" ? "erfolg" : art === "schlecht" ? "fehler" : "info", titel, text);
  };
  // ── E-607 (21.12.2026): DAS COCKPIT ────────────────────────────────────────
  // Im neuen Office-Rahmen hat die Akte fünf Reiter, die in der Adresse stehen. Im Chefbüro und in der alten Ansicht bleibt
  // alles, wie es war (acht Reiter). EIN Schalter entscheidet das: useCockpit (akte-cockpit.tsx).
  const cockpit = useCockpit(wurzelRef, alsSeite);
  const ckStand = useAkteReiter({ an: cockpit, personId: k.personId, start: startReiter, zusatz: (zusatzReiter ?? []).map((z) => z.key), onReiter });
  const [reiterAlt, setReiterRoh] = useState<string>(() => {
    const alle = [...AKTE_REITER.map((t) => t.key as string), ...(zusatzReiter ?? []).map((z) => z.key)];
    return startReiter && alle.includes(startReiter) ? startReiter : "ueberblick";
  });
  const reiter = cockpit ? ckStand.reiter : reiterAlt;
  const setReiter = (key: string) => { if (cockpit) { ckStand.gehe(key); return; } setReiterRoh(key); onReiter?.(key); };
  // Gesprächs-Modus: läuft gerade ein Anruf mit GENAU diesem Menschen?
  const [imGespraech, setImGespraech] = useState(false);
  useEffect(() => {
    const auf = (e: Event) => {
      const d = (e as CustomEvent).detail || {};
      setImGespraech(!!d.aktiv && Number(d.personId) === Number(k.personId));
    };
    window.addEventListener("fiaon-anruf-stand", auf as EventListener);
    return () => window.removeEventListener("fiaon-anruf-stand", auf as EventListener);
  }, [k.personId]);
  const [bearbeiten, setBearbeiten] = useState(false);
  const [bearbeitenFokus, setBearbeitenFokus] = useState<string | null>(null);
  const [mailNachtrag, setMailNachtrag] = useState("");
  const [produktOffen, setProduktOffen] = useState(false);
  // ── 29.08.2026: Die Aktionen aus der Bestand-Akte gehören AUCH hierher ──
  // Florentine arbeitet in DIESER Akte (Reiter „Sein Antrag"/„Daten"). Gestern
  // wurden Einmal-Passwort und Bonitätsauskunft nur in kunden-neu.tsx gebaut —
  // hier fehlten sie, für sie war es also „nicht live". Zwei Akten heißt:
  // jede neue Aktion gehört in BEIDE.
  const [einmalPw, setEinmalPw] = useState<{ passwort: string; hinweis: string } | null>(null);
  const [kontoGesperrt, setKontoGesperrt] = useState<boolean>((k as any).kontoGesperrt === true);
  const [freiOffen, setFreiOffen] = useState(false);
  const [freiBetreff, setFreiBetreff] = useState("");
  const [freiText, setFreiText] = useState("");
  const [freiVorschau, setFreiVorschau] = useState<any | null>(null);
  const [datumWert] = useState(tagPlus(1));
  const [notiz, setNotiz] = useState("");
  const [verlauf, setVerlauf] = useState<any[] | null>(null);
  const [sendeMenue, setSendeMenue] = useState(false);
  const [blatt, setBlatt] = useState(false);
  const [linkKopiert, setLinkKopiert] = useState(false);
  const [kopiert, setKopiert] = useState(false);
  const [testOffen, setTestOffen] = useState(false);
  const [testNotiz, setTestNotiz] = useState("");
  const [belegOffen, setBelegOffen] = useState(false);
  // ══════════════════════════════════════════════════════════════════════════
  // DAS DATUM STEHT SCHON DRIN (26.08.2026, Florentines Punkt 12)
  //
  // „Der entsprechende Button ‚Hinterlegen' ließ sich jedoch nicht anklicken."
  //
  // URSACHE: Der Knopf verlangt Datei UND Datum. Das Datumsfeld stand
  // unbeschriftet neben der Dateiauswahl und war leer — wer die Datei wählte,
  // sah einen toten Knopf und keinen Grund dafür.
  // NACHHER: heute vorbelegt (der weitaus häufigste Fall), beide Felder
  // beschriftet, und der Knopf sagt selbst, was ihm fehlt.
  // ══════════════════════════════════════════════════════════════════════════
  const [belegDatum, setBelegDatum] = useState(() =>
    new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }));
  const [belegNotiz, setBelegNotiz] = useState("");
  const [belegDatei, setBelegDatei] = useState<File | null>(null);
  const [auswahl, setAuswahl] = useState<Set<string>>(new Set());
  const [bestaetigen, setBestaetigen] = useState(false);
  const [sendeFehler, setSendeFehler] = useState<string | null>(null);
  // E-044/§16: Aktivität + Vollständigkeit (Kartenstatus-Weiche)
  const [akt, setAkt] = useState<{ ereignisse: any[]; vollstaendig: { vollstaendig: boolean; paketBezahlt: boolean; schufaBezahlt: boolean; kontoauszug: boolean; ausweis: boolean }; situation?: any } | null>(null);
  const [aktFehler, setAktFehler] = useState<string | null>(null);
  // E-IT-A (08.10.2026): Nach einem Ergebnis oder „Heute wieder dran" lädt die
  // Situation neu — sonst zeigt der Kopf die alte Wiedervorlage weiter.
  const [aktStand, setAktStand] = useState(0);
  // ── E-046: Situations-Kopf (Justin: „auf 1 Blick sehen, auf 1 Klick handeln“) ──
  const [mehrOffen, setMehrOffen] = useState(false);
  const [terminOffen, setTerminOffen] = useState(false);
  // E-048 Nr. 1: VORHER terminDatum/terminZeit als Freitext — NACHHER wählt
  // SlotWahl einen echten freien Slot; hier bleibt nur das Ergebnis.
  const [terminGebucht, setTerminGebucht] = useState<string | null>(null);
  const [leitfadenAuf, setLeitfadenAuf] = useState(false);
  const [alleErgebnisse, setAlleErgebnisse] = useState(false);
  const [sitFeld, setSitFeld] = useState<null | "zahlt_am" | "ausgesetzt" | "rueckruf">(null);
  // Justin 24.08.: Der Abschluss der Akte kennt zwei Wege — „Mandat
  // angenommen“ (bucht bei fehlendem Termin direkt einen) und „Kunde
  // abgelehnt“ (fragt nach dem Grund). `abschlussTermin` zeigt die Slot-Wahl
  // im Abschluss selbst, damit der Weg nicht nach oben springt.
  const [abschluss, setAbschluss] = useState<null | "abgelehnt">(null);
  const [abschlussTermin, setAbschlussTermin] = useState(false);
  const [sitDatum, setSitDatum] = useState(tagPlus(1));
  // 18.09.2026: Grund der Ratenpause — steht im Verlauf (Team-Feedback, Priorität 5).
  const [sitGrund, setSitGrund] = useState("Kunde sieht noch keine Leistung (Analyse fehlt noch).");
  const [sitZeit, setSitZeit] = useState("10:00");
  // Gespräche: Anrufe mit Aufnahme (lazy je Reiter)
  const [anrufe, setAnrufe] = useState<any[] | null>(null);
  // Dokumente-Stand (lazy)
  const [doku, setDoku] = useState<any | null | "fehlt">(null);
  // Welche Dokumentart lädt gerade hoch? (Justin 24.08.: Der Mitarbeiter soll
  // für den Kunden hochladen können, wenn der es selbst nicht schafft.)
  // Der ganze Antrag (24.08.2026). Kommt mit derselben Antwort wie die Akte —
  // kein zweiter Aufruf, kein Warten beim Reiterwechsel.
  const [antrag, setAntrag] = useState<any | null>(null);
  // E-IT-G (08.10.2026): zwei verschiedene Geburtsdaten an Person und Bestellungen? (kommt mit der Akte)
  const [geburtAbw, setGeburtAbw] = useState<GeburtAbweichung | null>(null);
  // E-282 (05.10.2026): persönliche FIAON-PIN — Kennung im Kopf, Prüffeld darunter.
  const [pinStand, setPinStand] = usePinStand(k.personId);
  const [pinOffen, setPinOffen] = useState(false);
  // E-IT-E (08.10.2026): Das Band „aufgegangen" gilt für DIESES Öffnen. Die Akte
  // lädt sich beim Öffnen selbst frisch (über die Nummer des Kopfs) — ohne den
  // Merker verschwände das Band nach einer Sekunde wieder.
  const [aufgegangenText] = useState<string | null>(() => k.aufgegangen?.text ?? null);
  // ── E-567: Office-Dialoge statt Systemfenster ─────────────────────────────
  // VORHER window.prompt (Einmal-Passwort, Konto sperren), window.confirm + window.alert („Irrtümlich?“).
  // NACHHER dieselben Fragen im Office-Dialog — derselbe Server-Weg, der Fehler steht im Dialog.
  const [grundFrage, setGrundFrage] = useState<null | "einmalpw" | "sperren">(null);
  const [grundLaeuft, setGrundLaeuft] = useState(false);
  const [grundFehler, setGrundFehler] = useState<string | null>(null);
  const [irrtumFrage, setIrrtumFrage] = useState<number | null>(null);
  const [irrtumLaeuft, setIrrtumLaeuft] = useState(false);
  const [irrtumFehler, setIrrtumFehler] = useState<string | null>(null);
  // ── E-567: Was aufgeht, rollt ins Bild (vorher öffnete vieles unterhalb des sichtbaren Bereichs) ──
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const mehrRef = useRef<HTMLSpanElement | null>(null);
  const mehrKnopfRef = useRef<HTMLButtonElement | null>(null);
  const terminRef = useRef<HTMLDivElement | null>(null);
  const freiRef = useRef<HTMLDivElement | null>(null);
  const einmalRef = useRef<HTMLDivElement | null>(null);
  const produktRef = useRef<HTMLDivElement | null>(null);
  const produktDatenRef = useRef<HTMLDivElement | null>(null);
  const leitfadenRef = useRef<HTMLDivElement | null>(null);
  const abschlussRef = useRef<HTMLDivElement | null>(null);
  const alleRef = useRef<HTMLDivElement | null>(null);
  const belegRef = useRef<HTMLDivElement | null>(null);
  const sitFeldRef = useRef<HTMLDivElement | null>(null);
  const testRef = useRef<HTMLDivElement | null>(null);

  const zusage = relativ(k.zusagedatum);
  const rueckruf = k.rueckrufAm ? new Date(k.rueckrufAm) : null;
  const rueckrufJetzt = rueckruf ? rueckruf.getTime() <= Date.now() : false;
  const termin = k.terminAm ? new Date(k.terminAm) : null;

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (!alsSeite && e.key === "Escape" && !bestaetigen && !sendeMenue && !blatt) onZu(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onZu, bestaetigen, sendeMenue, blatt, alsSeite]);
  // E-567: Aufgeklapptes rollt ins Bild — Zeitenwahl, freie Nachricht, Einmal-Passwort, Produkt, Leitfaden, Abschluss-Schritte, Beleg.
  useInsBild(terminOffen, terminRef);
  useInsBild(freiOffen, freiRef);
  useInsBild(!!einmalPw, einmalRef);
  useInsBild(produktOffen && (cockpit || reiter === "ueberblick"), produktRef);
  useInsBild(!cockpit && produktOffen && reiter === "daten", produktDatenRef);
  useInsBild(leitfadenAuf, leitfadenRef);
  useInsBild(abschluss === "abgelehnt" || abschlussTermin, abschlussRef);
  useInsBild(alleErgebnisse, alleRef);
  useInsBild(belegOffen, belegRef);
  useInsBild(!!sitFeld, sitFeldRef);
  useInsBild(testOffen, testRef);
  // Das Menü selbst (nicht nur der Knopf) muss ganz ins Bild — am Handy klappt es unter dem Knopf auf.
  const mehrMenueRef = useRef<HTMLSpanElement | null>(null);
  useInsBild(mehrOffen, mehrMenueRef);
  // E-567: das „Mehr“-Menü schließt auch mit Esc und mit einem Klick daneben; der Fokus kehrt zum Knopf zurück.
  useEffect(() => {
    if (!mehrOffen) return;
    const taste = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault(); setMehrOffen(false); mehrKnopfRef.current?.focus({ preventScroll: true });
    };
    const daneben = (e: MouseEvent) => { if (mehrRef.current && !mehrRef.current.contains(e.target as Node)) setMehrOffen(false); };
    window.addEventListener("keydown", taste);
    document.addEventListener("mousedown", daneben);
    const t = window.setTimeout(() => mehrRef.current?.querySelector<HTMLElement>(".pi-mehr-menue button:not(:disabled), .pi-mehr-menue a")?.focus({ preventScroll: true }), 40);
    return () => { window.removeEventListener("keydown", taste); document.removeEventListener("mousedown", daneben); window.clearTimeout(t); };
  }, [mehrOffen]);
  // E-567: der gewählte Reiter steht immer ganz im Bild (die Reiterzeile rollt seitlich, rechts blendet sie weich aus).
  useEffect(() => {
    const t = tabsRef.current; const a = t?.querySelector<HTMLElement>(".pi-tab.an");
    if (!t || !a || t.scrollWidth <= t.clientWidth + 1) return;
    const links = a.offsetLeft - 28, rechts = a.offsetLeft + a.offsetWidth + 44;
    const behavior: ScrollBehavior = ohneBewegung() ? "auto" : "smooth";
    if (links < t.scrollLeft) t.scrollTo({ left: Math.max(0, links), behavior });
    else if (rechts > t.scrollLeft + t.clientWidth) t.scrollTo({ left: rechts - t.clientWidth, behavior });
  }, [reiter]);
  /** E-567: Reiterwechsel aus dem Inhalt heraus (Links, Gesprächs-Modus) — danach stehen die Reiter im Bild, nicht das Ende der Seite. */
  const zuReiter = (key: string) => {
    setReiter(key);
    window.setTimeout(() => tabsRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" }), 40);
  };

  const frisch = async () => {
    const r = await api(`/agent/crm/kunden/${k.personId}`);
    if (r.ok && r.json?.kunde) onNeu(r.json.kunde);
    if (r.ok) { setVerlauf(r.json.verlauf ?? []); setAntrag(r.json.antrag ?? null); setGeburtAbw(r.json.geburtsdatumAbweichung ?? null); }
  };
  const verlaufNachladen = async () => {
    const r = await api(`/agent/crm/kunden/${k.personId}`);
    if (r.ok) { setAntrag(r.json.antrag ?? null); setGeburtAbw(r.json.geburtsdatumAbweichung ?? null); }
    if (r.ok) setVerlauf(r.json.verlauf ?? []);
  };
  useEffect(() => { void verlaufNachladen(); }, [k.personId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let an = true;
    api(`/agent/vertrieb/aktivitaet/${k.personId}`).then((r) => {
      if (!an) return;
      if (r.ok) { setAkt({ ereignisse: r.json.ereignisse || [], vollstaendig: r.json.vollstaendig, situation: r.json.situation ?? null }); setAktFehler(null); }
      else setAktFehler(r.json?.error || "Die Aktivität konnte nicht geladen werden.");
    });
    return () => { an = false; };
  }, [k.personId, aktStand]);
  // Anrufe und Dokumente erst laden, wenn der Reiter sie braucht — und bei JEDEM
  // Öffnen des Reiters frisch (19.09.2026): Lädt der Kunde hoch, während die Akte
  // offen ist, steht es beim nächsten Blick auf „Dokumente" da. Bis dahin bleibt
  // der letzte Stand DIESER Person sichtbar, kein Flackern.
  // Zweite Sicherung neben dem Neuaufbau je Person: Ein Dokumentstand, der zu
  // einer anderen Person gehört, wird nie gezeigt.
  const dokuLaden = () => api(`/dokumente/${k.personId}`).then((r) => {
    const stand = r.ok ? r.json?.stand : null;
    const fremd = stand?.personId != null && Number(stand.personId) !== Number(k.personId);
    setDoku(stand && !fremd ? stand : "fehlt");
  });
  useEffect(() => {
    if (reiter === "gespraeche") {
      api(`/telefon/person/${k.personId}/anrufe`).then((r) => setAnrufe(r.ok ? (r.json.anrufe || []) : []));
    }
    if (reiter === "dokumente") void dokuLaden();
  }, [reiter, k.personId]); // eslint-disable-line react-hooks/exhaustive-deps
  // E-607: Im Cockpit bleiben geöffnete Reiter gebaut (Getipptes geht nicht verloren). Damit sie beim nächsten Öffnen trotzdem
  // den neuesten Stand zeigen, laden Post und Unterlagen dann nach — die Unterlagen nur, wenn dort nichts Angefangenes steht.
  const [postRunde, setPostRunde] = useState(0);
  const [unterlagenRunde, setUnterlagenRunde] = useState(0);
  const warOffen = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!cockpit) return;
    if (warOffen.current.has(reiter)) {
      if (reiter === "gespraeche") setPostRunde((n) => n + 1);
      if (reiter === "dokumente" && !hatAngefangenes("akte-feld-dokumente")) setUnterlagenRunde((n) => n + 1);
    }
    warOffen.current.add(reiter);
  }, [cockpit, reiter]);

  // E-IT-C (08.10.2026): Das Hochladen FÜR den Kunden wohnt in UnterlagenAkte
  // (client/src/components/unterlagen/UnterlagenAkte.tsx) — eine Datei je Anfrage, mit Balken.

  // §16: Der Kartenstatus ist überall der Platzhalter, bis der Kunde vollständig ist.
  const vollstaendig = akt?.vollstaendig?.vollstaendig ?? k.vollstaendig ?? false;
  const kartenText = vollstaendig ? "Vollständig – liegt bei FIAON zur Bearbeitung" : "In Bearbeitung";

  // ── E-046: DIE EINE SITUATION (serverseitig aus kundenSituation; Rückfall
  //    aus den Kartendaten, solange die Antwort lädt). VORHER stand hier der
  //    tier-Hinweis NEBEN einer überfälligen Rate — der Widerspruch
  //    „alles bezahlt / Rate offen“ vom 23.08. ──────────────────────────────
  const sit = akt?.situation ?? null;
  const sitArt: string = sit?.art
    ?? (k.istRate ? "rate_ueberfaellig"
      : k.tier === 0 ? ((k.termin || k.terminAm) ? "alles_gut" : "bezahlt_ohne_termin")
      : k.tier === 1 ? "zahlung_gemeldet"
      : k.tier === 2 ? "rechnung_offen" : "lead_ohne_antrag");
  const sitRate: { id: number; nr: number; betragCents: number; faelligAm: string | null; tage: number; referenz: string | null } | null =
    sit?.rate ?? (k.rateListe?.[0] ? {
      id: k.rateListe[0].id, nr: k.rateListe[0].rateNr, betragCents: k.rateListe[0].betragCents,
      faelligAm: k.rateListe[0].faelligAm, tage: k.rateListe[0].faelligAm ? Math.max(0, kontaktTage(k.rateListe[0].faelligAm) ?? 0) : 0,
      referenz: null,
    } : null);
  const hatTermin = !!terminGebucht || !!sit?.terminAm
    || (!!k.termin && !k.termin.erledigt && new Date(k.termin.beginn).getTime() > Date.now())
    || (!!k.terminAm && new Date(k.terminAm).getTime() > Date.now());
  // ── DAS HEUTIGE GESPRÄCH SCHLÄGT DIE LAGE (25.08.2026) ─────────────────
  // Florentine: „Ich führe gerade ein Onboarding-Gespräch, bekomme aber einen
  // Leitfaden, der zu einem Zahlungsrückstand gehört." Der Leitfaden richtete
  // sich allein nach der Zahlungslage des Kunden — nicht nach dem Termin, der
  // JETZT ansteht. Wer um 10 Uhr ein Startgespräch führt, braucht den
  // Startgespräch-Leitfaden, auch wenn nebenbei eine Rate offen ist; die Lage
  // steht ja weiterhin sichtbar in der Akte.
  const heuteQuelle = (sit as any)?.terminHeuteQuelle as string | null | undefined;
  const sitLeitfaden: Hitze = heuteQuelle === "onboarding_call" ? "aktiv"
    : heuteQuelle === "inkasso_call" ? "rate"
    : sitArt === "rate_ueberfaellig" ? "rate"
    : sitArt === "lead_ohne_antrag" ? "lead"
    : sitArt === "rechnung_offen" ? "warm" : "heiss";

  // E-048 Nr. 1: VORHER baute die Funktion `${terminDatum}T${terminZeit}:00`
  // aus zwei Freitext-Feldern — NACHHER kommt der Beginn als ISO-Zeitpunkt
  // eines echten freien Slots aus SlotWahl; POST /agent/termine prüft erneut.
  const terminBuchen = async (beginnIso: string, label: string): Promise<boolean> => {
    setLaeuft("termin");
    // E-168: Für Bestandskunden mit geführtem Startgespräch ist es ein Support-Termin (eigener Typ).
    const art = sitArt === "startgespraech_erledigt" || (k.tier === 0 && !!(sit as any)?.startgespraechAm) ? "support" : undefined;
    const r = await api("/agent/termine", { method: "POST", body: JSON.stringify({ personId: k.personId, beginn: beginnIso, ...(art ? { art } : {}) }) });
    setLaeuft(null);
    if (!r.ok) { melden("schlecht", "Nicht gebucht", r.json?.error || "Der Termin konnte nicht gebucht werden."); return false; }
    const text = r.json.termin?.datumText ? `${r.json.termin.datumText}, ${r.json.termin.uhrzeit} Uhr` : label;
    setTerminGebucht(text); setTerminOffen(false);
    // Ein gebuchter Termin in der Zukunft nimmt den Menschen aus der
    // Arbeitsliste. Wer das nicht weiß, sucht ihn hinterher vergeblich.
    melden(
      "gut",
      `Termin gebucht: ${text}. Der Slot ist blockiert, die Bestätigung geht an den Kunden.`,
      `${k.name} steht damit nicht mehr in der Arbeitsliste — du findest sie unter „Kunden" über die Suche.`,
    );
    return true;
  };
  /** Setzt die Mandatsmarke (§16a) und bucht das Ergebnis. `terminLabel` ist
   *  der Termin, der dabei steht — beim frisch gebuchten Termin direkt
   *  durchgereicht, weil der State (terminGebucht) im selben Zug noch nicht
   *  gelesen werden kann. */
  const mandatVerbuchen = async (terminLabel?: string, ohneTerminGrund?: string) => {
    setLaeuft("mandat");
    // E-567: derselbe Aufruf wie bisher — nur wird sein Ergebnis gelesen: Scheitert die Mandatsmarke, sagt die Meldung es
    // (VORHER kam „zählt jetzt zu deinem Bestand“ auch dann).
    const marke = await api(`/agent/vertrieb/mandat/${k.personId}`, { method: "POST", body: JSON.stringify({}) }).catch(() => null);
    // Ohne Termin bekommt der Verlauf den GRUND statt einer erfundenen Zeit.
    // Sonst stünde später ein Mandat ohne Startgespräch da und niemand wüsste,
    // ob es vergessen wurde oder gar nicht nötig war.
    const systemTeil = ohneTerminGrund
      ? `Mandat angenommen – kein Startgespräch nötig: ${ohneTerminGrund}`
      : `Mandat angenommen – Termin ${terminLabel ?? terminGebucht ?? (sit?.terminAm ? terminText(sit.terminAm) : k.termin ? terminText(k.termin.beginn) : k.terminAm ? terminText(k.terminAm) : "gebucht")} steht. Kunde erinnert: Rechnung vor dem Termin begleichen, dann wird im Gespräch direkt aktiviert.`;
    // P11 (Team-Feedback 28.08.): Die selbst getippte Notiz wurde hier vom
    // Fixtext ERSETZT — nach dem Speichern stand „eine andere Notiz" da.
    // Jetzt bleibt beides: der Systemteil UND die eigenen Worte.
    const eigene = notiz.trim();
    const ok = await ergebnis("erreicht_sonstiges", { notiz: eigene ? `${systemTeil}\n${eigene}` : systemTeil });
    if (ok && marke && !marke.ok) melden("schlecht", "Ergebnis gespeichert – die Mandatsmarke ließ sich nicht setzen",
      `${marke.json?.error || "Der Server hat abgelehnt."} ${k.name} zählt noch nicht zu deinem Bestand – bitte der Leitung melden.`);
    else if (ok) melden("gut", `Mandat angenommen – ${k.name} zählt jetzt zu deinem Bestand.`,
      ohneTerminGrund ? "Ohne Startgespräch verbucht – der Grund steht im Verlauf." : undefined);
    setLaeuft(null);
    return ok;
  };
  const mandatBuchen = async () => {
    // Justin 24.08.: „bei Mandat angenommen bucht man dann direkt den Termin
    // ein (aber nur falls man mit dem noch keinen Termin gebucht hat)“ —
    // steht der Termin schon, wird das Mandat sofort verbucht.
    if (!hatTermin) { setAbschlussTermin(true); setAbschluss(null); return; }
    await mandatVerbuchen();
  };
  /** Situatives Raten-Ergebnis auf die dringendste Rate (Collections-Endpunkt). */
  const sitRatenErgebnis = async (art: RatenErgebnis, zusatz: { zusageDatum?: string; notiz?: string } = {}) => {
    if (!sitRate) return;
    if (art === "nummer_blockiert" && !(await fragen({
      titel: "Kein Kontakt mehr möglich?",
      text: "Die Nummer wird markiert und die Rate ruht 30 Tage – der Weg läuft dann über Mail und Mahnung.",
      ja: "Festhalten",
    }))) return;
    setLaeuft(`sit-${art}`);
    const r = await api(`/inkasso/rate/${sitRate.id}/ergebnis`, { method: "POST", body: JSON.stringify({ ergebnis: art, ...zusatz }) });
    setLaeuft(null);
    if (!r.ok) { melden("schlecht", "Nicht gebucht", r.json?.error || "Bitte erneut versuchen."); return; }
    melden("gut", "Ergebnis gebucht", r.json?.meldung || undefined);
    setSitFeld(null); onErledigt(); onZaehler();
  };
  /** Die Erinnerung zur dringendsten Rate — derselbe Endpunkt wie im Raten-Reiter. */
  const sitErinnerung = async () => {
    if (!sitRate) return;
    if (!(await fragen({ titel: `Zahlungserinnerung für Rate ${sitRate.nr} an den Kunden schicken?`, ja: "Senden" }))) return;
    setLaeuft("sit-erinnerung");
    const r = await api(`/inkasso/rate/${sitRate.id}/erinnerung`, { method: "POST", body: JSON.stringify({}) });
    setLaeuft(null);
    melden(r.ok ? "gut" : "schlecht", r.ok ? "Erinnerung verschickt" : "Nicht verschickt", r.json?.meldung || r.json?.error || undefined);
  };
  const ratenKopieren = async () => {
    if (!sitRate) return;
    const text = [
      k.zahlung?.empfaenger ? `Empfänger: ${k.zahlung.empfaenger}` : null,
      k.zahlung?.iban ? `IBAN: ${k.zahlung.iban}` : null,
      `Betrag: ${eur(sitRate.betragCents)}`,
      `Verwendungszweck: ${sitRate.referenz ?? k.zahlung?.referenz ?? "siehe Akte"}`,
    ].filter(Boolean).join("\n");
    if (await inZwischenablage(text)) { setKopiert(true); setTimeout(() => setKopiert(false), 2500); }
    else melden("schlecht", "Kopieren nicht möglich", "Bitte die Daten von Hand übernehmen.");
  };

  // ── Ergebnis / Notiz (POST /agent/crm/kunden/:id/aktivitaet) ───────────
  const ergebnis = async (art: string, zusatz: Record<string, unknown> = {}): Promise<boolean> => {
    setLaeuft(art);
    const eigeneNotiz = typeof zusatz.notiz === "string" ? zusatz.notiz.trim() : "";
    const r = await api(`/agent/crm/kunden/${k.personId}/aktivitaet`, {
      method: "POST", body: JSON.stringify({ art, ...zusatz, notiz: eigeneNotiz || notiz.trim() || undefined }),
    });
    setLaeuft(null);
    if (!r.ok) {
      melden("schlecht", "Nicht gespeichert", r.json?.error || "Bitte erneut versuchen.");
      return false;
    }
    // ══════════════════════════════════════════════════════════════════════
    // SAG IHM, WOHIN DER KUNDE GEHT (27.08.2026)
    //
    // Hans-Jürgen: „Ich habe gerade mit einer Kundin Marinkovic telefoniert,
    // die ich aus der Pipeline habe. Wollte ihr jetzt einen Terminlink senden
    // und finde sie nicht mehr."
    //
    // Sie war nicht weg: Er hatte „zahlt heute" und eine Wiedervorlage
    // eingetragen und einen Termin gebucht — genau die drei Dinge, die einen
    // Menschen aus der Arbeitsliste nehmen (so gebaut am 26.08. für
    // Florentines Punkt 6, und richtig so). Nur sagte ihm das niemand.
    //
    // GEMESSEN: 200 Menschen bei acht Mitarbeitern stehen gerade so da —
    // bearbeitet, noch ohne Mandat, deshalb weder in der Arbeitsliste noch im
    // Bestand. Auffindbar sind sie alle unter „Kunden", aber wer das nicht
    // weiß, hält den Kunden für verloren und ruft den Chef an.
    //
    // Eine Liste, die jemanden wortlos entfernt, erzeugt genau diesen Anruf.
    // ══════════════════════════════════════════════════════════════════════
    const VERLAESST_LISTE = [
      "erreicht_zahlt_an", "erreicht_termin", "rueckruf_termin",
      "erreicht_abgelehnt", "erreicht_sonstiges", "wiedervorlage",
    ];
    const wohin = VERLAESST_LISTE.includes(art) || r.json.uebergabe?.ok
      ? `${k.name} verlässt damit deine Arbeitsliste. Du findest sie jederzeit unter „Kunden" — dort einfach den Namen eintippen.`
      : undefined;
    melden(
      r.json.uebergabe && !r.json.uebergabe.ok ? "info" : "gut",
      r.json.meldung || "Gespeichert",
      wohin ?? k.name,
    );
    // E-397: Steht ein künftiger Tag mit Uhrzeit in der Notiz → „Daraus einen Termin machen?“
    terminVorschlagZeigen(r.json.terminVorschlag, k.name);
    setNotiz("");
    const VERABREDET = ["nicht_erreicht", "mailbox", "rueckruf_termin", "nummer_falsch", "nummer_blockiert"];
    if (art === "erreicht_abgelehnt" || r.json.uebergabe?.ok) onWeg();
    else if (VERABREDET.includes(art)) { onErledigt(); if (r.json.kunde) onNeu(r.json.kunde); }
    else if (r.json.kunde) { onNeu(r.json.kunde); onErledigt(); }
    else onErledigt();
    if (art === "notiz") await verlaufNachladen(); else void verlaufNachladen();
    setAktStand((n) => n + 1);
    onZaehler();
    return true;
  };
  // ── E-IT-A (08.10.2026): „Heute wieder dran" — die Wiedervorlage von Hand auf heute ──
  const heuteWiederDran = async () => {
    setLaeuft("wiedervorlage");
    const r = await api(`/agent/crm/kunden/${k.personId}/wiedervorlage`, { method: "POST", body: JSON.stringify({ wahl: "heute" }) });
    setLaeuft(null);
    if (!r.ok) { melden("schlecht", "Nicht gespeichert", r.json?.error || "Bitte erneut versuchen."); return; }
    melden(r.json?.hinweis ? "info" : "gut", "Wiedervorlage auf heute", r.json?.meldung || undefined);
    if (r.json?.kunde) onNeu(r.json.kunde);
    setAktStand((n) => n + 1);
    void verlaufNachladen();
    onZaehler();
  };

  // ── Zahlungsbeleg (POST …/zahlungsbeleg, multipart) ─────────────────────
  const belegHochladen = async () => {
    if (!belegDatei) { melden("schlecht", "Keine Datei gewählt", "Bitte das Foto oder PDF der Überweisung auswählen."); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(belegDatum)) { melden("schlecht", "Datum fehlt", "Bitte das Überweisungsdatum laut Beleg angeben."); return; }
    setLaeuft("beleg");
    const daten = new FormData();
    daten.append("beleg", belegDatei); daten.append("datum", belegDatum);
    if (belegNotiz.trim()) daten.append("notiz", belegNotiz.trim());
    const antwort = await fetch(`/api/fiaon/agent/crm/kunden/${k.personId}/zahlungsbeleg`, { method: "POST", credentials: "include", body: daten }).then((r) => r.json()).catch(() => null);
    setLaeuft(null);
    // E-567: nach dem Hinterlegen steht wieder „heute“ im Datum (VORHER leer — der nächste Beleg begann mit „Erst das Datum angeben“).
    if (antwort?.ok) { setBelegOffen(false); setBelegDatei(null); setBelegDatum(new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })); setBelegNotiz(""); melden("gut", "Beleg hinterlegt", antwort.meldung || "Er steht jetzt bei der Zahlungsprüfung."); }
    else melden("schlecht", "Nicht hinterlegt", antwort?.error || "Bitte erneut versuchen.");
  };

  const zahlungsdatenKopieren = async () => {
    const text = k.zahlung?.klartext; if (!text) return;
    if (await inZwischenablage(text)) { setKopiert(true); setTimeout(() => setKopiert(false), 2500); }
    else melden("schlecht", "Kopieren nicht möglich", "Bitte den Verwendungszweck von Hand übernehmen.");
  };
  const terminlinkKopieren = async () => {
    if (await inZwischenablage(k.terminLink)) { setLinkKopiert(true); setTimeout(() => setLinkKopiert(false), 2500); }
    else melden("schlecht", "Kopieren nicht möglich", "Bitte den Link von Hand übernehmen.");
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // ZAHLUNGSDATEN PER WHATSAPP
  //
  // Justin, 24.08.2026: „Viele Kunden sagen ja ‚schicken Sie es mir bitte per
  // WhatsApp' — oder wir könnten sagen ‚darf ich Ihnen die Zahlungsdaten per
  // WhatsApp UND per Mail senden?'. Mach in der Akte einen Button, und wenn man
  // drauf klickt, öffnet sich der Chat mit fertig ausgefüllter Nachricht.
  // Geht das, bis wir WhatsApp selbst anbinden?"
  //
  // Ja — und zwar ohne jede Anbindung. `wa.me` ist WhatsApps eigener Klick-zum-
  // Chatten-Weg: Am Rechner öffnet er WhatsApp Web, am Telefon die App, in
  // beiden Fällen mit vorgeschriebener Nachricht im Eingabefeld. ABSENDEN muss
  // der Mitarbeiter selbst — genau richtig so:
  //   · Es geht nichts ungefragt raus. Der Kunde hat am Telefon zugestimmt,
  //     der Mitarbeiter tippt auf Senden. Kein automatischer Versand über einen
  //     Kanal, für den uns die Einwilligung fehlt.
  //   · Es kostet nichts und braucht keine Freigabe von Meta.
  //   · Es fällt weg, ohne dass etwas kaputtgeht, sobald die echte Anbindung
  //     steht — dann ersetzt ein Serveraufruf diesen Link.
  //
  // Was hier NICHT passiert: Die Bankdaten werden nicht im Browser erfunden.
  // Sie kommen aus `k.zahlung`, also aus derselben Serverantwort, aus der auch
  // die Mail sie nimmt. Zwei Quellen für einen Verwendungszweck wären der Weg
  // zu Geld, das die Buchhaltung niemandem zuordnen kann.
  // ═══════════════════════════════════════════════════════════════════════════
  const waNummer = (k.telefonWaehlbar || "").replace(/[^\d]/g, "");
  // ── DIE WHATSAPP-NACHRICHT IST VOLLSTAENDIG (11.09.2026, E-181) ─────────
  // Justin: „Da steht kein Betrag dabei — die WhatsApp fuer den Kunden muss
  // PERFEKT und vollstaendig geschrieben sein." Vorher gewann der Klartext der
  // ERSTEN Zahlung auch dann, wenn eine Rate offen war, und Betrag, Paket,
  // Faelligkeit und der Weg ueber die Zahlungsseite fehlten. Jetzt: Ist eine
  // Rate offen, geht es um die Rate (Betrag, Nummer, Referenz, Faelligkeit);
  // sonst um die erste Zahlung. Bankdaten aus derselben Serverantwort wie die
  // Mail — nichts wird im Browser erfunden.
  const waText = () => {
    const name = String(k.name || "").trim();
    const paket = (k.buchungen || []).find((b: any) => b.art === "paket")?.bezeichnung || "";
    const z = k.zahlung || ({} as any);
    const referenz = sitRate?.referenz ?? z.referenz ?? null;
    // E-184: der Betrag kommt als Zahl vom Server (Katalogpreis des Pakets); das
    // Muster über den Klartext bleibt nur als Rückfall für alte Antworten.
    const betragCents = sitRate?.betragCents ?? z.betragCents ?? (z.klartext?.match(/Betrag: ([\d.]+,\d{2}) €/)?.[1] ? Math.round(Number(z.klartext.match(/Betrag: ([\d.]+,\d{2}) €/)![1].replace(/\./g, "").replace(",", ".")) * 100) : null);
    const faellig = sitRate?.faelligAm ?? z.frist ?? null;
    const zeilen = [
      `Guten Tag${name ? ` ${name}` : ""},`,
      "",
      sitRate
        ? `wie eben besprochen hier die Zahlungsdaten für Ihre ${sitRate.nr}. Monatsrate${paket ? ` (${paket})` : ""}:`
        : `wie eben besprochen hier Ihre Zahlungsdaten${paket ? ` für ${paket}` : ""}:`,
      "",
      betragCents != null ? `Betrag: ${eur(betragCents)}` : null,
      faellig ? `Fällig: ${faellig}` : null,
      z.empfaenger ? `Empfänger: ${z.empfaenger}` : null,
      z.iban ? `IBAN: ${z.iban}` : null,
      z.bic ? `BIC: ${z.bic}` : null,
      `Verwendungszweck: ${referenz || "siehe Ihre E-Mail"}`,
      "",
      referenz ? `Am schnellsten geht es über Ihre Zahlungsseite: https://fiaon.com/zahlung/${encodeURIComponent(referenz)} — dort übernehmen Sie die Daten mit einem Klick in Ihre Banking-App.` : null,
      "Bitte geben Sie den Verwendungszweck genau so an — dann ist Ihre Zahlung sofort Ihrem Konto zugeordnet.",
      "",
      "Freundliche Grüße",
      k.betreuer ? `${k.betreuer}, FIAON` : "FIAON",
    ];
    return zeilen.filter((l) => l !== null).join("\n");
  };
  const perWhatsApp = () => {
    if (!waNummer) { melden("schlecht", "Keine Nummer", `Ohne Telefonnummer gibt es keinen WhatsApp-Chat. Trag sie unter „${cockpit ? "Antrag & Daten" : "Daten"}“ nach.`); return; }
    // ERST öffnen, DANN protokollieren: Ein `window.open` nach einem `await`
    // gilt dem Browser nicht mehr als Folge des Klicks und wird geblockt.
    window.open(`https://wa.me/${waNummer}?text=${encodeURIComponent(waText())}`, "_blank", "noopener,noreferrer");
    void api(`/agent/crm/kunden/${k.personId}/aktivitaet`, {
      method: "POST",
      body: JSON.stringify({ art: "notiz", notiz: "Zahlungsdaten per WhatsApp geöffnet und an den Kunden geschickt." }),
    }).catch(() => null);
    melden("info", "WhatsApp geöffnet", "Die Nachricht steht fertig im Chat — abschicken musst du sie selbst.");
  };

  // ── Buchungen wegräumen (POST /agent/buchungen/:ref/archivieren) ────────
  const umschalten = (ref: string) => setAuswahl((v) => { const n = new Set(v); if (n.has(ref)) n.delete(ref); else n.add(ref); return n; });
  const auswahlWegraeumen = async () => {
    const refs = Array.from(auswahl); if (refs.length === 0) return;
    const zeilen = (k.buchungen ?? []).filter((b) => refs.includes(b.ref));
    const summe = zeilen.reduce((s, b) => s + Number(b.betragCents ?? 0), 0);
    if (!(await fragen({
      titel: `${refs.length} ${refs.length === 1 ? "Buchung" : "Buchungen"} aus der Liste nehmen?`,
      text: `${zeilen.map((b) => `${b.bezeichnung}${b.betragCents != null ? ` (${eur(b.betragCents)})` : ""}`).join(", ")} — Summe ${eur(summe)}.`,
      folge: "Sie werden archiviert, nicht gelöscht — die Vertriebsleitung kann sie zurückholen. Bezahlte Buchungen und die letzte verbleibende bleiben in jedem Fall stehen.",
      ja: "Wegräumen",
    }))) return;
    setLaeuft("arch-auswahl");
    const geschafft: string[] = []; const geblieben: { ref: string; grund: string }[] = [];
    for (const ref of refs) {
      const r = await api(`/agent/buchungen/${encodeURIComponent(ref)}/archivieren`, { method: "POST", body: JSON.stringify({ grund: "doppelt" }) });
      if (r.ok) geschafft.push(ref); else geblieben.push({ ref, grund: r.json?.error || "unbekannter Grund" });
    }
    setLaeuft(null); setAuswahl(new Set());
    if (geblieben.length === 0) melden("gut", "Weggeräumt", `${geschafft.length} ${geschafft.length === 1 ? "Buchung" : "Buchungen"} archiviert.`);
    else melden(geschafft.length > 0 ? "info" : "schlecht", geschafft.length > 0 ? `${geschafft.length} weggeräumt, ${geblieben.length} blieben stehen` : "Keine weggeräumt", geblieben.map((g) => `${g.ref}: ${g.grund}`).join(" · ").slice(0, 400));
    await frisch(); onZaehler();
  };
  const buchungWegraeumen = async (b: { ref: string; bezeichnung: string; betragCents: number | null }) => {
    const betrag = b.betragCents != null ? eur(b.betragCents) : "ohne Betrag";
    if (!(await fragen({
      titel: `„${b.bezeichnung}“ (${betrag}) aus der Liste nehmen?`,
      text: "Der Kunde behält seine anderen Buchungen. Diese hier wird archiviert, nicht gelöscht — die Vertriebsleitung kann sie zurückholen.",
      folge: `Referenz: ${b.ref}`, ja: "Wegräumen",
    }))) return;
    setLaeuft(`arch-${b.ref}`);
    const r = await api(`/agent/buchungen/${encodeURIComponent(b.ref)}/archivieren`, { method: "POST", body: JSON.stringify({ grund: "doppelt" }) });
    setLaeuft(null);
    if (!r.ok) { melden("schlecht", "Nicht möglich", r.json?.error || "Bitte erneut versuchen."); return; }
    melden("gut", "Buchung weggeräumt", r.json.meldung);
    await frisch(); onZaehler();
  };

  // ── E-Mail nachtragen (POST /agent/customers/:ref/stammdaten) ───────────
  const mailNachtragen = async () => {
    const wert = mailNachtrag.trim();
    const ref = (k.buchungen ?? []).find((b) => !b.erledigt)?.ref ?? (k.buchungen ?? [])[0]?.ref;
    if (!ref) { melden("schlecht", "Keine Bestellung", "Ohne Bestellung gibt es keine Akte, an der die Adresse hängt. Bitte erst ein Produkt anlegen."); return; }
    setLaeuft("mailnachtrag");
    const r = await api(`/agent/customers/${encodeURIComponent(ref)}/stammdaten`, { method: "POST", body: JSON.stringify({ email: wert }) });
    setLaeuft(null);
    if (!r.ok) { melden("schlecht", "Nicht gespeichert", r.json?.error || "Bitte erneut versuchen."); return; }
    melden("gut", "E-Mail gespeichert", `${wert} steht jetzt an der Akte. Der Zahlungsdaten-Knopf ist frei.`);
    setMailNachtrag(""); await frisch();
  };

  // ── Zahlungsdaten + Rechnung (POST …/rechnung) ───────────────────────────
  const zahlungsdaten = async (ref: string | null = null) => {
    setLaeuft("rechnung");
    const r = await api(`/agent/crm/kunden/${k.personId}/rechnung`, { method: "POST", body: JSON.stringify({ ref }) });
    setLaeuft(null);
    if (!r.ok) { const grund = r.json?.error || "Der Server hat den Versand abgelehnt, ohne einen Grund zu nennen."; setSendeFehler(grund); melden("schlecht", "Nicht versandt", grund); return; }
    setSendeFehler(null); setBestaetigen(false);
    melden(r.json.warnung ? "info" : "gut", r.json.warnung ? "Versandt, mit Hinweis" : "Rechnung und Zahlungsdaten gesendet",
      r.json.warnung || `An ${r.json.versandtAn} — mit Bankverbindung, Verwendungszweck und Rechnung.`);
    if (r.json.kunde) onNeu(r.json.kunde);
    await verlaufNachladen();
  };
  const nummerKorrektur = async () => {
    setLaeuft("nummer");
    const r = await api(`/agent/crm/kunden/${k.personId}/nummer-korrektur`, { method: "POST", body: JSON.stringify({}) });
    setLaeuft(null);
    if (r.ok) melden("gut", "Bitte um Nummer versandt", `An ${r.json.versandtAn} — mit Link zum Ändern.`);
    else melden("schlecht", "Nicht versandt", r.json?.error || "Bitte erneut versuchen.");
  };
  const testeintragMelden = async () => {
    const begruendung = testNotiz.trim();
    if (begruendung.length < 5) { melden("schlecht", "Bitte kurz begründen", "Ein Satz genügt: Woran erkennst du, dass das kein echter Kunde ist?"); return; }
    setLaeuft("test");
    const r = await api(`/agent/crm/kunden/${k.personId}/testeintrag-melden`, { method: "POST", body: JSON.stringify({ begruendung }) });
    setLaeuft(null);
    if (r.ok) { setTestOffen(false); setTestNotiz(""); melden("gut", "Gemeldet", r.json.meldung || "Die Vertriebsleitung prüft."); }
    else melden("schlecht", "Nicht gemeldet", r.json?.error || "Bitte erneut versuchen.");
  };

  // ── E-567: dieselben Server-Wege wie vorher hinter window.prompt / window.confirm — jetzt aus dem Office-Dialog ──
  const einmalPasswort = async (grund: string) => {
    const ref = (k.buchungen ?? [])[0]?.ref ?? k.zahlung?.referenz ?? null;
    if (!ref) { setGrundFrage(null); melden("schlecht", "Keine Bestellung", "Ohne Bestellung gibt es kein Kundenkonto."); return; }
    setGrundLaeuft(true); setGrundFehler(null);
    const r = await api(`/agent/zugang/${encodeURIComponent(String(ref))}/einmal-passwort`, {
      method: "POST", body: JSON.stringify({ grund }),
    });
    setGrundLaeuft(false);
    if (r.ok && r.json?.passwort) {
      setGrundFrage(null);
      setEinmalPw({ passwort: r.json.passwort, hinweis: r.json.hinweis || "" });
      melden("gut", "Einmal-Passwort erzeugt", "Es steht unter der Lage – genau einmal. Lies es dem Kunden vor.");
    } else {
      const f = r.json?.error || "Nur die Vertriebsleitung darf das.";
      setGrundFehler(f); melden("schlecht", "Kein Einmal-Passwort", f);
    }
  };
  const kontoSperre = async (sperren: boolean, grund: string) => {
    if (sperren && !grund.trim()) { setGrundFehler("Ohne Grund wird nicht gesperrt."); melden("schlecht", "Nicht gesperrt", "Ohne Grund wird nicht gesperrt."); return; }
    setGrundLaeuft(true); setGrundFehler(null);
    const r = await api(`/agent/crm/kunden/${k.personId}/konto-sperre`, {
      method: "POST", body: JSON.stringify({ sperren, grund: grund?.trim() || undefined }),
    });
    setGrundLaeuft(false);
    if (r.ok) { setGrundFrage(null); setKontoGesperrt(r.json?.gesperrt === true); melden("gut", r.json?.gesperrt ? "Konto gesperrt" : "Konto freigeschaltet", r.json?.hinweis || k.name); }
    else { const f = r.json?.error || "Bitte erneut versuchen."; setGrundFehler(f); melden("schlecht", "Nicht geändert", f); }
  };
  const irrtumMarkieren = async () => {
    if (irrtumFrage == null) return;
    setIrrtumLaeuft(true); setIrrtumFehler(null);
    const r = await api(`/agent/log/${irrtumFrage}/void`, { method: "POST", body: "{}" });
    setIrrtumLaeuft(false);
    if (r.ok) { setIrrtumFrage(null); melden("gut", "Als irrtümlich markiert", "Der Eintrag bleibt durchgestrichen im Protokoll stehen."); void verlaufNachladen(); }
    else { const f = r.json?.error || "Konnte den Eintrag nicht stornieren."; setIrrtumFehler(f); melden("schlecht", "Nicht markiert", f); }
  };

  // ── Sperrgrund für „Zahlungsdaten senden“ — vom Server ──────────────────
  const buchungen = k.buchungen ?? [];
  const sperre = k.sendeGrund
    ? (k.sendeMoeglich ? null : { grund: k.sendeText || "Senden ist gerade nicht möglich.", ziel: (k.sendeGrund === "keine_email" ? "stammdaten" : k.sendeGrund === "keine_bestellung" ? "produkt" : null) as "stammdaten" | "produkt" | null })
    : !k.email ? { grund: "Keine E-Mail-Adresse — ohne sie kann nichts rausgehen.", ziel: "stammdaten" as const }
    : buchungen.length === 0 ? { grund: "Keine Bestellung vorhanden — es gibt nichts zu bezahlen.", ziel: "produkt" as const } : null;
  const offeneBuchungen = buchungen.filter((b) => b.offen);
  const gemeldet = offeneBuchungen.filter((b) => b.zahlungText?.startsWith("Zahlung gemeldet"));
  // Stammdaten hängen an der Bestellung (Referenz) — ohne sie ist Speichern
  // im Reiter „Daten“ zwecklos. Trifft praktisch nur Neukunden (Gruppe C).
  const hatBestellung = !!(k.zahlung?.ref || buchungen[0]?.ref);

  // ═══ DIE TEILE DER AKTE (E-607, 21.12.2026) ═══
  // Jeder Teil steht EINMAL hier und wird unten eingesetzt: im Cockpit des neuen Office (fünf Reiter) und in der bisherigen Akte
  // (Chefbüro, alte Ansicht — acht Reiter, unverändert). Kein Teil ist doppelt geschrieben.
  const lageTitel: ReactNode = (
    sitArt === "rate_ueberfaellig" && sitRate ? `Rate ${sitRate.nr} · ${eur(sitRate.betragCents)} · seit ${sitRate.tage} ${sitRate.tage === 1 ? "Tag" : "Tagen"} überfällig – hol sie zurück`
                    : sitArt === "zusage_gebrochen" ? `Zusage vom ${dtag(sit?.zusageAm ?? k.zusagedatum)} nicht gehalten – fass nach`
                    : sitArt === "rueckruf_faellig" ? `Rückruf war für ${sit?.rueckrufAm ? terminText(sit.rueckrufAm) : "heute"} vereinbart – er wartet auf dich`
                    : sitArt === "bezahlt_ohne_termin" ? "Mandat da, Termin fehlt – buche das Startgespräch"
                    : sitArt === "startgespraech_erledigt" ? `Startgespräch geführt${(sit as any)?.startgespraechAm ? ` am ${dtag((sit as any).startgespraechAm)}` : ""} – ${sit?.naechsteRate ? `nächste Rate ${eur(sit.naechsteRate.betragCents)} am ${dtag(sit.naechsteRate.faelligAm)}` : "alles läuft"}`
                    : sitArt === "alles_gut" && sit?.terminAm && (sit as any)?.terminQuelle === "support" ? `Support-Termin ${terminText(sit.terminAm)} – der Kunde braucht Hilfe`
                    /* E-283 (05.10.2026): das Limit-Gespräch — vorher stand hier „Alles läuft“, als gäbe es keinen Termin. */
                    : sitArt === "alles_gut" && sit?.terminAm && (sit as any)?.terminQuelle === "limit_gespraech" ? `Limit-Gespräch ${terminText(sit.terminAm)} – Raten, Akte und der nächste Schritt`
                    : sitArt === "zahlung_gemeldet" ? "Kunde meldet Zahlung – das Geld ist noch nicht da. Sichere den Termin"
                    : sitArt === "rechnung_offen" ? `Antrag fertig – ${paketPreis(k) ? `${eur(paketPreis(k))} offen` : "Rechnung offen"}. Schick die Zahlungsdaten`
                    : sitArt === "lead_ohne_antrag" ? "Registriert, noch kein Antrag – hol das Mandat"
                    /* E-051 Nr. 3: VORHER „Heute ${terminText(…)}“ — terminText liefert
                       selbst schon „Heute 14:20“ (Berlin-Zeit), also stand dort
                       „Heute Heute 14:20“. NACHHER nur terminText (formatiert mit
                       timeZone Europe/Berlin, keine UTC-Uhrzeit). */
                    : sitArt === "termin_heute" ? `${sit?.terminHeute ? terminText(sit.terminHeute) : "Heute"} – das Gespräch steht`
                    : sit?.naechsteRate ? `Alles läuft – nächste Rate ${eur(sit.naechsteRate.betragCents)} am ${dtag(sit.naechsteRate.faelligAm)}`
                    : "Alles läuft – nichts fällig"
  );
  const lageSatz: ReactNode = (
    sitArt === "rate_ueberfaellig" ? `Weich einsteigen: vorstellen, entschuldigen, zuhören – kein Inkasso-Ton. Holst du die Rate zurück, gehören ${sitRate ? eur(Math.round(sitRate.betragCents * REAKTIVIERUNG_ANTEIL)) : "50 %"} dir.`
                    : sitArt === "zusage_gebrochen" ? "Kein Vorwurf am Telefon – frag, was dazwischenkam, und vereinbare ein neues, konkretes Datum."
                    : sitArt === "rueckruf_faellig" ? "Der Kunde hat diese Zeit selbst gewählt – ruf jetzt an und knüpf ans letzte Gespräch an."
                    : sitArt === "bezahlt_ohne_termin" ? "Der Kunde hat bezahlt und wartet. Im Startgespräch aktivierst du sein Konto – vergib den nächsten freien Termin."
                    : sitArt === "startgespraech_erledigt" ? "Das Startgespräch ist geführt und bleibt es. Braucht der Kunde später Hilfe – Technik, Ablauf, Unterlagen –, buch ihm einen Support-Termin. Der ändert diesen Stand nicht."
                    : sitArt === "alles_gut" && sit?.terminAm && (sit as any)?.terminQuelle === "support" ? "Ein Support-Termin ist ein Hilfegespräch für einen Bestandskunden – kein Verkauf, kein Startgespräch. Akte kurz durchsehen, pünktlich anrufen."
                    : sitArt === "alles_gut" && sit?.terminAm && (sit as any)?.terminQuelle === "limit_gespraech" ? "Alle drei Monate: Zahlungsnachweis, Stand der Akte und ein konkreter nächster Schritt zu einem höheren Limit – kein Verkauf, keine Limit-Zusage. Nach dem Gespräch als erledigt abhaken, erst dann zählt es."
                    : sitArt === "zahlung_gemeldet" ? "Bitte um den Überweisungsbeleg und sichere den Termin – mit dem Eingang aktivierst du direkt im Gespräch."
                    : sitArt === "rechnung_offen" ? "Antrag und Rechnung sind da – die Zahlung fehlt noch. Ruf an, vereinbare den Termin und weise dezent darauf hin: Geht die Rechnung vor dem Termin ein, aktivierst du im Gespräch direkt."
                    : sitArt === "lead_ohne_antrag" ? "Daten aufnehmen, Paket am Telefon annehmen lassen, Zugänge senden – der Leitfaden führt dich durch."
                    : sitArt === "termin_heute" ? "Akte kurz durchsehen, pünktlich anrufen – Termintreue wird gemessen."
                    : "Betreuter Kunde ohne offenen Schritt. Eine kurze Notiz nach jedem Kontakt hält die Akte lebendig."
  );
  const marken1 = (
    <>
      <span className={`pi-marke${vollstaendig ? " gut" : " still"}`}
            title={akt ? `Paket ${akt.vollstaendig.paketBezahlt ? "✓" : "–"} · SCHUFA ${akt.vollstaendig.schufaBezahlt ? "✓" : "–"} · Kontoauszug ${akt.vollstaendig.kontoauszug ? "✓" : "–"} · Ausweis ${akt.vollstaendig.ausweis ? "✓" : "–"}` : undefined}>
        Karte: {kartenText}
      </span>
      {/* E-213: „gekündigt" steht VOR allem anderen. Wer die Akte öffnet,
          soll es lesen, bevor er zum Hörer greift — nicht danach. */}
      {k.gekuendigtAm && (
        <span className="pi-marke gekuendigt" title={`Gekündigt am ${dtag(k.gekuendigtAm)}${k.vertragEndeAm ? ` · Vertragsende ${dtag(k.vertragEndeAm)}` : " · endet mit der letzten Rate"}`}>
          {k.vertragBeendet ? "Vertrag beendet" : "Gekündigt"}
        </span>
      )}
    </>
  );
  const marken2 = (
    <>
      {k.mandatSeit && <span className="pi-marke">Mandat seit {dtag(k.mandatSeit)}</span>}
      {termin && <span className="pi-marke">Termin {terminText(k.terminAm!)}</span>}
      {k.termin && !termin && <span className="pi-marke">{terminText(k.termin.beginn)} · {k.termin.art}</span>}
      {/* E-IT-A (Gegenprüfung 08.10.2026, G4): Auf Stufe A ist die alte Zusage nur noch Hinweis, nicht rot — der Kunde hat seine Zahlung gemeldet. */}
      {zusage && <span className={`pi-marke${zusage.dringend && k.tier !== 1 ? " dringend" : ""}`}
                       title={zusage.dringend && k.tier === 1 ? "Der Kunde hat seine Zahlung inzwischen gemeldet — Eingang prüfen." : undefined}>Zusage {zusage.text}</span>}
      {rueckruf && <span className={`pi-marke${rueckrufJetzt ? " dringend" : " warn"}`}>Rückruf {rueckruf.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })} {rueckruf.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}</span>}
      {/* E-IT-A (08.10.2026): Wann ist er wieder in der Pipeline, und warum? Aus
          derselben Regel wie die Meldung nach dem Ergebnis. „Heute wieder dran"
          holt ihn sofort unter „Wieder dran" (Wiedervorlage von Hand, im Verlauf). */}
      {sit?.wiedervorlage?.ruht && (
        <span className="pi-marke still" data-fiaon="akte-ruhend" title="Ab dem 9. Fehlversuch ruht der Fall, bis der Kunde einen Termin bucht oder sich meldet.">
          Ruhend · {sit.wiedervorlage.versuche}× nicht erreicht
        </span>
      )}
      {sit?.wiedervorlage?.pausiert && !sit.wiedervorlage.ruht && sit.wiedervorlage.text && (
        <>
          <span className="pi-marke wieder" data-fiaon="akte-wieder-dran">{sit.wiedervorlage.text}</span>
          <button type="button" className="pi-link" data-fiaon="akte-heute-wieder-dran" disabled={!!laeuft}
                  onClick={() => void heuteWiederDran()}>{laeuft === "wiedervorlage" ? "…" : "Heute wieder dran"}</button>
        </>
      )}
    </>
  );
  const lageLimit = (
    <>
      {(sit as any)?.limit?.text && (
        <p className="pi-fussnote" data-fiaon="akte-limit" title="Pro, Ultra und High-End: alle drei Monate, vom Kunden im Kundenbereich gebucht. Mitarbeiter buchen es jederzeit im Kalender.">
          {String((sit as any).limit.text)}
        </p>
      )}
    </>
  );
  const lageErreichbar = (
    <>
      {k.erreichbarkeit && (
        <p className="pi-fussnote r-kundenakte-erreichbar" style={{ color: "#93c5fd" }}
           title="So hat der Kunde es im Antrag angegeben.">
          Wunsch-Erreichbarkeit: {k.erreichbarkeit}{k.hitze?.jetztErreichbar === false ? " — gerade außerhalb seines Fensters" : ""}
        </p>
      )}
    </>
  );
  const lageKnoepfe = (
    <>
      {(sitArt === "rate_ueberfaellig" || sitArt === "lead_ohne_antrag") && (
        k.telefonWaehlbar
          ? <button type="button" className="pi-knopf riesig" onClick={() => { anrufen(k.telefonWaehlbar, k.personId, k.name, sitRate?.id ?? null); setLeitfadenAuf(true); }}><Phone size={18} strokeWidth={1.75} /> Anrufen mit Leitfaden</button>
          : cockpit && !k.telefon
            ? <button type="button" className="pi-knopf riesig warn" onClick={() => { setReiter("daten"); setBearbeiten(true); setBearbeitenFokus("phone"); }}><Phone size={18} strokeWidth={1.75} /> Nummer fehlt – jetzt eintragen</button>
            : <button type="button" className="pi-knopf riesig warn" onClick={() => setLeitfadenAuf(true)}><Phone size={18} strokeWidth={1.75} /> {k.telefon ? "Vorwahl fehlt – unten ergänzen" : "Nummer fehlt – unter „Daten“"}</button>
      )}
      {(sitArt === "zusage_gebrochen" || sitArt === "rueckruf_faellig" || sitArt === "termin_heute") && (
        <button type="button" className="pi-knopf riesig" disabled={!k.telefonWaehlbar} onClick={() => anrufen(k.telefonWaehlbar, k.personId, k.name, sitRate?.id ?? null)}><Phone size={18} strokeWidth={1.75} /> Anrufen</button>
      )}
      {sitArt === "startgespraech_erledigt" && (
        <button type="button" className={`pi-knopf riesig${hatTermin ? " gut r-kundenakte-steht" : " still"}`} aria-expanded={terminOffen} onClick={() => setTerminOffen((v) => !v)}>{hatTermin ? <><Check size={17} strokeWidth={2} /> Termin steht</> : "Support-Termin buchen"}</button>
      )}
      {(sitArt === "bezahlt_ohne_termin" || sitArt === "zahlung_gemeldet") && (
        <button type="button" className={`pi-knopf riesig${hatTermin ? " gut r-kundenakte-steht" : ""}`} aria-expanded={terminOffen} onClick={() => setTerminOffen((v) => !v)}>{hatTermin ? <><Check size={17} strokeWidth={2} /> Termin steht</> : "Termin buchen"}</button>
      )}
      {sitArt === "rechnung_offen" && (
        <button type="button" className="pi-knopf riesig gut" disabled={!!laeuft || !!sperre} title={sperre ? sperre.grund : `Zahlungsdaten und Rechnung an ${k.email}`} onClick={() => setBestaetigen(true)}>
          <Send size={17} strokeWidth={1.75} /> {laeuft === "rechnung" ? "Sende …" : "Zahlungsdaten senden"}
        </button>
      )}
      {/* Der zweite Weg zum selben Ziel — steht direkt neben der Mail,
          weil er im Gespräch direkt nach ihr kommt: „Darf ich Ihnen
          das auch per WhatsApp schicken?" */}
      {(sitArt === "rechnung_offen" || sitArt === "zusage_gebrochen" || sitArt === "rate_offen" || sitArt === "rate_ueberfaellig") && waNummer && (
        <button type="button" className="pi-knopf riesig wa" onClick={perWhatsApp}
                title={`Öffnet WhatsApp mit fertiger Nachricht an ${k.telefonWaehlbar}`}>
          <span className="pi-wa-zeichen" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor">
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.13h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.36c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.21-8.24 8.21Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.79.97-.14.16-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.47c-.17 0-.43.06-.66.31-.22.25-.87.85-.87 2.07s.9 2.4 1.02 2.56c.12.17 1.75 2.67 4.25 3.75.59.26 1.06.41 1.42.52.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.14-1.18-.06-.11-.22-.17-.47-.29Z"/>
            </svg>
          </span>
          Per WhatsApp
        </button>
      )}
    </>
  );
  const mehrTeil = (
    <>
      {/* Sekundäres wandert ins „Mehr“-Menü – die Knopf-Wüste ist Geschichte. */}
      <span className="pi-mehr" ref={mehrRef}>
        <button type="button" className="pi-lade-zu r-kundenakte-mehr-knopf" ref={mehrKnopfRef} aria-label="Mehr Aktionen" title="Mehr Aktionen: Zahlung, Zugang, Schreiben" aria-haspopup="true" aria-expanded={mehrOffen} onClick={() => setMehrOffen((v) => !v)}><MoreHorizontal size={18} strokeWidth={1.75} /><span className="r-kundenakte-mehr-wort">Mehr</span></button>
        {/* E-567: im neuen Office klappt das Menü unter dem Knopf auf (am Handy in voller Breite) — Esc und ein Klick daneben schließen es. */}
        {mehrOffen && (
          <span ref={mehrMenueRef} className="pi-mehr-menue" role="group" aria-label="Weitere Aktionen" onClick={() => setMehrOffen(false)}>
            <span className="r-kundenakte-mehr-gruppe" aria-hidden="true">Zahlung &amp; Termin</span>
            <button type="button" onClick={() => setBestaetigen(true)} disabled={!!sperre}>Zahlungsdaten senden{sperre ? " (gesperrt)" : ""}</button>
            {/* Auch hier, damit der Weg in JEDER Lage erreichbar ist —
                nicht nur, wenn eine Rechnung offen steht. */}
            <button type="button" onClick={perWhatsApp} disabled={!waNummer}>Zahlungsdaten per WhatsApp{waNummer ? "" : " (keine Nummer)"}</button>
            <button type="button" onClick={() => setTerminOffen(true)}>Termin buchen</button>
            <button type="button" onClick={() => setProduktOffen(true)}>{buchungen.some((b) => b.offen && b.art === "paket") ? "Produkt tauschen" : "Produkt hinzufügen"}</button>
            <span className="r-kundenakte-mehr-gruppe" aria-hidden="true">Konto &amp; Zugang</span>
            <button type="button" onClick={() => {
              const ref = buchungen[0]?.ref ?? k.zahlung?.referenz ?? null;
              if (!ref) { melden("schlecht", "Keine Bestellung", "Ohne Bestellung gibt es kein Kundenkonto."); return; }
              // E-567: VORHER window.prompt — NACHHER der Office-Dialog mit Grund-Feld (derselbe Server-Weg).
              setGrundFehler(null); setGrundFrage("einmalpw");
            }}>Einmal-Passwort erzeugen</button>
            <button type="button" onClick={() => {
              void (async () => {
                const r = await api(`/agent/crm/kunden/${k.personId}/bonitaet-bestellen`, { method: "POST" });
                if (r.ok) melden("gut", r.json?.existing ? "Bestellung besteht bereits" : "Bonitätsauswertung bestellt",
                  `${r.json?.hinweis || ""}${r.json?.paymentReference ? ` Verwendungszweck: ${r.json.paymentReference}` : ""}`);
                else melden("schlecht", "Nicht bestellt", r.json?.error || "Bitte erneut versuchen.");
              })();
            }}>Bonitätsauswertung bestellen</button>
            <button type="button" onClick={() => {
              void (async () => {
                const r = await api(`/agent/onboarding/person/${k.personId}/gefuehrt`, { method: "POST" });
                if (r.ok) melden("gut", r.json?.hinweis || "Startgespräch festgehalten", k.name);
                else melden("schlecht", "Nicht festgehalten", r.json?.error || "Bitte erneut versuchen.");
              })();
            }}>Startgespräch geführt ✓</button>
            <button type="button" onClick={() => {
              const sperren = !kontoGesperrt;
              // E-567: Sperren fragt den Grund im Office-Dialog (VORHER window.prompt); Freischalten geht wie bisher direkt.
              if (sperren) { setGrundFehler(null); setGrundFrage("sperren"); return; }
              void kontoSperre(false, "");
            }}>{kontoGesperrt ? "Konto freischalten" : "Konto sperren"}</button>
            <span className="r-kundenakte-mehr-gruppe" aria-hidden="true">Schreiben &amp; Kontakt</span>
            <button type="button" onClick={() => { setFreiOffen(true); setFreiVorschau(null); }}>Freie Nachricht schreiben</button>
            <button type="button" onClick={() => setBlatt(true)}>Gesprächsblatt</button>
            <button type="button" onClick={() => setSendeMenue(true)}>E-Mail senden</button>
            <button type="button" onClick={() => void nummerKorrektur()} disabled={!k.email}>Nummer korrigieren lassen</button>
            <button type="button" onClick={() => void terminlinkKopieren()}>{linkKopiert ? "Terminlink kopiert" : "Terminlink kopieren"}</button>
            {k.email && <a href={`mailto:${k.email}`}>eigenes Mailprogramm</a>}
          </span>
        )}
      </span>
    </>
  );
  const freiTeil = (
    <>
      {/* 29.08.2026: Das Einmal-Passwort steht GROSS und nur einmal da —
          der Agent liest es dem Kunden am Telefon vor. */}
      {/* 29.08.2026: Freie Nachricht im FIAON-Design — dieselbe Server-Kette
          wie in der Bestand-Akte (Vorschau vor dem Senden). */}
      {freiOffen && (
        <div className="pi-stapel r-kundenakte-box" ref={freiRef} style={{ border: "1px solid rgba(148,163,184,.25)", borderRadius: 12, padding: "10px 14px" }}>
          <span className="r-kundenakte-box-titel">Freie Nachricht an {k.name}</span>
          <span className="r-kundenakte-box-satz">Erst „Vorschau“, dann „Jetzt senden“ — so siehst du genau, was ankommt.</span>
          <input className="pi-eingabe" value={freiBetreff} onChange={(ev) => { setFreiBetreff(ev.target.value); setFreiVorschau(null); }}
                 aria-label="Betreff" placeholder="Betreff — wird auch die Überschrift" style={{ width: "100%" }} />
          <textarea className="pi-eingabe" value={freiText} onChange={(ev) => { setFreiText(ev.target.value); setFreiVorschau(null); }}
                    aria-label="Nachricht" rows={5} placeholder="Deine Nachricht. Die Anrede setzt das System selbst — Leerzeile = neuer Absatz."
                    style={{ width: "100%", resize: "vertical" }} />
          <span className="pi-reihe">
            <button type="button" className="pi-knopf still klein" disabled={!freiBetreff.trim() || !freiText.trim()}
                    onClick={() => { void (async () => {
                      const r = await api(`/agent/mail/${k.personId}/frei/vorschau`, { method: "POST", body: JSON.stringify({ betreff: freiBetreff, text: freiText }) });
                      if (r.ok && r.json?.ok) setFreiVorschau(r.json); else melden("schlecht", "Keine Vorschau", r.json?.error || "Bitte erneut versuchen.");
                    })(); }}>Vorschau</button>
            {freiVorschau && (
              <button type="button" className="pi-knopf klein" onClick={() => { void (async () => {
                const r = await api(`/agent/mail/${k.personId}/frei`, { method: "POST", body: JSON.stringify({ betreff: freiBetreff, text: freiText }) });
                if (r.ok && r.json?.ok) { melden("gut", "Verschickt", r.json.meldung); setFreiOffen(false); setFreiBetreff(""); setFreiText(""); setFreiVorschau(null); }
                else melden("schlecht", "Nicht verschickt", r.json?.meldung || r.json?.error || "Bitte erneut versuchen.");
              })(); }}>Jetzt senden</button>
            )}
            <button type="button" className="pi-knopf still klein" onClick={() => setFreiOffen(false)}>Abbrechen</button>
          </span>
          {freiVorschau && (
            <iframe title="Vorschau" className="r-kundenakte-vorschau" srcDoc={freiVorschau.html} style={{ width: "100%", height: 360, border: "1px solid rgba(148,163,184,.25)", borderRadius: 10, background: "#f0f4fa" }} />
          )}
        </div>
      )}
      {einmalPw && (
        <div className="pi-stapel r-kundenakte-box r-kundenakte-einmal" ref={einmalRef} style={{ background: "rgba(37,99,235,.12)", border: "1px solid rgba(96,165,250,.4)", borderRadius: 12, padding: "10px 14px" }}>
          <span className="pi-luecke r-kundenakte-einmal-titel" style={{ color: "#dbeafe", fontWeight: 600 }}>Einmal-Passwort (wird genau EINMAL angezeigt):</span>
          <b className="r-kundenakte-einmal-pw" style={{ fontSize: 22, letterSpacing: ".08em", color: "#93c5fd", userSelect: "all" }}>{einmalPw.passwort}</b>
          <span className="pi-fussnote">{einmalPw.hinweis}</span>
          <span className="pi-reihe"><button type="button" className="pi-knopf still klein" onClick={() => setEinmalPw(null)}>Gelesen — ausblenden</button></span>
        </div>
      )}
    </>
  );
  const sperreTeil = (
    <>
      {sperre && sitArt === "rechnung_offen" && (
        <div className="pi-stapel r-kundenakte-box r-kundenakte-sperre">
          <span className="pi-luecke r-kundenakte-sperre-grund" style={{ color: "#fde68a" }}>{sperre.grund}</span>
          {sperre.ziel === "stammdaten" && (
            <span className="pi-reihe">
              <input className="pi-eingabe" value={mailNachtrag} onChange={(e) => setMailNachtrag(e.target.value)} placeholder="E-Mail nachtragen" aria-label="E-Mail-Adresse nachtragen" type="email" inputMode="email" style={{ minWidth: 200 }} />
              <button type="button" className="pi-knopf still" disabled={!!laeuft || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mailNachtrag.trim())} onClick={() => void mailNachtragen()}>{laeuft === "mailnachtrag" ? "Speichert …" : "Speichern"}</button>
            </span>
          )}
          {sperre.ziel === "produkt" && <button type="button" className="pi-knopf still" onClick={() => setProduktOffen(true)}>Produkt anlegen</button>}
        </div>
      )}
      {!k.telefonWaehlbar && k.telefon && <NummerLandNachtragen k={k} onFertig={onNeu} />}
    </>
  );
  const terminTeil = (
    <>
      {/* E-048 Nr. 1: VORHER Datum-/Uhrzeit-Freitext — NACHHER klickbare freie Zeiten. */}
      {terminOffen && (
        <div className="r-kundenakte-termin" ref={terminRef}>
          <span className="r-kundenakte-box-titel">Termin buchen — freie Zeit antippen, dann bestätigen</span>
          <SlotWahl laeuft={laeuft === "termin"} onBuchen={terminBuchen} onZu={() => setTerminOffen(false)} />
        </div>
      )}
    </>
  );
  const produktTeil = (
    <>
      {produktOffen && <div ref={produktRef}><ProduktDunkel k={k} aufKlappen={setProduktOffen} fertig={async (m) => { melden("gut", "Produkt gespeichert", m); await frisch(); onZaehler(); }} /></div>}
    </>
  );
  const leitfadenTeil = (
    <>
      {leitfadenAuf && <div ref={leitfadenRef} className="r-kundenakte-leitfaden-in-akte"><Leitfaden stufe={sitLeitfaden} startAuf onZu={() => setLeitfadenAuf(false)} /></div>}
    </>
  );
  const bonitaetTeil = (
    <>
      {/* E-330 (12.10.2026): Die Bonitätsauswertung als großer Knopf, wo man hinschaut — für jeden Kunden mit
          bezahlter Buchung. Ein Klick, ein Kunde (kein Sammellauf: jede Auswertung kostet). Alles Weitere
          (Anfordern, Sichtprüfung, Verwerfen, Fassungen) bleibt im Reiter „Dokumente“. */}
      {buchungen.some((b) => b.bezahlt) && (
        <BonitaetsauswertungKarte personId={k.personId} name={k.name} melden={melden} onDetails={() => zuReiter("dokumente")} />
      )}
    </>
  );
  const abschlussTeil = (
    <>
      {/* ═══ GESPRÄCH ABSCHLIESSEN (Justin 24.08.) ═══
          VORHER: „Ergebnis festhalten“ mit 4–5 gleichrangigen Knöpfen
          (Termin gebucht (Mandat) · Nicht erreicht · Nummer falsch ·
          Überlegt noch · Kein Interesse) — dieselben Wege standen zusätzlich
          in der Fokus-Karte der Pipeline.
          NACHHER: ZWEI Wege, so wie das Gespräch wirklich endet —
          „Mandat angenommen“ (steht kein Termin, wird er direkt hier
          gebucht und das Mandat danach automatisch verbucht) oder
          „Kunde abgelehnt“ (danach der Grund). Die überfällige Rate behält
          ihre eigenen Ausgänge (Reaktivierung, E-042a) — dort gibt es kein
          neues Mandat zu gewinnen. */}
      <Sek titel={cockpit ? "Ergebnis eintragen" : "Gespräch abschließen"} erklaer={sitArt === "rate_ueberfaellig" ? "Wie ist das Reaktivierungs-Gespräch ausgegangen?" : cockpit ? "Ein Tipp nach dem Gespräch – unter jedem Knopf steht, wann der Mensch wieder dran ist." : "Zwei Wege: Mandat angenommen oder Kunde abgelehnt."}
           kopfRechts={cockpit ? undefined : <button type="button" className="pi-link" aria-expanded={alleErgebnisse} onClick={() => setAlleErgebnisse((v) => !v)}>{alleErgebnisse ? "zurück" : "anderes Ergebnis"}</button>}>
        {(cockpit || !alleErgebnisse) && sitArt === "rate_ueberfaellig" && sitRate && (
          <div className="pi-ew">
            <div className="pi-reihe">
              <button type="button" className={`pi-knopf klein ${sitFeld === "zahlt_am" ? "" : "still"}`} disabled={!!laeuft} onClick={() => { setSitFeld(sitFeld === "zahlt_am" ? null : "zahlt_am"); setSitDatum(tagPlus(1)); }}>Zahlt Rate am …</button>
              <button type="button" className={`pi-knopf klein ${sitFeld === "ausgesetzt" ? "" : "still"}`} disabled={!!laeuft} onClick={() => setSitFeld(sitFeld === "ausgesetzt" ? null : "ausgesetzt")}>Ratenpause: 1 Monat aussetzen</button>
              <button type="button" className="pi-knopf klein still" disabled={!!laeuft} onClick={() => void sitRatenErgebnis("nicht_erreicht")}>{laeuft === "sit-nicht_erreicht" ? "…" : "Nicht erreicht"}</button>
              <button type="button" className="pi-knopf klein warn" disabled={!!laeuft} onClick={() => void sitRatenErgebnis("nummer_blockiert")}>{laeuft === "sit-nummer_blockiert" ? "…" : "Kein Kontakt mehr möglich"}</button>
            </div>
            {sitFeld === "zahlt_am" && (
              <div className="pi-ew-feld" ref={sitFeldRef}>
                <label>Zahlt am<input type="date" className="pi-eingabe" value={sitDatum} min={heuteIso()} onChange={(e) => setSitDatum(e.target.value)} /></label>
                <button type="button" className="pi-knopf klein" disabled={!!laeuft} onClick={() => void sitRatenErgebnis("zahlt_am", { zusageDatum: sitDatum })}>Speichern</button>
              </div>
            )}
            {/* 18.09.2026 (Team-Feedback, Priorität 5): Hier stand eine Zahlungszusage in
                30 Tagen — die Rate blieb überfällig, die Mahnungen liefen weiter. Jetzt
                rückt die Kette wirklich um einen Monat (server/lib/fiaon-ratenpause.ts). */}
            {sitFeld === "ausgesetzt" && (
              <div className="pi-ew-feld" ref={sitFeldRef}>
                <label>Grund<input type="text" className="pi-eingabe" value={sitGrund} maxLength={300} onChange={(e) => setSitGrund(e.target.value)} /></label>
                <button type="button" className="pi-knopf klein" disabled={!!laeuft || sitGrund.trim().length < 5} onClick={() => void sitRatenErgebnis("ratenpause", { notiz: sitGrund.trim() })}>{laeuft === "sit-ratenpause" ? "…" : "Pause setzen"}</button>
                <small className="pi-sek-neben">Alle offenen Raten rücken einen Monat, Mahnungen ruhen bis zur neuen Fälligkeit. Buch danach oben den Termin – ausgesetzt ohne Gespräch verliert den Kunden.</small>
              </div>
            )}
          </div>
        )}

        {(cockpit || !alleErgebnisse) && sitArt !== "rate_ueberfaellig" && (
          <div className="pi-abschluss">
            {/* Die zwei Wege — groß, klar, nebeneinander. */}
            {abschluss === null && !abschlussTermin && (
              <div className="pi-abschluss-wege">
                <button type="button" className="pi-abschluss-weg gut" disabled={!!laeuft} onClick={() => void mandatBuchen()}>
                  <Check size={20} strokeWidth={2} />
                  <b>{laeuft === "mandat" ? "Speichert …" : "Mandat angenommen"}</b>
                  <small>{hatTermin ? "Termin steht – zählt sofort zu deinem Bestand." : "Termin fehlt noch – du buchst ihn gleich hier."}</small>
                </button>
                <button type="button" className="pi-abschluss-weg warn" disabled={!!laeuft} onClick={() => setAbschluss("abgelehnt")}>
                  <X size={20} strokeWidth={2} />
                  <b>Kunde abgelehnt</b>
                  <small>Danach wählst du den Grund.</small>
                </button>
              </div>
            )}

            {/* ── Mandat ohne Termin ────────────────────────────────────
                24.08.2026, Justin: „Was ist aber, wenn er einen Kunden hat,
                mit dem er sofort ALLES macht — oder der das Mandat annimmt
                und es keinen weiteren Termin gibt (warum auch immer)? Und
                der Satz ist unpassend … denke daher immer realitätsnahe."

                VORHER stand hier „Ein Mandat zählt mit gebuchtem Termin" —
                das las sich wie eine Bedingung fürs Mandat und war zudem
                falsch: Es geht um das Startgespräch, nicht um irgendeinen
                Termin. Und es gab KEINEN Weg vorbei: Wer im Gespräch schon
                alles erledigt hatte, musste einen Termin erfinden, um sein
                eigenes Mandat verbuchen zu können.

                NACHHER sagt der Satz, worum es geht, und darunter steht der
                zweite Weg für die Fälle, in denen es keinen Termin braucht.
                Der Grund wird festgehalten — sonst steht später ein Mandat
                ohne Startgespräch da und niemand weiß, warum. */}
            {abschlussTermin && (
              <div className="pi-abschluss-schritt" ref={abschlussRef}>
                <p className="pi-sek-satz">
                  Wähle die Zeit für das <b>Startgespräch</b> mit deinem neuen Kunden – dort schaltest du sein Konto frei.
                  Sobald der Termin steht, wird das Mandat automatisch verbucht.
                </p>
                <SlotWahl laeuft={laeuft === "termin" || laeuft === "mandat"}
                          onBuchen={async (iso, label) => {
                            const ok = await terminBuchen(iso, label);
                            if (!ok) return false;
                            setAbschlussTermin(false);
                            await mandatVerbuchen(label);
                            return true;
                          }}
                          onZu={() => setAbschlussTermin(false)} />
                <div className="pi-ohne-termin">
                  <span>Es braucht keinen Termin?</span>
                  {OHNE_TERMIN.map((g) => (
                    <button key={g.key} type="button" className="pi-knopf still klein" disabled={!!laeuft}
                            onClick={async () => {
                              setAbschlussTermin(false);
                              await mandatVerbuchen(undefined, g.notiz);
                            }}>{g.text}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Ablehnung: der Grund. */}
            {abschluss === "abgelehnt" && (
              <div className="pi-abschluss-schritt" ref={abschlussRef}>
                <p className="pi-sek-satz">Warum ist das Mandat nicht zustande gekommen?</p>
                <div className="pi-reihe">
                  <button type="button" className="pi-knopf klein still" disabled={!!laeuft} onClick={async () => { if (await ergebnis("nicht_erreicht")) setAbschluss(null); }}>{laeuft === "nicht_erreicht" ? "…" : "Nicht erreicht"}</button>
                  <button type="button" className="pi-knopf klein still" disabled={!!laeuft} onClick={async () => { if (await ergebnis("nummer_falsch")) setAbschluss(null); }}>{laeuft === "nummer_falsch" ? "…" : "Nummer falsch"}</button>
                  <button type="button" className={`pi-knopf klein ${sitFeld === "rueckruf" ? "" : "still"}`} disabled={!!laeuft} onClick={() => setSitFeld(sitFeld === "rueckruf" ? null : "rueckruf")}>Überlegt noch – Rückruf</button>
                  <button type="button" className="pi-knopf klein warn" disabled={!!laeuft} onClick={async () => {
                    if (!(await fragen({
                      titel: `Mandat nicht zustande gekommen – ${k.name} hat kein Interesse?`,
                      text: "Der Kunde wird gesperrt: Er erscheint bei keinem Mitarbeiter mehr und die Verteilung fasst ihn nicht mehr an. Zahlungs- und Vertragsdaten bleiben erhalten.",
                      folge: "Der Vorgang steht mit Grund im Kontaktprotokoll.", ja: "Sperren", gefaehrlich: true,
                    }))) return;
                    await ergebnis("erreicht_abgelehnt", { notiz: "Mandat nicht zustande gekommen – kein Interesse, vom Kunden im Gespräch erklärt." });
                  }}>{laeuft === "erreicht_abgelehnt" ? "…" : "Kein Interesse"}</button>
                  <button type="button" className="pi-link" onClick={() => { setAbschluss(null); setSitFeld(null); }}>zurück</button>
                </div>
                {sitFeld === "rueckruf" && (
                  <div className="pi-ew-feld" ref={sitFeldRef}>
                    <label>Rückruf am<input type="date" className="pi-eingabe" value={sitDatum} min={heuteIso()} onChange={(e) => setSitDatum(e.target.value)} /></label>
                    <label>Uhrzeit<input type="time" className="pi-eingabe" value={sitZeit} step={900} onChange={(e) => setSitZeit(e.target.value)} /></label>
                    <button type="button" className="pi-knopf klein" disabled={!!laeuft} onClick={async () => { if (await ergebnis("rueckruf_termin", { terminDatum: sitDatum, terminZeit: sitZeit, notiz: "Mandat noch offen – Kunde überlegt, Rückruf vereinbart." })) { setSitFeld(null); setAbschluss(null); } }}>Speichern</button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        {(cockpit || alleErgebnisse) && <div ref={alleRef} className="r-kundenakte-alle">{cockpit && <b className="r-kundenakte-ck-oder">Oder kurz festhalten</b>}<ErgebnisWahlDunkel onErgebnis={(art, zusatz) => ergebnis(art, zusatz)} laeuft={laeuft} kundeName={k.name} vorgabeDatum={datumWert} fragen={fragen} personId={k.personId}
                                               kontext={sit?.wiedervorlage ? { versuche: Number(sit.wiedervorlage.versuche || 0), stufeA: sit.wiedervorlage.stufeA === true, frisch: sit.wiedervorlage.frisch === true } : null} /></div>}
      </Sek>
    </>
  );
  const zweckTeil = (
    <>
      {/* E-046: Bei überfälliger Rate zeigt der Zahlungsbereich die RATE —
          VORHER stand hier „Zahlungsdaten: gesperrt – alles bezahlt“
          neben der offenen Rate (der gemeldete Widerspruch). */}
      {sitArt === "rate_ueberfaellig" && sitRate ? (
        <Sek titel="Offene Rate" erklaer="Diese Rate fehlt auf dem Konto. Referenz mitgeben – so ordnet die Buchhaltung die Zahlung sofort zu."
             kopfRechts={<button type="button" className="pi-knopf still klein" onClick={() => void ratenKopieren()}><Copy size={13} strokeWidth={1.75} /> {kopiert ? "Kopiert" : "Bankdaten kopieren"}</button>}>
          <p className="pi-zweck-zahl">{sitRate.referenz ?? k.zahlung?.referenz ?? "—"}</p>
          <p className="pi-sek-satz">Rate {sitRate.nr} · {eur(sitRate.betragCents)} · fällig {sitRate.faelligAm ? dtag(sitRate.faelligAm) : "—"} · per Überweisung</p>
          {/* 19.09.2026 (E-194): VORHER stand hier der Einzugs-Grund — meist
              „kein Einzug eingerichtet, bitte einrichten lassen“. NACHHER
              steht hier, wie der Kunde wirklich zahlt. */}
          <p className="pi-sek-satz leise">Jede Rate zahlt der Kunde per Überweisung — Bankverbindung und Verwendungszweck stehen in seiner Zahlungsmail und im Kundenbereich.</p>
          <p className="pi-sek-satz leise">Zahlungen bestätigt der Admin von Hand – bis dahin gilt die Rate als offen.</p>
          <div className="pi-reihe">
            <button type="button" className="pi-knopf still klein" disabled={laeuft === "sit-erinnerung"} onClick={() => void sitErinnerung()}>{laeuft === "sit-erinnerung" ? "…" : "Zahlungserinnerung senden"}</button>
            <button type="button" className="pi-link" onClick={() => zuReiter("zahlungen")}>{cockpit ? "Alle offenen Raten ansehen" : "Alle Raten im Reiter „Zahlungen & Raten“"}</button>
          </div>
        </Sek>
      ) : k.zahlung?.referenz && sitArt !== "alles_gut" ? (
        <Sek titel="Verwendungszweck" erklaer="Die erste Zahlung ist immer eine Überweisung mit dieser Referenz – so ordnet die Buchhaltung das Geld dem Kunden zu."
             kopfRechts={<button type="button" className="pi-knopf still klein" disabled={!k.zahlung.klartext} onClick={() => void zahlungsdatenKopieren()} title="Empfänger, IBAN, Betrag und Verwendungszweck als Text — fertig für WhatsApp"><Copy size={13} strokeWidth={1.75} /> {kopiert ? "Kopiert" : "Zahlungsdaten kopieren"}</button>}>
          <p className="pi-zweck-zahl">{k.zahlung.referenz}</p>
          {kopiert && <p className="pi-sek-satz gut">Empfänger, IBAN, Betrag und Verwendungszweck liegen in der Zwischenablage.</p>}
          {/* E-049 Nr. 2: Einträge springen in „Kunde bearbeiten“ (Daten-Reiter, Feld-Fokus). */}
          <VertragsLuecke k={k} melden={melden} onNachtragen={(feldKey) => { setReiter("daten"); setBearbeiten(true); setBearbeitenFokus(feldKey); }} />
          {!belegOffen ? (
            <button type="button" className="pi-link" aria-expanded={false} onClick={() => setBelegOffen(true)}>Überweisungsbeleg hinterlegen</button>
          ) : (
            <div className="r-kundenakte-box r-kundenakte-beleg" ref={belegRef} style={{ display: "grid", gap: 8 }}>
              <span className="r-kundenakte-box-titel">Überweisungsbeleg hinterlegen</span>
              <p className="pi-sek-satz leise">Foto oder PDF der Überweisung. Es erscheint bei der Zahlungsprüfung neben dem Bankeingang. Gebucht wird dadurch nichts.</p>
              <div className="pi-reihe">
                <label className="r-kundenakte-feld" style={{ display: "grid", gap: 4, flex: "1 1 220px" }}>
                  <span className="pi-sek-satz leise" style={{ fontSize: 11 }}>Beleg (Foto oder PDF)</span>
                  <input type="file" accept="image/*,application/pdf" className="pi-eingabe" style={{ paddingTop: 8 }} onChange={(e) => setBelegDatei(e.target.files?.[0] ?? null)} />
                </label>
                <label className="r-kundenakte-feld" style={{ display: "grid", gap: 4, flex: "0 0 170px" }}>
                  <span className="pi-sek-satz leise" style={{ fontSize: 11 }}>Überweisungsdatum</span>
                  <input type="date" className="pi-eingabe" value={belegDatum} onChange={(e) => setBelegDatum(e.target.value)} max={new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })} title="Überweisungsdatum laut Beleg" />
                </label>
              </div>
              <div className="pi-reihe">
                <input className="pi-eingabe" value={belegNotiz} onChange={(e) => setBelegNotiz(e.target.value)} aria-label="Notiz zum Beleg (freiwillig)" placeholder="Notiz (freiwillig)" />
                <button type="button" className="pi-knopf klein" disabled={!belegDatei || !belegDatum || !!laeuft} onClick={() => void belegHochladen()}>
                  {laeuft === "beleg" ? "Lädt …" : !belegDatei ? "Erst eine Datei wählen" : !belegDatum ? "Erst das Datum angeben" : "Hinterlegen"}
                </button>
                <button type="button" className="pi-link" onClick={() => { setBelegOffen(false); setBelegDatei(null); }}>Abbrechen</button>
              </div>
            </div>
          )}
        </Sek>
      ) : null}
    </>
  );
  const vorgeschichteTeil = (
    <>
      {(k.nichtErreicht >= 2 || k.ruhtSeit) && (
        <Sek titel="Vorgeschichte" erklaer="Was mit diesem Kunden schon versucht wurde – damit niemand zum fünften Mal dieselbe Nummer wählt.">
          <p className={k.ruhtSeit ? "pi-sek-satz leise" : "pi-sek-satz warn"}>
            {k.nichtErreicht}× nicht erreicht
            {k.letzterKontakt && `, zuletzt ${dtag(k.letzterKontakt)}`}
            {k.terminlinkMailAm && `, Terminlink versandt ${dtag(k.terminlinkMailAm)}`}
          </p>
          {k.ruhtSeit && <p className="pi-sek-satz leise">Ruht bis {k.wiedervorlage ? dtag(k.wiedervorlage) : "zur Wiedervorlage"}. Nicht anrufen — er hat den Terminlink und meldet sich selbst.</p>}
          {!k.email && (
            <div className="pi-reihe">
              <p className="pi-sek-satz leise">Keine E-Mail hinterlegt — es ging keine Mail raus.</p>
              <button type="button" className="pi-knopf still klein" onClick={() => void terminlinkKopieren()}><Copy size={13} strokeWidth={1.75} /> {linkKopiert ? "Kopiert" : "Terminlink für WhatsApp kopieren"}</button>
            </div>
          )}
        </Sek>
      )}
    </>
  );
  const kontoKurzTeil = (
    <>
      {/* E-IT-B (08.10.2026): Konto & Karte auch im Überblick — Stand der Einladung und „E-Mail erneut senden“. */}
      <KontoKarteKurz personId={k.personId} melden={melden} onAkte={() => zuReiter("antrag")} onDaten={() => zuReiter("daten")} />
    </>
  );
  const partnerTeil = (
    <>
      {/* E-386 (16.10.2026): Partner-Termin (Kooperationsvertrag) — nur sichtbar, wenn es einen angenommenen Partner gibt. */}
      <PartnerTerminKarte personId={k.personId} melden={melden} />
    </>
  );
  const bereichTeil = (
    <>
      {/* ═══ MEIN FIAON — was der Kunde in seinem Bereich sieht ═══
          06.09.2026 (Scheibe 7): Bisher konnte niemand im Team nachsehen,
          was im neuen Kundenbereich steht — Weg, Ansprüche, Girokonto.
          Genau daran scheiterten Rückfragen am Telefon. Die Karte lädt
          selbst und trägt den einen Knopf „Girokonto eröffnet“. */}
      {/* E-567: die Karte meldet „Kontoeröffnung gemeldet“ jetzt auch über die Meldung im Bild (vorher nur oben in der Karte). */}
      <KundenbereichKarte personId={k.personId} melden={neu ? melden : undefined} />
    </>
  );
  const arasTeil = (
    <>
      <ArasKarte personId={k.personId} melden={melden} />
    </>
  );
  const buchungenTeil = (
    <>
      <Sek titel="Buchungen" erklaer="Jede Bestellung dieses Kunden – was gebucht ist, was bezahlt ist, was offen bleibt."
           kopfRechts={auswahl.size > 0 ? (
             <span className="pi-reihe">
               <button type="button" className="pi-knopf warn klein" disabled={laeuft === "arch-auswahl"} onClick={() => void auswahlWegraeumen()}>{laeuft === "arch-auswahl" ? "Wird weggeräumt …" : `Auswahl wegräumen (${auswahl.size})`}</button>
               <button type="button" className="pi-link" onClick={() => setAuswahl(new Set())}>aufheben</button>
             </span>
           ) : undefined}>
        {buchungen.length === 0 && <p className="pi-sek-satz leise">Noch keine Bestellung. {cockpit ? "Oben unter „Mehr“ › „Produkt hinzufügen“ legst du eine an." : "Unter „Überblick“ legst du ein Produkt an."}</p>}
        {buchungen.map((b) => (
          <div key={b.ref} className={`pi-buchung${b.bezahlt ? " bezahlt" : b.erledigt ? " erledigt" : " offen"}`}>
            <b>{b.bezeichnung}</b>
            <span className={`art${b.art === "bonitaet" ? " zusatz" : ""}`}>{b.art === "bonitaet" ? "Zusatz" : "Paket"}</span>
            {b.betragCents != null && <span className="betrag">{eur(b.betragCents)}</span>}
            <span className="zustand">{b.zahlungText}</span>
            {!b.erledigt && <a href={`/api/fiaon/agent/customers/${encodeURIComponent(b.ref)}/invoice.pdf`} target="_blank" rel="noreferrer">Rechnung (PDF) <ExternalLink size={11} /></a>}
            <span className="rechts">gestellt {b.gestelltAm ? dtag(b.gestelltAm) : "—"}{b.faelligAm && !b.bezahlt && ` · fällig ${dtag(b.faelligAm)}`}</span>
            {/* §16 (E-044): VORHER stand hier der Servertext k.karte.text – NACHHER die Vollständigkeits-Weiche. */}
            {b.art !== "bonitaet" && b.bezahlt && <span className="voll">Karte: {kartenText}</span>}
            {b.verwendungszweck && !b.bezahlt && <span className="voll mono">Verwendungszweck: {b.verwendungszweck}</span>}
            {!b.bezahlt && !b.erledigt && buchungen.filter((x) => !x.erledigt).length > 1 && (
              <span className="rechts" style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
                <label className="r-kundenakte-waehle"><input type="checkbox" checked={auswahl.has(b.ref)} onChange={() => umschalten(b.ref)} aria-label={`${b.bezeichnung} zum Wegräumen auswählen`} /> wählen</label>
                <button type="button" className="pi-link r-kundenakte-doppelt" style={{ color: "#fcd34d" }} disabled={laeuft === `arch-${b.ref}` || laeuft === "arch-auswahl"} onClick={() => void buchungWegraeumen(b)}>{laeuft === `arch-${b.ref}` ? "…" : "Doppelt — wegräumen"}</button>
              </span>
            )}
          </div>
        ))}
        {offeneBuchungen.length >= 2 && (
          <p className="pi-sek-satz r-kundenakte-hinweis-satz" style={{ color: "#bfdbfe" }}>
            {gemeldet.length === 1
              ? <>Der Kunde hat für <b className="r-kundenakte-hell" style={{ color: "#fff" }}>{gemeldet[0].bezeichnung}</b> eine Zahlung gemeldet — sehr wahrscheinlich die gewollte Buchung. Die anderen kannst du wegräumen.</>
              : <>{offeneBuchungen.length} offene Buchungen. Frag am Telefon, welche der Kunde will — die anderen räumst du hier weg.</>}
          </p>
        )}
        {offeneBuchungen.length > 0 && <p className="pi-sek-satz warn">Offen insgesamt: <b className="r-kundenakte-hell" style={{ color: "#fff" }}>{eur(offeneBuchungen.reduce((s, b) => s + (b.betragCents ?? 0), 0))}</b></p>}
      </Sek>
      <RatenBlock k={k} melden={melden} fragen={fragen} onZaehler={onZaehler} />
    </>
  );
  const verlaufTeil = (
    <>
      <Sek titel="Verlauf" erklaer="Jedes festgehaltene Ergebnis und jede Notiz – wer wann was mit diesem Kunden besprochen hat."
           kopfRechts={<small className="pi-sek-neben">{wartezeit(k.letzterKontakt)}</small>}>
        {!verlauf && <p className="pi-sek-satz leise">Lade …</p>}
        {verlauf && verlauf.length === 0 && <p className="pi-sek-satz leise">Noch kein Eintrag.</p>}
        {verlauf && verlauf.length > 0 && (
          <ul className="pi-protokoll">
            {verlauf.map((v: any, i: number) => (
              <li key={v.id ?? i}>
                <b>{new Date(v.am).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</b>
                {" · "}<span>{v.von || v.agentName || v.agent || "System"}: {
                  /* E-168 (Team-Feedback Punkt 7): „Erreicht – zahlt am" ohne Datum ist keine verwertbare Information. */
                  v.ergebnis === "erreicht_zahlt_am" && v.zusagedatum ? `Erreicht — zahlt am ${dtag(v.zusagedatum)}`
                    : (ERGEBNIS_TEXT as Record<string, string>)[String(v.ergebnis)] || (v.art === "note" ? "Notiz" : v.art)}</span>
                {v.notiz && <> — {v.notiz}</>}
                {/* „Irrtümlich erfasst?" (P12, 01.09.2026): Soft-Storno über den
                    bestehenden Server-Weg — nicht gelöscht, sondern markiert. */}
                {/* E-567: VORHER window.confirm + window.alert — NACHHER der Office-Dialog (derselbe Server-Weg /agent/log/:id/void). */}
                {v.meins && v.id && (
                  <button type="button" className="r-kundenakte-irrtum"
                          style={{ marginLeft: 6, fontSize: 11, background: "none", border: "none", cursor: "pointer", textDecoration: "underline dotted", color: "inherit", opacity: 0.65 }}
                          title="Eintrag als irrtümlich markieren — er bleibt durchgestrichen im Protokoll"
                          onClick={() => { setIrrtumFehler(null); setIrrtumFrage(Number(v.id)); }}>
                    Irrtümlich?
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        <div className="pi-reihe">
          <input className="pi-eingabe" value={notiz} onChange={(e) => setNotiz(e.target.value)} placeholder="Notiz hinzufügen" aria-label="Notiz hinzufügen (Enter speichert)"
                 onKeyDown={(e) => { if (e.key === "Enter" && notiz.trim().length >= 2 && !laeuft) void ergebnis("notiz"); }} />
          <button type="button" className="pi-knopf klein" disabled={notiz.trim().length < 2 || !!laeuft} onClick={() => void ergebnis("notiz")}>{laeuft === "notiz" ? "…" : "Speichern"}</button>
        </div>
      </Sek>
    </>
  );
  const anrufeTeil = (
    <>
      <Sek titel="Anrufe & Aufnahmen" erklaer="Jeder Anruf über das System – mit Aufnahme und Zusammenfassung, solange die Aufbewahrungsfrist läuft.">
        {anrufe === null && <p className="pi-sek-satz leise">Lade Anrufe …</p>}
        {anrufe && anrufe.length === 0 && <p className="pi-sek-satz leise">Noch kein Anruf über das System. Anrufe von Hand tauchen hier nicht auf – halte ihr Ergebnis im Verlauf fest.</p>}
        {anrufe && anrufe.map((a: any) => (
          <div key={a.id} className="pi-anruf">
            <div className="pi-anruf-kopf">
              <b>{a.richtung === "eingehend" ? "Kunde rief an" : "Anruf an den Kunden"}</b>
              <span>{new Date(a.beginn).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}{a.dauer_sek ? ` · ${Math.round(Number(a.dauer_sek) / 60)} Min` : ""}{a.agent ? ` · ${a.agent}` : ""}</span>
            </div>
            {a.zusammenfassung && <p className="pi-sek-satz leise">{a.zusammenfassung}</p>}
            {a.hat_aufnahme && <AnrufPlayer anrufId={Number(a.id)} ton={neu ? "hell" : "dunkel"} />}
          </div>
        ))}
      </Sek>
    </>
  );
  const kundeMehrTeil = (
    <>
      {/* Der Sprachvermerk steht direkt hinter den Anrufen — dort wird er
          gefüllt, gleich nachdem jemand die Barriere erlebt hat. */}
      <Sprachvermerk personId={k.personId} />
      <Betreuer personId={k.personId} aktuell={k.betreuer ?? null} onFertig={() => void frisch()} />
      <Sek titel="Kein echter Kunde?" erklaer="Melden statt löschen – die Vertriebsleitung prüft, der Kunde bleibt bis zur Entscheidung in deiner Liste.">
        {!testOffen ? (
          <button type="button" className="pi-link" style={{ justifySelf: "start" }} onClick={() => setTestOffen(true)}>Als Testeintrag melden</button>
        ) : (
          <div className="pi-reihe" ref={testRef}>
            <input className="pi-eingabe" value={testNotiz} onChange={(e) => setTestNotiz(e.target.value)} aria-label="Begründung: Woran erkennst du, dass es kein echter Kunde ist?" placeholder="Woran erkennst du das? (ein Satz)" />
            <button type="button" className="pi-knopf still klein" disabled={testNotiz.trim().length < 5 || !!laeuft} onClick={() => void testeintragMelden()}>{laeuft === "test" ? "Meldet …" : "Melden"}</button>
            <button type="button" className="pi-link" onClick={() => { setTestOffen(false); setTestNotiz(""); }}>Abbrechen</button>
          </div>
        )}
      </Sek>
    </>
  );
  const schriftTeil = (
    <>
      {/* 18.09.2026 (Team-Feedback Priorität 6): der ganze Mailverkehr — auch was der Kunde schrieb. */}
      {/* 25.09.2026 (E-240): Die Route liefert seit dem 24.09. auch WhatsApp — der Satz sagt es jetzt. */}
      <Sek titel="Schriftverkehr" erklaer="Jede E-Mail und WhatsApp zwischen Kunde und FIAON: was er geschrieben hat, was Mara oder du geantwortet hast, was automatisch rausging. Offene Entwürfe stehen oben.">
        <Schriftverkehr personId={k.personId} frisch={postRunde} />
      </Sek>
    </>
  );
  const versandTeil = (
    <>
      <Sek titel="Versand" erklaer="Was an diesen Kunden rausging und was du erneut schicken kannst. Freie E-Mails mit Vorschau öffnen im Sendefenster darüber."
           kopfRechts={<button type="button" className="pi-knopf klein" onClick={() => setSendeMenue(true)}><Mail size={13} strokeWidth={1.75} /> E-Mail senden</button>}>
        <Versandzentrum personId={k.personId} frisch={postRunde} />
      </Sek>
    </>
  );
  const dokumenteTeil = (
    <>
      <Sek titel="Dokumente" erklaer="Was zum Kunden vorliegt – Ausweis, Kontoauszug, Auskunft. Schickt der Kunde dir etwas per Mail oder WhatsApp, weil er im Portal nicht weiterkommt, lädst du es hier für ihn hoch.">
        {doku === null && <p className="pi-sek-satz leise">Lade den Stand …</p>}
        {doku === "fehlt" && <p className="pi-sek-satz leise">Zu diesem Kunden liegt noch keine Bestellung mit Unterlagen vor.</p>}
        {doku && doku !== "fehlt" && (
          <>
            {/* E-IT-C (08.10.2026): Je Unterlage die Dateiliste mit Lese-Befund — Hinzufügen, Alles
                ersetzen, Entfernen (mit Grund, bleibt im Archiv), Geprüft, Neu lesen. Vorher kannte die
                Akte nur „Ersetzen“ (alles neu wählen) und „Löschen“ (ohne Archiv). */}
            <UnterlagenAkte key={unterlagenRunde} personId={k.personId} ton="dunkel" melden={(t, titel, text) => melden(t, titel, text)}
                            onGeaendert={() => { void dokuLaden(); void frisch(); }} />
            {/* Integration E-IT-C × E-IT-D (08.10.2026, 4a): Fehlt die Auskunft, sagt die Akte ihre Stufe („Bezahlt am … —
                Beschaffung wartet auf …“) statt nur „fehlt“ — derselbe Satz wie vorher in der alten Dokumentliste. */}
            {!(doku.dokumente || []).some((d: any) => d.art === "schufa" && d.vorhanden) && auskunftStufenSatz(doku.auskunft) && (
              <p className="pi-sek-satz leise" data-fiaon="auskunft-stufe" style={{ marginTop: 6 }}>Bonitätsauskunft: {auskunftStufenSatz(doku.auskunft)}</p>
            )}
            {/* 18.09.2026 (Team-Feedback Priorität 1): Nichts geht verloren — ersetzte Fassungen bleiben abrufbar. */}
            {Array.isArray(doku.fruehere) && doku.fruehere.length > 0 && (
              <p className="pi-sek-satz leise" style={{ marginTop: 6 }}>
                Frühere Fassungen:{" "}
                {doku.fruehere.map((f: any, i: number) => {
                  const label = (doku.dokumente || []).find((d: any) => d.art === f.art)?.label ?? f.art;
                  const am = new Date(f.am).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit" });
                  return (
                    <span key={f.id}>
                      {i > 0 && " · "}
                      <a className="pi-link" href={`/api/fiaon/agent/dokumente/${k.personId}/archiv/${f.id}`} target="_blank" rel="noreferrer">{label} vom {am}</a>
                    </span>
                  );
                })}
              </p>
            )}
            {/* E-IT-D (08.10.2026, 4b/4c): FIAON Finanz- und Bonitätsauswertung — Voraussetzungen, Anfordern mit einem Klick, Entwurf, Freigabe. */}
            <FinanzauswertungAkte personId={k.personId} melden={melden} onNeu={() => void dokuLaden()} />
            {/* E-175: Was in der Auskunft STEHT — nicht nur, dass sie da ist. */}
            {(doku.dokumente || []).some((d: any) => d.art === "schufa" && d.vorhanden) && doku.ref && (
              <BonitaetsBefund bestellRef={String(doku.ref)} melden={melden} />
            )}
            {/* E-178: Was im Kontoauszug STEHT — gerechnet, gegen den Saldo geprüft. */}
            {(doku.dokumente || []).some((d: any) => d.art === "kontoauszug" && d.vorhanden) && doku.ref && (
              <FinanzBefund bestellRef={String(doku.ref)} melden={melden} />
            )}
            {/* P13 (28.08.2026): Die Bank-Anleitungen zum VORLESEN am
                Telefon — dieselbe Quelle wie im Kundenportal. */}
            <details className="r-kundenakte-klapp">
              <summary className="pi-sek-satz" style={{ cursor: "pointer", fontWeight: 600 }}>
                Wo findet der Kunde seine Kontoauszüge? (zum Vorlesen, je Bank)
              </summary>
              <div className="r-kundenakte-banken" style={{ display: "grid", gap: 10, marginTop: 8 }}>
                {BANK_ANLEITUNGEN.map((b) => (
                  <div key={b.name}>
                    <b style={{ fontSize: 12.5 }}>{b.name}</b>
                    <ol style={{ margin: "3px 0 0", paddingLeft: 18, fontSize: 12, opacity: .85, display: "grid", gap: 2 }}>
                      {b.schritte.map((sch, i) => <li key={i}>{sch}</li>)}
                    </ol>
                  </div>
                ))}
                <p className="pi-sek-satz leise">{AUSZUG_GRUNDSATZ}</p>
              </div>
            </details>
            <p className="pi-sek-satz leise">PDF oder Foto (JPG, PNG, iPhone-HEIC) bis 50 MB je Datei, höchstens 20 je Unterlage — jede Datei wird angehängt, die Akte-Fassung bindet sie zusammen. Jeder Upload steht mit deinem Namen im Verlauf – ein Ausweis, der ohne Zutun des Kunden in der Akte auftaucht, muss erklärbar bleiben.</p>
            <p className="pi-sek-satz leise">Vollständig heißt: Paket bezahlt, SCHUFA (74 €) bezahlt, Kontoauszug und Ausweis da – erst dann liegt der Kunde bei FIAON zur Bearbeitung. Stand: {kartenText}.</p>
          </>
        )}
      </Sek>
    </>
  );
  const stammdatenTeil = (
    <>
      <Sek titel="Stammdaten" erklaer="So steht der Kunde in der Akte. Jede Änderung wird mit altem und neuem Wert festgehalten."
           kopfRechts={<button type="button" className="pi-link" aria-expanded={bearbeiten} onClick={() => setBearbeiten((v) => !v)}>{bearbeiten ? "Schließen" : "Kunde bearbeiten"}</button>}>
        {/* Justin 24.08.: VORHER lief man bei Kunden OHNE Bestellung (fast
            immer Neukunden) hier in eine Sackgasse — beim Speichern kam nur
            die rote Meldung „Keine Bestellung – ohne Bestellung gibt es
            keine Akte, an der die Daten hängen“. NACHHER steht der Hinweis
            VOR dem Tippen da und trägt den Ausweg als Knopf: ein Klick legt
            das Produkt an, danach lassen sich die Daten speichern. */}
        {!hatBestellung && (
          <div className="pi-sackgasse">
            <span><b>Noch keine Bestellung</b>Die Stammdaten hängen an der Bestellung – ohne Paket gibt es nichts, woran sie hängen.</span>
            <button type="button" className="pi-knopf klein" onClick={() => setProduktOffen(true)}>Produkt hinzufügen</button>
          </div>
        )}
        {!cockpit && produktOffen && <div ref={produktDatenRef}><ProduktDunkel k={k} aufKlappen={setProduktOffen} fertig={async (m) => { melden("gut", "Produkt gespeichert", m); await frisch(); onZaehler(); }} /></div>}
        {bearbeiten && <KundeBearbeiten k={k} melden={melden} fokus={bearbeitenFokus} neu={neu} onProdukt={() => setProduktOffen(true)} onFertig={async () => { setBearbeiten(false); setBearbeitenFokus(null); await frisch(); }} />}
        {geburtAbw && hatBestellung && <GeburtAbweichungHinweis k={k} abw={geburtAbw} melden={melden} onFertig={frisch} />}
        {/* E-047 Nr. 4, NEUE REGEL: Jeder „fehlt“-Hinweis ist klickbar und
            öffnet das Formular MIT Fokus auf dem fehlenden Feld. */}
        <dl className="pi-dl">
          {([
            ["Adresse", [k.stammdaten?.strasse, [k.stammdaten?.plz, k.stammdaten?.ort].filter(Boolean).join(" ")].filter(Boolean).join(", ") || null, "street"],
            ["Land", k.stammdaten?.land ? (LAND_NAME[k.stammdaten.land] || k.stammdaten.land) : null, null],
            // E-IT-G (08.10.2026): VORHER dtag() mit zweistelligem Jahr („17.11.63“ — 1927 sah aus wie 2027).
            ["Geburtsdatum", k.stammdaten?.geburtsdatum ? geburtsdatumMitAlter(k.stammdaten.geburtsdatum) : null, "birthdate"],
            ["E-Mail", k.email, "email"], ["Telefon", k.telefon, "phone"],
            ["Verwendungszweck", k.zahlung?.referenz, null],
            ["Wiedervorlage", k.wiedervorlage ? dtag(k.wiedervorlage) : null, null],
            ["Betreuer", k.betreuer ?? null, null],
            ["Betreut seit", k.betreutSeit ? dtag(k.betreutSeit) : null, null],
            ["Mandat seit", k.mandatSeit ? dtag(k.mandatSeit) : null, null],
          ] as [string, string | null | undefined, string | null][]).map(([l, w, feldKey]) => (
            <div key={l}><dt>{l}</dt>
              <dd className={w ? "" : "fehlt"}>
                {w || (feldKey
                  ? <button type="button" className="pi-link" onClick={() => { setBearbeiten(true); setBearbeitenFokus(feldKey); }}>{l} fehlt – jetzt nachtragen</button>
                  : "nicht hinterlegt")}
              </dd>
            </div>
          ))}
        </dl>
        {!k.telefonWaehlbar && k.telefon && <NummerLandNachtragen k={k} onFertig={onNeu} />}
      </Sek>
    </>
  );
  const fensterTeil = (
    <>
      {/* E-052: VORHER öffnete hier das HELLE Versandzentrum über der dunklen
          Akte (Justins Screenshot) — NACHHER dieselbe Komponente in der
          Office-Glas-Fassung (ton="dunkel"); Logik und Endpunkte unverändert. */}
      {/* E-567: im neuen Office das Sendefenster hell und ohne Blau (ton="hell" + Raum-Aussehen) — im Chefbüro wie bisher dunkel. */}
      <SendeMenue personId={k.personId} offen={sendeMenue} onSchliessen={() => setSendeMenue(false)} onGesendet={() => { onZaehler(); if (cockpit) setPostRunde((n) => n + 1); }} ton={neu ? "hell" : "dunkel"} />
      <Gespraechsblatt personId={k.personId} offen={blatt} onZu={() => setBlatt(false)} />
      {bestaetigen && (
        <RechnungBestaetigung personId={k.personId} kundeName={k.name} laeuft={laeuft === "rechnung"}
                              onAbbrechen={() => { setBestaetigen(false); setSendeFehler(null); }}
                              onSenden={(ref) => void zahlungsdaten(ref)} sendeFehler={sendeFehler} />
      )}
      {/* E-567: die Office-Dialoge, die window.prompt / window.confirm / window.alert ersetzen. */}
      <GrundDialog offen={grundFrage === "einmalpw"} titel={`Einmal-Passwort für ${k.name} erzeugen?`}
        text="Das Passwort steht danach genau einmal unter der Lage — du liest es dem Kunden am Telefon vor. Nur die Vertriebsleitung darf das."
        feld="Kurz begründen" platzhalter="z. B. Kunde kommt nicht in seinen Bereich, Passwort vergessen" ja="Passwort erzeugen"
        laeuft={grundLaeuft} fehler={grundFehler} onJa={(g) => void einmalPasswort(g)} onNein={() => { setGrundFrage(null); setGrundFehler(null); }} />
      <GrundDialog offen={grundFrage === "sperren"} titel={`${k.name} wirklich sperren?`}
        text="Der Kunde kommt danach nicht mehr in seinen Bereich, bis jemand das Konto wieder freischaltet. Der Grund steht im Verlauf."
        feld="Warum wird gesperrt?" platzhalter="z. B. Verdacht auf fremde Nutzung — Kunde hat angerufen" pflicht ja="Konto sperren"
        laeuft={grundLaeuft} fehler={grundFehler} onJa={(g) => void kontoSperre(true, g)} onNein={() => { setGrundFrage(null); setGrundFehler(null); }} />
      <FrageDialog offen={irrtumFrage != null} titel="Eintrag als irrtümlich markieren?"
        text="Er wird nicht gelöscht, sondern durchgestrichen im Protokoll dokumentiert." ja="Ja, als irrtümlich markieren"
        laeuft={irrtumLaeuft} fehler={irrtumFehler} onJa={() => void irrtumMarkieren()} onNein={() => { setIrrtumFrage(null); setIrrtumFehler(null); }} />
      {neu && <StelleAnzeige meldung={stelleMeldung} stelle={stelle} />}
    </>
  );

  // ═══ DAS COCKPIT (E-607 Variante B) — nur im neuen Office-Rahmen; darunter folgt unverändert die bisherige Akte ═══
  if (cockpit) {
    const stufeABC = stufeAusTier(k.tier);
    const status = statusMitZahlungswahrheit(k.tierGrund, (k as any).buchungen);
    const paketBuchung = buchungen.find((b) => !b.erledigt && b.art === "paket") ?? buchungen.find((b) => b.art === "paket") ?? buchungen[0] ?? null;
    // „Bezahlt“: der Betrag, der auch unter „Geld“ an der bezahlten Buchung steht. Bei mehreren zählt das Paket — hier wird nichts zusammengerechnet.
    const bezahlte = buchungen.filter((b) => b.bezahlt);
    const bezahlt = bezahlte.find((b) => b.art === "paket") ?? bezahlte[0] ?? null;
    const unterlagen = akt?.vollstaendig ?? null;
    const fehlend = unterlagen ? [!unterlagen.ausweis && "Ausweis", !unterlagen.kontoauszug && "Kontoauszug"].filter(Boolean) as string[] : [];
    const zahlen: CockpitZahl[] = [
      { key: "stufe", auge: "Stufe", wert: stufeABC?.marke ?? (k.tier === 0 ? "Kunde" : "–"),
        satz: stufeABC?.text ?? (k.tier === 0 ? STUFE[stufeVon(k)].name : "nicht im Vertrieb"), punkt: zeilenPunkt(k) as CockpitZahl["punkt"],
        onKlick: () => setLeitfadenAuf((v) => !v), hilfe: leitfadenAuf ? "Leitfaden schließen" : "Leitfaden für dieses Gespräch öffnen" },
      { key: "bezahlt", auge: "Bezahlt", wert: bezahlt ? (bezahlt.betragCents != null ? eur(bezahlt.betragCents) : "ja") : "–",
        satz: bezahlt ? `${bezahlt.bezeichnung}${bezahlte.length > 1 ? ` · +${bezahlte.length - 1} weitere` : ""}`
          : gemeldet.length > 0 ? "gemeldet – Eingang fehlt noch" : offeneBuchungen.length === 1 && offeneBuchungen[0].betragCents != null ? `${eur(offeneBuchungen[0].betragCents)} offen`
          : offeneBuchungen.length > 0 ? `${offeneBuchungen.length} Buchungen offen` : "keine Bestellung",
        punkt: bezahlt ? "gruen" : gemeldet.length > 0 ? "warn" : "still",
        onKlick: () => zuReiter("geld"), hilfe: "Buchungen und Raten ansehen" },
      { key: "bonitaet", auge: "Bonität", hilfe: "FIAONs eigene Einschätzung aus Antrag und Unterlagen – antippen zeigt die fünf Teile",
        wert: <span className="r-kundenakte-ck-boni"><BoniAmpelAkte personId={k.personId} name={k.name} /><span className="leer">–</span></span>,
        satz: <span className="r-kundenakte-ck-boni-satz">Ampel · antippen erklärt sie</span> },
      { key: "unterlagen", auge: "Unterlagen", wert: !unterlagen ? "–" : fehlend.length === 0 ? "alle" : fehlend.length,
        satz: aktFehler && !unterlagen ? "gerade nicht geladen" : !unterlagen ? "lädt …" : fehlend.length === 0 ? "Ausweis und Kontoauszug da" : `${fehlend.length === 1 ? "fehlt" : "fehlen"}: ${fehlend.join(", ")}`,
        punkt: !unterlagen ? "still" : fehlend.length === 0 ? "gruen" : "rot",
        onKlick: () => zuReiter("dokumente"), hilfe: "Dokumente ansehen und hochladen" },
    ];
    const kopf = kopfAusAkte({
      paket: paketBuchung ? { ref: paketBuchung.ref, bezeichnung: paketBuchung.bezeichnung, zahlungText: paketBuchung.zahlungText, bezahlt: paketBuchung.bezahlt, gemeldet: gemeldet.includes(paketBuchung) } : null,
      weitere: Math.max(0, buchungen.filter((b) => !b.erledigt).length - 1),
      rueckrufAm: k.rueckrufAm, wiedervorlage: k.wiedervorlage,
      termin: terminGebucht ?? (sit?.terminAm ? terminText(sit.terminAm) : k.terminAm ? terminText(k.terminAm)
        : k.termin && !k.termin.erledigt && new Date(k.termin.beginn).getTime() > Date.now() ? terminText(k.termin.beginn) : null),
      verlauf: verlauf ? verlauf.filter((v: any) => v.ergebnis).map((v: any) => ({
        am: String(v.am), wer: v.von || v.agentName || v.agent || null, notiz: v.notiz ?? null,
        ergebnis: v.ergebnis === "erreicht_zahlt_am" && v.zusagedatum ? `Erreicht — zahlt am ${dtag(v.zusagedatum)}` : (ERGEBNIS_TEXT as Record<string, string>)[String(v.ergebnis)] || String(v.ergebnis),
      })) : null,
    });
    // Hat die Lage keinen eigenen Knopf (alles läuft), ist der nächste Schritt der Anruf zum Termin — oder eine kurze Notiz.
    const lageHatKnopf = ["rate_ueberfaellig", "lead_ohne_antrag", "zusage_gebrochen", "rueckruf_faellig", "termin_heute", "startgespraech_erledigt", "bezahlt_ohne_termin", "zahlung_gemeldet", "rechnung_offen"].includes(sitArt)
      || (sitArt === "rate_offen" && !!waNummer);
    const notizSchreiben = () => {
      setReiter("gespraeche");
      window.setTimeout(() => { const f = document.querySelector<HTMLInputElement>(".r-kundenakte-ck [data-teil=\"verlauf\"] input.pi-eingabe"); f?.scrollIntoView({ block: "center", behavior: ohneBewegung() ? "auto" : "smooth" }); f?.focus({ preventScroll: true }); }, 160);
    };
    return (
      <AkteWurzel alsSeite={alsSeite} name={k.name} beiKlick={stelleMerken}>
        <AkteCockpit wurzelRef={wurzelRef} tabsRef={tabsRef} stand={ckStand} zusatz={zusatzReiter ?? []}
          nummer={paketBuchung?.ref ?? null} name={k.name}
          satz={[paketName(k) || (buchungen.length ? "" : "noch kein Paket"), status].filter(Boolean).join(" · ")}
          marken={<>{marken1}<PinKennung stand={pinStand} offen={pinOffen} nur="marke" onKlick={() => setPinOffen((v) => !v)} />{marken2}</>}
          wege={<>
            {k.telefonWaehlbar
              ? <button type="button" className="pi-knopf gross r-kundenakte-ck-anruf" title={`${k.name} anrufen (${k.telefonWaehlbar})`} onClick={() => anrufen(k.telefonWaehlbar, k.personId, k.name, sitRate?.id ?? null)}><Phone size={16} strokeWidth={1.75} aria-hidden="true" /> Anrufen</button>
              : <span className="r-kundenakte-nicht-anrufbar" title={k.telefon ? "Nicht anrufbar – die Vorwahl fehlt. Unten ergänzen." : "Keine Nummer hinterlegt – unter „Antrag & Daten“ eintragen."}>{k.telefon ? "Vorwahl fehlt" : "Keine Nummer"}</span>}
            <button type="button" className="pi-knopf still r-kundenakte-ck-weg" onClick={() => zuReiter("whatsapp")} title="WhatsApp: Vorlage schicken oder den Chat öffnen"><MessageCircle size={15} strokeWidth={1.75} aria-hidden="true" /> WhatsApp</button>
            <button type="button" className="pi-knopf still r-kundenakte-ck-weg" onClick={() => setSendeMenue(true)} title={k.email ? `E-Mail an ${k.email}` : "E-Mail senden – es ist noch keine Adresse hinterlegt"}><Mail size={15} strokeWidth={1.75} aria-hidden="true" /> E-Mail</button>
            <button type="button" className="pi-knopf still r-kundenakte-ck-weg" aria-expanded={terminOffen} onClick={() => setTerminOffen((v) => !v)} title="Freie Zeit wählen und Termin buchen"><CalendarPlus size={15} strokeWidth={1.75} aria-hidden="true" /> Termin</button>
            <PinKennung stand={pinStand} offen={pinOffen} nur="knopf" onKlick={() => setPinOffen((v) => !v)} />
            {mehrTeil}
          </>}
          schliessen={!alsSeite ? <button type="button" className="pi-lade-zu r-kundenakte-ck-zu" onClick={onZu} aria-label="Akte schließen" title="Akte schließen (Esc)"><X size={18} strokeWidth={1.75} /></button> : null}
          sperre={<div className="pi-kontakt-sperre"><KontaktSperreLeiste personId={k.personId} onGeaendert={() => void frisch()} /></div>}
          leiste={<>
            <LeitungsZeile k={k} melden={melden} onFrisch={() => void frisch()} faltbar />
            {pinOffen && <PinPruefen personId={k.personId} name={k.name} stand={pinStand} onStand={setPinStand} onZu={() => setPinOffen(false)} />}
          </>}
          hinweise={<>
            {imGespraech && <GespraechsModus art={akt?.situation?.art ?? null} aufReiter={zuReiter} />}
            {aufgegangenText && <p className="pi-meldung" data-testid="akte-aufgegangen">{aufgegangenText}</p>}
          </>}
          lage={{
            punkt: sitArt === "rate_ueberfaellig" || sitArt === "zusage_gebrochen" || sitArt === "rueckruf_faellig" ? "rot"
              : sitArt === "zahlung_gemeldet" || sitArt === "bezahlt_ohne_termin" || sitArt === "termin_heute" ? "warn"
              : sitArt === "rechnung_offen" ? "blau" : sitArt === "lead_ohne_antrag" ? "still" : "gruen",
            titel: lageTitel, satz: lageSatz,
            neben: <>{lageLimit}{lageErreichbar}</>,
            knoepfe: <>
              {lageKnoepfe}
              {!lageHatKnopf && (sit?.terminAm && k.telefonWaehlbar
                ? <button type="button" className="pi-knopf riesig" onClick={() => anrufen(k.telefonWaehlbar, k.personId, k.name, sitRate?.id ?? null)}><Phone size={18} strokeWidth={1.75} /> Anrufen</button>
                : <button type="button" className="pi-knopf riesig" onClick={notizSchreiben}><FileText size={17} strokeWidth={1.75} /> Notiz eintragen</button>)}
            </>,
          }}
          zahlen={zahlen}
          arbeit={<>{sperreTeil}{terminTeil}{freiTeil}{produktTeil}{leitfadenTeil}</>}
          marke={{
            gespraeche: verlauf && verlauf.length > 0 ? verlauf.length : null,
            dokumente: fehlend.length > 0 ? <span title={`${fehlend.join(" und ")} ${fehlend.length === 1 ? "fehlt" : "fehlen"}`}><i className="on-punkt-farbe rot" aria-hidden="true" />{fehlend.length}<span className="on-nur-leser"> fehlen</span></span> : null,
          }}
          felder={{
            ueberblick: <>
              {verlauf ? <KopfKacheln kopf={kopf} /> : <KachelSkelett />}
              {abschlussTeil}
              {vorgeschichteTeil}
              {bonitaetTeil}
              {kontoKurzTeil}
              {bereichTeil}
            </>,
            antrag: <>
              <Sprungleiste ziele={[{ teil: "daten", text: "Stammdaten" }, { teil: "konto", text: "Konto & Karte" }, { teil: "antrag", text: "Sein Antrag" }]} />
              <Teil name="daten">{stammdatenTeil}</Teil>
              <Teil name="konto"><KontoKarteAkte personId={k.personId} name={k.name} melden={melden} onProdukt={() => setProduktOffen(true)} onRaten={() => zuReiter("geld")} onDaten={() => zuReiter("daten")} /></Teil>
              <Teil name="antrag"><AntragsBlatt antrag={antrag} name={k.name} personId={k.personId} melden={melden} onFrisch={frisch} cockpit /></Teil>
            </>,
            geld: <>{zweckTeil}{buchungenTeil}</>,
            gespraeche: <>
              <Sprungleiste ziele={[{ teil: "verlauf", text: "Verlauf & Notiz" }, { teil: "anrufe", text: "Anrufe" }, { teil: "mails", text: "E-Mails" }, { teil: "whatsapp", text: "WhatsApp" }, { teil: "aras", text: "ARAS & Partner" }, { teil: "betreuung", text: "Sprache & Betreuer" }, { teil: "aktivitaet", text: "Alles, was passiert ist" }]} />
              <Teil name="verlauf">{verlaufTeil}</Teil>
              <Teil name="anrufe">{anrufeTeil}</Teil>
              <Teil name="mails">{schriftTeil}{versandTeil}</Teil>
              <Teil name="whatsapp"><AntragKontakt personId={k.personId} name={k.name} melden={melden} empfehlung={antrag !== null} /></Teil>
              <Teil name="aras">{arasTeil}{partnerTeil}</Teil>
              <Teil name="betreuung">{kundeMehrTeil}</Teil>
              <Teil name="aktivitaet">
                <Sek titel="Alles, was passiert ist" erklaer="Klicks, Bestellungen, Zahlungen, Mails und Anrufe – nach Tagen sortiert."><AktivitaetsZeit akt={akt} fehler={aktFehler} /></Sek>
              </Teil>
            </>,
            dokumente: dokumenteTeil,
            ...Object.fromEntries((zusatzReiter ?? []).map((z) => [z.key, <div key={z.key} className="pi-zusatz-inhalt" data-reiter={z.key}>{z.inhalt}</div>])),
          }} />
        {fensterTeil}
      </AkteWurzel>
    );
  }

  return (
    <AkteWurzel alsSeite={alsSeite} name={k.name} beiKlick={neu ? stelleMerken : undefined}>
      {/* E-049 Nr. 1 (Justin, Screenshot): VORHER verschwand der Akte-Kopf
          (Name, Status, Anrufen, Schließen) beim Scrollen — nur die Reiter
          blieben (alte sticky-Regel griff nur auf die Tabs). NACHHER: Die
          Lade ist selbst der Scroll-Container, Kopf UND Reiter sitzen in
          EINEM sticky Glas-Block (.pi-lade-fest, top:0, Blur, safe-area);
          der Inhalt scrollt darunter, nichts wird abgeschnitten. */}
      <div className="pi-lade-fest" ref={wurzelRef}>
      {/* Kopf: Wer, wo er steht, ein großer Anruf-Knopf. */}
      <div className="pi-lade-kopf">
        <span className="pi-lade-glut" style={{ ["--hitze" as string]: STUFE[stufeVon(k)].farbe }} aria-hidden="true"><i className="pi-glut" /></span>
        <div className="r-kundenakte-kopf-text">
          {/* E-567: im neuen Office steht der Stand als kleine Augenzeile über dem Namen (Farbe nur als Punkt) — im Chefbüro unsichtbar. */}
          <span className="r-kundenakte-kopf-auge">
            <i className={`on-punkt-farbe ${zeilenPunkt(k)}`} aria-hidden="true" />
            {STUFE[stufeVon(k)].name}
          </span>
          <h2>{k.name}</h2>
          <p className="r-kundenakte-kopf-satz">{statusMitZahlungswahrheit(k.tierGrund, (k as any).buchungen)}</p>
          <div className="status">
            <i className={`r-kundenakte-tier t${k.tier}`} style={{ color: k.tier === 1 ? "#fca5a5" : k.tier === 2 ? "#fcd34d" : k.tier === 0 ? "#6ee7b7" : "#cbd5e1" }}>{statusMitZahlungswahrheit(k.tierGrund, (k as any).buchungen)}</i>
            <span className="r-kundenakte-stufe">{STUFE[stufeVon(k)].name}</span>
            {marken1}
            {/* E-202: die Boni-Ampel — ein Tipp zeigt die fünf Teile (Adresse, Einkommen, Ausgaben, Schulden, SCHUFA). */}
            <BoniAmpelAkte personId={k.personId} name={k.name} />
            {/* E-282: persönliche FIAON-PIN — ruhige Kennung und der Knopf zum Prüfen am Telefon. */}
            <PinKennung stand={pinStand} offen={pinOffen} onKlick={() => setPinOffen((v) => !v)} />
            {marken2}
          </div>
        </div>
        <div className="pi-lade-kopf-tun">
          {k.telefonWaehlbar && <button type="button" className="pi-knopf gross" title={`${k.name} anrufen (${k.telefonWaehlbar})`} onClick={() => anrufen(k.telefonWaehlbar, k.personId, k.name, sitRate?.id ?? null)}><Phone size={16} strokeWidth={1.75} /> Anrufen</button>}
          {!k.telefonWaehlbar && <span className="r-kundenakte-nicht-anrufbar">{k.telefon ? "Nicht anrufbar – Vorwahl fehlt" : "Keine Nummer hinterlegt"}</span>}
          {!alsSeite && <button type="button" className="pi-lade-zu" onClick={onZu} aria-label="Akte schließen"><X size={18} strokeWidth={1.75} /></button>}
        </div>
      </div>
      {pinOffen && <PinPruefen personId={k.personId} name={k.name} stand={pinStand} onStand={setPinStand} onZu={() => setPinOffen(false)} />}
      {/* 04.09.2026 (E-120): Für die Leitung sichtbar in JEDEM Reiter — Florentine
          fand den Verschiebe-Block nicht (er lag unten im Reiter „Gespräche") und
          den Portal-Knopf nur im Reiter „Sein Antrag". */}
      <LeitungsZeile k={k} melden={melden} onFrisch={() => void frisch()} />
      {/* E-580 (17.12.2026, Meeting 14.12.): „Nicht mehr kontaktieren“ mit Pflicht-Grund — für jeden, der die Akte sieht;
          aufheben nur die Leitung. Kein Kunde wird deaktiviert, Verträge und Zahlungen bleiben. */}
      <div className="pi-kontakt-sperre"><KontaktSperreLeiste personId={k.personId} onGeaendert={() => void frisch()} /></div>

      {/* Reiter — direkt unter dem Kopf, im selben sticky Block */}
      <div className="pi-lade-tabs" role="tablist" aria-label="Bereiche der Akte" ref={tabsRef}
           onKeyDown={(e) => {
             // E-567: ← → wechseln den Reiter (wie in den Listen des Raums), Pos1/Ende springen an den Rand.
             if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
             const knoepfe = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("[role='tab']"));
             const i = knoepfe.indexOf(document.activeElement as HTMLButtonElement);
             if (i < 0) return;
             e.preventDefault();
             const n = e.key === "Home" ? 0 : e.key === "End" ? knoepfe.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + knoepfe.length) % knoepfe.length;
             knoepfe[n].focus(); knoepfe[n].click();
             knoepfe[n].scrollIntoView({ block: "nearest", inline: "nearest" });
           }}>
        {AKTE_REITER.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={reiter === t.key} className={`pi-tab${reiter === t.key ? " an" : ""}`} onClick={() => setReiter(t.key)}>
            {t.label}{t.key === "aktivitaet" && akt ? <em>{akt.ereignisse.length}</em> : null}
          </button>
        ))}
        {(zusatzReiter ?? []).map((z) => (
          <button key={z.key} type="button" role="tab" aria-selected={reiter === z.key} className={`pi-tab pi-tab-zusatz${reiter === z.key ? " an" : ""}`} onClick={() => setReiter(z.key)}>
            {z.label}
          </button>
        ))}
      </div>
      </div>

      <div className="pi-lade-koerper">
        {imGespraech && <GespraechsModus art={akt?.situation?.art ?? null} aufReiter={zuReiter} />}
        {meldung && <p className={`pi-meldung r-kundenakte-akte-meldung ${meldung.art === "gut" ? "gut" : meldung.art === "schlecht" ? "schlecht" : ""}`}>{meldung.text}</p>}
        {/* E-IT-E (08.10.2026): Die Akte einer zusammengeführten Person öffnet den
            Kopf der Kette — und sagt es. Nie still umleiten. */}
        {aufgegangenText && <p className="pi-meldung" data-testid="akte-aufgegangen">{aufgegangenText}</p>}

        {/* ═══ ÜBERBLICK — DER SITUATIONS-KOPF (E-046) ═══
            VORHER: „Nächster Schritt“-Text aus dem tier-Hinweis + eine Reihe
            gleichrangiger Knöpfe („Knopf-Wüste“) + volle Ergebnisliste — bei
            überfälliger Rate stand daneben „alles bezahlt“ (Widerspruch,
            Justin 23.08.). NACHHER: EINE Situations-Karte mit Klartext-
            Überschrift, einer Erklärzeile und EINEM Primär-Knopf; sekundäre
            Aktionen im „Mehr“-Menü und in den Fach-Reitern; Ergebnisse
            situativ (3–5 passende Ausgänge, „Alle Ergebnisse“ zum Ausklappen). */}
        {reiter === "ueberblick" && <>
          <section className="pi-situation" style={{ ["--hitze" as string]: sitArt === "rate_ueberfaellig" || sitArt === "zusage_gebrochen" ? "#f87171" : STUFE[sitLeitfaden].farbe }}>
            <div className="pi-situation-kopf">
              <div className="pi-situation-text">
                {/* E-567: kleine Augenzeile „Die Lage“ mit Punkt (rot = fällig, gelb = warten auf Geld/Termin, grün = alles läuft) — im Chefbüro unsichtbar. */}
                <span className="r-kundenakte-lage-auge">
                  <i className={`on-punkt-farbe ${sitArt === "rate_ueberfaellig" || sitArt === "zusage_gebrochen" || sitArt === "rueckruf_faellig" ? "rot"
                    : sitArt === "zahlung_gemeldet" || sitArt === "bezahlt_ohne_termin" || sitArt === "termin_heute" ? "warn"
                    : sitArt === "rechnung_offen" ? "blau" : sitArt === "lead_ohne_antrag" ? "still" : "gruen"}`} aria-hidden="true" />
                  Die Lage · was jetzt zu tun ist
                </span>
                <h3>
                  {lageTitel}
                </h3>
                <p>
                  {lageSatz}
                </p>
                {/* E-283 (05.10.2026): „Limit-Gespräch: ab … / jetzt buchbar / gebucht …“ — derselbe Stand, den der
                    Kunde unter „Limit-Erhöhung anfragen“ sieht (kundenSituation → limitStandText). Buchen darfst du
                    jederzeit: Kalender → Termin anlegen → „Limit-Gespräch“. */}
                {lageLimit}
              </div>
              {lageErreichbar}
              <div className="pi-situation-tun">
                {lageKnoepfe}
                {mehrTeil}
              </div>
            </div>
            {freiTeil}
            {sperreTeil}
            {terminTeil}
            {produktTeil}
          </section>

          {leitfadenTeil}

          {bonitaetTeil}

          {abschlussTeil}

          {zweckTeil}

          {vorgeschichteTeil}

          {kontoKurzTeil}
          {partnerTeil}
          {bereichTeil}
          {arasTeil}
        </>}

        {/* ═══ ZAHLUNGEN & RATEN ═══ */}
        {reiter === "zahlungen" && <>
          {buchungenTeil}
        </>}

        {/* ═══ GESPRÄCHE ═══ */}
        {reiter === "gespraeche" && <>
          {verlaufTeil}
          {anrufeTeil}
          {kundeMehrTeil}
        </>}

        {/* ═══ E-MAILS ═══ */}
        {reiter === "mails" && (<>
          {schriftTeil}
          {versandTeil}
        </>)}

        {/* ═══ DOKUMENTE ═══ */}
        {reiter === "dokumente" && dokumenteTeil}

        {/* ═══ SEIN ANTRAG ═══ */}
        {/* E-567: „Produkt ansehen“ tat hier sichtbar nichts (der Paket-Bereich steht im Überblick) — jetzt führt es dorthin und
            öffnet ihn; „Raten ansehen“ führt zu „Zahlungen & Raten“. */}
        {reiter === "antrag" && <><KontoKarteAkte personId={k.personId} name={k.name} melden={melden} onProdukt={() => { setProduktOffen(true); zuReiter("ueberblick"); }} onRaten={() => zuReiter("zahlungen")} onDaten={() => zuReiter("daten")} /><AntragsBlatt antrag={antrag} name={k.name} personId={k.personId} melden={melden} onFrisch={frisch} /></>}

        {/* ═══ AKTIVITÄT ═══ */}
        {reiter === "aktivitaet" && <AktivitaetsZeit akt={akt} fehler={aktFehler} />}

        {/* ═══ DATEN ═══ */}
        {reiter === "daten" && stammdatenTeil}
        {/* E-315: Zusatz-Reiter (im Chefbüro: „Verwaltung“) — Teil DERSELBEN Akte. */}
        {(zusatzReiter ?? []).map((z) => reiter === z.key ? <div key={z.key} className="pi-zusatz-inhalt" data-reiter={z.key}>{z.inhalt}</div> : null)}
      </div>

      {fensterTeil}
    </AkteWurzel>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE AUSWERTUNG DER BONITÄTSAUSKUNFT — FÜR DEN BETREUER (10.09.2026, E-175)
//
// Justin: „Außerdem hat der Agent in der Ansicht bei Bonitätsauskunft einen
// gelben Warntext … das passt ja auch nicht, das muss ja passend sein."
//
// Der gelbe Warntext war nicht nur falsch, er war ALLES, was hier stand. Eine
// 38-seitige Auskunft, seit dem 03.09. in der Datenbank, ausgewertet seit
// gestern — und im Portal nichts davon. Wer den Kunden anrief, wusste weniger
// als der Kunde selbst.
//
// Was hier steht, ist dieselbe Ampel, derselbe Score und dieselbe Postenliste
// wie im Kundenbereich, dazu die zwei Papiere und der Knopf „Neu auswerten"
// für den Fall, dass eine neue Auskunft hochgeladen wurde.
// ═══════════════════════════════════════════════════════════════════════════
const SCHUFA_AMPEL: Record<string, { wort: string; farbe: string }> = {
  frei: { wort: "Nichts Belastendes gefunden", farbe: "#34d399" },
  aufraeumen: { wort: "Erledigt — es läuft nur noch die Zeit", farbe: "#60a5fa" },
  angreifbar: { wort: "Überschaubar — hier lässt sich arbeiten", farbe: "#fbbf24" },
  dringend: { wort: "Viel auf einmal — beim Größten anfangen", farbe: "#f87171" },
};

function BonitaetsBefund({ bestellRef, melden }: {
  bestellRef: string;
  melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void;
}) {
  const [a, setA] = useState<any | null>(null);
  const [geladen, setGeladen] = useState(false);
  const [laeuft, setLaeuft] = useState(false);

  const laden = useCallback(async () => {
    const r = await api(`/agent/schufa/${encodeURIComponent(bestellRef)}`);
    setA(r.ok ? (r.json?.analyse ?? null) : null);
    setGeladen(true);
  }, [bestellRef]);
  useEffect(() => { void laden(); }, [laden]);

  const neuAuswerten = async () => {
    setLaeuft(true);
    const r = await api(`/agent/schufa/${encodeURIComponent(bestellRef)}/analysieren`, { method: "POST" });
    setLaeuft(false);
    if (r.ok) { setA(r.json?.analyse ?? null); melden("gut", "Auskunft ausgewertet", "Der Befund unten ist auf dem neuesten Stand."); }
    else melden("schlecht", "Nicht ausgewertet", r.json?.error || "Bitte später erneut versuchen.");
  };

  if (!geladen) return null;

  const eintraege: any[] = Array.isArray(a?.eintraege) ? a.eintraege : [];
  const loeschbar = eintraege.filter((e) => e?.loeschung?.faellig);
  const schreibbar = Number(a?.schreiben?.ueberfaellig ?? 0) + Number(a?.schreiben?.pruefen ?? 0);
  const ampel = SCHUFA_AMPEL[a?.ampel] || null;

  return (
    <div className="r-kundenakte-befund" style={{ marginTop: 14, border: "1px solid rgba(148,163,184,.22)", borderRadius: 12, padding: "12px 14px" }}>
      <div className="r-kundenakte-befund-kopf" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <b className="r-kundenakte-befund-titel" style={{ fontSize: 13 }}>Auswertung der Bonitätsauskunft</b>
        <button type="button" className="pi-knopf still klein" disabled={laeuft} onClick={() => void neuAuswerten()}>
          {laeuft ? "Wertet aus …" : a ? "Neu auswerten" : "Jetzt auswerten"}
        </button>
      </div>

      {!a && <p className="pi-sek-satz leise" style={{ marginTop: 6 }}>Noch nicht ausgewertet. Liegt eine Auskunft vor, startest du die Auswertung mit dem Knopf oben — sie dauert ein bis zwei Minuten.</p>}
      {a?.status === "laeuft" && <p className="pi-sek-satz leise" style={{ marginTop: 6 }}>Die Auswertung läuft gerade. Lade die Akte in ein bis zwei Minuten neu.</p>}
      {a?.status === "unlesbar" && <p className="pi-sek-satz r-kundenakte-gelb" style={{ marginTop: 6, color: "#fbbf24" }}>Nicht auswertbar — der Kunde sieht: „{a.fehler}“ Die richtige Datei lädst du oben unter „Bonitätsauskunft“ hoch; danach „Neu auswerten“.</p>}
      {a?.status === "fehler" && <p className="pi-sek-satz r-kundenakte-rot" style={{ marginTop: 6, color: "#f87171" }}>Die Auswertung ist gescheitert: {a.fehler}</p>}

      {a?.status === "fertig" && (
        <>
          <div className="r-kundenakte-befund-zeile" style={{ marginTop: 8, display: "flex", gap: 14, flexWrap: "wrap", alignItems: "baseline" }}>
            {ampel && <span className={`r-kundenakte-befund-ampel a-${a?.ampel}`} style={{ color: ampel.farbe, fontWeight: 700, fontSize: 13 }}>{ampel.wort}</span>}
            <span style={{ fontSize: 12, opacity: .85 }}>
              Score: <b>{a.score != null ? String(a.score).replace(".", ",") : "nicht in der Auskunft enthalten"}</b>
            </span>
            <span style={{ fontSize: 12, opacity: .85 }}>{eintraege.length} Posten · {eintraege.filter((e) => e.offen).length} offen{a.summeOffenCents ? ` über ${euro0(a.summeOffenCents)}` : ""}</span>
            {loeschbar.length > 0 && <span className="r-kundenakte-gruen" style={{ fontSize: 12, color: "#34d399" }}>{loeschbar.length} mit abgelaufener Speicherfrist</span>}
            {Number(a.schreiben?.pruefen ?? 0) > 0 && <span style={{ fontSize: 12, opacity: .85 }}>{a.schreiben.pruefen} zur Prüfbitte</span>}
          </div>
          <div style={{ fontSize: 11.5, opacity: .65, marginTop: 3 }}>
            {[a.auskunftei, a.auskunftVom ? `Auskunft vom ${dtag(a.auskunftVom)}` : null, a.seiten ? `${a.seiten} Seiten gelesen` : null,
              a.loeschantragAm ? `Schreiben beauftragt am ${dtag(a.loeschantragAm)}` : null].filter(Boolean).join(" · ")}
          </div>
          {a.ampelGrund && <p className="pi-sek-satz leise" style={{ marginTop: 6 }}>{a.ampelGrund}</p>}

          {eintraege.length > 0 && (
            <details className="r-kundenakte-klapp" style={{ marginTop: 8 }}>
              <summary className="pi-sek-satz" style={{ cursor: "pointer", fontWeight: 600 }}>Alle {eintraege.length} Posten ansehen</summary>
              <div style={{ display: "grid", gap: 6, marginTop: 6 }}>
                {eintraege.map((e, i) => (
                  <div key={i} style={{ fontSize: 12, opacity: .9 }}>
                    <b>{e.glaeubiger || e.art}</b>
                    {e.betragCents != null ? ` · ${euro0(e.betragCents)}` : ""}
                    {` · ${e.offen ? "offen" : "erledigt"}`}
                    {e.gemeldetAm ? ` · seit ${dtag(e.gemeldetAm)}` : ""}
                    {e.meldungen && e.meldungen > 1 ? ` · ${e.meldungen} Saldo-Meldungen` : ""}
                    {e?.loeschung ? (
                      <span className={e.loeschung.faellig ? "r-kundenakte-gruen" : undefined} style={{ color: e.loeschung.faellig ? "#34d399" : "inherit" }}>
                        {` · Frist ${e.loeschung.faellig ? "abgelaufen am" : "bis"} ${dtag(e.loeschung.am)}`}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            </details>
          )}

          <div className="pi-reihe" style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <a className="pi-knopf still klein" href={`/api/fiaon/agent/schufa/${encodeURIComponent(bestellRef)}/bericht.pdf`} target="_blank" rel="noreferrer">
              Auswertung als PDF <ExternalLink size={12} />
            </a>
            {schreibbar > 0 && (
              <a className="pi-knopf still klein" href={`/api/fiaon/agent/schufa/${encodeURIComponent(bestellRef)}/loeschantrag.pdf`} target="_blank" rel="noreferrer">
                Schreiben an die Auskunftei ({schreibbar}) <ExternalLink size={12} />
              </a>
            )}
          </div>
          <p className="pi-sek-satz leise" style={{ marginTop: 8 }}>
            Der Kunde sieht dieselbe Auswertung in seinem Bereich und kann das Schreiben an die Auskunftei dort selbst
            beauftragen. Tut er das, bekommst du eine Aufgabe mit dem fertigen Brief.
          </p>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE FINANZAUSWERTUNG — FÜR DEN BETREUER (11.09.2026, E-178)
//
// Justin: „Wenn wir einen Kontoauszug haben, dann muss dieser millimetergenau
// analysiert werden … der Kunde braucht durch uns wirklich einen Nutzen."
// Der Betreuer sieht hier dieselben gerechneten Zahlen wie der Kunde unter
// „Ihre Finanzen": Zeitraum, Einnahmen, Ausgaben, Einkommen, feste Zahlungen,
// Warnungen — und die Cent-Prüfung. Wer den Kunden anruft, weiß, wovon er
// lebt und was jeden Monat abgeht.
// ═══════════════════════════════════════════════════════════════════════════
function FinanzBefund({ bestellRef, melden }: {
  bestellRef: string;
  melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void;
}) {
  const [a, setA] = useState<any | null>(null);
  const [geladen, setGeladen] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const laden = useCallback(async () => {
    const r = await api(`/agent/finanzen/${encodeURIComponent(bestellRef)}`);
    setA(r.ok ? (r.json?.analyse ?? null) : null);
    setGeladen(true);
  }, [bestellRef]);
  useEffect(() => { void laden(); }, [laden]);
  const neuAuswerten = async () => {
    setLaeuft(true);
    const r = await api(`/agent/finanzen/${encodeURIComponent(bestellRef)}/analysieren`, { method: "POST" });
    setLaeuft(false);
    const ana = r.ok ? (r.json?.analyse ?? null) : null;
    if (ana) setA(ana);
    if (ana?.status === "fertig") melden("gut", "Kontoauszug ausgewertet", "Zahlen und Kalender des Kunden sind auf dem neuesten Stand.");
    else if (ana) melden("info", "Nicht auswertbar", ana.fehler || "Die Datei ist kein lesbarer Kontoauszug.");
    else melden("schlecht", "Nicht ausgewertet", r.json?.error || "Bitte später erneut versuchen.");
  };
  if (!geladen) return null;
  const fix: any[] = Array.isArray(a?.fixkosten) ? a.fixkosten : [];
  const warn: any[] = Array.isArray(a?.warnungen) ? a.warnungen : [];
  const pruef = a?.pruefung ?? null;
  const dt = (iso: string | null) => (iso ? iso.split("-").reverse().join(".") : "—");
  const rest = (a?.einnahmenCents ?? 0) - (a?.ausgabenCents ?? 0);
  return (
    <div className="r-kundenakte-befund" style={{ marginTop: 14, border: "1px solid rgba(148,163,184,.22)", borderRadius: 12, padding: "12px 14px" }}>
      <div className="r-kundenakte-befund-kopf" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <b className="r-kundenakte-befund-titel" style={{ fontSize: 13 }}>Auswertung des Kontoauszugs</b>
        <button type="button" className="pi-knopf still klein" disabled={laeuft} onClick={() => void neuAuswerten()}>
          {laeuft ? "Wertet aus …" : a?.status === "fertig" && Array.isArray(a.buchungen) && a.buchungen.length ? "Neu auswerten" : "Jetzt auswerten"}
        </button>
      </div>
      {!a && <p className="pi-sek-satz leise" style={{ marginTop: 6 }}>Noch nicht ausgewertet. Mit dem Knopf liest die Analyse jede Buchung und prüft sie gegen den Kontostand — ein bis zwei Minuten.</p>}
      {a?.status === "laeuft" && <p className="pi-sek-satz leise" style={{ marginTop: 6 }}>Die Auswertung läuft gerade. Lade die Akte in ein bis zwei Minuten neu.</p>}
      {a?.status === "unlesbar" && <p className="pi-sek-satz r-kundenakte-gelb" style={{ marginTop: 6, color: "#fbbf24" }}>Nicht auswertbar — der Kunde sieht: „{a.fehler}“</p>}
      {a?.status === "fehler" && <p className="pi-sek-satz r-kundenakte-rot" style={{ marginTop: 6, color: "#f87171" }}>Die Auswertung ist gescheitert: {a.fehler}</p>}
      {a?.status === "fertig" && (
        <>
          <div style={{ fontSize: 11.5, opacity: .7, marginTop: 4 }}>
            {[a.bank, a.zeitraumVon && a.zeitraumBis ? `${dt(a.zeitraumVon)} – ${dt(a.zeitraumBis)}` : null, Array.isArray(a.buchungen) ? `${a.buchungen.length} Buchungen` : null, a.seiten ? `${a.seiten} Seiten` : null].filter(Boolean).join(" · ")}
          </div>
          {pruef && (
            <div className={pruef.stimmt === true ? "r-kundenakte-gruen" : pruef.stimmt === false ? "r-kundenakte-gelb" : undefined} style={{ marginTop: 6, fontSize: 12, color: pruef.stimmt === true ? "#34d399" : pruef.stimmt === false ? "#fbbf24" : "inherit" }}>
              {pruef.stimmt === true ? "✓ Stimmt auf den Cent: Anfangssaldo + Buchungen = Endsaldo." : pruef.stimmt === false ? `Nicht auf den Cent bestätigt — ${pruef.hinweis || `Differenz ${euro0(Math.abs(pruef.differenzCents || 0))} zwischen Saldo und Buchungen.`} Vor dem Gespräch die Zahlen am Auszug gegenlesen. (Der Kunde sieht nur die Zahl der Buchungen.)` : "Kein Anfangs-/Endsaldo im Auszug — Summe nicht gegengerechnet."}
            </div>
          )}
          <div className="r-kundenakte-befund-zahlen" style={{ marginTop: 8, display: "flex", gap: 14, flexWrap: "wrap", fontSize: 12 }}>
            <span>Einnahmen <b className="r-kundenakte-zahl-gruen" style={{ color: "#34d399" }}>{euro0(a.einnahmenCents || 0)}</b></span>
            <span>Ausgaben <b>{euro0(a.ausgabenCents || 0)}</b></span>
            <span>Bleibt <b className={rest >= 0 ? "r-kundenakte-zahl-gruen" : "r-kundenakte-zahl-rot"} style={{ color: rest >= 0 ? "#34d399" : "#f87171" }}>{euro0(rest)}</b></span>
            {a.gehaltCents != null && <span>Einkommen/Monat <b>{euro0(a.gehaltCents)}</b></span>}
            {(Number(a.eigenEinCents || 0) > 0 || Number(a.eigenAusCents || 0) > 0) && <span style={{ opacity: .75 }}>Umbuchungen (eigene Konten, Spartöpfe) <b>{euro0(Number(a.eigenEinCents || 0) + Number(a.eigenAusCents || 0))}</b> (nicht mitgezählt)</span>}
            {fix.length > 0 && <span>Fest/Monat <b>{euro0(fix.reduce((s: number, f: any) => s + Number(f.betragCents || 0), 0))}</b></span>}
          </div>
          {(a.dispoGenutzt || a.ruecklastschriften > 0) && (
            <div className="r-kundenakte-gelb" style={{ marginTop: 6, fontSize: 12, color: "#fbbf24" }}>
              {a.dispoGenutzt ? `Konto im Minus${a.dispoTiefstCents != null ? ` (tiefster Stand ${euro0(a.dispoTiefstCents)})` : ""}` : ""}{a.dispoGenutzt && a.ruecklastschriften > 0 ? " · " : ""}{a.ruecklastschriften > 0 ? `${a.ruecklastschriften} Rücklastschrift${a.ruecklastschriften === 1 ? "" : "en"}` : ""}
            </div>
          )}
          {warn.length > 0 && (
            <div style={{ marginTop: 8, display: "grid", gap: 3 }}>
              {warn.map((w: any, i: number) => <div key={i} className={["inkasso", "ruecklastschrift", "gluecksspiel", "pfaendung"].includes(w.art) ? "r-kundenakte-rot" : "r-kundenakte-gelb"} style={{ fontSize: 12, color: ["inkasso", "ruecklastschrift", "gluecksspiel", "pfaendung"].includes(w.art) ? "#f87171" : "#fbbf24" }}>⚠ {w.text}</div>)}
            </div>
          )}
          {fix.length > 0 && (
            <details className="r-kundenakte-klapp" style={{ marginTop: 8 }}>
              <summary className="pi-sek-satz" style={{ cursor: "pointer", fontWeight: 600 }}>{fix.length} feste Zahlungen ansehen</summary>
              <div style={{ display: "grid", gap: 4, marginTop: 6 }}>
                {fix.map((f: any, i: number) => (
                  <div key={i} style={{ fontSize: 12, opacity: .9 }}><b>{f.name}</b> · {euro0(f.betragCents)} · {f.rhythmus}{f.tagImMonat ? ` · am ${f.tagImMonat}.` : ""}{f.naechsteAm ? ` · nächste ${dt(f.naechsteAm)}` : ""} <span style={{ opacity: .6 }}>({f.kategorie})</span></div>
                ))}
              </div>
            </details>
          )}
          {Array.isArray(a.buchungen) && a.buchungen.length > 0 && (
            <details className="r-kundenakte-klapp" style={{ marginTop: 10 }}>
              <summary className="pi-sek-satz" style={{ cursor: "pointer", fontWeight: 600 }}>Kontoauszug im Detail — wann was reinkommt, wofür es rausgeht, was sich sparen lässt</summary>
              <div style={{ marginTop: 10 }}><FinanzTiefe analyse={a} dunkel={!istNeuesOffice()} /></div>
            </details>
          )}
          <p className="pi-sek-satz leise" style={{ marginTop: 8 }}>Der Kunde sieht dieselben Zahlen unter „Ihre Finanzen“ — und jede Buchung an ihrem Tag im Kalender, dazu die erwarteten festen Zahlungen der nächsten Monate.</p>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// E-045: Überfällige Raten in der Akte — die zwei Ausgänge über die
// Collections-Endpunkte (POST /inkasso/rate/:id/erinnerung · …/ergebnis).
// Daten kommen mit dem Kunden aus /inkasso/liste (rateListe).
// ═══════════════════════════════════════════════════════════════════════════
function RatenBlock({ k, melden, fragen, onZaehler }: {
  k: Kunde; melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void;
  fragen: ReturnType<typeof useFragen>; onZaehler: () => void;
}) {
  const [laeuft, setLaeuft] = useState<string | null>(null);
  const [offenFuer, setOffenFuer] = useState<number | null>(null);
  const [wahl, setWahl] = useState<RatenErgebnis | "">("");
  const [datum, setDatum] = useState(tagPlus(1));
  const [notizR, setNotizR] = useState("");
  if (!k.istRate || !(k.rateListe?.length)) return null;
  const gewaehlt = RATEN_ERGEBNISSE.find((e) => e.art === wahl) || null;

  const erinnern = async (rate: NonNullable<Kunde["rateListe"]>[number]) => {
    if (!(await fragen({ titel: `Zahlungserinnerung für Rate ${rate.rateNr} an den Kunden schicken?`, ja: "Senden" }))) return;
    setLaeuft(`er-${rate.id}`);
    const r = await api(`/inkasso/rate/${rate.id}/erinnerung`, { method: "POST", body: JSON.stringify({}) });
    setLaeuft(null);
    melden(r.ok ? "gut" : "schlecht", r.ok ? "Erinnerung verschickt" : "Nicht verschickt", r.json?.meldung || r.json?.error || undefined);
  };
  const buchen = async (rate: NonNullable<Kunde["rateListe"]>[number]) => {
    if (!gewaehlt) return;
    if (gewaehlt.braucht === "datum" && !/^\d{4}-\d{2}-\d{2}$/.test(datum)) { melden("schlecht", "Bitte das zugesagte Datum angeben."); return; }
    if (gewaehlt.braucht === "notiz" && notizR.trim().length < 5) { melden("schlecht", "Bitte kurz begründen – ein Satz genügt."); return; }
    setLaeuft(`erg-${rate.id}`);
    const r = await api(`/inkasso/rate/${rate.id}/ergebnis`, {
      method: "POST",
      body: JSON.stringify({ ergebnis: gewaehlt.art, zusageDatum: gewaehlt.braucht === "datum" ? datum : undefined, notiz: notizR.trim() || undefined }),
    });
    setLaeuft(null);
    if (!r.ok) { melden("schlecht", "Nicht gebucht", r.json?.error || "Bitte erneut versuchen."); return; }
    melden("gut", "Ergebnis gebucht", r.json?.meldung || gewaehlt.label);
    setOffenFuer(null); setWahl(""); setNotizR("");
    onZaehler();
  };

  return (
    <section className="pi-sek" style={{ ["--hitze" as string]: STUFE.rate.farbe }}>
      <div className="pi-sek-kopf"><div><b>Rate überfällig – zurückholen</b>
        <p>Jede Rate, wie sie auf dem Konto ankommen sollte. Weich einsteigen (Leitfaden in der Pipeline) – holst du sie zurück, gehören 50 % dir.</p></div></div>
      <p className="pi-sek-satz leise">Zahlungen bestätigt der Admin von Hand – bis dahin gilt eine Rate als offen.</p>
      {k.rateListe.map((r) => (
        <div key={r.id} className="pi-rate">
          <span className="pi-glut" aria-hidden="true" />
          <div className="wer">
            <b>Rate {r.rateNr} · {eur(r.betragCents)}</b>
            <small>{r.faelligAm ? `fällig ${dtag(r.faelligAm)}` : "fällig"} · {r.status}{r.betragCents ? ` · Bonus bei Rückholung ${eur(Math.round(r.betragCents * REAKTIVIERUNG_ANTEIL))}` : ""}</small>
            {/* 19.09.2026 (E-194): Die zweite Zeile mit dem Einzugs-Grund je Rate ist weg
                (Begründung beim Kommentar „KEIN EINZUGS-GRUND MEHR AN DER RATE“). */}
          </div>
          <span className="pi-reihe">
            <button type="button" className="pi-knopf still klein" disabled={laeuft === `er-${r.id}`} onClick={() => void erinnern(r)}>{laeuft === `er-${r.id}` ? "…" : "Erinnerung senden"}</button>
            <button type="button" className="pi-knopf klein" onClick={() => { setOffenFuer(offenFuer === r.id ? null : r.id); setWahl(""); }}>Ergebnis buchen</button>
          </span>
          {offenFuer === r.id && (
            <div className="pi-rate-form">
              <div className="pi-reihe">
                <select className="pi-eingabe" style={{ minHeight: 40 }} value={wahl} onChange={(e) => setWahl(e.target.value as RatenErgebnis)}>
                  <option value="">— Ergebnis wählen —</option>
                  {RATEN_ERGEBNISSE.map((e) => <option key={e.art} value={e.art}>{e.label}</option>)}
                </select>
                {gewaehlt?.braucht === "datum" && <input type="date" className="pi-eingabe" style={{ flex: "0 0 160px" }} value={datum} min={heuteIso()} onChange={(e) => setDatum(e.target.value)} />}
                <button type="button" className="pi-knopf klein" disabled={!gewaehlt || laeuft === `erg-${r.id}`} onClick={() => void buchen(r)}>{laeuft === `erg-${r.id}` ? "…" : "Buchen"}</button>
              </div>
              {gewaehlt?.braucht === "notiz" && <input className="pi-eingabe" value={notizR} onChange={(e) => setNotizR(e.target.value)} placeholder="Begründung (ein Satz)" />}
              {gewaehlt && <p className="pi-sek-satz leise">{gewaehlt.hinweis}</p>}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Die Ergebniswahl, DUNKEL nachgebaut (Justin 23.08.: keine hellen Einlagen).
// VORHER: helle Einlage mit components/agent/ErgebnisWahl. NACHHER: dieselbe
// Liste (shared/fiaon-kontakt-ergebnis-liste), dieselben Pflichten (Zusage-
// Datum, Termin, Notiz ab NOTIZ_MINDESTLAENGE Zeichen, Rückfrage bei Übergabe)
// — nur die Oberfläche ist Office-Glas. Der Endpunkt bleibt der des Aufrufers.
// ═══════════════════════════════════════════════════════════════════════════
function ErgebnisWahlDunkel({ onErgebnis, laeuft, kundeName, vorgabeDatum, fragen, kontext, personId = null }: {
  onErgebnis: (art: string, zusatz: { notiz?: string; zusageDatum?: string; terminDatum?: string; terminZeit?: string; wiedervorlage?: string; erledigtAuftraege?: number[]; maraNacharbeit?: boolean }) => Promise<boolean>;
  /** E-397: der Kunde — seine offenen Aufträge (bei mir) stehen mit Häkchen „damit erledigt“ darunter. */
  personId?: number | null;
  laeuft: string | null; kundeName: string; vorgabeDatum: string;
  fragen: ReturnType<typeof useFragen>;
  /** E-IT-A: Zählerstand, Stufe A, Frische — für „→ Mi 15.10." unter jedem Knopf. */
  kontext?: WiedervorlageKontext | null;
}) {
  const [offen, setOffen] = useState<null | { art: string; braucht: "zusage" | "termin" | "notiz" }>(null);
  const [notiz, setNotiz] = useState("");
  const [datum, setDatum] = useState(vorgabeDatum);
  const [zeit, setZeit] = useState("10:00");
  // E-IT-A (08.10.2026): Wann wieder dran — „nach Regel" oder von Hand (1 / 2 Wochen).
  const [wahl, setWahl] = useState("regel");
  const fehlt = Math.max(0, NOTIZ_MINDESTLAENGE - notiz.trim().length);
  const heute = heuteBerlin();
  // E-397: die angehakten Aufträge — gehen nur bei einem „Erreicht“-Ergebnis mit.
  const [haken, setHaken] = useState<number[]>([]);
  const [hakenNeu, setHakenNeu] = useState(0);
  // E-406 C2: „Mara schickt die Zusammenfassung“ — Standard an (wo es passt); nach dem Speichern wieder an.
  const [mara, setMara] = useState(true);
  const maraDaten = useMaraNacharbeit(personId, hakenNeu);
  /** Die Wahl von Hand gilt nur, wo sie Sinn ergibt (zahlt sofort, nicht erreicht, Mailbox, Sonstiges, falsche Nummer). */
  const mitWahl = <T extends Record<string, unknown>>(art: string, zusatz: T): T & { wiedervorlage?: string; maraNacharbeit?: boolean } => {
    // Gegenprüfung 08.10.2026: Stufe A kennt kein „1/2 Wochen" (höchstens 3 Werktage).
    const d = wahlDatum(wahl, heute, kontext?.stufeA === true);
    const mitHaken0 = haken.length && ereignisAusErgebnis(art) === "ergebnis_erreicht" ? { ...zusatz, erledigtAuftraege: haken } : zusatz;
    // E-406 C2: Das Häkchen gilt nur, wo die Vorschau eine Mail zeigt — der Server prüft beim Vormerken noch einmal.
    const z = zusatz as Record<string, unknown>;
    const v = nacharbeitVorschau(maraDaten, { ergebnis: art, notiz: (z.notiz as string) ?? null, zusageDatum: (z.zusageDatum as string) ?? null, terminDatum: (z.terminDatum as string) ?? null, terminZeit: (z.terminZeit as string) ?? null, heute });
    // true = Mara schickt; false = stand zur Wahl und ist BEWUSST aus (nimmt eine wartende Mail zurück); sonst nichts.
    const mitHaken = { ...mitHaken0, maraNacharbeit: maraDaten?.an && v.moeglich ? mara : undefined };
    return d && handwahlErlaubt(art) ? { ...mitHaken, wiedervorlage: d } : mitHaken;
  };
  const gespeichert = () => { setHaken([]); setHakenNeu((n) => n + 1); setMara(true); };

  const anklicken = async (art: string) => {
    const e = ERGEBNIS_LISTE.find((x) => x.art === art)!;
    if (e.braucht && offen?.art === art) { setOffen(null); return; }
    if (e.braucht) { setOffen({ art, braucht: e.braucht }); return; }
    if (e.gibtAb && !(await fragen({
      titel: `${kundeName || "Der Kunde"} hat deine Nummer blockiert?`,
      text: "Der Kunde geht sofort an den Kollegen mit dem kleinsten Bestand, der bei ihm noch nicht blockiert wurde. Er verschwindet aus deiner Liste.",
      folge: "Die Provision folgt dem, der den Abschluss dokumentiert.",
      ja: "Übergeben",
    }))) return;
    if (await onErgebnis(art, mitWahl(art, {}))) { setOffen(null); gespeichert(); }
  };
  const speichern = async () => {
    if (!offen) return;
    const zusatz = offen.braucht === "zusage" ? { zusageDatum: datum }
      : offen.braucht === "termin" ? { terminDatum: datum, terminZeit: zeit }
      : { notiz: notiz.trim() };
    if (await onErgebnis(offen.art, mitWahl(offen.art, zusatz))) { setOffen(null); setNotiz(""); gespeichert(); }
  };

  return (
    <div className="pi-ew">
      <WiedervorlageWahl wahl={wahl} onWahl={setWahl} heute={heute} stufeA={kontext?.stufeA === true} rahmenKlasse="pi-wv-wahl"
                         knopfKlasse={(an) => `pi-wv-knopf${an ? " an" : ""}`} />
      <div className="pi-reihe">
        {ERGEBNIS_LISTE.map((e) => {
          // E-IT-A: Unter jedem Knopf steht, wann der Mensch danach wieder dran ist.
          const wann = vorschauFuer(e.art, kontext, wahl, heute);
          return (
            <button key={e.art} type="button" disabled={!!laeuft}
                    className={`pi-knopf klein pi-ew-knopf ${offen?.art === e.art ? "" : "still"}`}
                    aria-expanded={offen?.art === e.art ? true : undefined}
                    title={e.klartext}
                    data-fiaon={`ergebnis-${e.art}`}
                    onClick={() => void anklicken(e.art)}>
              <span>{laeuft === e.art ? "…" : e.knopf}</span>
              {wann && <small className="pi-ew-wann">{wann}</small>}
            </button>
          );
        })}
      </div>
      {/* E-406 C2: Was Mara dem Kunden nach dem Speichern mailt — eine Zeile, abwählbar. Ohne offenes Feld: „Zahlt sofort“. */}
      <MaraNacharbeitHaken daten={maraDaten} ergebnis={offen?.art ?? "erreicht_zahlt_gleich"} notiz={notiz}
                           zusageDatum={offen?.braucht === "zusage" ? datum : undefined}
                           terminDatum={offen?.braucht === "termin" ? datum : undefined}
                           terminZeit={offen?.braucht === "termin" ? zeit : undefined}
                           heute={heute} an={mara} onAn={setMara} dunkel />
      <AuftraegeHaken personId={personId} gewaehlt={haken} onWahl={setHaken} neu={hakenNeu} dunkel />
      {offen?.braucht === "zusage" && (
        <div className="pi-ew-feld">
          <label>Zahlt am<input type="date" className="pi-eingabe" value={datum} min={heuteIso()} onChange={(e) => setDatum(e.target.value)} /></label>
          <button type="button" className="pi-knopf klein" disabled={!!laeuft} onClick={() => void speichern()}>Speichern</button>
          {vorschauMitDatum(offen.art, datum, heute) && <small className="pi-ew-wann">{vorschauMitDatum(offen.art, datum, heute)} · Zusage prüfen</small>}
        </div>
      )}
      {offen?.braucht === "termin" && (
        <div className="pi-ew-feld">
          <label>Rückruf am<input type="date" className="pi-eingabe" value={datum} min={heuteIso()} onChange={(e) => setDatum(e.target.value)} /></label>
          <label>Uhrzeit<input type="time" className="pi-eingabe" value={zeit} step={900} onChange={(e) => setZeit(e.target.value)} /></label>
          <button type="button" className="pi-knopf klein" disabled={!!laeuft} onClick={() => void speichern()}>Speichern</button>
        </div>
      )}
      {offen?.braucht === "notiz" && (
        <div className="pi-ew-feld breit">
          <textarea className="pi-eingabe" value={notiz} onChange={(e) => setNotiz(e.target.value)} placeholder="Was wurde besprochen? Der nächste Anrufer fängt sonst bei null an." autoFocus />
          <div className="pi-reihe">
            <button type="button" className="pi-knopf klein" disabled={!!laeuft || fehlt > 0} onClick={() => void speichern()}>Speichern</button>
            <small className="pi-sek-neben">{fehlt > 0 ? `noch ${fehlt} Zeichen` : "bereit"}</small>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Produkt wechseln, DUNKEL nachgebaut. VORHER: helle Einlage mit
// components/agent/ProduktDialog. NACHHER: derselbe Katalog
// (GET /agent/katalog) und derselbe Schreibweg
// (POST /agent/customers/:ref/produkt { packKey }) — Office-Glas.
// ═══════════════════════════════════════════════════════════════════════════
function ProduktDunkel({ k, aufKlappen, fertig }: { k: Kunde; aufKlappen: (v: boolean) => void; fertig: (meldung: string) => void }) {
  const [pakete, setPakete] = useState<any[]>([]);
  const [gewaehlt, setGewaehlt] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  useEffect(() => {
    api("/agent/katalog").then((r) => { if (r.ok) setPakete(r.json.pakete ?? []); else setFehler("Der Paketkatalog ließ sich nicht laden."); });
  }, []);
  const buchungen = k.buchungen ?? [];
  const offenesPaket = buchungen.find((b) => b.offen && b.art === "paket");
  const istTausch = !!offenesPaket;
  const paket = pakete.find((p) => p.key === gewaehlt);
  const anlegen = async () => {
    if (!paket) return;
    setLaeuft(true); setFehler(null);
    // ── ZWEI WEGE, JE NACHDEM OB ES SCHON ETWAS GIBT ────────────────────
    // 24.08.2026, Justin: „Wenn ich ein Produkt bei Lead A hinzufügen will,
    // steht da: ‚Diese Akte hat keine Bestellung, an die ein Produkt gehängt
    // werden kann.' HÄ? Bei A-Leads muss ich ja genau das machen …"
    //
    // Er hat recht, und es war ein Denkfehler, kein Tippfehler: Das Hinzufügen
    // hing an einer VORHANDENEN Bestellung und konnte deshalb nur tauschen.
    // Ein Lead ist aber per Definition jemand OHNE Bestellung — bei ihm ist
    // das Anlegen der einzige sinnvolle Fall. Die Oberfläche bot also genau
    // dort einen Knopf an, wo er nicht funktionieren konnte, und begründete es
    // mit dem Zustand, den man gerade ändern wollte.
    //
    // NACHHER: Gibt es eine Bestellung, wird getauscht. Gibt es keine, wird
    // eine angelegt — mit den Stammdaten der Person, dem Preis aus dem Katalog
    // und einem frischen Verwendungszweck.
    const ref = offenesPaket?.ref ?? buchungen.find((b) => !b.erledigt)?.ref ?? buchungen[0]?.ref;
    const r = ref
      ? await api(`/agent/customers/${encodeURIComponent(ref)}/produkt`, { method: "POST", body: JSON.stringify({ packKey: paket.key }) })
      : await api(`/agent/crm/kunden/${k.personId}/bestellung`, { method: "POST", body: JSON.stringify({ packKey: paket.key }) });
    setLaeuft(false);
    if (!r.ok) { setFehler(String(r.json?.error ?? "Der Server hat abgelehnt. Bitte erneut versuchen.")); return; }
    aufKlappen(false);
    fertig(r.json.hinweis ? `${paket.label} angelegt. ${r.json.hinweis}` : `${paket.label} angelegt — Verwendungszweck ${r.json.zahlungsreferenz ?? "in der Akte"}.`);
  };
  // 24.08.2026 (Justin: „stehen keine Preise"): VORHER las die Anzeige
  // `p.preisCents` — der Katalog liefert aber `preisEuro`. Number(undefined)
  // ergibt NaN, und so stand bei JEDEM Paket „NaN €/Monat". NACHHER liest sie
  // das Feld, das wirklich kommt, und fängt einen fehlenden Preis ab, statt
  // ihn zu erfinden.
  const preisText = (p: any): string => {
    // Der Katalog liefert `preisEuro`; die geteilte Paketliste
    // (shared/fiaon-pakete.ts) führt dieselbe Zahl als `preisCents`. Beide
    // Schreibweisen werden gelesen — an genau dieser Verwechslung stand bei
    // jedem Paket „NaN €". Fehlt der Preis wirklich, sagt die Anzeige das,
    // statt eine Zahl zu erfinden.
    const euro = Number.isFinite(Number(p?.preisEuro)) ? Number(p.preisEuro)
      : Number.isFinite(Number(p?.preisCents)) ? Number(p.preisCents) / 100
      : NaN;
    if (!Number.isFinite(euro)) return "Preis nicht hinterlegt";
    return `${euro.toFixed(2).replace(".", ",")} €${p.abo ? " / Monat" : " einmalig"}`;
  };

  return (
    <div className="pi-produkt">
      <div className="pi-sek-kopf"><div><b>{istTausch ? "Produkt tauschen" : "Produkt hinzufügen"}</b>
        <p>{istTausch ? `Das offene Paket (${offenesPaket?.bezeichnung}) wird ersetzt – Preis und Verwendungszweck kommen aus dem Katalog.` : "Ein Paket aus dem Katalog an diese Akte hängen – Preis und Verwendungszweck kommen aus dem Katalog."}</p></div>
        <button type="button" className="pi-link" onClick={() => aufKlappen(false)}>Schließen</button></div>

      {/* 24.08.2026 (Justin: „sieht schrecklich aus — alles perfekt in unserer
          CI"): VORHER ein natives <select>. Das malt der Browser in seinem
          eigenen Stil — auf dem Mac eine weiße Liste mitten im dunklen Glas.
          NACHHER Karten in der Office-CI: Name groß, Preis darunter, die
          gewählte Karte leuchtet. Kein Fremdkörper mehr. */}
      {pakete.length === 0 && !fehler && <p className="pi-sek-satz leise">Lade den Katalog …</p>}
      <div className="pi-pakete">
        {pakete.map((p: any) => (
          <button key={p.key} type="button"
                  className={`pi-paket${gewaehlt === p.key ? " an" : ""}`}
                  aria-pressed={gewaehlt === p.key}
                  onClick={() => setGewaehlt(gewaehlt === p.key ? "" : p.key)}>
            <b>{p.label}</b>
            <span>{preisText(p)}</span>
            {p.art && <em>{p.art === "privat" ? "Privat" : p.art === "business" ? "Geschäftlich" : p.art === "global" ? "Unternehmen · FIAON Global" : p.art}</em>}
          </button>
        ))}
      </div>

      <div className="pi-reihe" style={{ marginTop: 12 }}>
        <button type="button" className="pi-knopf gross" disabled={!paket || laeuft} onClick={() => void anlegen()}>
          {laeuft ? "Speichert …" : istTausch ? "Paket tauschen" : "Paket hinzufügen"}
        </button>
        {paket && <span className="pi-sek-neben">{paket.label} · {preisText(paket)}</span>}
      </div>
      {/* E-188: FIAON Global ist ein eigenes Fach — der Server ersetzt nur innerhalb
          derselben Kategorie. Die Überschrift oben sagt „wird ersetzt"; stimmt das
          für die Wahl nicht, steht es hier. */}
      {istTausch && paket && paket.key !== "schufa"
        && (paket.art === "global") !== /FIAON Global/i.test(String(offenesPaket?.bezeichnung ?? "")) && (
        <p className="pi-sek-satz leise">{paket.label} ist ein eigenes Produkt: {offenesPaket?.bezeichnung} bleibt daneben offen und wird nicht ersetzt.</p>
      )}
      {fehler && <p className="pi-sek-satz warn">{fehler}</p>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// E-044/§16: Die Zeitleiste der Akte — ALLE Kundenereignisse, nach Tag
// gruppiert, mit Filter-Chips. Daten: GET /agent/vertrieb/aktivitaet/:id
// (Klicks aus fiaon_click_events, Bestellungen/Zahlungen/Raten, Mails,
// Anrufe, Gesprächsergebnisse). Rohe Event-Namen nur als Nebentext.
// ═══════════════════════════════════════════════════════════════════════════
const AKT_FILTER: { key: string; label: string }[] = [
  { key: "alle", label: "Alles" },
  { key: "klick", label: "Klicks" },
  { key: "zahlung", label: "Zahlungen" },
  { key: "gespraech", label: "Gespräche" },
  { key: "mail", label: "Mails" },
];
// ═══════════════════════════════════════════════════════════════════════════
// KONTO UND KARTE — seit E-IT-B (08.10.2026) eine eigene Datei
// (client/src/components/agent/KontoKarteAkte.tsx): Einladung, Zustellung,
// Adresse und „E-Mail erneut senden“ für jeden berechtigten Mitarbeiter, dazu
// die Zeile im Überblick (KontoKarteKurz).
// ═══════════════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════════════
// SEIN ANTRAG — alles, was der Mensch uns selbst geschrieben hat
//
// Justin, 24.08.2026: „Warum haben wir in der Akte nirgendwo ALLE Details des
// Kunden? Also wirklich ALLES, was wir im Antragsprozess aufnehmen — das gilt
// für A, B und C Kunden! Und wie gesagt: REALITÄTSNAHE."
//
// Der Reiter ist nicht als Datenbankabzug gebaut, sondern als das Blatt, das
// man vor einem Gespräch überfliegt. Deshalb:
//   · OBEN das, worüber im Gespräch wirklich geredet wird — Einkommen,
//     Verpflichtungen, was übrig bleibt. Nicht die Adresse.
//   · „Bleibt im Monat" wird AUSGERECHNET. Der Mitarbeiter soll nicht im Kopf
//     rechnen, während der Kunde spricht.
//   · LEERE FELDER FALLEN WEG. Eine Zeile „Arbeitgeber: —" sagt nichts; eine
//     Liste voller Striche macht die drei gefüllten Zeilen unsichtbar. Was
//     fehlt, sagt der Hinweis am Ende in einem Satz — mit dem Nutzen, es im
//     Gespräch zu erfragen.
// ═══════════════════════════════════════════════════════════════════════════
/**
 * Die Angaben aus dem Gespräch nachtragen.
 *
 * Daniel und Florentine, 25.08.2026: „Hier wäre es wichtig, dass wir diese
 * Informationen direkt während des Gesprächs beim Kunden erfragen und
 * anschließend selbst im Kundenprofil hinterlegen können. Beim nächsten
 * Kontakt sind die Informationen dann bereits vorhanden und der Kunde muss
 * nicht alles erneut erzählen."
 *
 * Die Felder schreiben in GENAU die Spalten, die auch das Antragsformular
 * füllt — keine zweite Ablage neben dem Antrag. „Bleibt im Monat" ist bewusst
 * kein Feld, sondern eine Rechnung: Als Spalte würde sie beim ersten
 * geänderten Einkommen falsch, und niemand merkte es.
 */
function AngabenNachtragen({ personId, antrag, melden, onFertig }: {
  personId: number; antrag: any;
  melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void;
  onFertig: () => Promise<void>;
}) {
  const A = antrag?.arbeit ?? {}, L = antrag?.lage ?? {}, W = antrag?.wunsch ?? {};
  const [f, setF] = useState({
    beruf: A.beschaeftigung ?? "", arbeitgeber: A.arbeitgeber ?? "", seit: A.seit ?? "",
    einkommen: A.einkommen != null ? String(A.einkommen) : "",
    gehaltseingang: A.gehaltseingang ?? "",
    wohnen: L.wohnen ?? "",
    miete: L.miete != null ? String(L.miete) : "",
    ausgaben: (L.ausgaben ?? []).find((x: any) => x[0] === "Sonstiges")?.[1] != null
      ? String((L.ausgaben ?? []).find((x: any) => x[0] === "Sonstiges")[1]) : "",
    schulden: L.schulden != null ? String(L.schulden) : "",
    rahmen: W.rahmen != null ? String(W.rahmen) : "",
    wozu: W.wozu ?? "",
  });
  const [busy, setBusy] = useState(false);

  // Die Vorschau rechnet mit, während getippt wird — der Mitarbeiter sieht
  // sofort, was dem Kunden bleibt, und kann im Gespräch nachfragen.
  const z = (v: string) => { const n = Number(String(v).replace(/[^\d.,-]/g, "").replace(",", ".")); return Number.isFinite(n) ? n : 0; };
  const bleibt = f.einkommen ? z(f.einkommen) - z(f.miete) - z(f.ausgaben) : null;

  const speichern = async () => {
    setBusy(true);
    const r = await api(`/agent/crm/kunden/${personId}/antragsdaten`, { method: "POST", body: JSON.stringify(f) });
    setBusy(false);
    if (!r.ok) { melden("schlecht", "Nicht gespeichert", r.json?.error || "Bitte erneut versuchen."); return; }
    melden("gut", r.json.meldung || "Gespeichert", "Beim nächsten Anruf steht es hier — der Kunde muss es nicht wiederholen.");
    await onFertig();
  };

  // ══════════════════════════════════════════════════════════════════════
  // KEINE KOMPONENTE IM RENDERKÖRPER (25.08.2026)
  //
  // Florentine: „Wenn ich 830 € eingeben möchte, gebe ich 8 ein und muss
  // danach erneut auf das Feld drücken, um 3 einzugeben."
  //
  // VORHER stand hier `const Feld = ({…}) => (<label>…<input …/></label>)` —
  // eine KOMPONENTE, definiert im Renderkörper. Bei jedem Tastendruck ändert
  // sich `f`, die Elternkomponente rendert neu, und `Feld` ist dabei eine
  // NEUE Funktion. Für React ist ein neuer Funktionstyp ein anderes Element:
  // Es reißt das alte Eingabefeld aus dem Baum und baut ein frisches — und
  // ein frisches Feld hat keinen Fokus. Daher: eine Ziffer, Fokus weg.
  //
  // NACHHER ist `feld` eine gewöhnliche FUNKTION, die JSX zurückgibt (kleines
  // f, Aufruf statt <Feld/>). Gleicher Elementtyp (<label>/<input>) bei jedem
  // Rendern → React aktualisiert nur das value, das Feld bleibt stehen, der
  // Fokus auch.
  // ══════════════════════════════════════════════════════════════════════
  const feld = (k: keyof typeof f, label: string, hinweis?: string, breit?: boolean) => (
    <label key={k} className={breit ? "breit" : ""}>
      {label}
      <input className="pi-eingabe" value={(f as any)[k]}
             onChange={(e) => setF({ ...f, [k]: e.target.value })}
             placeholder={hinweis} />
    </label>
  );

  return (
    <div className="pi-block r-kundenakte-angaben" style={{ marginTop: 12 }}>
      <p className="pi-sek-satz leise" style={{ marginBottom: 12 }}>
        Was du im Gespräch erfährst, trägst du hier ein. Beträge in Euro im Monat — Punkte und
        Kommas sind egal.
      </p>
      <div className="pi-form">
        {feld("beruf", "Beruf", "z. B. Angestellter")}
        {feld("arbeitgeber", "Arbeitgeber")}
        {feld("seit", "Dort seit", "z. B. 03/2023")}
        {feld("einkommen", "Einkommen im Monat", "1850")}
        {feld("gehaltseingang", "Geldeingang am", "z. B. 28.")}
        {feld("wohnen", "Wohnsituation", "Miete / Eigentum / bei Eltern")}
        {feld("miete", "Miete im Monat", "720")}
        {feld("ausgaben", "Weitere feste Ausgaben", "Versicherungen, Abos …")}
        {feld("schulden", "Offene Verpflichtungen", "Gesamtsumme")}
        {feld("rahmen", "Gewünschter Rahmen", "2000")}
        {feld("wozu", "Wofür er den Rahmen braucht", undefined, true)}
      </div>
      {bleibt !== null && (
        <p className={`pi-sek-satz${bleibt < 0 ? " r-kundenakte-bleibt minus" : " leise r-kundenakte-bleibt"}`} style={{ marginTop: 10, color: bleibt < 0 ? "#fecaca" : undefined }}>
          <b>Bleibt im Monat: {Math.round(bleibt).toLocaleString("de-DE")} €</b> — aus Einkommen minus
          Miete und festen Ausgaben. Wird mitgerechnet, nicht gespeichert: Sonst stünde die Zahl noch
          da, wenn das Einkommen sich längst geändert hat.
          {bleibt < 0 && " Achtung: rechnerisch im Minus — frag nach, ob etwas fehlt."}
        </p>
      )}
      <div className="pi-reihe" style={{ marginTop: 12 }}>
        <button type="button" className="pi-knopf" disabled={busy} onClick={() => void speichern()}>
          {busy ? "Speichert …" : "Angaben speichern"}
        </button>
      </div>
    </div>
  );
}

/**
 * „Portal ansehen als Kunde" — Nur-Lese-Sitzung, 30 Minuten.
 *
 * Die REIHENFOLGE ist der ganze Trick: erst die Sitzung holen (der Server setzt
 * ein Cookie), dann den Tab öffnen. Wer zuerst öffnet, landet auf der
 * Anmeldemaske, weil die Sitzung noch nicht steht — genau das haben Daniel und
 * Florentine gemeldet.
 */
// ═══════════════════════════════════════════════════════════════════════════
// KÜNDIGUNG — DURCHSETZEN UND ZURÜCKNEHMEN (07.09.2026, Justin: „für jeden
// Mitarbeiter freischalten … aber auch im Gespräch reaktivieren … zentral")
//
// Dieselbe Regel wie im Chefbüro und bei Mara (server/lib/fiaon-kuendigung.ts):
// Durchsetzen beendet die Zahlungsmails, schickt die Bestätigung und lässt die
// Raten nach der letzten entfallen. Zurücknehmen holt die Raten zurück, das
// Konto läuft weiter. Beides steht im Verlauf des Kunden.
// ═══════════════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════════════
// WHATSAPP AUS DER AKTE (23.09.2026, E-214)
//
// Florentine: „Hab einen Kunden nicht erreicht und er hat keine E-Mail. Schick
// nämlich allen, die ich nicht erreiche, einen Terminlink."
//
// Außerhalb des 24-Stunden-Fensters lässt WhatsApp nur freigegebene Vorlagen
// zu. Deshalb steht hier die Liste der Vorlagen mit ihrem Stand — auch der
// noch nicht freigegebenen. Eine leere Liste ohne Grund ist das Schlimmste:
// Der Mitarbeiter denkt, es sei kaputt, und schreibt nie wieder.
// ═══════════════════════════════════════════════════════════════════════════
interface WaVorlageStand {
  name: string; zweck: string; wann: string; text: string;
  variablen: number; beispiele: string[]; status: string; nutzbar: boolean;
}

function WhatsAppSenden({ personId, name, melden }: {
  personId: number; name: string; melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void;
}) {
  const [stand, setStand] = useState<{ nummer: string | null; fensterOffen: boolean; vorlagen: WaVorlageStand[] } | null>(null);
  const [wahl, setWahl] = useState<string>("");
  const [werte, setWerte] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let an = true;
    void api(`/agent/kunden/${personId}/whatsapp-vorlagen`).then((r) => { if (an && r.ok) setStand(r.json); });
    return () => { an = false; };
  }, [personId]);
  if (!stand) return <p className="pi-fussnote">Lädt …</p>;
  if (!stand.nummer) return <p className="pi-fussnote">Zu diesem Menschen ist keine Nummer hinterlegt, über die WhatsApp läuft.</p>;

  const v = stand.vorlagen.find((x) => x.name === wahl) ?? null;
  const nutzbare = stand.vorlagen.filter((x) => x.nutzbar);
  // Die erste Variable ist immer der Name, die zweite meist der Mitarbeiter —
  // beide füllen wir vor, damit niemand seinen eigenen Namen tippen muss.
  const vorschau = v
    ? v.text.replace(/\{\{(\d)\}\}/g, (_m, n) => werte[Number(n) - 1] || v.beispiele[Number(n) - 1] || `{{${n}}}`)
    : "";

  const senden = async () => {
    if (!v) return;
    const fehlt = Array.from({ length: v.variablen }, (_x, i) => werte[i]).some((w) => !String(w || "").trim());
    if (fehlt) { melden("schlecht", "Es fehlt noch etwas", "Bitte alle Felder ausfüllen — sie stehen so in der Nachricht."); return; }
    setBusy(true);
    const r = await api(`/agent/kunden/${personId}/whatsapp`, { method: "POST", body: JSON.stringify({ vorlage: v.name, werte: werte.slice(0, v.variablen) }) });
    setBusy(false);
    if (!r.ok) { melden("schlecht", "Nicht gesendet", r.json?.error || "Der Server hat abgelehnt."); return; }
    melden("gut", "WhatsApp ist raus", `${name} hat die Nachricht bekommen. Sie steht im Verlauf und im WhatsApp-Raum.`);
    setWahl(""); setWerte([]);
  };

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <span className="pi-fussnote">
        An {stand.nummer}{stand.fensterOffen ? " · Fenster offen, freier Text im WhatsApp-Raum möglich" : " · Fenster zu, nur Vorlagen"}
      </span>
      {/* E-IT-H (08.10.2026, Punkt 15): aus der Akte direkt ins Gespräch — der Raum öffnet es über ?nummer=. */}
      <Link href={raumPfad("agent", stand.nummer)} className="pi-knopf still klein pi-wa-raum" style={{ justifySelf: "start" }}>
        Chat im WhatsApp-Raum öffnen
      </Link>
      {nutzbare.length === 0 ? (
        <p className="pi-fussnote">
          Noch ist keine Vorlage von Meta freigegeben ({stand.vorlagen.length} eingereicht oder offen). Sobald die Freigabe da ist, erscheinen sie hier.
        </p>
      ) : (
        <>
          <select className="pi-eingabe" value={wahl} aria-label="WhatsApp-Vorlage" onChange={(e) => { setWahl(e.target.value); setWerte([]); }}>
            <option value="">Vorlage wählen …</option>
            {nutzbare.map((x) => <option key={x.name} value={x.name}>{x.zweck}</option>)}
          </select>
          {v && (
            <>
              {Array.from({ length: v.variablen }, (_x, i) => (
                <input key={i} className="pi-eingabe" value={werte[i] ?? ""} maxLength={120} aria-label={`Platzhalter ${i + 1} der Vorlage`}
                       placeholder={v.beispiele[i] ? `z. B. ${v.beispiele[i]}` : `Platzhalter ${i + 1}`}
                       onChange={(e) => setWerte((w) => { const n = [...w]; n[i] = e.target.value; return n; })} />
              ))}
              <p className="pi-fussnote r-kundenakte-wa-vorschau" style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{vorschau}</p>
              <div className="pi-reihe" style={{ display: "flex", gap: 8 }}>
                <button type="button" className="pi-knopf klein" disabled={busy} onClick={() => void senden()}>{busy ? "Sendet …" : "Jetzt senden"}</button>
                <button type="button" className="pi-knopf still klein" onClick={() => { setWahl(""); setWerte([]); }}>Abbrechen</button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DER LINK ZUM WEITEREMPFEHLEN (23.09.2026, E-214)
//
// Michaela Schneider hat gefragt, ob es etwas für eine Empfehlung gibt. Was es
// gibt, entscheidet Justin; was es ab jetzt gibt, ist die Zuordnung: Wer über
// diesen Link kommt, hängt an diesem Menschen.
// ═══════════════════════════════════════════════════════════════════════════
function EmpfehlungsBlock({ personId, melden }: {
  personId: number; melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void;
}) {
  const [d, setD] = useState<any | null>(null);
  useEffect(() => {
    let an = true;
    void api(`/agent/kunden/${personId}/empfehlung`).then((r) => { if (an) setD(r.ok ? r.json : { fehler: r.json?.error }); });
    return () => { an = false; };
  }, [personId]);
  if (!d) return <p className="pi-fussnote">Lädt …</p>;
  if (d.fehler) return <p className="pi-fussnote">{d.fehler}</p>;
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <code className="r-kundenakte-code" style={{ fontSize: 12.5, color: "#93c5fd", wordBreak: "break-all" }}>{d.url}</code>
        {/* E-567: VORHER passierte bei einem Fehler gar nichts — NACHHER sagt die Meldung auch, wenn das Kopieren nicht ging. */}
        <button type="button" className="pi-knopf still klein"
                onClick={() => { void inZwischenablage(String(d.url)).then((ok) => (ok ? melden("gut", "Kopiert", "Der Link liegt in der Zwischenablage.") : melden("schlecht", "Kopieren nicht möglich", "Bitte den Link von Hand markieren und kopieren."))); }}>
          Kopieren
        </button>
      </div>
      <span className="pi-fussnote">
        {d.klicks} Klick(s) · {d.antraege} Antrag/Anträge daraus · {d.bezahlt} davon bezahlt
        {d.praemieCents == null ? " · Prämie noch nicht festgelegt" : ""}
      </span>
      {d.gebracht?.length > 0 && (
        <span className="pi-fussnote">
          Gebracht: {d.gebracht.slice(0, 5).map((g: any) => `${g.name}${g.bezahlt ? " (bezahlt)" : ""}`).join(", ")}
        </span>
      )}
    </div>
  );
}

function KuendigungBlock({ personId, melden, onFrisch }: {
  personId: number; melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void; onFrisch: () => void;
}) {
  const [stand, setStand] = useState<any | null>(null);
  // E-IT-B (08.10.2026): „schliessen“ = einen nie gebuchten Antrag ohne Kündigung schließen (nur Leitung).
  const [modus, setModus] = useState<"zu" | "kuendigen" | "zurueck" | "schliessen">("zu");
  const [grund, setGrund] = useState("");
  const [sofort, setSofort] = useState(false);
  // E-396 (19.10.2026): Beim Jahresvertrag beendet „sofort“ nur mit Grund — Widerruf oder wichtiger Grund. Kulanz gibt es
  // dort nur nach Zahlung der offenen Rechnung (Justin 19.10.); ohne Grund bucht der Server zum Laufzeitende.
  const [sofortGrund, setSofortGrund] = useState<"" | "widerruf" | "wichtiger_grund">("");
  const [busy, setBusy] = useState(false);
  // E-IT-B (08.10.2026, Gegenprüfung): „Jetzt buchen“ bucht GENAU diesen Antrag — seine Bestellung, sein Eingangstag.
  const [ausAntrag, setAusAntrag] = useState<number | null>(null);
  // … und die Leitung bucht auch dort, wo die Akte selbst nicht darf (Ziel aus antragZiel, mit Grund).
  const [alsLeitung, setAlsLeitung] = useState(false);
  // Querprüfung 08.10.2026: Antrag ohne passendes Geburtsdatum → Buchen erst nach der Prüfaufgabe oder mit Vermerk.
  const [identVermerk, setIdentVermerk] = useState("");
  // E-567: die Eingabe rollt ins Bild, wenn ein Weg (kündigen, zurücknehmen, schließen) aufgeht.
  const maskeRef = useRef<HTMLDivElement | null>(null);
  useInsBild(modus !== "zu", maskeRef);
  const laden = useCallback(async () => {
    const r = await api(`/agent/kunden/${personId}/kuendigung`);
    setStand(r.ok ? r.json : { fehlt: true, error: r.json?.error });
  }, [personId]);
  useEffect(() => { void laden(); }, [laden]);
  if (!stand || stand.fehlt) return null;
  const tag = (x: any) => (x ? new Date(x).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }) : null);
  const senden = async () => {
    if (grund.trim().length < 5) { melden("schlecht", "Grund fehlt", "Ein Satz reicht — er steht dauerhaft am Kunden."); return; }
    const pfad = modus === "kuendigen" ? `/agent/kunden/${personId}/kuendigung`
      : modus === "schliessen" ? `/agent/kunden/${personId}/kuendigung/antrag/${Number(stand.antragUngebucht?.id)}/schliessen`
      : `/agent/kunden/${personId}/kuendigung/zuruecknehmen`;
    const identPflicht = modus === "kuendigen" && !!ausAntrag && !!stand.antragUngebucht?.identitaetOffen;
    if (identPflicht && identVermerk.trim().length < 10) { melden("schlecht", "Identität erst prüfen", "Ohne passendes Geburtsdatum angenommen: Erledige zuerst die Aufgabe „Kündigung – Identität prüfen“ oder schreib in einem Satz, wie du die Identität geprüft hast."); return; }
    if (modus === "kuendigen" && sofort && stand.jahresvertrag && !sofortGrund) { melden("schlecht", "Grund für „sofort“ fehlt", "Beim Jahresvertrag endet der Vertrag nur bei Widerruf oder wichtigem Grund sofort — bitte wählen. Ohne Häkchen läuft er bis zum Laufzeitende, mit Kulanz-Angebot (Kulanz nur nach Zahlung)."); return; }
    setBusy(true);
    const r = await api(pfad, { method: "POST", body: JSON.stringify({ grund: grund.trim(), sofort, ...(sofort && sofortGrund ? { sofortGrund } : {}), ...(modus === "kuendigen" && ausAntrag ? { ausAntrag, alsLeitung, ...(identPflicht ? { identitaetVermerk: identVermerk.trim() } : {}) } : {}) }) });
    setBusy(false);
    if (!r.ok || r.json?.ok === false) { melden("schlecht", "Nicht möglich", r.json?.error || "Der Server hat abgelehnt."); return; }
    if (modus === "schliessen") melden("gut", "Antrag geschlossen", String(r.json?.meldung || "Ohne Kündigung geschlossen."));
    else if (modus === "kuendigen") {
      const w = String(r.json?.weg || "");
      const kl = r.json?.laufzeit?.kulanz;
      const text = w === "laufzeit_ende"
        ? `Jahresvertrag: gebucht zum Laufzeitende — er läuft bis ${tag(r.json?.vertragEndeAm)}, die Raten laufen bis dahin weiter.${kl ? ` Kulanz-Angebot: Sobald die offene Rechnung über ${(Number(kl.summeCents) / 100).toFixed(2).replace(".", ",")} € bezahlt ist, endet er automatisch.` : ""} ${r.json?.mailGesendet ? "Die Bestätigung mit Enddatum ist raus." : "Keine Bestätigungsmail (schon bestätigt oder keine Rechnung offen)."}${r.json?.hinweis ? ` ${r.json.hinweis}` : ""}`
        : w === "letzte_rate" ? `Rate ${r.json?.letzteRateNr} bleibt fällig, danach ist Schluss. ${r.json?.mailGesendet ? "Die Bestätigung ist raus." : "Keine Mail (keine offene Rate oder schon bestätigt)."}${r.json?.hinweis ? ` ${r.json.hinweis}` : ""}`
        : w === "storno_unbezahlt" ? "Die unbezahlte Bestellung ist storniert — keine Erinnerungen mehr."
        : w === "bereits" ? "War schon gekündigt." : `Der Vertrag endet sofort.${r.json?.mailGesendet ? " Die Bestätigung ist raus." : ""}`;
      melden("gut", "Kündigung durchgesetzt", `${r.json?.gebuchtAuf ? `Gebucht auf ${r.json.gebuchtAuf} zum ${tag(r.json.gebuchtZum)} (Eingang des Antrags). ` : ""}${text}${r.json?.urkunde ? " Die Kündigungsbestätigung ist ausgefertigt." : r.json?.urkundeFehler ? " Achtung: Die Bestätigung konnte nicht erzeugt werden — bitte unten erneut öffnen." : ""}`);
    } else melden("gut", "Kündigung zurückgenommen", String(r.json?.meldung || "Das Konto läuft weiter."));
    setModus("zu"); setGrund(""); setSofort(false); setSofortGrund(""); setAusAntrag(null); setAlsLeitung(false); setIdentVermerk("");
    await laden(); onFrisch();
  };
  return (
    <div className="pi-reihe" style={{ flexDirection: "column", alignItems: "stretch", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span className="pi-pille">{stand.gekuendigt ? (stand.beendet ? "Vertrag beendet" : stand.art === "laufzeit" ? `Gekündigt · läuft bis ${tag(stand.vertragEndeAm)}` : "Kündigung vorgemerkt") : "Vertrag läuft"}</span>
        <small className="r-kundenakte-leise-klein" style={{ color: "#94a3b8", fontSize: 12 }}>
          {stand.gekuendigt
            ? `Gekündigt am ${tag(stand.gekuendigtAm)}${stand.letzteRateNr ? ` · letzte Rate ${stand.letzteRateNr}` : ""}${stand.vertragEndeAm ? ` · Ende ${tag(stand.vertragEndeAm)}` : ""}${stand.art === "laufzeit" && !stand.beendet ? ` · Kulanz nach Zahlung${stand.kulanzRateNr ? ` von Rate ${stand.kulanzRateNr}` : ""}` : stand.art === "kulanz" ? " · aus Kulanz beendet" : ""}${stand.quelle ? ` · Quelle ${stand.quelle}` : ""}`
            : `${stand.paket || "Paket"}${stand.bezahlt ? "" : " · unbezahlt"}${stand.offeneRaten ? ` · ${stand.offeneRaten} offene Rate(n)` : ""}${stand.zurueckgenommenAm ? ` · Kündigung zurückgenommen ${tag(stand.zurueckgenommenAm)}` : ""}`}
        </small>
        {modus === "zu" && (stand.gekuendigt
          ? <button type="button" className="pi-knopf klein" onClick={() => setModus("zurueck")}>Kündigung zurücknehmen</button>
          : <button type="button" className="pi-knopf still klein" onClick={() => { setAusAntrag(null); setAlsLeitung(false); setModus("kuendigen"); }}>Kündigung durchsetzen</button>)}
        {/* ── E-213: DIE URKUNDE ────────────────────────────────────────────
            Justin: „Kündigungsunterlagen, Unterschrift durch den Mitarbeiter."
            Der Knopf öffnet die gespeicherte Ausfertigung — nicht eine frisch
            gerechnete, sonst stimmte die Prüfsumme darunter nicht mehr. Fehlt
            sie (Kündigung von vor dem 23.09.), wird sie beim ersten Öffnen
            nachgeholt und auf den gezeichnet, der sie öffnet. */}
        {stand.gekuendigt && (
          <a className="pi-knopf still klein" href={`/api/fiaon/agent/kunden/${personId}/kuendigung.pdf`} target="_blank" rel="noopener noreferrer">
            Kündigungsbestätigung {stand.urkunde?.da ? "öffnen" : "ausfertigen"}
          </a>
        )}
      </div>
      {/* E-IT-B (08.10.2026): Ein Antrag aus dem Kündigungsformular, der NIE gebucht wurde, zählt nicht als
          wirksame Kündigung (Justin, 08.10.) — hier steht er, damit ihn jemand bucht oder die Leitung entscheidet.
          Worauf gebucht wird, sagt der Server (antragZiel, shared/fiaon-kuendigung-regel.ts): die Bestellung des
          Antrags, sonst ihre Fortsetzung bzw. das eine Paket am Eingangstag — immer zum EINGANGSTAG, nie zu heute.
          Ist das nicht eindeutig (neues Paket nach dem Antrag, mehrere Pakete), bucht oder schließt nur die Leitung. */}
      {stand.antragUngebucht && (() => {
        const au = stand.antragUngebucht;
        const buchen = (leitung: boolean) => {
          setModus("kuendigen"); setAusAntrag(Number(au.id)); setAlsLeitung(leitung);
          setGrund(`Kündigungsantrag vom ${tag(au.am)} (Formular) nachgebucht${au.grund ? `: ${String(au.grund).slice(0, 160)}` : ""}`);
        };
        return (
          <span className="pi-sek-satz warn" style={{ fontSize: 12.5 }}>
            Kündigungsantrag vom {tag(au.am)} (Referenz {au.ref}) liegt vor
            {au.wunschDatum ? ` (gewünscht zum ${tag(au.wunschDatum)})` : ""}, ist aber nicht gebucht.
            {au.grund ? ` Grund laut Antrag: „${au.grund}“.` : ""}
            {" "}{au.satz}
            {au.identitaetOffen && " Achtung: Die Identität ist noch nicht geprüft — der Antrag kam ohne passendes Geburtsdatum (Aufgabe „Kündigung – Identität prüfen“). Gebucht wird erst nach dieser Prüfung oder mit einem Vermerk, wie du sie geprüft hast."}
            {au.buchbar ? (
              <>{` „Jetzt buchen“ bucht ihn zum ${tag(au.am)} (Eingang des Antrags).`}
                {modus === "zu" && <>{" "}<button type="button" className="pi-link" onClick={() => buchen(false)}>Jetzt buchen</button></>}</>
            ) : au.darfLeitung ? (
              modus === "zu" && <>{" "}
                {au.ziel && <button type="button" className="pi-link" onClick={() => buchen(true)}>Als Leitung auf {au.ziel} buchen</button>}
                {au.ziel && " · "}
                <button type="button" className="pi-link" onClick={() => { setModus("schliessen"); setGrund(""); }}>Antrag ohne Kündigung schließen</button></>
            ) : " Bitte die Leitung entscheiden lassen — sie sieht den Antrag in der Kundenzentrale unter „Kündigung nicht gebucht“."}
          </span>
        );
      })()}
      {stand.gekuendigt && stand.urkunde?.da && (
        <span className="pi-fussnote">
          Ausgefertigt von {stand.urkunde.von}{stand.urkunde.rolle ? ` · ${stand.urkunde.rolle}` : ""}
          {stand.urkunde.am ? ` · ${tag(stand.urkunde.am)}` : ""}
          {stand.urkunde.hash ? ` · Prüfsumme ${String(stand.urkunde.hash).slice(0, 12)}…` : ""}
        </span>
      )}
      {modus !== "zu" && (
        <div className="r-kundenakte-box" ref={maskeRef} style={{ display: "grid", gap: 8 }}>
          <input className="pi-eingabe" value={grund} onChange={(e) => setGrund(e.target.value)} maxLength={300} aria-label="Grund (steht im Verlauf)"
                 placeholder={modus === "kuendigen" ? "Was hat der Kunde gesagt? (steht dauerhaft am Kunden)"
                   : modus === "schliessen" ? "Warum ist der Antrag ohne Kündigung erledigt? (steht im Verlauf)"
                   : "Was hat der Kunde gesagt — warum läuft es weiter?"} />
          {modus === "kuendigen" && !!ausAntrag && !!stand.antragUngebucht?.identitaetOffen && (
            <input className="pi-eingabe" value={identVermerk} onChange={(e) => setIdentVermerk(e.target.value)} maxLength={300} aria-label="Wie hast du die Identität geprüft?"
                   placeholder="Wie hast du die Identität geprüft? (z. B. Rückruf unter der bekannten Nummer, Ausweis gesehen — steht im Verlauf)" />
          )}
          {modus === "kuendigen" && (
            <label className="r-kundenakte-haken-zeile" style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, color: "#94a3b8" }}>
              <input type="checkbox" checked={sofort} onChange={(e) => { setSofort(e.target.checked); if (!e.target.checked) setSofortGrund(""); }} />
              {stand.jahresvertrag
                ? "Sofort beenden, offene Raten entfallen — beim Jahresvertrag nur bei Widerruf oder wichtigem Grund (Kulanz gibt es nur nach Zahlung)"
                : "Kulanz: sofort beenden, offene Raten entfallen (sonst bleibt die letzte Rate fällig)"}
            </label>
          )}
          {modus === "kuendigen" && sofort && stand.jahresvertrag && (
            <select className="pi-eingabe" value={sofortGrund} aria-label="Grund für das sofortige Ende" onChange={(e) => setSofortGrund(e.target.value as any)}>
              <option value="">Grund für das sofortige Ende wählen …</option>
              <option value="widerruf">Widerruf</option>
              <option value="wichtiger_grund">Kündigung aus wichtigem Grund</option>
            </select>
          )}
          <div className="pi-reihe" style={{ display: "flex", gap: 8 }}>
            <button type="button" className="pi-knopf klein" disabled={busy || (modus === "kuendigen" && !!ausAntrag && !!stand.antragUngebucht?.identitaetOffen && identVermerk.trim().length < 10)} onClick={() => void senden()}>{busy ? "…" : modus === "kuendigen" ? (ausAntrag ? `Zum ${tag(stand.antragUngebucht?.am)} buchen` : "Jetzt kündigen") : modus === "schliessen" ? "Ohne Kündigung schließen" : "Konto reaktivieren"}</button>
            <button type="button" className="pi-knopf still klein" onClick={() => { setModus("zu"); setGrund(""); setAusAntrag(null); setAlsLeitung(false); setIdentVermerk(""); }}>Abbrechen</button>
          </div>
          <span className="pi-fussnote">{modus === "kuendigen"
            ? (stand.jahresvertrag && !sofort
              ? "Jahresvertrag (Annahme belegt): gebucht zum Laufzeitende — die Raten laufen bis dahin weiter. Der Kunde bekommt die Bestätigung mit Enddatum und das Kulanz-Angebot; zahlt er die offene Rechnung, endet der Vertrag automatisch. Alles steht im Verlauf."
              : "Danach kommen keine Zahlungsmails mehr — nur die Bestätigung. Alles steht im Verlauf.")
            : modus === "schliessen" ? "Der Antrag gilt dann als erledigt, ohne Kündigung — der Vertrag läuft weiter. Steht im Verlauf."
            : "Die Raten kommen zurück, Erinnerungen laufen wieder. Alles steht im Verlauf."}</span>
        </div>
      )}
    </div>
  );
}

function PortalAnsehen({ personId, name, melden }: {
  personId: number; name: string;
  melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const vorname = String(name).trim().split(/\s+/)[0] || "dem Kunden";
  const oeffnen = async () => {
    setBusy(true);
    const r = await api(`/agent/vertrieb/person/${personId}/ansicht`, { method: "POST", body: JSON.stringify({}) });
    setBusy(false);
    if (!r.ok) {
      melden("schlecht", "Ansicht nicht möglich",
        r.json?.error || "Der Server hat abgelehnt. Vielleicht hat dieser Mensch noch keine Bestellung.");
      return;
    }
    window.open("/als-kunde", "_blank", "noopener,noreferrer");
  };
  return (
    <>
      <div className="pi-reihe">
        <button type="button" className="pi-knopf" disabled={busy} onClick={() => void oeffnen()}>
          {busy ? "Öffnet …" : `Portal ansehen als ${vorname}`}
        </button>
      </div>
      <p className="pi-sek-satz leise" style={{ marginTop: 8 }}>
        Öffnet einen neuen Tab mit genau der Ansicht, die {vorname} nach dem Anmelden sieht.
        Nur zum Lesen und auf 30 Minuten begrenzt — es entstehen keine Handlungen in seinem Namen,
        und Anfang und Ende stehen in seinem Verlauf.
      </p>
    </>
  );
}

/** WhatsApp aus der Akte und der persönliche Empfehlungslink (E-214) — in der bisherigen Akte Teil von „Sein Antrag“, im Cockpit unter „Gespräche & Mails“. */
function AntragKontakt({ personId, name, melden, empfehlung = true }: {
  personId: number; name: string; melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void; empfehlung?: boolean;
}) {
  return (
    <>
      <Sek titel="WhatsApp schicken" erklaer="Für jeden Anlass eine freigegebene Vorlage — außerhalb von 24 Stunden lässt WhatsApp nur diese zu.">
        <WhatsAppSenden personId={personId} name={name} melden={melden} />
      </Sek>

      {empfehlung && <Sek titel="Weiterempfehlen" erklaer="Der persönliche Link dieses Menschen. Wer darüber kommt, wird ihm zugeordnet.">
        <EmpfehlungsBlock personId={personId} melden={melden} />
      </Sek>}
    </>
  );
}

function AntragsBlatt({ antrag, name, personId, melden, onFrisch, cockpit = false }: {
  /** E-607: im Cockpit wohnen WhatsApp und Weiterempfehlen unter „Gespräche & Mails“ (AntragKontakt) — hier dann nicht noch einmal. */
  cockpit?: boolean;
  antrag: any | null; name: string; personId: number;
  melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void;
  onFrisch: () => Promise<void>;
}) {
  // Daniel und Florentine, 25.08.2026: Die Angaben sollen WÄHREND des
  // Gesprächs nachtragbar sein. Der Schalter steht oben, damit man ihn nicht
  // sucht — aber die Maske ist zugeklappt, solange niemand sie braucht.
  const [nachtragen, setNachtragen] = useState(false);
  // E-567: die Maske rollt ins Bild, wenn sie aufgeht.
  const nachtragenRef = useRef<HTMLDivElement | null>(null);
  useInsBild(nachtragen, nachtragenRef);
  if (antrag === null) {
    return (
      <Sek titel="Sein Antrag" erklaer="Alles, was dieser Mensch uns beim Antrag selbst geschrieben hat.">
        <p className="pi-sek-satz leise">Zu diesem Kunden liegt kein Antrag vor — es gibt also noch keine Angaben, die er selbst gemacht hat. Sobald er einen Antrag ausfüllt, steht hier alles.</p>
      </Sek>
    );
  }

  const e = (v: number | null | undefined) => (v == null ? null : `${Math.round(v).toLocaleString("de-DE")} €`);
  const A = antrag.arbeit ?? {}, L = antrag.lage ?? {}, W = antrag.wunsch ?? {}, P = antrag.person ?? {};

  // Was bleibt im Monat übrig? Nur rechnen, wenn ein Einkommen dasteht —
  // sonst wäre das Ergebnis eine erfundene Zahl.
  const einnahmen = (A.einkommen ?? 0) + (A.zusatzBetrag ?? 0);
  const abzuege = (L.miete ?? 0) + (L.ausgabenSumme ?? 0);
  const bleibt = A.einkommen ? einnahmen - abzuege : null;

  /** Eine Zeile — fällt weg, wenn nichts dasteht. */
  const Z = ({ was, wert, ton }: { was: string; wert: any; ton?: "gut" | "warn" }) =>
    wert === null || wert === undefined || wert === "" ? null : (
      <div className="pi-ab-zeile"><span>{was}</span><b className={ton ? `ton-${ton}` : ""}>{wert}</b></div>
    );

  const luecken = [
    !A.beschaeftigung && "was er beruflich macht",
    !A.einkommen && "sein Einkommen",
    L.schulden == null && "die Höhe seiner Verpflichtungen",
    !W.wozu && "wofür er den Rahmen braucht",
  ].filter(Boolean) as string[];

  return (
    <>
      {/* ── Das Gesprächsblatt: Zahlen, über die wirklich geredet wird ── */}
      <Sek titel="Seine Lage in Zahlen"
           erklaer={`Das hat ${String(name).split(" ")[0] || "der Kunde"} beim Antrag selbst angegeben. Wer das vor dem Wählen liest, muss im Gespräch nichts zweimal fragen.`}
           kopfRechts={<button type="button" className="pi-link" aria-expanded={nachtragen} onClick={() => setNachtragen((v) => !v)}>
             {nachtragen ? "Schließen" : "Angaben nachtragen"}
           </button>}>
        {nachtragen && (
          <div ref={nachtragenRef}>
            <AngabenNachtragen personId={personId} antrag={antrag} melden={melden}
                               onFertig={async () => { setNachtragen(false); await onFrisch(); }} />
          </div>
        )}
        <div className="pi-ab-zahlen">
          <div className="pi-ab-kachel">
            <small>Einkommen im Monat</small>
            <b>{e(A.einkommen) ?? "nicht angegeben"}</b>
            {A.zusatzEinkommen && A.zusatzBetrag ? <span>zzgl. {e(A.zusatzBetrag)}{A.zusatzQuelle ? ` (${A.zusatzQuelle})` : ""}</span> : null}
            {A.gehaltseingang ? <span>Geldeingang: {A.gehaltseingang}</span> : null}
          </div>
          <div className="pi-ab-kachel">
            <small>Feste Ausgaben</small>
            <b>{e(abzuege || null) ?? "nicht angegeben"}</b>
            {L.miete ? <span>davon Miete {e(L.miete)}</span> : null}
          </div>
          <div className={`pi-ab-kachel${bleibt != null && bleibt < 0 ? " rot" : bleibt != null ? " gut" : ""}`}>
            <small>Bleibt im Monat</small>
            <b>{bleibt != null ? e(bleibt) : "nicht berechenbar"}</b>
            <span>{bleibt != null ? "aus seinen eigenen Angaben gerechnet" : "ohne Einkommensangabe nicht zu rechnen"}</span>
          </div>
        </div>
        <div className="pi-ab-liste">
          <Z was="Offene Verpflichtungen" wert={e(L.schulden)} ton={L.schulden && L.schulden > 10000 ? "warn" : undefined} />
          <Z was="Wohnsituation" wert={L.wohnen} />
          <Z was="Gewünschter Rahmen" wert={e(W.rahmen)} />
          <Z was="Wofür" wert={W.wozu} />
        </div>
        {L.ausgaben?.length > 0 && (
          <div className="pi-ab-liste" style={{ marginTop: 10 }}>
            {L.ausgaben.map(([was, wert]: [string, number]) => <Z key={was} was={was} wert={e(wert)} />)}
          </div>
        )}
      </Sek>

      {/* ── Beruf ── */}
      {(A.beschaeftigung || A.arbeitgeber || A.seit) && (
        <Sek titel="Beruf" erklaer="Woher sein Geld kommt – die Grundlage jeder Ratenvereinbarung.">
          <div className="pi-ab-liste">
            <Z was="Beschäftigung" wert={A.beschaeftigung} />
            <Z was="Arbeitgeber" wert={A.arbeitgeber} />
            <Z was="Dort seit" wert={A.seit} />
          </div>
        </Sek>
      )}

      {/* ── Person ── */}
      <Sek titel="Zur Person" erklaer={`Die Angaben aus dem Antrag. Stimmt etwas nicht mehr, änderst du es unter „${cockpit ? "Stammdaten" : "Daten"}“.`}>
        <div className="pi-ab-liste">
          <Z was="Name laut Antrag" wert={[P.vorname, P.nachname].filter(Boolean).join(" ") || null} />
          <Z was="Geburtsdatum" wert={P.geburtsdatum ? geburtsdatumAnzeige(P.geburtsdatum) : null} />
          {/* Staatsangehörigkeit ist KEIN Hinweis auf die Sprache — siehe den
              Sprachvermerk weiter unten, der von Hand gesetzt wird. */}
          <Z was="Staatsangehörigkeit" wert={P.staatsangehoerigkeit} />
          <Z was="Anschrift" wert={[P.strasse, [P.plz, P.ort].filter(Boolean).join(" ")].filter(Boolean).join(", ") || null} />
          <Z was="Land" wert={P.land} />
          <Z was="E-Mail laut Antrag" wert={antrag.kontakt?.email} />
          <Z was="Telefon laut Antrag" wert={antrag.kontakt?.telefon} />
          <Z was="Bankverbindung" wert={antrag.bank?.iban} />
        </div>
        {P.umgezogen && (
          <p className="pi-sek-satz leise" style={{ marginTop: 10 }}>
            <b className="r-kundenakte-gelb-text" style={{ color: "#fde68a" }}>Kürzlich umgezogen.</b>{" "}
            Vorher: {[P.vorherStrasse, [P.vorherPlz, P.vorherOrt].filter(Boolean).join(" "), P.vorherLand].filter(Boolean).join(", ") || "keine frühere Anschrift hinterlegt"}.
            {" "}Bei einer Bonitätsauskunft ist die alte Anschrift wichtig — dort liegen ältere Einträge.
          </p>
        )}
      </Sek>

      {/* ── Firma, falls es ein Geschäftskunde ist ── */}
      {antrag.firma && (
        <Sek titel="Firma" erklaer="Dieser Antrag läuft auf ein Unternehmen.">
          <div className="pi-ab-liste">
            <Z was="Name" wert={antrag.firma.name} />
            <Z was="Rechtsform" wert={antrag.firma.rechtsform} />
            <Z was="Branche" wert={antrag.firma.branche} />
            <Z was="Gegründet" wert={antrag.firma.gegruendet} />
            <Z was="Steuernummer" wert={antrag.firma.steuernummer} />
            <Z was="Jahresumsatz" wert={e(antrag.firma.umsatz)} />
            <Z was="Mitarbeitende" wert={antrag.firma.mitarbeitende} />
            <Z was="Kosten im Monat" wert={e(antrag.firma.kostenMonat)} />
            <Z was="Ansprechpartner" wert={antrag.firma.ansprechpartner} />
          </div>
        </Sek>
      )}

      {/* ── Antrag und Zustimmungen ── */}
      {/* ── PORTAL ANSEHEN (25.08.2026) ─────────────────────────────────────
          Daniel und Florentine: „Unter Kundenakte → Verwaltung → ‚Portal
          ansehen als Kunde' sollte man direkt in die Ansicht gelangen, die der
          Kunde nach seinem Login sieht. Aktuell wird man lediglich auf die
          FIAON-Homepage weitergeleitet und muss sich erneut einloggen."
          GEPRÜFT: Der Weg selbst war nie kaputt — er ist im Office-Umbau
          hängengeblieben. Der Knopf existierte nur im alten Management-Raum
          (/agent/vertrieb), nicht in dieser Akte. Was die beiden angeklickt
          haben, war ein gewöhnlicher Portal-Link ohne Sitzung — daher die
          Anmeldemaske.
          NACHHER steht er hier. Er holt zuerst eine Nur-Lese-Sitzung vom Server
          und öffnet DANN den Tab; umgekehrt wäre der Tab da, bevor die Sitzung
          steht, und man landet wieder auf der Anmeldung. */}
      {/* E-214: WhatsApp aus der Akte — Florentines „Terminlink für alle, die
          ich nicht erreiche", und der Link zum Weiterempfehlen. */}
      {!cockpit && <AntragKontakt personId={personId} name={name} melden={melden} />}

      <Sek titel="Portal ansehen" erklaer="So sieht der Kunde seinen eigenen Bereich — zum Nachvollziehen, was bei ihm ankommt.">
        <PortalAnsehen personId={personId} name={name} melden={melden} />
        <KuendigungBlock personId={personId} melden={melden} onFrisch={onFrisch} />
      </Sek>

      <Sek titel="Der Antrag selbst" erklaer="Wann er kam, was gewählt wurde und wozu er zugestimmt hat.">
        <div className="pi-ab-liste">
          <Z was="Vorgangsnummer" wert={antrag.ref} />
          <Z was="Gewähltes Paket" wert={antrag.paket} />
          <Z was="Zusatz" wert={W.zusatz} />
          <Z was="Abrechnung" wert={W.abrechnung} />
          <Z was="Eingereicht am" wert={antrag.eingereichtAm ? dtag(antrag.eingereichtAm) : null} />
          <Z was="Abgeschlossen am" wert={antrag.abgeschlossenAm ? dtag(antrag.abgeschlossenAm) : null} />
          <Z was="Profil vervollständigt am" wert={antrag.profilFertigAm ? dtag(antrag.profilFertigAm) : null} />
        </div>
        <div className="pi-ab-haken">
          {/* E-IT-D (08.10.2026, 4a): Der Haken hieß „Bonitätsauskunft“ — er ist die Einwilligung in die Datenübermittlung
              (consent_schufa), keine Bestellung. 272 Kunden ohne Bestellung sahen ihn grün und galten als „beantragt“. */}
          {/* 12.10.2026: über alle Bestellungen + Annahme; Bestandskunden gelten als bestätigt (Justin). */}
          {([["AGB", antrag.zustimmungen?.agb, antrag.zustimmungen?.quelle?.agb], [EINWILLIGUNG_DATENUEBERMITTLUNG, antrag.zustimmungen?.schufa, antrag.zustimmungen?.quelle?.schufa], ["Vertrag", antrag.zustimmungen?.vertrag, antrag.zustimmungen?.quelle?.vertrag]] as [string, boolean | undefined, string | null | undefined][]).map(([w, ja, quelle]) => (
            <span key={w} className={ja ? "ja" : "nein"}
                  title={[w === EINWILLIGUNG_DATENUEBERMITTLUNG ? EINWILLIGUNG_DATENUEBERMITTLUNG_HINWEIS : null,
                    quelle === "annahme" ? "Bestätigt bei der Vertragsannahme im Antrag." : quelle === "bestandskunde" ? "Bestandskunde — gilt als bestätigt (Entscheidung der Geschäftsleitung, 12.10.2026). Aus der Zeit vor der elektronischen Erfassung liegt keine gespeicherte Erklärung vor." : null].filter(Boolean).join(" ") || undefined}>
              {ja ? <Check size={13} strokeWidth={2.5} /> : <X size={13} strokeWidth={2.5} />}{w}
            </span>
          ))}
          {(["agb", "schufa", "vertrag"] as const).some((s) => antrag.zustimmungen?.quelle?.[s] === "bestandskunde") && (
            <span className="pi-ab-bestand">Bestandskunde — gilt als bestätigt</span>
          )}
        </div>
      </Sek>

      {luecken.length > 0 && (
        <p className="pi-sek-satz leise">
          Nicht angegeben hat er {luecken.length === 1 ? luecken[0] : luecken.slice(0, -1).join(", ") + " und " + luecken[luecken.length - 1]}.
          {" "}Frag im Gespräch danach und trag es {cockpit ? "oben mit „Angaben nachtragen“ ein" : "unter „Daten“ nach"} — beim nächsten Anruf steht es hier, und der Mensch muss es nicht wieder erzählen.
        </p>
      )}
    </>
  );
}

function AktivitaetsZeit({ akt, fehler }: { akt: { ereignisse: any[] } | null; fehler: string | null }) {
  const [filter, setFilter] = useState("alle");
  const liste = useMemo(() => {
    const e = akt?.ereignisse ?? [];
    return filter === "alle" ? e : e.filter((x) => x.kat === filter || (filter === "klick" && x.kat === "system"));
  }, [akt, filter]);
  const tage = useMemo(() => {
    const m = new Map<string, any[]>();
    for (const e of liste) {
      const tag = new Date(e.am).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
      if (!m.has(tag)) m.set(tag, []);
      m.get(tag)!.push(e);
    }
    return Array.from(m.entries());
  }, [liste]);
  if (fehler) return <div className="pi-block"><p className="warn">{fehler}</p></div>;
  if (!akt) return <div className="pi-block"><p className="leise">Lade die Zeitleiste …</p></div>;
  return (
    <div className="pi-block" style={{ gap: 12 }}>
      <div className="pi-reihe">
        {AKT_FILTER.map((f) => (
          <button key={f.key} type="button" className={`pi-chip-akt${filter === f.key ? " an" : ""}`} onClick={() => setFilter(f.key)}>{f.label}</button>
        ))}
      </div>
      {tage.length === 0 && <p className="leise">Für diese Auswahl ist noch nichts festgehalten.</p>}
      {tage.map(([tag, eintraege]) => (
        <div key={tag} className="pi-zeit-tag">
          <b>{tag}</b>
          <ol className="pi-zeit">
            {eintraege.map((e: any, i: number) => (
              <li key={`${e.am}-${i}`} className={`kat-${e.kat}`}>
                <span className="uhr">{new Date(e.am).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" })}</span>
                <span className="punkt" aria-hidden="true" />
                <span className="text">
                  <b>{e.titel}</b>
                  {e.detail && <small>{e.detail}</small>}
                  {e.roh && <em>{e.roh}</em>}
                </span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

// ── Vertragslücke: fehlende Felder + Zustimmungs-Link (POST …/zustimmungs-link) ──
// E-049 Nr. 2 (Justin, Screenshot „Verwendungszweck“): VORHER stand die Liste
// DOPPELT — „Für den Vertrag fehlen noch: …“ und direkt darunter fast derselbe
// Text als Erklärung („… kannst du am Telefon aufnehmen — über Kunde
// bearbeiten“). NACHHER: EINE Fehlt-Liste; jeder Eintrag, den „Kunde
// bearbeiten“ kennt, ist selbst der klickbare „jetzt nachtragen“-Sprung
// (öffnet den Daten-Reiter mit Fokus auf dem Feld — dieselbe Mechanik wie
// E-047 Nr. 4). Antragsfelder ohne Formularfeld bleiben stille Chips,
// Zustimmungen behalten den Kunden-Link (nur der Kunde darf zustimmen).
/** Feldname (Server-Klartext) → Feld in „Kunde bearbeiten“. */
const LUECKE_SPRUNG: Record<string, string> = {
  "Vorname": "firstName", "Nachname": "lastName", "Geburtsdatum": "birthdate",
  "Telefonnummer": "phone", "Straße": "street", "PLZ": "zip", "Ort": "city",
  "E-Mail-Adresse": "email",
};
function VertragsLuecke({ k, melden, onNachtragen }: {
  k: Kunde;
  melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void;
  /** Springt in „Kunde bearbeiten“ (Daten-Reiter) mit Fokus auf dem Feld. */
  onNachtragen?: (feldKey: string) => void;
}) {
  const [laeuft, setLaeuft] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  if (!k.fehlendeFelder) return null;
  const zustimmungen = (k.zustimmungFehlt || "").split(", ").filter(Boolean);
  const sachangaben = k.fehlendeFelder.split(", ").filter((f) => f.trim() && !zustimmungen.includes(f.trim()));
  // ── E-184 (Team-Feedback 3): den Link direkt senden — per E-Mail oder WhatsApp ──
  const linkSenden = async (weg: "mail" | "whatsapp") => {
    setLaeuft(true);
    const r = await api(`/agent/crm/kunden/${k.personId}/zustimmungs-link`, { method: "POST", body: JSON.stringify({ weg }) });
    setLaeuft(false);
    if (!r.ok) { melden("schlecht", "Nicht möglich", r.json?.error || "Bitte erneut versuchen."); return; }
    setLink(r.json.link ?? null);
    if (weg === "mail") melden(r.json.gesendet ? "gut" : "schlecht", r.json.gesendet ? "Link verschickt" : "Mail nicht zugestellt", r.json.meldung);
  };
  const waNummer = (k.telefonWaehlbar || "").replace(/[^\d]/g, "");
  const perWhatsApp = async () => {
    if (!waNummer) { melden("schlecht", "Keine Nummer", "Ohne Telefonnummer gibt es keinen WhatsApp-Chat. Trag sie unter „Daten“ nach."); return; }
    // Der Link entsteht NUR auf dem Server, auf Klick, mit Vermerk — er liegt
    // nie vorab in der Kartenantwort (30 Tage gültig, ohne Anmeldung).
    // Das Fenster geht SYNCHRON auf (sonst blockt es der Browser), die Adresse
    // kommt nach der Antwort hinein.
    const fenster = window.open("", "_blank", "noopener,noreferrer");
    setLaeuft(true);
    const r = await api(`/agent/crm/kunden/${k.personId}/zustimmungs-link`, { method: "POST", body: JSON.stringify({ weg: "whatsapp" }) });
    setLaeuft(false);
    const url: string | null = r.ok ? (r.json.link ?? null) : null;
    if (!url) { fenster?.close(); melden("schlecht", "Nicht möglich", r.json?.error || "Bitte erneut versuchen."); return; }
    setLink(url);
    const name = String(k.name || "").trim();
    const paket = (k.buchungen || []).find((b) => b.art === "paket")?.bezeichnung || k.produkt || "";
    const text = [
      `Guten Tag${name ? ` ${name}` : ""},`,
      "",
      `für Ihren Vertrag${paket ? ` (${paket})` : ""} fehlt noch Ihre Bestätigung zu: ${zustimmungen.join(", ")}.`,
      "",
      `Bitte hier bestätigen — das dauert zwei Klicks: ${url}`,
      "",
      "Freundliche Grüße",
      k.betreuer ? `${k.betreuer}, FIAON` : "FIAON",
    ].join("\n");
    const ziel = `https://wa.me/${waNummer}?text=${encodeURIComponent(text)}`;
    if (fenster) fenster.location.href = ziel; else window.open(ziel, "_blank", "noopener,noreferrer");
    melden("info", "WhatsApp geöffnet", "Die Nachricht mit dem Link steht fertig im Chat — abschicken musst du sie selbst.");
  };
  return (
    <span className="pi-stapel breit">
      <span className="pi-luecke">Für den Vertrag fehlt noch:</span>
      <span className="pi-luecke-liste">
        {sachangaben.map((name) => (LUECKE_SPRUNG[name] && onNachtragen ? (
          <button key={name} type="button" className="pi-luecke-chip" title="Öffnet „Kunde bearbeiten“ mit dem Feld im Fokus."
                  onClick={() => onNachtragen(LUECKE_SPRUNG[name])}>
            {name} – jetzt nachtragen
          </button>
        ) : (
          <span key={name} className="pi-luecke-chip still" title="Steht im Antrag – nimmt der Kunde dort auf, oder du gehst den Antrag mit ihm am Telefon durch.">{name}</span>
        )))}
        {zustimmungen.map((name) => (
          <span key={name} className="pi-luecke-chip still" title="Zustimmungen darf nur der Kunde selbst geben — der Link unten führt ihn hin.">{name} · nur der Kunde</span>
        ))}
      </span>
      {zustimmungen.length > 0 && (
        <>
          <span style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" className="pi-link" onClick={() => void linkSenden("mail")} disabled={laeuft} title="Zustimmungen darf nur der Kunde selbst geben — die Mail führt ihn hin (Link 30 Tage gültig).">
              {laeuft ? "Sende …" : "Zustimmungs-Link per E-Mail senden"}
            </button>
            <button type="button" className="pi-link" onClick={() => void perWhatsApp()} disabled={laeuft || !waNummer} title={waNummer ? "Öffnet WhatsApp mit dem fertigen Text samt Link." : "Keine Telefonnummer — unter „Daten“ nachtragen."}>
              Per WhatsApp
            </button>
          </span>
          {link && <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="pi-luecke-link" aria-label="Zustimmungs-Link zum Kopieren" />}
        </>
      )}
    </span>
  );
}

// ── Nummer ohne Land — Vorwahl ergänzen (POST …/nummer-land) ──────────────
function NummerLandNachtragen({ k, onFertig }: { k: Kunde; onFertig: (neu: Kunde) => void }) {
  const vorschlag = k.landVorschlag?.land ?? "";
  const [land, setLand] = useState(vorschlag);
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState<string | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const VORWAHL: Record<string, string> = { DE: "+49", AT: "+43", CH: "+41", IT: "+39", RO: "+40", SK: "+421" };
  const roh = String(k.nummerRoh ?? k.telefon ?? "").replace(/[\s()/.\-]/g, "");
  const wird = land && VORWAHL[land] && roh.startsWith("0") ? `${VORWAHL[land]}${roh.replace(/^0+/, "")}` : null;
  const speichern = async () => {
    setLaeuft(true); setFehler(null);
    const r = await api(`/agent/crm/kunden/${k.personId}/nummer-land`, { method: "POST", body: JSON.stringify({ land }) });
    setLaeuft(false);
    if (r.ok) {
      setMeldung(r.json.meldung);
      const n = await api(`/agent/crm/kunden/${k.personId}`);
      if (n.ok && n.json?.kunde) onFertig(n.json.kunde);
    } else setFehler(r.json?.error || "Das hat nicht geklappt.");
  };
  if (meldung) return <span className="pi-marke gut" style={{ padding: "10px 14px" }}>{meldung}</span>;
  return (
    <span className="pi-nummer-land">
      <b>{k.telefon}</b>
      <small>Ländervorwahl fehlt — nicht anrufbar. Woher kommt der Kunde?</small>
      <span className="pi-reihe">
        <select className="pi-eingabe" style={{ minHeight: 36, flex: 1 }} value={land} onChange={(e) => { setLand(e.target.value); setFehler(null); }} aria-label="Land des Kunden">
          <option value="">— Land wählen —</option>
          {Object.entries(LAND_NAME).map(([c, n]) => <option key={c} value={c}>{n}</option>)}
        </select>
        <button type="button" className="pi-knopf klein" onClick={() => void speichern()} disabled={!land || laeuft}>{laeuft ? "…" : "Speichern"}</button>
      </span>
      {wird && <span className="vorschau">{k.nummerRoh ?? k.telefon} + {land} → <b>{wird}</b></span>}
      {vorschlag && <small className="grau">Vorschlag {vorschlag} ({k.landVorschlag?.grund}) — bitte prüfen, nicht raten.</small>}
      {!vorschlag && k.landVorschlag?.grund && <small className="grau">Kein Vorschlag: {k.landVorschlag.grund}.</small>}
      {fehler && <small className="rot">{fehler}</small>}
    </span>
  );
}

// ── Versandzentrum (GET/POST /agent/versand/:personId[/:art]) ─────────────
function Versandzentrum({ personId, frisch = 0 }: { personId: number; /** E-607: hochzählen = neu laden, ohne neu zu bauen. */ frisch?: number }) {
  const fragen = useFragen();
  const { zeige } = useToast();
  // E-567: im neuen Office meldet auch das Versandzentrum über die Meldung im Bild (im Chefbüro wie bisher der Toast).
  const meldenOn = useMeldung();
  const [daten, setDaten] = useState<any>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [meldung, setMeldung] = useState<string | null>(null);
  const laden = useCallback(async () => {
    const r = await api(`/agent/versand/${personId}`);
    setDaten(r.ok ? r.json : { fehler: r.json?.error || "Nicht ladbar." });
  }, [personId]);
  useEffect(() => { void laden(); }, [laden, frisch]);
  const senden = async (art: string, titel: string) => {
    if (!(await fragen({ titel: `„${titel}“ jetzt erneut an den Kunden schicken?`, ja: "Senden" }))) return;
    setBusy(art);
    const r = await api(`/agent/versand/${personId}/${art}`, { method: "POST", body: JSON.stringify({}) });
    setBusy(null);
    if (r.json?.knoepfe) setDaten((d: any) => ({ ...d, knoepfe: r.json.knoepfe, historie: r.json.historie }));
    const text = r.json?.meldung || r.json?.error || "Bitte erneut versuchen.";
    setMeldung(`${r.ok ? "Verschickt" : "Nicht verschickt"} – ${text}`);
    if (istNeuesOffice()) meldenOn(`${r.ok ? "Verschickt" : "Nicht verschickt"} – ${text}`, r.ok ? "gut" : "fehler");
    else zeige(r.ok ? "erfolg" : "info", r.ok ? "Verschickt" : "Nicht verschickt", text);
  };
  if (!daten) return <p className="leise">Lade …</p>;
  if (daten.fehler) return <p className="leise">{daten.fehler}</p>;
  return (
    <>
      {meldung && <p className="leise r-kundenakte-ort-meldung" role="status" style={{ color: "#dbeafe" }}>{meldung}</p>}
      <div className="pi-versand">
        {(daten.knoepfe || []).map((x: any) => (
          <button key={x.art} type="button" className="pi-knopf still klein" onClick={() => void senden(x.art, x.titel)} disabled={!x.erlaubt || busy === x.art} title={x.erlaubt ? x.zweck : (x.grund || "")}>
            {busy === x.art ? "…" : x.titel}{x.heute > 0 && <em style={{ fontStyle: "normal", opacity: .6 }}>{x.heute}/3</em>}
          </button>
        ))}
      </div>
      {(daten.knoepfe || []).some((x: any) => !x.erlaubt) && (
        <ul className="pi-versand-grund">{(daten.knoepfe || []).filter((x: any) => !x.erlaubt).map((x: any) => <li key={x.art}>{x.titel}: {x.grund}</li>)}</ul>
      )}
      <div className="pi-block-kopf"><b>Versandhistorie</b></div>
      {(daten.historie || []).length === 0 ? <p className="leise">Für diesen Kunden ist noch keine Mail protokolliert.</p> : (
        <div className="pi-historie">
          {(daten.historie || []).slice(0, 12).map((h: any) => (
            <div key={h.id}>
              <b>{h.titel}</b>
              <span className={h.status === "versandt" ? "ok" : "nein"}>{h.status === "versandt" ? "versandt" : h.status === "uebersprungen" ? "übersprungen" : "fehlgeschlagen"}</span>
              <span>{new Date(h.am).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })} · {h.ausgeloestVon}</span>
              {h.grund && <small>{h.grund}</small>}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

// ── Kunde bearbeiten (POST /agent/customers/:ref/stammdaten) ──────────────
// E-047 Nr. 4: VORHER fehlten E-Mail und Geburtsdatum im Formular („Kunde
// bearbeiten muss ALLE Felder haben“); der Server verarbeitet birthdate jetzt
// (updateCustomerContact). `fokus` springt direkt ins fehlende Feld.
//
// ── E-IT-G (08.10.2026), Punkt (14) ─────────────────────────────────────────
// 1) Das Geburtsdatum ist das gemeinsame Bauteil (TT · MM · JJJJ, „63“ → 1963,
//    Gegenlesen „17. November 1963 · 62 Jahre“), nicht mehr type=date (aus
//    1-7-1-1-6-3 wurde dort der 17.11.0063, und der Kalender verlangte 60 bis
//    80 Jahre Zurückblättern). Unter 18 oder ab 95: Rückfrage „stimmt das?“,
//    nach „Stimmt so“ darf gespeichert werden.
// 2) GESCHICKT WIRD NUR, WAS SICH GEÄNDERT HAT. Vorher gingen bei jedem
//    Speichern alle Felder mit: eine leere E-Mail ließ den Server mit „E-Mail-
//    Format ungültig“ abbrechen (340 Akten, die Route meldete trotzdem
//    „Gespeichert“), die Telefon-Anzeigeform wurde zu +49 umgeschrieben und
//    mehrteilige Nachnamen am letzten Leerzeichen neu geteilt.
// 3) Ein halb geleertes Geburtsdatum löscht nichts — Speichern sagt, was fehlt.
//    Entfernen kann nur die Leitung (eigener Knopf, Server prüft die Rolle).
function KundeBearbeiten({ k, melden, onFertig, fokus, onProdukt, neu = false }: { k: Kunde; melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void; onFertig: () => Promise<void>; fokus?: string | null; onProdukt?: () => void; neu?: boolean }) {
  const [anfang] = useState(() => ({
    firstName: (k.name || "").split(" ").slice(0, -1).join(" ") || k.name || "", lastName: (k.name || "").split(" ").slice(-1).join(""),
    email: k.email || "", phone: k.telefon || "",
    street: k.stammdaten?.strasse || "", zip: k.stammdaten?.plz || "", city: k.stammdaten?.ort || "",
  }));
  const [f, setF] = useState(anfang);
  const geb = useGeburtsdatum(k.stammdaten?.geburtsdatum ?? null, "akte");
  const [geburtFehler, setGeburtFehler] = useState(false);
  const [entfernen, setEntfernen] = useState(false);
  const [leitung, setLeitung] = useState(false);
  useEffect(() => { let an = true; void leitungsRechte().then((r) => { if (an) setLeitung(r.darf); }); return () => { an = false; }; }, []);
  const [busy, setBusy] = useState(false);
  const felderRef = useRef<Record<string, HTMLInputElement | null>>({});
  useEffect(() => {
    if (!fokus) return;
    const el = felderRef.current[fokus];
    if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.focus(); }
  }, [fokus]);
  const ref = k.zahlung?.ref || k.buchungen?.[0]?.ref || null;
  const geaenderteFelder = (Object.keys(f) as (keyof typeof f)[]).filter((key) => f[key].trim() !== anfang[key].trim());
  const speichern = async () => {
    // Justin 24.08.: VORHER endete der Weg hier mit einer roten Meldung —
    // NACHHER führt der Hinweis über dem Formular direkt zum Produkt-Anlegen;
    // diese Meldung ist nur noch der Rückfall, falls jemand doch hier landet.
    if (!ref) { melden("schlecht", "Keine Bestellung", "Leg oben mit einem Klick ein Produkt an – daran hängen die Stammdaten."); onProdukt?.(); return; }
    const body: Record<string, unknown> = {};
    for (const key of geaenderteFelder) body[key] = f[key];
    if (entfernen) body.birthdateEntfernen = true;
    // Gegenprüfung 08.10.: Ein UNVERÄNDERTES Altdatum (z. B. unter 18 oder ab 95) blockiert das Speichern anderer Felder nicht.
    else if (!geb.leer && (geb.erg.iso !== geb.startIso || !geb.erg.iso)) {
      if (!geb.iso) { setGeburtFehler(true); melden("schlecht", "Geburtsdatum prüfen", geb.sperrGrund || "Bitte Tag, Monat und Jahr eintragen."); return; }
      if (geb.geaendert) { body.birthdate = geb.iso; if (geb.bestaetigtMitsenden) body.geburtBestaetigt = true; }
    }
    if (Object.keys(body).length === 0) { melden("info", "Nichts geändert", "Es gibt keine Änderung zum Speichern."); return; }
    setBusy(true);
    const r = await api(`/agent/customers/${encodeURIComponent(ref)}/stammdaten`, { method: "POST", body: JSON.stringify(body) });
    setBusy(false);
    if (!r.ok) { if (r.json?.rueckfrage) setGeburtFehler(true); melden("schlecht", "Nicht gespeichert", r.json?.error || "Bitte erneut versuchen."); return; }
    const n = Array.isArray(r.json?.geaendert) ? r.json.geaendert.length : 0;
    melden("gut", "Gespeichert", n ? `${n === 1 ? "Eine Änderung steht" : `${n} Änderungen stehen`} mit altem und neuem Wert in der Akte.` : "Die Akte war schon auf diesem Stand.");
    await onFertig();
  };
  const feld = (key: keyof typeof f, label: string, breit = false, typ = "text") => (
    <label className={breit ? "breit" : ""}>{label}<input ref={(el) => { felderRef.current[key] = el; }} type={typ} className="pi-eingabe" value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} /></label>
  );
  return (
    <div className="r-kundenakte-box r-kundenakte-bearbeiten" style={{ display: "grid", gap: 10 }}>
      <span className="r-kundenakte-box-titel">Kunde bearbeiten</span>
      <div className="pi-form">
        {feld("firstName", "Vorname")}{feld("lastName", "Nachname")}
        {feld("email", "E-Mail", true, "email")}
        {feld("phone", "Telefon", true)}{feld("street", "Straße", true)}
        {feld("zip", "PLZ")}{feld("city", "Ort")}
        <div className="breit pi-geburt-gruppe">
          <span>Geburtsdatum</span>
          {entfernen ? (
            <span className="pi-geburt-weg">Wird beim Speichern entfernt. <button type="button" className="pi-link" onClick={() => setEntfernen(false)}>Doch behalten</button></span>
          ) : (
            <GeburtsdatumFeld
              teile={geb.teile} onTeile={(t) => { geb.setTeile(t); setGeburtFehler(false); }} kontext="akte" ergebnis={geb.erg}
              bestaetigt={geb.bestaetigt} onBestaetigen={geb.bestaetigen} variante="office" zeigeFehler={geburtFehler}
              zeilenFarben={neu ? { gut: "#6e6e73", warn: "#1d1d1f" } : undefined}
              feldRef={(el) => { felderRef.current.birthdate = el; }} onEnter={() => void speichern()}
              zusatz={leitung && geb.startIso ? <button type="button" className="pi-link" onClick={() => setEntfernen(true)}>Geburtsdatum entfernen</button> : null}
            />
          )}
        </div>
      </div>
      <div className="pi-reihe">
        <button type="button" className="pi-knopf klein" onClick={() => void speichern()} disabled={busy || !ref} title={ref ? undefined : "Erst ein Produkt anlegen – daran hängen die Stammdaten."}>{busy ? "Speichert …" : "Speichern"}</button>
        {!ref && onProdukt && <button type="button" className="pi-knopf klein still" onClick={onProdukt}>Produkt hinzufügen</button>}
        <span className="pi-luecke">Gespeichert wird nur, was du änderst. Das Land ändert die Vertriebsleitung.</span>
      </div>
    </div>
  );
}

// ── Geburtsdatum weicht ab (E-IT-G, 08.10.2026) ───────────────────────────────
// Person und Bestellungen tragen verschiedene Geburtsdaten (gemessen 07.10.:
// 15 Menschen, z. B. 15.11.2025 an der Person, 19.01.1947 an der Bestellung).
// KEINE automatische Korrektur — der Mitarbeiter wählt laut Ausweis; der Klick
// schreibt den Wert über denselben Stammdaten-Weg an Person UND alle
// Bestellungen (ein Verlaufseintrag). Steht nur in der Akte, nie in Listen.
type GeburtAbweichung = { werte: { iso: string; anzeige: string; quellen: string[]; fremderName?: boolean }[] };
function GeburtAbweichungHinweis({ k, abw, melden, onFertig }: { k: Kunde; abw: GeburtAbweichung; melden: (art: "gut" | "schlecht" | "info", titel: string, text?: string) => void; onFertig: () => Promise<void> }) {
  const [busy, setBusy] = useState<string | null>(null);
  // E-567: die Rückfrage (unter 18 / ab 95) kommt als Office-Dialog — VORHER window.confirm.
  const [frage, setFrage] = useState<{ iso: string; meldung: string } | null>(null);
  const ref = k.zahlung?.ref || k.buchungen?.[0]?.ref || null;
  if (!ref || abw.werte.length < 2) return null;
  const nehmen = async (iso: string, bestaetigt = false) => {
    // Gegenprüfung 08.10.: Die Rückfrage (unter 18 / ab 95) gilt auch hier — „Stimmt so“ erst nach ausdrücklicher Bestätigung.
    const e = geburtsdatumLesen(iso, "akte");
    if (e.stand === "pruefen" && !bestaetigt) { setFrage({ iso, meldung: e.meldung }); return; }
    setFrage(null);
    setBusy(iso);
    const r = await api(`/agent/customers/${encodeURIComponent(ref)}/stammdaten`, { method: "POST", body: JSON.stringify({ birthdate: iso, ...(e.stand === "pruefen" ? { geburtBestaetigt: true } : {}) }) });
    setBusy(null);
    if (!r.ok) { melden("schlecht", "Nicht übernommen", r.json?.error || "Bitte erneut versuchen."); return; }
    melden("gut", "Geburtsdatum vereinheitlicht", `${geburtsdatumAnzeige(iso)} steht jetzt an Person und allen Bestellungen.`);
    await onFertig();
  };
  return (
    <div className="pi-sackgasse" data-geburt-abweichung>
      <span><b>Geburtsdatum weicht ab</b>{abw.werte.map((w) => `${w.anzeige} (${w.quellen.join(", ")})`).join(" · ")} — bitte laut Ausweis prüfen und das richtige übernehmen.
        {/* Gegenprüfung 08.10.: verschiedene Namen an einer Person → erst klären, nicht blind vereinheitlichen. */}
        {abw.werte.some((w) => w.fremderName) && <><br /><b data-geburt-fremder-name>{GEBURT_TEXTE.fremderName}</b></>}</span>
      <span className="pi-reihe" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {abw.werte.map((w) => (
          <button key={w.iso} type="button" className="pi-knopf klein" disabled={!!busy} onClick={() => void nehmen(w.iso)}>
            {busy === w.iso ? "Übernimmt …" : `${geburtsdatumMitAlter(w.iso)} übernehmen`}
          </button>
        ))}
      </span>
      <FrageDialog offen={!!frage} titel="Geburtsdatum wirklich übernehmen?" text={frage?.meldung}
        folge={frage ? `${geburtsdatumAnzeige(frage.iso)} steht danach an der Person und an allen Bestellungen.` : undefined}
        ja="Ja, übernehmen" laeuft={!!busy} onJa={() => { if (frage) void nehmen(frage.iso, true); }} onNein={() => setFrage(null)} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// DIE PERSÖNLICHE FIAON-PIN AM TELEFON PRÜFEN (05.10.2026, E-282)
//
// Justin: „… einen 4-stelligen persönlichen Code … mit der wir ihn
// verifizieren können." Bis heute erkannte das Team einen Anrufer nur an der
// Rufnummer — und die lässt sich fälschen.
//
// Im Kopf der Akte steht eine ruhige Kennung („PIN festgelegt“ / „Keine PIN“)
// und daneben der Knopf „PIN prüfen“. Er öffnet unter dem Kopf ein Feld für
// vier Ziffern; „Prüfen“ fragt POST /agent/crm/kunden/:personId/pin-pruefen
// (fiaon-agent-kunden.ts). Die Antwort ist nur ein Ergebnis — „PIN stimmt“,
// „stimmt nicht, noch n Versuche“, „gesperrt bis“, „keine PIN“ —, nie die
// PIN. Das Feld ist danach leer; jede Prüfung steht mit Namen im Verlauf.
//
// Der Kopf ist fest (sticky): Das Feld bleibt beim Scrollen in Reichweite —
// wer telefoniert, wechselt nicht die Stelle (AGENTS.md).
// Die PIN ist KEINE Karten-PIN; der Satz am Feld sagt es dem Mitarbeiter.
// ══════════════════════════════════════════════════════════════════════════
type PinStand = { gesetzt: boolean; gesperrtBis: string | null; unbestaetigt?: boolean };

/** Uhrzeit in Berliner Zeit („14:35“) — als Text, nie als Zahl (Zeit-Falle). */
function pinUhr(iso: string | null | undefined): string {
  if (!iso) return "?";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "?";
  return new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }).format(d);
}

/** Der PIN-Stand der Person (GET …/pin-stand). null = lädt, "fehler" = nicht lesbar (dann keine Kennung, nie eine falsche). */
function usePinStand(personId: number): [PinStand | null | "fehler", (s: PinStand) => void] {
  const [stand, setStand] = useState<PinStand | null | "fehler">(null);
  useEffect(() => {
    let an = true;
    api(`/agent/crm/kunden/${personId}/pin-stand`)
      .then((r: any) => {
        if (!an) return;
        if (r.ok) setStand({ gesetzt: r.json?.gesetzt === true, gesperrtBis: r.json?.gesperrtBis ?? null, unbestaetigt: r.json?.unbestaetigt === true });
        else { console.error(`[AKTE] PIN-Stand Person ${personId}: HTTP ${r.status}`, r.json?.error ?? ""); setStand("fehler"); }
      })
      .catch((e: unknown) => { console.error(`[AKTE] PIN-Stand Person ${personId}:`, e); if (an) setStand("fehler"); });
    return () => { an = false; };
  }, [personId]);
  return [stand, (s: PinStand) => setStand(s)];
}

function PinKennung({ stand, offen, onKlick, nur }: { stand: PinStand | null | "fehler"; offen: boolean; onKlick: () => void; /** E-607: im Cockpit stehen Kennung und Knopf an zwei Stellen. */ nur?: "marke" | "knopf" }) {
  const bekannt = stand !== null && stand !== "fehler";
  const gesperrt = bekannt && !!stand.gesperrtBis && new Date(stand.gesperrtBis).getTime() > Date.now();
  return (
    <>
      {bekannt && nur !== "knopf" && (
        <span className={`pi-marke${gesperrt ? " dringend" : stand.gesetzt ? "" : " still"}`} data-fiaon="pin-kennung"
              title={stand.gesetzt ? "Der Kunde hat eine persönliche FIAON-PIN festgelegt." : "Der Kunde hat noch keine persönliche FIAON-PIN festgelegt."}>
          {gesperrt ? `PIN gesperrt bis ${pinUhr(stand.gesperrtBis)}` : stand.gesetzt ? "PIN festgelegt" : stand.unbestaetigt ? "PIN gilt ab 1. Zahlung" : "Keine PIN"}
        </span>
      )}
      {nur !== "marke" && <button type="button" className={`pi-marke r-kundenakte-pin-knopf${offen ? " an" : ""}`} onClick={onKlick} aria-expanded={offen} data-fiaon="pin-pruefen-knopf"
              title="Persönliche FIAON-PIN des Kunden am Telefon prüfen"
              style={{ border: "1px solid rgba(96,165,250,.45)", cursor: "pointer", background: offen ? "rgba(37,99,235,.32)" : undefined }}>
        PIN prüfen
      </button>}
    </>
  );
}

function PinPruefen({ personId, name, stand, onStand, onZu }: {
  personId: number; name: string; stand: PinStand | null | "fehler"; onStand: (s: PinStand) => void; onZu: () => void;
}) {
  const [pin, setPin] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [ergebnis, setErgebnis] = useState<{ art: "stimmt" | "falsch" | "gesperrt" | "keine"; text: string } | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const feld = useRef<HTMLInputElement | null>(null);
  const keinePinBekannt = stand !== null && stand !== "fehler" && !stand.gesetzt;
  const pinUnbestaetigt = stand !== null && stand !== "fehler" && !!stand.unbestaetigt;

  const pruefen = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (pin.length !== 4 || laeuft) return;
    const eingabe = pin;
    // Das Feld ist sofort leer — die Ziffern bleiben nicht auf dem Bildschirm stehen, während der Kunde zuhört.
    setPin(""); setLaeuft(true); setFehler(null); setErgebnis(null);
    try {
      const r = await api(`/agent/crm/kunden/${personId}/pin-pruefen`, { method: "POST", body: JSON.stringify({ pin: eingabe }) });
      setLaeuft(false);
      if (r.ok) {
        const j = r.json || {};
        if (j.keinePin) {
          setErgebnis({ art: "keine", text: j.unbestaetigt ? "PIN gilt erst ab der ersten Zahlung" : "Keine PIN festgelegt" });
          onStand({ gesetzt: false, gesperrtBis: null, unbestaetigt: !!j.unbestaetigt });
        }
        else if (j.gesperrt) { setErgebnis({ art: "gesperrt", text: `Gesperrt bis ${pinUhr(j.gesperrtBis)}` }); onStand({ gesetzt: true, gesperrtBis: j.gesperrtBis ?? null }); }
        else if (j.stimmt) { setErgebnis({ art: "stimmt", text: "PIN stimmt" }); onStand({ gesetzt: true, gesperrtBis: null }); }
        else {
          const n = Number(j.restVersuche);
          setErgebnis({ art: "falsch", text: Number.isFinite(n) ? `PIN stimmt nicht – noch ${n} ${n === 1 ? "Versuch" : "Versuche"}` : "PIN stimmt nicht" });
          onStand({ gesetzt: true, gesperrtBis: null });
        }
      } else {
        setFehler(r.json?.error || `Die PIN wurde nicht geprüft (HTTP ${r.status}).`);
      }
    } catch (err) {
      console.error("[AKTE] PIN-Prüfung:", err);
      setLaeuft(false);
      setFehler("Keine Verbindung — die PIN wurde nicht geprüft. Bitte gleich noch einmal.");
    }
    feld.current?.focus();
  };

  const pille = ergebnis?.art === "stimmt" ? " gut" : ergebnis?.art === "gesperrt" ? " dringend" : ergebnis?.art === "falsch" ? " warn" : " still";
  return (
    <form onSubmit={pruefen} data-fiaon="pin-pruefen" aria-label={`PIN von ${name} prüfen`} className="r-kundenakte-pin"
          style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: "10px 20px 12px", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
      <label htmlFor={`pin-pruefen-${personId}`} className="r-kundenakte-pin-satz" style={{ flex: "1 1 100%", fontSize: 12.5, lineHeight: 1.45, color: "#9ca3af" }}>
        {keinePinBekannt && pinUnbestaetigt
          ? <>{name} hat eine PIN festgelegt — sie gilt aber erst ab der ersten Zahlung (erst die Überweisung mit Namensabgleich belegt, dass der Antrag wirklich von ihm stammt). Bis dahin den Kunden anders erkennen.</>
          : keinePinBekannt
          ? <>Für {name} ist noch keine persönliche FIAON-PIN festgelegt. Der Kunde legt sie im neuen Antrag fest oder in seinem Bereich unter „Mehr → Persönliche PIN“.</>
          : <>Lass dir die vier Ziffern der persönlichen FIAON-PIN nennen. <b className="r-kundenakte-hell" style={{ color: "#e5e7eb", fontWeight: 500 }}>Nie nach der PIN einer Bankkarte fragen</b> — die vergibt allein die Bank.</>}
      </label>
      <input
        ref={feld}
        id={`pin-pruefen-${personId}`}
        className="pi-eingabe r-kundenakte-pin-feld"
        type="password"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        spellCheck={false}
        data-1p-ignore="true"
        data-lpignore="true"
        placeholder="••••"
        aria-label={`Persönliche FIAON-PIN von ${name}, vier Ziffern`}
        value={pin}
        onChange={(e) => { setPin(e.target.value.replace(/\D/g, "").slice(0, 4)); if (fehler) setFehler(null); }}
        disabled={laeuft}
        autoFocus
        style={{ flex: "0 0 auto", width: 128, fontSize: 16, letterSpacing: ".45em", textAlign: "center", fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}
      />
      <button type="submit" className="pi-knopf klein" disabled={pin.length !== 4 || laeuft}>
        {laeuft ? "Prüfe …" : pin.length > 0 && pin.length < 4 ? `Prüfen (${pin.length}/4)` : "Prüfen"}
      </button>
      {ergebnis && <span className={`pi-marke${pille} r-kundenakte-pin-ergebnis`} role="status" data-fiaon="pin-ergebnis" style={{ padding: "8px 12px", fontSize: 12.5 }}>{ergebnis.text}</span>}
      <button type="button" className="pi-knopf still klein r-kundenakte-pin-zu" onClick={onZu} style={{ marginLeft: "auto" }}>Schließen</button>
      {fehler && <span className="pi-meldung schlecht r-kundenakte-pin-fehler" role="alert" style={{ flex: "1 1 100%" }}>{fehler}</span>}
    </form>
  );
}
