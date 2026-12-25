import { fein } from "../feinsatz";
import { useState } from "react";
import { useWelt } from "../welt";
import "./software.css";

type Antwort = "ja" | "offen" | "nein";
const Z: { f: string; d: string; was: string; wer: string; ziel?: string }[] = [
  { f: "Tax form on file?", d: "Welches Steuerformular senden Sie?", was: "W-9 mit US-Steuernummer oder W-8BEN-E für ausländische Firmen. Ohne Formular legt die Buchhaltung Sie nicht an.", wer: "Mit eigener US-Gesellschaft: W-9", ziel: "us-firmengruendung" },
  { f: "ACH payment details", d: "Können wir Ihnen im Inland überweisen?", was: "Ein Konto in US-Dollar mit amerikanischer Bankverbindung.", wer: "Konten und Währung ordnen", ziel: "zahlungsverkehr" },
  { f: "Certificate of insurance", d: "Sind Sie in den USA versichert?", was: "Berufs- und Betriebshaftpflicht, deren Deckung die USA und Kanada einschließt.", wer: "Versicherungsmakler" },
  { f: "Master Services Agreement", d: "Akzeptieren Sie einen Rahmenvertrag nach US-Recht?", was: "Haftungsgrenze, Rechte am Ergebnis, Gerichtsstand. Lesen lassen, bevor Sie zusagen.", wer: "US-Anwalt" },
  { f: "SOC 2 or ISO 27001", d: "Gibt es einen Nachweis zur Informationssicherheit?", was: "Ein Bericht oder Zertifikat von Dritten. Alternativ eine belegte Selbstauskunft.", wer: "Zugelassener Prüfer" },
  { f: "Data processing terms", d: "Wo liegen unsere Daten, und wer sieht sie?", was: "Eine Vereinbarung zur Datenverarbeitung und eine Liste der Unterauftragnehmer.", wer: "Anwalt für Datenschutz" },
  { f: "Support hours, ET", d: "Wer hebt um 16 Uhr in New York ab?", was: "Dann ist es bei Ihnen 22 Uhr. Eine US-Nummer mit klarer Regel, was nachts geschieht.", wer: "US-Nummer und Telefon mit KI", ziel: "website-us-nummer" },
  { f: "US mailing address", d: "Wohin dürfen Verträge und Post?", was: "Eine Geschäftsanschrift in den USA, an der Post für Sie angenommen wird.", wer: "Anschrift Ihrer Gesellschaft", ziel: "us-firmengruendung" },
  { f: "Invoice requirements", d: "Können Sie Rechnungen nach unserer Vorgabe stellen?", was: "In US-Dollar, mit der Auftragsnummer des Kunden, über sein Portal.", wer: "Das richten Sie selbst ein" },
];
const WORT: Record<Antwort, string> = { ja: "Ja", offen: "Unklar", nein: "Nein" };
export default function Fragebogen() {
  const [a, setA] = useState<(Antwort | null)[]>(Z.map(() => null)); const w = useWelt(); const setze = (i: number, x: Antwort) => setA(a.map((y, k) => (k === i ? x : y)));
  const n = a.filter(Boolean).length, ja = a.filter((x) => x === "ja").length; const fehlt = Z.map((z, i) => ({ ...z, a: a[i] })).filter((z) => z.a === "nein" || z.a === "offen");
  return (
    <div className="sfw">
      <ol className="sfw-bogen">{Z.map((z, i) => <li key={z.f} className={a[i] ?? ""}><div className="sfw-frage"><b lang="en">{fein(z.f)}</b><span>{fein(z.d)}</span></div>
        <div className="sfw-wahl" role="group" aria-label={z.d}>{(["ja", "offen", "nein"] as const).map((x) => <button type="button" key={x} aria-pressed={a[i] === x} onClick={() => setze(i, x)}>{WORT[x]}</button>)}</div><p>{fein(z.was)}</p></li>)}</ol>
      <aside className="sfw-stand" aria-live="polite"><div>
        <span className="kopf">Ihr Bogen</span><b className="zahl">{ja}<small> von {Z.length}</small></b>
        <div className="sfw-felder" aria-hidden="true">{a.map((x, i) => <i key={i} className={x ?? ""} />)}</div>
        <p>{n === 0 ? "Der Bogen füllt sich mit jeder Antwort." : n < Z.length ? `Noch ${Z.length - n} ${Z.length - n === 1 ? "Zeile" : "Zeilen"}.` : fehlt.length === 0 ? "Sie könnten den Bogen heute zurücksenden." : fehlt.length <= 3 ? "Das ist nah dran. Den Rest können Sie parallel klären." : "Beginnen Sie mit Gesellschaft, Konto und Versicherung. Daran hängt der Rest."}</p>
        {fehlt.length > 0 && <ul>{fehlt.map((z) => <li key={z.f}><span>{fein(z.d)}</span>{z.ziel ? <a href={w.zu(z.ziel)}>{z.wer}</a> : <em>{z.wer}</em>}</li>)}</ul>}
        {n > 0 && <button type="button" className="neu" onClick={() => setA(Z.map(() => null))}>Von vorn</button>}
      </div></aside>
    </div>
  );
}
