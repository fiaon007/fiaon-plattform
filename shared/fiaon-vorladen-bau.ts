// ═══════════════════════════════════════════════════════════════════════════
// WELCHE DATEIEN BRAUCHT WELCHE SEITE? (Vite-Baustein, 01.01.2027, E-699/E-700)
//
// Ausfall:  Der Browser erfuhr erst nach dem Haupt-Skript, welche Vorlage die Seite braucht, danach erst, welcher Text dazugehört: drei
//           Runden nacheinander. Am Handy kostete jede Runde rund 0,3 Sekunden, in denen die Leitung leer stand.
// Fix:      Beim Bau schreibt dieser Baustein je Weg aus App.tsx die Dateien auf (Skripte und Stilblätter). Der Server liest die Liste
//           (server/lib/fiaon-vorladen.ts) und nennt sie im Kopf der Seite. Alles lädt gleichzeitig mit dem Haupt-Skript.
//
// Quelle der Wege ist App.tsx selbst, es gibt keine zweite Liste. Fehlt etwas, lädt die Seite wie vorher, nur nacheinander.
// Die Liste liegt in dist/public/.vite/ (Punkt-Ordner: wird nie ausgeliefert). Prüfstand: scripts/pruef-vorladen.ts.
// Wird nur von vite.config.ts und dem Prüfstand gelesen, nie vom Browser.
// ═══════════════════════════════════════════════════════════════════════════
import fs from "fs";
import path from "path";

export const VORLADEN_DATEI = ".vite/fiaon-vorladen.json";
export interface Teil { js: string[]; css: string[] }
export interface VorladenListe { /** Weg aus App.tsx → Vorlagen (ohne „@/“) */ wege: [string, string[]][]; /** Vorlage → Dateien */ teile: Record<string, Teil>; /** Kennung des Inhalts → Datei */ inhalt: Record<string, string[]> }

/**
 * Vorlagen, die eine Seite erst nach ihrer Tür holt. Sie stehen mit in der Liste der Teile, der Server wählt nach der Adresse.
 * portal: pages/business-auftrag.tsx öffnet das Kundenportal. zahlung…/danke…: pages/zahlung.tsx holt das Kleid für Firma oder Privat.
 */
export const NACH_DER_TUER = {
  portal: "pages/global-portal",
  zahlungFirma: "components/zahlung/ZahlungFirma", zahlungPrivat: "components/zahlung/ZahlungPrivat",
  dankeFirma: "components/zahlung/DankeFirma", dankePrivat: "components/zahlung/DankePrivat",
} as const;

/** Liest aus App.tsx: Weg → Vorlagen, die lazy() dafür holt. Fest eingebundene Seiten (/start) stehen nicht darin. */
export function wegeAusApp(quelle: string): [string, string[]][] {
  const q = quelle.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const vorlagen = new Map<string, string[]>();
  for (const m of Array.from(q.matchAll(/^const (\w+) = lazy\(/gm))) {
    const rest = q.slice(m.index! + 1); const ende = rest.search(/^(const|let|function|export|import|class|interface|type) /m);
    const block = ende < 0 ? rest : rest.slice(0, ende);
    vorlagen.set(m[1], Array.from(block.matchAll(/import\("@\/([^"]+)"\)/g)).map((x) => x[1]));
  }
  // „GlobalOderFeldPage“ entscheidet nach der Adresse. Die Leistungsseiten erkennt der Server selbst (feldAusPfad), hier steht die andere Hälfte.
  const weiche = vorlagen.get("GlobalSeitePage"); if (weiche) vorlagen.set("GlobalOderFeldPage", weiche);
  return Array.from(q.matchAll(/<Route path="([^"]+)" component=\{(\w+)\}/g)).flatMap(([, weg, name]) => { const v = vorlagen.get(name); return v?.length ? [[weg, v] as [string, string[]]] : []; });
}

type Stueck = { type: string; fileName: string; isEntry?: boolean; imports: string[]; facadeModuleId?: string | null; modules: Record<string, unknown>; viteMetadata?: { importedCss?: Set<string> } };

export function seitenVorladen() {
  let wurzel = "";
  return {
    name: "fiaon-seiten-vorladen",
    apply: "build" as const,
    enforce: "post" as const,
    configResolved(c: { root: string }) { wurzel = c.root; },
    // Ganz zuletzt: Vite wirft vorher die leeren Skripte reiner Stilblätter weg, sie dürfen nicht in der Liste stehen.
    generateBundle: { order: "post" as const, handler(this: { emitFile(f: { type: "asset"; fileName: string; source: string }): string; warn(t: string): void }, _o: unknown, buendel: Record<string, unknown>) {
      const stuecke = (Object.values(buendel) as Stueck[]).filter((c) => c.type === "chunk");
      const nachDatei = new Map(stuecke.map((c) => [c.fileName, c]));
      const nachModul = new Map<string, Stueck>();
      for (const c of stuecke) for (const id of Object.keys(c.modules)) nachModul.set(id.split("?")[0], c);
      for (const c of stuecke) if (c.facadeModuleId) nachModul.set(c.facadeModuleId.split("?")[0], c);
      /** Dieselbe Reihenfolge wie Vite: erst die Abhängigkeiten, dann das Stück selbst. */
      const sammeln = (datei: string, ohne: Set<string>, in_: Teil, gesehen = new Set<string>()): Teil => {
        if (gesehen.has(datei) || ohne.has(datei)) return in_; gesehen.add(datei);
        const c = nachDatei.get(datei); if (!c) return in_;
        for (const i of c.imports) sammeln(i, ohne, in_, gesehen);
        in_.js.push(datei); for (const s of Array.from(c.viteMetadata?.importedCss ?? [])) if (!in_.css.includes(s)) in_.css.push(s);
        return in_;
      };
      const haupt = stuecke.find((c) => c.isEntry);
      const schonDa = new Set(haupt ? sammeln(haupt.fileName, new Set(), { js: [], css: [] }).js : []);
      const quellen = path.join(wurzel, "src");
      const wege = wegeAusApp(fs.readFileSync(path.join(quellen, "App.tsx"), "utf8"));
      const teile: Record<string, Teil> = {};
      for (const v of Array.from(new Set([...wege.flatMap(([, l]) => l), "pages/site/feld-seite", ...Object.values(NACH_DER_TUER)]))) {
        const c = ["", ".tsx", ".ts", "/index.tsx", "/index.ts"].map((e) => nachModul.get(path.join(quellen, v) + e)).find(Boolean);
        if (c) teile[v] = sammeln(c.fileName, schonDa, { js: [], css: [] });
      }
      // Der Text der einen Seite: Unterseiten (virtual:fiaon-global-seite/<slug>), Staaten (daten/<kürzel>.json) und Leistungen (seiten/[en/]<slug>.ts).
      const inhalt: Record<string, string[]> = {};
      for (const c of stuecke) {
        const id = (c.facadeModuleId ?? "").split("?")[0].replace(/\\/g, "/"); let k = "";
        const g = /^\0virtual:fiaon-global-seite\/(.+)$/.exec(id); const s = /\/us-staaten\/daten\/([a-z]{2})\.json$/.exec(id); const f = /\/fiaon-felder\/seiten\/((?:en\/)?[^/]+)\.ts$/.exec(id);
        if (g) k = `seite:${g[1]}`; else if (s) k = `staat:${s[1]}`; else if (f) k = `feld:${f[1]}`; else if (/\/us-staaten\/seite\.ts$/.test(id)) k = "staat";
        if (k) inhalt[k] = sammeln(c.fileName, schonDa, { js: [], css: [] }).js;
      }
      if (wege.length < 100 || !teile["pages/site/business"] || !teile["pages/site/global-seite"]) this.warn("[fiaon-seiten-vorladen] Die Liste ist unvollständig. Die Seiten laden ihre Dateien wieder nacheinander.");
      this.emitFile({ type: "asset", fileName: VORLADEN_DATEI, source: JSON.stringify({ wege, teile, inhalt } satisfies VorladenListe) });
    } },
  };
}
