import { useEffect, useRef, useState } from "react";
import { ruhig } from "../welt";
import "./so-arbeiten-wir.css";

type S = { n: string; zeit: string; wir: string; sie: string; hand: string; am: "wir" | "sie" | "beide" };
const ARTEN: { t: string; z: string; s: S[] }[] = [
  { t: "Gesellschaft gründen", z: "etwa eine US-LLC", s: [
    { n: "Gespräch", zeit: "Dreißig Minuten", wir: "Bundesstaat, Zweck und Kapitalrahmen mit Ihnen einordnen", sie: "Vorhaben schildern", hand: "Eine Einschätzung", am: "beide" },
    { n: "Prüfung", zeit: "Online", wir: "Honorar und Umfang vollständig aufstellen", sie: "Angaben eintragen, in Ruhe lesen", hand: "Ihre persönliche Prüfungsseite", am: "wir" },
    { n: "Vertrag", zeit: "Wenn Sie zusagen", wir: "Vertrag und Rechnung senden", sie: "Namen wählen, online unterzeichnen, Reisepass hochladen", hand: "Der unterzeichnete Vertrag", am: "sie" },
    { n: "Arbeit", zeit: "Je nach Bundesstaat", wir: "Anmeldung, Operating Agreement, Adresse und Steuernummer", sie: "Vorgelegte Formulare unterzeichnen", hand: "Die Eintragungsurkunde", am: "wir" },
    { n: "Übergabe", zeit: "Nach der Steuernummer", wir: "Dokumente ordnen, Fristen eintragen", sie: "Mappe durchsehen, Fragen stellen", hand: "Ihre Gesellschaft mit allen Papieren", am: "beide" } ] },
  { t: "Unterlage erstellen", z: "etwa eine Mappe für die Bank", s: [
    { n: "Gespräch", zeit: "Dreißig Minuten", wir: "Klären, wer die Unterlage liest und was er wissen will", sie: "Anlass und Termin nennen", hand: "Eine grobe Gliederung", am: "beide" },
    { n: "Angebot", zeit: "Danach schriftlich", wir: "Umfang, Seiten und Termin festlegen", sie: "Fehlendes ergänzen", hand: "Der Auftrag auf einer Seite", am: "wir" },
    { n: "Vertrag", zeit: "Wenn Sie zusagen", wir: "Liste der nötigen Zahlen senden", sie: "Abschlüsse und Verträge hochladen", hand: "Vertrag und Unterlagenliste", am: "sie" },
    { n: "Arbeit", zeit: "Vier bis sechs Wochen", wir: "Rechnen, schreiben, gestalten", sie: "Einen Entwurf prüfen", hand: "Der erste Entwurf", am: "wir" },
    { n: "Übergabe", zeit: "Vor Ihrem Termin", wir: "Rückfragen mit Ihnen proben", sie: "Einmal laut vortragen", hand: "Die fertige Mappe als Datei", am: "beide" } ] },
  { t: "Prüfung mit Bericht", z: "etwa Standort oder Geschäftspartner", s: [
    { n: "Gespräch", zeit: "Dreißig Minuten", wir: "Den Anlass und die eigentliche Frage herausarbeiten", sie: "Sagen, was Sie beunruhigt", hand: "Eine klare Prüffrage", am: "beide" },
    { n: "Angebot", zeit: "Danach schriftlich", wir: "Tiefe und Quellen der Prüfung vorschlagen", sie: "Umfang wählen", hand: "Der Prüfplan", am: "wir" },
    { n: "Vertrag", zeit: "Wenn Sie zusagen", wir: "Vertraulichkeit schriftlich vereinbaren", sie: "Zugänge und Unterlagen freigeben", hand: "Vertrag und Vertraulichkeit", am: "sie" },
    { n: "Arbeit", zeit: "Eine bis vier Wochen", wir: "Quellen lesen, rechnen, Lücken nachfragen", sie: "Rückfragen beantworten", hand: "Zwischenstand mit offenen Punkten", am: "wir" },
    { n: "Übergabe", zeit: "Ein Termin", wir: "Bericht vorstellen und begründen", sie: "Fragen, bis alles klar ist", hand: "Bericht mit Ampel und Reihenfolge", am: "beide" } ] },
  { t: "Laufende Begleitung", z: "etwa Strategie oder Finanzleitung", s: [
    { n: "Gespräch", zeit: "Dreißig Minuten", wir: "Heraushören, was seit Monaten liegen bleibt", sie: "Erzählen, was Sie sich vorgenommen haben", hand: "Drei Themen für den Anfang", am: "beide" },
    { n: "Angebot", zeit: "Danach schriftlich", wir: "Dauer, Takt und Messwerte vorschlagen", sie: "Prüfen, wie viel Zeit Sie selbst haben", hand: "Ein Plan mit Terminen", am: "wir" },
    { n: "Vertrag", zeit: "Wenn Sie zusagen", wir: "Aufschreiben, wer was bis wann erledigt", sie: "Zuständige im Haus bestimmen", hand: "Vertrag und Kalender", am: "sie" },
    { n: "Arbeit", zeit: "Drei oder sechs Monate", wir: "Zahlen aufbereiten, Termine führen, Offenes nachhalten", sie: "Umsetzen und entscheiden", hand: "Ein Protokoll je Termin", am: "beide" },
    { n: "Übergabe", zeit: "Letzter Termin", wir: "Bilanz ziehen, Abläufe aufschreiben", sie: "Über eine Fortsetzung entscheiden", hand: "Ein Betrieb, der ohne uns weiterläuft", am: "beide" } ] },
];
const AM = { wir: "Am Zug: FIAON", sie: "Am Zug: Sie", beide: "Am Zug: beide" };
export default function Mandatslinie() {
  const [a, setA] = useState(0); const [i, setI] = useState(0); const [von, setVon] = useState(false); const ref = useRef<HTMLDivElement>(null);
  // Die Linie läuft einmal von selbst, sobald sie im Bild ist, und hört auf, wenn jemand klickt.
  useEffect(() => { if (ruhig() || von) return; const el = ref.current; if (!el) return; let t = 0; const io = new IntersectionObserver(([e]) => { clearInterval(t); if (e.isIntersecting) t = window.setInterval(() => setI((x) => { if (x >= 4) { clearInterval(t); return x; } return x + 1; }), 3200); }, { threshold: 0.4 }); io.observe(el); return () => { io.disconnect(); clearInterval(t); }; }, [von]);
  const s = ARTEN[a].s[i];
  return (
    <div className="saw" ref={ref}>
      <div className="saw-arten" role="group" aria-label="Art des Mandats">{ARTEN.map((x, k) => <button type="button" key={x.t} aria-pressed={k === a} onClick={() => { setA(k); setI(0); setVon(true); }}><b>{x.t}</b><span>{x.z}</span></button>)}</div>
      <div className="saw-linie" role="group" aria-label="Station" style={{ "--n": i } as React.CSSProperties}><i aria-hidden="true" />{ARTEN[a].s.map((x, k) => <button type="button" key={x.n} aria-pressed={k === i} className={k < i ? "war" : ""} onClick={() => { setI(k); setVon(true); }}><em className={x.am} aria-hidden="true" /><b>{x.n}</b><span>{x.zeit}</span></button>)}</div>
      <div className="saw-blatt" key={`${a}-${i}`} aria-live={von ? "polite" : "off"}>
        <div className={`saw-hand ${s.am}`}><span>In Ihrer Hand</span><b>{s.hand}</b><em>{AM[s.am]}</em></div>
        <dl><div><dt>Das tun wir</dt><dd>{s.wir}</dd></div><div><dt>Das tun Sie</dt><dd>{s.sie}</dd></div></dl>
      </div>
    </div>
  );
}
