import { useState } from "react";
import { Ergebnis, Haken, Lauf, Regler, Werk, Zeilen, euro, zahl } from "./teile";
import "../firmenfinanzierung.css";

const BLATT: { name: string; zeile: string; frage: string }[] = [
  { name: "Two sets of annual accounts", zeile: "From your tax adviser, signed", frage: "How have revenue and profit developed over the last two years, and why?" },
  { name: "Current management accounts", zeile: "No more than three months old", frage: "Is the current year going the way the last annual accounts suggest?" },
  { name: "Description of the project", zeile: "Purpose, timing, effect", frage: "What changes in the business once the money has been put to work?" },
  { name: "Evidence of costs", zeile: "Quotes, contract of sale, building plan", frage: "How is the amount arrived at, and what will it cost if it turns out dearer?" },
  { name: "Three-year financial plan", zeile: "With a second, slower scenario", frage: "In which month is the account balance at its lowest?" },
  { name: "Current contracts and instalments", zeile: "Loans, leasing, rent", frage: "Which payments already go out every month today?" },
  { name: "Schedule of assets", zeile: "Property, machinery, receivables", frage: "What does the company hold, and who owns it?" },
  { name: "Company documents", zeile: "Register, articles, representation", frage: "Who is authorised to sign for the firm?" },
];
export default function Bankmappe() {
  const [da, setDa] = useState<number[]>([0, 7]); const [ueber, setUeber] = useState(120000); const [alt, setAlt] = useState(3200); const [neu, setNeu] = useState(4900);
  const offen = BLATT.findIndex((_, i) => !da.includes(i)); const n = da.length;
  const raten = (alt + neu) * 12; const deckung = ueber / raten; const eng = (ueber * 0.8) / raten; const max = Math.max(ueber, raten) * 1.06;
  return (
    <div className="ffw">
      <Werk links={<div>{BLATT.map((b, i) => <Haken key={b.name} label={b.name} zeile={b.zeile} an={da.includes(i)} onChange={(x) => setDa(x ? [...da, i] : da.filter((y) => y !== i))} />)}</div>} rechts={<>
        <div className="ffw-kopf"><span>Your file contains</span><b><Lauf wert={n} format={(z) => `${Math.round(z)} of 8`} /></b></div>
        <div className="ffw-blaetter" aria-hidden="true">{BLATT.map((b, i) => <i key={b.name} className={da.includes(i) ? "da" : ""}><s /><s /><s /><s /></i>)}</div>
        <div className="wz-hinweis ffw-frage"><p>{offen < 0 ? "Complete. The meeting then usually begins here:" : "This is what will be asked first:"}</p><p className="gross" key={offen}>{offen < 0 ? "What will you do if the most important contract arrives six months later?" : BLATT[offen].frage}</p>{offen >= 0 && <p>The answer is in: {BLATT[offen].name}</p>}</div>
      </>} />
      <Werk links={<>
        <Regler label="Surplus left per year for instalments" wert={ueber} min={10000} max={600000} schritt={5000} format={euro} onChange={setUeber} hilfe="Profit plus depreciation and interest paid, minus drawings and taxes." />
        <Regler label="Instalments you pay per month today" wert={alt} min={0} max={30000} schritt={100} format={euro} onChange={setAlt} />
        <Regler label="Additional monthly instalment for the project (your assumption)" wert={neu} min={500} max={30000} schritt={100} format={euro} onChange={setNeu} />
      </>} rechts={<>
        <Ergebnis label="How many times the surplus covers a year’s instalments" zeile={deckung < 1 ? "On these figures the surplus is not enough for all instalments. A longer term, a smaller first step or more funds of your own change the picture." : eng < 1 ? "Today the calculation works. If the surplus falls by a fifth, it is no longer enough. This question will be asked in the meeting." : "The calculation holds even if the surplus falls by a fifth. That is the sentence that belongs on the first page."}><Lauf wert={deckung} format={(z) => `${zahl(z, 2)} times`} /></Ergebnis>
        <div className="ffw-waage" aria-hidden="true"><p><span>Surplus</span><i style={{ width: `${(ueber / max) * 100}%` }} /></p><p className={deckung < 1 ? "eng" : ""}><span>Instalments</span><i style={{ width: `${((alt * 12) / max) * 100}%` }} /><i className="neu" style={{ width: `${((neu * 12) / max) * 100}%` }} /></p></div>
        <Zeilen z={[["Instalments per year, existing", euro(alt * 12)], ["Instalments per year, new", euro(neu * 12)], [ueber >= raten ? "Left over per year" : "Shortfall per year", euro(Math.abs(ueber - raten))], ["With a fifth less surplus", `${zahl(eng, 2)} times`]]} />
      </>} />
    </div>
  );
}
