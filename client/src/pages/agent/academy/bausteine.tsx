// ═══════════════════════════════════════════════════════════════════════════
// FIAON Academy — Bausteine: Inhaltsblöcke, Zeitleiste, Rundgang, Wortwächter,
// geführte Übung (23.08.2026, Plan §11)
// E-567 (09.12.2026): neuer Office-Stil — hell, ohne Blau, Farbe nur als kleiner Punkt. Jede Übung zeigt ihr
// „gespeichert“ an der Stelle der Arbeit (nicht nur oben im Schrittkopf); Kopieren meldet sich, auch wenn es scheitert.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, ExternalLink, ChevronLeft, ChevronRight, AlertTriangle, Quote, BookOpen } from "lucide-react";
import { worthygiene } from "@shared/fiaon-lead-strecke";
import { useMeldung, istHandy, ohneBewegung } from "../office-neu/bausteine";
import { Haken, inZwischenablage, obenInsBild, useKarteZeigen } from "./raum";
import type { Block, Frage, RundgangStation, ZeitStation } from "./typen";

// ── Inhaltsblöcke ─────────────────────────────────────────────────────────
export function Bloecke({ bloecke }: { bloecke: Block[] }) {
  return <div className="r-academy-bloecke">{bloecke.map((b, i) => <BlockAnsicht key={i} b={b} />)}</div>;
}

function BlockAnsicht({ b }: { b: Block }) {
  const [kopiert, setKopiert] = useState(false);
  const [kopierFehler, setKopierFehler] = useState(false);
  const melden = useMeldung();
  switch (b.art) {
    case "absatz": return <p className="r-academy-absatz">{b.text}</p>;
    case "liste": return b.nummeriert ? <ol className="r-academy-textliste nummeriert">{b.punkte.map((t, i) => <li key={i}>{t}</li>)}</ol> : <ul className="r-academy-textliste">{b.punkte.map((t, i) => <li key={i}>{t}</li>)}</ul>;
    case "merksatz": return <div className="r-academy-merk"><BookOpen size={18} strokeWidth={1.75} aria-hidden="true" /><p>{b.text}</p></div>;
    case "warnung": return <div className="r-academy-warn"><AlertTriangle size={18} strokeWidth={1.75} aria-hidden="true" /><p>{b.text}</p></div>;
    case "zitat": return <blockquote className="r-academy-zitat"><Quote size={16} strokeWidth={1.75} aria-hidden="true" /><p>{b.text}</p>{b.quelle && <cite>{b.quelle}</cite>}</blockquote>;
    // Kurze Namen in der ersten Spalte („1 · Einsicht“) brechen nicht um; lange (ganze Sätze) dürfen umbrechen.
    case "tabelle": return (
      <div className="r-academy-tabelle-huelle"><table className="r-academy-tabelle"><thead><tr>{b.kopf.map((k, i) => <th key={i}>{k}</th>)}</tr></thead><tbody>{b.zeilen.map((z, i) => <tr key={i}>{z.map((c, j) => <td key={j} data-kopf={b.kopf[j]} className={j === 0 && c.length <= 22 ? "kurz" : undefined}>{c}</td>)}</tr>)}</tbody></table></div>
    );
    case "sagen": return (
      <div className="r-academy-sagen">
        <div className="r-academy-sagen-spalte gut"><b><i className="on-punkt-farbe gruen" aria-hidden="true" />Was ich dem Kunden sage</b><ul>{b.sagen.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
        <div className="r-academy-sagen-spalte nie"><b><i className="on-punkt-farbe rot" aria-hidden="true" />Was ich nie sage</b><ul>{b.nieSagen.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
      </div>
    );
    case "schritte": return (
      <div className="r-academy-schritte-block">{b.titel && <b className="r-academy-schritte-titel">{b.titel}</b>}{b.schritte.map((s, i) => <div key={i} className="r-academy-schritt-zeile"><span className="r-academy-schritt-nr" aria-hidden="true">{i + 1}</span><div><b>{s.titel}</b><p>{s.text}</p></div></div>)}</div>
    );
    case "drei-sichten": return (
      <div className="r-academy-sichten">
        <div><small>Was der Kunde sieht</small><p>{b.kunde}</p></div>
        <div><small>Was du siehst</small><p>{b.mitarbeiter}</p></div>
        <div><small>Was im Hintergrund passiert</small><p>{b.hintergrund}</p></div>
      </div>
    );
    case "muster": return (
      <div className="r-academy-muster">
        <div className="r-academy-muster-kopf">
          <b>{b.titel}</b>
          <button type="button" className="on-leise-knopf klein" aria-label={`Mustertext „${b.titel}“ kopieren`} onClick={async () => {
            setKopierFehler(false);
            if (await inZwischenablage(b.text)) { setKopiert(true); setTimeout(() => setKopiert(false), 1800); melden("Mustertext kopiert – du kannst ihn jetzt einfügen."); }
            else { setKopierFehler(true); melden("Kopieren ging nicht – markier den Text und kopier ihn von Hand.", "fehler"); }
          }}>{kopiert ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}{kopiert ? "Kopiert" : "Kopieren"}</button>
        </div>
        <p>{b.text}</p>
        {kopierFehler && <p className="on-fehlertext" role="alert">Dein Browser erlaubt das Kopieren gerade nicht. Markier den Text und kopier ihn von Hand.</p>}
      </div>
    );
    case "kacheln": return <div className="r-academy-kacheln-text">{b.kacheln.map((k, i) => <div key={i} className="r-academy-kachel-text"><b>{k.titel}</b><p>{k.text}</p></div>)}</div>;
    case "link": return <a className="on-leise-knopf r-academy-link" href={b.href} target="_blank" rel="noreferrer"><ExternalLink size={15} aria-hidden="true" />{b.label}</a>;
    case "quellen": return <div className="r-academy-quellen"><small>Quellen</small><ul>{b.quellen.map((q, i) => <li key={i}>{q}</li>)}</ul></div>;
    case "leitfaden": return (
      <div className="r-academy-leitfaden">{b.phasen.map((ph, i) => (
        <div key={i} className="r-academy-phase">
          <div className="r-academy-phase-kopf"><b>{ph.titel}</b><span>{ph.ziel}</span></div>
          <ul>{ph.saetze.map((s, j) => <li key={j}>{s}</li>)}</ul>
          {ph.hinweis && <p className="r-academy-phase-hinweis"><i className="on-punkt-farbe warn" aria-hidden="true" />{ph.hinweis}</p>}
        </div>
      ))}</div>
    );
    default: return null;
  }
}

// ── Zeitleiste (Kapitel 3) ────────────────────────────────────────────────
export function Zeitleiste({ stationen, fertig, onFertig }: { stationen: ZeitStation[]; fertig: boolean; onFertig: (e: any) => void }) {
  const [aktiv, setAktiv] = useState(0);
  const [besucht, setBesucht] = useState<Set<number>>(() => new Set(fertig ? stationen.map((_, i) => i) : [0]));
  const s = stationen[aktiv];
  const spurRef = useRef<HTMLDivElement>(null);
  const karteRef = useRef<HTMLDivElement>(null);
  const titelRef = useRef<HTMLHeadingElement>(null);
  useKarteZeigen(aktiv, karteRef, titelRef);
  useEffect(() => { if (!fertig && besucht.size === stationen.length) onFertig({ stationen: stationen.length }); }, [besucht]); // eslint-disable-line react-hooks/exhaustive-deps
  // Die gewählte Station bleibt in der Spur sichtbar (am Handy rollt die Spur waagrecht) — nur waagrecht, die Seite bleibt stehen.
  useEffect(() => {
    const spur = spurRef.current; const knopf = spur?.querySelector<HTMLElement>("[aria-current='step']");
    if (!spur || !knopf || spur.scrollWidth <= spur.clientWidth + 1) return;
    spur.scrollTo({ left: knopf.offsetLeft - (spur.clientWidth - knopf.offsetWidth) / 2, behavior: ohneBewegung() ? "auto" : "smooth" });
  }, [aktiv]);
  const geh = (i: number) => { const z = Math.max(0, Math.min(stationen.length - 1, i)); setAktiv(z); setBesucht((b) => new Set(b).add(z)); };
  return (
    <div className="r-academy-zeitleiste">
      <div className="r-academy-zl-spur" ref={spurRef} role="group" aria-label="Stationen der Zeitleiste">
        {stationen.map((st, i) => (
          <button key={i} type="button" className={`r-academy-zl-punkt${i === aktiv ? " an" : ""}${besucht.has(i) ? " besucht" : ""}`} aria-current={i === aktiv ? "step" : undefined}
                  onClick={() => geh(i)} title={st.titel} aria-label={`${st.tag}: ${st.titel}${besucht.has(i) ? " (gesehen)" : ""}`}>
            <span>{st.tag}</span><i aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="r-academy-uebung-karte" key={aktiv} ref={karteRef}>
        <small className="r-academy-feldname">{s.tag} · {s.wer}</small>
        <h3 ref={titelRef} tabIndex={-1}>{s.titel}</h3>
        <p>{s.text}</p>
        {s.system && <div className="r-academy-zl-system"><b>Im System</b><p>{s.system}</p></div>}
        <div className="r-academy-uebung-nav">
          <button type="button" className="on-leise-knopf" disabled={aktiv === 0} onClick={() => geh(aktiv - 1)}><ChevronLeft size={16} aria-hidden="true" />Zurück</button>
          <span>{besucht.size} / {stationen.length} Stationen</span>
          <button type="button" className="on-knopf" disabled={aktiv === stationen.length - 1} onClick={() => geh(aktiv + 1)}>Nächste Station<ChevronRight size={16} aria-hidden="true" /></button>
        </div>
      </div>
      {fertig ? <p className="on-gut r-academy-gut" role="status"><Haken />Alle Stationen gesehen – die Übung ist gespeichert.</p>
        : <p className="r-academy-uebung-hinweis">Hast du alle {stationen.length} Stationen gesehen, speichert die Übung von selbst.</p>}
    </div>
  );
}

// ── Rundgang durch das Demo-Konto (Kapitel 2) ─────────────────────────────
export function Rundgang({ stationen, fertig, onFertig }: { stationen: RundgangStation[]; fertig: boolean; onFertig: (e: any) => void }) {
  const [aktiv, setAktiv] = useState(0);
  const [besucht, setBesucht] = useState<Set<number>>(() => new Set(fertig ? stationen.map((_, i) => i) : [0]));
  // Das Demo zeigt den Kundenbereich mit SEINEM Aussehen (Kundenseite) — darum erst auf Klick („Demo anzeigen“), auch
  // am Rechner; am Handy wäre es zudem eine Seite in der Seite. „Im Demo öffnen“ geht jederzeit in einem neuen Tab.
  const [demoOffen, setDemoOffen] = useState(false);
  const s = stationen[aktiv];
  const karteRef = useRef<HTMLDivElement>(null);
  const titelRef = useRef<HTMLHeadingElement>(null);
  useKarteZeigen(aktiv, karteRef, titelRef);
  useEffect(() => { if (!fertig && besucht.size === stationen.length) onFertig({ stationen: stationen.length }); }, [besucht]); // eslint-disable-line react-hooks/exhaustive-deps
  const geh = (i: number) => { const z = Math.max(0, Math.min(stationen.length - 1, i)); setAktiv(z); setBesucht((b) => new Set(b).add(z)); };
  // Am Handy steht die Liste der Stationen ÜBER der Karte: Nach dem Antippen die Karte ins Bild holen — sonst wechselt
  // sie unter dem Falz, und man sieht nicht, dass etwas passiert ist.
  const stationTippen = (i: number) => { geh(i); if (istHandy()) requestAnimationFrame(() => obenInsBild(karteRef.current)); };
  return (
    <div className="r-academy-rundgang">
      <div className="r-academy-rg-liste" role="group" aria-label="Stationen im Demo-Konto">
        {stationen.map((st, i) => (
          <button key={i} type="button" className={`r-academy-rg-punkt${i === aktiv ? " an" : ""}${besucht.has(i) ? " besucht" : ""}`} aria-current={i === aktiv ? "step" : undefined} onClick={() => stationTippen(i)}>
            <em aria-hidden="true">{i + 1}</em><span>{st.titel}</span>{besucht.has(i) && <Check size={14} aria-label="gesehen" />}
          </button>
        ))}
      </div>
      <div className="r-academy-rg-inhalt">
        <div className="r-academy-uebung-karte" key={aktiv} ref={karteRef}>
          <small className="r-academy-feldname">Station {aktiv + 1} von {stationen.length}</small>
          <h3 ref={titelRef} tabIndex={-1}>{s.titel}</h3>
          <div className="r-academy-sichten zwei"><div><small>Was der Kunde sieht</small><p>{s.kunde}</p></div><div><small>Was das für dich heißt</small><p>{s.mitarbeiter}</p></div></div>
          <div className="r-academy-uebung-nav">
            <button type="button" className="on-leise-knopf" disabled={aktiv === 0} onClick={() => geh(aktiv - 1)}><ChevronLeft size={16} aria-hidden="true" />Zurück</button>
            <a className="on-leise-knopf" href={`/demo/kundenbereich#${s.anker}`} target="_blank" rel="noreferrer"><ExternalLink size={15} aria-hidden="true" />Im Demo öffnen</a>
            <button type="button" className="on-knopf" disabled={aktiv === stationen.length - 1} onClick={() => geh(aktiv + 1)}>Nächste Station<ChevronRight size={16} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="r-academy-rg-demo">
          <div className="r-academy-rg-demo-kopf">
            <b>FIAON-DEMO<span className="r-academy-nur-rechner"> · /demo/kundenbereich</span></b>
            <button type="button" className="on-leise-knopf klein" aria-expanded={demoOffen} onClick={() => setDemoOffen(!demoOffen)}>{demoOffen ? "Ausblenden" : "Demo anzeigen"}</button>
          </div>
          {demoOffen && <iframe title="Demo-Kundenbereich" src={`/demo/kundenbereich#${s.anker}`} loading="lazy" />}
        </div>
        {fertig ? <p className="on-gut r-academy-gut" role="status"><Haken />Alle Stationen gesehen – die Übung ist gespeichert.</p>
          : <p className="r-academy-uebung-hinweis">{besucht.size} von {stationen.length} Stationen gesehen. Danach speichert die Übung von selbst.</p>}
      </div>
    </div>
  );
}

// ── Wortwächter (Kapitel 1) ───────────────────────────────────────────────
export function Wortpruefer({ aufgaben, fertig, sendet, onFertig }: { aufgaben: { satz: string; hinweis: string }[]; fertig: boolean; sendet?: boolean; onFertig: (e: any) => void }) {
  const [texte, setTexte] = useState<string[]>(() => aufgaben.map(() => ""));
  const pruefungen = useMemo(() => texte.map((t) => { const v = worthygiene(t); const lang = t.trim().length >= 40; return { verstoesse: v, ok: lang && v.length === 0, lang }; }), [texte]);
  const alle = pruefungen.every((p) => p.ok);
  return (
    <div className="r-academy-wort">
      {aufgaben.map((a, i) => (
        <div key={i} className={`r-academy-wort-aufgabe${pruefungen[i].ok ? " ok" : ""}`}>
          <small className="r-academy-feldname">Satz {i + 1} – so fällt er im Alltag</small>
          <p className="r-academy-wort-alt">„{a.satz}“</p>
          <p className="r-academy-wort-hinweis">{a.hinweis}</p>
          <label className="on-feld">
            <span>Dein Satz, FIAON-tauglich (mindestens 40 Zeichen)</span>
            <textarea className="on-eingabe" value={texte[i]} onChange={(e) => setTexte(texte.map((t, j) => (j === i ? e.target.value : t)))} placeholder="Schreib den Satz hier um …" rows={3}
                      aria-invalid={pruefungen[i].verstoesse.length > 0 || undefined} aria-describedby={`r-academy-wort-${i}`} />
          </label>
          <div className="r-academy-wort-pruefung" id={`r-academy-wort-${i}`} aria-live="polite">
            {pruefungen[i].verstoesse.length > 0 && <span className="r-academy-pruefzeile rot"><i className="on-punkt-farbe rot" aria-hidden="true" />Verbotene Wörter: {pruefungen[i].verstoesse.join(", ")}</span>}
            {pruefungen[i].verstoesse.length === 0 && !pruefungen[i].lang && texte[i].length > 0 && <span className="r-academy-pruefzeile"><i className="on-punkt-farbe warn" aria-hidden="true" />Noch etwas ausführlicher ({texte[i].trim().length} von 40 Zeichen).</span>}
            {pruefungen[i].ok && <span className="r-academy-pruefzeile gut"><i className="on-punkt-farbe gruen" aria-hidden="true" />Sauber – kein verbotenes Wort.</span>}
          </div>
        </div>
      ))}
      <div className="r-academy-uebung-fuss">
        {fertig ? <p className="on-gut r-academy-gut"><Haken />Übung abgeschlossen</p> : <button type="button" className="on-knopf" disabled={!alle || sendet} aria-busy={sendet || undefined} onClick={() => onFertig({ saetze: texte, punkte: 3, gesamt: 3 })}>{sendet ? "Speichert …" : "Übung abschließen"}</button>}
        {!alle && !fertig && <small>Jeder der drei Sätze braucht mindestens 40 Zeichen und darf kein verbotenes Wort enthalten.</small>}
      </div>
    </div>
  );
}

// ── Geführte Übung im Office (Kapitel 9) ──────────────────────────────────
export function UebungGefuehrt({ raum, schritte, frage, fertig, sendet, onFertig }: { sendet?: boolean; raum: { href: string; label: string }; schritte: string[]; frage: Frage; fertig: boolean; onFertig: (e: any) => void }) {
  const [haken, setHaken] = useState<boolean[]>(() => schritte.map(() => fertig));
  const [wahl, setWahl] = useState<number | null>(null);
  const alle = haken.every(Boolean);
  const richtig = wahl !== null && wahl === frage.richtig;
  return (
    <div className="r-academy-gefuehrt">
      <div className="r-academy-gefuehrt-start">
        <a className="on-knopf" href={raum.href} target="_blank" rel="noreferrer"><ExternalLink size={15} aria-hidden="true" />{raum.label}</a>
        <small>Öffnet in einem neuen Tab. Mach die Schritte dort und hak sie hier ab.</small>
      </div>
      <div className="r-academy-haken-liste" role="group" aria-label="Schritte der Übung">
        {schritte.map((s, i) => (
          <label key={i} className={`on-haken r-academy-haken-zeile${haken[i] ? " an" : ""}`}>
            <input type="checkbox" checked={haken[i]} onChange={(e) => setHaken(haken.map((h, j) => (j === i ? e.target.checked : h)))} />
            <span>{s}</span>
          </label>
        ))}
      </div>
      <div className={`r-academy-kontrolle${alle ? "" : " zu"}`}>
        <small className="r-academy-feldname">Kontrollfrage</small>
        {!alle && !fertig && <p className="r-academy-uebung-hinweis">Erst alle Schritte abhaken – dann geht die Frage auf.</p>}
        <p className="r-academy-frage-text">{frage.frage}</p>
        <div className="r-academy-antworten">
          {frage.antworten.map((a, i) => {
            const zeigRichtig = (wahl === i && i === frage.richtig) || (fertig && i === frage.richtig);
            return (
              <button key={i} type="button" disabled={!alle || fertig} aria-pressed={wahl === i}
                      className={`r-academy-antwort${wahl === i ? (i === frage.richtig ? " zeig-gut gewaehlt" : " zeig-schlecht gewaehlt") : ""}${fertig && i === frage.richtig ? " zeig-gut" : ""}`} onClick={() => setWahl(i)}>
                <span className="r-academy-antwort-text">{a}</span>
                {zeigRichtig && <span className="on-marke-chip r-academy-bewertung"><i className="on-punkt-farbe gruen" aria-hidden="true" />Richtig</span>}
                {wahl === i && i !== frage.richtig && <span className="on-marke-chip r-academy-bewertung"><i className="on-punkt-farbe rot" aria-hidden="true" />Nicht ganz</span>}
              </button>
            );
          })}
        </div>
        {wahl !== null && <p className={`r-academy-erklaerung${richtig ? " gut" : ""}`} role="status"><i className={`on-punkt-farbe ${richtig ? "gruen" : "rot"}`} aria-hidden="true" />{richtig ? "Richtig. " : "Nicht ganz. "}{frage.erklaerung}</p>}
        <div className="r-academy-uebung-fuss">{fertig ? <p className="on-gut r-academy-gut"><Haken />Übung abgeschlossen</p> : <button type="button" className="on-knopf" disabled={!richtig || sendet} aria-busy={sendet || undefined} onClick={() => onFertig({ schritte: schritte.length, punkte: 1, gesamt: 1 })}>{sendet ? "Speichert …" : "Übung abschließen"}</button>}</div>
      </div>
    </div>
  );
}
