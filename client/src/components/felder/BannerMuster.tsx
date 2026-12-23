// DIE ZEICHNUNGEN AUF DEN GLAS-BLÄTTERN DES BANNERS „DIE MAPPE“ (E-635).
// Je Leistung ein Ergebnis als feine Strichzeichnung: Urkunde, Ampel, Kurve, Plan … Ohne Namen und ohne Zahlen,
// darum nichts Erfundenes, das wie echt aussähe. Farben und Strichstärken: styles/felder-banner.css (.lm-zeichnung).
import type { ReactNode } from "react";

/** Eine feste „Zufallszahl“ zwischen 0 und 1: gleiche Eingabe, gleiches Bild (auch auf dem Server). */
const z = (s: number, i: number) => { const x = Math.sin(s * 91.7 + i * 47.3) * 43758.5453; return x - Math.floor(x); };
const r1 = (n: number) => Math.round(n * 10) / 10;

type Zeichner = (s: number) => ReactNode;
const urkunde: Zeichner = () => (<>
  <rect className="b" x="14" y="8" width="62" height="4" rx="2" /><rect className="l" x="226" y="8" width="80" height="4" rx="2" />
  <rect className="s" x="14" y="26" width="158" height="7" rx="3.5" /><line className="h" x1="14" y1="48" x2="306" y2="48" />
  {[264, 238, 272, 176].map((w, i) => <rect className="l" key={i} x="14" y={62 + i * 14} width={w} height="4" rx="2" />)}
  <path className="zs" pathLength={1} d="M16 136 q9 -16 18 -2 t16 -3 t15 2 t18 -6" />
  <circle className="zb" pathLength={1} cx="272" cy="124" r="19" /><circle className="zl" cx="272" cy="124" r="12.5" /><path className="zb" pathLength={1} d="M265 124 l5 5 l9 -10" />
</>);
const siegel: Zeichner = () => (<>
  <circle className="zl" cx="84" cy="76" r="56" /><circle className="zb" pathLength={1} cx="84" cy="76" r="44" /><circle className="zl" cx="84" cy="76" r="30" />
  <path className="zs" pathLength={1} d="M70 92 V60 h14 a9 9 0 0 1 0 18 h-14 m14 0 l12 14" />
  <rect className="b" x="176" y="34" width="54" height="4" rx="2" />
  {[124, 108, 130, 82].map((w, i) => <rect className="l" key={i} x="176" y={54 + i * 15} width={w} height="4" rx="2" />)}
  <rect className="s" x="176" y="118" width="96" height="6" rx="3" />
</>);
const balken: Zeichner = (s) => { const hoch = Math.floor(z(s, 9) * 6); return (<>
  <line className="h" x1="14" y1="132" x2="306" y2="132" />
  {Array.from({ length: 6 }, (_, i) => { const h = 34 + z(s, i) * 78; return <rect key={i} className={i === hoch ? "fb" : "fl"} x={26 + i * 47} y={r1(132 - h)} width="28" height={r1(h)} rx="5" />; })}
  <path className="zs" pathLength={1} d={`M40 ${r1(98 - z(s, 20) * 20)} L87 ${r1(86 - z(s, 21) * 24)} L134 ${r1(70 - z(s, 22) * 20)} L181 ${r1(62 - z(s, 23) * 20)} L228 ${r1(46 - z(s, 24) * 16)} L275 ${r1(30 - z(s, 25) * 12)}`} />
</>); };
const AMPEL = ["g", "g", "a", "g", "r", "g", "a"] as const;
const ampel: Zeichner = (s) => (<>
  {Array.from({ length: 5 }, (_, i) => { const f = AMPEL[(i + s * 2) % AMPEL.length]; return (
    <g key={i}><circle className={`p-${f}`} cx="22" cy={20 + i * 27} r="5.5" /><rect className="l" x="42" y={18 + i * 27} width={r1(120 + z(s, i) * 96)} height="4" rx="2" /><rect className={f === "g" ? "l" : "s"} x="266" y={18 + i * 27} width="40" height="4" rx="2" />{i < 4 && <line className="h" x1="14" y1={33.5 + i * 27} x2="306" y2={33.5 + i * 27} />}</g>); })}
</>);
const karte: Zeichner = (s) => { const p = s === 1 ? [[34, 104], [118, 46], [206, 92], [288, 38]] : [[40, 52], [128, 108], [214, 44], [284, 100]]; return (<>
  <path className="zl" d="M6 76 q154 -58 308 0" /><path className="zl" d="M6 104 q154 -44 308 0" /><path className="zl" d="M6 48 q154 -60 308 0" />
  {p.slice(1).map(([x, y], i) => { const [a, b] = p[i]; return <path key={i} className="zb" pathLength={1} d={`M${a} ${b} Q${(a + x) / 2} ${Math.min(b, y) - 44} ${x} ${y}`} />; })}
  {p.map(([x, y], i) => <g key={i}><circle className="ring" cx={x} cy={y} r="8" /><circle className="fb" cx={x} cy={y} r="3.2" /></g>)}
</>); };
const plan: Zeichner = (s) => { const hoch = Math.floor(z(s, 9) * 5); return (<>
  {Array.from({ length: 6 }, (_, i) => <line key={i} className="h" x1={20 + i * 56} y1="8" x2={20 + i * 56} y2="142" />)}
  {Array.from({ length: 5 }, (_, i) => { const x = 20 + i * 44 + z(s, i) * 26, w = 70 + z(s, i + 5) * 70; return <rect key={i} className={i === hoch ? "fb" : "fl"} x={r1(x)} y={18 + i * 25} width={r1(Math.min(w, 300 - x))} height="13" rx="6.5" />; })}
  <line className="zb" pathLength={1} x1={r1(132 + z(s, 30) * 60)} y1="6" x2={r1(132 + z(s, 30) * 60)} y2="144" />
</>); };
const haken: Zeichner = (s) => (<>
  {Array.from({ length: 5 }, (_, i) => { const offen = i === 3 + (s % 2); return (
    <g key={i}>{offen ? <circle className="zl" cx="24" cy={20 + i * 27} r="8" /> : <><circle className="fl" cx="24" cy={20 + i * 27} r="8.5" /><path className="zb" pathLength={1} d={`M19.5 ${20 + i * 27} l3.4 3.6 l6 -7`} /></>}
      <rect className={offen ? "l" : "s"} x="46" y={18 + i * 27} width={r1(110 + z(s, i) * 130)} height="4" rx="2" />{i < 4 && <line className="h" x1="14" y1={33.5 + i * 27} x2="306" y2={33.5 + i * 27} />}</g>); })}
</>);
const kurve: Zeichner = (s) => {
  const pkt = Array.from({ length: 8 }, (_, i) => [20 + i * 40, r1(118 - i * 11 - z(s, i) * 22 + (s === 4 && i < 3 ? 14 : 0))]);
  const linie = pkt.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" "); const [ex, ey] = pkt[7];
  return (<>
    {[40, 76, 112].map((y) => <line key={y} className="h" x1="14" y1={y} x2="306" y2={y} />)}<line className="zl" x1="14" y1="134" x2="306" y2="134" />
    <path className="fl" d={`${linie} L300 134 L20 134 Z`} />
    {(s === 3 || s === 2) && <path className="zd" d={pkt.map(([x, y], i) => `${i ? "L" : "M"}${x} ${r1(y + 16 + z(s, i + 10) * 16)}`).join(" ")} />}
    <path className="zb" pathLength={1} d={linie} /><circle className="ring" cx={ex} cy={ey} r="8" /><circle className="fb" cx={ex} cy={ey} r="3.4" />
  </>);
};
const folien: Zeichner = (s) => { const hoch = 1 + Math.floor(z(s, 3) * 6); return (<>
  {Array.from({ length: 8 }, (_, i) => { const x = 14 + (i % 4) * 75, y = 10 + Math.floor(i / 4) * 68; return (
    <g key={i}><rect className={i === hoch ? "rb" : "rl"} x={x} y={y} width="66" height="56" rx="7" /><rect className={i === hoch ? "b" : "s"} x={x + 9} y={y + 11} width={r1(22 + z(s, i) * 22)} height="4" rx="2" /><rect className="l" x={x + 9} y={y + 23} width="46" height="3" rx="1.5" /><rect className="l" x={x + 9} y={y + 32} width={r1(24 + z(s, i + 8) * 22)} height="3" rx="1.5" /></g>); })}
</>); };
const kalender: Zeichner = (s) => { const frist = [1, 5, 10].map((n) => (n + s) % 12); return (<>
  {Array.from({ length: 12 }, (_, i) => { const x = 14 + (i % 6) * 49.6, y = 12 + Math.floor(i / 6) * 66; const f = frist.includes(i); return (
    <g key={i}><rect className={f ? "rb" : "rl"} x={r1(x)} y={y} width="43" height="56" rx="7" /><rect className="l" x={r1(x + 8)} y={y + 10} width="18" height="3" rx="1.5" />{f ? <circle className="fb" cx={r1(x + 21.5)} cy={y + 36} r="5" /> : <circle className="pl" cx={r1(x + 21.5)} cy={y + 36} r="2.2" />}</g>); })}
</>); };
const netz: Zeichner = (s) => {
  const ecke = (i: number, r: number) => [r1(160 + Math.cos((i / 8) * 2 * Math.PI - Math.PI / 2) * r), r1(75 + Math.sin((i / 8) * 2 * Math.PI - Math.PI / 2) * r)];
  const ring = (r: number) => Array.from({ length: 8 }, (_, i) => ecke(i, r).join(",")).join(" "); const wert = Array.from({ length: 8 }, (_, i) => ecke(i, 30 + z(s, i) * 36));
  return (<>
    <polygon className="zl" points={ring(68)} /><polygon className="zl" points={ring(45)} /><polygon className="zl" points={ring(22)} />
    {Array.from({ length: 8 }, (_, i) => { const [x, y] = ecke(i, 68); return <line key={i} className="h" x1="160" y1="75" x2={x} y2={y} />; })}
    <polygon className="fl" points={wert.map((p) => p.join(",")).join(" ")} /><polygon className="zb" pathLength={1} points={wert.map((p) => p.join(",")).join(" ")} />
    {wert.map(([x, y], i) => <circle key={i} className="fb" cx={x} cy={y} r="2.8" />)}
  </>);
};
const spanne: Zeichner = (s) => (<>
  {Array.from({ length: 6 }, (_, i) => <g key={i}><rect className="l" x={r1(30 + z(s, i) * 200)} y={14 + i * 12} width={r1(34 + z(s, i + 6) * 40)} height="4" rx="2" /></g>)}
  <line className="zl" x1="14" y1="112" x2="306" y2="112" />{Array.from({ length: 9 }, (_, i) => <line key={i} className="zl" x1={20 + i * 35} y1="108" x2={20 + i * 35} y2="116" />)}
  <rect className="fl" x="104" y="98" width="118" height="28" rx="14" /><path className="zb" pathLength={1} d="M104 112 H222" />
  <circle className="ring" cx="104" cy="112" r="9" /><circle className="fb" cx="104" cy="112" r="3.6" /><circle className="ring" cx="222" cy="112" r="9" /><circle className="fb" cx="222" cy="112" r="3.6" />
</>);
const fenster: Zeichner = () => (<>
  <rect className="rl" x="14" y="8" width="250" height="134" rx="10" /><line className="h" x1="14" y1="30" x2="264" y2="30" />{[26, 38, 50].map((x) => <circle key={x} className="pl" cx={x} cy="19" r="2.6" />)}
  <rect className="s" x="32" y="48" width="118" height="7" rx="3.5" /><rect className="l" x="32" y="66" width="168" height="4" rx="2" /><rect className="l" x="32" y="78" width="132" height="4" rx="2" />
  <rect className="fb" x="32" y="98" width="76" height="22" rx="11" /><rect className="rl" x="120" y="98" width="76" height="22" rx="11" />
  <rect className="rb weiss" x="236" y="46" width="62" height="100" rx="11" /><rect className="l" x="248" y="62" width="38" height="4" rx="2" /><rect className="l" x="248" y="74" width="28" height="4" rx="2" /><circle className="fb" cx="267" cy="118" r="11" />
  <path className="zw" d="M262.5 118 q0 -5 3 -5.5 l1.6 3 l-1.4 1.6 q.8 2.6 3.2 3.6 l1.6 -1.4 l3 1.6 q-.6 3 -5.4 3 q-5.6 -1 -5.6 -5.9" />
</>);

const ART = { urkunde, siegel, balken, ampel, karte, plan, haken, kurve, folien, kalender, netz, spanne, fenster } as const;
/** Welche Zeichnung zu welcher Leistung gehört: [Art, Variante]. Nachbarn im Stapel unterscheiden sich. */
export const MUSTER: Record<string, [keyof typeof ART, number]> = {
  "us-firmengruendung": ["urkunde", 1], "firmenkarten-kapital": ["balken", 1], "us-gesellschaft-uebernehmen": ["ampel", 1], "gesellschaften-international": ["karte", 1], "us-marke": ["siegel", 1],
  "fahrplan-usa": ["plan", 1], "markteintritt-deutschland-schweiz": ["karte", 2], "mitarbeiter-usa": ["haken", 1], "businessplan-e2-visum": ["kurve", 1], "firmenfinanzierung": ["kurve", 2],
  "investorenunterlagen": ["folien", 1], "foerdermittel": ["ampel", 2], "zahlungsverkehr": ["kurve", 3], "us-pflichten": ["kalender", 1], "geschaeftspartner-pruefen": ["ampel", 3],
  "standortbestimmung": ["netz", 1], "strategie-mandat": ["plan", 2], "finanzleitung-auf-zeit": ["kurve", 4], "kosten-check": ["balken", 2], "nachfolge": ["spanne", 1],
  "firmenkauf": ["haken", 2], "ki-im-unternehmen": ["balken", 3], "website-us-nummer": ["fenster", 1],
};
export function Muster({ slug }: { slug: string }) {
  const [art, s] = MUSTER[slug] ?? ["urkunde", 1];
  return <svg className="lm-zeichnung" viewBox="0 0 320 150" aria-hidden="true" focusable="false">{ART[art](s)}</svg>;
}
