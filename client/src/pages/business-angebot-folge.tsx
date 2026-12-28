// ═══════════════════════════════════════════════════════════════════════════
// /business/angebot/:token — DER FOLGEVERTRAG FÜR EINE NEUE GESELLSCHAFT, Register E-646
//
// Verzweigung: business-angebot.tsx lädt die Kundensicht wie immer; ist sie art === "folge" UND status === "offen",
// zeigt sie diese Seite (lazy, eigener Chunk). Nach der Unterschrift die ruhige Ansicht FolgeFertigAnsicht (unten).
//
// Wenig Text, geführt: Begrüßung · die neue Gesellschaft mit Namenswahl · So geht es weiter · Ihre Investition: 0 € ·
// ein ruhiger Satz zur bisherigen Gesellschaft · Vertrag · Unterschrift. Die Namen stehen EINMAL zum Ändern (oben);
// vor der Unterschrift stehen sie zum Prüfen, mit einem Weg zurück.
//
// Das Kästchen zu Ziffer 6 (die Garantie aus dem bisherigen Vertrag entfällt) ist ein EIGENES, nie vorangekreuztes
// Pflichtfeld direkt bei der Unterschrift; der Server prüft es noch einmal (folgeAnnehmen). Nicht zusammenlegen, nicht kürzen.
// Alle Inhalte kommen aus FolgeKundenSicht (shared/fiaon-global-angebot-folge.ts); hart im Client stehen nur
// Bedienbeschriftungen. Bausteine der Firmenseite (gaf-), Eigenes im Glasblau mit gfo-.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from "react";
import { ANGEBOT_AUFRUF_HINWEIS } from "@shared/fiaon-global-angebot";
import { FOLGE_ANNAHME, llcVollname, llcNameFehler, type FolgeAnnahmeEingabe, type FolgeFertig, type FolgeKundenSicht, type FolgeLlcWahl } from "@shared/fiaon-global-angebot-folge";
import VertragsLeser from "@/components/angebot-firma/VertragsLeser";
import UnterschriftFeld, { type UnterschriftStand } from "@/components/angebot-firma/UnterschriftFeld";
import { Auf, MarkeGlobal, Zeichen, ruhig, tagDe } from "@/components/angebot-firma/gemeinsam";
import "@/styles/global-angebot-firma.css";
import "@/styles/global-angebot-folge.css";

const WORTE = {
  seitenTitel: "Ihre neue US-Gesellschaft · FIAON Global",
  seitenTitelFertig: "Vielen Dank · FIAON Global",
  gueltig: "gültig bis",
  vorschau: "Vorschau der Leitung.", vorschauSatz: "Unterschreiben kann nur der Kunde. Aus dem Chefbüro heraus ist der Knopf gesperrt.", fehlt: "Für die Unterschrift fehlt noch:",
  impressum: "Impressum", datenschutz: "Datenschutzerklärung",
  weiterVertrag: "Weiter zum Vertrag",
  leserKnopf: "Weiter zur Unterschrift", leserSatz: "Gelesen? Dann geht es unten mit der Unterschrift weiter.",
  namenTitel: "Ihre neue Gesellschaft", namenAendern: "Namen ändern", ersatz: "Falls vergeben:",
  fehltTitel: "Bitte noch ergänzen:", sendet: "Wird gespeichert …", neuLaden: "Seite neu laden",
  allgemein: "Ihr Vertrag ließ sich gerade nicht speichern. Bitte versuchen Sie es noch einmal.",
  netz: "Keine Verbindung. Ihre Unterschrift ist noch nicht angekommen, bitte versuchen Sie es noch einmal.",
  vorschauKnopf: "Vorschau der Leitung: Unterschreiben kann nur der Kunde.",
  zumKundenbereich: "Zum Kundenbereich", vertragLaden: "Vertrag als PDF",
};

/** Seitenkopf, noindex, Dokument scrollt (wie die Firmenseite). */
function useSeitenRahmen(titel: string) {
  useEffect(() => {
    const vorher = document.title;
    document.title = titel;
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const neu = !robots;
    if (!robots) { robots = document.createElement("meta"); robots.name = "robots"; document.head.appendChild(robots); }
    const robotsVorher = robots.content;
    robots.content = "noindex, nofollow";
    document.documentElement.classList.add("fg-dokument", "gaf-seite");
    window.scrollTo(0, 0);
    return () => {
      document.title = vorher;
      if (neu) robots!.remove(); else robots!.content = robotsVorher;
      document.documentElement.classList.remove("fg-dokument", "gaf-seite");
    };
  }, [titel]);
}

const springen = (id: string, block: ScrollLogicalPosition = "center") => {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ block, behavior: ruhig() ? "auto" : "smooth" });
  const feld = el.querySelector<HTMLElement>("input, canvas, button") ?? el;
  window.setTimeout(() => feld.focus({ preventScroll: true }), ruhig() ? 0 : 350);
};

function Kopf({ auge, titel, sub }: { auge?: string; titel: string; sub?: string }) {
  return (
    <Auf className="gfo-kopf">
      {auge && <p className="gfo-auge">{auge}</p>}
      <h2 className="gaf-h2">{titel}</h2>
      {sub && <p className="gaf-sub">{sub}</p>}
    </Auf>
  );
}

function Leiste({ rechts }: { rechts: string }) {
  return (
    <header className="gaf-leiste-oben">
      <div className="gaf-rahmen gaf-leiste-oben-innen">
        <MarkeGlobal hoehe={17} className="gaf-marke" />
        <span className="gaf-leiste-ref">{rechts}</span>
      </div>
    </header>
  );
}

const FELDER = ["wunsch", "alternative1", "alternative2"] as const;
type Feld = (typeof FELDER)[number];

export default function BusinessAngebotFolge({ sicht, token, onAngenommen, onNeuLaden }: {
  sicht: FolgeKundenSicht; token: string; onAngenommen: (antwort: unknown) => void; onNeuLaden: () => void;
}) {
  const [ohneBild, setOhneBild] = useState<Record<string, boolean>>({});
  const [wahl, setWahl] = useState<FolgeLlcWahl>({ ...sicht.namen });
  const [garantie, setGarantie] = useState(false);
  const [gelesen, setGelesen] = useState(false);
  const [sofort, setSofort] = useState(false);
  const [sig, setSig] = useState<UnterschriftStand>({ da: false, eingabe: null });
  const [falle, setFalle] = useState("");
  const [zeigeFehlt, setZeigeFehlt] = useState(false);
  const [sendet, setSendet] = useState(false);
  const [fehler, setFehler] = useState("");
  const [serverFeld, setServerFeld] = useState<{ feld: Feld; text: string } | null>(null);
  const [geaendert, setGeaendert] = useState(false);
  useSeitenRahmen(WORTE.seitenTitel);

  const S = sicht.seite, A = sicht.annahme, U = sicht.uebersicht, T = S.llc;
  const betreff = encodeURIComponent(`Meine neue Gesellschaft (${sicht.ref})`);
  const gesperrt = !sicht.annahmeBereit || !!sicht.vorschauLeitung;

  // ── Namen: Fehler sofort beim Tippen, „Pflicht“ erst nach dem ersten Klick auf „Unterschreiben“ ──
  const nameFehler: Partial<Record<Feld, string>> = {};
  FELDER.forEach((k) => {
    const f = llcNameFehler(wahl[k], k === "wunsch");
    if (f && (wahl[k].trim() || zeigeFehlt)) nameFehler[k] = f;
  });
  const voll = FELDER.map((k) => llcVollname(wahl[k]));
  if (voll[1] && voll[1] === voll[0]) nameFehler.alternative1 = T.doppelt;
  if (voll[2] && (voll[2] === voll[0] || voll[2] === voll[1])) nameFehler.alternative2 = T.doppelt;
  if (serverFeld && !nameFehler[serverFeld.feld]) nameFehler[serverFeld.feld] = serverFeld.text;
  const setze = (w: FolgeLlcWahl) => { setWahl(w); setServerFeld(null); };
  const alsErste = (k: Feld) => setze({ ...wahl, wunsch: wahl[k], [k]: wahl.wunsch });

  const namenFehler = llcNameFehler(wahl.wunsch, true) ?? nameFehler.wunsch ?? nameFehler.alternative1 ?? nameFehler.alternative2 ?? null;
  const fehlt: { id: string; text: string }[] = [];
  if (namenFehler) fehlt.push({ id: "gfo-namen", text: namenFehler });
  if (!garantie) fehlt.push({ id: "gfo-garantie", text: FOLGE_ANNAHME.fehltGarantie });
  if (!gelesen) fehlt.push({ id: "gfo-gelesen", text: FOLGE_ANNAHME.fehltGelesen });
  if (!sig.da || !sig.eingabe) fehlt.push({ id: "gaf-unterschrift", text: A.unterschrift.fehlt });
  const zeig = (id: string) => zeigeFehlt && fehlt.some((f) => f.id === id);

  const absenden = async () => {
    if (sendet || gesperrt) return;
    if (fehlt.length) { setZeigeFehlt(true); setFehler(""); springen(fehlt[0].id); return; }
    setSendet(true); setFehler(""); setGeaendert(false); setServerFeld(null);
    const eingabe: FolgeAnnahmeEingabe & { falle: string } = {
      textHash: sicht.textHash, llc: wahl, garantieEntfaellt: true, gelesen: true, sofortBeginn: sofort, unterschrift: sig.eingabe!, falle,
    };
    try {
      const r = await fetch(`/api/fiaon/global/angebot/${encodeURIComponent(token)}/annehmen`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(eingabe),
      });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.ok) { onAngenommen(j); return; }
      if (r.status === 409 || j?.code === "GEAENDERT") { setGeaendert(true); setFehler(j?.error || FOLGE_ANNAHME.neuLaden); return; }
      setFehler(j?.error || WORTE.allgemein);
      if (j?.code === "LLC" && FELDER.includes(j?.feld)) { setServerFeld({ feld: j.feld, text: j.error }); springen("gfo-namen"); }
      if (j?.code === "GARANTIE") { setGarantie(false); setZeigeFehlt(true); springen("gfo-garantie"); }
      if (j?.code === "UNTERSCHRIFT") { setZeigeFehlt(true); springen("gaf-unterschrift"); }
    } catch {
      setFehler(WORTE.netz);
    } finally { setSendet(false); }
  };

  const feld = (k: Feld, label: string) => (
    <div className={`gfo-name${k === "wunsch" ? " erste" : ""}${nameFehler[k] ? " fehlt" : ""}`} key={k}>
      <div className="gfo-name-kopf">
        <label htmlFor={`gfo-${k}`}>{label}</label>
        {k !== "wunsch" && wahl[k].trim() && <button type="button" className="gfo-tausch" onClick={() => alsErste(k)}>{T.tauschen}</button>}
      </div>
      <div className="gfo-name-eingabe">
        <input id={`gfo-${k}`} type="text" value={wahl[k]} placeholder={k === "wunsch" ? T.wunschPlatz : ""} maxLength={90} autoComplete="off" spellCheck={false}
          aria-invalid={!!nameFehler[k] || undefined} aria-describedby={nameFehler[k] ? `gfo-${k}-f` : undefined}
          onChange={(e) => setze({ ...wahl, [k]: e.target.value })} />
        <span aria-hidden="true">LLC</span>
      </div>
      {nameFehler[k] && <p className="gfo-name-fehler" id={`gfo-${k}-f`}>{nameFehler[k]}</p>}
    </div>
  );

  return (
    <div className="gaf gfo" data-fiaon="angebot-folge">
      <Leiste rechts={`${WORTE.gueltig} ${tagDe(sicht.gueltigBis)}`} />
      {sicht.vorschauLeitung && (
        <div className="gaf-rahmen"><p className="gaf-vorschau" role="note"><b>{WORTE.vorschau}</b> {WORTE.vorschauSatz}{sicht.fehlt && sicht.fehlt.length > 0 && <> {WORTE.fehlt} {sicht.fehlt.join(" · ")}.</>}</p></div>
      )}

      {/* 1 — Begrüßung und die neue Gesellschaft mit Namenswahl */}
      <section className="gfo-hero" aria-label={S.hero.titel}>
        <span className="gfo-licht" aria-hidden="true" />
        <div className="gaf-rahmen gfo-hero-raster">
          <div className="gfo-hero-text">
            <p className="gfo-auge">{S.hero.auge}</p>
            <h1 className="gaf-h1">{S.hero.titel.split(/(\S+-\S+)/).map((t, i) => (i % 2 ? <span key={i} className="gfo-fest">{t}</span> : t))}</h1>
            <p className="gfo-lead">{S.hero.lead}</p>
            <ul className="gfo-punkte">{S.hero.punkte.map((x) => <li key={x}><Zeichen art="haken" groesse={13} /><span>{x}</span></li>)}</ul>
          </div>
          <div className="gfo-karte" id="gfo-namen">
            <p className="gfo-auge">{T.auge}</p>
            <h2 className="gfo-karte-titel">{T.titel}</h2>
            <p className="gfo-karte-sub">{T.sub}</p>
            <div className="gfo-urkunde" aria-live="polite">
              <div className="gfo-urkunde-kopf"><span>{T.unterlage}</span><span>{S.hero.staat}</span></div>
              <p className={`gfo-urkunde-name${voll[0] ? "" : " leer"}`}>{voll[0] || T.vorschauLeer}</p>
              <p className="gfo-urkunde-fuss">{T.vorschauFuss}</p>
            </div>
            {feld("wunsch", T.wunsch)}
            <p className="gfo-ersatz"><b>{T.alternativen}</b> {T.alternativenSub}</p>
            <div className="gfo-namen-zwei">{feld("alternative1", T.alternative1)}{feld("alternative2", T.alternative2)}</div>
            <button type="button" className="gfo-weiter" onClick={() => springen("vertrag", "start")}><span>{WORTE.weiterVertrag}</span><Zeichen art="pfeil" groesse={16} /></button>
          </div>
        </div>
      </section>

      <main className="gfo-inhalt">
        {/* 2 — So geht es weiter */}
        <section className="gfo-abschnitt" id="weg" aria-label={S.weg.auge}>
          <div className="gaf-rahmen">
            <Kopf auge={S.weg.auge} titel={S.weg.titel} />
            <ol className="gfo-weg">
              {S.weg.liste.map((p, i) => (
                <Auf als="li" key={p.nr} verz={i * 80} className="gfo-schritt">
                  <span className="gfo-schritt-nr" aria-hidden="true">{p.nr}</span>
                  <p className="gfo-schritt-dauer">{p.dauer}</p>
                  <h3>{p.titel}</h3>
                  <p>{p.text}</p>
                </Auf>
              ))}
            </ol>
          </div>
        </section>

        {/* 3 — Ihre Investition und der ruhige Satz zur bisherigen Gesellschaft */}
        <section className="gfo-abschnitt" id="investition" aria-label={S.investition.auge}>
          <div className="gaf-rahmen">
            <Auf className="gfo-investition">
              <div>
                <p className="gfo-auge">{S.investition.auge}</p>
                <p className="gfo-betrag">{S.investition.betrag}</p>
              </div>
              <div className="gfo-investition-text">
                <h2>{S.investition.titel}</h2>
                {S.investition.saetze.map((x) => <p key={x}>{x}</p>)}
              </div>
            </Auf>
            <Auf className="gfo-bisher"><b>{S.bisherige.titel}</b><p>{S.bisherige.satz}</p></Auf>
          </div>
        </section>

        {/* 4 — Der Vertrag */}
        <section className="gfo-abschnitt" id="vertrag" aria-label={S.vertrag.titel}>
          <div className="gaf-rahmen">
            <Kopf titel={S.vertrag.titel} sub={S.vertrag.sub} />
            <VertragsLeser v={S.vertrag} html={sicht.html} annehmen={{ knopf: WORTE.leserKnopf, satz: WORTE.leserSatz, onAnnehmen: () => springen("annahme", "start") }}
              pdfs={[{ titel: S.pdfNeu, href: sicht.vertragPdf }, ...(sicht.bisherigerVertragPdf ? [{ titel: S.pdfBisher, href: sicht.bisherigerVertragPdf }] : [])]} />
          </div>
        </section>

        {/* 5 — Die Unterschrift */}
        <section className="gfo-abschnitt" id="annahme" aria-label={A.titel}>
          <div className="gaf-rahmen gaf-rahmen-schmal">
            <Kopf titel={A.titel} sub={A.sub} />
            <div className="gaf-annahme" data-fiaon="folge-annahme">
              <div className={`gaf-annahme-feld gfo-gewaehlt${zeig("gfo-namen") ? " fehlt" : ""}`}>
                <div>
                  <p className="gfo-gewaehlt-auge">{WORTE.namenTitel}</p>
                  <p className="gfo-gewaehlt-name">{voll[0] || T.vorschauLeer}</p>
                  {(voll[1] || voll[2]) && <p className="gfo-gewaehlt-ersatz">{WORTE.ersatz} {[voll[1], voll[2]].filter(Boolean).join(" · ")}</p>}
                </div>
                <button type="button" className="gfo-aendern" onClick={() => springen("gfo-namen")}>{WORTE.namenAendern}</button>
              </div>

              <div className="gaf-uebersicht">
                <h3 className="gaf-h3">{U.titel}</h3>
                <dl>{U.zeilen.map((z) => <div key={z.label}><dt>{z.label}</dt><dd>{z.wert}</dd></div>)}</dl>
              </div>

              {/* Ein eigenes, nie vorangekreuztes Pflichtfeld: der Verzicht auf die Garantie des bisherigen Vertrags (Ziffer 6). */}
              <div className={`gaf-annahme-feld gaf-haken gfo-garantie${zeig("gfo-garantie") ? " fehlt" : ""}`} id="gfo-garantie" role="group" aria-labelledby="gfo-garantie-titel">
                <h3 className="gaf-h3" id="gfo-garantie-titel">{A.garantieTitel}</h3>
                <label className={`gaf-haken-zeile${garantie ? " an" : ""}`}>
                  <input type="checkbox" checked={garantie} onChange={(e) => setGarantie(e.target.checked)} required aria-invalid={(zeig("gfo-garantie") && !garantie) || undefined} data-fiaon="folge-garantie" />
                  <span className="gaf-haken-kasten" aria-hidden="true"><Zeichen art="haken" groesse={14} /></span>
                  <span>{A.garantie}</span>
                </label>
              </div>

              <div className={`gaf-annahme-feld gaf-haken${zeig("gfo-gelesen") ? " fehlt" : ""}`} id="gfo-gelesen" role="group">
                <label className={`gaf-haken-zeile${gelesen ? " an" : ""}`}>
                  <input type="checkbox" checked={gelesen} onChange={(e) => setGelesen(e.target.checked)} required aria-invalid={(zeig("gfo-gelesen") && !gelesen) || undefined} data-fiaon="folge-gelesen" />
                  <span className="gaf-haken-kasten" aria-hidden="true"><Zeichen art="haken" groesse={14} /></span>
                  <span>{A.gelesen}</span>
                </label>
                <label className={`gaf-haken-zeile${sofort ? " an" : ""}`}>
                  <input type="checkbox" checked={sofort} onChange={(e) => setSofort(e.target.checked)} data-fiaon="folge-sofort" />
                  <span className="gaf-haken-kasten" aria-hidden="true"><Zeichen art="haken" groesse={14} /></span>
                  <span>{A.sofortBeginn}<small className="gfo-unter">{A.sofortBeginnUnter}</small></span>
                </label>
              </div>

              <UnterschriftFeld t={A.unterschrift} fehlt={zeig("gaf-unterschrift")} gesperrt={gesperrt} onAenderung={setSig} />

              <input className="gaf-falle" tabIndex={-1} autoComplete="off" aria-hidden="true" value={falle} onChange={(e) => setFalle(e.target.value)} name="firma_webseite" />
              {fehler && (
                <div className="gaf-fehler" role="alert">
                  <p>{fehler}</p>
                  {geaendert && <button type="button" className="gaf-knopf-leise" onClick={onNeuLaden}>{WORTE.neuLaden}</button>}
                </div>
              )}
              {!gesperrt ? (
                <div className="gaf-knopf-block">
                  <button type="button" className="gaf-knopf-annehmen" onClick={absenden} disabled={sendet} data-fiaon="folge-unterschreiben">
                    <span>{sendet ? WORTE.sendet : A.knopf}</span>{!sendet && <Zeichen art="pfeil" groesse={18} />}
                  </button>
                  {zeigeFehlt && fehlt.length > 0 && (
                    <div className="gaf-fehlt" role="alert">
                      <b>{WORTE.fehltTitel}</b>
                      <ul>{fehlt.map((f) => <li key={f.id}><a href={`#${f.id}`} onClick={(e) => { e.preventDefault(); springen(f.id); }}>{f.text}</a></li>)}</ul>
                    </div>
                  )}
                  <p className="gaf-unterknopf">{A.unterKnopf}</p>
                </div>
              ) : (
                <div className="gaf-knopf-block">
                  <button type="button" className="gaf-knopf-annehmen" disabled aria-describedby="gfo-gesperrt">{A.knopf}</button>
                  <p className="gaf-gesperrt" id="gfo-gesperrt">{sicht.vorschauLeitung ? WORTE.vorschauKnopf : (sicht.gesperrtGrund || A.gesperrt)}</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 6 — Ansprechpartner */}
        <section className="gfo-abschnitt" id="ansprechpartner" aria-label={S.ansprechpartner.titel}>
          <div className="gaf-rahmen gaf-rahmen-schmal">
            <Auf><p className="gfo-fragen">{S.ansprechpartner.titel}</p></Auf>
            <ul className="gfo-personen">
              {sicht.ansprechpartner.map((p, i) => (
                <Auf als="li" key={p.kuerzel} verz={i * 90} className="gfo-person">
                  {ohneBild[p.kuerzel]
                    ? <span className="gfo-person-mono" aria-hidden="true">{p.name.split(/\s+/).map((t) => t[0]).join("").slice(0, 2)}</span>
                    : <img src={p.portrait} alt="" width={72} height={72} loading="lazy" decoding="async" onError={() => setOhneBild((o) => ({ ...o, [p.kuerzel]: true }))} />}
                  <span className="gfo-person-text">
                    <b>{p.name}</b><span>{p.rolle}</span>
                    <a href={`mailto:${p.email}?subject=${betreff}`}>{p.email}</a>
                    <a href={`tel:${p.telefon.replace(/\s/g, "")}`}>{p.telefon}</a>
                  </span>
                </Auf>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="gaf-fuss">
        <div className="gaf-rahmen">
          <MarkeGlobal hoehe={16} className="gaf-marke" />
          <ul className="gaf-pflicht">{S.pflicht.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="gaf-aufruf-hinweis">{ANGEBOT_AUFRUF_HINWEIS}</p>
          <p className="gaf-fuss-links"><a href="/impressum">{WORTE.impressum}</a> · <a href="/datenschutz">{WORTE.datenschutz}</a></p>
          <p className="gaf-fuss-ref">{sicht.ref} · {sicht.fassung}</p>
        </div>
      </footer>
    </div>
  );
}

/** Nach der Unterschrift — auch, wenn der Link später noch einmal geöffnet wird. */
export function FolgeFertigAnsicht({ f }: { f: FolgeFertig }) {
  useSeitenRahmen(WORTE.seitenTitelFertig);
  return (
    <div className="gaf gfo gfo-fertig" data-fiaon="folge-fertig">
      <Leiste rechts={f.ref} />
      <section className="gfo-hero">
        <span className="gfo-licht" aria-hidden="true" />
        <div className="gaf-rahmen gaf-rahmen-schmal">
          <div className="gfo-fertig-blatt">
            <span className="gfo-fertig-zeichen" aria-hidden="true"><Zeichen art="haken" groesse={26} /></span>
            <h1 className="gaf-h1">{f.fertigTitel}</h1>
            <p className="gfo-fertig-name">{f.llc}</p>
            <p className="gfo-lead">{f.fertigText}</p>
            <p className="gfo-fertig-zahlung">{f.fertigZahlung}</p>
            <div className="gfo-fertig-knoepfe">
              {f.meinAuftrag && <a className="gfo-weiter" href={f.meinAuftrag}><span>{WORTE.zumKundenbereich}</span><Zeichen art="pfeil" groesse={16} /></a>}
              <a className="gfo-aendern" href={f.vertragUrl} target="_blank" rel="noopener">{WORTE.vertragLaden}</a>
            </div>
            <p className="gaf-fein">{f.fertigFuss}</p>
          </div>
        </div>
      </section>
      <footer className="gaf-fuss">
        <div className="gaf-rahmen">
          <p className="gaf-fuss-links"><a href="/impressum">{WORTE.impressum}</a> · <a href="/datenschutz">{WORTE.datenschutz}</a></p>
        </div>
      </footer>
    </div>
  );
}
