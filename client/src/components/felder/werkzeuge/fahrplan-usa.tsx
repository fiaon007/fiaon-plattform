// Zwölf-Monats-Achse: Aufgaben mit Vorgängern, frühester Beginn, Puffer und der Weg, der den Termin bestimmt. Rechnung in halben Monaten.
import { useMemo, useState, type CSSProperties } from "react";
import { Haken, Regler, Wahl } from "./teile";
import "./fahrplan-usa.css";

type Art = "handel" | "dienst" | "maschine" | "software";
type Wer = "Sie" | "FIAON" | "Partner";
interface Aufgabe { id: string; n: string; d: number; nach: string[]; wer: Wer; w: string }
const GRUND: Aufgabe[] = [
  { id: "weg", n: "Weg und Rechtsform wählen", d: 2, nach: [], wer: "FIAON", w: "Welche Gesellschaft verkauft, in welchem Bundesstaat, an wen." },
  { id: "llc", n: "US-Gesellschaft gründen", d: 2, nach: ["weg"], wer: "FIAON", w: "Anmeldung beim Bundesstaat, Gesellschaftsvertrag, Zustelladresse (Registered Agent)." },
  { id: "ein", n: "Steuernummer EIN", d: 3, nach: ["llc"], wer: "FIAON", w: "Die Bundessteuerbehörde vergibt sie. Ohne sie öffnet kaum ein Institut ein Konto." },
  { id: "konto", n: "Geschäftskonto", d: 2, nach: ["ein"], wer: "Sie", w: "Wir bereiten den Antrag vor, Sie stellen ihn im Namen Ihrer Gesellschaft." },
];
const JE: Record<Art, { ziel: string; z: Aufgabe[] }> = {
  handel: { ziel: "Erste Lieferung", z: [
    { id: "zoll", n: "Zolltarifnummer und Zollsatz", d: 2, nach: ["weg"], wer: "Partner", w: "Der Zollagent bestimmt beides für jeden Artikel." },
    { id: "lager", n: "Lager in den USA", d: 3, nach: ["llc", "zoll"], wer: "Sie", w: "Ein Versanddienst mit eigenem Lager genügt für den Anfang." },
    { id: "haft", n: "Produkthaftpflicht", d: 2, nach: ["llc", "zoll"], wer: "Partner", w: "Der Versicherer fragt nach Artikel, Umsatz und Verkaufsweg." },
    { id: "steuer", n: "Verkaufssteuer anmelden", d: 1, nach: ["ein"], wer: "FIAON", w: "Zuerst im Staat des Lagers, danach je nach Umsatz in weiteren." },
    { id: "shop", n: "Shop und Zahlungsabwicklung", d: 3, nach: ["konto"], wer: "Sie", w: "Der Zahlungsdienst verlangt Gesellschaft, Steuernummer und Konto." },
    { id: "ziel", n: "Erste Lieferung", d: 1, nach: ["shop", "lager", "haft", "steuer"], wer: "Sie", w: "Alle Aufgaben davor sind erledigt. Es geht los." },
  ] },
  dienst: { ziel: "Erster Auftrag", z: [
    { id: "angebot", n: "Leistung und Honorar festlegen", d: 2, nach: ["weg"], wer: "FIAON", w: "Was Sie anbieten, für wen, zu welchem Tagessatz in Dollar." },
    { id: "liste", n: "Dreißig Zielkunden ansprechen", d: 6, nach: ["angebot"], wer: "Sie", w: "Der längste Teil. Er braucht keine Gesellschaft und kann früh beginnen." },
    { id: "vertrag", n: "Vertragsvorlage vom US-Anwalt", d: 3, nach: ["llc", "angebot"], wer: "Partner", w: "Haftungsgrenze, Gerichtsstand, Zahlungsziele." },
    { id: "haft", n: "Berufshaftpflicht", d: 2, nach: ["llc"], wer: "Partner", w: "Firmenkunden verlangen den Nachweis häufig vor der Unterschrift." },
    { id: "reise", n: "Einreise für Termine klären", d: 2, nach: ["weg"], wer: "Partner", w: "Was mit welchem Visum erlaubt ist, klärt ein Einwanderungsanwalt." },
    { id: "ziel", n: "Erster Auftrag", d: 1, nach: ["liste", "vertrag", "haft", "konto", "reise"], wer: "Sie", w: "Ihre US-Gesellschaft schreibt die erste Rechnung." },
  ] },
  maschine: { ziel: "Erste Auslieferung", z: [
    { id: "norm", n: "Normen und Zulassung prüfen", d: 2, nach: [], wer: "Partner", w: "Welche Prüfstelle zuständig ist und was am Gerät geändert werden muss." },
    { id: "zert", n: "Abnahme nach US-Norm", d: 12, nach: ["norm"], wer: "Partner", w: "Prüfung, Nachbesserung, Freigabe. Bei Maschinen meist der längste Schritt." },
    { id: "zoll", n: "Zolltarifnummer und Zollsatz", d: 2, nach: ["weg"], wer: "Partner", w: "Bei Anlagen zählt, ob sie zerlegt oder vollständig geliefert werden." },
    { id: "partner", n: "Vertriebs- und Servicepartner", d: 6, nach: ["zoll"], wer: "FIAON", w: "Wir erstellen die Liste, führen die ersten Gespräche und ordnen die Konditionen." },
    { id: "haft", n: "Produkthaftpflicht", d: 3, nach: ["llc", "norm"], wer: "Partner", w: "Der Versicherer will den Stand der Abnahme sehen." },
    { id: "montage", n: "Liefer- und Montagevertrag", d: 3, nach: ["llc", "partner"], wer: "Partner", w: "Wer montiert, wer wartet, wer bei Stillstand zahlt." },
    { id: "ziel", n: "Erste Auslieferung", d: 2, nach: ["zert", "haft", "montage", "konto"], wer: "Sie", w: "Verschiffung, Aufbau, Einweisung beim Kunden." },
  ] },
  software: { ziel: "Verkaufsstart", z: [
    { id: "produkt", n: "Sprache, Währung, Datenschutz", d: 4, nach: ["weg"], wer: "Sie", w: "Amerikanisches Englisch, Dollar, Hinweise je Bundesstaat." },
    { id: "pilot", n: "Drei Pilotkunden", d: 5, nach: ["produkt"], wer: "Sie", w: "Ihre Rückmeldungen ändern oft mehr als jede Marktstudie." },
    { id: "bed", n: "Nutzungsbedingungen", d: 3, nach: ["llc"], wer: "Partner", w: "Ein US-Anwalt schreibt sie für Ihre US-Gesellschaft." },
    { id: "steuer", n: "Verkaufssteuer auf Software", d: 2, nach: ["ein"], wer: "FIAON", w: "Manche Staaten besteuern Software, andere nicht. Wir ordnen Ihre Zielstaaten." },
    { id: "zahl", n: "Zahlungsabwicklung in Dollar", d: 2, nach: ["konto"], wer: "Sie", w: "Der Dienst prüft Gesellschaft, Webseite und Bedingungen." },
    { id: "ziel", n: "Verkaufsstart", d: 1, nach: ["pilot", "bed", "steuer", "zahl"], wer: "Sie", w: "Die Kasse ist offen, die Rechnung kommt aus den USA." },
  ] },
};
const WORT = ["keinen", "einen", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
const halbe = (h: number) => (h === 1 ? "einen halben Monat" : h % 2 === 0 ? `${WORT[h / 2]} Monat${h === 2 ? "" : "e"}` : `${h === 3 ? "anderthalb" : `${WORT[(h - 1) / 2]}einhalb`} Monate`);

function rechne(art: Art, hatLlc: boolean) {
  const alle = [...GRUND, ...JE[art].z].filter((a) => !(hatLlc && ["llc", "ein"].includes(a.id)));
  const da = new Set(alle.map((a) => a.id)); const von = new Map<string, number>(), bis = new Map<string, number>();
  const setze = (id: string): number => { if (bis.has(id)) return bis.get(id)!; const a = alle.find((x) => x.id === id)!; const v = Math.max(0, ...a.nach.filter((n) => da.has(n)).map(setze)); von.set(id, v); bis.set(id, v + a.d); return v + a.d; };
  alle.forEach((a) => setze(a.id)); const ende = bis.get("ziel")!;
  const spaet = new Map<string, number>(); const rueck = (id: string): number => { if (spaet.has(id)) return spaet.get(id)!; const nach = alle.filter((x) => x.nach.includes(id)); const s = nach.length ? Math.min(...nach.map((x) => rueck(x.id) - x.d)) : ende; spaet.set(id, s); return s; };
  return { ende, zeilen: alle.map((a) => ({ ...a, von: von.get(a.id)!, bis: bis.get(a.id)!, puffer: rueck(a.id) - bis.get(a.id)!, vor: a.nach.filter((n) => da.has(n)) })).sort((a, b) => a.von - b.von || a.bis - b.bis) };
}
export default function Zeitachse() {
  const [art, setArt] = useState<Art>("handel"); const [wunsch, setWunsch] = useState(7); const [llc, setLlc] = useState(false); const [offen, setOffen] = useState("konto");
  const r = useMemo(() => rechne(art, llc), [art, llc]); const a = r.zeilen.find((z) => z.id === offen) ?? r.zeilen[0];
  const monat = Math.ceil(r.ende / 2); const luft = wunsch - monat; const eng = r.zeilen.filter((z) => z.puffer === 0 && z.id !== "ziel"); const lang = [...eng].sort((x, y) => y.d - x.d)[0];
  return (
    <div className="fu">
      <div className="fu-oben">
        <Wahl label="Ihre Art von Geschäft" wert={art} onChange={(w) => { setArt(w); setOffen("weg"); }} optionen={[{ w: "handel", t: "Online-Handel", z: "Ware aus dem Lager" }, { w: "dienst", t: "Dienstleistung", z: "Projekte, Agentur" }, { w: "maschine", t: "Maschinen und Geräte", z: "Mit Montage oder Norm" }, { w: "software", t: "Software", z: "Lizenz oder Zugang" }]} />
        <div className="fu-ein"><Regler label="Ihr Wunschtermin" wert={wunsch} min={2} max={12} format={(n) => `Monat ${n}`} onChange={setWunsch} /><Haken label="Unsere US-Gesellschaft mit Steuernummer besteht schon" an={llc} onChange={setLlc} /></div>
        <div className="fu-aus" aria-live="polite"><span>{JE[art].ziel} möglich in</span><b key={monat}>Monat {monat}</b><em>{luft > 0 ? `Vor Ihrem Wunschtermin bleiben ${halbe(luft * 2)} Luft.` : luft === 0 ? "Genau Ihr Wunschtermin. Dauert eine blau markierte Aufgabe länger, verschiebt sich der Start." : `Ihr Wunschtermin liegt ${halbe(-luft * 2)} davor. Am meisten Zeit braucht: ${lang.n}.`}</em></div>
      </div>
      <div className="fu-plan">
        <div className="fu-monate" aria-hidden="true"><span />{Array.from({ length: 12 }, (_, i) => <span key={i} className={i + 1 === wunsch ? "wunsch" : ""}>{i + 1}</span>)}</div>
        <ul>{r.zeilen.map((z) => <li key={z.id} className={`${z.puffer === 0 ? "eng" : ""} ${z.id === a.id ? "an" : ""} ${a.vor.includes(z.id) ? "vor" : ""}`}>
          <button type="button" aria-pressed={z.id === a.id} onClick={() => setOffen(z.id)}><span>{z.n}</span><i style={{ "--v": z.von, "--b": z.bis - z.von, "--p": z.puffer, "--w": wunsch * 2 } as CSSProperties}><u /></i><small className="fl-nur">Beginn in Monat {Math.floor(z.von / 2) + 1}, Dauer {halbe(z.d)}</small></button></li>)}</ul>
        <div className="fu-detail" key={a.id} aria-live="polite"><h3>{a.n}</h3><p>{a.w}</p><dl><div><dt>Wartet auf</dt><dd>{a.vor.length ? a.vor.map((v) => r.zeilen.find((z) => z.id === v)!.n).join(", ") : "Nichts, kann heute beginnen"}</dd></div><div><dt>Dauer, angenommen</dt><dd>{halbe(a.d)}</dd></div><div><dt>Luft</dt><dd>{a.puffer ? halbe(a.puffer) : "Keine, bestimmt den Termin"}</dd></div><div><dt>Zuständig</dt><dd>{a.wer}</dd></div></dl></div>
      </div>
      <p className="fu-legende"><span className="e">Bestimmt den Termin</span><span className="p">Hat Luft</span><span className="w">Ihr Wunschtermin</span></p>
    </div>
  );
}
