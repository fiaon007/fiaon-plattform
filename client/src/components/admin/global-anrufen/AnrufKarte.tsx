// ═══════════════════════════════════════════════════════════════════════════
// LEADS ANRUFEN — die Anruf-Karte (E-611, 21.12.2026): die EINE dunkle Fläche der Seite
//
// Ein Klick = es klingelt. Den Satz zur Aufzeichnung sagt der Mensch — beim Sofort-Wählen sieht Justin die Wählansicht des
// Telefons nicht mehr, darum steht der Satz hier: vor dem Klick am Knopf, im Gespräch über dem ersten Satz.
//
// „Überspringen“ steht NEBEN „Anrufen“, nie darunter: Wächst der Kopf darüber (Website, Kurzprofil), rutscht die Karte nach unten — und lag
// „Anrufen“ dann dort, wo eben noch „Überspringen“ war, rief ein schneller Tipper den Falschen an.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ZeichenTelefon } from "@/lib/fiaon-zeichen";
import { DIALER_GRUPPEN, type DialerZeile } from "@shared/fiaon-global-dialer";
import { amTelefon, heuteSchonAngerufen, istAnrufbar, type Zustand } from "./zustand";
import { dialer, titelVon, useKlingelt, useRuht } from "./speicher";
import { dauerWort, nummerLesbar } from "./formate";

/** Sekunden seit `beginn`, solange die Karte steht. */
export function useLaufzeit(beginn: number | null): number {
  const [jetzt, setJetzt] = useState(() => Date.now());
  useEffect(() => {
    if (beginn === null) return;
    setJetzt(Date.now());
    const uhr = window.setInterval(() => setJetzt(Date.now()), 1000);
    return () => window.clearInterval(uhr);
  }, [beginn]);
  return beginn === null ? 0 : Math.max(0, Math.floor((jetzt - beginn) / 1000));
}

/** Der Pflichtsatz, ohne die Anführungszeichen der Einstellung. */
const satzRein = (s: string) => s.replace(/^[„"“]|[“"”]$/g, "");

/** Rutscht der Knopf im laufenden Betrieb an eine andere Stelle, ruht er einen Moment — der Finger ist dann schon unterwegs. */
function useVerrutscht<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const zuletzt = useRef<number | null>(null);
  useLayoutEffect(() => {
    let oben = 0;
    for (let el: HTMLElement | null = ref.current; el; el = el.offsetParent as HTMLElement | null) oben += el.offsetTop;
    if (ref.current && zuletzt.current !== null && Math.abs(oben - zuletzt.current) > 12) dialer.verrutscht();
    zuletzt.current = ref.current ? oben : null;
  });
  return ref;
}

const PHASE_WORT = { waehlt: "Wählt …", klingelt: "Es klingelt …" } as const;

export function AnrufKarte({ zeile, wunschzeit, einstieg, hinweisSatz, zustand, telefonDa, eigenesErgebnis, ueberspringen }: {
  zeile: DialerZeile;
  /** „Vormittags“ — wann er laut Formular zu erreichen ist. */
  wunschzeit: string | null;
  einstieg: string | null;
  hinweisSatz: string;
  zustand: Zustand;
  telefonDa: boolean;
  /** Ergebnis eintragen, ohne über diese Seite telefoniert zu haben (z. B. mit dem eigenen Handy). */
  eigenesErgebnis: () => void;
  ueberspringen: () => void;
}) {
  const hier = zustand.ziel?.key === zeile.key && amTelefon(zustand.phase);
  const sek = useLaufzeit(hier ? zustand.beginn : null);
  const ruht = useRuht();
  const klingelt = useKlingelt();
  const knopfRef = useVerrutscht<HTMLDivElement>();
  // Das Telefon meldet sich meist nach ein, zwei Sekunden. Erst wenn es ausbleibt, sagt die Karte, was hilft.
  const [langeWeg, setLangeWeg] = useState(false);
  useEffect(() => {
    if (telefonDa) { setLangeWeg(false); return; }
    const uhr = window.setTimeout(() => setLangeWeg(true), 15_000);
    return () => window.clearTimeout(uhr);
  }, [telefonDa]);

  if (hier) {
    return (
      <section className="cga-anruf laeuft" data-cga="anruf" aria-label="Laufender Anruf">
        <div className="cga-anruf-reihe">
          <div className="cga-anruf-text">
            <span className="cga-auge hell"><i className="cga-punkt live" aria-hidden="true" />{zustand.phase === "gespraech" ? "Im Gespräch" : "Anruf"} · {titelVon(zeile)}</span>
            <p className="cga-anruf-gross" aria-live="polite" data-cga="anruf-stand">
              {zustand.phase === "gespraech" ? <span aria-hidden="true">{dauerWort(sek)}</span> : PHASE_WORT[zustand.phase as "waehlt" | "klingelt"]}
              {zustand.phase === "gespraech" && <span className="cga-nur-vorlesen">Verbunden</span>}
            </p>
            <small>{nummerLesbar(zeile.waehlbar ?? zeile.telefon)}</small>
          </div>
          <div className="cga-anruf-tun">
            <button type="button" className="cga-knopf dunkel gross" onClick={() => dialer.auflegen()} data-cga="auflegen" data-ruht={ruht ? "1" : undefined}><i className="cga-punkt rot" aria-hidden="true" />Auflegen</button>
          </div>
        </div>
        {hinweisSatz && <p className="cga-pflicht" data-cga="pflichtsatz">Sag zuerst: „{satzRein(hinweisSatz)}“</p>}
        {einstieg && <p className="cga-einstieg" data-volltext>{einstieg}</p>}
        <label className="cga-mitschrift">
          <span>Mitschreiben</span>
          <textarea rows={3} value={zustand.notiz} onChange={(e) => dialer.notiz(e.target.value)} placeholder="Was du festhalten willst. Der Rest kommt von der KI." />
        </label>
      </section>
    );
  }

  const gruppe = DIALER_GRUPPEN.find((g) => g.key === zeile.gruppe);
  const gesperrt = zeile.gruppe === "gesperrt";
  const schon = heuteSchonAngerufen(zeile, Date.now());
  const belegt = zustand.fremd || amTelefon(zustand.phase);
  const hinweis = zustand.hinweis && zustand.hinweis.key === zeile.key ? zustand.hinweis.text : null;
  const grund = gesperrt ? "Dieser Kontakt ist gesperrt. Bitte nicht anrufen."
    : !zeile.waehlbar ? zeile.nummerGrund || "Diese Nummer lässt sich nicht wählen."
    : null;
  const zu = !telefonDa || belegt || klingelt;
  const knopf = !telefonDa ? "Telefon lädt …" : klingelt ? "Es klingelt gerade bei dir" : belegt ? "Leitung belegt" : zeile.nachts ? "Trotzdem anrufen" : hinweis ? "Noch einmal anrufen" : istAnrufbar(zeile.gruppe) ? "Anrufen" : "Trotzdem anrufen";

  return (
    <section className="cga-anruf" data-cga="anruf" aria-label="Anrufen">
      <div className="cga-anruf-reihe">
        <div className="cga-anruf-text">
          <span className="cga-auge hell">Telefon</span>
          <p className="cga-anruf-gross nummer">{nummerLesbar(zeile.waehlbar ?? zeile.telefon)}</p>
          <small>
            {zeile.ortszeit && <><b className="cga-ortszeit">{zeile.ortszeit}</b> · </>}{zeile.versuche === 0 ? "Noch nie angerufen" : `${zeile.versuche}× angerufen`}
            {zeile.englisch && " · spricht Englisch"}{wunschzeit && <span data-cga="wunschzeit"> · erreichbar: {wunschzeit}</span>}
          </small>
        </div>
        <div className="cga-anruf-tun paar" ref={knopfRef}>
          {!amTelefon(zustand.phase) && <button type="button" className="cga-knopf blass" onClick={ueberspringen} data-cga="ueberspringen">{istAnrufbar(zeile.gruppe) ? "Überspringen" : "Weiter"}<kbd aria-hidden="true">N</kbd></button>}
          {!grund && (
            <button type="button" className="cga-knopf hell gross" disabled={zu} data-ruht={ruht ? "1" : undefined} onClick={() => dialer.anrufen(zeile)} data-cga="anrufen">
              <ZeichenTelefon size={18} />{knopf}{!zu && !zeile.nachts && <kbd aria-hidden="true">Enter</kbd>}
            </button>
          )}
        </div>
      </div>
      {grund && <p className="cga-anruf-hinweis" role="status"><i className="cga-punkt warn" aria-hidden="true" />{grund}</p>}
      {!grund && hinweis && <p className="cga-anruf-hinweis" role="alert"><i className="cga-punkt rot" aria-hidden="true" />{hinweis}</p>}
      {!grund && zeile.nachts && <p className="cga-anruf-hinweis" role="status" data-cga="nachts"><i className="cga-punkt warn" aria-hidden="true" />Bei ihm ist gerade Nacht ({zeile.ortszeit}). {zeile.wiederAm ? `${zeile.wiederAm}.` : ""}</p>}
      {!grund && !hinweis && schon && <p className="cga-anruf-hinweis" role="status" data-cga="heute-schon"><i className="cga-punkt warn" aria-hidden="true" />{schon}</p>}
      {!grund && !istAnrufbar(zeile.gruppe) && gruppe && !schon && <p className="cga-anruf-hinweis"><i className="cga-punkt still" aria-hidden="true" />{gruppe.titel}: {gruppe.satz}</p>}
      {!telefonDa && langeWeg && (
        <p className="cga-anruf-hinweis" role="alert"><i className="cga-punkt warn" aria-hidden="true" />Das Telefon meldet sich nicht.
          <button type="button" className="cga-text hell" onClick={() => window.location.reload()}>Seite neu laden</button></p>
      )}
      {!telefonDa && !langeWeg && <p className="cga-anruf-hinweis"><i className="cga-punkt still" aria-hidden="true" />Dein Telefon verbindet sich gerade.</p>}
      {einstieg && <p className="cga-einstieg" data-volltext>{einstieg}</p>}
      <div className="cga-anruf-fuss">
        {hinweisSatz && !grund && <p title="Diesen Satz sagst du selbst. Das Gespräch wird aufgenommen, damit die KI mitschreiben kann.">Sag zuerst: „{satzRein(hinweisSatz)}“</p>}
        <button type="button" className="cga-text hell" onClick={eigenesErgebnis} data-cga="eigenes-ergebnis">Schon gesprochen? Ergebnis eintragen</button>
      </div>
    </section>
  );
}
