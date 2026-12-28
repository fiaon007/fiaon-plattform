import { useState } from "react";
import { useBild } from "../welt";
import { Haken, Wahl } from "./teile";
import "./gesellschaften-international.css";

type Land = "us" | "uk" | "ee" | "ch" | "ae"; type Ziel = "usa" | "uk" | "eu" | "ch" | "golf" | "halten"; type Stand = 2 | 1 | 0;
const L: Record<Land, { name: string; form: string; bild: string; kapital: string; vertretung: string; jahr: string; schritt: string }> = {
  us: { name: "USA", form: "LLC", bild: "miami", kapital: "Kein Mindestkapital für die LLC", vertretung: "Kein Wohnsitz nötig, Zustelladresse (Registered Agent) im Bundesstaat", jahr: "Meldung an die Steuerbehörde IRS, Bericht oder Steuer des Bundesstaats", schritt: "Bundesstaat wählen: Delaware, Florida oder Wyoming" },
  uk: { name: "Großbritannien", form: "Limited", bild: "london", kapital: "Ein Geschäftsanteil genügt, etwa zu 1 £", vertretung: "Director darf im Ausland leben, Anschrift im Land", jahr: "Jahresabschluss, Bestätigung der Firmendaten, Steuererklärung", schritt: "Identität beim Register Companies House bestätigen" },
  ee: { name: "Estland", form: "OÜ", bild: "tallinn", kapital: "0,01 € je Gesellschafter", vertretung: "Aus dem Ausland möglich, meist mit Kontaktperson", jahr: "Jahresbericht binnen sechs Monaten nach Jahresende", schritt: "e-Residency beantragen und Karte abholen" },
  ch: { name: "Schweiz", form: "GmbH", bild: "zuerich", kapital: "20.000 CHF, voll einbezahlt", vertretung: "Eine Person mit Wohnsitz in der Schweiz", jahr: "Buchführung, Jahresrechnung, Steuererklärung", schritt: "Vertretung klären, dann Notar und Einzahlung des Kapitals" },
  ae: { name: "Emirate", form: "Free Zone oder Mainland", bild: "dubai", kapital: "Je nach Zone und Tätigkeit", vertretung: "Manager je nach Lizenz, Termine vor Ort einplanen", jahr: "Lizenz erneuern, Steuererklärung einreichen", schritt: "Tätigkeit festlegen, danach Zone und Lizenz" },
};
const PASST: Record<Ziel, Partial<Record<Land, Stand>>> = { usa: { us: 2 }, uk: { uk: 2 }, eu: { ee: 2, uk: 1, ch: 1 }, ch: { ch: 2 }, golf: { ae: 2 }, halten: { ch: 2, uk: 2, ee: 2, ae: 1, us: 1 } };
const WORT = ["passt nicht", "zu klären", "passt"]; const KRIT = ["Ziel", "Kapital", "Vor Ort", "Fristen"];

export function reihung(ziel: Ziel, kapital: boolean, person: boolean, reise: boolean, wenig: boolean) {
  return (Object.keys(L) as Land[]).map((k, i) => {
    const w: Stand[] = [PASST[ziel][k] ?? 0, k === "ch" ? (kapital ? 2 : 0) : k === "ae" ? 1 : 2, k === "ch" ? (person ? 2 : 0) : k === "ae" ? (reise ? 2 : 0) : k === "ee" ? (reise ? 2 : 1) : 2, !wenig || k === "us" || k === "ee" ? 2 : 1];
    return { k, i, w, p: w[0] * 3 + w[1] + w[2] + w[3], ja: w.filter((x) => x === 2).length };
  }).sort((a, b) => b.p - a.p || b.ja - a.ja || a.i - b.i);
}
export default function Laendervergleich() { const bild = useBild();
  const [ziel, setZiel] = useState<Ziel>("eu"); const [kapital, setKapital] = useState(false); const [person, setPerson] = useState(false); const [reise, setReise] = useState(true); const [wenig, setWenig] = useState("w"); const [offen, setOffen] = useState<Land | null>(null);
  const r = reihung(ziel, kapital, person, reise, wenig === "w"); const auf = offen ?? r[0].k; const d = L[auf]; const mach = <T,>(f: (x: T) => void) => (x: T) => { f(x); setOffen(null); };
  return (
    <div className="lv">
      <div className="lv-wahl">
        <Wahl label="Wozu dient die Gesellschaft?" wert={ziel} onChange={mach(setZiel)} optionen={[{ w: "eu", t: "Digitales Geschäft", z: "Kundschaft in der EU" }, { w: "usa", t: "Verkauf in die USA", z: "Dollar, US-Verträge" }, { w: "uk", t: "Verkauf nach Großbritannien", z: "Pfund, britische Verträge" }, { w: "ch", t: "Geschäft in der Schweiz", z: "Team oder Kundschaft dort" }, { w: "golf", t: "Geschäft am Golf", z: "Handel, Projekte, Dienste" }, { w: "halten", t: "Beteiligungen halten", z: "Holding über Töchtern" }]} />
        <div className="lv-haken"><p>Was ist möglich?</p>
          <Haken label="20.000 CHF Stammkapital einzahlen" an={kapital} onChange={mach(setKapital)} /><Haken label="Eine Person mit Schweizer Wohnsitz vertritt die Firma" an={person} onChange={mach(setPerson)} /><Haken label="Für Termine reisen" an={reise} onChange={mach(setReise)} /></div>
        <Wahl label="Verwaltung im Jahr" wert={wenig} onChange={mach(setWenig)} optionen={[{ w: "w", t: "So wenig wie möglich" }, { w: "z", t: "Zweitrangig" }]} />
      </div>
      <div className="lv-plaetze">
        <div className="lv-kopf" aria-hidden="true"><span>Standort</span>{KRIT.map((k) => <span key={k}>{k}</span>)}</div>
        <div className="lv-liste">{(Object.keys(L) as Land[]).map((k) => { const n = r.findIndex((x) => x.k === k), e = r[n]; return (
          <button key={k} type="button" aria-expanded={auf === k} style={{ transform: `translateY(${n * 100}%)`, zIndex: 9 - n }} className={auf === k ? "lv-auf" : ""} onClick={() => setOffen(k)}>
            <img src={bild(L[k].bild, true)} alt="" loading="lazy" /><span className="lv-name"><b>{L[k].name}</b><em>{L[k].form}</em></span>
            {e.w.map((w, j) => <i key={KRIT[j]} data-w={w}><u className="lv-nur">{KRIT[j]}: {WORT[w]}</u></i>)}
          </button>); })}</div>
        <p className="lv-zeichen" aria-hidden="true"><i data-w="2" />passt<i data-w="1" />zu klären<i data-w="0" />passt nicht</p>
      </div>
      <div className="lv-blatt" aria-live="polite" key={auf}><div><span>{offen && offen !== r[0].k ? "Ihre Auswahl" : "An erster Stelle"}</span><h3>{d.name}</h3><p>{d.form}</p></div>
        <dl>{[["Stammkapital", d.kapital], ["Vertretung", d.vertretung], ["Jedes Jahr", d.jahr], ["Erster Schritt", d.schritt]].map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div>
    </div>
  );
}
