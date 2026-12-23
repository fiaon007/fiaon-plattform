import { useState } from "react";
import "./fuer-steuerberater.css";

const F: { t: string; z: string; zuerst: string; sie: string[]; wir: string[]; usa: string[]; akte: string[] }[] = [
  { t: "Tochter einer GmbH", z: "Die GmbH gründet in den USA", zuerst: "Wer führt die Tochter, und von wo aus?",
    sie: ["Ort der Geschäftsleitung und Verrechnungspreise einordnen", "Beteiligung beim Finanzamt anzeigen", "Einlage und Darlehen in der GmbH erfassen"], wir: ["Eintragung, Registered Agent und Anschrift", "Steuernummer EIN beantragen", "Vorgänge mit der Mutter laufend erfassen"], usa: ["Form 5472 und Form 1120", "Einordnung nach US-Steuerrecht"], akte: ["Stammblatt", "Certificate of Formation", "Operating Agreement", "Fristenplan"] },
  { t: "LLC eines Einzelunternehmers", z: "Ihr Klient hält sie selbst", zuerst: "Kapital- oder Personengesellschaft aus Sicht des Inlands?",
    sie: ["LLC anhand des Vertrags einordnen", "Gründung beim Finanzamt anzeigen", "Einkünfte in der Erklärung zuordnen"], wir: ["Vertragsentwurf vor der Gründung an Sie senden", "Eintragung und Steuernummern", "Fristen von Staat und IRS führen"], usa: ["Prüfen, ob in den USA Einkünfte zu erklären sind", "Form 5472 mit Form 1120"], akte: ["Vertragsentwurf vorab", "Stammblatt", "Belegliste der Einlagen"] },
  { t: "Erster Mitarbeiter in den USA", z: "Verkauf oder Service vor Ort", zuerst: "Entsteht durch die Person eine Betriebsstätte?",
    sie: ["Betriebsstätte und Entsendung beurteilen", "Sozialversicherung mit dem Klienten klären"], wir: ["Anmeldung im Bundesstaat des Mitarbeiters", "Lohnabrechner und Versicherung einrichten", "Unterlagen für den ersten Tag"], usa: ["Lohnsteuern des Bundes und des Staats", "Arbeitsvertrag durch US-Anwalt"], akte: ["Aufstellung der Arbeitgeberkosten", "Registrierungen", "Kalender der Lohnmeldungen"] },
  { t: "LLC ohne Unterlagen", z: "Online gegründet, dann vergessen", zuerst: "Was wurde seit der Gründung nicht gemeldet?",
    sie: ["Folgen im Inland beurteilen", "Nachmeldung beim Finanzamt abstimmen"], wir: ["Stand beim Bundesstaat abfragen", "Fehlende Berichte und Gebühren auflisten", "Unterlagen wiederbeschaffen"], usa: ["Versäumte Meldungen nachreichen", "Begründung gegenüber der IRS formulieren"], akte: ["Bestandsblatt mit Lücken", "Registerauszug", "Reihenfolge der Nachmeldungen"] },
];
export default function Schreibtische() {
  const [i, setI] = useState(0); const f = F[i];
  const Tisch = ({ n, k, p, v }: { n: string; k: string; p: string[]; v: number }) => <section className={`fst-tisch ${k}`}><h3>{n}</h3><ul key={i}>{p.map((x, j) => <li key={x} style={{ animationDelay: `${(v + j) * 0.07}s` }}>{x}</li>)}</ul></section>;
  return (
    <div className="fst">
      <div className="fst-faelle" role="group" aria-label="Fall">{F.map((x, k) => <button type="button" key={x.t} aria-pressed={k === i} onClick={() => setI(k)}><b>{x.t}</b><span>{x.z}</span></button>)}</div>
      <p className="fst-zuerst" aria-live="polite"><span>Zuerst klären</span><b key={i}>{f.zuerst}</b></p>
      <div className="fst-tische"><Tisch n="Ihr Schreibtisch" k="ihr" p={f.sie} v={0} /><Tisch n="Unser Schreibtisch" k="unser" p={f.wir} v={2} /><Tisch n="In den USA" k="usa" p={f.usa} v={4} /></div>
      <div className="fst-akte"><h3>In Ihre Akte</h3><ul key={i}>{f.akte.map((x, j) => <li key={x} style={{ animationDelay: `${0.35 + j * 0.08}s` }}>{x}</li>)}</ul></div>
    </div>
  );
}
