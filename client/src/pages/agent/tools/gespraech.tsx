// ═══════════════════════════════════════════════════════════════════════════
// /agent/tools/gespraech — Gesprächs-Begleiter (23.08.2026, Plan §4/§11)
//
// Live-Leitfaden während des Anrufs: Gesprächsart (Erstanruf, Rückruf,
// Startgespräch, Zahlungserinnerung), Timer, Abhak-Schritte mit Sätzen in der
// Sie-Form, Einwand-Schnellhilfe (aufklappbar), Notizfeld. Kunde per Suche
// (GET /agent/kunden/liste?q=) oder ?person=ID. Am Ende „Ins Kontaktprotokoll“
// → POST /agent/crm/kunden/:id/aktivitaet { art: "notiz" } – derselbe Endpunkt
// wie die Notiz in der Akte.
//
// E-567 (09.12.2026, neues Office): VORHER dunkle Fläche, neun lange blaue Reiter, ein Speichern ohne Fehlerweg
// (Netzfehler → ewig „Speichert …“), eine Suche ohne Fehlerweg (ewig „Suche …“, alte Antworten überschrieben neue),
// ein stummer Fehler beim Kunden aus ?person=, „Akte“ verließ die Seite ohne Nachfrage (Notiz, Haken, Timer weg),
// winzige Knöpfe „wechseln“/„×“ und ein Timer-Knopf ohne Namen.
// NACHHER (B): links Gesprächsart (Karten mit kurzem Namen), Schritte zum Abhaken und Einwände; rechts in ihrer
// Spalte die Gesprächsakte (Kunde, Timer als die eine dunkle Stelle, Notiz, „Ins Kontaktprotokoll“). Jede
// Rückmeldung steht am Knopf UND als Meldung im Bild; „Akte“ fragt nach, wenn noch etwas ungespeichert ist.
// Abfragen, Körper, Zustände und der Re-Export für die Pipeline sind unverändert.
//
// E-567 Prüfrunde (10.12.2026): VORHER stand am Handy die ganze Gesprächsakte unter neun Gesprächsarten, dem Leitfaden
// und den Einwänden (gut 4 Bildschirme tief); der Kunde aus dem Link meldete sich nur ganz unten; Treffer erschienen
// unter der Tastatur; nach „×“/„Noch mal suchen“ fiel der Fokus ins Leere; eine alte Bestätigung blieb beim
// Kundenwechsel stehen; der Dialog hatte einen blauen Fokusrahmen. NACHHER (einspaltig, unter 1100 px): Kunde + Timer
// oben → Leitfaden → Einwände → Notiz + Protokoll (der Weg eines Anrufs); oben eine Zeile zum Kunden aus dem Link;
// die Suche rückt beim Antippen nach oben; jede Rückmeldung passt zum gewählten Kunden.
//
// E-567 Prüfung 2 (19.12.2026): VORHER rollte „Ins Kontaktprotokoll“ ohne Kunde am Handy zweimal und legte den
// Kunden-Bereich genau unter die Meldung oben; die Rückmeldung am Knopf schob den Knopf 48 px nach unten; zwischen
// 900 und 1099 px änderte sich der Leitfaden unter dem Bildrand; „Auf 0“ ließ den Fokus fallen; nach zwei Fehlern und
// einem Erfolg standen drei Meldungen übereinander; Tab begann bei den Gesprächsarten, obwohl Kunde und Timer oben stehen.
// NACHHER: EIN Sprung, unter die Meldung; der Knopf bleibt stehen (Rückmeldung darunter); Sprung zum Leitfaden und
// „Andere Gesprächsart“ schon unter 1100 px; nach „Auf 0“ steht der Fokus auf „Start“; alte Fehler-Meldungen dieses
// Knopfs gehen beim nächsten Versuch zu; die Gesprächsakte steht im Code zuerst (am Rechner per Grid rechts).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { Link, useLocation } from "wouter";
import { ChevronLeft, Phone, Play, Pause, RotateCcw, Search, X, FileText } from "lucide-react";
import { AgentShell, api } from "../shared";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Karte, Dialog, zeigeFehler, ohneBewegung } from "../office-neu/bausteine";
import { ToolsReiter, Haken, AmOrt, einspaltig, nachRollen, rollenUnterMeldungen, meldungenSchliessen } from "./tools-teile";

// 02.09.2026: Die Leitfäden sind nach shared/fiaon-leitfaeden.ts umgezogen —
// der Copilot liest dieselben Texte auf dem Server. Re-Export, damit die
// Pipeline (import aus "./tools/gespraech") unverändert weiterläuft.
export { ARTEN, type Art, type Schritt, type Einwand } from "@shared/fiaon-leitfaeden";
import { ARTEN, type Art } from "@shared/fiaon-leitfaeden";

interface Treffer { personId: number; name: string; telefonWaehlbar: string | null; telefon: string | null; stufe: { marke: string; text: string } | null; produkt: string | null; tier: number; buchungen?: { bezeichnung: string; erledigt: boolean }[] }

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const anrufen = (k: Treffer) => { if (!k.telefonWaehlbar) return; window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: { nummer: k.telefonWaehlbar, personId: k.personId, name: k.name } })); };
/** Kurzer Name der Gesprächsart („Stufe A“) und ihr Untertitel („Zahlung gemeldet“) — aus derselben Quelle wie der Leitfaden. */
const kurzName = (label: string) => label.split(" · ")[0];
const kurzHinweis = (a: { label: string; kurz: string }) => a.label.split(" · ")[1] ?? a.kurz.split(" – ")[0];
/** Farbpunkt der Stufe (wie bisher: A rot, B gelb, bezahlt grün, sonst grau). */
const punktDerStufe = (k: Treffer) => (k.stufe?.marke === "A" ? "rot" : k.stufe?.marke === "B" ? "warn" : !k.stufe && k.tier === 0 ? "gruen" : "still");

export default function AgentGespraechPage() { return <AgentShell><GespraechInnen /></AgentShell>; }

function GespraechInnen() {
  useNeueSeite("Tools");
  const melden = useMeldung();
  const [, navigate] = useLocation();
  const [art, setArt] = useState<Art>("stufe_a");
  const vorlage = useMemo(() => ARTEN.find((a) => a.key === art)!, [art]);
  const [haken, setHaken] = useState<Set<number>>(new Set());
  const [notiz, setNotiz] = useState("");
  const [sek, setSek] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  const [kunde, setKunde] = useState<Treffer | null>(null);
  const [suche, setSuche] = useState("");
  const [treffer, setTreffer] = useState<Treffer[]>([]);
  const [sucht, setSucht] = useState(false);
  const [speichert, setSpeichert] = useState(false);
  const [meldung, setMeldung] = useState<{ gut: boolean; text: string } | null>(null);
  const start = useRef<number | null>(null);
  // E-567: Rückmeldungen, die vorher fehlten (Suche, Kunde aus dem Link, Protokoll ohne Kunde, Akte mitten im Gespräch).
  const [suchFehler, setSuchFehler] = useState<string | null>(null);
  const [suchVersuch, setSuchVersuch] = useState(0);
  const [kundeLaedt, setKundeLaedt] = useState(false);
  const [kundeLadeFehler, setKundeLadeFehler] = useState<string | null>(null);
  const [kundeFehlt, setKundeFehlt] = useState(false);
  const [akteFrage, setAkteFrage] = useState(false);
  // Prüfrunde: Wer kam über den Link (?person=)? Solange genau dieser Kunde gewählt ist, steht oben die Zeile „Kunde aus dem Link“.
  const [ausLink, setAusLink] = useState<number | null>(null);
  const kundeRef = useRef<HTMLDivElement>(null);
  const suchRef = useRef<HTMLInputElement>(null);
  const speichernRef = useRef<HTMLButtonElement>(null);
  // Tastatur: Nach der Wahl eines Treffers steht der Fokus auf „Anrufen“ (sonst „Akte“), nach „Wechseln“ im Suchfeld.
  const fokusNach = useRef<"kunde" | "suche" | null>(null);
  /** Merkt sich, wohin der Fokus nach dem Kundenwechsel soll, und gibt den Wert unverändert weiter: setKunde(mitFokus("suche", null)). */
  const mitFokus = <T,>(wohin: "kunde" | "suche", wert: T): T => { fokusNach.current = wohin; return wert; };
  /** Prüfrunde: „×“ und „Noch mal suchen“ verschwinden nach dem Klick — der Fokus geht zurück ins Suchfeld (Wert unverändert weiter). */
  const mitSuchFokus = <T,>(wert: T): T => { window.requestAnimationFrame(() => suchRef.current?.focus({ preventScroll: true })); return wert; };
  const leitRef = useRef<HTMLDivElement>(null);
  const artenRef = useRef<HTMLDivElement>(null);
  // Am Handy: vom Leitfaden zurück zur Wahl der Gesprächsart (die gewählte Art bekommt den Fokus).
  const zurArtwahl = () => {
    const box = artenRef.current;
    box?.scrollIntoView({ block: "center", behavior: ohneBewegung() ? "auto" : "smooth" });
    box?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
  };
  // Prüfrunde: Einspaltig liegt der Kunden-Bereich unter dem Kopf — beim Antippen der Suche rückt er nach oben, damit Feld
  // und Treffer über der Tastatur stehen (am Rechner steht er rechts ohnehin im Bild).
  // Prüfung 2: unter offene Meldungen (am Handy oben) — sonst deckte die Meldung Überschrift und Suchfeld zu.
  const sucheOben = () => {
    if (!einspaltig()) return;
    window.setTimeout(() => rollenUnterMeldungen(kundeRef.current, "start"), 120);
  };
  /** Von der Zeile „Kunde aus dem Link“ zum Kunden: hinrollen, Fokus auf „Anrufen“ (ohne Nummer: „Akte“). */
  const zurAkte = () => {
    const box = kundeRef.current;
    if (!box) return;
    if (einspaltig()) rollenUnterMeldungen(box, "start"); else box.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
    const ziel = box.querySelector<HTMLElement>(".r-tools-kunde-knoepfe .on-knopf:not(:disabled)") ?? box.querySelector<HTMLElement>(".r-tools-kunde-knoepfe a");
    window.setTimeout(() => ziel?.focus({ preventScroll: true }), 260);
  };
  /** Kunde aus dem Link kam nicht an: zur Suche (hinrollen, Fokus ins Feld). */
  const zurSuche = () => {
    if (einspaltig()) rollenUnterMeldungen(kundeRef.current, "start"); else kundeRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
    window.setTimeout(() => suchRef.current?.focus({ preventScroll: true }), 260);
  };
  const ersteArt = useRef(true);
  // Der neue Rahmen setzt die Seite nach dem ersten Zeichnen einmal neu ein — späte Antworten der ersten Seite melden sich nicht.
  const aktiv = useRef(true);
  useEffect(() => { aktiv.current = true; return () => { aktiv.current = false; }; }, []);

  useEffect(() => { setHaken(new Set()); }, [art]);
  // Einspaltig steht der Leitfaden unter den Gesprächsarten: nach dem Wechsel rollt die Seite zu seinem Anfang.
  // Prüfung 2: VORHER nur am Handy (unter 900 px) — zwischen 900 und 1099 px änderte sich der Leitfaden still unter dem
  // Bildrand. NACHHER überall, wo die Seite einspaltig ist, und nur, wenn sein Anfang nicht schon gut im Bild steht.
  useEffect(() => {
    if (ersteArt.current) { ersteArt.current = false; return; }
    if (!einspaltig()) return;
    window.requestAnimationFrame(() => {
      const el = leitRef.current; if (!el) return;
      const oben = el.getBoundingClientRect().top; const sicht = window.visualViewport?.height ?? window.innerHeight;
      if (oben < 8 || oben > sicht * 0.55) rollenUnterMeldungen(el, "start");
    });
  }, [art]);
  useEffect(() => {
    if (!laeuft) return;
    const i = setInterval(() => setSek((s) => s + 1), 1000);
    return () => clearInterval(i);
  }, [laeuft]);
  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get("person"));
    if (!id) return;
    setKundeLaedt(true);
    api(`/agent/crm/kunden/${id}`).then((r) => {
      if (!aktiv.current) return;
      if (r.ok && r.json?.kunde) { setKunde(r.json.kunde); setAusLink(Number(r.json.kunde.personId ?? id)); }
      else { const t = `Den Kunden aus dem Link konnte ich nicht laden${r.json?.error ? ` (${r.json.error})` : ""}. Such ihn hier im Suchfeld (Name, E-Mail oder Nummer).`; setKundeLadeFehler(t); melden(t, "fehler"); }
    }).catch(() => { if (!aktiv.current) return; const t = "Keine Verbindung – der Kunde aus dem Link kam nicht an. Such ihn hier im Suchfeld (Name, E-Mail oder Nummer)."; setKundeLadeFehler(t); melden(t, "fehler"); })
      .finally(() => setKundeLaedt(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const q = suche.trim();
    // E-567: VORHER blieb „Suche …“ stehen, wenn man unter 2 Zeichen zurück löschte — und eine alte, langsame Antwort
    // konnte neuere Treffer überschreiben. NACHHER zählt nur die Antwort zur aktuellen Eingabe, Fehler stehen da.
    if (q.length < 2) { setTreffer([]); setSucht(false); setSuchFehler(null); return; }
    setSucht(true); setSuchFehler(null);
    let aktuell = true;
    const t = setTimeout(() => {
      api(`/agent/kunden/liste?q=${encodeURIComponent(q)}&limit=20`).then((r) => {
        if (!aktuell) return;
        setTreffer(r.ok ? (r.json.kunden || []) : []);
        if (!r.ok) setSuchFehler(r.json?.error ? `Die Suche ging nicht: ${r.json.error}` : "Die Suche ging gerade nicht.");
        setSucht(false);
      }).catch(() => { if (!aktuell) return; setTreffer([]); setSuchFehler("Keine Verbindung – die Suche kam nicht durch."); setSucht(false); });
    }, 260);
    return () => { aktuell = false; clearTimeout(t); };
  }, [suche, suchVersuch]);
  // Prüfrunde: Erscheinen „Suche …“, ein Fehler oder Treffer unter dem Bild (Handy mit Tastatur), rückt der Kunden-Bereich nach oben.
  useEffect(() => {
    const box = kundeRef.current;
    if (!box || !einspaltig() || document.activeElement !== suchRef.current) return;
    const sicht = window.visualViewport?.height ?? window.innerHeight;
    if (box.getBoundingClientRect().bottom > sicht - 8) rollenUnterMeldungen(box, "start");
  }, [treffer.length, suchFehler, sucht]);
  // Prüfrunde: Beim Kundenwechsel gehört eine alte Bestätigung („Gespeichert … von X“) oder ein alter Fehler nicht zum neuen Kunden.
  useEffect(() => { setMeldung(null); if (kunde) { setKundeFehlt(false); setKundeLadeFehler(null); } }, [kunde]);
  useEffect(() => {
    const wohin = fokusNach.current; fokusNach.current = null;
    if (!wohin) return;
    const box = kundeRef.current;
    const ziel = wohin === "kunde"
      ? box?.querySelector<HTMLElement>(".r-tools-kunde-knoepfe .on-knopf:not(:disabled)") ?? box?.querySelector<HTMLElement>(".r-tools-kunde-knoepfe a")
      : box?.querySelector<HTMLElement>(".r-tools-suche input");
    ziel?.focus({ preventScroll: true });
  }, [kunde]);

  const umschalten = (i: number) => setHaken((h) => { const n = new Set(h); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const starten = () => { if (!start.current) start.current = Date.now(); setLaeuft(true); };
  const zuruecksetzen = () => { setLaeuft(false); setSek(0); start.current = null; };
  const timerRef = useRef<HTMLDivElement>(null);
  /** Prüfung 2: „Auf 0“ ist danach gesperrt (der Fokus fiel auf die Seite) — er geht auf „Start“, die Stelle bleibt. */
  const aufNull = () => { zuruecksetzen(); window.requestAnimationFrame(() => timerRef.current?.querySelector<HTMLElement>(".r-tools-weiss")?.focus({ preventScroll: true })); };
  /** Fehler-Meldungen dieses Knopfs (alte Versuche) — gehen beim nächsten Versuch zu. */
  const protokollMeldung = (t: string) => t.startsWith("Nicht gespeichert") || t.startsWith("Keine Verbindung – nichts gespeichert") || t.startsWith("Wähl zuerst einen Kunden");

  const protokollText = () => {
    const schritte = vorlage.schritte.map((s, i) => `${haken.has(i) ? "✓" : "–"} ${s.titel}`).join(", ");
    return `${vorlage.label} (${mmss(sek)} Min): ${schritte}.${notiz.trim() ? ` Notiz: ${notiz.trim()}` : ""}`;
  };
  const insProtokoll = async () => {
    // E-567: VORHER war der Knopf ohne Kunde nur grau (Grund nur im title) — NACHHER sagt er, was fehlt, und führt zur Suche.
    if (!kunde) {
      meldungenSchliessen(protokollMeldung);
      setKundeFehlt(true); melden("Wähl zuerst einen Kunden – oben bei „Kunde“.", "fehler");
      // Prüfrunde: Steht der Kunden-Bereich schon ganz im Bild (am Rechner rechts oben), nur ins Suchfeld — sonst sprang
      // die Seite vom Text weg, den man gerade liest. Steht er außer Sicht, rollt die Seite hin.
      // Prüfung 2: Einspaltig (Handy, Tablet) rollte die Seite VORHER zweimal (zeigeFehler, dann beim Fokus sucheOben) und
      // endete unter der Meldung. NACHHER nur der Fokus ins Suchfeld — sucheOben macht den EINEN Sprung, unter die Meldung.
      const box = kundeRef.current; const r = box?.getBoundingClientRect(); const feld = suchRef.current;
      if (einspaltig() && feld) { if (document.activeElement === feld) sucheOben(); else feld.focus({ preventScroll: true }); }
      else if (box && r && r.top >= 0 && r.bottom <= window.innerHeight) window.setTimeout(() => suchRef.current?.focus({ preventScroll: true }), 30);
      else zeigeFehler(box);
      return;
    }
    setSpeichert(true); setMeldung(null);
    try {
      const r = await api(`/agent/crm/kunden/${kunde.personId}/aktivitaet`, { method: "POST", body: JSON.stringify({ art: "notiz", notiz: protokollText() }) });
      if (r.ok) {
        setMeldung({ gut: true, text: `Gespeichert – steht im Verlauf von ${kunde.name}. Das Ergebnis (zahlt, Rückruf, nicht erreicht) buchst du in der Akte.` });
        meldungenSchliessen(protokollMeldung);
        melden(`Gespeichert – steht im Verlauf von ${kunde.name}.`);
        setNotiz(""); setHaken(new Set()); zuruecksetzen();
      } else {
        const text = r.json?.error ? `Nicht gespeichert (${r.json.error}). Deine Notiz bleibt stehen – versuch es gleich noch einmal.` : "Nicht gespeichert. Deine Notiz bleibt stehen – versuch es gleich noch einmal.";
        setMeldung({ gut: false, text }); meldungenSchliessen(protokollMeldung); melden(text, "fehler");
      }
    } catch {
      // E-567: VORHER fehlte dieser Weg — der Knopf blieb für immer auf „Speichert …“.
      const text = "Keine Verbindung – nichts gespeichert. Deine Notiz bleibt stehen, versuch es gleich noch einmal.";
      setMeldung({ gut: false, text }); meldungenSchliessen(protokollMeldung); melden(text, "fehler");
    } finally {
      setSpeichert(false);
      // Der Knopf war beim Speichern gesperrt (der Fokus fiel dabei weg) — danach steht er wieder auf dem Knopf.
      window.requestAnimationFrame(() => { if (document.activeElement === document.body) speichernRef.current?.focus({ preventScroll: true }); });
    }
  };
  // Prüfung 2: Die Rückmeldung steht jetzt UNTER dem Knopf (der Knopf bleibt stehen). Kommt ein Ergebnis vom Speichern,
  // rollt die Seite (bzw. die Spalte am Rechner) nur so weit, dass sie ganz zu sehen ist.
  const rueckRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!meldung) return;
    window.requestAnimationFrame(() => rueckRef.current?.querySelector<HTMLElement>(".r-tools-gut, .on-fehlertext")?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" }));
  }, [meldung]);
  const fortschritt = Math.round((haken.size / vorlage.schritte.length) * 100);
  const paket = (k: Treffer) => (k.buchungen ?? []).filter((b) => !b.erledigt).map((b) => b.bezeichnung).join(" · ") || k.produkt || "kein Paket";
  // „Akte“ verlässt die Seite: Ist noch etwas ungespeichert, fragt ein Fenster nach (neuer Tab, trotzdem öffnen, hierbleiben).
  const ungespeichert = notiz.trim() !== "" || haken.size > 0 || sek > 0;
  const akteKlick = (ev: ReactMouseEvent) => { if (ungespeichert) { ev.preventDefault(); setAkteFrage(true); } };
  const kundeAusLink = !!kunde && ausLink != null && kunde.personId === ausLink;

  return (
    <div className="r-tools" data-fiaon="tools-gespraech" lang="de">
      <Seite className="r-tools-seite">
        <Seitenkopf auge="Tools · Gesprächs-Begleiter" titel="Dein Leitfaden während des Anrufs."
          unter="Gesprächsart wählen, Kunden suchen, Timer starten. Schritte abhaken, Einwände aufklappen, Notiz tippen – am Ende mit einem Klick ins Kontaktprotokoll."
          tun={<Link href="/agent/tools" className="r-tools-alle"><ChevronLeft size={16} strokeWidth={1.8} aria-hidden="true" />Alle Tools</Link>} />
        <ToolsReiter aktiv="/agent/tools/gespraech" />

        {/* Prüfrunde: Kommt der Kunde über den Link (Tages-Check › „Gesprächs-Begleiter“, ?person=), steht hier oben, ob er
            da ist — mit Sprung zur Gesprächsakte (einspaltig liegt sie darunter) bzw. zur Suche, wenn er nicht kam. */}
        {(kundeLaedt || kundeLadeFehler || kundeAusLink) && (
          <div className={`r-tools-linkzeile${kundeLadeFehler && !kundeLaedt ? " fehler" : ""}`} role="status" aria-live="polite">
            {kundeLaedt ? (
              <span className="r-tools-linkzeile-text"><span className="r-tools-laeuft-punkt" aria-hidden="true" />Lade den Kunden aus dem Link …</span>
            ) : kundeLadeFehler ? (
              <>
                <span className="r-tools-linkzeile-text"><i className="on-punkt-farbe rot" aria-hidden="true" /><span className="on-fehlertext">Den Kunden aus dem Link konnte ich nicht laden – such ihn in der Gesprächsakte.</span></span>
                <button type="button" className="r-tools-textknopf" onClick={zurSuche}>Zur Suche<span className="r-tools-pfeil-unten" aria-hidden="true"> ↓</span></button>
              </>
            ) : kunde ? (
              <>
                <span className="r-tools-linkzeile-text"><i className={`on-punkt-farbe ${punktDerStufe(kunde)}`} aria-hidden="true" /><span>Kunde aus dem Link: <b>{kunde.name}</b></span></span>
                <button type="button" className="r-tools-textknopf" onClick={zurAkte}>Zur Gesprächsakte<span className="r-tools-pfeil-unten" aria-hidden="true"> ↓</span></button>
              </>
            ) : null}
          </div>
        )}

        {/* 26.08.2026, Florentines Punkt 10: Dieselbe Klarstellung wie in
            der Academy — und zwar DORT, wo das Wort im Satz steht. Wer
            mitten im Gespräch stutzt, blättert nicht in die Academy.
            E-567: als ruhige Karte mit drei Zeilen (Erlaubt · Nie · Was du stattdessen sagst) — kein Warnkasten. */}
        <section className="on-karte flach r-tools-wortregel" aria-label="Zu den Wörtern" style={{ ["--i" as any]: 0 }}>
          <p className="r-tools-wort"><i className="on-punkt-farbe gruen" aria-hidden="true" /><span><b>Erlaubt:</b> „Kreditkarte“ und „Kredit“ – so stehen sie im Leitfaden und auf unserer Website.</span></p>
          <p className="r-tools-wort"><i className="on-punkt-farbe rot" aria-hidden="true" /><span><b>Gesperrt:</b> beraten · Beratung · Garantie · garantiert und die Wendung „Kredit ohne SCHUFA“.</span></p>
          <p className="r-tools-wort"><i className="on-punkt-farbe blau" aria-hidden="true" /><span><b>Nie etwas zusagen</b> – keine Karte, kein Limit, keinen Kredit. Der Unterschied ist das Versprechen, nicht das Wort. Sag, was FIAON tut: „Wir bereiten alles so vor, dass Ihr Antrag so stark wie möglich ankommt.“</span></p>
          {/* 09.12.2026 (E-472): vorher „Über Karte und Kredit entscheidet die Bank.“ — im Verkauf kein Satz über die Bank (E-468). */}
        </section>

        {/* Am Rechner: links Leitfaden, rechts die Gesprächsakte. Einspaltig (unter 1100 px) ordnet das CSS die Teile nach dem
            Weg eines Anrufs: Kunde + Timer → Gesprächsart und Leitfaden → Einwände → Notiz und Protokoll.
            Prüfung 2: Die Gesprächsakte steht im Code ZUERST (am Rechner stellt das Grid sie rechts hin) — so beginnt die
            Tab-Taste bei Kunde und Timer, die einspaltig oben stehen, statt bei den neun Gesprächsarten. */}
        <div className="r-tools-gespraech">
          <Karte className="r-tools-akte r-tools-klebt" i={2}>
            <div className="r-tools-teil r-tools-teil-kunde" ref={kundeRef}>
              <div className="r-tools-teil-kopf">
                <h2>Kunde</h2>
                {kunde && <button type="button" className="on-text-knopf r-tools-wechseln" onClick={() => setKunde(mitFokus("suche", null))} title="Einen anderen Kunden suchen">Wechseln</button>}
              </div>
              {kunde ? (
                <>
                  <div className="r-tools-kunde">
                    <span className="r-tools-kunde-marke" aria-hidden="true">{kunde.stufe?.marke ?? (kunde.tier === 0 ? "✓" : "–")}<i className={`on-punkt-farbe ${punktDerStufe(kunde)}`} /></span>
                    <div className="r-tools-kunde-text">
                      <b>{kunde.name}</b>
                      <small>{kunde.stufe ? `Stufe ${kunde.stufe.marke} · ` : ""}{paket(kunde)}{kunde.telefon ? ` · ${kunde.telefon}` : ""}</small>
                    </div>
                  </div>
                  <div className="r-tools-kunde-knoepfe">
                    <button type="button" className="on-knopf" disabled={!kunde.telefonWaehlbar} onClick={() => anrufen(kunde)} title={kunde.telefonWaehlbar ? `${kunde.name} anrufen` : "Keine wählbare Nummer hinterlegt"}><Phone size={15} strokeWidth={1.75} aria-hidden="true" /> Anrufen</button>
                    <Link href={`/agent/pipeline?person=${kunde.personId}`} className="on-leise-knopf" onClick={akteKlick}><FileText size={15} strokeWidth={1.75} aria-hidden="true" /> Akte</Link>
                  </div>
                  {!kunde.telefonWaehlbar && <p className="r-tools-tipp"><i className="on-punkt-farbe still" aria-hidden="true" />Keine wählbare Nummer hinterlegt – trag sie in der Akte nach.</p>}
                </>
              ) : (
                <>
                  <div className="on-suchfeld r-tools-suche">
                    <Search size={16} strokeWidth={1.75} aria-hidden="true" />
                    <input ref={suchRef} value={suche} onChange={(e) => setSuche(e.target.value)} onFocus={sucheOben} placeholder="Name, E-Mail, Nummer, Referenz"
                      aria-label="Kunden suchen: Name, E-Mail, Nummer oder Referenz" aria-invalid={kundeFehlt ? true : undefined} />
                    {suche && <button type="button" className="r-tools-suche-weg" onClick={() => setSuche(mitSuchFokus(""))} aria-label="Suche leeren" title="Suche leeren"><X size={16} /></button>}
                  </div>
                  {kundeLaedt && <p className="r-tools-suchstand"><span className="r-tools-laeuft-punkt" aria-hidden="true" />Lade den Kunden aus dem Link …</p>}
                  {kundeLadeFehler && <p className="r-tools-suchstand"><span className="on-fehlertext" role="alert">{kundeLadeFehler}</span></p>}
                  {sucht && <p className="r-tools-suchstand" role="status"><span className="r-tools-laeuft-punkt" aria-hidden="true" />Suche …</p>}
                  {!sucht && suchFehler && (
                    <p className="r-tools-suchstand">
                      <span className="on-fehlertext" role="alert">{suchFehler}</span>
                      <button type="button" className="r-tools-textknopf" onClick={() => setSuchVersuch(mitSuchFokus((n: number) => n + 1))}>Noch mal suchen</button>
                    </p>
                  )}
                  {!sucht && !suchFehler && suche.trim().length >= 2 && treffer.length === 0 && <p className="r-tools-suchstand" role="status">Kein Treffer in deinem Bestand.</p>}
                  {suche.trim().length === 1 && <p className="r-tools-suchstand">Tipp mindestens 2 Zeichen.</p>}
                  {treffer.length > 0 && (
                    <ul className="r-tools-treffer" aria-label="Treffer">
                      {treffer.map((t, i) => (
                        <li key={t.personId}>
                          <button type="button" style={{ ["--i" as any]: i }} onClick={() => { setKunde(mitFokus("kunde", t)); setSuche(""); setTreffer([]); }}>
                            <b>{t.name}</b><small>{t.stufe ? `Stufe ${t.stufe.marke} · ` : ""}{paket(t)}</small>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {kundeFehlt && <p className="r-tools-suchstand"><span className="on-fehlertext" role="alert">Für das Kontaktprotokoll brauchst du einen Kunden – such ihn hier.</span></p>}
                  {!suche && !kundeFehlt && !kundeLaedt && !kundeLadeFehler && <p className="r-tools-suchstand">Ohne Kunden läuft der Leitfaden trotzdem – nur das Protokoll braucht einen.</p>}
                </>
              )}
            </div>

            <div className={`r-tools-timer${laeuft ? " laeuft" : ""}`} ref={timerRef}>
              <div className="r-tools-timer-kopf"><span>Timer</span><span className="r-tools-timer-status"><i aria-hidden="true" />{laeuft ? "läuft" : sek > 0 ? "pausiert" : "bereit"}</span></div>
              <div className="r-tools-timer-zeit" aria-label={`Gesprächsdauer ${mmss(sek)}`}>{mmss(sek)}</div>
              <div className="r-tools-timer-knoepfe">
                {laeuft ? <button type="button" className="r-tools-weiss" onClick={() => setLaeuft(false)}><Pause size={15} strokeWidth={1.75} aria-hidden="true" /> Pause</button>
                  : <button type="button" className="r-tools-weiss" onClick={starten}><Play size={15} strokeWidth={1.75} aria-hidden="true" /> {sek > 0 ? "Weiter" : "Start"}</button>}
                <button type="button" className="r-tools-glas" onClick={aufNull} disabled={sek === 0 && !laeuft} aria-label="Timer auf 0 setzen" title="Timer auf 0 setzen"><RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" /> Auf 0</button>
              </div>
            </div>

            <div className="r-tools-teil r-tools-teil-notiz">
              <label className="on-feld r-tools-notiz">
                <span>Notiz zum Gespräch <em aria-hidden="true" title="Abgehakte Schritte im Leitfaden – sie kommen mit ins Protokoll">{haken.size}/{vorlage.schritte.length} Schritte abgehakt</em></span>
                <textarea className="on-eingabe" value={notiz} onChange={(e) => { setNotiz(e.target.value); if (meldung?.gut) setMeldung(null); }} placeholder="Was gesagt und vereinbart wurde …" />
              </label>
              <div className="r-tools-speichern" ref={rueckRef}>
                {meldung && (meldung.gut ? <AmOrt text={meldung.text} zu={() => { setMeldung(null); speichernRef.current?.focus({ preventScroll: true }); }} /> : <p className="on-fehlertext" role="alert">{meldung.text}</p>)}
                {kundeFehlt && !kunde && <p className="on-fehlertext" role="alert">Wähl zuerst oben einen Kunden – dann speichert der Knopf ins Kontaktprotokoll.</p>}
                <button ref={speichernRef} type="button" className="on-knopf" disabled={speichert} onClick={() => void insProtokoll()} title={kunde ? "Speichert Gesprächsart, Dauer, Schritte und Notiz als Eintrag im Verlauf" : "Zuerst einen Kunden wählen"}>
                  {speichert ? "Speichert …" : "Ins Kontaktprotokoll"}
                </button>
                <p className="r-tools-fussnote">{kunde ? `Speichert Gesprächsart, Dauer, Schritte und Notiz im Verlauf von ${kunde.name}.` : "Das Protokoll braucht einen Kunden (oben suchen)."} Das Ergebnis des Gesprächs (zahlt sofort, zahlt am …, Rückruf, nicht erreicht) buchst du in der Akte – dort sitzt die Ergebniswahl.</p>
              </div>
            </div>
          </Karte>

          <div className="r-tools-spalte">
            <Karte titel="Gesprächsart" hinweis="Tipp an, worum es geht – die Schritte darunter passen sich an." i={1} className="r-tools-karte-arten">
              <div className="r-tools-arten" role="group" aria-label="Gesprächsart" ref={artenRef}>
                {ARTEN.map((a, i) => (
                  <button key={a.key} type="button" className="r-tools-wahl r-tools-art" aria-pressed={art === a.key} onClick={() => setArt(a.key)} title={a.kurz} style={{ ["--i" as any]: i }}>
                    <span className="r-tools-wahl-text"><b>{kurzName(a.label)}</b><small>{kurzHinweis(a)}</small></span>
                    <span className="r-tools-wahl-haken" aria-hidden="true"><Haken /></span>
                  </button>
                ))}
              </div>
              <div className="r-tools-leit" ref={leitRef} key={art}>
                <div className="r-tools-leit-kopf">
                  <button type="button" className="r-tools-zurueck r-tools-art-zurueck" onClick={zurArtwahl} aria-label="Zurück zur Wahl der Gesprächsart"><ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />Andere Gesprächsart</button>
                  <h2>{vorlage.label}</h2><p>{vorlage.kurz}</p>
                </div>
                <div className="r-tools-fortschritt">
                  <span className="r-tools-fortschritt-spur" role="progressbar" aria-valuemin={0} aria-valuemax={vorlage.schritte.length} aria-valuenow={haken.size} aria-label="Abgehakte Schritte"><i style={{ width: `${fortschritt}%` }} /></span>
                  <span>{haken.size} von {vorlage.schritte.length} Schritten</span>
                </div>
                <ol className="r-tools-schritte">
                  {vorlage.schritte.map((s, i) => (
                    <li key={s.titel}>
                      <button type="button" className="r-tools-schritt" onClick={() => umschalten(i)} aria-pressed={haken.has(i)} style={{ ["--i" as any]: i }}>
                        <span className="r-tools-schritt-kreis" aria-hidden="true"><span>{i + 1}</span><Haken groesse={14} /></span>
                        <span className="r-tools-schritt-inhalt"><b><span className="on-nur-leser">{i + 1}. </span>{s.titel}</b>{s.text && <span className="r-tools-schritt-text">{s.text}</span>}{s.satz && <q>{s.satz}</q>}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </Karte>
            <Karte titel="Einwand-Schnellhilfe" hinweis="Antippen – die Antwort klappt direkt darunter auf." i={2} className="r-tools-karte-einwaende">
              {vorlage.einwaende.length === 0 ? <p className="r-tools-fussnote">Für diese Gesprächsart gibt es keine Einwände im Leitfaden.</p> : (
                <div className="r-tools-einwaende">
                  {vorlage.einwaende.map((e) => (
                    <details key={`${art}-${e.frage}`} className="r-tools-einwand" onToggle={nachRollen}><summary>{e.frage}<i aria-hidden="true">+</i></summary><p>{e.antwort}</p></details>
                  ))}
                </div>
              )}
            </Karte>
          </div>
        </div>
      </Seite>

      {/* Prüfrunde: der Dialog direkt (er hängt sich selbst an <body>); sein Fokusrahmen kommt aus office-raum-tools.css. */}
      {kunde && akteFrage && (
        <Dialog offen={akteFrage} titel="Akte jetzt öffnen?" unter="Notiz, Haken und Timer sind noch nicht gespeichert – beim Wechsel in die Akte gehen sie verloren." zu={() => setAkteFrage(false)}
          fuss={<>
            <button type="button" className="on-leise-knopf" onClick={() => setAkteFrage(false)}>Hierbleiben</button>
            <a className="on-leise-knopf" href={`/agent/pipeline?person=${kunde.personId}`} target="_blank" rel="noopener noreferrer" onClick={() => setAkteFrage(false)}>In neuem Tab öffnen</a>
            <button type="button" className="on-knopf" onClick={() => { setAkteFrage(false); navigate(`/agent/pipeline?person=${kunde.personId}`); }}>Trotzdem öffnen</button>
          </>}>
          <p className="r-tools-dialog-text">Tipp: Erst „Ins Kontaktprotokoll“ – dann ist alles gesichert. Oder öffne die Akte in einem neuen Tab: Hier bleibt dann alles stehen.</p>
        </Dialog>
      )}
    </div>
  );
}
