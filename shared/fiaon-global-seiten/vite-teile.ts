// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — JEDE UNTERSEITE LÄDT NUR SICH SELBST (Vite-Baustein, 23.12.2026, E-629)
//
// Ausfall:  Wer eine Unterseite öffnete, lud den Text ALLER Unterseiten in beiden Sprachen (635 KB gepackt), bevor sich etwas bewegte.
// Ursache:  global-seite.tsx importierte das ganze Register.
// Fix:      Beim Bau wird das Register zerlegt: je Seite eine kleine Datei (im Schnitt 6 KB) und eine Liste mit Titel und Text der Kacheln.
//           Quelle bleibt das Register — es gibt keine zweite Fassung im Repo, die veralten könnte.
//
//   virtual:fiaon-global-register       VERWEISE (Adresse → Kachel) und LADER (Adresse → import der Seite)
//   virtual:fiaon-global-seite/<slug>   der Inhalt genau einer Seite
//
// Lebt neben dem Register, wird aber nur von vite.config.ts gelesen (nie vom Browser, nie vom Server). Im Dev-Server startet Vite
// nach einer Textänderung von selbst neu, weil das Register zu den Abhängigkeiten der Konfiguration gehört.
// ═══════════════════════════════════════════════════════════════════════════
import { GLOBAL_SEITEN, GLOBAL_SEITEN_EN } from "./index";
import { alsVerweis } from "./kern";

const REGISTER = "virtual:fiaon-global-register";
const SEITE = "virtual:fiaon-global-seite/";
const alle = [...GLOBAL_SEITEN, ...GLOBAL_SEITEN_EN];
const slug = (pfad: string) => pfad.slice(1).replace(/[^a-z0-9]+/gi, "-");
/** JSON als Modul: JSON.parse ist für den Browser schneller als ein ebenso langes Objekt im Quelltext. */
const alsModul = (wert: unknown) => `JSON.parse(${JSON.stringify(JSON.stringify(wert))})`;

export function globalSeitenTeile() {
  const nachSlug = new Map(alle.map((s) => [slug(s.pfad), s]));
  if (nachSlug.size !== alle.length) throw new Error("[fiaon-global-seiten] Zwei Seiten ergeben denselben Dateinamen.");
  return {
    name: "fiaon-global-seiten",
    resolveId(id: string) { return id === REGISTER || id.startsWith(SEITE) ? `\0${id}` : null; },
    load(id: string) {
      if (id === `\0${REGISTER}`) {
        const verweise = Object.fromEntries(alle.map((s) => [s.pfad, alsVerweis(s)]));
        const lader = alle.map((s) => `${JSON.stringify(s.pfad)}: () => import(${JSON.stringify(SEITE + slug(s.pfad))})`);
        return `export const VERWEISE = ${alsModul(verweise)};\nexport const LADER = {\n${lader.join(",\n")}\n};\n`;
      }
      if (id.startsWith(`\0${SEITE}`)) {
        const s = nachSlug.get(id.slice(SEITE.length + 1));
        if (!s) throw new Error(`[fiaon-global-seiten] Keine Seite zu ${id}.`);
        return `export default ${alsModul(s)};\n`;
      }
      return null;
    },
  };
}
