import { fein } from "../../feinsatz";
import { useState } from "react";
import { useWelt } from "../../welt";
import "../software.css";

type Antwort = "ja" | "offen" | "nein";
const Z: { f: string; d: string; was: string; wer: string; ziel?: string }[] = [
  { f: "Tax form on file?", d: "Which tax form do you send?", was: "W-9 with a US tax number, or W-8BEN-E for foreign companies. Without a form, the accounts department will not set you up.", wer: "With a US company of your own: W-9", ziel: "us-firmengruendung" },
  { f: "ACH payment details", d: "Can we pay you by domestic transfer?", was: "An account in US dollars with American bank details.", wer: "Putting accounts and currency in order", ziel: "zahlungsverkehr" },
  { f: "Certificate of insurance", d: "Are you insured in the US?", was: "Professional indemnity and public liability insurance whose cover includes the US and Canada.", wer: "Insurance broker" },
  { f: "Master Services Agreement", d: "Do you accept a master agreement under US law?", was: "Limit of liability, rights in the work product, jurisdiction. Have it read before you agree.", wer: "US attorney" },
  { f: "SOC 2 or ISO 27001", d: "Is there evidence of information security?", was: "A report or certificate from a third party. Alternatively, a self-assessment backed by evidence.", wer: "Licensed auditor" },
  { f: "Data processing terms", d: "Where is our data held, and who sees it?", was: "A data processing agreement and a list of sub-processors.", wer: "Data protection lawyer" },
  { f: "Support hours, ET", d: "Who picks up at four in the afternoon in New York?", was: "By then it is ten at night where you are. A US number with a clear rule for what happens at night.", wer: "US number and AI telephone", ziel: "website-us-nummer" },
  { f: "US mailing address", d: "Where may contracts and post be sent?", was: "A business address in the US where post is accepted for you.", wer: "Your company’s address", ziel: "us-firmengruendung" },
  { f: "Invoice requirements", d: "Can you invoice to our specification?", was: "In US dollars, with the customer’s PO number, through the customer’s portal.", wer: "You set this up yourself" },
];
const WORT: Record<Antwort, string> = { ja: "Yes", offen: "Unclear", nein: "No" };
export default function Fragebogen() {
  const [a, setA] = useState<(Antwort | null)[]>(Z.map(() => null)); const w = useWelt(); const setze = (i: number, x: Antwort) => setA(a.map((y, k) => (k === i ? x : y)));
  const n = a.filter(Boolean).length, ja = a.filter((x) => x === "ja").length; const fehlt = Z.map((z, i) => ({ ...z, a: a[i] })).filter((z) => z.a === "nein" || z.a === "offen");
  return (
    <div className="sfw">
      <ol className="sfw-bogen">{Z.map((z, i) => <li key={z.f} className={a[i] ?? ""}><div className="sfw-frage"><b lang="en">{fein(z.f)}</b><span>{fein(z.d)}</span></div>
        <div className="sfw-wahl" role="group" aria-label={z.d}>{(["ja", "offen", "nein"] as const).map((x) => <button type="button" key={x} aria-pressed={a[i] === x} onClick={() => setze(i, x)}>{WORT[x]}</button>)}</div><p>{fein(z.was)}</p></li>)}</ol>
      <aside className="sfw-stand" aria-live="polite"><div>
        <span className="kopf">Your form</span><b className="zahl">{ja}<small> of {Z.length}</small></b>
        <div className="sfw-felder" aria-hidden="true">{a.map((x, i) => <i key={i} className={x ?? ""} />)}</div>
        <p>{n === 0 ? "The form fills with every answer." : n < Z.length ? `${Z.length - n} ${Z.length - n === 1 ? "line" : "lines"} to go.` : fehlt.length === 0 ? "You could return the form today." : fehlt.length <= 3 ? "That is close. You can settle the rest in parallel." : "Begin with company, account and insurance. The rest depends on them."}</p>
        {fehlt.length > 0 && <ul>{fehlt.map((z) => <li key={z.f}><span>{fein(z.d)}</span>{z.ziel ? <a href={w.zu(z.ziel)}>{z.wer}</a> : <em>{z.wer}</em>}</li>)}</ul>}
        {n > 0 && <button type="button" className="neu" onClick={() => setA(Z.map(() => null))}>Start again</button>}
      </div></aside>
    </div>
  );
}
