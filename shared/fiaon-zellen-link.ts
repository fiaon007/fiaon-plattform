// E-700 (01.01.2027): Eine Tabellenzelle darf ganz aus einem Link bestehen: „[Firmensuche](https://…)“ oder „[Florida](/business/florida)“.
// Browser (pages/site/global-seite.tsx), Vorab-HTML (server/lib/fiaon-seiten-seo.ts) und Textfassung (fiaon-global-seiten/index.ts) lesen
// dieselbe Regel. Alles andere bleibt Text, ein Link mitten im Satz ist nicht vorgesehen.
const MUSTER = /^\[([^\]]+)\]\((https:\/\/[^\s)]+|\/[^\s)]*)\)$/;

/** Der Link einer Zelle oder null, wenn die Zelle normaler Text ist. */
export function zellenLink(zelle: string): { text: string; ziel: string; aussen: boolean } | null {
  const m = MUSTER.exec(zelle);
  return m ? { text: m[1], ziel: m[2], aussen: m[2].startsWith("https:") } : null;
}
/** Was der Leser sieht: bei einer Link-Zelle nur ihr Text. */
export const zellenText = (zelle: string): string => zellenLink(zelle)?.text ?? zelle;
/** Für Fassungen ohne Links (llms.txt): Text und Adresse hintereinander; Verweise im eigenen Haus nur als Text. */
export const zellenKlartext = (zelle: string): string => { const l = zellenLink(zelle); return l ? (l.aussen ? `${l.text} ${l.ziel}` : l.text) : zelle; };
