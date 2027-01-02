// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — „IHR PRÜFUNGSRAUM“: DIE NEUE SEITE FÜR LEADS, DIE IHRE PRÜFUNG SELBST STARTEN (Register E-599, 18.12.2026)
//
// Justin 18.12.2026: „das muss aber alles eine neue Seite werden … VIEL exklusiver, VIEL hochwertiger — auch die Prüfungsseite muss
// den Zinssatz, Laufzeit und all das genau aufzeigen, erklären — gute Animationen.“
//
// Der Lead kommt aus der Prüf-Mail (server/lib/fiaon-lead-selbst-pruefung.ts) hierher: /business/pruefung/<token> — derselbe Token
// wie jede Kapital-Seite der Fassung C. Diese Seite ERKLÄRT und lässt wählen (Rahmen wird gespeichert, Laufzeit wird mitgegeben);
// Angaben, Name der Gesellschaft, Unterschrift und „Prüfung starten“ bleiben auf der Vertragsseite (/business/angebot/<token>), ein
// Klick weiter — der Vertrag, seine Pflichtübersicht über dem Knopf und jede Rechtsstelle bleiben dort unverändert.
//
// EINE QUELLE: Alle Zahlen rechnet dieselbe Funktion wie der Vertrag (kapitalCPlan, kapitalCRahmenEuroCents,
// kapitalCStaffelHonorarCents); alle erklärenden Sätze kommen aus der Kundensicht des Servers (sicht.seite.*, sicht.uebersicht) —
// diese Datei setzt nur Überschriften und die Bühne. Ist der Auftrag schon eingereicht oder angenommen, geht es sofort zur
// Vertragsseite (dort das Prüf-Erlebnis E-597).
//
// E-660 (Justin 29.12.2026): mit seite.dueDiligence die Fassung „Prüfung starten, unterschreiben, dann Due Diligence“ — die bestehende
// Gesellschaft des Kunden, die vereinbarten Bedingungen zuerst, die Investition leise und vollständig (Texte: KAPITAL_C_DUE_DILIGENCE).
//
// Gestaltung (Justins Regeln): hell, Glasblau (#288DFA/#1D4ED8), Navy-Text, Inter dünn; erst die Bühne, dann atmen; Inhalte
// gleiten einmal herein (30 px, 0,9 s, je Block 0,12 s später); prefers-reduced-motion = alles sofort da. Kein Gold.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "wouter";
import { navigate } from "wouter/use-browser-location";
import { seitenWechsel } from "@/lib/seiten-wechsel";
import { ANGEBOT_AUFRUF_HINWEIS } from "@shared/fiaon-global-angebot";
// E-594/E-585: telefonisch über die Hotline (nie die alten +41-Handynummern der Ansprechpartner).
import { hotlineFuer } from "@shared/fiaon-firma";
import {
  kapitalCPlan, kapitalCLaufzeiten, kapitalCRahmenEuroCents, kapitalCStaffelHonorarCents, kapitalCRahmenGueltig,
  kapitalCEur, kapitalCEurCent, kapitalCUsd, kapitalCProzent, KAPITAL_C_ERGEBNIS_ZEIT, KAPITAL_C_DUE_DILIGENCE, KAPITAL_C_LAUFZEIT_LABEL, kapitalCLaufzeitZeile,
  type KapitalCKundenSicht, type KapitalCPlan,
} from "@shared/fiaon-global-angebot-kapital-c";
import { useAngebotLesen } from "@/lib/angebot-lesen";
import { useWegKleid } from "@/lib/weg-kleid";
import "@/styles/business-pruefung.css";

type Sicht = KapitalCKundenSicht;
const ruhig = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Eine Zahl, die weich auf ihren neuen Wert läuft (einmal 0,9 s; ruhig = sofort). */
function useLaufZahl(ziel: number, dauer = 900): number {
  const [wert, setWert] = useState(ziel);
  const von = useRef(ziel);
  useEffect(() => {
    if (ruhig()) { setWert(ziel); von.current = ziel; return; }
    const start = performance.now(); const a = von.current; let r = 0;
    const schritt = (t: number) => {
      const p = Math.min(1, (t - start) / dauer); const e = 1 - (1 - p) ** 3;
      const v = a + (ziel - a) * e; setWert(v); von.current = v;
      if (p < 1) r = requestAnimationFrame(schritt);
    };
    r = requestAnimationFrame(schritt);
    return () => cancelAnimationFrame(r);
  }, [ziel, dauer]);
  return wert;
}

/** Blöcke gleiten einmal herein, wenn sie ins Bild kommen (nie an die Scrollposition gekoppelt). */
function useHereingleiten(bereit: boolean): void {
  useEffect(() => {
    if (!bereit || typeof IntersectionObserver === "undefined") return;
    const alle = Array.from(document.querySelectorAll<HTMLElement>(".pr-gleit"));
    if (ruhig()) { alle.forEach((el) => el.classList.add("da")); return; }
    const beobachter = new IntersectionObserver((eintraege) => {
      for (const e of eintraege) if (e.isIntersecting) { (e.target as HTMLElement).classList.add("da"); beobachter.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    alle.forEach((el) => beobachter.observe(el));
    return () => beobachter.disconnect();
  }, [bereit]);
}

function tagLang(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return new Intl.DateTimeFormat("de-DE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(d);
}

// ── Die Bühne: ein Lichtbogen von Europa in die USA, der sich einmal zeichnet ──────────────────────────────────────
function Ueberfahrt() {
  return (
    <svg className="pr-bogen" viewBox="0 0 640 220" role="img" aria-label="Von Europa in die USA">
      <defs>
        <linearGradient id="pr-licht" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#288DFA" stopOpacity="0.15" />
          <stop offset="0.5" stopColor="#288DFA" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <path className="pr-bogen-schatten" d="M560 168 C 440 20, 200 20, 80 168" />
      <path className="pr-bogen-linie" d="M560 168 C 440 20, 200 20, 80 168" stroke="url(#pr-licht)" />
      <circle className="pr-bogen-punkt pr-bogen-start" cx="560" cy="168" r="6" />
      <circle className="pr-bogen-punkt pr-bogen-ziel" cx="80" cy="168" r="7" />
      <circle className="pr-bogen-welle" cx="80" cy="168" r="7" />
      <text x="560" y="200" textAnchor="middle" className="pr-bogen-text">Europa</text>
      <text x="80" y="200" textAnchor="middle" className="pr-bogen-text">USA</text>
    </svg>
  );
}

// ── Die Zinstreppe als wachsende Balken (die Tabelle bleibt für Vorleseprogramme) ─────────────────────────────────
function Treppe({ plan, sicht }: { plan: KapitalCPlan; sicht: Sicht }) {
  const t = sicht.seite.rechner;
  const hoechst = Math.max(1, ...plan.treppe.map((s) => s.zinsBp));
  return (
    <div className="pr-treppe">
      <div className="pr-treppe-balken" aria-hidden="true">
        {plan.treppe.map((s, i) => (
          <div key={s.vonMonat} className="pr-stufe" style={{ "--h": `${Math.max(6, (s.zinsBp / hoechst) * 100)}%`, "--i": i } as React.CSSProperties}>
            <span className="pr-stufe-wert">{s.zinsBp === 0 ? "0 %" : kapitalCProzent(s.zinsBp)}</span>
            <span className={`pr-stufe-saeule${s.zinsBp === 0 ? " frei" : ""}${s.ratenfrei ? " ratenfrei" : ""}`} />
            <span className="pr-stufe-monat">{t.monatPraefix} {s.vonMonat}{s.bisMonat > s.vonMonat ? `–${s.bisMonat}` : ""}</span>
          </div>
        ))}
      </div>
      <table className="pr-nur-leser">
        <caption>{t.treppeKnopf}</caption>
        <thead><tr><th scope="col">{t.treppeKopf.zeitraum}</th><th scope="col">{t.treppeKopf.zins}</th><th scope="col">{t.treppeKopf.zinsen}</th><th scope="col">{t.treppeKopf.rest}</th></tr></thead>
        <tbody>{plan.treppe.map((s) => (
          <tr key={s.vonMonat}><td>{t.monatPraefix} {s.vonMonat}{s.bisMonat > s.vonMonat ? `–${s.bisMonat}` : ""}</td>
            <td>{s.ratenfrei ? (s.zinsBp === 0 ? t.ratenfreiZinsfrei : `${t.ratenfrei} · ${kapitalCProzent(s.zinsBp)}`) : s.zinsBp === 0 ? t.zinsfrei : kapitalCProzent(s.zinsBp)}</td>
            <td>{s.zinsenCents ? kapitalCEurCent(s.zinsenCents) : "—"}</td><td>{kapitalCEurCent(s.restschuldCents)}</td></tr>
        ))}</tbody>
      </table>
      <p className="pr-treppe-legende"><span className="pr-punkt frei" /> {t.zinsfrei} <span className="pr-punkt" /> {t.treppeKopf.zins}</p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE SEITE
// ═══════════════════════════════════════════════════════════════════════════
export default function BusinessPruefungPage() {
  const params = useParams<{ token: string }>();
  const token = String(params?.token ?? "");
  const kleid = useWegKleid();
  const [sicht, setSicht] = useState<Sicht | null>(null);
  const [stand, setStand] = useState<"laedt" | "da" | "fehler">("laedt");
  const [fehler, setFehler] = useState("");
  const [usd, setUsd] = useState(0);
  const [jahre, setJahre] = useState(10);
  const [speichern, setSpeichern] = useState<"ruhe" | "sendet" | "gespeichert" | "fehler">("ruhe");
  const [falle, setFalle] = useState("");
  const amServer = useRef(0);
  const ziel = useRef(0);
  const unterwegs = useRef(false);
  useAngebotLesen(token, stand === "da");
  useHereingleiten(stand === "da");

  useEffect(() => {
    document.title = "Ihr Prüfungsraum — FIAON Global";
    const meta = document.querySelector('meta[name="robots"]') ?? Object.assign(document.createElement("meta"), { name: "robots" });
    meta.setAttribute("content", "noindex, nofollow"); if (!meta.parentNode) document.head.appendChild(meta);
  }, []);

  useEffect(() => {
    if (!token) { setStand("fehler"); setFehler("Dieser Link ist unvollständig. Bitte öffnen Sie den Link aus unserer E-Mail."); return; }
    const ab = new AbortController(); const zeit = window.setTimeout(() => ab.abort(), 20_000);
    // E-667: ohne neues Laden der ganzen Seite weiter — kein weißer Schirm zwischen Mail und Prüfung.
    const weiter = () => seitenWechsel("vor", () => navigate(`/business/angebot/${encodeURIComponent(token)}${window.location.search}`, { replace: true }));
    (async () => {
      try {
        const r = await fetch(`/api/fiaon/global/angebot/${encodeURIComponent(token)}`, { signal: ab.signal, credentials: "include" });
        const j = await r.json().catch(() => null);
        if (j?.wiederOeffnen) { weiter(); return; } // E-667: abgelaufen, die andere Seite bietet das Wieder-Öffnen an
        if (!r.ok || !j?.ok) { setStand("fehler"); setFehler(j?.error || "Ihre Prüfungsseite ließ sich gerade nicht laden. Bitte versuchen Sie es gleich noch einmal."); return; }
        // Schon gestartet oder angenommen — dort zeigt die Vertragsseite den Stand der Prüfung (E-597).
        if (j.status !== "offen" || j.art !== "kapital" || !j.konditionen) { weiter(); return; }
        // E-662: Ist die geführte Prüfung an, geht es dort weiter (dieselbe Seite wie hinter /business/angebot, eine Umsetzung).
        if (j.phasen && !j.vorschauLeitung) { weiter(); return; }
        const s = j as Sicht;
        setSicht(s);
        setUsd(s.rahmen?.gewaehltUsd ?? 0); amServer.current = s.rahmen?.gewaehltUsd ?? 0;
        setJahre(s.konditionen.laufzeitVorschlagJahre);
        setStand("da");
      } catch {
        setStand("fehler"); setFehler("Keine Verbindung — bitte prüfen Sie Ihre Internetverbindung und laden Sie die Seite neu.");
      } finally { window.clearTimeout(zeit); }
    })();
    return () => { ab.abort(); window.clearTimeout(zeit); };
  }, [token]);

  // Der Rahmen wird gespeichert wie auf der Vertragsseite (dieselbe Tür) — dort steht er dann schon.
  ziel.current = usd;
  const senden = useCallback(async () => {
    const R = sicht?.rahmen;
    if (!R || unterwegs.current) return;
    const wert = ziel.current;
    if (wert === amServer.current) return;
    unterwegs.current = true; setSpeichern("sendet");
    let gut = false;
    try {
      const r = await fetch(R.speichern, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ usd: wert, falle }) });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.ok) { gut = true; amServer.current = wert; if (j.uebersicht?.zeilen) setSicht((s) => (s ? { ...s, uebersicht: j.uebersicht } : s)); }
    } catch { /* unten */ }
    unterwegs.current = false;
    if (!gut) { setSpeichern("fehler"); return; }
    if (ziel.current !== wert) { void senden(); return; }
    setSpeichern("gespeichert");
  }, [sicht, falle]);
  useEffect(() => {
    if (!sicht?.rahmen || usd === amServer.current) return;
    const z = window.setTimeout(() => { void senden(); }, 450);
    return () => window.clearTimeout(z);
  }, [usd, sicht, senden]);

  const k = sicht?.konditionen;
  const R = sicht?.rahmen ?? null;
  const kurs = k?.kursUsdJeEur ?? 1;
  const plan = useMemo<KapitalCPlan | null>(() => {
    if (!k) return null;
    try { return kapitalCPlan({ ...k, betragCents: R ? kapitalCRahmenEuroCents(usd, kurs) : k.betragCents }, jahre); } catch { return null; }
  }, [k, R, usd, kurs, jahre]);
  const eurCents = R ? kapitalCRahmenEuroCents(usd, kurs) : k?.betragCents ?? 0;
  const honorarCents = R ? kapitalCStaffelHonorarCents(usd, kurs, R.staffel) : 0;
  const laufUsd = useLaufZahl(usd);
  const laufRate = useLaufZahl(plan?.monatsrateCents ?? 0, 700);
  const laufHonorar = useLaufZahl(honorarCents, 700);

  if (!kleid) return null;
  if (stand !== "da" || !sicht || !k || !plan) {
    return (
      <main className="pr-seite pr-warten" aria-busy={stand === "laedt"}>
        <div className="pr-warten-karte">
          <p className="pr-marke">FIAON <i>Global</i></p>
          {stand === "fehler" ? <><h1>Einen Moment, bitte.</h1><p>{fehler}</p></> : <><div className="pr-lader" aria-hidden="true" /><h1>Ihr Prüfungsraum wird geöffnet …</h1></>}
        </div>
      </main>
    );
  }

  const S = sicht.seite; const T = S.rechner; const RT = S.rahmen;
  // „für Herrn Mustermann“ / „für Frau Musterfrau“ — ohne Anrede (Meta-Formular) der volle Name.
  const kk = sicht.kunde;
  const name = kk.anrede === "Herr" && kk.nachname ? `Herrn ${kk.nachname}` : kk.anrede === "Frau" && kk.nachname ? `Frau ${kk.nachname}` : [kk.vorname, kk.nachname].filter(Boolean).join(" ");
  const laufzeiten = kapitalCLaufzeiten(k);
  const weiter = `/business/angebot/${encodeURIComponent(token)}?laufzeit=${jahre}#gkc-angaben`;
  const anteil = R ? ((usd - R.minUsd) / (R.maxUsd - R.minUsd)) * 100 : 0;
  const schieben = (roh: string) => { const n = Math.round(Number(roh)); if (R && kapitalCRahmenGueltig(R, n)) { setUsd(n); if (speichern !== "sendet") setSpeichern("ruhe"); } };
  const person = sicht.ansprechpartner[0] ?? null;
  // E-660 (Justin 29.12.2026): „Due Diligence nach der Unterschrift“ — dieselbe Seite, aber mit der bestehenden Gesellschaft, den
  // vereinbarten Bedingungen zuerst und einer leisen, vollständigen Investition. Ohne den Schalter bleibt jede Zeile wie bisher.
  const D = S.dueDiligence ? KAPITAL_C_DUE_DILIGENCE.raum : null;
  const G = D ? S.bestand ?? null : null;
  const jahrZeile = S.investition.zeilen[2] ?? null;
  // „Auftraggeber … bitte oben eintragen“ gehört auf die Vertragsseite (dort stehen die Felder) — hier nur das Vorhaben. Die Laufzeit-Zeile
  // folgt der Wahl auf dieser Seite, Betrag und Honorar kommen nach dem Speichern des Rahmens frisch vom Server.
  const zeilenKurz = sicht.uebersicht.zeilen.filter((z) => z.label !== "Auftraggeber" && z.label !== "Vertragspartner")
    .map((z) => (z.label === KAPITAL_C_LAUFZEIT_LABEL ? { ...z, wert: kapitalCLaufzeitZeile({ ...k, betragCents: eurCents }, jahre) } : z));
  const zeitleiste = (
    <ol className="pr-zeitleiste pr-gleit" aria-label={S.konditionen.auge}>
      {S.konditionen.schritte.map((x, i) => (
        <li key={x.titel} style={{ "--i": i } as React.CSSProperties}><span className="pr-zeit-wann">{x.wann}</span><span className="pr-zeit-titel">{x.titel}</span><span className="pr-zeit-text">{x.text}</span></li>
      ))}
    </ol>
  );

  return (
    <main className="pr-seite">
      {/* ── 1. DIE BÜHNE ─────────────────────────────────────────────── */}
      <section className="pr-buehne" aria-label="Ihr Prüfungsraum">
        <div className="pr-licht" aria-hidden="true"><span /><span /><span /></div>
        <header className="pr-kopf"><p className="pr-marke">FIAON <i>Global</i></p><p className="pr-pille">Persönlich{name ? ` für ${name}` : ""} · reserviert bis {tagLang(sicht.gueltigBis)}</p></header>
        <div className="pr-buehne-raster">
          <div className="pr-buehne-text">
            <p className="pr-auge pr-auftritt" style={{ "--i": 0 } as React.CSSProperties}>Ihr Prüfungsraum</p>
            <h1 className="pr-titel pr-auftritt" style={{ "--i": 1 } as React.CSSProperties}>{D ? D.titel : "Ihr Vorhaben ist für die Prüfung vorbereitet."}</h1>
            <p className="pr-lead pr-auftritt" style={{ "--i": 2 } as React.CSSProperties}>{D ? D.lead(G ? G.karte.name : null) : "Nach Ihren Angaben. Rahmen, Konditionen und Ablauf stehen hier schwarz auf weiß, Schritt für Schritt erklärt. Vorher zahlen Sie nichts."}</p>
            <ul className="pr-haken pr-auftritt" style={{ "--i": 3 } as React.CSSProperties}>
              <li style={{ "--j": 0 } as React.CSSProperties}><span className="pr-haken-zeichen" aria-hidden="true" />{D && G ? D.hakenUnterlage : "Ihre Angaben sind eingetragen"}</li>
              <li style={{ "--j": 1 } as React.CSSProperties}><span className="pr-haken-zeichen" aria-hidden="true" />{D && R ? D.hakenWahl(kapitalCUsd(R.minUsd), kapitalCUsd(R.maxUsd)) : <>Ihr Wunsch ist vorgemerkt: {kapitalCUsd(R?.gewaehltUsd ?? usd)}</>}</li>
              <li style={{ "--j": 2 } as React.CSSProperties}><span className="pr-haken-zeichen" aria-hidden="true" />{D ? D.hakenZeit : <>Ihr Ergebnis: {KAPITAL_C_ERGEBNIS_ZEIT.split(",")[0]}</>}</li>
            </ul>
            <div className="pr-knoepfe pr-auftritt" style={{ "--i": 4 } as React.CSSProperties}>
              <a className="pr-knopf" href="#rahmen">Mein Vorhaben ansehen</a>
              <a className="pr-knopf-leise" href={weiter}>{D ? D.direkt : "Direkt zur Prüfung"}</a>
            </div>
          </div>
          <div className="pr-buehne-bild pr-auftritt" style={{ "--i": 2 } as React.CSSProperties}><Ueberfahrt /></div>
        </div>
      </section>

      {/* ── E-660: IHRE GESELLSCHAFT BLEIBT ──────────────────────────── */}
      {G && (
        <section className="pr-band pr-band-firma" aria-label={G.auge}>
          <div className="pr-raster">
            <div className="pr-gleit">
              <p className="pr-auge">{G.auge}</p>
              <h2 className="pr-h2">{G.titel}</h2>
              <p className="pr-text">Wir gründen nicht neu. Wir übernehmen sie mit ihrem Namen, ihrer Steuernummer und ihrem Alter.</p>
            </div>
            <div className="pr-glas pr-firma pr-gleit">
              <p className="pr-klein">{G.karte.auge}</p>
              <p className="pr-firma-name">{G.karte.name}</p>
              <p className="pr-klein">{G.karte.zeile} · {G.karte.seitLabel.toLowerCase()} {G.karte.seit}</p>
              {G.gut.length > 0 && <ul className="pr-haken pr-firma-gut">{G.gut.map((x) => <li key={x} className="da"><span className="pr-haken-zeichen" aria-hidden="true" />{x}</li>)}</ul>}
            </div>
          </div>
        </section>
      )}

      {/* ── 2. IHR RAHMEN ────────────────────────────────────────────── */}
      {R && RT && (
        <section className="pr-band" id="rahmen" aria-label="Ihr Kapitalrahmen">
          <div className="pr-raster">
            <div className="pr-gleit">
              <p className="pr-auge">Schritt 1 · {RT.auge}</p>
              <h2 className="pr-h2">{RT.titel}</h2>
              <p className="pr-text">{D ? D.rahmenSub(RT.von, RT.bis) : RT.sub}</p>
            </div>
            <div className="pr-glas pr-gleit">
              <p className="pr-gross" aria-hidden="true">{kapitalCUsd(Math.round(laufUsd / 1000) * 1000)}</p>
              <p className="pr-klein" aria-hidden="true">≈ {kapitalCEur(eurCents)} · {RT.kursZeile}</p>
              <label className="pr-nur-leser" htmlFor="pr-regler">{RT.reglerLabel}</label>
              <input id="pr-regler" className="pr-regler" type="range" min={R.minUsd} max={R.maxUsd} step={R.schrittUsd} value={usd}
                style={{ "--anteil": `${anteil}%` } as React.CSSProperties} aria-valuetext={D ? kapitalCUsd(usd) : `${kapitalCUsd(usd)}, ${RT.honorarLabel} ${kapitalCEur(honorarCents)}`}
                onChange={(e) => schieben(e.target.value)} />
              <p className="pr-enden" aria-hidden="true"><span>{RT.von}</span><span>{RT.bis}</span></p>
              <input className="pr-falle" tabIndex={-1} autoComplete="off" aria-hidden="true" value={falle} onChange={(e) => setFalle(e.target.value)} name="firma_webseite" />
              <p className={`pr-gespeichert ${speichern}`} role="status">
                {speichern === "sendet" && RT.speichert}{speichern === "gespeichert" && RT.gespeichert}
                {speichern === "fehler" && <>{RT.fehler} <button type="button" className="pr-link" onClick={() => { void senden(); }}>{RT.nochmal}</button></>}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ── 3. IHRE KONDITIONEN, ERKLÄRT ─────────────────────────────── */}
      <section className="pr-band pr-band-tief" id="konditionen" aria-label={T.auge}>
        <div className="pr-raster">
          <div className="pr-gleit">
            <p className="pr-auge pr-auge-hell">Schritt 2 · {T.auge}</p>
            <h2 className="pr-h2 pr-hell">{D ? D.laufzeitTitel : T.titel}</h2>
            <p className="pr-text pr-hell-leise">{T.sub}</p>
            <p className="pr-feld-label" id="pr-jahre-label">{T.laufzeitLabel}</p>
            <div className="pr-jahre" role="radiogroup" aria-labelledby="pr-jahre-label">
              {laufzeiten.map((j) => (
                <button key={j} type="button" role="radio" aria-checked={j === jahre} className={`pr-jahr${j === jahre ? " an" : ""}`} onClick={() => setJahre(j)} aria-label={`${j} ${T.jahre}`}>{j}</button>
              ))}
            </div>
            <p className="pr-hell-leise pr-klein">{T.jahre}</p>
          </div>
          <div className="pr-glas pr-glas-tief pr-gleit">
            <p className="pr-auge pr-auge-hell">{T.rateAuge}</p>
            <p className="pr-gross pr-hell" aria-hidden="true">{kapitalCEurCent(Math.round(laufRate))}</p>
            <p className="pr-klein pr-hell-leise">{T.usdPraefix} {kapitalCUsd(plan.usd.monatsrate)} {T.usdImMonat} · {plan.raten} {T.werte.raten} · {T.monatPraefix} {plan.ersteRateMonat}–{plan.letzteRateMonat}</p>
            <p className="pr-nur-leser" aria-live="polite">{T.vorlesen.replace("{jahre}", String(jahre)).replace("{rate}", kapitalCEurCent(plan.monatsrateCents)).replace("{zinsen}", kapitalCEurCent(plan.zinsenCents))}</p>
            <dl className="pr-werte">
              <div><dt>{T.werte.zinsen}</dt><dd>{kapitalCEurCent(plan.zinsenCents)}</dd></div>
              <div><dt>{T.werte.rueckzahlung}</dt><dd>{kapitalCEurCent(plan.rueckzahlungCents)}</dd></div>
              <div><dt>{T.werte.zinsfreiBis}</dt><dd>{T.werte.zinsfreiWert}</dd></div>
            </dl>
          </div>
        </div>
        <div className="pr-raster pr-raster-eins">
          {/* E-660: erst, was vereinbart ist — dann die Zinstreppe. */}
          {D && <div className="pr-vereinbart"><h3 className="pr-h3 pr-hell pr-gleit">{D.vereinbart}</h3>{zeitleiste}</div>}
          <div className="pr-gleit">
            <h3 className="pr-h3 pr-hell">{D ? D.treppe : "So entwickelt sich Ihr Zins"}</h3>
            <Treppe plan={plan} sicht={sicht} />
          </div>
          {!D && zeitleiste}
          <div className="pr-fein pr-hell-leise pr-gleit">
            <p>{T.puenktlich}</p><p>{T.verantwortung}</p><p>{T.waehrung} {T.kursZeile}.</p><p>{T.hinweis}</p>
            {S.konditionen.fein.map((f) => <p key={f}>{f}</p>)}
          </div>
        </div>
      </section>

      {/* ── 4. IHRE INVESTITION ──────────────────────────────────────── */}
      {/* E-660 (Justin: „Preise bewusst klein“): derselbe Inhalt in ruhiger Schrift — jeder Betrag steht da, die ganze Übersicht zum Aufklappen
          (und noch einmal vollständig über dem Knopf der Vertragsseite). */}
      {D && (
        <section className="pr-band" id="investition" aria-label={D.erfolg.auge}>
          <div className="pr-schmal pr-gleit pr-leise-investition">
            <p className="pr-auge">Schritt 3 · {D.erfolg.auge}</p>
            <h2 className="pr-h2">{D.erfolg.titel}</h2>
            <p className="pr-text">{D.erfolg.text}</p>
            <dl className="pr-leise-liste">
              <div><dt>{D.erfolg.start}<small>{D.erfolg.startWann}</small></dt><dd>{S.investition.zeilen[0]?.betrag}</dd></div>
              {honorarCents > 0 && <div><dt>{D.erfolg.honorar}<small>{D.erfolg.honorarWann}</small></dt><dd>{kapitalCEur(honorarCents)}</dd></div>}
              {jahrZeile && <div><dt>{D.erfolg.jahr}<small>{D.erfolg.jahrWann}</small></dt><dd>{jahrZeile.betrag}</dd></div>}
            </dl>
            <p className="pr-klein">{R ? D.erfolg.jahr1(kapitalCEur(R.gruendungCents + honorarCents)) : S.investition.summe} {S.hero.garantie}</p>
            <details className="pr-alles">
              <summary>{D.erfolg.alles}</summary>
              <dl className="pr-liste">{zeilenKurz.map((z, i) => <div key={`${z.label}-${i}`}><dt>{z.label}</dt><dd>{z.wert}</dd></div>)}</dl>
            </details>
          </div>
        </section>
      )}
      {!D && <section className="pr-band" id="investition" aria-label="Ihre Investition">
        <div className="pr-raster">
          <div className="pr-gleit">
            <p className="pr-auge">Schritt 3 · Ihre Investition</p>
            <h2 className="pr-h2">Klar, bevor Sie unterschreiben.</h2>
            <p className="pr-text">Vorher zahlen Sie nichts. Mit unserer Annahme kommt Ihr Vertrag zustande; erst dann wird die erste Rechnung fällig.</p>
            {R && RT && <p className="pr-mittel">{RT.honorarLabel}: <b>{kapitalCEur(Math.round(laufHonorar / 1000) * 1000 || honorarCents)}</b><br /><span className="pr-klein">{RT.honorarZeile}</span></p>}
          </div>
          <div className="pr-glas pr-gleit">
            <p className="pr-auge">{sicht.uebersicht.titel}</p>
            <dl className="pr-liste">
              {zeilenKurz.map((z, i) => (
                <div key={`${z.label}-${i}`} style={{ "--i": i } as React.CSSProperties}><dt>{z.label}</dt><dd>{z.wert}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>}

      {/* ── 5. SO LÄUFT IHRE PRÜFUNG ─────────────────────────────────── */}
      <section className="pr-band pr-band-glas" id="ablauf" aria-label="So läuft Ihre Prüfung">
        <div className="pr-schmal pr-gleit">
          <p className="pr-auge">Nach Ihrem Klick</p>
          <h2 className="pr-h2">So läuft Ihre Prüfung.</h2>
          <ol className="pr-weg">
            {(D ? D.schritte(person ? person.name : null) : [
              ["Sie starten die Prüfung", "Angaben, Name Ihrer Gesellschaft, Unterschrift — etwa zwei Minuten. Vorher zahlen Sie nichts."],
              ["Unsere Compliance prüft", "Persönlich und mit Vorrang. Sollten wir noch Unterlagen benötigen, melden wir uns bei Ihnen."],
              ["Entscheidung der Geschäftsführung", "Ihr Vorhaben wird angenommen oder abgelehnt — wir nehmen jede Prüfung ernst."],
              ["Ihr Ergebnis, persönlich", `${person ? `${person.name} teilt` : "Wir teilen"} Ihnen das Ergebnis persönlich mit — ${KAPITAL_C_ERGEBNIS_ZEIT}.`],
            ]).map(([titel, text], i) => (
              <li key={titel} style={{ "--i": i } as React.CSSProperties}><span className="pr-weg-nr" aria-hidden="true">{i + 1}</span><span><b>{titel}</b><br />{text}</span></li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── 6. IHR TEAM ──────────────────────────────────────────────── */}
      {sicht.ansprechpartner.length > 0 && (
        <section className="pr-band" id="team" aria-label={S.ansprechpartner.titel}>
          <div className="pr-schmal pr-gleit">
            <p className="pr-auge">{S.ansprechpartner.titel}</p>
            <h2 className="pr-h2">Persönlich für Sie da.</h2>
            <div className="pr-personen">
              {sicht.ansprechpartner.map((p) => (
                <figure key={p.kuerzel} className="pr-person">
                  {p.portrait ? <img src={p.portrait} alt={p.alt ?? p.name} loading="lazy" width={96} height={96} /> : <span className="pr-kuerzel" aria-hidden="true">{p.kuerzel}</span>}
                  <figcaption><b>{p.name}</b><span>{p.rolle}</span>{p.kiHinweis && <small className="pr-ki">{p.kiHinweis}</small>}</figcaption>
                </figure>
              ))}
            </div>
            <p className="pr-text pr-hotline">Telefonisch erreichen Sie uns unter <a href={`tel:${hotlineFuer("DE").tel}`}>{hotlineFuer("DE").anzeige}</a> — oder antworten Sie einfach auf unsere E-Mail.</p>
          </div>
        </section>
      )}

      {/* ── 7. DER SCHRITT IN DIE PRÜFUNG ────────────────────────────── */}
      <section className="pr-schluss" aria-label="Prüfung starten">
        <div className="pr-licht" aria-hidden="true"><span /><span /></div>
        <div className="pr-schmal pr-gleit">
          <h2 className="pr-h2 pr-hell">{D ? D.schlussTitel : "Bereit? Dann geben Sie Ihr Vorhaben jetzt in die Prüfung."}</h2>
          <p className="pr-text pr-hell-leise">Ihre Wahl wird übernommen: {kapitalCUsd(usd)} über {jahre} {T.jahre}. {D ? D.schlussText : "Im nächsten Schritt tragen Sie Ihre Angaben ein, wählen den Namen Ihrer Gesellschaft und unterschreiben — dann „Prüfung starten“."}</p>
          <a className="pr-knopf pr-knopf-hell" href={weiter} onClick={() => { if (R && usd !== amServer.current) void senden(); }}>{D ? D.schlussKnopf : "Weiter zur Prüfung"}</a>
          <p className="pr-klein pr-hell-leise">Reserviert bis {tagLang(sicht.gueltigBis)} · Vorher zahlen Sie nichts.</p>
        </div>
      </section>

      <footer className="pr-fuss"><p>{ANGEBOT_AUFRUF_HINWEIS}</p><p>FIAON LTD, London · <a href="/impressum?bereich=business">Impressum</a> · <a href="/datenschutz?bereich=business">Datenschutz</a></p></footer>
    </main>
  );
}
