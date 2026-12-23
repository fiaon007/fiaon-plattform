import { useState } from "react";
import { Lauf, Wahl, dollar } from "./teile";
import { Szene } from "../welt";
import "./us-firmengruendung.css";

type S = "delaware" | "florida" | "wyoming";
const STAATEN: Record<S, { name: string; zeile: string; gruendung: number; jahr: number; jahrText: string; frist: string; dauer: string; plus: string[]; minus: string[] }> = {
  delaware: { name: "Delaware", zeile: "Vertraut und planbar", gruendung: 110, jahr: 400, jahrText: "400 $ Annual Tax", frist: "1. Juni", dauer: "Mit Express in der Regel ein bis zwei Werktage", plus: ["Banken und Investoren kennen den Staat", "Eigenes Gericht für Gesellschaftssachen", "Express für einen festen Zeitplan"], minus: ["Höchste Jahressteuer der drei Staaten", "Tätigkeit in einem anderen Staat wird dort zusätzlich registriert"] },
  florida: { name: "Florida", zeile: "Geschäft vor Ort", gruendung: 125, jahr: 138.75, jahrText: "138,75 $ Annual Report", frist: "1. Mai", dauer: "Derzeit oft rund zwei Wochen", plus: ["Angemeldet, wo Sie tätig sind", "Passt zu Instituten mit Filialen in Florida", "Moderate Jahresgebühr"], minus: ["Längere Eintragung, kein Express", "Nach dem 1. Mai kommen 400 $ Verspätungsgebühr hinzu"] },
  wyoming: { name: "Wyoming", zeile: "Niedrige laufende Kosten", gruendung: 100, jahr: 60, jahrText: "mindestens 60 $ Annual Report", frist: "Erster Tag des Gründungsmonats", dauer: "Online in der Regel am selben Tag, per Post binnen fünfzehn Werktagen", plus: ["Niedrigste Jahresgebühr der drei Staaten", "Gesellschafter stehen nicht im öffentlichen Register", "Kurze Eintragung"], minus: ["Manche Institute sehen ohne Geschäft vor Ort genauer hin", "Banken weniger vertraut als Delaware"] },
};
type Z = "partner" | "vorort" | "online" | "halten"; type W = "zeit" | "kosten" | "bank" | "privat";
const PUNKTE: Record<Z | W, Record<S, number>> = {
  partner: { delaware: 3, florida: 1, wyoming: 1 }, vorort: { delaware: 0, florida: 4, wyoming: 0 }, online: { delaware: 2, florida: 1, wyoming: 3 }, halten: { delaware: 2, florida: 0, wyoming: 3 },
  zeit: { delaware: 2, florida: 0, wyoming: 2 }, kosten: { delaware: 0, florida: 1, wyoming: 3 }, bank: { delaware: 3, florida: 2, wyoming: 0 }, privat: { delaware: 1, florida: 0, wyoming: 3 },
};
const WARUM: Record<Z | W, Record<S, string>> = {
  partner: { delaware: "Große US-Partner und Investoren lesen Delaware ohne Rückfragen.", florida: "", wyoming: "" }, vorort: { delaware: "", florida: "Ihr Geschäft liegt in Florida, die Gesellschaft auch.", wyoming: "" },
  online: { delaware: "Für Verkauf ohne festen Ort zählt die Bekanntheit bei Zahlungspartnern.", florida: "", wyoming: "Ohne Geschäft vor Ort bleiben die laufenden Kosten niedrig." }, halten: { delaware: "Beteiligungen lassen sich mit bekanntem Gesellschaftsrecht ordnen.", florida: "", wyoming: "Eine ruhige Gesellschaft braucht vor allem niedrige Jahreskosten." },
  zeit: { delaware: "Der Express macht den Termin planbar.", florida: "", wyoming: "Online eingetragen wird in der Regel am selben Tag." }, kosten: { delaware: "", florida: "Die Jahresgebühr bleibt überschaubar.", wyoming: "Kein anderer der drei Staaten kostet im Jahr weniger." },
  bank: { delaware: "Banken ist der Staat vertraut.", florida: "Für Termine in Filialen in Florida der direkte Weg.", wyoming: "" }, privat: { delaware: "Die Urkunde nennt die Gesellschafter in der Regel nicht.", florida: "", wyoming: "Die Gesellschafter stehen nicht im Register." },
};
export default function StaatWahl() {
  const [z, setZ] = useState<Z>("partner"); const [w, setW] = useState<W>("bank"); const [von, setVon] = useState<S | null>(null);
  const summe = (s: S) => PUNKTE[z][s] + PUNKTE[w][s]; const rang = (Object.keys(STAATEN) as S[]).sort((a, b) => summe(b) - summe(a)); const passt = rang[0]; const auf = von ?? passt; const S0 = STAATEN[auf];
  const gruende = [WARUM[z][auf], WARUM[w][auf]].filter(Boolean);
  return (
    <div className="us">
      <div className="us-fragen">
        <Wahl label="Was hat Ihre Gesellschaft vor?" wert={z} onChange={(x) => { setZ(x); setVon(null); }} optionen={[{ w: "partner", t: "Verträge mit US-Partnern" }, { w: "vorort", t: "Geschäft in Florida" }, { w: "online", t: "Online verkaufen" }, { w: "halten", t: "Beteiligungen halten" }]} />
        <Wahl label="Was zählt für Sie am meisten?" wert={w} onChange={(x) => { setW(x); setVon(null); }} optionen={[{ w: "bank", t: "Vertraut bei Banken" }, { w: "zeit", t: "Fester Zeitplan" }, { w: "kosten", t: "Niedrige Jahreskosten" }, { w: "privat", t: "Zurückhaltung im Register" }]} />
      </div>
      <div className="us-staaten" role="tablist" aria-label="Bundesstaaten">{(Object.keys(STAATEN) as S[]).map((s) => <button type="button" role="tab" aria-selected={s === auf} aria-controls="us-blatt" key={s} className={s === auf ? "offen" : ""} onClick={() => setVon(s)}><Szene bild={s} film={s} /><span className="us-name"><b>{STAATEN[s].name}</b><em>{STAATEN[s].zeile}</em></span>{s === passt && <span className="us-passt">Passt zu Ihren Angaben</span>}</button>)}</div>
      <div className="us-blatt" id="us-blatt" role="tabpanel" aria-live="polite" key={auf}>
        <div className="us-warum"><h3>{S0.name}</h3>{(gruende.length ? gruende : ["Zu Ihren Angaben passt ein anderer Staat besser. Hier sehen Sie, was für diesen spricht."]).map((t) => <p key={t}>{t}</p>)}</div>
        <div><h4>Dafür spricht</h4><ul className="plus">{S0.plus.map((t) => <li key={t}>{t}</li>)}</ul><h4>Dagegen spricht</h4><ul className="minus">{S0.minus.map((t) => <li key={t}>{t}</li>)}</ul></div>
        <dl><div><dt>Eintragung</dt><dd>{S0.dauer}</dd></div><div><dt>Gründungsgebühr des Staats</dt><dd>{dollar(S0.gruendung)}</dd></div><div><dt>Jährlich an den Staat</dt><dd>{S0.jahrText}</dd></div><div><dt>Frist im Jahr</dt><dd>{S0.frist}</dd></div><div className="summe"><dt>Staatsgebühren in den ersten drei Kalenderjahren</dt><dd><Lauf wert={S0.gruendung + 2 * S0.jahr} format={(n) => `${auf === "wyoming" ? "mindestens " : ""}${dollar(n)}`} /></dd></div></dl>
      </div>
    </div>
  );
}
