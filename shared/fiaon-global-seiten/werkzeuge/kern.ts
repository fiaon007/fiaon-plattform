// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DER BAUSTEIN „WERKZEUG“: DAS GERÜST (25.11.2026, E-530)
//
// Ein Werkzeug ist ein kleiner Rechner oder Prüfer auf einer Ratgeberseite (Baustein typ „werkzeug“ im Register).
// Jedes Werkzeug ist EIN reines Modul unter shared/fiaon-global-seiten/werkzeuge/<key>.ts — ohne Browser, ohne
// „heute“, ohne Netz. Aus demselben Modul lesen:
//   · der Browser (client/src/components/site/global-seite/Werkzeug.tsx): Felder zeichnen, live rechnen,
//   · der Vorrenderer und /llms-full.txt (blockAlsText → werkzeugAlsText): das Beispiel-Ergebnis als Tabelle,
//   · die Prüfstände (pruef-werkzeuge, pruef-global-seiten §13–§15, pruef-global-en, pruef-wortwand-de,
//     pruef-global-leitfaden über werkzeuge/ergebnisse.ts, pruef-artikel-e530): jedes Wort aus Feldern, Vorgabe und
//     allen Beispielen, jede Zahl Dritter mit Quelle, die Zahlen in DE und EN gleich.
// Regel 1 der SEO-Tabelle: Der Browser zeigt beim Laden genau das Ergebnis der festen Beispiel-Eingabe `vorgabe` —
// dasselbe, was Suchmaschinen im Vorab-HTML lesen. Deshalb rechnet nichts hier mit dem Tag von heute.
//
// Diese Datei: Datenmodell, Zahl- und Datumsformat (de-DE / en-GB wie verkaufEur/verkaufUsd), das Säubern der
// Eingabe, die Kalender-Datei (.ics) und die festen Rahmenwörter, die auch der Server braucht.
//
// ── SO BAUT EIN AUTOR SEIN WERKZEUG (Runde E-530) ─────────────────────────
// Muster für alles: ./delaware-franchise-tax.ts. Index, React, CSS und die Prüfstände fasst der Autor nicht an.
//   1. DATEI. werkzeuge/<key>.ts gibt es schon als Gerüst (werkzeugEntwurf). Ganz ersetzen durch
//      `export const WERKZEUG = definiereWerkzeug({ key, felder, vorgabe, beispiele, rechne, zahlen, quellen, proben })`.
//      Den key nicht ändern (= Dateiname = `rechner` im Baustein).
//   2. ZAHLEN DRITTER. Jede Gebühr, Steuer, Schwelle, Frist und jeder Prozentsatz steht EINMAL in `zahlen`
//      ({ wert, quelle: https-Adresse aus `quellen`, stand: Tag der Prüfung }). Auch die TEXTE nehmen ihre Zahlen
//      von dort — usdText(Z.x.wert, sp), zahlText(…), prozentText(…), usdMio(…), datumText(…) —, nie getippt.
//      Sonst rechnet das Werkzeug nach einer Änderung neu, und der Satz daneben bleibt alt.
//   3. FELDER UND WÖRTER. Jedes sichtbare Wort steht DE und EN (Zweisprachig). Feldschlüssel nur a–z, 0–9, „-“.
//      `zeigeWenn` blendet ein Feld ein ({ feld, ist } oder eine Liste davon, alle müssen gelten; ist das genannte Feld
//      selbst ausgeblendet, ist es dieses auch). Ein Ja/Nein ist ein eigenes Feld — nie einen Sonderwert wie „0“ als
//      Signal nehmen (Rundung!).
//   4. ERGEBNIS. rechne(e, sp) bekommt eine gesäuberte Eingabe und gibt { ampel?, zeilen?, tabelle?, hinweise?,
//      termine? } zurück — DE und EN GLEICH GEBAUT (gleiche Teile, Anzahlen, Daten, Terminschlüssel, gleiche Zahlen).
//      Termine mit sprachneutralem `schluessel` („rest“, „voraus-1“): Er hält die Kalender-UID fest.
//      Fälligkeiten als Datum, nie „in 45 Tagen“. Die Einschätzung ist eine Einschätzung, nie eine Zusage.
//   5. BEISPIELE. `vorgabe` = das Beispiel, das Google liest (fest, nie „heute“, alle Felder). Dazu mindestens vier
//      `beispiele` — und zusammen müssen sie JEDEN Textzweig von rechne erreichen (jede Stufe, jede Ampelfarbe, jede
//      Option, Randfälle wie Grenze, Höchstwert, „nicht berechenbar“, widersprüchliche Angaben). Die Wortwände sehen
//      nur Texte, die ein Beispiel wirklich erzeugt; pruef-werkzeuge meldet Optionen, die kein Beispiel nutzt.
//      Amtliche Rechenbeispiele als `proben` (pruefe() → null = stimmt, sonst die Abweichung).
//   6. WORTREGELN (Rezept E-530 code.md (d), geprüft von den Wänden): kein „Paket/package“, kein „Preis“ (→ Gebühr,
//      Kosten, Honorar), kein „kostenlos/gratis/free“, kein „einfach/easy/simple“, kein „empfohlen/recommend“ (→ „nach
//      Ihren Angaben“, „maßgeblich“), keine Ziffer vor Tagen/Wochen/Monaten, kein Zins/Zinssatz als Zahl (auch nicht für
//      Säumniszuschläge: „1,5 % je Monat“), kein Steuerversprechen („sparen“, „steuerfrei“), keine Superlative,
//      Österreich/Schweiz nie neben Konto, Karte oder Finanzierung; Englisch britisch, keine deutschen Zahlformate.
//   7. SEITE (je Sprache eine Datei, gleich gebaut). Genau ein Baustein
//      { typ: "werkzeug", id: "rechner", h2, lead, rechner: "<key>", name (8–70 Zeichen), beschreibung (40–200) } —
//      in DE und EN mit gleichem `rechner`, gleicher id an gleicher Stelle und beide mit oder beide ohne `lead`.
//      Alle `quellen` des Werkzeugs stehen auch in den `quellen` der Seite. Datenblock: Die Seite bekommt von selbst
//      einen WebApplication-Knoten (#rechner) und Article.hasPart — bewusst OHNE offers und ohne Bewertung (das
//      Werkzeug wird nicht verkauft; ein Software-Rich-Result gibt es dafür nicht, das ist gewollt).
//   8. PRÜFEN (beide ohne Datenbank, im Worktree; die Variablen E530_NEU_* stehen INNERHALB von env -i, sonst löscht es sie):
//        env -i HOME="$HOME" PATH="$PATH" TZ=Europe/Berlin CRONS=aus DOTENV_CONFIG_PATH=/dev/null SESSION_SECRET=pruefstand \
//          DATABASE_URL=postgresql://pruef@127.0.0.1:9/keine \
//          node_modules/.bin/tsx scripts/pruef-werkzeuge.ts shared/fiaon-global-seiten/werkzeuge/<key>.ts
//        env -i HOME="$HOME" PATH="$PATH" TZ=Europe/Berlin CRONS=aus DOTENV_CONFIG_PATH=/dev/null SESSION_SECRET=pruefstand \
//          DATABASE_URL=postgresql://pruef@127.0.0.1:9/keine \
//          E530_NEU_DE=/business/wissen/<a>,/business/wissen/<b> E530_NEU_EN=/en/business/knowledge/<a>,… \
//          node_modules/.bin/tsx scripts/pruef-artikel-e530.ts <seite-de.ts> <seite-en.ts>
//      E530_NEU_DE/EN nennen die neuen Seiten der Runde, die einander unter „Weiterlesen“ verlinken dürfen, bevor sie
//      im Register stehen. Beide Läufe müssen „0 Fehler“ melden; „Hinweis … kommt in keinem Beispiel vor“ heißt: ein
//      Beispiel ergänzen.
// ═══════════════════════════════════════════════════════════════════════════

export type WerkzeugSprache = "de" | "en";
/** Jedes sichtbare Wort steht in beiden Sprachen — die Prüfstände lesen beide. */
export interface Zweisprachig { de: string; en: string }

export type WerkzeugWert = number | string | boolean | string[];
export type WerkzeugEingabe = Record<string, WerkzeugWert>;

export interface WerkzeugOption { key: string; label: Zweisprachig }
/** Bedingung für die Sichtbarkeit eines Felds: Feld `feld` hat einen der Werte in `ist`. */
export interface WerkzeugBedingung { feld: string; ist: (string | boolean)[] }

interface FeldBasis {
  /** Maschinenwert (kein Text): Schlüssel in der Eingabe. Nur a–z, 0–9 und Bindestrich. */
  key: string;
  label: Zweisprachig;
  /** Ein Satz unter dem Feld (was gemeint ist, wo man die Zahl findet). */
  hilfe?: Zweisprachig;
  /**
   * Das Feld erscheint nur, wenn ein anderes Feld einen dieser Werte hat (z. B. nur bei Rechtsform „Corporation“).
   * Eine Liste: Alle Bedingungen müssen gelten. Ist das genannte Feld selbst ausgeblendet, ist es dieses auch.
   */
  zeigeWenn?: WerkzeugBedingung | WerkzeugBedingung[];
}
export type WerkzeugFeld =
  /** Zahl mit Grenzen; `schritt` legt die Genauigkeit fest (1 = ganze Zahl, 0.01 = Cent). Geld: `waehrung`, sonst `einheit`. */
  | (FeldBasis & { typ: "zahl"; min: number; max: number; schritt: number; waehrung?: "USD" | "EUR"; einheit?: Zweisprachig })
  /** Eine aus mehreren Möglichkeiten (bis vier: Schalterleiste, mehr: Auswahlliste). */
  | (FeldBasis & { typ: "auswahl"; optionen: WerkzeugOption[] })
  | (FeldBasis & { typ: "ja-nein" })
  /** Datum als ISO yyyy-mm-dd, mit festen Grenzen (nie „heute“). */
  | (FeldBasis & { typ: "datum"; min: string; max: string })
  /** Mehrere ankreuzen. */
  | (FeldBasis & { typ: "mehrfach"; optionen: WerkzeugOption[] });

/** Das Ergebnis — für alle Werkzeuge gleich gebaut, damit Browser, Vorrenderer und Prüfstand es ohne Sonderfall lesen. */
export interface WerkzeugErgebnis {
  /** Eine dezente Marke mit einem Satz — Einschätzung, nie Zusage. */
  ampel?: { stufe: "gruen" | "gelb" | "rot"; text: string };
  /**
   * Ergebniszeilen: Bezeichnung, Wert, auf Wunsch ein kurzer Zusatz. `haupt` = DIE Antwort des Werkzeugs (höchstens eine):
   * Sie steht im Browser oben und groß. Ohne Angabe gilt die erste Zeile — also setzen, sobald davor Zwischenschritte stehen.
   */
  zeilen?: { label: string; wert: string; hinweis?: string; haupt?: true }[];
  /** Eine Tabelle; `hervor` = Index der hervorgehobenen ZEILE (z. B. der niedrigere Rechenweg). */
  tabelle?: { kopf: string[]; zeilen: string[][]; hervor?: number };
  hinweise?: string[];
  /**
   * Termine → Kalender-Datei (.ics). `datum` als ISO yyyy-mm-dd. `schluessel` (Maschinenwert, a–z, 0–9, „-“, in DE und
   * EN gleich, etwa „rest“ oder „voraus-1“) hält die Kalender-UID fest — ohne ihn zählt die Stelle in der Liste.
   */
  termine?: { titel: string; datum: string; text: string; schluessel?: string }[];
}

/** Eine Zahl Dritter (Gebühr, Steuer, Schwelle, Frist) — immer mit amtlicher Quelle und dem Tag der Prüfung. */
export interface WerkzeugZahl { wert: number; quelle: string; stand: string }

export interface WerkzeugQuelle { titel: string; url: string }

export interface Werkzeug {
  /** Maschinenwert = Dateiname = `rechner` im Baustein. */
  key: string;
  felder: WerkzeugFeld[];
  /** Die feste Beispiel-Eingabe: Sie steht beim Laden in den Feldern und im Vorab-HTML. */
  vorgabe: WerkzeugEingabe;
  /** Mindestens vier weitere Eingaben für die Prüfstände — auch Randfälle (Grenzen, leere Angaben, Höchstwerte). */
  beispiele: WerkzeugEingabe[];
  /** Rechnet. Die Eingabe ist schon gesäubert (alle Felder da, in ihren Grenzen). */
  rechne(e: WerkzeugEingabe, sp: WerkzeugSprache): WerkzeugErgebnis;
  /** Die Zahlen Dritter, mit denen das Modul rechnet. */
  zahlen: Record<string, WerkzeugZahl>;
  /** Die Quellen des Werkzeugs (Titel + https) — die Seite nennt sie in ihren `quellen`. */
  quellen: WerkzeugQuelle[];
  /** Amtliche Rechenbeispiele als Selbstprobe: null = stimmt, sonst die Abweichung (Text nur für den Prüfstand). */
  proben?: { name: string; pruefe: () => string | null }[];
  /** true = Gerüst ohne Inhalt: Der Autor füllt die Datei. Eine Seite mit einem Entwurf hält kein Prüfstand für fertig. */
  entwurf?: boolean;
}

/** Feste Rahmenwörter, die Browser UND Vorab-HTML tragen (Regel 1). Reine Browserwörter: client/src/i18n/global-seite.ts. */
export const WERKZEUG_WORTE = {
  de: { angaben: "Ihre Angaben", ergebnis: "Ergebnis", bezeichnung: "Position", wert: "Wert", beispiel: "Beispiel mit diesen Angaben", ja: "Ja", nein: "Nein", termine: "Termine", einschaetzung: "Einschätzung", stufe: { gruen: "Grün", gelb: "Gelb", rot: "Rot" } },
  en: { angaben: "Your details", ergebnis: "Result", bezeichnung: "Item", wert: "Value", beispiel: "Example with these details", ja: "Yes", nein: "No", termine: "Dates", einschaetzung: "Assessment", stufe: { gruen: "Green", gelb: "Amber", rot: "Red" } },
} as const;

// ── Zahlen und Daten ─────────────────────────────────────────────────────────
const ORT = { de: "de-DE", en: "en-GB" } as const;

/** „10.000.000“ / „10,000,000“; Nachkommastellen nur, wo es sie gibt (höchstens `nachkomma`). */
export function zahlText(n: number, sp: WerkzeugSprache, nachkomma = 0): string {
  return n.toLocaleString(ORT[sp], { minimumFractionDigits: 0, maximumFractionDigits: nachkomma });
}
/** Ein Dollarbetrag wie in fakten.ts: „85.165 $“ / „$85,165“, Cent nur, wenn es sie gibt („138,75 $“). */
export function usdText(n: number, sp: WerkzeugSprache): string {
  const gerundet = Math.round(n * 100) / 100;
  const ganz = Number.isInteger(gerundet);
  const t = Math.abs(gerundet).toLocaleString(ORT[sp], { minimumFractionDigits: ganz ? 0 : 2, maximumFractionDigits: ganz ? 0 : 2 });
  const vz = gerundet < 0 ? "−" : "";
  return sp === "en" ? `${vz}$${t}` : `${vz}${t} $`;
}
/** Ein kleiner Dollarbetrag bis zur sechsten Stelle (Nennwert je Aktie): „0,00001 $“ / „$0.00001“. */
export function usdGenau(n: number, sp: WerkzeugSprache): string {
  const t = n.toLocaleString(ORT[sp], { minimumFractionDigits: 0, maximumFractionDigits: 6 });
  return sp === "en" ? `$${t}` : `${t} $`;
}
/** Große Dollarbeträge in Millionen: „750 Mio. $“ / „$750 million“ (eine Nachkommastelle, wo es sie gibt). */
export function usdMio(n: number, sp: WerkzeugSprache): string {
  const t = zahlText(n / 1e6, sp, 1);
  return sp === "en" ? `$${t} million` : `${t} Mio. $`;
}
/** Ein Euro-Betrag: „2.799 €“ / „€2,799“ (Cent nur, wenn es sie gibt). */
export function eurText(n: number, sp: WerkzeugSprache): string {
  const gerundet = Math.round(n * 100) / 100;
  const ganz = Number.isInteger(gerundet);
  const t = gerundet.toLocaleString(ORT[sp], { minimumFractionDigits: ganz ? 0 : 2, maximumFractionDigits: ganz ? 0 : 2 });
  return sp === "en" ? `€${t}` : `${t} €`;
}
/** „1,5 %“ / „1.5%“. */
export function prozentText(n: number, sp: WerkzeugSprache): string {
  const t = n.toLocaleString(ORT[sp], { maximumFractionDigits: 2 });
  return sp === "en" ? `${t}%` : `${t} %`;
}

const MONATE = {
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
} as const;
/** Ist das ein echtes Datum yyyy-mm-dd (auch 29. Februar nur im Schaltjahr)? */
export function isoGueltig(iso: unknown): iso is string {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [j, m, t] = iso.split("-").map(Number);
  const d = new Date(Date.UTC(j, m - 1, t));
  return d.getUTCFullYear() === j && d.getUTCMonth() === m - 1 && d.getUTCDate() === t;
}
/** „1. März 2027“ / „1 March 2027“ — aus dem ISO-Datum, ohne Zeitzone und ohne „heute“. */
export function datumText(iso: string, sp: WerkzeugSprache): string {
  if (!isoGueltig(iso)) return iso;
  const [j, m, t] = iso.split("-").map(Number);
  return sp === "en" ? `${t} ${MONATE.en[m - 1]} ${j}` : `${t}. ${MONATE.de[m - 1]} ${j}`;
}
/** Ein Tag später (für das Ende eines ganztägigen Termins). */
export function naechsterTag(iso: string): string {
  const [j, m, t] = iso.split("-").map(Number);
  return new Date(Date.UTC(j, m - 1, t + 1)).toISOString().slice(0, 10);
}
/** Tage auf ein ISO-Datum rechnen (negativ = davor). */
export function tagePlus(iso: string, tage: number): string {
  const [j, m, t] = iso.split("-").map(Number);
  return new Date(Date.UTC(j, m - 1, t + tage)).toISOString().slice(0, 10);
}

// ── Eingabe säubern ──────────────────────────────────────────────────────────
const nachkommaVon = (schritt: number): number => {
  const s = String(schritt);
  if (s.includes("e-")) return Number(s.split("e-")[1]);
  return s.includes(".") ? s.split(".")[1].length : 0;
};
/** Rundet auf die Genauigkeit des Schritts (0.000001 → sechs Stellen) und hält die Grenzen. */
export function zahlInGrenzen(feld: Extract<WerkzeugFeld, { typ: "zahl" }>, n: number): number {
  const stellen = nachkommaVon(feld.schritt);
  const gerundet = Number(n.toFixed(Math.min(10, stellen)));
  return Math.min(feld.max, Math.max(feld.min, gerundet));
}

/** Die Bedingungen eines Felds als Liste (eine, mehrere oder keine). */
export const bedingungenVon = (f: WerkzeugFeld): WerkzeugBedingung[] => (!f.zeigeWenn ? [] : Array.isArray(f.zeigeWenn) ? f.zeigeWenn : [f.zeigeWenn]);
/**
 * Ist das Feld bei dieser Eingabe sichtbar? Alle Bedingungen müssen gelten; mit `felder` auch die Sichtbarkeit der
 * genannten Felder selbst (ein Feld hinter einem ausgeblendeten Feld bleibt ausgeblendet).
 */
export function feldSichtbar(f: WerkzeugFeld, e: WerkzeugEingabe, felder?: WerkzeugFeld[], tiefe = 0): boolean {
  return bedingungenVon(f).every((b) => {
    if (!b.ist.some((x) => x === e[b.feld])) return false;
    const ziel = felder?.find((g) => g.key === b.feld);
    return !ziel || tiefe > 8 || feldSichtbar(ziel, e, felder, tiefe + 1);
  });
}

/**
 * Jede Eingabe — auch unvollständige oder fremde (Browser, Prüfstand) — wird zu einer gültigen: alle Felder vorhanden,
 * Zahlen in ihren Grenzen, Auswahl aus der Liste, Datum gültig. Was nicht passt, kommt aus der Vorgabe.
 */
export function normalisiere(w: Pick<Werkzeug, "felder" | "vorgabe">, e: unknown): WerkzeugEingabe {
  const roh = e && typeof e === "object" && !Array.isArray(e) ? (e as Record<string, unknown>) : {};
  const aus: WerkzeugEingabe = {};
  for (const f of w.felder) {
    const v = roh[f.key];
    const vor = w.vorgabe[f.key];
    switch (f.typ) {
      case "zahl": {
        const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
        aus[f.key] = zahlInGrenzen(f, Number.isFinite(n) ? n : Number(vor));
        break;
      }
      case "auswahl": {
        const ok = (x: unknown): x is string => typeof x === "string" && f.optionen.some((o) => o.key === x);
        aus[f.key] = ok(v) ? v : ok(vor) ? vor : f.optionen[0].key;
        break;
      }
      case "ja-nein":
        aus[f.key] = typeof v === "boolean" ? v : typeof vor === "boolean" ? vor : false;
        break;
      case "datum": {
        const ok = (x: unknown): x is string => isoGueltig(x) && x >= f.min && x <= f.max;
        aus[f.key] = ok(v) ? v : ok(vor) ? vor : f.min;
        break;
      }
      case "mehrfach": {
        const gueltig = (x: unknown): string[] => (Array.isArray(x) ? x.filter((k): k is string => typeof k === "string" && f.optionen.some((o) => o.key === k)) : []);
        aus[f.key] = Array.isArray(v) ? Array.from(new Set(gueltig(v))) : gueltig(vor);
        break;
      }
    }
  }
  return aus;
}

/**
 * So legt ein Autor sein Werkzeug an: `export const WERKZEUG = definiereWerkzeug({ … })`. Die Hülle säubert jede
 * Eingabe, bevor `rechne` sie sieht, und nimmt jede Sprache außer „en“ als Deutsch.
 */
export function definiereWerkzeug(def: Werkzeug): Werkzeug {
  const roh = def.rechne;
  return { ...def, rechne: (e, sp) => roh(normalisiere(def, e), sp === "en" ? "en" : "de") };
}

/** Das Gerüst für ein Werkzeug, das ein Autor noch füllt — rechnet nichts, sagt nichts, steht auf keiner Seite. */
export function werkzeugEntwurf(key: string): Werkzeug {
  return definiereWerkzeug({
    key, entwurf: true,
    felder: [{ key: "angabe", typ: "ja-nein", label: { de: "Angabe", en: "Detail" } }],
    vorgabe: { angabe: false },
    beispiele: [{ angabe: true }, { angabe: false }, {}, { angabe: "x" }],
    rechne: (_e, sp) => ({ hinweise: [sp === "en" ? "This tool is being prepared." : "Dieses Werkzeug ist in Arbeit."] }),
    zahlen: {},
    quellen: [],
  });
}

// ── Texte eines Ergebnisses und der Felder ───────────────────────────────────
/** Der Wert eines Felds als Text — für „Ihre Angaben im Beispiel“ im Vorab-HTML und für die Prüfstände. */
export function feldWertText(f: WerkzeugFeld, wert: WerkzeugWert, sp: WerkzeugSprache): string {
  const W = WERKZEUG_WORTE[sp];
  switch (f.typ) {
    case "zahl": {
      const n = Number(wert);
      if (f.waehrung === "USD") return n < 1 && n > 0 ? usdGenau(n, sp) : usdText(n, sp);
      if (f.waehrung === "EUR") return eurText(n, sp);
      const t = zahlText(n, sp, Math.min(6, nachkommaVon(f.schritt)));
      return f.einheit ? `${t} ${f.einheit[sp]}` : t;
    }
    case "auswahl": return f.optionen.find((o) => o.key === wert)?.label[sp] ?? String(wert);
    case "ja-nein": return wert ? W.ja : W.nein;
    case "datum": return datumText(String(wert), sp);
    case "mehrfach": {
      const liste = Array.isArray(wert) ? wert : [];
      return liste.length ? liste.map((k) => f.optionen.find((o) => o.key === k)?.label[sp] ?? k).join(", ") : "—";
    }
  }
}

/** Die sichtbaren Wörter der Felder (Bezeichnung, Hilfe, Einheit, Optionen) in einer Sprache. */
export function feldTexte(w: Pick<Werkzeug, "felder">, sp: WerkzeugSprache): string[] {
  const aus: string[] = [];
  for (const f of w.felder) {
    aus.push(f.label[sp]);
    if (f.hilfe) aus.push(f.hilfe[sp]);
    if (f.typ === "zahl" && f.einheit) aus.push(f.einheit[sp]);
    if (f.typ === "auswahl" || f.typ === "mehrfach") for (const o of f.optionen) aus.push(o.label[sp]);
  }
  return aus.filter((t) => t.trim());
}

/** Jeder sichtbare Satz eines Ergebnisses (Marke, Zeilen, Tabelle, Hinweise, Termine samt Datum). */
export function ergebnisTexte(r: WerkzeugErgebnis, sp: WerkzeugSprache): string[] {
  const aus: string[] = [];
  if (r.ampel) aus.push(r.ampel.text);
  for (const z of r.zeilen ?? []) aus.push(z.label, z.wert, ...(z.hinweis ? [z.hinweis] : []));
  if (r.tabelle) { aus.push(...r.tabelle.kopf); for (const z of r.tabelle.zeilen) aus.push(...z); }
  aus.push(...(r.hinweise ?? []));
  for (const t of r.termine ?? []) aus.push(t.titel, t.text, datumText(t.datum, sp));
  return aus.filter((t) => t.trim());
}

// ── Kalender-Datei (RFC 5545) ────────────────────────────────────────────────
/** Kurzer, fester Fingerabdruck eines Texts (für eine UID, die bei gleichem Fall gleich bleibt). */
export function fingerabdruck(t: string): string {
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
const icsText = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const utf8Laenge = (zeichen: string): number => { const c = zeichen.codePointAt(0) ?? 0; return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4; };
/** Zeilen über 75 Byte werden gefaltet: Fortsetzung beginnt mit einem Leerzeichen (RFC 5545, 3.1). */
function falte(zeile: string): string {
  const teile: string[] = [];
  let aktuell = ""; let bytes = 0; let grenze = 75;
  for (const z of Array.from(zeile)) {
    const l = utf8Laenge(z);
    if (bytes + l > grenze) { teile.push(aktuell); aktuell = ""; bytes = 0; grenze = 74; }
    aktuell += z; bytes += l;
  }
  teile.push(aktuell);
  return teile.join("\r\n ");
}

/**
 * Die Termine eines Ergebnisses als Kalender-Datei: ganztägig (DTSTART;VALUE=DATE), mit Erinnerung sieben Tage vorher.
 * Die UID hängt an Werkzeug, Datum, dem sprachneutralen Terminschlüssel und einem Fingerabdruck der Eingabe — nicht an
 * der Sprache: Wer dieselbe Rechnung deutsch und englisch lädt, bekommt keinen doppelten Termin; wer zwei Gesellschaften
 * mit derselben Frist rechnet, behält beide Termine.
 * `stempel` (DTSTAMP, „20261125T120000Z“) gibt der Aufrufer: der Browser die Uhrzeit, der Prüfstand einen festen Wert.
 */
export function werkzeugIcs(termine: NonNullable<WerkzeugErgebnis["termine"]>, o: { rechner: string; name: string; stempel: string; sp: WerkzeugSprache; eingabe?: WerkzeugEingabe }): string {
  const fall = fingerabdruck(JSON.stringify(o.eingabe ?? {}));
  const z: string[] = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FIAON LTD//FIAON Global//" + o.sp.toUpperCase(), "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${icsText(o.name)}`];
  termine.forEach((t, i) => {
    const tag = t.datum.replace(/-/g, "");
    z.push(
      "BEGIN:VEVENT",
      `UID:${o.rechner}-${tag}-${t.schluessel ?? `t${i + 1}`}-${fall}@fiaon.com`,
      `DTSTAMP:${o.stempel}`,
      `DTSTART;VALUE=DATE:${tag}`,
      `DTEND;VALUE=DATE:${naechsterTag(t.datum).replace(/-/g, "")}`,
      `SUMMARY:${icsText(t.titel)}`,
      `DESCRIPTION:${icsText(t.text)}`,
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsText(t.titel)}`, "TRIGGER:-P7D", "END:VALARM",
      "END:VEVENT",
    );
  });
  z.push("END:VCALENDAR");
  return `${z.map(falte).join("\r\n")}\r\n`;
}

/** Prüft eine Kalender-Datei (für die Prüfstände): Rahmen, CRLF, Zeilenlänge, je Termin UID, Datum, Titel. Leer = gültig. */
export function icsFehler(ics: string): string[] {
  const f: string[] = [];
  if (!ics.startsWith("BEGIN:VCALENDAR\r\n") || !ics.endsWith("END:VCALENDAR\r\n")) f.push("Rahmen BEGIN/END:VCALENDAR fehlt");
  if (/[^\r]\n/.test(ics)) f.push("Zeilenende ohne CR");
  const zeilen = ics.split("\r\n");
  const zulang = zeilen.find((z) => Array.from(z).reduce((n, c) => n + utf8Laenge(c), 0) > 75);
  if (zulang) f.push(`Zeile über 75 Byte: ${zulang.slice(0, 40)}`);
  const entfaltet = ics.replace(/\r\n /g, "");
  const termine = entfaltet.split("BEGIN:VEVENT").slice(1);
  const uids = new Set<string>();
  for (const t of termine) {
    const uid = t.match(/\r\nUID:([^\r]+)/)?.[1];
    const start = t.match(/\r\nDTSTART;VALUE=DATE:(\d{8})\r\n/)?.[1];
    const ende = t.match(/\r\nDTEND;VALUE=DATE:(\d{8})\r\n/)?.[1];
    if (!uid) f.push("Termin ohne UID"); else if (uids.has(uid)) f.push(`UID doppelt: ${uid}`); else uids.add(uid);
    const iso = (x?: string) => (x ? `${x.slice(0, 4)}-${x.slice(4, 6)}-${x.slice(6, 8)}` : "");
    if (!start || !isoGueltig(iso(start))) f.push(`DTSTART ungültig: ${start ?? "fehlt"}`);
    else if (!ende || iso(ende) !== naechsterTag(iso(start))) f.push(`DTEND ist nicht der Folgetag von ${start}`);
    if (!/\r\nSUMMARY:[^\r]+/.test(t)) f.push("Termin ohne SUMMARY");
    if (!/\r\nDTSTAMP:\d{8}T\d{6}Z\r\n/.test(t)) f.push("Termin ohne gültigen DTSTAMP");
    if (!t.includes("END:VEVENT")) f.push("Termin ohne END:VEVENT");
  }
  return f;
}
