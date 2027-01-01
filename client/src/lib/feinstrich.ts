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

/** Ein Text, wie ihn die Website setzt. */
export function feinstrich(text: string): string {
  let s = text;
  if (s.includes("—")) {
    for (const [alt, neu] of PAARE) if (s.includes(alt)) s = s.split(alt).join(neu);
    s = s.replace(/[ \u00a0]—(?=[ \u00a0])/g, `${NB}–`).replace(/—/g, "–");
  }
  // „700 €“ steht in einer Zeile, und auch ein schon kurzer Strich beginnt keine. Kurze Werte (Auswahlfelder, Beträge) bleiben, wie sie sind.
  // „E-Mail“ und „FIAON-Kunde“ trennen sich nicht am Bindestrich (dahinter steht ein unsichtbares Zeichen, das den Umbruch verbietet).
  return s.length > 30 ? s.replace(/(\d) (?=[€$%]|Mio\.|Mrd\.)/g, `$1${NB}`).replace(/ –(?= )/g, `${NB}–`).replace(/\b(E-(?=Mail)|FIAON-(?=Kunde))/g, `$1${WJ}`) : s;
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
