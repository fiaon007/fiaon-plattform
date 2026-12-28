import { useState } from "react";
import { Haken, Regler, Wahl, Werk } from "./teile";
import "../us-gesellschaft-uebernehmen.css";

type Staat = "fl" | "de" | "wy" | "x"; type Status = "aktiv" | "saeumig" | "weg" | "offen";
const LAGE: [string, string, string][] = [["ein", "EIN confirmation", "letter from the IRS with the tax number"], ["vertrag", "Operating agreement", "the company agreement, signed"], ["agent", "Registered agent in place", "accepts official post for your LLC, and you know who it is"], ["post", "Current address on file with the IRS", "not that of the former service"], ["bericht", "Last annual report filed", "in Delaware: annual tax paid"]];
const ZURUECK: Record<Staat, [string, string]> = {
  fl: ["Apply for reinstatement", "Possible at any time in Florida: with an application and all outstanding fees and penalties. After dissolution the register keeps the name for you for one year."],
  de: ["Apply for a Certificate of Revival", "This is what reinstatement is called in Delaware. The outstanding annual taxes fall due, with a US$200 penalty per year and interest. After that the LLC is treated as if it had never been cancelled."],
  wy: ["Check the date of dissolution, then reinstate", "Wyoming opens this route only in the first two years after dissolution."],
  x: ["Clarify the state’s rules", "Time limits and fees for reinstatement differ from state to state."],
};
const JAHR: Record<Staat, string> = { fl: "Annual report for the current year. After 1 May, the state adds a late charge of US$400.", de: "Annual tax for the open years. Delaware does not require an annual report from LLCs.", wy: "Annual report with a fee (License Tax), due on the first day of the month of formation.", x: "Report or annual fee, depending on the state." };

export default function Zustandspruefung() {
  const [staat, setStaat] = useState<Staat>("fl"); const [status, setStatus] = useState<Status>("offen"); const [jahre, setJahre] = useState(2); const [da, setDa] = useState<string[]>(["vertrag"]);
  const hat = (k: string) => da.includes(k); const um = (k: string) => (x: boolean) => setDa(x ? [...da, k] : da.filter((y) => y !== k));
  const s: [string, string, string][] = [];
  if (status === "offen") s.push(["status", "Retrieve the register extract", "It shows status, missing reports and the agent on record."]);
  if (!hat("agent")) s.push(["agent", "Name a registered agent", "Without one, the state accepts neither report nor reinstatement."]);
  if (status === "weg") s.push(["zurueck", ...ZURUECK[staat]]);
  else if (!hat("bericht") || status === "saeumig") s.push(["bericht", staat === "de" ? "Pay the outstanding annual tax" : "File the missing annual report", JAHR[staat]]);
  if (!hat("ein")) s.push(["ein", "Request confirmation of the EIN", "The existing number remains valid. A second one is not applied for."]);
  if (!hat("post")) s.push(["post", "Change the address at the IRS", "With Form 8822-B, together with the responsible party."]);
  if (jahre > 0) s.push(["irs", jahre === 1 ? "Submit one late filing to the IRS" : `Submit ${["", "", "two", "three", "four", "five", "six"][jahre]} late filings to the IRS`, "Form 5472 with Form 1120, for each year with a written explanation by the US accountant."]);
  if (!hat("vertrag")) s.push(["vertrag", "Draw up the operating agreement anew", "The company agreement governs who represents the company. Institutions ask for it."]);
  s.push(["kalender", "Set up the deadline calendar", "Every obligation with its date and the person responsible."]);
  const last = (status === "weg" ? 3 : status === "saeumig" ? 2 : status === "offen" ? 1 : 0) + Math.min(3, jahre) + (hat("agent") ? 0 : 2) + (hat("bericht") ? 0 : 1) + (hat("post") ? 0 : 1) + (hat("ein") ? 0 : 1);
  const amt = (l: string[]) => s.filter(([k]) => l.includes(k)).length; const summe: [string, number][] = [["State", amt(["status", "agent", "zurueck", "bericht"])], ["IRS", amt(["ein", "post", "irs"])], ["Your file", amt(["vertrag", "kalender"])]];
  const farbe = last >= 5 || status === "weg" ? 2 : last >= 1 || !hat("vertrag") ? 1 : 0;
  return (
    <Werk links={<>
      <Wahl label="Where is the LLC registered?" wert={staat} onChange={setStaat} optionen={[{ w: "fl", t: "Florida" }, { w: "de", t: "Delaware" }, { w: "wy", t: "Wyoming" }, { w: "x", t: "Another state" }]} />
      <Wahl label="What does the register say?" wert={status} onChange={setStatus} optionen={[{ w: "aktiv", t: "Active", z: "Active, Good standing" }, { w: "saeumig", t: "Overdue", z: "Delinquent" }, { w: "weg", t: "Dissolved", z: "Inactive, Dissolved" }, { w: "offen", t: "I do not know", z: "We look it up" }]} />
      <Regler label="Years without a filing to the IRS" wert={jahre} min={0} max={6} format={(n) => (n === 0 ? "none" : n === 1 ? "one year" : `${["", "", "two", "three", "four", "five", "six"][n]} years`)} onChange={setJahre} />
      <div>{LAGE.map(([k, t, z]) => <Haken key={k} label={t} zeile={z} an={hat(k)} onChange={um(k)} />)}</div>
    </>} rechts={<>
      <div className="ueb-kopf"><div className="ueb-licht" aria-hidden="true">{["#cf4040", "#e0a21f", "#2c9a68"].map((c, i) => <i key={c} style={{ color: c }} className={2 - i === farbe ? "an" : ""} />)}</div><div><span>Condition</span><b key={farbe}>{["In order", "Gaps to close", "Action needed"][farbe]}</b></div></div>
      <ol className="ueb-schritte" aria-label="Sequence of steps">{s.map(([k, t, z], i) => <li key={k}><span>{i + 1}</span><div><b>{t}</b><p>{z}</p></div></li>)}</ol>
      <dl className="ueb-summe">{summe.map(([t, n]) => <div key={t}><dt>{t}</dt><dd>{n ? `${n} ${n === 1 ? "step" : "steps"}` : "nothing open"}</dd></div>)}</dl>
    </>} />
  );
}
