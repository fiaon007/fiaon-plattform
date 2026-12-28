import { useState } from "react";
import { Haken, Lauf, Wahl, Zeilen, dollar } from "./teile";
import "./us-marke.css";

/** Die 45 Klassen des internationalen Verzeichnisses (Nizza), Kurznamen auf Deutsch. */
const K = ["Chemische Stoffe", "Farben und Lacke", "Kosmetik und Reinigung", "Öle und Brennstoffe", "Arzneimittel", "Metallwaren", "Maschinen", "Handwerkzeuge", "Elektronik und Software", "Medizinische Geräte", "Licht, Heizung, Kühlung", "Fahrzeuge", "Schusswaffen", "Schmuck und Uhren", "Musikinstrumente", "Papier und Druck", "Gummi und Kunststoff", "Lederwaren und Taschen", "Baustoffe ohne Metall", "Möbel", "Haushaltswaren und Glas", "Seile und Zelte", "Garne", "Stoffe", "Bekleidung und Schuhe", "Kurzwaren", "Bodenbeläge", "Spielwaren und Sport", "Fleisch und verarbeitete Lebensmittel", "Kaffee, Backwaren, Getreide", "Frische Agrarprodukte", "Getränke ohne Alkohol", "Wein und Spirituosen", "Tabakwaren", "Werbung, Handel, Geschäft", "Versicherung und Finanzen", "Bau und Reparatur", "Telekommunikation", "Transport und Lagerung", "Bearbeitung von Material", "Bildung und Unterhaltung", "Software als Dienst, Technik", "Hotel und Gastronomie", "Medizin, Schönheit, Garten", "Recht, Sicherheit, Persönliches"];
const BEI: Record<string, { t: string; z: string; k: number[] }> = { getraenk: { t: "Lebensmittel", z: "Müsli, Saft und Shop", k: [30, 32, 35] }, mode: { t: "Mode", z: "Kleidung und Taschen", k: [18, 25] }, software: { t: "Software", z: "App und Plattform", k: [9, 42] }, kosmetik: { t: "Kosmetik", z: "Pflege für die Haut", k: [3] }, maschine: { t: "Maschine", z: "mit Wartung", k: [7, 37] }, moebel: { t: "Möbel", z: "und Leuchten", k: [11, 20] } };
export const GEBUEHR = { klasse: 350, frei: 200, nachweis: 150, erhalt: 325, zehn: 650 };

export default function KlassenRechner() {
  const [name, setName] = useState("Halmgold"); const [wahl, setWahl] = useState<number[]>(BEI.getraenk.k); const [nutzung, setNutzung] = useState("geplant"); const [id, setId] = useState(true); const [blick, setBlick] = useState<number | null>(null);
  const n = wahl.length, um = (k: number) => setWahl(wahl.includes(k) ? wahl.filter((x) => x !== k) : [...wahl, k].sort((a, b) => a - b)); const bsp = Object.keys(BEI).find((b) => BEI[b].k.join() === wahl.join()) ?? null;
  const anmeldung = n * (GEBUEHR.klasse + (id ? 0 : GEBUEHR.frei)), spaeter = nutzung === "geplant" ? n * GEBUEHR.nachweis : 0;
  return (
    <div className="markenblatt">
      <div className="markenblatt-links">
        <label className="markenblatt-name"><span>Ihr Zeichen</span><input value={name} maxLength={22} onChange={(e) => setName(e.target.value)} autoComplete="off" spellCheck={false} /></label>
        <Wahl label="Beispiel wählen" wert={bsp} onChange={(b) => setWahl(BEI[b].k)} optionen={Object.entries(BEI).map(([w, b]) => ({ w, t: b.t, z: b.z }))} />
        <Wahl label="Benutzung in den USA" wert={nutzung} onChange={setNutzung} optionen={[{ w: "laeuft", t: "Läuft schon", z: "Ware wird dort verkauft" }, { w: "geplant", t: "Geplant", z: "Nachweis folgt später" }]} />
        <Haken label="Beschreibung aus dem Verzeichnis des Amts" zeile="sonst 200 US‑$ Zuschlag je Klasse" an={id} onChange={setId} />
      </div>
      <div className="markenblatt-mitte">
        <p className="markenblatt-wort" aria-hidden="true">{name.trim() || "Ihr Zeichen"}</p>
        <div className="markenblatt-register" role="group" aria-label="Klassen eins bis fünfundvierzig" onMouseLeave={() => setBlick(null)}>{K.map((t, i) => <button key={t} type="button" aria-pressed={wahl.includes(i + 1)} aria-label={`Klasse ${i + 1}: ${t}`} onClick={() => um(i + 1)} onMouseEnter={() => setBlick(i + 1)} onFocus={() => setBlick(i + 1)} onBlur={() => setBlick(null)}>{i + 1}</button>)}</div>
        <p className="markenblatt-blick" aria-hidden="true">{blick ? <><b>Klasse {blick}</b> {K[blick - 1]}</> : <>Waren stehen in den Klassen 1 bis 34, Dienste in 35 bis 45.</>}</p>
      </div>
      <div className="markenblatt-rechts" aria-live="polite">
        <span>Gebühr des USPTO bei der Anmeldung</span><b className="markenblatt-summe"><Lauf wert={anmeldung} format={dollar} /></b>
        {n ? <ul>{wahl.map((k) => <li key={k}><i>{k}</i>{K[k - 1]}</li>)}</ul> : <p className="markenblatt-leer">Tippen Sie mindestens eine Klasse an.</p>}
        <Zeilen z={[[`Grundgebühr, ${n}\u00a0×\u00a0350\u00a0US\u2011$`, dollar(n * GEBUEHR.klasse)], ...(id ? [] : [["Zuschlag für freie Beschreibung", dollar(n * GEBUEHR.frei)] as [string, string]]), ...(spaeter ? [["Später: Nachweis der Benutzung", dollar(spaeter)] as [string, string]] : []), ["Erhalt, fünftes bis sechstes Jahr", dollar(n * GEBUEHR.erhalt)], ["Erhalt, neuntes bis zehntes Jahr", dollar(n * GEBUEHR.zehn)]]} />
      </div>
    </div>
  );
}
