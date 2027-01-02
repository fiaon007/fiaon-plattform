// ═══════════════════════════════════════════════════════════════════════════
// PERSÖNLICH IN MIAMI, DIE FEINE FASSUNG (E-698, Startseite Teil 2, 01.01.2027)
//
// Bisher lief hinter dem Text ein Feld aus wandernden Punkten, das nichts mit Miami zu tun hatte, und ein Flugzeug flog ohne Ende
// im Kreis. Jetzt sieht man, wohin es geht: Miami bei Nacht, aus dem Flugzeug. Beim Scrollen kommt die Stadt näher, dann steht
// alles still. Das Bild ist gezeichnet (miami/gelaende.ts, miami/anflug-zeichner.ts), es gibt keine Bilddatei.
//
// Die Bordkarte trägt dieselben Angaben wie vorher. Neu: drei Abflughäfen, drei Linien, ein Ziel statt „DACH“; kein Strichcode,
// der nichts bedeutet. Die drei Häkchen-Zeilen und die Zeile „Ihr Kapitalrahmen“ fallen weg: Der Absatz und die Karte sagen dasselbe.
// Ohne JS, ohne Leinwand und im Druck steht der Text auf ruhigem Nachtblau. Stil: styles/startseite-szenen.css (.mi-…).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, type ReactNode } from "react";
import { schmuckLaden } from "@/components/site/global/schmuck-laden";
import { sauber } from "@/components/site/global/VerkaufSatz";
import { inEtappen } from "@/components/site/global/etappen";
import { klemme, vorwaerts } from "@/components/site/global/vorwaerts";
import type { GlobalStartWoerter } from "@/i18n/global";
import type { AnflugBild } from "./anflug-zeichner";

type Woerter = GlobalStartWoerter["miami"];

/** Das Nachtbild. Wo Horizont und Strand liegen, sagt das Stylesheet (--mi-horizont, --mi-strand, --mi-mitte). */
function Anflug() {
  const feld = useRef<HTMLDivElement>(null), grund = useRef<HTMLCanvasElement>(null), licht = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const s = feld.current, a = grund.current, b = licht.current;
    if (!s || !a || !b || typeof IntersectionObserver === "undefined") return;
    let vorbei = false, bild: AnflugBild | null = null, bau = 0, breite = 0, hoehe = 0, wecker = 0, abbrechen = () => {};
    /** 0, wenn die Bühne unten ins Bild kommt; 1, wenn die Stadt auf Augenhöhe steht. */
    const fahrt = vorwaerts((p) => bild?.zeichne(p), () => { const h = window.innerHeight; return klemme((h * 0.96 - s.getBoundingClientRect().top) / (h * 0.66)); }, {
      dauer: s.clientWidth < 700 ? 1500 : 1800, nachlauf: 170,
      bremse: () => { s.removeAttribute("data-da"); window.setTimeout(() => { if (vorbei) return; bild?.zeichne(1); s.setAttribute("data-da", "1"); }, 180); },
    });

    const bauen = async () => {
      const w = s.clientWidth, h = s.clientHeight;
      if (!w || !h || (bild && w === breite && h === hoehe)) return;
      breite = w; hoehe = h;
      const nr = ++bau;
      try {
        const { anflugBild } = await schmuckLaden("anflug-zeichner", () => import("./anflug-zeichner"));
        if (vorbei || nr !== bau) return;
        const stil = getComputedStyle(s), wert = (name: string, sonst: number) => { const z = parseFloat(stil.getPropertyValue(name)); return Number.isFinite(z) ? z : sonst; };
        abbrechen();
        abbrechen = inEtappen(anflugBild(a, b, w, h, { horizont: wert("--mi-horizont", 46), strand: wert("--mi-strand", 168), mitte: wert("--mi-mitte", 0.42) }), (neu) => {
          bild = neu;
          if (!bild) return;
          fahrt.bereit();
          s.setAttribute("data-da", "1");
        });
      } catch { /* Ohne Bild bleibt ruhiges Nachtblau. */ }
    };

    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { window.clearTimeout(wecker); wecker = window.setTimeout(() => void bauen(), bild ? 180 : 0); });
    const io = new IntersectionObserver((e) => { if (!e.some((x) => x.isIntersecting)) return; io.disconnect(); void bauen(); ro?.observe(s); }, { rootMargin: "1100px 0px" });
    io.observe(s);
    return () => { vorbei = true; abbrechen(); io.disconnect(); ro?.disconnect(); window.clearTimeout(wecker); fahrt.weg(); a.width = b.width = 0; };
  }, []);

  return <div ref={feld} className="mi-blick" aria-hidden="true"><canvas ref={grund} /><canvas ref={licht} /></div>;
}

/** Drei Abflughäfen, drei Linien, ein Ziel. */
function Bordkarte({ t, rahmen }: { t: Woerter["ticket"]; rahmen: readonly [name: string, wert: string] }) {
  return (
    <div className="mi-karte">
      <div className="mi-karte-blatt">
        <div className="mi-karte-haupt">
          <p className="mi-karte-kopf">FIAON Global</p>
          <p className="mi-karte-titel">{t.titel}</p>
          <div className="mi-strecke" aria-hidden="true">
            <span className="von"><b>FRA</b><b>VIE</b><b>ZRH</b></span>
            <svg viewBox="0 0 160 66" preserveAspectRatio="none">
              <path d="M2 11 C 58 11, 84 33, 158 33" /><path d="M2 33 L 158 33" /><path d="M2 55 C 58 55, 84 33, 158 33" />
            </svg>
            <b className="nach">MIA</b>
          </div>
          <dl className="mi-orte">
            <div><dt>{t.abflug}</dt><dd>{t.abflugOrte.replace(/\s*·\s*/g, ", ")}</dd></div>
            <div><dt>{t.ziel}</dt><dd>{t.zielOrt}</dd></div>
          </dl>
        </div>
        <dl className="mi-karte-abriss">
          {/* „Von … Ab …“ hieß auf Englisch zweimal „From“. Hier steht, worum es geht: der Kapitalrahmen. */}
          <div><dt>{rahmen[0]}</dt><dd>{sauber(rahmen[1])}</dd></div>
          <div><dt>{t.fuer}</dt><dd>{t.fuerText}</dd></div>
        </dl>
      </div>
    </div>
  );
}

export default function MiamiBuehne({ w, onGespraech, pfeil }: { w: Woerter; onGespraech: () => void; pfeil: ReactNode }) {
  return (
    <article id="miami" className="fg-tarif vip fg-miami mi" aria-label={w.titel}>
      <Anflug />
      <div className="fg-vip-inhalt">
        <div className="fg-vip-text">
          <h3>{w.titel}</h3>
          <p className="fuer">{sauber(w.text)}</p>
        </div>
        <div className="fg-vip-seite">
          <Bordkarte t={w.ticket} rahmen={[w.kapitalTitel, w.kapitalWert]} />
          <div className="tun"><button type="button" className="fg-knopf voll" onClick={onGespraech}>{w.knopf}{pfeil}</button></div>
        </div>
      </div>
    </article>
  );
}
