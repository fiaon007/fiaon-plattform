import { useEffect, useRef, useState } from "react";
import { ruhig } from "../../welt";
import "../so-arbeiten-wir.css";

type S = { n: string; zeit: string; wir: string; sie: string; hand: string; am: "wir" | "sie" | "beide" };
const ARTEN: { t: string; z: string; s: S[] }[] = [
  { t: "Form a company", z: "such as a US LLC", s: [
    { n: "Call", zeit: "Thirty minutes", wir: "Work through state, purpose and funding target with you", sie: "Describe your project", hand: "An assessment", am: "beide" },
    { n: "Assessment", zeit: "Online", wir: "Set out fee and scope in full", sie: "Enter your details, read at your leisure", hand: "Your personal assessment page", am: "wir" },
    { n: "Contract", zeit: "When you say yes", wir: "Send contract and invoice", sie: "Choose the name, sign online, upload your passport", hand: "The signed contract", am: "sie" },
    { n: "Work", zeit: "Depending on the state", wir: "Filing, operating agreement, address and tax number", sie: "Sign the forms presented to you", hand: "The certificate of formation", am: "wir" },
    { n: "Handover", zeit: "After the tax number", wir: "Sort the documents, enter the deadlines", sie: "Look through the file, ask questions", hand: "Your company with all its papers", am: "beide" } ] },
  { t: "Produce a document", z: "such as a file for the bank", s: [
    { n: "Call", zeit: "Thirty minutes", wir: "Clarify who will read the document and what they want to know", sie: "Say what it is for and when you need it", hand: "A rough outline", am: "beide" },
    { n: "Proposal", zeit: "Afterwards, in writing", wir: "Set scope, pages and date", sie: "Add what is missing", hand: "The brief on one page", am: "wir" },
    { n: "Contract", zeit: "When you say yes", wir: "Send the list of figures needed", sie: "Upload accounts and contracts", hand: "Contract and document list", am: "sie" },
    { n: "Work", zeit: "Four to six weeks", wir: "Calculate, write, design", sie: "Check one draft", hand: "The first draft", am: "wir" },
    { n: "Handover", zeit: "Before your appointment", wir: "Rehearse the follow-up questions with you", sie: "Present it out loud once", hand: "The finished file in digital form", am: "beide" } ] },
  { t: "Review with a report", z: "such as a business review or partner check", s: [
    { n: "Call", zeit: "Thirty minutes", wir: "Establish the reason for the review and the real question", sie: "Say what is troubling you", hand: "A clear question for the review", am: "beide" },
    { n: "Proposal", zeit: "Afterwards, in writing", wir: "Propose depth and sources of the review", sie: "Choose the scope", hand: "The review plan", am: "wir" },
    { n: "Contract", zeit: "When you say yes", wir: "Agree confidentiality in writing", sie: "Give us access and documents", hand: "Contract and confidentiality", am: "sie" },
    { n: "Work", zeit: "One to four weeks", wir: "Read sources, calculate, ask about gaps", sie: "Answer follow-up questions", hand: "Interim status with open points", am: "wir" },
    { n: "Handover", zeit: "One meeting", wir: "Present the report and give the reasons", sie: "Ask until everything is clear", hand: "Report with traffic light and sequence", am: "beide" } ] },
  { t: "Ongoing support", z: "such as strategy or a finance lead", s: [
    { n: "Call", zeit: "Thirty minutes", wir: "Listen for what has been waiting for months", sie: "Tell us what you have been meaning to do", hand: "Three topics to begin with", am: "beide" },
    { n: "Proposal", zeit: "Afterwards, in writing", wir: "Propose duration, rhythm and measures", sie: "Check how much time you have yourself", hand: "A plan with dates", am: "wir" },
    { n: "Contract", zeit: "When you say yes", wir: "Write down who does what by when", sie: "Name the people responsible on your side", hand: "Contract and calendar", am: "sie" },
    { n: "Work", zeit: "Three or six months", wir: "Prepare the figures, run the meetings, follow up on what is open", sie: "Put things into practice and decide", hand: "Minutes of every meeting", am: "beide" },
    { n: "Handover", zeit: "Last meeting", wir: "Take stock, write down the routines", sie: "Decide whether to continue", hand: "A business that carries on without us", am: "beide" } ] },
];
const AM = { wir: "FIAON’s move", sie: "Your move", beide: "A joint step" };
export default function Mandatslinie() {
  const [a, setA] = useState(0); const [i, setI] = useState(0); const [von, setVon] = useState(false); const ref = useRef<HTMLDivElement>(null);
  // Die Linie läuft einmal von selbst, sobald sie im Bild ist, und hört auf, wenn jemand klickt.
  useEffect(() => { if (ruhig() || von) return; const el = ref.current; if (!el) return; let t = 0; const io = new IntersectionObserver(([e]) => { clearInterval(t); if (e.isIntersecting) t = window.setInterval(() => setI((x) => { if (x >= 4) { clearInterval(t); return x; } return x + 1; }), 3200); }, { threshold: 0.4 }); io.observe(el); return () => { io.disconnect(); clearInterval(t); }; }, [von]);
  const s = ARTEN[a].s[i];
  return (
    <div className="saw" ref={ref}>
      <div className="saw-arten" role="group" aria-label="Kind of engagement">{ARTEN.map((x, k) => <button type="button" key={x.t} aria-pressed={k === a} onClick={() => { setA(k); setI(0); setVon(true); }}><b>{x.t}</b><span>{x.z}</span></button>)}</div>
      <div className="saw-linie" role="group" aria-label="Step" style={{ "--n": i } as React.CSSProperties}><i aria-hidden="true" />{ARTEN[a].s.map((x, k) => <button type="button" key={x.n} aria-pressed={k === i} className={k < i ? "war" : ""} onClick={() => { setI(k); setVon(true); }}><em className={x.am} aria-hidden="true" /><b>{x.n}</b><span>{x.zeit}</span></button>)}</div>
      <div className="saw-blatt" key={`${a}-${i}`} aria-live={von ? "polite" : "off"}>
        <div className={`saw-hand ${s.am}`}><span>In your hands</span><b>{s.hand}</b><em>{AM[s.am]}</em></div>
        <dl><div><dt>What we do</dt><dd>{s.wir}</dd></div><div><dt>What you do</dt><dd>{s.sie}</dd></div></dl>
      </div>
    </div>
  );
}
