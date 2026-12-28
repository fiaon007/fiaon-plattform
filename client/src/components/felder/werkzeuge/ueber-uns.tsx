import { useState } from "react";
import { FIAON_FIRMA } from "@shared/fiaon-firma";
import "./ueber-uns.css";

const CH = `https://find-and-update.company-information.service.gov.uk/company/${FIAON_FIRMA.companyNo}`;
const P: { f: string; a: string; wert: string; woher: string; knopf: string; url: string; merke: string }[] = [
  { f: "Gibt es diese Firma?", a: "Name im Register", wert: FIAON_FIRMA.name, woher: "Companies House, England und Wales", knopf: "Registerblatt öffnen", url: CH, merke: "Auf dem Registerblatt steht als Status „Active“, also aktiv." },
  { f: "Seit wann?", a: "Eingetragen am", wert: "3. Juli 2026", woher: "Companies House, Zeile „Incorporated on“", knopf: "Registerblatt öffnen", url: CH, merke: "Wir sind ein junges Haus. Der erste Jahresabschluss ist 2028 fällig." },
  { f: "Wer steht dafür ein?", a: "Director", wert: FIAON_FIRMA.director, woher: "Companies House, Liste der Amtsträger", knopf: "Amtsträger ansehen", url: `${CH}/officers`, merke: "So heißt das Amt im britischen Register. Dort steht auch das Datum der Ernennung." },
  { f: "Wo ist der Sitz?", a: "Anschrift", wert: `${FIAON_FIRMA.strasse}, London`, woher: "Companies House, eingetragener Sitz", knopf: "Registerblatt öffnen", url: CH, merke: "Vergleichen Sie die Anschrift mit der auf Vertrag und Rechnung. Sie muss übereinstimmen." },
  { f: "Erreiche ich dort jemanden?", a: "Telefon", wert: FIAON_FIRMA.hotline, woher: "Impressum auf fiaon.com", knopf: "Anrufen", url: `tel:${FIAON_FIRMA.hotlineTel}`, merke: "Wählen Sie die Nummer, bevor Sie uns etwas anvertrauen, und fragen Sie nach einem der drei Namen." },
  { f: "Wer ist mein Vertragspartner?", a: "In jedem Vertrag", wert: `${FIAON_FIRMA.name}, Nr. ${FIAON_FIRMA.companyNo}`, woher: "Impressum und Kopf Ihres Vertrags", knopf: "Impressum lesen", url: "https://www.fiaon.com/impressum?bereich=business", merke: "Steht dort ein anderer Name, unterzeichnen Sie nicht und fragen Sie bei uns nach." },
];
export default function Nachpruefen() {
  const [i, setI] = useState(0); const [ok, setOk] = useState<number[]>([]); const p = P[i]; const fertig = ok.length === P.length;
  const haken = () => { const n = ok.includes(i) ? ok.filter((x) => x !== i) : [...ok, i]; setOk(n); const offen = P.findIndex((_, k) => !n.includes(k)); if (n.length > ok.length && offen >= 0) setTimeout(() => setI(offen), 520); };
  return (
    <div className="uuw">
      <ol className="uuw-fragen">{P.map((x, k) => <li key={x.f}><button type="button" aria-pressed={k === i} className={ok.includes(k) ? "ok" : ""} onClick={() => setI(k)}><i aria-hidden="true" /><b>{x.f}</b>{ok.includes(k) && <span>geprüft</span>}</button></li>)}</ol>
      <div className="uuw-karte" aria-live="polite">
        <div className="uuw-auszug" key={i}><span>{p.a}</span><b>{p.wert}</b><em>{p.woher}</em></div>
        <p>{p.merke}</p>
        <div className="uuw-taten"><a href={p.url} {...(p.url.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>{p.knopf}</a><button type="button" aria-pressed={ok.includes(i)} onClick={haken}>{ok.includes(i) ? "Haken entfernen" : "Habe ich geprüft"}</button></div>
        <div className="uuw-stand" style={{ "--p": ok.length / P.length } as React.CSSProperties}><i aria-hidden="true" /><span>{fertig ? "Sechs von sechs. Dieselbe Liste hilft bei jedem Unternehmen, dem Sie Geld überweisen." : `${ok.length} von ${P.length} geprüft`}</span></div>
      </div>
    </div>
  );
}
