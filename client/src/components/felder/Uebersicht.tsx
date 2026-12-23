// DIE ÜBERSICHT „BERATUNGSFELDER“ (E-633): Haus der 23 Leistungen — Wegweiser, zwei Hauptthemen, sieben Felder, alle Honorare.
import { useState } from "react";
import { FELDER, GRUPPEN, feld, felderVon } from "@shared/fiaon-felder/register";
import { HONORAR_ZEILE } from "@shared/fiaon-felder/honorare";
import { Schluss } from "./FeldSeite";
import { Fuss, Kopf } from "./Rahmen";
import { Pfeil, Szene, ruhig, useBild, useDa, useFahrt, useMitte, useWelt } from "./welt";
import "@/styles/felder.css"; import "@/styles/felder-uebersicht.css";

/** Anlass → passende Leistungen, die erste führt. */
const ANLAESSE: { t: string; satz: string; s: [string, string, string] }[] = [
  { t: "Ich möchte in den USA verkaufen.", satz: "Zuerst der Weg, dann die Gesellschaft. Der Fahrplan zeigt, was davon Sie brauchen.", s: ["fahrplan-usa", "us-firmengruendung", "us-marke"] },
  { t: "Ich brauche Kapital.", satz: "Zwei Wege: über Ihre US-Gesellschaft oder über Ihre Bank zu Hause.", s: ["firmenkarten-kapital", "firmenfinanzierung", "foerdermittel"] },
  { t: "Ich habe schon eine US-Gesellschaft.", satz: "Wir sehen nach, ob alle Meldungen abgegeben sind, und halten danach die Fristen ein.", s: ["us-gesellschaft-uebernehmen", "us-pflichten", "zahlungsverkehr"] },
  { t: "Mein Unternehmen wächst, und ich verliere den Überblick.", satz: "Eine Standortbestimmung schafft den Ausgangspunkt. Danach folgt, was wirklich fehlt.", s: ["standortbestimmung", "finanzleitung-auf-zeit", "strategie-mandat"] },
  { t: "Ich möchte übergeben oder zukaufen.", satz: "Wer abgibt und wer übernimmt, muss dieselben Fragen beantworten. Hier beginnt die Vorbereitung.", s: ["nachfolge", "firmenkauf", "geschaeftspartner-pruefen"] },
  { t: "Zu viel bleibt liegen.", satz: "Anrufe, Belege, Angebote: Ein Teil davon lässt sich abgeben, ohne jemanden einzustellen.", s: ["ki-im-unternehmen", "kosten-check", "website-us-nummer"] },
];
function Wegweiser() {
  const w = useWelt(); const b = useBild(); const [i, setI] = useState(0); const a = ANLAESSE[i]; const erste = feld(a.s[0]);
  return (
    <section className="fl-ab ub-weg t-tiefe" id="wegweiser" data-ton="tiefe"><div className="fl-kopf"><h2>Was steht bei Ihnen an?</h2><p>Wählen Sie den Satz, der Ihrer Lage am nächsten kommt. Wir zeigen, womit Sie beginnen könnten.</p></div>
      <div className="ub-gitter"><div className="ub-saetze" role="tablist" aria-label="Anlässe">{ANLAESSE.map((x, k) => <button type="button" role="tab" aria-selected={k === i} aria-controls="ub-antwort" key={x.t} onClick={() => { setI(k); if (innerWidth < 900) setTimeout(() => document.getElementById("ub-antwort")?.scrollIntoView({ behavior: ruhig() ? "auto" : "smooth", block: "center" }), 60); }}>{x.t}</button>)}</div>
        <div className="ub-antwort" id="ub-antwort" role="tabpanel" aria-live="polite" key={i}><a className="erste" href={w.zu(erste.slug)}><Szene bild={erste.bild} film={erste.bild === "nacht" ? undefined : erste.film ?? erste.bild} lage={erste.lage} /><div><p>{a.satz}</p><b>{erste.name}</b><span>{erste.zeile}</span><Pfeil /></div></a>
          <div className="dann">{a.s.slice(1).map((s) => { const f = feld(s); return <a key={s} href={w.zu(s)}><img src={b(f.bild, true)} alt="" style={{ objectPosition: f.lage }} /><span>{f.name}</span></a>; })}</div></div></div>
    </section>
  );
}
function Haupt() {
  const w = useWelt(); const f = useFahrt<HTMLElement>();
  return <section className="ub-haupt" ref={f} data-ton="nacht">{FELDER.filter((x) => x.haupt).map((x) => <a key={x.slug} href={w.zu(x.slug)}><Szene bild={x.bild} film={x.film ?? x.bild} /><div><h2>{x.name}</h2><p>{x.zeile}</p><span>Leistung ansehen<Pfeil /></span></div></a>)}</section>;
}
function Felder() {
  const w = useWelt(); const b = useBild(); const [aktiv, ref] = useMitte(GRUPPEN.length); const [blick, setBlick] = useState<string | null>(null);
  const gezeigt = blick ? feld(blick).bild : GRUPPEN[aktiv].bild;
  return (
    <section className="ub-felder" id="felder" data-ton="nacht"><div className="ub-schau" aria-hidden="true">{Array.from(new Set([...GRUPPEN.map((g) => g.bild), ...FELDER.map((x) => x.bild)])).map((x) => <img key={x} src={b(x)} alt="" loading="lazy" className={x === gezeigt ? "an" : ""} />)}</div>
      <div className="ub-liste">{GRUPPEN.map((g, i) => <div key={g.id} ref={ref(i) as never} className={i === aktiv ? "an" : ""}><h2>{g.name}</h2><p>{g.satz}</p><ul>{felderVon(g.id).map((x) => <li key={x.slug}><a href={w.zu(x.slug)} onMouseEnter={() => setBlick(x.slug)} onMouseLeave={() => setBlick(null)} onFocus={() => setBlick(x.slug)} onBlur={() => setBlick(null)}><b>{x.name}</b><span>{x.zeile}</span><Pfeil /></a></li>)}</ul></div>)}</div>
    </section>
  );
}
function Honorare() {
  const w = useWelt(); const da = useDa<HTMLDivElement>(); if (!w.honorare) return null;
  return (
    <section className="fl-ab ub-honorare t-papier" data-ton="papier" id="honorare"><div className="fl-kopf"><h2>Jedes Honorar, bevor wir beginnen.</h2><p>Der Betrag steht in Ihrem Angebot, ebenso, was enthalten ist und was nicht. Leistungen von Anwälten, Steuerberatern und Behörden weisen wir getrennt aus.</p></div>
      <div className="ub-tafel auf" ref={da}>{GRUPPEN.map((g) => <div key={g.id}><h3>{g.name}</h3><ul>{felderVon(g.id).map((x) => <li key={x.slug}><a href={`${w.zu(x.slug)}`}><span>{x.name}</span><em>{HONORAR_ZEILE[x.slug]}</em></a></li>)}</ul></div>)}</div>
    </section>
  );
}
const GRUNDSAETZE: [string, string][] = [
  ["Eine Person", "Ihr Ansprechpartner kennt Ihr Vorhaben von Anfang an und bleibt, auch wenn mehrere Leistungen zusammenkommen."],
  ["Etwas in der Hand", "Jede Leistung endet mit einem Ergebnis, das Sie ansehen, weitergeben und prüfen können: Bericht, Mappe, Plan, Gesellschaft."],
  ["Klare Zuständigkeit", "Recht und Steuern liegen bei Partner-Anwälten und Steuerberatern mit eigener Zulassung. Wir bereiten vor und führen zusammen."],
  ["Auch ein Nein", "Lohnt sich ein Vorhaben nicht, sagen wir es Ihnen im Erstgespräch. Das kostet dreißig Minuten statt sechs Monate."],
];
export default function Uebersicht() {
  const w = useWelt(); const da = useDa<HTMLUListElement>(); const f = useFahrt<HTMLElement>(); const ziel = w.extern ? { target: "_blank", rel: "noopener" } : {};
  const hin = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: ruhig() ? "auto" : "smooth" }); };
  return (
    <div className="fl"><Kopf />
      <main>
        <header className="fl-held f-weit ub-held" ref={f} data-ton="nacht"><Szene bild="atlantik" alt="Der Atlantik bei Tagesanbruch, von weit oben gesehen." eilig klasse="held-bild" />
          <div className="fl-held-text"><p className="ub-marke">Internationale Unternehmensberatung</p><h1 className="ub-h1"><span>Dreiundzwanzig Leistungen.</span><span className="h1b">Ein Ansprechpartner.</span></h1><p className="fl-lead">Für Unternehmer aus Europa, die in die USA wollen, und für alle, die ihr Unternehmen gründen, finanzieren, führen oder übergeben.</p></div>
          <div className="fl-zwei"><a className="hell" href={w.gespraech} {...ziel}><b>Gespräch vereinbaren</b><span>Dreißig Minuten mit uns. Kostenfrei.</span><Pfeil /></a><a className="dunkel" href="#wegweiser" onClick={hin("wegweiser")}><b>Womit beginnen?</b><span>Sechs Anlässe, je drei Leistungen</span><Pfeil runter /></a></div>
        </header>
        <Haupt /><Wegweiser /><Felder />
        <section className="fl-ab a-grenzen t-tiefe" data-ton="tiefe"><div className="fl-kopf"><h2>Was für alle dreiundzwanzig gilt.</h2></div><ul className="auf ub-vier" ref={da}>{GRUNDSAETZE.map(([t, s]) => <li key={t}><h3>{t}</h3><p>{s}</p></li>)}</ul></section>
        <Honorare />
        <Schluss h2="Erzählen Sie uns, was Sie vorhaben." text="Sie müssen die passende Leistung nicht kennen. Dafür ist das erste Gespräch da." bild="fassade" />
      </main><Fuss />
    </div>
  );
}
