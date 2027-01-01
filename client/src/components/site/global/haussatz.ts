// DIE SATZREGEL DER STARTSEITE (E-698, 01.01.2027)
//
// Viele Sätze der Startseite kommen aus gemeinsamen Quellen (shared/fiaon-global*.ts); dieselben Sätze stehen in Verträgen, Angeboten und
// Mails. Dort bleibt jedes Zeichen, wie es ist. Hier steht nur, wie die STARTSEITE sie setzt: kein langer Strich („—“), sondern Komma,
// Doppelpunkt oder Punkt, wo der Satz es hergibt, sonst der deutsche und britische Gedankenstrich („ – “) mit festem Leerzeichen davor.
// Kein Inhalt, keine Zahl und keine Bedingung ändert sich; an wenigen Stellen ersetzt ein Bindewort den Strich. Ein Paar greift, wo immer der Teilsatz vorkommt (auch mitten in einer Antwort).
const NB = "\u00a0";

const PAARE: readonly (readonly [string, string])[] = [
  // Deutsch
  ["den Bundesstaat — Delaware, Florida oder Wyoming", "den Bundesstaat: Delaware, Florida oder Wyoming"],
  ["wählen Sie selbst — als Ziel Ihres Mandats", "wählen Sie selbst, als Ziel Ihres Mandats"],
  ["Ihre US-Gesellschaft — mit aktiver Betreuung", "Ihre US-Gesellschaft mit aktiver Betreuung"],
  ["Was kostet es — und wann?", "Was kostet es, und wann?"],
  ["in Europa investieren — im Rahmen", "in Europa investieren, im Rahmen"],
  ["in Projekte dort — im Rahmen", "in Projekte dort, im Rahmen"],
  ["in den USA rechnet — und was Exporteure", "in den USA rechnet, und was Exporteure"],
  ["dieselben acht Bereiche — und ab einem Kapitalrahmen", "dieselben acht Bereiche. Ab einem Kapitalrahmen"],
  ["vollständig vor — mit einem Menschen", "vollständig vor, mit einem Menschen"],
  ["Kreditkartenanträge vor — privat und für Ihre Gesellschaft, ohne", "Kreditkartenanträge vor, privat und für Ihre Gesellschaft, ohne"],
  ["an uns gezahlt haben — binnen vierzehn Tagen", "an uns gezahlt haben, binnen vierzehn Tagen"],
  ["Ihrer Gesellschaft — alle Gebühren inklusive", "Ihrer Gesellschaft, alle Gebühren inklusive"],
  ["die Schritte danach — von EIN", "die Schritte danach, von EIN"],
  ["zur Finanzierung begleitet — in einem Mandat", "zur Finanzierung begleitet, in einem Mandat"],
  ["— und zurück", "und zurück"],
  ["entsteht in den USA — Ihr Ansprechpartner", "entsteht in den USA, und Ihr Ansprechpartner"],
  ["Finanzierung, Umschuldung — mit einem festen", "Finanzierung und Umschuldung, mit einem festen"],
  ["Dreißig Minuten am Telefon — ", "Dreißig Minuten am Telefon: "],
  ["Was übernimmt FIAON Global — und was tue ich selbst?", "Was übernimmt FIAON Global, und was tue ich selbst?"],
  ["Was kostet das Mandat — und wann zahle ich was?", "Was kostet das Mandat, und wann zahle ich was?"],
  ["Die übrigen Teamfotos — außer Daniel Stripling und Florentine Lombardi — sind", "Die übrigen Teamfotos (außer Daniel Stripling und Florentine Lombardi) sind"],
  // Englisch
  ["We form your company — it belongs to you alone", "We form your company; it belongs to you alone"],
  ["You choose the state — Delaware, Florida or Wyoming", "You choose the state: Delaware, Florida or Wyoming"],
  ["Your US company — formed and administered", "Your US company, formed and administered"],
  ["in Europe — within the terms", "in Europe, within the terms"],
  ["in projects there — within the terms", "in projects there, within the terms"],
  ["What does it cost — and when?", "What does it cost, and when?"],
  ["your funding target — at least", "your funding target, at least"],
  ["in the United States pays off — and what exporters", "in the United States pays off, and what exporters"],
  ["the same eight areas — and from a funding target", "the same eight areas. From a funding target"],
  ["every application in full — with one person", "every application in full, with one person"],
  ["card applications — at no additional fee", "card applications, at no additional fee"],
  ["paid to us — within fourteen days", "paid to us, within fourteen days"],
  ["on an ongoing basis — all fees included", "on an ongoing basis, all fees included"],
  ["a year — all fees included", "a year, all fees included"],
  ["covers the steps after — from EIN", "covers the steps that follow, from EIN"],
  ["on its way to financing — under one engagement", "on its way to financing, under one engagement"],
  ["— and back", "and back"],
  ["formed in the United States — your dedicated contact", "formed in the United States, and your dedicated contact"],
  ["financing, refinancing — with one dedicated contact", "financing and refinancing, with one dedicated contact"],
  ["Thirty minutes by telephone — ", "Thirty minutes by telephone: "],
  ["What does FIAON Global do — and what do I do myself?", "What does FIAON Global do, and what do I do myself?"],
  ["What does the engagement cost — and when is each fee due?", "What does the engagement cost, and when is each fee due?"],
  ["The other team photos — except Daniel Stripling and Florentine Lombardi — are", "The other team photos (except Daniel Stripling and Florentine Lombardi) are"],
];

const setze = (text: string): string => {
  if (!text.includes("—")) return text;
  let s = text;
  for (const [alt, neu] of PAARE) if (s.includes(alt)) s = s.split(alt).join(neu);
  return s.replace(/\s—\s/g, `${NB}– `);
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
