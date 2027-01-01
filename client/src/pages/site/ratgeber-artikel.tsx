// ═══════════════════════════════════════════════════════════════════════════
// /ratgeber/:slug — ein Artikel (23.08.2026)
//
// Hero auf der dunklen Bühne (Kategorie, Titel, Autorin, Datum, Lesezeit),
// darunter der helle Leseraum: Inhaltsverzeichnis links (klebt, markiert den
// aktuellen Abschnitt), Text rechts mit 68 Zeichen Zeilenlänge, ein Einschub
// „Was FIAON übernimmt", FAQ als Aufklapper, Autorin, weitere Texte.
// Für Google: Article- und FAQPage-JSON-LD, Titel und Beschreibung im <head>.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState } from "react";
import { Dunkel, Licht, Knopf, Zwischenruf } from "@/components/site/DunkleBuehne";
import { KATEGORIEN, AUTORIN, type Artikel } from "@shared/fiaon-ratgeber";
import { markdownZuHtml, inhaltsverzeichnis, textAusMarkdown } from "@shared/fiaon-markdown";
import "@/styles/ratgeber.css";
// 27.08.2026: Nach 80 Sekunden Lesezeit ein Angebot — siehe LeseAufruf.tsx.
import LeseAufruf from "@/components/site/LeseAufruf";
import { SozialBeitrag } from "@/components/site/sozial/SozialBeitrag";
// E-379: Business-Artikel (FIAON Global) zeigen den Weg zu FIAON Global statt zum Privatkunden-Paket.
import { globalStartPfad, globalGespraechPfad } from "@shared/fiaon-global-wege";
import { businessArtikelPfad } from "@shared/fiaon-business-artikel";
import { ratgeberVorab } from "@/lib/ratgeber-vorab";
import { EINSTIEG_KNOPF_ZUSATZ, EINSTIEG_TEXT, antragLinkAusRatgeber, einstiegAusThema } from "@shared/fiaon-antrag-einstieg";
import LichtBild from "@/components/site/privat/LichtBild";
import { motivZuBeitrag } from "@/components/site/privat/motive";

interface Weiterer { slug: string; titel: string; teaser: string; kategorie: string; land: string; lesezeit: number; veroeffentlichtAm: string | null }
const LANDKURZ: Record<string, string> = { DE: "Deutschland", AT: "Österreich", CH: "Schweiz", DACH: "DACH" };
const datum = (s: string | null | undefined) => s ? new Date(s).toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric" }) : "";

function kopfSetzen(a: Artikel) {
  document.title = `${a.metaTitel || a.titel} · FIAON Ratgeber`;
  const setz = (sel: string, attr: Record<string, string>) => {
    let el = document.head.querySelector<HTMLElement>(sel);
    if (!el) { el = document.createElement(sel.startsWith("link") ? "link" : "meta"); Object.entries(attr).forEach(([k, v]) => { if (k !== "content" && k !== "href") el!.setAttribute(k, v); }); document.head.appendChild(el); }
    if (attr.content) el.setAttribute("content", attr.content); if (attr.href) el.setAttribute("href", attr.href);
  };
  setz('meta[name="description"]', { name: "description", content: a.metaBeschreibung || a.teaser });
  // E-439: ohne www — dieselbe Adresse wie im Vorab-HTML des Servers (www antwortet mit 301).
  setz('link[rel="canonical"]', { rel: "canonical", href: `https://fiaon.com/ratgeber/${a.slug}` });
  setz('meta[property="og:title"]', { property: "og:title", content: a.titel });
  setz('meta[property="og:description"]', { property: "og:description", content: a.teaser });
  setz('meta[property="og:type"]', { property: "og:type", content: "article" });
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", headline: a.titel, description: a.teaser, datePublished: a.veroeffentlichtAm, dateModified: a.aktualisiertAm, inLanguage: "de",
        author: { "@type": "Person", name: AUTORIN.name, jobTitle: AUTORIN.rolle }, publisher: { "@type": "Organization", name: "FIAON", url: "https://www.fiaon.com" },
        mainEntityOfPage: `https://fiaon.com/ratgeber/${a.slug}`, keywords: a.schlagworte.join(", "), wordCount: textAusMarkdown(a.inhalt).split(" ").length },
      a.faq.length ? { "@type": "FAQPage", mainEntity: a.faq.map((f) => ({ "@type": "Question", name: f.frage, acceptedAnswer: { "@type": "Answer", text: f.antwort } })) } : null,
    ].filter(Boolean),
  };
  let s = document.getElementById("rg-ld") as HTMLScriptElement | null;
  if (!s) { s = document.createElement("script"); s.type = "application/ld+json"; s.id = "rg-ld"; document.head.appendChild(s); }
  s.textContent = JSON.stringify(ld);
}

export default function RatgeberArtikel() {
  const slug = decodeURIComponent(window.location.pathname.replace(/^\/ratgeber\//, "").replace(/\/+$/, ""));
  const vorschau = new URLSearchParams(window.location.search).get("vorschau") === "1";
  // E-700: Beim ersten Aufruf liegt der Artikel schon im HTML. Der Text steht sofort da, für Leser und für Google.
  const [vorab] = useState(() => (vorschau ? null : ratgeberVorab(slug)));
  const [a, setA] = useState<Artikel | null>(vorab?.artikel ?? null);
  const [weitere, setWeitere] = useState<Weiterer[]>(vorab?.weitere ?? []);
  const [fehler, setFehler] = useState<string | null>(null);
  const [aktiv, setAktiv] = useState<string>("");
  const [fortschritt, setFortschritt] = useState(0);
  const inhaltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Der mitgelieferte Artikel genügt: kein zweiter Abruf, nur der Kopf der Seite.
    if (vorab && vorab.artikel.slug === slug && !vorschau) { setA(vorab.artikel); setWeitere(vorab.weitere); kopfSetzen(vorab.artikel); return () => { document.getElementById("rg-ld")?.remove(); }; }
    fetch(`/api/fiaon/ratgeber/${encodeURIComponent(slug)}${vorschau ? "?vorschau=1" : ""}`).then(async (r) => {
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) { setFehler(j?.error || "Diesen Ratgeber gibt es nicht."); return; }
      // E-439: Business-Artikel wohnen in der Business-Welt (der Server leitet /ratgeber/<slug> dafür per 301 um).
      if (j.artikel?.bereich === "business" && !vorschau) { window.location.replace(businessArtikelPfad(j.artikel.slug, j.artikel.sprache)); return; }
      setA(j.artikel); setWeitere(j.weitere || []); kopfSetzen(j.artikel);
    }).catch(() => { if (!ratgeberVorab(slug)) setFehler("Der Ratgeber ist gerade nicht erreichbar."); });
    return () => { document.getElementById("rg-ld")?.remove(); };
  }, [slug, vorschau]);

  const html = useMemo(() => (a ? markdownZuHtml(a.inhalt) : ""), [a]);
  const toc = useMemo(() => (a ? inhaltsverzeichnis(a.inhalt) : []), [a]);

  // Aktiver Abschnitt + Lesefortschritt (die App scrollt in #root → Scroll im Capture-Modus)
  useEffect(() => {
    if (!a) return;
    const fn = () => {
      const el = inhaltRef.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const gesamt = Math.max(1, r.height - window.innerHeight);
      setFortschritt(Math.min(1, Math.max(0, -r.top / gesamt)));
      const ueberschriften = Array.from(el.querySelectorAll<HTMLElement>("h2[id], h3[id]"));
      let akt = ""; for (const h of ueberschriften) { if (h.getBoundingClientRect().top <= 130) akt = h.id; }
      setAktiv(akt);
    };
    fn(); document.addEventListener("scroll", fn, { passive: true, capture: true });
    return () => document.removeEventListener("scroll", fn, { capture: true } as EventListenerOptions);
  }, [a]);

  const springen = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); history.replaceState(null, "", `#${id}`); };

  if (fehler) {
    return (
      <Dunkel seite="ratgeber" titel="Ratgeber" beschreibung="FIAON Ratgeber">
        <section className="dk-hero"><div className="dk-rahmen"><span className="dk-pille">Ratgeber</span><h1 className="dk-h1">Diesen Text gibt es nicht</h1><p className="dk-lead">{fehler}</p><div className="dk-knoepfe"><Knopf href="/ratgeber">Alle Ratgeber</Knopf></div></div></section>
      </Dunkel>
    );
  }
  if (!a) return <Dunkel seite="ratgeber" titel="Ratgeber" beschreibung="FIAON Ratgeber"><section className="dk-hero"><div className="dk-rahmen"><p className="dk-lead">Der Text wird geladen …</p></div></section></Dunkel>;

  // E-379: Für wen ist der Text? Business (FIAON Global) → eigene Wege, kein Privatkunden-Aufruf, Weiterlesen im Business-Rahmen.
  const business = a.bereich === "business" || a.kategorie === "firmen";
  // E-381: Der Antrag-Knopf nimmt das Thema mit („Erst Ihre Bonität. Dann Ihre Karte.").
  const einstieg = business ? null : einstiegAusThema(a.kategorie);
  const antragLink = antragLinkAusRatgeber(a.kategorie, a.slug);
  const weiterSuffix = business ? "?bereich=business" : "";

  return (
    <Dunkel seite="ratgeber" titel={a.metaTitel || a.titel} beschreibung={a.metaBeschreibung || a.teaser}>
      {/* Nach 80 Sekunden Lesezeit ein Angebot — nur auf einem ECHTEN Artikel,
          nicht auf der Fehlerseite. Genau dort war er beim ersten Einbau
          gelandet und deshalb nie zu sehen. */}
      {!business && <LeseAufruf kategorie={a.kategorie} slug={a.slug} />}
      <div className="rg-fortschritt" aria-hidden="true"><i style={{ width: `${fortschritt * 100}%` }} /></div>
      <section className="dk-hero rg-artikel-hero">
        <LichtBild motiv={motivZuBeitrag(a.slug, a.kategorie)} />
        <div className="dk-rahmen">
          <a href={business ? "/business/wissen" : `/ratgeber?kategorie=${a.kategorie}`} className="dk-pille" style={{ textDecoration: "none" }}>{KATEGORIEN[a.kategorie]?.label || "Ratgeber"} · {LANDKURZ[a.land] || a.land}</a>
          <h1 className="dk-h1">{a.titel}</h1>
          {a.untertitel && <p className="dk-lead">{a.untertitel}</p>}
          <div className="rg-meta">
            <span className="autorin"><img src={AUTORIN.bild} alt="" /><span>{AUTORIN.name}<small>{AUTORIN.rolle}</small></span></span>
            <span>{datum(a.veroeffentlichtAm || a.aktualisiertAm)}</span>
            {/* E-698: aufgefrischte und neu geschriebene Beiträge zeigen ihren Stand (derselbe Wert wie dateModified in den Suchdaten) */}
            {a.veroeffentlichtAm && a.aktualisiertAm && datum(a.aktualisiertAm) !== datum(a.veroeffentlichtAm) && <span>Aktualisiert am {datum(a.aktualisiertAm)}</span>}
            <span>{a.lesezeit} Min. Lesezeit</span>
            {vorschau && <span style={{ color: "#fcd34d" }}>Vorschau · {a.status}</span>}
          </div>
        </div>
      </section>

      <Licht>
        <div className="dk-rahmen">
          <div className="rg-leseraum">
            <aside className="rg-toc">
              <p>Inhalt</p>
              <ol>{toc.map((t) => <li key={t.id}><a href={`#${t.id}`} className={`${t.ebene === 3 ? "e3" : ""}${aktiv === t.id ? " aktiv" : ""}`} onClick={springen(t.id)}>{t.text}</a></li>)}</ol>
              {/* 05.10.2026, E-283: „Konto in zwei Minuten“ galt für den alten Antrag; im neuen dauern die Angaben rund fünf. */}
              {business
                ? <div className="rg-toc-cta"><a className="dk-knopf" href={globalGespraechPfad("de")}>Erst sprechen</a><small>FIAON Global · ein Auftrag, ein Ansprechpartner</small></div>
                : <div className="rg-toc-cta"><a className="dk-knopf" href={antragLink}>{einstieg ? EINSTIEG_TEXT[einstieg].knopf : "Antrag starten"}</a><small>{einstieg ? `${EINSTIEG_KNOPF_ZUSATZ} · Antrag in rund fünf Minuten` : "Antrag in rund fünf Minuten · jeder Schritt im Kundenbereich"}</small></div>}
            </aside>
            <article>
              <div ref={inhaltRef} className="rg-inhalt" dangerouslySetInnerHTML={{ __html: html }} />
              {business ? (
                <div className="rg-einschub">
                  <div><small>So übernimmt FIAON Global</small><b>Gesellschaft, Konto, Karten und Kapital – aus einer Hand.</b><p>Unser Team gründet Ihre US-Gesellschaft, beantragt EIN und ITIN, bereitet Konto und erste Firmenkarte vor und begleitet Sie bis zur Finanzierung – in einem Auftrag. Über Konto, Karte und Rahmen entscheidet allein das jeweilige Institut.</p></div>
                  <Knopf href={globalStartPfad(undefined, "de")}>Prüfung starten</Knopf>
                </div>
              ) : (
                <div className="rg-einschub">
                  <div><small>Was FIAON übernimmt</small><b>Einträge erklären, Schreiben versenden, Fristen halten.</b><p>Ihre kostenlose Datenkopie fordern Sie selbst an und laden sie hoch. Für neue Paketkunden ist die FIAON-Bonitätsauswertung aus Ihren Kontoauszügen im Paket enthalten – der Schritt vor dem Link unserer Partnerbank für Ihren Kartenantrag.</p></div>
                  <Knopf href={antragLink}>{einstieg ? EINSTIEG_TEXT[einstieg].knopf : "Konto eröffnen"}</Knopf>
                </div>
              )}
              {a.faq.length > 0 && (
                <section className="rg-faq">
                  <h2>Häufige Fragen</h2>
                  {a.faq.map((f) => <details key={f.frage}><summary>{f.frage}</summary><p>{f.antwort}</p></details>)}
                </section>
              )}
              {/* E-296 (06.10.2026): ein Beitrag von Instagram, der zum Thema passt — sonst nichts. */}
              {!business && <SozialBeitrag kategorie={a.kategorie} schlagworte={a.schlagworte} />}
              <div className="rg-autorin">
                <img src={AUTORIN.bild} alt={AUTORIN.name} />
                <div><small>{AUTORIN.rolle}</small><b>{AUTORIN.name}</b><p>{AUTORIN.kurz}</p></div>
              </div>
              {business
                ? <p className="rg-hinweis">Dieser Text informiert allgemein über Recht, Steuern und Finanzierung und ersetzt nicht die Prüfung im Einzelfall durch Anwalt oder Steuerberater. FIAON Global plant, bereitet vor und begleitet – über Konto, Karte, Rahmen und Darlehen entscheidet immer das jeweilige Institut. Stand: {datum(a.aktualisiertAm)}.</p>
                : <p className="rg-hinweis">Dieser Text informiert allgemein über Rechte und Abläufe rund um Auskunfteien und ersetzt keine Rechtsberatung im Einzelfall. FIAON erklärt Einträge aus Ihrer selbst angeforderten Datenkopie und bereitet Schreiben vor – über Konto, Karte und Rahmen entscheidet immer die Bank. Stand: {datum(a.aktualisiertAm)}.</p>}
              {weitere.length > 0 && (
                <section className="rg-weitere">
                  <h2>Weiterlesen</h2>
                  <div className="rg-liste" style={{ marginTop: 0 }}>
                    {weitere.map((w) => (
                      <a key={w.slug} href={`/ratgeber/${w.slug}${weiterSuffix}`} className="rg-karte">
                        <div className="rg-kopfzeile"><span>{KATEGORIEN[w.kategorie as keyof typeof KATEGORIEN]?.label || w.kategorie}</span><span className="land">{LANDKURZ[w.land] || w.land}</span></div>
                        <h3>{w.titel}</h3><p>{w.teaser}</p>
                        <div className="rg-karte-fuss"><span>{w.lesezeit} Min.</span><b>Lesen →</b></div>
                      </a>
                    ))}
                  </div>
                </section>
              )}
            </article>
          </div>
        </div>
      </Licht>

      {business
        ? <Zwischenruf text="Sie planen eine US-Gesellschaft, ein US-Konto oder den Weg zu Firmenkarten und Kapital? Starten Sie Ihre Prüfung online – Ihr Honorar sehen Sie sofort." knopf="Prüfung starten" href={globalStartPfad(undefined, "de")} still={{ knopf: "Alle Beiträge", href: "/business/wissen" }} />
        : <Zwischenruf text="Sie möchten wissen, welche Ihrer Einträge angreifbar sind? Laden Sie Ihre kostenlose Datenkopie hoch – FIAON erklärt die Einträge und bereitet die Schreiben vor." knopf={einstieg ? EINSTIEG_TEXT[einstieg].knopf : "Konto eröffnen"} href={antragLink} still={{ knopf: "Alle Ratgeber", href: "/ratgeber" }} />}
    </Dunkel>
  );
}
