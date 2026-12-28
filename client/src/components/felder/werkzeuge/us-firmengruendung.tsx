import { useState } from "react";
import { Lauf, Wahl, zahl } from "./teile";
import { Szene } from "../welt";
import "./us-firmengruendung.css";

// Amtliche Gebühren der Staaten, mit Cent wo es welche gibt (Florida 138,75).
const geld = (n: number, stellen = n % 1 ? 2 : 0) => `${zahl(n, stellen)}\u00a0US\u2011$`;
type S = "delaware" | "florida" | "wyoming";
// ab: „mindestens “, wenn der Staat nur einen Mindestbetrag nennt; erste: wann die Jahresgebühr das erste Mal fällig wird.
const STAATEN: Record<S, { name: string; zeile: string; gruendung: number; jahr: number; ab: string; jahrName: string; erste: string; frist: string; dauer: string; plus: string[]; minus: string[] }> = {
  delaware: { name: "Delaware", zeile: "Vertraut und planbar", gruendung: 110, jahr: 400, ab: "", jahrName: "Jahressteuer (Annual Tax)", erste: "Die erste Jahressteuer ist am 1. Juni des Folgejahres fällig.", frist: "1. Juni", dauer: "Mit Express in der Regel ein bis zwei Werktage", plus: ["Banken und Investoren kennen den Staat", "Eigenes Gericht für Gesellschaftssachen", "Express für einen festen Zeitplan"], minus: ["Höchste Jahressteuer der drei Staaten", "Tätigkeit in einem anderen Staat wird dort zusätzlich registriert"] },
  florida: { name: "Florida", zeile: "Geschäft vor Ort", gruendung: 125, jahr: 138.75, ab: "", jahrName: "mit dem Jahresbericht (Annual Report)", erste: "Der erste Jahresbericht ist im Folgejahr bis zum 1. Mai fällig.", frist: "1. Mai", dauer: "Derzeit oft rund zwei Wochen", plus: ["Angemeldet, wo Sie tätig sind", "Passt zu Instituten mit Filialen in Florida", "Moderate Jahresgebühr"], minus: ["Längere Eintragung, kein Express", "Nach dem 1. Mai kommen 400\u00a0US\u2011$ Verspätungsgebühr hinzu"] },
  wyoming: { name: "Wyoming", zeile: "Niedrige laufende Kosten", gruendung: 100, jahr: 60, ab: "mindestens ", jahrName: "mit dem Jahresbericht (License Tax)", erste: "Der erste Jahresbericht ist im Folgejahr fällig.", frist: "Erster Tag des Gründungsmonats", dauer: "Online in der Regel am selben Tag, per Post binnen fünfzehn Werktagen", plus: ["Niedrigste Jahresgebühr der drei Staaten", "Gesellschafter stehen nicht im öffentlichen Register", "Kurze Eintragung"], minus: ["Manche Institute sehen ohne Geschäft vor Ort genauer hin", "Banken weniger vertraut als Delaware"] },
};
type Z = "partner" | "vorort" | "online" | "halten"; type W = "zeit" | "kosten" | "bank" | "privat";
const PUNKTE: Record<Z | W, Record<S, number>> = {
  partner: { delaware: 3, florida: 1, wyoming: 1 }, vorort: { delaware: 0, florida: 4, wyoming: 0 }, online: { delaware: 2, florida: 1, wyoming: 3 }, halten: { delaware: 2, florida: 0, wyoming: 3 },
  zeit: { delaware: 2, florida: 0, wyoming: 2 }, kosten: { delaware: 0, florida: 1, wyoming: 3 }, bank: { delaware: 3, florida: 2, wyoming: 0 }, privat: { delaware: 1, florida: 0, wyoming: 3 },
};
const WARUM: Record<Z | W, Record<S, string>> = {
  partner: { delaware: "Große US\u2011Partner und Investoren kennen das Recht von Delaware und fragen selten nach.", florida: "", wyoming: "" }, vorort: { delaware: "", florida: "Ihr Geschäft liegt in Florida, die Gesellschaft auch.", wyoming: "" },
  online: { delaware: "Wer online verkauft, ist auf Zahlungsdienste angewiesen. Delaware kennen sie gut.", florida: "", wyoming: "Ohne Geschäft vor Ort bleiben die laufenden Kosten niedrig." }, halten: { delaware: "Beteiligungen lassen sich mit bekanntem Gesellschaftsrecht ordnen.", florida: "", wyoming: "Eine ruhige Gesellschaft braucht vor allem niedrige Jahreskosten." },
  zeit: { delaware: "Der Express macht den Termin planbar.", florida: "", wyoming: "Online eingetragen wird in der Regel am selben Tag." }, kosten: { delaware: "", florida: "Die Jahresgebühr bleibt überschaubar.", wyoming: "Kein anderer der drei Staaten kostet im Jahr weniger." },
  bank: { delaware: "", florida: "Für Termine in Filialen in Florida der direkte Weg.", wyoming: "" }, privat: { delaware: "Die Urkunde nennt die Gesellschafter in der Regel nicht.", florida: "", wyoming: "Die Gesellschafter stehen nicht im Register." },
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
        <dl><div><dt>Eintragung</dt><dd>{S0.dauer}</dd></div><div><dt>Gründungsgebühr des Staats</dt><dd>{geld(S0.gruendung)}</dd></div><div><dt>Jährlich an den Staat</dt><dd>{`${S0.ab}${geld(S0.jahr)} ${S0.jahrName}`}</dd></div><div><dt>Frist im Jahr</dt><dd>{S0.frist}</dd></div><div className="summe"><dt>Staatsgebühren in den ersten drei Kalenderjahren</dt><dd><Lauf wert={S0.gruendung + 2 * S0.jahr} format={(n) => `${S0.ab}${geld(n, S0.jahr % 1 ? 2 : 0)}`} /></dd><dd className="us-rechnung">{`${geld(S0.gruendung)} bei der Gründung, danach zweimal ${S0.ab}${geld(S0.jahr)}. ${S0.erste}`}</dd></div></dl>
      </div>
    </div>
  );
}
