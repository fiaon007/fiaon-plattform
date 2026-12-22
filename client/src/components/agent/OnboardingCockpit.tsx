// ═══════════════════════════════════════════════════════════════════════════
// DIE GESPRÄCHSBÜHNE — ein Startgespräch, geführt statt improvisiert
//
// ── WOFÜR ──────────────────────────────────────────────────────────────────
// Der Kunde hat bezahlt, sein Konto wartet auf dieses Gespräch. Fünfzehn
// Minuten, sechs Schritte, danach ist er freigeschaltet. Diese Ebene ist alles,
// was der Mitarbeiter während des Gesprächs braucht — und nichts, was ihn
// ablenkt.
//
// ── WARUM EINE BÜHNE UND KEINE LISTE ───────────────────────────────────────
// Ein Startgespräch, das jeder anders führt, ist sechsmal ein anderes Produkt.
// Die Agenda steht im Repo (`shared/fiaon-onboarding-agenda.ts`), die Notizen
// entstehen WÄHREND des Gesprächs, und am Ende schaltet EIN Knopf frei. Wer
// hinterher aus dem Gedächtnis dokumentiert, dokumentiert das, was er behalten
// hat — nicht das, was gesagt wurde.
//
// ── DIE FORM ───────────────────────────────────────────────────────────────
// `FiaonEbene`: Glas nur auf den schwebenden Leisten, Körper ruhig und lesbar,
// Eintritt aus der Tiefe. Auf 380 px steht alles untereinander; die Fußleiste
// klebt unten, weil der Abschluss-Knopf immer erreichbar sein muss.
// ═══════════════════════════════════════════════════════════════════════════

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// 24.08.2026: Der Weg „Kunde nicht erschienen“ ist ein eigenes Bauteil — hier
// UND im Onboarding-Raum dasselbe (siehe dortigen Kommentar).
import { NichtErschienenWahl } from "@/components/agent/NichtErschienen";
import { KernbotschaftKarte } from "@/components/KernbotschaftKarte";
import { FiaonEbene } from "@/components/FiaonEbene";
import {
  AGENDA, agendaFuer, auswertungKurz, darfAbschliessen, fortschritt, type AgendaAuswertung, type AgendaStand,
} from "@shared/fiaon-onboarding-agenda";
// 06.09.2026 (Scheibe 7, Modul A): Die zehn Fragen und die Regeln kommen aus
// derselben Datei wie im Kundenbereich — eine Quelle, zwei Tische.
import { FRAGEN, REGELN, type Frage } from "@shared/fiaon-ansprueche";
import { geburtsdatumMitAlter } from "@shared/fiaon-geburtsdatum";
import "@/styles/office-ansprueche.css";
// E-567: die helle Fassung (neues Office) — alle Regeln hängen am Marker .r-onboarding-ck, die dunkle bleibt unberührt.
import "@/styles/office-raum-onboarding.css";

/** Haken — 20×20, 1,5 px, currentColor (AGENTS.md: keine Icon-Bibliotheken). */
function Haken({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor"
         strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="m4.5 10.5 3.6 3.6L15.5 6.5" />
    </svg>
  );
}

/**
 * Eine Rufnummer zum ABLESEN gruppieren: +49 176 1234 5678.
 *
 * Ohne Gruppen ist eine zwölfstellige Zahl eine Wand, und wer sie abtippt,
 * verliert die Stelle. Die Gruppierung folgt der deutschen Lesegewohnheit
 * (Land · Vorwahl · Rest in Vierergruppen) und lässt unbekannte Formate
 * unverändert — eine falsch gruppierte Nummer ist schlimmer als eine
 * ungruppierte.
 */
function nummerGruppiert(nummer: string): string {
  const roh = String(nummer).replace(/\s+/g, "");
  const m = /^\+49(\d{3,4})(\d+)$/.exec(roh);
  if (!m) return nummer;
  const rest = m[2].replace(/(\d{4})(?=\d)/g, "$1 ");
  return `+49 ${m[1]} ${rest}`;
}

/** Hörer — für den Anrufen-Knopf. */
function Hoerer({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor"
         strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M6.2 3.6c.7 0 1.3.5 1.5 1.2l.5 2a1.6 1.6 0 0 1-.5 1.6l-.9.8a9 9 0 0 0 4 4l.8-.9a1.6 1.6 0 0 1 1.6-.5l2 .5c.7.2 1.2.8 1.2 1.5v1.7c0 .9-.8 1.6-1.7 1.5C8.3 16.7 3.3 11.7 2.7 5.3c-.1-.9.6-1.7 1.5-1.7h2Z" />
    </svg>
  );
}

export interface CockpitTermin {
  id: number;
  personId: number;
  name: string;
  telefon: string | null;
  email: string | null;
  beginn: string;
  datumText: string;
  uhrzeit: string;
  dauerMin: number;
  status: string;
  paket?: string | null;
  zahlungsstand?: string | null;
  /** E-120 / E-567: der gespeicherte Agenda-Stand vom Server — damit „Doku nachtragen“ nicht leer beginnt. */
  agendaStand?: { erledigt?: string[]; notizen?: Record<string, string> } | null;
}

interface Lage {
  paket: string | null;
  zahlungsstand: string | null;
  dokumente: { fehlend?: { art: string; label: string }[]; stand: string | null } | null;
  bonitaet: string | null;
  /**
   * 09.12.2026 (E-472): der Stand der Bonitätsauswertung, wie ihn die Akte zeigt (auskunftFuerAkte) —
   * „Im Paket enthalten“ oder mit Preis. Daraus baut agendaFuer() die Sätze dieses Gesprächs.
   */
  auswertung?: AgendaAuswertung | null;
  stufe: string | null;
  /** P7 (28.08.2026): Stammdaten und Ratenstand — die Kundendaten IM Cockpit. */
  stammdaten?: {
    name: string; geburtsdatum: string | null; adresse: string | null;
    telefon: string | null; email: string | null;
  } | null;
  raten?: {
    bezahlt: number; offen: number; ueberfaellig: number;
    naechsteAm: string | null; rateCents: number | null;
  } | null;
}

export function OnboardingCockpit({
  termin, onZu, onFertig, onAnrufen, hell: hellWunsch,
}: {
  termin: CockpitTermin;
  onZu: () => void;
  /**
   * Der Vorgang ist durch — mit der Meldung, die der Server geschickt hat.
   *
   * 24.08.2026: `warn` kam dazu. VORHER wurde jeder Ausgang gleich gemeldet;
   * ein No-Show, dessen E-Mail NICHT rausging, sah aus wie einer, dessen Mail
   * ankam. NACHHER sagt das zweite Feld, dass der Vorgang zwar dokumentiert
   * ist, die Nachricht an den Kunden aber nicht rausging. Freiwillig, damit
   * die anderen Aufrufer (Softphone, Startgespräche) unverändert bleiben.
   */
  onFertig: (meldung: string, warn?: boolean) => void;
  /** Öffnet das Softphone MIT Kundenkontext — nicht ein zweites Telefon. */
  onAnrufen?: (nummer: string, personId: number, name: string) => void;
  /**
   * E-567 (09.12.2026): das Cockpit in Hell — Weiß und Graphit wie das neue Office. Ohne Angabe hell, sobald der neue
   * Rahmen steht (body.on-koerper); sonst die dunkle Fassung wie bisher (alte Ansicht, Telefon im alten Rahmen).
   */
  hell?: boolean;
}) {
  const [hell] = useState(() => !!hellWunsch || (typeof document !== "undefined" && document.body.classList.contains("on-koerper")));
  // ── ZWISCHENSPEICHER (22.08.2026, P-09) ─────────────────────────────────
  // Fünfzehn Minuten Notizen lagen nur im Arbeitsspeicher: Ein Reload, ein
  // versehentliches Schließen, ein 502 beim Abschluss — und alles war weg.
  // Jetzt liegt der Stand je Termin im Browser, bis das Gespräch abgeschlossen
  // ist. Kein Server-Weg: Es ist der Entwurf des Mitarbeiters, nicht die Akte.
  const speicherKey = `fiaon-cockpit-${termin.id}`;
  const [stand, setStand] = useState<AgendaStand>(() => {
    try {
      const roh = window.localStorage.getItem(speicherKey);
      const g = roh ? JSON.parse(roh) : null;
      if (g && Array.isArray(g.erledigt) && g.notizen && typeof g.notizen === "object") return g as AgendaStand;
    } catch { /* kaputter Eintrag — frisch anfangen */ }
    // 04.09.2026 (E-120): Kein Entwurf im Browser — dann der gespeicherte Stand
    // vom Server. Vorher begann „Doku nachtragen" immer mit leerer Agenda, und
    // der Abschluss scheiterte still an den fehlenden Pflichtschritten.
    const gs: any = (termin as any).agendaStand;
    if (gs && Array.isArray(gs.erledigt) && gs.notizen && typeof gs.notizen === "object") return { erledigt: gs.erledigt.map(String), notizen: gs.notizen } as AgendaStand;
    return { erledigt: [], notizen: {} };
  });
  useEffect(() => {
    try { window.localStorage.setItem(speicherKey, JSON.stringify(stand)); } catch { /* voll oder gesperrt */ }
  }, [stand, speicherKey]);
  // Wer mitten im Gespräch das Fenster schließt, wird gefragt — die Notizen
  // bleiben zwar gespeichert, aber der Anruf läuft noch.
  useEffect(() => {
    const hatInhalt = stand.erledigt.length > 0 || Object.values(stand.notizen).some((n) => (n ?? "").trim());
    if (!hatInhalt) return;
    const warnen = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warnen);
    return () => window.removeEventListener("beforeunload", warnen);
  }, [stand]);
  const [offen, setOffen] = useState<string | null>(AGENDA[0]?.key ?? null);

  // ══ DIE NOTIZ IST DIE GRUNDLAGE (P1, Team-Feedback 28.08.2026) ══════════
  // Florentine: „Gespräch führen → Notizen eingeben → KI analysiert →
  // fehlende Punkte werden angezeigt → alles vollständig → automatisch
  // bestätigt." Der Mitarbeiter tippt EINE Gesprächsnotiz; die Prüfung hakt
  // die belegten Agenda-Schritte ab und füllt deren Pflichtnotizen aus den
  // Sätzen der Notiz. Das manuelle Abhaken bleibt als Weg bestehen — für
  // Ausfälle der Prüfung und für alle, die lieber klicken.
  const freiKey = `fiaon-cockpit-frei-${termin.id}`;
  const [freiNotiz, setFreiNotiz] = useState<string>(() => {
    try { return window.localStorage.getItem(freiKey) ?? ""; } catch { return ""; }
  });
  useEffect(() => {
    try { window.localStorage.setItem(freiKey, freiNotiz); } catch { /* voll */ }
  }, [freiNotiz, freiKey]);
  const [analyse, setAnalyse] = useState<{
    laeuft: boolean;
    fehlt: { key: string; titel: string; hinweis: string }[] | null;
    verbesserung: string | null;
    meldung: string | null;
  }>({ laeuft: false, fehlt: null, verbesserung: null, meldung: null });

  const notizPruefen = async () => {
    if (freiNotiz.trim().length < 15) {
      setAnalyse((v) => ({ ...v, meldung: "Schreib erst ein paar Sätze — dann kann die Prüfung etwas erkennen." }));
      return;
    }
    setAnalyse({ laeuft: true, fehlt: null, verbesserung: null, meldung: null });
    try {
      const r = await fetch("/api/fiaon/agent/onboarding/notiz-analyse", {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notiz: freiNotiz }),
      });
      const j = await r.json();
      if (!j?.ok) {
        setAnalyse({ laeuft: false, fehlt: null, verbesserung: null, meldung: j?.grund || "Die Prüfung ist gerade nicht erreichbar — bitte von Hand abhaken." });
        return;
      }
      // Belegte Schritte abhaken und ihre Pflichtnotiz aus der Notiz füllen.
      // Eigene, längere Schritt-Notizen werden NIE überschrieben.
      setStand((v) => {
        const erledigt = Array.from(new Set([...v.erledigt, ...j.erledigt]));
        const notizen = { ...v.notizen };
        for (const [k, satz] of Object.entries(j.notizenJeSchritt || {})) {
          if ((notizen[k] ?? "").trim().length < 10) notizen[k] = String(satz);
        }
        return { erledigt, notizen };
      });
      setAnalyse({
        laeuft: false,
        fehlt: j.fehlt || [],
        verbesserung: j.verbesserung || null,
        meldung: (j.fehlt || []).length === 0
          ? "Alle Gesprächspunkte sind belegt — du kannst direkt abschließen."
          : null,
      });
      setFehler(null);
    } catch {
      setAnalyse({ laeuft: false, fehlt: null, verbesserung: null, meldung: "Die Prüfung ist gerade nicht erreichbar — bitte von Hand abhaken." });
    }
  };
  const [lage, setLage] = useState<Lage | null>(null);
  const [busy, setBusy] = useState<"" | "fertig">("");
  // 24.08.2026: Die Grund-Wahl. Sie ERSETZT die beiden Fußknöpfe, solange sie
  // offen ist — am Handy wäre die Fußleiste sonst höher als das halbe Bild.
  const [noshowOffen, setNoshowOffen] = useState(false);
  // E-567: Die Grund-Wahl steht im ROLLENDEN Teil (oben), nicht mehr in der festen Fußleiste — am kleinen Handy war
  // der Senden-Knopf dort abgeschnitten. Beim Öffnen rollt der Körper zu ihr.
  const neRef = useRef<HTMLDivElement>(null);
  // E-567 (Nachprüfung): Der Fußknopf „Kunde nicht erschienen“ wird beim Öffnen durch „Zurück zum Gespräch“ ersetzt —
  // vorher fiel der Tastatur-Fokus dabei ins Leere. Jetzt steht er auf dem ersten Grund, und beim Zurück wieder auf
  // „Kunde nicht erschienen“.
  const neKnopfRef = useRef<HTMLButtonElement>(null);
  const neWarOffen = useRef(false);
  useEffect(() => {
    if (!noshowOffen) {
      if (neWarOffen.current) {
        neWarOffen.current = false;
        const raf0 = window.requestAnimationFrame(() => { if (!document.activeElement || document.activeElement === document.body) neKnopfRef.current?.focus({ preventScroll: true }); });
        return () => window.cancelAnimationFrame(raf0);
      }
      return;
    }
    neWarOffen.current = true;
    const ruhig = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const raf = window.requestAnimationFrame(() => {
      neRef.current?.scrollIntoView({ block: "start", behavior: ruhig ? "auto" : "smooth" });
      neRef.current?.querySelector<HTMLElement>(".ob-ne-weg")?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [noshowOffen]);
  const [fehler, setFehler] = useState<string | null>(null);
  const [sekunden, setSekunden] = useState(0);
  const gestartet = useRef(Date.now());

  // ── E-567 (10.12.2026): DER TASTATUR-FOKUS GEHÖRT IN DIE EBENE ───────────
  // VORHER blieb der Fokus nach „Gespräch führen“ hinter der Ebene: Tab sprang auf Knöpfe der Seite darunter.
  // NACHHER springt er beim Öffnen auf „Schließen“, Tab überspringt alles, was HINTER der Ebene verdeckt liegt, und
  // beim Schließen kehrt er dorthin zurück, wo er vorher war (wenn es die Stelle noch gibt). Was sichtbar ÜBER der
  // Ebene liegt (das Telefon-Gerät, Stapelhöhe 420), bleibt mit Tab erreichbar; steht der Fokus dort, arbeitet die
  // Tastatur dort frei. Nur Bedienung — keine Fachlogik.
  const zuRef = useRef<HTMLButtonElement>(null);
  const agendaRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const vorher = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    const t = window.setTimeout(() => zuRef.current?.focus({ preventScroll: true }), 60);
    /** Liegt ein Element sichtbar obenauf (nicht unter dem Schleier der Ebene)? */
    const obenauf = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.right <= 0 || r.top >= window.innerHeight || r.left >= window.innerWidth) return false;
      const x = Math.min(Math.max(r.left + r.width / 2, 0), window.innerWidth - 1);
      const y = Math.min(Math.max(r.top + r.height / 2, 0), window.innerHeight - 1);
      const oben = document.elementFromPoint(x, y);
      return !!oben && (oben === el || el.contains(oben) || oben.contains(el));
    };
    const taste = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const ebene = zuRef.current?.closest<HTMLElement>('[role="dialog"]');
      if (!ebene) return;
      const akt = document.activeElement as HTMLElement | null;
      if (akt && akt !== document.body && !ebene.contains(akt)) return;
      const alle = Array.from(document.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, summary, [tabindex]"))
        .filter((el) => el.tabIndex >= 0 && !(el as HTMLButtonElement).disabled && el.getClientRects().length > 0 && (ebene.contains(el) || obenauf(el)));
      if (!alle.length) return;
      e.preventDefault();
      const i = akt ? alle.indexOf(akt) : -1;
      let n: HTMLElement | undefined;
      if (i >= 0) n = alle[(i + (e.shiftKey ? -1 : 1) + alle.length) % alle.length];
      else if (akt && akt !== document.body) {
        // Der Fokus steht auf etwas, das selbst nicht in der Reihe ist (z. B. ein Kasten): das nächste danach bzw. davor.
        const lage = (el: HTMLElement) => akt.compareDocumentPosition(el);
        n = e.shiftKey ? alle.filter((el) => lage(el) & Node.DOCUMENT_POSITION_PRECEDING).pop() ?? alle[alle.length - 1]
          : alle.find((el) => lage(el) & Node.DOCUMENT_POSITION_FOLLOWING) ?? alle[0];
      } else n = e.shiftKey ? alle[alle.length - 1] : alle[0];
      n?.focus();
    };
    window.addEventListener("keydown", taste);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", taste);
      if (vorher && vorher.isConnected) vorher.focus({ preventScroll: true });
    };
  }, []);

  // ── DIE UHR LÄUFT MIT ───────────────────────────────────────────────────
  // Nicht als Druckmittel, sondern als Auskunft: Fünfzehn Minuten sind
  // zugesagt. Wer bei Minute 24 ist, weiß es — und kann es ansprechen, statt
  // den Kunden zu überziehen.
  useEffect(() => {
    const t = setInterval(() => setSekunden(Math.round((Date.now() - gestartet.current) / 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  // Die Lage des Kunden: Zahlung, Unterlagen, Bonität. Wer im Gespräch nach
  // dem Kontoauszug fragt, muss wissen, ob er schon da ist.
  useEffect(() => {
    let weg = false;
    void fetch(`/api/fiaon/agent/onboarding/person/${termin.personId}/lage`, { credentials: "include" })
      .then((r) => r.json())
      .then((j) => { if (!weg && j?.ok) setLage(j.lage ?? j); })
      .catch(() => {});
    return () => { weg = true; };
  }, [termin.personId]);

  const prozent = useMemo(() => fortschritt(stand), [stand]);
  const pruefung = useMemo(() => darfAbschliessen(stand), [stand]);
  // 09.12.2026 (E-472): Die Agenda für DIESEN Kunden — Bonität und Abo-Klarheit nach dem Stand der Akte.
  // Bis die Lage da ist (oder bei einer Störung) stehen beide Fälle als Regie da, wie in der Academy.
  const schritte = useMemo(() => agendaFuer(lage?.auswertung ?? null), [lage]);

  const abhaken = useCallback((key: string) => {
    setStand((v) => ({
      ...v,
      erledigt: v.erledigt.includes(key) ? v.erledigt.filter((k) => k !== key) : [...v.erledigt, key],
    }));
    setFehler(null);
  }, []);

  const notieren = useCallback((key: string, text: string) => {
    setStand((v) => ({ ...v, notizen: { ...v.notizen, [key]: text } }));
    setFehler(null);
  }, []);

  // ── DER ANSPRUCHS-CHECK HAKT SICH SELBST AB (06.09.2026, Scheibe 7) ──────
  // Dieser Schritt hat kein „erledigt“ nach Gefühl: Er ist fertig, wenn zehn von
  // zehn Fragen beantwortet sind. Deshalb setzt ihn der Check selbst — und zwar
  // nur in die eine Richtung. Wer den Haken von Hand wieder wegnimmt (weil er
  // noch einmal ran will), bekommt ihn nicht in derselben Sekunde zurück; das
  // Wegnehmen ändert die Antworten nicht, und nur die zählen hier.
  const anspruecheGemeldet = useRef(false);
  const anspruecheStandMelden = useCallback((beantwortet: number, gesamt: number) => {
    if (beantwortet < gesamt || anspruecheGemeldet.current) return;
    anspruecheGemeldet.current = true;
    setStand((v) => (v.erledigt.includes("ansprueche") ? v : { ...v, erledigt: [...v.erledigt, "ansprueche"] }));
  }, []);

  const abschliessen = async () => {
    if (!pruefung.ok) {
      setFehler(`Es fehlt noch: ${pruefung.fehlt.join(" · ")}`);
      // E-567: Der erste fehlende Schritt klappt auf, und der rollende Teil fährt zu ihm — am Handy standen vorher nur
      // Uhr und Balken im Bild. Die Namen in `fehlt` sind die Schritt-Titel (darfAbschliessen), ggf. „(Notiz fehlt)“.
      const erster = pruefung.fehlt[0] ?? "";
      const schritt = schritte.find((a) => erster === a.titel || erster.startsWith(`${a.titel} (`));
      if (schritt) {
        setOffen(schritt.key);
        const ruhig = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        window.requestAnimationFrame(() => agendaRef.current?.querySelector<HTMLElement>(`[data-schritt="${schritt.key}"]`)
          ?.scrollIntoView({ block: "start", behavior: ruhig ? "auto" : "smooth" }));
      }
      return;
    }
    setBusy("fertig");
    const r = await fetch(`/api/fiaon/agent/onboarding/termine/${termin.id}/ergebnis`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ergebnis: "erledigt",
        // Die gesammelten Notizen als EIN Verlaufseintrag, in der Reihenfolge
        // der Agenda — so liest es sich später wie ein Protokoll.
        // P1: Die freie Gesprächsnotiz zuerst, dann das Agenda-Protokoll.
        notiz: [
          // 04.09.2026: ohne „Gesprächsnotiz:"-Präfix — die Anzeige setzt das Label selbst (stand doppelt da).
          freiNotiz.trim() ? freiNotiz.trim().replace(/^Gesprächsnotiz:\s*/i, "") : null,
          ...AGENDA
            .filter((a) => (stand.notizen[a.key] ?? "").trim())
            .map((a) => `${a.titel}: ${stand.notizen[a.key].trim()}`),
        ].filter(Boolean).join("\n"),
        agenda: stand,
        dauerSek: sekunden,
      }),
    }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy("");
    if (j?.ok) {
      try { window.localStorage.removeItem(speicherKey); window.localStorage.removeItem(freiKey); } catch { /* egal */ }
      onFertig(j.hinweis || "Startgespräch abgeschlossen — das Konto ist freigeschaltet.");
    } else {
      // Der Grund, nicht „hat nicht geklappt": 403 heißt Zusage fehlt, 404 der
      // Termin ist weg, 5xx der Server. Die Notizen bleiben gespeichert.
      const grund = j?.error || (r ? `HTTP ${r.status}` : "keine Verbindung");
      setFehler(`Der Abschluss hat nicht geklappt (${grund}). Deine Notizen sind zwischengespeichert — bitte noch einmal versuchen.`);
    }
  };

  // ══════════════════════════════════════════════════════════════════════
  // „KUNDE NICHT ERSCHIENEN“ — 24.08.2026
  //
  // VORHER stand hier eine Sicherheitsfrage mit EINEM Ausgang: Ja/Nein, und
  // im Ja-Fall ging die Mail „Termin verpasst“ raus — auch an den Kunden, der
  // gerade abgesagt hatte, und an den mit der falschen Nummer, der sie nie
  // lesen wird.
  // NACHHER klappt an dieser Stelle die Grund-Wahl auf (NichtErschienen.tsx).
  // Sie sagt vor dem Klick, was passieren WIRD, und danach, was passiert IST.
  // Die Sicherheitsfrage entfällt: Der Grund selbst ist die Rückfrage, und
  // jeder Grund trägt seine Folge im Klartext.
  // GRUND: Auftrag des Inhabers vom 24.08.2026.
  // ══════════════════════════════════════════════════════════════════════

  const mmss = `${String(Math.floor(sekunden / 60)).padStart(2, "0")}:${String(sekunden % 60).padStart(2, "0")}`;
  const ueberzogen = sekunden > (termin.dauerMin || 15) * 60;

  return (
    // ── E-054 (Justin 24.08.2026) ─────────────────────────────────────────
    // VORHER: Die Ebene stand hell (Weiß, #0f172a, Gewichte 700/800) mitten im
    // dunklen Office-Raum — Justin: „das ist aktuell noch immer weiß und viel
    // zu wuchtig". NACHHER: `ton="dunkel"` schaltet dieselbe Ebene auf die
    // Office-CI (dunkles Glas, Lichtkante, helle Schrift); der ganze Stil
    // unten folgt derselben Formensprache wie office-pipeline.css /
    // office-onboarding.css. An der Fachlogik ändert sich nichts.
    <FiaonEbene
      offen
      onZu={onZu}
      ton={hell ? "hell" : "dunkel"}
      titel={`Startgespräch mit ${termin.name}`}
      breite={720}
      marke={<span style={{ color: "#93c5fd" }}><Hoerer size={16} /></span>}
      kopf={
        <div className={`min-w-0 flex-1 fi-ob-kopf${hell ? " r-onboarding-ck r-onboarding-ck-kopf" : ""}`}>
          {/* E-567: ein SICHTBARER Weg hinaus — vorher ging das Cockpit nur mit Esc, Klick daneben oder Wischen zu.
              Die Notizen bleiben im Browser gespeichert (Zwischenspeicher oben). */}
          <button type="button" ref={zuRef} className="fi-ob-schliessen" onClick={onZu} title="Schließen – deine Notizen bleiben gespeichert">
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" aria-hidden="true" focusable="false"><path d="m5 5 10 10M15 5 5 15" /></svg>
            <span>Schließen</span>
          </button>
          <p className="fi-ob-ueber">Startgespräch · {termin.datumText}, {termin.uhrzeit} Uhr</p>
          <h2 className="fi-ob-titel">{termin.name}</h2>
          <p className="fi-ob-unter">
            {[
              lage?.paket || termin.paket,
              lage?.zahlungsstand || termin.zahlungsstand,
            ].filter(Boolean).join(" · ") || "Bezahlt — wartet auf die Freischaltung"}
          </p>

          {/* ══════════════════════════════════════════════════════════════
              DIE NUMMER GROSS (19.08.2026)

              ── WARUM SIE VORHER FEHLTE UND WARUM DAS EIN PROBLEM WAR ────
              Es gab nur den Anrufen-Knopf. Der reicht, solange das Softphone
              tut — aber genau zur Terminzeit ist der schlechteste Moment für
              „das Telefon lädt nicht". Dann braucht der Mitarbeiter die Nummer
              zum ABLESEN, um vom Diensthandy zu wählen. Sie im
              Gesprächsblatt zu suchen, kostet die Minute, in der der Kunde
              bereitsitzt.

              ── WARUM GROSS UND MIT ZIFFERNABSTAND ───────────────────────
              Sie wird ABGETIPPT. Eine Nummer in 12,5 px Grau, ohne Gruppen,
              vertippt sich — und ein Vertipper ruft einen fremden Menschen an.
              Deshalb 19 px, tabellarische Ziffern, in Gruppen.

              Der Anrufen-Knopf steht direkt daneben: Wer klicken kann, klickt.
              Wer nicht kann, liest. ══════════════════════════════════════ */}
          {termin.telefon ? (
            <div className="fi-ob-nummer-zeile">
              <a href={`tel:${termin.telefon}`} className="fi-ob-nummer"
                 title="Am Telefon dieses Geräts wählen">
                {nummerGruppiert(termin.telefon)}
              </a>
              {onAnrufen && (
                <button type="button"
                        onClick={() => onAnrufen(termin.telefon!, termin.personId, termin.name)}
                        className="fi-ob-nummer-knopf">
                  <Hoerer size={14} /> Anrufen
                </button>
              )}
            </div>
          ) : (
            <p className="fi-ob-nummer-fehlt">
              Keine Telefonnummer hinterlegt — dieses Gespräch kann nicht geführt werden.
              Bitte im Gesprächsblatt nachtragen.
            </p>
          )}
        </div>
      }
      fuss={
        <div className={`fi-ob-fuss${hell ? " r-onboarding-ck" : ""}`}>
          {/* E-567: Solange die Grund-Wahl offen ist, gehört der Abschluss-Fehler nicht dazu — er kommt mit
              „Zurück zum Gespräch“ wieder (der Zustand bleibt). */}
          {fehler && !noshowOffen && <p className="fi-ob-fehler" role="alert">{fehler}</p>}
          {noshowOffen ? (
            <div className="fi-ob-fuss-zeile">
              <button type="button" onClick={() => setNoshowOffen(false)} aria-expanded={true} className="fi-ob-knopf-still">
                Zurück zum Gespräch
              </button>
              <p className="fi-ob-fuss-hinweis fi-ob-fuss-ne">Wähle oben den Grund. Danach schließt das Cockpit von selbst.</p>
            </div>
          ) : (
            <>
              <div className="fi-ob-fuss-zeile">
                <button type="button" ref={neKnopfRef} onClick={() => setNoshowOffen(true)} disabled={busy !== ""}
                        aria-expanded={false} className="fi-ob-knopf-still">
                  Kunde nicht erschienen
                </button>
                <button type="button" onClick={() => void abschliessen()} disabled={busy !== ""}
                        className="fi-ob-knopf-haupt" data-bereit={pruefung.ok ? "ja" : undefined}>
                  {busy === "fertig" ? "Wird abgeschlossen …" : "Gespräch abschließen & freischalten"}
                </button>
              </div>
              {/* E-567: Steht oben schon der rote Satz „Es fehlt noch …“ (dieselbe Liste), entfällt die graue Zeile —
                  am Handy stand die Liste sonst zweimal in der festen Fußleiste. */}
              {!pruefung.ok && !fehler && (
                <p className="fi-ob-fuss-hinweis">
                  Noch offen: {pruefung.fehlt.join(" · ")}
                </p>
              )}
            </>
          )}
        </div>
      }
      kinder={
        <>
          <style>{COCKPIT_CSS}</style>

          {/* ── E-054 (Justin 24.08.2026): EIN RASTER STATT GESTAPELTER
              MARGINS ─────────────────────────────────────────────────────
              VORHER lagen Leiste, Balken, Agenda und Lage lose nebeneinander,
              jeder Block mit eigenem margin-bottom — die Abstände waren
              ungleich und der Inhalt wirkte gedrängt („viel zu wuchtig").
              NACHHER trägt EIN Grid mit festem Abstand alle Blöcke; die
              Abstände sind damit überall gleich. Reine Darstellung. */}
          <div className={`fi-ob-koerper${hell ? " r-onboarding-ck" : ""}`}>

          {/* ── „KUNDE NICHT ERSCHIENEN“ — oben im rollenden Teil (E-567) ── */}
          {noshowOffen && (
            <div ref={neRef} className="fi-ob-ne-platz">
              <NichtErschienenWahl
                termin={{ id: termin.id, name: termin.name }}
                onAbbruch={() => setNoshowOffen(false)}
                onFertig={(hinweis, warn) => {
                  // Die Notizen dieses Gesprächs braucht niemand mehr — der
                  // Vorgang ist dokumentiert, das Cockpit schließt.
                  try { window.localStorage.removeItem(speicherKey); window.localStorage.removeItem(freiKey); } catch { /* egal */ }
                  setNoshowOffen(false);
                  onFertig(hinweis, warn);
                }}
              />
            </div>
          )}

          {/* ── KOPFLEISTE: ANRUFEN, UHR, FORTSCHRITT ────────────────── */}
          {/* 24.08.2026: VORHER stand hier ein ZWEITER „Anrufen"-Knopf, direkt
              unter dem großen im Kopf — zwei gleiche Knöpfe übereinander, von
              denen einer überflüssig war. NACHHER trägt der Kopf den Anruf
              (dort steht auch die Nummer zum Ablesen), diese Leiste nur noch
              Uhr und Gesprächsblatt. */}
          <div className="fi-ob-leiste">
            <span className="fi-ob-uhr" data-ueber={ueberzogen ? "ja" : undefined}
                  title={`Zugesagt sind ${termin.dauerMin || 15} Minuten`}>
              {mmss}
            </span>
            <a href={`/agent/kunden?person=${termin.personId}`} className="fi-ob-blatt">
              Gesprächsblatt
            </a>
          </div>

          {/* ── FORTSCHRITT ──────────────────────────────────────────────
              24.08.2026: VORHER 4 px Balken mit eigenem margin darunter —
              NACHHER ein 3-px-Haarstrich mit seiner Beschriftung in einer
              eigenen kleinen Gruppe. Der Balken BLEIBT, nur dezenter. */}
          <div className="fi-ob-fortschritt">
            <div className="fi-ob-balken-halter" role="progressbar"
                 aria-valuenow={prozent} aria-valuemin={0} aria-valuemax={100}
                 aria-label="Fortschritt der Agenda">
              <div className="fi-ob-balken" style={{ width: `${prozent}%` }} />
            </div>
            <p className="fi-ob-balken-text">
              {stand.erledigt.length} von {AGENDA.length} Schritten · {prozent} %
            </p>
          </div>

          {/* ══ DIE KUNDENDATEN — NEBEN DER AGENDA, NICHT DAHINTER (P7) ═══
              „Sobald ich auf Gespräch führen klicke, sehe ich die Kundendaten
              nicht mehr." Jetzt stehen sie hier: Stammdaten, Paket, Zahlung,
              Raten, Unterlagen — alles, wonach ein Kunde im Gespräch fragt,
              ohne die Bühne zu verlassen. */}
          {lage?.stammdaten && (
            <div className="fi-ob-stamm">
              {[
                ["Geburtsdatum", lage.stammdaten.geburtsdatum ? geburtsdatumMitAlter(lage.stammdaten.geburtsdatum) : "—"],
                ["Adresse", lage.stammdaten.adresse || "—"],
                ["E-Mail", lage.stammdaten.email || "—"],
                // 09.12.2026 (E-472): „enthalten“ oder mit Preis — derselbe Stand wie in der Akte, vor dem ersten Satz sichtbar.
                ["Bonitätsauswertung", auswertungKurz(lage.auswertung) || "—"],
                ["Bonitätsauskunft", lage.bonitaet || "—"],
                ["Raten", lage.raten
                  ? `${lage.raten.bezahlt} bezahlt · ${lage.raten.offen} offen${lage.raten.ueberfaellig ? ` · ${lage.raten.ueberfaellig} überfällig` : ""}${lage.raten.rateCents != null ? ` · ${(lage.raten.rateCents / 100).toLocaleString("de-DE", { minimumFractionDigits: 2 })} €/Monat` : ""}`
                  : "—"],
                ["Nächste Rate", lage.raten?.naechsteAm
                  ? new Date(String(lage.raten.naechsteAm).slice(0, 10) + "T12:00:00Z").toLocaleDateString("de-DE")
                  : "—"],
                ["Unterlagen", lage.dokumente
                  ? ((lage.dokumente.fehlend?.length ?? 0) > 0
                      ? `es fehlt: ${(lage.dokumente.fehlend ?? []).map((f) => f.label).join(", ")}`
                      : "vollständig")
                  : "—"],
              ].map(([t, w]) => (
                <div key={t as string} className="fi-ob-stamm-feld">
                  <p className="fi-ob-stamm-t">{t}</p>
                  <p className="fi-ob-stamm-w">{w}</p>
                </div>
              ))}
            </div>
          )}

          {/* ══ GESPRÄCHSNOTIZ MIT PRÜFUNG (P1, 28.08.2026) ═══════════════
              Eine Notiz statt sechs Kästchen: tippen, prüfen lassen, die
              belegten Schritte werden abgehakt. Nur was fehlt, wird gemeldet. */}
          <div className="fi-ob-notizpruefung">
            <label htmlFor={`fi-ob-np-${termin.id}`} className="fi-ob-np-titel">
              Gesprächsnotiz — hier tippst du mit, die Prüfung hakt ab
            </label>
            <textarea id={`fi-ob-np-${termin.id}`} className="fi-ob-np-feld" value={freiNotiz} onChange={(e) => setFreiNotiz(e.target.value)}
                      rows={4}
                      placeholder={"Schreib mit, was besprochen wird — in ganzen Sätzen.\nBeispiel: Kunde wurde begrüßt, Ziel ist eine eigene Karte. Fahrplan erklärt. Laufende Kosten (12 Monatsraten) bestätigt. Nächste Schritte und Erreichbarkeit erklärt."} />
            <div className="fi-ob-np-reihe">
              <button type="button" className="fi-ob-np-knopf" onClick={() => void notizPruefen()} disabled={analyse.laeuft}>
                {analyse.laeuft ? "Prüft …" : "Notiz prüfen & abhaken"}
              </button>
              {analyse.meldung && (
                <span className="fi-ob-np-meldung" role="status" data-gut={analyse.fehlt && analyse.fehlt.length === 0 ? "ja" : undefined}>
                  {analyse.meldung}
                </span>
              )}
            </div>
            {analyse.fehlt && analyse.fehlt.length > 0 && (
              <div role="alert" className="fi-ob-np-fehlt">
                {analyse.fehlt.map((f) => (
                  <p key={f.key} className="fi-ob-np-fehlt-satz">{f.hinweis}</p>
                ))}
                <p className="fi-ob-np-fehlt-fuss">
                  Kläre die Punkte im Gespräch, ergänze die Notiz und prüfe erneut — oder hake unten von Hand ab.
                </p>
              </div>
            )}
            {analyse.verbesserung && (
              <div className="fi-ob-np-vorschlag">
                <p className="fi-ob-np-vorschlag-titel">Vorschlag für eine sauberere Fassung:</p>
                <p className="fi-ob-np-vorschlag-text">{analyse.verbesserung}</p>
                <div>
                  <button type="button" className="fi-ob-np-uebernehmen"
                          onClick={() => { setFreiNotiz(analyse.verbesserung!); setAnalyse((v) => ({ ...v, verbesserung: null })); }}>
                    Übernehmen
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── DIE AGENDA ───────────────────────────────────────────── */}
          <ol className="fi-ob-agenda" ref={agendaRef}>
            {schritte.map((a, i) => {
              const getan = stand.erledigt.includes(a.key);
              const auf = offen === a.key;
              const notiz = stand.notizen[a.key] ?? "";
              const notizFehlt = a.notizPflicht && getan && notiz.trim().length < 10;
              return (
                <li key={a.key} className="fi-ob-schritt" data-getan={getan ? "ja" : undefined}
                    data-auf={auf ? "ja" : undefined} data-schritt={a.key}>
                  <div className="fi-ob-schritt-kopf">
                    <button type="button" onClick={() => abhaken(a.key)}
                            aria-label={getan ? `${a.titel} wieder öffnen` : `${a.titel} abhaken`}
                            aria-pressed={getan}
                            className="fi-ob-haken" data-an={getan ? "ja" : undefined}>
                      {getan ? <Haken /> : <span className="fi-ob-nr">{i + 1}</span>}
                    </button>
                    {/* ── ZWEI KNÖPFE, ZWEI NAMEN ──────────────────────────
                        Der Haken links und dieser Titel trugen beide den
                        Schritt-Namen. Für einen Screenreader (und für den
                        Prüfstand) waren sie damit nicht unterscheidbar: „Wähle
                        ‚Fahrplan erklärt'" — welchen von beiden?
                        Aufgefallen beim Browserlauf, der den falschen traf. */}
                    <button type="button" onClick={() => setOffen(auf ? null : a.key)}
                            aria-label={`${a.titel} — Anleitung ${auf ? "zuklappen" : "aufklappen"}`}
                            className="fi-ob-schritt-titel" aria-expanded={auf}>
                      <span>{a.titel}</span>
                      {a.notizPflicht && <span className="fi-ob-pflicht">Notiz nötig</span>}
                      {notizFehlt && <span className="fi-ob-mahnt">Notiz fehlt</span>}
                    </button>
                  </div>
                  {auf && (
                    <div className="fi-ob-schritt-koerper">
                      <p className="fi-ob-zweck">{a.zweck}</p>
                      {/* ── 09.09.2026 (E-168, Punkt 8) ──────────────────────
                          Die Selbstauskunft füllt der Kunde selbst aus. Hier
                          stehen nur seine Antworten (SelbstauskunftStand) —
                          das Abfragen im Gespräch ist weg; auf ausdrücklichen
                          Wunsch des Kunden lässt sich nachtragen. */}
                      {a.key === "ansprueche" ? (
                        <SelbstauskunftStand personId={termin.personId} terminId={termin.id}
                                             onStand={anspruecheStandMelden} />
                      ) : (
                        <ul className="fi-ob-punkte">
                          {a.punkte.map((punkt) => <li key={punkt}>{punkt}</li>)}
                        </ul>
                      )}
                      {/* ══════════════════════════════════════════════════
                          DIE KERNBOTSCHAFT — FÜR DAS KUNDENGESPRÄCH

                          Genau an diesem Schritt („Abo-Klarheit") wird sie
                          gebraucht: Der Mitarbeiter erklärt dem Kunden die
                          laufenden Kosten, und dabei gehört der Satz über
                          Bonität und SCHUFA-Meldung dazu — im freigegebenen
                          Wortlaut, nicht in eigenen Worten.

                          Sie steht hier eingeblendet und nicht als Link: Wer
                          im Gespräch eine Seite wechseln muss, sagt den Satz
                          aus dem Gedächtnis. Und dann fehlt die Hälfte.

                          Dasselbe Bauteil wie in der Academy — eine zweite
                          Fassung wären zwei Sätze, die auseinanderlaufen.
                          ══════════════════════════════════════════════════ */}
                      {/* 24.08.2026: VORHER Inline-Stile mit fontWeight 700 und
                          eigenen Rändern, dazu die HELLE Kernbotschaft-Karte auf
                          dunklem Grund — NACHHER Versalien-Label im Haus-Muster
                          (500 / 10,5 px / .14em / #93c5fd) und dieselbe Karte in
                          ihrer dunklen Fassung. Der Wortlaut bleibt unberührt. */}
                      {a.key === "abo_klarheit" && (
                        <div className="fi-ob-kern">
                          <p className="fi-ob-kern-titel">
                            Das sagst du dem Kunden — wörtlich
                          </p>
                          <KernbotschaftKarte dunkel={!hell} />
                        </div>
                      )}
                      <textarea
                        value={notiz}
                        onChange={(e) => notieren(a.key, e.target.value)}
                        rows={2}
                        placeholder={a.notizFrage || "Notiz zu diesem Schritt (freiwillig)"}
                        aria-label={`Notiz zu ${a.titel}`}
                        className="fi-ob-notiz"
                      />
                      {a.notizPflicht && (
                        <p className="fi-ob-notiz-fuss" data-fehlt={notizFehlt ? "ja" : undefined}>
                          {notiz.trim().length >= 10
                            ? "Steht im Protokoll."
                            : `Pflicht — noch ${Math.max(0, 10 - notiz.trim().length)} Zeichen`}
                        </p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          {/* ── DIE LAGE DES KUNDEN ─────────────────────────────────── */}
          {lage && (
            <div className="fi-ob-lage">
              <p className="fi-ob-lage-titel">Was wir über ihn wissen</p>
              {/* Das Feld heißt `fehlend` (server/lib/fiaon-kundenlage.ts) und ist
                  eine Liste von { art, label }. Der erste Entwurf las `fehlt` —
                  immer undefined, also stand hier IMMER „vollständig". Genau an
                  dem Schritt, der verlangt, konkret zu sagen, was fehlt. */}
              {lage.dokumente?.fehlend?.length
                ? <p className="fi-ob-lage-zeile" data-warn="ja">
                    Es fehlt: {lage.dokumente.fehlend.map((d: any) => d.label || d.art).join(", ")}
                  </p>
                : lage.dokumente
                  ? <p className="fi-ob-lage-zeile">Unterlagen sind vollständig.</p>
                  : <p className="fi-ob-lage-zeile">Unterlagen: Stand konnte nicht geladen werden.</p>}
              {lage.bonitaet && <p className="fi-ob-lage-zeile">Bonitätsauskunft: {lage.bonitaet}</p>}
            </div>
          )}
          </div>
        </>
      }
    />
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DER ANSPRUCHS-CHECK IM GESPRÄCH — Schritt 8 (06.09.2026, Scheibe 7, Modul A)
//
// ── WARUM ER HIER STEHT UND NICHT NUR IM KUNDENBEREICH ─────────────────────
// Lücken-Audit 06.09.2026: 393 von 521 zahlenden Kunden hängen am Startgespräch.
// Das Gespräch endete ohne etwas, das man in die Hand nehmen kann — den Check
// gab es nur im Kundenbereich, wo ihn kaum jemand von allein führt. Jetzt führt
// ihn der Mitarbeiter AM TELEFON, und danach steht in der Akte und in seinem
// Bereich dieselbe Liste mit denselben Beträgen.
//
// ── EINE FRAGE ZUR ZEIT ────────────────────────────────────────────────────
// Zehn Fragen auf einem Bildschirm sind ein Formular, und ein Formular füllt man
// NACH dem Gespräch aus dem Gedächtnis. Eine Frage zur Zeit ist ein Gespräch:
// vorlesen, antworten, weiter. Die Antwortflächen sind groß, weil der Mensch
// dabei den Hörer am Ohr hat und nicht auf den Bildschirm sieht.
//
// ── JEDE ANTWORT GEHT SOFORT AN DEN SERVER ─────────────────────────────────
// Anders als die Gesprächsnotizen (die liegen bewusst im Browser, sie sind ein
// Entwurf) sind diese zehn Antworten Akte. Ein Gespräch, das in Minute zwölf
// abreißt, hat danach elf gespeicherte Antworten — nicht null.
//
// ── „STIMMT DAS NOCH?“ STATT DOPPELT FRAGEN ────────────────────────────────
// Was der Kunde schon gesagt hat — im Antrag oder selbst im Bereich — wird
// vorgelesen und bestätigt, nicht neu erhoben. Erst der Klick auf „Stimmt“
// macht daraus eine Antwort aus dem Startgespräch.
// ═══════════════════════════════════════════════════════════════════════════

/** Eine Zeile der Ergebnisliste — die Form, die der Server liefert (checkAntwort). */
interface BefundZeile {
  schluessel: string; titel: string; kategorie: string;
  betragCents: number | null; rhythmus: string; begruendung: string; naechsterSchritt: string;
  stelle: string; wasWirTun: string; rechtsgrundlage: string; quelleUrl: string; geprueftAm: string;
  stand: string; fristAm: string | null; vorgangId: number | null;
}

interface CheckDaten {
  antworten: Record<string, unknown>;
  beantwortet: number;
  gesamt: number;
  befunde: BefundZeile[];
  summeMonatlichCents: number;
  /** Woher die gespeicherte Antwort kam: 'kunde' · 'startgespraech' · 'antrag'. */
  quelle: Record<string, string>;
  /** Vorschläge aus dem Antrag, die noch NICHT als Antwort gespeichert sind. */
  vorbelegung: Record<string, { wert: unknown; herkunft: string; feld: string }>;
  /** Sätze für den Mitarbeiter zu Feldern, die der Antrag nur halb hergibt. */
  hinweise: Record<string, string>;
}

const eurAc = (cents: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);
/** „2026-09-05“ → „05.09.2026“ — reine Zeichenarbeit, keine Zeitzone im Spiel. */
const datumAc = (iso: string) => String(iso || "").split("-").reverse().join(".");
const RHYTHMUS_WORT: Record<string, string> = { monatlich: "im Monat", jaehrlich: "im Jahr", einmalig: "einmalig" };
const STAND_WORT_AC: Record<string, string> = {
  offen: "Noch nicht beantragt", beantragt: "Beantragt", bewilligt: "Bewilligt",
  abgelehnt: "Abgelehnt", verworfen: "Zurückgestellt", nicht_zutreffend: "Trifft nicht mehr zu",
};
const istDa = (w: unknown) => w !== undefined && w !== null;

/** Eine Antwort so schreiben, wie der Mitarbeiter sie vorliest. */
function antwortText(frage: Frage, wert: unknown): string {
  if (!istDa(wert)) return "—";
  if (frage.art === "ja_nein") return wert === true ? "Ja" : "Nein";
  if (frage.art === "betrag") return eurAc(Number(wert));
  if (frage.art === "zahl") return String(Number(wert));
  if (frage.art === "wahl") return (frage.optionen ?? []).find((o) => o.wert === String(wert))?.text ?? String(wert);
  const liste = Array.isArray(wert) ? (wert as string[]) : [];
  const texte = liste.map((w) => (frage.optionen ?? []).find((o) => o.wert === w)?.text ?? w);
  return texte.length ? texte.join(", ") : "—";
}

/** Die Serverantwort in die Form bringen, mit der diese Ebene rechnet. */
function alsDaten(j: any): CheckDaten {
  return {
    antworten: (j?.antworten ?? {}) as Record<string, unknown>,
    beantwortet: Number(j?.beantwortet ?? 0),
    gesamt: Number(j?.gesamt ?? j?.fragenGesamt ?? FRAGEN.length),
    befunde: Array.isArray(j?.befunde) ? (j.befunde as BefundZeile[]) : [],
    summeMonatlichCents: Number(j?.summeMonatlichCents ?? 0),
    quelle: (j?.quelle ?? {}) as Record<string, string>,
    vorbelegung: (j?.vorbelegung ?? {}) as Record<string, { wert: unknown; herkunft: string; feld: string }>,
    hinweise: (j?.hinweise ?? {}) as Record<string, string>,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// SELBSTAUSKUNFT — ZEIGEN, NICHT ABFRAGEN (09.09.2026, E-168, Team-Feedback Punkt 8)
//
// Florentine: „Das Gespräch sollte nicht wie ein Bewerbungs- oder Verhörgespräch
// wirken. Außerdem sind einige dieser Angaben sehr privat." Der Kunde trägt die
// Angaben selbst in seinem Bereich ein (Selbstauskunft, vor dem Startgespräch).
// Hier steht nur, was vorliegt — und ein Nachtrag-Weg für den Fall, dass der
// Kunde am Telefon ausdrücklich darum bittet, dass der Mitarbeiter es einträgt.
// ═══════════════════════════════════════════════════════════════════════════
function SelbstauskunftStand({ personId, terminId, onStand }: {
  personId: number; terminId: number; onStand: (beantwortet: number, gesamt: number) => void;
}) {
  const [daten, setDaten] = useState<CheckDaten | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [nachtragen, setNachtragen] = useState(false);
  useEffect(() => {
    let weg = false;
    void fetch(`/api/fiaon/agent/app/ansprueche/${personId}`, { credentials: "include" })
      .then((r) => r.json())
      .then((j) => {
        if (weg) return;
        if (!j?.ok) { setFehler(j?.error || "Die Selbstauskunft lässt sich gerade nicht laden."); return; }
        setDaten(alsDaten(j));
      })
      .catch(() => { if (!weg) setFehler("Die Selbstauskunft lässt sich gerade nicht laden."); });
    return () => { weg = true; };
  }, [personId]);
  useEffect(() => { if (daten) onStand(daten.beantwortet, daten.gesamt); }, [daten, onStand]);
  if (nachtragen) return <AnspruchsCheck personId={personId} terminId={terminId} onStand={onStand} />;
  if (fehler) return <p className="fi-ac-hinweis">{fehler}</p>;
  if (!daten) return <p className="fi-ac-hinweis">Lade …</p>;
  const beantwortet = FRAGEN.filter((q) => istDa(daten.antworten[q.schluessel]));
  return (
    <div className="fi-ac">
      <p className="fi-ac-hinweis">
        {daten.beantwortet === 0
          ? "Der Kunde hat seine Selbstauskunft noch nicht ausgefüllt. Sie wartet in seinem Bereich auf der Startseite — sag ihm, dass er sie in Ruhe nach dem Gespräch machen kann. Nichts abfragen."
          : daten.beantwortet < daten.gesamt
            ? `${daten.beantwortet} von ${daten.gesamt} Fragen sind beantwortet. Der Rest wartet in seinem Bereich — nicht am Telefon nachfragen.`
            : "Die Selbstauskunft liegt vollständig vor. Kurz bestätigen, nicht vorlesen."}
      </p>
      {beantwortet.length > 0 && (
        <ul className="fi-ob-punkte">
          {beantwortet.map((q) => <li key={q.schluessel}><b>{q.text}</b> — {antwortText(q, daten.antworten[q.schluessel])}</li>)}
        </ul>
      )}
      <p className="fi-ac-wortlaut">
        <b>Wenn er fragt, was dabei herauskommt</b>
        „Das können Sie beantragen. Über den Betrag entscheidet die Stelle.“
      </p>
      <button type="button" className="fi-ob-knopf-still" onClick={() => setNachtragen(true)}
              title="Nur wenn der Kunde ausdrücklich darum bittet, dass du seine Angaben einträgst.">
        Antworten auf Wunsch des Kunden eintragen
      </button>
    </div>
  );
}

function AnspruchsCheck({ personId, terminId, onStand }: {
  personId: number;
  terminId: number;
  /** Meldet nach jedem Laden und jedem Speichern, wie viele Fragen stehen. */
  onStand: (beantwortet: number, gesamt: number) => void;
}) {
  const [daten, setDaten] = useState<CheckDaten | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [ergebnis, setErgebnis] = useState(false);
  // Schlüssel, bei denen der Mitarbeiter „Ändern“ gewählt hat — dort verschwindet
  // die Bestätigungszeile für dieses Gespräch.
  const [aendern, setAendern] = useState<string[]>([]);
  const [eingabe, setEingabe] = useState("");
  const [mehrfach, setMehrfach] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [verwerfen, setVerwerfen] = useState<{ schluessel: string; grund: string } | null>(null);

  useEffect(() => {
    let weg = false;
    void fetch(`/api/fiaon/agent/app/ansprueche/${personId}`, { credentials: "include" })
      .then((r) => r.json())
      .then((j) => {
        if (weg) return;
        if (!j?.ok) { setFehler(j?.error || "Der Anspruchs-Check lässt sich gerade nicht laden."); return; }
        const d = alsDaten(j);
        setDaten(d);
        const erste = FRAGEN.findIndex((q) => !istDa(d.antworten[q.schluessel]));
        setI(erste === -1 ? 0 : erste);
        setErgebnis(erste === -1);
      })
      .catch(() => { if (!weg) setFehler("Der Anspruchs-Check lässt sich gerade nicht laden."); });
    return () => { weg = true; };
  }, [personId]);

  useEffect(() => { if (daten) onStand(daten.beantwortet, daten.gesamt); }, [daten, onStand]);

  const f: Frage | undefined = FRAGEN[i];

  // Das Eingabefeld folgt der Frage: gespeicherte Antwort, sonst der Vorschlag
  // aus dem Antrag, sonst leer. Beträge liegen in Cent und werden in Euro
  // gezeigt — mit Komma, weil hier deutsch getippt wird.
  useEffect(() => {
    if (!daten || !f) { setEingabe(""); setMehrfach([]); return; }
    const gespeichert = daten.antworten[f.schluessel];
    const w = istDa(gespeichert) ? gespeichert : daten.vorbelegung[f.schluessel]?.wert;
    if (f.art === "mehrfach") {
      setMehrfach(Array.isArray(w) ? (w as string[]) : []);
      setEingabe("");
      return;
    }
    if (!istDa(w) || (f.art !== "zahl" && f.art !== "betrag")) { setEingabe(""); return; }
    setEingabe(f.art === "betrag" ? String(Number(w) / 100).replace(".", ",") : String(Math.floor(Number(w))));
  }, [i, daten, f]);

  const weiter = useCallback(() => {
    if (i + 1 < FRAGEN.length) setI(i + 1); else setErgebnis(true);
  }, [i]);

  const speichern = async (schluessel: string, wert: unknown, danach: "weiter" | "bleiben") => {
    setBusy(true); setFehler(null);
    const r = await fetch(`/api/fiaon/agent/app/ansprueche/${personId}`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ frageSchluessel: schluessel, wert, terminId }),
    }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    if (!j?.ok) {
      // Der Grund, nicht „hat nicht geklappt“: Der Mitarbeiter muss wissen, ob
      // er die Antwort noch einmal geben muss — sie ist sonst NICHT in der Akte.
      setFehler(j?.error || (r ? `Die Antwort ging nicht durch (HTTP ${r.status}) — sie ist nicht gespeichert.` : "Keine Verbindung — die Antwort ist nicht gespeichert."));
      return;
    }
    setDaten(alsDaten(j));
    if (danach === "weiter") weiter();
  };

  const zahlUebernehmen = () => {
    if (!f) return;
    const roh = eingabe.replace(/\./g, "").replace(",", ".").trim();
    const z = Number(roh);
    if (!roh || !Number.isFinite(z) || z < 0) { setFehler("Bitte eine Zahl eintragen."); return; }
    void speichern(f.schluessel, f.art === "betrag" ? Math.round(z * 100) : Math.floor(z), "weiter");
  };

  const punktVerwerfen = async () => {
    if (!verwerfen) return;
    setBusy(true); setFehler(null);
    const r = await fetch(`/api/fiaon/agent/app/ansprueche/${personId}/verworfen`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ regelSchluessel: verwerfen.schluessel, grund: verwerfen.grund }),
    }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    if (!j?.ok) { setFehler(j?.error || "Der Punkt konnte nicht zurückgestellt werden."); return; }
    setDaten(alsDaten(j));
    setVerwerfen(null);
  };

  if (!daten) {
    return fehler
      ? <p className="fi-ac-fehler" role="alert">{fehler}</p>
      : <div className="fi-ac-laden" aria-hidden="true" />;
  }

  // ── DIE BESTÄTIGUNGSZEILE ────────────────────────────────────────────────
  // Sie erscheint, solange der Wert von woanders kommt: aus dem Antrag oder vom
  // Kunden selbst im Bereich. Nach „Stimmt“ steht die Antwort auf
  // 'startgespraech' — und die Zeile bleibt weg.
  const gespeichert = f ? daten.antworten[f.schluessel] : undefined;
  const vorschlag = f ? daten.vorbelegung[f.schluessel] : undefined;
  const quelle = f ? daten.quelle[f.schluessel] : undefined;
  const zuBestaetigen = !!f && aendern.indexOf(f.schluessel) === -1 && (
    (istDa(gespeichert) && (quelle === "kunde" || quelle === "antrag"))
      ? { wert: gespeichert, woher: quelle === "kunde" ? "Vom Kunden" : "Aus dem Antrag" }
      : (!istDa(gespeichert) && vorschlag ? { wert: vorschlag.wert, woher: "Aus dem Antrag" } : null)
  );

  if (!ergebnis && f) {
    // Der Hinweis (etwa: im Antrag steht nur die Kaltmiete) hilft, solange die
    // Frage im Gespräch noch nicht beantwortet ist. Danach ist er Lärm.
    const hinweis = quelle === "startgespraech" ? undefined : daten.hinweise[f.schluessel];
    return (
      <div className="fi-ac">
        <div className="fi-ac-kopf">
          <span>Frage {i + 1} von {FRAGEN.length}</span>
          <span className="rechts">
            <button type="button" className="fi-ac-text-knopf" onClick={() => setErgebnis(true)}>
              Ergebnis ansehen
            </button>
          </span>
        </div>
        <div className="fi-ac-stufen" role="progressbar" aria-valuenow={daten.beantwortet}
             aria-valuemin={0} aria-valuemax={FRAGEN.length} aria-label="Beantwortete Fragen">
          {FRAGEN.map((q, k) => (
            <span key={q.schluessel} className="fi-ac-stufe"
                  data-an={istDa(daten.antworten[q.schluessel]) ? "fertig" : k === i ? "jetzt" : undefined} />
          ))}
        </div>

        <p className="fi-ac-frage">{f.text}</p>
        <p className="fi-ac-warum">{f.warum}</p>
        {hinweis && <p className="fi-ac-hinweis">{hinweis}</p>}

        {zuBestaetigen ? (
          <div className="fi-ac-bestaetigen">
            <span className="fi-ac-quelle">{zuBestaetigen.woher}</span>
            <p><b>{antwortText(f, zuBestaetigen.wert)}</b> — stimmt das noch?</p>
            <div className="fi-ac-reihe">
              <button type="button" className="fi-ac-knopf" disabled={busy}
                      onClick={() => void speichern(f.schluessel, zuBestaetigen.wert, "weiter")}>
                {busy ? "Wird gespeichert …" : "Stimmt"}
              </button>
              <button type="button" className="fi-ac-knopf still" disabled={busy}
                      onClick={() => setAendern([...aendern, f.schluessel])}>
                Ändern
              </button>
            </div>
          </div>
        ) : (
          <>
            {f.art === "ja_nein" && (
              <div className="fi-ac-reihe">
                <button type="button" className="fi-ac-knopf still" disabled={busy}
                        data-gewaehlt={gespeichert === true ? "ja" : undefined}
                        onClick={() => void speichern(f.schluessel, true, "weiter")}>Ja</button>
                <button type="button" className="fi-ac-knopf still" disabled={busy}
                        data-gewaehlt={gespeichert === false ? "ja" : undefined}
                        onClick={() => void speichern(f.schluessel, false, "weiter")}>Nein</button>
                {/* „Weiß ich nicht“ speichert bewusst NICHTS: Eine erfundene
                    Antwort wäre eine Zahl in einem Antrag an eine Behörde. Die
                    Frage bleibt offen und der Balken zeigt es. */}
                <button type="button" className="fi-ac-knopf still" disabled={busy}
                        onClick={weiter}>Weiß ich nicht</button>
              </div>
            )}

            {(f.art === "zahl" || f.art === "betrag") && (
              <>
                <label className="fi-ac-feld">
                  <span>{f.art === "betrag" ? "Betrag in Euro" : "Anzahl Personen"}</span>
                  <input inputMode={f.art === "betrag" ? "decimal" : "numeric"}
                         value={eingabe} onChange={(e) => setEingabe(e.target.value)}
                         placeholder={f.art === "betrag" ? "z. B. 1.850" : "z. B. 2"} />
                </label>
                <div className="fi-ac-reihe">
                  <button type="button" className="fi-ac-knopf" disabled={busy || !eingabe.trim()}
                          onClick={zahlUebernehmen}>{busy ? "Wird gespeichert …" : "Übernehmen"}</button>
                  {f.art === "zahl" && (
                    <button type="button" className="fi-ac-knopf still" disabled={busy}
                            onClick={() => void speichern(f.schluessel, 0, "weiter")}>Keine</button>
                  )}
                  <button type="button" className="fi-ac-knopf still" disabled={busy}
                          onClick={weiter}>Weiß ich nicht</button>
                </div>
              </>
            )}

            {f.art === "wahl" && (
              <div className="fi-ac-wahl">
                {(f.optionen ?? []).map((o) => (
                  <button key={o.wert} type="button" className="fi-ac-knopf still" disabled={busy}
                          data-gewaehlt={gespeichert === o.wert ? "ja" : undefined}
                          onClick={() => void speichern(f.schluessel, o.wert, "weiter")}>{o.text}</button>
                ))}
                <button type="button" className="fi-ac-knopf still" disabled={busy}
                        onClick={weiter}>Weiß ich nicht</button>
              </div>
            )}

            {f.art === "mehrfach" && (
              <>
                <div className="fi-ac-wahl">
                  {(f.optionen ?? []).map((o) => (
                    <button key={o.wert} type="button" className="fi-ac-knopf still" disabled={busy}
                            data-gewaehlt={mehrfach.indexOf(o.wert) !== -1 ? "ja" : undefined}
                            onClick={() => {
                              // „Keins davon“ schließt alles andere aus — und
                              // umgekehrt. Sonst stünde „Kfz und keins davon“.
                              if (o.wert === "keins") { setMehrfach(["keins"]); return; }
                              const ohne = mehrfach.filter((x) => x !== "keins" && x !== o.wert);
                              setMehrfach(mehrfach.indexOf(o.wert) === -1 ? [...ohne, o.wert] : ohne);
                            }}>{o.text}</button>
                  ))}
                </div>
                <div className="fi-ac-reihe">
                  <button type="button" className="fi-ac-knopf" disabled={busy || mehrfach.length === 0}
                          onClick={() => void speichern(f.schluessel, mehrfach, "weiter")}>
                    {busy ? "Wird gespeichert …" : "Übernehmen"}
                  </button>
                  <button type="button" className="fi-ac-knopf still" disabled={busy}
                          onClick={weiter}>Weiß ich nicht</button>
                </div>
              </>
            )}
          </>
        )}

        {fehler && <p className="fi-ac-fehler" role="alert">{fehler}</p>}

        <div className="fi-ac-fuss">
          <button type="button" className="fi-ac-text-knopf" disabled={i === 0} onClick={() => setI(Math.max(0, i - 1))}>
            ← Zurück
          </button>
          <span className="rechts">
            <button type="button" className="fi-ac-text-knopf" onClick={weiter}>Überspringen →</button>
          </span>
        </div>
      </div>
    );
  }

  // ── DAS ERGEBNIS ─────────────────────────────────────────────────────────
  const liste = daten.befunde;
  const summe = daten.summeMonatlichCents;
  const ohneBetrag = liste.filter((b) => b.betragCents === null).length;
  const offen = FRAGEN.length - daten.beantwortet;

  return (
    <div className="fi-ac">
      <p className="fi-ac-wortlaut">
        <b>So sagst du es dem Kunden</b>
        „Das können Sie beantragen. Über den Betrag entscheidet die Stelle.“
      </p>

      {offen > 0 && (
        <p className="fi-ac-hinweis">
          {/* E-567: vorher „… erst bei zehn von zehn“ neben „0 von 17“ — der Schritt hakt sich ab, wenn ALLE Fragen stehen. */}
          {daten.beantwortet} von {FRAGEN.length} Fragen beantwortet. Die Liste wird
          {offen === 1 ? " mit der letzten Antwort" : ` mit den ${offen} offenen Antworten`} genauer —
          und der Schritt gilt erst als erledigt, wenn alle {FRAGEN.length} Fragen beantwortet sind.
        </p>
      )}

      {liste.length > 0 && (
        <div className="fi-ac-summe">
          <span className="zahl">
            {summe > 0 ? eurAc(summe) : `${liste.length} ${liste.length === 1 ? "Punkt" : "Punkte"}`}
            <small>{summe > 0 ? "im Monat, heute schon bezifferbar" : "auf seiner Liste"}</small>
          </span>
          <p>
            {ohneBetrag > 0
              ? `${ohneBetrag} ${ohneBetrag === 1 ? "Punkt bekommt seinen Betrag" : "Punkte bekommen ihren Betrag"} erst aus Vergleich oder Bescheid. `
              : ""}
            Dieselbe Liste steht ab sofort in seinem Bereich unter „Ansprüche“.
          </p>
        </div>
      )}

      {liste.length === 0 && (
        <p className="fi-ac-ruhe">
          {daten.beantwortet >= FRAGEN.length
            ? "Nach seinen Angaben steht heute kein Punkt auf der Liste. Das ist ein Ergebnis, kein Fehler — sag es ihm so, und sag ihm, dass sich das mit jeder Änderung ändern kann."
            : "Noch kein Punkt — die Liste entsteht mit den Antworten."}
        </p>
      )}

      <div className="fi-ac-liste">
        {liste.map((b) => {
          const regel = REGELN.find((r) => r.schluessel === b.schluessel);
          const spanne = b.betragCents === null && regel && regel.betragMinCents !== null
            && regel.betragMaxCents !== null && regel.betragMinCents !== regel.betragMaxCents
            ? `${eurAc(regel.betragMinCents)} – ${eurAc(regel.betragMaxCents)}`
            : null;
          const wirdVerworfen = verwerfen?.schluessel === b.schluessel;
          return (
            <article key={b.schluessel} className="fi-ac-befund">
              <div className="fi-ac-befund-kopf">
                <h4>{b.titel}</h4>
                <span className="fi-ac-stempel"
                      data-ton={b.stand === "bewilligt" ? "gut" : b.stand === "abgelehnt" ? "warn" : undefined}>
                  {STAND_WORT_AC[b.stand] ?? b.stand}
                </span>
              </div>
              <p className="fi-ac-betrag" data-offen={b.betragCents === null && !spanne ? "ja" : undefined}>
                {b.betragCents !== null
                  ? <>{eurAc(b.betragCents)}<small>{RHYTHMUS_WORT[b.rhythmus] ?? ""}</small></>
                  : spanne
                    ? <>{spanne}<small>{RHYTHMUS_WORT[b.rhythmus] ?? ""}</small></>
                    : <>Der Betrag ergibt sich erst aus {b.kategorie === "vertrag" ? "seinem Vergleich" : "dem Bescheid"}.</>}
              </p>
              <p className="fi-ac-begruendung">{b.begruendung}</p>
              <dl className="fi-ac-fakten">
                <dt>Stelle</dt><dd>{b.stelle}</dd>
                <dt>Wir tun</dt><dd>{b.wasWirTun}</dd>
                <dt>Grundlage</dt>
                <dd>
                  {b.rechtsgrundlage} ·{" "}
                  <a href={b.quelleUrl} target="_blank" rel="noopener noreferrer">Quelle</a> ·
                  {" "}Stand {datumAc(b.geprueftAm)}
                </dd>
                {b.fristAm && <><dt>Frist</dt><dd>{b.fristAm}</dd></>}
              </dl>
              {b.stand === "offen" && !wirdVerworfen && (
                <div>
                  <button type="button" className="fi-ac-knopf still klein" disabled={busy}
                          onClick={() => setVerwerfen({ schluessel: b.schluessel, grund: "" })}>
                    Passt nicht — zurückstellen
                  </button>
                </div>
              )}
              {wirdVerworfen && (
                <>
                  <label className="fi-ac-feld">
                    <span>Warum passt der Punkt nicht?</span>
                    <input value={verwerfen!.grund} autoFocus
                           onChange={(e) => setVerwerfen({ schluessel: b.schluessel, grund: e.target.value })}
                           placeholder="z. B. Auto ist seit Juli verkauft" />
                  </label>
                  <div className="fi-ac-reihe">
                    <button type="button" className="fi-ac-knopf" disabled={busy || verwerfen!.grund.trim().length < 5}
                            onClick={() => void punktVerwerfen()}>
                      {busy ? "Wird gespeichert …" : "Zurückstellen"}
                    </button>
                    <button type="button" className="fi-ac-knopf still" disabled={busy}
                            onClick={() => setVerwerfen(null)}>Abbrechen</button>
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>

      {fehler && <p className="fi-ac-fehler" role="alert">{fehler}</p>}

      <div className="fi-ac-reihe">
        <button type="button" className="fi-ac-knopf still" onClick={() => {
          const erste = FRAGEN.findIndex((q) => !istDa(daten.antworten[q.schluessel]));
          setI(erste === -1 ? 0 : erste);
          setAendern([]);
          setErgebnis(false);
        }}>
          {offen > 0 ? "Weiter beantworten" : "Antworten ändern"}
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DER STIL — 24.08.2026, E-054
//
// ── WARUM NEU (Justin, wörtlich) ───────────────────────────────────────────
// „hier bitte neu machen, in unseren CI — das ist aktuell noch immer weiß und
// viel zu wuchtig, man kann am Handy kaum scrollen — das muss flüssiger laufen
// und cleanere Darstellung."
//
// ── VORHER / NACHHER ───────────────────────────────────────────────────────
// VORHER: weiße Flächen (#fff), Text #0f172a, Schriftgewichte 700/800, ein
// Rahmen um jeden Kasten, Abstände über gestapelte margins.
// NACHHER: Office-Glas — rgba(15,23,42,.6), 1 px rgba(255,255,255,.12),
// backdrop-filter blur(14–16px) —, 'Inter' in 300/400/500 (NIE 700/800: genau
// das war das „Wuchtige"), Titel und Zahlen LEICHT und groß statt fett, ein
// einziges Raster mit gleichem Abstand statt margin-Stapeln.
//
// Die Werte sind nicht neu erfunden, sondern 1:1 aus office-pipeline.css und
// office-onboarding.css übernommen — ein Raum, eine Formensprache.
// ═══════════════════════════════════════════════════════════════════════════
const COCKPIT_CSS = `
/* ── DER KOPF ─────────────────────────────────────────────────────────────
   24.08.2026: VORHER 11-px-Versalien in Grau, Titel 19 px/800, Nummer 700 auf
   Weiß — NACHHER das Haus-Label (500 / 10,5 px / .14em / #93c5fd), der Name
   groß und LEICHT (300), die Nummer als Glaskachel zum Ablesen. */
.fi-ob-ueber{margin:0;font:500 10.5px/1 'Inter',sans-serif;letter-spacing:.14em;
  text-transform:uppercase;color:#93c5fd}
.fi-ob-titel{margin:10px 0 0;font:300 27px/1.15 'Inter',sans-serif;letter-spacing:-.02em;
  color:#fff;overflow-wrap:anywhere}
.fi-ob-unter{margin:5px 0 0;font:300 13px/1.55 'Inter',sans-serif;color:#9ca3af}

/* ── DIE NUMMER IM KOPF (19.08.2026, Form 24.08.2026) ─────────────────────
   Sie wird zur Terminzeit abgelesen und abgetippt. Deshalb weiterhin 19 px und
   tabellarische Ziffern — aber in 400 statt 700 und auf einer Glaskachel, die
   groß genug ist, um sie mit dem Finger zu treffen. */
.fi-ob-nummer-zeile{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px}
.fi-ob-nummer{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;
  border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);
  font-family:'Inter',sans-serif;font-weight:400;font-size:19px;line-height:1;letter-spacing:.01em;font-variant-numeric:tabular-nums;
  color:#fff;text-decoration:none;transition:border-color 200ms}
.fi-ob-nummer:hover{border-color:rgba(96,165,250,.5)}
.fi-ob-nummer-knopf{display:inline-flex;align-items:center;justify-content:center;gap:7px;
  flex:0 0 auto;min-height:40px;padding:0 16px;border-radius:999px;border:0;cursor:pointer;
  font:500 12.5px/1 'Inter',sans-serif;color:#fff;
  background:linear-gradient(135deg,#2563eb,#3b82f6);box-shadow:0 10px 24px rgba(37,99,235,.3);
  touch-action:manipulation}
/* Keine Nummer heißt: Dieses Gespräch kann nicht stattfinden. Das ist ein
   Hinweis in Bernstein, keine graue Nebenbemerkung. */
.fi-ob-nummer-fehlt{margin:14px 0 0;padding:10px 14px;border-radius:12px;
  background:rgba(245,158,11,.12);border:1px solid rgba(251,191,36,.35);
  font:400 12.5px/1.5 'Inter',sans-serif;color:#fde68a}

/* ── E-567: DER SICHTBARE SCHLIESSEN-KNOPF (oben rechts im Kopf) ─────────
   Vorher ging das Cockpit nur mit Esc, Klick daneben oder Wischen zu — das wusste kaum jemand. */
.fi-ob-kopf{padding-right:118px}
.fi-ob-schliessen{position:absolute;top:16px;right:18px;z-index:3;display:inline-flex;align-items:center;gap:6px;
  min-height:36px;padding:0 14px 0 11px;border-radius:999px;cursor:pointer;border:1px solid rgba(255,255,255,.14);
  background:rgba(255,255,255,.06);color:#e5e7eb;font:500 12.5px/1 'Inter',sans-serif;
  transition:background 160ms,border-color 160ms,transform 160ms;touch-action:manipulation}
.fi-ob-schliessen:hover{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.24)}
.fi-ob-schliessen:active{transform:scale(.96)}

/* ── E-567: Stammdaten und Notiz-Prüfung als Klassen (vorher Inline-Stile) — Werte der dunklen Fassung unverändert ── */
.fi-ob-stamm{margin:12px 0 2px;padding:12px 16px;border-radius:14px;background:rgba(2,6,23,.45);
  border:1px solid rgba(148,163,184,.18);display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px 18px}
.fi-ob-stamm-feld{min-width:0}
.fi-ob-stamm-t{margin:0;font:500 10px/1.4 'Inter',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:rgba(148,163,184,.85)}
.fi-ob-stamm-w{margin:1px 0 0;font:400 12.5px/1.45 'Inter',sans-serif;color:#e2e8f0;overflow-wrap:anywhere}
.fi-ob-notizpruefung{margin:14px 0 4px;display:grid;gap:8px}
.fi-ob-np-titel{font:500 10.5px/1.4 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#93c5fd}
.fi-ob-np-feld{width:100%;resize:vertical;border-radius:12px;padding:10px 12px;font:400 13.5px/1.55 'Inter',sans-serif;outline:none;
  background:rgba(2,6,23,.45);border:1px solid rgba(148,163,184,.25);color:#e2e8f0}
.fi-ob-np-reihe{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.fi-ob-np-knopf{padding:9px 18px;border-radius:10px;font:500 13px/1.2 'Inter',sans-serif;cursor:pointer;
  background:rgba(37,99,235,.25);border:1px solid rgba(96,165,250,.45);color:#dbeafe}
.fi-ob-np-knopf:disabled{opacity:.6;cursor:default}
.fi-ob-np-meldung{font-size:12.5px;color:#fbbf24}
.fi-ob-np-meldung[data-gut="ja"]{color:#86efac}
.fi-ob-np-fehlt{display:grid;gap:5px;padding:10px 14px;border-radius:12px;background:rgba(217,119,6,.12);border:1px solid rgba(251,191,36,.35)}
.fi-ob-np-fehlt-satz{margin:0;font-size:12.5px;line-height:1.5;color:#fcd34d}
.fi-ob-np-fehlt-fuss{margin:3px 0 0;font-size:11.5px;color:rgba(203,213,225,.75)}
.fi-ob-np-vorschlag{display:grid;gap:6px;padding:10px 14px;border-radius:12px;background:rgba(37,99,235,.10);border:1px solid rgba(96,165,250,.3)}
.fi-ob-np-vorschlag-titel{margin:0;font:500 11.5px/1.4 'Inter',sans-serif;color:#93c5fd}
.fi-ob-np-vorschlag-text{margin:0;font-size:12.5px;line-height:1.55;color:#e2e8f0;white-space:pre-wrap}
.fi-ob-np-uebernehmen{padding:6px 14px;border-radius:8px;font:500 12px/1.2 'Inter',sans-serif;cursor:pointer;
  background:transparent;border:1px solid rgba(96,165,250,.45);color:#93c5fd}
.fi-ob-ne-platz{scroll-margin:12px}
.fi-ob-ne-platz .ob-ne{margin-top:0}
.fi-ob-fuss-ne{flex:1 1 220px}

/* ── DER KÖRPER: EIN RASTER ───────────────────────────────────────────────
   24.08.2026: VORHER trug jeder Block seinen eigenen margin — die Abstände
   waren ungleich (14 / 16 / 6 px). NACHHER EIN Grid, ein Abstand. */
.fi-ob-koerper{display:grid;gap:22px;font-family:'Inter',sans-serif}

/* ── LEISTE: ANRUFEN, UHR, GESPRÄCHSBLATT ─────────────────────────────── */
.fi-ob-leiste{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.fi-ob-anrufen{display:inline-flex;align-items:center;justify-content:center;gap:8px;
  min-height:44px;padding:0 18px;border:0;border-radius:999px;cursor:pointer;
  background:linear-gradient(135deg,#2563eb,#3b82f6);color:#fff;
  font:500 13.5px/1 'Inter',sans-serif;box-shadow:0 12px 28px rgba(37,99,235,.35);
  touch-action:manipulation}
.fi-ob-anrufen:hover{filter:brightness(1.06)}
/* Die Uhr ist eine Auskunft, kein Alarm: groß, aber LEICHT (300). */
.fi-ob-uhr{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;
  border-radius:999px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);
  font:300 20px/1 'Inter',sans-serif;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:#fff}
.fi-ob-uhr[data-ueber="ja"]{color:#fbbf24;background:rgba(245,158,11,.12);
  border-color:rgba(251,191,36,.4)}
.fi-ob-blatt{margin-left:auto;display:inline-flex;align-items:center;min-height:44px;
  font:500 12.5px/1 'Inter',sans-serif;color:#93c5fd;text-decoration:none}
.fi-ob-blatt:hover{text-decoration:underline;text-underline-offset:3px}

/* ── FORTSCHRITT: bleibt, aber dezent ─────────────────────────────────── */
.fi-ob-fortschritt{display:grid;gap:9px}
.fi-ob-balken-halter{height:3px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}
.fi-ob-balken{height:100%;border-radius:999px;background:linear-gradient(90deg,#2563eb,#3b82f6);
  transition:width 320ms cubic-bezier(.32,.72,0,1)}
.fi-ob-balken-text{margin:0;font:400 11.5px/1 'Inter',sans-serif;letter-spacing:.04em;
  color:#64748b;font-variant-numeric:tabular-nums}

/* ── DIE AGENDA: ruhige Glaskarten ────────────────────────────────────────
   24.08.2026: VORHER weiße Kästen mit Rahmen, darin ein zweiter Kasten für die
   Notiz („Kasten im Kasten"). NACHHER eine Glasfläche je Schritt, die Anleitung
   durch EINE Haarlinie abgetrennt — kein zweiter Rahmen, kein Grau-in-Grau. */
.fi-ob-agenda{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.fi-ob-schritt{border-radius:20px;background:rgba(15,23,42,.6);
  border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(14px);
  -webkit-backdrop-filter:blur(14px);transition:border-color 200ms;scroll-margin-top:12px}
.fi-ob-schritt[data-auf="ja"]{border-color:rgba(96,165,250,.35)}
.fi-ob-schritt[data-getan="ja"]{border-color:rgba(52,211,153,.32)}
.fi-ob-schritt-kopf{display:grid;grid-template-columns:auto minmax(0,1fr);gap:13px;
  align-items:center;padding:15px 17px}
.fi-ob-haken{width:32px;height:32px;border-radius:11px;flex:0 0 auto;display:inline-flex;
  align-items:center;justify-content:center;cursor:pointer;
  border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#93c5fd;
  transition:background 200ms,border-color 200ms;touch-action:manipulation}
.fi-ob-haken:hover{border-color:rgba(96,165,250,.5)}
.fi-ob-haken[data-an="ja"]{background:linear-gradient(135deg,#059669,#34d399);
  border-color:transparent;color:#04241b}
.fi-ob-nr{font:400 12.5px/1 'Inter',sans-serif;color:#93c5fd;font-variant-numeric:tabular-nums}
.fi-ob-schritt-titel{min-width:0;padding:0;text-align:left;background:none;border:0;cursor:pointer;
  display:flex;align-items:center;gap:9px;flex-wrap:wrap;min-height:32px;
  font:400 14.5px/1.35 'Inter',sans-serif;color:#fff}
/* Die zwei Merker: Umriss statt Farbfläche — sie sollen den Titel nicht
   überstimmen. */
.fi-ob-pflicht,.fi-ob-mahnt{display:inline-flex;align-items:center;padding:4px 9px;
  border-radius:999px;font:500 10px/1 'Inter',sans-serif;letter-spacing:.12em;
  text-transform:uppercase;border:1px solid rgba(255,255,255,.12);color:#64748b}
.fi-ob-mahnt{color:#fde68a;border-color:rgba(251,191,36,.4)}
.fi-ob-schritt-koerper{display:grid;gap:14px;margin:0 17px;padding:15px 0 17px;
  border-top:1px solid rgba(255,255,255,.08)}
.fi-ob-zweck{margin:0;font:300 13px/1.6 'Inter',sans-serif;color:#9ca3af}
.fi-ob-punkte{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.fi-ob-punkte li{position:relative;padding-left:17px;font:300 13.5px/1.55 'Inter',sans-serif;
  color:#e5e7eb}
.fi-ob-punkte li::before{content:"";position:absolute;left:0;top:.62em;width:5px;height:5px;
  border-radius:999px;background:#93c5fd;opacity:.85}
.fi-ob-kern{display:grid;gap:10px}
.fi-ob-kern-titel{margin:0;font:500 10.5px/1 'Inter',sans-serif;letter-spacing:.14em;
  text-transform:uppercase;color:#93c5fd}
/* Das Notizfeld: 15 px, am Handy 16 px — darunter zoomt iOS beim Antippen
   hinein, und dann steht das halbe Cockpit außerhalb des Bildes. */
.fi-ob-notiz{width:100%;min-height:84px;border-radius:14px;padding:12px 14px;
  font:400 15px/1.55 'Inter',sans-serif;color:#fff;background:rgba(2,6,23,.4);
  border:1px solid rgba(255,255,255,.14);outline:none;resize:vertical;color-scheme:dark}
.fi-ob-notiz::placeholder{color:#64748b}
.fi-ob-notiz:focus{border-color:rgba(96,165,250,.6);box-shadow:0 0 0 3px rgba(37,99,235,.2)}
.fi-ob-notiz-fuss{margin:0;font:400 11.5px/1.4 'Inter',sans-serif;color:#64748b}
.fi-ob-notiz-fuss[data-fehlt="ja"]{color:#fde68a}

/* ── DIE LAGE DES KUNDEN ──────────────────────────────────────────────── */
.fi-ob-lage{display:grid;gap:8px;padding:17px 19px;border-radius:20px;
  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}
.fi-ob-lage-titel{margin:0;font:500 10.5px/1 'Inter',sans-serif;letter-spacing:.14em;
  text-transform:uppercase;color:#93c5fd}
.fi-ob-lage-zeile{margin:0;font:300 13px/1.6 'Inter',sans-serif;color:#e5e7eb}
.fi-ob-lage-zeile[data-warn="ja"]{color:#fde68a}

/* ── DIE FUSSLEISTE ───────────────────────────────────────────────────────
   Sie ist die Fußleiste der Ebene und bleibt damit IMMER sichtbar — auch am
   Handy: .fi-ebene-fuss ist flex-shrink:0 im Blatt und bringt unter 640 px
   den Sicherheitsabstand der iOS-Wischleiste schon selbst mit
   (padding-bottom: calc(13px + env(safe-area-inset-bottom)), FiaonEbene.tsx).
   Deshalb hier KEIN zweites env() — sonst steht die Leiste doppelt hoch. */
.fi-ob-fuss{display:grid;gap:11px;width:100%;font-family:'Inter',sans-serif}
.fi-ob-fehler{margin:0;padding:10px 14px;border-radius:12px;background:rgba(220,38,38,.14);
  border:1px solid rgba(248,113,113,.35);color:#fecaca;font:400 12.5px/1.5 'Inter',sans-serif}
.fi-ob-fuss-zeile{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.fi-ob-knopf-still{min-height:46px;padding:0 18px;border-radius:999px;cursor:pointer;
  border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#e5e7eb;
  font:500 13px/1 'Inter',sans-serif;touch-action:manipulation}
.fi-ob-knopf-still:hover{border-color:rgba(255,255,255,.24)}
/* Der Abschluss-Knopf: still, solange etwas fehlt — grün, sobald freigeschaltet
   werden darf. Auch er trägt 500, nicht 700. */
.fi-ob-knopf-haupt{margin-left:auto;min-height:52px;padding:0 24px;border-radius:999px;
  cursor:pointer;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);
  color:#9ca3af;font:500 14px/1 'Inter',sans-serif;touch-action:manipulation;
  transition:background 200ms,color 200ms}
.fi-ob-knopf-haupt[data-bereit="ja"]{background:linear-gradient(135deg,#059669,#34d399);
  border-color:transparent;color:#04241b;box-shadow:0 14px 30px rgba(5,150,105,.32)}
.fi-ob-knopf-haupt:disabled,.fi-ob-knopf-still:disabled{opacity:.4;cursor:default}
.fi-ob-fuss-hinweis{margin:0;font:300 11.5px/1.5 'Inter',sans-serif;color:#64748b}

/* Sichtbarer Tastatur-Fokus — auf dunklem Glas ist der Browser-Standard weg. */
.fi-ob-haken:focus-visible,.fi-ob-schritt-titel:focus-visible,.fi-ob-anrufen:focus-visible,
.fi-ob-nummer:focus-visible,.fi-ob-nummer-knopf:focus-visible,.fi-ob-blatt:focus-visible,
.fi-ob-knopf-still:focus-visible,.fi-ob-knopf-haupt:focus-visible,.fi-ob-schliessen:focus-visible,
.fi-ob-np-knopf:focus-visible,.fi-ob-np-uebernehmen:focus-visible,.fi-ob-np-feld:focus-visible{
  outline:2px solid rgba(96,165,250,.75);outline-offset:2px}

/* ── DAS HANDY ────────────────────────────────────────────────────────────
   Justins Hauptbeschwerde: „man kann am Handy kaum scrollen — das muss
   flüssiger laufen."
   VORHER: sechs Agenda-Karten mit je eigenem backdrop-filter INNERHALB der
   ohnehin schon unscharfen Ebene. Jede Blur-Fläche wird beim Rollen neu
   gerechnet; auf dem Telefon ruckelt genau das.
   NACHHER: unter 640 px tragen die Karten nur noch ihre Glasfarbe, der Blur
   bleibt der Ebene. Dazu 16 px im Notizfeld (kein iOS-Zoom) und die beiden
   Fußknöpfe untereinander, damit der Abschluss-Knopf nie aus dem Bild fällt.
   Feste Höhen oder overflow:hidden gibt es hier bewusst NIRGENDS — der
   Scroll-Container ist allein .fi-ebene-koerper (FiaonEbene.tsx). */
@media (max-width: 640px) {
  .fi-ob-schritt{backdrop-filter:none;-webkit-backdrop-filter:none;background:rgba(15,23,42,.72)}
  .fi-ob-koerper{gap:18px}
  .fi-ob-titel{font-size:23px}
  .fi-ob-notiz{font-size:16px}
  .fi-ob-schritt-kopf{padding:13px 15px}
  .fi-ob-schritt-koerper{margin:0 15px;padding:14px 0 15px}
  .fi-ob-blatt{margin-left:0}
  .fi-ob-fuss-zeile{flex-direction:column-reverse;align-items:stretch}
  .fi-ob-knopf-haupt{margin-left:0;width:100%}
  .fi-ob-knopf-still{width:100%}
  .fi-ob-nummer{width:100%;justify-content:center}
  .fi-ob-nummer-knopf{flex:1 1 auto}
  .fi-ob-kopf{padding-right:56px}
  .fi-ob-schliessen{top:8px;right:12px;width:44px;height:44px;min-height:44px;padding:0;justify-content:center}
  .fi-ob-schliessen span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
  .fi-ob-np-feld{font-size:16px}
  .fi-ob-np-knopf{min-height:44px}
  /* Die Fußzeile steht hier als Spalte — die Breiten-Vorgabe des Hinweises (220 px) wäre sonst seine HÖHE. */
  .fi-ob-fuss-ne{flex:0 0 auto}
}
/* Sehr schmale Telefone (bis 460 px): Name und Uhr etwas kleiner, damit nichts umbricht. */
@media (max-width: 460px) {
  .fi-ob-titel{font-size:21px}
  .fi-ob-uhr{font-size:18px}
}
@media (prefers-reduced-motion: reduce) {
  .fi-ob-balken,.fi-ob-schritt,.fi-ob-haken,.fi-ob-knopf-haupt{transition:none}
}
`;
