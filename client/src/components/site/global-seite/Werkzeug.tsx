// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DER BAUSTEIN „WERKZEUG“ IM BROWSER (25.11.2026, E-530)
//
// Generisch für jedes Werkzeug aus shared/fiaon-global-seiten/werkzeuge: Felder je Typ zeichnen, bei jeder Änderung
// mit demselben Modul rechnen, das auch Vorrenderer und Prüfstände nutzen. Beim Laden stehen die Felder auf der
// festen Beispiel-Eingabe (`vorgabe`) — das Ergebnis ist damit genau das, was Suchmaschinen im Vorab-HTML lesen
// (Regel 1). Die Rechnung bleibt im Browser; nichts wird gesendet.
//
// Gestaltung (E-699, 01.01.2027): ein Pult auf einem Blatt, styles/unterseiten-haus.css, Abschnitt „Rechner“. Links stehen die Angaben,
// rechts bleibt die Antwort im Bild, während man links etwas ändert. Tabelle, Termine und Hinweise folgen darunter in ganzer Breite.
// Sind die Termine dieselben wie die Zeilen der Tabelle (Fristen-Planer), stehen sie nur einmal da, mit dem Knopf für den Kalender.
// Nach einer Änderung bewegt sich NUR, was sich geändert hat (Einschätzung, Zeile). Bei „weniger Bewegung“ steht alles still.
// Bedienung: jedes Feld mit <label for>, Gruppen als fieldset/legend, Tastatur überall. Vorleseprogramme hören nach
// einer Änderung (mit kurzer Ruhepause, nicht bei jeder Ziffer) eine einzige Zeile: Einschätzung bzw. erste
// Ergebniszeile — nicht jede Tabellenzelle. Fehler eines Felds sagt role="status" an.
//
// E-530 Korb A2 (A8, 25.11.2026): Der Kasten trägt den festen Anker #werkzeug (englisch #tool) und als letzten Teil den
// Kasten „Dieses Werkzeug zitieren“ — Herausgeber, Name, Stand, Adresse mit Anker, Grundlage und Hinweis aus
// werkzeugZitat (shared/fiaon-global-seiten/werkzeuge/zitieren.ts), wortgleich mit dem Vorab-HTML. „Zitat kopieren“ legt
// die Zeile in die Zwischenablage (geht das nicht, ist sie markiert); darunter der Weg zur Übersicht aller Werkzeuge.
// Die Mandat-Karte der Seite folgt erst danach (eigener Baustein „paket“ hinter dem Werkzeug).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { GlobalBlock } from "@shared/fiaon-global-seiten/typen";
import {
  werkzeug as werkzeugVon, normalisiere, feldSichtbar, zahlText, usdGenau, usdText, eurText, datumText, werkzeugIcs, WERKZEUG_WORTE,
  werkzeugZitat, werkzeugWege, WERKZEUG_ANKER, WERKZEUG_ZITAT_WORTE,
  type Werkzeug as WerkzeugModul, type WerkzeugEingabe, type WerkzeugFeld, type WerkzeugWert,
} from "@shared/fiaon-global-seiten/werkzeuge";
import { GLOBAL_SEITE_WOERTER } from "@/i18n/global-seite";
import { werbeEreignis } from "@/lib/werbung";
import { feinstrich, feinstrichIn } from "@/lib/feinstrich";
import { ruhigGewuenscht } from "@/components/site/global/bewegung";

type Sp = "de" | "en";
type Block = Extract<GlobalBlock, { typ: "werkzeug" }>;
type ZahlFeld = Extract<WerkzeugFeld, { typ: "zahl" }>;

/**
 * Eine getippte Zahl lesen — deutsch „1.234,5“, englisch „1,234.5“; ein einzelnes Trennzeichen ohne Dreiergruppe ist das
 * Komma der anderen Sprache. In Feldern mit Nachkommastellen (`dezimalFeld`) ist eine führende „0.“ oder „0,“ immer das
 * Dezimalzeichen: Ein Nennwert „0.001“ (so steht er in US-Gründungsurkunden) wird auf der deutschen Seite nicht zu 1.
 */
function leseZahl(text: string, sp: Sp, dezimalFeld = false): number | null {
  let s = text.trim().replace(/[\s  '$€]/g, "");
  if (!s) return null;
  const [gruppe, dezimal] = sp === "de" ? [".", ","] : [",", "."];
  if (dezimalFeld && /^-?0[.,]\d+$/.test(s)) s = s.replace(",", ".");
  else {
    if (s.includes(dezimal)) s = s.split(gruppe).join("");
    else if (s.includes(gruppe)) {
      const teile = s.split(gruppe);
      const dreier = teile.slice(1).every((t) => t.length === 3);
      s = dreier ? teile.join("") : teile.length === 2 ? `${teile[0]}${dezimal}${teile[1]}` : s;
    }
    s = s.replace(dezimal, ".");
  }
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
/** Kurze Werte (ein Betrag, ein Datum, „keine Meldung“) stehen als große Zahl, lange als Satz. */
const HAUPTZAHL_LAENGE = 15;
/** Die Antwort des Werkzeugs steht oben (kern.ts, `haupt`); die übrigen Zeilen behalten ihre Reihenfolge. */
function hauptZuerst<Z extends { haupt?: true }>(zeilen: Z[]): Z[] {
  const i = zeilen.findIndex((z) => z.haupt);
  return i > 0 ? [zeilen[i], ...zeilen.slice(0, i), ...zeilen.slice(i + 1)] : zeilen;
}
/** „812.800 $ · 741.403 €“: der erste Betrag groß, der zweite klein daneben — derselbe Text. */
function HauptWert({ wert }: { wert: string }) {
  const teile = wert.split(" · ");
  if (teile.length !== 2 || !teile.every((x) => /\d/.test(x) && x.length <= HAUPTZAHL_LAENGE)) return <b>{wert}</b>;
  return <b>{teile[0]}<small> · {teile[1]}</small></b>;
}
const alsZahl = (wert: string) => wert.split(" · ").every((x) => x.length <= HAUPTZAHL_LAENGE);
const stellen = (f: ZahlFeld) => { const t = String(f.schritt); return t.includes("e-") ? Number(t.split("e-")[1]) : t.includes(".") ? t.split(".")[1].length : 0; };
/** Die Zahl im Feld (ohne Einheit): „10.000.000“ / „0,00001“. */
const zahlImFeld = (f: ZahlFeld, n: number, sp: Sp) => zahlText(n, sp, Math.min(6, stellen(f)));
/** Grenzen als Text, mit Währung. */
const grenzeText = (f: ZahlFeld, n: number, sp: Sp) => (f.waehrung === "USD" ? (n > 0 && n < 1 ? usdGenau(n, sp) : usdText(n, sp)) : f.waehrung === "EUR" ? eurText(n, sp) : zahlImFeld(f, n, sp));

export default function Werkzeug({ b, sp, seite }: { b: Block; sp: Sp; seite: string }) {
  const w = werkzeugVon(b.rechner);
  if (!w || w.entwurf) return null;
  return <WerkzeugFlaeche w={w} b={b} sp={sp} seite={seite} />;
}

function WerkzeugFlaeche({ w, b, sp, seite }: { w: WerkzeugModul; b: Block; sp: Sp; seite: string }) {
  const W = WERKZEUG_WORTE[sp];
  const u = GLOBAL_SEITE_WOERTER[sp].rechnerRahmen;
  const basis = useId().replace(/:/g, "");
  const start = useMemo(() => normalisiere(w, w.vorgabe), [w]);
  const [eingabe, setEingabe] = useState<WerkzeugEingabe>(start);
  /** Was in den Zahlenfeldern steht, solange getippt wird (nur die Felder, die von der Eingabe abweichen). */
  const [roh, setRoh] = useState<Record<string, string>>({});
  const [fehler, setFehler] = useState<Record<string, boolean>>({});
  // Wirft ein Werkzeug bei einer Eingabe (sollte der Prüfstand verhindern), bleibt die Seite stehen: Es gilt das Beispiel.
  const ergebnis = useMemo(() => { try { return feinstrichIn(w.rechne(eingabe, sp)); } catch { return feinstrichIn(w.rechne(start, sp)); } }, [w, eingabe, sp, start]);
  const gemeldet = useRef(false);
  const ergebnisRef = useRef<HTMLDivElement>(null);
  const erstesBild = useRef(true);
  const ersteAnsage = useRef(true);
  const [ansage, setAnsage] = useState("");
  // E-530 Korb A2: Zitier-Kasten (derselbe Text wie im Vorab-HTML).
  const zitat = useMemo(() => werkzeugZitat(b, sp), [b, sp]);
  const ZW = WERKZEUG_ZITAT_WORTE[sp];
  const wege = useMemo(() => werkzeugWege(b.rechner, sp), [b.rechner, sp]);
  const zitatRef = useRef<HTMLSpanElement>(null);
  // „kopiert“ = in der Zwischenablage; „markiert“ = ohne Zwischenablage nur markiert (Ansage: von Hand kopieren).
  const [kopiert, setKopiert] = useState<"" | "kopiert" | "markiert">("");
  useEffect(() => {
    if (!kopiert) return;
    const zeit = window.setTimeout(() => setKopiert(""), kopiert === "markiert" ? 8000 : 2600);
    return () => window.clearTimeout(zeit);
  }, [kopiert]);

  // Eine Zeile für Vorleseprogramme, erst nach einer kurzen Tipp-Pause — nie beim Laden.
  useEffect(() => {
    if (ersteAnsage.current) { ersteAnsage.current = false; return; }
    const satz = ergebnis.ampel ? u.ansage(`${W.einschaetzung} ${W.stufe[ergebnis.ampel.stufe]}`, ergebnis.ampel.text)
      : ergebnis.zeilen?.[0] ? u.ansage(ergebnis.zeilen[0].label, ergebnis.zeilen[0].wert) : "";
    const zeit = window.setTimeout(() => setAnsage(satz), 700);
    return () => window.clearTimeout(zeit);
  }, [ergebnis, u, W]);

  // Nach einer Änderung kommt nur an, was sich geändert hat: die Einschätzung und jede Zeile mit neuem Wert (data-w). So sieht
  // man, worauf eine Angabe wirkt. Nie beim Laden, nie bei „weniger Bewegung“.
  const werteVorher = useRef<Map<string, string>>(new Map());
  useEffect(() => {
    const el = ergebnisRef.current;
    if (!el) return;
    const teile = Array.from(el.querySelectorAll<HTMLElement>("[data-w]"));
    const vorher = werteVorher.current;
    werteVorher.current = new Map(teile.map((x) => [x.dataset.w!, x.textContent ?? ""]));
    if (erstesBild.current) { erstesBild.current = false; return; }
    if (ruhigGewuenscht() || typeof el.animate !== "function") return;
    let i = 0;
    for (const x of teile) {
      if (vorher.get(x.dataset.w!) === (x.textContent ?? "")) continue;
      x.animate([{ opacity: 0, transform: "translate3d(0, 9px, 0)" }, { opacity: 1, transform: "translate3d(0, 0, 0)" }],
        { duration: 460, delay: Math.min(i++, 6) * 36, easing: "cubic-bezier(.16, 1, .3, 1)", fill: "backwards" });
    }
  }, [ergebnis]);

  const setze = (key: string, wert: WerkzeugWert) => {
    setEingabe((alt) => normalisiere(w, { ...alt, [key]: wert }));
    if (!gemeldet.current) { gemeldet.current = true; werbeEreignis("global_werkzeug", { rechner: b.rechner, seite }); }
  };
  const zuruecksetzen = () => { setEingabe(start); setRoh({}); setFehler({}); };

  const ladeKalender = () => {
    if (!ergebnis.termine?.length) return;
    const stempel = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const ics = werkzeugIcs(ergebnis.termine, { rechner: b.rechner, name: b.name, stempel, sp, eingabe });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `fiaon-global-${b.rechner}.ics`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    werbeEreignis("global_werkzeug_kalender", { rechner: b.rechner, seite });
  };

  const kopieren = async () => {
    if (!zitat) return;
    try {
      await navigator.clipboard.writeText(zitat.zitat);
      setKopiert("kopiert");
      werbeEreignis("global_werkzeug_zitat", { rechner: b.rechner, seite });
    } catch {
      // Ohne Zwischenablage (alter Browser, keine Erlaubnis): die Zeile markieren, damit sie sich von Hand kopieren lässt.
      const el = zitatRef.current;
      const auswahl = window.getSelection();
      if (!el || !auswahl) return;
      const bereich = document.createRange();
      bereich.selectNodeContents(el);
      auswahl.removeAllRanges();
      auswahl.addRange(bereich);
      setKopiert("markiert");
    }
  };

  const feld = (f: WerkzeugFeld) => {
    const id = `${basis}-${f.key}`;
    const hilfeId = f.hilfe ? `${id}-hilfe` : undefined;
    const hilfe = f.hilfe ? <p id={hilfeId} className="fd-werkzeug-hilfe">{feinstrich(f.hilfe[sp])}</p> : null;
    switch (f.typ) {
      case "zahl": {
        const wert = Number(eingabe[f.key]);
        const text = roh[f.key] ?? zahlImFeld(f, wert, sp);
        const falsch = !!fehler[f.key];
        const vor = f.waehrung && sp === "en" ? (f.waehrung === "USD" ? "$" : "€") : null;
        const nach = f.waehrung && sp === "de" ? (f.waehrung === "USD" ? "$" : "€") : f.einheit ? f.einheit[sp] : null;
        const bereichId = `${id}-bereich`;
        const fehlerId = `${id}-fehler`;
        return (
          <div key={f.key} className="fd-werkzeug-feld" data-fehler={falsch ? "1" : undefined}>
            <label htmlFor={id}>{f.label[sp]}</label>
            <div className="fd-werkzeug-eingabe">
              {vor && <span className="vor" aria-hidden="true">{vor}</span>}
              <input id={id} type="text" inputMode={f.schritt < 1 ? "decimal" : "numeric"} autoComplete="off" spellCheck={false}
                value={text} aria-invalid={falsch || undefined}
                aria-describedby={[hilfeId, falsch ? fehlerId : bereichId].filter(Boolean).join(" ")}
                onChange={(e) => {
                  const t = e.target.value;
                  setRoh((r) => ({ ...r, [f.key]: t }));
                  const n = leseZahl(t, sp, f.schritt < 1);
                  const gut = n !== null && n >= f.min && n <= f.max;
                  setFehler((x) => ({ ...x, [f.key]: !gut && t.trim() !== "" }));
                  if (gut) setze(f.key, n);
                }}
                onBlur={() => { setRoh((r) => { const { [f.key]: _weg, ...rest } = r; return rest; }); setFehler((x) => ({ ...x, [f.key]: false })); }}
              />
              {nach && <span className="nach" aria-hidden="true">{nach}</span>}
            </div>
            {hilfe}
            {/* Die Fehlerzeile steht immer da (role="status"), damit Vorleseprogramme den Fehler ansagen, sobald er erscheint. */}
            <p id={fehlerId} role="status" className={falsch ? "fd-werkzeug-fehler" : "fd-werkzeug-unsichtbar"}>{falsch ? u.ungueltig(grenzeText(f, f.min, sp), grenzeText(f, f.max, sp)) : ""}</p>
            {!falsch && <p id={bereichId} className="fd-werkzeug-unsichtbar">{u.bereich(grenzeText(f, f.min, sp), grenzeText(f, f.max, sp))}</p>}
          </div>
        );
      }
      case "auswahl":
      case "ja-nein": {
        const optionen = f.typ === "auswahl" ? f.optionen.map((o) => ({ key: o.key, label: o.label[sp], wert: o.key as WerkzeugWert }))
          : [{ key: "ja", label: W.ja, wert: true as WerkzeugWert }, { key: "nein", label: W.nein, wert: false as WerkzeugWert }];
        if (optionen.length > 4) {
          return (
            <div key={f.key} className="fd-werkzeug-feld breit">
              <label htmlFor={id}>{f.label[sp]}</label>
              <select id={id} className="fd-werkzeug-liste" value={String(eingabe[f.key])} aria-describedby={hilfeId} onChange={(e) => setze(f.key, e.target.value)}>
                {optionen.map((o) => <option key={o.key} value={String(o.wert)}>{o.label}</option>)}
              </select>
              {hilfe}
            </div>
          );
        }
        return (
          <fieldset key={f.key} className="fd-werkzeug-feld breit" aria-describedby={hilfeId}>
            <legend>{f.label[sp]}</legend>
            <div className="fd-werkzeug-schalter">
              {optionen.map((o) => {
                const oid = `${id}-${o.key}`;
                return (
                  <span key={o.key}>
                    <input type="radio" id={oid} name={id} checked={eingabe[f.key] === o.wert} onChange={() => setze(f.key, o.wert)} />
                    <label htmlFor={oid}>{o.label}</label>
                  </span>
                );
              })}
            </div>
            {hilfe}
          </fieldset>
        );
      }
      case "datum":
        return (
          <div key={f.key} className="fd-werkzeug-feld">
            <label htmlFor={id}>{f.label[sp]}</label>
            <div className="fd-werkzeug-eingabe">
              <input id={id} type="date" min={f.min} max={f.max} value={String(eingabe[f.key])} aria-describedby={hilfeId}
                onChange={(e) => { if (e.target.value) setze(f.key, e.target.value); }} />
            </div>
            {hilfe}
          </div>
        );
      case "mehrfach": {
        const gewaehlt = Array.isArray(eingabe[f.key]) ? (eingabe[f.key] as string[]) : [];
        return (
          <fieldset key={f.key} className="fd-werkzeug-feld breit" aria-describedby={hilfeId}>
            <legend>{f.label[sp]}</legend>
            <div className="fd-werkzeug-haken">
              {f.optionen.map((o) => {
                const oid = `${id}-${o.key}`;
                const an = gewaehlt.includes(o.key);
                return (
                  <span key={o.key}>
                    <input type="checkbox" id={oid} checked={an} onChange={() => setze(f.key, an ? gewaehlt.filter((k) => k !== o.key) : [...gewaehlt, o.key])} />
                    <label htmlFor={oid}>{o.label[sp]}</label>
                  </span>
                );
              })}
            </div>
            {hilfe}
          </fieldset>
        );
      }
    }
  };

  const r = ergebnis;
  const tabelle = r.tabelle;
  /** Der Fristen-Planer nennt jeden Termin schon als Zeile der Tabelle: dann keine zweite Liste, nur der Kalender. */
  const termineInTabelle = !!tabelle && !!r.termine && tabelle.zeilen.length === r.termine.length && r.termine.every((x, i) => tabelle.zeilen[i][0] === datumText(x.datum, sp));
  return (
    <div className="fd-werkzeug" id={WERKZEUG_ANKER[sp]} style={{ scrollMarginTop: 104 }}>
      <div className="fd-werkzeug-kopf">
        <span className="marke">{u.marke}</span>
        <b>{b.name}</b>
      </div>

      <div className="wz-pult">
      <form className="fd-werkzeug-teil wz-angaben" onSubmit={(e) => e.preventDefault()} aria-labelledby={`${basis}-angaben`}>
        <h3 id={`${basis}-angaben`}>{W.angaben}</h3>
        <div className="fd-werkzeug-felder">{w.felder.filter((f) => feldSichtbar(f, eingabe, w.felder)).map(feld)}</div>
      </form>

      <p className="fd-werkzeug-unsichtbar" aria-live="polite" aria-atomic="true">{ansage}</p>
      <div ref={ergebnisRef} className="fd-werkzeug-teil fd-werkzeug-ergebnis" role="region" aria-labelledby={`${basis}-ergebnis`}>
        <div className="wz-antwort">
        <h3 id={`${basis}-ergebnis`}>{W.ergebnis}</h3>
        {r.ampel && (
          <p className={`fd-werkzeug-ampel ${r.ampel.stufe}`} data-w="ampel">
            <i aria-hidden="true" />
            <span><b>{W.einschaetzung} · {W.stufe[r.ampel.stufe]}</b> {r.ampel.text}</span>
          </p>
        )}
        {r.zeilen?.length ? (
          <dl className="fd-werkzeug-zeilen">
            {hauptZuerst(r.zeilen).map((z, i) => (
              <div key={z.label} className={i === 0 ? (alsZahl(z.wert) ? "haupt zahl" : "haupt") : undefined}>
                <dt>{z.label}</dt><dd data-w={`z-${z.label}`}>{i === 0 ? <HauptWert wert={z.wert} /> : <b>{z.wert}</b>}{z.hinweis && <span>{z.hinweis}</span>}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        </div>
      </div>
      </div>

      {(tabelle || r.hinweise?.length || r.termine?.length) ? (
      <div className="fd-werkzeug-teil wz-einzeln">
        {tabelle && (
          <div className="fd-tabelle neu fd-werkzeug-tabelle" role="group" aria-label={b.name} tabIndex={0}>
            <table>
              <thead><tr>{tabelle.kopf.map((k, i) => <th key={i} scope="col">{k}</th>)}</tr></thead>
              <tbody>
                {tabelle.zeilen.map((z, zi) => (
                  <tr key={zi} className={tabelle.hervor === zi ? "hervor" : undefined}>
                    {z.map((zelle, i) => {
                      const klasse = [tabelle.hervor === zi ? "hervor" : "", i > 0 && zelle.length <= 14 ? "kurz" : ""].filter(Boolean).join(" ");
                      return <td key={i} className={klasse || undefined} data-label={i > 0 && tabelle.kopf[i] ? tabelle.kopf[i] : undefined}>{zelle}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {r.termine?.length ? (
          <div className="fd-werkzeug-termine">
            {!termineInTabelle && <h3>{W.termine}</h3>}
            {!termineInTabelle && (
              <ol>
                {r.termine.map((t) => (
                  <li key={`${t.datum}|${t.titel}`}><time dateTime={t.datum}>{datumText(t.datum, sp)}</time><span>{t.titel}<small>{t.text}</small></span></li>
                ))}
              </ol>
            )}
            <div className="fd-werkzeug-kalender">
              <button type="button" className="fg-knopf hell" onClick={ladeKalender}>{u.kalender}</button>
              <p>{u.kalenderHinweis}</p>
            </div>
          </div>
        ) : null}
        {r.hinweise?.length ? <ul className="fd-werkzeug-hinweise">{r.hinweise.map((h) => <li key={h}>{h}</li>)}</ul> : null}
      </div>
      ) : null}

      {zitat && (
        <div className="fd-werkzeug-teil wz-zitat" role="group" aria-labelledby={`${basis}-zitat`}>
          <h3 id={`${basis}-zitat`}>{zitat.titel}</h3>
          <p className="wz-zeile">
            <span ref={zitatRef}>{zitat.zitat}</span>.
          </p>
          <p className="fd-werkzeug-hilfe">{zitat.grundlage} {zitat.hinweis}</p>
          <div className="fd-werkzeug-kalender">
            <button type="button" className="fg-knopf hell" onClick={kopieren}>{kopiert === "kopiert" ? ZW.kopiert : ZW.kopieren}</button>
            {/* Die Wege sehen aus wie Links (Tailwind-Grundstil nimmt Farbe und Unterstrich): Marineblau, feine Linie. */}
            <p className="wz-wege">
              {wege.map((x) => (
                <a key={x.pfad} href={x.pfad} style={{ color: "var(--navy)", textDecoration: "underline", textUnderlineOffset: 3, textDecorationColor: "rgba(18,40,74,.32)" }}>{x.text}</a>
              ))}
            </p>
          </div>
          <p className="fd-werkzeug-unsichtbar" role="status" aria-live="polite">{kopiert ? ZW[kopiert] : ""}</p>
        </div>
      )}

      <div className="fd-werkzeug-fuss">
        <p>{u.lokal}</p>
        <button type="button" className="fg-textknopf fd-werkzeug-zurueck" onClick={zuruecksetzen}>{u.zuruecksetzen}</button>
      </div>
    </div>
  );
}
