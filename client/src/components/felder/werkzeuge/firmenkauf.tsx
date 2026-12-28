// Firmenkauf: Kaufpreis auf drei Quellen verteilen, Tilgung je Jahr gegen das Ergebnis stellen (auch im schwachen Jahr). Ohne Zinsen, das steht im Ergebnis.
import { useState } from "react";
import { Lauf, Regler, Werk, euro } from "./teile";
import "./firmenkauf.css";

export default function KaufpreisStruktur() {
  const [kauf, setKauf] = useState(480000); const [ergebnis, setErgebnis] = useState(130000); const [eigen, setEigen] = useState(20); const [verk, setVerk] = useState(20); const [jBank, setJBank] = useState(10); const [jVerk, setJVerk] = useState(5); const [schwach, setSchwach] = useState(30);
  const v = Math.min(verk, 100 - eigen), bank = 100 - eigen - v; const teil = (p: number) => (kauf * p) / 100;
  const tBank = teil(bank) / jBank, tVerk = teil(v) / jVerk; const jahre = Array.from({ length: 15 }, (_, i) => ({ b: i < jBank ? tBank : 0, v: i < jVerk ? tVerk : 0 }));
  const last = Math.max(...jahre.map((j) => j.b + j.v)); const eng = ergebnis * (1 - schwach / 100); const rest = ergebnis - last, restEng = eng - last;
  const lage = last === 0 ? "frei" : restEng >= last * 0.25 ? "ja" : restEng >= 0 ? "eng" : rest >= 0 ? "wetter" : "nein";
  const URTEIL = { frei: ["Ohne Raten.", "Sie bringen den ganzen Kaufpreis selbst auf. Prüfen Sie, ob genug für das erste Jahr übrig bleibt."], ja: ["Der Betrieb trägt.", "Auch ein schwaches Jahr deckt die Tilgung mit Abstand. Zinsen und Steuern kommen noch hinzu."], eng: ["Er trägt, aber knapp.", "Im schwachen Jahr bleibt nach der Tilgung wenig für Zinsen und Steuern. Eine längere Laufzeit schafft Abstand."], wetter: ["Nur bei gutem Wetter.", "Ein schwaches Jahr reicht nicht für die Tilgung. Mehr eigene Mittel, längere Raten oder ein niedrigerer Kaufpreis ändern das."], nein: ["Dieser Aufbau trägt nicht.", "Die Tilgung liegt über dem Ergebnis. Hier beginnt die Verhandlung über den Kaufpreis."] }[lage];
  const W = 640, H = 300, max = Math.max(ergebnis, last, 1) * 1.12, y = (n: number) => H - (n / max) * H, bw = W / 15;
  return (
    <div className="fk-werk">
      <div className="fk-mittel" role="img" aria-label={`Kaufpreis ${euro(kauf)}: eigene Mittel ${euro(teil(eigen))}, Bank ${euro(teil(bank))}, Verkäufer ${euro(teil(v))}`}>
        {([["Eigene Mittel", eigen, "e"], ["Bank", bank, "b"], ["Verkäufer", v, "v"]] as const).map(([n, p, k]) => <div key={k} className={k} style={{ flexGrow: Math.max(p, 0.001) }} data-null={p === 0}><span>{n}</span><b>{euro(teil(p))}</b><em>{p} %</em></div>)}
      </div>
      <Werk links={<>
        <Regler label="Kaufpreis" wert={kauf} min={50000} max={3000000} schritt={10000} format={euro} onChange={setKauf} />
        <Regler label="Bereinigtes Ergebnis im Jahr" wert={ergebnis} min={10000} max={800000} schritt={5000} format={euro} onChange={setErgebnis} hilfe="Nach Ihrem eigenen Gehalt, vor Zinsen und Steuern" />
        <Regler label="Eigene Mittel" wert={eigen} min={0} max={100} schritt={5} format={(n) => `${n} %`} onChange={setEigen} />
        <Regler label="Darlehen des Verkäufers" wert={v} min={0} max={50} schritt={5} format={(n) => `${n} %`} onChange={setVerk} hilfe={`Den Rest von ${bank} % trägt die Bank.`} />
        <div className="fk-zwei"><Regler label="Bank, Jahre" wert={jBank} min={3} max={15} onChange={setJBank} /><Regler label="Verkäufer, Jahre" wert={jVerk} min={1} max={10} onChange={setJVerk} /></div>
        <Regler label="Ein schwaches Jahr: Ergebnis sinkt um" wert={schwach} min={0} max={80} schritt={5} format={(n) => `${n} %`} onChange={setSchwach} />
      </>} rechts={<>
        <div className={`fk-urteil ${lage}`} key={lage}><i aria-hidden="true" /><b>{URTEIL[0]}</b><p>{URTEIL[1]}</p></div>
        <svg className="fk-jahre" viewBox={`0 -8 ${W} ${H + 40}`} role="img" aria-label={`Tilgung im ersten Jahr ${euro(last)}, Ergebnis ${euro(ergebnis)}, schwaches Jahr ${euro(eng)}`}>
          {jahre.map((j, i) => <g key={i}><rect className="b" x={i * bw + 3} width={bw - 6} y={y(j.b)} height={Math.max(0, H - y(j.b))} /><rect className="v" x={i * bw + 3} width={bw - 6} y={y(j.b + j.v)} height={Math.max(0, y(j.b) - y(j.b + j.v))} />{(i === 0 || i === 4 || i === 9 || i === 14) && <text x={i * bw + bw / 2} y={H + 24} textAnchor="middle">{i + 1}</text>}</g>)}
          <line className="gut" x1="0" x2={W} y1={y(ergebnis)} y2={y(ergebnis)} /><line className="schwach" x1="0" x2={W} y1={y(eng)} y2={y(eng)} />
        </svg>
        <ul className="fk-legende"><li className="gut">Ergebnis {euro(ergebnis)}</li><li className="schwach">Schwaches Jahr {euro(eng)}</li><li className="b">Tilgung Bank {euro(tBank)}</li><li className="v">Tilgung Verkäufer {euro(tVerk)}</li></ul>
        <div className="wz-hinweis fk-rest"><p>Bleibt im ersten Jahr nach der Tilgung, für Zinsen, Steuern und Rücklagen</p><b className={rest < 0 ? "minus" : ""}><Lauf wert={rest} format={(n) => euro(n).replace("-", "−")} /></b><p>Im schwachen Jahr: {euro(restEng).replace("-", "−")}</p></div>
      </>} />
    </div>
  );
}
