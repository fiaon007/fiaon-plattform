// ═══════════════════════════════════════════════════════════════════════════
// DIE DUNKLE BÜHNE — Bausteine der Seiten Investoren · Presse · Datenraum ·
// Partner · Karriere. Vorbild ist der Hero von /plattform-konzept.
// Jede Seite: Hero → viele kurze Blöcke mit Mehrwert → Zwischen-CTAs →
// Abschluss, der den Zusammenhang zur Startseite und zum nächsten Schritt zieht.
// ═══════════════════════════════════════════════════════════════════════════
import { Children, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import GlassNav from "@/components/GlassNav";
import { Auf, Fragen, GlobalHuelle, useSeitenKopf, type HuelleEigenschaften, type Seite } from "@/components/site/Grundbau";
import PassendeRatgeber from "@/components/ratgeber/PassendeRatgeber";
import PremiumFooter from "@/components/PremiumFooter";
import Daemmerung from "@/components/site/privat/Daemmerung";
import Tuer from "@/components/site/privat/Tuer";
import LichtBild, { type Motiv } from "@/components/site/privat/LichtBild";
import { useDokument } from "@/components/site/privat/rollen";
import { gesetzt, ueberschrift } from "@/lib/ueberschrift";
import { Fehlergrenze } from "@/components/site/global/Fehlergrenze";
import { beiwerkLaden } from "@/components/site/global/schmuck-laden";
import "@/styles/dunkel.css";
// E-699 (01.01.2027): das Maßblatt der Privat-Welt. Es hängt allein an der Kennung „privatwelt“ der Hülle (Dunkel).
import "@/styles/global-tokens.css";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/privat-haus.css";
import "@/styles/privat-seiten.css";
import "@/styles/privat-licht.css";

// Einblenden und Fragen-Liste nutzen beide Welten, sie stehen in Grundbau.tsx. Wer sie bisher von hier holte, bekommt sie weiter.
export { Auf, Fragen };

// Steht unter dem Inhalt und wird erst nach dem ersten Bild gebraucht (mit seiner Liste aller Ziele).
const Weiterlesen = lazy(() => beiwerkLaden("Weiterlesen", () => import("@/components/site/privat/Weiterlesen")));

/** Die Hülle einer Seite. Business-Seiten bekommen die von FIAON Global (Grundbau.tsx), alle anderen die der Privat-Welt. */
export function Dunkel(p: HuelleEigenschaften & { seite: Seite }) {
  return p.seite === "business" ? <GlobalHuelle {...p} /> : <PrivatHuelle {...p} />;
}

function PrivatHuelle({ seite, titel, beschreibung, sprache, children }: HuelleEigenschaften & { seite: Seite }) {
  useSeitenKopf(titel, beschreibung, sprache);
  // E-699 (01.01.2027): Auch die Privat-Seiten rollen im Dokument (eigene Klasse, Begründung: components/site/privat/rollen.ts).
  useDokument(true);
  return (
    <div id="privatwelt" className="dk">
      <GlassNav activePage={seite} grund="dunkel" />
      <main className="relative z-[1]">{children}</main>
      {/* E-700: „Ratgeber zum Thema“ unter jeder Themen- und Werkzeugseite. Zeichnet nur, wo es passende Ratgeber gibt. */}
      <PassendeRatgeber />
      <Fehlergrenze><Suspense fallback={null}><Weiterlesen /></Suspense></Fehlergrenze>
      <PremiumFooter />
    </div>
  );
}

export function Knopf({ href, onClick, still = false, children }: { href?: string; onClick?: () => void; still?: boolean; children: ReactNode }) {
  const cls = `dk-knopf${still ? " still" : ""}`;
  if (href) return <a href={href} className={cls}>{children}{!still && <Pfeil />}</a>;
  return <button type="button" onClick={onClick} className={cls}>{children}{!still && <Pfeil />}</button>;
}
function Pfeil() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" /></svg>;
}

/** Der Anfang der Seite: Etikett, Überschrift, Vorspann, Knöpfe, darunter bei Bedarf eine stille Zeile (`unten`). `bild` nennt das Motiv, das rechts im Licht steht (privat/LichtBild.tsx, E-699). */
export function Hero({ pille, titel, lead, knoepfe, unten, szene, bild }: { pille: string; titel: ReactNode; lead: ReactNode; knoepfe?: ReactNode; unten?: ReactNode; szene?: ReactNode; bild?: Motiv }) {
  const hinter = bild ? <LichtBild motiv={bild} /> : null;
  if (szene) {
    return (
      <section className="dk-hero">
        {hinter}
        <div className="dk-rahmen dk-zweispaltig">
          <Auf>
            <span className="dk-pille">{pille}</span>
            <h1 className="dk-h1">{ueberschrift(titel)}</h1>
            <p className="dk-lead">{gesetzt(lead)}</p>
            {knoepfe && <div className="dk-knoepfe">{knoepfe}</div>}
          </Auf>
          <Auf verzoegerung={150}><div className="dk-szene gross">{szene}</div></Auf>
        </div>
      </section>
    );
  }
  return (
    <section className="dk-hero">
      {hinter}
      <div className="dk-rahmen schmal mitte">
        <Auf>
          <span className="dk-pille">{pille}</span>
          <h1 className="dk-h1">{ueberschrift(titel)}</h1>
          <p className="dk-lead">{gesetzt(lead)}</p>
          {knoepfe && <div className="dk-knoepfe">{knoepfe}</div>}
          {unten}
        </Auf>
      </div>
    </section>
  );
}

export function Block({ id, pille, titel, lead, children, mitte = false, eng = false, schmal = false }: { id?: string; pille?: string; titel?: ReactNode; lead?: ReactNode; children?: ReactNode; mitte?: boolean; eng?: boolean; schmal?: boolean }) {
  return (
    <section id={id} className={`dk-block${eng ? " eng" : ""}`}>
      <div className={`dk-rahmen${schmal ? " schmal" : ""}${mitte ? " mitte" : ""}`}>
        {(pille || titel) && (
          <Auf className="dk-kopf">
            {pille && <span className="dk-pille">{pille}</span>}
            {titel && <h2 className="dk-h2">{ueberschrift(titel)}</h2>}
            {lead && <p className="dk-lead">{gesetzt(lead)}</p>}
          </Auf>
        )}
        {children}
      </div>
    </section>
  );
}

export function Glas({ children, tag, titel, ruhig = false, style, className = "" }: { children?: ReactNode; tag?: string; titel?: ReactNode; ruhig?: boolean; style?: React.CSSProperties; className?: string }) {
  return (
    <div className={`dk-glas${ruhig ? " ruhig" : ""} ${className}`} style={style}>
      {/* „01, 02, 03“ an Punkten ohne Reihenfolge ist nur Schmuck (E-699). Echte Schritte zählt <Schritte>. */}
      {tag && !/^\d{1,2}$/.test(tag) && <span className="tag">{tag}</span>}
      {titel && <h3 className="dk-h3">{ueberschrift(titel)}</h3>}
      {typeof children === "string" ? <p className="dk-text">{gesetzt(children)}</p> : Children.map(children, (k) => (typeof k === "string" ? gesetzt(k) : k))}
    </div>
  );
}

export function Karten({ items, zwei = false }: { items: { tag?: string; titel: ReactNode; text: ReactNode }[]; zwei?: boolean }) {
  return (
    <div className={`dk-raster${zwei ? " zwei" : ""}`}>
      {items.map((k, i) => (
        <Auf key={i} verzoegerung={i * 80}><Glas tag={k.tag} titel={k.titel}>{typeof k.text === "string" ? <p className="dk-text">{gesetzt(k.text)}</p> : k.text}</Glas></Auf>
      ))}
    </div>
  );
}

/** Die Ziffern rollen einmal ein, wenn die Zahl ins Bild kommt (nur über den Bildlauf gekoppelt, ohne Zeitschalter). Vorgelesen wird der Wert. */
function Rollzahl({ wert }: { wert: string }) {
  // Steht die Zahl schon beim Öffnen im Bild, rollt sie nicht: Ohne Blättern stünden dort sonst Nullen.
  const ort = useRef<HTMLSpanElement>(null);
  useEffect(() => { const e = ort.current; if (e && window.scrollY < 8 && e.getBoundingClientRect().top < window.innerHeight) e.dataset.steht = ""; }, []);
  return (
    <>
      <span className="nur-vorlesen">{wert}</span>
      <span ref={ort} aria-hidden="true" className="rollzahl">
        {Array.from(wert).map((z, i) => (/\d/.test(z)
          ? <span key={i} className="rz" style={{ ["--z" as string]: z }}><i>{"0123456789".split("").map((d) => <b key={d}>{d}</b>)}</i></span>
          : <span key={i}>{z === " " ? "\u00a0" : z}</span>))}
      </span>
    </>
  );
}

export function Kennzahlen({ items }: { items: { wert: string; label: string }[] }) {
  // Steht ein Wort in der Zahl („25 Seiten“), rückt die ganze Reihe eine Größe herunter.
  const laenge = Math.max(0, ...items.map((k) => k.wert.replace(/\s/g, "").length));
  const lang = laenge > 13 ? "sehr" : laenge > 7 ? "" : undefined;
  return (
    <dl className="dk-zahlen" data-lang={lang}>
      {items.map((k) => (
        <div key={k.label}>
          <dt className="dk-kennzahl-label">{gesetzt(k.label)}</dt>
          <dd className="dk-kennzahl zahl"><Rollzahl wert={k.wert} /></dd>
        </div>
      ))}
    </dl>
  );
}

export function Schritte({ items }: { items: { titel: string; text: string }[] }) {
  return (
    <ol className="dk-schritte" data-zahl={items.length}>
      {items.map((s, i) => (
        <li key={s.titel}>
          <span className="n zahl" aria-hidden="true">{i + 1}</span>
          <h3 className="dk-h3">{ueberschrift(s.titel)}</h3>
          <p className="dk-text">{gesetzt(s.text)}</p>
        </li>
      ))}
    </ol>
  );
}

export function Zeilen({ items }: { items: [string, ReactNode][] }) {
  return <div className="dk-zeilen">{items.map(([k, v]) => <div key={k} className="dk-zeile"><span>{k}</span><b>{v}</b></div>)}</div>;
}

export function Zitat({ text, wer, en }: { text: string; wer: string; en?: boolean }) {
  return (
    <Auf>
      <p className="dk-zitat">{en ? <>“{text}”</> : <>„{text}“</>}</p>
      <p className="wer">{wer}</p>
    </Auf>
  );
}

/** Zwischen-Aufruf: ein Satz, ein Knopf. Hält die Seite in Bewegung. */
export function Zwischenruf({ text, knopf, href, still }: { text: ReactNode; knopf: string; href: string; still?: { knopf: string; href: string } }) {
  return (
    <section className="dk-block eng dk-ruf">
      <div className="dk-rahmen">
        <div className="dk-ruf-zeile">
          <p className="dk-zwischenruf-text">{gesetzt(text)}</p>
          <div className="dk-knoepfe">
            <Knopf href={href}>{knopf}</Knopf>
            {still && <Knopf href={still.href} still>{still.knopf}</Knopf>}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Abschluss: der Zusammenhang. Jede Seite endet mit dem Kunden — und mit dem nächsten Schritt. */
export function Abschluss({ titel, text, knoepfe }: { titel: ReactNode; text: ReactNode; knoepfe: ReactNode }) {
  return (
    <section className="dk-abschluss">
      <Tuer />
      <div className="dk-rahmen">
        <Auf className="dk-abschluss-text">
          <h2 className="dk-h2">{ueberschrift(titel)}</h2>
          <p className="dk-lead">{gesetzt(text)}</p>
          <div className="dk-knoepfe">{knoepfe}</div>
        </Auf>
      </div>
    </section>
  );
}

/** Anfrage-Formular — ein Endpunkt für Investoren, Presse, Datenraum, Partner, Karriere. */
export function Anfrage({ art, felder, knopf, hinweis, vorbelegt, en }: {
  // E-188 (17.09.2026): „global" — ein Unternehmen bittet um ein Erstgespräch zu FIAON Global.
  // Der Server (fiaon-anfragen.ts) verlangt dafür zusätzlich firma und telefon.
  art: "investor" | "presse" | "datenraum" | "partner" | "karriere" | "termin" | "global" | "netzwerk";
  felder: { name: string; label: string; typ?: string; pflicht?: boolean; optionen?: string[]; breit?: boolean }[];
  knopf: string; hinweis?: string; vorbelegt?: Record<string, string>;
  /** Englische Oberflächentexte (02.09.2026 — die Investoren-Seite ist zweisprachig). */
  en?: boolean;
}) {
  const [werte, setWerte] = useState<Record<string, string>>(vorbelegt || {});
  const [stand, setStand] = useState<"offen" | "sendet" | "fertig" | "fehler">("offen");
  const [meldung, setMeldung] = useState<string | null>(null);
  const senden = async (e: React.FormEvent) => {
    e.preventDefault();
    setStand("sendet");
    const r = await fetch("/api/fiaon/anfrage", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ art, ...werte }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (r?.ok && j?.ok) { setStand("fertig"); setMeldung(en ? "Thank you — we will get back to you." : (j.meldung || "Danke — wir melden uns.")); }
    else { setStand("fehler"); setMeldung(en ? "That did not work. Please email kontakt@fiaon.com." : (j?.error || "Das hat nicht geklappt. Bitte schreiben Sie an kontakt@fiaon.com.")); }
  };
  if (stand === "fertig") {
    return (
      <div className="dk-glas ruhig mitte" style={{ marginTop: 36 }}>
        <h3 className="dk-h3">{meldung}</h3>
        <p className="dk-leise" style={{ marginTop: 8 }}>{en ? "You will get an answer from a person, not from a machine." : "Sie erhalten eine Antwort von einem Menschen, nicht von einem Automaten."}</p>
      </div>
    );
  }
  return (
    <form className="dk-form" onSubmit={senden}>
      <div className="zwei">
        {felder.map((f) => (
          <div key={f.name} style={f.breit ? { gridColumn: "1 / -1" } : undefined}>
            <label className="dk-label" htmlFor={`f-${f.name}`}>{f.label}{f.pflicht ? " *" : ""}</label>
            {f.optionen ? (
              <select id={`f-${f.name}`} className="dk-feld" required={f.pflicht} value={werte[f.name] || ""} onChange={(e) => setWerte({ ...werte, [f.name]: e.target.value })}>
                <option value="">{en ? "Please choose …" : "Bitte wählen"}</option>{f.optionen.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : f.typ === "textarea" ? (
              <textarea id={`f-${f.name}`} className="dk-feld" rows={4} required={f.pflicht} value={werte[f.name] || ""} onChange={(e) => setWerte({ ...werte, [f.name]: e.target.value })} />
            ) : (
              <input id={`f-${f.name}`} className="dk-feld" type={f.typ || "text"} required={f.pflicht} value={werte[f.name] || ""} onChange={(e) => setWerte({ ...werte, [f.name]: e.target.value })}
                     inputMode={f.typ === "email" ? "email" : f.typ === "tel" ? "tel" : undefined} autoCapitalize={f.typ === "email" ? "none" : undefined} />
            )}
          </div>
        ))}
      </div>
      {meldung && stand === "fehler" && <p className="dk-fehler" role="alert">{meldung}</p>}
      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <button type="submit" className="dk-knopf" disabled={stand === "sendet"}>{stand === "sendet" ? (en ? "Sending …" : "Wird gesendet …") : knopf}</button>
        {hinweis && <span className="dk-leise">{hinweis}</span>}
      </div>
    </form>
  );
}

/** Ein Satz vor einem großen Bild, zwischen zwei Abschnitten. Vorher: gedimmtes KI-Bild, der Text als schwebendes Relief, das sich zur Maus neigte. */
export function Szenenbild({ motiv, titel, text }: { motiv: Motiv; titel?: ReactNode; text?: ReactNode }) {
  return (
    <section className="dk-szenenbild licht" aria-hidden={titel || text ? undefined : true}>
      <LichtBild motiv={motiv} spaet />
      {(titel || text) && (
        <div className="dk-rahmen">
          <div className="inhalt">
            {titel && <h2 className="dk-h2">{ueberschrift(titel)}</h2>}
            {text && <p className="dk-lead">{gesetzt(text)}</p>}
          </div>
        </div>
      )}
    </section>
  );
}

/** Lichtband: mehrere Blöcke auf hellem Grund — die Bühne bleibt dunkel, die Mitte atmet hell. Ein- und Ausblendung in Nachtblau. */
/** E-699: Aus Nacht wird Morgen und wieder Nacht. Justin (23.08.2026): „Tiefes Blau und Weiß müssen ineinander verschmelzen, so dass man
 *  den Verlauf gar nicht merkt.“ Vorher lag hier ein Punktwellen-Feld, darunter ein grauer Streifen (components/site/privat/Daemmerung.tsx). */
export function Licht({ children }: { children: ReactNode }) {
  return <div className="dk-licht"><Daemmerung />{children}<Daemmerung unten /></div>;
}
