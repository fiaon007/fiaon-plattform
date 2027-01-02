// ═══════════════════════════════════════════════════════════════════════════
// Ratgeber für Suchmaschinen: index.html mit fertigem Kopf und Inhalt (23.08.2026)
//
// Justin: „SEO muss 100 % erfüllt sein, indexiert, wir müssen durch die Decke."
// Eine reine Single-Page-App liefert Google zuerst eine leere Seite; der Text
// kommt erst per JavaScript. Hier bekommt jeder Aufruf von /ratgeber und
// /ratgeber/:slug die index.html MIT Titel, Beschreibung, Canonical, Open Graph,
// JSON-LD (Article, FAQPage, BreadcrumbList) und dem vollständigen Artikel-HTML
// im #root — der Crawler liest den Text sofort, React übernimmt danach.
// ═══════════════════════════════════════════════════════════════════════════
import { sqlPool } from "./db-pool";
import { markdownZuHtml, textAusMarkdown } from "@shared/fiaon-markdown";
import { AUTORIN, KATEGORIEN } from "@shared/fiaon-ratgeber";

const esc = (s: string) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// 25.08.2026: Hier stand "https://www.fiaon.com". GEMESSEN: www antwortet mit
// 301 auf die Adresse ohne www — jede Sitemap-Zeile und jedes Canonical
// schickte Google also erst durch eine Umleitung. Eine Adresse, eine Wahrheit.
import { BASIS, beschreibungKuerzen, organisationLd, globalOrganisationLd, websiteLd, indexHtml, kopfEinsetzen, seoRahmen, seoRahmenBusiness, businessKopf } from "./fiaon-seiten-seo";
import { businessArtikelPfad } from "@shared/fiaon-business-artikel";
import { titelPixel, TITEL_MAX_PX } from "@shared/fiaon-pixel";
import { ogArtikelSchluessel, ogBusinessBild } from "@shared/fiaon-og-business-regeln";
// E-530 Korb A2: Thema, verwandte Beiträge, Weiterlesen, Kasten „Verantwortlich“ — und die Liste der Redaktion aus dem Speicher.
import { verwandteBeitraege, weiterlesenFuer, verantwortlichTeile, redaktionDatum, redaktionQuellen, schlagworteLesen, REDAKTION_WORTE, type RedaktionsEintrag } from "@shared/fiaon-business-artikel";
import { businessArtikel, businessArtikelGeladen, businessArtikelLaden, type BusinessArtikel } from "./fiaon-business-artikel-liste";
import { bildFuerSeite } from "./fiaon-link-vorschau";
import { SEO_SEITEN } from "@shared/fiaon-seo-seiten";
import { globalSeite } from "@shared/fiaon-global-seiten/alle";
import { gruenderVerweis } from "@shared/fiaon-gruender";
import { ensureRatgeberTabelle, zeile, artikelOeffentlich } from "./fiaon-ratgeber-redaktion";
import { RATGEBER_UMZUG, ratgeberUmzugsziel } from "./fiaon-ratgeber-neufassungen";
import { nachbarnVon, ratgeberKastenHtml } from "./fiaon-ratgeber-liste";

// Titel für die Trefferliste: höchstens 60 Zeichen. Der Report vom 02.09.
// fand 20 Artikel „zu lang" — jeder trug „· FIAON Ratgeber" (17 Zeichen)
// hinter einem ohnehin 50–65 Zeichen langen Titel. Jetzt: die Marke nur,
// wenn sie noch hineinpasst; ein bereits enthaltenes „| FIAON" wird nicht
// verdoppelt.
export function ratgeberTitel(roh: string): string {
  const t = String(roh ?? "").replace(/\s*[|·—-]\s*FIAON( Ratgeber)?\s*$/i, "").trim();
  return t.length <= 51 ? `${t} | FIAON` : t;
}

export async function ratgeberSeitenHtml(slug: string | null): Promise<string | null> {
  const html = indexHtml(slug ? `/ratgeber/${slug}` : "/ratgeber"); if (!html) return null;
  await ensureRatgeberTabelle();
  if (!slug) {
    // E-379: Die Privat-Seite zeigt nur Privat-Artikel auf Deutsch — Business steht auf /business/wissen (dieselbe Regel wie der Client).
    const rows = (await sqlPool`SELECT slug, titel, teaser, kategorie, published_at, updated_at FROM fiaon_ratgeber WHERE status = 'veroeffentlicht' AND bereich = 'privat' AND sprache = 'de' ORDER BY published_at DESC LIMIT 500`) as any[];
    // E-700: nach Thema geordnet und ohne Kappung bei 100 — ab dem 101. Beitrag hätten die ältesten sonst keinen Link von der Übersicht mehr.
    const liste = (Object.keys(KATEGORIEN) as (keyof typeof KATEGORIEN)[]).map((k) => ({ k, r: rows.filter((r) => r.kategorie === k) })).concat([{ k: "grundlagen" as const, r: rows.filter((r) => !(r.kategorie in KATEGORIEN)) }])
      .filter((g) => g.r.length).map((g) => `<section><h2>${esc(KATEGORIEN[g.k].label)}</h2><ul>${g.r.map((r) => `<li><a href="/ratgeber/${esc(r.slug)}">${esc(r.titel)}</a><p>${esc(r.teaser)}</p></li>`).join("")}</ul></section>`).join("");
    const inhalt = `<main><article><h1>Ratgeber: Bonität verstehen – SCHUFA, KSV, CRIF</h1><p>Welche Einträge angreifbar sind, wie die kostenlose Auskunft funktioniert, was trotz Eintrag realistisch ist – geprüft, ehrlich, ohne Versprechen. Für Deutschland, Österreich und die Schweiz.</p>${liste}${pfeilerLinks()}</article></main>`;
    const ld = [
      // E-530 A12 (25.11.2026): ohne subOrganization — der Knoten #fiaon-global steht auf Privat-Seiten nicht (Verweis ins Leere);
      // der WebSite-Knoten steht wie auf jeder vorgerenderten Seite.
      organisationLd(undefined, { globalKnoten: false }), websiteLd(),
      { "@context": "https://schema.org", "@type": "CollectionPage", name: "FIAON Ratgeber", url: `${BASIS}/ratgeber`, inLanguage: "de",
        hasPart: rows.map((r) => ({ "@type": "Article", headline: r.titel, url: `${BASIS}/ratgeber/${r.slug}`, datePublished: r.published_at })) },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "FIAON", item: `${BASIS}/privat` }, { "@type": "ListItem", position: 2, name: "Ratgeber", item: `${BASIS}/ratgeber` }] },
    ];
    return kopfEinsetzen(html, { titel: "Ratgeber: SCHUFA, Bonität, Inkasso erklärt | FIAON", beschreibung: "SCHUFA-Eintrag löschen, Auskunft kostenlos anfordern, Kreditkarte trotz Eintrag, KSV und CRIF – geprüfte Ratgeber von FIAON, ehrlich und ohne Versprechen.", url: `${BASIS}/ratgeber`, ld })
      .replace('<div id="root"></div>', `<div id="root"><div class="vorab">${seoRahmen().kopf}${inhalt}${seoRahmen().fuss}</div></div>`);
  }
  const [a] = (await sqlPool`SELECT * FROM fiaon_ratgeber WHERE slug = ${slug} AND status = 'veroeffentlicht' LIMIT 1`) as any[];
  if (!a) return null;
  const faq = (typeof a.faq === "string" ? JSON.parse(a.faq) : a.faq) || [];
  const schlag = (typeof a.schlagworte === "string" ? JSON.parse(a.schlagworte) : a.schlagworte) || [];
  const url = `${BASIS}/ratgeber/${a.slug}`;
  const kat = (KATEGORIEN as any)[a.kategorie]?.label || "Ratgeber";
  // E-379: Business-Artikel hängen in der Business-Welt — Brotkrumen FIAON Global › Wissen.
  const business = a.bereich === "business";
  // 29.10.2026 (E-461): FIAON Global beginnt auf fiaon.com/, die Privat-Welt auf /privat.
  const krume1 = business ? { name: "FIAON Global", pfad: "/" } : { name: "FIAON", pfad: "/privat" };
  const krume2 = business ? { name: "Wissen", pfad: "/business/wissen" } : { name: "Ratgeber", pfad: "/ratgeber" };
  const body = markdownZuHtml(a.inhalt);
  const faqHtml = faq.length ? `<section><h2>Häufige Fragen</h2>${faq.map((f: any) => `<h3>${esc(f.frage)}</h3><p>${esc(f.antwort)}</p>`).join("")}</section>` : "";
  // E-700: die passenden Nachbarn aus dem Link-Netz (dieselben zeigt die Seite unter „Weiterlesen“), dazu der Stand, wenn der Beitrag später geändert wurde.
  const nachbarn = business ? [] : await nachbarnVon(a.slug);
  const tag = (d: any) => new Date(d).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" });
  const stand = a.published_at && tag(a.updated_at) !== tag(a.published_at) ? ` · Aktualisiert am ${tag(a.updated_at)}` : "";
  const inhalt = `<main><article><p><a href="${krume1.pfad}">${krume1.name}</a> › <a href="${krume2.pfad}">${krume2.name}</a> › ${esc(kat)}</p><h1>${esc(a.titel)}</h1>${a.untertitel ? `<p>${esc(a.untertitel)}</p>` : ""}<p>Von ${esc(AUTORIN.name)}, ${esc(AUTORIN.rolle)} · ${tag(a.published_at || a.updated_at)}${stand} · ${a.lesezeit} Min. Lesezeit</p>${body}${faqHtml}${ratgeberKastenHtml("Passende Ratgeber", nachbarn)}${pfeilerLinks(a.kategorie)}</article></main>`;
  const ld = [
    // E-530 A12: wie oben — ohne Verweis auf #fiaon-global, den es auf dieser Seite nicht gibt; der WebSite-Knoten auf jeder Seite.
    organisationLd(undefined, { globalKnoten: false }), websiteLd(),
    { "@context": "https://schema.org", "@type": "Article", headline: a.titel, description: a.teaser, inLanguage: "de", datePublished: a.published_at, dateModified: a.updated_at,
      author: { "@type": "Person", name: AUTORIN.name, jobTitle: AUTORIN.rolle }, publisher: { "@id": `${BASIS}/#organisation` },
      mainEntityOfPage: url, keywords: schlag.join(", "), articleSection: kat, wordCount: textAusMarkdown(a.inhalt).split(" ").length },
    faq.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f: any) => ({ "@type": "Question", name: f.frage, acceptedAnswer: { "@type": "Answer", text: f.antwort } })) } : null,
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: krume1.name, item: `${BASIS}${krume1.pfad === "/" ? "" : krume1.pfad}` }, { "@type": "ListItem", position: 2, name: krume2.name, item: `${BASIS}${krume2.pfad}` }, { "@type": "ListItem", position: 3, name: a.titel, item: url }] },
  ].filter(Boolean);
  // 27.10.2026 (E-439): Business-Artikel tragen ein Bild der Business-Welt (eigenes oder das Redaktionsbild) —
  // vorher erbten sie das Bonitäts-Bild aus index.html, auch wenn man sie auf LinkedIn teilte.
  // E-631 (23.12.2026): Jeder Artikel trägt ein Bild mit seiner eigenen Überschrift; ein von Hand gebautes Business-Bild geht vor.
  const bild = (business ? ogBusinessBild(ogArtikelSchluessel(a.slug), String(a.titel)) : null) ?? { url: bildFuerSeite(url, a.titel, { global: business }), alt: String(a.titel) };
  const fertig = kopfEinsetzen(html, { titel: ratgeberTitel(a.meta_titel || a.titel), beschreibung: beschreibungKuerzen(a.meta_beschreibung || a.teaser), url, ld,
    og: { type: "article", erschienen: new Date(a.published_at || a.updated_at).toISOString(), geaendert: new Date(a.updated_at).toISOString() }, bild: bild.url, bildAlt: bild.alt });
  // E-700: Die Artikeldaten reisen wie bei den Business-Beiträgen (E-530) im HTML mit, außerhalb von #root. Ohne sie zeigte die Seite beim Start
  // „Der Text wird geladen …“, bis /api/ antwortet — Google sah im November auf vier Beiträgen nur das und hielt sie für Duplikate.
  const daten = JSON.stringify({ ok: true, artikel: artikelOeffentlich(zeile(a)), weitere: nachbarn.map((n) => ({ slug: n.slug, titel: n.titel, teaser: n.teaser, kategorie: n.kategorie, land: n.land, lesezeit: n.lesezeit, veroeffentlichtAm: n.erschienen })) })
    .replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  return fertig.replace("</body>", () => `<script type="application/json" id="fiaon-ratgeber-daten">${daten}</script></body>`)
    .replace('<div id="root"></div>', () => `<div id="root"><div class="vorab">${seoRahmen().kopf}${inhalt}${seoRahmen().fuss}</div></div>`);
}

// ── Weiterlesen: von jedem Artikel zu den Pfeilern und Werkzeugen ────────────
// Der Report vom 02.09. zählte 90 Seiten mit „sehr wenigen internen Links".
// 46 Artikel, die auf die Pfeilerseiten zeigen, sind die stärkste interne
// Verlinkung, die dieses Haus hat — und sie kostet nichts.
const PFEILER_JE_KATEGORIE: Record<string, string[]> = {
  eintraege: ["/schufa-eintrag-loeschen", "/eintrag-verjaehrung", "/werkzeuge/eintrag-pruefen", "/werkzeuge/loeschfrist"],
  auskunft: ["/bonitaetsauskunft-beantragen", "/selbstauskunft-checkliste", "/werkzeuge/selbstauskunft", "/auskunfteien"],
  score: ["/schufa-score-verstehen", "/bonitaet-verbessern", "/schufa-neutral-anfragen", "/ratenzahlung-und-bonitaet"],
  inkasso: ["/inkasso-brief-erhalten", "/werkzeuge/inkassokosten", "/werkzeuge/verjaehrung", "/eintrag-verjaehrung"],
  kredit: ["/kredit-ohne-schufa", "/werkzeuge/kreditrechner", "/werkzeuge/umschuldung", "/schufa-neutral-anfragen"],
  karte: ["/kreditkarte", "/girokonto-trotz-negativer-bonitaet", "/werkzeuge/karten-check", "/privatkunden"],
  grundlagen: ["/schufa-score-verstehen", "/auskunfteien", "/glossar-bonitaet", "/werkzeuge"],
  at: ["/oesterreich", "/auskunfteien", "/werkzeuge/selbstauskunft", "/werkzeuge/eintrag-pruefen"],
  ch: ["/schweiz", "/auskunfteien", "/werkzeuge/selbstauskunft", "/werkzeuge/verjaehrung"],
};
const PFEILER_STANDARD = ["/schufa-eintrag-loeschen", "/bonitaet-verbessern", "/werkzeuge", "/glossar-bonitaet"];
// E-379: Business-Artikel verweisen in die Business-Welt (FIAON Global), nie auf die Privat-Seiten.
const PFEILER_BUSINESS = ["/business/wissen", "/business/us-firmengruendung", "/business/firmenkarten-kapital", "/business/kosten"];

function pfeilerLinks(kategorie?: string): string {
  if (kategorie === "firmen") {
    const eintraege = PFEILER_BUSINESS.map((p) => globalSeite(p)).filter(Boolean)
      .map((s) => `<li><a href="${esc(s!.pfad)}">${esc(`${s!.h1}${s!.h1b ? ` ${s!.h1b}` : ""}`)}</a> – ${esc(s!.seo.beschreibung)}</li>`).join("");
    return `<nav aria-label="Weiterlesen"><h2>Weiterlesen</h2><ul>${eintraege}</ul></nav>`;
  }
  const pfade = PFEILER_JE_KATEGORIE[kategorie ?? ""] ?? PFEILER_STANDARD;
  const eintraege = pfade.map((p) => SEO_SEITEN[p]).filter(Boolean)
    .map((s) => `<li><a href="${esc(s.pfad)}">${esc(s.h1)}</a> – ${esc(s.beschreibung)}</li>`).join("");
  return `<nav aria-label="Weiterlesen"><h2>Weiterlesen</h2><ul>${eintraege}</ul></nav>`;
}

// ═══════════════════════════════════════════════════════════════════════════
// BUSINESS-ARTIKEL IN DER BUSINESS-WELT (27.10.2026, E-439)
// Die Tagesartikel für Unternehmer (bereich business) hingen unter /ratgeber/<slug> im Rahmen der Privatkunden,
// mit Bonitäts-Bild, deutscher Sprache auch für englische Texte und einer Verbraucher-Redakteurin als Autorin.
// Jetzt: eigene Adresse (shared/fiaon-business-artikel.ts), Kopf und Fuß von FIAON Global, Sprache des Artikels,
// Autor und Herausgeber „FIAON Global“ (#fiaon-global), eigenes Vorschaubild. /ratgeber/<slug> leitet 301 hierher.
// ═══════════════════════════════════════════════════════════════════════════
const PFEILER_BUSINESS_EN = ["/en/business/knowledge", "/en/business/us-company-formation", "/en/business/us-business-credit-cards", "/en/business/costs"];

/** „Titel — FIAON Global“, solange es unter die Pixelgrenze passt; sonst der Titel allein. */
export function businessTitel(roh: string): string {
  const t = String(roh ?? "").replace(/\s*[|·—-]\s*FIAON( Global| Ratgeber)?\s*$/i, "").trim();
  const mit = `${t} — FIAON Global`;
  return titelPixel(mit) <= TITEL_MAX_PX ? mit : t;
}

/** Umgezogene Privat-Beiträge (E-698): die neue Adresse, sonst null. Fragt die Tabelle nur, wenn der Slug auf der Umzugsliste steht. */
export async function ratgeberUmzug(slug: string): Promise<string | null> {
  if (!Object.prototype.hasOwnProperty.call(RATGEBER_UMZUG, slug)) return null;
  await ensureRatgeberTabelle();
  return ratgeberUmzugsziel(sqlPool, slug);
}

/** Wohin gehört ein Artikel? Business-Artikel → ihre Business-Adresse, sonst null (bleibt unter /ratgeber). */
export async function businessArtikelZiel(slug: string): Promise<string | null> {
  await ensureRatgeberTabelle();
  const [a] = (await sqlPool`SELECT bereich, sprache, status FROM fiaon_ratgeber WHERE slug = ${slug} LIMIT 1`) as any[];
  if (!a || a.status !== "veroeffentlicht" || a.bereich !== "business") return null;
  return businessArtikelPfad(slug, a.sprache);
}

/** Vorab-HTML eines Business-Artikels — oder eine Umleitung, wenn die Sprache der Adresse nicht passt. */
export async function businessArtikelHtml(slug: string, sprache: "de" | "en"): Promise<{ html: string } | { umleiten: string } | null> {
  const html = indexHtml(businessArtikelPfad(slug, sprache)); if (!html) return null;
  await ensureRatgeberTabelle();
  const [a] = (await sqlPool`SELECT * FROM fiaon_ratgeber WHERE slug = ${slug} AND status = 'veroeffentlicht' LIMIT 1`) as any[];
  if (!a || a.bereich !== "business") return null;
  const sp: "de" | "en" = a.sprache === "en" ? "en" : "de";
  if (sp !== sprache) return { umleiten: businessArtikelPfad(slug, sp) };
  // E-530 Korb A2: die Liste der Redaktion (Speicher; direkt nach dem Start einmal geladen) — für „Verwandte Beiträge“.
  // Nur warten, wenn sie noch nie geladen wurde (eine leere Sprache ist eine Antwort; nach einem Fehler wartet das Laden selbst).
  if (!businessArtikelGeladen()) await businessArtikelLaden();
  // Das Sprachpaar (A6 e) prüft die Schwester direkt in der Tabelle — nicht in der gekappten Liste (Nachprüfung 25.11.: fiele eine
  // der beiden aus dem Fenster, stünde hreflang nur noch auf einer Seite). Ein Abruf über den eindeutigen Slug.
  const zeiger = a.schwester_slug ? String(a.schwester_slug) : "";
  const schwestern = zeiger ? ((await sqlPool`SELECT slug, sprache, schwester_slug FROM fiaon_ratgeber
      WHERE slug = ${zeiger} AND status = 'veroeffentlicht' AND bereich = 'business' LIMIT 1`) as any[])
    .map((r): SchwesterZeile => ({ slug: String(r.slug), sprache: r.sprache === "en" ? "en" : "de", schwester: r.schwester_slug ? String(r.schwester_slug) : null })) : [];
  return { html: businessArtikelVorab(html, a, businessArtikel(sp), schwestern) };
}

/** Was das Sprachpaar von einem Beitrag braucht: Slug, Sprache und sein eigener Zeiger zurück. */
export type SchwesterZeile = Pick<BusinessArtikel, "slug" | "sprache" | "schwester">;

/**
 * Das Vorab-HTML eines Business-Beitrags aus seiner Datenbankzeile (`a`, SELECT *) — rein, ohne Datenbank (E-530 Korb A2:
 * so prüft scripts/pruef-e530-a2-redaktion.ts denselben Weg). `liste` = Beiträge derselben Sprache, `kandidaten` = mögliche
 * Schwestern (die Zeile aus schwester_slug; der Prüfstand gibt seine ganze Liste).
 */
export function businessArtikelVorab(html: string, a: any, liste: readonly BusinessArtikel[], kandidaten: readonly SchwesterZeile[]): string {
  const slug = String(a.slug);
  const sp: "de" | "en" = a.sprache === "en" ? "en" : "de";
  const en = sp === "en";
  const pfad = businessArtikelPfad(slug, sp);
  const url = `${BASIS}${pfad}`;
  // 29.10.2026 (E-461): die Wurzel von FIAON Global ist die Startseite (/ und /en).
  const wurzel = en ? "/en" : "/";
  const hub = en ? "/en/business/knowledge" : "/business/wissen";
  const faq = (typeof a.faq === "string" ? JSON.parse(a.faq) : a.faq) || [];
  const schlag = (typeof a.schlagworte === "string" ? JSON.parse(a.schlagworte) : a.schlagworte) || [];
  const kat = (KATEGORIEN as any)[a.kategorie]?.label || (en ? "Knowledge" : "Wissen");
  const datum = new Date(a.published_at || a.updated_at).toLocaleDateString(en ? "en-GB" : "de-DE", { day: "numeric", month: "long", year: "numeric" });
  const erschienen = new Date(a.published_at || a.updated_at).toISOString();
  const byline = en ? `FIAON Global editorial team · ${datum} · ${a.lesezeit} min read` : `Redaktion FIAON Global · ${datum} · ${a.lesezeit} Min. Lesezeit`;
  // ── E-530 Korb A2 (25.11.2026, Gesamtprüfung A6 b, c, e und A9) ──────────────────────────────────────────────────────────
  // Thema aus Titel und Schlagworten (shared/fiaon-business-artikel.ts): „Weiterlesen“ nach Thema statt immer derselben vier
  // Seiten, drei „Verwandte Beiträge“, das Sprachpaar aus schwester_slug, oben „Aktualisiert am“ und unten „Verantwortlich“.
  // Nachprüfung 25.11.: „Zuletzt geprüft am“ erst, wenn die Faktenprobe aus B5 läuft (dann mit deren Datum, nicht updated_at) —
  // bis dahin prüft die Redaktion nur Wortwahl, Länge, Abschnitte und Fragen. „mit Quelle“ nur, wenn der Beitrag Quellen hat.
  const stand = new Date(a.updated_at || a.published_at).toISOString().slice(0, 10);
  const eintrag: RedaktionsEintrag = { slug: a.slug, titel: a.titel, sprache: sp, erschienen: erschienen.slice(0, 10), schlagworte: schlagworteLesen(a.schlagworte), land: a.land ?? null };
  const verwandt = verwandteBeitraege(eintrag, liste, 3);
  const weiterPfade = weiterlesenFuer(eintrag, sp);
  const weiterSeiten = weiterPfade.map((p) => globalSeite(p)).filter(Boolean);
  // Fehlt eine Seite des Themas im Register (umbenannt), bleiben die bisherigen vier — nie ein leeres „Weiterlesen“.
  const weiter = (weiterSeiten.length === 4 ? weiterSeiten : (en ? PFEILER_BUSINESS_EN : PFEILER_BUSINESS).map((p) => globalSeite(p)).filter(Boolean))
    .map((s) => `<li><a href="${esc(s!.pfad)}">${esc(`${s!.h1}${s!.h1b ? ` ${s!.h1b}` : ""}`)}</a> – ${esc(s!.seo.beschreibung)}</li>`).join("");
  const w = REDAKTION_WORTE[sp];
  const verwandtHtml = verwandt.length ? `<nav aria-label="${esc(w.verwandt)}"><h2>${esc(w.verwandt)}</h2><ul>${verwandt.map((v) => `<li><a href="${esc(businessArtikelPfad(v.slug, v.sprache))}">${esc(v.titel)}</a></li>`).join("")}</ul></nav>` : "";
  const vt = verantwortlichTeile(sp, stand, redaktionQuellen(a.inhalt).length > 0);
  const verantwortlichHtml = `<aside aria-label="${esc(w.verantwortlich)}"><h2>${esc(w.verantwortlich)}</h2><p>${esc(vt.vor)}<a href="${esc(vt.pfad)}">${esc(vt.name)}</a>${esc(vt.nach)}</p></aside>`;
  // Sprachpaar (A6 e): nur wenn die Schwester veröffentlicht ist, in der anderen Sprache steht und zurück auf diesen Beitrag zeigt.
  const zeiger = a.schwester_slug ? String(a.schwester_slug) : "";
  const schwester = zeiger ? kandidaten.find((x) => x.slug === zeiger && x.sprache !== sp && x.schwester === slug) ?? null : null;
  const schwesterUrl = schwester ? `${BASIS}${businessArtikelPfad(schwester.slug, schwester.sprache)}` : null;
  const alternativen = schwesterUrl ? { de: en ? schwesterUrl : url, en: en ? url : schwesterUrl } : undefined;
  const faqHtml = faq.length ? `<section><h2>${en ? "Frequently asked questions" : "Häufige Fragen"}</h2>${faq.map((f: any) => `<h3>${esc(f.frage)}</h3><p>${esc(f.antwort)}</p>`).join("")}</section>` : "";
  const inhalt = `<main><nav aria-label="${en ? "Breadcrumbs" : "Brotkrumen"}"><ol><li><a href="${wurzel}">FIAON Global</a></li><li><a href="${hub}">${en ? "Knowledge" : "Wissen"}</a></li></ol></nav><article><h1>${esc(a.titel)}</h1>${a.untertitel ? `<p>${esc(a.untertitel)}</p>` : ""}<p>${esc(byline)}</p><p>${esc(w.aktualisiert(redaktionDatum(stand, sp)))}</p>${markdownZuHtml(a.inhalt)}${faqHtml}${verwandtHtml}${verantwortlichHtml}<nav aria-label="${en ? "Read on" : "Weiterlesen"}"><h2>${en ? "Read on" : "Weiterlesen"}</h2><ul>${weiter}</ul></nav></article></main>`;
  const bild = ogBusinessBild(ogArtikelSchluessel(slug), String(a.titel)) ?? { url: bildFuerSeite(url, a.titel, { global: true }), alt: String(a.titel) }; // E-631
  const ld = [
    // E-530 (25.11.2026, Prüfung A2): die Business-Fassung des Firmenblocks — vorher trugen alle Global-Beiträge die Privat-Fassung
    // („Betriebssystem für Bonität … Konto- und Kartenanträge … Deutschland, Österreich und die Schweiz“), auf EN-Seiten deutsch.
    organisationLd("business", { sprache: sp }), globalOrganisationLd(sp), websiteLd(),
    { "@context": "https://schema.org", "@type": "Article", "@id": `${url}#seite`, headline: a.titel, description: a.teaser, inLanguage: sp, datePublished: a.published_at, dateModified: a.updated_at,
      author: { "@id": `${BASIS}/#fiaon-global` }, publisher: { "@id": `${BASIS}/#fiaon-global` }, mainEntityOfPage: url, image: bild.url,
      // E-530 (25.11.2026): verantwortlich ist der Director (die Person auf /justin-schwarzott); Verfasser bleibt die Redaktion.
      accountablePerson: gruenderVerweis(),
      // E-530 Korb A2 (A6 e): das Sprachpaar auch im Datenblock — die deutsche Fassung ist das Original, die englische die Übersetzung.
      ...(schwesterUrl ? (en ? { translationOfWork: { "@id": `${schwesterUrl}#seite` } } : { workTranslation: { "@id": `${schwesterUrl}#seite` } }) : {}),
      keywords: schlag.join(", "), articleSection: kat, wordCount: textAusMarkdown(a.inhalt).split(" ").length },
    faq.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f: any) => ({ "@type": "Question", name: f.frage, acceptedAnswer: { "@type": "Answer", text: f.antwort } })) } : null,
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "FIAON Global", item: `${BASIS}${wurzel}` },
      { "@type": "ListItem", position: 2, name: en ? "Knowledge" : "Wissen", item: `${BASIS}${hub}` },
      { "@type": "ListItem", position: 3, name: a.titel, item: url }] },
  ].filter(Boolean);
  const { kopf, fuss } = seoRahmenBusiness(sp);
  const out = businessKopf(kopfEinsetzen(html, {
    titel: businessTitel(a.meta_titel || a.titel), beschreibung: beschreibungKuerzen(a.meta_beschreibung || a.teaser), url, ld,
    og: { type: "article", erschienen, geaendert: new Date(a.updated_at).toISOString() }, sprache: sp, alternativen,
    bild: bild.url, bildAlt: bild.alt,
  }));
  // E-530 (25.11.2026, Prüfung A1): Die Artikeldaten reisen im Vorab-HTML mit (außerhalb von #root, React ersetzt nur #root).
  // So zeichnet der Browser — und Googlebot beim Darstellen — den Beitrag ohne Abruf von /api/. Dieselbe Auswahl wie die API.
  // E-530 Korb A2: dazu die drei verwandten Beiträge und die Schwester — der Browser zeigt sie ohne weiteren Abruf.
  const daten = JSON.stringify({
    ok: true, artikel: artikelOeffentlich(zeile(a)),
    verwandt: verwandt.map((v) => ({ slug: v.slug, titel: v.titel, sprache: v.sprache, erschienen: v.erschienen })),
    schwester: schwester ? { slug: schwester.slug, sprache: schwester.sprache, pfad: businessArtikelPfad(schwester.slug, schwester.sprache) } : null,
  })
    .replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  // Ersetzen immer über eine Funktion: Ein „$&“ oder „$'“ im Artikeltext würde sonst als Ersetzungsmuster gelesen.
  const mitDaten = out.replace("</body>", () => `<script type="application/json" id="fiaon-artikel-daten">${daten}</script></body>`);
  return mitDaten.replace('<div id="root"></div>', () => `<div id="root"><div class="vorab vorab-hell">${kopf}${inhalt}${fuss}</div></div>`);
}
