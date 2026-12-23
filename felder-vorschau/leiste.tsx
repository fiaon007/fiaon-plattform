import { useState } from "react";
import "./leiste.css";
export function VorschauLeiste({ ort, honorare, setHonorare }: { ort: string; honorare: boolean; setHonorare: (x: boolean) => void }) {
  const [offen, setOffen] = useState(false);
  return (
    <div className={`vl ${offen ? "offen" : ""}`}>
      {offen && <div className="vl-in"><p>Nur für Justin. Nichts davon ist live.</p>
        <div><a href="#">Zurück zur Auswahl</a><a href="#leistungen" aria-current={ort === "leistungen"}>Alle Leistungen</a>{[1, 2, 3].map((n) => <a key={n} href={`#banner-${n}`} aria-current={ort === `banner-${n}`}>Banner {n}</a>)}</div>
        <button type="button" onClick={() => setHonorare(!honorare)}>Honorare auf den Seiten: <b>{honorare ? "sichtbar" : "ausgeblendet"}</b></button></div>}
      <button type="button" className="vl-auf" aria-expanded={offen} onClick={() => setOffen(!offen)}>{offen ? "Zuklappen" : "Vorschau-Menü"}</button>
    </div>
  );
}
