import { useState } from "react";
import { Regler, Wahl, Werk, euro } from "./teile";
import "./foerdermittel.css";

type V = "maschine" | "energie" | "forschung" | "digital" | "wissen"; type G = "klein" | "mittel" | "gross"; type B = "offen" | "angebot" | "begonnen";
type Stand = "passt" | "pruefen" | "pause" | "nein";
interface Treffer { name: string; stelle: string; stand: Stand; grund: string; zuschuss?: string; url: string }
/** Kürzel, Name, Spalte, Zeile, GRW-Mittel laut Koordinierungsrahmen ab Januar 2026 */
const LAND: [string, string, number, number, boolean][] = [
  ["SH", "Schleswig-Holstein", 3, 1, true], ["HB", "Bremen", 2, 2, true], ["HH", "Hamburg", 3, 2, false], ["MV", "Mecklenburg-Vorpommern", 4, 2, true], ["NI", "Niedersachsen", 2, 3, true], ["ST", "Sachsen-Anhalt", 3, 3, true], ["BB", "Brandenburg", 4, 3, true], ["BE", "Berlin", 5, 3, true],
  ["NW", "Nordrhein-Westfalen", 1, 4, true], ["HE", "Hessen", 2, 4, true], ["TH", "Thüringen", 3, 4, true], ["SN", "Sachsen", 4, 4, true], ["RP", "Rheinland-Pfalz", 1, 5, true], ["BW", "Baden-Württemberg", 2, 5, false], ["BY", "Bayern", 3, 5, true], ["SL", "Saarland", 1, 6, true],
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
  const spaet = "Der erste Vertrag ist schon geschlossen. Für dieses Vorhaben ist der Weg in der Regel verschlossen.";
  if (v === "maschine") {
    t.push({ name: "Regionaler Investitionszuschuss (GRW)", stelle: "Bund und Land", url: U.grw, stand: !grw ? "nein" : zu ? "nein" : "pruefen", grund: !grw ? `${name} steht nicht in der Liste der Länder mit Mitteln aus diesem Programm.` : zu ? spaet : g === "gross" ? "Für große Unternehmen gelten engere Bedingungen. Standort und Art der Investition müssen passen." : OST.includes(l) ? "Ihr Bundesland vergibt diese Zuschüsse. Zu klären sind Region, Branche und neue Arbeitsplätze." : l === "HB" ? "Ganz Bremen ist Fördergebiet. Ob Bremen oder Bremerhaven, bestimmt die Höhe." : `In ${name} nur in ausgewählten Regionen. Die Postleitzahl des Standorts gibt den Ausschlag.` });
  }
  if (v === "energie") {
    const q = g === "klein" ? 0.25 : 0.2; const w = Math.min(200000, k * q);
    t.push({ name: "Effiziente Motoren, Pumpen, Druckluft", stelle: "BAFA, Modul 1", url: U.m1, stand: g === "gross" || zu ? "nein" : "passt", grund: g === "gross" ? "Dieses Modul richtet sich nur an kleine und mittlere Unternehmen." : zu ? spaet : "Ersetzt wird eigene Technik, die seit mindestens fünf Jahren läuft. Der Auftrag darf erst hinaus, wenn der Bescheid da ist.", zuschuss: g === "gross" || zu ? undefined : `${euro(k)} × ${q * 100} % = ${euro(k * q)}${k * q > w ? `, begrenzt auf ${euro(w)}` : ""}` });
  }
  if (v === "energie" || v === "digital") {
    const q = g === "klein" ? 0.45 : g === "mittel" ? 0.35 : 0.25;
    t.push({ name: "Sensorik und Energiemanagement", stelle: "BAFA, Modul 3", url: U.m3, stand: zu ? "nein" : v === "energie" ? "passt" : "pruefen", grund: zu ? spaet : v === "energie" ? "Für Messtechnik und Software, die den Verbrauch erfasst und senkt. Auch hier zuerst der Bescheid." : "Nur wenn die Software Energie erfasst oder steuert. Eine Warenwirtschaft gehört nicht dazu.", zuschuss: zu || v === "digital" ? undefined : `${euro(k)} × ${Math.round(q * 100)} % = ${euro(k * q)}` });
  }
  if (v === "forschung" || v === "digital") {
    const q = g === "gross" ? 0.25 : 0.35;
    t.push({ name: "Forschungszulage", stelle: "Bescheinigungsstelle und Finanzamt", url: U.fz, stand: v === "forschung" ? "passt" : "pruefen", grund: v === "digital" ? "Nur für eigene Entwicklung mit ungewissem Ausgang, nicht für den Erwerb fertiger Software." : zu ? "Die Ausnahme von der Regel: Auch laufende und abgeschlossene Vorhaben zählen, vier Jahre rückwirkend. Bei Beginn ab 2026 kommen 20 % Gemeinkosten hinzu." : "Der Antrag ist vor, während und nach dem Vorhaben möglich. Wichtig sind Stundenzettel ab dem ersten Tag.", zuschuss: v !== "forschung" ? undefined : zu ? `${euro(k)} × ${Math.round(q * 100)} % = ${euro(k * q)}` : `${euro(k)} + 20 % Gemeinkosten = ${euro(k * 1.2)} × ${Math.round(q * 100)} % = ${euro(k * 1.2 * q)}` });
  }
  if (v === "forschung") t.push({ name: "Innovationsprogramm Mittelstand (ZIM)", stelle: "Bund", url: U.zim, stand: "pause", grund: "Seit dem 7. Juli 2026 werden keine neuen Anträge angenommen, außer in laufenden Ausschreibungen mit Partnerländern. Die Wiederaufnahme ist für Anfang 2027 angestrebt." });
  if (v === "wissen") t.push({ name: "Förderung von Unternehmensberatungen", stelle: "BAFA", url: U.ub, stand: g === "gross" || zu ? "nein" : "pruefen", grund: g === "gross" ? "Das Programm gilt nur für kleine und mittlere Unternehmen." : zu ? spaet : "Vertrag erst nach dem Informationsschreiben des Amtes. Das ausführende Unternehmen muss dort zugelassen sein. Unsere Leistungen fallen nicht unter dieses Programm." });
  if (v === "maschine" || v === "digital") t.push({ name: "ERP-Förderkredit KMU", stelle: "KfW, über Ihre Hausbank", url: U.kfw, stand: g === "gross" || zu ? "nein" : "passt", grund: g === "gross" ? "Nur für kleine und mittlere Unternehmen. Für größere gibt es eigene Förderkredite." : zu ? spaet : "Ein Darlehen, kein Zuschuss. Die Anfrage bei Ihrer Hausbank muss vor Beginn liegen." });
  t.push({ name: `Programme in ${name}`, stelle: "Land, Förderdatenbank des Bundes", url: U.fdb, stand: zu ? "nein" : "pruefen", grund: zu ? "Auch die Länder verlangen den Antrag in der Regel vor dem ersten Vertrag." : "Jedes Land hat eigene Töpfe mit eigenen Fristen. Diese prüfen wir einzeln." });
  const rang: Record<Stand, number> = { passt: 0, pruefen: 1, pause: 2, nein: 3 }; return t.sort((x, y) => rang[x.stand] - rang[y.stand]);
}
const WORT: Record<Stand, string> = { passt: "Passt dem Grunde nach", pruefen: "Zu prüfen", pause: "Pausiert", nein: "Scheidet aus" };
export default function FoerderCheck() {
  const [v, setV] = useState<V>("energie"); const [l, setL] = useState("NW"); const [g, setG] = useState<G>("klein"); const [b, setB] = useState<B>("angebot"); const [k, setK] = useState(80000);
  const t = suche(v, l, g, b, k); const offen = t.filter((x) => x.stand === "passt" || x.stand === "pruefen").length; const zu = b === "begonnen"; const ort = b === "offen" ? 0 : b === "angebot" ? 1 : 3;
  const WZ = ["Kein", "Ein", "Zwei", "Drei", "Vier", "Fünf"];
  return (
    <Werk klasse="breit fkw" links={<>
      <Wahl label="Was haben Sie vor?" form="liste" wert={v} onChange={setV} optionen={[{ w: "energie", t: "Alte Technik ersetzen, Energie sparen" }, { w: "maschine", t: "Maschine, Halle oder neuer Standort" }, { w: "forschung", t: "Etwas selbst entwickeln" }, { w: "digital", t: "Software und digitale Abläufe" }, { w: "wissen", t: "Unternehmensberatung nutzen" }]} />
      <fieldset className="fkw-land"><legend>In welchem Bundesland? <b>{LAND.find((x) => x[0] === l)![1]}</b></legend><div>{LAND.map(([kz, n, x, y]) => <button type="button" key={kz} aria-pressed={kz === l} aria-label={n} title={n} style={{ gridColumn: x, gridRow: y }} onClick={() => setL(kz)}>{kz}</button>)}</div></fieldset>
      <Wahl label="Wie viele Beschäftigte, Beteiligungen mitgezählt?" wert={g} onChange={setG} optionen={[{ w: "klein", t: "Unter 50" }, { w: "mittel", t: "50 bis 249" }, { w: "gross", t: "250 und mehr" }]} />
      <Wahl label="Wie weit sind Sie?" form="liste" wert={b} onChange={setB} optionen={[{ w: "offen", t: "Es ist eine Idee" }, { w: "angebot", t: "Ein Angebot liegt vor" }, { w: "begonnen", t: "Der Auftrag ist erteilt" }]} />
      {(v === "energie" || v === "forschung") && <Regler label={v === "forschung" ? "Personalkosten der Entwicklung" : "Förderfähige Kosten"} wert={k} min={5000} max={1000000} schritt={5000} format={euro} onChange={setK} />}
    </>} rechts={<>
      <div className={`fkw-bahn ${zu ? "zu" : ""}`}><ol aria-hidden="true">{["Idee", "Angebot", "Antrag", "Auftrag"].map((x, i) => <li key={x} className={`${i === ort ? "hier" : ""} ${i === 2 && zu ? "fehlt" : ""}`}><i />{x}</li>)}</ol>
        <p>{zu ? "Der Auftrag kam vor dem Antrag. Damit fallen die meisten Programme weg." : ort === 1 ? "Guter Zeitpunkt. Zwischen Angebot und Auftrag gehört jetzt der Antrag." : "Bester Zeitpunkt. Alle Wege, die es gibt, stehen noch offen."}</p></div>
      <h3 className="fkw-zahl" key={`${offen}`}>{WZ[offen]} {offen === 1 ? "Weg" : offen === 0 ? "Weg offen" : "Wege"}{offen > 1 ? ", die eine Prüfung lohnen." : offen === 1 ? ", der eine Prüfung lohnt." : "."}</h3>
      <ul className="fkw-liste">{t.map((x) => <li key={x.name} className={x.stand}><p className="fkw-kopf"><b>{x.name}</b><span><i />{WORT[x.stand]}</span></p><p>{x.grund}</p>{x.zuschuss && <p className="fkw-rechnung">{x.zuschuss}</p>}<a href={x.url} target="_blank" rel="noopener noreferrer">{x.stelle}</a></li>)}</ul>
    </>} />
  );
}
