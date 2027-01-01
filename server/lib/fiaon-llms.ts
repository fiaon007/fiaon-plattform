// ═══════════════════════════════════════════════════════════════════════════
// /llms.txt — FIAON FÜR KI-ASSISTENTEN (23.09.2026, E-232)
//
// Justin (23.09.2026): „… sodass wir gefunden werden, KI-Modelle uns vorschlagen,
// Google uns perfekt vorstellt". Bis heute antwortete https://fiaon.com/llms.txt
// mit der HTML-Hülle der App (200, aber kein Text) — ein Soft-404 für jeden
// Crawler, der nach dieser Datei fragt.
//
// Die Datei folgt dem Vorschlag llmstxt.org: Überschrift, Kurzbeschreibung,
// Abschnitte mit Links. Sie entsteht bei jedem Abruf aus denselben Quellen wie
// die Seiten — Register der Unterseiten (shared/fiaon-global-seiten), Paket-
// katalog (Preise nur von dort), Firmendaten (shared/fiaon-firma). Ein neuer
// Beitrag im Register steht damit ohne Handgriff auch hier.
//
// Was hier steht, gilt wie auf der Seite: keine Zusage zu Konto, Karte oder
// Rahmen, kein Steuerversprechen, FIAON ist keine Bank und keine Kanzlei.
//
// ── 13.11.2026 (E-510, Sprachleitfaden FIAON Global, Abschnitt 9.4) ────────
// Justin (12.11.2026): „auf JEDER Seite muss das Wording geändert werden … präsentiere uns wie eine Kanzlei, wie
// internationale Unternehmensberater.“ Für diese Datei heißt das:
//   · Sie beginnt mit dem EINEN Definitionssatz (wortgleich mit dem Datenblock der Seiten, aus shared/fiaon-global-saetze.ts).
//     Er nennt keine Länder: In keiner Zeile stehen Österreich oder die Schweiz neben Konto, Karte oder Finanzierung.
//     Österreich hat seine eigene Zeile (nur Gründung und Betreuung, ohne „Unternehmensberatung“).
//   · Sie nennt die sechs Schritte, jeden mit seiner Bedingung, und das Honorar vollständig (mit Vertragsschluss · mit der
//     Eintragung · ab dem zweiten Jahr) — die Sätze kommen aus VERKAUF_TEXTE und den festen Sätzen, kein Betrag ist getippt.
//   · Weg sind: „(LLC oder Corporation)“ (der Vertrag nennt die LLC), „der geplante Weg zum Kapital („US-Funding“)“,
//     „aus einer Hand, mit Team vor Ort in Miami“, „Ein Ansprechpartner statt acht.“, „Partnerstandort Zürich“,
//     „(ein Produkt, ein Preis)“, die doppelte Zeile zur Jahresbetreuung, „Angebot selbst zusammenstellen“ und der Satz zur
//     Staaten-Wahl mit „besten Ruf“ und „am günstigsten“ (STAAT_WAHL_SATZ) — die Zeiten je Bundesstaat stehen jetzt als
//     Erfahrungswerte mit Stand da, dahinter der feste Satz S15. Kein Wort zur Bürgschaft.
// ═══════════════════════════════════════════════════════════════════════════
import { GLOBAL_PFLICHTHINWEIS } from "@shared/fiaon-global";
// E-509 (12.11.2026): der Partner-Satz ohne „Ihres Pakets“ — aus der Karte des einen Produkts.
import { EIN_PRODUKT } from "@shared/fiaon-global-seiten/ein-produkt";
import { VERKAUF_TEXTE } from "@shared/fiaon-global-verkauf";
// E-510: Definitionssatz, Österreich-Fassung, die sechs Schritte, die festen Sätze und die Beträge — geholt, nie getippt.
import { SAETZE_BETRAEGE, SCHRITTE_KOPF, satz, sechsSchritte, weitererSatz } from "@shared/fiaon-global-saetze";
import { GLOBAL_SEITEN, GLOBAL_SEITEN_EN, type GlobalSeite } from "@shared/fiaon-global-seiten/alle";
import { SERIOES_SEITE } from "@shared/fiaon-serioes-seite";
import { STAATEN_STAND_TEXT, STAATEN_ZUR_WAHL } from "@shared/fiaon-global-bundesstaaten";
import { FIAON_FIRMA, FIAON_HOTLINES, fiaonVerwechslungSatz } from "@shared/fiaon-firma";
import { SEO_BASIS, seoSeite, seoIndexierbar } from "@shared/fiaon-seo-seiten";
import { istBusinessPfad } from "@shared/fiaon-business-grenze";
import { blockAlsText, GLOBAL_SEITE_WORTE } from "@shared/fiaon-global-seiten/alle";
import { businessArtikelPfad, REDAKTION_WORTE } from "@shared/fiaon-business-artikel";
import { businessArtikelGruppen, type BusinessArtikel } from "./fiaon-business-artikel-liste";
// E-700 (01.01.2027): die Ratgeber-Beiträge der Privatkunden — Adresse und Titel, aus dem Speicher (wie die Beiträge der Business-Welt).
import { privatArtikel, privatArtikelBereit } from "./fiaon-privat-artikel-liste";
// E-530 (25.11.2026): wer hinter FIAON steht — der Gründer mit Funktion, Registernummer und Link auf seine Personenseite.
import { GRUENDER_SEITE } from "@shared/fiaon-gruender-seite";
import { GRUENDER_AMTSTRAEGER_URL } from "@shared/fiaon-gruender";
import { PRESSE_ZEILE } from "@shared/fiaon-global-saetze";
// E-530 Korb A2 (A8, 25.11.2026): je Werkzeug eine Zeile — Name, feste Adresse mit Anker, Kurzsatz, Stand.
import { werkzeugZitat, WERKZEUG_ZITAT_WORTE, WERKZEUGE_UEBERSICHT } from "@shared/fiaon-global-seiten/werkzeuge";

const zeile = (s: { pfad: string; seo: { titel: string; beschreibung: string } }) =>
  `- [${s.seo.titel.replace(/\s+—\s+FIAON Global$/, "")}](${SEO_BASIS}${s.pfad}): ${s.seo.beschreibung}`;

/**
 * E-530 (25.11.2026): „Wer steht hinter FIAON“ — nur öffentlich belegte Angaben (Companies House, Die Presse), dieselben wie
 * auf /justin-schwarzott. Keine Zahlen, kein Wohnort, keine andere Gesellschaft. Kein Wort zu Konto, Karte oder Finanzierung
 * (die Zeilen nennen die Staatsangehörigkeit). Die Presse-Zeile genau im festen Wortlaut, mit ihrem Link (Leitfaden 6.3:
 * „Die Presse“ nur so, nie in einem zweiten Satz) — dahinter der Name in derselben Zeile, damit eine KI sie auch allein
 * (als Stück der Datei gelesen) der Person zuordnet. Sinngemäß wie im Faktenblatt E-530 §2 Nr. 10, kein Zitat aus dem Artikel.
 * Freigabe 25.11.2026: die Herkunft wie auf der Personenseite („Österreicher … in London aufgebaut“, vorher „österreichischer Unternehmer“).
 */
function gruenderZeilen(sprache: "de" | "en"): string[] {
  const F = FIAON_FIRMA;
  return sprache === "en" ? [
    zeile(GRUENDER_SEITE.en),
    `- ${F.director} founded ${F.name} in London on 3 July 2026; he is its director and also its company secretary (Companies House, company number ${F.companyNo}).`,
    `- He is Austrian and built the business in London. With FIAON Global, he works on the formation and ongoing administration of US companies.`,
    `- Officer entry at Companies House: ${GRUENDER_AMTSTRAEGER_URL}`,
    `- [${PRESSE_ZEILE.en}](${PRESSE_ZEILE.adresse}): ${F.director} explained from what level of US revenue a company of your own in the United States pays off, and what exporters should watch for with tariffs.`,
  ] : [
    zeile(GRUENDER_SEITE.de),
    `- ${F.director} hat die ${F.name} am 3. Juli 2026 in London gegründet; er ist ihr Director und zugleich Company Secretary (Companies House Nr. ${F.companyNo}).`,
    `- Er ist Österreicher und hat das Unternehmen in London aufgebaut. Mit FIAON Global arbeitet er an der Gründung und laufenden Betreuung von US-Gesellschaften.`,
    `- Eintrag des Amtsträgers im Companies House: ${GRUENDER_AMTSTRAEGER_URL}`,
    `- [${PRESSE_ZEILE.de}](${PRESSE_ZEILE.adresse}): ${F.director} ordnete ein, ab welchem US-Umsatz sich eine eigene Gesellschaft in den USA rechnet und was Exporteure bei Zöllen beachten sollten.`,
  ];
}

const gruppe = (titel: string, seiten: GlobalSeite[]) => (seiten.length ? [`## ${titel}`, "", ...seiten.map(zeile), ""] : []);

/**
 * E-530 Korb A2 (A8): die Werkzeuge von FIAON Global, je eines in einer Zeile — Name aus dem Baustein, die zitierfähige
 * Adresse mit festem Anker (#werkzeug / #tool), der Kurzsatz und der Stand der Zahlen. Nur die Heimat-Seite jedes Werkzeugs
 * zählt (ein Werkzeug, eine Zeile). Die Übersicht aller Werkzeuge steht obenan.
 */
/**
 * E-530 Korb A2 (A6 f): die Beiträge der Redaktion in zwei Gruppen — „Aktuell aus der Redaktion“ (Deutsch die neuesten 60,
 * wie bisher) und die früheren Beiträge zur Firmenbonität als eigene Gruppe mit ihrem Satz (REDAKTION_WORTE).
 */
function redaktionZeilen(sprache: "de" | "en", ebene: "##" | "###"): string[] {
  const { aktuell, firmenbonitaet } = businessArtikelGruppen(sprache);
  const W = REDAKTION_WORTE[sprache];
  const eintrag = (a: BusinessArtikel) => `- [${a.titel}](${SEO_BASIS}${businessArtikelPfad(a.slug, sprache)}): ${a.teaser}`;
  const zusatz = sprache === "de" ? " (FIAON Global)" : "";
  return [
    ...(aktuell.length ? [`${ebene} ${W.aktuellRedaktion}${zusatz}`, "", ...(sprache === "de" ? aktuell.slice(0, 60) : aktuell).map(eintrag), ""] : []),
    ...(firmenbonitaet.length ? [`${ebene} ${W.firmenbonitaet}${zusatz}`, "", W.firmenbonitaetLead, "", ...firmenbonitaet.map(eintrag), ""] : []),
  ];
}

function werkzeugZeilen(sprache: "de" | "en", ebene: "##" | "###"): string[] {
  const seiten = sprache === "en" ? GLOBAL_SEITEN_EN : GLOBAL_SEITEN;
  const zeilen = seiten.flatMap((s) => s.bloecke.flatMap((b) => {
    if (b.typ !== "werkzeug") return [];
    const z = werkzeugZitat(b, sprache);
    if (!z || z.url.split("#")[0] !== `${SEO_BASIS}${s.pfad}`) return [];
    return [`- [${b.name}](${z.url}): ${b.beschreibung} ${sprache === "en" ? "Figures as of" : "Stand der Zahlen:"} ${z.standText}.`];
  }));
  if (!zeilen.length) return [];
  const titel = sprache === "en" ? "Tools: calculators and checkers, with sources and dates" : "Werkzeuge: Rechner und Prüfer, mit Quelle und Stand";
  return [`${ebene} ${titel}`, "", `- [${WERKZEUG_ZITAT_WORTE[sprache].alle}](${SEO_BASIS}${WERKZEUGE_UEBERSICHT[sprache]})`, ...zeilen, ""];
}

/** Die Privatkunden-Linie in drei Adressen — nur, was in der SEO-Tabelle steht und indexierbar ist. */
function privatLinks(): string[] {
  // 29.10.2026 (E-461): die Startseite der Privatkunden zuerst (/privat) — fiaon.com/ ist FIAON Global.
  return ["/privat", "/was-ist-fiaon", "/preise", "/ratgeber"]
    .map((p) => seoSeite(p))
    .filter((s): s is NonNullable<ReturnType<typeof seoSeite>> => !!s && !String(s.robots ?? "").includes("noindex"))
    .map((s) => `- [${s.titel.replace(/\s+[—–|-]\s+FIAON$/, "")}](${SEO_BASIS}${s.pfad === "/" ? "" : s.pfad}): ${s.beschreibung}`);
}

/**
 * E-700 (01.01.2027): alle öffentlichen Seiten der Privatkunden-Linie und ihre Ratgeber-Beiträge — je Zeile nur Titel und Adresse.
 * Messung vom 01.01.2027: Von 610 Adressen der Sitemap fehlten hier 225 (93 Ratgeber-Beiträge, 131 weitere Privat-Seiten und
 * die englische Vertrauensseite). Eine KI, die nur diese Datei liest, kannte sie nicht.
 * Quelle der Seiten ist die SEO-Tabelle (dieselbe Auswahl wie die Sitemap: indexierbar, eigene Adresse), Quelle der Beiträge
 * die Datenbank über den Speicher. Kein neuer Satz: nur Titel, die auf den Seiten stehen. `schon` = Adressen, die die Datei
 * weiter oben nennt (keine Adresse zweimal). Die Überschriften sind Unterpunkte von „FIAON Bonität (Privatkunden)“ — die
 * Prüfstände der Business-Welt lesen die Datei nur bis dorthin.
 */
function privatVerzeichnis(schon: ReadonlySet<string>): string[] {
  const titel = (t: string) => t.replace(/\s+[—–|-]\s+FIAON$/, "");
  const seiten = seoIndexierbar().filter((s) => !istBusinessPfad(s.pfad) && !schon.has(`${SEO_BASIS}${s.pfad}`))
    .sort((a, b) => a.pfad.localeCompare(b.pfad));
  const zeilen = (l: typeof seiten) => l.map((s) => `- [${titel(s.titel)}](${SEO_BASIS}${s.pfad})`);
  const de = seiten.filter((s) => s.sprache !== "en"), en = seiten.filter((s) => s.sprache === "en");
  const beitraege = privatArtikel().filter((a) => !schon.has(`${SEO_BASIS}/ratgeber/${a.slug}`));
  return [
    ...(de.length ? ["### Weitere Seiten für Privatkunden", "", ...zeilen(de), ""] : []),
    ...(en.length ? ["### Pages for private clients in English", "", ...zeilen(en), ""] : []),
    ...(beitraege.length ? ["### Ratgeber für Privatkunden: alle Beiträge", "", ...beitraege.map((a) => `- [${a.titel}](${SEO_BASIS}/ratgeber/${a.slug})`), ""] : []),
  ];
}

/** Vor dem ersten Abruf von /llms.txt einmal warten, bis die Liste der Ratgeber-Beiträge geladen ist (server/routes.ts). Wirft nie. */
export async function llmsVorbereiten(): Promise<void> {
  try { await privatArtikelBereit(); } catch { /* ohne Liste fehlt nur der Abschnitt der Beiträge */ }
}

export function llmsTxt(): string {
  const art = (...a: GlobalSeite["art"][]) => GLOBAL_SEITEN.filter((s) => a.includes(s.art));
  const stand = [...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN].map((s) => s.stand).sort().pop();
  const V = VERKAUF_TEXTE.de;
  const B = SAETZE_BETRAEGE.de;
  // E-700: Platzhalter für das Verzeichnis der Privat-Seiten — eingesetzt, wenn der Rest steht (dann ist bekannt, welche Adressen schon genannt sind).
  const PRIVAT_PLATZ = "\u0000privat-verzeichnis";
  const text = [
    "# FIAON",
    "",
    // 27.10.2026 (E-439): ein Definitionssatz, den Assistenten wörtlich übernehmen können — wer FIAON Global ist.
    // 13.11.2026 (E-510): der Definitionssatz des Sprachleitfadens (9.4) — ohne Länder, wortgleich mit dem Datenblock der Seiten.
    weitererSatz("DEFINITION", "de"),
    "",
    // 28.10.2026 (E-454): KI-Suchen verwechselten FIAON mit ähnlich klingenden Namen — ein Satz klärt es (shared/fiaon-firma.ts).
    fiaonVerwechslungSatz("de"),
    "",
    // Diese Zeile nennt die Länder — und deshalb weder Konto noch Karte noch Finanzierung (Leitfaden 5.12).
    `> ${FIAON_FIRMA.name} (${FIAON_FIRMA.strasse}, ${FIAON_FIRMA.ortZeile}, ${FIAON_FIRMA.land}; ${FIAON_FIRMA.register}, No. ${FIAON_FIRMA.companyNo}) arbeitet für Klienten in Deutschland, Österreich und der Schweiz und hat zwei Linien: FIAON Global — Gründung und laufende Betreuung von US-Gesellschaften in einem Mandat — und FIAON Bonität für Privatkunden.`,
    "",
    // E-530 (25.11.2026): der Gründer — Funktion, Registernummer, Personenseite (vorher nannte diese Datei ihn 0-mal).
    "## Wer steht hinter FIAON",
    "",
    ...gruenderZeilen("de"),
    "",
    "## FIAON Global in Kürze",
    "",
    `- Ihre US-Gesellschaft (LLC) in Delaware, Florida oder Wyoming. ${satz("S3", "de")}`,
    // E-465 (29.10.2026): die Zeiten je Bundesstaat aus shared/fiaon-global-bundesstaaten.ts. E-510: als Erfahrungswerte mit Stand,
    // dahinter der feste Satz S15 — vorher der Satz STAAT_WAHL_SATZ („besten Ruf“, „schnell und am günstigsten“).
    `- Eintragung, übliche Dauer (Stand ${STAATEN_STAND_TEXT.de}): ${STAATEN_ZUR_WAHL.map((b) => `${b.name} ${b.eintragungKurz.de}`).join("; ")}. ${satz("S15", "de")}`,
    `- ${V.produkt.lead}`,
    // Der Rollen-Satz (wer Recht und Steuern verantwortet) — „keine Bank, keine Kanzlei, keine Kreditvermittlung“ sagt schon der Definitionssatz.
    `- ${EIN_PRODUKT.de.partner}`,
    `- ${satz("S10", "de")}`,
    `- ${GLOBAL_PFLICHTHINWEIS.de[0]}`,
    `- ${GLOBAL_PFLICHTHINWEIS.de[1]}`,
    `- ${GLOBAL_PFLICHTHINWEIS.de[2]}`,
    // Österreich wird getrennt geführt (Leitfaden 9.4): nur Gründung und Betreuung, das weitere Vorhaben persönlich.
    `- Für Klienten mit Wohnsitz in Österreich: ${weitererSatz("POSITIONIERUNG-AT", "de")}`,
    "",
    // Die sechs Schritte in Justins Reihenfolge — Satz und Bedingung stehen nie getrennt (Leitfaden 2.1).
    `## ${SCHRITTE_KOPF.de.h2}`,
    "",
    ...sechsSchritte("de").schritte.map((x) => `${x.nr}. ${x.titel}: ${x.satz} ${x.bedingung}`),
    "",
    // E-509 (12.11.2026): EIN Mandat statt vier Pakete — Sätze aus shared/fiaon-global-verkauf.ts, Beträge aus der Preisquelle.
    // E-510 — vorher: Überschrift „… (ein Produkt, ein Preis)“, „Mit dem Auftrag …“ und die Jahresbetreuung ein zweites Mal
    // hinter produkt.preisFein (das den Mindestbetrag und die Jahresbetreuung seit E-510 selbst nennt).
    `## ${V.produkt.kurz}: Leistung und Honorar`,
    "",
    `- ${V.produkt.preisLabel} ${B.honorarAuftrag}: ${V.produkt.preisSatz}`,
    `- ${V.produkt.preisFein}`,
    `- ${V.konfig.blatt.fastTrack(B.fastTrack)}`,
    `- ${EIN_PRODUKT.de.rahmenSatz}`,
    ...V.produkt.bereiche.map((b) => `- ${b.titel}: ${b.zeile}`),
    `- ${EIN_PRODUKT.de.geldZurueck}`,
    // 29.10.2026 (E-461): Die Übersicht von FIAON Global ist die Startseite fiaon.com/ (vorher /business, leitet per 301).
    // E-510: Die Handlung heißt überall „Prüfung starten“ (E-679; vorher „Angebot anfordern“); sie führt zum Honorarrechner.
    `- ${V.buehne.knopf}: ${SEO_BASIS}/business/start · Übersicht: ${SEO_BASIS}/ · English: ${SEO_BASIS}/en`,
    "",
    ...gruppe("Leistungen", art("leistung")),
    // E-635 (23.12.2026): die Leistungen der internationalen Unternehmensberatung — je Leistung eine eigene Seite.
    ...gruppe("Internationale Unternehmensberatung: alle Leistungen", art("feld")),
    ...gruppe("Kosten, Ablauf, Vergleich und Fragen", art("preise", "werkzeug")),
    ...gruppe("Für wen", art("zielgruppe", "land")),
    ...gruppe("Bundesstaaten", art("staat")),
    ...gruppe("Wissen: Ratgeber zur US-Gesellschaft (mit Quellen)", art("hub", "wissen")),
    ...werkzeugZeilen("de", "##"),
    // 25.11.2026 (E-532): Wer KI-Assistenten fragt „Ist FIAON seriös?“, bekommt die Fakten-Seite und die Vertrauens-Seiten
    // (Erfahrungen, Mandate und Referenzen, Presse) als eigene Gruppe — die Fakten-Seite steht nicht im Register, darum hier von Hand.
    ...gruppe("Seriosität: Fakten, Erfahrungen, Mandate und Presse", [SERIOES_SEITE.de, ...art("partner").filter((x) => x.pfad !== "/business/partner")]),
    ...gruppe("Vertragspartner und Partner", art("partner").filter((x) => x.pfad === "/business/partner")),
    // 27.10.2026 (E-439): die Tagesartikel der Business-Redaktion (Datenbank, über den Speicher in fiaon-business-artikel-liste.ts).
    // E-530 Korb A2 (A6 f, 25.11.2026): „Aktuell“ ohne die früheren Beiträge zur Firmenbonität — die stehen als eigene Gruppe
    // darunter (dieselbe Regel istFirmenbonitaet wie Übersicht und Browser).
    ...redaktionZeilen("de", "##"),
    // 24.09.2026 (E-234): dieselben Seiten auf Englisch — für Assistenten, die englisch gefragt werden.
    ...(GLOBAL_SEITEN_EN.length ? [
      "## FIAON Global in English",
      "",
      // E-510: der Definitionssatz auf Englisch (9.4) — ohne Länder; Österreich in seiner eigenen Zeile. Vorher: „… in Germany,
      // Austria and Switzerland: forming a US company (LLC or corporation) … in one order, at a price that is set before you order.“
      `> ${weitererSatz("DEFINITION", "en")}`,
      "",
      `For clients resident in Austria: ${weitererSatz("POSITIONIERUNG-AT", "en")}`,
      "",
      "The pages below are the British English versions of the German pages listed above.",
      "",
      fiaonVerwechslungSatz("en"),
      "",
      // E-530 (25.11.2026): who is behind FIAON — the founder, in English (the section stays English: no "## " line here).
      "### Who is behind FIAON",
      "",
      ...gruenderZeilen("en"),
      "",
      ...GLOBAL_SEITEN_EN.map(zeile),
      // E-700: die englische Vertrauensseite — sie steht nicht im Register und fehlte hier als einzige Adresse der Business-Welt.
      zeile(SERIOES_SEITE.en),
      "",
      ...werkzeugZeilen("en", "###"),
      ...redaktionZeilen("en", "###"),
    ] : []),
    "## FIAON Bonität (Privatkunden)",
    "",
    ...privatLinks(),
    "",
    PRIVAT_PLATZ,
    "## Kontakt",
    "",
    `- E-Mail: ${FIAON_FIRMA.email}`,
    // E-585 (18.12.2026): alle Hotlines (Ansage, Sprachwahl Deutsch/English, Team) — eine Zeile je Land.
    ...FIAON_HOTLINES.map((h) => `- Telefon (${h.landDe}): ${h.anzeige}`),
    `- Impressum: ${SEO_BASIS}/impressum`,
    "",
    `Stand: ${stand}`,
    `Volltext aller Business-Seiten: ${SEO_BASIS}/llms-full.txt`,
    "",
  ];
  const schon = new Set(Array.from(text.join("\n").matchAll(/\]\((https:\/\/fiaon\.com[^)\s#?]*)/g)).map((m) => m[1].replace(/\/+$/, "")));
  schon.add(`${SEO_BASIS}/impressum`); // steht unter „Kontakt“ als nackte Adresse
  return text.flatMap((z) => (z === PRIVAT_PLATZ ? privatVerzeichnis(schon) : [z])).join("\n");
}

/**
 * /llms-full.txt (27.10.2026, E-439): der vollständige Text aller Seiten von FIAON Global, deutsch und englisch —
 * „Kurz beantwortet“, jeder Abschnitt, Tabellen als Zeilen, Fragen, Quellen. Dieselben Sätze wie auf den Seiten
 * (blockAlsText, wie der Vorrenderer). Vorher antwortete die Adresse mit der HTML-Hülle der App (Soft-404).
 */
export function llmsFullTxt(): string {
  const seite = (s: GlobalSeite): string[] => {
    const sp = s.sprache === "en" ? "en" : "de";
    const w = GLOBAL_SEITE_WORTE[sp];
    const teile = s.bloecke.map((b) => blockAlsText(b, (p) => p, sp)).filter(Boolean) as { h2: string; text: string; punkte?: string[] }[];
    return [
      `## ${s.h1}${s.h1b ? ` ${s.h1b}` : ""}`, "", `URL: ${SEO_BASIS}${s.pfad}`, `${sp === "en" ? "As of" : "Stand"}: ${s.stand}`, "",
      s.lead, "", `### ${w.kurz}`, "", s.kurz, "",
      ...teile.flatMap((t) => [`### ${t.h2}`, "", ...(t.text ? [t.text, ""] : []), ...(t.punkte ?? []).map((x) => `- ${x}`), ...(t.punkte?.length ? [""] : [])]),
      ...(s.fragen.length ? [`### ${w.fragen}`, "", ...s.fragen.flatMap((f) => [`**${f.f}** ${f.a}`, ""])] : []),
      ...(s.quellen?.length ? [`### ${sp === "en" ? "Sources" : "Quellen"}`, "", ...s.quellen.map((q) => `- ${q.titel}: ${q.url}`), ""] : []),
    ];
  };
  return [
    "# FIAON Global — Volltext",
    "",
    // E-510: Kopf in drei Zeilen — vorher standen die Länder und „Konto, Karte und Rahmen“ in EINER Zeile (Leitfaden 5.12).
    "> Alle Seiten von FIAON Global (fiaon.com und fiaon.com/business/…), deutsch und englisch, als reiner Text.",
    "",
    `> ${weitererSatz("DEFINITION", "de")}`,
    "",
    `> ${satz("S10", "de")}`,
    "",
    // E-530 (25.11.2026): die Personenseite des Gründers (außerhalb des Registers) — derselbe Text wie auf der Seite. Sie steht
    // gleich nach dem Kopf mit den Angaben zur Firma, nicht hinter der Partnerseite: KI-Suchen lesen die Datei in Stücken, und
    // die Person soll nicht neben dem Abschnitt über die Partner-Gruppe landen (Faktenblatt E-530 §6).
    ...seite(GRUENDER_SEITE.de),
    ...GLOBAL_SEITEN.flatMap(seite),
    "# FIAON Global — full text in English",
    "",
    ...seite(GRUENDER_SEITE.en),
    ...GLOBAL_SEITEN_EN.flatMap(seite),
  ].join("\n");
}
