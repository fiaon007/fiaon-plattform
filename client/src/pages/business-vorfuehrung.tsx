// ═══════════════════════════════════════════════════════════════════════════
// E-665 (Justin 30.12.2026) — DIE VORFÜHRUNG: /business/vorfuehrung/:key
// Der ganze Weg eines Leads zum Selbst-Durchklicken: Formular der Anzeige → Danke → (E-Mail) → Prüfung → Eingang → Annahme.
// Prüfung, Bereit-Seite und Eingang sind die ECHTEN Bausteine des Kunden, nur mit eigenem Weg zum Server; gespeichert wird nichts
// (server/lib/fiaon-pruef-vorfuehrung.ts). Formular und Danke-Bildschirm zeigt sonst Facebook — hier nachgestellt nach Metas eigener
// Vorschau (E-667, client/src/components/vorfuehrung/SofortFormular.tsx).
// ═══════════════════════════════════════════════════════════════════════════
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "wouter";
import type { KapitalCKundenSicht } from "@shared/fiaon-global-angebot-kapital-c";
import BusinessPruefungPhasen, { Haken, PruefEingang, type PhasenSchicken } from "@/pages/business-pruefung-phasen";
import type { BereitWeg } from "@/pages/business-bereit";
import SofortFormular, { type FormularLead } from "@/components/vorfuehrung/SofortFormular";
import { seitenWechsel } from "@/lib/seiten-wechsel";
import { useWegKleid } from "@/lib/weg-kleid";
import { mobilNummer } from "@shared/fiaon-pruef-phasen";
import { selbstNameTeilen } from "@shared/fiaon-lead-selbst-pruefung";
import "@/styles/business-pruefung-phasen.css";
import "@/styles/business-vorfuehrung.css";

const Bereit = lazy(() => import("@/pages/business-bereit"));
type Station = "formular" | "danke" | "mail" | "bereit" | "pruefung" | "eingang" | "annahme";
const STATIONEN: { s: Station; t: string }[] = [{ s: "formular", t: "Formular" }, { s: "danke", t: "Danke" }, { s: "mail", t: "E-Mail" }, { s: "pruefung", t: "Prüfung" }, { s: "eingang", t: "Eingang" }, { s: "annahme", t: "Annahme" }];

/** Der Wunschrahmen je Antwort auf die zweite Frage, wie bei einem echten Lead (obere Grenze seiner Wahl). */
const USD = [100_000, 250_000, 750_000, 250_000];

export default function BusinessVorfuehrungPage() {
  const { key = "" } = useParams<{ key: string }>();
  const kleid = useWegKleid();
  const [station, stationSetzen] = useState<Station>("formular");
  const setStation = useCallback((s: Station) => seitenWechsel("vor", () => stationSetzen(s)), []);
  const [runde, setRunde] = useState(0);
  const stand = useRef<any>({});
  const [sicht, setSicht] = useState<KapitalCKundenSicht | null>(null);
  const [mail, setMail] = useState<{ betreff: string; preheader: string; von: string; html: string } | null>(null);
  const [fertig, setFertig] = useState<any>(null);
  const [annahme, setAnnahme] = useState<any>(null);
  const [angenommen, setAngenommen] = useState(false);
  const [fehler, setFehler] = useState("");

  const rufen = useCallback(async (was: string, eingabe: Record<string, unknown> = {}): Promise<{ ok: boolean; j: any }> => {
    try {
      const r = await fetch(`/api/fiaon/global/vorfuehrung/${encodeURIComponent(key)}/${was}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ stand: stand.current, eingabe }) });
      const j = await r.json().catch(() => null);
      if (j?.stand) stand.current = j.stand;
      return { ok: r.ok && !!j?.ok, j };
    } catch { return { ok: false, j: { error: "Keine Verbindung. Bitte versuchen Sie es noch einmal." } }; }
  }, [key]);
  useEffect(() => { document.title = "Vorführung — FIAON Global"; document.documentElement.classList.add("fg-dokument", "ph-dokument"); }, []);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "auto" }); }, [station]);

  const formularFertig = (antworten: number[], l: FormularLead) => {
    const teile = l.name.trim().split(/\s+/), nummer = mobilNummer(l.telefon, "DE");
    // E-682: derselbe Weg wie beim echten Lead — Titel am Anfang oder Ende gehören nicht in den Nachnamen.
    const name = selbstNameTeilen(l.name) ?? { vorname: teile.length > 1 ? teile.slice(0, -1).join(" ") : teile[0], nachname: teile.length > 1 ? teile[teile.length - 1] : "" };
    const lead = { ...name, email: l.email.trim(), telefon: nummer ?? l.telefon.trim(), land: nummer?.startsWith("+43") ? "AT" : nummer?.startsWith("+41") ? "CH" : "DE" };
    stand.current = { lead, usd: USD[antworten[1] ?? 1] ?? 250_000, daten: {} };
    setSicht(null); setFertig(null); setAnnahme(null); setAngenommen(false); setStation("danke");
  };
  const zurMail = async () => { setStation("mail"); setFehler(""); const r = await rufen("mail"); if (r.ok) setMail(r.j.mail); else setFehler(String(r.j?.error ?? "")); };
  const pruefungOeffnen = useCallback(async () => { const r = await rufen("sicht"); if (r.ok) { setSicht(r.j.sicht); setStation("pruefung"); } else { setFehler(String(r.j?.error ?? "")); setStation("danke"); } }, [rufen]);
  const weg = useMemo<BereitWeg>(() => ({ fragen: async () => ({ art: "pruefung", pfad: "muster" }), senden: async () => ({ ok: false, j: null }), oeffnen: () => void pruefungOeffnen(), kalender: () => setStation("danke") }), [pruefungOeffnen]);
  const schicken = useCallback<PhasenSchicken>((pfad, body) => rufen(pfad, body), [rufen]);
  const zurAnnahme = async () => { setAngenommen(false); setStation("annahme"); setFehler(""); const r = await rufen("annahme"); if (r.ok) setAnnahme(r.j.annahme); else setFehler(String(r.j?.error ?? "")); };
  const neu = () => { stand.current = {}; setRunde((n) => n + 1); setSicht(null); setFertig(null); setMail(null); setAnnahme(null); setAngenommen(false); setFehler(""); setStation("formular"); };
  const mailRahmen = (html: string, titel: string, klick?: () => void) => (
    <iframe className="vf-mail-rahmen" title={titel} srcDoc={html} sandbox="allow-same-origin" onLoad={(e) => {
      const f = e.currentTarget, d = f.contentDocument; if (!d) return;
      const hoehe = () => { f.style.height = `${d.documentElement.scrollHeight}px`; }; hoehe(); window.setTimeout(hoehe, 300);
      d.querySelectorAll("a").forEach((a) => a.addEventListener("click", (x) => { x.preventDefault(); if (klick && /Prüfung starten/.test(a.textContent ?? "")) klick(); }));
    }} />
  );
  const nr = STATIONEN.findIndex((x) => x.s === (station === "bereit" ? "pruefung" : station));

  if (!kleid) return null;
  return (
    <div className="vf" data-station={station}>
      <div className="vf-leiste">
        <p><b>Vorführung</b><span>nichts wird gespeichert</span></p>
        <ol aria-label="Stationen">{STATIONEN.map((x, i) => <li key={x.s} className={i === nr ? "an" : i < nr ? "da" : ""}>{x.t}</li>)}</ol>
        <button type="button" onClick={neu}>Neu starten</button>
      </div>
      {fehler && <p className="vf-fehler" role="alert">{fehler}</p>}

      {(station === "formular" || station === "danke") && (
        <main className="vf-buehne"><div className="vf-handy">
          <SofortFormular key={runde} start={{ name: "Maximilian Muster", email: "max.muster@fiaon.com", telefon: "", firma: "" }} danke={station === "danke"} onSenden={formularFertig} onKnopf={() => setStation("bereit")} onZu={neu} />
        </div>
        {station === "formular" && <p className="vf-regie">So sieht es der Lead in Facebook und Instagram. Name, E-Mail und Nummer trägt Facebook dort von selbst ein. Für einen echten Code per SMS geben Sie hier Ihre eigene Handynummer ein.</p>}
        {station === "danke" && <p className="vf-regie">Und wenn der Lead nicht tippt? <button type="button" onClick={() => void zurMail()}>Dann bekommt er diese E-Mail</button></p>}
        </main>
      )}

      {station === "mail" && (
        <main className="vf-buehne breit">{mail ? <div className="vf-post"><div className="vf-post-kopf"><span className="vf-zeichen" aria-hidden="true">JS</span><p><b>{mail.von}</b><span>{mail.betreff}</span></p></div>{mailRahmen(mail.html, mail.betreff, () => setStation("bereit"))}</div> : !fehler && <p className="vf-regie">Die E-Mail wird geschrieben.</p>}</main>
      )}

      {station === "bereit" && <Suspense fallback={null}><Bereit weg={weg} /></Suspense>}
      {station === "pruefung" && sicht && (
        <BusinessPruefungPhasen sicht={sicht} token="vorfuehrung" vorfuehrung={{ schicken }} onAngenommen={(j) => { setFertig(j); setStation("eingang"); }} onNeuLaden={() => void pruefungOeffnen()} />
      )}
      {station === "eingang" && fertig?.phasenEingang && (
        <><PruefEingang f={fertig} schicken={schicken} />
          <div className="vf-regie-fuss"><p>Jetzt ruft FIAON an. Danach genügt ein Klick:</p><button type="button" className="vf-knopf" onClick={() => void zurAnnahme()}>Weiter zur Annahme</button></div></>
      )}

      {station === "annahme" && annahme && (
        <main className="vf-buehne breit">
          {!angenommen ? (
            <section className="ph-seite vf-innen"><div className="ph-karte"><p className="ph-auge">Das sieht FIAON<span className="ph-vorgang">Vorgang {fertig?.ref}</span></p>
              <h1 className="ph-titel klein">{annahme.name} hat die Prüfung gestartet.</h1>
              <dl className="ph-uebersicht"><div><dt>Gesellschaft</dt><dd>{annahme.gesellschaft}</dd></div><div><dt>Kapital</dt><dd>{annahme.kapital}, {annahme.jahre} Jahre</dd></div>
                {(annahme.angaben as string[]).map((a) => { const i = a.indexOf(":"); return <div key={a}><dt>{i > 0 ? a.slice(0, i) : "Angabe"}</dt><dd>{i > 0 ? a.slice(i + 1).trim() : a}</dd></div>; })}
                <div><dt>Mit der Annahme</dt><dd>{annahme.heute}</dd></div><div><dt>Honorar später</dt><dd>{annahme.honorar}</dd></div></dl>
              <button type="button" className="ph-knopf gross" onClick={() => { setAngenommen(true); window.scrollTo({ top: 0 }); }}>Auftrag annehmen</button></div></section>
          ) : (
            <><div className="vf-geschafft"><span className="ph-siegel" aria-hidden="true"><Haken groesse={34} /></span><h1>Vertrag geschlossen</h1><p>Die Rechnung über {annahme.heute} ist beim Kunden, ohne zweite Unterschrift. Diese E-Mail bekommt er sofort:</p></div>
              <div className="vf-post"><div className="vf-post-kopf"><span className="vf-zeichen" aria-hidden="true">FG</span><p><b>FIAON Global</b><span>{annahme.betreff}</span></p></div>{mailRahmen(annahme.html, annahme.betreff)}</div>
              <button type="button" className="vf-knopf vf-nochmal" onClick={neu}>Noch einmal von vorn</button></>
          )}
        </main>
      )}
    </div>
  );
}
