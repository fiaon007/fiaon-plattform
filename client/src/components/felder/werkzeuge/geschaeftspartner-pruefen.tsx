import { useState } from "react";
import { Haken, Regler, Wahl, Werk, euro } from "./teile";
import { hon } from "@shared/fiaon-felder/honorare";
import "./geschaeftspartner-pruefen.css";

type Art = "vorkasse" | "rechnung" | "anteil" | "bindung";
const QUELLEN: [string, (a: Art, lang: boolean, ausland: boolean) => boolean][] = [
  ["Handelsregister und Vertretung", () => true], ["Jahresabschlüsse im Verlauf", () => true], ["Insolvenzbekanntmachungen", () => true], ["Sanktionslisten EU, USA, Großbritannien", () => true],
  ["Eigentümer bis zur letzten Ebene", (a, l) => l || a === "anteil"], ["Frühere Gesellschaften der Personen", (_, l) => l], ["Register im Ausland", (_, l, x) => l && x], ["Presse und veröffentlichte Verfahren", (_, l) => l], ["Rückfragen beim Gegenüber", (a, l) => l && a !== "rechnung"],
];
const FRAGEN: Record<Art, string> = {
  vorkasse: "Akzeptieren Sie ein Treuhandkonto, bis die Ware geprüft ist?",
  rechnung: "Welche zwei Lieferanten geben Auskunft über Ihr Zahlungsverhalten?",
  anteil: "Wer hält heute welche Anteile, und welche Darlehen der Gesellschafter bestehen?",
  bindung: "Wer haftet, wenn die Gesellschaft während der Laufzeit wegfällt?",
};
export default function PartnerPruefung() {
  const [art, setArt] = useState<Art>("vorkasse"); const [betrag, setBetrag] = useState(120000); const [land, setLand] = useState("de"); const [zeichen, setZeichen] = useState<string[]>([]);
  const druck = (art === "vorkasse" || art === "anteil" ? 2 : 0) + (betrag >= 250000 ? 3 : betrag >= 75000 ? 1 : 0) + (land !== "de" ? 1 : 0) + zeichen.length; const lang = druck >= 3;
  const an = QUELLEN.map(([n, f]) => [n, f(art, lang, land !== "de")] as const);
  const um = (z: string) => (x: boolean) => setZeichen(x ? [...zeichen, z] : zeichen.filter((y) => y !== z));
  return (
    <Werk links={<>
      <Wahl label="Worum geht es?" wert={art} onChange={setArt} optionen={[{ w: "vorkasse", t: "Vorkasse", z: "Sie zahlen zuerst" }, { w: "rechnung", t: "Lieferung", z: "Sie liefern zuerst" }, { w: "anteil", t: "Beteiligung", z: "Anteil oder Darlehen" }, { w: "bindung", t: "Lange Bindung", z: "Miete, Lizenz, Vertrieb" }]} />
      <Regler label="Was steht für Sie auf dem Spiel?" wert={betrag} min={10000} max={1000000} schritt={10000} format={(n) => (n === 1000000 ? "1 Mio. € und mehr" : euro(n))} onChange={setBetrag} />
      <Wahl label="Sitz des Gegenübers" wert={land} onChange={setLand} optionen={[{ w: "de", t: "Deutschland" }, { w: "nah", t: "Schweiz oder UK" }, { w: "us", t: "USA" }, { w: "x", t: "Anderes Land" }]} />
      <div><p className="wz-frage">Ist Ihnen etwas aufgefallen?</p>{["Drängt auf eine Unterschrift in dieser Woche", "Firma oder Name erst seit Kurzem eingetragen", "Kontoinhaber und Vertragspartner stimmen nicht überein"].map((z) => <Haken key={z} label={z} an={zeichen.includes(z)} onChange={um(z)} />)}</div>
    </>} rechts={<>
      <div className="gp-kopf"><span>Passender Umfang</span><b key={String(lang)}>{lang ? "Ausführliche Prüfung" : "Kurzprüfung"}</b><em>Honorar {hon(lang ? "pruefungLang" : "pruefungKurz")}, vor Beginn fest</em></div>
      <ul className="gp-quellen">{an.map(([n, x]) => <li key={n} className={x ? "an" : ""}><i aria-hidden="true" />{n}<span className="fl-nur">{x ? "wird gelesen" : "nicht nötig"}</span></li>)}</ul>
      <div className="wz-hinweis"><p>Diese Frage können Sie schon heute stellen:</p><p className="gp-frage" key={art}>{FRAGEN[art]}</p></div>
    </>} />
  );
}
