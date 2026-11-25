// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DER BAUSTEIN „WERKZEUG“ IM BROWSER (25.11.2026, E-530)
//
// Generisch für jedes Werkzeug aus shared/fiaon-global-seiten/werkzeuge: Felder je Typ zeichnen, bei jeder Änderung
// mit demselben Modul rechnen, das auch Vorrenderer und Prüfstände nutzen. Beim Laden stehen die Felder auf der
// festen Beispiel-Eingabe (`vorgabe`) — das Ergebnis ist damit genau das, was Suchmaschinen im Vorab-HTML lesen
// (Regel 1). Die Rechnung bleibt im Browser; nichts wird gesendet.
//
// Gestaltung (styles/global-seiten.css, .fd-werkzeug): ein heller Glas-Kasten — ein Werkzeug ist ein Gegenstand
// (E-510) —, keine zweite dunkle Fläche, Farbe nur als kleiner Punkt der Einschätzung. Bewegung: das Ergebnis atmet
// bei einer Änderung einmal kurz (opacity/transform), bei „weniger Bewegung“ nicht.
// Bedienung: jedes Feld mit <label for>, Gruppen als fieldset/legend, Tastatur überall, Ergebnis mit aria-live.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { GlobalBlock } from "@shared/fiaon-global-seiten";
import {
  werkzeug as werkzeugVon, normalisiere, feldSichtbar, zahlText, usdGenau, usdText, eurText, datumText, werkzeugIcs, WERKZEUG_WORTE,
  type Werkzeug as WerkzeugModul, type WerkzeugEingabe, type WerkzeugFeld, type WerkzeugWert,
} from "@shared/fiaon-global-seiten/werkzeuge";
import { GLOBAL_SEITE_WOERTER } from "@/i18n/global-seite";
import { werbeEreignis } from "@/lib/werbung";
import { ruhigGewuenscht } from "@/components/site/global/bewegung";

type Sp = "de" | "en";
type Block = Extract<GlobalBlock, { typ: "werkzeug" }>;
type ZahlFeld = Extract<WerkzeugFeld, { typ: "zahl" }>;

/** Eine getippte Zahl lesen — deutsch „1.234,5“, englisch „1,234.5“; ein einzelnes Trennzeichen ohne Dreiergruppe ist das Komma der anderen Sprache. */
function leseZahl(text: string, sp: Sp): number | null {
  let s = text.trim().replace(/[\s  '$€]/g, "");
  if (!s) return null;
  const [gruppe, dezimal] = sp === "de" ? [".", ","] : [",", "."];
  if (s.includes(dezimal)) s = s.split(gruppe).join("");
  else if (s.includes(gruppe)) {
    const teile = s.split(gruppe);
    const dreier = teile.slice(1).every((t) => t.length === 3);
    s = dreier ? teile.join("") : teile.length === 2 ? `${teile[0]}${dezimal}${teile[1]}` : s;
  }
  s = s.replace(dezimal, ".");
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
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
  const u = GLOBAL_SEITE_WOERTER[sp].werkzeug;
  const basis = useId().replace(/:/g, "");
  const start = useMemo(() => normalisiere(w, w.vorgabe), [w]);
  const [eingabe, setEingabe] = useState<WerkzeugEingabe>(start);
  /** Was in den Zahlenfeldern steht, solange getippt wird (nur die Felder, die von der Eingabe abweichen). */
  const [roh, setRoh] = useState<Record<string, string>>({});
  const [fehler, setFehler] = useState<Record<string, boolean>>({});
  const ergebnis = useMemo(() => w.rechne(eingabe, sp), [w, eingabe, sp]);
  const gemeldet = useRef(false);
  const ergebnisRef = useRef<HTMLDivElement>(null);
  const erstesBild = useRef(true);

  // Das Ergebnis atmet einmal, wenn es sich ändert — nie beim Laden, nie bei „weniger Bewegung“.
  useEffect(() => {
    if (erstesBild.current) { erstesBild.current = false; return; }
    const el = ergebnisRef.current;
    if (!el || ruhigGewuenscht() || typeof el.animate !== "function") return;
    el.animate([{ opacity: 0.55, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" });
  }, [ergebnis]);

  const setze = (key: string, wert: WerkzeugWert) => {
    setEingabe((alt) => normalisiere(w, { ...alt, [key]: wert }));
    if (!gemeldet.current) { gemeldet.current = true; werbeEreignis("global_werkzeug", { rechner: b.rechner, seite }); }
  };
  const zuruecksetzen = () => { setEingabe(start); setRoh({}); setFehler({}); };

  const ladeKalender = () => {
    if (!ergebnis.termine?.length) return;
    const stempel = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const ics = werkzeugIcs(ergebnis.termine, { rechner: b.rechner, name: b.name, stempel, sp });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `fiaon-global-${b.rechner}.ics`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    werbeEreignis("global_werkzeug_kalender", { rechner: b.rechner, seite });
  };

  const feld = (f: WerkzeugFeld) => {
    const id = `${basis}-${f.key}`;
    const hilfeId = f.hilfe ? `${id}-hilfe` : undefined;
    const hilfe = f.hilfe ? <p id={hilfeId} className="fd-werkzeug-hilfe">{f.hilfe[sp]}</p> : null;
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
                  const n = leseZahl(t, sp);
                  const gut = n !== null && n >= f.min && n <= f.max;
                  setFehler((x) => ({ ...x, [f.key]: !gut && t.trim() !== "" }));
                  if (gut) setze(f.key, n);
                }}
                onBlur={() => { setRoh((r) => { const { [f.key]: _weg, ...rest } = r; return rest; }); setFehler((x) => ({ ...x, [f.key]: false })); }}
              />
              {nach && <span className="nach" aria-hidden="true">{nach}</span>}
            </div>
            {hilfe}
            {falsch
              ? <p id={fehlerId} className="fd-werkzeug-fehler">{u.ungueltig(grenzeText(f, f.min, sp), grenzeText(f, f.max, sp))}</p>
              : <p id={bereichId} className="fd-werkzeug-unsichtbar">{u.bereich(grenzeText(f, f.min, sp), grenzeText(f, f.max, sp))}</p>}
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
  return (
    <div className="fd-werkzeug">
      <div className="fd-werkzeug-kopf">
        <span className="marke">{u.marke}</span>
        <b>{b.name}</b>
      </div>

      <form className="fd-werkzeug-teil" onSubmit={(e) => e.preventDefault()} aria-labelledby={`${basis}-angaben`}>
        <h3 id={`${basis}-angaben`}>{W.angaben}</h3>
        <div className="fd-werkzeug-felder">{w.felder.filter((f) => feldSichtbar(f, eingabe)).map(feld)}</div>
      </form>

      <div ref={ergebnisRef} className="fd-werkzeug-teil fd-werkzeug-ergebnis" aria-live="polite" aria-labelledby={`${basis}-ergebnis`}>
        <h3 id={`${basis}-ergebnis`}>{W.ergebnis}</h3>
        {r.ampel && (
          <p className={`fd-werkzeug-ampel ${r.ampel.stufe}`}>
            <i aria-hidden="true" />
            <span><b>{W.einschaetzung} · {W.stufe[r.ampel.stufe]}</b> {r.ampel.text}</span>
          </p>
        )}
        {r.zeilen?.length ? (
          <dl className="fd-werkzeug-zeilen">
            {r.zeilen.map((z) => (
              <div key={z.label}><dt>{z.label}</dt><dd><b>{z.wert}</b>{z.hinweis && <span>{z.hinweis}</span>}</dd></div>
            ))}
          </dl>
        ) : null}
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
        {r.hinweise?.length ? <ul className="fd-werkzeug-hinweise">{r.hinweise.map((h) => <li key={h}>{h}</li>)}</ul> : null}
        {r.termine?.length ? (
          <div className="fd-werkzeug-termine">
            <h3>{W.termine}</h3>
            <ol>
              {r.termine.map((t) => (
                <li key={`${t.datum}|${t.titel}`}><time dateTime={t.datum}>{datumText(t.datum, sp)}</time><span>{t.titel}<small>{t.text}</small></span></li>
              ))}
            </ol>
            <div className="fd-werkzeug-kalender">
              <button type="button" className="fg-knopf hell" onClick={ladeKalender}>{u.kalender}</button>
              <p>{u.kalenderHinweis}</p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="fd-werkzeug-fuss">
        <p>{u.lokal}</p>
        <button type="button" className="fg-textknopf fd-werkzeug-zurueck" onClick={zuruecksetzen}>{u.zuruecksetzen}</button>
      </div>
    </div>
  );
}
