// ═══════════════════════════════════════════════════════════════════════════
// /agent/backoffice — DAS BACK OFFICE FÜR FIAON GLOBAL (E-554, 08.12.2026) · im neuen Office-Stil (E-567, 09.12.2026)
//
// Aus dem Team-Treffen am 08.12.2026: Das Back Office bestellt beim US-Gründungspartner (Gründung, Post,
// Agent-Wechsel, Löschung), richtet die US-Telefonnummern ein und pflegt die Kundenportale. Diese Seite zeigt
// alle LAUFENDEN Global-Aufträge auf einen Blick: Firma, Kunde, bezahlt am, Stand der Stationen, nächster Schritt,
// die eigenen offenen Aufgaben — und je Auftrag „Akte öffnen“ und „Gründung bestellen“.
//
// E-567 (Justin, 09.12.2026: „Mischung aus B und C … nichts mehr Blaues … jeder Knopf … 100 % … Scrollverhalten“):
//   C  Oben drei Kacheln mit dünner Zahl. Sie sind zugleich der Filter: „Wartet auf dich“ (Vorgabe), „Alle laufenden“,
//      „Gründung bestellen“ (nur im Browser gefiltert).
//   B  Darunter der Arbeitsplatz: links Suche und Liste (ein Punkt je Auftrag), rechts die Akte des gewählten Auftrags —
//      was du jetzt tust, deine Aufgaben, Schritt, Frist, Stationen, „Gründung bestellen“, „Akte öffnen“.
//      Am Handy: Liste → Akte mit „Zurück zur Liste“ (die Zurück-Geste des Handys schließt die Akte ebenso).
//   Filter, Suche und gewählter Auftrag stehen in der Adresse (?filter=…&q=…&ref=…): Wer aus der Akte zurückkommt,
//   landet wieder beim selben Auftrag. Die Liste frischt sich leise auf (alle zwei Minuten, beim Zurückkommen ins Fenster).
//   Rückmeldungen stehen immer im Bild (useMeldung) UND an der Stelle, an der geklickt wurde.
//
// E-567 Prüfrunde 1 (10.12.2026, drei Prüfer):
//   · „Start ab …“ mit eigener Aufgabe: Die Aufgabe steht wieder in der Akte (vorher nur der Start-Satz).
//   · Fällt der gewählte Auftrag beim Auffrischen weg, wechselt die Akte nie still: Hinweis + Meldung; am Handy schließt
//     die Akte (zurück in die Liste), am Rechner sagt der Hinweis oben in der Akte, dass jetzt der nächste Auftrag steht.
//   · Ein alter Fehlersatz am „Aktualisieren“ verschwindet, sobald die Liste wieder frisch ist („Wieder aktuell“).
//   · Nur EIN Laden zur Zeit (Fokus + „sichtbar“ kamen doppelt), nur die jüngste Antwort zählt.
//   · Klick auf „Back Office“ in der Leiste = frischer Anfang (Adresse ohne Filter/Suche/Auswahl gilt).
//   · Die Adresse wird aus location.search gelesen — wouter entschlüsselt mit unescape(), Umlaute und „&“ gingen kaputt.
//   · Rundgang erst, wenn die Liste steht; am Handy schließt er zuerst die Akte (dort sind die Kacheln ausgeblendet).
//
// E-567 Prüfrunde 2 (21.12.2026): Handy „Zurück zur Liste“ kennt die Stelle auch nach dem Umweg über die Global-Akte (sie steht
//   im Verlaufs-Eintrag, vorher war sie nach dem Neuaufbau 0) · überfällige Aufgabe = roter Punkt in der Liste · die Suche
//   vergleicht am Wortanfang und nicht mehr im Hilfetext · Stationen-Punkte in denselben Tönen wie der Balken · am Handy stehen
//   die Knöpfe vor „Das machst du jetzt“ und „Zurück zur Liste“ auch am Ende · 403 beim Aktualisieren sagt es.
//
// Wer das sieht: die Leitung und wer in der Einstellung global_backoffice_agent_ids steht (Server:
// GET /api/fiaon/agent/global/backoffice, 403 für alle anderen — dann blendet die Leiste den Raum aus).
// Datensparsam: keine Beträge, keine E-Mail, keine Telefonnummer des Kunden. Die stehen in der Akte.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as TastenEreignis, type ReactNode, type RefObject } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { AgentShell, api, useAgentInfo } from "./shared";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import { berlinTag, tagText, fristLage } from "./global-logik";
import { backofficeZugriffMerken } from "./global-zugriff";
import { backofficeTun, backofficeLaeuftSatz, startBerlinTag, startTagKurz, startTagWort, startTageZwischen, startUhr } from "@shared/fiaon-global-start";
import { useNeueSeite, useMeldung, Seitenkopf, Leer, Zahl, ohneBewegung } from "./office-neu/bausteine";
import "@/styles/office-rundgang.css";
import "@/styles/office-raum-backoffice.css";

interface Station { k: string; s: string; titel: string; backoffice: boolean }
interface Zeile {
  ref: string; firma: string; kunde: string; bezahltAm: string | null;
  stationen: Station[];
  naechsteStation: { k: string; s: string; titel: string } | null;
  offenBeiUns: { k: string; titel: string; nachhalten: boolean }[];
  naechsterSchritt: { text: string; bis?: string } | null;
  naechsteFrist: { titel: string; faelligAm: string } | null;
  meineAufgaben: { id: number; titel: string; faelligAm: string | null; link: string | null }[];
  gruendungOffen: boolean; wartetAufMich: boolean; aktenLink: string; gruendungLink: string;
  /** E-554 Nachbesserung: Übernahme (nichts gründen) und „Start ab“ (Widerrufsfrist — noch nichts bestellen). */
  uebernahme?: boolean; startAb?: string | null;
}
/** mich = wartet auf dich (Vorgabe) · alle = alle laufenden · gruendung = Gründung noch nicht bestellt (E-567, nur im Browser). */
type Filter = "mich" | "alle" | "gruendung";
type Zustand = "laedt" | "ok" | "kein_zugriff" | "fehler";
type Ton = "rot" | "warn" | "gruen" | "blau" | "still";
/** erst = beim Öffnen · knopf = „Aktualisieren“ / „Noch einmal laden“ · leise = von selbst (ohne Ladebild, ohne Meldung). */
type LadeArt = "erst" | "knopf" | "leise";
/** Der gewählte Auftrag fiel nach dem Laden aus der Liste: nur aus diesem Filter (filter) oder aus allen laufenden (ganz). */
interface Weg { ref: string; firma: string; art: "filter" | "ganz"; aktenLink: string | null }
/** Kurz am Knopf: „Aktualisiert“ (nach dem Klick) oder „Wieder aktuell“ (leise geklappt, nachdem der Klick scheiterte). */
type AktGut = "" | "aktualisiert" | "wieder";

const STAND_TEXT: Record<string, string> = { offen: "offen", in_arbeit: "in Arbeit", beantragt: "beantragt – wartet auf die Behörde", erledigt: "erledigt", entfaellt: "entfällt" };

const FILTER: Record<Filter, { titel: string; kachel: string; hinweis: string }> = {
  mich: { titel: "Wartet auf dich", kachel: "Eine Aufgabe oder ein Schritt liegt bei dir.", hinweis: "Hier liegt etwas bei dir. Am längsten bezahlt steht oben." },
  alle: { titel: "Alle laufenden", kachel: "Jeder bezahlte Auftrag, der noch läuft.", hinweis: "Jeder bezahlte Auftrag. Was auf dich wartet, steht oben." },
  gruendung: { titel: "Gründung bestellen", kachel: "Bezahlt – die Gründung ist noch nicht bestellt.", hinweis: "Bezahlt, aber noch nicht beim US-Partner bestellt." },
};
const FILTER_REIHE: Filter[] = ["mich", "alle", "gruendung"];

/** Nur interne Links (/agent/…) werden als Link gesetzt — eine Aufgabe trägt sonst fremden Text. */
const internerLink = (l: string | null): string | null => (l && /^\/agent\/[A-Za-z0-9/_?=&%.-]*$/.test(l) ? l : null);
/** Klassen zusammensetzen. Die Ziele des Rundgangs stehen so je als eigenes Wort in Anführungszeichen ("bo-filterleiste",
 *  "bo-tafel") — daran erkennt der Prüfstand (scripts/pruef-e567-raeume.ts), dass es sie weiter gibt. */
const kl = (...namen: (string | false | null | undefined)[]) => namen.filter(Boolean).join(" ");
/** Der Rollbereich des Office ist #root (index.css: html, body, #root mit height 100 % und overflow auto) — nicht das Fenster. */
function rollbereich(): HTMLElement {
  const r = document.getElementById("root");
  if (r && r.scrollHeight > r.clientHeight + 1 && getComputedStyle(r).overflowY !== "visible") return r;
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
}
const sauberId = (ref: string) => ref.replace(/[^A-Za-z0-9_-]/g, "_");
const zeilenId = (ref: string) => `r-backoffice-z-${sauberId(ref)}`;
/** „14:05“ (Berliner Zeit) aus einem Zeitpunkt in Millisekunden. */
const uhr = (ms: number) => (ms ? startUhr(new Date(ms)) : "");
/** Ein Text vom Server als ganzer Satz (mit Punkt am Ende). */
const satz = (t: string) => (/[.!?…]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`);
const weich = (): ScrollBehavior => (ohneBewegung() ? "auto" : "smooth");
/** Die Adresse, wie sie wirklich im Browser steht (kodiert) — Vergleichsgrundlage für alles, was die Seite nachführt. */
const hier = () => `${window.location.pathname}${window.location.search}`;
/** Ein Element ganz im Bild? (sonst holt es scrollIntoView mit „nearest“ herein) — schmal zählt der Streifen mit Rundgang- und Telefon-Knopf nicht. */
const imBild = (el: Element) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight - (istSchmal() ? 110 : 0); };
/** Der Verlaufs-Eintrag der Seite: boAkte = Handy-Akte geöffnet · boListeY = wo die Liste stand, als die Akte aufging. */
interface Verlauf { boAkte?: boolean; boListeY?: number }
const verlauf = (): Verlauf => (window.history.state as Verlauf | null) ?? {};

// ── Die Adresse: ?filter=alle|gruendung&q=…&ref=…&akte=1 (akte nur am Handy: die Akte steht statt der Liste) ──────
interface Adresse { filter: Filter; q: string; ref: string | null; akte: boolean }
function adresseLesen(suche: string): Adresse {
  const p = new URLSearchParams(suche);
  const f = p.get("filter");
  const ref = (p.get("ref") ?? "").trim();
  return {
    filter: f === "alle" || f === "gruendung" ? f : "mich",
    q: (p.get("q") ?? "").slice(0, 120),
    ref: ref && ref.length <= 120 ? ref : null,     // wird nur mit den Nummern der Liste verglichen, nie angezeigt
    akte: p.get("akte") === "1",
  };
}
function adresseBauen(a: Adresse): string {
  const p = new URLSearchParams();
  if (a.filter !== "mich") p.set("filter", a.filter);
  if (a.q.trim()) p.set("q", a.q);
  if (a.ref) p.set("ref", a.ref);
  if (a.akte) p.set("akte", "1");
  const s = p.toString();
  return `/agent/backoffice${s ? `?${s}` : ""}`;
}

// ── Was ist bei einem Auftrag gerade los? (ein Punkt, ein Wort rechts in der Zeile, ein Satz) ──────────────────
interface Lage { ton: Ton; marke: string; lang: string; tun: string }
/** Der Satz für einen Auftrag, bei dem das Back Office gerade nichts tun muss (dieselbe Quelle wie die Startseite). */
function laeuftSatz(z: Zeile, heute: string): string {
  return backofficeLaeuftSatz({ ...z, uebernahme: !!z.uebernahme, startAb: z.startAb ?? null, fehlendeUnterlagen: [], wartetAufUnterschrift: [] }, heute);
}
function lageVon(z: Zeile, heute: string): Lage {
  // Prüfrunde 2: eine Aufgabe, deren Tag vorbei oder heute ist — sie macht den Punkt in der Liste rot (vorher erst in der Akte zu sehen).
  const ueber = z.meineAufgaben.find((a) => a.faelligAm && fristLage(a.faelligAm, heute).ton === "rot") ?? null;
  if (z.startAb) {
    const wann = startTagWort(z.startAb, heute) || tagText(z.startAb);
    // Prüfrunde 1: Auch vor dem Start kann eine eigene Aufgabe warten (der Server zählt sie zu „Wartet auf dich“) —
    // dann sagt die Zeile das, statt nur „Start erst …“.
    if (z.meineAufgaben.length) {
      const n = z.meineAufgaben.length;
      return { ton: ueber ? "rot" : "warn", marke: "Aufgabe", lang: `${n === 1 ? "Eine Aufgabe wartet" : `${n} Aufgaben warten`} auf dich · Start erst ${wann}`, tun: `Aufgabe: ${z.meineAufgaben[0].titel} · Start erst ${wann}` };
    }
    return { ton: "warn", marke: `Start ${startTagKurz(z.startAb)}`, lang: `Start erst ${wann} – noch nichts bestellen`, tun: `Start erst ${wann} – bis dahin nichts bestellen.` };
  }
  if (z.gruendungOffen) {
    const tage = z.bezahltAm ? startTageZwischen(startBerlinTag(z.bezahltAm), heute) : 0;
    const seit = tage <= 0 ? "heute bezahlt" : tage === 1 ? "seit 1 Tag bezahlt" : `seit ${tage} Tagen bezahlt`;
    return { ton: tage >= 1 ? "rot" : "warn", marke: "Gründung", lang: `Gründung bestellen – ${seit}`, tun: "Gründung beim US-Partner bestellen." };
  }
  const lange = z.offenBeiUns.find((o) => o.nachhalten);
  if (lange) return { ton: "rot", marke: "prüfen", lang: "Dauert zu lange – beim US-Partner nachfragen", tun: backofficeTun(lange.k, true) };
  const frist = z.naechsteFrist ? fristLage(z.naechsteFrist.faelligAm, heute) : null;
  if (z.naechsteFrist && frist?.ton === "rot") return { ton: "rot", marke: "Frist", lang: `Frist ${frist.text}`, tun: `${z.naechsteFrist.titel}: ${frist.text}.` };
  if (ueber) {
    const wann = fristLage(ueber.faelligAm, heute).text;
    const n = z.offenBeiUns.length;
    return { ton: "rot", marke: wann === "heute" ? "heute" : "überfällig", lang: `Aufgabe ${wann === "heute" ? "heute fällig" : wann}${n ? ` · dazu ${n === 1 ? "ein Schritt" : `${n} Schritte`}` : ""}`, tun: `Aufgabe: ${ueber.titel}` };
  }
  if (z.offenBeiUns.length) {
    return { ton: "warn", marke: "zu tun", lang: z.offenBeiUns.length === 1 ? "Ein Schritt wartet auf dich" : `${z.offenBeiUns.length} Schritte warten auf dich`, tun: backofficeTun(z.offenBeiUns[0].k, false) };
  }
  if (z.meineAufgaben.length) {
    return { ton: "warn", marke: "Aufgabe", lang: z.meineAufgaben.length === 1 ? "Eine Aufgabe wartet auf dich" : `${z.meineAufgaben.length} Aufgaben warten auf dich`, tun: `Aufgabe: ${z.meineAufgaben[0].titel}` };
  }
  return { ton: "gruen", marke: "läuft", lang: "Läuft – für dich gerade nichts zu tun", tun: laeuftSatz(z, heute) };
}
/** „Kunde · bezahlt gestern“ — der Kunde nur, wenn er anders heißt als die Firma. */
function kopfzeile(z: Zeile, heute: string, lang = false): string {
  const tag = z.bezahltAm ? startBerlinTag(z.bezahltAm) : "";
  return [
    z.kunde && z.kunde !== "—" && z.kunde !== z.firma ? z.kunde : null,
    tag ? (lang ? `bezahlt am ${tagText(tag)}` : `bezahlt ${startTagWort(tag, heute)}`) : null,
  ].filter(Boolean).join(" · ") || "Laufender Auftrag";
}
/** Durchsucht wird, was den Auftrag ausmacht: Firma, Kunde, Nummer, Stationen, Schritt, Frist, Aufgaben. (Prüfrunde 2: nicht mehr
 *  der Hilfetext — „EIN“ traf dort jedes „eintragen“.) */
function heuhaufen(z: Zeile): string[] {
  return [z.firma, z.kunde, z.ref, z.naechsterSchritt?.text ?? "", z.naechsteStation?.titel ?? "",
    ...z.offenBeiUns.map((o) => o.titel), z.naechsteFrist?.titel ?? "", ...z.meineAufgaben.map((a) => a.titel)];
}
const istZeichen = (c: string) => c.toLowerCase() !== c.toUpperCase() || (c >= "0" && c <= "9");
/** Passt die Suche? Jedes Wort muss am ANFANG eines Wortes stehen („ein“ trifft die EIN, aber nicht „kein“); die Reihenfolge ist
 *  egal. Enthält es eine Ziffer (Auftragsnummer), genügt es irgendwo. */
function sucheTrifft(z: Zeile, suche: string): boolean {
  const worte = suche.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!worte.length) return true;
  const text = heuhaufen(z).join("\n").toLowerCase();
  return worte.every((w) => {
    if (/\d/.test(w)) return text.includes(w);
    for (let i = text.indexOf(w); i >= 0; i = text.indexOf(w, i + 1)) {
      if (i === 0 || !istZeichen(text[i - 1]) || !istZeichen(w[0])) return true;
    }
    return false;
  });
}

/** Schmal = unter 1024 px (Handy, Tablet, halbes Fenster): Liste und Akte stehen dann nacheinander statt nebeneinander —
 *  für zwei Spalten reicht der Platz neben der Leiste dort nicht. Als Zustand, damit die Seite beim Drehen mitgeht. */
const SCHMAL = "(max-width: 1023px)";
const istSchmal = () => typeof window !== "undefined" && !!window.matchMedia?.(SCHMAL).matches;
function useSchmal(): boolean {
  const [h, setH] = useState(istSchmal);
  useEffect(() => {
    const mq = window.matchMedia?.(SCHMAL);
    if (!mq) return;
    const neu = () => setH(mq.matches);
    neu();
    mq.addEventListener?.("change", neu);
    return () => mq.removeEventListener?.("change", neu);
  }, []);
  return h;
}

// ── Zeichen (selbst gezeichnet, wie im Rest des Office) ───────────────────────────────────────────────────────
function Haken() {
  return <svg className="r-backoffice-haken" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}
function Drehpfeil({ an }: { an: boolean }) {
  return (
    <svg className={`r-backoffice-dreh${an ? " an" : ""}`} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 11a8 8 0 0 0-14.9-3.9L4 9" /><path d="M4 4v5h5" /><path d="M4 13a8 8 0 0 0 14.9 3.9L20 15" /><path d="M20 20v-5h-5" />
    </svg>
  );
}
function Lupe({ gross }: { gross?: boolean }) {
  return <svg width={gross ? 20 : 16} height={gross ? 20 : 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.6-3.6" /></svg>;
}
function Pfeil({ links }: { links?: boolean }) {
  return <svg className="r-backoffice-pfeil" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={links ? "M15 18l-6-6 6-6" : "M9 6l6 6-6 6"} /></svg>;
}
/** Das Zeichen des Back Office: eine Mappe mit Haken (wie in der Leiste). */
function Mappe() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4l2 2h9A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" /><path d="M9 13.5l2 2 4-4" />
    </svg>
  );
}

/** Ein ruhiger Kasten für Zustände ohne Liste (kein Zugriff, Ladefehler): ein Satz, ein Knopf. */
function Ruhig({ titel, rolle, children, kasten }: { titel: string; rolle: "status" | "alert"; children: ReactNode; kasten?: RefObject<HTMLElement> }) {
  return (
    <section ref={kasten} className="r-backoffice-still" role={rolle} tabIndex={kasten ? -1 : undefined}>
      <span className="r-backoffice-still-zeichen" aria-hidden="true"><Mappe /></span>
      <b>{titel}</b>
      {children}
    </section>
  );
}

/** Der Hinweis, wenn der gewählte Auftrag nach dem Laden aus der Liste fiel — am Rechner oben in der Akte, sonst in der Liste. */
function WegHinweis({ weg, inAkte, zeigen }: { weg: Weg; inAkte: boolean; zeigen: () => void }) {
  return (
    <p className={kl("on-hinweis", "r-backoffice-weg", inAkte && "in-akte")} role="status" tabIndex={-1}>
      <i className={`on-punkt-farbe ${weg.art === "ganz" ? "still" : "gruen"}`} aria-hidden="true" />
      <span>
        {weg.art === "ganz" ? `„${weg.firma}“ läuft nicht mehr – abgeschlossen oder storniert.` : `„${weg.firma}“ steht nicht mehr in dieser Liste.`}
        {inAkte ? " Hier steht jetzt der nächste Auftrag." : ""}{" "}
        {weg.art === "filter"
          ? <button type="button" className="on-text-knopf" onClick={zeigen}>Unter „Alle laufenden“ zeigen</button>
          : weg.aktenLink && <Link href={weg.aktenLink} className="on-text-knopf">Akte von „{weg.firma}“ öffnen</Link>}
      </span>
    </p>
  );
}

export default function AgentBackofficePage() { return <AgentShell><Innen /></AgentShell>; }

function Innen() {
  useNeueSeite("Back Office");
  const { agent } = useAgentInfo();
  const melden = useMeldung();
  const [, navigate] = useLocation();
  // Prüfrunde 1: wouter liefert die Suche mit unescape() entschlüsselt — „Müller & Söhne“ kam als „MÃ¼ller“ und zerriss
  // die Adresse am „&“. Darum liest die Seite location.search selbst; useSearch() sorgt nur fürs Neuzeichnen bei jeder Änderung.
  useSearch();
  const roh = typeof window !== "undefined" ? window.location.search : "";
  const adresse = useMemo(() => adresseLesen(roh), [roh]);
  const anfang = useRef(adresse).current;          // die Adresse beim Öffnen (Zurück aus der Akte: Filter, Suche, Auftrag)
  const schmal = useSchmal();

  const [zustand, setZustand] = useState<Zustand>("laedt");
  const [fehlerText, setFehlerText] = useState("");
  const [zeilen, setZeilen] = useState<Zeile[]>([]);
  const [filter, setFilterRoh] = useState<Filter>(anfang.filter);
  const [suche, setSuche] = useState(anfang.q);
  const [laedtNeu, setLaedtNeu] = useState(false);
  // Die Namen der Stationen: auf Tipp (Handy hat kein Darüberfahren) — in der Akte auf- und zuklappbar.
  const [namenAuf, setNamenAuf] = useState<string | null>(null);
  const [gewaehlt, setGewaehlt] = useState<string | null>(anfang.ref);
  const [geladenAm, setGeladenAm] = useState(0);
  const [aktFehler, setAktFehler] = useState("");          // „Aktualisieren“ ging nicht — die Stand-Zeile am Knopf sagt es
  const [aktGut, setAktGut] = useState<AktGut>("");        // kurz „Aktualisiert“ / „Wieder aktuell“ am Knopf
  const [nochmalFehler, setNochmalFehler] = useState(0);   // „Noch einmal laden“ ging wieder nicht — Uhrzeit des Versuchs
  const [weg, setWeg] = useState<Weg | null>(null);        // der gewählte Auftrag fiel nach dem Laden aus der Liste

  const zustandRef = useRef(zustand);
  zustandRef.current = zustand;
  const aktFehlerRef = useRef(aktFehler);
  aktFehlerRef.current = aktFehler;
  const geladenRef = useRef(0);
  // Nach einem Laden: „folge“ = vorher stand schon eine Liste da · „erste“ = die erste Liste (Öffnen, nach einem Ladefehler).
  const nachLaden = useRef<"folge" | "erste" | null>(null);
  const warInListe = useRef(false);                       // stand der gewählte Auftrag vor dem Laden in DIESER Liste?
  const fokusListe = useRef(false);
  const listeRef = useRef<HTMLDivElement>(null);
  const platzRef = useRef<HTMLElement>(null);
  const akteTitelRef = useRef<HTMLHeadingElement>(null);
  const sucheRef = useRef<HTMLInputElement>(null);
  const listeScroll = useRef(0);
  const sperrRef = useRef<HTMLElement>(null);             // der Kasten „gehört dem Back Office“ (403)
  const kachelGeklickt = useRef(false);
  const akteRef = useRef<HTMLDivElement>(null);
  const knopfLaeuft = useRef(false);                      // ein Klick auf „Aktualisieren“ läuft schon — kein zweiter
  const laufNr = useRef(0);                               // jedes Laden bekommt eine Nummer — nur die Antwort des jüngsten zählt
  const unterwegs = useRef(0);                            // wie viele Anfragen gerade laufen (leise startet dann keine zweite)
  const eigeneAdresse = useRef<string | null>(null);      // die Adresse, die die Seite zuletzt selbst gesetzt hat
  const zuletzt = useRef<Zeile | null>(null);             // der zuletzt gezeigte Auftrag (ganz) — fällt er weg, kennt der Hinweis ihn noch
  const wegSchliesst = useRef(false);                     // die Handy-Akte schließt, weil ihr Auftrag nicht mehr läuft
  const frisch = useRef(false);                           // „Back Office“ in der Leiste: frischer Anfang (oben, erste Zeile)

  const laden = useCallback(async (art: LadeArt = "knopf") => {
    if (art === "knopf") { if (knopfLaeuft.current) return; knopfLaeuft.current = true; }
    // Prüfrunde 1: Fenster-Fokus und „wieder sichtbar“ kommen beim Zurückkommen zugleich — läuft schon ein Laden, kein zweites.
    if (art === "leise" && unterwegs.current > 0) return;
    const nr = ++laufNr.current;
    unterwegs.current++;
    const vorher = zustandRef.current;
    const warFehler = aktFehlerRef.current !== "";
    if (art !== "leise") setLaedtNeu(true);
    if (art === "knopf") { setAktFehler(""); setAktGut(""); }
    const fehlschlag = (text: string) => {
      if (art === "leise") return;                                   // leise: die Liste bleibt, wie sie ist
      if (vorher === "ok") {                                         // „Aktualisieren“: die Liste bleibt stehen
        const s = `Die Liste ließ sich nicht auffrischen – du siehst den Stand von ${uhr(geladenRef.current)} Uhr.`;
        setAktFehler(s); melden(s, "fehler");
        return;
      }
      setFehlerText(text); setZustand("fehler");
      if (vorher === "fehler") { setNochmalFehler(Date.now()); melden("Auch dieser Versuch ging nicht. Bitte gleich noch einmal.", "fehler"); }
    };
    try {
      const r = await api("/agent/global/backoffice");
      if (nr !== laufNr.current) { /* ein neueres Laden ist unterwegs — nur seine Antwort zählt, keine ältere überschreibt sie */ }
      else if (r.ok) {
        const jetzt = Date.now();
        nachLaden.current = vorher === "ok" ? "folge" : "erste";
        setZeilen(Array.isArray(r.json?.zeilen) ? r.json.zeilen : []); setZustand("ok"); setGeladenAm(jetzt); setNochmalFehler(0);
        setAktFehler("");                                            // ein alter Fehlersatz widerspräche sonst dem neuen Stand
        geladenRef.current = jetzt;
        backofficeZugriffMerken(agent?.email, true);
        if (art === "knopf" && vorher === "ok") {
          setAktGut("aktualisiert");
          melden(warFehler ? `Jetzt hat es geklappt – die Liste ist aktuell, Stand ${uhr(jetzt)} Uhr.` : `Die Liste ist aktuell – Stand ${uhr(jetzt)} Uhr.`);
        } else if (vorher === "fehler") {
          // Die Liste ersetzt den Fehlerkasten: Stand der Fokus dort (oder nirgends), geht er an die gewählte Zeile.
          const a = document.activeElement;
          fokusListe.current = art === "knopf" || !a || a === document.body || !!a.closest(".r-backoffice-still");
          melden(`Die Aufträge sind da – Stand ${uhr(jetzt)} Uhr.`);
        } else if (art === "leise" && warFehler) setAktGut("wieder");
      }
      else if (r.status === 403) {
        setZustand("kein_zugriff"); backofficeZugriffMerken(agent?.email, false);
        // Prüfrunde 2: Mit der Liste verschwindet auch der gedrückte Knopf — das sagt eine Meldung, der Fokus geht an den Kasten.
        if (art === "knopf") {
          melden("Du hast hier keinen Zugriff mehr – frag die Leitung.", "fehler");
          window.requestAnimationFrame(() => window.requestAnimationFrame(() => { rollbereich().scrollTo({ top: 0 }); sperrRef.current?.focus({ preventScroll: true }); }));
        }
      }
      else fehlschlag(String(r.json?.error || ""));
    } catch { if (nr === laufNr.current) fehlschlag("Keine Verbindung zum Server."); }
    unterwegs.current--;
    if (art === "knopf") knopfLaeuft.current = false;
    if (art !== "leise" && nr === laufNr.current) setLaedtNeu(false);
  }, [agent?.email, melden]);
  useEffect(() => { void laden("erst"); }, [laden]);
  // Frisch halten, ohne zu stören (wie die Startseite): alle zwei Minuten und beim Zurückkommen ins Fenster — ohne Ladebild.
  useEffect(() => {
    const leise = () => {
      if (document.visibilityState !== "visible" || Date.now() - geladenRef.current < 60_000) return;
      if (zustandRef.current === "ok" || zustandRef.current === "fehler") void laden("leise");
    };
    const takt = window.setInterval(leise, 120_000);
    window.addEventListener("focus", leise);
    document.addEventListener("visibilitychange", leise);
    return () => { window.clearInterval(takt); window.removeEventListener("focus", leise); document.removeEventListener("visibilitychange", leise); };
  }, [laden]);
  // „Aktualisiert“ / „Wieder aktuell“ steht ein paar Sekunden am Knopf, dann wieder „Stand …“.
  useEffect(() => { if (!aktGut) return; const t = window.setTimeout(() => setAktGut(""), aktGut === "wieder" ? 6000 : 4000); return () => window.clearTimeout(t); }, [aktGut]);

  // „heute“ wird bei jedem Laden neu bestimmt — so stimmen „heute“, „morgen“ und „überfällig“ auch nach Mitternacht.
  const heute = useMemo(() => berlinTag(), [geladenAm]); // eslint-disable-line react-hooks/exhaustive-deps
  const zahl = useMemo(() => ({
    mich: zeilen.filter((z) => z.wartetAufMich).length, alle: zeilen.length, gruendung: zeilen.filter((z) => z.gruendungOffen).length,
  }), [zeilen]);
  const gefiltert = useMemo(() => {
    return zeilen.filter((z) => (filter === "alle" || (filter === "mich" ? z.wartetAufMich : z.gruendungOffen))
      && sucheTrifft(z, suche));
  }, [zeilen, filter, suche]);
  const ohneSuche = useMemo(() => zeilen.filter((z) => filter === "alle" || (filter === "mich" ? z.wartetAufMich : z.gruendungOffen)).length, [zeilen, filter]);

  // ── Welcher Auftrag ist gewählt? Fällt er aus der Liste, rückt der an seiner Stelle nach (nie ins Leere) ──
  const letzterIndex = useRef(0);
  const idx = gewaehlt ? gefiltert.findIndex((z) => z.ref === gewaehlt) : -1;
  // Schmal (Handy, Tablet) mit offener Akte: Ihr Auftrag bleibt stehen, auch wenn er beim Auffrischen aus dem Filter fällt
  // (kein stiller Wechsel zu einem anderen Kunden). Fällt er ganz weg, bleibt seine letzte Fassung, bis die Akte zu ist.
  const offenSchmal = schmal && adresse.akte && !!gewaehlt
    ? zeilen.find((z) => z.ref === gewaehlt) ?? (zuletzt.current?.ref === gewaehlt ? zuletzt.current : null)
    : null;
  const zeile: Zeile | null = idx >= 0 ? gefiltert[idx]
    : offenSchmal ?? (gefiltert.length ? gefiltert[Math.min(letzterIndex.current, gefiltert.length - 1)] : null);
  const mobilAkte = schmal && adresse.akte && !!zeile;

  // ── Die Adresse nachführen und lesen ──
  /** Selbst gesetzte Adresse (mit replace oder als neuer Eintrag) — gemerkt, damit sie nicht als „von außen“ zählt. */
  const gehe = (ziel: string, opt?: { replace?: boolean; state?: any }) => {
    if (ziel === hier()) return;
    eigeneAdresse.current = ziel;
    navigate(ziel, opt);
  };
  // Rechner: Die Akte steht oben in ihrer Spalte. Ist man weiter unten (lange Akte), holt die Auswahl ihren Anfang ins Bild.
  const akteInsBild = () => window.requestAnimationFrame(() => {
    const a = akteRef.current;
    if (a && a.getBoundingClientRect().top < 0) a.scrollIntoView({ block: "start", behavior: weich() });
  });
  const zurueckZurListe = () => {
    if (verlauf().boAkte) window.history.back();
    else gehe(adresseBauen({ filter, q: suche, ref: gewaehlt, akte: false }), { replace: true });
  };
  const zurueckRef = useRef(zurueckZurListe);
  zurueckRef.current = zurueckZurListe;

  // Nach dem Laden (auch beim Zurückkommen aus der Akte): Steht der gewählte Auftrag nicht mehr in dieser Liste, sagt es ein
  // Hinweis — und eine Meldung, wenn sich dadurch die Auswahl ändert. Nie still ein anderer Kunde (Prüfrunde 1).
  // (Steht VOR dem Nachrücken unten: Hier gilt noch der alte Auftrag.)
  useEffect(() => {
    const geladen = nachLaden.current;
    nachLaden.current = null;
    if (!geladen || !gewaehlt || gefiltert.some((z) => z.ref === gewaehlt)) return;
    const noch = zeilen.find((z) => z.ref === gewaehlt);
    if (noch) {
      // Nur aus dem Filter gefallen: nur, wenn er vorher in DIESER Liste stand. Beim ersten Laden (Zurück aus der Akte) nur
      // ohne Suche — sonst erklärt die Suche selbst, warum er fehlt (vorher kam dann fälschlich „steht nicht mehr …“).
      if (geladen === "folge" ? !warInListe.current : !!suche.trim()) return;
    } else if (geladen !== "folge" || zuletzt.current?.ref !== gewaehlt) return;   // ganz weg: nur, wenn er eben zu sehen war
    const alt = noch ?? zuletzt.current;
    if (!alt) return;
    const art: Weg["art"] = noch ? "filter" : "ganz";
    setWeg({ ref: alt.ref, firma: alt.firma, art, aktenLink: alt.aktenLink || null });
    const akteOffen = schmal && adresse.akte;
    if (art === "filter" && akteOffen) return;           // Handy: Die Akte bleibt offen (frische Daten), der Hinweis wartet in der Liste.
    const grund = art === "ganz" ? `„${alt.firma}“ läuft nicht mehr (abgeschlossen oder storniert).` : `„${alt.firma}“ steht nicht mehr in dieser Liste.`;
    if (akteOffen) {                                     // Handy, Auftrag ganz weg: zurück in die Liste, der Hinweis steht oben
      wegSchliesst.current = true;
      melden(`${grund} Du bist wieder in der Liste.`);
      zurueckRef.current();
      return;
    }
    const neu = zeile && zeile.ref !== alt.ref ? zeile : null;
    melden(!schmal && neu ? `${grund} Rechts steht jetzt „${neu.firma}“.` : grund);
    if (!schmal && neu) {
      // Der Fokus lag in der alten Akte oder auf ihrer Zeile (beide sind weg) → an den Titel der neuen Akte, nicht auf body.
      const a = document.activeElement;
      const fokusWeg = !a || a === document.body || !!akteRef.current?.contains(a);
      window.requestAnimationFrame(() => { akteInsBild(); if (fokusWeg) akteTitelRef.current?.focus({ preventScroll: true }); });
    }
  }, [zeilen]); // eslint-disable-line react-hooks/exhaustive-deps
  // Nachrücken: Die angezeigte Zeile wird die gewählte (und gemerkt, falls sie später wegfällt).
  useEffect(() => {
    if (!zeile) { warInListe.current = false; return; }
    zuletzt.current = zeile;
    const i = gefiltert.indexOf(zeile);
    warInListe.current = i >= 0;
    if (i >= 0) letzterIndex.current = i;
    if (zeile.ref !== gewaehlt) setGewaehlt(zeile.ref);
  });

  // ── Die Adresse nachführen (mit replace): Zurück aus der Akte landet wieder hier, beim selben Auftrag ──
  useEffect(() => {
    gehe(adresseBauen({ filter, q: suche, ref: gewaehlt, akte: adresse.akte }), { replace: true, state: window.history.state });
  }, [filter, suche, gewaehlt]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Die Adresse ändert sich von außen (Prüfrunde 1): Klick auf „Back Office“ in der Leiste (Adresse ohne alles = frischer
  //    Anfang: „Wartet auf dich“, keine Suche, erste Zeile, oben), Zurück/Vor im Browser. Was die Seite selbst setzt, zählt nicht. ──
  const rohVorher = useRef(roh);
  useEffect(() => {
    if (rohVorher.current === roh) return;
    rohVorher.current = roh;
    if (eigeneAdresse.current === hier()) { eigeneAdresse.current = null; return; }
    const a = adresseLesen(roh);
    if (roh) { if (a.filter === filter && a.q === suche && a.ref === gewaehlt) return; }
    setWeg(null);
    setFilterRoh(a.filter); setSuche(a.q); setGewaehlt(a.ref);
    letzterIndex.current = 0;
    if (!roh) {
      frisch.current = true;
      setNamenAuf(null);
      window.requestAnimationFrame(() => {
        frisch.current = false;
        if (listeRef.current) listeRef.current.scrollTop = 0;
        rollbereich().scrollTo({ top: 0 });
      });
    }
  }, [roh]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Schmal (Handy, Tablet): die Akte steht statt der Liste (?akte=1). Geöffnet wird mit einem neuen Eintrag im Verlauf —
  //    so schließt die Zurück-Geste des Handys die Akte, statt den Raum zu verlassen. ──
  const warOffen = useRef(false);
  useEffect(() => {
    if (mobilAkte && !warOffen.current) {
      window.requestAnimationFrame(() => { rollbereich().scrollTo({ top: 0 }); akteTitelRef.current?.focus({ preventScroll: true }); });
    } else if (!mobilAkte && warOffen.current) {
      // Fiel der Auftrag der Akte beim Auffrischen aus der Liste (oder lief nicht mehr), zeigt die Liste zuerst den Hinweis.
      const zumHinweis = wegSchliesst.current || !!weg;
      wegSchliesst.current = false;
      if (!frisch.current) {                             // frischer Anfang: oben (macht der Adress-Effekt), nicht die alte Stelle
        const ref = zeile?.ref;
        window.requestAnimationFrame(() => {
          if (zumHinweis) {                              // der Hinweis oben in der Liste ins Bild, Fokus dorthin (wird vorgelesen)
            const h = document.querySelector<HTMLElement>(".r-backoffice-weg");
            if (h) { h.scrollIntoView({ block: "center" }); h.focus({ preventScroll: true }); return; }
          }
          // Die Stelle steht im Verlaufs-Eintrag der Liste — der überlebt den Umweg über die Global-Akte (ein useRef nicht).
          rollbereich().scrollTo({ top: verlauf().boListeY ?? listeScroll.current });
          const el = ref ? document.getElementById(zeilenId(ref)) : null;
          if (!el) return;
          if (!imBild(el)) el.scrollIntoView({ block: "center" });
          el.focus({ preventScroll: true });
        });
      }
      // Sagt die Adresse noch „Akte offen“ (das Fenster wurde breiter, die Liste ist leer): das Merkmal entfernen.
      if (adresse.akte) gehe(adresseBauen({ filter, q: suche, ref: gewaehlt, akte: false }), { replace: true, state: window.history.state });
    }
    warOffen.current = mobilAkte;
  }, [mobilAkte]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Rundgang und Handy-Akte (Prüfrunde 1): In der offenen Akte sind Kacheln und Liste ausgeblendet — Schritt 2 zeigte ins
  //    Leere. Geht der Rundgang auf (Knopf oder von selbst), schließt die Akte zuerst; er wartet bis zu 4 s auf sein Ziel. ──
  useEffect(() => {
    if (!mobilAkte || typeof MutationObserver === "undefined") return;
    let lief = !!document.querySelector("body > .ru");
    const beobachter = new MutationObserver(() => {
      const laeuft = !!document.querySelector("body > .ru");
      if (laeuft && !lief) zurueckRef.current();
      lief = laeuft;
    });
    beobachter.observe(document.body, { childList: true });
    return () => beobachter.disconnect();
  }, [mobilAkte]);
  // Am Handy mit ?akte=1, der Rundgang dieses Raums lief hier aber noch nie: erst die Liste — er geht gleich von selbst auf.
  useEffect(() => {
    if (!anfang.akte || !istSchmal()) return;
    let gesehen = true;
    try { gesehen = localStorage.getItem("fiaon_rundgang_backoffice") === "ja"; } catch { /* egal */ }
    if (!gesehen) gehe(adresseBauen({ ...anfang, akte: false }), { replace: true, state: window.history.state });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const waehlen = (ref: string) => {
    setWeg(null);
    setGewaehlt(ref);
    setNamenAuf((n) => (n ? ref : n));               // offene Stationen bleiben beim Wechsel offen
    if (istSchmal()) {
      listeScroll.current = rollbereich().scrollTop;
      // Erst den Listen-Eintrag auf diesen Auftrag setzen, dann die Akte als neuen Eintrag: „Zurück“ landet so beim selben
      // Auftrag (vorher stand im Listen-Eintrag noch der zuvor gewählte — die Auswahl sprang beim Zurück auf ihn).
      gehe(adresseBauen({ filter, q: suche, ref, akte: false }), { replace: true, state: window.history.state });
      window.history.replaceState({ ...verlauf(), boAkte: undefined, boListeY: listeScroll.current }, "");
      gehe(adresseBauen({ filter, q: suche, ref, akte: true }), { state: { boAkte: true } });
    } else akteInsBild();
  };
  const setFilter = (f: Filter) => {
    setFilterRoh(f); setWeg(null);
    letzterIndex.current = 0;
  };
  const kachelKlick = (f: Filter) => { kachelGeklickt.current = true; return f; };
  // Eine Kachel setzt den Filter. Liegt die Liste darunter außer Sicht, rollt sie ins Bild.
  useEffect(() => {
    if (!kachelGeklickt.current) return;
    kachelGeklickt.current = false;
    const el = platzRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.7 || r.top < 0) el.scrollIntoView({ block: "start", behavior: weich() });
  }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps
  const zeigeWeg = () => {
    if (!weg || weg.art !== "filter") return;
    const ref = weg.ref;
    setFilterRoh("alle"); setSuche(""); setGewaehlt(ref); setWeg(null);
    window.requestAnimationFrame(() => { const el = document.getElementById(zeilenId(ref)); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: "nearest", behavior: weich() }); });
  };
  const sucheLeeren = () => { setSuche(""); setWeg(null); sucheRef.current?.focus({ preventScroll: true }); };
  const sucheAendern = (t: string) => { setSuche(t); setWeg(null); letzterIndex.current = 0; };
  // „Alle zeigen“ / „Suche leeren“ (leere Liste): Filter auf alle, Suche leer — der Fokus geht an die gewählte Zeile.
  const alleZeigen = () => { setFilter("alle"); setSuche(""); fokusListe.current = true; };

  // Zurück aus der Akte (Rechner): die gemerkte Zeile oben in ihrer Liste zeigen — einmal, nach dem ersten Laden.
  // (Vorher mittig über offsetTop gerechnet — der bezog sich auf den ganzen Rahmen, nicht auf die Liste.)
  const zurueckholen = useRef(!!anfang.ref);
  useEffect(() => {
    if (zustand !== "ok" || !zurueckholen.current) return;
    zurueckholen.current = false;
    if (istSchmal()) return;
    window.requestAnimationFrame(() => {
      const el = zeile ? document.getElementById(zeilenId(zeile.ref)) : null;
      const l = listeRef.current;
      if (!el || !l) return;
      if (l.scrollHeight > l.clientHeight) {
        const k = l.offsetHeight ? l.getBoundingClientRect().height / l.offsetHeight : 1;   // alte Ansicht: Rahmen mit zoom
        l.scrollTop = Math.max(0, l.scrollTop + (el.getBoundingClientRect().top - l.getBoundingClientRect().top) / k - 8);
      }
      // Liegt die Zeile dann noch unter dem Bildrand (kurze Liste, kleiner Bildschirm), rollt die Seite gerade so weit.
      if (!imBild(el)) el.scrollIntoView({ block: "nearest", behavior: weich() });
      // Fokus nur, wenn er nirgends steht (Zurück aus der Akte): So geht es mit der Tastatur beim selben Auftrag weiter.
      if (!document.activeElement || document.activeElement === document.body) el.focus({ preventScroll: true });
    });
  }, [zustand]); // eslint-disable-line react-hooks/exhaustive-deps
  // Nach „Noch einmal laden“ / „Alle zeigen“: der Knopf ist weg — der Fokus geht an die gewählte Zeile (und die ins Bild).
  useEffect(() => {
    if (!fokusListe.current || zustand !== "ok") return;
    fokusListe.current = false;
    const ref = zeile?.ref;
    if (!ref) return;
    window.requestAnimationFrame(() => {
      const el = document.getElementById(zeilenId(ref));
      if (!el) return;
      el.focus({ preventScroll: true });
      if (!imBild(el)) el.scrollIntoView({ block: "nearest", behavior: weich() });
    });
  });

  // Pfeil hoch/runter wechselt die Zeile, Pos1/Ende springen (wie auf der Startseite).
  const tasten = (e: TastenEreignis<HTMLDivElement>) => {
    if (!gefiltert.length) return;
    const i = Math.max(0, gefiltert.findIndex((z) => z.ref === zeile?.ref));
    const n = e.key === "ArrowDown" ? Math.min(gefiltert.length - 1, i + 1) : e.key === "ArrowUp" ? Math.max(0, i - 1)
      : e.key === "Home" ? 0 : e.key === "End" ? gefiltert.length - 1 : -1;
    if (n < 0) return;
    e.preventDefault();
    const z = gefiltert[n];
    setWeg(null); setGewaehlt(z.ref); setNamenAuf((x) => (x ? z.ref : x));
    const el = document.getElementById(zeilenId(z.ref));
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "nearest" });
    if (!istSchmal()) akteInsBild();
  };

  const stand = uhr(geladenAm);
  const unter = zustand === "ok"
    ? (zahl.mich === 0 ? "Nichts wartet auf dich. Stark." : <><Zahl n={zahl.mich} /> {zahl.mich === 1 ? "Auftrag wartet auf dich." : "Aufträge warten auf dich."}</>)
    : zustand === "kein_zugriff" ? "Hier steht jeder laufende Auftrag von FIAON Global – für das Back Office und die Leitung."
    : "Alle laufenden Global-Aufträge – und was davon auf dich wartet.";
  const leer = gefiltert.length === 0;
  const wegInAkte = !schmal && !!zeile;            // Rechner: der Hinweis oben in der Akte (dort schaut man hin), sonst in der Liste

  return (
    <div className={kl("on-seite", "r-backoffice", mobilAkte && "akte-offen")} data-fiaon="backoffice">
      <Seitenkopf
        auge="FIAON Global · Back Office"
        titel="Back Office"
        unter={unter}
        tun={zustand === "ok" ? (
          <div className="r-backoffice-tun">
            <button type="button" className="on-leise-knopf r-backoffice-aktualisieren" aria-disabled={laedtNeu || undefined} onClick={() => void laden()} aria-describedby="r-backoffice-stand">
              <Drehpfeil an={laedtNeu} />{laedtNeu ? "Lädt …" : "Aktualisieren"}
            </button>
            {/* Ohne aria-live: Die Zeile ändert sich alle 2 Minuten von selbst. Das Ergebnis des Knopfs sagt die Meldung (im Bild, vorgelesen). */}
            {/* Der unsichtbare Platzhalter (längster Satz) hält die Breite fest: Wechselt der Satz, bricht der Kopf nicht neu um. */}
            <span id="r-backoffice-stand" className={kl("r-backoffice-stand", aktGut && "gut", aktFehler && "fehler")}>
              <span className="r-backoffice-stand-mass" aria-hidden="true">Stand {stand} Uhr · lädt alle 2 Minuten von selbst</span>
              <span className="r-backoffice-stand-text">
                {aktFehler
                  ? <span className="on-fehlertext"><i className="on-punkt-farbe rot" aria-hidden="true" />Auffrischen ging nicht – Stand {stand} Uhr</span>
                  : aktGut
                    ? <><Haken />{aktGut === "wieder" ? "Wieder aktuell" : "Aktualisiert"} – Stand {stand} Uhr</>
                    : <>Stand {stand} Uhr · lädt alle 2 Minuten von selbst</>}
              </span>
            </span>
          </div>
        ) : undefined}
      />

      {zustand === "laedt" && (
        <div className="r-backoffice-laedt" aria-busy="true" aria-label="Aufträge werden geladen">
          <div className="r-backoffice-laedt-kacheln">{[0, 1, 2].map((i) => <div key={i} className="on-skelett r-backoffice-skelett-kachel" />)}</div>
          <div className="on-skelett r-backoffice-skelett-platz" />
        </div>
      )}
      {zustand === "kein_zugriff" && (
        <Ruhig titel="Diese Seite gehört dem Back Office und der Leitung." rolle="status" kasten={sperrRef}>
          <p>Freigeschaltet wird sie von der Leitung. Bis dahin findest du deine Global-Aufgaben unter Tasks.</p>
          <Link href="/agent/aufgaben" className="on-knopf">Zu Tasks</Link>
        </Ruhig>
      )}
      {zustand === "fehler" && (
        <Ruhig titel="Die Aufträge lassen sich gerade nicht laden." rolle="alert">
          <p>{fehlerText ? satz(fehlerText) : "Der Server hat nicht geantwortet."} Es ist nichts verloren – versuch es gleich noch einmal.</p>
          <button type="button" className="on-knopf" aria-disabled={laedtNeu || undefined} onClick={() => void laden()}>{laedtNeu ? "Lädt …" : "Noch einmal laden"}</button>
          {nochmalFehler > 0 && !laedtNeu && <p className="on-fehlertext" role="alert">Auch der Versuch um {uhr(nochmalFehler)} Uhr ging nicht.</p>}
        </Ruhig>
      )}

      {zustand === "ok" && (
        <>
          <section className={kl("bo-filterleiste", "on-kennzahlen", "r-backoffice-kacheln")} role="group" aria-label="Welche Aufträge die Liste zeigt">
            {FILTER_REIHE.map((f, i) => {
              const n = zahl[f];
              const an = filter === f;
              const punkt: Ton | null = f === "mich" ? (n > 0 ? "warn" : null) : f === "gruendung" ? (n > 0 ? "rot" : null) : null;
              return (
                <button key={f} type="button" className={kl("on-kennzahl", "r-backoffice-kachel", punkt && "mit-punkt")} aria-pressed={an} style={{ ["--i" as any]: i }}
                        aria-label={`${FILTER[f].titel}: ${n} ${n === 1 ? "Auftrag" : "Aufträge"}${an ? " – wird gezeigt" : " – in der Liste zeigen"}`}
                        onClick={() => setFilter(kachelKlick(f))}>
                  <span>{FILTER[f].titel}</span>
                  {punkt && <i className={`on-punkt-farbe ${punkt}`} aria-hidden="true" />}
                  <b><Zahl n={n} /></b>
                  <small>{FILTER[f].kachel}</small>
                  <em className="r-backoffice-kachel-fuss">{an ? <><Haken /><span className="lang">Wird unten gezeigt</span><span className="kurz">Gezeigt</span></>
                    : <><span className="lang">In der Liste zeigen</span><span className="kurz">Zeigen</span> <Pfeil /></>}</em>
                </button>
              );
            })}
          </section>

          {/* Handy mit offener Akte: „Zurück“ steht über der Karte (wie auf der Startseite), nicht in ihr. */}
          {mobilAkte && (
            <div className="r-backoffice-oben">
              <button type="button" className="r-backoffice-zurueck" onClick={zurueckZurListe}><Pfeil links />Zurück zur Liste</button>
            </div>
          )}

          <section ref={platzRef} className={kl("bo-tafel", "on-arbeitsplatz", "r-backoffice-platz", mobilAkte && "akte-offen", leer && zeilen.length === 0 && "leer")} aria-label="Laufende Aufträge">
            <div className="on-arbeitsplatz-liste r-backoffice-liste">
              <header className="r-backoffice-liste-kopf">
                <div>
                  <h2>{FILTER[filter].titel}</h2>
                  <p>{FILTER[filter].hinweis}</p>
                </div>
                <span className="r-backoffice-liste-zahl" aria-label={`${gefiltert.length} ${gefiltert.length === 1 ? "Auftrag" : "Aufträge"}`}><Zahl n={gefiltert.length} /></span>
              </header>
              {zeilen.length > 0 && (
                <label className="on-suchfeld r-backoffice-suche">
                  <Lupe />
                  <span className="on-nur-leser">Aufträge durchsuchen: Firma, Kunde, Auftragsnummer, Schritt oder Aufgabe</span>
                  <input ref={sucheRef} type="search" value={suche} onChange={(e) => sucheAendern(e.target.value)} placeholder="Firma, Kunde oder Nummer" autoComplete="off" />
                </label>
              )}
              {suche.trim() !== "" && !leer && (
                <p className="r-backoffice-treffer" aria-live="polite">{gefiltert.length} von {ohneSuche} {gefiltert.length === 1 ? "passt" : "passen"}. <button type="button" className="on-text-knopf" onClick={sucheLeeren}>Suche leeren</button></p>
              )}
              {weg && !wegInAkte && <WegHinweis weg={weg} inAkte={false} zeigen={zeigeWeg} />}
              {leer ? (
                zeilen.length === 0 ? (
                  <Leer titel="Gerade läuft kein bezahlter Global-Auftrag." text="Sobald ein Kunde bezahlt hat, steht sein Auftrag hier." />
                ) : filter === "mich" && !suche.trim() ? (
                  <Leer titel="Alles erledigt." text="Jeden laufenden Auftrag siehst du unter „Alle laufenden“."
                        knopf={<button type="button" className="on-leise-knopf" onClick={alleZeigen}>Alle zeigen</button>} />
                ) : (
                  <div className="on-leer r-backoffice-nichts" role="status">
                    <span className="on-leer-zeichen" aria-hidden="true"><Lupe gross /></span>
                    <b>Nichts gefunden.</b>
                    <p>{suche.trim() ? `Kein Auftrag in „${FILTER[filter].titel}“ passt zu „${suche.trim()}“.` : `In „${FILTER[filter].titel}“ liegt gerade nichts.`}</p>
                    <button type="button" className="on-leise-knopf" onClick={alleZeigen}>{filter === "alle" ? "Suche leeren" : "Alle zeigen"}</button>
                  </div>
                )
              ) : (
                <div ref={listeRef} className="r-backoffice-zeilen" role="listbox" aria-label={`${FILTER[filter].titel} – Aufträge`} onKeyDown={tasten}>
                  {gefiltert.map((z, i) => {
                    const l = lageVon(z, heute);
                    const an = z.ref === zeile?.ref;
                    return (
                      <button key={z.ref} id={zeilenId(z.ref)} type="button" role="option" aria-selected={an} tabIndex={an ? 0 : -1}
                              className={kl("on-zeile", "r-backoffice-zeile", an && "an")} style={{ ["--i" as any]: Math.min(i, 14) }}
                              onClick={() => waehlen(z.ref)}>
                        <i className={`on-punkt-farbe ${l.ton}`} aria-hidden="true" />
                        <span className="on-zeile-text r-backoffice-zeile-text">
                          <b>{z.firma}</b>
                          <small>{kopfzeile(z, heute)}</small>
                          <small className="r-backoffice-zeile-tun">{l.tun}</small>
                        </span>
                        <span className="r-backoffice-zeile-marke">{l.marke}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div ref={akteRef} className="on-arbeitsplatz-akte r-backoffice-akte">
              {weg && wegInAkte && <WegHinweis weg={weg} inAkte zeigen={zeigeWeg} />}
              {zeile ? (
                <AkteAnsicht key={zeile.ref} z={zeile} heute={heute} lage={lageVon(zeile, heute)} offen={namenAuf === zeile.ref}
                             setNamenAuf={setNamenAuf} titelRef={akteTitelRef} zurueck={mobilAkte ? zurueckZurListe : undefined} />
              ) : zeilen.length > 0 && (
                <div className="on-leer r-backoffice-akte-leer">
                  <span className="on-leer-zeichen" aria-hidden="true"><Mappe /></span>
                  <b>Kein Auftrag gewählt.</b>
                  <p>{suche.trim() ? "Leere die Suche oder wähle oben eine andere Kachel – dann steht der Auftrag hier." : "Wähle oben eine andere Kachel – dann steht der Auftrag hier."}</p>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* Prüfrunde 1: erst, wenn Kacheln und Liste stehen — sonst erklärt der Rundgang Dinge, die (noch) nicht da sind. */}
      {zustand === "ok" && <Rundgang raum="backoffice" titel={RUNDGAENGE.backoffice.titel} schritte={RUNDGAENGE.backoffice.schritte} />}
    </div>
  );
}

// ═══ DIE AKTE RECHTS: alles zum gewählten Auftrag — und die zwei Knöpfe ════════════════════════════════════════
function AkteAnsicht({ z, heute, lage, offen, setNamenAuf, titelRef, zurueck }: {
  z: Zeile; heute: string; lage: Lage; offen: boolean; setNamenAuf: (ref: string | null) => void;
  titelRef: RefObject<HTMLHeadingElement>;
  /** Nur schmal: „Zurück zur Liste“ auch am Ende der langen Akte. */
  zurueck?: () => void;
}) {
  const stationenRef = useRef<HTMLDivElement>(null);
  const erstesMal = useRef(true);
  // Aufgeklappt: Stationen und Legende ins Bild holen (nicht beim Wechsel des Auftrags — nur, wenn man selbst tippt).
  // Abstand unten über scroll-margin (CSS): Rundgang- und Telefon-Knopf verdecken die letzten Zeilen nicht.
  useEffect(() => {
    if (erstesMal.current) { erstesMal.current = false; return; }
    if (offen) window.requestAnimationFrame(() => stationenRef.current?.scrollIntoView({ block: "nearest", behavior: weich() }));
  }, [offen]);

  const frist = z.naechsteFrist ? fristLage(z.naechsteFrist.faelligAm, heute) : null;
  const mitStation = z.stationen.filter((s) => s.s !== "entfaellt");
  const entfallen = z.stationen.length - mitStation.length;
  const erledigt = mitStation.filter((s) => s.s === "erledigt").length;
  const beiUns = new Map(z.offenBeiUns.map((o) => [o.k, o]));
  const stationTon = (s: Station): Ton => {
    const o = beiUns.get(s.k);
    if (o) return o.nachhalten ? "rot" : "warn";
    return s.s === "erledigt" ? "blau" : "still";   // dieselben Töne wie der Balken: Graphit = erledigt, Grau = in Arbeit (hell = offen, CSS)
  };
  const stationStand = (s: Station): string => {
    const o = beiUns.get(s.k);
    const stand = STAND_TEXT[s.s] ?? s.s;
    if (o) return o.nachhalten ? `${s.s === "beantragt" ? "beantragt" : stand} · dauert zu lange – nachfragen` : "wartet auf dich";
    return stand;
  };
  const schritte = z.offenBeiUns.map((o) => ({ k: o.k, titel: o.titel, text: backofficeTun(o.k, o.nachhalten), ton: (o.nachhalten ? "rot" : "warn") as Ton }));
  const zuTun = schritte.length > 0 || z.meineAufgaben.length > 0;
  // Prüfrunde 1: Auch vor dem Start („Start ab …“) stehen deine Aufgaben hier — vorher verschwanden sie hinter dem Start-Satz.
  const jetztTitel = zuTun ? "Das machst du jetzt" : z.startAb ? "Noch nichts bestellen" : "Gerade nichts für dich";
  const listeId = `r-backoffice-st-${sauberId(z.ref)}`;

  return (
    <article className="r-backoffice-akte-innen" aria-label={`Auftrag ${z.firma}`}>
      <span className="r-backoffice-auge">Auftrag · <span className="r-backoffice-nummer" title="Auftragsnummer">{z.ref}</span></span>
      <h2 ref={titelRef} tabIndex={-1} className="r-backoffice-titel">{z.firma}</h2>
      <p className="r-backoffice-text">{kopfzeile(z, heute, true)}</p>
      <div className="r-backoffice-chips">
        <span className="on-marke-chip"><i className={`on-punkt-farbe ${lage.ton}`} aria-hidden="true" />{lage.lang}</span>
        {z.wartetAufMich && !["zu tun", "Aufgabe", "heute", "überfällig"].includes(lage.marke) && <span className="r-backoffice-chip-leise">wartet auf dich</span>}
      </div>

      {z.uebernahme && (
        <div className="r-backoffice-hinweise">
          <p className="on-hinweis"><i className="on-punkt-farbe warn" aria-hidden="true" /><span><b>Übernahme – nichts gründen.</b> Die Firma gibt es schon. Bestell keine Gründung.</span></p>
        </div>
      )}

      <section className="r-backoffice-jetzt" aria-label={jetztTitel}>
        <h3>{jetztTitel}</h3>
        {z.startAb && (
          <p className="r-backoffice-jetzt-satz">Der Auftrag startet erst am {tagText(z.startAb)}. Bis dahin bestellst du nichts beim US-Partner.</p>
        )}
        {zuTun ? (
          <ul className="r-backoffice-punkte">
            {schritte.map((s, i) => (
              <li key={s.k} style={{ ["--j" as any]: i }}>
                <i className={`on-punkt-farbe ${s.ton}`} aria-hidden="true" />
                <span><small>Station „{s.titel}“</small>{s.text}</span>
              </li>
            ))}
            {z.meineAufgaben.map((a, i) => {
              const l = internerLink(a.link);
              const fl = a.faelligAm ? fristLage(a.faelligAm, heute) : null;
              return (
                <li key={a.id} className="aufgabe" style={{ ["--j" as any]: schritte.length + i }}>
                  <i className={`on-punkt-farbe ${fl ? fl.ton : "still"}`} aria-hidden="true" />
                  <span>
                    <small>Deine Aufgabe{a.faelligAm ? ` · fällig ${tagText(a.faelligAm)}${fl?.text ? ` (${fl.text})` : ""}` : ""}</small>
                    {l ? <Link href={l} className="r-backoffice-aufgabe-link">{a.titel}<Pfeil /></Link> : a.titel}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : !z.startAb && (
          <>
            <p className="r-backoffice-jetzt-satz">{lage.tun}</p>
            {z.naechsteStation && <p className="r-backoffice-jetzt-leise">Als Nächstes im Kundenportal: {z.naechsteStation.titel}.</p>}
          </>
        )}
        <Link href="/agent/aufgaben" className="on-text-knopf r-backoffice-mehr">Alle deine Aufgaben in Tasks <Pfeil /></Link>
      </section>

      <div className="r-backoffice-knoepfe">
        {z.gruendungOffen && <Link href={z.gruendungLink} className="on-knopf">Gründung bestellen</Link>}
        <Link href={z.aktenLink} className={z.gruendungOffen ? "on-leise-knopf" : "on-knopf"}>Akte öffnen</Link>
      </div>
      <p className="r-backoffice-tipp">
        <i className="on-punkt-farbe blau" aria-hidden="true" />
        {z.gruendungOffen
          ? "„Gründung bestellen“ öffnet die Anleitung mit allen Werten zum Kopieren. In der Akte setzt du Stationen und legst Dokumente ab."
          : "In der Akte setzt du Stationen, legst Dokumente ab und trägst Schritt und Frist ein."}
      </p>

      <div className="r-backoffice-fakten">
        <div className="r-backoffice-fakt">
          <h3>Nächster Schritt</h3>
          {z.naechsterSchritt?.text
            ? <p>{z.naechsterSchritt.text}{z.naechsterSchritt.bis && <small>bis {tagText(z.naechsterSchritt.bis)}</small>}</p>
            : <p className="leise">Noch keiner eingetragen. Das geht in der Akte.</p>}
        </div>
        <div className="r-backoffice-fakt">
          <h3>Nächste Frist</h3>
          {z.naechsteFrist
            ? <p><span className="r-backoffice-fakt-zeile"><i className={`on-punkt-farbe ${frist?.ton ?? "still"}`} aria-hidden="true" />{z.naechsteFrist.titel}</span><small>{tagText(z.naechsteFrist.faelligAm)}{frist?.text ? ` · ${frist.text}` : ""}</small></p>
            : <p className="leise">Keine offene Frist.</p>}
        </div>
      </div>

      <section className="r-backoffice-stationen" aria-label="Stationen">
        <h3>Stationen</h3>
        <p>Station = ein Schritt, den der Kunde im Portal sieht. <b>{erledigt} von {mitStation.length}</b> erledigt{z.naechsteStation ? ` · als Nächstes: ${z.naechsteStation.titel}` : ""}.</p>
        <div className="r-backoffice-balken" style={{ ["--n" as any]: Math.max(1, z.stationen.length) }} aria-hidden="true">
          {z.stationen.map((s, i) => <i key={s.k} className={`s-${s.s}${beiUns.has(s.k) ? " bei-dir" : ""}`} style={{ ["--j" as any]: i }} title={`${s.titel}: ${stationStand(s)}`} />)}
        </div>
        {/* Prüfrunde 1: Was die Striche heißen, steht jetzt da (am Handy gibt es keinen Tooltip). */}
        <ul className="r-backoffice-balken-legende" aria-label="So liest du den Balken">
          <li><i className="s-erledigt" aria-hidden="true" />erledigt</li>
          <li><i className="s-in_arbeit" aria-hidden="true" />in Arbeit oder beantragt</li>
          <li><i className="bei-dir" aria-hidden="true" />wartet auf dich</li>
          <li><i aria-hidden="true" />offen</li>
        </ul>
        <button type="button" className="on-leise-knopf klein r-backoffice-stationen-knopf" aria-expanded={offen} aria-controls={listeId}
                onClick={() => setNamenAuf(offen ? null : z.ref)}>
          {offen ? "Stationen ausblenden" : `Alle ${z.stationen.length} Stationen zeigen${entfallen > 0 ? ` (${entfallen} ${entfallen === 1 ? "entfällt" : "entfallen"})` : ""}`}
          <svg className={kl("r-backoffice-klapp", offen && "auf")} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
        {offen && (
          <div ref={stationenRef} className="r-backoffice-stationen-auf">
            <ol id={listeId} className="r-backoffice-stationsliste">
              {z.stationen.map((s, i) => (
                <li key={s.k} style={{ ["--j" as any]: i }}>
                  <i className={kl("on-punkt-farbe", stationTon(s), !beiUns.has(s.k) && (s.s === "offen" || s.s === "entfaellt") && "r-backoffice-hell")} aria-hidden="true" />
                  <span className="r-backoffice-station-name">{s.titel}{s.backoffice && <em className="r-backoffice-bo" title="Diesen Schritt macht das Back Office">Back Office</em>}</span>
                  <span className="r-backoffice-station-stand">{stationStand(s)}</span>
                </li>
              ))}
            </ol>
            <p className="r-backoffice-stationen-legende">„Back Office“ = diesen Schritt machst du. „Beantragt“ = eingereicht, jetzt arbeitet die Behörde.</p>
          </div>
        )}
      </section>
      {zurueck && <button type="button" className="r-backoffice-zurueck unten" onClick={zurueck}><Pfeil links />Zurück zur Liste</button>}
    </article>
  );
}
