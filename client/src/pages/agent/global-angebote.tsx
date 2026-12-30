// ═══════════════════════════════════════════════════════════════════════════
// /agent/global-angebote — OFFENE ANGEBOTE MIT KONTAKT-ERGEBNIS (E-554, 08.12.2026) · im neuen Office-Stil (E-567, 09.12.2026)
//
// Aus dem Team-Chat am 08.12.2026: „Bei den Kunden mit Angeboten, kann man da irgendwo angeben erreicht, nicht
// erreicht oder sonstiges?“ — bis heute nicht. Diese Liste zeigt jedes offene Angebot (ohne Kooperationen, ohne
// Angebote, aus denen schon eine Akte wurde) mit Kontakt, Gültig-bis, dem letzten Ergebnis und einem Ergebnis-Knopf:
// erreicht · nicht erreicht · Rückruf vereinbart (mit Tag und Uhrzeit) · sonstiges, dazu eine kurze Notiz.
//
// Gespeichert wird als interner Verlauf am Angebot (nie für den Kunden sichtbar). Ist das Angebot einer Karte im
// Raum Firmen zugeordnet, läuft das Ergebnis zusätzlich über den Ergebnis-Weg der Karte — dann zählt der Anruf dort,
// und die Karte taucht nicht als „nie angerufen“ wieder auf. Bei einem Business-Lead verlangt die Karte bei
// „erreicht“ und „Rückruf“ zwei, drei Sätze (mindestens 40 Zeichen) — die Seite zeigt den Satz am Notizfeld.
//
// Wer das sieht: die Leitung und die zuständige Person für FIAON Global aus den Einstellungen (Server: GET /api/fiaon/agent/global/angebote).
//
// E-579 (17.12.2026, Team-Treffen 14./16.12.: „offen und abgeschlossen klar trennen, Namenssuche reparieren“), vorher → nachher:
//   · Suche: vorher `toLowerCase().includes()` über den ganzen Text — „Nachname Vorname“, „Muller“ für „Müller“, „0151 …“ für
//     „+49 151 …“ fanden nichts. Nachher suchePasst() (shared/fiaon-angebotsliste.ts): jedes Wort irgendwo, Umlaute und Bindestriche
//     egal, Nummern nur nach Ziffern.
//   · Reiter mit Zählern: „Offen + eingereicht“ (Standard), „Zur Prüfung eingereicht“, „Offen“, „Abgelaufen“, „Alle“. Eingereichte
//     (der Kunde hat unterschrieben bzw. zur Prüfung eingereicht — Justin entscheidet binnen sieben Tagen) stehen immer oben.
//     Vorher fiel ein unterschriebenes Angebot ganz aus der Liste.
//   · ?angebot=<Nummer> (aus der Cockpit-Karte) öffnet die Liste mit genau diesem Angebot.
// E-567 (Justin, 09.12.2026: „Mischung aus B und C … nichts mehr Blaues … jeder Knopf … 100 % … achte auf Scrollfehler“):
//   C oben: vier Kacheln mit dünner Zahl, die zugleich die Liste umstellen (Offen + eingereicht · Zur Prüfung eingereicht · Rückruf fällig · Noch kein Ergebnis).
//   B darunter: links die Liste (Suche, „x von y“, eine Zeile je Angebot, Pfeiltasten), rechts die Akte mit allen Knöpfen
//   (Anrufen, E-Mail schreiben, Karte im Raum Firmen, Ergebnis eintragen), dem Formular, Kontakt und „Zuletzt“.
//   Handy: Liste → Akte mit „Alle Angebote“ (über der Karte, wie im Vorbild).
//   Rückmeldungen stehen immer im Bild: Meldung (useMeldung) UND grüner Satz oben in der Akte (in der alten Ansicht der
//   einzige). Fehler stehen am Feld, das Feld wird rot und bekommt den Fokus. Nach dem Speichern lädt die Liste LEISE neu —
//   scheitert das, bleibt sie stehen (vorher: Fehlerkarte, Liste und grüner Satz weg). Getipptes geht nicht mehr ohne
//   Frage verloren (Dialog). Die Liste lädt alle zwei Minuten leise nach — nie, solange ein Formular offen ist oder am
//   Handy eine Akte offen ist.
// Fix-Runde 1 (E-567, 10.12.2026, drei Prüfer):
//   · Nimmt ein Neuladen (alle 2 Minuten, beim Zurückkommen ins Fenster, „Aktualisieren“, „Liste neu laden“) das gewählte
//     Angebot weg, springt die Akte NIE still zu einem anderen Kunden — sonst landete das nächste Ergebnis beim Falschen.
//     Ein Satz sagt, dass es nicht mehr offen ist (am Handy zurück zur Liste). Nur nach dem EIGENEN Speichern oder wenn
//     man selbst Kachel/Suche ändert, rückt die nächste Zeile nach.
//   · Die Suche sucht im gewählten Reiter; die Zahlen an den Reitern zeigen, wo es sonst noch Treffer gibt.
//   · Rollen ohne Rechenfehler durch die Einblend-Bewegung (Lage aus offsetTop): Platz über Rundgang- und Telefon-Knopf,
//     am Handy unter den Meldungen; Pfeiltasten rollen die Seite mit; wer beim Speichern woanders weitertippt, behält den Fokus.
// Aussehen: client/src/styles/office-raum-global-angebote.css (Präfix .r-global-angebote-). Rundgang: rundgang-global-angebote.ts.
// Abgleich mit main (E-567 × E-579/E-580, 19.12.2026): Die Reiter aus E-579 (Offen + eingereicht · Zur Prüfung eingereicht ·
//   Offen · Abgelaufen · Alle, mit Zählern MIT Suche) stehen als Reihe über der Liste; die Kacheln oben sind Überblick und
//   Abkürzung (Offen + eingereicht · Zur Prüfung eingereicht · Rückruf fällig · Noch kein Ergebnis). Die Kachel „Abgelaufen“
//   ist jetzt der Reiter „Abgelaufen“. Suche = suchePasst() (tolerant). Unterschriebene: kein Ergebnis-Knopf, ein Satz „Justin entscheidet“
//   E-580: „Nicht mehr kontaktieren“ steht als rote Marke in der Akte und als „gesperrt“ mit rotem Ring in der Zeile.
// Fix-Runde 2 (E-567, 21.12.2026): Die Reiter stehen in EINER ruhigen Reihe (kurze Wörter, der volle Name steht im Satz darunter;
//   passt es nicht, wischt man seitlich). Ein zweiter Tipp auf jede Kachel führt zurück zu „Offen + eingereicht“. Am Handy steht
//   nach einem Kachel-Tipp die erste Zeile im freien Bild; nach dem Speichern verdeckt keine Meldung mehr „Alle Angebote“.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as TastenEreignis, type MutableRefObject, type ReactNode } from "react";
import { Link } from "wouter";
import { AgentShell, api } from "./shared";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGANG_GLOBAL_ANGEBOTE_NEU, RUNDGANG_GLOBAL_ANGEBOTE_RAUM, RUNDGANG_GLOBAL_ANGEBOTE_TITEL } from "./rundgang-global-angebote";
import { berlinTag, tagText, zeitText, telLink, tageBis } from "./global-logik";
import { RUECKRUF_ZEITEN, rueckrufTage } from "@shared/fiaon-lead-takt";
import { KONTAKT_ERGEBNISSE, KONTAKT_TEXT, ANGEBOT_ART_TEXT, type KontaktErgebnis } from "@shared/fiaon-global-backoffice";
import { sucheLesen, suchePasst, tagWort } from "@shared/fiaon-angebotsliste";
import { KONTAKT_SPERRE_WORTE } from "@shared/fiaon-kontakt-sperre";
import { useNeueSeite, useMeldung, Seitenkopf, Zahl, Dialog, zeigeFehler, istHandy, ohneBewegung } from "./office-neu/bausteine";
import { PruefStandKarte, pruefStandKurz } from "@/components/pruef/PruefStandKarte";
import type { PruefFortschritt } from "@shared/fiaon-pruef-stand";
import "@/styles/office-rundgang.css";
import "@/styles/office-raum-global-angebote.css";

interface Zeile {
  id: number; angebotRef: string; art: keyof typeof ANGEBOT_ART_TEXT;
  kunde: string; firma: string | null; email: string | null; telefon: string | null;
  gueltigBis: string | null; abgelaufen: boolean;
  /** E-579: eingereicht (Justin entscheidet) · offen · beendet (abgelaufen); fehlt es (alter Server), zählt „abgelaufen“. */
  gruppe?: Gruppe; frist?: string | null; unterschrieben?: boolean;
  letztesErgebnis: { am: string; ergebnis: KontaktErgebnis | null; text: string; wer: string; notiz: string | null; rueckrufUm: string | null } | null;
  /** E-554 Nachbesserung: der vereinbarte Rückruf ist heute oder vorbei — die Zeile steht oben. */
  rueckruf?: "heute" | "ueberfaellig" | null;
  firmaId: number | null; cockpitLink: string | null;
  /** E-580: „Nicht mehr kontaktieren“ (Grund, seit, von) — die Zeile steht dann unten. */
  kontaktSperre?: string | null;
  /** E-672: wie weit der Kunde in seiner Prüfung ist (fehlt es: anderes Angebot oder alter Server). */
  fortschritt?: PruefFortschritt | null;
}
type Zustand = "laedt" | "ok" | "kein_zugriff" | "fehler";
type Gruppe = "eingereicht" | "offen" | "beendet";
type Reiter = "aktuell" | Gruppe | "alle";
/** E-579: die Reiter — „Offen + eingereicht“ ist der Standard. */
const REITER: { key: Reiter; text: string; kurz: string }[] = [
  { key: "aktuell", text: "Offen + eingereicht", kurz: "Aktuell" }, { key: "eingereicht", text: "Zur Prüfung eingereicht", kurz: "Eingereicht" },
  { key: "offen", text: "Offen", kurz: "Offen" }, { key: "beendet", text: "Abgelaufen", kurz: "Abgelaufen" }, { key: "alle", text: "Alle", kurz: "Alle" },
];
const gruppeVon = (z: Zeile): Gruppe => z.gruppe ?? (z.abgelaufen ? "beendet" : "offen");
const reiterPasst = (r: Reiter, g: Gruppe) => r === "alle" || (r === "aktuell" ? g !== "beendet" : r === g);
interface Form { ergebnis: KontaktErgebnis | null; notiz: string; tag: string; zeit: string }
/** Ein Fehler beim Speichern — gehört zu EINEM Angebot (wer währenddessen weiterklickt, sieht ihn nicht am falschen Formular). */
interface Fehler { id: number; text: string; feld: string | null; neuLaden?: boolean }
/** E-567 Kacheln: Arbeits-Filter über dem gewählten Reiter (der frühere Filter „Abgelaufen“ ist jetzt der Reiter „Abgelaufen“). */
type Filter = "alle" | "rueckruf" | "ohne";
/** Die vier Kacheln oben — und wohin sie führen: [Reiter, Filter]. */
type KachelArt = "aktuell" | "eingereicht" | "rueckruf" | "ohne";
const KACHEL_ZIEL: Record<KachelArt, [Reiter, Filter]> = { aktuell: ["aktuell", "alle"], eingereicht: ["eingereicht", "alle"], rueckruf: ["alle", "rueckruf"], ohne: ["alle", "ohne"] };
const KACHEL_NAME: Record<KachelArt, string> = { aktuell: "Offen + eingereicht", eingereicht: "Zur Prüfung eingereicht", rueckruf: "Rückruf fällig", ohne: "Noch kein Ergebnis" };
/** erst = beim Öffnen · knopf = „Aktualisieren“ / „Noch einmal laden“ / „Liste neu laden“ · leise = nach dem Speichern und alle zwei Minuten. */
type LadeArt = "erst" | "knopf" | "leise";
type Ton = "rot" | "warn" | "blau" | "still" | "gruen";
type Gemeldet = { id: number; text: string; name: string };
/** Das gewählte Angebot ist nach einem Neuladen nicht mehr in dieser Ansicht: ganz weg (inListe = false) oder passt nicht mehr dazu. */
type Weg = { id: number; name: string; inListe: boolean; ungespeichert: boolean };

const LEER_FORM: Form = { ergebnis: null, notiz: "", tag: "", zeit: "" };
const FILTER_NAME: Record<Filter, string> = { alle: "Alle", rueckruf: "Rückruf fällig", ohne: "Noch kein Ergebnis" };
const FILTER_SATZ: Record<Filter, string> = {
  alle: "",
  rueckruf: "Rückruf heute oder schon vorbei – zuerst anrufen.",
  ohne: "Hier ist noch kein Ergebnis eingetragen.",
};
const REITER_NAME = Object.fromEntries(REITER.map((r) => [r.key, r.text])) as Record<Reiter, string>;
const REITER_SATZ: Record<Reiter, string> = {
  aktuell: "Eingereichte stehen oben – Justin entscheidet binnen sieben Tagen. Dann fällige Rückrufe und was bald abläuft.",
  eingereicht: "Der Kunde hat unterschrieben oder zur Prüfung eingereicht – Justin entscheidet binnen sieben Tagen.",
  offen: "Fällige Rückrufe stehen oben, dann was bald abläuft.",
  beendet: "Die Gültigkeit ist vorbei – nachfassen lohnt sich trotzdem.",
  alle: "Alles zusammen – auch Abgelaufenes.",
};
/** „Noch kein Ergebnis“ zählt nur, wo man eins eintragen kann (ein unterschriebener Auftrag nimmt keins mehr an, E-579). */
const passtFilter = (f: Filter) => (z: Zeile) => (f === "rueckruf" ? !!z.rueckruf : f === "ohne" ? !z.letztesErgebnis && !z.unterschrieben : true);
/** „E‑Mail“ mit geschütztem Bindestrich (U+2011) — bricht am Handy nicht mehr in „E-“ / „Mail“ um. */
const EMAIL = "E‑Mail";

/** „Mo., 14.12.“ aus JJJJ-MM-TT — auf UTC-Mitternacht gerechnet, ohne Zeitzone des Rechners. */
function tagKurz(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return `${["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."][d.getUTCDay()]}, ${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
}
const sichererLink = (l: string | null): string | null => (l && /^\/agent\/firmen\?firma=\d+$/.test(l) ? l : null);
const zeilenId = (id: number) => `ga-zeile-${id}`;
/** Ein Satz endet mit einem Punkt (Server-Texte kommen manchmal ohne). */
const satz = (t: string) => { const s = t.trim(); return !s || /[.!?…]$/.test(s) ? s : `${s}.`; };
/** „14:05“ — Berliner Uhrzeit über formatToParts (nie Number(format()), das ergibt NaN). */
function uhrzeit(ms: number): string {
  if (!ms) return "";
  const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms));
  const w = (a: string) => t.find((x) => x.type === a)?.value ?? "00";
  return `${w("hour")}:${w("minute")}`;
}
/** Im Office rollt #root, nicht das Fenster — window.scrollTo wirkt dort nicht. */
function rollbereich(): HTMLElement {
  const r = document.getElementById("root");
  if (r && r.scrollHeight > r.clientHeight + 1 && getComputedStyle(r).overflowY !== "visible") return r;
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
}
const weich = (): ScrollBehavior => (ohneBewegung() ? "auto" : "smooth");

// ── Rollen, ohne dass Meldungen oder feste Knöpfe etwas verdecken (Fix-Runde 1) ──
/** Freier Platz im Bild (px): unten liegen Rundgang- und Telefon-Knopf (fest), am Handy stehen oben die Meldungen (bis ~95 px). */
function frei() {
  return istHandy() ? { oben: 16, nachMeldung: 124, unten: 100 } : { oben: 16, nachMeldung: 16, unten: 132 };
}
/** Lage im Bild OHNE die Einblend-Bewegung des Elements selbst (transform) — sonst landet das Rollen bis zu 20 px daneben. */
function lage(el: HTMLElement): { top: number; bottom: number } {
  const p = el.offsetParent as HTMLElement | null;
  if (!p) { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; }
  const top = p.getBoundingClientRect().top + p.clientTop + el.offsetTop - p.scrollTop;
  return { top, bottom: top + el.offsetHeight };
}
/** Der Bereich, der das Element rollt (im neuen Office #root, in der alten Ansicht vielleicht ein anderer). */
function roller(el: HTMLElement): HTMLElement {
  for (let e = el.parentElement; e; e = e.parentElement) {
    const o = getComputedStyle(e).overflowY;
    if ((o === "auto" || o === "scroll" || o === "overlay") && e.scrollHeight > e.clientHeight + 1) return e;
  }
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
}
const imFreienBild = (el: HTMLElement, oben: number, unten: number) => { const l = lage(el); return l.top >= oben && l.bottom <= window.innerHeight - unten; };
/** Rollt so wenig wie nötig, bis el ganz im freien Bild steht — oben bündig, wenn es höher ist als der Platz oder „start“ gewünscht ist. */
function insBild(el: HTMLElement, oben: number, unten: number, start = false) {
  const l = lage(el);
  const r = roller(el);
  const ganz = r === document.scrollingElement || r === document.documentElement;
  const rand = ganz ? { top: 0, bottom: window.innerHeight } : r.getBoundingClientRect();
  const o = Math.max(0, rand.top) + oben, u = Math.min(window.innerHeight, rand.bottom) - unten;
  let d = 0;
  if (start || l.top < o || l.bottom - l.top > u - o) d = l.top - o;
  else if (l.bottom > u) d = l.bottom - u;
  if (Math.abs(d) > 1) r.scrollBy({ top: d, behavior: weich() });
}

// E-579: Die Suche läuft über suchePasst() aus shared/fiaon-angebotsliste.ts (jedes Wort, Umlaute, Nummern nach Ziffern).

const anzeigeName = (z: Zeile) => (z.firma && z.firma !== z.kunde ? `${z.kunde} · ${z.firma}` : z.kunde);
const ergebnisText = (le: NonNullable<Zeile["letztesErgebnis"]>) => (le.ergebnis ? KONTAKT_TEXT[le.ergebnis] : le.text || "Eintrag");
/** „Mi., 09.12., 14:00 Uhr“ aus „2026-12-09 14:00“ (oder nur dem Tag). */
const rueckrufWann = (um: string) => (um.length > 10 ? `${tagKurz(um.slice(0, 10))}, ${um.slice(11, 16)} Uhr` : tagKurz(um.slice(0, 10)));

/** E-579: „Unterschrieben – Justin entscheidet bis morgen“ / „Zur Prüfung eingereicht – Justin entscheidet bis Fr., 18.12.“ */
const eingereichtSatz = (z: Zeile, heute: string) =>
  `${z.unterschrieben ? "Unterschrieben" : "Zur Prüfung eingereicht"} – Justin entscheidet${z.frist ? ` bis ${tagWort(z.frist, heute)}` : ""}`;

/** Farbe des Punkts: grün = eingereicht (Justin entscheidet) · rot = Rückruf überfällig oder gesperrt (dann als Ring) · gelb = Rückruf heute oder läuft in höchstens 2 Tagen ab · hell = abgelaufen. */
function zeilenTon(z: Zeile, heute: string): Ton {
  if (gruppeVon(z) === "eingereicht") return "gruen";
  if (z.kontaktSperre) return "rot";
  if (z.rueckruf === "ueberfaellig") return "rot";
  if (z.rueckruf === "heute") return "warn";
  if (z.abgelaufen) return "still";
  const n = tageBis(z.gueltigBis, heute);
  return n !== null && n <= 2 ? "warn" : "blau";
}
/** „Nicht mehr kontaktieren“ als Ring statt vollem Punkt — so verwechselt man es nicht mit „Rückruf überfällig“. */
const sperrRing = (z: Zeile) => (z.kontaktSperre && gruppeVon(z) !== "eingereicht" ? " r-global-angebote-gesperrt" : "");
const pulst = (z: Zeile) => (z.rueckruf === "ueberfaellig" && !z.kontaktSperre && gruppeVon(z) !== "eingereicht" ? " r-global-angebote-puls" : "");
/** Das Wichtigste rechts in der Zeile. */
function zeilenMarke(z: Zeile, heute: string): string {
  if (z.kontaktSperre) return KONTAKT_SPERRE_WORTE.markeKurz;
  if (gruppeVon(z) === "eingereicht") return z.unterschrieben ? "unterschrieben" : "zur Prüfung";
  if (z.rueckruf === "ueberfaellig") return "Rückruf überfällig";
  if (z.rueckruf === "heute") return "Rückruf heute";
  if (z.abgelaufen) return "abgelaufen";
  const n = tageBis(z.gueltigBis, heute);
  if (n === null) return "";
  if (n <= 0) return "läuft heute ab";
  if (n === 1) return "läuft morgen ab";
  if (n <= 7) return `noch ${n} Tage`;
  return `bis ${tagText(z.gueltigBis).slice(0, 6)}`;
}
/** „Gilt bis 14.12.“ · „Abgelaufen am 07.12.“ · „Ohne Ablaufdatum“ (vorher „gültig bis —“). */
function gueltigKurz(z: Zeile, heute: string): string {
  if (gruppeVon(z) === "eingereicht") return `Justin entscheidet${z.frist ? ` bis ${tagWort(z.frist, heute)}` : ""}`;
  if (!z.gueltigBis) return "Ohne Ablaufdatum";
  return `${z.abgelaufen ? "Abgelaufen am" : "Gilt bis"} ${tagText(z.gueltigBis).slice(0, 6)}`;
}
function gueltigLang(z: Zeile, heute: string): string {
  if (!z.gueltigBis) return "Ohne Ablaufdatum";
  if (z.abgelaufen) return `Abgelaufen am ${tagText(z.gueltigBis)}`;
  const n = tageBis(z.gueltigBis, heute);
  return `Gilt bis ${tagText(z.gueltigBis)}${n === null ? "" : n <= 0 ? " · läuft heute ab" : n === 1 ? " · noch 1 Tag" : ` · noch ${n} Tage`}`;
}

export default function AgentGlobalAngebotePage() { return <AgentShell><Innen /></AgentShell>; }

function Innen() {
  const neuerRahmen = useNeueSeite("Offene Angebote");
  const melden = useMeldung();

  const [zustand, setZustand] = useState<Zustand>("laedt");
  const [fehlerText, setFehlerText] = useState("");
  const [zeilen, setZeilen] = useState<Zeile[]>([]);
  // E-579: ?angebot=<Nummer> (aus der Cockpit-Karte) — dann „Alle“ mit der Nummer im Suchfeld, damit genau dieses Angebot dasteht.
  const ausLink = useMemo(() => { try { const r = new URLSearchParams(window.location.search).get("angebot"); return r && /^[A-Za-z0-9-]{3,40}$/.test(r) ? r : ""; } catch { return ""; } }, []);
  const [suche, setSuche] = useState(ausLink);
  const [reiter, setReiter] = useState<Reiter>(ausLink ? "alle" : "aktuell");
  const [offen, setOffen] = useState<number | null>(null);
  const [form, setForm] = useState<Form>(LEER_FORM);
  // Fix-Runde 1: WELCHES Angebot gerade speichert (vorher ja/nein für alle — dann stand „Speichert …“ auch am Formular daneben).
  const [sendet, setSendet] = useState<number | null>(null);
  const [fehler, setFehler] = useState<Fehler | null>(null);
  const [gemeldet, setGemeldet] = useState<Gemeldet | null>(null);
  // E-567: Filter (Kacheln), gewählte Zeile, Handy-Akte, Aktualisieren, Dialog
  const [filter, setFilter] = useState<Filter>("alle");
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [mobilAkte, setMobilAkte] = useState(false);
  const [laedtNeu, setLaedtNeu] = useState(false);
  const [geladenAm, setGeladenAm] = useState(0);
  const [aktFehler, setAktFehler] = useState("");          // „Aktualisieren“ ging nicht — der Satz am Knopf
  const [aktGut, setAktGut] = useState(false);             // „Aktualisieren“ hat geklappt — kurz „Aktualisiert“ am Knopf
  const [nochmalFehler, setNochmalFehler] = useState(0);   // „Noch einmal laden“ ging wieder nicht — Zeit des Versuchs
  const [frage, setFrage] = useState<number | null>(null); // Dialog „Eintrag verwerfen?“ — das Angebot, das geöffnet werden soll
  const [weg, setWeg] = useState<Weg | null>(null);        // Fix-Runde 1: gewähltes Angebot nach dem Neuladen nicht mehr da
  const [kachelTipp, setKachelTipp] = useState(0);         // jeder Tipp auf eine Kachel zählt — die Liste kommt dann ins Bild
  const [halteHoehe, setHalteHoehe] = useState(0);         // Höhe der Fläche beim ersten Suchzeichen — beim Tippen hüpft nichts
  const [erst, setErst] = useState(true);                  // Fix-Runde 1: erster Auftritt — Liste und Akte kommen nach den Kacheln

  const zustandRef = useRef(zustand);
  zustandRef.current = zustand;
  const offenRef = useRef(offen);
  offenRef.current = offen;
  const sendetRef = useRef(sendet);
  sendetRef.current = sendet;
  const fehlerRef = useRef(fehler);
  fehlerRef.current = fehler;
  const mobilAkteRef = useRef(mobilAkte);
  mobilAkteRef.current = mobilAkte;
  const geladenRef = useRef(0);
  const ladeNr = useRef(0);
  const knopfLaedt = useRef(false);
  const gewaehltRef = useRef<number | null>(null);
  const listeRef = useRef<HTMLDivElement>(null);
  const platzRef = useRef<HTMLElement>(null);
  const reiterRef = useRef<HTMLDivElement>(null);
  const akteRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const gutRef = useRef<HTMLParagraphElement>(null);
  const akteTitelRef = useRef<HTMLHeadingElement>(null);
  const ergebnisKnopfRef = useRef<HTMLButtonElement>(null);
  const sucheRef = useRef<HTMLInputElement>(null);
  const wegAkteRef = useRef<HTMLDivElement>(null);         // der Satz „nicht mehr offen“ in der Akte (Rechner)
  const wegListeRef = useRef<HTMLDivElement>(null);        // … und über der Liste (Handy)
  const listeScroll = useRef(0);
  const formZeigen = useRef(false);       // Formular eben geöffnet → ins Bild rollen, Fokus auf die erste Wahl
  const fokusZumKnopf = useRef(false);    // Formular eben geschlossen → Fokus zurück auf „Ergebnis eintragen“
  const entwurfZeigen = useRef(false);    // Dialog „Zu …“ → das Angebot mit dem Entwurf zeigen, Fokus in die Notiz
  const fokusListe = useRef(false);       // „Alle offenen zeigen“ → der Fokus geht an die gewählte Zeile, nicht ins Leere
  const fokusNachNeuladen = useRef(false); // „Liste neu laden“ am Formular → Fokus auf „Speichern“ (oder den Satz „nicht mehr offen“)
  /** Woher kam die zuletzt geladene Liste? eigen = das Angebot, dessen EIGENES Speichern das Neuladen ausgelöst hat. */
  const aenderung = useRef<{ eigen: number | null }>({ eigen: null });

  const laden = useCallback(async (art: LadeArt = "knopf", eigen: number | null = null) => {
    // Die Knöpfe sind während des Ladens nur aria-disabled (so bleibt der Fokus am Knopf) — ein zweiter Klick lädt nicht doppelt.
    if (art === "knopf" && knopfLaedt.current) return;
    if (art === "knopf") knopfLaedt.current = true;
    const nr = ++ladeNr.current;
    const vorher = zustandRef.current;
    if (art !== "leise") setLaedtNeu(true);
    if (art === "knopf") { setAktFehler(""); setAktGut(false); }
    const fehlschlag = (text: string) => {
      if (art === "leise") return;                                  // leise: die Liste bleibt, wie sie ist
      const t = satz(text || "Der Server hat nicht geantwortet.");
      if (vorher === "ok") { setAktFehler(t); melden(`Aktualisieren ging nicht: ${t}`, "fehler"); return; }
      setFehlerText(text); setZustand("fehler");
      // Ging wieder nicht: Der Satz mit Uhrzeit steht direkt unter dem Knopf — keine zweite Meldung daneben (Fix-Runde 1).
      if (vorher === "fehler") setNochmalFehler(Date.now());
    };
    try {
      const r = await api("/agent/global/angebote");
      if (nr !== ladeNr.current) return;                            // eine neuere Anfrage läuft — deren Antwort gilt
      if (r.ok) {
        const jetzt = Date.now();
        const neu: Zeile[] = Array.isArray(r.json?.zeilen) ? r.json.zeilen : [];
        // Ist das gewählte Angebot nicht mehr dabei (und nicht durchs eigene Speichern)? Dann sagt es der Satz in der Akte
        // samt Meldung — ein grünes „Die Liste ist aktuell“ daneben würde widersprechen.
        // (Nur wo eine Akte zu sehen ist — am Handy in der Liste gibt es den Satz nicht, dort bleibt die grüne Meldung.)
        const gw = gewaehltRef.current;
        const istWeg = (mobilAkteRef.current || !istHandy()) && gw !== null && gw !== eigen && !neu.some((z) => z.id === gw);
        aenderung.current = { eigen };
        setZeilen(neu); setZustand("ok"); setGeladenAm(jetzt); setNochmalFehler(0);
        geladenRef.current = jetzt;
        if (art === "knopf" && vorher === "ok") { setAktGut(true); if (!istWeg) melden(`Die Liste ist aktuell – Stand ${uhrzeit(jetzt)} Uhr.`); }
        // Nach „Noch einmal laden“: Der Knopf ist weg — der Fokus geht an die gewählte Zeile, nicht ins Leere.
        if (art === "knopf" && vorher === "fehler") { fokusListe.current = true; melden(`Die Angebote sind da – Stand ${uhrzeit(jetzt)} Uhr.`); }
        // Ein „bitte neu laden“-Fehler am Formular ist nach dem Neuladen erledigt (steht das Angebot noch da, darf man neu speichern).
        if (art === "knopf" && fehlerRef.current?.neuLaden) { setFehler(null); fokusNachNeuladen.current = true; }
      }
      else if (r.status === 403) setZustand("kein_zugriff");
      else fehlschlag(String(r.json?.error || ""));
    } catch { if (nr === ladeNr.current) fehlschlag("Keine Verbindung zum Server."); }
    finally {
      if (art === "knopf") knopfLaedt.current = false;
      if (nr === ladeNr.current) setLaedtNeu(false);
    }
  }, [melden]);
  useEffect(() => { void laden("erst"); }, [laden]);
  // Frisch halten, ohne zu stören (wie die Startseite): alle zwei Minuten und beim Zurückkommen ins Fenster — nie, solange
  // ein Formular offen ist, gespeichert wird oder am Handy eine Akte offen ist (sonst sortiert die Liste unter den Fingern um).
  useEffect(() => {
    const leise = () => {
      if (document.visibilityState !== "visible" || Date.now() - geladenRef.current < 60_000) return;
      if (offenRef.current !== null || sendetRef.current !== null || zustandRef.current !== "ok" || mobilAkteRef.current) return;
      void laden("leise");
    };
    const takt = window.setInterval(leise, 120_000);
    window.addEventListener("focus", leise);
    return () => { window.clearInterval(takt); window.removeEventListener("focus", leise); };
  }, [laden]);
  useEffect(() => { if (!aktGut) return; const t = window.setTimeout(() => setAktGut(false), 4000); return () => window.clearTimeout(t); }, [aktGut]);
  // Erster Auftritt: Liste und Akte erscheinen nach Kopf und Kacheln (CSS .erst) — danach ohne Wartezeit.
  useEffect(() => { if (zustand !== "ok" || !erst) return; const t = window.setTimeout(() => setErst(false), 1400); return () => window.clearTimeout(t); }, [zustand, erst]);

  // „heute“ bei jedem Laden neu — vorher nur beim Öffnen: Über Mitternacht bot die Tag-Auswahl noch den Vortag an.
  const heute = useMemo(() => berlinTag(), [geladenAm]); // eslint-disable-line react-hooks/exhaustive-deps
  const tage = useMemo(() => rueckrufTage(heute, 12), [heute]);
  useEffect(() => { if (form.tag && !tage.includes(form.tag)) setForm((f) => ({ ...f, tag: "" })); }, [tage]); // eslint-disable-line react-hooks/exhaustive-deps

  // E-579: Eingereichte stehen oben (Justin entscheidet binnen sieben Tagen); sonst bleibt die Reihenfolge des Servers
  // (fällige Rückrufe zuerst, Gesperrte unten).
  const sortiert = useMemo(() => [...zeilen.filter((z) => gruppeVon(z) === "eingereicht"), ...zeilen.filter((z) => gruppeVon(z) !== "eingereicht")], [zeilen]);
  // Kacheln: Überblick über alles (ohne Suche) — zugleich Abkürzung zu Reiter bzw. Filter.
  const zahlen = useMemo(() => ({
    aktuell: zeilen.filter((z) => reiterPasst("aktuell", gruppeVon(z))).length,
    eingereicht: zeilen.filter((z) => gruppeVon(z) === "eingereicht").length,
    rueckruf: zeilen.filter((z) => !!z.rueckruf).length,
    ueberfaellig: zeilen.filter((z) => z.rueckruf === "ueberfaellig").length,
    ohne: zeilen.filter(passtFilter("ohne")).length,
  }), [zeilen]);
  // E-579: die tolerante Suche (jedes Wort, Umlaute, Nummern nach Ziffern). qText = das Getippte (für Sätze und die Sicht).
  const qText = suche.trim();
  const q = useMemo(() => sucheLesen(suche), [suche]);
  const treffer = useMemo(() => (q ? sortiert.filter((z) => suchePasst([z.kunde, z.firma, z.angebotRef, z.email, z.telefon], q)) : sortiert), [sortiert, q]);
  /** Die Liste ohne Suche: Reiter UND Kachel-Filter. */
  const imFilter = useMemo(() => sortiert.filter((z) => reiterPasst(reiter, gruppeVon(z)) && passtFilter(filter)(z)), [sortiert, reiter, filter]);
  const gefiltert = useMemo(() => treffer.filter((z) => reiterPasst(reiter, gruppeVon(z)) && passtFilter(filter)(z)), [treffer, reiter, filter]);
  // E-579: Die Zähler der Reiter zählen MIT der Suche (und dem Kachel-Filter) — Reiter und Liste widersprechen sich nie.
  const zahl = useMemo(() => Object.fromEntries(REITER.map((r) => [r.key, treffer.filter((z) => reiterPasst(r.key, gruppeVon(z)) && passtFilter(filter)(z)).length])) as Record<Reiter, number>, [treffer, filter]);
  const andere = REITER.filter((r) => r.key !== reiter && r.key !== "alle" && r.key !== "aktuell" && zahl[r.key] > 0);

  // ── Welche Zeile ist gewählt? ──
  // Fällt sie durchs EIGENE Speichern heraus (z. B. aus „Noch kein Ergebnis“) oder ändert man selbst Kachel oder Suche,
  // rückt die Zeile an ihrer Stelle nach. Nimmt dagegen ein Neuladen sie weg (angenommen, geändert), springt die Akte
  // nie still zu einem anderen Kunden — sonst landet das nächste Ergebnis beim Falschen (Fix-Runde 1).
  const sicht = `${reiter}|${filter}|${qText}`;
  const vorigeIds = useRef<number[]>([]);
  const vorigeSicht = useRef(sicht);
  const letzteZeile = useRef<Zeile | null>(null);
  const namen = useRef(new Map<number, string>());           // Namen der vorigen Liste — für die Meldung, wenn ein Entwurf wegfällt
  const gleicheSicht = vorigeSicht.current === sicht;
  const wegGilt = weg && gleicheSicht ? weg : null;          // Kachel oder Suche geändert → der Satz ist erledigt
  // Nur wo eine Akte zu sehen ist (Rechner immer, Handy bei offener Akte). Am Handy in der Liste wandert bloß die Markierung.
  const akteSichtbar = mobilAkte || !istHandy();
  let zeile: Zeile | null = gefiltert.find((z) => z.id === gewaehlt) ?? null;
  let wegNeu: Weg | null = null;
  if (!zeile && !wegGilt && akteSichtbar && gewaehlt !== null && gleicheSicht && vorigeIds.current.includes(gewaehlt) && aenderung.current.eigen !== gewaehlt) {
    const alt = letzteZeile.current;
    wegNeu = {
      id: gewaehlt, name: alt && alt.id === gewaehlt ? alt.kunde : "",
      inListe: zeilen.some((z) => z.id === gewaehlt),
      ungespeichert: offen === gewaehlt && (!!form.ergebnis || form.notiz.trim() !== "" || form.tag !== "" || form.zeit !== ""),
    };
  } else if (!zeile && !wegGilt && gefiltert.length) {
    const alt = gleicheSicht && gewaehlt !== null ? vorigeIds.current.indexOf(gewaehlt) : -1;
    zeile = gefiltert[Math.max(0, Math.min(alt, gefiltert.length - 1))];
  }
  const wegZeigen = wegGilt ?? wegNeu;
  gewaehltRef.current = zeile?.id ?? null;
  useEffect(() => {
    vorigeIds.current = gefiltert.map((z) => z.id);
    vorigeSicht.current = sicht;
    if (zeile) letzteZeile.current = zeile;
    if (zeile && zeile.id !== gewaehlt) setGewaehlt(zeile.id);
    if (weg && (zeile || !wegGilt)) setWeg(null);
    if (wegNeu) {
      setWeg(wegNeu);
      if (!wegNeu.inListe) melden(`${wegNeu.name ? `${wegNeu.name}: ` : ""}Das Angebot ist nicht mehr offen${wegNeu.ungespeichert ? " – dein Eintrag ist nicht gespeichert" : ""}.`, "fehler");
    }
    if (!zeile && mobilAkte) setMobilAkte(false);
    // Das Formular gehörte zu einem Angebot, das es nicht mehr gibt: zu (sonst ruht das leise Neuladen für immer). Stand dort
    // schon etwas und sagt es nicht schon der Satz oben, meldet es eine Meldung — nichts geht still verloren.
    if (offen !== null && zustand === "ok" && !zeilen.some((z) => z.id === offen)) {
      const getippt = !!form.ergebnis || form.notiz.trim() !== "" || form.tag !== "" || form.zeit !== "";
      if (getippt && wegNeu?.id !== offen) {
        const n = namen.current.get(offen);
        melden(`${n ? `${n}: ` : ""}Das Angebot ist nicht mehr offen – dein Eintrag ist nicht gespeichert.`, "fehler");
      }
      setOffen(null); setForm(LEER_FORM);
    }
    namen.current = new Map(zeilen.map((z) => [z.id, z.kunde]));
  });

  // Ein Entwurf = im offenen Formular steht schon etwas (Ergebnis, Notiz, Tag oder Uhrzeit) — und das Angebot ist noch in der Liste.
  const entwurfZeile = offen !== null && (!!form.ergebnis || form.notiz.trim() !== "" || form.tag !== "" || form.zeit !== "") ? zeilen.find((z) => z.id === offen) ?? null : null;
  const entwurf = entwurfZeile !== null;
  // Gespeichert, und die Zeile steht nicht mehr in dieser Ansicht (z. B. „Noch kein Ergebnis“): die Bestätigung bleibt oben.
  const gemeldetAnders = gemeldet && !gefiltert.some((z) => z.id === gemeldet.id) ? gemeldet : null;

  // ── Scrollen und Fokus ──
  /**
   * Eine Zeile in ihrer Spalte zeigen — am Rechner rollt die Liste für sich, am Handy die Seite. Reicht die Spalte
   * selbst unter den Bildrand (Laptop, viele Angebote), rollt die Seite mit (seiteMit), sonst wäre die Zeile unsichtbar.
   */
  const inListeZeigen = (id: number, seiteMit = true) => {
    const el = document.getElementById(zeilenId(id));
    const l = listeRef.current;
    if (!el) return;
    const fr = frei();
    if (l && l.scrollHeight > l.clientHeight + 1 && getComputedStyle(l).overflowY !== "visible") {
      const oben = el.offsetTop, unten = oben + el.offsetHeight;      // offsetParent = die Liste (position: relative)
      let ziel = l.scrollTop;
      if (oben < l.scrollTop + 14) ziel = Math.max(0, oben - 16);     // Abstand zur weichen Kante oben/unten
      else if (unten > l.scrollTop + l.clientHeight - 18) ziel = Math.min(l.scrollHeight - l.clientHeight, unten - l.clientHeight + 20);
      if (Math.abs(ziel - l.scrollTop) > 1) l.scrollTo({ top: ziel, behavior: weich() });
      if (!seiteMit) return;
      const top = l.getBoundingClientRect().top + l.clientTop + oben - ziel, bottom = top + el.offsetHeight;
      const r = roller(l), u = window.innerHeight - 16;
      if (bottom > u) r.scrollBy({ top: bottom - u, behavior: weich() });
      else if (top < 16) r.scrollBy({ top: top - 16, behavior: weich() });
    } else if (seiteMit && !imFreienBild(el, fr.oben, fr.unten)) insBild(el, fr.oben, fr.unten);
  };
  /** Weiche Kanten an der rollenden Liste: oben/unten blendet sie aus, wo noch etwas kommt (statt halber Zeilen an einer harten Kante). */
  const kanten = useCallback(() => {
    const l = listeRef.current;
    if (!l) return;
    const rollt = l.scrollHeight > l.clientHeight + 1 && getComputedStyle(l).overflowY !== "visible";
    l.toggleAttribute("data-oben", rollt && l.scrollTop > 2);
    l.toggleAttribute("data-unten", rollt && l.scrollTop + l.clientHeight < l.scrollHeight - 2);
  }, []);
  useEffect(() => { kanten(); });
  useEffect(() => { window.addEventListener("resize", kanten); return () => window.removeEventListener("resize", kanten); }, [kanten]);
  useEffect(() => {
    if (!formZeigen.current || offen === null) return;
    formZeigen.current = false;
    const f = formRef.current;
    if (!f) return;
    // Auch wenn das Formular schon im Bild ist: ganz über Rundgang- und Telefon-Knopf (vorher rollte es dann nicht).
    const fr = frei();
    insBild(f, fr.oben, fr.unten);
    f.querySelector<HTMLElement>(".on-wahl button")?.focus({ preventScroll: true });
  }, [offen]);
  useEffect(() => {
    if (!fokusZumKnopf.current || offen !== null) return;
    fokusZumKnopf.current = false;
    ergebnisKnopfRef.current?.focus({ preventScroll: true });
  }, [offen]);
  useEffect(() => {
    if (!fokusNachNeuladen.current) return;
    fokusNachNeuladen.current = false;
    if (weg || wegNeu) return;                                      // der Satz „nicht mehr offen“ übernimmt (Effekt unten)
    const ziel = formRef.current?.querySelector<HTMLElement>(".r-global-angebote-fuss .on-knopf") ?? akteTitelRef.current;
    if (!ziel) return;
    const fr = frei();
    if (!imFreienBild(ziel, fr.nachMeldung, fr.unten)) insBild(ziel, fr.nachMeldung, fr.unten);
    ziel.focus({ preventScroll: true });
  });
  useEffect(() => {
    if (!fokusListe.current) return;
    fokusListe.current = false;
    const id = gewaehltRef.current;
    if (id === null) return;
    document.getElementById(zeilenId(id))?.focus({ preventScroll: true });
    inListeZeigen(id);
  });
  useEffect(() => {
    if (!entwurfZeigen.current || offen === null || gewaehltRef.current !== offen) return;
    entwurfZeigen.current = false;
    window.requestAnimationFrame(() => {
      const f = formRef.current;
      if (!f) return;
      const fr = frei();
      insBild(f, fr.oben, fr.unten);
      f.querySelector<HTMLElement>("textarea")?.focus({ preventScroll: true });
    });
  });
  // Der Satz „nicht mehr offen“: ins Bild (am Handy unter den Meldungen) und der Fokus darauf — aber nur, wenn man
  // nicht gerade woanders tippt oder klickt (dann reicht die Meldung, nichts springt unter den Fingern weg).
  useEffect(() => {
    if (!weg) return;
    const t = window.requestAnimationFrame(() => {
      const el = wegListeRef.current?.offsetParent ? wegListeRef.current : wegAkteRef.current;
      const a = document.activeElement as HTMLElement | null;
      if (!el || (a && a !== document.body && a.isConnected)) return;
      const fr = frei();
      if (!imFreienBild(el, fr.nachMeldung, fr.unten)) insBild(el, fr.nachMeldung, fr.unten, true);
      el.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(t);
  }, [weg]);
  // Eine Kachel setzt Reiter oder Filter. Liegt die Liste darunter außer Sicht, rollt sie ins Bild. Am Handy zählt die erste
  // Zeile: Sie muss ganz über Rundgang- und Telefon-Knopf stehen (vorher lag sie halb darunter).
  useEffect(() => {
    if (!kachelTipp) return;
    const el = platzRef.current;
    if (!el) return;
    if (istHandy()) {
      const fr = frei();
      const z = el.querySelector<HTMLElement>(".r-global-angebote-zeile, .r-global-angebote-leer");
      if (!z || !imFreienBild(z, fr.oben, fr.unten)) insBild(el, fr.oben, fr.unten, true);
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.6 || r.top < 0) el.scrollIntoView({ block: "start", behavior: weich() });
  }, [kachelTipp]);
  // Die Reiter: Passt die Reihe nicht ganz (Handy, zweistellige Zahlen), steht der gewählte immer im Bild, und die Seite, an der
  // es weitergeht, blendet weich aus (data-rand → CSS).
  useEffect(() => {
    const box = reiterRef.current;
    if (!box) return;
    const rand = () => {
      const links = box.scrollLeft > 2, rechts = box.scrollLeft + box.clientWidth < box.scrollWidth - 2;
      box.dataset.rand = links && rechts ? "beide" : links ? "links" : rechts ? "rechts" : "";
    };
    const an = box.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (an && box.scrollWidth > box.clientWidth + 1) {
      const b = box.getBoundingClientRect(), k = an.getBoundingClientRect();
      if (k.left < b.left + 28) box.scrollBy({ left: k.left - b.left - 28, behavior: weich() });
      else if (k.right > b.right - 28) box.scrollBy({ left: k.right - b.right + 28, behavior: weich() });
    }
    rand();
    box.addEventListener("scroll", rand, { passive: true });
    window.addEventListener("resize", rand);
    return () => { box.removeEventListener("scroll", rand); window.removeEventListener("resize", rand); };
  }, [reiter, zustand, zahl]);

  // ── Handlungen ──
  /** „Ergebnis eintragen“ / „Schließen“ / „Abbrechen“. Steht in einem ANDEREN Angebot schon Getipptes, fragt erst ein Dialog. */
  const oeffnen = (id: number, ohneFrage = false) => {
    if (!ohneFrage && entwurf && offen !== id) { setFrage(id); return; }
    const auf = offen !== id;
    setOffen(auf ? id : null);
    setForm(LEER_FORM); setFehler(null); setGemeldet(null);
    if (auf) formZeigen.current = true; else fokusZumKnopf.current = true;
  };
  /** Fehler ohne Feld (404, 409, Server, Netz): den Satz über „Speichern“ ins freie Bild holen, Fokus auf den Knopf, der weiterhilft. */
  const fehlerInsBild = () => window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
    const f = formRef.current;
    const el = f?.querySelector<HTMLElement>(".r-global-angebote-fehlerzeile");
    if (!f || !el) { zeigeFehler(f); return; }
    const fuss = f.querySelector<HTMLElement>(".r-global-angebote-fuss") ?? el;
    const fr = frei();
    if (!imFreienBild(fuss, fr.nachMeldung, fr.unten)) insBild(fuss, fr.nachMeldung, fr.unten);
    if (!imFreienBild(el, fr.nachMeldung, fr.unten)) insBild(el, fr.nachMeldung, fr.unten);
    (el.querySelector<HTMLElement>(".r-global-angebote-neuladen") ?? fuss.querySelector<HTMLElement>(".on-knopf:not([disabled])"))?.focus({ preventScroll: true });
  }));
  const speichern = async (z: Zeile) => {
    if (!form.ergebnis) { setFehler({ id: z.id, text: "Bitte zuerst ein Ergebnis wählen.", feld: null }); zeigeFehler(formRef.current); return; }
    setSendet(z.id); setFehler(null);
    try {
      const r = await api(`/agent/global/angebote/${z.id}/kontakt`, {
        method: "POST",
        body: JSON.stringify({ ergebnis: form.ergebnis, notiz: form.notiz, ...(form.ergebnis === "rueckruf" ? { tag: form.tag, zeit: form.zeit } : {}) }),
      });
      if (r.ok) {
        const text = String(r.json?.meldung || "Gespeichert.");
        setGemeldet({ id: z.id, text, name: z.kunde });
        setOffen((o) => (o === z.id ? null : o));       // nur DIESES Formular schließen (wer weitergeklickt hat, behält seins)
        // Handy: Der grüne Satz steht gleich oben in der offenen Akte — eine Meldung läge genau über „Alle Angebote“.
        const satzReicht = istHandy() && mobilAkteRef.current && gewaehltRef.current === z.id;
        if (!satzReicht) melden(gewaehltRef.current === z.id ? text : `${z.kunde}: ${text}`);
        await laden("leise", z.id);                     // neu sortiert; scheitert es, bleibt die Liste stehen
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
          // Wer währenddessen woanders weitergearbeitet hat (Fokus in einem Feld, auf einer Zeile, einem Knopf), wird weder
          // umgesetzt noch gerollt — die Meldung mit dem Namen reicht (vorher sprang der Fokus aus der Notiz, Getipptes ging verloren).
          const a = document.activeElement as HTMLElement | null;
          if (a && a !== document.body && a.isConnected && !a.closest(`#ga-form-${z.id}`)) { if (satzReicht) melden(`${z.kunde}: ${text}`); return; }
          const hier = gewaehltRef.current === z.id;
          // Die Zeile kann nach oben (Rückruf heute) oder unten gewandert sein — in ihrer Spalte zeigen, ohne die Seite zu rollen.
          if (hier) inListeZeigen(z.id, false);
          // Die Bestätigung steht oben in der Akte — dorthin, falls sie nicht ganz im freien Bild ist (am Handy unter den Meldungen).
          const fr = frei();
          const gut = gutRef.current;
          // Handy mit offener Akte: „Alle Angebote“ über der Karte steht mit im Bild (der grüne Satz folgt direkt darunter).
          const zurueckEl = satzReicht ? document.querySelector<HTMLElement>(".r-global-angebote-zurueck") : null;
          if (zurueckEl) { if (!imFreienBild(zurueckEl, 8, fr.unten)) insBild(zurueckEl, 8, fr.unten, true); }
          else if (gut && !imFreienBild(gut, fr.nachMeldung, fr.unten)) insBild(gut, fr.nachMeldung, fr.unten, true);
          // Fokus: bei derselben Zeile auf „Ergebnis eintragen“, sonst auf die nächste Akte — oder (Liste leer) auf die Bestätigung.
          if (hier) ergebnisKnopfRef.current?.focus({ preventScroll: true });
          else (akteTitelRef.current ?? gutRef.current)?.focus({ preventScroll: true });
        }));
      } else {
        const text = satz(String(r.json?.error || "Das ließ sich nicht speichern."));
        const neuLaden = r.status === 404 || r.status === 409;  // „nicht mehr offen“ / „eben geändert — bitte neu laden“
        setFehler({ id: z.id, text, feld: typeof r.json?.feld === "string" ? r.json.feld : null, neuLaden });
        const amFormular = offenRef.current === z.id;
        // 400 und 404/409: Satz (und „Liste neu laden“) stehen am Formular, das ins Bild rollt. Eine Meldung nur, wenn der
        // Server streikt oder das Formular nicht mehr zu sehen ist (Fix-Runde 1: vorher stand „bitte neu laden“ noch neben „Gespeichert“).
        if (!amFormular || (r.status !== 400 && !neuLaden)) melden(amFormular ? text : `${z.kunde}: ${text}`, "fehler");
        if (amFormular) { if (r.status === 400) zeigeFehler(formRef.current); else fehlerInsBild(); }
      }
    } catch {
      setFehler({ id: z.id, text: "Keine Verbindung zum Server — bitte noch einmal.", feld: null });
      const amFormular = offenRef.current === z.id;
      melden(`${amFormular ? "" : `${z.kunde}: `}Keine Verbindung zum Server – nichts gespeichert. Bitte noch einmal.`, "fehler");
      if (amFormular) fehlerInsBild();
    }
    setSendet((s) => (s === z.id ? null : s));
  };
  const waehlen = (id: number) => {
    if (gemeldet && gemeldet.id !== id) setGemeldet(null);
    setWeg(null);
    setGewaehlt(id);
    if (istHandy()) {
      if (!mobilAkte) listeScroll.current = rollbereich().scrollTop;
      setMobilAkte(true);
      window.requestAnimationFrame(() => { rollbereich().scrollTo({ top: 0 }); akteTitelRef.current?.focus({ preventScroll: true }); });
    }
  };
  const zurueck = () => {
    setMobilAkte(false);
    const id = zeile?.id;
    window.requestAnimationFrame(() => {
      rollbereich().scrollTo({ top: listeScroll.current });
      const el = id != null ? document.getElementById(zeilenId(id)) : null;
      if (!el) return;
      // Nach dem Speichern kann die Zeile umsortiert sein (Rückruf heute → oben): erst ins Bild, dann der Fokus.
      const fr = frei();
      if (!imFreienBild(el, fr.oben, fr.unten)) el.scrollIntoView({ block: "center" });
      el.focus({ preventScroll: true });
    });
  };
  // Pfeil hoch/runter wechselt die Zeile, Pos1/Ende springen (wie die Startseite). Nur die gewählte Zeile ist ein Tab-Stopp.
  const tasten = (e: TastenEreignis<HTMLDivElement>) => {
    if (!gefiltert.length) return;
    const i = gefiltert.findIndex((z) => z.id === zeile?.id);
    const n = e.key === "ArrowDown" ? (i < 0 ? 0 : Math.min(gefiltert.length - 1, i + 1))
      : e.key === "ArrowUp" ? (i < 0 ? gefiltert.length - 1 : Math.max(0, i - 1))
      : e.key === "Home" ? 0 : e.key === "End" ? gefiltert.length - 1 : -1;
    if (n < 0) return;
    e.preventDefault();
    const z = gefiltert[n];
    if (gemeldet && gemeldet.id !== z.id) setGemeldet(null);
    setWeg(null);
    setGewaehlt(z.id);
    document.getElementById(zeilenId(z.id))?.focus({ preventScroll: true });
    inListeZeigen(z.id);
  };
  /** Dialog „Zu …“: das Angebot mit dem Entwurf wählen (steht es nicht in der Liste, erst Filter und Suche zurück). */
  const zumEntwurf = () => {
    const id = offen;
    setFrage(null);
    if (id === null) return;
    if (!gefiltert.some((z) => z.id === id)) { setReiter("alle"); setFilter("alle"); setSuche(""); }
    setWeg(null);
    setGewaehlt(id);
    // Am Handy steht der Dialog immer in einer offenen Akte — dann bleibt der gemerkte Platz in der Liste, wie er ist.
    if (istHandy()) { if (!mobilAkte) listeScroll.current = rollbereich().scrollTop; setMobilAkte(true); }
    entwurfZeigen.current = true;
  };
  /** Eine Kachel: „Offen + eingereicht“ / „Zur Prüfung eingereicht“ wählen den Reiter, „Rückruf fällig“ / „Noch kein Ergebnis“
   *  filtern über ALLE Angebote (wie vorher über alle offenen). Noch einmal tippen führt bei jeder zurück zu „Offen + eingereicht“. */
  const kachel = (k: KachelArt) => {
    const [r, f] = kachelAn(k) ? KACHEL_ZIEL.aktuell : KACHEL_ZIEL[k];
    setReiter(r); setFilter(f); setKachelTipp((n) => n + 1);
  };
  const kachelAn = (k: KachelArt) => { const [r, f] = KACHEL_ZIEL[k]; return f === "alle" ? reiter === r && filter === "alle" : filter === f; };
  /** Ein Reiter (E-579): Stand der Angebote. Der Kachel-Filter bleibt, die Zähler zeigen, was dann übrig ist. */
  const reiterWaehlen = (r: Reiter) => { setReiter(r); };
  const sucheLeeren = () => { setSuche(""); sucheRef.current?.focus({ preventScroll: true }); };
  /** Tippen sucht im ganzen Reiter: Steht ein Kachel-Filter (Rückruf, ohne Ergebnis), fällt er beim ersten Zeichen weg. */
  const sucheAendern = (v: string) => {
    if (v && !suche && !istHandy()) setHalteHoehe(platzRef.current?.offsetHeight ?? 0);
    if (v.trim() && !suche.trim() && filter !== "alle") setFilter("alle");
    setSuche(v);
  };
  /** Aus dem Satz „passt nicht mehr zu dieser Ansicht“: dasselbe Angebot unter „Alle“ zeigen (am Handy gleich seine Akte). */
  const alleOffenenZeigen = () => {
    setReiter("alle"); setFilter("alle"); setSuche("");
    if (istHandy() && weg) {
      listeScroll.current = rollbereich().scrollTop;
      setMobilAkte(true);
      window.requestAnimationFrame(() => { rollbereich().scrollTo({ top: 0 }); akteTitelRef.current?.focus({ preventScroll: true }); });
    } else fokusListe.current = true;
  };

  const stand = uhrzeit(geladenAm);
  const heuteRueckruf = zahlen.rueckruf - zahlen.ueberfaellig;
  const kacheln: { k: KachelArt; zahl: number; ton: Ton; satz: string }[] = [
    { k: "aktuell", zahl: zahlen.aktuell, ton: zahlen.aktuell ? "blau" : "still", satz: zahlen.aktuell === 1 ? "Angebot ohne Auftrag" : "Angebote ohne Auftrag" },
    { k: "eingereicht", zahl: zahlen.eingereicht, ton: zahlen.eingereicht ? "gruen" : "still",
      satz: zahlen.eingereicht ? "Justin entscheidet binnen sieben Tagen" : "nichts wartet auf Justin" },
    { k: "rueckruf", zahl: zahlen.rueckruf, ton: zahlen.ueberfaellig ? "rot" : zahlen.rueckruf ? "warn" : "still",
      satz: zahlen.ueberfaellig ? `${zahlen.ueberfaellig} überfällig${heuteRueckruf ? ` · ${heuteRueckruf} heute` : ""}` : zahlen.rueckruf ? "heute anrufen" : "kein Rückruf fällig" },
    { k: "ohne", zahl: zahlen.ohne, ton: zahlen.ohne ? "blau" : "still", satz: zahlen.ohne ? "hier noch nichts eingetragen" : "überall steht ein Ergebnis" },
  ];
  /** So heißt die gerade gezeigte Liste: „Offen + eingereicht“ oder „Rückruf fällig · Alle“. */
  const ansicht = filter === "alle" ? REITER_NAME[reiter] : reiter === "alle" ? FILTER_NAME[filter] : `${FILTER_NAME[filter]} · ${REITER_NAME[reiter]}`;
  // Tab-Stopp der Liste: die gewählte Zeile — ist keine gewählt (Satz „nicht mehr offen“), die erste.
  const tabId = zeile?.id ?? gefiltert[0]?.id ?? null;
  const akteLeerText = gefiltert.length === 0
    ? (q ? "Kein Angebot gewählt – zu deiner Suche passt hier keins. Links kannst du die Suche leeren."
      : `Kein Angebot gewählt – unter „${ansicht}“ steht gerade keins. Links geht es zu den anderen.`)
    : "Wähl links ein Angebot – hier steht dann alles dazu.";

  return (
    <div className={`on-seite r-global-angebote${mobilAkte ? " akte-offen" : ""}${neuerRahmen ? "" : " im-alten-rahmen"}`} data-fiaon="global-angebote">
      <Seitenkopf
        auge="FIAON Global"
        titel="Offene Angebote"
        unter="Anrufen, dann eintragen, wie es war. Das bleibt intern – der Kunde sieht es nie."
        tun={(
          <div className="r-global-angebote-tun">
            <div className="r-global-angebote-tun-reihe">
              <Link href="/agent/global" className="on-leise-knopf r-global-angebote-zu-global"><Pfeil links />Zurück zu Global</Link>
              {zustand === "ok" && (
                <button type="button" className="on-leise-knopf r-global-angebote-neu" aria-disabled={laedtNeu} onClick={() => void laden()}>
                  <Drehpfeil an={laedtNeu} />{laedtNeu ? "Lädt …" : "Aktualisieren"}
                </button>
              )}
            </div>
            {zustand === "ok" && (aktFehler
              ? <p className="on-fehlertext r-global-angebote-stand-fehler" role="alert">Aktualisieren ging nicht: {aktFehler} Die Liste zeigt den Stand von {stand} Uhr.</p>
              : <p className={`r-global-angebote-stand${aktGut ? " gut" : ""}`}>
                  {aktGut ? <><Haken />Aktualisiert · Stand {stand} Uhr</>
                    : offen !== null || mobilAkte ? <>Stand {stand} Uhr · pausiert, solange {offen !== null ? "ein Eintrag" : "ein Angebot"} offen ist</>
                    : <>Stand {stand} Uhr · lädt alle 2 Minuten von selbst</>}
                </p>)}
          </div>
        )}
      />

      {zustand === "laedt" && (
        <div className="r-global-angebote-laedt" aria-busy="true" aria-label="Angebote werden geladen">
          <div className="r-global-angebote-laedt-kacheln">{[0, 1, 2, 3].map((i) => <div key={i} className="on-skelett r-global-angebote-skelett-kachel" />)}</div>
          <div className="on-skelett r-global-angebote-skelett-platz" />
        </div>
      )}

      {zustand === "kein_zugriff" && (
        <Ruhig titel="Die offenen Angebote sieht die zuständige Person für FIAON Global und die Leitung." rolle="status">
          <p>Deine Firmenkontakte findest du im Raum Firmen.</p>
          <Link href="/agent/firmen" className="on-knopf">Zum Raum Firmen <Pfeil /></Link>
        </Ruhig>
      )}

      {zustand === "fehler" && (
        <Ruhig titel="Die Angebote lassen sich gerade nicht laden." rolle="alert">
          <p>{satz(fehlerText || "Der Server hat nicht geantwortet.")} Versuch es gleich noch einmal – es ist nichts verloren.</p>
          <button type="button" className="on-knopf r-global-angebote-nochmal" aria-disabled={laedtNeu} onClick={() => void laden()}>
            <Drehpfeil an={laedtNeu} />{laedtNeu ? "Lädt …" : "Noch einmal laden"}
          </button>
          {nochmalFehler > 0 && !laedtNeu && (
            <p className="on-fehlertext" key={nochmalFehler}>Auch der Versuch um {uhrzeit(nochmalFehler)} Uhr ging nicht. Prüf deine Verbindung oder versuch es in einer Minute noch einmal.</p>
          )}
        </Ruhig>
      )}

      {zustand === "ok" && (
        <>
          {/* ── C · DIE VIER KACHELN — Überblick und zugleich Abkürzung zu Reiter bzw. Filter der Liste ── */}
          <section className="on-kennzahlen r-global-angebote-kacheln" aria-label="Überblick – tipp eine Kachel an, um die Liste zu filtern" data-fiaon="ga-kacheln">
            {kacheln.map((k, i) => {
              const an = kachelAn(k.k);
              return (
                <button key={k.k} type="button" className="on-kennzahl r-global-angebote-kachel" style={{ ["--i" as any]: i + 1 }} aria-pressed={an} data-kachel={k.k}
                        aria-label={`${KACHEL_NAME[k.k]}: ${k.zahl} – ${k.satz}. ${an ? "Wird in der Liste gezeigt." : "In der Liste zeigen."}`} onClick={() => kachel(k.k)}>
                  <span>{KACHEL_NAME[k.k]}</span>
                  <i className={`on-punkt-farbe ${k.ton} r-global-angebote-kachel-punkt${k.ton === "rot" ? " r-global-angebote-puls" : ""}`} aria-hidden="true" />
                  <b><Zahl n={k.zahl} /></b>
                  <small>{k.satz}</small>
                  <em className="r-global-angebote-kachel-fuss">{an ? <><Haken />Wird gezeigt</> : <>In der Liste zeigen<i aria-hidden="true">›</i></>}</em>
                </button>
              );
            })}
          </section>

          {/* Handy: zurück zur Liste — über der Karte, wie im Vorbild (vorher lag der Knopf in der Akte). */}
          {mobilAkte && zeile && <button type="button" className="r-global-angebote-zurueck" onClick={zurueck}><Pfeil links />Alle Angebote</button>}

          {/* ── B · DER ARBEITSPLATZ: links die Liste, rechts die Akte (.bo-tafel = Ziel des Rundgangs) ── */}
          <section ref={platzRef} className={`on-arbeitsplatz bo-tafel r-global-angebote-platz${mobilAkte ? " akte-offen" : ""}${zeilen.length === 0 ? " leer" : ""}${erst ? " erst" : ""}`} aria-label="Offene Angebote"
                   style={suche && halteHoehe ? { minHeight: halteHoehe } : undefined}>
            {zeilen.length === 0 ? (
              <div className="on-leer r-global-angebote-leer" role="status">
                <span className="on-leer-zeichen" aria-hidden="true"><Haken gross /></span>
                <b>Gerade ist kein Angebot offen.</b>
                <p>Neue Angebote erscheinen hier, sobald sie verschickt sind.</p>
              </div>
            ) : (
              <>
                <div className="on-arbeitsplatz-liste r-global-angebote-liste" data-fiaon="ga-liste">
                  <div className="r-global-angebote-suche">
                    <label className="on-suchfeld">
                      <Lupe />
                      <span className="on-nur-leser">Angebote durchsuchen</span>
                      <input ref={sucheRef} type="search" value={suche} onChange={(e) => sucheAendern(e.target.value)}
                             onKeyDown={(e) => { if (e.key === "Escape" && suche) { e.preventDefault(); setSuche(""); } }}
                             placeholder="Name, Firma, Telefon, Nummer" title="Sucht nach Name, Firma, E‑Mail, Telefon und Angebotsnummer" aria-describedby="ga-such-satz" />
                    </label>
                    {suche && (
                      <button type="button" className="r-global-angebote-suche-leeren" aria-label="Suche leeren" title="Suche leeren" onClick={sucheLeeren}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                      </button>
                    )}
                  </div>
                  {/* E-579: die Reiter nach Stand — mit Zählern MIT der Suche (Reiter und Liste widersprechen sich nie). */}
                  <div ref={reiterRef} className="r-global-angebote-reiter bo-reiter" role="group" aria-label="Angebote nach Stand" data-fiaon="ga-reiter">
                    {REITER.map((r) => (
                      <button key={r.key} type="button" aria-pressed={reiter === r.key} data-reiter={r.key} onClick={() => reiterWaehlen(r.key)}
                              aria-label={`${r.text}: ${zahl[r.key]}`} title={r.text}>
                        {r.kurz}<small>{zahl[r.key]}</small>
                      </button>
                    ))}
                  </div>
                  <p className="r-global-angebote-satz" id="ga-such-satz" aria-live="polite">
                    {q
                      ? <><b>{gefiltert.length} von {imFilter.length}</b> in „{ansicht}“ {gefiltert.length === 1 ? "passt" : "passen"} zu „{qText}“.
                          {gefiltert.length > 0 && <> <button type="button" className="on-text-knopf" onClick={sucheLeeren}>Suche leeren</button></>}</>
                      : <><b>{ansicht} · {imFilter.length === 1 ? "1 Angebot" : `${imFilter.length} Angebote`}.</b> {filter === "alle" ? REITER_SATZ[reiter] : FILTER_SATZ[filter]}</>}
                  </p>
                  {wegZeigen && <WegSatz weg={wegZeigen} inListe refEl={wegListeRef} alleZeigen={alleOffenenZeigen} />}
                  {!zeile && !wegZeigen && gemeldetAnders && <p ref={gutRef} className="on-gut r-global-angebote-gut" role="status" tabIndex={-1}><Haken /><span>{gemeldetAnders.name}: {gemeldetAnders.text}</span></p>}

                  {gefiltert.length === 0 ? (
                    <div className="on-leer r-global-angebote-leer klein" role="status">
                      <span className="on-leer-zeichen" aria-hidden="true">{q ? <Lupe /> : <Haken gross />}</span>
                      {/* E-579: Treffer in anderen Reitern stehen als Knöpfe da — nie ein leeres „nichts gefunden“, wenn es woanders etwas gibt. */}
                      <b>{q ? `Nichts zu „${qText}“ in „${ansicht}“.`
                        : filter === "rueckruf" ? "Gerade ist hier kein Rückruf fällig." : filter === "ohne" ? "Hier steht bei jedem Angebot ein Ergebnis."
                        : reiter === "eingereicht" ? "Gerade ist nichts zur Prüfung eingereicht." : reiter === "beendet" ? "Kein Angebot ist abgelaufen."
                        : "In diesem Reiter steht nichts."}</b>
                      {andere.length > 0 ? (
                        <p className="r-global-angebote-andere"><span>{q ? "Treffer in:" : "Angebote gibt es unter:"}</span>
                          {andere.map((r) => (
                            <button key={r.key} type="button" className="on-leise-knopf klein" onClick={() => { fokusListe.current = true; reiterWaehlen(r.key); }}>
                              {r.text} ({zahl[r.key]})
                            </button>
                          ))}
                        </p>
                      ) : <p>{q ? "Prüf die Schreibweise oder such nach der E-Mail oder der Nummer." : filter !== "alle" ? "Ohne den Filter siehst du alle Angebote dieses Reiters." : "Wähl einen anderen Reiter."}</p>}
                      {filter !== "alle" ? (
                        <button type="button" className="on-leise-knopf" onClick={() => { fokusListe.current = true; setFilter("alle"); }}>Filter „{FILTER_NAME[filter]}“ aufheben</button>
                      ) : q ? (
                        <button type="button" className="on-leise-knopf" onClick={sucheLeeren}>Suche leeren</button>
                      ) : reiter !== "alle" ? (
                        <button type="button" className="on-leise-knopf" onClick={() => { fokusListe.current = true; reiterWaehlen("alle"); }}>Alle zeigen</button>
                      ) : null}
                    </div>
                  ) : (
                    <>
                      <div ref={listeRef} key={`${reiter}|${filter}`} className="r-global-angebote-zeilen" role="listbox" aria-label={`Angebote: ${ansicht}`} onKeyDown={tasten} onScroll={kanten}>
                        {gefiltert.map((z, i) => {
                          const an = z.id === zeile?.id;
                          const le = z.letztesErgebnis;
                          return (
                            <button key={z.id} id={zeilenId(z.id)} type="button" role="option" aria-selected={an} tabIndex={z.id === tabId ? 0 : -1} title={anzeigeName(z)}
                                    className={`on-zeile r-global-angebote-zeile${an ? " an" : ""}`} style={{ ["--i" as any]: Math.min(i, 14) }} onClick={() => waehlen(z.id)}>
                              <i className={`on-punkt-farbe ${zeilenTon(z, heute)}${pulst(z)}${sperrRing(z)}`} aria-hidden="true" />
                              <span className="on-zeile-text">
                                <b>{anzeigeName(z)}</b>
                                <small>{gueltigKurz(z, heute)} · zuletzt: {le ? ergebnisText(le) : "noch kein Ergebnis"}</small>
                                {z.fortschritt && (z.fortschritt.begonnen || z.fortschritt.zuletztAm) && gruppeVon(z) === "offen" && <small className="r-global-angebote-stand" data-fiaon="ga-stand"><i className={`on-punkt-farbe ${z.fortschritt.gerade ? "gruen" : "blau"}`} aria-hidden="true" />{z.fortschritt.gerade ? "Gerade auf der Seite · " : ""}{pruefStandKurz(z.fortschritt)}</small>}
                              </span>
                              <span className="on-zeile-meta r-global-angebote-marke">
                                {zeilenMarke(z, heute)}
                                {offen === z.id && entwurf && <em className="r-global-angebote-entwurf">Entwurf</em>}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <ul className="r-global-angebote-legende" aria-label="Was die Punkte heißen">
                        <li><i className="on-punkt-farbe gruen" aria-hidden="true" />eingereicht – Justin entscheidet</li>
                        <li><i className="on-punkt-farbe rot" aria-hidden="true" />Rückruf überfällig</li>
                        <li><i className="on-punkt-farbe warn" aria-hidden="true" />Rückruf heute oder läuft bald ab</li>
                        <li><i className="on-punkt-farbe blau" aria-hidden="true" />offen, noch Zeit</li>
                        <li><i className="on-punkt-farbe still" aria-hidden="true" />abgelaufen</li>
                        {gefiltert.some((z) => !!z.kontaktSperre) && <li><i className="on-punkt-farbe rot r-global-angebote-gesperrt" aria-hidden="true" />gesperrt – nicht mehr anrufen</li>}
                      </ul>
                      <p className="r-global-angebote-tasten">↑ ↓ wählt ein Angebot</p>
                      {zeilen.length >= 300 && <p className="r-global-angebote-tasten">Hier stehen die 300 neuesten Angebote.</p>}
                    </>
                  )}
                </div>

                <section ref={akteRef} className="on-arbeitsplatz-akte r-global-angebote-akte" aria-label="Akte des Angebots" data-fiaon="ga-akte">
                  {zeile ? (
                    <Akte key={zeile.id} z={zeile} heute={heute} tage={tage} offen={offen} form={form} setForm={setForm} sendet={sendet === zeile.id}
                          fehler={fehler?.id === zeile.id ? fehler : null} fehlerWeg={() => setFehler(null)}
                          gemeldet={gemeldet?.id === zeile.id ? gemeldet.text : null} gemeldetAnders={gemeldetAnders}
                          oeffnen={oeffnen} speichern={speichern} laden={laden} laedtNeu={laedtNeu}
                          formRef={formRef} gutRef={gutRef} titelRef={akteTitelRef} ergebnisKnopfRef={ergebnisKnopfRef} />
                  ) : wegZeigen ? (
                    <WegSatz weg={wegZeigen} refEl={wegAkteRef} alleZeigen={alleOffenenZeigen} />
                  ) : (
                    <p className="r-global-angebote-akte-leer">{akteLeerText}</p>
                  )}
                </section>
              </>
            )}
          </section>
        </>
      )}

      {/* Getipptes geht nicht ohne Frage verloren. Erster Knopf (bekommt den Fokus) = der sichere Weg: zurück zum Entwurf.
          Der Baustein Dialog hängt sich selbst an <body> (über Rundgang- und Telefon-Knopf) — keine eigene Hülle mehr. */}
      {frage !== null && (
        <Dialog offen titel="Eintrag verwerfen?" zu={() => setFrage(null)}
                unter={entwurfZeile ? `Bei ${entwurfZeile.kunde} ist etwas eingetragen, aber noch nicht gespeichert.` : "Es ist etwas eingetragen, aber noch nicht gespeichert."}
                fuss={(
                  <>
                    <button type="button" className="on-knopf" onClick={zumEntwurf}>{entwurfZeile ? `Zu ${entwurfZeile.kunde}` : "Zum Entwurf"}</button>
                    <button type="button" className="on-leise-knopf" onClick={() => { const id = frage; setFrage(null); oeffnen(id, true); }}>Verwerfen</button>
                  </>
                )}>
          <p className="r-global-angebote-dialog-satz">
            Verwirfst du den Eintrag, ist er weg. Willst du ihn behalten, geh zurück und tipp dort auf „Speichern“.
          </p>
        </Dialog>
      )}

      {/* Der Rundgang — erklärt Kacheln, Liste und Akte. Nur, wenn es sie gibt (nicht ohne Zugriff, nicht beim Ladefehler). */}
      {zustand === "ok" && <Rundgang raum={RUNDGANG_GLOBAL_ANGEBOTE_RAUM} titel={RUNDGANG_GLOBAL_ANGEBOTE_TITEL} schritte={RUNDGANG_GLOBAL_ANGEBOTE_NEU} />}
    </div>
  );
}

// ═══ DIE AKTE RECHTS (Handy: eigene Seite) ═══════════════════════════════════════════════════════════════════
function Akte({ z, heute, tage, offen, form, setForm, sendet, fehler, fehlerWeg, gemeldet, gemeldetAnders, oeffnen, speichern, laden, laedtNeu, formRef, gutRef, titelRef, ergebnisKnopfRef }: {
  z: Zeile; heute: string; tage: string[]; offen: number | null; form: Form; setForm: (f: Form) => void; sendet: boolean;
  fehler: Fehler | null; fehlerWeg: () => void; gemeldet: string | null; gemeldetAnders: Gemeldet | null;
  oeffnen: (id: number, ohneFrage?: boolean) => void; speichern: (z: Zeile) => Promise<void>; laden: (art?: LadeArt) => Promise<void>; laedtNeu: boolean;
  formRef: MutableRefObject<HTMLDivElement | null>; gutRef: MutableRefObject<HTMLParagraphElement | null>;
  titelRef: MutableRefObject<HTMLHeadingElement | null>; ergebnisKnopfRef: MutableRefObject<HTMLButtonElement | null>;
}) {
  const karte = sichererLink(z.cockpitLink);
  const tel = z.telefon ? telLink(z.telefon) : null;
  const le = z.letztesErgebnis;
  const istOffen = offen === z.id;
  const ton = zeilenTon(z, heute);
  const eingereicht = gruppeVon(z) === "eingereicht";
  return (
    <div className="r-global-angebote-akte-innen">
      {gemeldet && <p ref={gutRef} className="on-gut r-global-angebote-gut" role="status" tabIndex={-1}><Haken /><span>{gemeldet}</span></p>}
      {!gemeldet && gemeldetAnders && (
        <p ref={gutRef} className="on-gut r-global-angebote-gut" role="status" tabIndex={-1}>
          <Haken /><span>{gemeldetAnders.name}: {gemeldetAnders.text} <small>Das Angebot steht jetzt nicht mehr in dieser Liste.</small></span>
        </p>
      )}

      <span className="r-global-angebote-akte-auge">{ANGEBOT_ART_TEXT[z.art] ?? "Angebot"} · <span className="r-global-angebote-nr">{z.angebotRef}</span></span>
      <h2 className="r-global-angebote-akte-titel" ref={titelRef} tabIndex={-1}>{z.kunde}</h2>
      {z.firma && z.firma !== z.kunde && <p className="r-global-angebote-akte-unter">{z.firma}</p>}
      <div className="r-global-angebote-chips">
        {/* E-579: eingereicht (unterschrieben bzw. zur Prüfung) — Justin entscheidet bis zur Frist; sonst die Gültigkeit. */}
        {eingereicht ? (
          <span className="on-marke-chip r-global-angebote-chip" data-fiaon="ga-eingereicht"><i className="on-punkt-farbe gruen" aria-hidden="true" />{eingereichtSatz(z, heute)}</span>
        ) : (
          <span className="on-marke-chip r-global-angebote-chip">
            <i className={`on-punkt-farbe ${z.abgelaufen ? "still" : ton === "warn" && !z.rueckruf ? "warn" : "blau"}`} aria-hidden="true" />{gueltigLang(z, heute)}
          </span>
        )}
        {z.rueckruf && (
          <span className="on-marke-chip r-global-angebote-chip">
            <i className={`on-punkt-farbe ${z.rueckruf === "ueberfaellig" ? "rot" : "warn"}`} aria-hidden="true" />
            {z.rueckruf === "ueberfaellig" ? "Rückruf überfällig" : "Rückruf heute"}{le?.rueckrufUm ? ` · ${rueckrufWann(le.rueckrufUm)}` : ""}
          </span>
        )}
        {/* E-580: „Nicht mehr kontaktieren“ — kein Anruf mehr; das Angebot bleibt sichtbar, bis Justin es schließt. */}
        {z.kontaktSperre && (
          <span className="on-marke-chip r-global-angebote-chip" data-fiaon="kontakt-sperre" title={z.kontaktSperre}>
            <i className="on-punkt-farbe rot" aria-hidden="true" />{KONTAKT_SPERRE_WORTE.marke} · {z.kontaktSperre}
          </span>
        )}
      </div>

      <div className="r-global-angebote-knoepfe" data-fiaon="ga-knoepfe">
        {tel && <a href={tel} className={`${z.kontaktSperre ? "on-leise-knopf" : "on-knopf"} r-global-angebote-anrufen`} title={z.kontaktSperre ? KONTAKT_SPERRE_WORTE.marke : "Öffnet die Telefon-App deines Geräts"} aria-label={`${z.kunde} anrufen: ${z.telefon}`}>Anrufen</a>}
        {z.email && <a href={`mailto:${z.email}`} className="on-leise-knopf" title="Öffnet dein Mailprogramm" aria-label={`E-Mail an ${z.kunde} schreiben`}>{EMAIL} schreiben</a>}
        {karte && <Link href={karte} className="on-leise-knopf" title="Öffnet die zugeordnete Karte im Raum Firmen">Karte im Raum Firmen</Link>}
        {/* E-579: Ein unterschriebener Auftrag (E-540) nimmt kein Ergebnis mehr an — der Schreibweg gilt nur für offene Angebote. */}
        {z.unterschrieben ? <small className="bo-hinweis">Unterschrieben – hier trägst du kein Ergebnis mehr ein. Justin entscheidet.</small> : (
          <button ref={ergebnisKnopfRef} type="button" className={!tel && !istOffen ? "on-knopf" : "on-leise-knopf"} aria-expanded={istOffen} aria-controls={`ga-form-${z.id}`} onClick={() => oeffnen(z.id)}>
            {istOffen ? "Schließen" : "Ergebnis eintragen"}
          </button>
        )}
      </div>
      {z.fortschritt && !eingereicht && <PruefStandKarte f={z.fortschritt} name={z.kunde} />}
      {(!tel || !z.email || !karte) && (
        <ul className="r-global-angebote-fehlt">
          {!tel && (z.email
            ? <li>Keine Telefonnummer hinterlegt – schreib eine {EMAIL}{karte ? " oder schau in die Karte im Raum Firmen" : ""}.</li>
            : <li>Keine Telefonnummer und keine {EMAIL} hinterlegt{karte ? " – schau in die Karte im Raum Firmen" : ""}.</li>)}
          {tel && !z.email && <li>Keine {EMAIL}-Adresse hinterlegt.</li>}
          {!karte && <li>Keine Karte im Raum Firmen sicher zugeordnet – dein Ergebnis bleibt am Angebot, ein Rückruf kommt als Aufgabe unter Tasks.</li>}
        </ul>
      )}

      {offen === z.id && !z.unterschrieben && (
        <ErgebnisFormular z={z} tage={tage} form={form} setForm={setForm} sendet={sendet} fehler={fehler} fehlerWeg={fehlerWeg}
                          oeffnen={oeffnen} speichern={speichern} laden={laden} laedtNeu={laedtNeu} formRef={formRef} />
      )}

      <dl className="r-global-angebote-fakten">
        <div className="r-global-angebote-fakt"><dt>Telefon</dt><dd>{z.telefon ?? <span className="leise">keine Nummer</span>}</dd></div>
        <div className="r-global-angebote-fakt"><dt>{EMAIL}</dt><dd>{z.email ?? <span className="leise">keine Adresse</span>}</dd></div>
      </dl>

      <section className="r-global-angebote-zuletzt" aria-labelledby={`ga-zuletzt-${z.id}`}>
        <h3 id={`ga-zuletzt-${z.id}`}>Zuletzt</h3>
        {le ? (
          <>
            <p className="r-global-angebote-zuletzt-was">
              <i className={`on-punkt-farbe ${le.ergebnis === "erreicht" ? "gruen" : le.ergebnis === "rueckruf" ? "warn" : "still"}`} aria-hidden="true" />
              <span>{ergebnisText(le)}{le.rueckrufUm ? ` · Rückruf ${rueckrufWann(le.rueckrufUm)}` : ""}</span>
            </p>
            <p className="r-global-angebote-zuletzt-wer">{zeitText(le.am)}{le.wer ? ` · ${le.wer}` : ""}</p>
            {le.notiz && <blockquote className="r-global-angebote-zuletzt-notiz">„{le.notiz}“</blockquote>}
          </>
        ) : (
          <p className="r-global-angebote-zuletzt-leer">{z.unterschrieben ? "Noch kein Ergebnis eingetragen. Der Auftrag ist unterschrieben – Justin entscheidet." : "Noch kein Ergebnis eingetragen. Nach dem Anruf: „Ergebnis eintragen“."}</p>
        )}
      </section>
    </div>
  );
}

// ═══ DAS ERGEBNIS-FORMULAR (derselbe Weg wie vorher: POST /agent/global/angebote/:id/kontakt) ════════════════
function ErgebnisFormular({ z, tage, form, setForm, sendet, fehler, fehlerWeg, oeffnen, speichern, laden, laedtNeu, formRef }: {
  z: Zeile; tage: string[]; form: Form; setForm: (f: Form) => void; sendet: boolean; fehler: Fehler | null; fehlerWeg: () => void;
  oeffnen: (id: number, ohneFrage?: boolean) => void; speichern: (z: Zeile) => Promise<void>; laden: (art?: LadeArt) => Promise<void>; laedtNeu: boolean;
  formRef: MutableRefObject<HTMLDivElement | null>;
}) {
  const id = z.id;
  const laenge = form.notiz.replace(/\s+/g, " ").trim().length;   // so zählt auch der Server (Leerzeichen zusammengefasst)
  const mitKarte = !!z.firmaId;
  const mitZaehler = mitKarte && (form.ergebnis === "erreicht" || form.ergebnis === "rueckruf");
  const pflicht = form.ergebnis === "sonstiges";
  const fehlerRueckruf = fehler?.feld === "rueckruf" ? fehler : null;
  const fehlerNotiz = fehler?.feld === "notiz" ? fehler : null;
  const fehlerSonst = fehler && !fehlerRueckruf && !fehlerNotiz ? fehler : null;
  // Wird ein Ergebnis gewählt und kommen dadurch Felder dazu (Rückruf), bleibt das Formular ganz im freien Bild.
  const wahl = (e: KontaktErgebnis) => {
    setForm({ ...form, ergebnis: e }); fehlerWeg();
    window.requestAnimationFrame(() => { const f = formRef.current; if (f) { const fr = frei(); insBild(f, fr.oben, fr.unten); } });
  };
  return (
    <div className="r-global-angebote-form" id={`ga-form-${id}`} ref={formRef} tabIndex={-1} role="group" aria-labelledby={`ga-form-titel-${id}`} data-fiaon="ga-form">
      <h3 id={`ga-form-titel-${id}`}>Was kam beim Anruf heraus?</h3>
      <div className="on-wahl r-global-angebote-wahl" role="group" aria-label="Ergebnis des Anrufs">
        {KONTAKT_ERGEBNISSE.map((e) => (
          <button key={e} type="button" aria-pressed={form.ergebnis === e} onClick={() => wahl(e)}>{KONTAKT_TEXT[e]}</button>
        ))}
      </div>
      {form.ergebnis === "rueckruf" && (
        <div className="r-global-angebote-reihe">
          {/* Der Fehlersatz steht direkt unter dem Tag (vorher unter dem ganzen Raster — am Handy unter „Uhrzeit“). */}
          <div className="r-global-angebote-zelle">
            <label className="on-feld" htmlFor={`ga-tag-${id}`}>
              <span>Tag für den Rückruf</span>
              <select id={`ga-tag-${id}`} className="on-eingabe" value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })}
                      aria-invalid={!!fehlerRueckruf} aria-describedby={fehlerRueckruf ? `ga-fehler-rueckruf-${id}` : undefined}>
                <option value="">Tag wählen …</option>
                {tage.map((t) => <option key={t} value={t}>{tagKurz(t)}</option>)}
              </select>
            </label>
            {fehlerRueckruf && <p className="on-fehlertext r-global-angebote-fehler" id={`ga-fehler-rueckruf-${id}`} role="alert">{fehlerRueckruf.text}</p>}
          </div>
          <label className="on-feld" htmlFor={`ga-zeit-${id}`}>
            <span>Uhrzeit (freiwillig)</span>
            <select id={`ga-zeit-${id}`} className="on-eingabe" value={form.zeit} onChange={(e) => setForm({ ...form, zeit: e.target.value })}>
              <option value="">ohne Uhrzeit</option>
              {RUECKRUF_ZEITEN.map((t) => <option key={t} value={t}>{t} Uhr</option>)}
            </select>
          </label>
        </div>
      )}
      <label className="on-feld" htmlFor={`ga-notiz-${id}`}>
        <span>Notiz {pflicht ? <em className="r-global-angebote-pflicht">(Pflicht)</em> : mitZaehler ? "(bei einem Business-Lead Pflicht)" : "(freiwillig)"}</span>
        <textarea id={`ga-notiz-${id}`} className="on-eingabe" value={form.notiz} maxLength={1000} onChange={(e) => setForm({ ...form, notiz: e.target.value })}
                  aria-invalid={!!fehlerNotiz} aria-describedby={[fehlerNotiz ? `ga-fehler-notiz-${id}` : "", mitZaehler ? `ga-zaehler-${id}` : ""].filter(Boolean).join(" ") || undefined}
                  placeholder={pflicht ? "Was war? Zum Beispiel: will erst mit dem Steuerberater sprechen." : "Kurze Notiz – was wurde gesagt?"} />
      </label>
      {fehlerNotiz && <p className="on-fehlertext r-global-angebote-fehler" id={`ga-fehler-notiz-${id}`} role="alert">{fehlerNotiz.text}</p>}
      {mitZaehler && (
        <p className={`r-global-angebote-zaehler${laenge >= 40 ? " gut" : ""}`} id={`ga-zaehler-${id}`}>
          {laenge >= 40 && <Haken />}<span><span className="r-global-angebote-zahl">{laenge}</span> Zeichen{laenge >= 40 ? " – reicht auch für einen Business-Lead" : " · ein Business-Lead braucht mindestens 40"}</span>
        </p>
      )}
      {mitKarte && (form.ergebnis === "erreicht" || form.ergebnis === "rueckruf") && (
        <p className="r-global-angebote-hinweis">Geht auch an die Karte im Raum Firmen.</p>
      )}
      {mitKarte && (form.ergebnis === "nicht_erreicht" || form.ergebnis === "sonstiges") && (
        <p className="r-global-angebote-hinweis">{form.ergebnis === "sonstiges" ? "Geht als Notiz auch an die Karte im Raum Firmen." : "Geht auch an die Karte im Raum Firmen."}</p>
      )}
      {!mitKarte && form.ergebnis === "rueckruf" && (
        <p className="r-global-angebote-hinweis">Ohne Karte kommt die Erinnerung als Aufgabe unter Tasks – am Tag des Rückrufs.</p>
      )}
      {fehlerSonst && (
        <div className="r-global-angebote-fehlerzeile" role="alert">
          <p className="on-fehlertext">{fehlerSonst.text}</p>
          {fehlerSonst.neuLaden && (
            <button type="button" className="on-leise-knopf klein r-global-angebote-neuladen" aria-disabled={laedtNeu} onClick={() => void laden()}>
              <Drehpfeil an={laedtNeu} />{laedtNeu ? "Lädt …" : "Liste neu laden"}
            </button>
          )}
        </div>
      )}
      <div className="r-global-angebote-fuss">
        <button type="button" className="on-knopf" disabled={sendet || !form.ergebnis} aria-describedby={!form.ergebnis ? `ga-warum-${id}` : undefined} onClick={() => void speichern(z)}>
          {sendet ? "Speichert …" : "Speichern"}
        </button>
        <button type="button" className="on-leise-knopf" disabled={sendet} onClick={() => oeffnen(z.id)}>Abbrechen</button>
        {!form.ergebnis && <span className="r-global-angebote-warum" id={`ga-warum-${id}`}>Erst ein Ergebnis wählen.</span>}
      </div>
    </div>
  );
}

// ═══ KLEINE TEILE ════════════════════════════════════════════════════════════════════════════════════════════
/** Das gewählte Angebot ist nach dem Neuladen nicht mehr da — statt still einen anderen Kunden zu zeigen (Fix-Runde 1). */
function WegSatz({ weg, refEl, inListe, alleZeigen }: { weg: Weg; refEl: MutableRefObject<HTMLDivElement | null>; inListe?: boolean; alleZeigen: () => void }) {
  return (
    <div ref={refEl} className={`r-global-angebote-weg${inListe ? " in-liste" : ""}`} role="status" tabIndex={-1}>
      <span className="r-global-angebote-weg-zeichen" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5h.01" /></svg>
      </span>
      <div className="r-global-angebote-weg-text">
        {weg.inListe ? (
          <>
            <b>{weg.name || "Das Angebot"} passt nicht mehr zu dieser Ansicht.</b>
            <p>Es ist weiter in der Liste – eben hat sich daran etwas geändert. Unter „Alle“ findest du es.</p>
            <button type="button" className="on-leise-knopf klein" onClick={alleZeigen}>Unter „Alle“ zeigen</button>
          </>
        ) : (
          <>
            <b>{weg.name ? `Das Angebot von ${weg.name} ist nicht mehr offen.` : "Dieses Angebot ist nicht mehr offen."}</b>
            <p>Vermutlich wurde es eben angenommen oder geändert.{weg.ungespeichert ? " Dein Eintrag dazu ist nicht gespeichert." : ""} Wähl ein anderes Angebot aus der Liste.</p>
          </>
        )}
      </div>
    </div>
  );
}
function Ruhig({ titel, rolle, children }: { titel: string; rolle: "status" | "alert"; children: ReactNode }) {
  return (
    <section className="r-global-angebote-still" role={rolle}>
      <span className="r-global-angebote-still-zeichen" aria-hidden="true">
        {rolle === "status"
          ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
          : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5h.01" /></svg>}
      </span>
      <b>{titel}</b>
      {children}
    </section>
  );
}
function Haken({ gross }: { gross?: boolean }) {
  const g = gross ? 20 : 14;
  return <svg className="r-global-angebote-haken" width={g} height={g} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}
function Pfeil({ links }: { links?: boolean }) {
  return <svg className="r-global-angebote-pfeil" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={links ? "M15 18l-6-6 6-6" : "M9 6l6 6-6 6"} /></svg>;
}
function Lupe() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>;
}
function Drehpfeil({ an }: { an: boolean }) {
  return (
    <svg className={`r-global-angebote-dreh${an ? " an" : ""}`} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" />
    </svg>
  );
}
