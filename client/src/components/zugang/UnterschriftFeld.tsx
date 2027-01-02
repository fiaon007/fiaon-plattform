// ═══════════════════════════════════════════════════════════════════════════
// DAS FELD FÜR DIE UNTERSCHRIFT (E-699, 02.01.2027)
//
// Für /app/unterschrift/:token und /mitarbeiter/abschluss/:token, im Rahmen „Eingang“. Finger, Stift oder Maus.
// Die Linie läuft wie Tinte: schnell gezogen wird sie dünn, langsam gezogen breiter; beim Stift zählt der Druck.
//
// Gemerkt werden die Striche, nicht das Bild. Deshalb bleibt die Unterschrift beim Drehen des Telefons erhalten, und das PNG für den
// Server ist immer scharf (doppelt so fein) und auf die Unterschrift zugeschnitten. Format wie bisher: data:image/png;base64, ohne Grund.
// `SpurDerUnterschrift` zeichnet dieselben Striche nach dem Absenden noch einmal nach.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import "@/styles/unterschrift.css";

type Punkt = { x: number; y: number; b: number };
type Strich = Punkt[];
/** Was die Seite in die Hand bekommt: das Bild für den Server und die Striche für die Bestätigung. */
export interface Spur { striche: Strich[]; png: () => string | null }

const TINTE = "#0f172a", HOECHSTENS = 400 * 1024, RAND = 12, KLEINST = { b: 160, h: 60 }, GRUNDLINIE = 46;

/** Größe eines data:-PNG in Bytes, ohne den Server zu fragen. */
const bytes = (url: string) => { const b64 = url.split(",")[1] ?? ""; return Math.floor((b64.length * 3) / 4); };
const ruhig = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function stift(c: HTMLCanvasElement, breite: number, hoehe: number, fein: number): CanvasRenderingContext2D | null {
  c.width = Math.max(1, Math.round(breite * fein)); c.height = Math.max(1, Math.round(hoehe * fein));
  const x = c.getContext("2d"); if (!x) return null;
  x.setTransform(fein, 0, 0, fein, 0, 0); x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = TINTE; x.fillStyle = TINTE;
  return x;
}
/** Das Stück bis Punkt i: eine Kurve von Mitte zu Mitte, der Punkt dazwischen zieht sie. Am Ende eines Strichs bis ganz an den Punkt. */
function stueck(x: CanvasRenderingContext2D, s: Strich, i: number, ende: boolean) {
  const z = s[i], m = s[i - 1], a = s[i - 2] ?? m;
  if (!m) { x.beginPath(); x.arc(z.x, z.y, z.b * .6, 0, Math.PI * 2); x.fill(); return; }
  x.lineWidth = m.b; x.beginPath(); x.moveTo((a.x + m.x) / 2, (a.y + m.y) / 2); x.quadraticCurveTo(m.x, m.y, (m.x + z.x) / 2, (m.y + z.y) / 2); x.stroke();
  if (ende) { x.lineWidth = z.b; x.beginPath(); x.moveTo((m.x + z.x) / 2, (m.y + z.y) / 2); x.lineTo(z.x, z.y); x.stroke(); }
}
const ganz = (x: CanvasRenderingContext2D, striche: Strich[]) => { for (const s of striche) s.forEach((_, i) => stueck(x, s, i, i === s.length - 1)); };

/** Der Kasten um alle Striche, nie kleiner als eine kleine Unterschrift. */
function kasten(striche: Strich[]) {
  let l = Infinity, o = Infinity, r = -Infinity, u = -Infinity;
  for (const s of striche) for (const p of s) { l = Math.min(l, p.x); r = Math.max(r, p.x); o = Math.min(o, p.y); u = Math.max(u, p.y); }
  const b = Math.max(KLEINST.b, r - l + 2 * RAND), h = Math.max(KLEINST.h, u - o + 2 * RAND);
  return { x: (l + r - b) / 2, y: (o + u - h) / 2, b, h };
}
const versetzt = (striche: Strich[], k: { x: number; y: number }) => striche.map((s) => s.map((p) => ({ ...p, x: p.x - k.x, y: p.y - k.y })));

function alsPng(striche: Strich[]): string | null {
  if (!striche.length) return null;
  const k = kasten(striche), c = document.createElement("canvas"), da = versetzt(striche, k);
  for (let fein = 2; fein >= .5; fein /= 2) {
    const x = stift(c, k.b, k.h, fein); if (!x) return null;
    ganz(x, da);
    const url = c.toDataURL("image/png");
    if (bytes(url) <= HOECHSTENS) return url;
  }
  return null;
}

export default function UnterschriftFeld({ name, hinweis, leer, gesetzt, loeschen = "Löschen", gesperrt = false, neuAb = 0, onAenderung }: {
  /** Was über dem Feld steht. */
  name: string;
  /** Was auf der Linie steht, solange das Feld leer ist. */
  hinweis: string;
  /** Die Zeile darunter, leer und gesetzt. */
  leer: string; gesetzt: string; loeschen?: string;
  gesperrt?: boolean;
  /** Zählt die Seite hoch, beginnt das Feld von vorn. */
  neuAb?: number;
  onAenderung: (spur: Spur | null) => void;
}) {
  const leinwand = useRef<HTMLCanvasElement>(null);
  const striche = useRef<Strich[]>([]);
  const mass = useRef({ b: 0, h: 0 });
  const hand = useRef<{ zeiger: number; links: number; oben: number; zeit: number } | null>(null);
  const [da, setDa] = useState(false);
  const [aktiv, setAktiv] = useState(false);

  const neuZeichnen = () => {
    const c = leinwand.current; if (!c || !mass.current.b) return;
    const x = stift(c, mass.current.b, mass.current.h, Math.min(3, window.devicePixelRatio || 1)); if (x) ganz(x, striche.current);
  };
  const melden = () => onAenderung(striche.current.length ? { striche: striche.current.map((s) => s.slice()), png: () => alsPng(striche.current) } : null);
  const leeren = () => { striche.current = []; hand.current = null; setDa(false); setAktiv(false); neuZeichnen(); onAenderung(null); };

  // Dreht jemand das Telefon, rückt die Unterschrift mit. Die Tastatur ändert nur die Höhe des Fensters, das Feld bleibt, wie es ist.
  useEffect(() => {
    const c = leinwand.current; if (!c) return;
    const messen = () => {
      const r = c.getBoundingClientRect(), alt = mass.current;
      if (!r.width || (Math.abs(r.width - alt.b) < 1 && Math.abs(r.height - alt.h) < 1)) return;
      if (alt.b && striche.current.length) {
        // Die Mitte wandert mit. Kleiner wird die Unterschrift nur, wenn sie sonst nicht mehr ins Feld passt; so ist sie nach dem Zurückdrehen dieselbe.
        const xe = striche.current.flatMap((s) => s.map((p) => p.x)), l = xe.reduce((m, x) => Math.min(m, x), Infinity), weite = Math.max(1, xe.reduce((m, x) => Math.max(m, x), -Infinity) - l);
        const luft = 6, f = Math.min(1, (r.width - 2 * luft) / weite), linie = alt.h - GRUNDLINIE;
        const links = Math.min(Math.max(luft, l + weite / 2 + (r.width - alt.b) / 2 - weite * f / 2), r.width - luft - weite * f);
        striche.current = striche.current.map((s) => s.map((p) => ({ x: (p.x - l) * f + links, y: linie + (p.y - linie) * f, b: p.b * Math.max(.7, f) })));
      }
      mass.current = { b: r.width, h: r.height }; neuZeichnen();
    };
    messen();
    if (typeof ResizeObserver === "undefined") { window.addEventListener("resize", messen); return () => window.removeEventListener("resize", messen); }
    let bild = 0; const w = new ResizeObserver(() => { cancelAnimationFrame(bild); bild = requestAnimationFrame(messen); });
    w.observe(c);
    return () => { cancelAnimationFrame(bild); w.disconnect(); };
  }, []);
  useEffect(() => { if (neuAb > 0) leeren(); }, [neuAb]);

  const ort = (e: PointerEvent, h: { links: number; oben: number }) => ({ x: e.clientX - h.links, y: e.clientY - h.oben });
  const runter = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gesperrt || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* der Zeiger ist schon weg */ }
    const r = e.currentTarget.getBoundingClientRect(); hand.current = { zeiger: e.pointerId, links: r.left, oben: r.top, zeit: e.nativeEvent.timeStamp };
    const s: Strich = [{ ...ort(e.nativeEvent, hand.current), b: 2.6 }]; striche.current.push(s); setDa(true); setAktiv(true);
    // Ein Tipp ohne Bewegung hinterlässt einen Punkt, sonst wirkt das Feld tot.
    const x = e.currentTarget.getContext("2d"); if (x) stueck(x, s, 0, false);
  };
  const ziehen = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const h = hand.current; if (!h || h.zeiger !== e.pointerId) return;
    e.preventDefault();
    const x = e.currentTarget.getContext("2d"), s = striche.current[striche.current.length - 1]; if (!x || !s) return;
    const roh = e.nativeEvent, alle = typeof roh.getCoalescedEvents === "function" ? roh.getCoalescedEvents() : [];
    for (const q of alle.length ? alle : [roh]) {
      const p = ort(q, h), v = s[s.length - 1], weg = Math.hypot(p.x - v.x, p.y - v.y); if (weg < .8) continue;
      const soll = q.pointerType === "pen" && q.pressure > 0 ? 1.1 + q.pressure * 3.4 : 3.3 - Math.min(1.6, (weg / Math.max(4, q.timeStamp - h.zeit)) * .8);
      h.zeit = q.timeStamp; s.push({ ...p, b: v.b + (soll - v.b) * .3 }); stueck(x, s, s.length - 1, false);
    }
  };
  const hoch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const h = hand.current; if (!h || h.zeiger !== e.pointerId) return;
    hand.current = null; setAktiv(false);
    const x = e.currentTarget.getContext("2d"), s = striche.current[striche.current.length - 1]; if (x && s && s.length > 1) stueck(x, s, s.length - 1, true);
    melden();
  };

  return (
    <div className="unr-feld">
      <span id="unr-name">{name}</span>
      <div className="unr-flaeche" data-aktiv={aktiv || undefined} data-da={da || undefined}>
        <canvas ref={leinwand} role="img" aria-labelledby="unr-name" aria-describedby="unr-stand" onPointerDown={runter} onPointerMove={ziehen} onPointerUp={hoch} onPointerCancel={hoch} onContextMenu={(e) => e.preventDefault()} />
        <i className="unr-linie" aria-hidden="true" />
        <span className="unr-hinweis" aria-hidden="true">{hinweis}</span>
      </div>
      <div className="unr-zeile">
        <span id="unr-stand" role="status">{da ? gesetzt : leer}</span>
        <button type="button" className="ein-text" onClick={leeren} disabled={!da || gesperrt}>{loeschen}</button>
      </div>
    </div>
  );
}

/** Nach dem Absenden: dieselbe Unterschrift zieht sich noch einmal über die Linie, darunter Name und Zeit. */
export function SpurDerUnterschrift({ spur, name, wann }: { spur: Spur; name: string; wann?: string }) {
  const leinwand = useRef<HTMLCanvasElement>(null);
  const k = kasten(spur.striche);
  useEffect(() => {
    const c = leinwand.current; if (!c) return;
    const x = stift(c, k.b, k.h, Math.min(3, window.devicePixelRatio || 1)); if (!x) return;
    const da = versetzt(spur.striche, k), zahl = da.reduce((n, s) => n + s.length, 0);
    if (ruhig() || zahl < 3) { ganz(x, da); return; }
    const dauer = Math.min(1600, 500 + zahl * 9); let bis = 0, anfang = 0, bild = 0;
    const weiter = (t: number) => {
      anfang ||= t; const teil = Math.min(1, (t - anfang) / dauer), soll = Math.round(zahl * (1 - (1 - teil) ** 2));
      let n = 0; for (const s of da) for (let i = 0; i < s.length; i++, n++) if (n >= bis && n < soll) stueck(x, s, i, i === s.length - 1);
      bis = soll; if (teil < 1) bild = requestAnimationFrame(weiter);
    };
    const warten = setTimeout(() => { bild = requestAnimationFrame(weiter); }, 450);
    return () => { clearTimeout(warten); cancelAnimationFrame(bild); };
  }, [spur]);
  return (
    <figure className="unr-spur">
      <canvas ref={leinwand} role="img" aria-label={`Unterschrift von ${name}`} style={{ aspectRatio: `${Math.round(k.b)} / ${Math.round(k.h)}`, width: Math.round(Math.min(320, k.b)) }} />
      <figcaption><span>{name}</span>{wann && <span>{wann}</span>}</figcaption>
    </figure>
  );
}
