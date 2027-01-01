// ═══════════════════════════════════════════════════════════════════════════
// DER SCHLUSS JEDER UNTERSEITE: DERSELBE FLUG, BEI NACHT (E-699, 01.01.2027)
//
// Oben auf der Seite fliegt ein Faden über den Atlantik. Hier, am Ende, ist es Nacht geworden: Europa leuchtet, ein Licht überquert das
// Meer und landet dort, wo die Seite hinführt (auf der Seite zu Texas in Austin). Von dort aus gehen über dem Land die Lichter an.
// Vorher stand hier ein dunkles Feld mit zwei blauen Lichtflecken, auf allen Seiten gleich.
//
// Der Flug hängt am Bildlauf und läuft weich nach. Er läuft nur vorwärts: Wer zurückscrollt, sieht das fertige Bild, nichts spielt zweimal.
// Danach steht alles still. Karte und Zeichner laden erst kurz bevor der Abschnitt ins Bild kommt. Ohne JS, ohne Leinwand und im Druck
// bleiben Satz und Knöpfe auf ruhigem Nachtblau; bei „weniger Bewegung“ steht sofort das fertige Bild. Stil: styles/unterseiten-haus.css (.bn-…).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, type ReactNode } from "react";
import { ruhigGewuenscht } from "@/components/site/global/bewegung";
import { schmuckLaden } from "@/components/site/global/schmuck-laden";
import type { Nachtbild } from "./nachtflug/nachtflug-zeichner";
import type { NachtPlan } from "./nachtflug/ziele";

const klemme = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
/** So lange dauert der ganze Flug mindestens, auch wenn jemand in einem Satz ans Ende springt. */
const DAUER_MS = 2600;
/** Nachlauf hinter dem Bildlauf. */
const TRAEGE_MS = 170;

export default function Nachtflug({ plan, children }: { plan: NachtPlan; children: ReactNode }) {
  const buehne = useRef<HTMLDivElement>(null);
  const boden = useRef<HTMLCanvasElement>(null), luft = useRef<HTMLCanvasElement>(null);
  const von = useRef<HTMLSpanElement>(null), nach = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const s = buehne.current, b = boden.current, l = luft.current;
    if (!s || !b || !l || typeof IntersectionObserver === "undefined") return;
    const ruhig = ruhigGewuenscht();
    let vorbei = false, bild: Nachtbild | null = null, bau = 0, p = 0, raf = 0, zuletzt = 0, breite = 0, hoehe = 0, wecker = 0;

    /** 0, wenn die Bühne unten ins Bild kommt; 1, wenn sie ganz steht. */
    const soll = () => {
      if (ruhig) return 1;
      const r = s.getBoundingClientRect(), h = window.innerHeight;
      return klemme((h * 0.72 - r.top) / (Math.min(r.height, h) * 0.66));
    };
    const zeige = () => {
      bild?.zeichne(p);
      nach.current?.style.setProperty("opacity", String(klemme((p - 0.54) * 9)));
      if (p >= 1) s.setAttribute("data-gelandet", "1");
    };
    const lauf = (jetzt: number) => {
      raf = 0;
      const dt = Math.min(64, zuletzt ? jetzt - zuletzt : 16), ziel = Math.max(p, soll());
      zuletzt = jetzt;
      p = ruhig ? 1 : Math.min(ziel, p + Math.min((ziel - p) * (1 - Math.exp(-dt / TRAEGE_MS)) + 0.0004, dt / DAUER_MS));
      zeige();
      if (p < ziel) raf = requestAnimationFrame(lauf); else zuletzt = 0;
    };
    const anstoss = () => { if (bild && p < 1 && !raf) raf = requestAnimationFrame(lauf); };

    const bauen = async () => {
      const r = { b: s.clientWidth, h: s.clientHeight };
      if (!r.b || !r.h || (bild && r.b === breite && r.h === hoehe)) return;
      breite = r.b; hoehe = r.h;
      const nr = ++bau;
      try {
        const { nachtbild } = await schmuckLaden("nachtflug-zeichner", () => import("./nachtflug/nachtflug-zeichner"));
        if (vorbei || nr !== bau) return;
        const neu = await nachtbild(b, l, r.b, r.h, plan);
        if (vorbei || nr !== bau || !neu) return;
        bild = neu;
        for (const [el, o] of [[von.current, neu.von], [nach.current, neu.nach]] as const) if (el) el.style.transform = `translate3d(${Math.round(o.x)}px, ${Math.round(o.y)}px, 0)`;
        s.setAttribute("data-karte", "1");
        zeige();
        anstoss();
      } catch { /* Ohne Karte bleiben Satz und Knöpfe auf ruhigem Nachtblau. */ }
    };

    const io = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      io.disconnect();
      void bauen();
      ro?.observe(s);
    }, { rootMargin: "1100px 0px" });
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { window.clearTimeout(wecker); wecker = window.setTimeout(() => void bauen(), bild ? 180 : 0); });
    io.observe(s);
    window.addEventListener("scroll", anstoss, { passive: true });
    return () => {
      vorbei = true;
      io.disconnect();
      ro?.disconnect();
      window.clearTimeout(wecker);
      window.removeEventListener("scroll", anstoss);
      if (raf) cancelAnimationFrame(raf);
      b.width = l.width = 0;
    };
  }, [plan]);

  return (
    <section className="bn">
      <div ref={buehne} className="bn-buehne">
        <div className="bn-karte" aria-hidden="true">
          <canvas ref={boden} />
          <canvas ref={luft} />
          <span ref={von} className="bn-ort von"><b>{plan.vonName}</b></span>
          <span ref={nach} className="bn-ort nach"><b>{plan.nachName}</b></span>
        </div>
        <div className="bn-text fg-rahmen">{children}</div>
      </div>
    </section>
  );
}
