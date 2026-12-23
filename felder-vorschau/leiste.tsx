import { useState } from "react";
import "./leiste.css";
export function VorschauLeiste({ ort }: { ort: string }) {
  const [offen, setOffen] = useState(false);
  return (
    <div className={`vl ${offen ? "offen" : ""}`}>
      {offen && <div className="vl-in"><p>Nur für Justin. Nichts davon ist live.</p>
        <div><a href="#">Zurück zur Auswahl</a><a href="#leistungen" aria-current={ort === "leistungen"}>Alle Leistungen</a><a href="#banner" aria-current={/^banner/.test(ort)}>Banner</a></div></div>}
      <button type="button" className="vl-auf" aria-expanded={offen} onClick={() => setOffen(!offen)}>{offen ? "Zuklappen" : "Vorschau-Menü"}</button>
    </div>
  );
}
