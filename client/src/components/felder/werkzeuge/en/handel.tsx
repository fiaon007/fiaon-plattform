import { useState } from "react";
import { Ergebnis, Lauf, Regler, Wahl, Werk, Zeilen, euro, zahl } from "./teile";
import "../handel.css";

const KURS = 1.0678; // US-Dollar je Euro, Referenzkurs der Europäischen Zentralbank vom 23.12.2026
type W = "einzeln" | "palette";
const dl = (n: number) => { const r = Math.round(n); return `${r < 0 ? "−" : ""}US$${zahl(Math.abs(r))}`; };
/** Annahmen je Weg: Versand an den Kunden, Fracht und Lager je Stück, Kosten einer Rücksendung, Aufschlag der Mutter auf den Wareneinsatz. */
const WEG = { einzeln: { versand: 27, lager: 0, rueck: 31 }, palette: { versand: 9, lager: 6, rueck: 10 } } as const;
function rechne(vk: number, ware: number, zoll: number, geb: number, ret: number, w: W) {
  const k = WEG[w], wd = ware * KURS, basis = w === "einzeln" ? vk : Math.min(vk, wd * 1.25), r = ret / 100;
  const s = [{ n: "Goods", v: wd, f: "ware" }, { n: "Duty", v: (basis * zoll) / 100, f: "zoll" }, { n: "Shipping and storage", v: k.versand + k.lager, f: "vers" }, { n: "Fees", v: (vk * geb) / 100, f: "geb" }, { n: "Returns", v: r * (vk * (1 - geb / 100) - wd * 0.7 + k.rueck), f: "rueck" }];
  return { s, rest: vk - s.reduce((a, b) => a + b.v, 0) };
}
const LESBAR = 0.058; // Anteil, ab dem eine Schicht im Karton ihre Beschriftung trägt. Darunter steht der Betrag in der Liste, nie an beiden Stellen.
export default function Karton() {
  const [w, setW] = useState<W>("einzeln"); const [vk, setVk] = useState(180); const [ware, setWare] = useState(48); const [zoll, setZoll] = useState(15); const [geb, setGeb] = useState(12); const [ret, setRet] = useState(12);
  const a = rechne(vk, ware, zoll, geb, ret, w), b = rechne(vk, ware, zoll, geb, ret, w === "einzeln" ? "palette" : "einzeln"); const summe = Math.max(vk, vk - a.rest); const anteil = (v: number) => `${(Math.max(0, v) / summe) * 100}%`;
  return (
    <Werk klasse="breit hdl" links={<>
      <Wahl label="How the goods reach the customer" wert={w} onChange={setW} optionen={[{ w: "einzeln", t: "Individually from Europe", z: "Each sale a shipment" }, { w: "palette", t: "On pallets", z: "To your US company" }]} />
      <Regler label="Sale value in the US" wert={vk} min={20} max={600} schritt={5} format={dl} onChange={setVk} />
      <Regler label="Cost of goods per unit" wert={ware} min={3} max={250} format={euro} onChange={setWare} />
      <Regler label="Duty rate, your assumption" wert={zoll} min={0} max={60} format={(n) => `${n}%`} onChange={setZoll} hilfe="The rate for your goods is given in the US tariff schedule." />
      <Regler label="Marketplace and payment fees" wert={geb} min={2} max={25} format={(n) => `${n}%`} onChange={setGeb} />
      <Regler label="Share of returns" wert={ret} min={0} max={50} format={(n) => `${n}%`} onChange={setRet} />
    </>} rechts={<>
      <Ergebnis label="What you keep per sale" zeile={a.rest < 0 ? "With these figures, every sale costs you money." : `${zahl(Math.max(0, (a.rest / vk) * 100))}% of the sale value, before advertising and your own costs.`}><Lauf wert={a.rest} format={dl} /></Ergebnis>
      <div className="hdl-schnitt" role="img" aria-label={`Out of ${dl(vk)}, the following comes off: ${a.s.map((x) => `${x.n} ${dl(x.v)}`).join(", ")}. That leaves ${dl(a.rest)}.`}>
        <svg className="hdl-deckel" viewBox="0 0 400 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 46 58 4H200V46Z" /><path className="b" d="M400 46 342 4H200V46Z" /></svg>
        <div className="hdl-karton"><div className="rest" style={{ height: anteil(a.rest) }}>{a.rest / summe > 0.07 && <><b>Yours</b><span>{dl(a.rest)}</span></>}</div>{[...a.s].reverse().map((x) => <div key={x.f} className={x.f} style={{ height: anteil(x.v) }}>{x.v / summe > LESBAR && <><b>{x.n}</b><span>{dl(x.v)}</span></>}</div>)}</div>
      </div>
      <Zeilen z={[...a.s.filter((x) => x.v / summe <= LESBAR).map((x) => [x.n, dl(x.v)] as [string, string]), [w === "einzeln" ? "For comparison: on pallets" : "For comparison: individually from Europe", b.rest < 0 ? `${dl(-b.rest)} short` : `${dl(b.rest)} left`]]} />
      <p className="hdl-klein">Assumptions per unit: shipping {w === "einzeln" ? "US$27" : "US$9, freight and storage US$6"}, a return US${WEG[w].rueck}. Returned goods still count at seventy per cent. {w === "palette" && "Transfer value to the US company: cost of goods plus a quarter. "}Rate on 23 December 2026: €1 = US$1.0678.</p>
    </>} />
  );
}
