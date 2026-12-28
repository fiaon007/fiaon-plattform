// Firmenkauf (englische Fassung): Kaufpreis auf drei Quellen verteilen, Tilgung je Jahr gegen das Ergebnis stellen (auch im schwachen Jahr). Ohne Zinsen, das steht im Ergebnis.
import { useState } from "react";
import { Lauf, Regler, Werk, euro, zahl } from "./teile";
import "../firmenkauf.css";

// Britische Schreibweise: Das Minus steht vor dem Währungszeichen (−€79,000), nicht dahinter.
const betrag = (n: number) => { const r = Math.round(n); return r < 0 ? `−${euro(-r)}` : euro(Math.abs(r)); };

export default function KaufpreisStruktur() {
  const [kauf, setKauf] = useState(480000); const [ergebnis, setErgebnis] = useState(130000); const [eigen, setEigen] = useState(20); const [verk, setVerk] = useState(20); const [jBank, setJBank] = useState(10); const [jVerk, setJVerk] = useState(5); const [schwach, setSchwach] = useState(30);
  const v = Math.min(verk, 100 - eigen), bank = 100 - eigen - v; const teil = (p: number) => (kauf * p) / 100;
  const tBank = teil(bank) / jBank, tVerk = teil(v) / jVerk; const jahre = Array.from({ length: 15 }, (_, i) => ({ b: i < jBank ? tBank : 0, v: i < jVerk ? tVerk : 0 }));
  const last = Math.max(...jahre.map((j) => j.b + j.v)); const eng = ergebnis * (1 - schwach / 100); const rest = ergebnis - last, restEng = eng - last;
  const lage = last === 0 ? "frei" : restEng >= last * 0.25 ? "ja" : restEng >= 0 ? "eng" : rest >= 0 ? "wetter" : "nein";
  const URTEIL = { frei: ["No instalments.", "You are paying the whole purchase sum yourself. Check whether enough is left over for the first year."], ja: ["The business holds up.", "Even a weak year covers the repayment with room to spare. Interest and taxes still come on top."], eng: ["It holds up, but only just.", "In a weak year little is left after repayment for interest and taxes. A longer term creates room."], wetter: ["Only in fair weather.", "A weak year does not cover the repayment. More funds of your own, longer instalments or a lower purchase sum change that."], nein: ["This structure does not hold up.", "The repayment is higher than the earnings. This is where the negotiation over the purchase sum begins."] }[lage];
  const W = 640, H = 300, max = Math.max(ergebnis, last, 1) * 1.12, y = (n: number) => H - (n / max) * H, bw = W / 15;
  return (
    <div className="fk-werk">
      <div className="fk-mittel" role="img" aria-label={`Purchase sum ${euro(kauf)}: own funds ${euro(teil(eigen))}, bank ${euro(teil(bank))}, seller ${euro(teil(v))}`}>
        {([["Own funds", eigen, "e"], ["Bank", bank, "b"], ["Seller", v, "v"]] as const).map(([n, p, k]) => <div key={k} className={k} style={{ flexGrow: Math.max(p, 0.001) }} data-null={p === 0}><span>{n}</span><b>{euro(teil(p))}</b><em>{p}%</em></div>)}
      </div>
      <Werk links={<>
        <Regler label="Purchase sum" wert={kauf} min={50000} max={3000000} schritt={10000} format={euro} onChange={setKauf} />
        <Regler label="Adjusted earnings a year" wert={ergebnis} min={10000} max={800000} schritt={5000} format={euro} onChange={setErgebnis} hilfe="After your own salary, before interest and taxes" />
        <Regler label="Own funds" wert={eigen} min={0} max={100} schritt={5} format={(n) => `${n}%`} onChange={setEigen} />
        <Regler label="Seller’s loan" wert={v} min={0} max={50} schritt={5} format={(n) => `${n}%`} onChange={setVerk} hilfe={`The bank carries the remaining ${bank}%.`} />
        <div className="fk-zwei"><Regler label="Bank, years" wert={jBank} min={3} max={15} format={(n) => zahl(n)} onChange={setJBank} /><Regler label="Seller, years" wert={jVerk} min={1} max={10} format={(n) => zahl(n)} onChange={setJVerk} /></div>
        <Regler label="A weak year: earnings fall by" wert={schwach} min={0} max={80} schritt={5} format={(n) => `${n}%`} onChange={setSchwach} />
      </>} rechts={<>
        <div className={`fk-urteil ${lage}`} key={lage}><i aria-hidden="true" /><b>{URTEIL[0]}</b><p>{URTEIL[1]}</p></div>
        <svg className="fk-jahre" viewBox={`0 -8 ${W} ${H + 40}`} role="img" aria-label={`Repayment in the first year ${euro(last)}, earnings ${euro(ergebnis)}, weak year ${euro(eng)}`}>
          {jahre.map((j, i) => <g key={i}><rect className="b" x={i * bw + 3} width={bw - 6} y={y(j.b)} height={Math.max(0, H - y(j.b))} /><rect className="v" x={i * bw + 3} width={bw - 6} y={y(j.b + j.v)} height={Math.max(0, y(j.b) - y(j.b + j.v))} />{(i === 0 || i === 4 || i === 9 || i === 14) && <text x={i * bw + bw / 2} y={H + 24} textAnchor="middle">{i + 1}</text>}</g>)}
          <line className="gut" x1="0" x2={W} y1={y(ergebnis)} y2={y(ergebnis)} /><line className="schwach" x1="0" x2={W} y1={y(eng)} y2={y(eng)} />
        </svg>
        <ul className="fk-legende"><li className="gut">Earnings {euro(ergebnis)}</li><li className="schwach">Weak year {euro(eng)}</li><li className="b">Repayment to the bank {euro(tBank)}</li><li className="v">Repayment to the seller {euro(tVerk)}</li></ul>
        <div className="wz-hinweis fk-rest"><p>Left in the first year after repayment, for interest, taxes and reserves</p><b className={rest < 0 ? "minus" : ""}><Lauf wert={rest} format={betrag} /></b><p>In a weak year: {betrag(restEng)}</p></div>
      </>} />
    </div>
  );
}
