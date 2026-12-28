import { useState } from "react";
import { Ergebnis, Lauf, Regler, Wahl, Werk, Zeilen, dollar as dl, euro, zahl } from "./teile";
import "./handel.css";

const KURS = 1.0678; // US-Dollar je Euro, Referenzkurs der Europäischen Zentralbank vom 23.12.2026
type W = "einzeln" | "palette";
/** Annahmen je Weg: Versand an den Kunden, Fracht und Lager je Stück, Kosten einer Rücksendung, Aufschlag der Mutter auf den Wareneinsatz. */
const WEG = { einzeln: { versand: 27, lager: 0, rueck: 31 }, palette: { versand: 9, lager: 6, rueck: 10 } } as const;
function rechne(vk: number, ware: number, zoll: number, geb: number, ret: number, w: W) {
  const k = WEG[w], wd = ware * KURS, basis = w === "einzeln" ? vk : Math.min(vk, wd * 1.25), r = ret / 100;
  const s = [{ n: "Ware", v: wd, f: "ware" }, { n: "Zoll", v: (basis * zoll) / 100, f: "zoll" }, { n: "Versand und Lager", v: k.versand + k.lager, f: "vers" }, { n: "Gebühren", v: (vk * geb) / 100, f: "geb" }, { n: "Rücksendungen", v: r * (vk * (1 - geb / 100) - wd * 0.7 + k.rueck), f: "rueck" }];
  return { s, rest: vk - s.reduce((a, b) => a + b.v, 0) };
}
const LESBAR = 0.058; // Anteil, ab dem eine Schicht im Karton ihre Beschriftung trägt. Darunter steht der Betrag in der Liste, nie an beiden Stellen.
export default function Karton() {
  const [w, setW] = useState<W>("einzeln"); const [vk, setVk] = useState(180); const [ware, setWare] = useState(48); const [zoll, setZoll] = useState(15); const [geb, setGeb] = useState(12); const [ret, setRet] = useState(12);
  const a = rechne(vk, ware, zoll, geb, ret, w), b = rechne(vk, ware, zoll, geb, ret, w === "einzeln" ? "palette" : "einzeln"); const summe = Math.max(vk, vk - a.rest); const anteil = (v: number) => `${(Math.max(0, v) / summe) * 100}%`;
  return (
    <Werk klasse="breit hdl" links={<>
      <Wahl label="So kommt die Ware zum Kunden" wert={w} onChange={setW} optionen={[{ w: "einzeln", t: "Einzeln aus Europa", z: "Jeder Verkauf eine Sendung" }, { w: "palette", t: "Auf Paletten", z: "An Ihre US-Gesellschaft" }]} />
      <Regler label="Verkaufswert in den USA" wert={vk} min={20} max={600} schritt={5} format={dl} onChange={setVk} />
      <Regler label="Wareneinsatz je Stück" wert={ware} min={3} max={250} format={euro} onChange={setWare} />
      <Regler label="Zollsatz, Ihre Annahme" wert={zoll} min={0} max={60} format={(n) => `${n} %`} onChange={setZoll} hilfe="Den Satz für Ihre Ware nennt das amerikanische Zolltarifverzeichnis." />
      <Regler label="Gebühren für Marktplatz und Zahlung" wert={geb} min={2} max={25} format={(n) => `${n} %`} onChange={setGeb} />
      <Regler label="Anteil Rücksendungen" wert={ret} min={0} max={50} format={(n) => `${n} %`} onChange={setRet} />
    </>} rechts={<>
      <Ergebnis label="Das bleibt Ihnen je Verkauf" zeile={a.rest < 0 ? "Mit diesen Zahlen legen Sie bei jedem Verkauf Geld dazu." : `${zahl(Math.max(0, (a.rest / vk) * 100))} % des Verkaufswerts, vor Werbung und eigenen Kosten.`}><Lauf wert={a.rest} format={dl} /></Ergebnis>
      <div className="hdl-schnitt" role="img" aria-label={`Von ${dl(vk)} gehen ab: ${a.s.map((x) => `${x.n} ${dl(x.v)}`).join(", ")}. Es bleiben ${dl(a.rest)}.`}>
        <svg className="hdl-deckel" viewBox="0 0 400 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 46 58 4H200V46Z" /><path className="b" d="M400 46 342 4H200V46Z" /></svg>
        <div className="hdl-karton"><div className="rest" style={{ height: anteil(a.rest) }}>{a.rest / summe > 0.07 && <><b>Ihnen</b><span>{dl(a.rest)}</span></>}</div>{[...a.s].reverse().map((x) => <div key={x.f} className={x.f} style={{ height: anteil(x.v) }}>{x.v / summe > LESBAR && <><b>{x.n}</b><span>{dl(x.v)}</span></>}</div>)}</div>
      </div>
      <Zeilen z={[...a.s.filter((x) => x.v / summe <= LESBAR).map((x) => [x.n, dl(x.v)] as [string, string]), [w === "einzeln" ? "Zum Vergleich: auf Paletten" : "Zum Vergleich: einzeln aus Europa", b.rest < 0 ? `${dl(-b.rest)} fehlen` : `${dl(b.rest)} bleiben`]]} />
      <p className="hdl-klein">Annahmen je Stück: Versand {w === "einzeln" ? "27\u00a0US\u2011$" : "9\u00a0US\u2011$, Fracht und Lager 6\u00a0US\u2011$"}, Rücksendung {dl(WEG[w].rueck)}. Zurückgekommene Ware zählt noch siebzig Prozent. {w === "palette" && "Übergabewert an die US-Gesellschaft: Wareneinsatz plus ein Viertel. "}Kurs vom 23.12.2026: 1 € = {"1,0678\u00a0US\u2011$"}.</p>
    </>} />
  );
}
