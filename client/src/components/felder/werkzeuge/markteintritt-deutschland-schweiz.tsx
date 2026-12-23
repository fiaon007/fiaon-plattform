// Rechtsformen im Vergleich: Punkte je Vorhaben, Land, Teamgröße und zwei Anforderungen. Gesetzliche Werte siehe Quellen der Seite.
import { useState, type CSSProperties } from "react";
import { Haken, Regler, Wahl } from "./teile";
import "./markteintritt-deutschland-schweiz.css";

type Land = "de" | "ch"; type Vor = "test" | "online" | "team" | "gross"; type Form = "vertretung" | "zweig" | "gmbh" | "ag";
const NAME: Record<Land, Record<Form, string>> = { de: { vertretung: "Handelsvertretung", zweig: "Zweigniederlassung", gmbh: "GmbH", ag: "" }, ch: { vertretung: "Handelsvertretung", zweig: "Zweigniederlassung", gmbh: "Schweizer GmbH", ag: "Schweizer AG" } };
const KAPITAL: Record<Land, Record<Form, string>> = { de: { vertretung: "keines", zweig: "keines", gmbh: "25.000 €, davon die Hälfte zur Anmeldung", ag: "" }, ch: { vertretung: "keines", zweig: "keines", gmbh: "20.000 CHF, voll einbezahlt", ag: "100.000 CHF, davon mindestens 50.000 eingezahlt" } };
const FAKT: Record<Form, { haftung: string; register: string; dafuer: string; dagegen: string }> = {
  vertretung: { haftung: "Vertragspartner bleibt Ihr Stammhaus", register: "nicht nötig", dafuer: "Beginnt mit einem Vertrag und kennt Ihre Zielkunden schon.", dagegen: "Bei Vertragsende kann ein Ausgleich fällig werden, und die Kontakte liegen beim Vertreter." },
  zweig: { haftung: "Ihr Stammhaus haftet unmittelbar", register: "Handelsregister am Ort", dafuer: "Rechnungen, Personal und Konto vor Ort, ohne eigenes Kapital.", dagegen: "Register und Institute verlangen die Unterlagen Ihres Stammhauses, oft übersetzt und mit Apostille." },
  gmbh: { haftung: "Begrenzt auf das Gesellschaftsvermögen", register: "Handelsregister am Sitz", dafuer: "Firmenkunden, Vermieter und Bewerber kennen die Form.", dagegen: "Eigene Buchhaltung, eigener Jahresabschluss, eigene Geschäftsführung." },
  ag: { haftung: "Begrenzt auf das Gesellschaftsvermögen", register: "Handelsregister am Sitz", dafuer: "Starker Auftritt bei großen Auftraggebern und bei späteren Beteiligungen.", dagegen: "Das höchste Kapital und der größte laufende Aufwand." },
};
const BASIS: Record<Vor, Record<Form, number>> = { test: { vertretung: 82, zweig: 46, gmbh: 34, ag: 16 }, online: { vertretung: 30, zweig: 60, gmbh: 70, ag: 34 }, team: { vertretung: 20, zweig: 58, gmbh: 78, ag: 56 }, gross: { vertretung: 26, zweig: 48, gmbh: 72, ag: 70 } };
export default function Rechtsform() {
  const [land, setLand] = useState<Land>("de"); const [vor, setVor] = useState<Vor>("team"); const [n, setN] = useState(4); const [haft, setHaft] = useState(true); const [lokal, setLokal] = useState(false);
  const formen: Form[] = land === "de" ? ["vertretung", "zweig", "gmbh"] : ["vertretung", "zweig", "gmbh", "ag"];
  const punkte = (f: Form) => { let p = BASIS[vor][f]; const eigen = f === "gmbh" || f === "ag"; if (haft) p += eigen ? 10 : f === "zweig" ? -16 : -4; if (lokal) p += eigen ? 8 : f === "zweig" ? 2 : -22; p += f === "vertretung" ? (n === 0 ? 10 : -Math.min(30, n * 5)) : f === "zweig" ? (n > 0 && n <= 5 ? 6 : n > 12 ? -8 : 0) : f === "gmbh" ? Math.min(8, n * 1.5) - (n === 0 ? 8 : 0) : Math.min(12, n * 0.6) - (n < 5 ? 10 : 0); return Math.round(Math.max(6, Math.min(98, p))); };
  const rang = formen.map((f) => ({ f, p: punkte(f) })).sort((a, b) => b.p - a.p); const [offen, setOffen] = useState<Form | null>(null); const a = offen && formen.includes(offen) ? offen : rang[0].f;
  const neu = <T,>(setze: (x: T) => void) => (x: T) => { setOffen(null); setze(x); };
  return (
    <div className="mk">
      <div className="mk-ein">
        <Wahl label="Wo möchten Sie beginnen?" wert={land} onChange={neu(setLand)} optionen={[{ w: "de", t: "Deutschland" }, { w: "ch", t: "Schweiz" }]} />
        <Wahl label="Was haben Sie vor?" wert={vor} onChange={neu(setVor)} optionen={[{ w: "test", t: "Den Markt prüfen", z: "Erste Gespräche, kein Team" }, { w: "online", t: "Online verkaufen", z: "An Betriebe oder Verbraucher" }, { w: "team", t: "Ein Team aufbauen", z: "Vertrieb, Service, Büro" }, { w: "gross", t: "Große Auftraggeber", z: "Konzerne, Ausschreibungen" }]} />
        <Regler label="Mitarbeiter vor Ort im ersten Jahr" wert={n} min={0} max={20} format={(x) => (x === 0 ? "keine" : x === 20 ? "20 und mehr" : String(x))} onChange={neu(setN)} />
        <div><Haken label="Das Stammhaus soll nicht mithaften" an={haft} onChange={neu(setHaft)} /><Haken label="Kunden verlangen eine Gesellschaft im Land" an={lokal} onChange={neu(setLokal)} /></div>
      </div>
      <div className="mk-aus">
        <ol aria-label="Rangfolge">{rang.map((r, i) => <li key={r.f} style={{ "--i": i, "--p": `${r.p}%` } as CSSProperties}><button type="button" aria-pressed={r.f === a} onClick={() => setOffen(r.f)}><span>{NAME[land][r.f]}</span><i aria-hidden="true" /><small>{i === 0 ? "liegt am nächsten" : r.p > rang[0].p - 9 ? "nah dran" : r.p < 35 ? "passt weniger" : "möglich"}</small></button></li>)}</ol>
        <div className="mk-blatt" key={land + a} aria-live="polite"><h3>{NAME[land][a]}</h3><dl><div><dt>Kapital</dt><dd>{KAPITAL[land][a]}</dd></div><div><dt>Haftung</dt><dd>{FAKT[a].haftung}</dd></div><div><dt>Register</dt><dd>{FAKT[a].register}</dd></div>{land === "ch" && a !== "vertretung" && <div><dt>Vertretung</dt><dd>Eine Person mit Wohnsitz in der Schweiz</dd></div>}</dl><div className="mk-zwei"><p><b>Dafür</b>{FAKT[a].dafuer}</p><p><b>Dagegen</b>{FAKT[a].dagegen}</p></div></div>
      </div>
    </div>
  );
}
