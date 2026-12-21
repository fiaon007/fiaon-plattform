// ═══════════════════════════════════════════════════════════════════════════
// ACADEMY — gemeinsame Teile des Raums (E-567, 09.12.2026)
//
// Justin, 09.12.2026: „Mischung aus B und C … es soll nichts mehr Blaues geben … ALLES muss übersichtlich sein“.
// EIN Raum, fünf Reiter: Ausbildung · Leitfäden · Skripte · Prüfung · Schulung (nur Leitung).
// Die Reiter sind echte Links — jede alte Adresse geht weiter auf (/agent/academy/…, /agent/skripte, /agent/schulung).
// Aussehen: client/src/styles/office-raum-academy.css (Präfix .r-academy-).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Link, useLocation } from "wouter";
import { ChevronLeft } from "lucide-react";
import { api } from "../shared";
import { useOffice } from "../OfficeShell";
import { Seitenkopf, ohneBewegung } from "../office-neu/bausteine";
import "@/styles/office-raum-academy.css";

export type AcademyReiter = "ausbildung" | "leitfaeden" | "skripte" | "pruefung" | "schulung";

const REITER: { key: AcademyReiter; ziel: string; text: string; hilfe: string; nurLeitung?: boolean }[] = [
  { key: "ausbildung", ziel: "/agent/academy", text: "Ausbildung", hilfe: "Die 10 Kapitel mit Übungen und Kapiteltests" },
  { key: "leitfaeden", ziel: "/agent/academy/leitfaeden", text: "Leitfäden", hilfe: "Kurzfassungen fürs Telefon – zum Kopieren" },
  { key: "skripte", ziel: "/agent/skripte", text: "Skripte", hilfe: "Die Leitfäden der Leitung als PDF" },
  { key: "pruefung", ziel: "/agent/academy/pruefung", text: "Prüfung", hilfe: "Die Abschlussprüfung mit Urkunde" },
  { key: "schulung", ziel: "/agent/schulung", text: "Schulung", hilfe: "Nur für die Leitung: neue Kollegen freigeben", nurLeitung: true },
];

/** Die Reiter des Raums. Am Handy rollen sie waagrecht. */
export function AcademyReiterLeiste({ aktiv, leitung }: { aktiv: AcademyReiter; leitung: boolean }) {
  const ref = useRef<HTMLElement>(null);
  // Am Handy rollen die Reiter waagrecht — der gewählte steht immer im Bild (nur waagrecht, die Seite bleibt stehen).
  useEffect(() => {
    const nav = ref.current; const an = nav?.querySelector<HTMLElement>("a.an");
    if (!nav || !an || nav.scrollWidth <= nav.clientWidth + 1) return;
    const sicht = nav.clientWidth - 40;                       // rechts liegt die sanfte Blende
    if (an.offsetLeft >= nav.scrollLeft && an.offsetLeft + an.offsetWidth <= nav.scrollLeft + sicht) return;   // steht schon ganz im Bild
    nav.scrollLeft = Math.max(0, an.offsetLeft - (nav.clientWidth - an.offsetWidth) / 2);
  }, [aktiv, leitung]);
  return (
    <nav ref={ref} className="on-reiter r-academy-reiter" aria-label="Bereiche der Academy">
      {REITER.filter((r) => !r.nurLeitung || leitung).map((r) => (
        <Link key={r.key} href={r.ziel} title={r.hilfe} aria-current={r.key === aktiv ? "page" : undefined} className={r.key === aktiv ? "an" : undefined}>
          {r.text}
        </Link>
      ))}
    </nav>
  );
}

/** Kopf jeder Academy-Seite: (Zurück-Pille,) Auge, dünner Titel, ein Satz — darunter die Reiter (außer während der Prüfung).
 *  Die Zurück-Pille steht überall an derselben Stelle über dem Auge — wie „‹ Academy“ im Kapitel. */
export function AcademyKopf({ aktiv, leitung, auge, titel, unter, tun, ohneReiter, zurueck }: {
  aktiv: AcademyReiter; leitung: boolean; auge: ReactNode; titel: ReactNode; unter?: ReactNode; tun?: ReactNode; ohneReiter?: boolean;
  /** Eine <ZurueckPille …/> über dem Auge. */
  zurueck?: ReactNode;
}) {
  return (
    <>
      {zurueck}
      <Seitenkopf auge={auge} titel={titel} unter={unter} tun={tun} />
      {!ohneReiter && <AcademyReiterLeiste aktiv={aktiv} leitung={leitung} />}
    </>
  );
}

/** Die Zurück-Pille im Kopf (über dem Auge) — überall dieselbe Form wie „‹ Academy“ im Kapitel. */
export function ZurueckPille({ href, text, hilfe }: { href: string; text: string; hilfe?: string }) {
  return (
    <Link href={href} className="r-academy-zurueck r-academy-kopf-zurueck" title={hilfe}>
      <ChevronLeft size={16} aria-hidden="true" />{text}
    </Link>
  );
}

/**
 * Ist das Konto Leitung (Vertriebsleitung, Admin oder Schulungsleitung)? Der SERVER entscheidet (GET /agent/academy,
 * Feld `istLeitung`) — hier wird nur der Reiter „Schulung“ gezeigt oder nicht. Der letzte Stand bleibt im Speicher des
 * Tabs, damit der Reiter beim Wechsel nicht flackert; gefragt wird trotzdem jedes Mal neu.
 */
let leitungMerker: boolean | null = null;
export function useIstLeitung(): boolean {
  const [ja, setJa] = useState<boolean>(() => leitungMerker === true);
  useEffect(() => {
    let an = true;
    api("/agent/academy")
      .then((r) => { if (!an) return; leitungMerker = !!(r.ok && r.json?.istLeitung); setJa(leitungMerker); })
      .catch(() => { /* ohne Antwort bleibt der letzte Stand */ });
    return () => { an = false; };
  }, []);
  return ja;
}
export function leitungMerken(ja: boolean) { leitungMerker = ja; }

/**
 * Der Rahmen setzt bei JEDEM Ortswechsel „Seite im neuen Stil“ zurück. Alle Academy-Adressen teilen sich aber EINE
 * Seite (wouter tauscht nur die Werte) — ohne diesen Haken fiele die Academy nach dem ersten Klick in die alte dunkle
 * Fläche und würde zweimal neu aufgebaut. Der Mikrotask läuft nach den Effekten des Rahmens, vor dem nächsten Zeichnen.
 */
export function useNeuBleiben(titelText: string) {
  const { neu, titel, neuerRahmen } = useOffice();
  const [ort] = useLocation();
  useEffect(() => {
    let an = true;
    queueMicrotask(() => { if (!an) return; titel(titelText); if (neuerRahmen) neu(true); });
    return () => { an = false; };
  }, [ort, neuerRahmen]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Oben anfangen. Im Office rollt #root, nicht das Fenster — darum beides (ohne Bewegung: sofort). */
export function nachOben() {
  document.getElementById("root")?.scrollTo?.({ top: 0 });
  window.scrollTo?.({ top: 0 });
}

/** Einen Bereich oben ins Bild holen — nur, wenn sein Anfang nicht schon im oberen Teil des Bildes steht. */
export function obenInsBild(el: HTMLElement | null) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.top >= 0 && r.top <= window.innerHeight * 0.45) return;
  el.scrollIntoView({ block: "start", behavior: ohneBewegung() ? "auto" : "smooth" });
}

/** Etwas, das gerade weiter unten aufgegangen ist, ins Bild holen (nächste Kante). */
export function insBild(el: HTMLElement | null) {
  el?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
}

/**
 * Übungen, die ihre Karte austauschen (nächster Einwand, nächste Station): Nach dem Wechsel steht der Anfang der neuen Karte
 * im Bild — sonst sieht man am Handy nur die Antworten, nicht die Frage. Der geklickte Knopf ist mit der alten Karte
 * verschwunden: Lag der Fokus dort, geht er auf die neue Überschrift (wer einen Punkt in der Spur anklickt, behält ihn).
 */
export function useKarteZeigen(aktiv: number, karte: RefObject<HTMLElement>, titel: RefObject<HTMLElement>) {
  const vorher = useRef(aktiv);
  useEffect(() => {
    if (vorher.current === aktiv) return;
    vorher.current = aktiv;
    const id = requestAnimationFrame(() => {
      obenInsBild(karte.current);
      const f = document.activeElement;
      if (!f || f === document.body) titel.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [aktiv]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Am Handy von der Akte zurück zur Liste: die gewählte Zeile wieder ins Bild holen und fokussieren — man landet, wo man war. */
export function zurZeile(id: string) {
  requestAnimationFrame(() => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "auto" });
    el.focus({ preventScroll: true });
  });
}

/** Fortschrittsring mit einer dünnen Zahl. Zählt beim ersten Zeichnen von 0 hoch (ohne Bewegung: sofort). */
export function Ring({ prozent, groesse = 64, beschriftung, ohneZahl }: { prozent: number; groesse?: number; beschriftung?: string; ohneZahl?: boolean }) {
  const p = Math.max(0, Math.min(100, Math.round(prozent)));
  const [gezeigt, setGezeigt] = useState(() => (ohneBewegung() ? p : 0));
  useEffect(() => {
    if (ohneBewegung()) { setGezeigt(p); return; }
    const t = requestAnimationFrame(() => setGezeigt(p));
    return () => cancelAnimationFrame(t);
  }, [p]);
  const r = 46, umfang = 2 * Math.PI * r;
  return (
    <span className="r-academy-ring" style={{ width: groesse, height: groesse }} role="img" aria-label={beschriftung ?? `${p} Prozent geschafft`}>
      <svg viewBox="0 0 104 104" aria-hidden="true">
        <circle className="spur" cx="52" cy="52" r={r} />
        <circle className="lauf" cx="52" cy="52" r={r} strokeDasharray={umfang} strokeDashoffset={umfang * (1 - gezeigt / 100)} />
      </svg>
      {!ohneZahl && <span className="r-academy-ring-innen" aria-hidden="true"><b>{p}</b><small>%</small></span>}
    </span>
  );
}

/** Ein Haken, der sich zeichnet (Erfolg). */
export function Haken({ groesse = 16 }: { groesse?: number }) {
  return (
    <svg className="r-academy-haken" width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}

/**
 * Ein Ladefehler mit „Nochmal laden“ — nie ein leeres Bild, das wie „nichts da“ aussieht.
 * Der Knopf zeigt selbst „Lädt …“, solange der neue Versuch läuft (gibt `nochmal` ein Promise zurück, wartet er darauf;
 * sonst zählt `laedt` von außen) — mindestens kurz, damit man den Klick sieht. Steht die Karte danach noch da, ging auch
 * dieser Versuch nicht: Das sagt eine Zeile mit der Uhrzeit — ein Klick sieht nie so aus, als täte er nichts.
 */
export function LadeFehler({ text, nochmal, laedt, titel = "Das ließ sich gerade nicht laden." }: { text: ReactNode; nochmal: () => void | Promise<unknown>; laedt?: boolean; titel?: ReactNode }) {
  const [laeuft, setLaeuft] = useState(false);
  const [zuletzt, setZuletzt] = useState<{ n: number; um: string } | null>(null);
  const da = useRef(true);
  useEffect(() => { da.current = true; return () => { da.current = false; }; }, []);
  const an = !!laedt || laeuft;
  const klick = async () => {
    if (an) return;
    setLaeuft(true);
    const start = Date.now();
    try { await nochmal(); } catch { /* der Grund steht danach wieder in der Karte */ }
    const rest = 450 - (Date.now() - start);
    if (rest > 0) await new Promise((r) => setTimeout(r, rest));
    if (!da.current) return;                                   // geklappt: die Karte ist weg
    setLaeuft(false);
    setZuletzt((z) => ({ n: (z?.n ?? 0) + 1, um: new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) }));
  };
  return (
    <div className="on-karte r-academy-ladefehler" role="alert">
      <span className="r-academy-ladefehler-zeichen" aria-hidden="true">!</span>
      <div className="r-academy-ladefehler-text">
        <b>{titel}</b><p>{text}</p>
        {zuletzt && !an && <small className="r-academy-ladefehler-versuch" key={zuletzt.n}>Auch der {zuletzt.n === 1 ? "neue" : `${zuletzt.n}.`} Versuch um {zuletzt.um} ging nicht. Prüf kurz deine Verbindung und versuch es gleich noch einmal.</small>}
      </div>
      <button type="button" className="on-knopf" aria-busy={an || undefined} disabled={an} onClick={() => void klick()}>{an ? "Lädt …" : "Nochmal laden"}</button>
    </div>
  );
}

/** Platzhalter, solange geladen wird (schimmert; ohne Bewegung still). */
export function Skelett({ zeilen = 3, hoehe = 64 }: { zeilen?: number; hoehe?: number }) {
  return (
    <div className="r-academy-skelett" aria-busy="true" aria-label="Wird geladen">
      {Array.from({ length: zeilen }, (_, i) => <div key={i} className="on-skelett" style={{ minHeight: hoehe }} />)}
    </div>
  );
}

/** Text in die Zwischenablage. false, wenn der Browser es nicht erlaubt (dann zeigt die Seite einen Hinweis). */
export async function inZwischenablage(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}
