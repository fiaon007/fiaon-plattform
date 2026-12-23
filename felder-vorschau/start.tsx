// Einstieg für Justin: drei Banner, die Übersicht, alle 23 Seiten mit Stand. Nicht Teil der Website.
import { FELDER, GRUPPEN, GRUPPEN_WEITERE, WEITERE } from "@shared/fiaon-felder/register";
import "./start.css";
const BANNER = [
  ["banner-1", "wahl-1", "Banner 1: Die Tafel", "Alle 23 Leistungen auf einer Glas-Karte. Ein Satz tippt sich, die passende Zeile leuchtet auf. Mein Vorschlag."],
  ["banner-2", "wahl-2", "Banner 2: Die Route", "Der blaue Bogen aus dem Hero läuft weiter: sieben Stationen von der Gründung bis zur Nachfolge."],
  ["banner-3", "wahl-3", "Banner 3: Die Mappe", "Ein Stapel Glas-Blätter wie die Urkunde im Hero. Jedes Blatt zeigt eine Leistung und blättert sich um."],
] as const;
const STAND = { vertrag: "wartet auf den Vertrag dafür", hmrc: "wartet auf die Antwort der britischen Steuerbehörde", partnerverguetung: "wartet auf eine Änderung im Kundenvertrag" } as const;
export default function Start() {
  return (
    <main className="vst">
      <header><h1>Drei Banner und 31 Seiten zum Durchklicken</h1><p>Nichts davon ist live. Die heutige Startseite bleibt, wie sie ist. Dazu kommen nur der Banner, eine Zeile über der Überschrift und der Menüpunkt „Leistungen“. Die Banner tragen das Design der Startseite: Glas, feine Linien, der blaue Bogen. Honorare stehen auf keiner der neuen Seiten.</p></header>
      <section aria-labelledby="st-b"><h2 id="st-b">Such dir einen Banner aus</h2>
        <ul className="vst-banner">{BANNER.map(([z, b, n, t]) => <li key={z}><a href={`#${z}`}><img src={`./b/${b}.webp`} alt="" /><b>{n}</b><span>{t}</span></a></li>)}</ul></section>
      <section aria-labelledby="st-u"><h2 id="st-u">Die neue Übersicht</h2>
        <a className="vst-ueber" href="#leistungen"><img src="./b/wahl-u.webp" alt="" /><span><b>Alle Leistungen auf einer Seite</b>Hierhin führt der Menüpunkt „Leistungen“.</span></a></section>
      <section aria-labelledby="st-s"><h2 id="st-s">Jede Leistung hat ihre eigene Seite</h2>
        <p className="vst-zeichen"><span><i className="ja" />könnte zuerst live gehen</span><span><i />wartet noch auf etwas</span></p>
        <div className="vst-gruppen">{GRUPPEN.map((g) => <div key={g.id}><h3>{g.name}</h3><ul>{FELDER.filter((f) => f.gruppe === g.id).map((f) => <li key={f.slug}><a href={`#${f.slug}`}><i className={f.sperre ? "" : "ja"} /><span><b>{f.name}</b>{f.sperre ? STAND[f.sperre] : "könnte zuerst live gehen"}</span></a></li>)}</ul></div>)}</div></section>
      <section aria-labelledby="vst-w"><h2 id="vst-w">Dazu acht Seiten über FIAON und für Branchen</h2>
        <div className="vst-gruppen">{GRUPPEN_WEITERE.map((g) => <div key={g.id}><h3>{g.name}</h3><ul>{WEITERE.filter((f) => f.gruppe === g.id).map((f) => <li key={f.slug}><a href={`#${f.slug}`}><i className="ja" /><span><b>{f.name}</b>{f.zeile}</span></a></li>)}</ul></div>)}</div></section>
    </main>
  );
}
