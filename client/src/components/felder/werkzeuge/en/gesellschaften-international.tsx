import { useState } from "react";
import { useBild } from "../../welt";
import { Haken, Wahl } from "./teile";
import "../gesellschaften-international.css";

type Land = "us" | "uk" | "ee" | "ch" | "ae"; type Ziel = "usa" | "uk" | "eu" | "ch" | "golf" | "halten"; type Stand = 2 | 1 | 0;
const L: Record<Land, { name: string; form: string; bild: string; kapital: string; vertretung: string; jahr: string; schritt: string }> = {
  us: { name: "United States", form: "LLC", bild: "miami", kapital: "No minimum capital for the LLC", vertretung: "No residence needed, registered agent in the state", jahr: "Filing with the federal tax authority (IRS), state report or state tax", schritt: "Choose the state: Delaware, Florida or Wyoming" },
  uk: { name: "United Kingdom", form: "Limited", bild: "london", kapital: "One share is enough, for instance at £1", vertretung: "Director may live abroad, address in the country", jahr: "Annual accounts, confirmation statement, tax return", schritt: "Verify your identity with Companies House" },
  ee: { name: "Estonia", form: "OÜ", bild: "tallinn", kapital: "€0.01 per shareholder", vertretung: "Possible from abroad, mostly with a contact person", jahr: "Annual report within six months of the year end", schritt: "Apply for e-Residency and collect the card" },
  ch: { name: "Switzerland", form: "GmbH", bild: "zuerich", kapital: "CHF 20,000, fully paid in", vertretung: "One person resident in Switzerland", jahr: "Bookkeeping, annual financial statements, tax return", schritt: "Settle the representation, then see the notary and pay in the capital" },
  ae: { name: "Emirates", form: "Free-zone or mainland", bild: "dubai", kapital: "Depending on zone and activity", vertretung: "Manager depending on the licence, allow for appointments in the country", jahr: "Renew the licence, file the tax return", schritt: "Define the activity, then zone and licence" },
};
const PASST: Record<Ziel, Partial<Record<Land, Stand>>> = { usa: { us: 2 }, uk: { uk: 2 }, eu: { ee: 2, uk: 1, ch: 1 }, ch: { ch: 2 }, golf: { ae: 2 }, halten: { ch: 2, uk: 2, ee: 2, ae: 1, us: 1 } };
const WORT = ["does not fit", "to clarify", "fits"]; const KRIT = ["Purpose", "Capital", "Presence", "Deadlines"];

export function reihung(ziel: Ziel, kapital: boolean, person: boolean, reise: boolean, wenig: boolean) {
  return (Object.keys(L) as Land[]).map((k, i) => {
    const w: Stand[] = [PASST[ziel][k] ?? 0, k === "ch" ? (kapital ? 2 : 0) : k === "ae" ? 1 : 2, k === "ch" ? (person ? 2 : 0) : k === "ae" ? (reise ? 2 : 0) : k === "ee" ? (reise ? 2 : 1) : 2, !wenig || k === "us" || k === "ee" ? 2 : 1];
    return { k, i, w, p: w[0] * 3 + w[1] + w[2] + w[3], ja: w.filter((x) => x === 2).length };
  }).sort((a, b) => b.p - a.p || b.ja - a.ja || a.i - b.i);
}
export default function Laendervergleich() { const bild = useBild();
  const [ziel, setZiel] = useState<Ziel>("eu"); const [kapital, setKapital] = useState(false); const [person, setPerson] = useState(false); const [reise, setReise] = useState(true); const [wenig, setWenig] = useState("w"); const [offen, setOffen] = useState<Land | null>(null);
  const r = reihung(ziel, kapital, person, reise, wenig === "w"); const auf = offen ?? r[0].k; const d = L[auf]; const mach = <T,>(f: (x: T) => void) => (x: T) => { f(x); setOffen(null); };
  return (
    <div className="lv">
      <div className="lv-wahl">
        <Wahl label="What is the company for?" wert={ziel} onChange={mach(setZiel)} optionen={[{ w: "eu", t: "Digital business", z: "Customers in the EU" }, { w: "usa", t: "Selling into the US", z: "Dollars, US contracts" }, { w: "uk", t: "Selling into the United Kingdom", z: "Pounds, British contracts" }, { w: "ch", t: "Business in Switzerland", z: "Team or customers there" }, { w: "golf", t: "Business in the Gulf", z: "Trade, projects, services" }, { w: "halten", t: "Holding stakes", z: "Holding company above subsidiaries" }]} />
        <div className="lv-haken"><p>What is possible?</p>
          <Haken label="Pay in CHF 20,000 share capital" an={kapital} onChange={mach(setKapital)} /><Haken label="A person resident in Switzerland represents the company" an={person} onChange={mach(setPerson)} /><Haken label="Travel for appointments" an={reise} onChange={mach(setReise)} /></div>
        <Wahl label="Administration each year" wert={wenig} onChange={mach(setWenig)} optionen={[{ w: "w", t: "As little as possible" }, { w: "z", t: "Not a deciding factor" }]} />
      </div>
      <div className="lv-plaetze">
        <div className="lv-kopf" aria-hidden="true"><span>Location</span>{KRIT.map((k) => <span key={k}>{k}</span>)}</div>
        <div className="lv-liste">{(Object.keys(L) as Land[]).map((k) => { const n = r.findIndex((x) => x.k === k), e = r[n]; return (
          <button key={k} type="button" aria-expanded={auf === k} style={{ transform: `translateY(${n * 100}%)`, zIndex: 9 - n }} className={auf === k ? "lv-auf" : ""} onClick={() => setOffen(k)}>
            <img src={bild(L[k].bild, true)} alt="" loading="lazy" /><span className="lv-name"><b>{L[k].name}</b><em>{L[k].form}</em></span>
            {e.w.map((w, j) => <i key={KRIT[j]} data-w={w}><u className="lv-nur">{KRIT[j]}: {WORT[w]}</u></i>)}
          </button>); })}</div>
        <p className="lv-zeichen" aria-hidden="true"><i data-w="2" />fits<i data-w="1" />to clarify<i data-w="0" />does not fit</p>
      </div>
      <div className="lv-blatt" aria-live="polite" key={auf}><div><span>{offen && offen !== r[0].k ? "Your selection" : "In first place"}</span><h3>{d.name}</h3><p>{d.form}</p></div>
        <dl>{[["Share capital", d.kapital], ["Representation", d.vertretung], ["Every year", d.jahr], ["First step", d.schritt]].map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div>
    </div>
  );
}
