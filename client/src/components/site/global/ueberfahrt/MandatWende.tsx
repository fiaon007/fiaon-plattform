// ═══════════════════════════════════════════════════════════════════════════
// DIE URKUNDE WENDET SICH ZUM MANDAT: FEINE FASSUNG (E-698 Teil 2, 01.01.2027)
//
// Was bleibt: dieselbe Urkunde, dieselbe Rückseite, derselbe Schalter (UrkundenWende.tsx, E-542).
// Was sich ändert:
//   · Die Urkunde steht von Anfang an da. Vorher blendete sie sich ein.
//   · Sie wendet sich erst, wenn sie ganz im Bild ist, und die Seite hält sie dafür kurz fest (.hs-halt). Vorher begann die Wende bei gut
//     der Hälfte, oft während man schon weiterscrollte. Ungedreht verlässt sie das Bild nie: Wer vorbeirollt, findet das Mandat vor.
//   · Auf der Rückseite steht das Honorar sofort scharf. Vorher kamen die Ziffern einzeln und unscharf.
//   · Licht wie auf echtem Papier: Beim Drehen wird die Fläche dunkler, ein Glanz läuft einmal darüber, und der Schatten auf dem Tisch wird schmal,
//     solange das Blatt auf der Kante steht. Alles hängt am Winkel, nicht an der Uhr.
//   · Der Schalter dreht von dort weiter, wo das Blatt gerade steht.
// „Weniger Bewegung“ und Druck: sofort die Rückseite.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Urkunde } from "./Urkunde";
import { loeseUrkunde, setzeUrkunde, urkundeTeile } from "./urkunde-steuerung";
import { neueUhr, type Uhr } from "./zeitleiste";
import { kubischeBezier } from "./kurven";
import { Siegel } from "./Siegel";
import { Mandat, type MandatTexte } from "./Mandat";
import { ruhigGewuenscht } from "../bewegung";
import { urkundeWoerter } from "@shared/fiaon-global-ueberfahrt";
import type { KartenStaat } from "../karte/daten";
import "@/styles/global-ueberfahrt.css";

/** Sekunden für eine halbe Drehung. Sie ist auf beiden Seiten gleich weich (--g-kurve-weg): genau zur Hälfte steht das Blatt auf der Kante. */
const WENDE_S = 1;
const WEG = kubischeBezier(0.65, 0, 0.35, 1);
/** So lange steht die Urkunde ganz im Bild, bevor sie sich wendet: Zeit genug, sie zu lesen. */
const RUHE_MS = 900;
type Seite = "vorne" | "hinten";

export function MandatWende({ staat, sprache, m }: { staat: KartenStaat; sprache: "de" | "en"; m: MandatTexte }) {
  const buehne = useRef<HTMLDivElement>(null), urkunde = useRef<HTMLDivElement>(null), boden = useRef<HTMLElement>(null);
  const [seite, setSeite] = useState<Seite>(() => (ruhigGewuenscht() ? "hinten" : "vorne"));
  const stand = useRef<{ uhr: Uhr | null; winkel: number; schon: boolean }>({ uhr: null, winkel: ruhigGewuenscht() ? 180 : 0, schon: false });
  const W = urkundeWoerter(staat, sprache);

  const drehe = useCallback((ziel: Seite, sofort = false) => {
    const el = urkunde.current, st = stand.current;
    if (!el) return;
    const teile = urkundeTeile(el), nach = ziel === "hinten" ? 180 : 0, von = st.winkel;
    st.schon = true;
    st.uhr?.abbrechen();
    st.uhr = null;
    const bild = (winkel: number) => {
      const offen = 1 - Math.abs(Math.cos((winkel * Math.PI) / 180)); // 0 = liegt flach vor uns, 1 = wir sehen die Kante
      st.winkel = winkel;
      if (boden.current) boden.current.style.transform = offen ? `scale(${Math.max(0.1, 1 - offen).toFixed(4)}, ${(1 - 0.35 * offen).toFixed(4)})` : "";
      setzeUrkunde(teile, { drehung: winkel, massstab: 1 + offen * 0.018, perspektive: 1900, schatten: offen });
      setSeite(winkel >= 90 ? "hinten" : "vorne");
    };
    const ende = () => {
      st.uhr = null;
      bild(nach);
      // Das Stilblatt liest die Seite aus dem Attribut. Es muss stehen, bevor es übernimmt (React schreibt es erst danach).
      el.setAttribute("data-seite", ziel);
      loeseUrkunde(teile);
    };
    if (sofort || ruhigGewuenscht() || von === nach) { ende(); return; }
    const dauer = WENDE_S * Math.max(0.35, Math.abs(nach - von) / 180);
    st.uhr = neueUhr({ ende: dauer, beiBild: (t) => bild(von + (nach - von) * WEG(Math.min(1, t / dauer))), beiEnde: ende });
    st.uhr.los(0);
  }, []);

  useLayoutEffect(() => {
    const b = buehne.current, st = stand.current;
    if (!b || ruhigGewuenscht()) return;
    if (typeof IntersectionObserver === "undefined") { drehe("hinten", true); return; }
    let wecker = 0;
    // Wie viel zu sehen sein muss, hängt am Fenster: In flachen Fenstern passt die Urkunde nie ganz hinein.
    const genug = () => 0.94 * Math.min(1, window.innerHeight / Math.max(1, b.offsetHeight));
    const io = new IntersectionObserver((meldungen) => {
      const e = meldungen[meldungen.length - 1];
      if (st.schon) { io.disconnect(); return; }
      if (!e.isIntersecting && e.boundingClientRect.bottom <= 0) { io.disconnect(); drehe("hinten", true); return; }
      if (e.intersectionRatio + 0.005 < genug()) { window.clearTimeout(wecker); wecker = 0; }
      else if (!wecker) wecker = window.setTimeout(() => { if (!st.schon) drehe("hinten"); io.disconnect(); }, RUHE_MS);
    }, { threshold: Array.from({ length: 41 }, (_, i) => i / 40) });
    io.observe(b);
    // Die Seite hält die Urkunde fest (.hs-halt). Wer dort weiterrollt, will weiter: Dann wendet sie sich gleich, und die Mandatsseite steht still, bevor sie geht.
    const halt = b.closest<HTMLElement>(".hs-halt"), karte = b.parentElement;
    const rollen = () => {
      if (st.schon) { window.removeEventListener("scroll", rollen); return; }
      if (!halt || !karte) return;
      const weg = karte.getBoundingClientRect().top - halt.getBoundingClientRect().top;
      if (weg > window.innerHeight * 0.03) { window.clearTimeout(wecker); io.disconnect(); drehe("hinten"); }
    };
    window.addEventListener("scroll", rollen, { passive: true });
    const sofort = () => drehe("hinten", true);
    // Mit der Tastatur landet man auf der Rückseite (dort stehen Link und Beträge). Ein Mausklick dagegen dreht wie gewohnt.
    const fokus = (e: FocusEvent) => { if (!st.schon && e.target instanceof Element && e.target.matches(":focus-visible")) sofort(); };
    b.addEventListener("focusin", fokus);
    window.addEventListener("beforeprint", sofort);
    return () => { io.disconnect(); window.clearTimeout(wecker); window.removeEventListener("scroll", rollen); st.uhr?.abbrechen(); b.removeEventListener("focusin", fokus); window.removeEventListener("beforeprint", sofort); };
  }, [drehe]);

  return (
    <div className="hs-halt"><div className="ue-akt-karte">
      <div className="ue-akt-buehne" ref={buehne}>
        <i className="hs-tischschatten" ref={boden} aria-hidden="true" />
        <Urkunde ref={urkunde} groesse="gross" gestochen {...W} seite={seite} dekorativ={false} rueckseite={<Mandat m={m} siegel={<Siegel text={W.siegelText} />} />} />
      </div>
      <div className="ue-wende">
        <div className="ue-wende-innen" role="group" aria-label={m.schalter.name}>
          <button type="button" aria-pressed={seite === "vorne"} onClick={() => drehe("vorne")}>{m.schalter.vorne}</button>
          <button type="button" aria-pressed={seite === "hinten"} onClick={() => drehe("hinten")}>{m.schalter.hinten}</button>
        </div>
      </div>
    </div></div>
  );
}
