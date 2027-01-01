// ═══════════════════════════════════════════════════════════════════════════
// /partnernetzwerk (+ /vorsorge /recht /steuern /energie /telekommunikation) · /en/partner-network/… (E-388, Neubau E-390)
//
// E-699 (01.01.2027): dieselben Inhalte im gemeinsamen Maß der Privat-Seiten. Jeder Bereich hat seinen eigenen Gegenstand im Licht
// (Ringe, Bücher, Rechner, Lampe, Telefon), die Seite geht einmal von Nacht zu Morgen und zurück. Vorher: ein KI-Bild je Seite,
// Laufband, Lichtkegel unter der Maus, hochzählende Zahlen, umlaufende Lichtkante, 16 Symbole.
// Texte: client/src/i18n/partnernetz.ts · Preise: shared/fiaon-partnernetz.ts · Demo: /partner/demo (koop-partner.tsx).
// Stil: styles/partnernetz.css, Maß und Farben: styles/privat-haus.css
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, type ReactNode } from "react";
import { useLocation } from "wouter";
import { Abschluss, Anfrage, Block, Dunkel, Fragen, Hero, Knopf, Licht, Schritte } from "@/components/site/DunkleBuehne";
import { ueberschrift } from "@/lib/ueberschrift";
import { lichtPfad, type Motiv } from "@/components/site/privat/LichtBild";
import SeoDaten from "@/components/site/SeoDaten";
import { useWoerter, useSprache } from "@/i18n/sprache";
import { PARTNERNETZ_WOERTER, type NetzSeite } from "@/i18n/partnernetz";
import { NETZ_BEREICHE, NETZ_PFAD, NETZ_BEREICH_NAME, netzBereichAusPfad, netzDemoPfad, type NetzBereich } from "@shared/fiaon-partnernetz";
import "@/styles/partnernetz.css";

const MOTIV: Record<NetzBereich | "hub", Motiv> = { hub: "halle", vorsorge: "ringe", recht: "buecher", steuern: "rechner", energie: "lampe", telekom: "telefon" };

const Merkmale = ({ items }: { items: string[] }) => <ul className="dk-merkmale">{items.map((c) => <li key={c}>{c}</li>)}</ul>;
const Haken = ({ items }: { items: string[] }) => <ul className="dk-liste">{items.map((x) => <li key={x}>{x}</li>)}</ul>;
const Zwei = ({ a, b }: { a: string; b: string }) => <>{ueberschrift(<>{a}<span className="dk-verlauf">{b}</span></>)}</>;

/** Die fünf Bereiche als eine Zeile unter dem Seitenanfang; am Telefon wischbar, der eigene Bereich steht im Bild. */
function Leiste({ aktiv, en, hubText }: { aktiv: NetzBereich | "hub"; en: boolean; hubText: string }) {
  const P = en ? NETZ_PFAD.en : NETZ_PFAD.de;
  const reihe = useRef<HTMLElement>(null);
  useEffect(() => {
    const r = reihe.current, a = r?.querySelector<HTMLElement>("[aria-current]");
    if (r && a) r.scrollLeft = a.offsetLeft - (r.clientWidth - a.offsetWidth) / 2;
  }, [aktiv]);
  const eintraege: [NetzBereich | "hub", string, string][] = [["hub", P.hub, hubText], ...NETZ_BEREICHE.map((b) => [b, P[b], NETZ_BEREICH_NAME[b][en ? "en" : "de"]] as [NetzBereich, string, string])];
  return (
    <div className="dk-rahmen">
      <nav className="dk-leiste" ref={reihe} aria-label={en ? "Areas" : "Bereiche"}>
        {eintraege.map(([k, href, name]) => <a key={k} href={href} aria-current={aktiv === k ? "page" : undefined}>{name}</a>)}
      </nav>
    </div>
  );
}

/** Zwei Spalten: was der Kunde hat, was der Partner hat. */
type Spalte = { auge: string; titel: ReactNode; lead?: string; items: { titel: string; text?: string }[] };
function ZweiSeiten({ links, rechts }: { links: Spalte; rechts: Spalte }) {
  const spalte = (s: Spalte) => (
    <div className="pn-spalte">
      <span className="dk-pille">{s.auge}</span>
      <h2 className="dk-h2">{ueberschrift(s.titel)}</h2>
      {s.lead && <p className="dk-lead">{s.lead}</p>}
      <ul>{s.items.map((k) => <li key={k.titel}><b>{k.titel}</b>{k.text && <span>{k.text}</span>}</li>)}</ul>
    </div>
  );
  return <div className="pn-zwei">{spalte(links)}{spalte(rechts)}</div>;
}

/** Der Kunde, FIAON, der Partner: ein Strich, an dem das Gespräch beim Rollen von links nach rechts wandert. */
function Bruecke({ b }: { b: NetzSeite["bruecke"] }) {
  return (
    <ol className="pn-bruecke">
      <li><b>{b.links}</b><p>{b.linksText}</p></li>
      <li><b>FIAON</b><p>{b.mitte}</p></li>
      <li><b>{b.rechts}</b><p>{b.rechtsText}</p></li>
    </ol>
  );
}

function Preis({ p, netto }: { p: NetzSeite["preis"]; netto: string }) {
  return (
    <div className="pn-preis">
      <p className="pn-preis-wert"><b>{p.wert}</b> <span>{p.einheit}</span></p>
      {p.zweitWert && <p className="pn-preis-wert"><b>{p.zweitWert}</b> <span>{p.zweitEinheit}</span></p>}
      <Haken items={p.punkte} />
      <p className="pn-fein">{p.fein}</p>
      <span className="sr-only">{netto}</span>
    </div>
  );
}

/** Der Partnerbereich im Kleinen, mit Beispieldaten. Die Balken wachsen mit dem Rollen. */
function DemoBildschirm({ href, titel, text, punkte, knopf, en }: { href: string; titel: ReactNode; text: string; punkte: string[]; knopf: string; en: boolean }) {
  const zeilen = en
    ? [["Sarah K.", "Pension", "Tue 10:00"], ["Thomas M.", "Health cover", "Tue 14:00"], ["Lena B.", "Children", "Wed 09:00"], ["Jonas W.", "Wealth", "Wed 11:00"]]
    : [["Sarah K.", "Altersvorsorge", "Di 10:00"], ["Thomas M.", "Krankenzusatz", "Di 14:00"], ["Lena B.", "Kinder", "Mi 09:00"], ["Jonas W.", "Vermögen", "Mi 11:00"]];
  return (
    <div className="pn-demo">
      <div>
        <h2 className="dk-h2">{titel}</h2>
        <p className="dk-lead">{text}</p>
        <Haken items={punkte} />
        <div className="dk-knoepfe"><Knopf href={href}>{knopf}</Knopf></div>
      </div>
      <a href={href} className="pn-schirm" aria-label={knopf}>
        <span className="pn-schirm-band">{en ? "Demo · sample data" : "Demo · Beispieldaten"}</span>
        <div className="pn-schirm-kopf">
          <div><small>{en ? "This week" : "Diese Woche"}</small><b>18<i>/20</i></b></div>
          <div><small>{en ? "This month" : "Dieser Monat"}</small><b>74</b></div>
          <div><small>{en ? "No claim" : "Ohne Reklamation"}</small><b>96<i>{en ? "%" : " %"}</i></b></div>
        </div>
        <div className="pn-schirm-balken" aria-hidden="true">{[38, 52, 47, 61, 69, 74, 82].map((h, i) => <span key={i} style={{ height: `${h}%` }} />)}</div>
        <ul className="pn-schirm-liste">{zeilen.map(([n, t, z]) => <li key={n}><b>{n}</b><span>{t}</span><em>{z}</em></li>)}</ul>
      </a>
    </div>
  );
}

function Bewerbung({ g, bereich, en }: { g: Record<string, string>; bereich: NetzBereich | null; en: boolean }) {
  const namen = NETZ_BEREICHE.map((b) => NETZ_BEREICH_NAME[b][en ? "en" : "de"]);
  return (
    <Block id="bewerbung" schmal pille={g.bewerbungPille} titel={<Zwei a={g.bewerbungA} b={g.bewerbungB} />} lead={g.bewerbungLead}>
      <Anfrage art="netzwerk" en={en} knopf={g.fKnopf} hinweis={g.fHinweis}
        vorbelegt={bereich ? { bereich: NETZ_BEREICH_NAME[bereich][en ? "en" : "de"] } : undefined}
        felder={[
          { name: "name", label: g.fName, pflicht: true },
          { name: "firma", label: g.fFirma, pflicht: true },
          { name: "email", label: g.fEmail, typ: "email", pflicht: true },
          { name: "telefon", label: g.fTelefon, typ: "tel", pflicht: true },
          { name: "bereich", label: g.fBereich, pflicht: true, optionen: namen },
          { name: "region", label: g.fRegion },
          { name: "zulassung", label: g.fZulassung, breit: true },
          { name: "menge", label: g.fMenge, breit: true },
          { name: "text", label: g.fText, typ: "textarea", breit: true },
        ]} />
    </Block>
  );
}

/** Die Bereiche als Bilder: auf der Übersicht groß mit Text und Preis, auf den Bereichsseiten als kleine Reihe. */
type KachelText = { titel: string; text: string; wer: string; preis: string };
function Kacheln({ en, texte, ohne }: { en: boolean; texte?: Record<string, KachelText>; ohne?: NetzBereich }) {
  const P = en ? NETZ_PFAD.en : NETZ_PFAD.de;
  return (
    <div className={`pn-kacheln${texte ? "" : " klein"}`}>
      {NETZ_BEREICHE.filter((b) => b !== ohne).map((b) => {
        const x = texte?.[b];
        return (
          <a key={b} href={P[b]} className="pn-kachel">
            <span className="bild"><img src={lichtPfad(MOTIV[b])} alt="" width={2240} height={1260} loading="lazy" decoding="async" /></span>
            <b>{x?.titel ?? NETZ_BEREICH_NAME[b][en ? "en" : "de"]}</b>
            {x && <><p>{x.text}</p><small>{x.wer}</small><em>{x.preis}</em></>}
          </a>
        );
      })}
    </div>
  );
}

const FragenBlock = ({ en, items }: { en: boolean; items: { f: string; a: string }[] }) => (
  <Block schmal pille={en ? "Questions" : "Fragen"} titel={<Zwei a={en ? "Asked " : "Offen "} b={en ? "openly." : "gefragt."} />}><Fragen items={items} /></Block>
);

// ═══════════════════════════════════════════════════════════════════════════
export default function PartnerNetz() {
  const [pfad] = useLocation();
  const w = useWoerter(PARTNERNETZ_WOERTER);
  const sprache = useSprache();
  const en = sprache === "en";
  const g = w.gemeinsam;
  const welche = netzBereichAusPfad(pfad) ?? "hub";
  if (welche === "hub") return <Hub en={en} />;
  const t = w[welche];
  const P = en ? NETZ_PFAD.en : NETZ_PFAD.de;
  const demo = netzDemoPfad(welche) + (en ? "&lang=en" : "");
  return (
    <Dunkel seite="partner" titel={t.metaTitel} beschreibung={t.metaBeschreibung} sprache={sprache}>
      <SeoDaten pfad={P[welche]} titel={t.metaTitel} beschreibung={t.metaBeschreibung} fragen={t.fragen}
                krumen={[{ name: w.hub.krume, pfad: P.hub }, { name: t.krume, pfad: P[welche] }]} />
      <Hero bild={MOTIV[welche]} pille={t.pille} titel={<Zwei a={t.h1a} b={t.h1b} />} lead={t.lead}
            knoepfe={<><Knopf href="#bewerbung">{g.bewerben}</Knopf><Knopf href={demo} still>{g.demo}</Knopf></>} unten={<Merkmale items={t.chips} />} />
      <Leiste aktiv={welche} en={en} hubText={g.alleBereiche} />

      <Block>
        <ZweiSeiten links={{ auge: t.kundePille, titel: <Zwei a={t.kundeH2a} b={t.kundeH2b} />, lead: t.kundeLead, items: t.kunde }}
                    rechts={{ auge: t.partnerPille, titel: <Zwei a={t.partnerH2a} b={t.partnerH2b} />, lead: t.partnerLead, items: t.partner }} />
        <Bruecke b={t.bruecke} />
      </Block>

      <Licht>
        <Block pille={t.ablaufPille} titel={<Zwei a={t.ablaufH2a} b={t.ablaufH2b} />}><Schritte items={t.ablauf} /></Block>

        <Block>
          <div className="pn-preis-raster">
            <div className="dk-kopf">
              <span className="dk-pille">{t.preisPille}</span>
              <h2 className="dk-h2"><Zwei a={t.preisH2a} b={t.preisH2b} /></h2>
              <p className="dk-lead">{t.preisLead}</p>
            </div>
            <Preis p={t.preis} netto={g.netto} />
            <div className="pn-anf">
              <span className="dk-pille">{t.anforderungPille}</span>
              <h3 className="dk-h3">{t.anforderungH2a}{t.anforderungH2b}</h3>
              <Haken items={t.anforderungen} />
            </div>
          </div>
        </Block>

        <Block><DemoBildschirm href={demo} titel={<Zwei a={w.hub.demoH2a} b={w.hub.demoH2b} />} text={w.hub.demoText} punkte={w.hub.demoPunkte} knopf={g.demo} en={en} /></Block>
        <FragenBlock en={en} items={t.fragen} />
        <Bewerbung g={g} bereich={welche} en={en} />
      </Licht>

      <Block titel={g.weitere}><Kacheln en={en} ohne={welche} /></Block>
      <Abschluss titel={<Zwei a={t.abschlussA} b={t.abschlussB} />} text={t.abschlussText}
                 knoepfe={<><Knopf href="#bewerbung">{g.bewerben}</Knopf><Knopf href={demo} still>{g.demo}</Knopf></>} />
    </Dunkel>
  );
}

function Hub({ en }: { en: boolean }) {
  const w = useWoerter(PARTNERNETZ_WOERTER);
  const sprache = useSprache();
  const g = w.gemeinsam; const t = w.hub;
  const P = en ? NETZ_PFAD.en : NETZ_PFAD.de;
  const demo = netzDemoPfad("vorsorge") + (en ? "&lang=en" : "");
  const alsPunkt = (xs: string[]) => xs.map((titel) => ({ titel }));
  return (
    <Dunkel seite="partner" titel={t.metaTitel} beschreibung={t.metaBeschreibung} sprache={sprache}>
      <SeoDaten pfad={P.hub} titel={t.metaTitel} beschreibung={t.metaBeschreibung} fragen={t.fragen} krumen={[{ name: t.krume, pfad: P.hub }]} />
      <Hero bild={MOTIV.hub} pille={t.pille} titel={<Zwei a={t.h1a} b={t.h1b} />} lead={t.lead}
            knoepfe={<><Knopf href="#bereiche">{g.alleBereiche}</Knopf><Knopf href={demo} still>{g.demo}</Knopf></>} unten={<Merkmale items={t.chips} />} />
      <Leiste aktiv="hub" en={en} hubText={g.alleBereiche} />

      <Block id="bereiche" pille={t.bereichePille} titel={<Zwei a={t.bereicheH2a} b={t.bereicheH2b} />} lead={t.bereicheLead}><Kacheln en={en} texte={t.bereiche} /></Block>

      <Licht>
        <Block pille={t.zweiPille} titel={<Zwei a={t.zweiH2a} b={t.zweiH2b} />} lead={t.zweiLead}>
          <ZweiSeiten links={{ auge: g.kundenSeite, titel: t.kundeTitel, items: alsPunkt(t.kunde) }} rechts={{ auge: g.partnerSeite, titel: t.partnerTitel, items: alsPunkt(t.partner) }} />
        </Block>
        <Block pille={t.wegPille} titel={<Zwei a={t.wegH2a} b={t.wegH2b} />}><Schritte items={t.weg} /></Block>
        <Block pille={t.grundPille} titel={<Zwei a={t.grundH2a} b={t.grundH2b} />}>
          <div className="pn-grund">{t.grund.map((k) => <div key={k.titel}><h3 className="dk-h3">{k.titel}</h3><p className="dk-text">{k.text}</p></div>)}</div>
        </Block>
        <Block><DemoBildschirm href={demo} titel={<Zwei a={t.demoH2a} b={t.demoH2b} />} text={t.demoText} punkte={t.demoPunkte} knopf={g.demo} en={en} /></Block>
        <FragenBlock en={en} items={t.fragen} />
        <Bewerbung g={g} bereich={null} en={en} />
      </Licht>

      <Abschluss titel={<Zwei a={t.abschlussA} b={t.abschlussB} />} text={t.abschlussText}
                 knoepfe={<><Knopf href="#bewerbung">{g.bewerben}</Knopf><Knopf href="#bereiche" still>{g.alleBereiche}</Knopf></>} />
    </Dunkel>
  );
}
