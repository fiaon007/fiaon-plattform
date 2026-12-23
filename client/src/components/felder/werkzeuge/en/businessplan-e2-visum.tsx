// Unterlagen-Stand: Zehn Unterlagen, sieben Kapitel. Ein Kapitel ist belegt, wenn alle seine Unterlagen vorliegen.
import { useState, type CSSProperties } from "react";
import { Haken } from "./teile";
import "../businessplan-e2-visum.css";

type Wer = "sie" | "partner" | "fiaon";
const U: { id: string; n: string; z: string; wer: Wer }[] = [
  { id: "eignung", n: "Attorney’s assessment", z: "Does the visa fit the person and the project?", wer: "partner" },
  { id: "liste", n: "Consulate’s requirements", z: "Scope and sequence of the exhibits", wer: "partner" },
  { id: "pass", n: "Passport", z: "Nationality of a treaty country", wer: "sie" },
  { id: "lebenslauf", n: "CV and certificates", z: "Experience that fits the business", wer: "sie" },
  { id: "mittel", n: "Source of funds", z: "Savings, sale, gift, each with evidence", wer: "sie" },
  { id: "zahlung", n: "Invoices and proof of payment", z: "Everything already paid for the business", wer: "sie" },
  { id: "miete", n: "Lease or letter of intent", z: "Address, term, deposit", wer: "sie" },
  { id: "firma", n: "US company documents", z: "Formation, ownership, tax number", wer: "fiaon" },
  { id: "standort", n: "Location data", z: "Catchment area, competition, demand", wer: "fiaon" },
  { id: "rechnung", n: "Cost plan and what you will charge", z: "Calculated from your details", wer: "fiaon" },
];
const K: { n: string; en: string; braucht: string[] }[] = [
  { n: "The business", en: "Company", braucht: ["eignung", "firma"] }, { n: "The owner", en: "Investor", braucht: ["pass", "lebenslauf"] }, { n: "The investment", en: "Investment", braucht: ["zahlung", "miete"] }, { n: "Where the money comes from", en: "Source of Funds", braucht: ["mittel", "liste"] },
  { n: "Market and location", en: "Market", braucht: ["standort", "miete"] }, { n: "Five years in figures", en: "Projections", braucht: ["rechnung", "zahlung", "standort"] }, { n: "Staff", en: "Hiring Plan", braucht: ["rechnung", "firma"] },
];
const WER: Record<Wer, string> = { sie: "You", partner: "Your US immigration attorney", fiaon: "FIAON, once you engage us" };
const ZW = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven"];
export default function UnterlagenStand() {
  const [da, setDa] = useState<string[]>(["pass", "lebenslauf"]);
  const fehlt = (k: (typeof K)[number]) => k.braucht.filter((b) => !da.includes(b)); const fertig = K.filter((k) => !fehlt(k).length).length;
  // Nächster Schritt: zuerst immer die Einschätzung des Anwalts, danach die Unterlage, die am meisten offene Kapitel weiterbringt.
  const offen = U.filter((u) => !da.includes(u.id)); const nutzen = (id: string) => K.reduce((s, k) => { const f = fehlt(k); return s + (f.includes(id) ? 1 / f.length : 0); }, 0);
  const naechste = !da.includes("eignung") ? U[0] : [...offen].sort((a, b) => nutzen(b.id) - nutzen(a.id))[0];
  return (
    <div className="ez">
      <div className="ez-liste">{(["partner", "sie", "fiaon"] as Wer[]).map((w) => { const z = U.filter((u) => u.wer === w); return <section key={w}><h3>{WER[w]}<small>{z.filter((u) => da.includes(u.id)).length} of {z.length}</small></h3>{z.map((u) => <Haken key={u.id} label={u.n} zeile={u.z} an={da.includes(u.id)} onChange={(x) => setDa(x ? [...da, u.id] : da.filter((d) => d !== u.id))} />)}</section>; })}</div>
      <div className="ez-plan" aria-live="polite">
        <div className="ez-kopf"><b key={fertig}>{ZW[fertig]}</b><span>{fertig < 2 ? "chapter has all its documents" : "chapters have all their documents"}, out of seven</span></div>
        <ol>{K.map((k) => { const f = fehlt(k), p = 1 - f.length / k.braucht.length; return <li key={k.n} className={p === 1 ? "voll" : ""} style={{ "--p": `${p * 100}%` } as CSSProperties}><i aria-hidden="true" /><span><b>{k.n}</b><em lang="en">{k.en}</em></span><small>{f.length ? `Waiting for: ${f.map((id) => U.find((u) => u.id === id)!.n).join(", ")}` : "Documents complete"}</small></li>; })}</ol>
        <div className="ez-dann" key={naechste?.id ?? "voll"}>{naechste ? <><span>Next</span><b>{naechste.n}</b><em>Responsible: {WER[naechste.wer]}</em></> : <><span>Complete</span><b>The plan can be written.</b><em>After that, your attorney checks it against the application.</em></>}</div>
      </div>
    </div>
  );
}
