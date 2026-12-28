// Rechtsformen im Vergleich: Punkte je Vorhaben, Land, Teamgröße und zwei Anforderungen. Gesetzliche Werte siehe Quellen der Seite.
import { useState, type CSSProperties } from "react";
import { Haken, Regler, Wahl } from "./teile";
import "../markteintritt-deutschland-schweiz.css";

type Land = "de" | "ch"; type Vor = "test" | "online" | "team" | "gross"; type Form = "vertretung" | "zweig" | "gmbh" | "ag";
const NAME: Record<Land, Record<Form, string>> = { de: { vertretung: "Commercial agency", zweig: "Branch", gmbh: "GmbH", ag: "" }, ch: { vertretung: "Commercial agency", zweig: "Branch", gmbh: "Swiss GmbH", ag: "Swiss AG" } };
const KAPITAL: Record<Land, Record<Form, string>> = { de: { vertretung: "none", zweig: "none", gmbh: "€25,000, half of it for registration", ag: "" }, ch: { vertretung: "none", zweig: "none", gmbh: "CHF 20,000, paid in full", ag: "CHF 100,000, of which at least 50,000 paid in" } };
const FAKT: Record<Form, { haftung: string; register: string; dafuer: string; dagegen: string }> = {
  vertretung: { haftung: "Your head office remains the contracting party", register: "not required", dafuer: "Starts with one contract and already knows your target customers.", dagegen: "When the contract ends, compensation may fall due, and the contacts stay with the agent." },
  zweig: { haftung: "Your head office is directly liable", register: "Local commercial register", dafuer: "Invoices, staff and contracts on the ground, with no capital of its own.", dagegen: "Register and public offices require your head office’s documents, often translated and with apostille." },
  gmbh: { haftung: "Limited to the company’s assets", register: "Commercial register at the registered office", dafuer: "Business customers, landlords and applicants know the form.", dagegen: "Its own bookkeeping, its own annual accounts, its own management." },
  ag: { haftung: "Limited to the company’s assets", register: "Commercial register at the registered office", dafuer: "A strong standing with large customers and when investors come in later.", dagegen: "The highest capital and the greatest running effort." },
};
const BASIS: Record<Vor, Record<Form, number>> = { test: { vertretung: 82, zweig: 46, gmbh: 34, ag: 16 }, online: { vertretung: 30, zweig: 60, gmbh: 70, ag: 34 }, team: { vertretung: 20, zweig: 58, gmbh: 78, ag: 56 }, gross: { vertretung: 26, zweig: 48, gmbh: 72, ag: 70 } };
export default function Rechtsform() {
  const [land, setLand] = useState<Land>("de"); const [vor, setVor] = useState<Vor>("team"); const [n, setN] = useState(4); const [haft, setHaft] = useState(true); const [lokal, setLokal] = useState(false);
  const formen: Form[] = land === "de" ? ["vertretung", "zweig", "gmbh"] : ["vertretung", "zweig", "gmbh", "ag"];
  const punkte = (f: Form) => { let p = BASIS[vor][f]; const eigen = f === "gmbh" || f === "ag"; if (haft) p += eigen ? 10 : f === "zweig" ? -16 : -4; if (lokal) p += eigen ? 8 : f === "zweig" ? 2 : -22; p += f === "vertretung" ? (n === 0 ? 10 : -Math.min(30, n * 5)) : f === "zweig" ? (n > 0 && n <= 5 ? 6 : n > 12 ? -8 : 0) : f === "gmbh" ? Math.min(8, n * 1.5) - (n === 0 ? 8 : 0) : Math.min(12, n * 0.6) - (n < 5 ? 10 : 0); return Math.round(Math.max(6, Math.min(98, p))); };
  const rang = formen.map((f) => ({ f, p: punkte(f) })).sort((a, b) => b.p - a.p); const [offen, setOffen] = useState<Form | null>(null); const a = offen && formen.includes(offen) ? offen : rang[0].f;
  const neu = <T,>(setze: (x: T) => void) => (x: T) => { setOffen(null); setze(x); };
  return (
    <div className="mk">
      <div className="mk-ein">
        <Wahl label="Where would you like to begin?" wert={land} onChange={neu(setLand)} optionen={[{ w: "de", t: "Germany" }, { w: "ch", t: "Switzerland" }]} />
        <Wahl label="What are your plans?" wert={vor} onChange={neu(setVor)} optionen={[{ w: "test", t: "Test the market", z: "First conversations, no team" }, { w: "online", t: "Sell online", z: "To businesses or consumers" }, { w: "team", t: "Build a team", z: "Sales, service, office" }, { w: "gross", t: "Large customers", z: "Corporate groups, tenders" }]} />
        <Regler label="Staff on the ground in the first year" wert={n} min={0} max={20} format={(x) => (x === 0 ? "none" : x === 20 ? "20 or more" : String(x))} onChange={neu(setN)} />
        <div><Haken label="The head office should not share liability" an={haft} onChange={neu(setHaft)} /><Haken label="Customers require a company in the country" an={lokal} onChange={neu(setLokal)} /></div>
      </div>
      <div className="mk-aus">
        <ol aria-label="Ranking">{rang.map((r, i) => <li key={r.f} style={{ "--i": i, "--p": `${r.p}%` } as CSSProperties}><button type="button" aria-pressed={r.f === a} onClick={() => setOffen(r.f)}><span>{NAME[land][r.f]}</span><i aria-hidden="true" /><small>{i === 0 ? "closest fit" : r.p > rang[0].p - 9 ? "close" : r.p < 35 ? "fits less well" : "possible"}</small></button></li>)}</ol>
        <div className="mk-blatt" key={land + a} aria-live="polite"><h3>{NAME[land][a]}</h3><dl><div><dt>Capital</dt><dd>{KAPITAL[land][a]}</dd></div><div><dt>Liability</dt><dd>{FAKT[a].haftung}</dd></div><div><dt>Register</dt><dd>{FAKT[a].register}</dd></div>{land === "ch" && a !== "vertretung" && <div><dt>Representation</dt><dd>One person resident in Switzerland</dd></div>}</dl><div className="mk-zwei"><p><b>For</b>{FAKT[a].dafuer}</p><p><b>Against</b>{FAKT[a].dagegen}</p></div></div>
      </div>
    </div>
  );
}
