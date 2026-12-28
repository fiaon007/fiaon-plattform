import { useState } from "react";
import { Haken, Regler, Wahl, Werk } from "./teile";
import "./us-gesellschaft-uebernehmen.css";

type Staat = "fl" | "de" | "wy" | "x"; type Status = "aktiv" | "saeumig" | "weg" | "offen";
const LAGE: [string, string, string][] = [["ein", "Bestätigung der EIN", "Schreiben der IRS mit der Steuernummer"], ["vertrag", "Operating Agreement", "der Gesellschaftsvertrag, unterzeichnet"], ["agent", "Registered Agent im Amt", "nimmt Behördenpost für Ihre LLC an, Sie kennen ihn"], ["post", "Aktuelle Anschrift bei der IRS", "nicht die des früheren Dienstes"], ["bericht", "Letzter Jahresbericht eingereicht", "in Delaware: Jahressteuer bezahlt"]];
const ZURUECK: Record<Staat, [string, string]> = {
  fl: ["Wiederherstellung beantragen", "In Florida jederzeit möglich: mit einem Antrag und allen offenen Gebühren und Strafen. Den Namen hält das Register nach der Auflösung ein Jahr lang für Sie frei."],
  de: ["Certificate of Revival beantragen", "So heißt die Wiederherstellung in Delaware. Fällig werden die offenen Jahressteuern, je Jahr 200\u00a0US\u2011$ Strafe und Zinsen. Danach gilt die LLC, als wäre sie nie gelöscht worden."],
  wy: ["Tag der Auflösung prüfen, dann wiederherstellen", "Wyoming öffnet diesen Weg nur in den ersten zwei Jahren nach der Auflösung."],
  x: ["Regeln des Bundesstaats klären", "Fristen und Gebühren der Wiederherstellung unterscheiden sich von Staat zu Staat."],
};
const JAHR: Record<Staat, string> = { fl: "Jahresbericht (Annual Report) des laufenden Jahres. Nach dem 1. Mai kommen 400\u00a0US\u2011$ Zuschlag dazu.", de: "Jahressteuer (Annual Tax) der offenen Jahre. Einen Jahresbericht verlangt Delaware von LLCs nicht.", wy: "Jahresbericht mit Abgabe (License Tax), fällig am ersten Tag des Gründungsmonats.", x: "Bericht oder Jahresgebühr, je nach Bundesstaat." };

export default function Zustandspruefung() {
  const [staat, setStaat] = useState<Staat>("fl"); const [status, setStatus] = useState<Status>("offen"); const [jahre, setJahre] = useState(2); const [da, setDa] = useState<string[]>(["vertrag"]);
  const hat = (k: string) => da.includes(k); const um = (k: string) => (x: boolean) => setDa(x ? [...da, k] : da.filter((y) => y !== k));
  const s: [string, string, string][] = [];
  if (status === "offen") s.push(["status", "Registerauszug abrufen", "Er zeigt Status, fehlende Berichte und den eingetragenen Agent."]);
  if (!hat("agent")) s.push(["agent", "Registered Agent benennen", "Ohne ihn nimmt der Bundesstaat weder Bericht noch Wiederherstellung an."]);
  if (status === "weg") s.push(["zurueck", ...ZURUECK[staat]]);
  else if (!hat("bericht") || status === "saeumig") s.push(["bericht", staat === "de" ? "Jahressteuer nachzahlen" : "Jahresbericht nachreichen", JAHR[staat]]);
  if (!hat("ein")) s.push(["ein", "Bestätigung der EIN anfordern", "Die vorhandene Nummer bleibt gültig. Eine zweite wird nicht beantragt."]);
  if (!hat("post")) s.push(["post", "Anschrift bei der IRS ändern", "Mit Form 8822-B, zusammen mit der verantwortlichen Person."]);
  if (jahre > 0) s.push(["irs", jahre === 1 ? "Eine Meldung an die IRS nachreichen" : `${["", "", "Zwei", "Drei", "Vier", "Fünf", "Sechs"][jahre]} Meldungen an die IRS nachreichen`, "Form 5472 mit Form 1120, je Jahr mit schriftlicher Begründung durch den US\u2011Steuerberater."]);
  if (!hat("vertrag")) s.push(["vertrag", "Operating Agreement neu fassen", "Der Gesellschaftsvertrag regelt, wer die Gesellschaft vertritt. Institute fragen danach."]);
  s.push(["kalender", "Fristenkalender anlegen", "Jede Pflicht mit Datum und Zuständigem."]);
  const last = (status === "weg" ? 3 : status === "saeumig" ? 2 : status === "offen" ? 1 : 0) + Math.min(3, jahre) + (hat("agent") ? 0 : 2) + (hat("bericht") ? 0 : 1) + (hat("post") ? 0 : 1) + (hat("ein") ? 0 : 1);
  const amt = (l: string[]) => s.filter(([k]) => l.includes(k)).length; const summe: [string, number][] = [["Bundesstaat", amt(["status", "agent", "zurueck", "bericht"])], ["IRS", amt(["ein", "post", "irs"])], ["Ihre Akte", amt(["vertrag", "kalender"])]];
  const farbe = last >= 5 || status === "weg" ? 2 : last >= 1 || !hat("vertrag") ? 1 : 0;
  return (
    <Werk links={<>
      <Wahl label="Wo ist die LLC eingetragen?" wert={staat} onChange={setStaat} optionen={[{ w: "fl", t: "Florida" }, { w: "de", t: "Delaware" }, { w: "wy", t: "Wyoming" }, { w: "x", t: "Anderer Staat" }]} />
      <Wahl label="Was steht im Register?" wert={status} onChange={setStatus} optionen={[{ w: "aktiv", t: "Aktiv", z: "Active, Good standing" }, { w: "saeumig", t: "Säumig", z: "Delinquent" }, { w: "weg", t: "Aufgelöst", z: "Inactive, Dissolved" }, { w: "offen", t: "Weiß ich nicht", z: "Wir sehen nach" }]} />
      <Regler label="Jahre ohne Meldung an die IRS" wert={jahre} min={0} max={6} format={(n) => (n === 0 ? "keines" : n === 1 ? "ein Jahr" : `${["", "", "zwei", "drei", "vier", "fünf", "sechs"][n]} Jahre`)} onChange={setJahre} />
      <div>{LAGE.map(([k, t, z]) => <Haken key={k} label={t} zeile={z} an={hat(k)} onChange={um(k)} />)}</div>
    </>} rechts={<>
      <div className="ueb-kopf"><div className="ueb-licht" aria-hidden="true">{["#cf4040", "#e0a21f", "#2c9a68"].map((c, i) => <i key={c} style={{ color: c }} className={2 - i === farbe ? "an" : ""} />)}</div><div><span>Zustand</span><b key={farbe}>{["Geordnet", "Lücken schließen", "Handlungsbedarf"][farbe]}</b></div></div>
      <ol className="ueb-schritte" aria-label="Reihenfolge der Schritte">{s.map(([k, t, z], i) => <li key={k}><span>{i + 1}</span><div><b>{t}</b><p>{z}</p></div></li>)}</ol>
      <dl className="ueb-summe">{summe.map(([t, n]) => <div key={t}><dt>{t}</dt><dd>{n ? `${n} ${n === 1 ? "Schritt" : "Schritte"}` : "nichts offen"}</dd></div>)}</dl>
    </>} />
  );
}
