import { useState } from "react";
import { FIAON_FIRMA } from "@shared/fiaon-firma";
import "../ueber-uns.css";

const CH = `https://find-and-update.company-information.service.gov.uk/company/${FIAON_FIRMA.companyNo}`;
const P: { f: string; a: string; wert: string; woher: string; knopf: string; url: string; merke: string }[] = [
  { f: "Does this company exist?", a: "Name in the register", wert: FIAON_FIRMA.name, woher: "Companies House, England and Wales", knopf: "Open the register entry", url: CH, merke: "On the register entry, the status reads: Active." },
  { f: "Since when?", a: "Incorporated on", wert: "3 July 2026", woher: "Companies House, line “Incorporated on”", knopf: "Open the register entry", url: CH, merke: "We are a young firm. The first annual accounts are due in 2028." },
  { f: "Who is responsible for it?", a: "Director", wert: FIAON_FIRMA.director, woher: "Companies House, list of officers", knopf: "View the officers", url: `${CH}/officers`, merke: "The register also shows the date of appointment." },
  { f: "Where is the registered office?", a: "Address", wert: `${FIAON_FIRMA.strasse}, London`, woher: "Companies House, registered office address", knopf: "Open the register entry", url: CH, merke: "Compare the address with the one on your contract and invoice. They must match." },
  { f: "Can I reach someone there?", a: "Telephone", wert: FIAON_FIRMA.hotline, woher: "Legal notice on fiaon.com", knopf: "Call", url: `tel:${FIAON_FIRMA.hotlineTel}`, merke: "Dial the number before you entrust anything to us, and ask for one of the three names." },
  { f: "Who is my contracting party?", a: "In every contract", wert: `${FIAON_FIRMA.name}, no. ${FIAON_FIRMA.companyNo}`, woher: "Legal notice and the first lines of your contract", knopf: "Read the legal notice", url: "https://www.fiaon.com/impressum?bereich=business", merke: "If another name appears there, do not sign, and ask us about it." },
];
export default function Nachpruefen() {
  const [i, setI] = useState(0); const [ok, setOk] = useState<number[]>([]); const p = P[i]; const fertig = ok.length === P.length;
  const haken = () => { const n = ok.includes(i) ? ok.filter((x) => x !== i) : [...ok, i]; setOk(n); const offen = P.findIndex((_, k) => !n.includes(k)); if (n.length > ok.length && offen >= 0) setTimeout(() => setI(offen), 520); };
  return (
    <div className="uuw">
      <ol className="uuw-fragen">{P.map((x, k) => <li key={x.f}><button type="button" aria-pressed={k === i} className={ok.includes(k) ? "ok" : ""} onClick={() => setI(k)}><i aria-hidden="true" /><b>{x.f}</b>{ok.includes(k) && <span>checked</span>}</button></li>)}</ol>
      <div className="uuw-karte" aria-live="polite">
        <div className="uuw-auszug" key={i}><span>{p.a}</span><b>{p.wert}</b><em>{p.woher}</em></div>
        <p>{p.merke}</p>
        <div className="uuw-taten"><a href={p.url} {...(p.url.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>{p.knopf}</a><button type="button" aria-pressed={ok.includes(i)} onClick={haken}>{ok.includes(i) ? "Remove tick" : "I have checked this"}</button></div>
        <div className="uuw-stand" style={{ "--p": ok.length / P.length } as React.CSSProperties}><i aria-hidden="true" /><span>{fertig ? "Six out of six. The same list helps with any company you transfer money to." : `${ok.length} of ${P.length} checked`}</span></div>
      </div>
    </div>
  );
}
