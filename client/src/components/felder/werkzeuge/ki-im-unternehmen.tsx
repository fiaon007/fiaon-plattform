// KI im Unternehmen: Stunden wiederkehrender Arbeit und ein geschriebenes Beispielgespräch zum Durchklicken (keine KI im Hintergrund).
import { useEffect, useRef, useState } from "react";
import { Lauf, Regler, Werk, zahl } from "./teile";
import { ruhig } from "../welt";
import "./ki-im-unternehmen.css";

const MIN = { anruf: 4, beleg: 3, angebot: 35 }, WOCHEN = 52 / 12;
type Zug = { wer: "ki" | "sie"; t: string; hinten?: string };
type Knoten = { zuege: Zug[]; wahl: [string, string][] };
const GESPRAECH: Record<string, Knoten> = {
  start: { zuege: [{ wer: "ki", t: "Guten Tag, hier ist der KI\u2011Assistent der Musterschreinerei. Worum geht es?", hinten: "Gibt sich im ersten Satz als KI zu erkennen" }], wahl: [["Ich möchte einen Termin verschieben.", "termin"], ["Ich brauche ein Angebot für eine Tür.", "angebot"], ["Ich möchte mit einem Menschen sprechen.", "mensch"]] },
  termin: { zuege: [{ wer: "ki", t: "Gern. Auf welchen Namen läuft der Termin?", hinten: "Öffnet den Kalender" }, { wer: "sie", t: "Krüger. Es geht um Donnerstag." }, { wer: "ki", t: "Donnerstag, neun Uhr, Aufmaß in der Küche. Frei wären Freitag um acht oder Montag um elf.", hinten: "Findet den Eintrag, prüft freie Zeiten des Monteurs" }], wahl: [["Montag um elf passt.", "montag"], ["Beides passt nicht.", "mensch"]] },
  montag: { zuege: [{ wer: "ki", t: "Notiert: Montag, elf Uhr. Der alte Termin ist gelöscht. Kann ich noch etwas für Sie tun?", hinten: "Ändert den Kalender, legt eine Notiz in die Akte" }], wahl: [["Nein, danke.", "ende"], ["Ich brauche noch ein Angebot.", "angebot"]] },
  angebot: { zuege: [{ wer: "ki", t: "Innentür oder Haustür? Und wissen Sie schon ungefähr die Maße?", hinten: "Legt eine neue Anfrage an" }, { wer: "sie", t: "Eine Haustür, etwa ein Meter breit und zwei Meter zehn hoch." }, { wer: "ki", t: "Danke. Einen Betrag kann ich Ihnen nicht nennen, den kalkuliert der Meister. Er meldet sich mit einem Entwurf. Unter welcher Nummer erreicht er Sie?", hinten: "Nennt keine Beträge ohne Vorlage, gibt an den Meister weiter" }], wahl: [["Unter dieser Nummer.", "ende"], ["Lieber gleich mit ihm sprechen.", "mensch"]] },
  mensch: { zuege: [{ wer: "ki", t: "Das bespricht am besten ein Mensch mit Ihnen. Im Büro ist heute niemand mehr. Darf die Zentrale Sie morgen früh unter dieser Nummer zurückrufen?", hinten: "Trägt den Anruf für morgen früh ein und legt die Notiz dazu, niemand erklärt sein Anliegen zweimal" }], wahl: [["Ja, gern.", "ende"], ["Noch einmal von vorn", "start"]] },
  ende: { zuege: [{ wer: "ki", t: "Dann wünsche ich Ihnen einen schönen Abend. Auf Wiederhören.", hinten: "Speichert eine Notiz mit drei Zeilen, keine Aufzeichnung" }], wahl: [["Noch einmal von vorn", "start"]] },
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
        <p className="ki-titel">Musterschreinerei, 19:42 Uhr</p><p>Der Betrieb ist geschlossen. Das Telefon ist es nicht.</p>
        <h3>Was dabei im Hintergrund geschieht</h3><ol className="ki-hinten">{hinten.map((z, i) => <li key={i}>{z.hinten}</li>)}</ol>
      </div>
      <div className="ki-dialog">
        <div className="ki-fluss" ref={fluss} role="log" aria-label="Beispielgespräch" tabIndex={0}>{sicht.map((z, i) => <p key={i} className={z.wer}><span>{z.wer === "ki" ? "KI" : "Anrufer"}</span>{z.t}</p>)}{spricht && <p className="ki punkte" aria-hidden="true"><i /><i /><i /></p>}</div>
        <div className="ki-wahl" role="group" aria-label="Ihre Antwort">{GESPRAECH[knoten].wahl.map(([t, z]) => <button type="button" key={t} disabled={spricht} onClick={() => antworte(t, z)}>{t}</button>)}</div>
      </div>
    </div>
  );
}

export default function Stunden() {
  const [anrufe, setAnrufe] = useState(80); const [belege, setBelege] = useState(60); const [angebote, setAngebote] = useState(6); const [anteil, setAnteil] = useState(60);
  // Je Art auf ganze Stunden gerundet: So ergeben die drei Zeilen neben den Balken zusammen genau die große Zahl.
  const std = (n: number, m: number) => Math.round((n * m * WOCHEN) / 60); const davon = (h: number) => Math.round((h * anteil) / 100); const teile = [["Anrufe", std(anrufe, MIN.anruf)], ["Belege", std(belege, MIN.beleg)], ["Angebote", std(angebote, MIN.angebot)]] as const;
  const alle = teile.reduce((a, b) => a + b[1], 0), wieder = teile.reduce((a, b) => a + davon(b[1]), 0), max = Math.max(1, ...teile.map((t) => t[1])); const tage = wieder < 6 ? "weniger als ein Arbeitstag" : wieder < 12 ? "rund ein Arbeitstag" : `rund ${zahl(Math.round(wieder / 8))} Arbeitstage`;
  return (
    <div className="ki">
      <Werk klasse="breit" links={<>
        <Regler label="Anrufe in der Woche" wert={anrufe} min={0} max={400} schritt={5} onChange={setAnrufe} />
        <Regler label="Rechnungen und Belege in der Woche" wert={belege} min={0} max={400} schritt={5} onChange={setBelege} />
        <Regler label="Angebote in der Woche" wert={angebote} min={0} max={50} onChange={setAngebote} />
        <Regler label="Davon folgt immer demselben Muster" wert={anteil} min={10} max={90} schritt={5} format={(n) => `${n} %`} onChange={setAnteil} hilfe="Ihre Schätzung genügt. Genau gezählt wird später, eine Woche lang in Ihrem Betrieb." />
      </>} rechts={<>
        <div className="wz-ergebnis"><span>Wiederkehrende Arbeit im Monat</span><b><Lauf wert={wieder} format={(n) => `${zahl(Math.round(n))} ${Math.round(n) === 1 ? "Stunde" : "Stunden"}`} /></b><em>{wieder < 1 ? "Hier lohnt sich eine KI noch nicht." : `${zahl(wieder)} von ${zahl(alle)} Stunden im Monat, ${tage}.`}</em></div>
        <div className="ki-balken">{teile.map(([n, h]) => <div key={n}><span>{n}</span><i><u style={{ width: `${(h / max) * 100}%` }} /><b style={{ width: `${(davon(h) / max) * 100}%` }} /></i><em>{`${zahl(davon(h))} von ${zahl(h)} Std.`}</em></div>)}</div>
        {alle >= 1 && <div className="wz-hinweis"><p>{teile[0][1] >= teile[1][1] && teile[0][1] >= teile[2][1] ? "Bei Ihnen liegt das meiste am Telefon. Dort würden wir zuerst mitzählen." : teile[1][1] >= teile[2][1] ? "Bei Ihnen liegt das meiste in den Belegen. Das ist der ruhigste Einstieg, weil er ganz im Haus bleibt." : "Bei Ihnen liegt das meiste in den Angeboten. Dort hilft zuerst eine gute Vorlage, danach die KI."}</p></div>}
      </>} />
      <Beispielgespraech />
    </div>
  );
}
