import { useState } from "react";
import { Ergebnis, Haken, Lauf, Regler, Werk, Zeilen, euro, zahl } from "./teile";
import "./firmenfinanzierung.css";

const BLATT: { name: string; zeile: string; frage: string }[] = [
  { name: "Zwei Jahresabschlüsse", zeile: "Vom Steuerberater, unterzeichnet", frage: "Wie haben sich Umsatz und Ergebnis in den letzten zwei Jahren entwickelt, und warum?" },
  { name: "Aktuelle Auswertung", zeile: "Nicht älter als drei Monate", frage: "Läuft das laufende Jahr so, wie der letzte Abschluss vermuten lässt?" },
  { name: "Beschreibung des Vorhabens", zeile: "Zweck, Zeitpunkt, Wirkung", frage: "Was ändert sich im Betrieb, sobald das Geld eingesetzt ist?" },
  { name: "Kostennachweise", zeile: "Angebote, Kaufvertrag, Bauplan", frage: "Woraus ergibt sich der Betrag, und was kostet es, wenn es teurer wird?" },
  { name: "Finanzplan über drei Jahre", zeile: "Mit einem zweiten, langsameren Verlauf", frage: "In welchem Monat steht am wenigsten auf dem Konto?" },
  { name: "Laufende Verträge und Raten", zeile: "Kredite, Leasing, Miete", frage: "Welche Zahlungen gehen heute schon jeden Monat ab?" },
  { name: "Aufstellung der Werte", zeile: "Immobilien, Maschinen, Forderungen", frage: "Was steht im Unternehmen, und wem gehört es?" },
  { name: "Gesellschaftsunterlagen", zeile: "Register, Vertrag, Vertretung", frage: "Wer darf für die Firma unterzeichnen?" },
];
export default function Bankmappe() {
  const [da, setDa] = useState<number[]>([0, 7]); const [ueber, setUeber] = useState(120000); const [alt, setAlt] = useState(3200); const [neu, setNeu] = useState(4900);
  const offen = BLATT.findIndex((_, i) => !da.includes(i)); const n = da.length;
  const raten = (alt + neu) * 12; const deckung = ueber / raten; const eng = (ueber * 0.8) / raten; const max = Math.max(ueber, raten) * 1.06;
  return (
    <div className="ffw">
      <Werk links={<div>{BLATT.map((b, i) => <Haken key={b.name} label={b.name} zeile={b.zeile} an={da.includes(i)} onChange={(x) => setDa(x ? [...da, i] : da.filter((y) => y !== i))} />)}</div>} rechts={<>
        <div className="ffw-kopf"><span>In Ihrer Mappe liegen</span><b><Lauf wert={n} format={(z) => `${Math.round(z)} von 8`} /></b></div>
        <div className="ffw-blaetter" aria-hidden="true">{BLATT.map((b, i) => <i key={b.name} className={da.includes(i) ? "da" : ""}><s /><s /><s /><s /></i>)}</div>
        <div className="wz-hinweis ffw-frage"><p>{offen < 0 ? "Vollständig. Dann beginnt das Gespräch meist hier:" : "Danach wird zuerst gefragt:"}</p><p className="gross" key={offen}>{offen < 0 ? "Was tun Sie, wenn der wichtigste Auftrag ein halbes Jahr später kommt?" : BLATT[offen].frage}</p>{offen >= 0 && <p>Die Antwort steht in: {BLATT[offen].name}</p>}</div>
      </>} />
      <Werk links={<>
        <Regler label="Überschuss, der im Jahr für Raten bleibt" wert={ueber} min={10000} max={600000} schritt={5000} format={euro} onChange={setUeber} hilfe="Ergebnis plus Abschreibungen und gezahlte Zinsen, minus Entnahmen und Steuern." />
        <Regler label="Raten, die Sie heute im Monat zahlen" wert={alt} min={0} max={30000} schritt={100} format={euro} onChange={setAlt} />
        <Regler label="Zusätzliche Monatsrate für das Vorhaben (Ihre Annahme)" wert={neu} min={500} max={30000} schritt={100} format={euro} onChange={setNeu} />
      </>} rechts={<>
        <Ergebnis label="So oft trägt der Überschuss alle Raten eines Jahres" zeile={deckung < 1 ? "Der Überschuss reicht rechnerisch nicht für alle Raten. Eine längere Laufzeit, ein kleinerer erster Schritt oder mehr eigene Mittel verändern das Bild." : eng < 1 ? "Heute geht die Rechnung auf. Fällt der Überschuss um ein Fünftel, reicht er nicht mehr. Diese Frage kommt im Gespräch." : "Die Rechnung hält auch dann, wenn der Überschuss um ein Fünftel sinkt. Das ist der Satz, der auf die erste Seite gehört."}><Lauf wert={deckung} format={(z) => `${zahl(z, 2)}-mal`} /></Ergebnis>
        <div className="ffw-waage" aria-hidden="true"><p><span>Überschuss</span><i style={{ width: `${(ueber / max) * 100}%` }} /></p><p className={deckung < 1 ? "eng" : ""}><span>Raten</span><i style={{ width: `${((alt * 12) / max) * 100}%` }} /><i className="neu" style={{ width: `${((neu * 12) / max) * 100}%` }} /></p></div>
        <Zeilen z={[["Raten im Jahr, bestehend", euro(alt * 12)], ["Raten im Jahr, neu", euro(neu * 12)], [ueber >= raten ? "Es bleiben im Jahr" : "Es fehlen im Jahr", euro(Math.abs(ueber - raten))], ["Bei einem Fünftel weniger Überschuss", <>{zahl(eng, 2)}<span style={{ fontVariantNumeric: "normal" }}>-mal</span></>]]} />
      </>} />
    </div>
  );
}
