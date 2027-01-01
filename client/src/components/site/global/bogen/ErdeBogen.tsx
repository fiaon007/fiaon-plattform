// ═══════════════════════════════════════════════════════════════════════════
// VON EUROPA NACH MIAMI UND ZURÜCK: DIE ERDE BEI NACHT (E-698 Teil 2, 01.01.2027)
//
// Die feine Fassung von GlobalBogen.tsx, mit denselben Worten. Der Hinweg liegt schon da, denn ihn kennt man aus dem ersten Bild der Seite.
// Hier fliegt das Licht einmal heim: von Miami über den Atlantik zurück zu „Sie“. Ist es da, leuchtet der Satz zum Kapital in Europa auf. Danach ist
// das Bild still; es wird nichts mehr gerechnet. „Weniger Bewegung“ und Druck: gleich das Endbild.
// Gezeichnet wird eine Bildschirmhöhe im Voraus und in Etappen, damit das Scrollen nicht stockt.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { GLOBAL_BUEHNE_WOERTER } from "@/i18n/global";
import { nachLadebild, ruhigGewuenscht } from "@/components/site/global/bewegung";
import { ladeKartendaten, type KartenDaten } from "@/components/site/global/karte/daten";
import { inEtappen } from "@/components/site/global/etappen";
import { erdbild, type ErdLage, type Erdbild } from "./erde";
import { ladeLichter } from "./lichter-laden";

const QUER: ErdLage = { lon: -45, lat: 25, weit: 2.45, miami: [0.17, 0.77], sie: [0.77, 0.3] };
const SCHMAL: ErdLage = { lon: -45, lat: 25, weit: 2.45, miami: [0.16, 0.755], sie: [0.77, 0.425] };
/** Millisekunden ab dem Start: Das Licht fliegt, der Satz kommt, der Ring verläuft. */
const ZEIT = { los: 150, da: 1550, satz: 1480, still: 2500 };
/** Unter dieser Breite (px) gilt der schmale Ausschnitt; dieselbe Grenze steht im Stylesheet. */
const SCHMAL_BIS = 480;
/** Näherung an --g-kurve-weg. */
const weg = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function ErdeBogen({ w, etappen }: { w: (typeof GLOBAL_BUEHNE_WOERTER)["de"]; etappen: readonly string[] }) {
  const ref = useRef<HTMLDivElement>(null), boden = useRef<HTMLCanvasElement>(null), luft = useRef<HTMLCanvasElement>(null);
  const [lage, setLage] = useState<{ sie: [number, number]; miami: [number, number] } | null>(null);
  const [daheim, setDaheim] = useState(false);

  useEffect(() => {
    const el = ref.current, c = boden.current, l = luft.current;
    if (!el || !c || !l) return;
    const ruhig = ruhigGewuenscht() || typeof IntersectionObserver === "undefined";
    let tot = false, daten: KartenDaten | null = null, licht: Float32Array | null = null, bild: Erdbild | null = null, raf = 0, abbrechen = () => {}, t0 = -1, fertig = ruhig, breite = 0;
    const stand = () => bild?.luft(fertig ? 1 : 0, -1);
    const bauen = (sofort: boolean) => {
      const b = el.offsetWidth, h = el.offsetHeight;
      if (!daten || !licht || !b || !h) return;
      breite = b;
      abbrechen();
      abbrechen = inEtappen(erdbild(c, l, b, h, b < SCHMAL_BIS ? SCHMAL : QUER, daten, licht), (neu) => {
        bild = neu;
        if (bild) { el.dataset.da = ""; setLage({ sie: bild.sie, miami: bild.miami }); stand(); }
      }, sofort);
    };
    const zeigeEnde = () => { fertig = true; cancelAnimationFrame(raf); stand(); setDaheim(true); };
    const lauf = (jetzt: number) => {
      if (t0 < 0) t0 = jetzt;
      const t = jetzt - t0;
      if (t >= ZEIT.still) { zeigeEnde(); return; }
      if (t >= ZEIT.satz) setDaheim(true);
      bild?.luft(weg((t - ZEIT.los) / (ZEIT.da - ZEIT.los)), (t - ZEIT.da) / (ZEIT.still - ZEIT.da));
      raf = requestAnimationFrame(lauf);
    };
    if (ruhig) setDaheim(true);

    const holen = () => ladeKartendaten().then((d) => ladeLichter(d).then((l) => [d, l] as const));
    const laden = (sofort: boolean) => holen().then(([d, l]) => { if (!tot) { daten = d; licht = l; bauen(sofort); } }).catch(() => { /* ohne Karte bleibt der dunkle Grund mit den Worten */ });
    let los = () => {}, fern: IntersectionObserver | null = null, nah: IntersectionObserver | null = null, da: IntersectionObserver | null = null;
    if (ruhig) void laden(true);
    else {
      // Drei Bildschirme vorher rechnet der Helfer neben der Seite, wo nachts Licht ist; einen Bildschirm vorher wird gezeichnet.
      fern = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { fern?.disconnect(); holen().catch(() => {}); } }, { rootMargin: "300% 0px" });
      fern.observe(el);
      nah = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { nah?.disconnect(); void laden(false); } }, { rootMargin: "100% 0px" });
      nah.observe(el);
      da = new IntersectionObserver((alle) => {
        if (alle[alle.length - 1].intersectionRatio < 0.44) return;
        da?.disconnect();
        los = nachLadebild(() => { if (!fertig) raf = requestAnimationFrame(lauf); });
      }, { threshold: 0.45 });
      da.observe(el);
    }
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { if (bild && Math.abs(el.offsetWidth - breite) > 1) bauen(true); });
    ro?.observe(el);
    const druck = () => flushSync(zeigeEnde);
    window.addEventListener("beforeprint", druck);
    return () => { tot = true; fern?.disconnect(); nah?.disconnect(); da?.disconnect(); ro?.disconnect(); los(); abbrechen(); cancelAnimationFrame(raf); window.removeEventListener("beforeprint", druck); };
  }, []);

  return (
    <div ref={ref} className="hse" role="img" aria-label={w.bogenLabel}>
      <canvas ref={boden} aria-hidden="true" />
      <canvas ref={luft} aria-hidden="true" />
      <div className="hse-satz" aria-hidden="true" data-an={daheim ? "" : undefined}><b>{w.bogenKapital}</b><small>{w.bogenKapitalZeile}</small></div>
      {lage && (
        <>
          <div className="hse-ort sie" aria-hidden="true" style={{ left: lage.sie[0], top: lage.sie[1] }}><span><b>{w.bogenSie}</b><small>{w.bogenSieZeile}</small></span></div>
          <div className="hse-ort miami" aria-hidden="true" style={{ left: lage.miami[0], top: lage.miami[1] }}><span><b>{w.bogenMiami}</b><small>{w.bogenMiamiZeile}</small></span></div>
        </>
      )}
      <ol className="hse-etappen" aria-hidden="true">{etappen.map((e) => <li key={e}>{e}</li>)}</ol>
    </div>
  );
}
