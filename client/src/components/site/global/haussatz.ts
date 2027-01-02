// DIE SATZREGEL DER STARTSEITE (E-698, 01.01.2027)
//
// Setzt die Sätze der gemeinsamen Quellen so, wie die Startseite sie sagt. Welcher Satz wie lautet, steht in i18n/startseite-haus.ts; hier
// steht nur das Werkzeug. Was dort nicht steht, bleibt Wort für Wort; nur der lange Strich („—“) wird zum kurzen mit festem Leerzeichen davor.
import { feinstrich } from "@/lib/feinstrich";
import { HAUS_SAETZE } from "@/i18n/startseite-haus";

/** Vergleichsform: Feste Leerzeichen, der unsichtbare Trennschutz und der kurze Strich sind oft schon gesetzt (feinstrich.ts, E-699). */
export const roh = (s: string): string => s.replace(/\u00a0/g, " ").replace(/\u2060/g, "").replace(/ – /g, " — ");

const GANZ = new Map<string, string>();
const TEIL = new Map<string, string>();
for (const w of [HAUS_SAETZE.de, HAUS_SAETZE.en]) {
  for (const [quelle, neu] of w.ganz) GANZ.set(roh(quelle), neu);
  for (const [quelle, neu] of w.teil) TEIL.set(roh(quelle), neu);
}
/** Ein Satzteil als Suchmuster, das dieselben Stellen auch mit gesetztem Strich, festem Leerzeichen und Trennschutz findet. */
const muster = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[ \\u00a0]").replace(/—/g, "[—–]").replace(/-/g, "-\\u2060?");
const ALLE_TEILE = new RegExp(Array.from(TEIL.keys(), muster).join("|"), "g");

const setze = (text: string): string => {
  const ganz = GANZ.get(roh(text));
  if (ganz !== undefined) return feinstrich(ganz);
  const neu = text.replace(ALLE_TEILE, (m) => TEIL.get(roh(m)) ?? m);
  return neu === text && !text.includes("—") ? text : feinstrich(neu);
};

const gemerkt = new WeakMap<object, unknown>();
/** Setzt jeden Text eines Datenstücks nach der Regel der Startseite; Zahlen, Schalter und Aufbau bleiben unberührt. */
export function haussatz<T>(x: T): T {
  if (typeof x === "string") return setze(x) as T;
  if (typeof x === "function") return ((...w: unknown[]) => haussatz((x as (...w: unknown[]) => unknown)(...w))) as T;
  if (!x || typeof x !== "object") return x;
  const da = gemerkt.get(x as object);
  if (da) return da as T;
  const neu = Array.isArray(x) ? x.map((y) => haussatz(y)) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, haussatz(v)]));
  gemerkt.set(x as object, neu);
  return neu as T;
}
