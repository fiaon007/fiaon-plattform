// ═══════════════════════════════════════════════════════════════════════════
// DAS LINK-NETZ DER PRIVAT-RATGEBER (E-700, 01.01.2027)
// ═══════════════════════════════════════════════════════════════════════════
// Ausfall: Google hatte nur wenige der Privat-Ratgeber aufgenommen; die meisten waren „URL ist Google nicht bekannt“. Ursache, gemessen am
// fertigen HTML: Drei Viertel der Beiträge hatten genau EINEN internen Link, den von der Übersicht /ratgeber, und die hatte Google selbst noch
// nie abgeholt. „Weiterlesen“ zeigte immer dieselben drei neuesten Beiträge der Kategorie. Fix: Dieses Netz rechnet für jeden Beitrag passende
// Nachbarn aus Thema, Kategorie und Land und gleicht aus, bis jeder Beitrag mindestens HEREIN_MIN Links von anderen Beiträgen hat. Dazu nennt
// jede Themen- und Werkzeugseite der Privat-Welt ihre Beiträge (beitraegeFuerSeite); auch dort kommt jeder Beitrag mindestens einmal vor.
// Rein und ohne Datenbank: Vorab-HTML, Schnittstelle und Prüfstand (scripts/pruef-ratgeber-netz.ts) rechnen dasselbe.

export interface NetzEintrag { slug: string; titel: string; teaser?: string; kategorie: string; land: string; keyword?: string | null; schlagworte?: readonly string[] }

/** So viele Nachbarn zeigt jeder Beitrag (zwei volle Dreierreihen), und so viele Links bekommt jeder Beitrag mindestens. */
export const NACHBARN = 6; export const HEREIN_MIN = 3;
/** So viele Plätze gehen zuerst an die besten Treffer; der Rest ist für Beiträge frei, die sonst zu wenige Links hätten. */
const ZUERST = 4;
/** So viele Ratgeber nennt eine Themen- oder Werkzeugseite höchstens. */
export const JE_SEITE = 6; export const JE_SEITE_MAX = 8;

const THEMEN: readonly (readonly [string, RegExp])[] = [
  ["eintrag", /eintr[aä]g|negativmerkmal|zahlungsstörung/i], ["loeschen", /lösch|loesch|100.tage/i], ["berichtigen", /falsch|berichtig|bestritten|ombudsmann|beschwerde|angreifbar/i],
  ["verjaehrung", /verjähr|verjaehr/i], ["auskunft", /datenkopie|selbstauskunft|archivdaten|schufa.auskunft|auskunft (?:lesen|kostenlos)|bonitätsauskunft|ksv.auskunft|crif/i],
  ["score", /\bscores?\b|scoring|bonitätswert/i], ["anfrage", /anfrage|konditions|bonitätsabfrage/i], ["inkasso", /inkasso|kreditdienstleister|forderung/i],
  ["mahnung", /mahnung|mahngeb|ohne mahnung/i], ["mahnbescheid", /mahnbescheid/i], ["pfaendung", /pfänd|p-konto|pfaend/i], ["konto", /basiskonto|girokonto|p-konto/i],
  ["karte", /kreditkarte|prepaid|debit|kaution|sicherheitsleistung/i], ["dispo", /\bdispo|im minus/i], ["kredit", /kredit(?!kart|würdig|rückst)|umschuld|darlehen/i],
  ["kauf", /ratenkauf|rechnungskauf|später bezahlen|zahlungsart|rechnung zu spät/i], ["rate", /\braten?(?:plan|zahlung)?\b|vergleich mit|kreditrate|rückstand/i],
  ["insolvenz", /insolvenz|restschuldbefreiung|konkurs/i], ["schulden", /\bschulden|überschuld|schuldnerberatung|gläubiger/i],
  ["gericht", /gerichtsvollzieher|vermögensauskunft|schuldnerverzeichnis|betreibung/i], ["alltag", /wohnung|vermieter|handy|strom|mobilfunk|umzug|versandhaus/i],
  ["urteil", /\beugh\b|\bbgh\b|\bogh\b|urteil/i], ["regel2026", /november 2026|ab 2026|neue .*regeln/i], ["aufbau", /aufbauen|ohne schufa-historie|von null|überwachen/i], ["identitaet", /identität/i],
];
/** Kategorien, die zueinander passen, wenn dieselbe Kategorie nicht reicht. */
const NAH: Readonly<Record<string, readonly string[]>> = {
  eintraege: ["auskunft", "score"], auskunft: ["eintraege", "score"], score: ["auskunft", "kredit"], inkasso: ["eintraege", "grundlagen"],
  kredit: ["karte", "score"], karte: ["kredit", "score"], grundlagen: ["inkasso", "eintraege"], at: ["ch"], ch: ["at"],
};

const textVon = (a: NetzEintrag): string => [a.titel, a.keyword ?? "", ...(a.schlagworte ?? [])].join(" · ");
export const themenVon = (a: NetzEintrag): string[] => THEMEN.filter(([, re]) => re.test(textVon(a))).map(([t]) => t);
/** DACH-Beiträge passen überall; Österreich und die Schweiz bleiben unter sich, solange es dort genug gibt. */
const landVon = (a: NetzEintrag): string => (a.kategorie === "at" ? "AT" : a.kategorie === "ch" ? "CH" : String(a.land || "DE").toUpperCase());

function gewichte(liste: readonly NetzEintrag[]): (t: string) => number {
  const n = new Map<string, number>(); for (const a of liste) for (const t of themenVon(a)) n.set(t, (n.get(t) ?? 0) + 1);
  return (t) => Math.log((liste.length + 1) / ((n.get(t) ?? 0) + 1)) + 0.5;
}

/** Wie gut passen zwei Beiträge zueinander? Seltene gemeinsame Themen zählen mehr als häufige. */
function naehe(a: NetzEintrag, b: NetzEintrag, g: (t: string) => number): number {
  const tb = new Set(themenVon(b)); const la = landVon(a), lb = landVon(b);
  return 3 * themenVon(a).filter((t) => tb.has(t)).reduce((s, t) => s + g(t), 0)
    + (a.kategorie === b.kategorie ? 4 : (NAH[a.kategorie] ?? []).includes(b.kategorie) ? 1.5 : 0)
    + (la === lb ? 3 : la === "DACH" || lb === "DACH" ? 1 : -12);
}

/** Für jeden Beitrag seine Nachbarn (beste zuerst), ausgeglichen: Jeder Beitrag wird von mindestens HEREIN_MIN anderen genannt. */
export function ratgeberNetz<T extends NetzEintrag>(liste: readonly T[]): Map<string, T[]> {
  const g = gewichte(liste); const sortiert = [...liste].sort((a, b) => a.slug.localeCompare(b.slug));
  const rang = new Map<string, { b: T; w: number }[]>();
  for (const a of sortiert) rang.set(a.slug, sortiert.filter((b) => b.slug !== a.slug).map((b) => ({ b, w: naehe(a, b, g) })).sort((x, y) => y.w - x.w || x.b.slug.localeCompare(y.b.slug)));
  const netz = new Map<string, T[]>(sortiert.map((a) => [a.slug, rang.get(a.slug)!.slice(0, ZUERST).map((x) => x.b)]));
  const herein = new Map<string, number>(sortiert.map((a) => [a.slug, 0]));
  netz.forEach((ziele) => ziele.forEach((z) => herein.set(z.slug, (herein.get(z.slug) ?? 0) + 1)));
  // Wer zu wenige Links hat, bekommt Plätze bei den Beiträgen, die am besten zu ihm passen und noch Platz haben.
  for (const a of [...sortiert].sort((x, y) => (herein.get(x.slug)! - herein.get(y.slug)!) || x.slug.localeCompare(y.slug))) {
    for (const { b } of rang.get(a.slug)!) {
      if (herein.get(a.slug)! >= HEREIN_MIN) break;
      const plaetze = netz.get(b.slug)!; if (plaetze.length >= NACHBARN || plaetze.some((z) => z.slug === a.slug)) continue;
      plaetze.push(a); herein.set(a.slug, herein.get(a.slug)! + 1);
    }
  }
  // Freie Plätze mit den nächstbesten Treffern füllen.
  for (const a of sortiert) { const plaetze = netz.get(a.slug)!; for (const { b } of rang.get(a.slug)!) { if (plaetze.length >= NACHBARN) break; if (!plaetze.some((z) => z.slug === b.slug)) plaetze.push(b); } }
  return netz;
}

// ── Themen- und Werkzeugseiten der Privat-Welt (nur Deutsch: Die Ratgeber gibt es nur auf Deutsch) ──────────────────────────
interface Profil { themen: string[]; kategorien: string[]; land?: string }
export const SEITEN_PROFIL: Readonly<Record<string, Profil>> = {
  "/schufa-eintrag-loeschen": { themen: ["eintrag", "loeschen", "berichtigen"], kategorien: ["eintraege"] },
  "/eintrag-verjaehrung": { themen: ["verjaehrung", "loeschen"], kategorien: ["eintraege", "inkasso"] },
  "/bonitaetsauskunft-beantragen": { themen: ["auskunft"], kategorien: ["auskunft"] },
  "/selbstauskunft-checkliste": { themen: ["auskunft", "berichtigen"], kategorien: ["auskunft", "eintraege"] },
  "/schufa-score-verstehen": { themen: ["score", "urteil"], kategorien: ["score"] },
  "/schufa-neutral-anfragen": { themen: ["anfrage", "kredit"], kategorien: ["score", "kredit"] },
  "/bonitaet-verbessern": { themen: ["aufbau", "score"], kategorien: ["score", "grundlagen"] },
  "/ratenzahlung-und-bonitaet": { themen: ["rate", "kauf"], kategorien: ["inkasso", "kredit"] },
  "/inkasso-brief-erhalten": { themen: ["inkasso", "mahnung", "mahnbescheid"], kategorien: ["inkasso"] },
  "/kredit-ohne-schufa": { themen: ["kredit"], kategorien: ["kredit"] },
  "/kreditkarte": { themen: ["karte"], kategorien: ["karte"] },
  "/girokonto-trotz-negativer-bonitaet": { themen: ["konto", "pfaendung"], kategorien: ["karte"] },
  "/auskunfteien": { themen: ["auskunft", "score", "urteil"], kategorien: ["auskunft", "at", "ch"] },
  "/glossar-bonitaet": { themen: ["score", "regel2026"], kategorien: ["grundlagen", "score"] },
  "/oesterreich": { themen: [], kategorien: ["at"], land: "AT" },
  "/schweiz": { themen: [], kategorien: ["ch"], land: "CH" },
  "/bonitaetsauskunft/oesterreich": { themen: ["auskunft", "score"], kategorien: ["at"], land: "AT" },
  "/bonitaetsauskunft/schweiz": { themen: ["auskunft"], kategorien: ["ch"], land: "CH" },
  "/bonitaetsauskunft/schufa": { themen: ["auskunft", "anfrage"], kategorien: ["auskunft"] },
  "/bonitaetsauskunft/handlungsplan": { themen: ["berichtigen", "aufbau"], kategorien: ["eintraege"] },
  "/privatkunden": { themen: ["aufbau", "karte", "alltag"], kategorien: ["grundlagen", "karte"] },
  "/hilfe": { themen: ["alltag", "identitaet"], kategorien: ["grundlagen", "eintraege"] },
  "/was-ist-fiaon": { themen: ["regel2026", "score"], kategorien: ["score", "grundlagen"] },
  "/werkzeuge": { themen: ["schulden", "rate", "insolvenz"], kategorien: ["grundlagen", "inkasso"] },
  "/werkzeuge/eintrag-pruefen": { themen: ["eintrag", "berichtigen"], kategorien: ["eintraege"] },
  "/werkzeuge/loeschfrist": { themen: ["loeschen", "insolvenz"], kategorien: ["eintraege"] },
  "/werkzeuge/widerspruch": { themen: ["berichtigen", "loeschen", "identitaet"], kategorien: ["eintraege"] },
  "/werkzeuge/selbstauskunft": { themen: ["auskunft"], kategorien: ["auskunft", "ch"] },
  "/werkzeuge/verjaehrung": { themen: ["verjaehrung", "inkasso"], kategorien: ["inkasso", "eintraege"] },
  "/werkzeuge/inkassokosten": { themen: ["inkasso", "mahnung"], kategorien: ["inkasso"] },
  "/werkzeuge/inkasso-antwort": { themen: ["inkasso", "rate"], kategorien: ["inkasso"] },
  "/werkzeuge/mahngebuehren": { themen: ["mahnung", "kauf"], kategorien: ["inkasso"] },
  "/werkzeuge/mahnbescheid": { themen: ["mahnbescheid", "gericht"], kategorien: ["inkasso"] },
  "/werkzeuge/pfaendungsrechner": { themen: ["pfaendung", "gericht"], kategorien: ["inkasso", "grundlagen"] },
  "/werkzeuge/basiskonto": { themen: ["konto"], kategorien: ["karte"] },
  "/werkzeuge/schulden-check": { themen: ["schulden", "insolvenz"], kategorien: ["grundlagen", "score"] },
  "/werkzeuge/schuldenplan": { themen: ["schulden", "rate"], kategorien: ["score", "inkasso"] },
  "/werkzeuge/ratenplan": { themen: ["rate"], kategorien: ["inkasso"] },
  "/werkzeuge/spielraum": { themen: ["alltag", "schulden"], kategorien: ["grundlagen", "kredit"] },
  "/werkzeuge/umschuldung": { themen: ["kredit", "dispo"], kategorien: ["kredit", "score"] },
  "/werkzeuge/kreditrechner": { themen: ["kredit", "rate"], kategorien: ["kredit"] },
  "/werkzeuge/dispo-rechner": { themen: ["dispo", "konto"], kategorien: ["score", "karte"] },
  "/werkzeuge/karten-check": { themen: ["karte", "alltag"], kategorien: ["karte"] },
  "/werkzeuge/kartenkosten": { themen: ["karte", "dispo"], kategorien: ["karte"] },
};

/** Für jede Themenseite ihre Beiträge; kein Beitrag bleibt ohne eine Themenseite. */
export function seitenNetz<T extends NetzEintrag>(liste: readonly T[]): Map<string, T[]> {
  const g = gewichte(liste); const sortiert = [...liste].sort((a, b) => a.slug.localeCompare(b.slug));
  const wert = (p: Profil, a: T): number => {
    const t = new Set(themenVon(a)), l = landVon(a);
    return 3 * p.themen.filter((x) => t.has(x)).reduce((s, x) => s + g(x), 0) + (p.kategorien[0] === a.kategorie ? 4 : p.kategorien.includes(a.kategorie) ? 2 : 0)
      + (p.land ? (l === p.land ? 6 : l === "DACH" ? 0 : -20) : l === "AT" || l === "CH" ? (p.kategorien.includes(l.toLowerCase()) ? 0 : -12) : 0);
  };
  const netz = new Map<string, T[]>(); const herein = new Map<string, number>();
  for (const [pfad, p] of Object.entries(SEITEN_PROFIL)) {
    const beste = sortiert.map((a) => ({ a, w: wert(p, a) })).filter((x) => x.w > 0).sort((x, y) => y.w - x.w || x.a.slug.localeCompare(y.a.slug)).slice(0, JE_SEITE).map((x) => x.a);
    netz.set(pfad, beste); beste.forEach((a) => herein.set(a.slug, (herein.get(a.slug) ?? 0) + 1));
  }
  for (const a of sortiert) {
    if (herein.get(a.slug)) continue;
    const ziel = Object.entries(SEITEN_PROFIL).map(([pfad, p]) => ({ pfad, w: wert(p, a) })).filter((x) => x.w > 0).sort((x, y) => y.w - x.w || x.pfad.localeCompare(y.pfad)).find((x) => netz.get(x.pfad)!.length < JE_SEITE_MAX);
    if (ziel) { netz.get(ziel.pfad)!.push(a); herein.set(a.slug, 1); }
  }
  return netz;
}
