// ═══════════════════════════════════════════════════════════════════════════
// DIE DUNKLE BÜHNE — Bausteine der Seiten Investoren · Presse · Datenraum ·
// Partner · Karriere. Vorbild ist der Hero von /plattform-konzept.
// Jede Seite: Hero → viele kurze Blöcke mit Mehrwert → Zwischen-CTAs →
// Abschluss, der den Zusammenhang zur Startseite und zum nächsten Schritt zieht.
// ═══════════════════════════════════════════════════════════════════════════
import { Children, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import GlassNav from "@/components/GlassNav";
import { globalOeffentlich } from "@/components/site/GlobalNav";
import PassendeRatgeber from "@/components/ratgeber/PassendeRatgeber";
import PremiumFooter from "@/components/PremiumFooter";
import Daemmerung from "@/components/site/privat/Daemmerung";
import Tuer from "@/components/site/privat/Tuer";
import Weiterlesen from "@/components/site/privat/Weiterlesen";
import LichtBild, { type Motiv } from "@/components/site/privat/LichtBild";
import { useDokument } from "@/components/site/privat/rollen";
import { gesetzt, ueberschrift } from "@/lib/ueberschrift";
import { seoSeite } from "@shared/fiaon-seo-seiten";
import "@/styles/dunkel.css";
// E-699 (01.01.2027): das Maßblatt der Privat-Welt. Es hängt allein an der Kennung „privatwelt“ der Hülle (Dunkel).
import "@/styles/global-tokens.css";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/privat-haus.css";
import "@/styles/privat-seiten.css";
import "@/styles/privat-licht.css";

type Seite = "startseite" | "investoren" | "karriere" | "presse" | "partner" | "datenraum" | "team" | "demo" | "ratgeber" | "login" | "privatkunden" | "kontakt" | "business" | "plattform-konzept" | "was-ist-fiaon";

/** `haus` gibt der Hülle die Kennung, an der allein das Maßblatt der Startseite hängt (styles/startseite-haus.css, E-698). */
export function Dunkel({ seite, titel, beschreibung, sprache, haus = false, children }: { seite: Seite; titel: string; beschreibung: string; sprache?: "de" | "en"; haus?: boolean; children: ReactNode }) {
  useEffect(() => {
    // 02.09.2026 (E-079): Steht die Seite in der gemeinsamen SEO-Tabelle,
    // gilt DEREN Titel und Beschreibung — dieselben, die der Server ins HTML
    // schreibt. Vorher trug das gerenderte DOM „<Seitentitel> · FIAON" und
    // das ausgelieferte HTML einen anderen Text; Google liest das gerenderte
    // DOM, und zwei Titel für eine Seite sind ein vermeidbarer Widerspruch.
    // Seiten ohne Tabelleneintrag (Ratgeber-Artikel) behalten ihre Props.
    const pfad = typeof window !== "undefined" ? window.location.pathname : "";
    const eintrag = seoSeite(pfad);
    // Die Investoren-Seite ist zweisprachig über einen eigenen Schalter und
    // setzt html lang="en" selbst — dort gelten ihre englischen Props, nicht
    // die deutsche Tabelle. Seiten unter /en (02.09.2026) stehen mit
    // sprache "en" IN der Tabelle und nehmen deren Kopf.
    const tabelle = eintrag && (eintrag.sprache === "en" || document.documentElement.lang !== "en") ? eintrag : null;
    // Seiten, deren Titel die Marke schon trägt (FIAON Global, 19.09.2026), bekommen
    // kein zweites „· FIAON" — der Server schreibt denselben Titel ins HTML.
    const neuerTitel = tabelle ? tabelle.titel : (/FIAON/.test(titel) ? titel : `${titel} · FIAON`);
    const neueBeschreibung = tabelle ? tabelle.beschreibung : beschreibung;
    const vorher = document.title;
    document.title = neuerTitel;
    const m = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const alt = m?.getAttribute("content") || "";
    m?.setAttribute("content", neueBeschreibung);
    // html lang folgt der Seite: Screenreader, Silbentrennung und Google lesen es.
    // 24.09.2026 (E-234): Die englischen Unterseiten von FIAON Global stehen im Browser nicht in der Tabelle
    // (der Server trägt sie ein) — sie sagen ihre Sprache selbst (Prop `sprache`).
    const englisch = tabelle?.sprache === "en" || sprache === "en";
    const langVorher = document.documentElement.lang;
    if (englisch) document.documentElement.lang = "en";
    window.scrollTo(0, 0);
    return () => { document.title = vorher; m?.setAttribute("content", alt); if (englisch) document.documentElement.lang = langVorher || "de"; };
  }, [titel, beschreibung, sprache]);
  // 19.09.2026: Die Business-Seiten sind hell (Kanzlei) und tragen Kopf und Fuß von FIAON Global —
  // GlassNav und PremiumFooter schalten im Business-Bereich selbst um (lib/bereich.ts).
  const business = seite === "business";
  // … und sie scrollen im Dokument, nicht in #root (Begründung: styles/global-rahmen.css, fg-dokument).
  // E-533 (25.11.2026): useLayoutEffect statt useEffect — die Klasse steht VOR dem ersten Bild. Vorher stand die Seite ein
  // Bild lang mit dem Kopf im Fluss (264 px tiefer) und sprang dann hoch: ein Verrutschen (CLS), das Google mitzählt.
  useLayoutEffect(() => {
    if (!business) return;
    document.documentElement.classList.add("fg-dokument");
    return () => document.documentElement.classList.remove("fg-dokument");
  }, [business]);
  // E-699 (01.01.2027): Auch die Privat-Seiten rollen im Dokument (eigene Klasse, Begründung: components/site/privat/rollen.ts).
  useDokument(!business);
  // E-510 (13.11.2026): Die öffentlichen Global-Seiten tragen die Marke dk-global — daran hängen der helle Fuß und der neue
  // Kopf (styles/global-rahmen-apple.css). Angebot, Auftrag und Konto-Tor tragen sie nicht und bleiben, wie sie sind.
  const oeffentlich = business && globalOeffentlich();
  // Die Leiste des Handy-Browsers ist auf den hellen Global-Seiten hell (index.html setzt sie für die Privat-Welt dunkel).
  useEffect(() => {
    if (!oeffentlich) return;
    const m = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!m) return;
    const alt = m.getAttribute("content") || "";
    m.setAttribute("content", "#f4f8ff");
    return () => { m.setAttribute("content", alt); };
  }, [oeffentlich]);
  return (
    <div id={haus ? "haus" : business ? undefined : "privatwelt"} className={`dk${business ? " dk-business" : ""}${oeffentlich ? " dk-global" : ""}`}>
      <GlassNav activePage={seite} grund={business ? undefined : "dunkel"} />
      {/* id und tabIndex nur in der Business-Welt: das Ziel des Sprunglinks „Zum Inhalt“ im Kopf (GlobalNav). */}
      <main className="relative z-[1]" {...(business ? { id: "inhalt", tabIndex: -1 } : {})}>{children}</main>
      {/* E-700: „Ratgeber zum Thema“ unter jeder Themen- und Werkzeugseite. Zeichnet nur, wo es passende Ratgeber gibt. */}
      {!business && !haus && <PassendeRatgeber />}
      {!business && !haus && <Weiterlesen />}
      <PremiumFooter />
    </div>
  );
}

/** Erscheint beim Hereinscrollen. */
export function Auf({ children, verzoegerung = 0, className = "" }: { children: ReactNode; verzoegerung?: number; className?: string }) {
  return (
    <div className={`dk-auf ${className}`} style={{ transitionDelay: `${verzoegerung}ms` }}
         ref={(el) => {
           if (!el || el.classList.contains("da") || (el as any).__io) return;
           if (el.getBoundingClientRect().top < window.innerHeight * 0.95) { el.classList.add("da"); return; }
           const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("da"); io.disconnect(); } }, { threshold: 0.1 });
           (el as any).__io = io; io.observe(el);
         }}>
      {children}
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

// 06.10.2026 (E-293): `start` — welche Frage offen beginnt (Standard die erste; null = alle zu). /business zeigt
// fünf Fragen offen sichtbar und die übrigen zwölf in einer zweiten Liste hinter „Alle 17 Fragen“, die zu beginnt.
// E-510 (13.11.2026): `ebene` — auf den Global-Seiten ist jede Frage eine Überschrift (h3 unter der H2 des Abschnitts), und
// eine zugeklappte Antwort ist „inert“: Tastatur und Bildschirmleser überspringen sie, bis sie offen ist. Ohne `ebene`
// bleibt der Baustein Zeichen für Zeichen wie bisher (Privat-Seiten, Investoren, Presse).
export function Fragen({ items, start = 0, ebene }: { items: { f: string; a: ReactNode }[]; start?: number | null; ebene?: 2 | 3 | 4 }) {
  const [auf, setAuf] = useState<number | null>(start);
  const kennung = useId();
  const H = ebene ? (`h${ebene}` as "h2" | "h3" | "h4") : null;
  return (
    <div style={{ marginTop: 36 }} className={ebene ? "dk-fragen-liste" : undefined}>
      {items.map((q, i) => {
        const offen = auf === i;
        const knopf = (
          <button type="button" onClick={() => setAuf(offen ? null : i)} aria-expanded={offen} aria-controls={ebene ? `${kennung}-a${i}` : undefined}>
            <span>{gesetzt(q.f)}</span>
            <span className="plus" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></span>
          </button>
        );
        return (
          <div key={q.f} className={`dk-frage${offen ? " auf" : ""}`}>
            {H ? <H className="dk-frage-titel">{knopf}</H> : knopf}
            <div className="antwort" {...(ebene ? { id: `${kennung}-a${i}`, ...(offen ? {} : { inert: "" }) } : {})}><div><p>{gesetzt(q.a)}</p></div></div>
          </div>
        );
      })}
    </div>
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
