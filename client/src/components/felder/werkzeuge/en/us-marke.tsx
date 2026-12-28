import { useState } from "react";
import { Haken, Lauf, Wahl, Zeilen, dollar } from "./teile";
import "../us-marke.css";

/** Die 45 Klassen des internationalen Verzeichnisses (Nizza), Kurznamen auf Englisch. */
const K = ["Chemicals", "Paints and varnishes", "Cosmetics and cleaning", "Oils and fuels", "Pharmaceuticals", "Metal goods", "Machines", "Hand tools", "Electronics and software", "Medical devices", "Lighting, heating, cooling", "Vehicles", "Firearms", "Jewellery and watches", "Musical instruments", "Paper and printed matter", "Rubber and plastics", "Leather goods and bags", "Non-metallic building materials", "Furniture", "Housewares and glass", "Ropes and tents", "Yarns", "Fabrics", "Clothing and footwear", "Haberdashery", "Floor coverings", "Toys and sporting goods", "Meat and processed foods", "Coffee, baked goods, cereals", "Fresh agricultural produce", "Non-alcoholic drinks", "Wine and spirits", "Tobacco products", "Advertising, retail, business", "Insurance and finance", "Construction and repair", "Telecommunications", "Transport and storage", "Treatment of materials", "Education and entertainment", "Software as a service, technology", "Hotels and catering", "Medical, beauty, gardening", "Legal, security, personal services"];
const BEI: Record<string, { t: string; z: string; k: number[] }> = { getraenk: { t: "Food and drink", z: "granola, juice and shop", k: [30, 32, 35] }, mode: { t: "Fashion", z: "clothing and bags", k: [18, 25] }, software: { t: "Software", z: "app and platform", k: [9, 42] }, kosmetik: { t: "Cosmetics", z: "skin care", k: [3] }, maschine: { t: "Machine", z: "with maintenance", k: [7, 37] }, moebel: { t: "Furniture", z: "and lighting", k: [11, 20] } };
export const GEBUEHR = { klasse: 350, frei: 200, nachweis: 150, erhalt: 325, zehn: 650 };

export default function KlassenRechner() {
  const [name, setName] = useState("Halmgold"); const [wahl, setWahl] = useState<number[]>(BEI.getraenk.k); const [nutzung, setNutzung] = useState("geplant"); const [id, setId] = useState(true); const [blick, setBlick] = useState<number | null>(null);
  const n = wahl.length, um = (k: number) => setWahl(wahl.includes(k) ? wahl.filter((x) => x !== k) : [...wahl, k].sort((a, b) => a - b)); const bsp = Object.keys(BEI).find((b) => BEI[b].k.join() === wahl.join()) ?? null;
  const anmeldung = n * (GEBUEHR.klasse + (id ? 0 : GEBUEHR.frei)), spaeter = nutzung === "geplant" ? n * GEBUEHR.nachweis : 0;
  return (
    <div className="markenblatt">
      <div className="markenblatt-links">
        <label className="markenblatt-name"><span>Your mark</span><input value={name} maxLength={22} onChange={(e) => setName(e.target.value)} autoComplete="off" spellCheck={false} /></label>
        <Wahl label="Choose an example" wert={bsp} onChange={(b) => setWahl(BEI[b].k)} optionen={Object.entries(BEI).map(([w, b]) => ({ w, t: b.t, z: b.z }))} />
        <Wahl label="Use in the US" wert={nutzung} onChange={setNutzung} optionen={[{ w: "laeuft", t: "Already in use", z: "goods are sold there" }, { w: "geplant", t: "Planned", z: "proof follows later" }]} />
        <Haken label="Description from the office’s manual" zeile="otherwise a US$200 surcharge per class" an={id} onChange={setId} />
      </div>
      <div className="markenblatt-mitte">
        <p className="markenblatt-wort" aria-hidden="true">{name.trim() || "Your mark"}</p>
        <div className="markenblatt-register" role="group" aria-label="Classes one to forty-five" onMouseLeave={() => setBlick(null)}>{K.map((t, i) => <button key={t} type="button" aria-pressed={wahl.includes(i + 1)} aria-label={`Class ${i + 1}: ${t}`} onClick={() => um(i + 1)} onMouseEnter={() => setBlick(i + 1)} onFocus={() => setBlick(i + 1)} onBlur={() => setBlick(null)}>{i + 1}</button>)}</div>
        <p className="markenblatt-blick" aria-hidden="true">{blick ? <><b>Class {blick}</b> {K[blick - 1]}</> : <>Goods are in classes 1 to 34, services in 35 to 45.</>}</p>
      </div>
      <div className="markenblatt-rechts" aria-live="polite">
        <span>USPTO fee on application</span><b className="markenblatt-summe"><Lauf wert={anmeldung} format={dollar} /></b>
        {n ? <ul>{wahl.map((k) => <li key={k}><i>{k}</i>{K[k - 1]}</li>)}</ul> : <p className="markenblatt-leer">Tap at least one class.</p>}
        <Zeilen z={[[`Base fee, ${n}\u00a0×\u00a0US$350`, dollar(n * GEBUEHR.klasse)], ...(id ? [] : [["Surcharge for a description in your own words", dollar(n * GEBUEHR.frei)] as [string, string]]), ...(spaeter ? [["Later: proof of use", dollar(spaeter)] as [string, string]] : []), ["Maintenance, fifth to sixth year", dollar(n * GEBUEHR.erhalt)], ["Maintenance, ninth to tenth year", dollar(n * GEBUEHR.zehn)]]} />
      </div>
    </div>
  );
}
