// ═══════════════════════════════════════════════════════════════════════════
// EIN ANSPRECHPARTNER STATT ACHT ANLAUFSTELLEN — DIE FEINE FASSUNG (E-698 Teil 2, 01.01.2027)
//
// Was bleibt: die acht Stellen mit ihren Sätzen und Zeichen, der Schalter „Ohne / Mit“, die Nabe in der Mitte (SternZentrale.tsx, E-323).
// Was sich ändert: Die Linien waren zwei getrennte Zeichnungen, die ineinander blendeten; danach liefen ohne Ende Lichtpunkte darüber.
// Jetzt sind es acht echte Fäden. Ohne FIAON Global liegen sie verknotet zwischen Ihnen und acht Stellen. Mit FIAON Global greift eine Hand
// in den Knoten, die Spannung läuft nach außen, die Karten richten sich auf, und es bleibt still. Die Linien werden am fertigen Aufbau
// gemessen: Ein Bauplan für jede Breite, auch am Handy (dort laufen die acht Fäden als ein Strang an den Karten entlang).
// Zeigt man auf eine Stelle, tritt ihr Faden hervor: Auch er läuft durch dieselbe Hand.
// „Weniger Bewegung“ und Druck: sofort geordnet.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Begriff, mitBegriffen } from "@/components/site/global/Begriff";
import { Symbol, Zeichen } from "@/components/site/global/SternZentrale";
import { ruhigGewuenscht } from "@/components/site/global/bewegung";
import type { GlobalSternKnoten } from "@/i18n/global";
import { FiaonWortmarke } from "@/components/marke/FiaonWortmarke";
import { DAUER, baueFaden, fadenBei, griff, klemme, spannung, type Faden, type Punkt } from "./faeden";

/** „Gründungsdienst für die Gesellschaft“ ohne den Namen davor: Er steht schon groß auf der Karte, nur die Zeile darunter wechselt. */
const ohneName = (name: string, satz: string): string => {
  const i = satz.toLowerCase().indexOf(name.toLowerCase());
  return i < 0 ? satz : satz.slice(i + name.length).trim();
};
/** Platz → Stelle (links Gründung und Dokumente, rechts Steuern und Geld). */
const PLATZ = [0, 1, 3, 2, 4, 5, 6, 7];
/** So schief liegt die Karte ohne Ordnung: nach rechts, nach unten (px), gedreht (Grad). */
const SCHIEF = [[-14, 10, -3], [8, -12, 2], [-6, 14, 2.5], [12, 6, -2], [10, -8, 3], [-12, 12, -2.5], [6, 10, -3], [-10, -6, 2]] as const;
/** Immer dieselbe Unordnung, bei jedem Besuch. */
function wuerfel(saat: number) {
  let a = saat;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

interface Bau { faeden: Faden[]; quer: boolean }

/** Liest den fertigen Aufbau (ohne Verwandlungen) und legt die Fäden hinein. */
function bauen(feld: HTMLElement, sie: HTMLElement, nabe: HTMLElement, karten: readonly HTMLElement[]): Bau {
  const quer = getComputedStyle(feld).getPropertyValue("--hsf-quer").trim() === "1";
  const r = nabe.offsetWidth / 2, hx = nabe.offsetLeft + r, hy = nabe.offsetTop + r, sy = sie.offsetTop + sie.offsetHeight / 2;
  const faeden = karten.map((k, n) => {
    const links = quer && n < 4, j = n % 4, seite = links ? -1 : 1, z = wuerfel(41 + n * 7);
    const px = links ? k.offsetLeft + k.offsetWidth : k.offsetLeft, py = k.offsetTop + k.offsetHeight / 2;
    // Der Anschluss der schief liegenden Karte: Ecke, um ihre Mitte gedreht und verschoben.
    const [vx, vy, grad] = SCHIEF[n], m = quer ? 1 : 0.5, w = (grad * m * Math.PI) / 180, halb = ((links ? 1 : -1) * k.offsetWidth) / 2;
    const ende: Punkt = [k.offsetLeft + k.offsetWidth / 2 + halb * Math.cos(w) + vx * m, py + halb * Math.sin(w) + vy * (quer ? 1 : 0)];
    if (quer) {
      const platz = Math.abs(px - hx) - r, bus = hx + seite * (r + platz * (j === 0 || j === 3 ? 0.3 : 0.58)), strang = hx + seite * (14 - 4 * j), ab = hy + [-0.57, -0.19, 0.19, 0.57][j] * r;
      const lose: Punkt[] = [[hx, sy]], rx = (Math.abs(px - hx) + 30) * 0.9, ry = (hy - sy) * 0.82, dreh = z() > 0.5 ? 1 : -1;
      let th = -Math.PI / 2 + (z() - 0.5) * 1.6;
      for (let i = 0; i < 5; i++) { th += dreh * (1.5 + z() * 1.3); const q = 0.3 + 0.62 * z(); lose.push([hx + Math.cos(th) * rx * q, hy - 6 + Math.sin(th) * ry * q]); }
      lose.push([ende[0] - seite * (26 + z() * 30), ende[1] + (z() - 0.5) * 60], ende);
      return baueFaden(lose, [[strang, sy], [strang, ab], [bus, ab], [bus, py], [px, py]], 18, hy);
    }
    const strang = hx + 10.5 - 3 * n, lose: Punkt[] = [[hx, sy]], schritte = 3 + Math.round(n * 1.1);
    for (let i = 1; i <= schritte; i++) { const q = i / (schritte + 1); lose.push([hx + (i % 2 ? 1 : -1) * (6 + z() * 17) * seite, sy + (py - sy) * q + (z() - 0.5) * 58]); }
    lose.push([ende[0] - 18, ende[1] - 14 + z() * 28], ende);
    return baueFaden(lose, [[strang, sy], [strang, py], [px, py]], 9, hy);
  });
  return { faeden, quer };
}

export default function SternFaeden(p: {
  knoten: GlobalSternKnoten[]; ohne: string[]; schalter: [string, string]; mitte: string; sie: string; legende: [string, string]; label: string;
  inklusive: readonly string[]; begriffe: { wort: string; erklaerung: string }[];
}) {
  const feld = useRef<HTMLDivElement>(null), sie = useRef<HTMLDivElement>(null), nabe = useRef<HTMLDivElement>(null), name = useRef<HTMLElement>(null);
  const karten = useRef<HTMLLIElement[]>([]), linien = useRef<SVGPathElement[]>([]), punkte = useRef<SVGCircleElement[]>([]);
  const bau = useRef<Bau | null>(null), uhr = useRef({ t: DAUER, ziel: DAUER, id: 0, letzt: 0, warte: 0 });
  const [mit, setMit] = useState(true);

  /** Der ganze Zustand ist eine Rechnung aus der Zeit: 0 = verknotet, DAUER = geordnet. */
  const zeige = useCallback((t: number) => {
    const b = bau.current;
    if (!b) return;
    const fertig = t >= DAUER;
    b.faeden.forEach((f, n) => {
      const l = linien.current[n], k = karten.current[n], pt = punkte.current[n];
      if (!l || !k || !pt) return;
      const weit = Math.max(f.nabe, 1 - f.nabe) || 1, e = spannung(t, n, (1 - f.nabe) / weit), farbe = klemme((spannung(t, n, 0.5) - 0.3) / 0.45);
      l.setAttribute("d", fadenBei(f, t, n));
      l.setAttribute("stroke", `rgb(${Math.round(138 - 109 * farbe)} ${Math.round(150 - 72 * farbe)} ${Math.round(172 + 44 * farbe)})`);
      pt.style.opacity = fertig ? "" : klemme((e - 0.9) * 10).toFixed(2);
      const [vx, vy, grad] = SCHIEF[n], m = (1 - e) * (b.quer ? 1 : 0.5);
      k.style.transform = e >= 1 ? "" : `translate(${(vx * m).toFixed(2)}px, ${(b.quer ? vy * m : 0).toFixed(2)}px) rotate(${(grad * m).toFixed(3)}deg)`;
      k.toggleAttribute("data-mit", e > 0.5);
      k.toggleAttribute("data-fertig", e > 0.96);
    });
    const g = griff(t);
    if (nabe.current) { nabe.current.style.opacity = g >= 1 ? "" : g.toFixed(3); nabe.current.style.transform = g >= 1 ? "" : `scale(${(0.92 + 0.08 * g).toFixed(3)})`; }
    // Der Name kommt, wenn der Knoten vor ihm weg ist.
    const w = klemme((t - 0.38) / 0.18);
    if (name.current) name.current.style.opacity = w >= 1 ? "" : w.toFixed(3);
  }, []);

  const gehe = useCallback((ziel: number, sofort = false) => {
    const u = uhr.current;
    window.clearTimeout(u.warte); u.warte = 0;
    u.ziel = ziel;
    if (sofort || ruhigGewuenscht()) { cancelAnimationFrame(u.id); u.id = 0; u.t = ziel; zeige(ziel); return; }
    if (u.id) return;
    u.letzt = performance.now();
    const bild = (jetzt: number) => {
      const dt = Math.min(0.05, Math.max(0, (jetzt - u.letzt) / 1000));
      u.letzt = jetzt;
      u.t = u.ziel > u.t ? Math.min(u.ziel, u.t + dt) : Math.max(u.ziel, u.t - (dt * DAUER) / 0.56);
      zeige(u.t);
      u.id = u.t === u.ziel ? 0 : requestAnimationFrame(bild);
    };
    u.id = requestAnimationFrame(bild);
  }, [zeige]);

  useLayoutEffect(() => {
    const f = feld.current, u = uhr.current;
    if (!f || !sie.current || !nabe.current) return;
    const messen = () => {
      if (!f.offsetWidth) return;
      bau.current = bauen(f, sie.current!, nabe.current!, karten.current);
      f.querySelector("svg")?.setAttribute("viewBox", `0 0 ${f.offsetWidth} ${f.offsetHeight}`);
      karten.current.forEach((k, n) => {
        const links = bau.current!.quer && n < 4, c = punkte.current[n];
        c?.setAttribute("cx", String(links ? k.offsetLeft + k.offsetWidth + 3.6 : k.offsetLeft - 3.6)); c?.setAttribute("cy", String(k.offsetTop + k.offsetHeight / 2));
      });
      zeige(u.t);
    };
    messen();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(messen);
    ro?.observe(f);
    const druck = () => flushSync(() => { setMit(true); gehe(DAUER, true); });
    window.addEventListener("beforeprint", druck);
    // Außer Sicht geladen: verknotet. Steht die Grafik fast ganz im Bild, wird EINMAL gezogen; bis dahin sieht man die Unordnung.
    let io: IntersectionObserver | null = null;
    const r = f.getBoundingClientRect();
    if (!ruhigGewuenscht() && typeof IntersectionObserver !== "undefined" && (r.top >= window.innerHeight * 0.9 || r.bottom <= 0)) {
      setMit(false); gehe(0, true);
      // Am Telefon steht die Nabe oben, die Karten stehen darunter: Dort wird früher gezogen, sonst ist sie schon hinausgerollt.
      const quer = () => bau.current?.quer !== false;
      const genug = () => Math.min(quer() ? 0.82 : 0.4, (0.72 * window.innerHeight) / Math.max(1, f.offsetHeight));
      io = new IntersectionObserver((alle) => {
        const e = alle[alle.length - 1];
        // Oben hinausgerollt, bevor gezogen wurde: Wer zurückkommt, findet die Ordnung vor.
        if (!e.isIntersecting && e.boundingClientRect.bottom <= 0) { io?.disconnect(); setMit(true); gehe(DAUER, true); return; }
        if (e.intersectionRatio + 0.005 < genug()) { window.clearTimeout(u.warte); u.warte = 0; }
        else if (!u.warte) u.warte = window.setTimeout(() => { io?.disconnect(); setMit(true); gehe(DAUER); }, 320);
      }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
      io.observe(f);
    }
    return () => { io?.disconnect(); ro?.disconnect(); window.clearTimeout(u.warte); cancelAnimationFrame(u.id); u.id = 0; window.removeEventListener("beforeprint", druck); };
  }, [gehe, zeige]);

  const waehle = (wert: boolean) => { setMit(wert); gehe(wert ? DAUER : 0); };
  const zeigeFaden = (n: number | null) => {
    const f = feld.current;
    if (!f) return;
    f.toggleAttribute("data-zeigt", n !== null && uhr.current.t >= DAUER);
    linien.current.forEach((l, i) => l?.toggleAttribute("data-an", i === n));
  };
  /** Steht hier nur dasselbe wie in der Zeile darunter („Antrag vorbereitet“), bleibt der Name ohne Erklär-Fenster. */
  const erklaerung = (k: GlobalSternKnoten) => [
    p.begriffe.find((b) => b.wort.toLowerCase() === k.name.toLowerCase())?.erklaerung,
    k.status === "fest" && k.inkl !== undefined ? p.inklusive[k.inkl] : p.legende[1],
  ].filter(Boolean).join(" ");

  return (
    <div className="hsf">
      <div className="fg-stern-schalter" role="group" aria-label={p.label}>
        <button type="button" aria-pressed={!mit} onClick={() => waehle(false)}>{p.schalter[0]}</button>
        <button type="button" aria-pressed={mit} onClick={() => waehle(true)}>{p.schalter[1]}</button>
      </div>
      <div className="hsf-feld" ref={feld} role="group" aria-label={p.label}>
        <svg className="hsf-faeden" aria-hidden="true" focusable="false">
          {PLATZ.map((i, n) => <path key={i} ref={(e) => { if (e) linien.current[n] = e; }} />)}
          {PLATZ.map((i, n) => <circle key={i} r="3" ref={(e) => { if (e) punkte.current[n] = e; }} />)}
        </svg>
        <div className="hsf-sie" ref={sie}><i aria-hidden="true" />{p.sie}</div>
        <div className="hsf-nabe" ref={nabe} aria-hidden="true"><FiaonWortmarke dekorativ hoehe={null} /></div>
        <b className="hsf-name" ref={name}>{p.mitte}</b>
        <ul className="hsf-liste" onFocusCapture={() => { if (!mit) waehle(true); }}>
          {PLATZ.map((i, n) => {
            const k = p.knoten[i], mehr = erklaerung(k);
            return (
              <li key={k.name} className="hsf-karte" data-mit="" data-fertig="" ref={(e) => { if (e) karten.current[n] = e; }} onMouseEnter={() => zeigeFaden(n)} onMouseLeave={() => zeigeFaden(null)}>
                <span className="hsf-symbol">{i === 2 ? <svg className="sn-symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8.5L18 6.5V21H6zM14.5 3v3.5H18M9 10h6M9 13h6M9 17.5h2.5" /></svg> : <Symbol i={i} />}</span>
                <span className="hsf-text">
                  <b>{mehr === p.legende[1] ? k.name : <Begriff wort={k.name} erklaerung={mehr} />}</b>
                  <span className="hsf-zeile"><small className="hsf-mit" aria-hidden={!mit}>{k.umfang ? mitBegriffen(k.umfang, p.begriffe) : p.legende[1]}</small><small className="hsf-ohne" aria-hidden={mit}>{ohneName(k.name, p.ohne[i])}</small></span>
                </span>
                <span className="hsf-zeichen"><Zeichen status={k.status} /></span>
              </li>
            );
          })}
        </ul>
      </div>
      <ul className="fg-stern-legende hsf-legende">
        <li><Zeichen status="fest" />{p.legende[0]}</li>
        <li><Zeichen status="antrag" />{p.legende[1]}</li>
      </ul>
    </div>
  );
}
