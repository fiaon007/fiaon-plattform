import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pfeil } from "../welt";
import "./investorenunterlagen.css";

interface Folie { name: string; vorher: { t: string; z: string[] }; nachher: { t: string; bild: ReactNode; u: string }; frage: string; antwort: string }
const Balken = ({ z }: { z: [string, number, string][] }) => <div className="iv-balken">{z.map(([n, w, l]) => <p key={n}><span>{n}</span><i style={{ width: `${w}%` }} /><b>{l}</b></p>)}</div>;
const Gross = ({ w, l }: { w: string; l: string }) => <div className="iv-gross"><b>{w}</b><span>{l}</span></div>;
const F: Folie[] = [
  { name: "Problem", vorher: { t: "Das Problem", z: ["Werkstätten sind nicht digital", "Viele Prozesse sind ineffizient", "Der Markt braucht Innovation"] }, nachher: { t: "Eine Werkstatt schreibt jede Rechnung zweimal.", bild: <Gross w="6 Std." l="je Woche und Betrieb, gemessen in vierzehn Werkstätten" />, u: "Einmal in der Hebebühnen-Liste, einmal in der Kasse." }, frage: "Wer spürt dieses Problem so stark, dass er dafür zahlt?", antwort: "Eine gemessene Zahl aus echten Betrieben ersetzt drei Behauptungen." },
  { name: "Lösung", vorher: { t: "Unsere Lösung", z: ["Die All-in-one-Plattform", "Cloudbasiert und skalierbar", "KI-gestützte Funktionen"] }, nachher: { t: "Einmal eingeben. An der Hebebühne.", bild: <div className="iv-kette"><span>Auftrag</span><i /><span>Teile</span><i /><span>Rechnung</span></div>, u: "Die vorhandene Kasse bleibt stehen. Wir lesen und schreiben mit." }, frage: "Was muss der Kunde aufgeben, um das zu nutzen?", antwort: "Nichts. Genau das steht jetzt auf der Folie." },
  { name: "Markt", vorher: { t: "Riesiger Markt", z: ["Weltmarkt: 380 Mrd.\u00a0US\u2011$", "Wachstum: zweistellig", "Wir brauchen nur ein Prozent"] }, nachher: { t: "9.500 Betriebe, die wir anrufen können.", bild: <Balken z={[["Freie Werkstätten", 68, "38.000"], ["3 bis 12 Bühnen", 17, "9.500"], ["Plan in drei Jahren", 1, "250"]]} />, u: "Von der Gesamtzahl hinunter zu dem, was zu schaffen ist." }, frage: "Wie kommen Sie auf diese Zahl?", antwort: "Drei Zeilen, jede nachprüfbar. Die Milliarden entfallen." },
  { name: "Erlöse", vorher: { t: "Geschäftsmodell", z: ["Monatliche Beiträge", "Upselling-Potenzial", "Hohe Margen"] }, nachher: { t: "410 € im Monat, je Betrieb.", bild: <div className="iv-zwei"><Gross w="410 €" l="Beitrag im Monat" /><Gross w="96 €" l="Kosten im Monat" /></div>, u: "Betrieb und Betreuung eingerechnet." }, frage: "Was bleibt von diesem Beitrag übrig?", antwort: "314 €. Die Rechnung dazu steht im Zahlenmodell." },
  { name: "Entwicklung", vorher: { t: "Starke Traktion", z: ["Großes Interesse", "Viele Gespräche", "Erste Kunden begeistert"] }, nachher: { t: "Von 9 auf 62 Betriebe in neun Monaten.", bild: <svg className="iv-kurve" viewBox="0 0 400 150" preserveAspectRatio="none"><path d="M0 132L80 118L160 97L240 78L320 48L400 14" /></svg>, u: "Vier haben gekündigt, die Gründe stehen im Anhang." }, frage: "Wie viele sind wieder gegangen, und warum?", antwort: "Die Folie nennt es selbst. Das ist die stärkste Zeile der Präsentation." },
  { name: "Team", vorher: { t: "Unser Team", z: ["Visionär und CEO", "Tech-Genie und CTO", "Zwölf Unterstützer"] }, nachher: { t: "Eine kommt aus der Werkstatt, einer aus der Kasse.", bild: <div className="iv-koepfe"><p><b>Gründerin A</b><span>Elf Jahre Betriebsleitung, zwei Werkstätten</span></p><p><b>Gründer B</b><span>Baute Schnittstellen für Kassensysteme</span></p></div>, u: "Gesucht: Leitung Vertrieb, ab Frühjahr." }, frage: "Warum gerade Sie, und wer fehlt noch?", antwort: "Herkunft passt zum Problem, und die Lücke ist benannt." },
  { name: "Zahlen", vorher: { t: "Finanzplan", z: ["2027: 1 Mio. €", "2028: 5 Mio. €", "2029: 20 Mio. €"] }, nachher: { t: "Einnahmen und Ausgaben treffen sich 2030.", bild: <svg className="iv-kurve zwei" viewBox="0 0 400 150" preserveAspectRatio="none"><path className="b" d="M0 72L36 61L73 53L109 47L145 37L182 29L218 27L255 25L291 24L327 23L364 21L400 20" /><path d="M0 128L36 119L73 109L109 101L145 92L182 84L218 76L255 68L291 60L327 52L364 44L400 36" /></svg>, u: "Sechs neue Betriebe im Monat, so viele wie im Mittel der letzten neun Monate." }, frage: "Welche eine Annahme müsste falsch sein, damit alles kippt?", antwort: "Die Zahl neuer Betriebe. Der zweite Verlauf rechnet mit vier statt sechs." },
  { name: "Bedarf", vorher: { t: "Wir suchen", z: ["500.000 bis 2 Mio. €", "Für Wachstum und Marketing", "Bewertung verhandelbar"] }, nachher: { t: "750.000 € für achtzehn Monate.", bild: <Balken z={[["Entwicklung", 46, "46 %"], ["Vertrieb", 32, "32 %"], ["Betrieb", 14, "14 %"], ["Reserve", 8, "8 %"]]} />, u: "Danach: Werkstatt-App fertig, zweites Land eröffnet, 160 Betriebe als Kunden." }, frage: "Was ist erreicht, wenn das Geld aufgebraucht ist?", antwort: "Drei benannte Ziele statt eines Wunsches." },
];
export default function Folien() {
  const [i, setI] = useState(0); const [neu, setNeu] = useState(false); const leiste = useRef<HTMLDivElement>(null); const f = F[i]; const stand = useRef(0);
  const zu = (n: number) => { const z = Math.max(0, Math.min(F.length - 1, n)); setI(z); setNeu(false); };
  useEffect(() => { const el = leiste.current, k = el?.children[i] as HTMLElement | undefined; if (stand.current !== i && el && k) el.scrollTo({ left: k.offsetLeft - el.clientWidth / 2 + k.clientWidth / 2, behavior: "smooth" }); stand.current = i; }, [i]);
  return (
    <div className="iv">
      <div className="iv-buehne">
        <div className={`iv-folie ${neu ? "nach" : "vor"}`} key={`${i}${neu}`} aria-live="polite">
          <div className="iv-in">{neu ? <><h3>{f.nachher.t}</h3><div className="iv-bild">{f.nachher.bild}</div><p className="iv-u">{f.nachher.u}</p></> : <><h3>{f.vorher.t}</h3><ul>{f.vorher.z.map((z) => <li key={z}>{z}</li>)}</ul></>}<div className="iv-fuss"><span>Fahrwerk Software, erfunden</span><span>{i + 1} / {F.length}</span></div></div>
        </div>
        <div className="iv-schalter" role="group" aria-label="Fassung"><button type="button" aria-pressed={!neu} onClick={() => setNeu(false)}>Erste Fassung</button><button type="button" aria-pressed={neu} onClick={() => setNeu(true)}>Überarbeitet</button></div>
      </div>
      <div className="iv-seite">
        <div key={i} className="iv-text"><p className="iv-klein">Die Frage zu dieser Folie</p><p className="iv-frage">{f.frage}</p><div className={`iv-antwort ${neu ? "da" : ""}`}><p className="iv-klein">Was sich geändert hat</p><p>{neu ? f.antwort : "Schalten Sie auf die überarbeitete Fassung."}</p></div></div>
        <div className="iv-knoepfe"><button type="button" onClick={() => zu(i - 1)} disabled={i === 0} aria-label="Vorherige Folie" style={{ transform: "scaleX(-1)" }}><Pfeil /></button><button type="button" onClick={() => zu(i + 1)} disabled={i === F.length - 1} aria-label="Nächste Folie"><Pfeil /></button></div>
      </div>
      <div className="iv-leiste" ref={leiste} role="group" aria-label="Folien">{F.map((x, k) => <button type="button" key={x.name} aria-current={k === i} onClick={() => zu(k)}><i>{k + 1}</i>{x.name}</button>)}</div>
    </div>
  );
}
