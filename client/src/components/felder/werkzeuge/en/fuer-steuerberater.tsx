import { useState } from "react";
import "../fuer-steuerberater.css";

const F: { t: string; z: string; zuerst: string; sie: string[]; wir: string[]; usa: string[]; akte: string[] }[] = [
  { t: "Subsidiary of a GmbH", z: "The GmbH forms a company in the US", zuerst: "Who manages the subsidiary, and from where?",
    sie: ["Assess the place of management and transfer pricing", "Notify the tax office of the shareholding", "Record contribution and loans in the GmbH"], wir: ["Registration, Registered Agent and address", "Apply for the EIN tax number", "Record transactions with the parent as they occur"], usa: ["Form 5472 and Form 1120", "Classification under US tax law"], akte: ["Company data sheet", "Certificate of Formation", "Operating Agreement", "Deadline calendar"] },
  { t: "LLC of a sole trader", z: "Your client holds it personally", zuerst: "Corporation or partnership, as seen from home?",
    sie: ["Classify the LLC on the basis of its agreement", "Notify the tax office of the formation", "Allocate the income in the tax return"], wir: ["Send you the draft agreement before formation", "Registration and tax numbers", "Track the state and IRS deadlines"], usa: ["Check whether income has to be declared in the US", "Form 5472 with Form 1120"], akte: ["Draft agreement in advance", "Company data sheet", "List of records for the contributions"] },
  { t: "First employee in the US", z: "Sales or service on site", zuerst: "Does this person create a permanent establishment?",
    sie: ["Assess permanent establishment and secondment", "Clarify social security with the client"], wir: ["Registration in the employee’s state", "Set up payroll provider and insurance", "Documents for the first day"], usa: ["Federal and state payroll taxes", "Employment contract by a US attorney"], akte: ["Schedule of employer costs", "Registrations", "Calendar of payroll filings"] },
  { t: "LLC without documents", z: "Formed online, then forgotten", zuerst: "What has not been filed since formation?",
    sie: ["Assess the consequences at home", "Agree the late notification with the tax office"], wir: ["Check the status with the state", "List missing reports and fees", "Recover the documents"], usa: ["File the missed returns late", "Draft the explanation to the IRS"], akte: ["Status sheet showing the gaps", "Register extract", "Sequence of the late filings"] },
];
export default function Schreibtische() {
  const [i, setI] = useState(0); const f = F[i];
  const Tisch = ({ n, k, p, v }: { n: string; k: string; p: string[]; v: number }) => <section className={`fst-tisch ${k}`}><h3>{n}</h3><ul key={i}>{p.map((x, j) => <li key={x} style={{ animationDelay: `${(v + j) * 0.07}s` }}>{x}</li>)}</ul></section>;
  return (
    <div className="fst">
      <div className="fst-faelle" role="group" aria-label="Case">{F.map((x, k) => <button type="button" key={x.t} aria-pressed={k === i} onClick={() => setI(k)}><b>{x.t}</b><span>{x.z}</span></button>)}</div>
      <p className="fst-zuerst" aria-live="polite"><span>Clarify first</span><b key={i}>{f.zuerst}</b></p>
      <div className="fst-tische"><Tisch n="Your desk" k="ihr" p={f.sie} v={0} /><Tisch n="Our desk" k="unser" p={f.wir} v={2} /><Tisch n="In the US" k="usa" p={f.usa} v={4} /></div>
      <div className="fst-akte"><h3>For your file</h3><ul key={i}>{f.akte.map((x, j) => <li key={x} style={{ animationDelay: `${0.35 + j * 0.08}s` }}>{x}</li>)}</ul></div>
    </div>
  );
}
