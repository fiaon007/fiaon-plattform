// ═══════════════════════════════════════════════════════════════════════════
// WHATSAPP IM NEUEN OFFICE (E-567) — kleine Teile: Ansicht-Menü, Stufe, Zeichen-Erklärung
//
// Das Menü „Ansicht“ ersetzt die drei Punkte ⋮ oben in der Liste (dieselben vier Punkte: Schrift größer, Liste schmal,
// Maras Schritte zeigen, Rundgang). Neu: jeder Punkt sagt in einer kleinen Zeile, was er tut (am Handy gibt es keine
// Tooltips), Pfeiltasten wandern durch die Punkte, Escape schließt und gibt den Fokus an den Knopf zurück.
// Der Knopf trägt weiter die Klasse „wr-menue-knopf“ — darauf zeigt der Rundgang (rundgaenge.ts).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { stufeKlasse } from "@/components/whatsapp/wr-format";
import { ohneBewegung } from "./office-neu/bausteine";
import { ZAuge, ZFrage, ZFunke, ZHaken, ZKlappeLinks, ZPerson, ZSchloss, ZSchritte, ZSchrift } from "@/components/whatsapp/Symbole";

/** Fokus zurückgeben — aber nur, wenn er gerade nirgends ist (gesperrter oder verschwundener Knopf). */
export function fokusZurueck(el: HTMLElement | null | undefined) {
  const jetzt = document.activeElement;
  if (el && (!jetzt || jetzt === document.body)) el.focus({ preventScroll: true });
}

/** Selbst gezeichnet (keine Icon-Bibliothek): zwei Regler — „Ansicht“. */
export function ZRegler({ g = 16 }: { g?: number }) {
  return (
    <svg width={g} height={g} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7.5h9M17 7.5h3M4 16.5h3M11 16.5h9" />
      <circle cx="15" cy="7.5" r="2" /><circle cx="9" cy="16.5" r="2" />
    </svg>
  );
}

export interface AnsichtWahl {
  schriftGross: boolean; onSchrift: () => void;
  /** Liste als schmale Schiene — fehlt am Handy (dort gibt es keine Schiene). */
  listeSchmal: boolean; onListe?: () => void;
  alleSchritte: boolean; onAlleSchritte: () => void;
  onRundgang: () => void;
}

export function AnsichtMenue({ wahl }: { wahl: AnsichtWahl }) {
  const [auf, setAuf] = useState(false);
  const halter = useRef<HTMLDivElement>(null);
  const knopf = useRef<HTMLButtonElement>(null);
  const menue = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!auf) return;
    const punkte = () => Array.from(menue.current?.querySelectorAll<HTMLButtonElement>("[role^='menuitem']") ?? []);
    const klick = (e: PointerEvent) => { if (halter.current && !halter.current.contains(e.target as Node)) setAuf(false); };
    const taste = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); setAuf(false); knopf.current?.focus({ preventScroll: true }); return; }
      if (e.key === "Tab") { setAuf(false); return; }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
      const l = punkte(); if (!l.length) return;
      e.preventDefault();
      const i = l.indexOf(document.activeElement as HTMLButtonElement);
      const n = e.key === "Home" ? 0 : e.key === "End" ? l.length - 1 : e.key === "ArrowDown" ? (i + 1) % l.length : (i - 1 + l.length) % l.length;
      l[n]?.focus({ preventScroll: true });
    };
    window.addEventListener("pointerdown", klick);
    window.addEventListener("keydown", taste);
    const t = window.setTimeout(() => punkte()[0]?.focus({ preventScroll: true }), 0);
    return () => { window.removeEventListener("pointerdown", klick); window.removeEventListener("keydown", taste); window.clearTimeout(t); };
  }, [auf]);

  const und = (f: () => void) => () => { setAuf(false); knopf.current?.focus({ preventScroll: true }); f(); };
  const haken = (an: boolean) => <span className={`r-whatsapp-menue-haken${an ? " an" : ""}`} aria-hidden="true">{an ? "✓" : ""}</span>;

  return (
    <div className="r-whatsapp-menue-halter" ref={halter}>
      <button ref={knopf} type="button" className={`on-leise-knopf wr-menue-knopf r-whatsapp-ansicht-knopf${auf ? " an" : ""}`}
        aria-haspopup="menu" aria-expanded={auf} aria-controls={auf ? "r-whatsapp-ansicht-menue" : undefined}
        title="Ansicht: Schrift, Liste, Maras Schritte, Rundgang" onClick={() => setAuf(!auf)}>
        <ZRegler g={16} /><span>Ansicht</span>
      </button>
      {auf && (
        <div className="r-whatsapp-menue" id="r-whatsapp-ansicht-menue" role="menu" aria-label="Ansicht" ref={menue}>
          <button type="button" role="menuitemcheckbox" aria-checked={wahl.schriftGross} className="r-whatsapp-menue-punkt wr-schrift-knopf" onClick={und(wahl.onSchrift)}>
            <ZSchrift g={18} /><span><b>Schrift größer</b><small>Nachrichten, Liste und Kontaktinfo etwas größer</small></span>{haken(wahl.schriftGross)}
          </button>
          {wahl.onListe && (
            <button type="button" role="menuitemcheckbox" aria-checked={wahl.listeSchmal} className="r-whatsapp-menue-punkt wr-liste-klapp" onClick={und(wahl.onListe)}>
              <ZKlappeLinks g={18} /><span><b>Liste schmal</b><small>Nur die runden Bilder – mehr Platz für den Chat</small></span>{haken(wahl.listeSchmal)}
            </button>
          )}
          <button type="button" role="menuitemcheckbox" aria-checked={wahl.alleSchritte} className="r-whatsapp-menue-punkt wr-schritte-knopf" onClick={und(wahl.onAlleSchritte)}>
            <ZSchritte g={18} /><span><b>Maras Schritte zeigen</b><small>Was Mara intern getan hat, überall aufgeklappt</small></span>{haken(wahl.alleSchritte)}
          </button>
          <button type="button" role="menuitem" className="r-whatsapp-menue-punkt wr-rundgang-knopf" onClick={und(wahl.onRundgang)}>
            <ZFrage g={18} /><span><b>Rundgang</b><small>Der Raum erklärt sich Schritt für Schritt</small></span><span className="r-whatsapp-menue-haken" aria-hidden="true" />
          </button>
          <p className="r-whatsapp-menue-fuss">Dein Browser merkt sich die Ansicht – nur für dich.</p>
        </div>
      )}
    </div>
  );
}

/** Die Stufe als ruhiger Chip mit Farbpunkt (vorher farbiger Rahmen): Kunde · A · B · C. */
const STUFE_PUNKT: Record<string, string> = { kunde: "gruen", a: "blau", b: "warn", c: "still" };
export function StufeChip({ stufe }: { stufe: string | null | undefined }) {
  if (!stufe) return null;
  const k = stufeKlasse(stufe);
  return (
    <span className={`r-whatsapp-stufe stufe-${k}`} title={stufe === "Kunde" ? "Kunde (hat bezahlt)" : `Stufe ${stufe}`}>
      <i className={`on-punkt-farbe ${STUFE_PUNKT[k] ?? "still"}`} aria-hidden="true" />{stufe === "Kunde" ? "Kunde" : stufe}
    </span>
  );
}

/** Was die Zeichen bedeuten — sichtbar statt nur im Tooltip (am Handy gibt es keine Tooltips). */
export function Legende({ offen = false }: { offen?: boolean }) {
  const inhalt = (
    <ul className="r-whatsapp-legende-liste">
      <li><span className="r-whatsapp-legende-zeichen"><i className="r-whatsapp-legende-punkt" aria-hidden="true" /></span><span><b>Grüner Punkt am Bild</b> – du darfst frei schreiben (24 Stunden nach seiner letzten Nachricht).</span></li>
      <li><span className="r-whatsapp-legende-zeichen"><ZSchloss g={15} /></span><span><b>Schloss</b> – das Fenster ist zu: Es geht nur eine freigegebene Vorlage.</span></li>
      <li><span className="r-whatsapp-legende-zeichen"><ZFunke g={15} /></span><span><b>Funke</b> – Mara antwortet in diesem Gespräch.</span></li>
      <li><span className="r-whatsapp-legende-zeichen"><ZPerson g={15} /></span><span><b>Person</b> – ein Mensch aus dem Team antwortet.</span></li>
      <li><span className="r-whatsapp-legende-zeichen"><ZAuge g={15} /></span><span><b>Auge</b> – jemand aus dem Team hat das Gespräch gerade offen. Dann nicht doppelt antworten.</span></li>
      <li><span className="r-whatsapp-legende-zeichen"><span className="r-whatsapp-zahl">2</span></span><span><b>Zahl</b> – so viele Nachrichten sind noch ungelesen.</span></li>
      <li><span className="r-whatsapp-legende-zeichen"><ZHaken doppelt /></span><span><b>Häkchen</b> – ✓ gesendet · ✓✓ grau zugestellt · ✓✓ dunkel gelesen.</span></li>
    </ul>
  );
  if (offen) return <div className="r-whatsapp-legende offen"><p className="r-whatsapp-legende-titel">Was die Zeichen bedeuten</p>{inhalt}</div>;
  return (
    <details className="r-whatsapp-legende" onToggle={(e) => {
      // Die Erklärung steht am Ende der Liste und klappt nach unten auf — sie rollt mit ins Bild.
      if (e.currentTarget.open) e.currentTarget.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
    }}>
      <summary><span>Was die Zeichen bedeuten</span><i aria-hidden="true">›</i></summary>
      {inhalt}
    </details>
  );
}
