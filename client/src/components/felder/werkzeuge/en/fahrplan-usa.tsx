// Zwölf-Monats-Achse: Aufgaben mit Vorgängern, frühester Beginn, Puffer und der Weg, der den Termin bestimmt. Rechnung in halben Monaten.
import { useMemo, useState, type CSSProperties } from "react";
import { Haken, Regler, Wahl } from "./teile";
import "../fahrplan-usa.css";

type Art = "handel" | "dienst" | "maschine" | "software";
type Wer = "You" | "FIAON" | "Partner";
interface Aufgabe { id: string; n: string; d: number; nach: string[]; wer: Wer; w: string }
const GRUND: Aufgabe[] = [
  { id: "weg", n: "Choose the route and legal form", d: 2, nach: [], wer: "FIAON", w: "Which company sells, in which state, to whom." },
  { id: "llc", n: "Form the US company", d: 2, nach: ["weg"], wer: "FIAON", w: "Filing with the state, operating agreement, Registered Agent." },
  { id: "ein", n: "EIN tax number", d: 3, nach: ["llc"], wer: "FIAON", w: "The federal tax authority issues it. Hardly any institution opens an account without it." },
  { id: "konto", n: "Business account", d: 2, nach: ["ein"], wer: "You", w: "We prepare the application; you submit it in your company’s name." },
];
const JE: Record<Art, { ziel: string; z: Aufgabe[] }> = {
  handel: { ziel: "First shipment", z: [
    { id: "zoll", n: "Classify goods, settle duty", d: 2, nach: ["weg"], wer: "Partner", w: "The customs broker determines the tariff number and the rate for each item." },
    { id: "lager", n: "Warehouse in the US", d: 3, nach: ["llc", "zoll"], wer: "You", w: "A fulfilment service with its own warehouse is enough to begin with." },
    { id: "haft", n: "Product liability insurance", d: 2, nach: ["llc", "zoll"], wer: "Partner", w: "The insurer asks about the item, revenue and sales channel." },
    { id: "steuer", n: "Register for sales tax", d: 1, nach: ["ein"], wer: "FIAON", w: "First in the state where the warehouse is, then in others depending on revenue." },
    { id: "shop", n: "Shop and payment processing", d: 3, nach: ["konto"], wer: "You", w: "The payment provider requires a company, a tax number and an account." },
    { id: "ziel", n: "First shipment", d: 1, nach: ["shop", "lager", "haft", "steuer"], wer: "You", w: "All the tasks before it are done. You can begin." },
  ] },
  dienst: { ziel: "First contract", z: [
    { id: "angebot", n: "Define your service and fee", d: 2, nach: ["weg"], wer: "FIAON", w: "What you offer, for whom, at which day rate in dollars." },
    { id: "liste", n: "Approach thirty target customers", d: 6, nach: ["angebot"], wer: "You", w: "The longest part. It needs no company and can begin early." },
    { id: "vertrag", n: "Contract template from the US attorney", d: 3, nach: ["llc", "angebot"], wer: "Partner", w: "Limit of liability, jurisdiction, payment terms." },
    { id: "haft", n: "Professional liability insurance", d: 2, nach: ["llc"], wer: "Partner", w: "Business customers often ask for proof before they sign." },
    { id: "reise", n: "Clarify entry for meetings", d: 2, nach: ["weg"], wer: "Partner", w: "What is permitted on which visa is a matter for an immigration attorney." },
    { id: "ziel", n: "First contract", d: 1, nach: ["liste", "vertrag", "haft", "konto", "reise"], wer: "You", w: "Your US company issues its first invoice." },
  ] },
  maschine: { ziel: "First delivery", z: [
    { id: "norm", n: "Check standards and certification", d: 2, nach: [], wer: "Partner", w: "Which testing laboratory is responsible and what has to be changed on the equipment." },
    { id: "zert", n: "Certification to US standard", d: 12, nach: ["norm"], wer: "Partner", w: "Testing, rework, release. For machinery, usually the longest step." },
    { id: "zoll", n: "Classify goods, settle duty", d: 2, nach: ["weg"], wer: "Partner", w: "For plant, it matters whether it is delivered dismantled or complete." },
    { id: "partner", n: "Distribution and service partners", d: 6, nach: ["zoll"], wer: "FIAON", w: "We draw up the list, hold the first conversations and put the terms in order." },
    { id: "haft", n: "Product liability insurance", d: 3, nach: ["llc", "norm"], wer: "Partner", w: "The insurer wants to see how far certification has progressed." },
    { id: "montage", n: "Supply and installation contract", d: 3, nach: ["llc", "partner"], wer: "Partner", w: "Who installs, who maintains, who pays for downtime." },
    { id: "ziel", n: "First delivery", d: 2, nach: ["zert", "haft", "montage", "konto"], wer: "You", w: "Shipping, installation, training at the customer’s site." },
  ] },
  software: { ziel: "Sales launch", z: [
    { id: "produkt", n: "Language, currency, data protection", d: 4, nach: ["weg"], wer: "You", w: "American English, dollars, notices for each state." },
    { id: "pilot", n: "Three pilot customers", d: 5, nach: ["produkt"], wer: "You", w: "Their feedback often changes more than any market study." },
    { id: "bed", n: "Terms of use", d: 3, nach: ["llc"], wer: "Partner", w: "A US attorney drafts them for your US company." },
    { id: "steuer", n: "Sales tax on software", d: 2, nach: ["ein"], wer: "FIAON", w: "Some states tax software, others do not. We sort your target states accordingly." },
    { id: "zahl", n: "Payment processing in dollars", d: 2, nach: ["konto"], wer: "You", w: "The provider checks the company, the website and the terms." },
    { id: "ziel", n: "Sales launch", d: 1, nach: ["pilot", "bed", "steuer", "zahl"], wer: "You", w: "The till is open, and the invoice comes from the US." },
  ] },
};
const WORT = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const gross = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const halbe = (h: number) => (h === 1 ? "half a month" : h % 2 === 0 ? `${WORT[h / 2]} month${h === 2 ? "" : "s"}` : `${h === 3 ? "one and a half" : `${WORT[(h - 1) / 2]} and a half`} months`);

function rechne(art: Art, hatLlc: boolean) {
  const alle = [...GRUND, ...JE[art].z].filter((a) => !(hatLlc && ["llc", "ein"].includes(a.id)));
  const da = new Set(alle.map((a) => a.id)); const von = new Map<string, number>(), bis = new Map<string, number>();
  const setze = (id: string): number => { if (bis.has(id)) return bis.get(id)!; const a = alle.find((x) => x.id === id)!; const v = Math.max(0, ...a.nach.filter((n) => da.has(n)).map(setze)); von.set(id, v); bis.set(id, v + a.d); return v + a.d; };
  alle.forEach((a) => setze(a.id)); const ende = bis.get("ziel")!;
  const spaet = new Map<string, number>(); const rueck = (id: string): number => { if (spaet.has(id)) return spaet.get(id)!; const nach = alle.filter((x) => x.nach.includes(id)); const s = nach.length ? Math.min(...nach.map((x) => rueck(x.id) - x.d)) : ende; spaet.set(id, s); return s; };
  return { ende, zeilen: alle.map((a) => ({ ...a, von: von.get(a.id)!, bis: bis.get(a.id)!, puffer: rueck(a.id) - bis.get(a.id)!, vor: a.nach.filter((n) => da.has(n)) })).sort((a, b) => a.von - b.von || a.bis - b.bis) };
}
export default function Zeitachse() {
  const [art, setArt] = useState<Art>("handel"); const [wunsch, setWunsch] = useState(7); const [llc, setLlc] = useState(false); const [offen, setOffen] = useState("konto");
  const r = useMemo(() => rechne(art, llc), [art, llc]); const a = r.zeilen.find((z) => z.id === offen) ?? r.zeilen[0];
  const monat = Math.ceil(r.ende / 2); const luft = wunsch - monat; const eng = r.zeilen.filter((z) => z.puffer === 0 && z.id !== "ziel"); const lang = [...eng].sort((x, y) => y.d - x.d)[0];
  return (
    <div className="fu">
      <div className="fu-oben">
        <Wahl label="Your type of business" wert={art} onChange={(w) => { setArt(w); setOffen("weg"); }} optionen={[{ w: "handel", t: "Online retail", z: "Goods from stock" }, { w: "dienst", t: "Services", z: "Projects, agency" }, { w: "maschine", t: "Machinery and equipment", z: "With installation or standards" }, { w: "software", t: "Software", z: "Licence or access" }]} />
        <div className="fu-ein"><Regler label="Your target date" wert={wunsch} min={2} max={12} format={(n) => `Month ${n}`} onChange={setWunsch} /><Haken label="Our US company with tax number already exists" an={llc} onChange={setLlc} /></div>
        <div className="fu-aus" aria-live="polite"><span>{JE[art].ziel} possible in</span><b key={monat}>Month {monat}</b><em>{luft > 0 ? `That leaves ${halbe(luft * 2)} of slack before your target date.` : luft === 0 ? "Exactly your target date. If a task marked in blue takes longer, the start moves back." : `Your target date is ${halbe(-luft * 2)} earlier. Most time is needed for: ${lang.n}.`}</em></div>
      </div>
      <div className="fu-plan">
        <div className="fu-monate" aria-hidden="true"><span />{Array.from({ length: 12 }, (_, i) => <span key={i} className={i + 1 === wunsch ? "wunsch" : ""}>{i + 1}</span>)}</div>
        <ul>{r.zeilen.map((z) => <li key={z.id} className={`${z.puffer === 0 ? "eng" : ""} ${z.id === a.id ? "an" : ""} ${a.vor.includes(z.id) ? "vor" : ""}`}>
          <button type="button" aria-pressed={z.id === a.id} onClick={() => setOffen(z.id)}><span>{z.n}</span><i style={{ "--v": z.von, "--b": z.bis - z.von, "--p": z.puffer, "--w": wunsch * 2 } as CSSProperties}><u /></i><small className="fl-nur">Starts in month {Math.floor(z.von / 2) + 1}, duration {halbe(z.d)}</small></button></li>)}</ul>
        <div className="fu-detail" key={a.id} aria-live="polite"><h3>{a.n}</h3><p>{a.w}</p><dl><div><dt>Waits for</dt><dd>{a.vor.length ? a.vor.map((v) => r.zeilen.find((z) => z.id === v)!.n).join(", ") : "Nothing; it can begin today"}</dd></div><div><dt>Duration, assumed</dt><dd>{gross(halbe(a.d))}</dd></div><div><dt>Slack</dt><dd>{a.puffer ? gross(halbe(a.puffer)) : "None; it sets the date"}</dd></div><div><dt>Responsible</dt><dd>{a.wer}</dd></div></dl></div>
      </div>
      <p className="fu-legende"><span className="e">Sets the date</span><span className="p">Has slack</span><span className="w">Your target date</span></p>
    </div>
  );
}
