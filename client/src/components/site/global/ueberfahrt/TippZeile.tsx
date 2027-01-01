// ═══════════════════════════════════════════════════════════════════════════
// DIE TIPP-ZEILE (E-442, 28.10.2026 — seit E-542 im zweiten Akt „Ein Mandat“ statt in der Glas-Bühne)
//
// Justin (28.10.): „da muss eine Animation her, mit Tipp-Animation“. Abgenommen und darum unverändert übernommen (E-521: nie
// streichen, nur verschieben): Satz steht 2,6 s → nur der Teil hinter dem gemeinsamen Anfang wird gelöscht (28 ms je Zeichen)
// → kurze Pause (360 ms) → der nächste Satz tippt sich (40–70 ms je Zeichen, leicht unregelmäßig wie von Hand). Der Strich
// blinkt nur, solange der Satz steht. Alle Sätze liegen unsichtbar übereinander und halten den Platz — nichts darunter springt.
// Läuft nur, wenn die Zeile im Bild und der Tab vorn ist; bei „weniger Bewegung“ steht der erste Satz still, ohne Strich.
// Die Zeile ist aria-hidden und steht AUSSERHALB jeder Überschrift (sonst läsen Crawler alle Sätze als Überschrift).
// Stil: styles/global-ueberfahrt.css (.ue-tipp…).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { beobachteSichtbar, ruhigGewuenscht } from "../bewegung";
import { useHaus } from "../hausansicht";

/** Wie viele Zeichen zwei Sätze vorn teilen — „Ihr Weg “ bleibt stehen, nur der Rest wird gelöscht und neu getippt. */
function gemeinsam(a: string, b: string) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

interface TippZeileTeile { saetze: readonly string[]; startbereit: boolean; className?: string }

/** Feine Fassung (E-698): Auf der Seite tippt nur noch EINE Zeile, die der Leistungstafel. Hier steht der erste Satz ruhig da. */
export function TippZeile(p: TippZeileTeile) {
  return useHaus() ? <p className="hs-leitsatz">{p.saetze[0]}</p> : <TippLauf {...p} />;
}

function TippLauf({ saetze, startbereit, className }: TippZeileTeile) {
  const ref = useRef<HTMLDivElement>(null);
  const [stand, setStand] = useState({ i: 0, n: saetze[0]?.length ?? 0, tippt: false });
  useEffect(() => {
    const el = ref.current;
    if (!el || !startbereit || saetze.length < 2 || ruhigGewuenscht()) return;
    let i = 0, n = saetze[0].length, modus: "halten" | "loeschen" | "pause" | "tippen" = "halten";
    let uhr = 0, sichtbar = false;
    const zeigen = (tippt: boolean) => setStand({ i, n, tippt });
    const plan = (ms: number) => { uhr = window.setTimeout(() => { uhr = 0; schritt(); }, ms); };
    const schritt = () => {
      if (!sichtbar) return;
      const naechster = (i + 1) % saetze.length;
      const bis = gemeinsam(saetze[i], saetze[naechster]);
      if (modus === "halten") { modus = "loeschen"; zeigen(false); plan(2600); return; }
      if (modus === "loeschen") {
        if (n > bis) { n--; zeigen(true); plan(28); return; }
        modus = "pause"; plan(360); return;
      }
      if (modus === "pause") { i = naechster; modus = "tippen"; zeigen(true); plan(90); return; }
      const satz = saetze[i];
      if (n < satz.length) { n++; zeigen(true); plan(satz[n - 1] === " " ? 90 : 40 + ((n * 37) % 30)); return; }
      modus = "halten"; zeigen(false); schritt();
    };
    const weg = beobachteSichtbar(el, (s) => {
      sichtbar = s;
      if (!s) { window.clearTimeout(uhr); uhr = 0; return; }
      if (uhr) return;
      // Unterbrochen, während der Satz stand (weggescrollt, Tab hinten)? Dann erst wieder ganz halten, nicht sofort löschen.
      if (modus === "loeschen" && n === saetze[i].length) { zeigen(false); plan(2600); } else schritt();
    });
    return () => { weg(); window.clearTimeout(uhr); };
  }, [saetze, startbereit]);
  // Der gemeinsame Anfang steht ruhig in Tinte, nur das wechselnde Ende leuchtet in Glasblau.
  const fest = saetze.reduce((p, s) => Math.min(p, gemeinsam(saetze[0], s)), saetze[0]?.length ?? 0);
  const satz = saetze[stand.i] ?? "";
  const text = satz.slice(0, stand.n);
  // Der noch nicht getippte Rest steht unsichtbar dahinter: So gelten immer die Umbrüche und die Breite des FERTIGEN Satzes.
  return (
    <div ref={ref} className={`ue-tipp${className ? ` ${className}` : ""}`} aria-hidden="true">
      {saetze.map((s) => <span key={s} className="ue-tipp-mass">{s}</span>)}
      <span className="ue-tipp-text">
        <span className="fest">{text.slice(0, fest)}</span><span className="wechsel">{text.slice(fest)}</span>
        <i className={`ue-tipp-strich${stand.tippt ? "" : " blinkt"}`} /><span className="ue-tipp-rest">{satz.slice(stand.n)}</span>
      </span>
    </div>
  );
}
