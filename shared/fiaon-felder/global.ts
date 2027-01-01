// ═══════════════════════════════════════════════════════════════════════════
// BERATUNGSFELDER — DIE LEISTUNGSSEITEN ALS EINTRÄGE DES GLOBAL-REGISTERS (E-635, 23.12.2026)
//
// Die Leistungsseiten haben ein eigenes Datenmodell (typen.ts) und eigene Bauteile (client/src/components/felder).
// Damit Server, Sitemap, llms.txt, Sprach-Paare und die Prüfstände sie wie jede andere Unterseite von FIAON Global
// kennen, übersetzt diese Datei jede Seite in einen Registereintrag (GlobalSeite, Art „feld“): derselbe Text, den der
// Besucher sieht, nur als Bausteine des Registers. Der Browser liest diese Datei nie — dort zeigt
// client/src/pages/site/feld-seite.tsx die Seite mit ihren eigenen Bauteilen.
// Eingehängt wird das Ergebnis in shared/fiaon-global-seiten/alle.ts (wie die 48 Staatsseiten).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalBlock, GlobalSeite, VerzeichnisEintrag } from "../fiaon-global-seiten/typen";
import { FIAON_FIRMA } from "../fiaon-firma";
import type { Abschnitt, FeldSeite } from "./typen";
import { FELD_SLUGS, FELD_UEBERSICHT, feldPfad, type FeldSprache } from "./pfade";
import { verzeichnisIn } from "./register-en";

/** Stand = zuletzt überarbeitet (24.12.2026: Texte und Gestaltung, E-645); erschienen sind die Seiten am 23.12.2026 (E-635). */
export const FELD_STAND = "2026-12-24";
export const FELD_ERSCHIENEN = "2026-12-23";
const ohneTrenner = (t: string) => t.replace(/\u00ad/g, "");

const WORT = {
  de: {
    feld: "Feld", ergebnis: "Ergebnis", beginn: "Erster Schritt", gespraech: "Erstgespräch, dreißig Minuten, kostenfrei", angebot: "Persönliches Angebot, online lesbar",
    enthalten: "Enthalten", nicht: "Nicht enthalten", quelle: "Quelle", werkzeug: "Zum Ausprobieren",
  },
  en: {
    feld: "Field", ergebnis: "Result", beginn: "First step", gespraech: "Initial call, thirty minutes, free of charge", angebot: "Your personal assessment, online",
    enthalten: "Included", nicht: "Not included", quelle: "Source", werkzeug: "To try",
  },
} as const;

/** Ein Abschnitt der Leistungsseite als Baustein des Registers — derselbe Wortlaut. */
function alsBlock(a: Abschnitt, i: number, sp: FeldSprache): GlobalBlock | null {
  const id = `${a.art}-${i + 1}`; const w = WORT[sp];
  switch (a.art) {
    case "satz": return { typ: "zitat", id, text: a.dazu ? `${a.text} ${a.dazu}` : a.text };
    case "bildband": return { typ: "zitat", id, text: a.zeile ? `${a.satz} ${a.zeile}` : a.satz };
    case "exponat": return { typ: "karten", id, h2: a.h2, lead: [a.lead, a.vermerk].filter(Boolean).join(" "), karten: a.punkte.map((p) => ({ titel: p.titel, text: p.text })) };
    case "lagen": return { typ: "karten", id, h2: a.h2, lead: a.lead, karten: a.punkte.map((p) => ({ titel: p.titel, text: p.text })) };
    case "werkzeug": return { typ: "text", id, h2: a.h2, absaetze: [a.lead, a.klartext], nach: a.hinweis };
    case "weg": return { typ: "etappen", id, h2: a.h2, lead: a.lead, etappen: a.schritte.map((s) => ({ titel: s.titel, dauer: s.zeit, text: s.text })) };
    case "rollen": { const von = (wer: string) => a.aufgaben.filter((x) => x[1] === wer).map((x) => (x[2] ? `${x[0]} (${x[2]})` : x[0])); return { typ: "rollen", id, h2: a.h2, lead: a.lead, fiaon: von("fiaon"), partner: von("partner"), sie: von("sie") }; }
    case "vergleich": return { typ: "tabelle", id, h2: a.h2, lead: a.lead, kopf: a.kopf, zeilen: a.zeilen, hervor: a.betont, fuss: a.fuss ? [a.fuss] : undefined };
    case "beispiel": return { typ: "text", id, h2: a.h2, absaetze: [a.lead, ...(a.text ?? [])], punkte: a.zahlen.map((z) => `${z.wert}: ${z.label}`), nach: a.vermerk };
    case "fakten": return { typ: "karten", id, h2: a.h2, karten: a.punkte.map((p) => ({ titel: p.wert, text: `${p.label} (${w.quelle}: ${p.quelle})` })) };
    // E-700: Trägt der Abschnitt eine Link-Zeile (`mehr`), steht er im Register als Verzeichnis: Überschrift, der ganze Text (mit den
    // Punkten der Randspalte), darunter der eine Link mit seinem Wortlaut. So liest die Suchmaschine denselben Link wie der Besucher.
    case "text": return a.mehr
      ? { typ: "verzeichnis", id, h2: a.h2, lead: [...a.absaetze, ...(a.seite ? [`${a.seite.titel}: ${a.seite.punkte.join("; ")}.`] : [])].join(" "), eintraege: [{ pfad: a.mehr.ziel, titel: a.mehr.text, text: null }] }
      : { typ: "text", id, h2: a.h2, absaetze: a.absaetze, punkte: a.seite?.punkte };
    case "umfang": return { typ: "fuerwider", id, h2: a.h2, lead: [a.text, ...(a.stufen ?? []).map((s) => `${s.name}: ${s.text}`)].join(" "), plus: { titel: w.enthalten, punkte: a.enthalten }, minus: { titel: w.nicht, punkte: a.nicht } };
    case "grenzen": return { typ: "hinweis", id, h2: a.h2, punkte: a.punkte.map((p) => `${/[.?!:]$/.test(p.titel) ? p.titel : `${p.titel}.`} ${p.text}`) };
    case "fragen": return null; // stehen als `fragen` der Seite (FAQ-Daten und sichtbare Fragen aus EINER Liste)
  }
}

/** Eine Leistungsseite als Registereintrag. `nr` = Platz im Verzeichnis (für die Kennung „LS · 07“). */
export function feldAlsGlobalSeite(s: FeldSeite, sp: FeldSprache, nr: number): GlobalSeite {
  const vz = verzeichnisIn(sp); const f = vz.feld(s.slug); const g = vz.gruppe(f.gruppe); const w = WORT[sp];
  const fragen = s.abschnitte.flatMap((a) => (a.art === "fragen" ? a.fragen : []));
  const fakten = s.abschnitte.flatMap((a) => (a.art === "fakten" ? a.punkte.map((p) => ({ titel: p.quelle, url: p.url })) : []));
  const quellen = [...(s.quellen ?? []), ...fakten].filter((q, i, alle) => alle.findIndex((x) => x.url === q.url) === i);
  const lead = ohneTrenner(s.held.lead);
  return {
    pfad: feldPfad(s.slug, sp), ...(sp === "en" ? { sprache: "en" as const, schwester: feldPfad(s.slug, "de") } : {}),
    art: "feld", seo: s.seo, stand: s.geaendert && s.geaendert > FELD_STAND ? s.geaendert : FELD_STAND, erschienen: FELD_ERSCHIENEN, kennung: `LS · ${String(nr).padStart(2, "0")}`,
    auge: g.name, h1: ohneTrenner(s.held.h1), ...(s.held.h1b ? { h1b: ohneTrenner(s.held.h1b) } : {}), lead,
    blick: [[w.feld, g.name], [w.ergebnis, f.zeile], [w.beginn, s.handlung === "angebot" ? w.angebot : w.gespraech]],
    kurz: lead.length >= 120 ? lead : `${lead} ${f.zeile}`,
    bloecke: s.abschnitte.map((a, i) => alsBlock(a, i, sp)).filter((b): b is GlobalBlock => !!b),
    fragen, weiter: s.verwandt.map((k) => feldPfad(k, sp)), ...(quellen.length ? { quellen } : {}),
    feld: { name: f.name, gruppe: g.name },
  };
}

// ── Die Übersicht „Leistungen“ ───────────────────────────────────────────────
/** E-700 (01.01.2027): Einleitung der Übersicht neu — der erste Satz sagt, was FIAON Global ist (deutsch und englisch, worte.ts). */
const UEBERSICHT_GEAENDERT = "2027-01-01";
/** Kopf, Suchmaschinen-Zeilen und Fragen der Übersicht — auch der Browser zeigt die Fragen aus dieser Liste (Uebersicht.tsx). */
// E-700 (02.01.2027): Der Titel nennt die Seite beim Namen („Leistungen“ / „Services“). Vorher stand hier das Hauptwort
// „Internationale Unternehmensberatung“; das trägt jetzt die Startseite, zwei Seiten mit demselben Titelwort nehmen sich die Plätze weg.
export const UEBERSICHT_TEXTE = {
  de: {
    seo: { titel: "Leistungen: US-Gesellschaft bis Nachfolge — FIAON Global", beschreibung: "FIAON ist eine internationale Unternehmensberatung mit Sitz in London: US-Gesellschaft, Finanzierung, Markteintritt, Strategie und Nachfolge." },
    kurz: "FIAON ist eine internationale Unternehmensberatung mit Sitz in London. Sie gründet und betreut US-Gesellschaften, bereitet Finanzierungen vor und begleitet Unternehmen bei Markteintritt, Strategie, Prüfung von Geschäftspartnern und Nachfolge: dreiundzwanzig Leistungen in sieben Feldern, mit einem Ansprechpartner.",
    felderH2: "Sieben Felder, dreiundzwanzig Leistungen.", weitereH2: "FIAON und Ihre Branche.", fragenH2: "Kurz gefragt.",
    blick: [["Sitz", "London"], ["Leistungen", "Dreiundzwanzig in sieben Feldern"], ["Erster Schritt", "Erstgespräch, dreißig Minuten, kostenfrei"]] as [string, string][],
    fragen: [
      { f: "Was ist FIAON?", a: "FIAON ist eine internationale Unternehmensberatung mit Sitz in London. Wir gründen und betreuen US-Gesellschaften, bereiten Finanzierungen vor und begleiten Unternehmen bei Markteintritt, Strategie, Prüfung von Geschäftspartnern und Nachfolge. Dreiundzwanzig Leistungen, ein Ansprechpartner." },
      { f: "Für wen arbeitet FIAON?", a: "Für Unternehmer, Selbständige und Gründer aus Deutschland und der Schweiz, die in die USA wollen, und für Unternehmen aus den USA und Großbritannien, die in Deutschland oder der Schweiz verkaufen möchten. Dazu für Inhaber, die ihr Unternehmen finanzieren, ordnen oder übergeben." },
      { f: "Wer übernimmt Recht und Steuern?", a: "Partner-Anwälte und Steuerberater mit eigener Zulassung. FIAON bereitet vor, führt die Beteiligten zusammen und behält die Fristen im Blick. Rechtliche und steuerliche Auskünfte geben allein die Partner." },
      { f: "Wie beginnt die Zusammenarbeit?", a: "Mit einem Erstgespräch von dreißig Minuten, kostenfrei. Danach erhalten Sie ein schriftliches Angebot mit Leistung, Zeitraum und Honorar. Ein Auftrag entsteht erst, wenn Sie ihn schriftlich erteilen." },
      { f: "Wo ist FIAON eingetragen?", a: `Die ${FIAON_FIRMA.name} ist in London eingetragen, im britischen Handelsregister Companies House unter der Nummer ${FIAON_FIRMA.companyNo}. Den Eintrag kann dort jeder nachlesen.` },
    ],
  },
  en: {
    seo: { titel: "Services: from US companies to succession — FIAON Global", beschreibung: "FIAON is an international business consultancy based in London: US companies, financing, market entry, strategy and succession. Twenty-three services." },
    kurz: "FIAON is an international business consultancy based in London. It forms and administers US companies, prepares financing and supports companies with market entry, strategy, business partner checks and succession: twenty-three services in seven fields, with one point of contact.",
    felderH2: "Seven fields, twenty-three services.", weitereH2: "FIAON and your sector.", fragenH2: "In brief.",
    blick: [["Registered in", "London"], ["Services", "Twenty-three in seven fields"], ["First step", "Initial call, thirty minutes, free of charge"]] as [string, string][],
    fragen: [
      { f: "What is FIAON?", a: "FIAON is an international business consultancy based in London. We form and administer US companies, prepare financing and support companies with market entry, strategy, business partner checks and succession. Twenty-three services, one point of contact." },
      { f: "Who does FIAON work for?", a: "For entrepreneurs, the self-employed and founders from Germany and Switzerland who want to enter the US, and for companies from the US and the United Kingdom that want to sell in Germany or Switzerland. And for owners who want to finance, put in order or hand over their company." },
      { f: "Who handles law and tax?", a: "Partner lawyers and tax advisers who hold their own licences. FIAON prepares, brings the parties together and keeps the deadlines in view. Legal and tax information comes from the partners alone." },
      { f: "How does working together begin?", a: "With an initial call of thirty minutes, free of charge. After that you receive a written proposal setting out the service, the period and the fee. An engagement only comes about once you instruct us in writing." },
      { f: "Where is FIAON registered?", a: `${FIAON_FIRMA.name} is registered in London, at Companies House, the UK register of companies, under number ${FIAON_FIRMA.companyNo}. Anyone can look up the entry there.` },
    ],
  },
} as const;

/** Die Übersicht als Registereintrag: Kopf wie sichtbar, je Feld ein Verzeichnis mit Link auf jede Leistungsseite. */
export function uebersichtAlsGlobalSeite(sp: FeldSprache, kopf: { marke: string; h1a: string; h1b: string; lead: string; gilt: string; grundsaetze: readonly (readonly [string, string])[]; wegH2: string; anlaesse: readonly (readonly [string, string])[] }): GlobalSeite {
  const vz = verzeichnisIn(sp); const t = UEBERSICHT_TEXTE[sp]; const eintrag = (slug: string): VerzeichnisEintrag => ({ pfad: feldPfad(slug, sp) });
  return {
    pfad: feldPfad(FELD_UEBERSICHT, sp), ...(sp === "en" ? { sprache: "en" as const, schwester: feldPfad(FELD_UEBERSICHT, "de") } : {}),
    art: "feld", seo: t.seo, stand: UEBERSICHT_GEAENDERT > FELD_STAND ? UEBERSICHT_GEAENDERT : FELD_STAND, erschienen: FELD_ERSCHIENEN, kennung: "LS · 00", prio: 0.9,
    auge: kopf.marke, h1: kopf.h1a, h1b: kopf.h1b, lead: kopf.lead, blick: t.blick.map(([a, b]) => [a, b] as [string, string]), kurz: t.kurz,
    bloecke: [
      { typ: "karten", id: "anlaesse", h2: kopf.wegH2, karten: kopf.anlaesse.map(([titel, text]) => ({ titel, text })) },
      ...vz.gruppen.map((g): GlobalBlock => ({ typ: "verzeichnis", id: `feld-${g.id}`, h2: g.name, lead: g.satz, eintraege: vz.felderVon(g.id).map((f) => eintrag(f.slug)) })),
      ...vz.gruppenWeitere.map((g): GlobalBlock => ({ typ: "verzeichnis", id: `feld-${g.id}`, h2: g.name, lead: g.satz, eintraege: vz.felderVon(g.id).map((f) => eintrag(f.slug)) })),
      { typ: "karten", id: "grundsaetze", h2: kopf.gilt, karten: kopf.grundsaetze.map(([titel, text]) => ({ titel, text })) },
    ],
    fragen: t.fragen.map((x) => ({ ...x })), weiter: ["us-firmengruendung", "firmenkarten-kapital", "erstgespraech"].map((k) => feldPfad(k, sp)),
    feld: { name: kopf.marke, gruppe: "" },
  };
}
export { FELD_SLUGS };
