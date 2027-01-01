// ═══════════════════════════════════════════════════════════════════════════
// DIE DUNKLE BÜHNE — Bausteine der Seiten Investoren · Presse · Datenraum ·
// Partner · Karriere. Vorbild ist der Hero von /plattform-konzept.
// Jede Seite: Hero → viele kurze Blöcke mit Mehrwert → Zwischen-CTAs →
// Abschluss, der den Zusammenhang zur Startseite und zum nächsten Schritt zieht.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import GlassNav from "@/components/GlassNav";
import { globalOeffentlich } from "@/components/site/GlobalNav";
import PremiumFooter from "@/components/PremiumFooter";
import NeuralSphere from "@/components/home3d/NeuralSphere";
import WellenFeld from "@/components/site/WellenFeld";
import { seoSeite } from "@shared/fiaon-seo-seiten";
// E-533 (25.11.2026): dunkles Kino-Glas — nur für Seiten, die „kino“ setzen (/kontakt, /termin, /partnernetzwerk).
import { kinoEinstiegAn, useGlasZeiger } from "@/components/site/global/KinoGlas";
import "@/styles/dunkel.css";

type Seite = "startseite" | "investoren" | "karriere" | "presse" | "partner" | "datenraum" | "team" | "demo" | "ratgeber" | "login" | "privatkunden" | "kontakt" | "business" | "plattform-konzept" | "was-ist-fiaon";

/** `haus` gibt der Hülle die Kennung, an der allein das Maßblatt der Startseite hängt (styles/startseite-haus.css, E-698). */
export function Dunkel({ seite, titel, beschreibung, sprache, kino = false, haus = false, children }: { seite: Seite; titel: string; beschreibung: string; sprache?: "de" | "en"; kino?: boolean; haus?: boolean; children: ReactNode }) {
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
  // E-533: „kino“ schaltet das dunkle Kino-Glas an (styles/dunkel-kino.css, von der Seite geladen): Kino-Einstieg der ersten
  // Bühne nach dem Ladebildschirm, Licht unter dem Zeiger auf den Glaskarten. Ohne „kino“ bleibt alles, wie es war (auch /start).
  const kinoRef = useRef<HTMLDivElement>(null);
  useGlasZeiger(kinoRef);
  useLayoutEffect(() => {
    if (!kino) return;
    const buehne = kinoRef.current?.querySelector<HTMLElement>(".dk-hero, .pn-hero");
    return buehne ? kinoEinstiegAn(buehne) : undefined;
  }, [kino]);
  return (
    <div id={haus ? "haus" : undefined} ref={kino ? kinoRef : undefined} className={`dk${business ? " dk-business" : ""}${oeffentlich ? " dk-global" : ""}${kino ? " dk-kino" : ""}`}>
      {!business && (
        <div className="dk-grund" aria-hidden="true">
          <span className="dk-nebel a" /><span className="dk-nebel b" /><span className="dk-nebel c" />
        </div>
      )}
      <GlassNav activePage={seite} />
      {/* id und tabIndex nur in der Business-Welt: das Ziel des Sprunglinks „Zum Inhalt“ im Kopf (GlobalNav). */}
      <main className="relative z-[1]" {...(business ? { id: "inhalt", tabIndex: -1 } : {})}>{children}</main>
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

/** Hero wie auf /plattform-konzept: mittig, Pille, große Überschrift, Lead, Knöpfe — optional mit 3D-Szene daneben oder darunter. */
export function Hero({ pille, titel, lead, knoepfe, szene, bild }: { pille: string; titel: ReactNode; lead: ReactNode; knoepfe?: ReactNode; szene?: ReactNode; bild?: string }) {
  // Ein Bild hinter dem Hero (Higgsfield, 2k) — gedimmt, mit Schleier ins Nachtblau, damit der Text vorne bleibt.
  const hinter = bild ? <div className="dk-hero-bild" aria-hidden="true"><img src={bild} alt="" decoding="async" {...({ fetchpriority: "high" } as any)} /><div className="schleier" /></div> : null;
  if (szene) {
    return (
      <section className="dk-hero">
        {hinter}
        <div className="dk-rahmen dk-zweispaltig">
          <Auf>
            <span className="dk-pille">{pille}</span>
            <h1 className="dk-h1">{titel}</h1>
            <p className="dk-lead">{lead}</p>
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
          <h1 className="dk-h1">{titel}</h1>
          <p className="dk-lead">{lead}</p>
          {knoepfe && <div className="dk-knoepfe">{knoepfe}</div>}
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
          <Auf>
            {pille && <span className="dk-pille">{pille}</span>}
            {titel && <h2 className="dk-h2">{titel}</h2>}
            {lead && <p className="dk-lead">{lead}</p>}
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
      {tag && <span className="tag">{tag}</span>}
      {titel && <h3 className="dk-h3">{titel}</h3>}
      {typeof children === "string" ? <p className="dk-text">{children}</p> : children}
    </div>
  );
}

export function Karten({ items, zwei = false }: { items: { tag?: string; titel: ReactNode; text: ReactNode }[]; zwei?: boolean }) {
  return (
    <div className={`dk-raster${zwei ? " zwei" : ""}`}>
      {items.map((k, i) => (
        <Auf key={i} verzoegerung={i * 80}><Glas tag={k.tag} titel={k.titel}>{typeof k.text === "string" ? <p className="dk-text">{k.text}</p> : k.text}</Glas></Auf>
      ))}
    </div>
  );
}

export function Kennzahlen({ items }: { items: { wert: string; label: string }[] }) {
  return (
    <div className="dk-raster" style={{ marginTop: 40 }}>
      {items.map((k, i) => (
        <Auf key={k.label} verzoegerung={i * 80}>
          <Glas ruhig>
            <div className="dk-kennzahl dk-verlauf zahl">{k.wert}</div>
            <p className="dk-kennzahl-label">{k.label}</p>
          </Glas>
        </Auf>
      ))}
    </div>
  );
}

export function Schritte({ items }: { items: { titel: string; text: string }[] }) {
  return (
    <div className="dk-schritte">
      {items.map((s, i) => (
        <Auf key={s.titel} verzoegerung={i * 90}>
          <Glas ruhig>
            <div className="dk-schritt"><span className="n">{String(i + 1).padStart(2, "0")}</span></div>
            <h3 className="dk-h3" style={{ marginBottom: 8 }}>{s.titel}</h3>
            <p className="dk-text">{s.text}</p>
          </Glas>
        </Auf>
      ))}
    </div>
  );
}

export function Zeilen({ items }: { items: [string, ReactNode][] }) {
  return <div>{items.map(([k, v]) => <div key={k} className="dk-zeile"><span>{k}</span><b>{v}</b></div>)}</div>;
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
            <span>{q.f}</span>
            <span className="plus" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></span>
          </button>
        );
        return (
          <div key={q.f} className={`dk-frage${offen ? " auf" : ""}`}>
            {H ? <H className="dk-frage-titel">{knopf}</H> : knopf}
            <div className="antwort" {...(ebene ? { id: `${kennung}-a${i}`, ...(offen ? {} : { inert: "" }) } : {})}><div><p>{q.a}</p></div></div>
          </div>
        );
      })}
    </div>
  );
}

/** Zwischen-Aufruf: ein Satz, ein Knopf. Hält die Seite in Bewegung. */
export function Zwischenruf({ text, knopf, href, still }: { text: ReactNode; knopf: string; href: string; still?: { knopf: string; href: string } }) {
  return (
    <section className="dk-block eng">
      <div className="dk-rahmen">
        <Auf>
          <div className="dk-glas ruhig" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 20, padding: "28px 32px" }}>
            <p className="dk-zwischenruf-text" style={{ fontSize: 18, maxWidth: "48ch", lineHeight: 1.45 }}>{text}</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {still && <Knopf href={still.href} still>{still.knopf}</Knopf>}
              <Knopf href={href}>{knopf}</Knopf>
            </div>
          </div>
        </Auf>
      </div>
    </section>
  );
}

/** Abschluss: der Zusammenhang. Jede Seite endet mit dem Kunden — und mit dem nächsten Schritt. */
export function Abschluss({ titel, text, knoepfe }: { titel: ReactNode; text: ReactNode; knoepfe: ReactNode }) {
  return (
    <section className="dk-abschluss">
      <div className="szene"><NeuralSphere variant="calm" className="absolute inset-0" /></div>
      <div className="schleier" />
      <div className="dk-rahmen schmal mitte" style={{ position: "relative" }}>
        <Auf>
          <h2 className="dk-h2" style={{ marginTop: 0 }}>{titel}</h2>
          <p className="dk-lead">{text}</p>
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
        <p className="dk-leise" style={{ marginTop: 8 }}>Sie erhalten eine Antwort von einem Menschen, nicht von einem Automaten.</p>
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
      {meldung && stand === "fehler" && <p style={{ color: "#fca5a5", fontSize: 13.5 }}>{meldung}</p>}
      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <button type="submit" className="dk-knopf" disabled={stand === "sendet"}>{stand === "sendet" ? (en ? "Sending …" : "Wird gesendet …") : knopf}</button>
        {hinweis && <span className="dk-leise">{hinweis}</span>}
      </div>
    </form>
  );
}

/** Szenenbild: ein Higgsfield-Bild in voller Breite, gedimmt, mit Schleier nach oben und unten — ein Atemzug zwischen zwei Blöcken. */
export function Szenenbild({ src, titel, text, tief = false }: { src: string; titel?: ReactNode; text?: ReactNode; tief?: boolean }) {
  // „tief": der Text steht als dreidimensionales Relief im Raum, neigt sich zur Maus und schwebt leicht
  // (Justin, 23.08.2026: „Dann die Tür — schlecht zu lesen, muss 3D-mäßig animiert sein").
  const neigen = (e: React.MouseEvent<HTMLElement>) => {
    if (!tief) return;
    const el = e.currentTarget; const b = el.getBoundingClientRect();
    el.style.setProperty("--nx", String(((e.clientX - b.left) / b.width - 0.5) * 2));
    el.style.setProperty("--ny", String(((e.clientY - b.top) / b.height - 0.5) * 2));
  };
  const gerade = (e: React.MouseEvent<HTMLElement>) => { if (tief) { e.currentTarget.style.setProperty("--nx", "0"); e.currentTarget.style.setProperty("--ny", "0"); } };
  return (
    <section className={`dk-szenenbild${tief ? " tief" : ""}`} aria-hidden={!titel} onMouseMove={neigen} onMouseLeave={gerade}>
      <img src={src} alt="" loading="lazy" decoding="async" />
      <div className="schleier" />
      {tief && <div className="dk-szenenbild-kegel" aria-hidden="true" />}
      {(titel || text) && (
        <div className="dk-rahmen schmal mitte inhalt">
          <Auf>
            {titel && <h2 className={`dk-h2${tief ? " dk-relief" : ""}`} style={{ marginTop: 0 }}>{titel}</h2>}
            {text && <p className="dk-lead">{text}</p>}
          </Auf>
        </div>
      )}
    </section>
  );
}

/** Lichtband: mehrere Blöcke auf hellem Grund — die Bühne bleibt dunkel, die Mitte atmet hell. Ein- und Ausblendung in Nachtblau. */
/** Der Übergang dunkel ↔ hell: ein fließendes Punktfeld auf weichem Farbverlauf (23.08.2026, nach Justins Bildvorlage). */
function Welle({ unten = false }: { unten?: boolean }) {
  return (
    <div className={`dk-welle${unten ? " unten" : ""}`} aria-hidden="true">
      <WellenFeld unten={unten} />
    </div>
  );
}

export function Licht({ children }: { children: ReactNode }) {
  return <div className="dk-licht"><Welle />{children}<Welle unten /></div>;
}
