// KI im Unternehmen (englische Fassung): Stunden wiederkehrender Arbeit und ein geschriebenes Beispielgespräch zum Durchklicken (keine KI im Hintergrund).
import { useEffect, useRef, useState } from "react";
import { Lauf, Regler, Werk, zahl } from "./teile";
import { ruhig } from "../../welt";
import "../ki-im-unternehmen.css";

const MIN = { anruf: 4, beleg: 3, angebot: 35 }, WOCHEN = 52 / 12;
type Zug = { wer: "ki" | "sie"; t: string; hinten?: string };
type Knoten = { zuege: Zug[]; wahl: [string, string][] };
const GESPRAECH: Record<string, Knoten> = {
  start: { zuege: [{ wer: "ki", t: "Hello, this is the AI assistant at Sample Joinery. What can I do for you?", hinten: "Identifies itself as an AI in the first sentence" }], wahl: [["I would like to move an appointment.", "termin"], ["I need a quote for a door.", "angebot"], ["I would like to speak to a person.", "mensch"]] },
  termin: { zuege: [{ wer: "ki", t: "Certainly. In whose name is the appointment?", hinten: "Opens the calendar" }, { wer: "sie", t: "Harris. It is about Thursday." }, { wer: "ki", t: "Thursday, nine o’clock, measuring up in the kitchen. Friday at eight or Monday at eleven would be possible.", hinten: "Finds the entry, checks the fitter’s open times" }], wahl: [["Monday at eleven suits me.", "montag"], ["Neither suits me.", "mensch"]] },
  montag: { zuege: [{ wer: "ki", t: "Noted: Monday, eleven o’clock. The old appointment has been deleted. Is there anything else I can do for you?", hinten: "Changes the calendar, puts a note in the file" }], wahl: [["No, thank you.", "ende"], ["I also need a quote.", "angebot"]] },
  angebot: { zuege: [{ wer: "ki", t: "An interior door or a front door? And do you already know the rough measurements?", hinten: "Creates a new enquiry" }, { wer: "sie", t: "A front door, about one metre wide and two metres ten high." }, { wer: "ki", t: "Thank you. I cannot give you an amount; the master joiner works that out and will be in touch with a draft. On which number can you be reached?", hinten: "Names no amounts without a template, passes on to the master joiner" }], wahl: [["On this number.", "ende"], ["I would rather speak to the joiner now.", "mensch"]] },
  mensch: { zuege: [{ wer: "ki", t: "That is best discussed with a person. The office has closed for today. May someone call you back on this number tomorrow morning?", hinten: "Enters the call for tomorrow morning and adds the note; nobody explains their request twice" }], wahl: [["Yes, please.", "ende"], ["Start again from the beginning", "start"]] },
  ende: { zuege: [{ wer: "ki", t: "Then I wish you a pleasant evening. Goodbye.", hinten: "Saves a note of three lines, no recording" }], wahl: [["Start again from the beginning", "start"]] },
};

function Beispielgespraech() {
  const [verlauf, setVerlauf] = useState<Zug[]>(GESPRAECH.start.zuege); const [knoten, setKnoten] = useState("start"); const [offen, setOffen] = useState(0); const fluss = useRef<HTMLDivElement>(null); const zeit = useRef(0);
  const spricht = offen > 0; const sicht = verlauf.slice(0, verlauf.length - offen); const hinten = sicht.filter((z) => z.hinten);
  useEffect(() => { if (!offen) return; zeit.current = window.setTimeout(() => setOffen(offen - 1), ruhig() ? 0 : 950); return () => clearTimeout(zeit.current); }, [offen]);
  useEffect(() => { fluss.current?.scrollTo({ top: fluss.current.scrollHeight, behavior: ruhig() ? "auto" : "smooth" }); }, [sicht.length]);
  const antworte = (t: string, ziel: string) => { setKnoten(ziel); if (ziel === "start") { setVerlauf(GESPRAECH.start.zuege); setOffen(0); return; } setVerlauf([...verlauf, { wer: "sie", t }, ...GESPRAECH[ziel].zuege]); setOffen(GESPRAECH[ziel].zuege.length); };
  return (
    <div className="ki-anruf">
      <div className="ki-hoerer">
        <div className={`ki-welle ${spricht ? "an" : ""}`} aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ animationDelay: `${(i * 137) % 900}ms`, height: `${22 + ((i * 53) % 78)}%` }} />)}</div>
        <p className="ki-titel">Sample Joinery, 7:42 pm</p><p>The workshop is closed. The telephone is not.</p>
        <h3>What happens in the background</h3><ol className="ki-hinten">{hinten.map((z, i) => <li key={i}>{z.hinten}</li>)}</ol>
      </div>
      <div className="ki-dialog">
        <div className="ki-fluss" ref={fluss} role="log" aria-label="Sample conversation" tabIndex={0}>{sicht.map((z, i) => <p key={i} className={z.wer}><span>{z.wer === "ki" ? "AI" : "Caller"}</span>{z.t}</p>)}{spricht && <p className="ki punkte" aria-hidden="true"><i /><i /><i /></p>}</div>
        <div className="ki-wahl" role="group" aria-label="Your answer">{GESPRAECH[knoten].wahl.map(([t, z]) => <button type="button" key={t} disabled={spricht} onClick={() => antworte(t, z)}>{t}</button>)}</div>
      </div>
    </div>
  );
}

export default function Stunden() {
  const [anrufe, setAnrufe] = useState(80); const [belege, setBelege] = useState(60); const [angebote, setAngebote] = useState(6); const [anteil, setAnteil] = useState(60);
  // Je Art auf ganze Stunden gerundet: So ergeben die drei Zeilen neben den Balken zusammen genau die große Zahl.
  const std = (n: number, m: number) => Math.round((n * m * WOCHEN) / 60); const davon = (h: number) => Math.round((h * anteil) / 100); const teile = [["Calls", std(anrufe, MIN.anruf)], ["Receipts", std(belege, MIN.beleg)], ["Quotes", std(angebote, MIN.angebot)]] as const;
  const alle = teile.reduce((a, b) => a + b[1], 0), wieder = teile.reduce((a, b) => a + davon(b[1]), 0), max = Math.max(1, ...teile.map((t) => t[1])); const tage = wieder < 6 ? "less than one working day" : wieder < 12 ? "about one working day" : `about ${zahl(Math.round(wieder / 8))} working days`;
  return (
    <div className="ki">
      <Werk klasse="breit" links={<>
        <Regler label="Calls per week" wert={anrufe} min={0} max={400} schritt={5} format={(n) => zahl(n)} onChange={setAnrufe} />
        <Regler label="Invoices and receipts per week" wert={belege} min={0} max={400} schritt={5} format={(n) => zahl(n)} onChange={setBelege} />
        <Regler label="Quotes per week" wert={angebote} min={0} max={50} format={(n) => zahl(n)} onChange={setAngebote} />
        <Regler label="Share that always follows the same pattern" wert={anteil} min={10} max={90} schritt={5} format={(n) => `${n}%`} onChange={setAnteil} hilfe="Your own estimate is enough. The exact count comes later, over one week in your business." />
      </>} rechts={<>
        <div className="wz-ergebnis"><span>Recurring work per month</span><b><Lauf wert={wieder} format={(n) => `${zahl(Math.round(n))} ${Math.round(n) === 1 ? "hour" : "hours"}`} /></b><em>{wieder < 1 ? "An AI is not yet worthwhile here." : `${zahl(wieder)} of ${zahl(alle)} hours a month, ${tage}.`}</em></div>
        <div className="ki-balken">{teile.map(([n, h]) => <div key={n}><span>{n}</span><i><u style={{ width: `${(h / max) * 100}%` }} /><b style={{ width: `${(davon(h) / max) * 100}%` }} /></i><em>{`${zahl(davon(h))} of ${zahl(h)} hrs`}</em></div>)}</div>
        {alle >= 1 && <div className="wz-hinweis"><p>{teile[0][1] >= teile[1][1] && teile[0][1] >= teile[2][1] ? "In your business most of it is on the telephone. That is where we would count first." : teile[1][1] >= teile[2][1] ? "In your business most of it is in the receipts. That is the calmest way in, because it stays entirely in-house." : "In your business most of it is in the quotes. There a good template helps first, and the AI after that."}</p></div>}
      </>} />
      <Beispielgespraech />
    </div>
  );
}
