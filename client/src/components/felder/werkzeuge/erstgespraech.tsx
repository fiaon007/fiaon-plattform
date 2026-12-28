import { useState } from "react";
import { Pfeil, useWelt } from "../welt";
import "./erstgespraech.css";

type A = { t: string; wer: string; punkte: string[]; mit: string[]; frage: string };
// Für jedes Anliegen gleich: zwanzig Minuten gehören dem Klienten, zehn unserer Einordnung. So sagt es auch der Ablauf der Seite.
const MINUTEN = [6, 14, 5, 3, 2];
const L: A[] = [
  { t: "Eine US-Gesellschaft gründen", wer: "Justin Schwarzott oder Florentine Lombardi", frage: "Was soll die Gesellschaft in den USA tun, was Ihre heutige Firma nicht kann?",
    punkte: ["Ihr Unternehmen und Ihr Plan für die USA", "Kunden, Ware, Reisen, Personal vor Ort", "Delaware, Florida oder Wyoming", "Kosten im ersten Jahr und danach", "Nächster Schritt"], mit: ["Drei mögliche Namen", "Ihre heutige Rechtsform", "Name Ihres Steuerberaters"] },
  { t: "Kapital und Firmenkarten in den USA", wer: "Justin Schwarzott", frage: "Wofür soll das Kapital arbeiten, und wie fließt es zurück?",
    punkte: ["Ihr Vorhaben und der Betrag", "Einkommen, Umsatz, bestehende Verpflichtungen", "Was Institute in den USA sehen wollen", "Reihenfolge und Honorar", "Nächster Schritt"], mit: ["Gewünschter Rahmen in US-Dollar", "Jahreseinkommen, ungefähr", "Laufende Raten im Monat"] },
  { t: "In einen neuen Markt eintreten", wer: "Justin Schwarzott", frage: "Wer im neuen Markt hat Sie schon einmal um ein Angebot gebeten?",
    punkte: ["Produkt und bisherige Anfragen", "Zoll, Haftung, Versicherung, Personal", "Export, Partner oder eigene Gesellschaft", "Was zuerst geklärt gehört", "Nächster Schritt"], mit: ["Umsatz im Ausland, falls vorhanden", "Zwei Wunschkunden", "Wer im Haus dafür Zeit hätte"] },
  { t: "Eine Finanzierung im Inland vorbereiten", wer: "Florentine Lombardi", frage: "Was würde Ihre Hausbank als Erstes fragen?",
    punkte: ["Vorhaben, Betrag, Zeitpunkt", "Abschlüsse und laufendes Jahr", "Ob Fördermittel infrage kommen", "Welche Mappe es braucht", "Nächster Schritt"], mit: ["Letzter Jahresabschluss", "Angebot für die Investition", "Datum des Banktermins"] },
  { t: "Nachfolge, Verkauf oder Kauf", wer: "Justin Schwarzott", frage: "Was soll am Tag nach der Übergabe noch genauso sein wie heute?",
    punkte: ["Ihr Betrieb und Ihr Wunsch", "Familie, Team, Käufer, Zeitraum", "Wert und Finanzierung, grob", "Was vorher geordnet werden muss", "Nächster Schritt"], mit: ["Umsatz und Ergebnis der letzten drei Jahre", "Wer davon schon weiß", "Ihr Wunschjahr"] },
  { t: "Einen Geschäftspartner prüfen", wer: "Florentine Lombardi", frage: "Was an diesem Geschäft lässt Sie zögern?",
    punkte: ["Wer ist es, worum geht es", "Was Sie schon wissen und woher", "Welche Quellen offenstehen", "Kurzprüfung oder ausführliche Prüfung", "Nächster Schritt"], mit: ["Voller Firmenname und Land", "Entwurf des Vertrags", "Datum, zu dem Sie zusagen sollen"] },
  { t: "Den Stand meines Unternehmens klären", wer: "Florentine Lombardi", frage: "Welche Sorge nehmen Sie abends mit nach Hause?",
    punkte: ["Wie der Betrieb heute läuft", "Kasse, Kunden, Führung, Verträge", "Was zusammenhängt und was nicht", "Standortbestimmung oder einzelnes Vorhaben", "Nächster Schritt"], mit: ["Letzter Jahresabschluss", "Zahl der Mitarbeiter", "Drei Dinge, die liegen bleiben"] },
];
export default function Tagesordnung() {
  const [i, setI] = useState(0); const [kopiert, setK] = useState(false); const w = useWelt(); const a = L[i]; let zeit = 0;
  const text = `Erstgespräch: ${a.t}\n\n${a.punkte.map((p, k) => `${MINUTEN[k]} Min.  ${p}`).join("\n")}\n\nBereitlegen:\n${a.mit.map((m) => `- ${m}`).join("\n")}\n\nFrage vorab: ${a.frage}`;
  const kopieren = async () => { try { await navigator.clipboard.writeText(text); } catch { const f = document.createElement("textarea"); f.value = text; document.body.append(f); f.select(); document.execCommand("copy"); f.remove(); } setK(true); setTimeout(() => setK(false), 2400); };
  return (
    <div className="egw">
      <div className="egw-wahl" role="group" aria-label="Ihr Anliegen">{L.map((x, k) => <button type="button" key={x.t} aria-pressed={k === i} onClick={() => { setI(k); setK(false); }}><b>{x.t}</b></button>)}</div>
      <div className="egw-karte" aria-live="polite">
        <div className="egw-kopf"><h3>Tagesordnung</h3><span>Dreißig Minuten mit {a.wer}</span></div>
        <div className="egw-plan"><p>Minute</p><ol key={i}>{a.punkte.map((p, k) => { const m = MINUTEN[k], von = zeit; zeit += m; return <li key={p} style={{ "--von": von / 30, "--m": m / 30, "--k": k } as React.CSSProperties}><span>{String(von).padStart(2, "0")}</span><b>{p}</b><i aria-hidden="true" /></li>; })}</ol></div>
        <div className="egw-unten"><div><h4>Bereitlegen</h4><ul>{a.mit.map((m) => <li key={m}>{m}</li>)}</ul></div><div><h4>Diese Frage stellen wir Ihnen</h4><p>{a.frage}</p></div></div>
        <div className="egw-taten"><a href={w.gespraech} {...(w.extern ? { target: "_blank", rel: "noopener" } : {})}>Termin dazu vereinbaren<Pfeil /></a><button type="button" onClick={kopieren}>{kopiert ? "Kopiert" : "Tagesordnung kopieren"}</button></div>
      </div>
    </div>
  );
}
