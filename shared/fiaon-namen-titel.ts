// ═══════════════════════════════════════════════════════════════════════════
// TITEL IM NAMEN — eine Erkennung für alle Wege (E-682, 31.12.2026)
//
// DER SCHADEN: Im Meta-Formular schreiben Menschen ihren Titel auch HINTER den Namen („Max Mustermann Dipl.-Ing“). Jede Trennung nahm das
// letzte Wort als Nachnamen — im Vertrag stand dann der ganze Name als Vorname und der Titel als Nachname.
//
// DIE REGEL
//   · Titel, Grade und Anreden am Anfang oder Ende werden erkannt und abgetrennt, auch mehrere („Prof. Dr.“, „Dr. med.“, „M. Sc.“).
//   · Mitten im Namen bleibt alles, wie es ist, und kein Wort wird verändert: Diese Datei trennt nur.
//   · Manche Kürzel sind auch echte Namen (Ing, Mag, Ma, Mba, Sen, Jun). Sie zählen am Rand nur als Titel, wenn daneben noch ein ganzer Name
//     steht, und auf der Prüfungsseite nie als Fehler: Dort bestätigt der Mensch, dass er so im Reisepass steht.
//
// Rein: kein Netz, keine Datenbank. Ohne das Regex-Flag „u“ und ohne Rückschau (das Ziel der Übersetzung kennt beides nicht überall).
// ═══════════════════════════════════════════════════════════════════════════

const L = "A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u024F\\u1E00-\\u1EFF";
/** Hier endet das Wort. */
const E = `(?![${L}])`;
/** „(FH)“, „(Univ.)“ hinter einem Titel. */
const HOCHSCHULE = "(?:\\s*\\(\\s*(?:fh|univ|uni|tu|th|ba|dh|eth|htl)\\.?\\s*\\))?";
/** Was hinter „Dr.“ und „Mag.“ steht: „med.“, „rer. nat.“, „-Ing.“, „h. c.“ */
const FACH = `(?:\\s*-?\\s*(?:ing|med|dent|vet|jur|iur|phil|theol|pharm|habil|techn|mont|agr|mult|rer\\.?\\s*(?:nat|pol|oec|soc|cur|medic|publ)|oec\\.?(?:\\s*(?:publ|troph))?|h\\.?\\s?c)${E}\\.?)*`;
const DR = `(?:univ\\.?\\s*-?\\s*)?d{1,2}r${E}\\.?${FACH}`;
const PROF = `(?:(?:univ|ao|hon)\\.?\\s*-?\\s*)?prof(?:essor(?:in)?)?${E}\\.?`;
const STUDIUM = `(?:(?:wirt(?:sch(?:afts)?)?|wi|bau|verw)\\.?\\s*-?\\s*)?(?:ing(?:enieur(?:in)?)?|kfm|kffr|kaufm(?:ann)?|kauffrau|betriebsw(?:irt(?:in)?)?|betrw|bw|volksw(?:irt(?:in)?)?|vw|[oö]k(?:onom(?:in)?)?|oec|inf(?:orm(?:atiker(?:in)?)?)?|math|phys|chem|biol|geol|geogr|psych|p[aä]d|paed|soz(?:p[aä]d)?|jur|theol|des(?:igner(?:in)?)?|arch|hdl|verwaltungsw(?:irt(?:in)?)?|finanzw(?:irt(?:in)?)?|agr|dolm|pol)${E}`;
const DIPL = `dipl(?:om)?(?:${E}|(?=${STUDIUM}))(?:\\.?\\s*-?\\s*${STUDIUM}|\\.?-[${L}]{2,20}(?:\\.?-[${L}]{2,20})?${E})?\\.?${HOCHSCHULE}`;
/** Titel, die vor und hinter dem Namen stehen können. */
const BEIDE = [PROF, DR, DIPL, `m?mag(?:\\.${FACH}${HOCHSCHULE}|\\.a${E}\\.?|\\s*\\(fh\\))`, `ing\\.${HOCHSCHULE}`, `dkfm${E}\\.?`, "b?mst\\."];
/** Nur vor dem Namen: Anreden und Titel, die sonst Anfangsbuchstaben sein könnten. */
const NUR_VORN = [`(?:herrn?|frau|hr|fr|mr|mrs|ms)${E}\\.?`, `dott(?:\\.?\\s?ssa)?${E}\\.?`, `lic\\.(?:\\s*(?:oec|iur|jur|phil|theol|rer\\.?\\s*pol)${E}\\.?)*`];
/** Nur hinter dem Namen: Grade und „jun.“ / „sen.“ — „M. A. Mustermann“ sind vorn Initialen. */
const NUR_HINTEN = [
  `(?:emba|m\\.b\\.a|bba|m\\.?\\s?sc|b\\.?\\s?sc|ll\\.?\\s?[mb]|ph\\.?\\s?d|b\\.\\s?eng|m\\.\\s?eng|m\\.\\s?a|b\\.\\s?a|m\\.\\s?ed|b\\.\\s?ed)${E}\\.?${HOCHSCHULE}`, "bakk\\.",
  "(?:master|bachelor)\\s+of\\s+(?:science|arts|laws|engineering|education|business(?:\\s+administration)?)",
  "(?:jun|sen)\\.", `(?:jr|sr)${E}\\.?`,
];
const VORN = new RegExp(`^(?:${[...BEIDE, ...NUR_VORN].join("|")})`, "i");
const HINTEN = new RegExp(`(?:^|[\\s,;(/])(${[...BEIDE, ...NUR_HINTEN].join("|")})[\\s,;)]*$`, "i");
const NUR_ANREDE = /^(?:herrn?|frau|hr|fr|mr|mrs|ms|dott)$/i;
/** Kürzel, die auch echte Namen sind: nur am Rand eines ganzen Namens ein Titel. */
const SCHWACH_VORN = /^(?:ing|m?mag|mst)$/i;
const schwachHinten = (wort: string, davor: string): boolean => /^(?:ing|m?mag|mst)$/i.test(wort) || /^(?:MBA|mba)$/.test(wort)
  || (/^(?:MA|BA|MEng|BEng|MEd|BEd)$/.test(wort) && davor !== davor.toUpperCase()) || (/^(?:jun|sen)$/.test(wort) && davor !== davor.toLowerCase());

const glatt = (v: unknown): string => String(v ?? "").normalize("NFKC").replace(/\s+/g, " ").trim().slice(0, 200);
const rand = (s: string): string => s.replace(/^[\s,;)]+/, "").replace(/[\s,;(/-]+$/, "");
const woerter = (s: string): string[] => s.split(" ").filter(Boolean);

export interface TitelTrennung {
  /** Der Name ohne Titel am Rand — leer, wenn nur Titel dastanden. */
  kern: string;
  vorn: string[];
  hinten: string[];
}
/** „Dr. Max Mustermann, MBA“ → { vorn: ["Dr."], kern: "Max Mustermann", hinten: ["MBA"] }. Rein. */
export function titelTrennen(voll: unknown, opt: { nurSichere?: boolean } = {}): TitelTrennung {
  let kern = rand(glatt(voll));
  const vorn: string[] = [], hinten: string[] = [];
  for (let i = 0; i < 8 && kern; i++) {
    const v = VORN.exec(kern);
    // „Dr.Max“ ohne Leerzeichen kommt vor: Nach einem Punkt darf der Name direkt weitergehen.
    if (v && (v[0].length === kern.length || v[0].endsWith(".") || /[\s,;/]/.test(kern[v[0].length]))) { vorn.push(v[0].trim()); kern = rand(kern.slice(v[0].length)); continue; }
    const h = HINTEN.exec(kern);
    if (h) { hinten.unshift(h[1].trim()); kern = rand(kern.slice(0, h.index)); continue; }
    if (opt.nurSichere) break;
    const w = woerter(kern);
    if (w.length < 3) break;
    if (SCHWACH_VORN.test(w[0])) { vorn.push(w[0]); kern = rand(w.slice(1).join(" ")); continue; }
    if (schwachHinten(w[w.length - 1], w.slice(0, -1).join(" "))) { hinten.unshift(w[w.length - 1]); kern = rand(w.slice(0, -1).join(" ")); continue; }
    break;
  }
  return { kern, vorn, hinten };
}

/** Ein voller Name ohne Titel → Vor- und Nachname (letztes Wort = Nachname); null, wenn dann nicht beides da ist. Rein. */
export function vollnameTeilen(voll: unknown): { vorname: string; nachname: string } | null {
  const w = woerter(titelTrennen(voll).kern);
  return w.length < 2 ? null : { vorname: w.slice(0, -1).join(" "), nachname: w[w.length - 1] };
}

/** Teile eines Titels, die beim Trennen am Leerzeichen allein übrig bleiben („Dr. med.“ → „med.“, „Dipl.-Ing. (FH)“ → „(FH)“). */
const REST = "med|dent|vet|jur|iur|phil|theol|habil|rer|nat|pol|oec|techn|kfm|kffr|sc|h\\.?c|fh|univ|tu";
const REST_SICHER = new RegExp(`^(?:\\(\\s*(?:${REST})\\.?\\s*\\)|(?:${REST})\\.|kfm|kffr)$`, "i");
const REST_KLEIN = new RegExp(`^(?:${REST})$`);
const REST_OFFEN = new RegExp(`^(?:${REST}|ing|m?mag|mst|mba|betriebswirt(?:in)?|ingenieur(?:in)?)$`, "i");

/**
 * Sieht dieser Namensteil wie ein Titel aus? „titel“ = nur Titel, so heißt niemand · „unsicher“ = Titel neben dem Namen oder ein Kürzel,
 * das auch ein Name sein kann (dann bestätigt der Mensch) · „ok“. Ein leeres Feld ist „ok“, das prüft das Formular selbst. Rein.
 */
export function titelStufe(teil: unknown): "ok" | "unsicher" | "titel" {
  const s = glatt(teil);
  if (!s) return "ok";
  if (REST_SICHER.test(s) || REST_KLEIN.test(s)) return "titel";
  // „Herr“ und „Dott“ gibt es auch als Nachnamen — allein im Feld fragt die Seite nach, sie sperrt nicht.
  if (NUR_ANREDE.test(s)) return "unsicher";
  const t = titelTrennen(s, { nurSichere: true });
  if (!t.kern) return "titel";
  if (t.vorn.length || t.hinten.length) return "unsicher";
  const w = woerter(s); const letztes = w[w.length - 1];
  return REST_OFFEN.test(s) || /^(?:MA|BA|MBA|mba|MEng|BEng|MEd|BEd|jun|sen)$/.test(letztes) || (w.length > 1 && /^(?:ing|m?mag)$/i.test(letztes)) ? "unsicher" : "ok";
}

/** Was mit einem Namen für den Vertrag ist: Felder, in denen nur ein Titel steht, und ob der Kunde ihn bestätigen muss. Rein. */
export function vertragsNamePruefen(n: { vorname?: unknown; nachname?: unknown }): { nurTitel: "vorname" | "nachname" | null; frage: boolean } {
  const nach = titelStufe(n.nachname);
  const nurTitel = nach === "titel" ? "nachname" as const : titelStufe(n.vorname) === "titel" ? "vorname" as const : null;
  return { nurTitel, frage: !!nurTitel || nach === "unsicher" };
}

/**
 * Der Vorschlag für die Namensfelder, bevor der Kunde sie zum ersten Mal übernimmt: ohne Titel, und steht im Nachnamen nur ein Titel, neu
 * geteilt. Was der Kunde selbst geändert oder schon übernommen hat, bleibt. Rein.
 */
export function namensVorschlag<T extends { vorname: string; nachname: string }>(w: T, gespeichert: { vorname: string; nachname: string; geburtsdatum?: string | null }): T {
  const unberuehrt = !gespeichert.geburtsdatum && w.vorname === gespeichert.vorname && w.nachname === gespeichert.nachname;
  const nurTitel = titelStufe(w.nachname) === "titel";
  if (!unberuehrt && !nurTitel) return w;
  const v = titelTrennen(w.vorname), n = titelTrennen(w.nachname);
  if (!nurTitel) return v.vorn.length + v.hinten.length + n.vorn.length + n.hinten.length && v.kern && n.kern ? { ...w, vorname: v.kern, nachname: n.kern } : w;
  const neu = vollnameTeilen(`${w.vorname} ${w.nachname}`) ?? vollnameTeilen(w.vorname);
  return neu ? { ...w, ...neu } : w;
}

/** Texte auf der Prüfungsseite. Kunden gesiezt. */
export const NAME_TEXTE = {
  nurTitel: { vorname: "Hier steht nur ein Titel. Bitte tragen Sie Ihren Vornamen ein, genau wie in Ihrem Reisepass.", nachname: "Hier steht nur ein Titel. Bitte tragen Sie Ihren Nachnamen ein, genau wie in Ihrem Reisepass." },
  frage: "Mein Vor- und Nachname stehen genau so in meinem Reisepass.",
  grund: "Ihr Name kommt so in Ihren Vertrag und in die Unterlagen Ihrer Gesellschaft.",
  fehlt: "Bitte bestätigen Sie Ihren Namen.",
  neuLaden: "Bitte laden Sie die Seite neu und bestätigen Sie Ihren Namen, genau wie in Ihrem Reisepass.",
  /** Nur für die Leitung (Liste „Fehlt für die Annahme“). */
  intern: "Auftraggeber: Der Nachname sieht wie ein Titel aus. Der Kunde bestätigt seinen Namen auf seiner Seite.",
  internNurTitel: "Auftraggeber: Als Vor- oder Nachname steht nur ein Titel. Bitte den Namen wie im Reisepass eintragen.",
} as const;
