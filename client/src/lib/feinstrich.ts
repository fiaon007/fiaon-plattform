// DER GEDANKENSTRICH (E-699, 01.01.2027)
//
// Viele Sätze der Website stehen in gemeinsamen Quellen (shared/…) und tragen den langen Strich „—“. Im Deutschen und im britischen
// Englisch gehört dort der kürzere Gedankenstrich hin, mit einem festen Leerzeichen davor: Er beginnt nie eine Zeile.
// Verträge, Angebote und Mails lesen dieselben Quellen und bleiben, wie sie sind; gesetzt wird nur, was die Website zeigt.
// Kein Wort, keine Zahl und keine Bedingung ändert sich.
const NB = "\u00a0";
const WJ = "\u2060";

/** Sätze, die auf fast jeder Seite stehen und ohne Strich besser klingen (dieselben Paare wie auf der Startseite, haussatz.ts). */
const PAARE: readonly (readonly [string, string])[] = [
  ["Ihre US-Gesellschaft — mit aktiver Betreuung", "Ihre US-Gesellschaft mit aktiver Betreuung"],
  ["wählen Sie selbst — als Ziel Ihres Mandats", "wählen Sie selbst, als Ziel Ihres Mandats"],
  ["den Bundesstaat — Delaware, Florida oder Wyoming", "den Bundesstaat: Delaware, Florida oder Wyoming"],
  ["Vorhaben, Wohnsitz, Ziel — in dreißig Minuten, kostenfrei", "Vorhaben, Wohnsitz und Ziel, in dreißig Minuten, kostenfrei"],
  ["Your US company — formed and administered", "Your US company, formed and administered"],
  ["You choose the state — Delaware, Florida or Wyoming", "You choose the state: Delaware, Florida or Wyoming"],
  ["We form your company — it belongs to you alone", "We form your company; it belongs to you alone"],
];

// „E-Mail“, „US-Gesellschaft“, „DACH-Raum“ und „FIAON-Kunde“ trennen sich nicht am Bindestrich: Dahinter steht ein unsichtbares Zeichen, das
// den Umbruch verbietet. Lange Wörter dürfen weiter trennen. Das kleine „e-mail“ nur nach einem Leerzeichen, nie in einer Adresse.
// Alle Muster ohne Rückblick „(?<=…)“: iPhones vor iOS 16.4 kennen ihn nicht und zeigen sonst die ganze Seite nicht.
const KURZWORT = /\b(E-(?=Mail)|(?:US|EU|UK|USA|DACH|P|LLC)-(?=[A-ZÄÖÜ][\wäöüß]{1,15}(?![\wäöüß-]))|FIAON-(?=Kunde))/g;
const KLEIN = /(^|[\s(„“"])(e-)(?=mail)/g;
// „3 Monate“, „14 Tage“, „Art. 15“ und „§ 37a“ bleiben zusammen.
const EINHEIT = /(\d) (?=[€$%]|(?:Mio|Mrd)\.|(?:Tag|Woche|Monat|Jahr|Stunde|Minute|Sekunde)(?:e|en|n)?(?![a-zäöüß])|(?:day|week|month|year|hour|minute)s?(?![a-z]))/g;
const PARAGRAF = /(§|Art\.|Abs\.|Nr\.) (?=\d)/g;
const halten = (s: string): string => s.replace(EINHEIT, `$1${NB}`).replace(PARAGRAF, `$1${NB}`).replace(/ –(?= )/g, `${NB}–`).replace(KURZWORT, `$1${WJ}`).replace(KLEIN, `$1$2${WJ}`);

/** Ein Text, wie ihn die Website setzt. */
export function feinstrich(text: string): string {
  let s = text;
  if (s.includes("—")) {
    for (const [alt, neu] of PAARE) if (s.includes(alt)) s = s.split(alt).join(neu);
    s = s.replace(/[ \u00a0]—(?=[ \u00a0])/g, `${NB}–`).replace(/—/g, "–");
  }
  // „700 €“ steht in einer Zeile, und auch ein schon kurzer Strich beginnt keine. Kurze Werte (Auswahlfelder, Beträge) bleiben, wie sie sind.
  return s.length > 30 ? halten(s) : s;
}

/** Derselbe Satz für Stellen, die nur zeigen (Überschrift, Vorspann, Kartentext): gilt auch für kurze Stücke. */
export const satz = (text: string): string => halten(feinstrich(text));

/** Der erste Satz eines Texts. „z. B.“, „Nr.“, „Mio.“ beenden keinen. Ohne Rückblick im Muster (siehe oben). */
export function ersterSatz(text: string): string {
  const ende = /[a-zäöüß)%][.!?]\s+(?=[A-ZÄÖÜ])/g;
  for (let m = ende.exec(text); m; m = ende.exec(text)) {
    const bis = text.slice(0, m.index + 2);
    if (!/\b(?:Mio|Nr|Mrd|bzw|ca|vgl|No|Inc|approx)\.$/.test(bis)) return bis;
  }
  return text;
}

/** Nur Listen und einfache Objekte; ein React-Element, ein Datum oder eine Map bleibt, was es ist. */
const schlicht = (x: object): boolean => Array.isArray(x) || (Object.getPrototypeOf(x) === Object.prototype && !("$$typeof" in x));

const gemerkt = new WeakMap<object, unknown>();
/** Dasselbe für ein ganzes Datenstück (Seite, Wörterbuch). Zahlen, Schalter, Adressen und Aufbau bleiben unberührt. */
export function feinstrichIn<T>(x: T): T {
  if (typeof x === "string") return feinstrich(x) as T;
  if (typeof x === "function") return ((...w: unknown[]) => feinstrichIn((x as (...w: unknown[]) => unknown)(...w))) as T;
  if (!x || typeof x !== "object" || !schlicht(x)) return x;
  const da = gemerkt.get(x as object);
  if (da) return da as T;
  const neu = Array.isArray(x) ? x.map((y) => feinstrichIn(y)) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, feinstrichIn(v)]));
  gemerkt.set(x as object, neu);
  return neu as T;
}

/** Ein einzelner Satz steht als Überschrift ohne Punkt. „Drei Schichten. Ein Weg.“ sind zwei und bleiben, wie sie sind. */
export const einSatzMitPunkt = (s: string): boolean => /[^.]\.$/.test(s.trim()) && !/[.!?]\s+[A-ZÄÖÜ„“"]/.test(s.trim());

/** Namen, unter denen in den Wörterbüchern eine Überschrift steht: h1, h1b, h2b, ablaufH2b, aufrufTitel … */
const KOPF = /(?:^h[123]b?|H[123]b?|^titel|Titel)$/;
const koepfeGemerkt = new WeakMap<object, unknown>();
/**
 * Ein Wörterbuch der Website: wie feinstrichIn, dazu enden Überschriften aus einem Satz ohne Punkt. Für alles, was eine Seite selbst
 * als <h1>/<h2> schreibt; die Bausteine der Bühne (Hero, Block, Abschluss …) kürzen selbst, siehe lib/ueberschrift.ts.
 */
export function woerterbuch<T>(x: T): T {
  const koepfe = (y: unknown): unknown => {
    if (!y || typeof y !== "object" || !schlicht(y)) return y;
    const da = koepfeGemerkt.get(y as object);
    if (da) return da;
    const alt = y as Record<string, unknown>;
    const neu = Array.isArray(y) ? y.map(koepfe) : Object.fromEntries(Object.entries(alt).map(([k, v]) => {
      if (typeof v !== "string" || !KOPF.test(k)) return [k, koepfe(v)];
      const davor = k.endsWith("b") ? alt[`${k.slice(0, -1)}a`] : undefined;
      return [k, einSatzMitPunkt((typeof davor === "string" ? davor : "") + v) ? v.trimEnd().slice(0, -1) : v];
    }));
    koepfeGemerkt.set(y as object, neu);
    return neu;
  };
  return koepfe(feinstrichIn(x)) as T;
}
