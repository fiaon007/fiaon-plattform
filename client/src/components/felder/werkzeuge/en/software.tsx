import { fein } from "../../feinsatz";
import { useState } from "react";
import { useWelt } from "../../welt";
import "../software.css";

type Antwort = "ja" | "offen" | "nein";
const Z: { f: string; d: string; was: string; wer: string; ziel?: string }[] = [
  { f: "Tax form on file?", d: "Is your tax form ready to send?", was: "A W-9 with a US tax number, or a Form W-8. Which one applies depends on who invoices and how the company is taxed. Without a form, the accounts department will not set you up.", wer: "US accountant (CPA)" },
  { f: "ACH payment details", d: "Can we pay you by a transfer within the US?", was: "An account in US dollars with American bank details.", wer: "Putting accounts and currency in order", ziel: "zahlungsverkehr" },
  { f: "Certificate of insurance", d: "Are you insured in the US?", was: "Professional indemnity and public liability insurance whose cover includes the US and Canada.", wer: "Insurance broker" },
  { f: "Master Services Agreement", d: "Do you accept a master agreement under US law?", was: "Limit of liability, rights in the work product, jurisdiction. Have it read before you agree.", wer: "US attorney" },
  { f: "SOC 2 or ISO 27001", d: "Is there evidence of information security?", was: "A report or certificate from a third party. Alternatively, a self-assessment backed by evidence.", wer: "Licensed auditor" },
  { f: "Data processing terms", d: "Can you show where our data is held and who sees it?", was: "A data processing agreement and a list of sub-processors.", wer: "Data protection lawyer" },
  { f: "Support hours, ET", d: "Is someone available at your end at four in the afternoon New York time?", was: "By then it is ten at night where you are. A US number with a clear rule for what happens at night.", wer: "US number and AI telephone", ziel: "website-us-nummer" },
  { f: "US mailing address", d: "Do you have a US address for contracts and post?", was: "A business address in the US where post is accepted for you.", wer: "Your company’s address", ziel: "us-firmengruendung" },
  { f: "Invoice requirements", d: "Can you invoice to our specification?", was: "In US dollars, with the customer’s PO number, through the customer’s portal.", wer: "You set this up yourself" },
];
const WORT: Record<Antwort, string> = { ja: "Yes", offen: "Unclear", nein: "No" };
// Die ersten drei Zeilen des Bogens. Der Hinweis nennt nur, was davon noch offen ist.
const ERST = ["the tax form", "the account", "the insurance"];
export default function Fragebogen() {
  const [a, setA] = useState<(Antwort | null)[]>(Z.map(() => null)); const w = useWelt(); const setze = (i: number, x: Antwort) => setA(a.map((y, k) => (k === i ? x : y)));
  const n = a.filter(Boolean).length, ja = a.filter((x) => x === "ja").length; const fehlt = Z.map((z, i) => ({ ...z, a: a[i] })).filter((z) => z.a === "nein" || z.a === "offen"); const erst = ERST.filter((_, i) => a[i] !== "ja").join(", ").replace(/, ([^,]*)$/, " and $1");
  return (
    <div className="sfw">
      <ol className="sfw-bogen">{Z.map((z, i) => <li key={z.f} className={a[i] ?? ""}><div className="sfw-frage"><b lang="en">{fein(z.f)}</b><span>{fein(z.d)}</span></div>
        <div className="sfw-wahl" role="group" aria-label={z.d}>{(["ja", "offen", "nein"] as const).map((x) => <button type="button" key={x} aria-pressed={a[i] === x} onClick={() => setze(i, x)}>{WORT[x]}</button>)}</div><p>{fein(z.was)}</p></li>)}</ol>
      <aside className="sfw-stand" aria-live="polite"><div>
        <span className="kopf">Your form</span><b className="zahl">{ja}<small> of {Z.length}</small></b>
        <div className="sfw-felder" aria-hidden="true">{a.map((x, i) => <i key={i} className={x ?? ""} />)}</div>
        <p>{n === 0 ? "The form fills with every answer." : n < Z.length ? `${Z.length - n} ${Z.length - n === 1 ? "line" : "lines"} to go.` : fehlt.length === 0 ? "You could return the form today." : fehlt.length <= 3 ? "That is close. You can settle the rest in parallel." : erst ? `Settle ${erst} first. The rest follows from there.` : "Settle the open lines one after another."}</p>
        {fehlt.length > 0 && <ul>{fehlt.map((z) => <li key={z.f}><span>{fein(z.d)}</span>{z.ziel ? <a href={w.zu(z.ziel)}>{z.wer}</a> : <em>{z.wer}</em>}</li>)}</ul>}
        {n > 0 && <button type="button" className="neu" onClick={() => setA(Z.map(() => null))}>Start again</button>}
      </div></aside>
    </div>
  );
}
