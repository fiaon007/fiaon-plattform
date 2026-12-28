import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pfeil } from "../../welt";
import "../investorenunterlagen.css";

interface Folie { name: string; vorher: { t: string; z: string[] }; nachher: { t: string; bild: ReactNode; u: string }; frage: string; antwort: string }
const Balken = ({ z }: { z: [string, number, string][] }) => <div className="iv-balken">{z.map(([n, w, l]) => <p key={n}><span>{n}</span><i style={{ width: `${w}%` }} /><b>{l}</b></p>)}</div>;
const Gross = ({ w, l }: { w: string; l: string }) => <div className="iv-gross"><b>{w}</b><span>{l}</span></div>;
const F: Folie[] = [
  { name: "Problem", vorher: { t: "The problem", z: ["Garages are not digital", "Many processes are inefficient", "The market needs innovation"] }, nachher: { t: "A garage writes every invoice twice.", bild: <Gross w="Six hours" l="per week and garage, measured in fourteen garages" />, u: "Once on the list at the vehicle lift, once at the till." }, frage: "Who feels this problem so strongly that they pay to solve it?", antwort: "One measured figure from real garages replaces three claims." },
  { name: "Solution", vorher: { t: "Our solution", z: ["The all-in-one platform", "Cloud-based and scalable", "AI-powered features"] }, nachher: { t: "Enter it once. At the vehicle lift.", bild: <div className="iv-kette"><span>Job</span><i /><span>Parts</span><i /><span>Invoice</span></div>, u: "The existing till stays where it is. We read from it and write to it." }, frage: "What does the customer have to give up in order to use this?", antwort: "Nothing. That is now exactly what the slide says." },
  { name: "Market", vorher: { t: "Huge market", z: ["Global market: US$380bn", "Growth: double digits", "We only need one per cent"] }, nachher: { t: "9,500 garages we can telephone.", bild: <Balken z={[["Independent garages", 68, "38,000"], ["3 to 12 lifts", 17, "9,500"], ["Plan for three years", 1, "250"]]} />, u: "From the total down to what can be achieved." }, frage: "How do you arrive at this figure?", antwort: "Three lines, each one verifiable. The billions are gone." },
  { name: "Revenue", vorher: { t: "Business model", z: ["Recurring plans", "Upselling potential", "High margins"] }, nachher: { t: "€410 a month, per garage.", bild: <div className="iv-zwei"><Gross w="€410" l="Charge per month" /><Gross w="€96" l="Costs per month" /></div>, u: "Operation and support included." }, frage: "What is left of this monthly charge?", antwort: "€314. The calculation is in the financial model." },
  { name: "Progress", vorher: { t: "Strong traction", z: ["Great interest", "Many conversations", "First customers delighted"] }, nachher: { t: "From 9 to 62 garages in nine months.", bild: <svg className="iv-kurve" viewBox="0 0 400 150" preserveAspectRatio="none"><path d="M0 132L80 118L160 97L240 78L320 48L400 14" /></svg>, u: "Four have cancelled; the reasons are in the appendix." }, frage: "How many have left again, and why?", antwort: "The slide says so itself. It is the strongest line in the presentation." },
  { name: "Team", vorher: { t: "Our team", z: ["Visionary and CEO", "Tech genius and CTO", "Twelve supporters"] }, nachher: { t: "One comes from the garage, the other from the till.", bild: <div className="iv-koepfe"><p><b>Founder A</b><span>Eleven years as operations manager, two garages</span></p><p><b>Founder B</b><span>Built interfaces for till systems</span></p></div>, u: "Wanted: head of sales, from spring." }, frage: "Why you in particular, and who is still missing?", antwort: "The background fits the problem, and the gap is named." },
  { name: "Figures", vorher: { t: "Financial plan", z: ["2027: €1m", "2028: €5m", "2029: €20m"] }, nachher: { t: "Income and spending meet in 2030.", bild: <svg className="iv-kurve zwei" viewBox="0 0 400 150" preserveAspectRatio="none"><path className="b" d="M0 72L36 61L73 53L109 47L145 37L182 29L218 27L255 25L291 24L327 23L364 21L400 20" /><path d="M0 128L36 119L73 109L109 101L145 92L182 84L218 76L255 68L291 60L327 52L364 44L400 36" /></svg>, u: "Six new garages a month, as many as the average of the last nine months." }, frage: "Which single assumption would have to be wrong for everything to tip over?", antwort: "The number of new garages. The second scenario calculates with four instead of six." },
  { name: "Funding", vorher: { t: "We are looking for", z: ["€500,000 to €2m", "For growth and marketing", "Valuation negotiable"] }, nachher: { t: "€750,000 for eighteen months.", bild: <Balken z={[["Development", 46, "46%"], ["Sales", 32, "32%"], ["Operations", 14, "14%"], ["Reserve", 8, "8%"]]} />, u: "After that: garage app finished, second country opened, 160 garages as customers." }, frage: "What has been achieved when the money is used up?", antwort: "Three named goals instead of a wish." },
];
export default function Folien() {
  const [i, setI] = useState(0); const [neu, setNeu] = useState(false); const leiste = useRef<HTMLDivElement>(null); const f = F[i]; const stand = useRef(0);
  const zu = (n: number) => { const z = Math.max(0, Math.min(F.length - 1, n)); setI(z); setNeu(false); };
  useEffect(() => { const el = leiste.current, k = el?.children[i] as HTMLElement | undefined; if (stand.current !== i && el && k) el.scrollTo({ left: k.offsetLeft - el.clientWidth / 2 + k.clientWidth / 2, behavior: "smooth" }); stand.current = i; }, [i]);
  return (
    <div className="iv">
      <div className="iv-buehne">
        <div className={`iv-folie ${neu ? "nach" : "vor"}`} key={`${i}${neu}`} aria-live="polite">
          <div className="iv-in">{neu ? <><h3>{f.nachher.t}</h3><div className="iv-bild">{f.nachher.bild}</div><p className="iv-u">{f.nachher.u}</p></> : <><h3>{f.vorher.t}</h3><ul>{f.vorher.z.map((z) => <li key={z}>{z}</li>)}</ul></>}<div className="iv-fuss"><span>Fahrwerk Software, invented</span><span>{i + 1} / {F.length}</span></div></div>
        </div>
        <div className="iv-schalter" role="group" aria-label="Version"><button type="button" aria-pressed={!neu} onClick={() => setNeu(false)}>First draft</button><button type="button" aria-pressed={neu} onClick={() => setNeu(true)}>Revised</button></div>
      </div>
      <div className="iv-seite">
        <div key={i} className="iv-text"><p className="iv-klein">The question about this slide</p><p className="iv-frage">{f.frage}</p><div className={`iv-antwort ${neu ? "da" : ""}`}><p className="iv-klein">What has changed</p><p>{neu ? f.antwort : "Switch to the revised version."}</p></div></div>
        <div className="iv-knoepfe"><button type="button" onClick={() => zu(i - 1)} disabled={i === 0} aria-label="Previous slide" style={{ transform: "scaleX(-1)" }}><Pfeil /></button><button type="button" onClick={() => zu(i + 1)} disabled={i === F.length - 1} aria-label="Next slide"><Pfeil /></button></div>
      </div>
      <div className="iv-leiste" ref={leiste} role="group" aria-label="Slides">{F.map((x, k) => <button type="button" key={x.name} aria-current={k === i} onClick={() => zu(k)}><i>{k + 1}</i>{x.name}</button>)}</div>
    </div>
  );
}
