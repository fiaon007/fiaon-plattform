// ═══════════════════════════════════════════════════════════════════════════
// /partnerbank-dkb — Konto und Karte mit unserer Partnerbank (14.10.2026)
//
// Justin: „eine eigene Unterseite, wo alle Vorteile des Kontos und der
// Kreditkarte sind, grafisch schön dargestellt … mit unserer exklusiven
// Partnerschaft — cinematisch schön in FIAON Glas CI."
//
// Aufbau (E-699, 01.01.2027): die Karte im Licht → Kennzahlen → Girokonto →
// Aktivstatus zum Umschalten → am Morgen: Kreditkarte, Debit oder Kredit,
// Kontomodelle, Sicherheit mit dem Handy, Partnerschaft, der Weg in fünf
// Etappen, Offen gesagt, Fragen → Abschluss. Vorher: zwei schwebende Karten aus
// Verläufen, 20 Symbole in Kästchen, zweimal heller Teil.
//
// Leitplanken: Zahlen der Bank nur aus shared/fiaon-partnerbank-dkb.ts (mit
// Stand und Quelle), Kartenzeit nur aus shared/fiaon-karten-weg.ts, „exklusiv"
// meint den begleiteten Weg für FIAON-Kunden — das Konto selbst steht jedem
// offen, und das sagt die Seite. Die Vergütung steht offen da (wie AGB § 2).
// Kein direkter Antragslink: Den persönlichen Link bekommt der Kunde, sobald seine
// FIAON-Bonitätsauswertung vorliegt (E-363) — sonst ließe sich keine Eröffnung zuordnen.
// Zweisprachig: /partnerbank-dkb und /en/partner-bank-dkb (client/src/i18n/partnerbank-dkb.ts).
// ═══════════════════════════════════════════════════════════════════════════
import { useState } from "react";
import { Abschluss, Block, Dunkel, Fragen, Hero, Karten, Kennzahlen, Knopf, Licht, Szenenbild } from "@/components/site/DunkleBuehne";
import { useWoerter, useSprache, inSprache } from "@/i18n/sprache";
import { PARTNERBANK_WOERTER } from "@/i18n/partnerbank-dkb";
import { aktionLaeuft, dkbStandText, DKB_QUELLE } from "@shared/fiaon-partnerbank-dkb";
import "@/styles/seo-seiten.css";
import "@/styles/partnerbank-dkb.css";

/** Mit oder ohne Aktivstatus: dieselben Zeilen, die Werte wechseln. */
function Aktivstatus({ t }: { t: typeof PARTNERBANK_WOERTER.de }) {
  const [mit, setMit] = useState(true);
  return (
    <div className="pb-aktiv">
      <div className="sx-umschalter" role="tablist" aria-label={t.schalterAria}>
        <button type="button" role="tab" aria-selected={mit} className={mit ? "an" : ""} onClick={() => setMit(true)}>{t.schalterMit}</button>
        <button type="button" role="tab" aria-selected={!mit} className={!mit ? "an" : ""} onClick={() => setMit(false)}>{t.schalterOhne}</button>
      </div>
      <dl role="tabpanel">
        {t.aktivZeilen.map((z, i) => (
          <div key={z.label}>
            <dt>{z.label}</dt>
            <dd key={mit ? "m" : "o"} style={{ animationDelay: `${i * 30}ms` }}>{mit ? z.mit : z.ohne}</dd>
          </div>
        ))}
      </dl>
      <p className="dk-leise">{t.aktivFuss}</p>
    </div>
  );
}

/** Das Handy mit Card Control — die Schalter lassen sich wirklich umlegen (Symbolbild). */
function Handy({ t, en }: { t: typeof PARTNERBANK_WOERTER.de; en: boolean }) {
  const orte = en ? ["In shops", "Online", "Cash machines", "Abroad"] : ["An der Kasse", "Online", "Am Automaten", "Im Ausland"];
  const [an, setAn] = useState([true, true, true, false]);
  return (
    <figure className="pb-handy">
      <div className="pb-geraet">
        <div className="pb-push" aria-hidden="true"><b>{en ? "Payment · €12.80" : "Zahlung · 12,80 €"}</b><small>{en ? "Visa debit card · just now" : "Visa Debitkarte · gerade eben"}</small></div>
        <p className="pb-geraet-titel">Card Control</p>
        {orte.map((o, i) => (
          <label key={o} className="pb-zeile">
            <span>{o}</span>
            <input type="checkbox" checked={an[i]} onChange={() => setAn((v) => v.map((x, j) => (j === i ? !x : x)))} />
            <span className="pb-kippe" aria-hidden="true" />
          </label>
        ))}
        <p className="pb-sperre">{en ? "Block card temporarily" : "Karte vorübergehend sperren"}</p>
      </div>
      <figcaption className="dk-leise">{t.symbolbild}</figcaption>
    </figure>
  );
}

const ohneZeichen = (xs: { titel: string; text: string }[]) => xs.map(({ titel, text }) => ({ titel, text }));

export default function PartnerbankDkb() {
  const t = useWoerter(PARTNERBANK_WOERTER);
  const sprache = useSprache();
  const en = sprache === "en";
  const zu = (p: string) => inSprache(p, sprache);
  const aktion = aktionLaeuft();
  return (
    <Dunkel seite="privatkunden" titel={t.metaTitel} beschreibung={t.metaBeschreibung}>
      <Hero bild="karte" pille={t.pille} titel={<>{t.h1a}<span className="dk-verlauf">{t.h1b}</span></>} lead={t.lead}
            knoepfe={<><Knopf href="/antrag">{t.knopfStart}</Knopf><Knopf href="#vorteile" still>{t.knopfVorteile}</Knopf></>}
            unten={<ul className="dk-merkmale">{t.chips.map((c) => <li key={c.t}>{c.t}</li>)}</ul>} />

      <Block eng><Kennzahlen items={t.zahlen} /></Block>

      <Block id="vorteile" pille={t.kontoPille} titel={<>{t.kontoH2a}<span className="dk-verlauf">{t.kontoH2b}</span></>} lead={t.kontoLead}>
        <Karten items={ohneZeichen(t.konto)} />
      </Block>

      <Block pille={t.aktivPille} titel={<>{t.aktivH2a}<span className="dk-verlauf">{t.aktivH2b}</span></>} lead={t.aktivLead}>
        <Aktivstatus t={t} />
      </Block>

      <Licht>
        <Block pille={t.kartePille} titel={<>{t.karteH2a}<span className="dk-verlauf">{t.karteH2b}</span></>} lead={t.karteLead}>
          <Karten items={ohneZeichen(t.karteVorteile)} />
          {aktion && <p className="dk-leise" style={{ marginTop: 28 }}>{t.aktion}</p>}
        </Block>

        <Block titel={t.vergleichTitel}>
          <div className="pb-vergleich">
            {t.vergleich.map((v) => (
              <div key={v.kopf}>
                <h3>{v.kopf}</h3>
                <p>{v.preis}</p>
                <ul className="dk-liste">{v.punkte.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
            ))}
          </div>
        </Block>

        <Block pille={t.kontenPille} titel={<>{t.kontenH2a}<span className="dk-verlauf">{t.kontenH2b}</span></>}>
          <Karten items={ohneZeichen(t.konten)} />
        </Block>

        <Block pille={t.sicherPille} titel={<>{t.sicherH2a}<span className="dk-verlauf">{t.sicherH2b}</span></>} lead={t.sicherLead}>
          <div className="pb-sicher">
            <Handy t={t} en={en} />
            <Karten zwei items={ohneZeichen(t.sicher)} />
          </div>
        </Block>
      </Licht>

      <Szenenbild motiv="treppe" titel={t.szeneTitel} text={t.szeneText} />

      <Licht>
        <Block pille={t.partnerPille} titel={<>{t.partnerH2a}<span className="dk-verlauf">{t.partnerH2b}</span></>} lead={t.partnerLead}>
          <Karten zwei items={ohneZeichen(t.partnerPlus)} />
        </Block>

        <Block titel={t.wegTitel}>
          <ol className="dk-schritte" data-zahl={t.weg.length}>
            {t.weg.map((w, i) => (
              <li key={w.titel}>
                <span className="n zahl" aria-hidden="true">{i + 1}</span>
                <h3 className="dk-h3">{w.titel}</h3>
                <p className="dk-text">{w.text}<small>{w.dauer}</small></p>
              </li>
            ))}
          </ol>
          <div className="dk-knoepfe"><Knopf href="/antrag">{t.knopfStart}</Knopf><Knopf href={zu("/termin")} still>{t.termin}</Knopf></div>
        </Block>

        <Block schmal pille={t.offenPille}>
          <div className="pb-offen">
            {t.offen.map((x) => <p key={x} className="dk-text">{x}</p>)}
            <p className="dk-leise">{t.quelle(dkbStandText(sprache))} <a href={DKB_QUELLE} target="_blank" rel="noopener noreferrer">{t.quelleLink}</a></p>
          </div>
        </Block>
        <Block schmal pille={t.fragenPille}>
          <Fragen items={t.fragen} />
        </Block>
      </Licht>

      <Abschluss
        titel={<>{t.abschlussA}<span className="dk-verlauf">{t.abschlussB}</span></>}
        text={t.abschlussText}
        knoepfe={<><Knopf href="/antrag">{t.knopfStart}</Knopf><Knopf href={zu("/termin")} still>{t.termin}</Knopf></>}
      />
    </Dunkel>
  );
}
