// ═══════════════════════════════════════════════════════════════════════════
// NACHRICHTENLAGE (19.09.2026, E-196; neu gesetzt E-699, 01.01.2027)
//
// Echte Meldungen amtlicher Stellen mit Datum und Quelle (shared/fiaon-global-schlagzeilen.ts). Links steht der Aufmacher, rechts die
// Auswahl dazu: Alle sieben Sekunden rückt die nächste Meldung vor, die Linie über dem Eintrag zeigt die Zeit. Bei Maus, Fokus oder
// Berührung hält sie an, bei „weniger Bewegung“ steht sie still. Darunter stehen die übrigen Meldungen, jede genau einmal.
//
// E-699: Doppellinie, gesperrte Großbuchstaben, blinkender Punkt und die Querzeile sind weg; die Querzeile wiederholte alle Schlagzeilen
// noch einmal. Aussehen: styles/unterseiten-haus.css, Abschnitt „Nachrichtenlage“.
//
// Nur echte Meldungen mit Quelle. Ist die Liste leer, erscheint die Sektion nicht.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { globalSchlagzeilen, schlagzeileDatum, GLOBAL_SCHLAGZEILEN, type GlobalSchlagzeile } from "@shared/fiaon-global-schlagzeilen";

const WECHSEL_MS = 7000;
/** So viele Meldungen wechseln sich oben ab; der Rest steht darunter. */
const OBEN = 4;

function Pfeil() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg>;
}

export default function GlobalSchlagzeilen({ sprache, auge, h2, stand, zurQuelle, hinweis, weitere }: {
  sprache: "de" | "en"; auge: string; h2: string; stand: (datum: string) => string; zurQuelle: string; hinweis: string; weitere: string;
}) {
  const meldungen = globalSchlagzeilen();
  const [aktiv, setAktiv] = useState(0);
  const [halt, setHalt] = useState(false);
  const [imBild, setImBild] = useState(false);
  const blatt = useRef<HTMLDivElement>(null);
  const ruhig = useRef(typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const oben = meldungen.slice(0, OBEN);
  const rest = meldungen.slice(OBEN);
  const wechselt = !ruhig.current && oben.length > 1;

  // Die Uhr läuft nur, solange man die Meldungen sieht.
  useEffect(() => {
    const el = blatt.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setImBild(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!wechselt || halt || !imBild) return;
    const w = window.setTimeout(() => setAktiv((a) => (a + 1) % oben.length), WECHSEL_MS);
    return () => window.clearTimeout(w);
  }, [aktiv, halt, imBild, wechselt, oben.length]);

  if (!meldungen.length) return null;
  const en = sprache === "en";
  const titel = (x: GlobalSchlagzeile) => (en ? x.en : x.de);
  const spitze = (x: GlobalSchlagzeile) => <span className="nl-spitze">{en ? x.quelleEn ?? x.quelle : x.quelle}, <span className="tag">{schlagzeileDatum(x.datum, sprache)}</span></span>;

  return (
    <section className="nl" aria-labelledby="nl-h2">
      <div className="fg-rahmen">
        <header className="nl-kopf">
          <div><span className="fg-auge">{auge}</span><h2 id="nl-h2">{h2}</h2></div>
          <span className="nl-stand">{stand(schlagzeileDatum(GLOBAL_SCHLAGZEILEN.stand, sprache))}</span>
        </header>

        <div ref={blatt} className="nl-blatt" onMouseEnter={() => setHalt(true)} onMouseLeave={() => setHalt(false)}
             onFocusCapture={() => setHalt(true)} onBlurCapture={() => setHalt(false)} onTouchStart={() => setHalt(true)}>
          {/* Die Aufmacher liegen übereinander: Die Höhe bleibt beim Wechsel gleich, darunter springt nichts. */}
          <div className="nl-aufmacher" aria-live={wechselt && !halt ? "off" : "polite"}>
            {oben.map((x, i) => (
              <article key={x.de} data-da={i === aktiv ? "1" : undefined} aria-hidden={i === aktiv ? undefined : true}>
                {spitze(x)}
                <h3><a href={x.url} target="_blank" rel="noopener noreferrer">{titel(x)}</a></h3>
                <p>{en ? x.kurzEn : x.kurzDe}</p>
                <a className="nl-link" href={x.url} target="_blank" rel="noopener noreferrer">{zurQuelle}<Pfeil /></a>
              </article>
            ))}
          </div>
          <ol className="nl-liste">
            {oben.map((x, i) => (
              <li key={x.de} data-da={i === aktiv ? "1" : undefined}>
                {i === aktiv && <i className="nl-uhr" data-halt={halt || !imBild ? "1" : undefined} data-steht={wechselt ? undefined : "1"} style={{ animationDuration: `${WECHSEL_MS}ms` }} aria-hidden="true" />}
                <button type="button" onClick={() => setAktiv(i)} aria-current={i === aktiv ? "true" : undefined}>{spitze(x)}<b>{titel(x)}</b></button>
              </li>
            ))}
          </ol>
        </div>

        <ul className="nl-rest" aria-label={weitere}>
          {rest.map((x) => <li key={x.de}><a href={x.url} target="_blank" rel="noopener noreferrer">{spitze(x)}<b>{titel(x)}</b></a></li>)}
          <li className="nl-hinweis">{hinweis}</li>
        </ul>
      </div>
    </section>
  );
}
