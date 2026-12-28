import { useState } from "react";
import { Haken, Regler, Wahl, Werk, euro } from "./teile";
import "../geschaeftspartner-pruefen.css";

type Art = "vorkasse" | "rechnung" | "anteil" | "bindung";
const QUELLEN: [string, (lang: boolean, ausland: boolean) => boolean][] = [
  ["Commercial register and representation", () => true], ["Published annual accounts", () => true], ["Insolvency notices", () => true], ["Sanctions lists: EU, US, United Kingdom", () => true],
  ["Chain of owners, as far as registered", (l) => l], ["Earlier companies of the people", (l) => l], ["Registers in other countries", (l, x) => l && x], ["Press and published proceedings", (l) => l], ["Queries to the counterparty, if you agree", (l) => l],
];
const FRAGEN: Record<Art, string> = {
  vorkasse: "Will you accept an escrow account until the goods have been inspected?",
  rechnung: "Which two suppliers will give information about how you pay?",
  anteil: "Who holds which shares today, and which loans from shareholders exist?",
  bindung: "Who is liable if the company ceases to exist during the term?",
};
export default function PartnerPruefung() {
  const [art, setArt] = useState<Art>("vorkasse"); const [betrag, setBetrag] = useState(120000); const [land, setLand] = useState("de"); const [zeichen, setZeichen] = useState<string[]>([]);
  const druck = (art === "anteil" ? 3 : art === "rechnung" ? 0 : 2) + (betrag >= 250000 ? 3 : betrag >= 75000 ? 1 : 0) + (land !== "de" ? 1 : 0) + zeichen.length; const lang = druck >= 3;
  const an = QUELLEN.map(([n, f]) => [n, f(lang, land !== "de")] as const);
  const um = (z: string) => (x: boolean) => setZeichen(x ? [...zeichen, z] : zeichen.filter((y) => y !== z));
  return (
    <Werk klasse="gpp" links={<>
      <Wahl label="What is it about?" wert={art} onChange={setArt} optionen={[{ w: "vorkasse", t: "Advance payment", z: "You pay first" }, { w: "rechnung", t: "Delivery", z: "You deliver first" }, { w: "anteil", t: "Shareholding", z: "Share or loan" }, { w: "bindung", t: "Long commitment", z: "Lease, licence, distribution" }]} />
      <Regler label="What is at stake for you?" wert={betrag} min={10000} max={1000000} schritt={10000} format={(n) => (n === 1000000 ? "€1m and\u00a0more" : euro(n))} onChange={setBetrag} />
      <Wahl label="Where the counterparty is based" wert={land} onChange={setLand} optionen={[{ w: "de", t: "Germany" }, { w: "nah", t: "Switzerland or UK" }, { w: "us", t: "US" }, { w: "x", t: "Another country" }]} />
      <div><p className="wz-frage">Has anything struck you?</p>{["Presses for a signature this week", "Company or name entered only recently", "Account holder and contracting party do not match"].map((z) => <Haken key={z} label={z} an={zeichen.includes(z)} onChange={um(z)} />)}</div>
    </>} rechts={<>
      <div className="gp-kopf"><span>Suitable scope</span><b key={String(lang)}>{lang ? "In-depth check" : "Short check"}</b><em>{!lang ? "One company, one country, one report" : land === "de" ? "Chain of owners, people, queries" : "Several countries, chain of owners, people"}</em></div>
      <ul className="gp-quellen">{an.map(([n, x]) => <li key={n} className={x ? "an" : ""}><i aria-hidden="true" />{n}<span className="fl-nur">{x ? "included" : "not needed"}</span></li>)}</ul>
      <div className="wz-hinweis"><p>A question you can already ask today:</p><p className="gp-frage" key={art}>{FRAGEN[art]}</p></div>
    </>} />
  );
}
