import { useState } from "react";
import { Lauf, Wahl, zahl } from "./teile";
import { Szene } from "../../welt";
import "../us-firmengruendung.css";

// Amtliche Gebühren der Staaten, mit Cent wo es welche gibt (Florida 138.75).
const geld = (n: number, stellen = n % 1 ? 2 : 0) => `US$${zahl(n, stellen)}`;
type S = "delaware" | "florida" | "wyoming";
// ab: „at least “, wenn der Staat nur einen Mindestbetrag nennt; erste: wann die Jahresgebühr das erste Mal fällig wird.
const STAATEN: Record<S, { name: string; zeile: string; gruendung: number; jahr: number; ab: string; jahrName: string; erste: string; frist: string; dauer: string; plus: string[]; minus: string[] }> = {
  delaware: { name: "Delaware", zeile: "Familiar and predictable", gruendung: 110, jahr: 400, ab: "", jahrName: "annual tax", erste: "The first annual tax is due on 1 June of the following year.", frist: "1 June", dauer: "With the express service, generally one to two working days", plus: ["Banks and investors know the state", "Its own court for company matters", "Express service for a fixed timetable"], minus: ["Highest annual tax of the three states", "Activity in another state is registered there in addition"] },
  florida: { name: "Florida", zeile: "Business in the state", gruendung: 125, jahr: 138.75, ab: "", jahrName: "with the annual report", erste: "The first annual report is due by 1 May of the following year.", frist: "1 May", dauer: "At present often about two weeks", plus: ["Filed where you operate", "Suits institutions with branches in Florida", "Moderate annual fee"], minus: ["Longer registration, no express service", "After 1 May a late fee of US$400 is added"] },
  wyoming: { name: "Wyoming", zeile: "Low running costs", gruendung: 100, jahr: 60, ab: "at least ", jahrName: "with the annual report (license tax)", erste: "The first annual report is due in the following year.", frist: "First day of the month of formation", dauer: "Online generally the same day, by post within fifteen working days", plus: ["Lowest annual fee of the three states", "Members are not listed in the public register", "Short registration"], minus: ["Some institutions look more closely where there is no business in the state", "Less familiar to banks than Delaware"] },
};
type Z = "partner" | "vorort" | "online" | "halten"; type W = "zeit" | "kosten" | "bank" | "privat";
const PUNKTE: Record<Z | W, Record<S, number>> = {
  partner: { delaware: 3, florida: 1, wyoming: 1 }, vorort: { delaware: 0, florida: 4, wyoming: 0 }, online: { delaware: 2, florida: 1, wyoming: 3 }, halten: { delaware: 2, florida: 0, wyoming: 3 },
  zeit: { delaware: 2, florida: 0, wyoming: 2 }, kosten: { delaware: 0, florida: 1, wyoming: 3 }, bank: { delaware: 3, florida: 2, wyoming: 0 }, privat: { delaware: 1, florida: 0, wyoming: 3 },
};
const WARUM: Record<Z | W, Record<S, string>> = {
  partner: { delaware: "Large US partners and investors know Delaware law and rarely have questions.", florida: "", wyoming: "" }, vorort: { delaware: "", florida: "Your business is in Florida, and so is the company.", wyoming: "" },
  online: { delaware: "If you sell online, you depend on payment services. They know Delaware well.", florida: "", wyoming: "Without business in the state, the running costs stay low." }, halten: { delaware: "Stakes can be arranged under well-known company law.", florida: "", wyoming: "A quiet company needs low annual costs above all." },
  zeit: { delaware: "The express service makes the date plannable.", florida: "", wyoming: "Online filings are generally registered the same day." }, kosten: { delaware: "", florida: "The annual fee stays moderate.", wyoming: "Neither of the other two states costs less per year." },
  bank: { delaware: "", florida: "For appointments at branches in Florida, the direct route.", wyoming: "" }, privat: { delaware: "The certificate does not, as a rule, name the members.", florida: "", wyoming: "The members are not in the register." },
};
export default function StaatWahl() {
  const [z, setZ] = useState<Z>("partner"); const [w, setW] = useState<W>("bank"); const [von, setVon] = useState<S | null>(null);
  const summe = (s: S) => PUNKTE[z][s] + PUNKTE[w][s]; const rang = (Object.keys(STAATEN) as S[]).sort((a, b) => summe(b) - summe(a)); const passt = rang[0]; const auf = von ?? passt; const S0 = STAATEN[auf];
  const gruende = [WARUM[z][auf], WARUM[w][auf]].filter(Boolean);
  return (
    <div className="us">
      <div className="us-fragen">
        <Wahl label="What does your company plan to do?" wert={z} onChange={(x) => { setZ(x); setVon(null); }} optionen={[{ w: "partner", t: "Contracts with US partners" }, { w: "vorort", t: "Business in Florida" }, { w: "online", t: "Selling online" }, { w: "halten", t: "Holding stakes" }]} />
        <Wahl label="What matters most to you?" wert={w} onChange={(x) => { setW(x); setVon(null); }} optionen={[{ w: "bank", t: "Familiar to banks" }, { w: "zeit", t: "Fixed timetable" }, { w: "kosten", t: "Low annual costs" }, { w: "privat", t: "Discretion in the register" }]} />
      </div>
      <div className="us-staaten" role="tablist" aria-label="States">{(Object.keys(STAATEN) as S[]).map((s) => <button type="button" role="tab" aria-selected={s === auf} aria-controls="us-blatt" key={s} className={s === auf ? "offen" : ""} onClick={() => setVon(s)}><Szene bild={s} film={s} /><span className="us-name"><b>{STAATEN[s].name}</b><em>{STAATEN[s].zeile}</em></span>{s === passt && <span className="us-passt">Fits your answers</span>}</button>)}</div>
      <div className="us-blatt" id="us-blatt" role="tabpanel" aria-live="polite" key={auf}>
        <div className="us-warum"><h3>{S0.name}</h3>{(gruende.length ? gruende : ["Another state fits your answers better. Here you see what speaks for this one."]).map((t) => <p key={t}>{t}</p>)}</div>
        <div><h4>In favour</h4><ul className="plus">{S0.plus.map((t) => <li key={t}>{t}</li>)}</ul><h4>Against</h4><ul className="minus">{S0.minus.map((t) => <li key={t}>{t}</li>)}</ul></div>
        <dl><div><dt>Registration</dt><dd>{S0.dauer}</dd></div><div><dt>State formation fee</dt><dd>{geld(S0.gruendung)}</dd></div><div><dt>Annually to the state</dt><dd>{`${S0.ab}${geld(S0.jahr)} ${S0.jahrName}`}</dd></div><div><dt>Deadline each year</dt><dd>{S0.frist}</dd></div><div className="summe"><dt>State fees in the first three calendar years</dt><dd><Lauf wert={S0.gruendung + 2 * S0.jahr} format={(n) => `${S0.ab}${geld(n, S0.jahr % 1 ? 2 : 0)}`} /></dd><dd className="us-rechnung">{`${geld(S0.gruendung)} on formation, then ${S0.ab}${geld(S0.jahr)} twice. ${S0.erste}`}</dd></div></dl>
      </div>
    </div>
  );
}
