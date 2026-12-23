// Unterlagen-Stand: Zehn Unterlagen, sieben Kapitel. Ein Kapitel ist belegt, wenn alle seine Unterlagen vorliegen.
import { useState, type CSSProperties } from "react";
import { Haken } from "./teile";
import "./businessplan-e2-visum.css";

type Wer = "sie" | "partner" | "fiaon";
const U: { id: string; n: string; z: string; wer: Wer }[] = [
  { id: "eignung", n: "Einschätzung des Anwalts", z: "Passt das Visum zu Person und Vorhaben?", wer: "partner" },
  { id: "liste", n: "Vorgaben des Konsulats", z: "Umfang und Reihenfolge der Anlagen", wer: "partner" },
  { id: "pass", n: "Reisepass", z: "Staatsangehörigkeit eines Vertragslandes", wer: "sie" },
  { id: "lebenslauf", n: "Lebenslauf und Zeugnisse", z: "Erfahrung, die zum Betrieb passt", wer: "sie" },
  { id: "mittel", n: "Herkunft der Mittel", z: "Ersparnisse, Verkauf, Schenkung, je mit Beleg", wer: "sie" },
  { id: "zahlung", n: "Rechnungen und Zahlungsbelege", z: "Alles, was für den Betrieb schon floss", wer: "sie" },
  { id: "miete", n: "Mietvertrag oder Absichtserklärung", z: "Adresse, Laufzeit, Kaution", wer: "sie" },
  { id: "firma", n: "Unterlagen der US-Gesellschaft", z: "Gründung, Anteile, Steuernummer", wer: "fiaon" },
  { id: "standort", n: "Daten zum Standort", z: "Umkreis, Wettbewerb, Nachfrage", wer: "fiaon" },
  { id: "rechnung", n: "Kostenplan und Verkaufspreise", z: "Aus Ihren Angaben gerechnet", wer: "fiaon" },
];
const K: { n: string; en: string; braucht: string[] }[] = [
  { n: "Unternehmen", en: "Company", braucht: ["eignung", "firma"] }, { n: "Inhaber", en: "Investor", braucht: ["pass", "lebenslauf"] }, { n: "Investition", en: "Investment", braucht: ["zahlung", "miete"] }, { n: "Herkunft der Mittel", en: "Source of Funds", braucht: ["mittel", "liste"] },
  { n: "Markt und Standort", en: "Market", braucht: ["standort", "miete"] }, { n: "Fünf Jahre in Zahlen", en: "Projections", braucht: ["rechnung", "zahlung", "standort"] }, { n: "Personal", en: "Hiring Plan", braucht: ["rechnung", "firma"] },
];
const WER: Record<Wer, string> = { sie: "Sie", partner: "Ihr US-Einwanderungsanwalt", fiaon: "FIAON, sobald Sie uns beauftragen" };
const ZW = ["Kein", "Ein", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben"];
export default function UnterlagenStand() {
  const [da, setDa] = useState<string[]>(["pass", "lebenslauf"]);
  const fehlt = (k: (typeof K)[number]) => k.braucht.filter((b) => !da.includes(b)); const fertig = K.filter((k) => !fehlt(k).length).length;
  // Nächster Schritt: zuerst immer die Einschätzung des Anwalts, danach die Unterlage, die am meisten offene Kapitel weiterbringt.
  const offen = U.filter((u) => !da.includes(u.id)); const nutzen = (id: string) => K.reduce((s, k) => { const f = fehlt(k); return s + (f.includes(id) ? 1 / f.length : 0); }, 0);
  const naechste = !da.includes("eignung") ? U[0] : [...offen].sort((a, b) => nutzen(b.id) - nutzen(a.id))[0];
  return (
    <div className="ez">
      <div className="ez-liste">{(["partner", "sie", "fiaon"] as Wer[]).map((w) => { const z = U.filter((u) => u.wer === w); return <section key={w}><h3>{WER[w]}<small>{z.filter((u) => da.includes(u.id)).length} von {z.length}</small></h3>{z.map((u) => <Haken key={u.id} label={u.n} zeile={u.z} an={da.includes(u.id)} onChange={(x) => setDa(x ? [...da, u.id] : da.filter((d) => d !== u.id))} />)}</section>; })}</div>
      <div className="ez-plan" aria-live="polite">
        <div className="ez-kopf"><b key={fertig}>{ZW[fertig]}</b><span>{fertig < 2 ? "Kapitel hat" : "Kapitel haben"} alle Unterlagen, von sieben</span></div>
        <ol>{K.map((k) => { const f = fehlt(k), p = 1 - f.length / k.braucht.length; return <li key={k.n} className={p === 1 ? "voll" : ""} style={{ "--p": `${p * 100}%` } as CSSProperties}><i aria-hidden="true" /><span><b>{k.n}</b><em lang="en">{k.en}</em></span><small>{f.length ? `Wartet auf: ${f.map((id) => U.find((u) => u.id === id)!.n).join(", ")}` : "Unterlagen vollständig"}</small></li>; })}</ol>
        <div className="ez-dann" key={naechste?.id ?? "voll"}>{naechste ? <><span>Als Nächstes</span><b>{naechste.n}</b><em>Zuständig: {WER[naechste.wer]}</em></> : <><span>Vollständig</span><b>Der Plan kann geschrieben werden.</b><em>Danach gleicht ihn Ihr Anwalt mit dem Antrag ab.</em></>}</div>
      </div>
    </div>
  );
}
