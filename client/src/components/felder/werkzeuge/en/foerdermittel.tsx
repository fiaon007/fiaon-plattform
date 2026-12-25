import { useState } from "react";
import { Regler, Wahl, Werk, euro } from "./teile";
import "../foerdermittel.css";

type V = "maschine" | "energie" | "forschung" | "digital" | "wissen"; type G = "klein" | "mittel" | "gross"; type B = "offen" | "angebot" | "begonnen";
type Stand = "passt" | "pruefen" | "pause" | "nein";
interface Treffer { name: string; stelle: string; stand: Stand; grund: string; zuschuss?: string; url: string }
/** Kürzel, Name, Spalte, Zeile, GRW-Mittel laut Koordinierungsrahmen ab Januar 2026 */
const LAND: [string, string, number, number, boolean][] = [
  ["SH", "Schleswig-Holstein", 3, 1, true], ["HB", "Bremen", 2, 2, true], ["HH", "Hamburg", 3, 2, false], ["MV", "Mecklenburg-Western Pomerania", 4, 2, true], ["NI", "Lower Saxony", 2, 3, true], ["ST", "Saxony-Anhalt", 3, 3, true], ["BB", "Brandenburg", 4, 3, true], ["BE", "Berlin", 5, 3, true],
  ["NW", "North Rhine-Westphalia", 1, 4, true], ["HE", "Hesse", 2, 4, true], ["TH", "Thuringia", 3, 4, true], ["SN", "Saxony", 4, 4, true], ["RP", "Rhineland-Palatinate", 1, 5, true], ["BW", "Baden-Württemberg", 2, 5, false], ["BY", "Bavaria", 3, 5, true], ["SL", "Saarland", 1, 6, true],
];
const OST = ["MV", "ST", "BB", "BE", "TH", "SN"];
const U = {
  grw: "https://www.bundeswirtschaftsministerium.de/Redaktion/DE/Downloads/G/koordinierungsrahmen-der-grw-ab-januar-2026.pdf?__blob=publicationFile&v=1",
  kfw: "https://www.kfw.de/inlandsfoerderung/Unternehmen/Gr%C3%BCndung-und-Nachfolge/F%C3%B6rderprodukte/ERP-F%C3%B6rderkredit-KMU-(365-366)/",
  m1: "https://www.bafa.de/DE/Energie/Energieeffizienz/Energieeffizienz_und_Prozesswaerme/Modul1_Querschnittstechnologien/modul1_querschnittstechnologien_node.html",
  m3: "https://www.bafa.de/DE/Energie/Energieeffizienz/Energieeffizienz_und_Prozesswaerme/Modul3_Energiemanagementsysteme/modul3_energiemanagementsysteme_node.html",
  fz: "https://www.bescheinigung-forschungszulage.de/neu-hier",
  zim: "https://www.zim.de/ZIM/Redaktion/DE/Meldungen/2026/3/2026-07-07-befristeter-antragsstopp.html",
  ub: "https://www.bafa.de/DE/Wirtschaft/Beratung_Finanzierung/Unternehmensberatung/unternehmensberatung_node.html",
  fdb: "https://www.foerderdatenbank.de/",
};
function suche(v: V, l: string, g: G, b: B, k: number): Treffer[] {
  const [, name, , , grw] = LAND.find((x) => x[0] === l)!; const zu = b === "begonnen"; const t: Treffer[] = [];
  const spaet = "The first contract has already been concluded. For this project the route is, as a rule, closed.";
  if (v === "maschine") {
    t.push({ name: "Regional investment grant (GRW)", stelle: "Federal government and state", url: U.grw, stand: !grw ? "nein" : zu ? "nein" : "pruefen", grund: !grw ? `${name} is not on the list of states with funds from this programme.` : zu ? spaet : g === "gross" ? "Tighter conditions apply to large companies. Location and type of investment must fit." : OST.includes(l) ? "Your federal state awards these grants. Region, sector and new jobs remain to be clarified." : l === "HB" ? "The whole of Bremen is an assisted area. Whether Bremen or Bremerhaven determines the amount." : `In ${name} only in selected regions. The postcode of the site is what decides.` });
  }
  if (v === "energie") {
    const q = g === "klein" ? 0.25 : 0.2; const w = Math.min(200000, k * q);
    t.push({ name: "Efficient motors, pumps, compressed air", stelle: "BAFA, Module 1", url: U.m1, stand: g === "gross" || zu ? "nein" : "passt", grund: g === "gross" ? "This module is aimed only at small and medium-sized companies." : zu ? spaet : "What is replaced is equipment of your own that has been running for at least five years. The contract may be signed only once the decision notice has arrived.", zuschuss: g === "gross" || zu ? undefined : `${euro(k)} × ${q * 100}% = ${euro(k * q)}${k * q > w ? `, capped at ${euro(w)}` : ""}` });
  }
  if (v === "energie" || v === "digital") {
    const q = g === "klein" ? 0.45 : g === "mittel" ? 0.35 : 0.25;
    t.push({ name: "Sensors and energy management", stelle: "BAFA, Module 3", url: U.m3, stand: zu ? "nein" : v === "energie" ? "passt" : "pruefen", grund: zu ? spaet : v === "energie" ? "For metering equipment and software that record and reduce consumption. Here too, the decision notice comes first." : "Only if the software records or controls energy. A stock management system does not count.", zuschuss: zu || v === "digital" ? undefined : `${euro(k)} × ${Math.round(q * 100)}% = ${euro(k * q)}` });
  }
  if (v === "forschung" || v === "digital") {
    const q = g === "gross" ? 0.25 : 0.35;
    t.push({ name: "Research allowance", stelle: "Certification body and tax office", url: U.fz, stand: v === "forschung" ? "passt" : "pruefen", grund: v === "digital" ? "Only for development of your own with an uncertain outcome, not for buying finished software." : zu ? "The exception to the rule: projects under way and completed projects count too, four years back. For a start from 2026 onwards, 20% for overheads is added." : "The application is possible before, during and after the project. What matters are timesheets from the first day.", zuschuss: v !== "forschung" ? undefined : zu ? `${euro(k)} × ${Math.round(q * 100)}% = ${euro(k * q)}` : `${euro(k)} + 20% overheads = ${euro(k * 1.2)} × ${Math.round(q * 100)}% = ${euro(k * 1.2 * q)}` });
  }
  if (v === "forschung") t.push({ name: "Central Innovation Programme for SMEs (ZIM)", stelle: "Federal government", url: U.zim, stand: "pause", grund: "Since 7 July 2026 no new applications have been accepted, except in ongoing calls with partner countries. Resumption is intended for early 2027." });
  if (v === "wissen") t.push({ name: "Funding for business consultancy", stelle: "BAFA", url: U.ub, stand: g === "gross" || zu ? "nein" : "pruefen", grund: g === "gross" ? "The programme applies only to small and medium-sized companies." : zu ? spaet : "Contract only after the information letter from the office. The firm carrying out the work must be registered there. Our services do not fall under this programme." });
  if (v === "maschine" || v === "digital") t.push({ name: "ERP Promotional Loan for SMEs", stelle: "KfW, through your own bank", url: U.kfw, stand: g === "gross" || zu ? "nein" : "passt", grund: g === "gross" ? "Only for small and medium-sized companies. Larger ones have promotional loans of their own." : zu ? spaet : "A loan, not a grant. The enquiry to your own bank must be made before the start." });
  t.push({ name: `Programmes in ${name}`, stelle: "State, federal funding database", url: U.fdb, stand: zu ? "nein" : "pruefen", grund: zu ? "The states, too, as a rule require the application before the first contract." : "Every state has funds of its own with deadlines of its own. We check these one by one." });
  const rang: Record<Stand, number> = { passt: 0, pruefen: 1, pause: 2, nein: 3 }; return t.sort((x, y) => rang[x.stand] - rang[y.stand]);
}
const WORT: Record<Stand, string> = { passt: "Fits in principle", pruefen: "To be checked", pause: "Paused", nein: "Ruled out" };
export default function FoerderCheck() {
  const [v, setV] = useState<V>("energie"); const [l, setL] = useState("NW"); const [g, setG] = useState<G>("klein"); const [b, setB] = useState<B>("angebot"); const [k, setK] = useState(80000);
  const t = suche(v, l, g, b, k); const offen = t.filter((x) => x.stand === "passt" || x.stand === "pruefen").length; const zu = b === "begonnen"; const ort = b === "offen" ? 0 : b === "angebot" ? 1 : 3;
  const WZ = ["No", "One", "Two", "Three", "Four", "Five"];
  return (
    <Werk klasse="breit fkw" links={<>
      <Wahl label="What are you planning?" form="liste" wert={v} onChange={setV} optionen={[{ w: "energie", t: "Replace old equipment, save energy" }, { w: "maschine", t: "Machine, hall or new site" }, { w: "forschung", t: "Develop something yourself" }, { w: "digital", t: "Software and digital processes" }, { w: "wissen", t: "Use a business consultancy" }]} />
      <fieldset className="fkw-land"><legend>In which federal state? <b>{LAND.find((x) => x[0] === l)![1]}</b></legend><div>{LAND.map(([kz, n, x, y]) => <button type="button" key={kz} aria-pressed={kz === l} aria-label={n} title={n} style={{ gridColumn: x, gridRow: y }} onClick={() => setL(kz)}>{kz}</button>)}</div></fieldset>
      <Wahl label="How many employees, shareholdings included?" wert={g} onChange={setG} optionen={[{ w: "klein", t: "Under 50" }, { w: "mittel", t: "50 to 249" }, { w: "gross", t: "250 or more" }]} />
      <Wahl label="How far along are you?" form="liste" wert={b} onChange={setB} optionen={[{ w: "offen", t: "It is an idea" }, { w: "angebot", t: "A quotation is on the table" }, { w: "begonnen", t: "The contract has been signed" }]} />
      {(v === "energie" || v === "forschung") && <Regler label={v === "forschung" ? "Staff costs of the development" : "Eligible costs"} wert={k} min={5000} max={1000000} schritt={5000} format={euro} onChange={setK} />}
    </>} rechts={<>
      <div className={`fkw-bahn ${zu ? "zu" : ""}`}><ol aria-hidden="true">{["Idea", "Quotation", "Application", "Contract"].map((x, i) => <li key={x} className={`${i === ort ? "hier" : ""} ${i === 2 && zu ? "fehlt" : ""}`}><i />{x}</li>)}</ol>
        <p>{zu ? "The contract came before the application. That rules out most programmes." : ort === 1 ? "A good moment. The application now belongs between quotation and contract." : "The best moment. Timing has not ruled anything out yet."}</p></div>
      <h3 className="fkw-zahl" key={`${offen}`}>{WZ[offen]} {offen === 1 ? "route" : offen === 0 ? "route open" : "routes"}{offen > 1 ? " worth checking." : offen === 1 ? " worth checking." : "."}</h3>
      <ul className="fkw-liste">{t.map((x) => <li key={x.name} className={x.stand}><p className="fkw-kopf"><b>{x.name}</b><span><i />{WORT[x.stand]}</span></p><p>{x.grund}</p>{x.zuschuss && <p className="fkw-rechnung">{x.zuschuss}</p>}<a href={x.url} target="_blank" rel="noopener noreferrer">{x.stelle}</a></li>)}</ul>
    </>} />
  );
}
