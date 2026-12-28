import { useState } from "react";
import { useBild } from "../welt";
import { Haken, Wahl } from "./teile";
import "./website-us-nummer.css";

type Fach = "handel" | "software" | "fertigung" | "dienst"; type Stil = "nacht" | "papier" | "farbe"; type Teil = "domain" | "mobil" | "digital" | "mensch" | "adresse";
type Seite = { bild: string; zeile: string; unter: string; menue: string[]; knopf: string };
const FACH: Record<Fach, { t: string } & Seite> = {
  handel: { t: "Handel", bild: "hafen", zeile: "Good things, shipped across the U.S.", unter: "In stock in Florida. Returns welcome.", menue: ["Shop", "Shipping", "Contact"], knopf: "Shop now" },
  software: { t: "Software", bild: "loft", zeile: "Less admin. More work done.", unter: "Set up in an afternoon. Built in Europe.", menue: ["Product", "Support", "Contact"], knopf: "See it work" },
  fertigung: { t: "Fertigung", bild: "halle", zeile: "Built in Europe. Serviced in the\u00a0U.S.", unter: "Machines, spare parts and people who pick up.", menue: ["Machines", "Service", "Contact"], knopf: "Request a quote" },
  dienst: { t: "Dienstleistung", bild: "saal", zeile: "European standards. American hours.", unter: "One team, one contact, clear terms.", menue: ["Services", "Team", "Contact"], knopf: "Schedule a meeting" },
};
// Solange der Name der Musterfirma im Feld steht, zeigt die Vorschau dieselbe Firma wie die Musterblätter: Handhobel, Lager in Ohio.
const MUSTER = "Nordhobel Tools"; const MUSTERSEITE: Seite = { bild: "werkstatt", zeile: "Hand planes for cabinetmakers.", unter: "Sharp out of the box. Ships from Ohio in two days.", menue: ["Products", "Service", "Contact"], knopf: "Request a quote" };
// „Meyer GmbH“ heißt in der Vorschau „Meyer LLC“ und meyer.com, nicht „Meyer GmbH LLC“.
const RECHTSFORM = /[\s,]+(?:GmbH(?:\s*&\s*Co\.?\s*KG)?|AG|KG|OHG|UG|e\.\s?K\.|LLC|L\.L\.C\.|Inc\.?|Corp\.?|Ltd\.?)$/i;
const TEILE: { k: Teil; t: string; z: string; takt: string; sie: string }[] = [
  { k: "domain", t: "Domain und E-Mail", z: "Postfächer unter eigenem Namen", takt: "jährlich", sie: "Wunschname und zwei Ausweichnamen" },
  { k: "mobil", t: "US-Mobilnummer", z: "eSIM auf Ihren Namen, für Codes", takt: "einmalig", sie: "Ein Telefon, das eSIM unterstützt" },
  { k: "digital", t: "Digitale Telefonassistenz", z: "rund um die Uhr, mit Notiz", takt: "monatlich", sie: "Häufige Fragen Ihrer Anrufer" },
  { k: "mensch", t: "Persönliche Telefonassistenz", z: "zu US-Geschäftszeiten", takt: "monatlich", sie: "Kalender für Termine, Regeln zum Durchstellen" },
  { k: "adresse", t: "Private US-Adresse", z: "für Post an Sie persönlich", takt: "einmalig", sie: "Ausweis und Adressnachweis. Laufende Kosten besprechen wir vorab." },
];
export const adresse = (n: string) => n.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").normalize("NFD").replace(/[^a-z0-9]/g, "").slice(0, 24) || "ihrname";

export default function Zusammenstellung() {
  const bild = useBild();
  const [name, setName] = useState(MUSTER); const [fach, setFach] = useState<Fach>("fertigung"); const [stil, setStil] = useState<Stil>("nacht"); const [an, setAn] = useState<Teil[]>(["domain", "digital"]);
  const hat = (k: Teil) => an.includes(k); const um = (k: Teil) => (x: boolean) => setAn(x ? [...an.filter((y) => !((k === "digital" && y === "mensch") || (k === "mensch" && y === "digital"))), k] : an.filter((y) => y !== k));
  const kern = name.trim().replace(RECHTSFORM, ""), f = fach === "fertigung" && kern === MUSTER ? MUSTERSEITE : FACH[fach], wer = kern || "Ihre Firma", dom = `${adresse(kern)}.com`, tel = hat("mobil") || hat("digital") || hat("mensch"); const liste = TEILE.filter((x) => hat(x.k));
  return (
    <div className="za">
      <div className="za-wahl">
        <label className="za-name"><span>Name der Gesellschaft</span><input value={name} maxLength={24} onChange={(e) => setName(e.target.value)} autoComplete="off" spellCheck={false} /></label>
        <Wahl label="Geschäft" wert={fach} onChange={setFach} optionen={(Object.keys(FACH) as Fach[]).map((w) => ({ w, t: FACH[w].t }))} />
        <Wahl label="Ton der Gestaltung" wert={stil} onChange={setStil} optionen={[{ w: "nacht", t: "Dunkel" }, { w: "papier", t: "Hell" }, { w: "farbe", t: "Farbig" }]} />
        <div className="za-haken"><p>Dazu gehört</p>{TEILE.map((x) => <Haken key={x.k} label={x.t} zeile={x.z} an={hat(x.k)} onChange={um(x.k)} />)}</div>
      </div>
      <div className="za-buehne" aria-hidden="true">
        <div className={`za-fenster ${stil}`}>
          <div className="za-leiste"><i /><i /><i /><span className={hat("domain") ? "" : "leer"}>{hat("domain") ? dom : "Domain noch offen"}</span></div>
          <div className="za-seite"><img key={f.bild} src={bild(f.bild)} alt="" /><nav lang="en"><b>{wer}</b><span>{f.menue.map((m) => <em key={m}>{m}</em>)}</span></nav>
            <div className="za-titel" lang="en" key={f.zeile}><strong>{f.zeile}</strong><p>{f.unter}</p><u>{f.knopf}</u></div>
            <footer lang="en"><span>{wer} LLC</span><span className={tel ? "da" : ""}>+1 (305) 555-0142</span><span className={hat("domain") ? "da" : ""}>hello@{dom}</span></footer></div>
        </div>
        <div className={`za-telefon ${tel ? "da" : ""}`} lang="en"><span>{hat("digital") ? "Answered, 9:04 PM ET" : hat("mensch") ? "Answered, 10:12 AM ET" : "Message"}</span><b>+1 (305) 555-0142</b>
          <p key={an.join()}>{hat("digital") ? `“Thank you for calling ${wer}. You’ve reached our automated assistant.”` : hat("mensch") ? `“Good morning, ${wer}, this is Emily speaking.”` : "Your verification code is 482 913."}</p></div>
        <div className={`za-karte ${hat("adresse") ? "da" : ""}`} lang="en"><span>Mail for</span><b>The owner of {wer}</b><p>Miami, Florida<br />United States</p></div>
      </div>
      <div className="za-liste" aria-live="polite"><h3>Ihre Zusammenstellung</h3>
        <ul><li><b>Website auf Englisch</b><em>einmalig</em><span>Von Ihnen: Angebot, Bilder, Ansprechpartner</span></li>{liste.map((x) => <li key={x.k}><b>{x.t}</b><em>{x.takt}</em><span>Von Ihnen: {x.sie}</span></li>)}</ul></div>
    </div>
  );
}
